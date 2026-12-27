import { useState } from "react";
import { BookOpen, LogOut, MapPin, Sprout, TrendingUp, Warehouse } from "lucide-react";
import type { AppTab, Crop, FarmerProfile, Lang } from "../types";
import { fmtNum, locDigits, tDistrict, tFarmerName, UI_TEXT } from "../i18n";
import { ScreenStorage } from "../screens/ScreenStorage";
import { ScreenSellPaisa } from "../screens/ScreenSellPaisa";
import { ScreenCropRadar } from "../screens/ScreenCropRadar";
import { ScreenHelpSchemes } from "../screens/ScreenHelpSchemes";

interface Props {
  farmer: FarmerProfile;
  lang: Lang;
  offline: boolean;
  phoneView: boolean;
  onLogout: () => void;
}

export function FarmerApp({ farmer, lang, offline, phoneView, onLogout }: Props) {
  const t = UI_TEXT[lang];
  const [tab, setTab] = useState<AppTab>("storage");
  const [crop, setCrop] = useState<Crop>(farmer.primary_crop);
  const [activeQty, setActiveQty] = useState<number>(26);
  const [spoilageLevel, setSpoilageLevel] = useState<"GREEN" | "AMBER" | "RED">("GREEN");

  const tabs: { key: AppTab; label: string; Icon: typeof Warehouse }[] = [
    { key: "storage", label: t.tabs.storage, Icon: Warehouse },
    { key: "sell", label: t.tabs.sell, Icon: TrendingUp },
    { key: "radar", label: t.tabs.radar, Icon: Sprout },
    { key: "help", label: t.tabs.help, Icon: BookOpen },
  ];

  return (
    <div className={phoneView ? "flex min-h-full flex-col" : "mx-auto max-w-3xl px-4 pb-24 pt-4"}>
      <div
        className={`flex items-center justify-between gap-2 border-b border-[#E7DFD5] bg-white ${
          phoneView ? "px-3.5 py-2.5" : "mb-4 rounded-2xl border px-4 py-3"
        }`}
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-[#231B16]">
            {tFarmerName(farmer.name, lang)}
          </p>
          <p className="flex items-center gap-1 text-[11px] text-[#615349]">
            <MapPin className="h-3 w-3 shrink-0 text-[#9A3412]" />
            <span className="truncate">
              {tDistrict(farmer.district, lang)} ·{" "}
              {fmtNum(farmer.land_acres, lang, farmer.land_acres % 1 ? 1 : 0)} {t.acUnit}
              {farmer.farmer_id_masked ? ` · ${locDigits(farmer.farmer_id_masked, lang)}` : ""}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex cursor-pointer items-center gap-1 rounded-full border border-[#E7DFD5] bg-[#FAF7F2] px-2.5 py-1.5 text-[11px] font-bold text-[#615349] hover:bg-[#FDF0EE] hover:text-[#B91C1C]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{t.exit}</span>
        </button>
      </div>

      <div className={phoneView ? "flex-1 p-3 pb-4" : ""}>
        {tab === "storage" && (
          <ScreenStorage
            farmer={farmer}
            lang={lang}
            offline={offline}
            onStorageLevel={setSpoilageLevel}
            onCropChange={setCrop}
            onActiveQtyChange={setActiveQty}
            onNext={() => setTab("sell")}
          />
        )}
        {tab === "sell" && (
          <ScreenSellPaisa
            farmer={farmer}
            lang={lang}
            crop={crop}
            initialQty={activeQty}
            spoilageLevel={spoilageLevel}
            offline={offline}
            onCropChange={setCrop}
            onNext={() => setTab("radar")}
          />
        )}
        {tab === "radar" && (
          <ScreenCropRadar farmer={farmer} lang={lang} onNext={() => setTab("help")} />
        )}
        {tab === "help" && (
          <ScreenHelpSchemes
            farmer={farmer}
            lang={lang}
            crop={crop}
            spoilageLevel={spoilageLevel}
            offline={offline}
          />
        )}
      </div>

      <nav
        aria-label="Farmer app navigation"
        className={`${
          phoneView
            ? "sticky bottom-0 border-t border-[#E7DFD5] bg-white px-1 py-1.5"
            : "fixed bottom-0 left-0 right-0 z-30 border-t border-[#E7DFD5] bg-white/95 px-2 py-2 backdrop-blur-sm"
        }`}
      >
        <div className={`${phoneView ? "" : "mx-auto max-w-3xl"} grid grid-cols-4 gap-1`}>
          {tabs.map(({ key, label, Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex min-h-[46px] cursor-pointer flex-col items-center justify-center rounded-xl px-1 py-1 text-[10px] font-bold transition sm:text-[11px] ${
                  active
                    ? "bg-[#FDF2EC] text-[#9A3412]"
                    : "text-[#615349] hover:bg-[#FAF7F2]"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${active ? "text-[#9A3412]" : "text-[#7A6B60]"}`} />
                <span className="mt-0.5 truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
