import { useEffect, useState } from "react";
import { BookOpen, ExternalLink, Send, Volume2 } from "lucide-react";
import type { CopilotResponse, Crop, FarmerProfile, Lang, SchemeLink } from "../types";
import { api, OFFICIAL_SCHEMES_FALLBACK } from "../api";
import { fmtNum, locDigits, QUICK_QS_I18N, speakText, tScheme, UI_TEXT } from "../i18n";

interface Props {
  farmer: FarmerProfile;
  lang: Lang;
  crop: Crop;
  spoilageLevel: "GREEN" | "AMBER" | "RED";
  offline: boolean;
}

export function ScreenHelpSchemes({ farmer, lang, crop, spoilageLevel, offline }: Props) {
  const t = UI_TEXT[lang];
  const quickQs = QUICK_QS_I18N[lang];
  const [query, setQuery] = useState(quickQs[0]);
  const [resp, setResp] = useState<CopilotResponse | null>(null);
  const [schemes, setSchemes] = useState<SchemeLink[]>(OFFICIAL_SCHEMES_FALLBACK);
  const [loading, setLoading] = useState(false);

  const ask = async (q = query) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const res = await api.askCopilot({
        query: q,
        lang,
        district: farmer.district,
        crop,
        spoilage_level: spoilageLevel,
        offline,
      });
      setResp(res);
      if (res.official_schemes?.length) setSchemes(res.official_schemes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const firstQ = QUICK_QS_I18N[lang][0];
    setQuery(firstQ);
    ask(firstQ);
    api
      .schemes()
      .then((r) => {
        if (r.schemes?.length) setSchemes(r.schemes);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, offline]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#231B16]">
            <BookOpen className="h-4 w-4 text-[#9A3412]" />
            {t.copilotTitle}
          </h2>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
              resp?.mode === "online_gemini_grounded"
                ? "bg-[#EDF5F7] text-[#1D4E5F]"
                : "bg-[#FDF2EC] text-[#9A3412]"
            }`}
          >
            {resp?.mode === "online_gemini_grounded" ? t.geminiGrounded : t.offlineTfidf}
          </span>
        </div>
        <p className="mb-3 text-[11px] text-[#615349]">{t.copilotSub}</p>

        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask(query)}
            placeholder={t.askPlaceholder}
            className="min-h-[44px] flex-1 rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-3 text-xs outline-none focus:border-[#9A3412] focus:bg-white"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => ask(query)}
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#9A3412] text-white hover:bg-[#7C2D12] disabled:opacity-60"
            aria-label={t.copilotTitle}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {quickQs.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQuery(q);
                ask(q);
              }}
              className="cursor-pointer rounded-full border border-[#E7DFD5] bg-[#FAF7F2] px-2.5 py-1 text-[10px] font-semibold text-[#4E423A] hover:bg-[#FDF2EC]"
            >
              {q}
            </button>
          ))}
        </div>

        {resp && (
          <div className="mt-3.5 rounded-2xl border border-[#9A3412]/25 bg-[#FDF2EC] p-3.5">
            <p className="text-sm font-semibold leading-relaxed text-[#231B16]">
              {locDigits(resp.answer, lang)}
            </p>
            <p className="mt-1.5 text-[10px] font-bold text-[#9A3412]">
              {t.sourceLabel}: {resp.source}
            </p>
            <button
              type="button"
              onClick={() => speakText(resp.answer, lang)}
              className="mt-2.5 flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#9A3412] text-xs font-bold text-white hover:bg-[#7C2D12]"
            >
              <Volume2 className="h-4 w-4" />
              <span>{t.hearBtn}</span>
            </button>
          </div>
        )}
      </div>

      {resp && (
        <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
          <h3 className="mb-2 text-xs font-extrabold text-[#231B16]">{t.matchedCardsTitle}</h3>
          <div className="space-y-2">
            {resp.retrieved_cards.map((c) => (
              <div key={c.id} className="rounded-xl border border-[#EDE6DC] bg-[#FAF7F2] p-3">
                <p className="text-xs font-extrabold text-[#231B16]">
                  {locDigits(c.title, lang)}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#4E423A]">
                  {locDigits(c.summary, lang)}
                </p>
                <p className="mt-1 text-[10px] font-semibold text-[#615349]">{c.source}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-4">
        <h3 className="mb-2.5 text-xs font-extrabold text-[#231B16]">
          {t.portalsHeader} ({fmtNum(schemes.length, lang)})
        </h3>
        <div className="space-y-2">
          {schemes.map((raw) => {
            const s = tScheme(raw, lang);
            return (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-2 rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] p-3 transition hover:border-[#9A3412] hover:bg-[#FDF2EC]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs font-extrabold text-[#231B16]">{s.name}</p>
                    {s.category && (
                      <span className="rounded-full bg-[#EDF5F7] px-2 py-0.5 text-[9px] font-bold text-[#1D4E5F]">
                        {s.category}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#615349]">{s.desc}</p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#615349] group-hover:text-[#9A3412]" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
