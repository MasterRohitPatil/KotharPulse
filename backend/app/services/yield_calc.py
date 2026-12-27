"""Land-area produce & harvest estimator using realistic Maharashtra/ICAR yield bands."""

# (min_qtl_per_acre, base_qtl_per_acre, max_qtl_per_acre, unit_name, unit_kg, sqft_per_qtl, input_cost_per_acre, baseline_modal_price)
CROP_YIELD_PROFILES = {
    "Onion": {
        "min": 80.0,
        "base": 105.0,
        "max": 130.0,
        "unit_name": "50 kg sacks",
        "unit_kg": 50.0,
        "sqft_per_qtl": 2.4,
        "input_cost_per_acre": 42000.0,
        "default_price_qtl": 2050.0,
        "season_note": "Rabi Nashik/Ahmednagar benchmark (cured yield).",
    },
    "Tomato": {
        "min": 140.0,
        "base": 185.0,
        "max": 230.0,
        "unit_name": "20 kg crates",
        "unit_kg": 20.0,
        "sqft_per_qtl": 3.0,
        "input_cost_per_acre": 58000.0,
        "default_price_qtl": 1450.0,
        "season_note": "Staked hybrid tomato benchmark (multiple pickings).",
    },
    "Potato": {
        "min": 70.0,
        "base": 92.0,
        "max": 115.0,
        "unit_name": "50 kg sacks",
        "unit_kg": 50.0,
        "sqft_per_qtl": 2.2,
        "input_cost_per_acre": 48000.0,
        "default_price_qtl": 1750.0,
        "season_note": "Cool-season Maharashtra plateau benchmark.",
    },
    "Soybean": {
        "min": 7.0,
        "base": 10.0,
        "max": 13.0,
        "unit_name": "50 kg sacks",
        "unit_kg": 50.0,
        "sqft_per_qtl": 1.6,
        "input_cost_per_acre": 18500.0,
        "default_price_qtl": 4550.0,
        "season_note": "Kharif rotation oilseed benchmark.",
    },
    "Tur/Pulses": {
        "min": 5.0,
        "base": 7.5,
        "max": 10.5,
        "unit_name": "50 kg sacks",
        "unit_kg": 50.0,
        "sqft_per_qtl": 1.6,
        "input_cost_per_acre": 15500.0,
        "default_price_qtl": 7150.0,
        "season_note": "Kharif intercrop/rotation pulse benchmark.",
    },
}

IRRIGATION_MULTIPLIERS = {
    "drip": 1.15,
    "flood": 1.0,
    "rainfed": 0.78,
}


def estimate_yield(
    crop: str,
    land_acres: float,
    irrigation: str = "drip",
    modal_price_qtl: float | None = None,
) -> dict:
    key = crop if crop in CROP_YIELD_PROFILES else "Onion"
    p = CROP_YIELD_PROFILES[key]
    acres = max(0.25, min(200.0, float(land_acres)))
    irr_key = irrigation.lower() if irrigation and irrigation.lower() in IRRIGATION_MULTIPLIERS else "drip"
    mult = IRRIGATION_MULTIPLIERS[irr_key]

    min_qtl = round(p["min"] * acres * mult, 1)
    expected_qtl = round(p["base"] * acres * mult, 1)
    max_qtl = round(p["max"] * acres * mult, 1)
    units_count = int(round((expected_qtl * 100.0) / p["unit_kg"]))
    storage_sqft = int(round(expected_qtl * p["sqft_per_qtl"]))

    price = float(modal_price_qtl) if (modal_price_qtl and modal_price_qtl > 0) else p["default_price_qtl"]
    gross_rev = expected_qtl * price
    # Deduct approx. 6% APMC commission/hamali
    net_after_apmc = gross_rev * 0.94
    est_input_cost = p["input_cost_per_acre"] * acres
    est_net_margin = net_after_apmc - est_input_cost

    return {
        "crop": key,
        "land_acres": acres,
        "irrigation": irr_key,
        "irrigation_multiplier": mult,
        "min_qtl": min_qtl,
        "expected_qtl": expected_qtl,
        "max_qtl": max_qtl,
        "unit_name": p["unit_name"],
        "estimated_units": units_count,
        "storage_sqft_needed": storage_sqft,
        "assumed_modal_price_qtl": int(round(price)),
        "est_input_cost_inr": int(round(est_input_cost)),
        "est_gross_revenue_inr": int(round(gross_rev)),
        "est_net_margin_inr": int(round(est_net_margin)),
        "note": f"{p['season_note']} Estimate only — actual yield depends on seed, weather & soil.",
    }
