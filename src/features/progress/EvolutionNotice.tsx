import type { GenerationId, Locale } from "../../engines/types.ts";
import { t, tf } from "../../i18n/ui.ts";

interface EvolutionNoticeProps {
  generation: GenerationId;
  locale: Locale;
  onDismiss: () => void;
}

export function EvolutionNotice({ generation, locale, onDismiss }: EvolutionNoticeProps) {
  const method = t(locale, `method${generation}`);
  return (
    <section
      className="evolve-notice border-b border-gold bg-white"
      aria-labelledby="evolution-heading"
      role="status"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 @min-[40rem]:px-6">
        <p className="font-mono text-xs tracking-wide text-slate uppercase">{t(locale, "evolutionKicker")}</p>
        <h2 id="evolution-heading" className="text-xl font-semibold text-navy">
          {tf(locale, "evolutionTitle", { generation, method })}
        </h2>
        <p className="max-w-3xl text-base leading-7 text-navy">
          {tf(locale, "evolutionBody", { capability: t(locale, `capability${generation}`) })}
        </p>
        <button
          type="button"
          className="inline-flex min-h-11 w-fit items-center rounded-xl bg-navy px-4 text-sm font-semibold text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
          onClick={onDismiss}
        >
          {t(locale, "continue")}
        </button>
      </div>
    </section>
  );
}
