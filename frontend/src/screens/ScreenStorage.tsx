import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Fan,
  Package,
  Plus,
  Radio,
  ShieldAlert,
  Thermometer,
  Volume2,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Crop, FarmerProfile, Lang, StockLot, StockSummaryResponse, StorageResponse } from "../types";
import { api } from "../api";
import {
  fmtNum,
  fmtPct,
  locDigits,
  speakText,
  tCrop,
  tDistrict,
  tFanReason,
  tFanStatus,
  tFsm,
  tHourLabel,
  tLevel,
  tScenario,
  tStorageType,
  UI_TEXT,
} from "../i18n";

interface Props {
  farmer: FarmerProfile;
  lang: Lang;
  offline: boolean;
  onStorageLevel: (lvl: "GREEN" | "AMBER" | "RED") => void;
  onCropChange: (c: Crop) => void;
  onActiveQtyChange: (q: number) => void;
  onNext: () => void;
}

export function ScreenStorage({
  farmer,
  lang,
  offline,
  onStorageLevel,
  onCropChange,
  onActiveQtyChange,
  onNext,
}: Props) {
  const t = UI_TEXT[lang];
  const [data, setData] = useState<StorageResponse | null>(null);
  const [stock, setStock] = useState<StockSummaryResponse | null>(null);
  const [activeLotId, setActiveLotId] = useState<number | null>(null);
  const [crop, setCrop] = useState<Crop>(farmer.primary_crop);
  const [probeMode, setProbeMode] = useState<"BLE" | "GSM">("BLE");
  const [busy, setBusy] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [newCrop, setNewCrop] = useState<Crop>(farmer.primary_crop);
  const [newQty, setNewQty] = useState(25);
  const [newType, setNewType] = useState("Kanda Chawl");
  const [newProbe, setNewProbe] = useState(true);

  const loadAll = async (useCrop = crop) => {
    try {
      const [stRes, lotRes] = await Promise.all([
        api.storageStatus(farmer.district, useCrop, offline),
        api.stockLots(),
      ]);
      setData(stRes);
      setProbeMode(stRes.probe_mode);
      onStorageLevel(stRes.level);
      setStock(lotRes);
      if (lotRes.lots.length > 0) {
        const chosen = lotRes.lots.find((l) => l.id === activeLotId) || lotRes.lots[0];
        setActiveLotId(chosen.id);
        onActiveQtyChange(Math.max(5, Math.round(chosen.remaining_qtl)));
      }
    } catch {
      // keep previous state on brief blip
    }
  };

  useEffect(() => {
    loadAll(crop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [farmer.district, offline]);

  const runScenario = async (scenario: string, mode = probeMode, targetCrop = crop) => {
    setBusy(true);
    try {
      const res = await api.storageSimulate({
        scenario,
        crop: targetCrop,
        probe_mode: mode,
        district: farmer.district,
        harvest_days_ago: targetCrop === "Tomato" ? 3 : 22,
        offline,
      });
      setData(res);
      onStorageLevel(res.level);
    } finally {
      setBusy(false);
    }
  };

  const handleLotAction = async (lot: StockLot, action: "sell" | "sort_rot", qty: number) => {
    setBusy(true);
    try {
      const updated = await api.stockLotAction(lot.id, action, qty);
      setStock(updated);
      const latest = updated.lots.find((l) => l.id === lot.id);
      if (latest) onActiveQtyChange(Math.max(5, Math.round(latest.remaining_qtl)));
    } finally {
      setBusy(false);
    }
  };

  const handleUseLandEstimate = async () => {
    try {
      const y = await api.yieldEstimate(newCrop, farmer.land_acres, "drip", farmer.district);
      setNewQty(Math.round(y.expected_qtl));
    } catch {
      // ignore
    }
  };

  const handleCreateLot = async () => {
    setBusy(true);
    try {
      const updated = await api.createStockLot({
        crop: newCrop,
        total_qtl: newQty,
        storage_type: newType,
        probe_linked: newProbe,
      });
      setStock(updated);
      if (updated.created_lot_id) setActiveLotId(updated.created_lot_id);
      setCrop(newCrop);
      onCropChange(newCrop);
      onActiveQtyChange(Math.max(5, Math.round(newQty)));
      setShowAdd(false);
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return (
      <div className="p-6 text-center text-sm font-medium text-[#615349]">{t.loadingStorage}</div>
    );
  }

  const activeLot = stock?.lots.find((l) => l.id === activeLotId) || stock?.lots[0] || null;

  const tone =
    data.level === "RED"
      ? {
          box: "border-red-300 bg-[#FDF0EE]",
          badge: "bg-[#B91C1C] text-white",
          text: "text-[#B91C1C]",
          Icon: ShieldAlert,
        }
      : data.level === "AMBER"
        ? {
            box: "border-amber-300 bg-[#FEF7E6]",
            badge: "bg-[#B45309] text-white",
            text: "text-[#B45309]",
            Icon: AlertTriangle,
          }
        : {
            box: "border-[#2E6B3E]/30 bg-[#EEF6F0]",
            badge: "bg-[#2E6B3E] text-white",
            text: "text-[#2E6B3E]",
            Icon: CheckCircle2,
          };

  const StatusIcon = tone.Icon;
  const chartData = data.trend_series.map((pt) => ({
    ...pt,
    hourLbl: tHourLabel(pt.hour, lang),
  }));

  return (
    <div className="space-y-4">
      {/* My Stored Stock Inventory */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#231B16]">
              <Package className="h-4 w-4 text-[#9A3412]" />
              {t.inventoryTitle}
            </h2>
            <p className="text-[11px] text-[#615349]">
              {fmtNum(stock?.summary.active_lots_count ?? 0, lang)} {t.activeLots} ·{" "}
              <strong className="tabular-nums text-[#231B16]">
                {fmtNum(stock?.summary.total_remaining_qtl ?? 0, lang, 1)} {t.qtlUnit}
              </strong>{" "}
              {t.storedWord} · {fmtNum(stock?.summary.total_sold_qtl ?? 0, lang, 1)} {t.soldWord} ·{" "}
              {fmtNum(stock?.summary.total_sorted_rot_qtl ?? 0, lang, 1)} {t.sortedRotWord}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#9A3412] px-3 text-[11px] font-bold text-white hover:bg-[#7C2D12]"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.addLot}
          </button>
        </div>

        {showAdd && (
          <div className="mt-3 space-y-2.5 rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] p-3">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newCrop}
                onChange={(e) => setNewCrop(e.target.value as Crop)}
                className="min-h-[38px] rounded-lg border border-[#E7DFD5] bg-white px-2.5 text-xs font-bold"
              >
                <option value="Onion">{tCrop("Onion", lang)}</option>
                <option value="Potato">{tCrop("Potato", lang)}</option>
                <option value="Tomato">{tCrop("Tomato", lang)}</option>
              </select>
              <input
                type="number"
                min={1}
                max={2000}
                value={newQty}
                onChange={(e) => setNewQty(Number(e.target.value) || 1)}
                className="tabular-nums min-h-[38px] rounded-lg border border-[#E7DFD5] bg-white px-2.5 text-xs font-bold"
              />
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="min-h-[38px] rounded-lg border border-[#E7DFD5] bg-white px-2 text-xs font-semibold"
              >
                <option value="Kanda Chawl">{tStorageType("Kanda Chawl", lang)}</option>
                <option value="Ventilated Room">{tStorageType("Ventilated Room", lang)}</option>
                <option value="Shaded Crates">{tStorageType("Shaded Crates", lang)}</option>
              </select>
              <button
                type="button"
                onClick={handleUseLandEstimate}
                className="min-h-[38px] cursor-pointer rounded-lg border border-[#1D4E5F]/30 bg-[#EDF5F7] px-2 text-[10px] font-bold text-[#1D4E5F]"
              >
                {t.useEstBtn} ({fmtNum(farmer.land_acres, lang, farmer.land_acres % 1 ? 1 : 0)} {t.acUnit})
              </button>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#615349]">
                <input
                  type="checkbox"
                  checked={newProbe}
                  onChange={(e) => setNewProbe(e.target.checked)}
                  className="accent-[#9A3412]"
                />
                {t.linkProbe}
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={handleCreateLot}
                className="min-h-[34px] cursor-pointer rounded-lg bg-[#9A3412] px-4 text-xs font-bold text-white hover:bg-[#7C2D12]"
              >
                {t.saveLot}
              </button>
            </div>
          </div>
        )}

        {stock && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {stock.lots.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setActiveLotId(l.id);
                  setCrop(l.crop);
                  onCropChange(l.crop);
                  onActiveQtyChange(Math.max(5, Math.round(l.remaining_qtl)));
                  runScenario(data.scenario, probeMode, l.crop);
                }}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-left text-[11px] font-bold transition ${
                  activeLot?.id === l.id
                    ? "border-[#9A3412] bg-[#FDF2EC] text-[#9A3412]"
                    : "border-[#E7DFD5] bg-[#FAF7F2] text-[#4E423A] hover:bg-[#F4EDE4]"
                }`}
              >
                {locDigits(l.bin_code, lang)} · {tCrop(l.crop, lang)} ({fmtNum(l.remaining_qtl, lang, 1)} {t.qtlUnit})
              </button>
            ))}
          </div>
        )}

        {activeLot && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF7F2] p-2.5 text-xs">
            <span className="text-[#615349]">
              <strong className="text-[#231B16]">{locDigits(activeLot.bin_code, lang)}</strong> (
              {tStorageType(activeLot.storage_type, lang)}) —{" "}
              <strong className="tabular-nums text-[#231B16]">
                {fmtNum(activeLot.remaining_qtl, lang, 1)}
              </strong>{" "}
              / {fmtNum(activeLot.total_qtl, lang, 1)} {t.qtlUnit} {t.leftWord}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={busy || activeLot.remaining_qtl <= 0}
                onClick={() => handleLotAction(activeLot, "sell", 5)}
                className="cursor-pointer rounded-lg border border-[#1D4E5F]/30 bg-[#EDF5F7] px-2.5 py-1 text-[10px] font-bold text-[#1D4E5F] disabled:opacity-40"
              >
                {t.sold5Btn}
              </button>
              <button
                type="button"
                disabled={busy || activeLot.remaining_qtl <= 0}
                onClick={() => handleLotAction(activeLot, "sort_rot", 1)}
                className="cursor-pointer rounded-lg border border-red-200 bg-[#FDF0EE] px-2.5 py-1 text-[10px] font-bold text-[#B91C1C] disabled:opacity-40"
              >
                {t.rot1Btn}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Traffic-Light Spoilage Status Card */}
      <div className={`rounded-2xl border p-4 shadow-xs ${tone.box}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${tone.badge}`}>
              <StatusIcon className="h-3.5 w-3.5" />
              {tLevel(data.level, lang)}
            </span>
            <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-bold text-[#4E423A]">
              {tFsm(data.fsm_state, lang)}
            </span>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#615349]">
              {t.safeDaysLeft}
            </p>
            <p className={`tabular-nums text-2xl font-extrabold leading-none ${tone.text}`}>
              {fmtNum(data.safe_days_est, lang)} {t.daysUnit}
            </p>
          </div>
        </div>

        <h3 className="mt-3 text-base font-extrabold leading-snug text-[#231B16]">
          {data.headline[lang]}
        </h3>
        <p className="mt-1 text-[11px] text-[#615349]">{t.leadTimeNote}</p>

        <button
          type="button"
          onClick={() => speakText(data.headline[lang], lang)}
          className="mt-3.5 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9A3412] px-4 text-sm font-bold text-white transition hover:bg-[#7C2D12]"
        >
          <Volume2 className="h-4.5 w-4.5" />
          <span>{t.hearBtn}</span>
        </button>
      </div>

      {/* Dew-Point Fan + Zero-Hardware Tomato Clock */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#231B16]">
              <Fan
                className={`h-4 w-4 ${data.dew_point_fan.fan_on ? "animate-spin text-[#2E6B3E]" : "text-[#7A6B60]"}`}
              />
              {t.dewPointTitle}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                data.dew_point_fan.status === "SAFE_ON"
                  ? "bg-[#EEF6F0] text-[#2E6B3E]"
                  : data.dew_point_fan.status === "BLOCKED_HUMID"
                    ? "bg-[#FDF0EE] text-[#B91C1C]"
                    : "bg-[#F4EDE4] text-[#615349]"
              }`}
            >
              {tFanStatus(data.dew_point_fan.status, lang)}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-[#FAF7F2] p-2.5">
              <span className="text-[10px] text-[#615349]">{t.insideBin}</span>
              <p className="tabular-nums font-extrabold text-[#231B16]">
                {fmtPct(data.rh_in, lang)} {t.rhWord} · {locDigits(data.temp_in, lang)}°C
              </p>
            </div>
            <div className="rounded-xl bg-[#EDF5F7] p-2.5">
              <span className="text-[10px] text-[#1D4E5F]">
                {t.outsideLbl} ({data.weather_source === "open_meteo_live" ? t.liveWord : t.cachedWord})
              </span>
              <p className="tabular-nums font-extrabold text-[#1D4E5F]">
                {fmtPct(data.rh_out, lang)} {t.rhWord} · {locDigits(data.temp_out, lang)}°C
              </p>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-[#4E423A]">
            {tFanReason(data.dew_point_fan.status, data.rh_in, data.rh_out, lang)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#231B16]">
              <Thermometer className="h-4 w-4 text-[#B45309]" />
              {t.tomatoClockTitle}
            </span>
            <span className="rounded-full bg-[#EDF5F7] px-2 py-0.5 text-[10px] font-bold text-[#1D4E5F]">
              {t.noSensorBadge}
            </span>
          </div>
          <p className="tabular-nums mt-2 text-3xl font-extrabold text-[#231B16]">
            {fmtNum(data.tomato_zero_hw_clock.safe_days_left, lang)} {t.daysLeftSuffix}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#615349]">
            {t.tomatoClockNote} ({tDistrict(farmer.district, lang)}: {locDigits(data.temp_out, lang)}°C)
          </p>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-extrabold text-[#231B16]">{t.trendTitle}</h3>
            <p className="text-[10px] text-[#615349]">
              {t.driftScore}: <strong className="tabular-nums text-[#231B16]">{locDigits(data.sigma_score, lang)}σ</strong> (
              {tLevel("AMBER", lang)} ≥ {locDigits("2.5", lang)}σ · {tLevel("RED", lang)} ≥ {locDigits("4.0", lang)}σ)
            </p>
          </div>
          <span className="rounded-full bg-[#FEF7E6] px-2 py-0.5 text-[10px] font-bold text-[#B45309]">
            {t.demoSimBadge}
          </span>
        </div>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE6DC" />
              <XAxis dataKey="hourLbl" tick={{ fontSize: 10, fill: "#615349" }} />
              <YAxis
                tick={{ fontSize: 10, fill: "#615349" }}
                width={36}
                tickFormatter={(v) => locDigits(v, lang)}
              />
              <Tooltip
                formatter={(val) => [locDigits(String(val ?? 0), lang), t.chartLegend]}
                labelFormatter={(l) => String(l)}
              />
              <Area
                type="monotone"
                dataKey="ewma_residual"
                name={t.chartLegend}
                stroke={data.level === "RED" ? "#B91C1C" : data.level === "AMBER" ? "#B45309" : "#1D4E5F"}
                fill={data.level === "RED" ? "#FDE2DF" : data.level === "AMBER" ? "#FCEFC7" : "#DCEBEF"}
                strokeWidth={2.2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2-Jar Tabletop Simulator */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-[#F4EDE4] p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#231B16]">
            <Radio className="h-4 w-4 text-[#9A3412]" />
            {t.simTitle}
          </span>
          <div className="flex rounded-full border border-[#E7DFD5] bg-white p-0.5 text-[10px] font-bold">
            {(["BLE", "GSM"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setProbeMode(m);
                  runScenario(data.scenario, m);
                }}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 ${
                  probeMode === m ? "bg-[#1D4E5F] text-white" : "text-[#615349]"
                }`}
              >
                {m === "BLE" ? t.blePrice : t.gsmPrice}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {data.available_scenarios.map((sc) => (
            <button
              key={sc.key}
              type="button"
              disabled={busy}
              onClick={() => runScenario(sc.key)}
              className={`min-h-[40px] cursor-pointer rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-bold leading-tight transition ${
                data.scenario === sc.key
                  ? "border-[#9A3412] bg-[#9A3412] text-white"
                  : "border-[#E7DFD5] bg-white text-[#231B16] hover:bg-[#FDF2EC]"
              }`}
            >
              {tScenario(sc.key, lang)}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1D4E5F] px-5 text-sm font-bold text-white transition hover:bg-[#163B48]"
      >
        <span>
          {t.nextStep}: {t.tabs.sell}
        </span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
