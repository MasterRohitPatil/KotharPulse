import { useEffect, useState } from "react";
import type { FarmerProfile, Lang, PageView } from "./types";
import { api } from "./api";
import { AppShell } from "./components/AppShell";
import { LandingPage } from "./pages/LandingPage";
import { LoginOnboarding } from "./pages/LoginOnboarding";
import { FarmerApp } from "./pages/FarmerApp";

function readInitialLang(): Lang {
  try {
    const saved = localStorage.getItem("kp_lang");
    if (saved === "mr" || saved === "hi" || saved === "en") return saved;
  } catch {
    // ignore storage errors
  }
  return "en";
}

export default function App() {
  const [page, setPage] = useState<PageView>("landing");
  const [lang, setLangState] = useState<Lang>(readInitialLang);
  const [phoneView, setPhoneView] = useState(false);
  const [offline, setOffline] = useState(false);
  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [districts, setDistricts] = useState<string[]>([
    "Nashik",
    "Pune",
    "Ahmednagar",
    "Satara",
    "Jalna",
  ]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("kp_lang", next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    api
      .health()
      .then((h) => {
        if (h.districts?.length) setDistricts(h.districts);
      })
      .catch(() => {});
  }, []);

  const handleDemoLogin = async (farmerId: string) => {
    try {
      const res = await api.login({ mode: "demo", demo_farmer_id: farmerId });
      setFarmer(res.farmer);
      setPage("app");
    } catch {
      setPage("login");
    }
  };

  return (
    <AppShell
      page={page}
      lang={lang}
      phoneView={phoneView}
      offline={offline}
      onLangChange={setLang}
      onTogglePhone={() => setPhoneView((v) => !v)}
      onToggleOffline={() => setOffline((v) => !v)}
      onGoHome={() => setPage("landing")}
    >
      {page === "landing" && (
        <LandingPage
          lang={lang}
          onStartLogin={() => setPage("login")}
          onDemoLogin={handleDemoLogin}
        />
      )}
      {page === "login" && (
        <LoginOnboarding
          lang={lang}
          districts={districts}
          onLangChange={setLang}
          onAuthenticated={(f) => {
            setFarmer(f);
            setPage("app");
          }}
          onBack={() => setPage("landing")}
        />
      )}
      {page === "app" && farmer && (
        <FarmerApp
          farmer={farmer}
          lang={lang}
          offline={offline}
          phoneView={phoneView}
          onLogout={() => {
            setFarmer(null);
            setPhoneView(false);
            setPage("landing");
          }}
        />
      )}
    </AppShell>
  );
}
