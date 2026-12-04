import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./app/App.tsx";
import { openLocalEmbedder } from "./ml/embedClient.ts";
import { publishAppUpdate } from "./pwa/updates.ts";
import "./index.css";

// Reachable from the production bundle, and unused by the chat UI.
Object.defineProperty(globalThis, "__EVOLVE_EMBEDDER__", {
  value: { open: openLocalEmbedder },
  configurable: true,
});

let applyServiceWorkerUpdate: (reloadPage?: boolean) => Promise<void> = async () => {};
applyServiceWorkerUpdate = registerSW({
  immediate: true,
  onNeedRefresh() {
    publishAppUpdate(async () => {
      await applyServiceWorkerUpdate(true);
    });
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
