import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ExternalLink,
  Globe2,
  Package,
  ShieldCheck,
  Sprout,
  TrendingUp,
  UserCheck,
  Users,
  Warehouse,
} from "lucide-react";
import type { Crop, Lang, YieldEstimateResponse } from "../types";
import { api, OFFICIAL_SCHEMES_FALLBACK } from "../api";
import {
  fmtINR,
  fmtNum,
  fmtPct,
  tCrop,
  tFarmerName,
  tScheme,
  tUnit,
  UI_TEXT,
} from "../i18n";

interface LandingPageProps {
  lang: Lang;
  onStartLogin: () => void;
  onDemoLogin: (farmerId: string) => void;
}

export function LandingPage({ lang, onStartLogin, onDemoLogin }: LandingPageProps) {
  const t = UI_TEXT[lang];
  const [withKp, setWithKp] = useState(true);
  const [calcCrop, setCalcCrop] = useState<Crop>("Onion");
  const [calcAcres, setCalcAcres] = useState(3);
  const [calcIrr, setCalcIrr] = useState<"drip" | "flood" | "rainfed">("drip");
  const [yieldEst, setYieldEst] = useState<YieldEstimateResponse | null>(null);

  useEffect(() => {
    api
      .yieldEstimate(calcCrop, calcAcres, calcIrr, "Nashik")
      .then(setYieldEst)
      .catch(() => {});
  }, [calcCrop, calcAcres, calcIrr]);

  const metrics = withKp
    ? {
        spoilage: fmtPct(6.4, lang, 1),
        market: t.withMarket,
        net: fmtINR(46420, lang),
        note: t.withNote,
        tone: "border-[#2E6B3E]/30 bg-[#EEF6F0]",
        numColor: "text-[#2E6B3E]",
      }
    : {
        spoilage: fmtPct(21.0, lang, 1),
        market: t.withoutMarket,
        net: fmtINR(31810, lang),
        note: t.withoutNote,
        tone: "border-red-200 bg-[#FDF0EE]",
        numColor: "text-[#B91C1C]",
      };

  const crUnit = lang === "mr" ? "को." : lang === "hi" ? "करोड़" : "Cr";
  const nabconsBreakdown = [
    { crop: tCrop("Tomato", lang), pct: fmtPct(11.61, lang, 2), loss: `₹${fmtNum(5921, lang)} ${crUnit}`, tone: "bg-[#FDF0EE] text-[#B91C1C] border-red-200" },
    { crop: tCrop("Potato", lang), pct: fmtPct(5.96, lang, 2), loss: `₹${fmtNum(5734, lang)} ${crUnit}`, tone: "bg-[#EDF5F7] text-[#1D4E5F] border-[#1D4E5F]/20" },
    { crop: tCrop("Onion", lang), pct: fmtPct(7.26, lang, 2), loss: `₹${fmtNum(5156, lang)} ${crUnit}`, tone: "bg-[#FEF7E6] text-[#B45309] border-amber-200" },
  ];

  const stepIcons = [Package, TrendingUp, Users, BookOpen];
  const stepTones = [
    "bg-[#FDF2EC] text-[#9A3412]",
    "bg-[#EDF5F7] text-[#1D4E5F]",
    "bg-[#FEF7E6] text-[#B45309]",
    "bg-[#EEF6F0] text-[#2E6B3E]",
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-7 sm:px-6 sm:pt-11">
      {/* Hero */}
      <section className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#9A3412]/20 bg-[#FDF2EC] px-3.5 py-1.5 text-xs font-bold text-[#9A3412]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{t.heroBadge}</span>
          </div>
          <h1 className="text-3xl font-extrabold leading-[1.14] tracking-tight text-[#231B16] sm:text-5xl">
            {t.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#615349] sm:text-lg">
            {t.heroSub}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2.5 sm:max-w-lg">
            {nabconsBreakdown.map((item) => (
              <div key={item.crop} className={`rounded-2xl border p-2.5 ${item.tone}`}>
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-85">{item.crop}</p>
                <p className="tabular-nums text-sm font-extrabold sm:text-base">{item.loss}</p>
                <p className="tabular-nums text-[10px] font-semibold">
                  {item.pct} {t.lostPerYr}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartLogin}
              className="flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-[#9A3412] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#7C2D12]"
            >
              <span>{t.openApp}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDemoLogin("27481920341")}
              className="flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-[#1D4E5F]/25 bg-[#EDF5F7] px-5 py-3 text-sm font-bold text-[#1D4E5F] transition hover:bg-[#DCEBEF]"
            >
              <UserCheck className="h-4 w-4" />
              <span>{t.instantDemo}</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#615349]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2E6B3E]" /> {t.feat0}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2E6B3E]" /> {t.feat1}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2E6B3E]" /> {t.feat2}
            </span>
          </div>
        </div>

        {/* 5-Second Impact Check */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-[#E7DFD5] bg-white p-5 shadow-[0_14px_40px_rgba(35,27,22,0.07)] sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#9A3412]">
                {t.impactCheck}
              </span>
              <span className="rounded-full bg-[#FEF7E6] px-2.5 py-0.5 text-[10px] font-bold text-[#B45309]">
                {t.simulatedTag}
              </span>
            </div>

            <div className="mb-4 grid grid-cols-2 rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] p-1">
              <button
                type="button"
                onClick={() => setWithKp(false)}
                className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition ${
                  !withKp ? "bg-white text-[#B91C1C] shadow-xs" : "text-[#615349]"
                }`}
              >
                {t.withoutKp}
              </button>
              <button
                type="button"
                onClick={() => setWithKp(true)}
                className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition ${
                  withKp ? "bg-[#9A3412] text-white shadow-xs" : "text-[#615349]"
                }`}
              >
                {t.withKp}
              </button>
            </div>

            <div className={`rounded-2xl border p-4 transition-all ${metrics.tone}`}>
              <p className="text-xs font-semibold text-[#615349]">{t.estNetPocket}</p>
              <p className={`tabular-nums mt-1 text-4xl font-extrabold ${metrics.numColor}`}>
                {metrics.net}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white/90 p-2.5">
                  <span className="text-[#615349]">{t.spoilageLoss}</span>
                  <p className="tabular-nums mt-0.5 text-sm font-extrabold text-[#231B16]">
                    {metrics.spoilage}
                  </p>
                </div>
                <div className="rounded-xl bg-white/90 p-2.5">
                  <span className="text-[#615349]">{t.mandiChoice}</span>
                  <p className="mt-0.5 text-xs font-bold leading-snug text-[#231B16]">
                    {metrics.market}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-[#4E423A]">{metrics.note}</p>
            </div>
            <p className="mt-2.5 text-center text-[11px] text-[#7A6B60]">{t.impactDisclaimer}</p>
          </div>
        </div>
      </section>

      {/* Instant Land-to-Harvest Calculator */}
      <section className="mt-12 rounded-3xl border border-[#E7DFD5] bg-white p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1D4E5F]">
              <Calculator className="h-4 w-4" />
              {t.tryCalcTag}
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-[#231B16]">{t.calcTitle}</h2>
          </div>
          <span className="rounded-full bg-[#F4EDE4] px-3 py-1 text-[11px] font-bold text-[#615349]">
            {t.calcBadge}
          </span>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#615349]">{t.selectCrop}</label>
              <div className="flex flex-wrap gap-1.5">
                {(["Onion", "Tomato", "Potato"] as Crop[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCalcCrop(c)}
                    className={`min-h-[40px] cursor-pointer rounded-xl border px-4 text-xs font-bold transition ${
                      calcCrop === c
                        ? "border-[#9A3412] bg-[#9A3412] text-white"
                        : "border-[#E7DFD5] bg-[#FAF7F2] text-[#231B16] hover:bg-[#F4EDE4]"
                    }`}
                  >
                    {tCrop(c, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-[#615349]">
                <span>{t.landArea}</span>
                <span className="tabular-nums text-[#9A3412]">
                  {fmtNum(calcAcres, lang, calcAcres % 1 ? 1 : 0)} {t.acUnit}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={15}
                step={0.5}
                value={calcAcres}
                onChange={(e) => setCalcAcres(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#9A3412]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#615349]">{t.irrType}</label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["drip", t.dripLabel],
                    ["flood", t.floodLabel],
                    ["rainfed", t.rainfedLabel],
                  ] as const
                ).map(([key, lbl]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCalcIrr(key)}
                    className={`min-h-[38px] cursor-pointer rounded-xl border text-[11px] font-bold transition ${
                      calcIrr === key
                        ? "border-[#1D4E5F] bg-[#EDF5F7] text-[#1D4E5F]"
                        : "border-[#E7DFD5] bg-[#FAF7F2] text-[#615349]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-2xl border border-[#E7DFD5] bg-[#FDF2EC] p-4">
              <p className="text-xs font-semibold text-[#9A3412]">{t.expectedProduce}</p>
              <p className="tabular-nums mt-1 text-3xl font-extrabold text-[#231B16]">
                {yieldEst ? `${fmtNum(yieldEst.expected_qtl, lang, 1)} ${t.qtlUnit}` : "..."}
              </p>
              <p className="mt-1 text-xs text-[#615349]">
                {yieldEst && (
                  <>
                    {t.rangeLabel}: {fmtNum(yieldEst.min_qtl, lang, 1)}–{fmtNum(yieldEst.max_qtl, lang, 1)}{" "}
                    {t.qtlUnit} · ~{fmtNum(yieldEst.estimated_units, lang)} {tUnit(yieldEst.unit_name, lang)}
                  </>
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E7DFD5] bg-[#EDF5F7] p-4">
              <p className="text-xs font-semibold text-[#1D4E5F]">{t.estGross}</p>
              <p className="tabular-nums mt-1 text-3xl font-extrabold text-[#231B16]">
                {yieldEst ? fmtINR(yieldEst.est_gross_revenue_inr, lang) : "..."}
              </p>
              <p className="mt-1 text-xs text-[#615349]">
                {yieldEst && (
                  <>
                    {t.atRate} {fmtINR(yieldEst.assumed_modal_price_qtl, lang)}/{t.qtlUnit} ·{" "}
                    {t.estInput} {fmtINR(yieldEst.est_input_cost_inr, lang)}
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E7DFD5] bg-[#FAF7F2] p-3.5 sm:col-span-2">
              <span className="text-xs text-[#615349]">
                {t.storageNeeded}:{" "}
                <strong className="tabular-nums text-[#231B16]">
                  ~{yieldEst ? fmtNum(yieldEst.storage_sqft_needed, lang) : "..."} {t.sqFtUnit}
                </strong>{" "}
                · {t.estNetMargin}:{" "}
                <strong className="tabular-nums text-[#2E6B3E]">
                  {yieldEst ? fmtINR(yieldEst.est_net_margin_inr, lang) : "..."}
                </strong>
              </span>
              <button
                type="button"
                onClick={onStartLogin}
                className="cursor-pointer text-xs font-extrabold text-[#9A3412] hover:underline"
              >
                {t.saveToStock}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Linear Journey */}
      <section className="mt-12">
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-[#231B16] sm:text-2xl">{t.flowTitle}</h2>
          <p className="mt-1 text-sm text-[#615349]">{t.flowSub}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.steps.map((step, i) => {
            const Icon = stepIcons[i];
            return (
              <div key={step.title} className="rounded-2xl border border-[#E7DFD5] bg-white p-5">
                <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${stepTones[i]}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-[10px] font-extrabold tracking-widest text-[#7A6B60]">
                  {t.stepLabel} {fmtNum(i + 1, lang)}
                </p>
                <h3 className="mt-0.5 text-sm font-extrabold text-[#231B16]">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#615349]">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Demo Accounts + Global Benchmarks */}
      <section className="mt-10 grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E7DFD5] bg-white p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#231B16]">{t.demoTitle}</h3>
            <span className="rounded-full bg-[#FDF2EC] px-2.5 py-0.5 text-[10px] font-bold text-[#9A3412]">
              {t.sandboxBadge}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onDemoLogin("27481920341")}
              className="cursor-pointer rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] p-3.5 text-left transition hover:border-[#9A3412] hover:bg-[#FDF2EC]"
            >
              <p className="text-sm font-bold text-[#231B16]">{tFarmerName("Ramesh Patil", lang)}</p>
              <p className="mt-0.5 text-xs text-[#615349]">{t.rameshMeta}</p>
              <p className="mt-2 text-[11px] font-bold text-[#9A3412]">{t.enterAsRamesh}</p>
            </button>
            <button
              type="button"
              onClick={() => onDemoLogin("27839104528")}
              className="cursor-pointer rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] p-3.5 text-left transition hover:border-[#1D4E5F] hover:bg-[#EDF5F7]"
            >
              <p className="text-sm font-bold text-[#231B16]">{tFarmerName("Sunita Deshmukh", lang)}</p>
              <p className="mt-0.5 text-xs text-[#615349]">{t.sunitaMeta}</p>
              <p className="mt-2 text-[11px] font-bold text-[#1D4E5F]">{t.enterAsSunita}</p>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7DFD5] bg-[#F4EDE4] p-5 lg:col-span-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-extrabold text-[#231B16]">
            <Globe2 className="h-4 w-4 text-[#9A3412]" />
            <span>{t.globalTitle}</span>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-[#4E423A]">
            {t.globalItems.map((g) => (
              <li key={g.name}>
                <strong>{g.name}</strong> {g.desc}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Verified External Portals */}
      <section className="mt-10 rounded-3xl border border-[#E7DFD5] bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#231B16]">
              <Warehouse className="h-5 w-5 text-[#1D4E5F]" />
              {t.portalsTitle}
            </h2>
            <p className="text-xs text-[#615349]">{t.portalsSub}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF5F7] px-2.5 py-1 text-[10px] font-bold text-[#1D4E5F]">
            <Sprout className="h-3 w-3" /> {t.verifiedLinks}
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {OFFICIAL_SCHEMES_FALLBACK.map((raw) => {
            const s = tScheme(raw, lang);
            return (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] p-3 transition hover:border-[#9A3412] hover:bg-[#FDF2EC]"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold text-[#1D4E5F]">
                      {s.category}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#7A6B60] group-hover:text-[#9A3412]" />
                  </div>
                  <p className="mt-1.5 text-xs font-extrabold text-[#231B16]">{s.name}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#615349]">{s.desc}</p>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
