import type { Locale } from "../engines/types.ts";
import { t } from "../i18n/ui.ts";

export function UpdateNotice({ locale, onUpdate }: { locale: Locale; onUpdate: () => void }) {
  return (
    <div className="border-b border-navy/10 bg-white px-4 py-3 text-navy">
      <p className="text-sm leading-6">{t(locale, "updateReady")}</p>
      <button
        type="button"
        className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-navy px-3 text-sm font-semibold text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
        onClick={onUpdate}
      >
        {t(locale, "updateAction")}
      </button>
    </div>
  );
}
