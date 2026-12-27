"""SQLite database initialization and realistic Maharashtra Phase-1 seed data."""
import sqlite3
from datetime import datetime, timezone
from app.config import settings

# District metadata (pan-India extensible schema)
DISTRICTS = {
    "Nashik": {"state": "Maharashtra", "lat": 19.9975, "lon": 73.7898, "talukas": ["Niphad", "Lasalgaon", "Pimpalgaon"]},
    "Pune": {"state": "Maharashtra", "lat": 18.5204, "lon": 73.8567, "talukas": ["Junnar", "Manchar", "Khed"]},
    "Ahmednagar": {"state": "Maharashtra", "lat": 19.0948, "lon": 74.7480, "talukas": ["Rahuri", "Sangamner", "Kopargaon"]},
    "Satara": {"state": "Maharashtra", "lat": 17.6805, "lon": 74.0183, "talukas": ["Phaltan", "Koregaon", "Karad"]},
    "Jalna": {"state": "Maharashtra", "lat": 19.8347, "lon": 75.8816, "talukas": ["Badnapur", "Ambad", "Bhokardan"]},
}

# Realistic UFSI Sandbox Mock 11-digit AgriStack Farmer IDs (10 random + 1 checksum digit)
UFSI_SANDBOX_REGISTRY = {
    "27481920341": {
        "farmer_id": "27481920341",
        "name": "Ramesh Patil",
        "phone": "9822011223",
        "state": "Maharashtra",
        "district": "Nashik",
        "taluka": "Niphad",
        "land_acres": 3.0,
        "has_shed": True,
        "primary_crop": "Onion",
        "language": "mr",
    },
    "27839104528": {
        "farmer_id": "27839104528",
        "name": "Sunita Deshmukh",
        "phone": "9850122334",
        "state": "Maharashtra",
        "district": "Pune",
        "taluka": "Junnar",
        "land_acres": 6.0,
        "has_shed": True,
        "primary_crop": "Tomato",
        "language": "mr",
    },
    "27194028173": {
        "farmer_id": "27194028173",
        "name": "Mahesh Shinde",
        "phone": "9764311890",
        "state": "Maharashtra",
        "district": "Ahmednagar",
        "taluka": "Rahuri",
        "land_acres": 1.8,
        "has_shed": False,
        "primary_crop": "Tomato",
        "language": "hi",
    },
    "27603849125": {
        "farmer_id": "27603849125",
        "name": "Kavita Jadhav",
        "phone": "9422588741",
        "state": "Maharashtra",
        "district": "Satara",
        "taluka": "Phaltan",
        "land_acres": 4.2,
        "has_shed": True,
        "primary_crop": "Potato",
        "language": "mr",
    },
}

# Verified post-harvest & TOP-crop knowledge cards (offline TF-IDF searchable)
ICAR_CARDS = [
    {
        "id": "onion_curing",
        "crop": "Onion",
        "topic": "curing drying neck storage rot",
        "title": "Onion Field Curing Before Chawl Storage",
        "title_mr": "चाळीत भरण्यापूर्वी कांदा सुकवणे (क्युअरिंग)",
        "title_hi": "चाळ भंडारण से पहले प्याज सुखाना",
        "summary_en": "Cure harvested Rabi onions in shade for 10-15 days until necks are tight and dry, leaving a 2-2.5 cm neck stub. Never store damp or bruised bulbs.",
        "summary_mr": "कांदा साठवण्यापूर्वी १०-१५ दिवस सावलीत सुकवा. २ सेमी दांडी ठेवून मानेजवळ पूर्ण कोरडा झाल्यावरच चाळीत भरा.",
        "summary_hi": "प्याज को भंडार में रखने से पहले 10-15 दिन छाया में सुखाएं। 2 सेमी गर्दन छोड़कर सूखने पर ही स्टोर करें।",
        "source": "ICAR-DOGR (Directorate of Onion & Garlic Research)",
    },
    {
        "id": "onion_bottom_rot",
        "crop": "Onion",
        "topic": "smell rot bottom layer black mold soft rot ventilation",
        "title": "Handling Early Rot & Smell in Bottom Layer",
        "title_mr": "खालच्या थरातील सड व वास हाताळणे",
        "title_hi": "निचली परत की सड़न व गंध से बचाव",
        "summary_en": "Heavy CO2 and volatile sulfur gases settle at the bottom of kanda chawls. When odor/trend rises, immediately sort bottom sacks, remove soft bulbs, and open side vents only when outside RH is lower than inside.",
        "summary_mr": "कांदा चाळीच्या खालच्या थरात खराब वास व CO2 साचतो. अलर्ट आल्यास खालचे पोते त्वरित तपासा आणि मऊ कांदे वेगळे काढा.",
        "summary_hi": "प्याज चाळ की निचली परत में सड़न की गैस और CO2 जमा होती है। अलर्ट आने पर नीचे के बोरे तुरंत छांटें।",
        "source": "ICAR-DOGR / Dutch Omnivent Ventilation Principle",
    },
    {
        "id": "onion_dew_point",
        "crop": "Onion",
        "topic": "humidity monsoon fan dew point ventilation",
        "title": "Monsoon Dew-Point Fan Rule (When NOT to Ventilate)",
        "title_mr": "पावसाळी दवबिंदू पंखा नियम (पंखा कधी बंद ठेवावा)",
        "title_hi": "बरसाती ओस-बिंदु पंखा नियम (कब न चलाएं)",
        "summary_en": "Never run exhaust fans when outside monsoon air is more humid than inside your shed. Pulling wet air inward accelerates bacterial soft rot. Keep vents closed until outside RH drops below inside RH.",
        "summary_mr": "बाहेरील हवा आतील हवेपेक्षा जास्त दमट (पावसाळी) असल्यास पंखा चालू करू नका; त्यामुळे सड वाढते.",
        "summary_hi": "अगर बाहर की नमी अंदर से ज्यादा है (बरसात में), तो पंखा न चलाएं; गीली हवा सड़न बढ़ाती है।",
        "source": "FAO Post-Harvest Onion Storage Manual",
    },
    {
        "id": "potato_sprout_green",
        "crop": "Potato",
        "topic": "potato sprouting greening dark ventilation storage",
        "title": "Preventing Potato Greening & Sprouting",
        "title_mr": "बटाटा हिरवा पडणे व मोड येणे रोखणे",
        "title_hi": "आलू को हरा होने व अंकुरण से बचाना",
        "summary_en": "Store potatoes in cool, dark, ventilated bins. Exposure to light turns tubers green (solanine) and lowers mandi grade. Warm humid corners trigger early dry/soft rot.",
        "summary_mr": "बटाटा थंड, अंधार्या आणि हवेशीर जागी ठेवा. उजेडामुळे बटाटा हिरवा पडतो व बाजारात दर कमी मिळतो.",
        "summary_hi": "आलू को ठंडी, अंधेरी और हवादार जगह पर रखें। रोशनी से आलू हरा हो जाता है और भाव घटता है।",
        "source": "ICAR-CPRI (Central Potato Research Institute)",
    },
    {
        "id": "tomato_thermal",
        "crop": "Tomato",
        "topic": "tomato shelf life heat ethylene crate harvest",
        "title": "Extending Tomato Shelf-Life Without Cold Storage",
        "title_mr": "कोल्ड स्टोरेजशिवाय टोमॅटो जास्त दिवस टिकवणे",
        "title_hi": "बिना कोल्ड स्टोरेज टमाटर की ताज़गी बढ़ाना",
        "summary_en": "Harvest tomatoes at breaker/pink stage (not full red) in early morning cool hours. Use ventilated plastic crates (max 20 kg), keep shaded away from ethylene/ripe fruit, and avoid washing before transport.",
        "summary_mr": "टोमॅटो सकाळी थंड वेळेस अर्ध-लाल अवस्थेत तोडा. जाळीदार क्रेटमध्ये सावलीत ठेवा आणि वाहतुकीपूर्वी धुवू नका.",
        "summary_hi": "टमाटर सुबह ठंडे समय में हल्के लाल रंग पर तोड़ें। जालीदार क्रेट में छाया में रखें, परिवहन से पहले न धोएं।",
        "source": "ICAR-IIHR Post-Harvest Guidelines",
    },
    {
        "id": "grade_rescue",
        "crop": "TOP",
        "topic": "grade b c soft bruised processing rescue waste sell",
        "title": "Monetizing Grade B & C Produce (Zero-Waste Rescue)",
        "title_mr": "ग्रेड B व C मालातून नफा (शून्य नासाडी)",
        "title_hi": "ग्रेड B और C उपज से बचाव व कमाई",
        "summary_en": "Do not dump soft tomatoes, bruised potatoes, or sprouting onions. Separate Grade A for storage/main mandi and route Grade B/C lots quickly to FPO aggregators, dehydration, ketchup, or chips micro-processors.",
        "summary_mr": "मऊ झालेले किंवा डाग असलेले माल फेकू नका. ग्रेड B/C माल FPO किंवा प्रोसेसिंग युनिटला त्वरित विका.",
        "summary_hi": "नरम या दागदार उपज को न फेंकें। ग्रेड B/C लॉट को तुरंत FPO या प्रोसेसिंग यूनिट को बेचें।",
        "source": "MoFPI Operation Greens / PMFME Framework",
    },
    {
        "id": "mandi_costs",
        "crop": "TOP",
        "topic": "mandi apmc commission hamali freight diesel profit calculation",
        "title": "Calculating True Net Pocket Profit at APMC Mandis",
        "title_mr": "APMC बाजारात खरा निव्वळ नफा कसा काढावा",
        "title_hi": "APMC मंडी में असली मुनाफा कैसे जोड़ें",
        "summary_en": "Never compare raw mandi prices alone. Subtract APMC commission/cess, hamali (loading/unloading), weighing fee (typically 5-7%), tempo freight, and weight loss during transit/waiting before choosing a market.",
        "summary_mr": "फक्त बाजारभाव पाहू नका. कमिशन, हमाली (५-७%), टेम्पो भाडे आणि घट वजा करून निव्वळ नफा काढा.",
        "summary_hi": "सिर्फ मंडी भाव न देखें। कमीशन, हमाली (5-7%), गाड़ी किराया और वजन घट घटाकर असली मुनाफा जोड़ें।",
        "source": "Agmarknet / Maharashtra APMC Market Practices",
    },
    {
        "id": "cobweb_cycle",
        "crop": "TOP",
        "topic": "price crash glut sowing cycle rotation diversified",
        "title": "Breaking the Cobweb Price-Crash Cycle",
        "title_mr": "भाव पडण्याचे दुष्टचक्र थांबवणे",
        "title_hi": "भाव गिरने के चक्र को रोकना",
        "summary_en": "High prices in one season trigger herd sowing next season, crashing rates 50-65%. Stagger sowing by 2-3 weeks and split land across Kharif pulses/soybean, Rabi onion/potato, and short-cycle vegetables.",
        "summary_mr": "एका हंगामात जास्त भाव मिळाल्यास सर्वजण तेच पीक घेतात व भाव पडतात. लागवड २-३ आठवडे मागे-पुढे करा आणि पीक बदला.",
        "summary_hi": "एक बार अच्छा भाव आने पर सब एक ही फसल बोते हैं जिससे भाव गिरते हैं। बुआई 2-3 हफ्ते बांटकर करें।",
        "source": "FAO Agricultural Market Intelligence Notes",
    },
    {
        "id": "mofpi_schemes",
        "crop": "TOP",
        "topic": "scheme subsidy nabard mofpi kanda chawl storage loan",
        "title": "Storage Infrastructure & FPO Financial Schemes",
        "title_mr": "साठवणूक सुविधा व FPO सरकारी योजना",
        "title_hi": "भंडारण सुविधा और FPO सरकारी योजनाएं",
        "summary_en": "Check MahaDBT for Maharashtra kanda chawl / on-farm storage grants, NABARD for FPO credit & warehousing support, and MoFPI PMFME / Operation Greens for micro-processing TOP crops.",
        "summary_mr": "कांदा चाळ अनुदानासाठी MahaDBT, FPO कर्जासाठी NABARD आणि प्रक्रिया युनिटसाठी MoFPI PMFME पोर्टल पहा.",
        "summary_hi": "प्याज चाळ सब्सिडी हेतु MahaDBT, FPO सहायता हेतु NABARD और प्रोसेसिंग हेतु MoFPI PMFME देखें।",
        "source": "MahaDBT / NABARD / MoFPI Official Guidelines",
    },
    {
        "id": "onion_variety_life",
        "crop": "Onion",
        "topic": "kharif rabi onion shelf life storage months",
        "title": "Kharif vs. Rabi Onion Storage Suitability",
        "title_mr": "खरीप विरुद्ध रब्बी कांदा टिकवणक्षमता",
        "title_hi": "खरीफ बनाम रबी प्याज की भंडारण क्षमता",
        "summary_en": "Kharif onions have higher moisture and last only 3-4 weeks—sell fresh quickly. Rabi onions (March-May harvest) have tighter scales and store 4-6 months in well-ventilated chawls.",
        "summary_mr": "खरीप कांदा फक्त ३-४ आठवडे टिकतो, तो लवकर विका. रब्बी कांदा ४-६ महिने चाळीत सुरक्षित साठवता येतो.",
        "summary_hi": "खरीफ प्याज सिर्फ 3-4 हफ्ते टिकता है, इसे जल्दी बेचें। रबी प्याज 4-6 महीने सुरक्षित रहता है।",
        "source": "ICAR-DOGR Variety Storage Guide",
    },
    {
        "id": "safety_chawl",
        "crop": "TOP",
        "topic": "safety gas ventilation co2 sensor probe placement",
        "title": "Probe Placement & Storage Safety Tips",
        "title_mr": "प्रोब बसवणे व गोदामातील सुरक्षितता नियम",
        "title_hi": "प्रोब लगाने व भंडारण सुरक्षा के नियम",
        "summary_en": "Insert the perforated spear-probe into the lower third of the heap (1 zone per 3-5 tonnes). Air out enclosed brick godowns for 15 minutes before entering if high CO2 or rot odor is flagged.",
        "summary_mr": "प्रोब ढिगाच्या खालच्या थरात ठेवा (३-५ टनांसाठी १ प्रोब). वास किंवा CO2 अलर्ट असल्यास आत जाण्यापूर्वी १५ मिनिटे हवा खेळू द्या.",
        "summary_hi": "प्रोब को ढेर की निचली परत में लगाएं (3-5 टन पर 1)। गंध/CO2 अलर्ट होने पर 15 मिनट हवा लगने दें।",
        "source": "KotharPulse Field Safety Protocol",
    },
    {
        "id": "agristack_privacy",
        "crop": "TOP",
        "topic": "farmer id agristack privacy consent dpdp aadhaar",
        "title": "Farmer ID Privacy & Safe Linking",
        "title_mr": "शेतकरी आयडी गोपनीयता व सुरक्षित जोडणी",
        "title_hi": "फार्मर आईडी गोपनीयता व सुरक्षित लिंकिंग",
        "summary_en": "AgriStack Farmer ID is 11 digits (10 unique digits + 1 checksum). Linking is strictly optional and consent-based. KotharPulse never requires or stores raw 12-digit Aadhaar numbers.",
        "summary_mr": "अॅग्रीस्टॅक शेतकरी आयडी ११ अंकी असतो व तो जोडणे पूर्णपणे ऐच्छिक आहे. आधार क्रमांक कधीही साठवला जात नाही.",
        "summary_hi": "एग्रीस्टैक फार्मर आईडी 11 अंकों की होती है और इसे जोड़ना वैकल्पिक है। आधार नंबर कभी सेव नहीं होता।",
        "source": "AgriStack UFSI / DPDP Act 2023",
    },
]

# Realistic Maharashtra baseline APMC fallback snapshots (₹/quintal + approx. distance km from Niphad/Nashik)
DEFAULT_MANDIS = [
    # Nashik hub (Onion + Tomato heavy)
    ("Lasalgaon APMC", "Nashik", "Onion", 1980, 1820, 2240, 18, 14500),
    ("Pimpalgaon APMC", "Nashik", "Onion", 2320, 2100, 2550, 32, 9200),
    ("Nashik APMC", "Nashik", "Onion", 2140, 1950, 2380, 44, 6800),
    ("Pune (Gultekdi)", "Pune", "Onion", 2480, 2200, 2720, 195, 11400),
    ("Manchar APMC", "Pune", "Onion", 2210, 2000, 2400, 128, 4100),

    ("Pimpalgaon APMC", "Nashik", "Tomato", 1420, 1100, 1780, 32, 8600),
    ("Nashik APMC", "Nashik", "Tomato", 1560, 1250, 1900, 44, 6400),
    ("Junnar (Narayangaon)", "Pune", "Tomato", 1840, 1500, 2150, 118, 5900),
    ("Pune (Gultekdi)", "Pune", "Tomato", 1920, 1550, 2280, 195, 12300),
    ("Sangamner APMC", "Ahmednagar", "Tomato", 1310, 1000, 1600, 62, 4800),

    ("Manchar APMC", "Pune", "Potato", 1680, 1500, 1850, 128, 5100),
    ("Pune (Gultekdi)", "Pune", "Potato", 1890, 1700, 2060, 195, 9800),
    ("Nashik APMC", "Nashik", "Potato", 1740, 1580, 1900, 44, 4200),
    ("Phaltan APMC", "Satara", "Potato", 1620, 1480, 1760, 220, 3100),
    ("Rahuri APMC", "Ahmednagar", "Potato", 1590, 1420, 1750, 88, 2900),
]

DEFAULT_QUOTAS = [
    # (district, crop, harvest_month, season, quota_acres, logged_acres, hist_avg_price)
    ("Nashik", "Tomato", "Oct 2027", "Kharif", 500, 430, 1120),
    ("Nashik", "Onion", "Apr 2027", "Rabi", 800, 490, 2150),
    ("Nashik", "Potato", "Feb 2027", "Rabi", 300, 140, 1780),
    ("Nashik", "Soybean", "Nov 2027", "Kharif", 450, 210, 4650),
    ("Nashik", "Tur/Pulses", "Dec 2027", "Kharif", 350, 120, 7200),

    ("Pune", "Tomato", "Oct 2027", "Kharif", 480, 405, 1340),
    ("Pune", "Potato", "Feb 2027", "Rabi", 420, 285, 1850),
    ("Pune", "Onion", "Apr 2027", "Rabi", 520, 270, 2280),
    ("Pune", "Soybean", "Nov 2027", "Kharif", 360, 165, 4580),
    ("Pune", "Tur/Pulses", "Dec 2027", "Kharif", 280, 95, 7100),

    ("Ahmednagar", "Onion", "Apr 2027", "Rabi", 680, 565, 2090),
    ("Ahmednagar", "Tomato", "Oct 2027", "Kharif", 380, 230, 1290),
    ("Ahmednagar", "Potato", "Feb 2027", "Rabi", 220, 88, 1720),
    ("Ahmednagar", "Soybean", "Nov 2027", "Kharif", 420, 240, 4600),
    ("Ahmednagar", "Tur/Pulses", "Dec 2027", "Kharif", 300, 110, 7050),

    ("Satara", "Potato", "Feb 2027", "Rabi", 380, 195, 1790),
    ("Satara", "Onion", "Apr 2027", "Rabi", 410, 180, 2200),
    ("Satara", "Tomato", "Oct 2027", "Kharif", 320, 205, 1380),
    ("Satara", "Soybean", "Nov 2027", "Kharif", 390, 175, 4620),
    ("Satara", "Tur/Pulses", "Dec 2027", "Kharif", 260, 85, 7180),

    ("Jalna", "Onion", "Apr 2027", "Rabi", 480, 310, 2010),
    ("Jalna", "Soybean", "Nov 2027", "Kharif", 560, 460, 4490),
    ("Jalna", "Tur/Pulses", "Dec 2027", "Kharif", 420, 190, 7250),
    ("Jalna", "Tomato", "Oct 2027", "Kharif", 260, 115, 1260),
    ("Jalna", "Potato", "Feb 2027", "Rabi", 180, 62, 1690),
]


def get_conn() -> sqlite3.Connection:
    settings.sqlite_db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(settings.sqlite_db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    return conn


def init_db() -> None:
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS farmers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                phone TEXT UNIQUE,
                name TEXT NOT NULL,
                state TEXT NOT NULL DEFAULT 'Maharashtra',
                district TEXT NOT NULL,
                taluka TEXT,
                land_acres REAL NOT NULL DEFAULT 3.0,
                has_shed INTEGER NOT NULL DEFAULT 1,
                primary_crop TEXT NOT NULL DEFAULT 'Onion',
                language TEXT NOT NULL DEFAULT 'mr',
                farmer_id_masked TEXT,
                consent_dpdp INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS mandi_prices_cache (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                market TEXT NOT NULL,
                district TEXT NOT NULL,
                crop TEXT NOT NULL,
                modal_price REAL NOT NULL,
                min_price REAL NOT NULL,
                max_price REAL NOT NULL,
                distance_km REAL NOT NULL,
                arrivals_qtl REAL NOT NULL,
                flat_flag INTEGER NOT NULL DEFAULT 0,
                source TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                UNIQUE(market, district, crop)
            );

            CREATE TABLE IF NOT EXISTS sowing_quotas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                district TEXT NOT NULL,
                crop TEXT NOT NULL,
                harvest_month TEXT NOT NULL,
                season TEXT NOT NULL,
                quota_acres REAL NOT NULL,
                logged_acres REAL NOT NULL,
                hist_avg_price REAL NOT NULL,
                UNIQUE(district, crop, harvest_month)
            );

            CREATE TABLE IF NOT EXISTS sowing_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                farmer_phone TEXT,
                district TEXT NOT NULL,
                crop TEXT NOT NULL,
                harvest_month TEXT NOT NULL,
                acres REAL NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS storage_state (
                bin_code TEXT PRIMARY KEY,
                crop TEXT NOT NULL,
                scenario TEXT NOT NULL,
                probe_mode TEXT NOT NULL,
                harvest_days_ago INTEGER NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS season_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                season_label TEXT NOT NULL,
                crop TEXT NOT NULL,
                acres REAL NOT NULL,
                net_profit_inr REAL NOT NULL,
                spoilage_pct REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS stock_lots (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                bin_code TEXT UNIQUE NOT NULL,
                crop TEXT NOT NULL,
                storage_type TEXT NOT NULL,
                total_qtl REAL NOT NULL,
                remaining_qtl REAL NOT NULL,
                sold_qtl REAL NOT NULL DEFAULT 0,
                sorted_rot_qtl REAL NOT NULL DEFAULT 0,
                stored_days_ago INTEGER NOT NULL DEFAULT 0,
                probe_linked INTEGER NOT NULL DEFAULT 1,
                scenario TEXT NOT NULL DEFAULT 'fresh_jar',
                probe_mode TEXT NOT NULL DEFAULT 'BLE',
                updated_at TEXT NOT NULL
            );
            """
        )

        # Seed mandi fallback cache
        for market, district, crop, modal, mn, mx, dist, arr in DEFAULT_MANDIS:
            conn.execute(
                """
                INSERT OR IGNORE INTO mandi_prices_cache
                (market, district, crop, modal_price, min_price, max_price, distance_km, arrivals_qtl, flat_flag, source, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'cached_snapshot', ?)
                """,
                (market, district, crop, modal, mn, mx, dist, arr, now),
            )

        # Seed sowing quotas
        for row in DEFAULT_QUOTAS:
            conn.execute(
                """
                INSERT OR IGNORE INTO sowing_quotas
                (district, crop, harvest_month, season, quota_acres, logged_acres, hist_avg_price)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                row,
            )

        # Seed default bin state
        conn.execute(
            """
            INSERT OR IGNORE INTO storage_state
            (bin_code, crop, scenario, probe_mode, harvest_days_ago, updated_at)
            VALUES ('BIN-MH-042', 'Onion', 'fresh_jar', 'BLE', 22, ?)
            """,
            (now,),
        )

        # Seed season history if empty
        count = conn.execute("SELECT COUNT(*) FROM season_history").fetchone()[0]
        if count == 0:
            conn.executemany(
                "INSERT INTO season_history (season_label, crop, acres, net_profit_inr, spoilage_pct) VALUES (?, ?, ?, ?, ?)",
                [
                    ("Rabi 2025", "Onion", 2.0, 58400, 14.2),
                    ("Kharif 2025", "Tomato", 1.5, 29100, 18.5),
                    ("Rabi 2026", "Onion", 2.0, 74200, 6.4),
                ],
            )

        # Seed realistic active stock lots if empty
        lot_count = conn.execute("SELECT COUNT(*) FROM stock_lots").fetchone()[0]
        if lot_count == 0:
            conn.executemany(
                """
                INSERT INTO stock_lots
                (bin_code, crop, storage_type, total_qtl, remaining_qtl, sold_qtl, sorted_rot_qtl, stored_days_ago, probe_linked, scenario, probe_mode, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    ("BIN-MH-042", "Onion", "Kanda Chawl", 30.0, 26.0, 4.0, 0.0, 22, 1, "fresh_jar", "BLE", now),
                    ("BIN-MH-043", "Potato", "Ventilated Room", 18.0, 18.0, 0.0, 0.0, 14, 1, "fresh_jar", "BLE", now),
                    ("LOT-TOM-01", "Tomato", "Shaded Crates", 10.0, 9.0, 0.0, 1.0, 3, 0, "fresh_jar", "BLE", now),
                ],
            )

        # Seed anonymous peer sowing history (zero PII!) if Nashik has none yet
        nashik_logs = conn.execute("SELECT COUNT(*) FROM sowing_logs WHERE district = 'Nashik'").fetchone()[0]
        if nashik_logs == 0:
            conn.executemany(
                "INSERT INTO sowing_logs (farmer_phone, district, crop, harvest_month, acres, created_at) VALUES (NULL, ?, ?, ?, ?, ?)",
                [
                    ("Nashik", "Tomato", "Oct 2027", 3.5, now),
                    ("Nashik", "Tomato", "Oct 2027", 2.0, now),
                    ("Nashik", "Onion", "Apr 2027", 4.0, now),
                    ("Nashik", "Tur/Pulses", "Dec 2027", 2.5, now),
                    ("Pune", "Tomato", "Oct 2027", 5.0, now),
                    ("Pune", "Potato", "Feb 2027", 3.0, now),
                    ("Ahmednagar", "Onion", "Apr 2027", 4.5, now),
                    ("Jalna", "Soybean", "Nov 2027", 6.0, now),
                ],
            )
        conn.commit()
