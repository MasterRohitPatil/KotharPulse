"""Dynamic Anti-Herd Sowing Quota Balancer & Land-Size 3-Cycle Annual Planner."""
import math
from datetime import datetime, timezone
from app.db import get_conn
from app.services.yield_calc import estimate_yield


def _glut_level(util_pct: float) -> str:
    if util_pct >= 80.0:
        return "RED"
    if util_pct >= 60.0:
        return "AMBER"
    return "GREEN"


def _anti_herd_score(util_pct: float, hist_price: float) -> float:
    """Rank weight drops sharply once a crop passes 80% safe quota to prevent herding."""
    frac = util_pct / 100.0
    if frac >= 0.80:
        penalty = math.exp(-4.5 * (frac - 0.70))
    elif frac >= 0.60:
        penalty = 0.72
    else:
        penalty = 1.0
    return round((hist_price / 1000.0) * penalty, 2)


def build_three_cycle_plan(land_acres: float, has_shed: bool, quotas: list[dict]) -> dict:
    """Tailor Kharif -> Rabi -> Zaid crop cycles to land size & live remaining quotas."""
    by_season = {"Kharif": [], "Rabi": []}
    for q in quotas:
        if q["season"] in by_season:
            by_season[q["season"]].append(q)

    best_kharif = sorted(by_season["Kharif"], key=lambda x: x["rank_score"], reverse=True)
    best_rabi = sorted(by_season["Rabi"], key=lambda x: x["rank_score"], reverse=True)

    k1 = best_kharif[0]["crop"] if best_kharif else "Tur/Pulses"
    k2 = best_kharif[1]["crop"] if len(best_kharif) > 1 else "Soybean"
    r1 = best_rabi[0]["crop"] if best_rabi else "Onion"
    r2 = best_rabi[1]["crop"] if len(best_rabi) > 1 else "Potato"

    if land_acres < 3.0:
        profile = "Smallholder (<3 ac) — Staggered Risk-Buffer Portfolio"
        cycles = [
            {"cycle": "Cycle 1 (Kharif)", "plan": f"Split 60% {k1} + 40% {k2} (stagger sowing 2 weeks to avoid peak crash)."},
            {"cycle": "Cycle 2 (Rabi)", "plan": f"Grow {r1}" + (" (store in chawl, hold for better rate)." if has_shed else " (sell early fresh; avoid long hold without shed).")},
            {"cycle": "Cycle 3 (Zaid / Summer)", "plan": "Quick cash greens / moong or soil rest + solarization before Kharif."},
        ]
    elif land_acres < 5.0:
        profile = "Mid-Size (3–5 ac) — Balanced Storage + Cashflow"
        cycles = [
            {"cycle": "Cycle 1 (Kharif)", "plan": f"60% {k1} + 40% {k2} to keep cash moving without oversupplying tomato/onion."},
            {"cycle": "Cycle 2 (Rabi)", "plan": f"70% {r1} (primary storage batch) + 30% {r2} hedge."},
            {"cycle": "Cycle 3 (Zaid / Summer)", "plan": "Short-duration pulses / drip fodder to restore nitrogen."},
        ]
    else:
        profile = "Large Farm (5+ ac) — Bulk Storage + 25% Hedge Split"
        cycles = [
            {"cycle": "Cycle 1 (Kharif)", "plan": f"55% {k1} + 45% {k2} (bulk tempo loads lower per-kg freight by ~30%)."},
            {"cycle": "Cycle 2 (Rabi)", "plan": f"75% bulk {r1} for multi-zone storage + 25% {r2} hedge."},
            {"cycle": "Cycle 3 (Zaid / Summer)", "plan": "Green manure / pulses + chawl drying & disinfection."},
        ]
    return {"profile_label": profile, "land_acres": land_acres, "has_shed": has_shed, "cycles": cycles}


def get_sowing_radar(district: str = "Nashik", land_acres: float = 3.0, has_shed: bool = True) -> dict:
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT district, crop, harvest_month, season, quota_acres, logged_acres, hist_avg_price
            FROM sowing_quotas
            WHERE district = ?
            ORDER BY season, crop
            """,
            (district,),
        ).fetchall()

    if not rows:
        district = "Nashik"
        with get_conn() as conn:
            rows = conn.execute(
                """
                SELECT district, crop, harvest_month, season, quota_acres, logged_acres, hist_avg_price
                FROM sowing_quotas WHERE district = 'Nashik'
                """
            ).fetchall()

    quotas = []
    for r in rows:
        d = dict(r)
        util = round(min(130.0, (d["logged_acres"] / max(1.0, d["quota_acres"])) * 100.0), 1)
        rem = max(0.0, round(d["quota_acres"] - d["logged_acres"], 1))
        lvl = _glut_level(util)
        score = _anti_herd_score(util, d["hist_avg_price"])
        if lvl == "RED":
            advice = f"HIGH GLUT RISK ({util:.0f}% full) — shift sowing 3 wks or pick lower-quota crop."
        elif lvl == "AMBER":
            advice = f"Moderate crowding ({util:.0f}% full) — cap acreage at 30-40%."
        else:
            advice = f"Safe window ({rem:.0f} ac quota left) — good balance vs. historical arrivals."
        y_est = estimate_yield(d["crop"], land_acres=land_acres, irrigation="drip", modal_price_qtl=d["hist_avg_price"])
        quotas.append({
            **d,
            "utilization_pct": util,
            "remaining_acres": rem,
            "glut_level": lvl,
            "rank_score": score,
            "advice": advice,
            "farmer_expected_qtl": y_est["expected_qtl"],
        })

    quotas_ranked = sorted(quotas, key=lambda x: x["rank_score"], reverse=True)
    plan = build_three_cycle_plan(land_acres, has_shed, quotas_ranked)

    # Strictly anonymous nearby farmer sowing pulse (ZERO PII — only aggregate counts & acres)
    with get_conn() as conn:
        peer_rows = conn.execute(
            """
            SELECT crop, harvest_month, COUNT(*) AS farmers_count, ROUND(SUM(acres), 1) AS total_acres
            FROM sowing_logs
            WHERE district = ?
            GROUP BY crop, harvest_month
            ORDER BY total_acres DESC
            """,
            (district,),
        ).fetchall()

    anonymous_peer_feed = []
    quota_map = {(q["crop"], q["harvest_month"]): q["glut_level"] for q in quotas_ranked}
    for pr in peer_rows:
        d = dict(pr)
        d["privacy_note"] = "Anonymous aggregate only"
        d["glut_level"] = quota_map.get((d["crop"], d["harvest_month"]), "GREEN")
        anonymous_peer_feed.append(d)

    return {
        "district": district,
        "bootstrap_note": "Day-0 quotas seeded from multi-year APMC arrival norms & surplus gaps (solves cold start).",
        "anti_herd_note": "Once a crop hits >=80% quota, its recommendation rank drops automatically for later farmers.",
        "quotas": quotas_ranked,
        "anonymous_peer_feed": anonymous_peer_feed,
        "three_cycle_plan": plan,
    }


def log_sowing_intent(
    district: str, crop: str, harvest_month: str, acres: float, farmer_phone: str | None = None
) -> dict:
    acres_val = max(0.25, min(100.0, float(acres)))
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO sowing_logs (farmer_phone, district, crop, harvest_month, acres, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (farmer_phone, district, crop, harvest_month, acres_val, now),
        )
        cur = conn.execute(
            """
            UPDATE sowing_quotas
            SET logged_acres = logged_acres + ?
            WHERE district = ? AND crop = ? AND harvest_month = ?
            """,
            (acres_val, district, crop, harvest_month),
        )
        if cur.rowcount == 0:
            conn.execute(
                """
                UPDATE sowing_quotas
                SET logged_acres = logged_acres + ?
                WHERE district = ? AND crop = ?
                """,
                (acres_val, district, crop),
            )
        conn.commit()
    return get_sowing_radar(district=district)
