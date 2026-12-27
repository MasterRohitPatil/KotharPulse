import type { ReactNode } from "react";
import { Smartphone, Monitor, WifiOff, Wifi, Warehouse } from "lucide-react";
import type { Lang, PageView } from "../types";
import { locDigits, UI_TEXT } from "../i18n";

interface AppShellProps {
  page: PageView;
  lang: Lang;
  phoneView: boolean;
  offline: boolean;
  onLangChange: (l: Lang) => void;
  onTogglePhone: () => void;
  onToggleOffline: () => void;
  onGoHome: () => void;
  children: ReactNode;
}

export function AppShell({
  page,
  lang,
  phoneView,
  offline,
  onLangChange,
  onTogglePhone,
  onToggleOffline,
  onGoHome,
  children,
}: AppShellProps) {
  const t = UI_TEXT[lang];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#231B16]">
      <header className="sticky top-0 z-40 border-b border-[#E7DFD5] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          <button
            type="button"
            onClick={onGoHome}
            className="flex cursor-pointer items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9A3412] text-white shadow-sm">
              <Warehouse className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-[#231B16]">
                  {lang === "en" ? (
                    <>
                      Kothar<span className="text-[#9A3412]">Pulse</span>
                    </>
                  ) : (
                    <span className="text-[#9A3412]">{t.brandName}</span>
                  )}
                </span>
                <span className="hidden rounded-full bg-[#FDF2EC] px-2 py-0.5 text-[10px] font-bold text-[#9A3412] sm:inline">
                  {t.pilotBadge}
                </span>
              </div>
              <p className="hidden text-[11px] leading-none text-[#615349] sm:block">
                {t.brandTagline}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              className="flex rounded-full border border-[#E7DFD5] bg-[#FAF7F2] p-0.5"
              role="group"
              aria-label="Language switcher"
            >
              {(["mr", "hi", "en"] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLangChange(code)}
                  className={`cursor-pointer rounded-full px-2 py-1 text-[11px] font-bold transition sm:px-2.5 ${
                    lang === code
                      ? "bg-[#9A3412] text-white shadow-xs"
                      : "text-[#615349] hover:text-[#9A3412]"
                  }`}
                >
                  {code === "mr" ? "मराठी" : code === "hi" ? "हिंदी" : "EN"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleOffline}
              className={`hidden cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition sm:flex ${
                offline
                  ? "border-amber-300 bg-[#FEF7E6] text-[#B45309]"
                  : "border-[#E7DFD5] bg-white text-[#1D4E5F] hover:bg-[#EDF5F7]"
              }`}
              title={t.offline}
            >
              {offline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              <span>{offline ? t.offline : t.online}</span>
            </button>

            {page !== "landing" && (
              <button
                type="button"
                onClick={onTogglePhone}
                className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[#1D4E5F]/20 bg-[#EDF5F7] px-3 py-1.5 text-[11px] font-bold text-[#1D4E5F] transition hover:bg-[#DCEBEF] md:flex"
              >
                {phoneView ? (
                  <>
                    <Monitor className="h-3.5 w-3.5" />
                    <span>{t.fullView}</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>{t.phoneView}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {phoneView && page !== "landing" ? (
        <div className="flex min-h-[calc(100vh-58px)] items-start justify-center bg-[#EFE8DE] px-4 py-6">
          <div className="relative w-full max-w-[396px] rounded-[42px] border-[8px] border-[#3A2F29] bg-[#231B16] p-1 shadow-[0_24px_60px_rgba(35,27,22,0.22)]">
            <div className="overflow-hidden rounded-[33px] bg-[#FAF7F2]">
              <div className="flex items-center justify-between bg-[#9A3412] px-5 py-2 text-[11px] font-semibold text-[#FDE8DE]">
                <span className="tabular-nums">{locDigits("9:41", lang)}</span>
                <span className="h-4 w-20 rounded-full bg-[#4A1A09]" />
                <span className="flex items-center gap-1 text-[10px]">
                  {offline ? t.noNet : locDigits("4G", lang)}
                  <span className="inline-block h-2.5 w-4 rounded-xs border border-[#FDE8DE] p-[1px]">
                    <span className="block h-full w-3/4 rounded-[1px] bg-[#FEF3C7]" />
                  </span>
                </span>
              </div>
              <div className="kp-phone-scroll h-[720px] overflow-y-auto">{children}</div>
              <div className="flex justify-center bg-white py-2">
                <span className="h-1 w-28 rounded-full bg-[#D7CBC0]" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <main className="mx-auto w-full">{children}</main>
      )}
    </div>
  );
}
