"""Offline TF-IDF post-harvest card retriever + optional online Gemini synthesis."""
import math
import re
from collections import Counter
import httpx
from app.config import settings
from app.db import ICAR_CARDS


def _tokenize(text: str) -> list[str]:
    # Support Latin + Devanagari Unicode block so Marathi/Hindi offline TF-IDF works accurately
    return re.findall(r"[a-z0-9\u0900-\u097f]+", (text or "").lower())


def _build_index() -> tuple[list[dict], dict[str, float]]:
    docs = []
    df: Counter = Counter()
    for card in ICAR_CARDS:
        raw = (
            f"{card['crop']} {card['topic']} {card['title']} "
            f"{card['summary_en']} {card['summary_mr']} {card['summary_hi']}"
        )
        toks = _tokenize(raw)
        tf = Counter(toks)
        for tok in set(toks):
            df[tok] += 1
        docs.append({"card": card, "tf": tf, "len": max(1, len(toks))})
    n = len(docs)
    idf = {tok: math.log((n + 1) / (cnt + 1)) + 1.0 for tok, cnt in df.items()}
    return docs, idf


_DOCS, _IDF = _build_index()


def retrieve_offline_cards(query: str, crop: str | None = None, top_k: int = 3) -> list[dict]:
    # Expand common Marathi/Hindi synonyms to improve recall on short farmer queries
    syn_map = {
        "कांदा": "onion", "प्याज": "onion", "टोमॅटो": "tomato", "टमाटर": "tomato",
        "बटाटा": "potato", "आलू": "potato", "सड": "rot", "सड़न": "rot",
        "वास": "smell", "गंध": "smell", "पंखा": "fan", "पावसाळी": "monsoon",
        "बरसात": "monsoon", "अनुदान": "subsidy", "सब्सिडी": "subsidy",
        "कमिशन": "commission", "बाजार": "mandi", "मंडी": "mandi",
    }
    extra = " ".join(v for k, v in syn_map.items() if k in (query or ""))
    q_toks = _tokenize(f"{query} {extra} {crop or ''}")
    if not q_toks:
        return [d["card"] for d in _DOCS[:top_k]]
    q_tf = Counter(q_toks)
    scored = []
    for d in _DOCS:
        score = 0.0
        for tok, qcnt in q_tf.items():
            if tok in d["tf"]:
                score += (1 + math.log(qcnt)) * (1 + math.log(d["tf"][tok])) * _IDF.get(tok, 1.0)
        if crop and d["card"]["crop"].lower() == crop.lower():
            score *= 1.25
        scored.append((score, d["card"]))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [c for s, c in scored[:top_k] if s > 0] or [d["card"] for d in _DOCS[:top_k]]


def _gemini_synthesize(query: str, cards: list[dict], context: dict, lang: str) -> str | None:
    if not settings.gemini_api_key:
        return None
    lang_map = {"mr": "simple conversational Marathi", "hi": "simple conversational Hindi", "en": "simple plain English"}
    facts = "\n".join(f"- [{c['source']}] {c['title']}: {c['summary_en']}" for c in cards)
    prompt = (
        f"You are KotharPulse's post-harvest storage assistant. Answer strictly using the verified ICAR/FAO facts below "
        f"in {lang_map.get(lang, 'simple plain English')} (max 3 short sentences, no markdown bullets, cite source name).\n"
        f"Farmer Context: district={context.get('district', 'Nashik')}, crop={context.get('crop', 'Onion')}, "
        f"bin_status={context.get('spoilage_level', 'GREEN')}.\n"
        f"Question: {query}\n"
        f"Verified Facts:\n{facts}"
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


def answer_copilot(query: str, context: dict, lang: str = "en", force_offline: bool = False) -> dict:
    crop = context.get("crop")
    cards = retrieve_offline_cards(query, crop=crop, top_k=3)
    top = cards[0]
    summary_key = {"mr": "summary_mr", "hi": "summary_hi", "en": "summary_en"}.get(lang, "summary_en")

    synthesized = None
    mode = "offline_tfidf_cards"
    if not force_offline:
        synthesized = _gemini_synthesize(query, cards, context, lang)
        if synthesized:
            mode = "online_gemini_grounded"

    src_lbl = {"mr": "स्रोत", "hi": "स्रोत", "en": "Source"}.get(lang, "Source")
    answer_text = synthesized if synthesized else f"{top[summary_key]} ({src_lbl}: {top['source']})"

    title_key = {"mr": "title_mr", "hi": "title_hi", "en": "title"}.get(lang, "title")
    return {
        "query": query,
        "mode": mode,
        "answer": answer_text,
        "source": top["source"],
        "retrieved_cards": [
            {
                "id": c["id"],
                "title": c.get(title_key) or c["title"],
                "crop": c["crop"],
                "summary": c[summary_key],
                "source": c["source"],
            }
            for c in cards
        ],
        "scope_note": "Focused strictly on post-harvest storage & mandi decisions (complements MahaVISTAAR-AI).",
    }
