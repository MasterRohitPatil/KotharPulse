# KotharPulse (कोठारपल्स) — Working Prototype

Light-theme, offline-first mobile web app (PWA) + FastAPI backend built for **Agri-Tech Hackathon 2027** (Maharashtra TOP-Crop Phase-1 Pilot: Tomato, Onion & Potato).

## Key Features

- **Full Multilingual Experience (`EN` / `मराठी` / `हिंदी`):** Complete UI, dynamic backend responses, chart axes/tooltips, status bars, WhatsApp rescue cards, and numerals (`0-9` → `०-९` in Marathi & Hindi) switch together.
- **Storage & Early Spoilage Monitor:** Persistent SQLite stock lot inventory (add lots, quick sold / sorted-rot tracking), Spoilage Clock, Dew-Point Monsoon Fan Rule (live Open-Meteo weather), ₹0 Tomato Thermal Clock, EWMA drift chart, and a 2-Jar Tabletop Probe Simulator (`BLE` / `GSM`).
- **Sell & Paisa Decision Engine:** APMC Net-Profit Router (deducting commission, freight, and rot loss), 1-photo A/B/C grade triage with WhatsApp Rescue Lot Card, and My Paisa & Risk history drawer.
- **Crop Radar & Anti-Herd Planning:** Land-Area Produce Calculator, 100% anonymous nearby farmer sowing pulse, 3-cycle annual crop plan, and dynamic anti-herd safe-sowing quotas.
- **Help & Official Schemes:** Offline TF-IDF ICAR/FAO post-harvest cards (English, Marathi & Hindi), optional Gemini-grounded Co-Pilot (`gemini-3.1-flash-lite` with `gemini-flash-lite-latest` fallback), and 7 verified official government portal links.
- **Farmer-Friendly Onboarding & Demo Mode:** Light-only UI, Phone + Demo OTP (`1234`), Guest Start, optional 11-digit AgriStack Farmer ID UFSI sandbox (`27481920341` / `27839104528`) with DPDP consent checkbox, built-in **Phone View** frame toggle, and **Offline Test** toggle.

## Run Locally (2 Terminals)

### 0. Environment Setup
Copy `.env.example` to `.env` in the repo root and optionally add your keys:
```bash
cp .env.example .env
```
*(On PowerShell: `Copy-Item .env.example .env`)*

### 1. Backend (FastAPI + SQLite)
```bash
cd backend
python -m venv .venv
```
Activate the virtual environment:
- **PowerShell:** `.\.venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source .venv/bin/activate`

Install dependencies and start the server:
```bash
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend (React + TypeScript + Vite)
```bash
cd frontend
npm install
npm run dev
```

Open **http://127.0.0.1:5173** in your browser.

## Environment Keys (`.env`)

Never commit your real `.env` file. All keys are optional for local demoing:

- **`DATA_GOV_API_KEY`** *(Optional)* — Live Maharashtra Agmarknet prices (gracefully falls back to the seeded SQLite snapshot when `data.gov.in` lags or times out).
- **`GEMINI_API_KEY`** *(Optional)* — Grounded multilingual answers and photo grade notes via `gemini-3.1-flash-lite` (fallback: `gemini-flash-lite-latest`). Falls back to offline TF-IDF ICAR/FAO cards when omitted or offline.
- **Open-Meteo Weather** — Live, zero API key required.
- **UFSI Farmer ID Sandbox** — Try 11-digit sample IDs `27481920341` (Ramesh Patil, Nashik) or `27839104528` (Sunita Deshmukh, Pune). Demo OTP: `1234`.

## Verified Tests & Build

```bash
cd backend
python -m pytest -v
```

```bash
cd frontend
npm run build
```
