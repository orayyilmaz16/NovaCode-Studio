import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { loader } from "@monaco-editor/react";
import App from "./App";
import { SettingsProvider } from "./services/SettingsContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { initUiLang } from "./i18n/uiText";
import { loadSettings } from "./services/settings";
import { BootMark } from "./services/bootMark";
import "./style.css";

performance.mark("nova-boot-js"); // ana paket çalışmaya başladı (açılış ayrıştırması: NOVA_PERF aralıkları)

// Ayrı Ajanlar penceresi (görev çubuğunda kendi öğesi) aynı paketi ?window=agent ile açar
const isAgentWin = new URLSearchParams(window.location.search).get("window") === "agent";
const AgentApp = lazy(() => import("./AgentApp"));

// Monaco editörünü yerel (offline) dosyalardan yükle (Internet veya CDN gerekmez)
loader.config({
  paths: {
    vs: "./vs",
  },
});

// Arayüz hataları yerel çökme günlüğüne (yalnız bu cihazda; ana süreç yolları/iletiyi temizler): docs/brain/actions/qa-automation.md
window.addEventListener('error', (e) => window.electronAPI?.crashlog?.report('renderer-error', e.error ?? e.message));
window.addEventListener('unhandledrejection', (e) => window.electronAPI?.crashlog?.report('renderer-rejection', e.reason instanceof Error ? e.reason : String(e.reason)));

// Etkin dilin metin paketi ilk çizimden ÖNCE iner (açılışta yalnız tr + etkin dil; diğer diller seçilince tembel yüklenir). Hata olsa da arayüz tr ile açılır.
const mount = () => { performance.mark("nova-i18n-ready"); return ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary kind="root">
      <SettingsProvider>
        {isAgentWin ? <Suspense fallback={null}><AgentApp /></Suspense> : <App />}
        <BootMark />
      </SettingsProvider>
    </ErrorBoundary>
  </React.StrictMode>,
); };
initUiLang(String(loadSettings().values.language)).catch(() => undefined).then(mount);

// Monaco (~25 MB) ilk dosya açılınca değil, açılış sakinleşince boşta indirilir (P-14)
const idle = (
  window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
).requestIdleCallback;
const warmMonaco = () => {
  void loader.init().catch(() => undefined);
};
if (isAgentWin) { /* ajan penceresinde editör yok */ } else if (idle) idle(warmMonaco, { timeout: 4000 });
else window.setTimeout(warmMonaco, 2000);
