<div align="center">

# 🌾 KotharPulse (कोठारपल्स)

**Track Every Sack. Beat Storage Rot. Sell for Real Profit.**

An offline-first, light-theme farmer web app (PWA) & FastAPI companion built for **Agri-Tech Hackathon 2027** — focused on India's **TOP crops** (**T**omato, **O**nion & **P**otato) with a Maharashtra Phase-1 pilot.

<p>
  <img src="https://img.shields.io/badge/Frontend-React_%2B_TypeScript_%2B_Vite-1D4E5F?style=for-the-badge&logo=react&logoColor=white" alt="React TypeScript Vite" />
  <img src="https://img.shields.io/badge/Backend-FastAPI_%2B_SQLite-9A3412?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI SQLite" />
  <img src="https://img.shields.io/badge/Languages-EN_%7C_%E0%A4%AE%E0%A4%B0%E0%A4%BE%E0%A4%A0%E0%A5%80_%7C_%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80-B45309?style=for-the-badge" alt="Languages EN Marathi Hindi" />
  <img src="https://img.shields.io/badge/Theme-Light--Only_PWA-2E6B3E?style=for-the-badge" alt="Light-Only PWA" />
  <img src="https://img.shields.io/badge/Pytest-10%2F10_Passing-2E6B3E?style=for-the-badge&logo=pytest&logoColor=white" alt="Pytest 10/10 Passing" />
</p>

<p>
  <a href="#-web-view-screenshots">Web Views</a> ·
  <a href="#-mobile-view-screenshots-390844-farmer-pwa">Mobile Views</a> ·
  <a href="#-why-kotharpulse">Problem</a> ·
  <a href="#-core-4-screen-linear-flow">Features</a> ·
  <a href="#-quick-start-run-locally-in-2-minutes">Quick Start</a> ·
  <a href="#-60-second-demo-walkthrough">Demo Guide</a>
</p>

</div>

---

## 🖥 Web View Screenshots

<p align="center">
  <img src="docs/screenshots/web-landing.png" alt="KotharPulse Desktop Landing Page" width="100%" />
  <br />
  <sub><b>Landing Page</b> — NABCONS 2022 TOP-crop losses, 5-second Before/After profit check, instant Land-to-Harvest calculator, and one-click farmer demos.</sub>
</p>

<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/screenshots/web-storage.png" alt="Storage & Spoilage Monitor" width="100%" /><br />
      <b>1. Storage &amp; Spoilage Monitor</b><br />
      <sub>Persistent stock lots, Spoilage Clock, Dew-Point Fan Rule, ₹0 Tomato Thermal Clock &amp; EWMA drift chart.</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/web-sell-paisa.png" alt="Sell & Paisa APMC Router" width="100%" /><br />
      <b>2. Sell &amp; Paisa Router</b><br />
      <sub>Net pocket profit across nearby APMCs after 6% fee, freight &amp; rot loss — plus voice verdict &amp; A/B/C photo triage.</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/web-radar.png" alt="Crop Radar & Anonymous Sowing Pulse" width="100%" /><br />
      <b>3. Crop Radar &amp; Yield Calc</b><br />
      <sub>Land-to-harvest estimator, 100% anonymous nearby farmer intent, 3-cycle plan &amp; anti-herd safe quotas.</sub>
    </td>
  </tr>
</table>

---

## 📱 Mobile View Screenshots (`390×844` Farmer PWA)

Designed mobile-first with large touch targets, warm high-contrast light colors (zero dark mode, zero neon), and **full Devanagari localization** (`0-9` → `०-९`).

<table>
  <tr>
    <td width="25%" align="center">
      <img src="docs/screenshots/mobile-landing.png" alt="Mobile Landing Page" width="210" /><br />
      <b>Landing Page</b><br />
      <sub>Instant impact &amp; demo entry</sub>
    </td>
    <td width="25%" align="center">
      <img src="docs/screenshots/mobile-storage.png" alt="Mobile Storage Screen" width="210" /><br />
      <b>Storage Monitor</b><br />
      <sub>Stock lots + Tap to Hear</sub>
    </td>
    <td width="25%" align="center">
      <img src="docs/screenshots/mobile-sell.png" alt="Mobile Sell & Paisa Screen" width="210" /><br />
      <b>Sell &amp; Paisa</b><br />
      <sub>Freight-adjusted mandi pick</sub>
    </td>
    <td width="25%" align="center">
      <img src="docs/screenshots/mobile-marathi.png" alt="Mobile Marathi Localization" width="210" /><br />
      <b>मराठी (Full Site)</b><br />
      <sub>Devanagari UI &amp; numerals</sub>
    </td>
  </tr>
</table>

---

## 📊 Why KotharPulse?

Farmers often lose produce *inside* storage while waiting for better mandi prices — and then rush to whichever APMC quotes the highest raw rate without counting freight, commission, or hidden rot.

According to **NABCONS (2022)**, India loses **₹16,811 Cr every year** in TOP crops alone:

| Crop | Post-Harvest Loss (%) | Annual Estimated Loss |
| :--- | :---: | :---: |
| **Tomato** | `11.61%` | **₹5,921 Cr / yr** |
| **Potato** | `5.96%` | **₹5,734 Cr / yr** |
| **Onion** | `7.26%` | **₹5,156 Cr / yr** |

> **KotharPulse** connects **what is stored**, **when it will spoil**, **which mandi pays the highest real profit**, and **what nearby farmers plan to sow next** — in simple Hindi, Marathi, and English voice + visuals.

---

## ✨ Core 4-Screen Linear Flow

1. **Storage (`साठवण` / `भंडार`)** — Persistent SQLite stock lot inventory (`+ Add Lot`, `-5 qtl Sold`, `-1 qtl Sorted Rot`), traffic-light **Spoilage Clock**, **Dew-Point Monsoon Fan Rule** powered by live Open-Meteo weather (blocks humid outside air!), **₹0 Tomato Thermal Clock**, EWMA drift chart, and a **2-Jar Tabletop Probe Simulator** (`BLE` / `GSM`).
2. **Sell & Paisa (`विक्री व पैसा` / `बिक्री व पैसा`)** — **APMC Net-Profit Router** comparing nearby mandis after `6%` commission/hamali, tempo freight, and rot shrinkage; one-tap **Photo Grade A/B/C triage** with a localized **WhatsApp Rescue Lot Card**; and a **My Paisa & Risk** history drawer.
3. **Crop Radar (`पीक रडार` / `फसल रडार`)** — **Land-Area Produce Calculator** (scales by crop, acres & irrigation), **100% Anonymous Nearby Farmer Sowing Pulse** (no names or phone numbers), **3-cycle annual crop plan** (Kharif / Rabi / Zaid), and live **Anti-Herd Safe-Sowing Quotas**.
4. **Help & Schemes (`मदत` / `मदद`)** — **Offline TF-IDF ICAR/FAO cards** working in English, Marathi, and Hindi without internet, optional **Gemini-grounded Co-Pilot** (`gemini-3.1-flash-lite`), voice playback, and **7 verified official government portals** (MahaDBT, NABARD, MoFPI, e-NAM, Agmarknet, PMFBY, AgriStack).

**Full Multilingual Engine:** Switching `EN / मराठी / हिंदी` instantly updates headings, labels, dynamic backend strings, chart axes/tooltips, status bars, WhatsApp rescue cards, and **every numeral (`0-9` → `०-९`)**.

---

## 🧱 Tech Stack & Repo Structure

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts (PWA light theme) |
| **Backend** | FastAPI, Python, SQLite, Pydantic, Pillow + NumPy (local grade proxy), HTTPX |
| **Live Data & AI** | Open-Meteo (live weather, no key), Agmarknet (`data.gov.in` + SQLite fallback), Gemini `3.1-flash-lite` (optional) |
| **Testing** | Pytest (`10/10` unit & API tests), `tsc -b && vite build` |

```text
kotharpulse-app/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI routes & 7 localized official scheme links
│   │   ├── db.py                # SQLite schema, UFSI sandbox & 12 multilingual ICAR cards
│   │   ├── config.py            # Typed .env loader
│   │   └── services/            # agmarknet, weather, spoilage, profit_engine,
│   │                            # grading, rag_cards, sowing_radar, stock_manager, yield_calc
│   ├── tests/test_core.py       # 10 unit + API integration tests
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── i18n.ts              # Complete EN/MR/HI dictionary + Devanagari numeral engine
│       ├── components/          # AppShell (Phone View + Offline Test + Language switcher)
│       ├── pages/               # LandingPage, LoginOnboarding, FarmerApp
│       └── screens/             # ScreenStorage, ScreenSellPaisa, ScreenCropRadar, ScreenHelpSchemes
├── docs/screenshots/            # High-res desktop (1440×900) & mobile (390×844) PNGs
├── .env.example
└── README.md
```

---

## 🚀 Quick Start (Run Locally in 2 Minutes)

### 1. Copy Environment Template
```bash
cp .env.example .env
```
*(PowerShell: `Copy-Item .env.example .env`)*

### 2. Start Backend (`http://127.0.0.1:8000`)
```bash
cd backend
python -m venv .venv
```
Activate the virtual environment:
- **PowerShell:** `.\.venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source .venv/bin/activate`

Install packages and run FastAPI:
```bash
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 3. Start Frontend (`http://127.0.0.1:5173`)
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open **http://127.0.0.1:5173** in your browser.

<details>
<summary><b>🔑 Optional API Keys & Offline Fallbacks</b> (click to expand)</summary>

All API keys are **optional** for running the full demo locally. Never commit your real `.env` file.

| Variable | Purpose | Without Key / Offline Fallback |
| :--- | :--- | :--- |
| `DATA_GOV_API_KEY` | Live Maharashtra Agmarknet mandi prices | Falls back gracefully to the seeded SQLite APMC snapshot |
| `GEMINI_API_KEY` | Grounded Marathi/Hindi/English answers & grade notes (`gemini-3.1-flash-lite`, fallback `gemini-flash-lite-latest`) | Falls back to local offline TF-IDF ICAR/FAO storage cards |
| `GROQ_API_KEY` | Optional alternative LLM provider | Disabled if blank |
| *(None needed)* | Open-Meteo weather (Dew-Point Fan Rule) | Live out of the box; cached fallback offline |

</details>

---

## 🎬 60-Second Demo Walkthrough

1. **One-Click Entry:** On the landing page, click **Instant Demo (Ramesh · Nashik)** — or try **Login** with Demo OTP `1234`, Guest Start, or optional 11-digit **AgriStack UFSI Sandbox IDs**:
   - `27481920341` — Ramesh Patil (Nashik, 3 ac, Onion + Shed)
   - `27839104528` — Sunita Deshmukh (Pune, 6 ac, Tomato + Shed)
2. **Test the 2-Jar Simulator (`Storage`):** Click scenarios like **Bottom Rot Alert** or **Monsoon Humid Block** to see the traffic-light clock, EWMA drift curve, and Dew-Point Fan interlock react live.
3. **Check Net Profit & Grade Rescue (`Sell & Paisa`):** Slide lot quantity to compare nearby APMCs after commission + freight, then click **Test Rot C** to generate a localized **WhatsApp Rescue Lot Card**.
4. **Prevent Herd Sowing (`Crop Radar`):** Adjust the Land-Area Produce Calculator, inspect the **anonymous nearby farmers** summary, and log sowing intent to watch anti-herd quotas rebalance live in SQLite.
5. **Switch `मराठी / हिंदी / EN` + Toggles:** Flip the top header toggles for **Phone View**, **Offline Test**, and **मराठी / हिंदी** to verify every label, chart axis, and numeral updates instantly.

---

## 🧪 Testing & Honest Scope Notes

Run the automated checks anytime:

```bash
# Backend unit & API tests (10/10 passing)
cd backend && python -m pytest -v

# Frontend TypeScript check & production build
cd frontend && npm run build
```

**Scope & Honesty Notes:**
- **Hardware BOM:** Optional perforated spear-probe is modeled honestly at **~₹1,150 (`BLE` phone-sync)** / **~₹1,550 (`GSM`)** — software works at **₹0** with manual lots and the tomato thermal clock.
- **Early-Warning Lead Time:** Presented strictly as a *pilot hypothesis* (`not lab ppm`), not a guaranteed shelf-life promise.
- **AgriStack Farmer ID:** Correctly modeled as **11 digits** (10 + 1 checksum) via a DPDP-consent **UFSI sandbox** — never stores 12-digit Aadhaar.
- **AI Scope:** Focused strictly on post-harvest storage & mandi decisions (complements broad agronomy tools like `MahaVISTAAR-AI`).
- **Advisory Disclaimer:** Mandi net-profit projections are advisory estimates, not price guarantees.
