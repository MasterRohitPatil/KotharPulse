import type {
  CopilotResponse,
  Crop,
  FarmerProfile,
  GradeResponse,
  HealthResponse,
  Lang,
  MandiRouterResponse,
  SchemeLink,
  SowingRadarResponse,
  StockSummaryResponse,
  StorageResponse,
  YieldEstimateResponse,
} from "./types";

export const OFFICIAL_SCHEMES_FALLBACK: SchemeLink[] = [
  {
    name: "NABARD FPO & Rural Warehousing",
    name_mr: "नाबार्ड (NABARD) FPO व ग्रामीण गोदाम",
    name_hi: "नाबार्ड (NABARD) FPO और ग्रामीण गोदाम",
    category: "Credit & Storage",
    category_mr: "कर्ज व साठवण",
    category_hi: "ऋण व भंडारण",
    url: "https://www.nabard.org",
    desc: "FPO financing, rural godown & cold-chain refinancing.",
    desc_mr: "FPO वित्तपुरवठा, ग्रामीण गोदाम आणि शीतसाखळी कर्ज योजना.",
    desc_hi: "FPO वित्तपोषण, ग्रामीण गोदाम और कोल्ड-चेन सहायता।",
  },
  {
    name: "MahaDBT Farmer Portal",
    name_mr: "महाडीबीटी (MahaDBT) शेतकरी पोर्टल",
    name_hi: "महाडीबीटी (MahaDBT) किसान पोर्टल",
    category: "MH Subsidies",
    category_mr: "राज्य अनुदान",
    category_hi: "राज्य सब्सिडी",
    url: "https://mahadbt.maharashtra.gov.in",
    desc: "Kanda chawl storage shed, drip irrigation & equipment grants.",
    desc_mr: "कांदा चाळ अनुदान, ठिबक सिंचन आणि अवजारे योजना.",
    desc_hi: "प्याज चाळ अनुदान, ड्रिप सिंचाई और कृषि उपकरण योजनाएं।",
  },
  {
    name: "AgriStack Maharashtra (Shetkari ID)",
    name_mr: "अॅग्रीस्टॅक महाराष्ट्र (शेतकरी आयडी)",
    name_hi: "एग्रीस्टैक महाराष्ट्र (किसान आईडी)",
    category: "Digital ID",
    category_mr: "डिजिटल ओळख",
    category_hi: "डिजिटल आईडी",
    url: "https://mhfr.agristack.gov.in",
    desc: "Apply or verify 11-digit Farmer ID linked to 7/12.",
    desc_mr: "७/१२ शी जोडलेला ११ अंकी शेतकरी आयडी मिळवा किंवा तपासा.",
    desc_hi: "७/१२ से जुड़ी ११ अंकों की किसान आईडी प्राप्त करें या जांचें।",
  },
  {
    name: "MoFPI Operation Greens & PMFME",
    name_mr: "MoFPI ऑपरेशन ग्रीन्स व PMFME",
    name_hi: "MoFPI ऑपरेशन ग्रीन्स व PMFME",
    category: "TOP Processing",
    category_mr: "TOP प्रक्रिया",
    category_hi: "TOP प्रोसेसिंग",
    url: "https://www.mofpi.gov.in",
    desc: "Tomato, Onion & Potato storage, transport & micro-processing aid.",
    desc_mr: "टोमॅटो, कांदा व बटाटा साठवण, वाहतूक आणि प्रक्रिया अनुदान.",
    desc_hi: "टमाटर, प्याज व आलू भंडारण, परिवहन और प्रोसेसिंग सहायता।",
  },
  {
    name: "Agmarknet Mandi Prices",
    name_mr: "अॅगमार्कनेट (Agmarknet) बाजारभाव",
    name_hi: "एगमार्कनेट (Agmarknet) मंडी भाव",
    category: "Market Data",
    category_mr: "बाजार माहिती",
    category_hi: "बाजार डेटा",
    url: "https://agmarknet.gov.in",
    desc: "Official daily APMC wholesale prices & arrivals across India.",
    desc_mr: "देशभरातील बाजार समित्यांचे अधिकृत दैनंदिन भाव व आवक.",
    desc_hi: "देश भर की मंडियों के आधिकारिक दैनिक भाव और आवक।",
  },
  {
    name: "e-NAM National Agri Market",
    name_mr: "ई-नाम (e-NAM) राष्ट्रीय कृषी बाजार",
    name_hi: "ई-नाम (e-NAM) राष्ट्रीय कृषि बाजार",
    category: "Trading",
    category_mr: "ऑनलाइन विक्री",
    category_hi: "ऑनलाइन व्यापार",
    url: "https://enam.gov.in",
    desc: "Pan-India electronic mandi bidding & quality assaying.",
    desc_mr: "देशव्यापी ऑनलाइन बाजार लिलाव आणि प्रतवारी सुविधा.",
    desc_hi: "अखिल भारतीय इलेक्ट्रॉनिक मंडी नीलामी और गुणवत्ता जांच।",
  },
  {
    name: "MahaVISTAAR-AI (Govt. of Maharashtra)",
    name_mr: "महाविस्तार-AI (महाराष्ट्र शासन)",
    name_hi: "महाविस्तार-AI (महाराष्ट्र सरकार)",
    category: "Companion App",
    category_mr: "पूरक अ‍ॅप",
    category_hi: "सहयोगी ऐप",
    url: "https://indiaai.gov.in",
    desc: "Broad Marathi agronomy, pest & livestock advisory companion.",
    desc_mr: "व्यापक शेती सल्ला, कीड नियंत्रण आणि पशुसंवर्धन अ‍ॅप.",
    desc_hi: "व्यापक खेती सलाह, कीट नियंत्रण और पशुपालन ऐप।",
  },
];

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const d = await res.json();
      if (d?.detail) msg = String(d.detail);
    } catch {
      // ignore parse failure
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => req<HealthResponse>("/api/health"),

  login: (payload: Record<string, unknown>) =>
    req<{ authenticated: boolean; is_demo: boolean; farmer: FarmerProfile }>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  ufsiLookup: (farmer_id: string, consent: boolean) =>
    req<{ sandbox: boolean; farmer_id_masked: string; profile: FarmerProfile; note: string }>(
      "/api/auth/ufsi-lookup",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farmer_id, consent }),
      }
    ),

  storageStatus: (district: string, crop: Crop, offline: boolean) =>
    req<StorageResponse>(
      `/api/storage/status?district=${encodeURIComponent(district)}&crop=${encodeURIComponent(crop)}&offline=${offline}`
    ),

  storageSimulate: (payload: {
    scenario: string;
    crop: Crop;
    probe_mode: "BLE" | "GSM";
    district: string;
    harvest_days_ago: number;
    offline: boolean;
  }) =>
    req<StorageResponse>("/api/storage/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  mandiRouter: (
    crop: Crop,
    district: string,
    quantity_qtl: number,
    spoilage_level: string,
    offline: boolean
  ) =>
    req<MandiRouterResponse>(
      `/api/mandi/router?crop=${encodeURIComponent(crop)}&district=${encodeURIComponent(district)}&quantity_qtl=${quantity_qtl}&spoilage_level=${spoilage_level}&offline=${offline}`
    ),

  analyzeGrade: (fd: FormData) =>
    req<GradeResponse>("/api/grade/analyze", {
      method: "POST",
      body: fd,
    }),

  sowingRadar: (district: string, land_acres: number, has_shed: boolean) =>
    req<SowingRadarResponse>(
      `/api/sowing/radar?district=${encodeURIComponent(district)}&land_acres=${land_acres}&has_shed=${has_shed}`
    ),

  logSowing: (payload: { district: string; crop: string; harvest_month: string; acres: number; farmer_phone?: string }) =>
    req<SowingRadarResponse>("/api/sowing/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  askCopilot: (payload: {
    query: string;
    lang: Lang;
    district: string;
    crop: Crop;
    spoilage_level: string;
    offline: boolean;
  }) =>
    req<CopilotResponse>("/api/copilot/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  schemes: () => req<{ schemes: SchemeLink[] }>("/api/schemes"),

  yieldEstimate: (crop: string, land_acres: number, irrigation: string, district: string) =>
    req<YieldEstimateResponse>(
      `/api/yield/estimate?crop=${encodeURIComponent(crop)}&land_acres=${land_acres}&irrigation=${encodeURIComponent(irrigation)}&district=${encodeURIComponent(district)}`
    ),

  stockLots: () => req<StockSummaryResponse>("/api/stock/lots"),

  createStockLot: (payload: {
    crop: string;
    total_qtl: number;
    storage_type: string;
    probe_linked: boolean;
    stored_days_ago?: number;
  }) =>
    req<StockSummaryResponse>("/api/stock/lots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  stockLotAction: (lot_id: number, action: "sell" | "sort_rot", qty_qtl: number) =>
    req<StockSummaryResponse>(`/api/stock/lots/${lot_id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, qty_qtl }),
    }),
};
