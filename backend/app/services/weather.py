"""Live Open-Meteo weather client (zero API key needed) with 15-min cache."""
import time
import httpx
from app.db import DISTRICTS

_CACHE: dict[str, tuple[float, dict]] = {}
_TTL_SECONDS = 900

FALLBACK_WEATHER = {
    "Nashik": {"temp_c": 26.8, "rh_out": 46.0, "rain_mm": 0.0, "tmax_c": 30.2},
    "Pune": {"temp_c": 27.4, "rh_out": 49.0, "rain_mm": 0.0, "tmax_c": 31.0},
    "Ahmednagar": {"temp_c": 28.2, "rh_out": 42.0, "rain_mm": 0.0, "tmax_c": 32.1},
    "Satara": {"temp_c": 26.5, "rh_out": 52.0, "rain_mm": 0.2, "tmax_c": 29.8},
    "Jalna": {"temp_c": 29.1, "rh_out": 39.0, "rain_mm": 0.0, "tmax_c": 33.4},
}


def get_weather(district: str, force_offline: bool = False) -> dict:
    dist_key = district if district in DISTRICTS else "Nashik"
    if force_offline:
        base = FALLBACK_WEATHER[dist_key]
        return {**base, "district": dist_key, "source": "cached_offline"}

    cached = _CACHE.get(dist_key)
    if cached and (time.time() - cached[0]) < _TTL_SECONDS:
        return cached[1]

    coords = DISTRICTS[dist_key]
    url = (
        "https://api.open-meteo.com/v1/forecast"
        f"?latitude={coords['lat']}&longitude={coords['lon']}"
        "&current=temperature_2m,relative_humidity_2m,precipitation"
        "&daily=temperature_2m_max,precipitation_sum&forecast_days=3"
        "&timezone=Asia%2FKolkata"
    )
    try:
        with httpx.Client(timeout=5.0) as client:
            resp = client.get(url)
            resp.raise_for_status()
            data = resp.json()
            cur = data.get("current", {})
            daily = data.get("daily", {})
            result = {
                "district": dist_key,
                "temp_c": round(float(cur.get("temperature_2m", 27.0)), 1),
                "rh_out": round(float(cur.get("relative_humidity_2m", 48.0)), 1),
                "rain_mm": round(float(cur.get("precipitation", 0.0)), 1),
                "tmax_c": round(
                    float((daily.get("temperature_2m_max") or [30.0])[0]), 1
                ),
                "source": "open_meteo_live",
            }
            _CACHE[dist_key] = (time.time(), result)
            return result
    except Exception:
        base = FALLBACK_WEATHER[dist_key]
        return {**base, "district": dist_key, "source": "cached_fallback"}
