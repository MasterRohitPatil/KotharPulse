import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Calculator, CheckCircle2, Shield, Sparkles, UserCheck, Volume2 } from "lucide-react";
import type { Crop, FarmerProfile, Lang, YieldEstimateResponse } from "../types";
import { api } from "../api";
import { fmtNum, locDigits, speakText, tCrop, tDistrict, tUnit, UI_TEXT } from "../i18n";

interface LoginProps {
  lang: Lang;
  districts: string[];
  onLangChange: (l: Lang) => void;
  onAuthenticated: (farmer: FarmerProfile) => void;
  onBack: () => void;
}

export function LoginOnboarding({ lang, districts, onLangChange, onAuthenticated, onBack }: LoginProps) {
  const t = UI_TEXT[lang];
  const [phone, setPhone] = useState("9822011223");
  const [otp, setOtp] = useState("1234");
  const [name, setName] = useState("");
  const [district, setDistrict] = useState(districts[0] || "Nashik");
  const [landAcres, setLandAcres] = useState<number>(3.0);
  const [hasShed, setHasShed] = useState(true);
  const [primaryCrop, setPrimaryCrop] = useState<Crop>("Onion");
  const [farmerIdInput, setFarmerIdInput] = useState("");
  const [consent, setConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ufsiNote, setUfsiNote] = useState<string | null>(null);
  const [previewYield, setPreviewYield] = useState<YieldEstimateResponse | null>(null);

  useEffect(() => {
    api
      .yieldEstimate(primaryCrop, landAcres, "drip", district)
      .then(setPreviewYield)
      .catch(() => {});
  }, [primaryCrop, landAcres, district]);

  const handleUfsiLookup = async () => {
    setError(null);
    setUfsiNote(null);
    const idToUse = farmerIdInput.trim() || "27481920341";
    setFarmerIdInput(idToUse);
    setLoading(true);
    try {
      const res = await api.ufsiLookup(idToUse, consent);
      setName(res.profile.name);
      setPhone(res.profile.phone || phone);
      setDistrict(res.profile.district);
      setLandAcres(res.profile.land_acres);
      setHasShed(res.profile.has_shed);
      setPrimaryCrop(res.profile.primary_crop);
      setUfsiNote(
        lang === "mr"
          ? `UFSI सँडबॉक्समधून माहिती भरली (${locDigits(res.farmer_id_masked, lang)}). आधार साठवलेले नाही.`
          : lang === "hi"
            ? `UFSI सैंडबॉक्स से विवरण भरा गया (${locDigits(res.farmer_id_masked, lang)})। आधार सेव नहीं होता।`
            : `Auto-filled via UFSI Sandbox (${res.farmer_id_masked}). Zero raw Aadhaar stored.`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (mode: "phone" | "guest") => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.login({
        mode,
        phone: mode === "phone" ? phone : undefined,
        otp: mode === "phone" ? otp : undefined,
        name: name || (mode === "guest" ? "Guest Farmer" : "Kisan Mitra"),
        district,
        land_acres: landAcres,
        has_shed: hasShed,
        primary_crop: primaryCrop,
        language: lang,
        consent_dpdp: consent,
      });
      onAuthenticated(res.farmer);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 sm:py-9">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#9A3412] hover:text-[#7C2D12]"
      >
        <ArrowLeft className="h-4 w-4" /> {t.backHome}
      </button>

      <div className="rounded-3xl border border-[#E7DFD5] bg-white p-5 shadow-[0_12px_32px_rgba(35,27,22,0.06)] sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#231B16]">{t.setupTitle}</h1>
            <p className="mt-1 text-xs text-[#615349]">{t.setupSub}</p>
          </div>
          <button
            type="button"
            onClick={() => speakText(t.welcomeSpeech, lang)}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FDF2EC] text-[#9A3412] hover:bg-[#FADFD1]"
            title={t.hearBtn}
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#615349]">
            {t.step1Lang}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["mr", "मराठी"],
                ["hi", "हिंदी"],
                ["en", "English"],
              ] as [Lang, string][]
            ).map(([code, lbl]) => (
              <button
                key={code}
                type="button"
                onClick={() => onLangChange(code)}
                className={`min-h-[44px] cursor-pointer rounded-xl border text-sm font-bold transition ${
                  lang === code
                    ? "border-[#9A3412] bg-[#9A3412] text-white"
                    : "border-[#E7DFD5] bg-[#FAF7F2] text-[#231B16] hover:bg-[#F4EDE4]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-[#1D4E5F]/20 bg-[#EDF5F7] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#1D4E5F]">
              <Shield className="h-3.5 w-3.5" />
              {t.optFarmerId}
            </span>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#1D4E5F]">
              {t.sandboxBadge}
            </span>
          </div>
          <div className="mt-2.5 flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={11}
              value={farmerIdInput}
              onChange={(e) => setFarmerIdInput(e.target.value.replace(/\D/g, ""))}
              placeholder={locDigits("27481920341", lang)}
              className="tabular-nums min-h-[44px] flex-1 rounded-xl border border-[#CBD9DF] bg-white px-3 text-sm outline-none focus:border-[#1D4E5F]"
            />
            <button
              type="button"
              onClick={handleUfsiLookup}
              disabled={loading}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#1D4E5F] px-3.5 text-xs font-bold text-white hover:bg-[#163B48] disabled:opacity-60"
            >
              {t.autoFill}
            </button>
          </div>
          <label className="mt-2 flex cursor-pointer items-center gap-1.5 text-[11px] text-[#42545B]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="accent-[#1D4E5F]"
            />
            {t.dpdpConsent}
          </label>
          {ufsiNote && (
            <p className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-[#2E6B3E]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {ufsiNote}
            </p>
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#615349]">{t.mobileLabel}</label>
            <input
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              className="tabular-nums min-h-[44px] w-full rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-3 text-sm outline-none focus:border-[#9A3412] focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#615349]">{t.otpLabel}</label>
            <input
              type="text"
              maxLength={4}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="tabular-nums min-h-[44px] w-full rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-3 text-sm outline-none focus:border-[#9A3412] focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#615349]">{t.districtLabel}</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-3 text-sm outline-none focus:border-[#9A3412] focus:bg-white"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {tDistrict(d, lang)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#615349]">{t.primaryCropLabel}</label>
            <select
              value={primaryCrop}
              onChange={(e) => setPrimaryCrop(e.target.value as Crop)}
              className="min-h-[44px] w-full rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-3 text-sm outline-none focus:border-[#9A3412] focus:bg-white"
            >
              <option value="Onion">{tCrop("Onion", lang)}</option>
              <option value="Tomato">{tCrop("Tomato", lang)}</option>
              <option value="Potato">{tCrop("Potato", lang)}</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-bold text-[#615349]">{t.landSizeLabel}</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { val: 1.8, lbl: t.lt2ac },
              { val: 3.0, lbl: t.ac2to5 },
              { val: 6.0, lbl: t.gt5ac },
            ].map((opt) => (
              <button
                key={opt.lbl}
                type="button"
                onClick={() => setLandAcres(opt.val)}
                className={`min-h-[42px] cursor-pointer rounded-xl border text-xs font-bold transition ${
                  landAcres === opt.val
                    ? "border-[#9A3412] bg-[#FDF2EC] text-[#9A3412]"
                    : "border-[#E7DFD5] bg-white text-[#615349]"
                }`}
              >
                {opt.lbl}
              </button>
            ))}
          </div>
          {previewYield && (
            <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-3 py-2 text-[11px] text-[#4E423A]">
              <Calculator className="h-4 w-4 shrink-0 text-[#9A3412]" />
              <span>
                {t.expectedHarvestPrefix}{" "}
                <strong className="tabular-nums text-[#231B16]">
                  {fmtNum(previewYield.expected_qtl, lang, 1)} {t.qtlUnit} {tCrop(primaryCrop, lang)}
                </strong>{" "}
                (~{fmtNum(previewYield.estimated_units, lang)} {tUnit(previewYield.unit_name, lang)})
              </span>
            </div>
          )}
        </div>

        <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-medium text-[#615349]">
          <input
            type="checkbox"
            checked={hasShed}
            onChange={(e) => setHasShed(e.target.checked)}
            className="h-4 w-4 accent-[#9A3412]"
          />
          {t.hasShedLabel}
        </label>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-[#FDF0EE] px-3 py-2 text-xs font-semibold text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleLogin("phone")}
            className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9A3412] px-5 text-sm font-bold text-white transition hover:bg-[#7C2D12] disabled:opacity-60"
          >
            <UserCheck className="h-4 w-4" />
            <span>{t.continueApp}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleLogin("guest")}
            className="flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E7DFD5] bg-[#FAF7F2] px-4 text-sm font-bold text-[#231B16] hover:bg-[#F4EDE4]"
          >
            <Sparkles className="h-4 w-4 text-[#9A3412]" />
            <span>{t.guestStart}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
