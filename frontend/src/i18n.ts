import type { Lang, QuotaRow, SchemeLink } from "./types";

const DEV_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

/** Convert ASCII digits 0-9 to Devanagari ०-९ for Marathi & Hindi */
export function locDigits(val: string | number, lang: Lang): string {
  const s = String(val);
  if (lang === "en") return s;
  return s.replace(/[0-9]/g, (d) => DEV_DIGITS[Number(d)]);
}

/** Format Indian-grouped integer/float with localized digits */
export function fmtNum(val: number, lang: Lang, decimals = 0): string {
  const fixed = decimals > 0 ? Number(val).toFixed(decimals) : String(Math.round(val));
  const [intPart, decPart] = fixed.split(".");
  const grouped = Number(intPart).toLocaleString("en-IN");
  const joined = decPart !== undefined ? `${grouped}.${decPart}` : grouped;
  return locDigits(joined, lang);
}

/** Format Indian Rupee amount with localized digits */
export function fmtINR(val: number, lang: Lang): string {
  const sign = val < 0 ? "-" : "";
  return `${sign}₹${fmtNum(Math.abs(val), lang)}`;
}

/** Format percentage with localized digits */
export function fmtPct(val: number, lang: Lang, decimals = 0): string {
  return `${fmtNum(val, lang, decimals)}%`;
}

/** Format ISO date string YYYY-MM-DD with localized digits */
export function fmtDate(iso: string, lang: Lang): string {
  return locDigits((iso || "").slice(0, 10), lang);
}

export function tCrop(crop: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    Onion: { en: "Onion", mr: "कांदा", hi: "प्याज" },
    Tomato: { en: "Tomato", mr: "टोमॅटो", hi: "टमाटर" },
    Potato: { en: "Potato", mr: "बटाटा", hi: "आलू" },
    Soybean: { en: "Soybean", mr: "सोयाबीन", hi: "सोयाबीन" },
    "Tur/Pulses": { en: "Tur / Pulses", mr: "तूर / कडधान्य", hi: "तूर / दालें" },
    TOP: { en: "TOP Crops", mr: "TOP पिके", hi: "TOP फसलें" },
  };
  return map[crop]?.[lang] ?? crop;
}

export function tDistrict(d: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    Nashik: { en: "Nashik", mr: "नाशिक", hi: "नासिक" },
    Pune: { en: "Pune", mr: "पुणे", hi: "पुणे" },
    Ahmednagar: { en: "Ahmednagar", mr: "अहमदनगर", hi: "अहमदनगर" },
    Satara: { en: "Satara", mr: "सातारा", hi: "सतारा" },
    Jalna: { en: "Jalna", mr: "जालना", hi: "जालना" },
    Niphad: { en: "Niphad", mr: "निफाड", hi: "निफाड़" },
    Junnar: { en: "Junnar", mr: "जुन्नर", hi: "जुन्नर" },
    Rahuri: { en: "Rahuri", mr: "राहुरी", hi: "राहुरी" },
    Phaltan: { en: "Phaltan", mr: "फलटण", hi: "फलटण" },
  };
  return map[d]?.[lang] ?? d;
}

export function tFarmerName(name: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    "Ramesh Patil": { en: "Ramesh Patil", mr: "रमेश पाटील", hi: "रमेश पाटिल" },
    "Sunita Deshmukh": { en: "Sunita Deshmukh", mr: "सुनीता देशमुख", hi: "सुनीता देशमुख" },
    "Mahesh Shinde": { en: "Mahesh Shinde", mr: "महेश शिंदे", hi: "महेश शिंदे" },
    "Kavita Jadhav": { en: "Kavita Jadhav", mr: "कविता जाधव", hi: "कविता जाधव" },
    "Guest Farmer": { en: "Guest Farmer", mr: "पाहुणे शेतकरी", hi: "अतिथि किसान" },
    "Kisan Mitra": { en: "Kisan Mitra", mr: "किसान मित्र", hi: "किसान मित्र" },
  };
  return map[name]?.[lang] ?? name;
}

export function tMarket(m: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    "Lasalgaon APMC": { en: "Lasalgaon APMC", mr: "लासलगाव बाजार समिती", hi: "लासलगांव मंडी" },
    "Pimpalgaon APMC": { en: "Pimpalgaon APMC", mr: "पिंपळगाव बाजार समिती", hi: "पिंपलगांव मंडी" },
    "Nashik APMC": { en: "Nashik APMC", mr: "नाशिक बाजार समिती", hi: "नासिक मंडी" },
    "Pune (Gultekdi)": { en: "Pune (Gultekdi)", mr: "पुणे (गुलटेकडी)", hi: "पुणे (गुलटेकड़ी)" },
    "Manchar APMC": { en: "Manchar APMC", mr: "मंचर बाजार समिती", hi: "मंचर मंडी" },
    "Junnar (Narayangaon)": { en: "Junnar (Narayangaon)", mr: "जुन्नर (नारायणगाव)", hi: "जुन्नर (नारायणगांव)" },
    "Sangamner APMC": { en: "Sangamner APMC", mr: "संगमनेर बाजार समिती", hi: "संगमनेर मंडी" },
    "Phaltan APMC": { en: "Phaltan APMC", mr: "फलटण बाजार समिती", hi: "फलटण मंडी" },
    "Rahuri APMC": { en: "Rahuri APMC", mr: "राहुरी बाजार समिती", hi: "राहुरी मंडी" },
  };
  return map[m]?.[lang] ?? m;
}

export function tStorageType(st: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    "Kanda Chawl": { en: "Kanda Chawl", mr: "कांदा चाळ", hi: "प्याज चाळ" },
    "Ventilated Room": { en: "Ventilated Room", mr: "हवेशीर खोली", hi: "हवादार कमरा" },
    "Shaded Crates": { en: "Shaded Crates", mr: "सावलीतील क्रेट", hi: "छायादार क्रेट" },
  };
  return map[st]?.[lang] ?? st;
}

export function tSeason(s: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    Kharif: { en: "Kharif", mr: "खरीप", hi: "खरीफ" },
    Rabi: { en: "Rabi", mr: "रब्बी", hi: "रबी" },
    Zaid: { en: "Zaid", mr: "उन्हाळी", hi: "जायद" },
  };
  return map[s]?.[lang] ?? s;
}

export function tSeasonLabel(lbl: string, lang: Lang): string {
  const replaced = lbl
    .replace("Rabi", tSeason("Rabi", lang))
    .replace("Kharif", tSeason("Kharif", lang))
    .replace("Zaid", tSeason("Zaid", lang));
  return locDigits(replaced, lang);
}

export function tMonth(m: string, lang: Lang): string {
  const mMap: Record<string, Record<Lang, string>> = {
    Feb: { en: "Feb", mr: "फेब्रु", hi: "फर" },
    Apr: { en: "Apr", mr: "एप्रि", hi: "अप्रै" },
    Oct: { en: "Oct", mr: "ऑक्टो", hi: "अक्टू" },
    Nov: { en: "Nov", mr: "नोव्हें", hi: "नवं" },
    Dec: { en: "Dec", mr: "डिसें", hi: "दिसं" },
  };
  const parts = (m || "").split(" ");
  if (parts.length === 2) {
    return `${mMap[parts[0]]?.[lang] ?? parts[0]} ${locDigits(parts[1], lang)}`;
  }
  return locDigits(m, lang);
}

export function tUnit(u: string, lang: Lang): string {
  if (u.includes("50 kg")) {
    return lang === "mr" ? "५० किलो गोण्या" : lang === "hi" ? "५० किलो बोरे" : "50 kg sacks";
  }
  if (u.includes("20 kg")) {
    return lang === "mr" ? "२० किलो क्रेट" : lang === "hi" ? "२० किलो क्रेट" : "20 kg crates";
  }
  return locDigits(u, lang);
}

export function tIrrigation(irr: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    drip: { en: "Drip", mr: "ठिबक", hi: "ड्रिप" },
    flood: { en: "Flood", mr: "पाट", hi: "पाट" },
    rainfed: { en: "Rainfed", mr: "कोरडवाहू", hi: "वर्षा आधारित" },
  };
  return map[irr]?.[lang] ?? irr;
}

export function tLevel(lvl: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    GREEN: { en: "SAFE", mr: "सुरक्षित", hi: "सुरक्षित" },
    AMBER: { en: "CAUTION", mr: "सावधान", hi: "सावधान" },
    RED: { en: "CRITICAL", mr: "तातडीचे", hi: "गंभीर" },
  };
  return map[lvl]?.[lang] ?? lvl;
}

export function tRisk(r: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    LOW: { en: "LOW", mr: "कमी", hi: "कम" },
    MEDIUM: { en: "MEDIUM", mr: "मध्यम", hi: "मध्यम" },
    HIGH: { en: "HIGH", mr: "जास्त", hi: "उच्च" },
  };
  return map[r]?.[lang] ?? r;
}

export function tVerdict(v: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    DIVERT_MANDI: { en: "DIVERT MANDI", mr: "दुसऱ्या बाजारात न्या", hi: "दूसरी मंडी चुनें" },
    SELL_NOW: { en: "SELL NOW", mr: "आजच विका", hi: "आज ही बेचें" },
    HOLD: { en: "HOLD", mr: "काही दिवस थांबा", hi: "कुछ दिन रुकें" },
    RESCUE_SELL_NOW: { en: "RESCUE / SELL NOW", mr: "तातडीने वाचवा / विका", hi: "तुरंत बचाएं / बेचें" },
  };
  return map[v]?.[lang] ?? v;
}

export function tFsm(fsm: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    MONITOR_GREEN: { en: "Monitoring Safe", mr: "सामान्य देखरेख", hi: "सामान्य निगरानी" },
    VENTILATE_DEW_OK: { en: "Ventilating Safe", mr: "सुरक्षित हवा सुरू", hi: "सुरक्षित वेंटिलेशन" },
    ALERT_AMBER_TREND: { en: "Early Rot Trend", mr: "सड वाढण्याचे संकेत", hi: "शुरुआती सड़न संकेत" },
    CRITICAL_RED_RESCUE: { en: "Critical Rot Alert", mr: "तीव्र सड अलर्ट", hi: "गंभीर सड़न अलर्ट" },
    OFFLINE_NVS_BUFFER: { en: "Offline Buffer", mr: "ऑफलाइन मेमरी", hi: "ऑफलाइन बफर" },
    SENSOR_FAULT_DEGRADED: { en: "Thermal Fallback", mr: "हवामान अंदाज मोड", hi: "मौसम अनुमान मोड" },
  };
  return map[fsm]?.[lang] ?? fsm;
}

export function tScenario(key: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    fresh_jar: { en: "Fresh Onion Jar", mr: "ताजा कांदा बरणी", hi: "ताज़ा प्याज जार" },
    early_rot_jar: { en: "Early Rot Jar (Rising VOC)", mr: "सुरुवातीची सड बरणी", hi: "शुरुआती सड़न जार" },
    heavy_rot_jar: { en: "Critical Rot Jar (Action Now)", mr: "तीव्र सड बरणी", hi: "गंभीर सड़न जार" },
    monsoon_outside_test: { en: "Monsoon Humid (Dew Block)", mr: "पावसाळी दमट हवा (पंखा बंद)", hi: "बरसाती नमी (पंखा बंद)" },
    sensor_fault: { en: "Sensor Fault Fallback", mr: "सेन्सर बिघाड (पर्याय)", hi: "सेंसर खराबी (विकल्प)" },
  };
  return map[key]?.[lang] ?? key;
}

export function tFanStatus(status: string, lang: Lang): string {
  if (status === "SAFE_ON") return lang === "mr" ? "पंखा सुरू" : lang === "hi" ? "पंखा चालू" : "FAN ON";
  if (status === "BLOCKED_HUMID") return lang === "mr" ? "पंखा बंद (दमट)" : lang === "hi" ? "बंद (नमी अधिक)" : "BLOCKED";
  return lang === "mr" ? "तयार स्थितीत" : lang === "hi" ? "तैयार स्थिति" : "STANDBY";
}

export function tFanReason(status: string, rhIn: number, rhOut: number, lang: Lang): string {
  if (status === "BLOCKED_HUMID") {
    return lang === "mr"
      ? `अडवले: बाहेरील हवा (${fmtPct(rhOut, lang)} दमट) आतील हवेपेक्षा जास्त ओलसर आहे. पंखा सुरू केल्यास सड वाढेल.`
      : lang === "hi"
        ? `रोका गया: बाहरी हवा (${fmtPct(rhOut, lang)} नमी) अंदर से ज्यादा गीली है। पंखा चलाने से सड़न बढ़ेगी।`
        : `BLOCKED: Outside air (${rhOut}% RH) is wetter than inside. Running the fan pulls moisture inside.`;
  }
  if (status === "SAFE_ON") {
    return lang === "mr"
      ? `सुरक्षित सुरू: बाहेरील हवा (${fmtPct(rhOut, lang)}) आतील हवेपेक्षा (${fmtPct(rhIn, lang)}) कोरडी आहे.`
      : lang === "hi"
        ? `सुरक्षित चालू: बाहरी हवा (${fmtPct(rhOut, lang)}) अंदर की हवा (${fmtPct(rhIn, lang)}) से सूखी है।`
        : `SAFE ON: Outside air (${rhOut}% RH) is drier than inside (${rhIn}% RH).`;
  }
  return lang === "mr"
    ? "सामान्य स्थिती: आतील दमटपणा व गॅसचे प्रमाण सुरक्षित मर्यादेत आहे."
    : lang === "hi"
      ? "सामान्य स्थिति: अंदर की नमी और गैस का स्तर सुरक्षित सीमा में है।"
      : "STANDBY: Heap humidity and gas trend are within normal baseline.";
}

export function tQuotaAdvice(q: QuotaRow, lang: Lang): string {
  const u = fmtPct(q.utilization_pct, lang);
  const rem = fmtNum(q.remaining_acres, lang);
  if (q.glut_level === "RED") {
    return lang === "mr"
      ? `जास्त आवक धोका (${u} भरले) — लागवड ३ आठवडे पुढे ढकला किंवा इतर पीक निवडा.`
      : lang === "hi"
        ? `अधिक आवक जोखिम (${u} भरा) — बुआई ३ हफ्ते टालें या दूसरी फसल चुनें।`
        : `HIGH GLUT RISK (${q.utilization_pct}% full) — shift sowing 3 wks or pick lower-quota crop.`;
  }
  if (q.glut_level === "AMBER") {
    return lang === "mr"
      ? `मध्यम गर्दी (${u} भरले) — क्षेत्र ३०-४०% पर्यंत मर्यादित ठेवा.`
      : lang === "hi"
        ? `मध्यम भीड़ (${u} भरा) — क्षेत्रफल ३०-४०% तक सीमित रखें।`
        : `Moderate crowding (${q.utilization_pct}% full) — cap acreage at 30-40%.`;
  }
  return lang === "mr"
    ? `सुरक्षित संधी (${rem} एकर कोटा शिल्लक) — संतुलित बाजार अंदाज.`
    : lang === "hi"
      ? `सुरक्षित अवसर (${rem} एकड़ कोटा बाकी) — संतुलित बाजार अनुमान।`
      : `Safe window (${q.remaining_acres} ac quota left) — good balance vs. historical arrivals.`;
}

export function tScheme(s: SchemeLink, lang: Lang) {
  return {
    name: lang === "mr" ? s.name_mr || s.name : lang === "hi" ? s.name_hi || s.name : s.name,
    category: lang === "mr" ? s.category_mr || s.category : lang === "hi" ? s.category_hi || s.category : s.category,
    desc: lang === "mr" ? s.desc_mr || s.desc : lang === "hi" ? s.desc_hi || s.desc : s.desc,
    url: s.url,
  };
}

export function tCycleLabel(cycle: string, lang: Lang): string {
  if (cycle.includes("Cycle 1")) return lang === "mr" ? "हंगाम १ (खरीप)" : lang === "hi" ? "चक्र १ (खरीफ)" : cycle;
  if (cycle.includes("Cycle 2")) return lang === "mr" ? "हंगाम २ (रब्बी)" : lang === "hi" ? "चक्र २ (रबी)" : cycle;
  return lang === "mr" ? "हंगाम ३ (उन्हाळी)" : lang === "hi" ? "चक्र ३ (जायद / गर्मी)" : cycle;
}

export function tProfileLabel(landAcres: number, lang: Lang): string {
  if (landAcres < 3) {
    return lang === "mr"
      ? "लहान शेतकरी (<३ एकर) — जोखीम कमी करणारी विभागलेली लागवड"
      : lang === "hi"
        ? "छोटा किसान (<३ एकड़) — जोखिम घटाने वाली संतुलित बुआई"
        : "Smallholder (<3 ac) — Staggered Risk-Buffer Portfolio";
  }
  if (landAcres < 5) {
    return lang === "mr"
      ? "मध्यम शेतकरी (३–५ एकर) — संतुलित साठवण व रोख प्रवाह"
      : lang === "hi"
        ? "मध्यम किसान (३–५ एकड़) — संतुलित भंडारण व नकदी"
        : "Mid-Size (3–5 ac) — Balanced Storage + Cashflow";
  }
  return lang === "mr"
    ? "मोठा शेतकरी (५+ एकर) — मोठी साठवण व २५% पर्यायी पीक"
    : lang === "hi"
      ? "बड़ा किसान (५+ एकड़) — बड़ा भंडारण व २५% वैकल्पिक फसल"
      : "Large Farm (5+ ac) — Bulk Storage + 25% Hedge Split";
}

export function tCyclePlan(idx: number, landAcres: number, hasShed: boolean, lang: Lang, fallback: string): string {
  if (lang === "en") return fallback;
  const pulses = tCrop("Tur/Pulses", lang);
  const soy = tCrop("Soybean", lang);
  const onion = tCrop("Onion", lang);
  const potato = tCrop("Potato", lang);
  if (idx === 0) {
    return lang === "mr"
      ? `६०% ${pulses} + ४०% ${soy} विभागून लागवड करा (२ आठवड्यांचे अंतर ठेवा).`
      : `६०% ${pulses} + ४०% ${soy} बांटकर बोएं (२ हफ्ते का अंतर रखें)।`;
  }
  if (idx === 1) {
    if (hasShed) {
      return landAcres >= 5
        ? lang === "mr"
          ? `७५% ${onion} (मोठी साठवण) + २५% ${potato} पर्यायी पीक.`
          : `७५% ${onion} (बड़ा भंडार) + २५% ${potato} वैकल्पिक फसल।`
        : lang === "mr"
          ? `७०% ${onion} (चाळीत साठवण) + ३०% ${potato} पर्याय.`
          : `७०% ${onion} (चाळ भंडारण) + ३०% ${potato} विकल्प।`;
    }
    return lang === "mr"
      ? `${onion} / ${potato} ताजे लवकर विका (चाळ नसल्यास दीर्घ साठवण टाळा).`
      : `${onion} / ${potato} ताजा जल्दी बेचें (भंडार न हो तो लंबी स्टोरेज टालें)।`;
  }
  return lang === "mr"
    ? "कमी कालावधीचे मूग / पालेभाज्या किंवा जमिनीची विश्रांती व चाळ स्वच्छता."
    : "कम समय वाली मूंग / पत्तेदार सब्जी या खेत विश्राम और गोदाम सफाई।";
}

export function tHourLabel(hr: string, lang: Lang): string {
  if (lang === "en") return hr;
  return locDigits(hr.replace("T-", "-").replace("h", lang === "mr" ? "ता" : "घं"), lang);
}

export const QUICK_QS_I18N: Record<Lang, string[]> = {
  en: [
    "Bad smell in bottom layer of onion chawl",
    "Should I run fan during monsoon humidity?",
    "How to extend tomato shelf life without cold room?",
    "How to sell Grade B or soft produce?",
    "Which subsidy is available for kanda chawl storage?",
  ],
  mr: [
    "कांदा चाळीत खालच्या थरात खराब वास व सड येत आहे",
    "पावसाळी दमट हवेत पंखा चालू करावा का?",
    "कोल्ड रूमशिवाय टोमॅटो जास्त दिवस कसे टिकवावे?",
    "ग्रेड B किंवा मऊ माल कुठे व कसा विकावा?",
    "कांदा चाळ साठवणुकीसाठी कोणते अनुदान उपलब्ध आहे?",
  ],
  hi: [
    "प्याज चाळ की निचली परत में खराब गंध व सड़न है",
    "बरसात में पंखा चलाएं या नहीं?",
    "बिना कोल्ड रूम के टमाटर कैसे सुरक्षित रखें?",
    "ग्रेड B या नरम उपज कहां और कैसे बेचें?",
    "प्याज चाळ भंडारण के लिए कौन सी सब्सिडी मिलती है?",
  ],
};

export const UI_TEXT: Record<
  Lang,
  {
    brandName: string;
    brandTagline: string;
    pilotBadge: string;
    tabs: { storage: string; sell: string; radar: string; help: string };
    hearBtn: string;
    nextStep: string;
    offline: string;
    online: string;
    noNet: string;
    phoneView: string;
    fullView: string;
    safeDaysLeft: string;
    exit: string;
    acUnit: string;
    qtlUnit: string;
    kmUnit: string;
    daysUnit: string;
    sqFtUnit: string;
    cropNames: Record<string, string>;
    // Landing
    heroBadge: string;
    heroTitle: string;
    heroSub: string;
    openApp: string;
    instantDemo: string;
    feat0: string;
    feat1: string;
    feat2: string;
    lostPerYr: string;
    impactCheck: string;
    simulatedTag: string;
    withoutKp: string;
    withKp: string;
    estNetPocket: string;
    spoilageLoss: string;
    mandiChoice: string;
    withNote: string;
    withoutNote: string;
    withMarket: string;
    withoutMarket: string;
    impactDisclaimer: string;
    tryCalcTag: string;
    calcTitle: string;
    calcBadge: string;
    selectCrop: string;
    landArea: string;
    irrType: string;
    dripLabel: string;
    floodLabel: string;
    rainfedLabel: string;
    expectedProduce: string;
    rangeLabel: string;
    estGross: string;
    atRate: string;
    estInput: string;
    storageNeeded: string;
    estNetMargin: string;
    saveToStock: string;
    flowTitle: string;
    flowSub: string;
    stepLabel: string;
    steps: { title: string; desc: string }[];
    demoTitle: string;
    sandboxBadge: string;
    enterAsRamesh: string;
    enterAsSunita: string;
    rameshMeta: string;
    sunitaMeta: string;
    globalTitle: string;
    globalItems: { name: string; desc: string }[];
    portalsTitle: string;
    portalsSub: string;
    verifiedLinks: string;
    // Login
    backHome: string;
    setupTitle: string;
    setupSub: string;
    step1Lang: string;
    optFarmerId: string;
    autoFill: string;
    dpdpConsent: string;
    mobileLabel: string;
    otpLabel: string;
    districtLabel: string;
    primaryCropLabel: string;
    landSizeLabel: string;
    lt2ac: string;
    ac2to5: string;
    gt5ac: string;
    expectedHarvestPrefix: string;
    hasShedLabel: string;
    continueApp: string;
    guestStart: string;
    // Storage
    inventoryTitle: string;
    activeLots: string;
    storedWord: string;
    soldWord: string;
    sortedRotWord: string;
    addLot: string;
    saveLot: string;
    useEstBtn: string;
    linkProbe: string;
    leftWord: string;
    sold5Btn: string;
    rot1Btn: string;
    leadTimeNote: string;
    dewPointTitle: string;
    insideBin: string;
    outsideLbl: string;
    liveWord: string;
    cachedWord: string;
    rhWord: string;
    tomatoClockTitle: string;
    noSensorBadge: string;
    daysLeftSuffix: string;
    tomatoClockNote: string;
    trendTitle: string;
    driftScore: string;
    demoSimBadge: string;
    chartLegend: string;
    simTitle: string;
    blePrice: string;
    gsmPrice: string;
    loadingStorage: string;
    // Sell & Paisa
    liveAgmarknet: string;
    cachedSnapshot: string;
    lotSizeLabel: string;
    syncedLabel: string;
    downsideLbl: string;
    baseNetLbl: string;
    bestHoldLbl: string;
    advisoryDisclaimer: string;
    nearbyApmcs: string;
    bestNetBadge: string;
    rawLbl: string;
    commLbl: string;
    freightLbl: string;
    netTodayLbl: string;
    gradeTitle: string;
    noJetsonBadge: string;
    testGradeA: string;
    testGradeB: string;
    testRotC: string;
    uploadPhoto: string;
    analyzingPhoto: string;
    gradeWord: string;
    spotProxy: string;
    geminiNotePrefix: string;
    shareWaBtn: string;
    myPaisaTitle: string;
    estLossPrevented: string;
    storageCostLbl: string;
    cropRiskLbl: string;
    probePaybackLbl: string;
    sackSavedLbl: string;
    pastSeasonLog: string;
    rotWord: string;
    loadingMandi: string;
    // Crop Radar
    landCalcTitle: string;
    estimateBadge: string;
    expectedHarvestLbl: string;
    needsShedPrefix: string;
    peerTitle: string;
    noNamesBadge: string;
    peerSubPrefix: string;
    peerSubSuffix: string;
    noPeers: string;
    farmersWord: string;
    quotasTitleSuffix: string;
    liveSqliteBadge: string;
    antiHerdNote: string;
    loggedWord: string;
    yourEstPrefix: string;
    scoreWord: string;
    logIntentTitle: string;
    rebalanceBtn: string;
    updatingBtn: string;
    loggedToastPrefix: string;
    loggedToastSuffix: string;
    loadingRadar: string;
    // Help & Schemes
    copilotTitle: string;
    geminiGrounded: string;
    offlineTfidf: string;
    copilotSub: string;
    askPlaceholder: string;
    sourceLabel: string;
    matchedCardsTitle: string;
    portalsHeader: string;
    // Voices
    welcomeSpeech: string;
  }
> = {
  en: {
    brandName: "KotharPulse",
    brandTagline: "Harvest Storage, Yield & Mandi Companion",
    pilotBadge: "MH PILOT",
    tabs: { storage: "Storage", sell: "Sell & Paisa", radar: "Crop Radar", help: "Help" },
    hearBtn: "Tap to Hear",
    nextStep: "Next Step",
    offline: "Offline Test",
    online: "Live Mode",
    noNet: "NO NET",
    phoneView: "Phone View",
    fullView: "Full View",
    safeDaysLeft: "Safe Days Left",
    exit: "Exit",
    acUnit: "ac",
    qtlUnit: "qtl",
    kmUnit: "km",
    daysUnit: "d",
    sqFtUnit: "sq ft",
    cropNames: { Onion: "Onion", Tomato: "Tomato", Potato: "Potato" },
    heroBadge: "NABCONS 2022: ₹16,811 Cr/yr lost in India’s TOP crops",
    heroTitle: "Track Every Sack. Beat Storage Rot. Sell for Real Profit.",
    heroSub:
      "India’s offline-first farmer web app for Tomato, Onion & Potato: stock inventory, land-area yield calculator, bottom-layer rot alerts, net mandi profit, and anonymous peer sowing trends.",
    openApp: "Open Farmer App",
    instantDemo: "Instant Demo (Ramesh · Nashik)",
    feat0: "₹0 Software Entry",
    feat1: "Optional ₹1,150 BLE Probe",
    feat2: "Marathi · Hindi · English",
    lostPerYr: "lost/yr",
    impactCheck: "5-Second Impact Check",
    simulatedTag: "SIMULATED · 30 QTL ONION",
    withoutKp: "Without KotharPulse",
    withKp: "With KotharPulse",
    estNetPocket: "Estimated Net Pocket Return",
    spoilageLoss: "Spoilage Loss",
    mandiChoice: "Mandi Choice",
    withNote: "Early AMBER bottom-layer alert + freight-adjusted APMC routing saved ~₹14,600.",
    withoutNote: "Hidden bottom-layer rot caught late; sold into a local glut at lower price.",
    withMarket: "Pimpalgaon APMC (Diverted)",
    withoutMarket: "Local APMC (Distress Sale)",
    impactDisclaimer: "Illustrative Nashik example deducting tempo freight + 6% APMC fee. Advisory only.",
    tryCalcTag: "Try Instant Land-to-Harvest Calculator",
    calcTitle: "How Much Produce Will Your Land Make?",
    calcBadge: "ICAR Maharashtra Yield Benchmarks",
    selectCrop: "Select Crop",
    landArea: "Land Area",
    irrType: "Irrigation Type",
    dripLabel: "Drip (+15%)",
    floodLabel: "Flood (Std)",
    rainfedLabel: "Rainfed (-22%)",
    expectedProduce: "Approx. Expected Produce",
    rangeLabel: "Range",
    estGross: "Est. Gross Harvest Value",
    atRate: "At",
    estInput: "Est. input",
    storageNeeded: "Storage space needed",
    estNetMargin: "Est. net margin",
    saveToStock: "Save to My Stock →",
    flowTitle: "One Simple 4-Step Linear Farmer Flow",
    flowSub:
      "Zero complex menus — move straight from stored sacks to mandi profit, peer sowing trends, and official schemes.",
    stepLabel: "STEP",
    steps: [
      { title: "Stock & Spoilage", desc: "Track stored sacks (sold / sorted rot), live dew-point fan control & bottom-layer rot alerts." },
      { title: "Sell, Grade & Paisa", desc: "Compare APMCs after 6% fee + diesel freight, grade A/B/C photos, and share WhatsApp rescue lots." },
      { title: "Anonymous Sowing Radar", desc: "See what nearby farmers anonymously planned, avoid crowded crops & estimate land-based yield." },
      { title: "ICAR Help & Portals", desc: "Offline storage answer cards + live Gemini Marathi/Hindi voice + direct links to NABARD & MahaDBT." },
    ],
    demoTitle: "1-Click Sandbox Demo Accounts (No Login Wall)",
    sandboxBadge: "PROTOTYPE SANDBOX",
    enterAsRamesh: "Enter as Ramesh →",
    enterAsSunita: "Enter as Sunita →",
    rameshMeta: "3.0 ac · Niphad, Nashik · Onion + Shed",
    sunitaMeta: "6.0 ac · Junnar, Pune · Tomato + Bulk",
    globalTitle: "Global Patterns, Indian Price",
    globalItems: [
      { name: "Netherlands (Omnivent):", desc: "Bottom-layer gas & dew-point ventilation." },
      { name: "Kenya / Nigeria (ColdHubs):", desc: "Pay-as-you-use FPO sharing + SMS alerts." },
      { name: "Israel (Clarifruit):", desc: "Objective smartphone grading to stop unfair cuts." },
      { name: "Japan / Korea (e-Kakashi):", desc: "Simple action cards + pre-harvest glut warnings." },
    ],
    portalsTitle: "Connected Official Portals & Financial Aid",
    portalsSub: "Direct verified outbound links — KotharPulse complements government platforms instead of duplicating them.",
    verifiedLinks: "VERIFIED LINKS",
    backHome: "Back to Home",
    setupTitle: "Simple Farmer Setup",
    setupSub: "Prototype login — takes 15 seconds. Use Demo OTP 1234 or Guest mode.",
    step1Lang: "1. Choose Language / भाषा निवडा",
    optFarmerId: "Optional: 11-Digit AgriStack Farmer ID",
    autoFill: "Auto-Fill",
    dpdpConsent: "DPDP consent to read farm profile (no Aadhaar stored)",
    mobileLabel: "Mobile Number",
    otpLabel: "Demo OTP",
    districtLabel: "District (MH Pilot)",
    primaryCropLabel: "Primary Crop",
    landSizeLabel: "Land Size (Shapes yield estimate & 3-cycle plan)",
    lt2ac: "< 2 Acres",
    ac2to5: "2 – 5 Acres",
    gt5ac: "5+ Acres",
    expectedHarvestPrefix: "Approx. expected harvest:",
    hasShedLabel: "I have a storage shed / kanda chawl",
    continueApp: "Continue to App",
    guestStart: "Guest Start",
    inventoryTitle: "My Stored Stock Inventory",
    activeLots: "active lots",
    storedWord: "stored",
    soldWord: "sold",
    sortedRotWord: "sorted rot",
    addLot: "Add Lot",
    saveLot: "Save Lot",
    useEstBtn: "Use Land Est.",
    linkProbe: "Link spear-probe",
    leftWord: "left",
    sold5Btn: "-5 qtl Sold",
    rot1Btn: "-1 qtl Sorted Rot",
    leadTimeNote: "Early-warning cue (pilot hypothesis, not lab ppm).",
    dewPointTitle: "Dew-Point Fan Rule",
    insideBin: "Inside Bin",
    outsideLbl: "Outside",
    liveWord: "Live",
    cachedWord: "Cached",
    rhWord: "RH",
    tomatoClockTitle: "₹0 Tomato Thermal Clock",
    noSensorBadge: "NO SENSOR",
    daysLeftSuffix: "days left",
    tomatoClockNote: "Zero-hardware thermal estimate (breaker-stage tomatoes in shade).",
    trendTitle: "Humidity-Compensated VOC Trend (EWMA Residual)",
    driftScore: "Drift score",
    demoSimBadge: "DEMO SIMULATED",
    chartLegend: "RH-adj. VOC",
    simTitle: "2-Jar Live Probe Simulator",
    blePrice: "BLE ₹1,150",
    gsmPrice: "GSM ₹1,550",
    loadingStorage: "Loading live weather, stock lots & sensor status...",
    liveAgmarknet: "LIVE AGMARKNET",
    cachedSnapshot: "CACHED SNAPSHOT",
    lotSizeLabel: "Lot Size to Sell / Hold",
    syncedLabel: "Synced",
    downsideLbl: "Downside",
    baseNetLbl: "Base Net",
    bestHoldLbl: "Best Hold",
    advisoryDisclaimer:
      "Advisory estimate, not a price guarantee. Policy shocks (e.g., export bans) can shift mandi rates rapidly.",
    nearbyApmcs: "Nearby APMCs (After 6% Fee & Tempo Freight)",
    bestNetBadge: "BEST NET",
    rawLbl: "Raw",
    commLbl: "Comm.",
    freightLbl: "Freight",
    netTodayLbl: "Net Today",
    gradeTitle: "1-Photo A/B/C Grade & Rescue Exit",
    noJetsonBadge: "NO JETSON NANO",
    testGradeA: "Test Grade A",
    testGradeB: "Test Grade B",
    testRotC: "Test Rot C",
    uploadPhoto: "Upload Real Sample Photo",
    analyzingPhoto: "Analyzing photo...",
    gradeWord: "Grade",
    spotProxy: "spot proxy",
    geminiNotePrefix: "Gemini note:",
    shareWaBtn: "Share Rescue Lot Card on WhatsApp",
    myPaisaTitle: "My Paisa & Risk Summary",
    estLossPrevented: "Est. Loss Prevented",
    storageCostLbl: "Storage Cost",
    cropRiskLbl: "Crop Risk Score",
    probePaybackLbl: "Probe Payback",
    sackSavedLbl: "~1 sack saved",
    pastSeasonLog: "Past Season Log (Sample)",
    rotWord: "rot",
    loadingMandi: "Calculating net profit across nearby APMCs...",
    landCalcTitle: "Land-Area Produce Calculator",
    estimateBadge: "ESTIMATE",
    expectedHarvestLbl: "Expected Harvest",
    needsShedPrefix: "Needs ~",
    peerTitle: "Nearby Farmers Planned (Anonymous)",
    noNamesBadge: "NO NAMES",
    peerSubPrefix: "Aggregate intent logged in",
    peerSubSuffix: "— helps you avoid planting what everyone else already picked.",
    noPeers: "No peer entries yet. Be the first to log below!",
    farmersWord: "farmers",
    quotasTitleSuffix: "Safe-Sowing Quotas (Anti-Herd)",
    liveSqliteBadge: "LIVE SQLITE",
    antiHerdNote: "Once a crop hits ≥80% quota, its recommendation rank drops automatically for later farmers.",
    loggedWord: "logged",
    yourEstPrefix: "Your est:",
    scoreWord: "Score",
    logIntentTitle: "Log My Sowing Intent (Anonymously Shared!)",
    rebalanceBtn: "Log Acres & Rebalance",
    updatingBtn: "Updating quotas...",
    loggedToastPrefix: "Logged",
    loggedToastSuffix: "Anonymous peer count & quotas rebalanced live.",
    loadingRadar: "Loading yield calc, peer sowing pulse & quotas...",
    copilotTitle: "Post-Harvest ICAR Guide & Co-Pilot",
    geminiGrounded: "GEMINI GROUNDED",
    offlineTfidf: "OFFLINE TF-IDF",
    copilotSub: "Focused strictly on storage & mandi decisions — complements MahaVISTAAR-AI.",
    askPlaceholder: "Ask about onion rot, fan rule, mandi fees...",
    sourceLabel: "Source",
    matchedCardsTitle: "Matched Offline ICAR / FAO Cards",
    portalsHeader: "Connected Official Government Portals",
    welcomeSpeech: "Welcome to KotharPulse. Enter your mobile number with demo OTP 1234, or start as guest.",
  },

  mr: {
    brandName: "कोठारपल्स",
    brandTagline: "साठवण, उत्पादन व बाजार समिती साथी",
    pilotBadge: "महा. पायलट",
    tabs: { storage: "साठवण", sell: "विक्री व पैसा", radar: "पीक रडार", help: "मदत" },
    hearBtn: "ऐकण्यासाठी दाबा",
    nextStep: "पुढील टप्पा",
    offline: "ऑफलाइन चाचणी",
    online: "लाइव्ह मोड",
    noNet: "नेट नाही",
    phoneView: "फोन व्ह्यू",
    fullView: "फुल व्ह्यू",
    safeDaysLeft: "सुरक्षित दिवस शिल्लक",
    exit: "बाहेर पडा",
    acUnit: "एकर",
    qtlUnit: "क्विं.",
    kmUnit: "किमी",
    daysUnit: "दि.",
    sqFtUnit: "चौ.फूट",
    cropNames: { Onion: "कांदा", Tomato: "टोमॅटो", Potato: "बटाटा" },
    heroBadge: "NABCONS २०२२: भारतातील TOP पिकांत ₹१६,८११ कोटींचे वार्षिक नुकसान",
    heroTitle: "प्रत्येक पोते मोजा. सड टाळा. खऱ्या नफ्यात विका.",
    heroSub:
      "टोमॅटो, कांदा व बटाटा शेतकऱ्यांसाठी ऑफलाइन वेब अ‍ॅप: साठवण स्टॉक, जमिनीनुसार उत्पादन अंदाज, खालच्या थरातील सड अलर्ट, निव्वळ बाजार नफा आणि अनामिक पेरणी रडार.",
    openApp: "शेतकरी अ‍ॅप उघडा",
    instantDemo: "त्वरित डेमो (रमेश · नाशिक)",
    feat0: "₹० सॉफ्टवेअर सुरुवात",
    feat1: "पर्यायी ₹१,१५० BLE प्रोब",
    feat2: "मराठी · हिंदी · इंग्रजी",
    lostPerYr: "नुकसान/वर्ष",
    impactCheck: "५-सेकंद फायदा तपासणी",
    simulatedTag: "उदाहरण · ३० क्विं. कांदा",
    withoutKp: "कोठारपल्स शिवाय",
    withKp: "कोठारपल्स सह",
    estNetPocket: "अंदाजे निव्वळ हातात येणारा पैसा",
    spoilageLoss: "सडीचे नुकसान",
    mandiChoice: "बाजार निवड",
    withNote: "खालच्या थरातील लवकरच्या अलर्ट व योग्य बाजार निवडीमुळे ~₹१४,६०० अधिक बचत.",
    withoutNote: "खालच्या थरातील सड उशिरा कळली; कमी दरात स्थानिक बाजारात विक्री.",
    withMarket: "पिंपळगाव बाजार समिती (बदललेला)",
    withoutMarket: "स्थानिक बाजार (घाईची विक्री)",
    impactDisclaimer: "नाशिकचे उदाहरणात्मक गणित (टेम्पो भाडे + ६% बाजार शुल्क वजा). फक्त सल्ला.",
    tryCalcTag: "त्वरित जमीन-ते-उत्पादन गणक वापरा",
    calcTitle: "तुमच्या जमिनीतून किती उत्पादन होईल?",
    calcBadge: "ICAR महाराष्ट्र उत्पादन मानके",
    selectCrop: "पीक निवडा",
    landArea: "जमिनीचे क्षेत्रफळ",
    irrType: "सिंचनाचा प्रकार",
    dripLabel: "ठिबक (+१५%)",
    floodLabel: "पाट (सामान्य)",
    rainfedLabel: "कोरडवाहू (-२२%)",
    expectedProduce: "अंदाजे अपेक्षित उत्पादन",
    rangeLabel: "अंदाज मर्यादा",
    estGross: "अंदाजे एकूण बाजार मूल्य",
    atRate: "दर",
    estInput: "अंदाजे खर्च",
    storageNeeded: "लागणारी साठवण जागा",
    estNetMargin: "अंदाजे निव्वळ नफा",
    saveToStock: "माझ्या स्टॉकमध्ये जतन करा →",
    flowTitle: "एक सोपा ४-टप्प्यांचा शेतकरी प्रवास",
    flowSub: "अवघड मेनू नाहीत — थेट साठवलेल्या पोत्यांपासून बाजार नफा, पेरणी रडार आणि सरकारी योजनांपर्यंत.",
    stepLabel: "टप्पा",
    steps: [
      { title: "स्टॉक व सड देखरेख", desc: "साठवलेली पोती, विक्री/वेगळी केलेली सड, पंखा नियंत्रण आणि खालच्या थरातील अलर्ट." },
      { title: "विक्री, दर्जा व पैसा", desc: "६% शुल्क व भाड्यानंतर बाजार तुलना, फोटो दर्जा A/B/C आणि WhatsApp विक्री कार्ड." },
      { title: "अनामिक पेरणी रडार", desc: "जवळच्या शेतकऱ्यांची अनामिक पेरणी पहा, गर्दीचे पीक टाळा व उत्पादन अंदाज काढा." },
      { title: "ICAR मदत व पोर्टल", desc: "ऑफलाइन मार्गदर्शक कार्ड, मराठी आवाज मदत व नाबार्ड/महाडीबीटी थेट लिंक्स." },
    ],
    demoTitle: "१-क्लिक डेमो खाती (लॉगिनची गरज नाही)",
    sandboxBadge: "प्रोटोटाइप सँडबॉक्स",
    enterAsRamesh: "रमेश म्हणून पहा →",
    enterAsSunita: "सुनीता म्हणून पहा →",
    rameshMeta: "३.० एकर · निफाड, नाशिक · कांदा व चाळ",
    sunitaMeta: "६.० एकर · जुन्नर, पुणे · टोमॅटो व मोठे क्षेत्र",
    globalTitle: "जागतिक तंत्रज्ञान, भारतीय किंमत",
    globalItems: [
      { name: "नेदरलँड्स (Omnivent):", desc: "खालच्या थरातील गॅस व दवबिंदू पंखा नियंत्रण." },
      { name: "केनिया / नायजेरिया (ColdHubs):", desc: "FPO शेअर्ड वापर व SMS सूचना." },
      { name: "इस्रायल (Clarifruit):", desc: "फोनद्वारे पारदर्शक दर्जा तपासणी." },
      { name: "जपान / कोरिया (e-Kakashi):", desc: "सोपे कृती कार्ड व अति-आवक पूर्वसूचना." },
    ],
    portalsTitle: "जोडलेली अधिकृत शासकीय पोर्टल व आर्थिक मदत",
    portalsSub: "अधिकृत पोर्टलवर थेट जा — कोठारपल्स शासकीय सेवांना पूरक आहे.",
    verifiedLinks: "अधिकृत लिंक्स",
    backHome: "मुख्य पानावर जा",
    setupTitle: "सोपे शेतकरी लॉगिन व सेटअप",
    setupSub: "प्रोटोटाइप लॉगिन — १५ सेकंदांत पूर्ण. डेमो OTP १२३४ वापरा किंवा पाहुणे म्हणून सुरू करा.",
    step1Lang: "१. भाषा निवडा",
    optFarmerId: "पर्यायी: ११-अंकी अॅग्रीस्टॅक शेतकरी आयडी",
    autoFill: "ऑटो-भरा",
    dpdpConsent: "माहिती वाचण्यासाठी DPDP संमती (आधार साठवला जात नाही)",
    mobileLabel: "मोबाईल क्रमांक",
    otpLabel: "डेमो OTP",
    districtLabel: "जिल्हा (महाराष्ट्र पायलट)",
    primaryCropLabel: "मुख्य पीक",
    landSizeLabel: "जमिनीचे क्षेत्रफळ (उत्पादन व ३-हंगाम योजनेसाठी)",
    lt2ac: "< २ एकर",
    ac2to5: "२ – ५ एकर",
    gt5ac: "५+ एकर",
    expectedHarvestPrefix: "अंदाजे अपेक्षित उत्पादन:",
    hasShedLabel: "माझ्याकडे साठवण शेड / कांदा चाळ आहे",
    continueApp: "अ‍ॅपमध्ये पुढे जा",
    guestStart: "पाहुणे म्हणून सुरू",
    inventoryTitle: "माझा साठवलेला स्टॉक",
    activeLots: "सक्रिय लॉट",
    storedWord: "शिल्लक",
    soldWord: "विकले",
    sortedRotWord: "वेगळी सड",
    addLot: "नवीन लॉट",
    saveLot: "लॉट जतन करा",
    useEstBtn: "अंदाज वापरा",
    linkProbe: "प्रोब जोडा",
    leftWord: "शिल्लक",
    sold5Btn: "-५ क्विं. विकले",
    rot1Btn: "-१ क्विं. सड काढली",
    leadTimeNote: "पूर्वसूचना संकेत (पायलट अनुमान, लॅब ppm नाही).",
    dewPointTitle: "दवबिंदू पंखा नियम",
    insideBin: "चाळीच्या आत",
    outsideLbl: "बाहेरचे हवामान",
    liveWord: "लाइव्ह",
    cachedWord: "कॅश केलेले",
    rhWord: "दमटपणा",
    tomatoClockTitle: "₹० टोमॅटो उष्णता घड्याळ",
    noSensorBadge: "सेन्सर शिवाय",
    daysLeftSuffix: "दिवस बाकी",
    tomatoClockNote: "सेन्सरशिवाय उष्णतेवरून अंदाज (अर्ध-लाल टोमॅटो सावलीत).",
    trendTitle: "दमटपणा-नियंत्रित गॅस कल (EWMA)",
    driftScore: "वाढ गुण",
    demoSimBadge: "डेमो सिम्युलेशन",
    chartLegend: "गॅस कल",
    simTitle: "२-बरणी लाइव्ह प्रोब सिम्युलेटर",
    blePrice: "BLE ₹१,१५०",
    gsmPrice: "GSM ₹१,५५०",
    loadingStorage: "लाइव्ह हवामान, स्टॉक आणि सेन्सर स्थिती लोड होत आहे...",
    liveAgmarknet: "लाइव्ह अॅगमार्कनेट",
    cachedSnapshot: "जतन केलेला भाव",
    lotSizeLabel: "विक्री / साठवण प्रमाण",
    syncedLabel: "अद्ययावत",
    downsideLbl: "किमान अंदाज",
    baseNetLbl: "सामान्य निव्वळ",
    bestHoldLbl: "उत्तम साठवण",
    advisoryDisclaimer:
      "हा फक्त अंदाजित सल्ला आहे, दराची हमी नाही. निर्यातबंदीसारख्या निर्णयांमुळे दर बदलू शकतात.",
    nearbyApmcs: "जवळच्या बाजार समित्या (६% शुल्क व टेम्पो भाड्यानंतर)",
    bestNetBadge: "सर्वोत्तम नफा",
    rawLbl: "बाजार दर",
    commLbl: "कमिशन",
    freightLbl: "भाडे",
    netTodayLbl: "आज निव्वळ",
    gradeTitle: "१-फोटो A/B/C दर्जा व बचाव विक्री",
    noJetsonBadge: "जेत्सन नॅनो नाही",
    testGradeA: "दर्जा A चाचणी",
    testGradeB: "दर्जा B चाचणी",
    testRotC: "सड C चाचणी",
    uploadPhoto: "खरा नमुना फोटो अपलोड करा",
    analyzingPhoto: "फोटो तपासत आहे...",
    gradeWord: "दर्जा",
    spotProxy: "डाग प्रमाण",
    geminiNotePrefix: "जेमिनी सल्ला:",
    shareWaBtn: "WhatsApp वर रेस्क्यू लॉट कार्ड शेअर करा",
    myPaisaTitle: "माझा पैसा व जोखीम सारांश",
    estLossPrevented: "अंदाजे वाचलेले नुकसान",
    storageCostLbl: "साठवण खर्च",
    cropRiskLbl: "पीक जोखीम स्तर",
    probePaybackLbl: "प्रोब वसुली",
    sackSavedLbl: "~१ गोणी वाचल्यास",
    pastSeasonLog: "मागील हंगाम नोंद (नमुना)",
    rotWord: "सड",
    loadingMandi: "जवळच्या बाजार समित्यांचा निव्वळ नफा मोजत आहे...",
    landCalcTitle: "जमिनीनुसार उत्पादन गणक",
    estimateBadge: "अंदाज",
    expectedHarvestLbl: "अपेक्षित उत्पादन",
    needsShedPrefix: "लागणारी जागा ~",
    peerTitle: "जवळच्या शेतकऱ्यांची नियोजित पेरणी (अनामिक)",
    noNamesBadge: "नाव नाही",
    peerSubPrefix: "जिल्ह्यातील एकूण अनामिक नोंद —",
    peerSubSuffix: "यामुळे एकाच पिकाची गर्दी टाळण्यास मदत होते.",
    noPeers: "अजून नोंदी नाहीत. खाली पहिली नोंद करा!",
    farmersWord: "शेतकरी",
    quotasTitleSuffix: "सुरक्षित पेरणी कोटा (गर्दी रोखण्यासाठी)",
    liveSqliteBadge: "लाइव्ह डेटा",
    antiHerdNote: "कोणतेही पीक ८०% कोट्यापुढे गेल्यास पुढच्या शेतकऱ्यांना इतर पिकांचा सल्ला दिला जातो.",
    loggedWord: "नोंदवले",
    yourEstPrefix: "तुमचा अंदाज:",
    scoreWord: "गुण",
    logIntentTitle: "माझी नियोजित पेरणी नोंदवा (अनामिक शेअर!)",
    rebalanceBtn: "नोंदवा व कोटा संतुलित करा",
    updatingBtn: "कोटा अद्ययावत होत आहे...",
    loggedToastPrefix: "नोंद झाली:",
    loggedToastSuffix: "अनामिक संख्या व कोटा लगेच संतुलित झाले.",
    loadingRadar: "उत्पादन गणक, अनामिक माहिती व कोटा लोड होत आहे...",
    copilotTitle: "काढणीपश्चात ICAR मार्गदर्शक व सहाय्यक",
    geminiGrounded: "जेमिनी + ICAR आधार",
    offlineTfidf: "ऑफलाइन TF-IDF",
    copilotSub: "फक्त साठवण व बाजार निर्णयांवर केंद्रित — महाविस्तार-AI ला पूरक.",
    askPlaceholder: "कांदा सड, पंखा नियम किंवा बाजार शुल्काबद्दल विचारा...",
    sourceLabel: "स्रोत",
    matchedCardsTitle: "जुळलेली ऑफलाइन ICAR / FAO कार्डे",
    portalsHeader: "जोडलेली अधिकृत शासकीय पोर्टल",
    welcomeSpeech: "कोठारपल्समध्ये आपले स्वागत आहे. आपला मोबाईल क्रमांक व डेमो ओटीपी १२३४ टाका किंवा पाहुणे म्हणून सुरू करा.",
  },

  hi: {
    brandName: "कोठारपल्स",
    brandTagline: "भंडारण, उपज व मंडी साथी",
    pilotBadge: "महा. पायलट",
    tabs: { storage: "भंडार", sell: "बिक्री व पैसा", radar: "फसल रडार", help: "मदद" },
    hearBtn: "सुनने के लिए दबाएं",
    nextStep: "अगला कदम",
    offline: "ऑफलाइन टेस्ट",
    online: "लाइव मोड",
    noNet: "नेट नहीं",
    phoneView: "फ़ोन व्यू",
    fullView: "फुल व्यू",
    safeDaysLeft: "सुरक्षित दिन बाकी",
    exit: "बाहर निकलें",
    acUnit: "एकड़",
    qtlUnit: "क्विं.",
    kmUnit: "किमी",
    daysUnit: "दि.",
    sqFtUnit: "वर्ग फुट",
    cropNames: { Onion: "प्याज", Tomato: "टमाटर", Potato: "आलू" },
    heroBadge: "NABCONS २०२२: भारत की TOP फसलों में ₹१६,८११ करोड़ का सालाना नुकसान",
    heroTitle: "हर बोरा ट्रैक करें। सड़न रोकें। असली मुनाफे पर बेचें।",
    heroSub:
      "टमाटर, प्याज व आलू किसानों के लिए ऑफलाइन वेब ऐप: स्टॉक प्रबंधन, जमीन के अनुसार उपज अनुमान, निचली परत सड़न अलर्ट, शुद्ध मंडी मुनाफा और अनामिक बुआई रडार।",
    openApp: "किसान ऐप खोलें",
    instantDemo: "त्वरित डेमो (रमेश · नासिक)",
    feat0: "₹० सॉफ्टवेयर शुरुआत",
    feat1: "वैकल्पिक ₹१,१५० BLE प्रोब",
    feat2: "मराठी · हिंदी · अंग्रेजी",
    lostPerYr: "नुकसान/वर्ष",
    impactCheck: "५-सेकंड लाभ जांच",
    simulatedTag: "उदाहरण · ३० क्विं. प्याज",
    withoutKp: "कोठारपल्स बिना",
    withKp: "कोठारपल्स के साथ",
    estNetPocket: "अनुमानित शुद्ध जेब की कमाई",
    spoilageLoss: "सड़न का नुकसान",
    mandiChoice: "मंडी चुनाव",
    withNote: "निचली परत के शुरुआती अलर्ट व सही मंडी चुनाव से ~₹१४,६०० अधिक बचत।",
    withoutNote: "निचली परत की सड़न देर से दिखी; कम भाव पर स्थानीय मंडी में बिक्री।",
    withMarket: "पिंपलगांव मंडी (बदली हुई)",
    withoutMarket: "स्थानीय मंडी (मजबूरी बिक्री)",
    impactDisclaimer: "नासिक का उदाहरणात्मक गणित (गाड़ी किराया + ६% मंडी शुल्क घटाकर)। केवल सलाह।",
    tryCalcTag: "तुरंत जमीन-से-उपज कैलकुलेटर आज़माएं",
    calcTitle: "आपकी जमीन से कितनी उपज होगी?",
    calcBadge: "ICAR महाराष्ट्र उपज मानक",
    selectCrop: "फसल चुनें",
    landArea: "जमीन का क्षेत्रफल",
    irrType: "सिंचाई का तरीका",
    dripLabel: "ड्रिप (+१५%)",
    floodLabel: "पाट (सामान्य)",
    rainfedLabel: "वर्षा आधारित (-२२%)",
    expectedProduce: "अनुमानित संभावित उपज",
    rangeLabel: "सीमा",
    estGross: "अनुमानित कुल उपज मूल्य",
    atRate: "भाव",
    estInput: "अनुमानित लागत",
    storageNeeded: "भंडारण स्थान आवश्यक",
    estNetMargin: "अनुमानित शुद्ध लाभ",
    saveToStock: "मेरे स्टॉक में जोड़ें →",
    flowTitle: "एक आसान ४-चरण किसान यात्रा",
    flowSub: "कोई उलझे हुए मेनू नहीं — सीधे भंडार के बोरों से मंडी मुनाफा, बुआई रडार और सरकारी योजनाओं तक।",
    stepLabel: "चरण",
    steps: [
      { title: "स्टॉक व सड़न निगरानी", desc: "रखे गए बोरे, बिक्री/छांटी सड़न, पंखा नियंत्रण और निचली परत के अलर्ट।" },
      { title: "बिक्री, ग्रेड व पैसा", desc: "६% शुल्क व किराए के बाद मंडी तुलना, फोटो ग्रेड A/B/C और WhatsApp रेस्क्यू कार्ड।" },
      { title: "अनामिक बुआई रडार", desc: "आस-पास के किसानों की अनामिक योजना देखें, भीड़ वाली फसल से बचें और उपज अनुमान लगाएं।" },
      { title: "ICAR मदद व पोर्टल", desc: "ऑफलाइन भंडारण कार्ड, लाइव जेमिनी आवाज मदद और नाबार्ड/महाडीबीटी सीधे लिंक।" },
    ],
    demoTitle: "१-क्लिक डेमो खाते (लॉगिन जरूरी नहीं)",
    sandboxBadge: "प्रोटोटाइप सैंडबॉक्स",
    enterAsRamesh: "रमेश के रूप में खोलें →",
    enterAsSunita: "सुनीता के रूप में खोलें →",
    rameshMeta: "३.० एकड़ · निफाड़, नासिक · प्याज व चाळ",
    sunitaMeta: "६.० एकड़ · जुन्नर, पुणे · टमाटर व बड़ा क्षेत्र",
    globalTitle: "वैश्विक तकनीक, भारतीय दाम",
    globalItems: [
      { name: "नीदरलैंड्स (Omnivent):", desc: "निचली परत गैस व ओस-बिंदु पंखा नियंत्रण।" },
      { name: "केन्या / नाइजीरिया (ColdHubs):", desc: "FPO साझा उपयोग व SMS अलर्ट।" },
      { name: "इज़राइल (Clarifruit):", desc: "फ़ोन से निष्पक्ष ग्रेडिंग जांच।" },
      { name: "जापान / कोरिया (e-Kakashi):", desc: "आसान एक्शन कार्ड व अधिक-आवक चेतावनी।" },
    ],
    portalsTitle: "जुड़े हुए आधिकारिक सरकारी पोर्टल व सहायता",
    portalsSub: "आधिकारिक पोर्टल पर सीधे जाएं — कोठारपल्स सरकारी प्लेटफार्मों का पूरक है।",
    verifiedLinks: "सत्यापित लिंक",
    backHome: "होम पेज पर जाएं",
    setupTitle: "आसान किसान लॉगिन और सेटअप",
    setupSub: "प्रोटोटाइप लॉगिन — १५ सेकंड में पूरा। डेमो OTP १२३४ डालें या गेस्ट मोड से शुरू करें।",
    step1Lang: "१. भाषा चुनें",
    optFarmerId: "वैकल्पिक: ११-अंकों की एग्रीस्टैक किसान आईडी",
    autoFill: "ऑटो-भरें",
    dpdpConsent: "जानकारी पढ़ने की DPDP सहमति (आधार सेव नहीं होता)",
    mobileLabel: "मोबाइल नंबर",
    otpLabel: "डेमो OTP",
    districtLabel: "जिला (महाराष्ट्र पायलट)",
    primaryCropLabel: "मुख्य फसल",
    landSizeLabel: "जमीन का आकार (उपज अनुमान व ३-चक्र योजना हेतु)",
    lt2ac: "< २ एकड़",
    ac2to5: "२ – ५ एकड़",
    gt5ac: "५+ एकड़",
    expectedHarvestPrefix: "अनुमानित संभावित उपज:",
    hasShedLabel: "मेरे पास भंडारण शेड / प्याज चाळ है",
    continueApp: "ऐप में आगे बढ़ें",
    guestStart: "गेस्ट शुरुआत",
    inventoryTitle: "मेरा संग्रहित स्टॉक",
    activeLots: "सक्रिय लॉट",
    storedWord: "बाकी",
    soldWord: "बिका",
    sortedRotWord: "छांटी सड़न",
    addLot: "नया लॉट",
    saveLot: "लॉट सेव करें",
    useEstBtn: "अनुमान भरें",
    linkProbe: "प्रोब जोड़ें",
    leftWord: "बाकी",
    sold5Btn: "-५ क्विं. बिका",
    rot1Btn: "-१ क्विं. सड़न छांटी",
    leadTimeNote: "प्रारंभिक चेतावनी संकेत (पायलट अनुमान, लैब ppm नहीं)।",
    dewPointTitle: "ओस-बिंदु पंखा नियम",
    insideBin: "भंडार के अंदर",
    outsideLbl: "बाहरी मौसम",
    liveWord: "लाइव",
    cachedWord: "कैश किया गया",
    rhWord: "नमी",
    tomatoClockTitle: "₹० टमाटर तापमान घड़ी",
    noSensorBadge: "बिना सेंसर",
    daysLeftSuffix: "दिन बाकी",
    tomatoClockNote: "बिना सेंसर तापमान आधारित अनुमान (हल्के लाल टमाटर छाया में)।",
    trendTitle: "नमी-नियंत्रित गैस रुझान (EWMA)",
    driftScore: "बढ़त स्कोर",
    demoSimBadge: "डेमो सिमुलेशन",
    chartLegend: "गैस रुझान",
    simTitle: "२-जार लाइव प्रोब सिम्युलेटर",
    blePrice: "BLE ₹१,१५०",
    gsmPrice: "GSM ₹१,५५०",
    loadingStorage: "लाइव मौसम, स्टॉक व सेंसर स्थिति लोड हो रही है...",
    liveAgmarknet: "लाइव एगमार्कनेट",
    cachedSnapshot: "सेव किया भाव",
    lotSizeLabel: "बिक्री / भंडारण मात्रा",
    syncedLabel: "अपडेट",
    downsideLbl: "निचला अनुमान",
    baseNetLbl: "सामान्य शुद्ध",
    bestHoldLbl: "उत्तम होल्ड",
    advisoryDisclaimer:
      "यह केवल सलाह अनुमान है, भाव की गारंटी नहीं। निर्यात प्रतिबंध जैसे बदलाव दरें बदल सकते हैं।",
    nearbyApmcs: "नजदीकी मंडियां (६% शुल्क व गाड़ी किराए के बाद)",
    bestNetBadge: "सर्वोत्तम शुद्ध",
    rawLbl: "मंडी भाव",
    commLbl: "कमीशन",
    freightLbl: "किराया",
    netTodayLbl: "आज शुद्ध",
    gradeTitle: "१-फोटो A/B/C ग्रेड व बचाव बिक्री",
    noJetsonBadge: "जेत्सन नैनो नहीं",
    testGradeA: "ग्रेड A टेस्ट",
    testGradeB: "ग्रेड B टेस्ट",
    testRotC: "सड़न C टेस्ट",
    uploadPhoto: "असली नमूना फोटो अपलोड करें",
    analyzingPhoto: "फोटो जांची जा रही है...",
    gradeWord: "ग्रेड",
    spotProxy: "दाग प्रतिशत",
    geminiNotePrefix: "जेमिनी नोट:",
    shareWaBtn: "WhatsApp पर रेस्क्यू लॉट कार्ड भेजें",
    myPaisaTitle: "मेरा पैसा व जोखिम सारांश",
    estLossPrevented: "अनुमानित बचाया नुकसान",
    storageCostLbl: "भंडारण लागत",
    cropRiskLbl: "फसल जोखिम स्कोर",
    probePaybackLbl: "प्रोब वसूली",
    sackSavedLbl: "~१ बोरा बचते ही",
    pastSeasonLog: "पिछले सीजन का रिकॉर्ड (नमूना)",
    rotWord: "सड़न",
    loadingMandi: "नजदीकी मंडियों का शुद्ध मुनाफा जोड़ा जा रहा है...",
    landCalcTitle: "जमीन अनुसार उपज कैलकुलेटर",
    estimateBadge: "अनुमान",
    expectedHarvestLbl: "अनुमानित उपज",
    needsShedPrefix: "जगह आवश्यक ~",
    peerTitle: "आस-पास के किसानों की योजना (अनामिक)",
    noNamesBadge: "कोई नाम नहीं",
    peerSubPrefix: "जिले में कुल अनामिक प्रविष्टियां —",
    peerSubSuffix: "जिससे आप भीड़ वाली फसल से बच सकें।",
    noPeers: "अभी कोई प्रविष्टि नहीं। नीचे पहली एंट्री करें!",
    farmersWord: "किसान",
    quotasTitleSuffix: "सुरक्षित बुआई कोटा (भीड़ रोधी)",
    liveSqliteBadge: "लाइव डेटा",
    antiHerdNote: "किसी फसल का कोटा ८०% पार होते ही अगली सलाह में उसका क्रम अपने-आप घट जाता है।",
    loggedWord: "दर्ज",
    yourEstPrefix: "आपका अनुमान:",
    scoreWord: "स्कोर",
    logIntentTitle: "अपनी बुआई योजना दर्ज करें (अनामिक साझा!)",
    rebalanceBtn: "दर्ज करें व कोटा संतुलित करें",
    updatingBtn: "कोटा अपडेट हो रहा है...",
    loggedToastPrefix: "दर्ज किया गया:",
    loggedToastSuffix: "अनामिक संख्या व कोटा तुरंत संतुलित हो गए।",
    loadingRadar: "उपज गणना, अनामिक जानकारी व कोटा लोड हो रहा है...",
    copilotTitle: "भंडारण ICAR गाइड व सहायक",
    geminiGrounded: "जेमिनी + ICAR आधार",
    offlineTfidf: "ऑफलाइन TF-IDF",
    copilotSub: "केवल भंडारण व मंडी निर्णयों पर केंद्रित — महाविस्तार-AI का पूरक।",
    askPlaceholder: "प्याज सड़न, पंखा नियम या मंडी शुल्क पूछें...",
    sourceLabel: "स्रोत",
    matchedCardsTitle: "मेल खाने वाले ऑफलाइन ICAR / FAO कार्ड",
    portalsHeader: "जुड़े हुए आधिकारिक सरकारी पोर्टल",
    welcomeSpeech: "कोठारपल्स में आपका स्वागत है। अपना मोबाइल नंबर और डेमो ओटीपी १२३४ डालें या गेस्ट के रूप में शुरू करें।",
  },
};

export function speakText(text: string, lang: Lang): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    utter.rate = 0.94;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
