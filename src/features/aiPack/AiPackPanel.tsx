import type { Locale } from "../../engines/types.ts";
import { t, tf } from "../../i18n/ui.ts";
import type { UiCopy } from "../../i18n/ui.ts";
import type { AiPackError } from "../../ml/aiPack.ts";
import { AI_PACK_TOTAL_BYTES, formatMegabytes } from "../../ml/aiPackManifest.ts";
import type { useAiPack } from "./useAiPack.ts";

const errorKey: Record<AiPackError, keyof UiCopy> = {
  unsupported: "aiPackUnsupported",
  offline: "aiPackErrorOffline",
  storage: "aiPackErrorStorage",
  network: "aiPackErrorNetwork",
  integrity: "aiPackErrorIntegrity",
  aborted: "aiPackErrorAborted",
};

const button =
  "inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:opacity-50";

export function AiPackPanel({ locale, pack }: { locale: Locale; pack: ReturnType<typeof useAiPack> }) {
  const size = formatMegabytes(AI_PACK_TOTAL_BYTES);
  const { phase, semantic } = pack;

  return (
    <section aria-labelledby="ai-pack-heading" className="mt-5 border-t border-white/15 pt-4">
      <h2 id="ai-pack-heading" className="text-base font-semibold">
        {t(locale, "aiPackHeading")}
      </h2>
      <p className="mt-2 text-xs leading-5 text-white/75">{tf(locale, "aiPackIntro", { size })}</p>

      <div className="mt-3 text-sm leading-6" role="status" aria-live="polite">
        {phase.kind === "unsupported" ? <p className="text-white/80">{t(locale, "aiPackUnsupported")}</p> : null}
        {phase.kind === "missing" ? (
          <>
            {phase.error ? (
              <p className="mb-2 rounded-lg bg-[#f8efc0] px-3 py-2 text-navy">{t(locale, errorKey[phase.error])}</p>
            ) : null}
            <p className="text-white/80">{t(locale, "aiPackMissing")}</p>
          </>
        ) : null}
        {phase.kind === "downloading" ? (
          <p className="text-white/80">{tf(locale, "aiPackProgress", { percent: phase.percent })}</p>
        ) : null}
        {phase.kind === "installed" ? (
          <p className="text-white/80">
            {t(locale, "aiPackInstalled")}{" "}
            {semantic === "loading" ? t(locale, "aiPackLoading") : null}
            {semantic === "ready" ? t(locale, "aiPackReady") : null}
            {semantic === "failed" ? t(locale, "aiPackFailed") : null}
          </p>
        ) : null}
      </div>

      {phase.kind === "downloading" ? (
        <progress
          className="mt-2 h-2 w-full accent-gold"
          max={100}
          value={phase.percent}
          aria-label={t(locale, "aiPackHeading")}
        />
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {phase.kind === "missing" ? (
          <button
            type="button"
            className={`${button} bg-gold text-navy`}
            onClick={() => {
              void pack.download();
            }}
          >
            {tf(locale, "aiPackDownload", { size })}
          </button>
        ) : null}
        {phase.kind === "downloading" ? (
          <button type="button" className={`${button} border border-white/30 text-white`} onClick={pack.cancel}>
            {t(locale, "aiPackCancel")}
          </button>
        ) : null}
        {phase.kind === "installed" && semantic === "failed" ? (
          <button type="button" className={`${button} bg-gold text-navy`} onClick={pack.retry}>
            {t(locale, "aiPackRetry")}
          </button>
        ) : null}
        {phase.kind === "installed" ? (
          <button
            type="button"
            className={`${button} border border-white/30 text-white`}
            onClick={() => {
              void pack.remove();
            }}
          >
            {t(locale, "aiPackRemove")}
          </button>
        ) : null}
      </div>
    </section>
  );
}
