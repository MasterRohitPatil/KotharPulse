"""Lightweight local A/B/C photo triage + optional Gemini wording + WhatsApp Rescue Card."""
from io import BytesIO
from urllib.parse import quote
import numpy as np
from PIL import Image
import httpx
from app.config import settings

PRESETS = {
    "prime_a": {
        "grade": "A",
        "label": "Prime Storage Quality",
        "label_mr": "उत्तम साठवण दर्जा",
        "label_hi": "उत्तम भंडारण गुणवत्ता",
        "defect_pct": 4.2,
        "action_en": "Hold in ventilated chawl or sell at best main APMC for top rate.",
        "action_mr": "उत्तम दर्जा — चाळीत सुरक्षित साठवा किंवा मुख्य बाजारात चांगल्या दरात विका.",
        "action_hi": "उत्तम गुणवत्ता — भंडार में सुरक्षित रखें या मुख्य मंडी में अच्छे भाव पर बेचें।",
        "rescue_needed": False,
        "price_band": "100% modal rate",
        "price_band_mr": "१००% सरासरी दर",
        "price_band_hi": "१००% मॉडल भाव",
    },
    "soft_b": {
        "grade": "B",
        "label": "Minor Blemishes / Early Softening",
        "label_mr": "हलके डाग / मऊपणा सुरू",
        "label_hi": "हल्के दाग / नरमी शुरू",
        "defect_pct": 18.6,
        "action_en": "Sell at nearest local APMC within 48 hours — do not keep for long storage.",
        "action_mr": "हलके डाग — ४८ तासांत जवळच्या बाजारात विका; दीर्घ साठवण टाळा.",
        "action_hi": "हल्के दाग — ४८ घंटे में नजदीकी मंडी में बेचें; लंबी स्टोरेज न करें।",
        "rescue_needed": True,
        "price_band": "70–85% modal rate",
        "price_band_mr": "७०–८५% सरासरी दर",
        "price_band_hi": "७०–८५% मॉडल भाव",
    },
    "early_rot_c": {
        "grade": "C",
        "label": "Early Rot / High Defect Lot",
        "label_mr": "सड सुरू / जास्त खराब माल",
        "label_hi": "सड़न शुरू / अधिक खराब लॉट",
        "defect_pct": 38.4,
        "action_en": "Sort out immediately. Route to local FPO / dehydration / ketchup micro-processor to recover value.",
        "action_mr": "सड सुरू — त्वरित वेगळे काढा आणि FPO किंवा प्रोसेसिंग युनिटला WhatsApp वर पाठवा.",
        "action_hi": "सड़न शुरू — तुरंत अलग करें और FPO या प्रोसेसिंग यूनिट को WhatsApp से बेचें।",
        "rescue_needed": True,
        "price_band": "40–60% rescue recovery",
        "price_band_mr": "४०–६०% वाचवलेली किंमत",
        "price_band_hi": "४०–६०% बचाव वसूली",
    },
}


_DEV_MAP = str.maketrans("0123456789", "०१२३४५६७८९")


def _loc_num(val: str, lang: str) -> str:
    return val.translate(_DEV_MAP) if lang in ("mr", "hi") else val


_DISTRICT_L = {
    "mr": {"Nashik": "नाशिक", "Pune": "पुणे", "Ahmednagar": "अहमदनगर", "Satara": "सातारा", "Jalna": "जालना"},
    "hi": {"Nashik": "नाशिक", "Pune": "पुणे", "Ahmednagar": "अहमदनगर", "Satara": "सातारा", "Jalna": "जालना"},
}


def _build_whatsapp_card(crop: str, grade: str, qty_qtl: float, district: str, action: str, lang: str = "en") -> dict:
    crop_l = {"mr": {"Onion": "कांदा", "Tomato": "टोमॅटो", "Potato": "बटाटा"}, "hi": {"Onion": "प्याज", "Tomato": "टमाटर", "Potato": "आलू"}}.get(lang, {}).get(crop, crop)
    dist_l = _DISTRICT_L.get(lang, {}).get(district, district)
    q_s = _loc_num(f"{qty_qtl:.0f}", lang)
    if lang == "mr":
        msg = (
            f"कोठारपल्स रेस्क्यू लॉट कार्ड\n"
            f"पीक: {crop_l} | दर्जा: {grade}\n"
            f"प्रमाण: {q_s} क्विंटल\n"
            f"ठिकाण: {dist_l}, महाराष्ट्र\n"
            f"स्थिती: {action}\n"
            f"उचल आणि दरासाठी कृपया उत्तर द्या."
        )
    elif lang == "hi":
        msg = (
            f"कोठारपल्स रेस्क्यू लॉट कार्ड\n"
            f"फसल: {crop_l} | ग्रेड: {grade}\n"
            f"मात्रा: {q_s} क्विंटल\n"
            f"स्थान: {dist_l}, महाराष्ट्र\n"
            f"स्थिति: {action}\n"
            f"खरीद और भाव की पुष्टि हेतु उत्तर दें।"
        )
    else:
        msg = (
            f"KotharPulse Rescue Lot Card\n"
            f"Crop: {crop} | Grade: {grade}\n"
            f"Quantity: {qty_qtl:.0f} quintals\n"
            f"Location: {district}, Maharashtra\n"
            f"Status: {action}\n"
            f"Reply to confirm pickup & farm-gate rate."
        )
    return {"message": msg, "whatsapp_url": f"https://wa.me/?text={quote(msg)}"}


def _optional_gemini_note(crop: str, grade: str, defect_pct: float, lang: str) -> str | None:
    if not settings.gemini_api_key:
        return None
    lang_name = {"mr": "simple Marathi", "hi": "simple Hindi", "en": "simple English"}.get(lang, "simple English")
    prompt = (
        f"In 1 short farmer-friendly sentence in {lang_name}, give practical handling advice for a "
        f"Grade {grade} {crop} lot (~{defect_pct:.0f}% dark/soft surface area). No markdown, no guarantees."
    )
    try:
        for model in ("gemini-3.1-flash-lite", "gemini-flash-lite-latest"):
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={settings.gemini_api_key}"
            with httpx.Client(timeout=6.0) as client:
                r = client.post(url, json={"contents": [{"parts": [{"text": prompt}]}]})
                if r.status_code == 200:
                    cands = r.json().get("candidates") or []
                    if cands:
                        return cands[0]["content"]["parts"][0]["text"].strip()
    except Exception:
        return None
    return None


def analyze_grade(
    crop: str = "Onion",
    qty_qtl: float = 30.0,
    district: str = "Nashik",
    preset: str | None = None,
    image_bytes: bytes | None = None,
    lang: str = "en",
    force_offline: bool = False,
) -> dict:
    method = "local_cv_pillow"
    if preset and preset in PRESETS:
        p = PRESETS[preset]
        grade = p["grade"]
        defect_pct = p["defect_pct"]
        label = p["label"]
        action = {"en": p["action_en"], "mr": p["action_mr"], "hi": p["action_hi"]}
        rescue_needed = p["rescue_needed"]
        price_band = p["price_band"]
        method = "sample_preset"
    elif image_bytes:
        img = Image.open(BytesIO(image_bytes)).convert("RGB").resize((160, 160))
        arr = np.asarray(img, dtype=np.float32) / 255.0
        # Simple deterministic proxy: fraction of very dark, moldy/gray, or bruised pixels
        brightness = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
        sat = arr.max(axis=2) - arr.min(axis=2)
        dark_mask = brightness < 0.27
        bruise_mask = (brightness < 0.45) & (sat < 0.18)
        defect_pct = round(float(np.mean(dark_mask | bruise_mask) * 100.0), 1)
        if defect_pct < 12.0:
            p = PRESETS["prime_a"]
        elif defect_pct < 28.0:
            p = PRESETS["soft_b"]
        else:
            p = PRESETS["early_rot_c"]
        grade, label = p["grade"], p["label"]
        action = {"en": p["action_en"], "mr": p["action_mr"], "hi": p["action_hi"]}
        rescue_needed, price_band = p["rescue_needed"], p["price_band"]
    else:
        p = PRESETS["soft_b"]
        grade, defect_pct, label = p["grade"], p["defect_pct"], p["label"]
        action = {"en": p["action_en"], "mr": p["action_mr"], "hi": p["action_hi"]}
        rescue_needed, price_band = p["rescue_needed"], p["price_band"]
        method = "sample_preset"

    ai_note = None
    if not force_offline:
        ai_note = _optional_gemini_note(crop, grade, defect_pct, lang)

    card = _build_whatsapp_card(crop, grade, qty_qtl, district, action.get(lang, action["en"]), lang=lang)
    return {
        "crop": crop,
        "grade": grade,
        "label": label,
        "label_i18n": {"en": p["label"], "mr": p["label_mr"], "hi": p["label_hi"]},
        "defect_pct": defect_pct,
        "price_band": price_band,
        "price_band_i18n": {"en": p["price_band"], "mr": p["price_band_mr"], "hi": p["price_band_hi"]},
        "rescue_needed": rescue_needed,
        "action": action,
        "ai_note": ai_note,
        "method": method,
        "rescue_card": card,
        "hardware_note": "Runs on phone/server via lightweight Pillow+NumPy — zero Jetson Nano needed.",
    }
