"""Net-Profit Hold-vs-Sell Scenario Engine (subtracts commission, freight & spoilage)."""
from app.db import get_conn

COMMISSION_RATE = 0.06  # 6% APMC commission + hamali + weighing proxy
FREIGHT_PER_KM_PER_QTL = 1.65  # tempo diesel/rental cost estimate
BASE_TEMPO_INR = 450.0
HOLD_DAYS = 14
STORAGE_COST_PER_QTL_DAY = 0.75

DAILY_SPOILAGE_RATES = {
    "Onion": {"GREEN": 0.0025, "AMBER": 0.011, "RED": 0.032},
    "Potato": {"GREEN": 0.0022, "AMBER": 0.010, "RED": 0.028},
    "Tomato": {"GREEN": 0.045, "AMBER": 0.085, "RED": 0.16},
}

EXPECTED_DRIFT_14D = {"Onion": 0.09, "Potato": 0.05, "Tomato": 0.02}


def compute_mandi_router(
    crop: str,
    quantity_qtl: float,
    mandis: list[dict],
    spoilage_level: str = "GREEN",
    district: str = "Nashik",
) -> dict:
    qty = max(1.0, float(quantity_qtl))
    s_rate = DAILY_SPOILAGE_RATES.get(crop, DAILY_SPOILAGE_RATES["Onion"]).get(spoilage_level, 0.0025)
    drift = EXPECTED_DRIFT_14D.get(crop, 0.06)

    options = []
    for m in mandis:
        modal = float(m["modal_price"])
        dist = float(m["distance_km"])
        gross_today = modal * qty
        comm_today = gross_today * COMMISSION_RATE
        freight = BASE_TEMPO_INR + dist * FREIGHT_PER_KM_PER_QTL * max(1.0, qty / 10.0)
        net_sell_today = gross_today - comm_today - freight

        # Hold scenario (14d for Onion/Potato, 3d for Tomato)
        hold_days = 3 if crop == "Tomato" else HOLD_DAYS
        surviving_factor = (1.0 - s_rate) ** hold_days
        storage_cost = qty * STORAGE_COST_PER_QTL_DAY * hold_days

        base_price_future = modal * (1.0 + drift * (hold_days / 14.0))
        best_price_future = base_price_future * 1.09
        down_price_future = base_price_future * 0.86

        def _net(p_future: float) -> float:
            g = p_future * qty * surviving_factor
            return g - g * COMMISSION_RATE - freight - storage_cost

        options.append(
            {
                "market": m["market"],
                "district": m["district"],
                "distance_km": int(dist),
                "modal_price": int(round(modal)),
                "min_price": int(round(float(m["min_price"]))),
                "max_price": int(round(float(m["max_price"]))),
                "arrivals_qtl": int(round(float(m["arrivals_qtl"]))),
                "flat_flag": bool(m.get("flat_flag", 0)),
                "gross_today": int(round(gross_today)),
                "commission_inr": int(round(comm_today)),
                "freight_inr": int(round(freight)),
                "net_sell_today": int(round(net_sell_today)),
                "hold_days": hold_days,
                "hold_surviving_pct": round(surviving_factor * 100, 1),
                "storage_cost_inr": int(round(storage_cost)),
                "net_hold_base": int(round(_net(base_price_future))),
                "net_hold_best": int(round(_net(best_price_future))),
                "net_hold_downside": int(round(_net(down_price_future))),
            }
        )

    options.sort(key=lambda x: x["net_sell_today"], reverse=True)
    best_today = options[0] if options else None
    local_ref = min(options, key=lambda x: x["distance_km"]) if options else None

    verdict = "SELL_NOW"
    headline_en = "Sell at nearest APMC today."
    headline_mr = "आज जवळच्या बाजार समितीत विकणे योग्य."
    headline_hi = "आज नजदीकी मंडी में बेचना बेहतर है।"
    delta_gain = 0

    if best_today and local_ref:
        divert_gain = best_today["net_sell_today"] - local_ref["net_sell_today"]
        hold_gain = best_today["net_hold_base"] - best_today["net_sell_today"]

        if spoilage_level == "RED":
            verdict = "RESCUE_SELL_NOW"
            delta_gain = max(0, divert_gain)
            headline_en = f"CRITICAL ROT — Sell/Rescue now at {best_today['market']} (saves spoilage loss)."
            headline_mr = f"तीव्र सड सुरू — {best_today['market']} येथे त्वरित विका किंवा वेगळे काढा."
            headline_hi = f"तेज सड़न — {best_today['market']} में तुरंत बेचें या छांटें।"
        elif divert_gain >= 1500 and best_today["market"] != local_ref["market"]:
            verdict = "DIVERT_MANDI"
            delta_gain = divert_gain
            headline_en = f"DIVERT to {best_today['market']} (+₹{divert_gain:,} est. vs {local_ref['market']} after 6% fee & freight)."
            headline_mr = f"{best_today['market']} ला न्या — कमिशन व भाड्यानंतर अंदाजे ₹{divert_gain:,} जास्त."
            headline_hi = f"{best_today['market']} ले जाएं — कमीशन व किराए के बाद लगभग ₹{divert_gain:,} अधिक।"
        elif spoilage_level == "GREEN" and hold_gain >= 1200 and crop != "Tomato":
            verdict = "HOLD"
            delta_gain = hold_gain
            headline_en = f"HOLD ~{best_today['hold_days']} days — storage healthy, est. +₹{hold_gain:,} base gain."
            headline_mr = f"अंदाजे {best_today['hold_days']} दिवस थांबा — माल सुरक्षित, ~₹{hold_gain:,} अधिक नफा शक्य."
            headline_hi = f"लगभग {best_today['hold_days']} दिन रुकें — माल सुरक्षित, ~₹{hold_gain:,} अतिरिक्त लाभ संभव।"
        else:
            verdict = "SELL_NOW"
            headline_en = f"SELL NOW at {best_today['market']} — holding does not beat spoilage/storage cost."
            headline_mr = f"{best_today['market']} येथे आजच विक्री करा."
            headline_hi = f"{best_today['market']} में आज ही बिक्री करें।"

    # Unified "My Paisa & Risk" summary
    base_net = best_today["net_sell_today"] if best_today else 0
    est_loss_prevented = int(round(base_net * (0.14 if spoilage_level != "GREEN" else 0.08)))
    risk_score = "HIGH" if (spoilage_level == "RED" or crop == "Tomato") else ("MEDIUM" if spoilage_level == "AMBER" else "LOW")
    price_crash_warning = bool(best_today and best_today["arrivals_qtl"] >= 11000)

    with get_conn() as conn:
        history = [dict(r) for r in conn.execute("SELECT season_label, crop, acres, net_profit_inr, spoilage_pct FROM season_history").fetchall()]

    return {
        "crop": crop,
        "district": district,
        "quantity_qtl": qty,
        "commission_rate_pct": int(COMMISSION_RATE * 100),
        "verdict": verdict,
        "delta_gain_inr": int(delta_gain),
        "headline": {"en": headline_en, "mr": headline_mr, "hi": headline_hi},
        "advisory_disclaimer": "Advisory estimate, not a price guarantee. Policy shocks (e.g., export bans) can shift mandi rates rapidly.",
        "best_market": best_today,
        "local_market": local_ref,
        "options": options,
        "my_paisa": {
            "expected_net_revenue_inr": base_net,
            "storage_cost_inr": best_today["storage_cost_inr"] if best_today else 0,
            "est_loss_prevented_inr": est_loss_prevented,
            "loss_prevented_note": "Estimated value saved vs. unmonitored baseline (pilot estimate).",
            "risk_score": risk_score,
            "price_crash_warning": price_crash_warning,
            "crash_reason": "High mandi arrival volume detected (>11,000 qtl)." if price_crash_warning else "Arrivals within normal band.",
            "probe_payback_sacks": 1,
            "probe_payback_note": "1 prevented 50 kg sack of rotting onion (~₹1,000–₹1,200) pays back the ₹1,150 BLE probe.",
            "season_history": history,
        },
    }
