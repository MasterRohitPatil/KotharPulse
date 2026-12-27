"""8-state Spear-Probe FSM, humidity-compensated EWMA trend & Dew-Point Fan Rule."""
from datetime import datetime, timezone
from app.db import get_conn

# Simulated 2-jar tabletop sensor series (10 hourly snapshots)
SCENARIOS = {
    "fresh_jar": {
        "label": "Fresh Onion Jar",
        "rh_in": 66.0,
        "temp_in": 25.4,
        "voc_raw": [210, 212, 214, 211, 215, 213, 216, 215, 217, 216],
        "force_rh_out": None,
        "fault": False,
        "offline": False,
    },
    "early_rot_jar": {
        "label": "Early Rot Jar (Rising VOC)",
        "rh_in": 78.0,
        "temp_in": 27.6,
        "voc_raw": [215, 218, 224, 236, 250, 268, 288, 310, 334, 362],
        "force_rh_out": None,
        "fault": False,
        "offline": False,
    },
    "heavy_rot_jar": {
        "label": "Critical Rot Jar (Action Now)",
        "rh_in": 84.0,
        "temp_in": 29.8,
        "voc_raw": [220, 235, 260, 292, 330, 378, 428, 480, 540, 610],
        "force_rh_out": None,
        "fault": False,
        "offline": False,
    },
    "monsoon_outside_test": {
        "label": "Monsoon Humid Outside (Dew-Point Block)",
        "rh_in": 77.0,
        "temp_in": 26.8,
        "voc_raw": [218, 220, 225, 232, 240, 247, 255, 263, 270, 278],
        "force_rh_out": 91.0,  # Outside wetter than inside -> Fan MUST stay OFF
        "fault": False,
        "offline": False,
    },
    "sensor_fault": {
        "label": "Sensor Fault Fallback",
        "rh_in": 68.0,
        "temp_in": 26.0,
        "voc_raw": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "force_rh_out": None,
        "fault": True,
        "offline": False,
    },
}


def compute_humidity_compensated_ewma(voc_raw: list[float], rh_in: float, alpha: float = 0.35) -> dict:
    """Subtract linear MQ-135 humidity drift baseline and compute EWMA trend slope."""
    # Baseline residual removes approximate RH sensitivity around 60% RH
    rh_offset = 1.65 * max(0.0, rh_in - 60.0)
    residuals = [round(v - (195.0 + rh_offset), 1) for v in voc_raw]

    ewma = []
    cur = residuals[0]
    for r in residuals:
        cur = alpha * r + (1.0 - alpha) * cur
        ewma.append(round(cur, 1))

    recent_slope = ewma[-1] - ewma[max(0, len(ewma) - 5)]
    # Normalize against baseline std-dev proxy (~18 units)
    sigma_score = round(recent_slope / 18.0, 2)
    return {
        "residuals": residuals,
        "ewma": ewma,
        "recent_slope": round(recent_slope, 1),
        "sigma_score": sigma_score,
    }


def evaluate_dew_point_fan(rh_in: float, rh_out: float, sigma_score: float) -> dict:
    """Dutch Omnivent rule: only ventilate when outside air is drier than inside."""
    wants_vent = rh_in > 75.0 or sigma_score >= 2.5
    outside_drier = rh_out < (rh_in - 3.0)
    fan_on = bool(wants_vent and outside_drier)
    if wants_vent and not outside_drier:
        reason = "BLOCKED: Outside air is wetter (monsoon risk). Opening fan pulls moisture inside."
        status = "BLOCKED_HUMID"
    elif fan_on:
        reason = f"SAFE ON: Outside air ({rh_out:.0f}% RH) is drier than inside ({rh_in:.0f}% RH)."
        status = "SAFE_ON"
    else:
        reason = "STANDBY: Heap humidity and gas trend are within normal baseline."
        status = "STANDBY"
    return {"fan_on": fan_on, "status": status, "reason": reason, "wants_vent": wants_vent}


def compute_thermal_shelf_life(crop: str, temp_c: float, rh_out: float, harvest_days_ago: int) -> dict:
    """Zero-hardware thermal shelf-life estimate (essential for Tomatoes & Day-1 users)."""
    if crop == "Tomato":
        base_days = 7.0
        heat_penalty = max(0.0, (temp_c - 22.0) * 0.35)
        humid_penalty = max(0.0, (rh_out - 70.0) * 0.04)
        total_life = max(3, round(base_days - heat_penalty - humid_penalty))
        remaining = max(0, total_life - min(harvest_days_ago, total_life))
        return {
            "crop": "Tomato",
            "estimated_total_days": total_life,
            "safe_days_left": remaining,
            "note": "Zero-hardware thermal estimate (breaker-stage tomatoes in shade).",
        }
    elif crop == "Potato":
        base = 110
        penalty = max(0, int((temp_c - 24.0) * 5))
        remaining = max(10, base - penalty - harvest_days_ago)
        return {
            "crop": "Potato",
            "estimated_total_days": base - penalty,
            "safe_days_left": remaining,
            "note": "Cool, dark ventilated bin estimate (avoid light to prevent greening).",
        }
    base = 135
    penalty = max(0, int((temp_c - 26.0) * 4 + max(0, rh_out - 68) * 1.2))
    remaining = max(12, base - penalty - harvest_days_ago)
    return {
        "crop": "Onion",
        "estimated_total_days": base - penalty,
        "safe_days_left": remaining,
        "note": "Rabi onion chawl baseline estimate (excludes hidden bottom-layer rot).",
    }


def evaluate_storage_state(
    scenario_key: str,
    crop: str,
    weather: dict,
    probe_mode: str = "BLE",
    harvest_days_ago: int = 22,
    force_offline: bool = False,
) -> dict:
    sc = SCENARIOS.get(scenario_key, SCENARIOS["fresh_jar"])
    rh_out = sc["force_rh_out"] if sc["force_rh_out"] is not None else weather["rh_out"]
    temp_out = weather["temp_c"]

    thermal = compute_thermal_shelf_life(crop, temp_out, rh_out, harvest_days_ago)
    tomato_clock = compute_thermal_shelf_life("Tomato", temp_out, rh_out, 3)

    if sc["fault"]:
        fsm_state = "SENSOR_FAULT_DEGRADED"
        level = "AMBER"
        headline_en = "Probe signal lost — using ₹0 thermal clock"
        headline_mr = "प्रोब सिग्नल बंद — हवामान अंदाजावर सुरू"
        headline_hi = "प्रोब सिग्नल बंद — मौसम अनुमान चालू"
        safe_days_est = thermal["safe_days_left"]
        ewma_info = {"residuals": [0]*10, "ewma": [0]*10, "recent_slope": 0.0, "sigma_score": 0.0}
        fan = {"fan_on": False, "status": "STANDBY", "reason": "Probe fault — manual inspection advised.", "wants_vent": False}
    else:
        ewma_info = compute_humidity_compensated_ewma(sc["voc_raw"], sc["rh_in"])
        fan = evaluate_dew_point_fan(sc["rh_in"], rh_out, ewma_info["sigma_score"])
        sigma = ewma_info["sigma_score"]

        if sigma >= 4.0:
            fsm_state = "CRITICAL_RED_RESCUE"
            level = "RED"
            safe_days_est = 2
            headline_en = "Critical rot trend — sell or rescue bottom layer now"
            headline_mr = "खालच्या थरात तीव्र सड — त्वरित विका किंवा वेगळे काढा"
            headline_hi = "निचली परत में तेज सड़न — तुरंत बेचें या छांटें"
        elif sigma >= 2.5:
            fsm_state = "ALERT_AMBER_TREND"
            level = "AMBER"
            safe_days_est = 5
            headline_en = "Early rising VOC trend — inspect bottom layer"
            headline_mr = "सड वाढण्याचे सुरुवातीचे संकेत — खालचा थर तपासा"
            headline_hi = "सड़न बढ़ने के शुरुआती संकेत — निचली परत जांचें"
        elif fan["fan_on"]:
            fsm_state = "VENTILATE_DEW_OK"
            level = "GREEN"
            safe_days_est = min(thermal["safe_days_left"], 45)
            headline_en = "Ventilating safely (outside air is drier)"
            headline_mr = "सुरक्षित हवा खेळती आहे (बाहेरील हवा कोरडी)"
            headline_hi = "सुरक्षित वेंटिलेशन चालू (बाहरी हवा सूखी)"
        else:
            fsm_state = "MONITOR_GREEN"
            level = "GREEN"
            safe_days_est = thermal["safe_days_left"]
            headline_en = "Storage healthy — bottom layer within baseline"
            headline_mr = "साठवण सुरक्षित आहे — खालचा थर सामान्य"
            headline_hi = "भंडारण सुरक्षित है — निचली परत सामान्य"

        if force_offline and fsm_state == "MONITOR_GREEN":
            fsm_state = "OFFLINE_NVS_BUFFER"

    trend_series = [
        {"hour": f"T-{9 - i}h", "raw_voc": sc["voc_raw"][i], "ewma_residual": ewma_info["ewma"][i]}
        for i in range(len(sc["voc_raw"]))
    ]

    return {
        "bin_code": "BIN-MH-042",
        "crop": crop,
        "scenario": scenario_key,
        "scenario_label": sc["label"],
        "probe_mode": probe_mode,
        "bom_note": "BLE ~₹1,150 BOM (₹0/mo SIM)" if probe_mode == "BLE" else "GSM ~₹1,550 BOM (remote shed SMS)",
        "fsm_state": fsm_state,
        "level": level,
        "safe_days_est": safe_days_est,
        "lead_time_note": "Early-warning cue (pilot hypothesis, not lab ppm).",
        "headline": {"en": headline_en, "mr": headline_mr, "hi": headline_hi},
        "rh_in": sc["rh_in"],
        "temp_in": sc["temp_in"],
        "rh_out": rh_out,
        "temp_out": temp_out,
        "weather_source": weather.get("source", "cached_fallback"),
        "sigma_score": ewma_info["sigma_score"],
        "dew_point_fan": fan,
        "trend_series": trend_series,
        "tomato_zero_hw_clock": tomato_clock,
        "demo_simulated": True,
        "available_scenarios": [{"key": k, "label": v["label"]} for k, v in SCENARIOS.items()],
    }


def save_storage_state(bin_code: str, crop: str, scenario: str, probe_mode: str, harvest_days_ago: int = 22) -> None:
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO storage_state (bin_code, crop, scenario, probe_mode, harvest_days_ago, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(bin_code) DO UPDATE SET
              crop=excluded.crop, scenario=excluded.scenario, probe_mode=excluded.probe_mode,
              harvest_days_ago=excluded.harvest_days_ago, updated_at=excluded.updated_at
            """,
            (bin_code, crop, scenario, probe_mode, harvest_days_ago, now),
        )
        conn.commit()


def load_storage_state(bin_code: str = "BIN-MH-042") -> dict:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM storage_state WHERE bin_code = ?", (bin_code,)).fetchone()
    if row:
        return dict(row)
    return {"bin_code": bin_code, "crop": "Onion", "scenario": "fresh_jar", "probe_mode": "BLE", "harvest_days_ago": 22}
