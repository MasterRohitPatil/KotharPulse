"""Unit tests for KotharPulse core domain math, data cleaning, FSM & security."""
import pytest
from fastapi.testclient import TestClient

from app.db import init_db
from app.main import app
from app.services.agmarknet import normalize_commodity, parse_agmarknet_records
from app.services.profit_engine import compute_mandi_router
from app.services.rag_cards import retrieve_offline_cards
from app.services.spoilage import evaluate_dew_point_fan, evaluate_storage_state


@pytest.fixture(autouse=True)
def _setup_db():
    init_db()


def test_agmarknet_normalization_and_flat_flag():
    assert normalize_commodity("Red Onion") == "Onion"
    assert normalize_commodity("Hybrid Tomato") == "Tomato"
    assert normalize_commodity("Local Potato") == "Potato"
    assert normalize_commodity("Wheat") is None

    parsed = parse_agmarknet_records(
        [
            {"market": "Lasalgaon", "district": "Nashik", "commodity": "Red Onion", "min_price": 2000, "max_price": 2000, "modal_price": 2000},
            {"market": "Ignored", "district": "Pune", "commodity": "Soybean", "min_price": 4000, "max_price": 4500, "modal_price": 4200},
        ],
        home_district="Nashik",
    )
    assert len(parsed) == 1
    assert parsed[0]["crop"] == "Onion"
    assert parsed[0]["flat_flag"] == 1


def test_dew_point_fan_blocks_humid_monsoon_air():
    blocked = evaluate_dew_point_fan(rh_in=77.0, rh_out=91.0, sigma_score=3.0)
    assert blocked["fan_on"] is False
    assert blocked["status"] == "BLOCKED_HUMID"

    allowed = evaluate_dew_point_fan(rh_in=78.0, rh_out=48.0, sigma_score=3.0)
    assert allowed["fan_on"] is True
    assert allowed["status"] == "SAFE_ON"


def test_spear_probe_fsm_states():
    w = {"temp_c": 27.0, "rh_out": 45.0, "source": "test"}
    fresh = evaluate_storage_state("fresh_jar", "Onion", w)
    assert fresh["level"] == "GREEN"
    early = evaluate_storage_state("early_rot_jar", "Onion", w)
    assert early["level"] in ("AMBER", "RED")
    crit = evaluate_storage_state("heavy_rot_jar", "Onion", w)
    assert crit["level"] == "RED"
    fault = evaluate_storage_state("sensor_fault", "Onion", w)
    assert fault["fsm_state"] == "SENSOR_FAULT_DEGRADED"


def test_net_profit_deducts_commission_and_freight():
    mandis = [
        {"market": "Local APMC", "district": "Nashik", "modal_price": 2000, "min_price": 1800, "max_price": 2200, "distance_km": 15, "arrivals_qtl": 8000, "flat_flag": 0},
        {"market": "Far APMC", "district": "Pune", "modal_price": 2400, "min_price": 2200, "max_price": 2600, "distance_km": 190, "arrivals_qtl": 9000, "flat_flag": 0},
    ]
    res = compute_mandi_router("Onion", 30.0, mandis, spoilage_level="GREEN", district="Nashik")
    for opt in res["options"]:
        assert opt["net_sell_today"] < opt["gross_today"]
        assert opt["commission_inr"] > 0
        assert opt["freight_inr"] > 0
    assert res["my_paisa"]["risk_score"] == "LOW"


def test_offline_tfidf_retrieval_finds_onion_bottom_rot():
    cards = retrieve_offline_cards("bad smell rotting in bottom layer of onion chawl", crop="Onion", top_k=2)
    assert len(cards) == 2
    assert cards[0]["id"] in ("onion_bottom_rot", "onion_curing", "onion_dew_point")


def test_api_ufsi_requires_consent_and_11_digits():
    client = TestClient(app)
    r_no_consent = client.post("/api/auth/ufsi-lookup", json={"farmer_id": "27481920341", "consent": False})
    assert r_no_consent.status_code == 400
    r_12_digit = client.post("/api/auth/ufsi-lookup", json={"farmer_id": "123456789012", "consent": True})
    assert r_12_digit.status_code == 400
    r_ok = client.post("/api/auth/ufsi-lookup", json={"farmer_id": "27481920341", "consent": True})
    assert r_ok.status_code == 200
    assert r_ok.json()["farmer_id_masked"] == "XXXX-XXX-0341"


def test_api_sowing_log_updates_quota_live():
    client = TestClient(app)
    before = client.get("/api/sowing/radar?district=Jalna").json()
    soy_before = next(q for q in before["quotas"] if q["crop"] == "Soybean")
    after = client.post(
        "/api/sowing/log",
        json={"district": "Jalna", "crop": "Soybean", "harvest_month": soy_before["harvest_month"], "acres": 10.0},
    ).json()
    soy_after = next(q for q in after["quotas"] if q["crop"] == "Soybean")
    assert soy_after["logged_acres"] == soy_before["logged_acres"] + 10.0
    assert "anonymous_peer_feed" in after
    for peer in after["anonymous_peer_feed"]:
        assert "farmer_phone" not in peer and "name" not in peer


def test_yield_estimator_scales_with_land_and_irrigation():
    client = TestClient(app)
    drip_3 = client.get("/api/yield/estimate?crop=Onion&land_acres=3&irrigation=drip").json()
    rain_3 = client.get("/api/yield/estimate?crop=Onion&land_acres=3&irrigation=rainfed").json()
    drip_6 = client.get("/api/yield/estimate?crop=Onion&land_acres=6&irrigation=drip").json()
    assert drip_3["expected_qtl"] > rain_3["expected_qtl"]
    assert abs(drip_6["expected_qtl"] - 2 * drip_3["expected_qtl"]) < 0.5
    assert drip_3["estimated_units"] > 0


def test_stock_lot_create_and_sell_sort_clamping():
    client = TestClient(app)
    created = client.post(
        "/api/stock/lots",
        json={"crop": "Onion", "total_qtl": 12.0, "storage_type": "Kanda Chawl", "probe_linked": True},
    ).json()
    lot_id = created["created_lot_id"]
    after_sell = client.post(f"/api/stock/lots/{lot_id}/action", json={"action": "sell", "qty_qtl": 5.0}).json()
    lot = next(l for l in after_sell["lots"] if l["id"] == lot_id)
    assert lot["remaining_qtl"] == 7.0 and lot["sold_qtl"] == 5.0
    after_over = client.post(f"/api/stock/lots/{lot_id}/action", json={"action": "sort_rot", "qty_qtl": 50.0}).json()
    lot2 = next(l for l in after_over["lots"] if l["id"] == lot_id)
    assert lot2["remaining_qtl"] == 0.0 and lot2["sorted_rot_qtl"] == 7.0


def test_offline_tfidf_works_in_marathi_and_hindi():
    mr_cards = retrieve_offline_cards("कांदा चाळीत खालच्या थरात खराब वास आणि सड", crop="Onion", top_k=2)
    assert mr_cards[0]["id"] == "onion_bottom_rot"
    hi_cards = retrieve_offline_cards("बरसात में पंखा चलाएं या नहीं", crop="Onion", top_k=2)
    assert hi_cards[0]["id"] == "onion_dew_point"
