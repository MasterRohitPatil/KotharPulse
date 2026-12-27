import { useEffect, useState } from "react";
import { ArrowRight, Calculator, CheckCircle2, PlusCircle, ShieldCheck, Sprout, Users } from "lucide-react";
import type { FarmerProfile, Lang, SowingRadarResponse, YieldEstimateResponse } from "../types";
import { api } from "../api";
import {
  fmtINR,
  fmtNum,
  fmtPct,
  locDigits,
  tCrop,
  tCycleLabel,
  tCyclePlan,
  tDistrict,
  tIrrigation,
  tLevel,
  tMonth,
  tProfileLabel,
  tQuotaAdvice,
  tSeason,
  tUnit,
  UI_TEXT,
} from "../i18n";

interface Props {
  farmer: FarmerProfile;
  lang: Lang;
  onNext: () => void;
}

export function ScreenCropRadar({ farmer, lang, onNext }: Props) {
  const t = UI_TEXT[lang];
  const [data, setData] = useState<SowingRadarResponse | null>(null);
  const [selectedCrop, setSelectedCrop] = useState("Tomato");
  const [acres, setAcres] = useState(2);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [calcCrop, setCalcCrop] = useState(farmer.primary_crop as string);
  const [calcAcres, setCalcAcres] = useState(farmer.land_acres);
  const [calcIrr, setCalcIrr] = useState<"drip" | "flood" | "rainfed">("drip");
  const [yieldEst, setYieldEst] = useState<YieldEstimateResponse | null>(null);

  useEffect(() => {
    api
      .sowingRadar(farmer.district, farmer.land_acres, farmer.has_shed)
      .then((res) => {
        setData(res);
        if (res.quotas.length > 0) setSelectedCrop(res.quotas[0].crop);
      })
      .catch(() => {});
  }, [farmer.district, farmer.land_acres, farmer.has_shed]);

  useEffect(() => {
    api
      .yieldEstimate(calcCrop, calcAcres, calcIrr, farmer.district)
      .then(setYieldEst)
      .catch(() => {});
  }, [calcCrop, calcAcres, calcIrr, farmer.district]);

  const handleLog = async () => {
    if (!data) return;
    const match = data.quotas.find((q) => q.crop === selectedCrop);
    if (!match) return;
    setSaving(true);
    setToast(null);
    try {
      const updated = await api.logSowing({
        district: farmer.district,
        crop: selectedCrop,
        harvest_month: match.harvest_month,
        acres,
        farmer_phone: farmer.phone,
      });
      setData(updated);
      setToast(
        `${t.loggedToastPrefix} ${fmtNum(acres, lang, acres % 1 ? 1 : 0)} ${t.acUnit} ${tCrop(selectedCrop, lang)}! ${t.loggedToastSuffix}`
      );
    } finally {
      setSaving(false);
    }
  };

  if (!data) {
    return <div className="p-6 text-center text-sm text-[#615349]">{t.loadingRadar}</div>;
  }

  return (
    <div className="space-y-4">
      {/* Land-Area Produce Calculator */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#231B16]">
            <Calculator className="h-4 w-4 text-[#9A3412]" />
            {t.landCalcTitle}
          </h2>
          <span className="rounded-full bg-[#FDF2EC] px-2 py-0.5 text-[10px] font-bold text-[#9A3412]">
            {t.estimateBadge}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <select
            value={calcCrop}
            onChange={(e) => setCalcCrop(e.target.value)}
            className="min-h-[38px] rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-2 text-xs font-bold"
          >
            {["Onion", "Tomato", "Potato", "Soybean", "Tur/Pulses"].map((c) => (
              <option key={c} value={c}>
                {tCrop(c, lang)}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0.5}
            max={100}
            step={0.5}
            value={calcAcres}
            onChange={(e) => setCalcAcres(Number(e.target.value) || 0.5)}
            className="tabular-nums min-h-[38px] rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-2.5 text-xs font-bold"
          />
          <select
            value={calcIrr}
            onChange={(e) => setCalcIrr(e.target.value as "drip" | "flood" | "rainfed")}
            className="min-h-[38px] rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-2 text-xs font-bold"
          >
            <option value="drip">{tIrrigation("drip", lang)}</option>
            <option value="flood">{tIrrigation("flood", lang)}</option>
            <option value="rainfed">{tIrrigation("rainfed", lang)}</option>
          </select>
        </div>

        {yieldEst && (
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-[#FDF2EC] p-2.5">
              <span className="text-[10px] text-[#9A3412]">{t.expectedHarvestLbl}</span>
              <p className="tabular-nums text-base font-extrabold text-[#231B16]">
                {fmtNum(yieldEst.expected_qtl, lang, 1)} {t.qtlUnit}
              </p>
              <p className="text-[10px] text-[#615349]">
                ~{fmtNum(yieldEst.estimated_units, lang)} {tUnit(yieldEst.unit_name, lang)}
              </p>
            </div>
            <div className="rounded-xl bg-[#EDF5F7] p-2.5">
              <span className="text-[10px] text-[#1D4E5F]">{t.estNetMargin}</span>
              <p className="tabular-nums text-base font-extrabold text-[#2E6B3E]">
                {fmtINR(yieldEst.est_net_margin_inr, lang)}
              </p>
              <p className="text-[10px] text-[#615349]">
                {t.needsShedPrefix} {fmtNum(yieldEst.storage_sqft_needed, lang)} {t.sqFtUnit}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Anonymous Nearby Farmers Pulse */}
      <div className="rounded-2xl border border-[#1D4E5F]/20 bg-[#EDF5F7] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-[#1D4E5F]">
            <Users className="h-4 w-4" />
            {t.peerTitle}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[9px] font-bold text-[#1D4E5F]">
            <ShieldCheck className="h-3 w-3" /> {t.noNamesBadge}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-[#42545B]">
          {t.peerSubPrefix} <strong>{tDistrict(farmer.district, lang)}</strong> {t.peerSubSuffix}
        </p>

        {data.anonymous_peer_feed.length === 0 ? (
          <p className="mt-2 rounded-xl bg-white/80 p-2.5 text-[11px] text-[#615349]">{t.noPeers}</p>
        ) : (
          <div className="mt-2.5 space-y-1.5">
            {data.anonymous_peer_feed.map((p) => (
              <div
                key={p.crop + p.harvest_month}
                className="flex items-center justify-between rounded-xl bg-white/95 px-3 py-2 text-xs"
              >
                <span className="font-bold text-[#231B16]">
                  {tCrop(p.crop, lang)}{" "}
                  <span className="font-medium text-[#615349]">({tMonth(p.harvest_month, lang)})</span>
                </span>
                <span className="tabular-nums text-[11px] font-extrabold text-[#1D4E5F]">
                  {fmtNum(p.farmers_count, lang)} {t.farmersWord} · {fmtNum(p.total_acres, lang, 1)}{" "}
                  {t.acUnit}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3-Cycle Annual Plan */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-[#F4EDE4] p-4">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#231B16]">
          <Sprout className="h-4 w-4 text-[#9A3412]" />
          <span>{tProfileLabel(farmer.land_acres, lang)}</span>
        </div>
        <div className="mt-2.5 space-y-2">
          {data.three_cycle_plan.cycles.map((c, idx) => (
            <div key={c.cycle} className="rounded-xl bg-white p-2.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A3412]">
                {tCycleLabel(c.cycle, lang)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#231B16]">
                {tCyclePlan(idx, farmer.land_acres, farmer.has_shed, lang, c.plan)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Anti-Herd Safe-Sowing Quotas */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold text-[#231B16]">
            {tDistrict(farmer.district, lang)} · {t.quotasTitleSuffix}
          </h3>
          <span className="rounded-full bg-[#EDF5F7] px-2 py-0.5 text-[10px] font-bold text-[#1D4E5F]">
            {t.liveSqliteBadge}
          </span>
        </div>
        <p className="mb-3 text-[10px] text-[#615349]">{t.antiHerdNote}</p>

        <div className="space-y-2.5">
          {data.quotas.map((q) => {
            const barCol =
              q.glut_level === "RED"
                ? "bg-[#B91C1C]"
                : q.glut_level === "AMBER"
                  ? "bg-[#B45309]"
                  : "bg-[#2E6B3E]";
            const badgeCol =
              q.glut_level === "RED"
                ? "bg-[#FDF0EE] text-[#B91C1C]"
                : q.glut_level === "AMBER"
                  ? "bg-[#FEF7E6] text-[#B45309]"
                  : "bg-[#EEF6F0] text-[#2E6B3E]";
            return (
              <div key={q.crop + q.harvest_month} className="rounded-xl border border-[#EDE6DC] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#231B16]">
                    {tCrop(q.crop, lang)}{" "}
                    <span className="font-medium text-[#615349]">
                      · {tMonth(q.harvest_month, lang)} ({tSeason(q.season, lang)})
                    </span>
                  </p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badgeCol}`}>
                    {tLevel(q.glut_level, lang)} · {fmtPct(q.utilization_pct, lang)}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F4EDE4]">
                  <div
                    className={`h-full rounded-full transition-all ${barCol}`}
                    style={{ width: `${Math.min(100, q.utilization_pct)}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[10px] text-[#615349]">
                  <span className="tabular-nums">
                    {fmtNum(q.logged_acres, lang)} / {fmtNum(q.quota_acres, lang)} {t.acUnit} ·{" "}
                    {t.yourEstPrefix} ~{fmtNum(q.farmer_expected_qtl ?? 0, lang)} {t.qtlUnit}
                  </span>
                  <span className="tabular-nums font-bold text-[#231B16]">
                    {t.scoreWord}: {locDigits(q.rank_score, lang)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#4E423A]">{tQuotaAdvice(q, lang)}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Log My Sowing Plan */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-[#FDF2EC] p-4">
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#9A3412]">
          <PlusCircle className="h-4 w-4" />
          {t.logIntentTitle}
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="min-h-[42px] rounded-xl border border-[#E7DFD5] bg-white px-3 text-xs font-bold"
          >
            {data.quotas.map((q) => (
              <option key={q.crop} value={q.crop}>
                {tCrop(q.crop, lang)} ({tMonth(q.harvest_month, lang)})
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0.5}
            max={50}
            step={0.5}
            value={acres}
            onChange={(e) => setAcres(Number(e.target.value) || 1)}
            className="tabular-nums min-h-[42px] rounded-xl border border-[#E7DFD5] bg-white px-3 text-xs font-bold"
          />
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleLog}
          className="mt-2.5 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#9A3412] text-xs font-bold text-white hover:bg-[#7C2D12] disabled:opacity-60"
        >
          {saving ? t.updatingBtn : `${t.rebalanceBtn} (${fmtNum(acres, lang, acres % 1 ? 1 : 0)} ${t.acUnit})`}
        </button>
        {toast && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#2E6B3E]">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1D4E5F] px-5 text-sm font-bold text-white transition hover:bg-[#163B48]"
      >
        <span>
          {t.nextStep}: {t.tabs.help}
        </span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
