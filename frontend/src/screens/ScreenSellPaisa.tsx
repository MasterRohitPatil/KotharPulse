import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  Share2,
  TrendingUp,
  Volume2,
} from "lucide-react";
import type { Crop, FarmerProfile, GradeResponse, Lang, MandiRouterResponse } from "../types";
import { api } from "../api";
import {
  fmtDate,
  fmtINR,
  fmtNum,
  fmtPct,
  locDigits,
  speakText,
  tCrop,
  tMarket,
  tRisk,
  tSeasonLabel,
  tVerdict,
  UI_TEXT,
} from "../i18n";

interface Props {
  farmer: FarmerProfile;
  lang: Lang;
  crop: Crop;
  initialQty: number;
  spoilageLevel: "GREEN" | "AMBER" | "RED";
  offline: boolean;
  onCropChange: (c: Crop) => void;
  onNext: () => void;
}

export function ScreenSellPaisa({
  farmer,
  lang,
  crop,
  initialQty,
  spoilageLevel,
  offline,
  onCropChange,
  onNext,
}: Props) {
  const t = UI_TEXT[lang];
  const [qty, setQty] = useState(initialQty || 26);
  const [data, setData] = useState<MandiRouterResponse | null>(null);
  const [grade, setGrade] = useState<GradeResponse | null>(null);
  const [grading, setGrading] = useState(false);
  const [showPaisa, setShowPaisa] = useState(true);

  useEffect(() => {
    setQty(initialQty || 26);
  }, [initialQty]);

  useEffect(() => {
    api
      .mandiRouter(crop, farmer.district, qty, spoilageLevel, offline)
      .then(setData)
      .catch(() => {});
  }, [crop, farmer.district, qty, spoilageLevel, offline]);

  const runGrade = async (opts: { preset?: string; file?: File }) => {
    setGrading(true);
    try {
      const fd = new FormData();
      fd.append("crop", crop);
      fd.append("qty_qtl", String(qty));
      fd.append("district", farmer.district);
      fd.append("lang", lang);
      fd.append("offline", String(offline));
      if (opts.preset) fd.append("preset", opts.preset);
      if (opts.file) fd.append("file", opts.file);
      const res = await api.analyzeGrade(fd);
      setGrade(res);
    } finally {
      setGrading(false);
    }
  };

  if (!data) {
    return <div className="p-6 text-center text-sm text-[#615349]">{t.loadingMandi}</div>;
  }

  const verdictTone =
    data.verdict === "RESCUE_SELL_NOW"
      ? "border-red-300 bg-[#FDF0EE] text-[#B91C1C]"
      : data.verdict === "HOLD"
        ? "border-[#2E6B3E]/30 bg-[#EEF6F0] text-[#2E6B3E]"
        : "border-[#1D4E5F]/25 bg-[#EDF5F7] text-[#1D4E5F]";

  const localizedVerdictHeadline =
    lang === "en" ? data.headline.en : locDigits(data.headline[lang], lang);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(["Onion", "Tomato", "Potato"] as Crop[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onCropChange(c)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold ${
                  crop === c
                    ? "border-[#9A3412] bg-[#9A3412] text-white"
                    : "border-[#E7DFD5] bg-[#FAF7F2] text-[#4E423A]"
                }`}
              >
                {tCrop(c, lang)}
              </button>
            ))}
          </div>
          <span className="rounded-full bg-[#F4EDE4] px-2.5 py-0.5 text-[10px] font-bold text-[#615349]">
            {data.data_source === "agmarknet_live" ? t.liveAgmarknet : t.cachedSnapshot}
          </span>
        </div>

        <div className="mt-3">
          <div className="flex justify-between text-xs font-bold text-[#615349]">
            <span>{t.lotSizeLabel}</span>
            <span className="tabular-nums text-[#9A3412]">
              {fmtNum(qty, lang)} {t.qtlUnit}
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            step={1}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="mt-1 w-full accent-[#9A3412]"
          />
        </div>
      </div>

      {/* Verdict Card */}
      <div className={`rounded-2xl border p-4 ${verdictTone}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
            {tVerdict(data.verdict, lang)}
          </span>
          <span className="text-[10px] font-semibold text-[#615349]">
            {t.syncedLabel}: {fmtDate(data.last_updated, lang)}
          </span>
        </div>
        <h2 className="mt-2.5 text-base font-extrabold leading-snug text-[#231B16]">
          {localizedVerdictHeadline}
        </h2>

        {data.best_market && (
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="rounded-xl bg-white/90 p-2">
              <span className="text-[#615349]">{t.downsideLbl}</span>
              <p className="tabular-nums font-extrabold text-[#B91C1C]">
                {fmtINR(data.best_market.net_hold_downside, lang)}
              </p>
            </div>
            <div className="rounded-xl bg-white p-2 ring-1 ring-[#9A3412]/30">
              <span className="font-semibold text-[#9A3412]">{t.baseNetLbl}</span>
              <p className="tabular-nums font-extrabold text-[#231B16]">
                {fmtINR(data.best_market.net_sell_today, lang)}
              </p>
            </div>
            <div className="rounded-xl bg-white/90 p-2">
              <span className="text-[#615349]">{t.bestHoldLbl}</span>
              <p className="tabular-nums font-extrabold text-[#2E6B3E]">
                {fmtINR(data.best_market.net_hold_best, lang)}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => speakText(localizedVerdictHeadline, lang)}
          className="mt-3 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#9A3412] px-3 text-xs font-bold text-white hover:bg-[#7C2D12]"
        >
          <Volume2 className="h-4 w-4" />
          <span>{t.hearBtn}</span>
        </button>
        <p className="mt-2 flex items-start gap-1 text-[10px] text-[#615349]">
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
          <span>{t.advisoryDisclaimer}</span>
        </p>
      </div>

      {/* APMC Comparison */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-[#231B16]">
          <TrendingUp className="h-4 w-4 text-[#1D4E5F]" />
          {t.nearbyApmcs}
        </h3>
        <div className="space-y-2">
          {data.options.slice(0, 4).map((opt, idx) => (
            <div
              key={`${opt.market}-${idx}`}
              className={`rounded-xl border p-3 ${
                idx === 0 ? "border-[#9A3412]/35 bg-[#FDF2EC]/70" : "border-[#EDE6DC] bg-[#FAF7F2]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-[#231B16]">
                    {tMarket(opt.market, lang)}{" "}
                    {idx === 0 && (
                      <span className="ml-1 rounded-full bg-[#9A3412] px-1.5 py-0.5 text-[9px] text-white">
                        {t.bestNetBadge}
                      </span>
                    )}
                  </p>
                  <p className="text-[10px] text-[#615349]">
                    {fmtNum(opt.distance_km, lang)} {t.kmUnit} · {t.rawLbl}{" "}
                    {fmtINR(opt.modal_price, lang)}/{t.qtlUnit} · {t.commLbl}{" "}
                    {fmtINR(opt.commission_inr, lang)} · {t.freightLbl}{" "}
                    {fmtINR(opt.freight_inr, lang)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums text-sm font-extrabold text-[#231B16]">
                    {fmtINR(opt.net_sell_today, lang)}
                  </p>
                  <p className="text-[10px] text-[#615349]">{t.netTodayLbl}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Photo Grade Triage */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-[#231B16]">
            <Camera className="h-4 w-4 text-[#9A3412]" />
            {t.gradeTitle}
          </h3>
          <span className="rounded-full bg-[#EDF5F7] px-2 py-0.5 text-[10px] font-bold text-[#1D4E5F]">
            {t.noJetsonBadge}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={grading}
            onClick={() => runGrade({ preset: "prime_a" })}
            className="min-h-[40px] cursor-pointer rounded-xl border border-[#2E6B3E]/30 bg-[#EEF6F0] text-[11px] font-bold text-[#2E6B3E]"
          >
            {t.testGradeA}
          </button>
          <button
            type="button"
            disabled={grading}
            onClick={() => runGrade({ preset: "soft_b" })}
            className="min-h-[40px] cursor-pointer rounded-xl border border-amber-300 bg-[#FEF7E6] text-[11px] font-bold text-[#B45309]"
          >
            {t.testGradeB}
          </button>
          <button
            type="button"
            disabled={grading}
            onClick={() => runGrade({ preset: "early_rot_c" })}
            className="min-h-[40px] cursor-pointer rounded-xl border border-red-300 bg-[#FDF0EE] text-[11px] font-bold text-[#B91C1C]"
          >
            {t.testRotC}
          </button>
        </div>

        <label className="mt-2.5 flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#9A3412] bg-[#FAF7F2] text-xs font-bold text-[#9A3412] hover:bg-[#FDF2EC]">
          <Camera className="h-4 w-4" />
          <span>{grading ? t.analyzingPhoto : t.uploadPhoto}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) runGrade({ file: f });
            }}
          />
        </label>

        {grade && (
          <div className="mt-3 rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#231B16]">
                {t.gradeWord} {grade.grade} — {grade.label_i18n?.[lang] || grade.label}
              </span>
              <span className="tabular-nums rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#615349]">
                {fmtPct(grade.defect_pct, lang, 1)} {t.spotProxy}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#4E423A]">{locDigits(grade.action[lang], lang)}</p>
            {grade.ai_note && (
              <p className="mt-1.5 rounded-lg bg-[#EDF5F7] p-2 text-[11px] font-medium text-[#1D4E5F]">
                {t.geminiNotePrefix} {locDigits(grade.ai_note, lang)}
              </p>
            )}
            <a
              href={grade.rescue_card.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#2E6B3E] px-3 text-xs font-bold text-white hover:bg-[#245631]"
            >
              <Share2 className="h-4 w-4" />
              <span>{t.shareWaBtn}</span>
            </a>
          </div>
        )}
      </div>

      {/* My Paisa & Risk Drawer */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <button
          type="button"
          onClick={() => setShowPaisa((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between text-left"
        >
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#231B16]">
            <IndianRupee className="h-4 w-4 text-[#9A3412]" />
            {t.myPaisaTitle}
          </span>
          {showPaisa ? <ChevronUp className="h-4 w-4 text-[#615349]" /> : <ChevronDown className="h-4 w-4 text-[#615349]" />}
        </button>

        {showPaisa && (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[#EEF6F0] p-2.5">
                <span className="text-[10px] text-[#615349]">{t.estLossPrevented}</span>
                <p className="tabular-nums text-base font-extrabold text-[#2E6B3E]">
                  {fmtINR(data.my_paisa.est_loss_prevented_inr, lang)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] p-2.5">
                <span className="text-[10px] text-[#615349]">{t.storageCostLbl}</span>
                <p className="tabular-nums text-base font-extrabold text-[#231B16]">
                  {fmtINR(data.my_paisa.storage_cost_inr, lang)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FEF7E6] p-2.5">
                <span className="text-[10px] text-[#B45309]">{t.cropRiskLbl}</span>
                <p className="text-base font-extrabold text-[#B45309]">
                  {tRisk(data.my_paisa.risk_score, lang)}
                </p>
              </div>
              <div className="rounded-xl bg-[#EDF5F7] p-2.5">
                <span className="text-[10px] text-[#1D4E5F]">{t.probePaybackLbl}</span>
                <p className="text-sm font-extrabold text-[#1D4E5F]">{t.sackSavedLbl}</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#EDE6DC] bg-[#FAF7F2] p-2.5">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#615349]">
                {t.pastSeasonLog}
              </p>
              {data.my_paisa.season_history.map((h) => (
                <div key={h.season_label + h.crop} className="flex justify-between py-0.5 text-[11px]">
                  <span className="font-medium text-[#4E423A]">
                    {tSeasonLabel(h.season_label, lang)} · {tCrop(h.crop, lang)} (
                    {fmtNum(h.acres, lang, 1)} {t.acUnit})
                  </span>
                  <span className="tabular-nums font-bold text-[#231B16]">
                    {fmtINR(h.net_profit_inr, lang)} ({fmtPct(h.spoilage_pct, lang, 1)} {t.rotWord})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1D4E5F] px-5 text-sm font-bold text-white transition hover:bg-[#163B48]"
      >
        <span>
          {t.nextStep}: {t.tabs.radar}
        </span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
