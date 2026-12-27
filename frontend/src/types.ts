export type Lang = "en" | "mr" | "hi";
export type Crop = "Onion" | "Tomato" | "Potato";
export type PageView = "landing" | "login" | "app";
export type AppTab = "storage" | "sell" | "radar" | "help";

export interface FarmerProfile {
  phone?: string;
  name: string;
  state: string;
  district: string;
  taluka?: string;
  land_acres: number;
  has_shed: boolean;
  primary_crop: Crop;
  language: Lang;
  farmer_id_masked?: string | null;
}

export interface StorageResponse {
  bin_code: string;
  crop: Crop;
  scenario: string;
  scenario_label: string;
  probe_mode: "BLE" | "GSM";
  bom_note: string;
  fsm_state: string;
  level: "GREEN" | "AMBER" | "RED";
  safe_days_est: number;
  lead_time_note: string;
  headline: Record<Lang, string>;
  rh_in: number;
  temp_in: number;
  rh_out: number;
  temp_out: number;
  weather_source: string;
  sigma_score: number;
  dew_point_fan: {
    fan_on: boolean;
    status: string;
    reason: string;
    wants_vent: boolean;
  };
  trend_series: { hour: string; raw_voc: number; ewma_residual: number }[];
  tomato_zero_hw_clock: {
    crop: string;
    estimated_total_days: number;
    safe_days_left: number;
    note: string;
  };
  demo_simulated: boolean;
  available_scenarios: { key: string; label: string }[];
}

export interface MandiOption {
  market: string;
  district: string;
  distance_km: number;
  modal_price: number;
  min_price: number;
  max_price: number;
  arrivals_qtl: number;
  flat_flag: boolean;
  gross_today: number;
  commission_inr: number;
  freight_inr: number;
  net_sell_today: number;
  hold_days: number;
  hold_surviving_pct: number;
  storage_cost_inr: number;
  net_hold_base: number;
  net_hold_best: number;
  net_hold_downside: number;
}

export interface MandiRouterResponse {
  crop: Crop;
  district: string;
  quantity_qtl: number;
  commission_rate_pct: number;
  verdict: string;
  delta_gain_inr: number;
  headline: Record<Lang, string>;
  advisory_disclaimer: string;
  data_source: string;
  last_updated: string;
  best_market: MandiOption | null;
  local_market: MandiOption | null;
  options: MandiOption[];
  my_paisa: {
    expected_net_revenue_inr: number;
    storage_cost_inr: number;
    est_loss_prevented_inr: number;
    loss_prevented_note: string;
    risk_score: "LOW" | "MEDIUM" | "HIGH";
    price_crash_warning: boolean;
    crash_reason: string;
    probe_payback_sacks: number;
    probe_payback_note: string;
    season_history: {
      season_label: string;
      crop: string;
      acres: number;
      net_profit_inr: number;
      spoilage_pct: number;
    }[];
  };
}

export interface GradeResponse {
  crop: string;
  grade: "A" | "B" | "C";
  label: string;
  label_i18n?: Record<Lang, string>;
  defect_pct: number;
  price_band: string;
  price_band_i18n?: Record<Lang, string>;
  rescue_needed: boolean;
  action: Record<Lang, string>;
  ai_note: string | null;
  method: string;
  rescue_card: { message: string; whatsapp_url: string };
  hardware_note: string;
}

export interface QuotaRow {
  district: string;
  crop: string;
  harvest_month: string;
  season: string;
  quota_acres: number;
  logged_acres: number;
  hist_avg_price: number;
  utilization_pct: number;
  remaining_acres: number;
  glut_level: "GREEN" | "AMBER" | "RED";
  rank_score: number;
  advice: string;
  farmer_expected_qtl?: number;
}

export interface AnonymousPeerItem {
  crop: string;
  harvest_month: string;
  farmers_count: number;
  total_acres: number;
  glut_level: "GREEN" | "AMBER" | "RED";
  privacy_note: string;
}

export interface SowingRadarResponse {
  district: string;
  bootstrap_note: string;
  anti_herd_note: string;
  quotas: QuotaRow[];
  anonymous_peer_feed: AnonymousPeerItem[];
  three_cycle_plan: {
    profile_label: string;
    land_acres: number;
    has_shed: boolean;
    cycles: { cycle: string; plan: string }[];
  };
}

export interface SchemeLink {
  name: string;
  name_mr?: string;
  name_hi?: string;
  category?: string;
  category_mr?: string;
  category_hi?: string;
  url: string;
  desc: string;
  desc_mr?: string;
  desc_hi?: string;
}

export interface YieldEstimateResponse {
  crop: string;
  land_acres: number;
  irrigation: string;
  irrigation_multiplier: number;
  min_qtl: number;
  expected_qtl: number;
  max_qtl: number;
  unit_name: string;
  estimated_units: number;
  storage_sqft_needed: number;
  assumed_modal_price_qtl: number;
  est_input_cost_inr: number;
  est_gross_revenue_inr: number;
  est_net_margin_inr: number;
  note: string;
}

export interface StockLot {
  id: number;
  bin_code: string;
  crop: Crop;
  storage_type: string;
  total_qtl: number;
  remaining_qtl: number;
  sold_qtl: number;
  sorted_rot_qtl: number;
  stored_days_ago: number;
  probe_linked: number;
  scenario: string;
  probe_mode: "BLE" | "GSM";
  updated_at: string;
}

export interface StockSummaryResponse {
  lots: StockLot[];
  summary: {
    active_lots_count: number;
    total_remaining_qtl: number;
    total_sold_qtl: number;
    total_sorted_rot_qtl: number;
  };
  created_lot_id?: number;
  applied_qtl?: number;
}

export interface CopilotResponse {
  query: string;
  mode: string;
  answer: string;
  source: string;
  retrieved_cards: { id: string; title: string; crop: string; summary: string; source: string }[];
  official_schemes: SchemeLink[];
  scope_note: string;
}

export interface HealthResponse {
  status: string;
  data_gov_configured: boolean;
  gemini_configured: boolean;
  groq_configured: boolean;
  ufsi_sandbox_mode: boolean;
  districts: string[];
}
