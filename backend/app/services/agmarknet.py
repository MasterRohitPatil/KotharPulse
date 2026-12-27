"""Agmarknet (data.gov.in) fetcher with messy-data normalization & SQLite fallback."""
from datetime import datetime, timezone
import httpx
from app.config import settings
from app.db import get_conn

# Approximate inter-district distance table (km) from farmer's home district
DISTRICT_DIST_KM = {
    ("Nashik", "Nashik"): 28, ("Nashik", "Pune"): 195, ("Nashik", "Ahmednagar"): 115,
    ("Nashik", "Satara"): 260, ("Nashik", "Jalna"): 190,
    ("Pune", "Pune"): 26, ("Pune", "Nashik"): 195, ("Pune", "Ahmednagar"): 120,
    ("Pune", "Satara"): 112, ("Pune", "Jalna"): 255,
    ("Ahmednagar", "Ahmednagar"): 24, ("Ahmednagar", "Pune"): 120, ("Ahmednagar", "Nashik"): 115,
    ("Ahmednagar", "Satara"): 175, ("Ahmednagar", "Jalna"): 165,
    ("Satara", "Satara"): 22, ("Satara", "Pune"): 112, ("Satara", "Ahmednagar"): 175,
    ("Satara", "Nashik"): 260, ("Satara", "Jalna"): 295,
    ("Jalna", "Jalna"): 25, ("Jalna", "Ahmednagar"): 165, ("Jalna", "Nashik"): 190,
    ("Jalna", "Pune"): 255, ("Jalna", "Satara"): 295,
}


def normalize_commodity(raw_name: str) -> str | None:
    s = (raw_name or "").strip().lower()
    if "onion" in s or "kanda" in s:
        return "Onion"
    if "tomato" in s or "tamatar" in s:
        return "Tomato"
    if "potato" in s or "batata" in s or "alu" in s:
        return "Potato"
    return None


def _is_flat_price(min_p: float, max_p: float, modal_p: float) -> bool:
    return min_p > 0 and min_p == max_p == modal_p


def parse_agmarknet_records(records: list[dict], home_district: str) -> list[dict]:
    """Normalize raw data.gov.in Agmarknet records and flag flat min=max=modal entries."""
    now = datetime.now(timezone.utc).isoformat()
    cleaned = []
    for rec in records:
        crop = normalize_commodity(rec.get("commodity", ""))
        if not crop:
            continue
        try:
            modal = float(rec.get("modal_price", 0) or 0)
            mn = float(rec.get("min_price", modal) or modal)
            mx = float(rec.get("max_price", modal) or modal)
        except (TypeError, ValueError):
            continue
        if modal <= 0:
            continue
        district = str(rec.get("district", "")).strip() or home_district
        market = str(rec.get("market", "")).strip()
        if not market:
            continue
        dist_km = DISTRICT_DIST_KM.get((home_district, district), 85)
        cleaned.append(
            {
                "market": market if "APMC" in market.upper() else f"{market} APMC",
                "district": district,
                "crop": crop,
                "modal_price": round(modal, 0),
                "min_price": round(mn, 0),
                "max_price": round(mx, 0),
                "distance_km": dist_km,
                "arrivals_qtl": float(rec.get("arrivals_in_qtl", 4500) or 4500),
                "flat_flag": 1 if _is_flat_price(mn, mx, modal) else 0,
                "source": "agmarknet_live",
                "updated_at": rec.get("arrival_date") or now,
            }
        )
    return cleaned


def fetch_mandi_prices(
    crop: str, home_district: str = "Nashik", force_offline: bool = False
) -> tuple[list[dict], str, str]:
    """Return (mandi_rows, data_source, last_updated). Falls back to SQLite snapshot cleanly."""
    norm_crop = normalize_commodity(crop) or "Onion"
    live_rows: list[dict] = []

    if not force_offline and settings.data_gov_api_key:
        url = f"https://api.data.gov.in/resource/{settings.data_gov_resource_id}"
        params = {
            "api-key": settings.data_gov_api_key,
            "format": "json",
            "limit": "200",
            "offset": "0",
            "filters[state.keyword]": settings.default_state,
            "filters[commodity]": norm_crop,
        }
        try:
            with httpx.Client(timeout=6.0) as client:
                r = client.get(url, params=params)
                if r.status_code == 200:
                    payload = r.json()
                    records = payload.get("records") or []
                    live_rows = parse_agmarknet_records(records, home_district)
                    if live_rows:
                        with get_conn() as conn:
                            for row in live_rows:
                                conn.execute(
                                    """
                                    INSERT INTO mandi_prices_cache
                                    (market, district, crop, modal_price, min_price, max_price, distance_km, arrivals_qtl, flat_flag, source, updated_at)
                                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                                    ON CONFLICT(market, district, crop) DO UPDATE SET
                                      modal_price=excluded.modal_price,
                                      min_price=excluded.min_price,
                                      max_price=excluded.max_price,
                                      flat_flag=excluded.flat_flag,
                                      source=excluded.source,
                                      updated_at=excluded.updated_at
                                    """,
                                    (
                                        row["market"], row["district"], row["crop"],
                                        row["modal_price"], row["min_price"], row["max_price"],
                                        row["distance_km"], row["arrivals_qtl"], row["flat_flag"],
                                        row["source"], row["updated_at"],
                                    ),
                                )
                            conn.commit()
        except Exception:
            live_rows = []

    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT market, district, crop, modal_price, min_price, max_price, distance_km, arrivals_qtl, flat_flag, source, updated_at
            FROM mandi_prices_cache
            WHERE crop = ?
            ORDER BY distance_km ASC
            LIMIT 6
            """,
            (norm_crop,),
        ).fetchall()

    result = []
    for r in rows:
        d = dict(r)
        # Recompute realistic distance relative to user's selected home district
        if d["district"] != home_district:
            d["distance_km"] = DISTRICT_DIST_KM.get((home_district, d["district"]), d["distance_km"])
        result.append(d)

    if live_rows:
        source = "agmarknet_live"
        last_updated = live_rows[0]["updated_at"]
    elif result:
        source = "cached_offline" if force_offline else "cached_snapshot"
        last_updated = result[0]["updated_at"]
    else:
        source = "cached_snapshot"
        last_updated = datetime.now(timezone.utc).isoformat()

    return result, source, last_updated
