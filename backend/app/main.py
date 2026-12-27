"""KotharPulse FastAPI Application Entry Point."""
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.config import settings
from app.db import DISTRICTS, UFSI_SANDBOX_REGISTRY, get_conn, init_db
from app.services.agmarknet import fetch_mandi_prices
from app.services.grading import analyze_grade
from app.services.profit_engine import compute_mandi_router
from app.services.rag_cards import answer_copilot
from app.services.sowing_radar import get_sowing_radar, log_sowing_intent
from app.services.spoilage import evaluate_storage_state, load_storage_state, save_storage_state
from app.services.stock_manager import create_stock_lot, list_stock_lots, update_stock_lot
from app.services.weather import get_weather
from app.services.yield_calc import estimate_yield


OFFICIAL_SCHEMES = [
    {
        "name": "NABARD FPO & Rural Warehousing",
        "name_mr": "नाबार्ड (NABARD) FPO व ग्रामीण गोदाम",
        "name_hi": "नाबार्ड (NABARD) FPO और ग्रामीण गोदाम",
        "category": "Credit & Storage",
        "category_mr": "कर्ज व साठवण",
        "category_hi": "ऋण व भंडारण",
        "url": "https://www.nabard.org",
        "desc": "FPO financing, rural godown & cold-chain refinancing.",
        "desc_mr": "FPO वित्तपुरवठा, ग्रामीण गोदाम आणि शीतसाखळी कर्ज योजना.",
        "desc_hi": "FPO वित्तपोषण, ग्रामीण गोदाम और कोल्ड-चेन सहायता।",
    },
    {
        "name": "MahaDBT Farmer Portal",
        "name_mr": "महाडीबीटी (MahaDBT) शेतकरी पोर्टल",
        "name_hi": "महाडीबीटी (MahaDBT) किसान पोर्टल",
        "category": "MH Subsidies",
        "category_mr": "राज्य अनुदान",
        "category_hi": "राज्य सब्सिडी",
        "url": "https://mahadbt.maharashtra.gov.in",
        "desc": "Kanda chawl storage shed, drip irrigation & equipment grants.",
        "desc_mr": "कांदा चाळ अनुदान, ठिबक सिंचन आणि अवजारे योजना.",
        "desc_hi": "प्याज चाळ अनुदान, ड्रिप सिंचाई और कृषि उपकरण योजनाएं।",
    },
    {
        "name": "AgriStack Maharashtra (Shetkari ID)",
        "name_mr": "अॅग्रीस्टॅक महाराष्ट्र (शेतकरी आयडी)",
        "name_hi": "एग्रीस्टैक महाराष्ट्र (किसान आईडी)",
        "category": "Digital ID",
        "category_mr": "डिजिटल ओळख",
        "category_hi": "डिजिटल आईडी",
        "url": "https://mhfr.agristack.gov.in",
        "desc": "Apply or verify 11-digit Farmer ID linked to 7/12.",
        "desc_mr": "७/१२ शी जोडलेला ११ अंकी शेतकरी आयडी मिळवा किंवा तपासा.",
        "desc_hi": "७/१२ से जुड़ी ११ अंकों की किसान आईडी प्राप्त करें या जांचें।",
    },
    {
        "name": "MoFPI Operation Greens & PMFME",
        "name_mr": "MoFPI ऑपरेशन ग्रीन्स व PMFME",
        "name_hi": "MoFPI ऑपरेशन ग्रीन्स व PMFME",
        "category": "TOP Processing",
        "category_mr": "TOP प्रक्रिया",
        "category_hi": "TOP प्रोसेसिंग",
        "url": "https://www.mofpi.gov.in",
        "desc": "Tomato, Onion & Potato storage, transport & micro-processing aid.",
        "desc_mr": "टोमॅटो, कांदा व बटाटा साठवण, वाहतूक आणि प्रक्रिया अनुदान.",
        "desc_hi": "टमाटर, प्याज व आलू भंडारण, परिवहन और प्रोसेसिंग सहायता।",
    },
    {
        "name": "Agmarknet Mandi Prices",
        "name_mr": "अॅगमार्कनेट (Agmarknet) बाजारभाव",
        "name_hi": "एगमार्कनेट (Agmarknet) मंडी भाव",
        "category": "Market Data",
        "category_mr": "बाजार माहिती",
        "category_hi": "बाजार डेटा",
        "url": "https://agmarknet.gov.in",
        "desc": "Official daily APMC wholesale prices & arrivals across India.",
        "desc_mr": "देशभरातील बाजार समित्यांचे अधिकृत दैनंदिन भाव व आवक.",
        "desc_hi": "देश भर की मंडियों के आधिकारिक दैनिक भाव और आवक।",
    },
    {
        "name": "e-NAM National Agri Market",
        "name_mr": "ई-नाम (e-NAM) राष्ट्रीय कृषी बाजार",
        "name_hi": "ई-नाम (e-NAM) राष्ट्रीय कृषि बाजार",
        "category": "Trading",
        "category_mr": "ऑनलाइन विक्री",
        "category_hi": "ऑनलाइन व्यापार",
        "url": "https://enam.gov.in",
        "desc": "Pan-India electronic mandi bidding & quality assaying.",
        "desc_mr": "देशव्यापी ऑनलाइन बाजार लिलाव आणि प्रतवारी सुविधा.",
        "desc_hi": "अखिल भारतीय इलेक्ट्रॉनिक मंडी नीलामी और गुणवत्ता जांच।",
    },
    {
        "name": "MahaVISTAAR-AI (Govt. of Maharashtra)",
        "name_mr": "महाविस्तार-AI (महाराष्ट्र शासन)",
        "name_hi": "महाविस्तार-AI (महाराष्ट्र सरकार)",
        "category": "Companion App",
        "category_mr": "पूरक अ‍ॅप",
        "category_hi": "सहयोगी ऐप",
        "url": "https://indiaai.gov.in",
        "desc": "Broad Marathi agronomy, pest & livestock advisory companion.",
        "desc_mr": "व्यापक शेती सल्ला, कीड नियंत्रण आणि पशुसंवर्धन अ‍ॅप.",
        "desc_hi": "व्यापक खेती सलाह, कीट नियंत्रण और पशुपालन ऐप।",
    },
]


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="KotharPulse API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:4173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    mode: str = Field(default="phone")  # phone | guest | demo
    phone: str | None = None
    otp: str | None = None
    name: str | None = None
    district: str = "Nashik"
    taluka: str | None = "Niphad"
    land_acres: float = 3.0
    has_shed: bool = True
    primary_crop: str = "Onion"
    language: str = "mr"
    demo_farmer_id: str | None = None
    consent_dpdp: bool = True


class UfsiLookupRequest(BaseModel):
    farmer_id: str
    consent: bool = False


class SimulateRequest(BaseModel):
    scenario: str = "fresh_jar"
    crop: str = "Onion"
    probe_mode: str = "BLE"
    district: str = "Nashik"
    harvest_days_ago: int = 22
    offline: bool = False


class SowingLogRequest(BaseModel):
    district: str = "Nashik"
    crop: str
    harvest_month: str
    acres: float = Field(gt=0, le=100)
    farmer_phone: str | None = None


class CopilotRequest(BaseModel):
    query: str
    lang: str = "en"
    district: str = "Nashik"
    crop: str = "Onion"
    spoilage_level: str = "GREEN"
    offline: bool = False


class StockLotCreateRequest(BaseModel):
    crop: str = "Onion"
    total_qtl: float = Field(gt=0, le=5000)
    storage_type: str = "Kanda Chawl"
    probe_linked: bool = True
    stored_days_ago: int = Field(default=0, ge=0, le=365)


class StockLotActionRequest(BaseModel):
    action: str  # sell | sort_rot
    qty_qtl: float = Field(gt=0, le=5000)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "KotharPulse",
        "state_pilot": settings.default_state,
        "data_gov_configured": bool(settings.data_gov_api_key),
        "gemini_configured": bool(settings.gemini_api_key),
        "groq_configured": bool(settings.groq_api_key),
        "ufsi_sandbox_mode": settings.ufsi_sandbox_mode,
        "districts": list(DISTRICTS.keys()),
    }


@app.post("/api/auth/ufsi-lookup")
def ufsi_lookup(req: UfsiLookupRequest):
    if not req.consent:
        raise HTTPException(status_code=400, detail="Explicit DPDP consent is required before reading Farmer ID profile.")
    fid = (req.farmer_id or "").strip()
    if len(fid) != 11 or not fid.isdigit():
        raise HTTPException(status_code=400, detail="AgriStack Farmer ID must be 11 digits (not 12-digit Aadhaar).")
    rec = UFSI_SANDBOX_REGISTRY.get(fid)
    if not rec:
        raise HTTPException(
            status_code=404,
            detail="ID not found in UFSI sandbox. Try sample ID 27481920341 or 27839104528.",
        )
    masked = f"XXXX-XXX-{fid[-4:]}"
    return {
        "sandbox": True,
        "farmer_id_masked": masked,
        "profile": rec,
        "note": "Simulated UFSI consent-gateway adapter for hackathon prototype (zero raw Aadhaar stored).",
    }


@app.post("/api/auth/login")
def login(req: LoginRequest):
    if req.mode == "demo" and req.demo_farmer_id:
        rec = UFSI_SANDBOX_REGISTRY.get(req.demo_farmer_id) or UFSI_SANDBOX_REGISTRY["27481920341"]
        return {
            "authenticated": True,
            "is_demo": True,
            "farmer": {
                **rec,
                "farmer_id_masked": f"XXXX-XXX-{rec['farmer_id'][-4:]}",
            },
        }
    if req.mode == "phone":
        if not req.phone or len(req.phone.strip()) < 10:
            raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")
        if req.otp and req.otp.strip() != "1234":
            raise HTTPException(status_code=401, detail="Prototype demo OTP is 1234.")
    now = datetime.now(timezone.utc).isoformat()
    farmer = {
        "phone": req.phone or "guest",
        "name": req.name or ("Guest Farmer" if req.mode == "guest" else "Farmer"),
        "state": settings.default_state,
        "district": req.district if req.district in DISTRICTS else "Nashik",
        "taluka": req.taluka or DISTRICTS.get(req.district, DISTRICTS["Nashik"])["talukas"][0],
        "land_acres": max(0.5, float(req.land_acres)),
        "has_shed": bool(req.has_shed),
        "primary_crop": req.primary_crop if req.primary_crop in ("Onion", "Tomato", "Potato") else "Onion",
        "language": req.language if req.language in ("en", "mr", "hi") else "mr",
        "farmer_id_masked": None,
    }
    if req.mode == "phone" and req.phone:
        with get_conn() as conn:
            conn.execute(
                """
                INSERT INTO farmers (phone, name, state, district, taluka, land_acres, has_shed, primary_crop, language, consent_dpdp, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(phone) DO UPDATE SET
                  name=excluded.name, district=excluded.district, land_acres=excluded.land_acres,
                  has_shed=excluded.has_shed, primary_crop=excluded.primary_crop, language=excluded.language
                """,
                (
                    farmer["phone"], farmer["name"], farmer["state"], farmer["district"],
                    farmer["taluka"], farmer["land_acres"], int(farmer["has_shed"]),
                    farmer["primary_crop"], farmer["language"], int(req.consent_dpdp), now,
                ),
            )
            conn.commit()
    return {"authenticated": True, "is_demo": req.mode == "guest", "farmer": farmer}


@app.get("/api/storage/status")
def storage_status(
    district: str = Query("Nashik"),
    crop: str | None = Query(None),
    offline: bool = Query(False),
):
    saved = load_storage_state()
    use_crop = crop or saved["crop"]
    weather = get_weather(district, force_offline=offline)
    return evaluate_storage_state(
        scenario_key=saved["scenario"],
        crop=use_crop,
        weather=weather,
        probe_mode=saved["probe_mode"],
        harvest_days_ago=saved["harvest_days_ago"],
        force_offline=offline,
    )


@app.post("/api/storage/simulate")
def storage_simulate(req: SimulateRequest):
    save_storage_state("BIN-MH-042", req.crop, req.scenario, req.probe_mode, req.harvest_days_ago)
    weather = get_weather(req.district, force_offline=req.offline)
    return evaluate_storage_state(
        scenario_key=req.scenario,
        crop=req.crop,
        weather=weather,
        probe_mode=req.probe_mode,
        harvest_days_ago=req.harvest_days_ago,
        force_offline=req.offline,
    )


@app.get("/api/mandi/router")
def mandi_router(
    crop: str = Query("Onion"),
    district: str = Query("Nashik"),
    quantity_qtl: float = Query(30.0, gt=0),
    spoilage_level: str = Query("GREEN"),
    offline: bool = Query(False),
):
    rows, source, last_updated = fetch_mandi_prices(crop, home_district=district, force_offline=offline)
    res = compute_mandi_router(crop, quantity_qtl, rows, spoilage_level=spoilage_level, district=district)
    res["data_source"] = source
    res["last_updated"] = last_updated
    return res


@app.post("/api/grade/analyze")
async def grade_analyze(
    crop: str = Form("Onion"),
    qty_qtl: float = Form(30.0),
    district: str = Form("Nashik"),
    preset: str | None = Form(None),
    lang: str = Form("en"),
    offline: bool = Form(False),
    file: UploadFile | None = File(None),
):
    img_bytes = await file.read() if file else None
    return analyze_grade(
        crop=crop, qty_qtl=qty_qtl, district=district, preset=preset,
        image_bytes=img_bytes, lang=lang, force_offline=offline,
    )


@app.get("/api/sowing/radar")
def sowing_radar(
    district: str = Query("Nashik"),
    land_acres: float = Query(3.0, gt=0),
    has_shed: bool = Query(True),
):
    return get_sowing_radar(district=district, land_acres=land_acres, has_shed=has_shed)


@app.post("/api/sowing/log")
def sowing_log(req: SowingLogRequest):
    return log_sowing_intent(
        district=req.district,
        crop=req.crop,
        harvest_month=req.harvest_month,
        acres=req.acres,
        farmer_phone=req.farmer_phone,
    )


@app.post("/api/copilot/ask")
def copilot_ask(req: CopilotRequest):
    result = answer_copilot(
        query=req.query,
        context={"district": req.district, "crop": req.crop, "spoilage_level": req.spoilage_level},
        lang=req.lang,
        force_offline=req.offline,
    )
    result["official_schemes"] = OFFICIAL_SCHEMES
    return result


@app.get("/api/schemes")
def schemes():
    return {"schemes": OFFICIAL_SCHEMES}


@app.get("/api/yield/estimate")
def yield_estimate(
    crop: str = Query("Onion"),
    land_acres: float = Query(3.0, gt=0, le=200),
    irrigation: str = Query("drip"),
    district: str = Query("Nashik"),
):
    rows, _src, _upd = fetch_mandi_prices(crop, home_district=district, force_offline=True)
    modal = rows[0]["modal_price"] if rows else None
    return estimate_yield(crop=crop, land_acres=land_acres, irrigation=irrigation, modal_price_qtl=modal)


@app.get("/api/stock/lots")
def stock_lots():
    return list_stock_lots()


@app.post("/api/stock/lots")
def stock_lots_create(req: StockLotCreateRequest):
    return create_stock_lot(
        crop=req.crop,
        total_qtl=req.total_qtl,
        storage_type=req.storage_type,
        probe_linked=req.probe_linked,
        stored_days_ago=req.stored_days_ago,
    )


@app.post("/api/stock/lots/{lot_id}/action")
def stock_lots_action(lot_id: int, req: StockLotActionRequest):
    try:
        return update_stock_lot(lot_id=lot_id, action=req.action, qty_qtl=req.qty_qtl)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
