import type { Locale } from "../engines/types.ts";
import { t } from "../i18n/ui.ts";
import type { ConnectionPhase } from "./connection.ts";

export function ConnectionStatus({ locale, phase }: { locale: Locale; phase: ConnectionPhase }) {
  const offline = phase === "offline";
  return (
    <p
      className={
        offline
          ? "max-w-md rounded-lg bg-[#f8efc0] px-3 py-2 text-sm leading-6 text-navy"
          : "max-w-md text-xs leading-5 text-white/70"
      }
      role="status"
      aria-live="polite"
    >
      {offline ? t(locale, "connectionOffline") : t(locale, "connectionOnline")}
    </p>
  );
}
