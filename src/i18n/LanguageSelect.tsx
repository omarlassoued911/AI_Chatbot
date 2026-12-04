import type { KeyboardEvent } from "react";
import type { Locale } from "../engines/types.ts";
import { localeMeta, localeOrder } from "./locales.ts";
import { t } from "./ui.ts";

interface LanguageSelectProps {
  locale: Locale;
  onChange: (locale: Locale) => void;
}

export function LanguageSelect({ locale, onChange }: LanguageSelectProps) {
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? localeOrder[(index + 1) % localeOrder.length]
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? localeOrder[(index - 1 + localeOrder.length) % localeOrder.length]
          : undefined;
    if (!next) return;
    event.preventDefault();
    onChange(next);
    const target = event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(
      `[data-locale="${next}"]`,
    );
    target?.focus();
  }

  return (
    <div role="radiogroup" aria-label={t(locale, "language")} className="flex flex-wrap gap-2">
      {localeOrder.map((code, index) => {
        const selected = code === locale;
        return (
          <button
            key={code}
            type="button"
            role="radio"
            data-locale={code}
            aria-checked={selected}
            lang={localeMeta[code].lang}
            dir={localeMeta[code].dir}
            tabIndex={selected ? 0 : -1}
            className={
              selected
                ? "inline-flex min-h-11 items-center rounded-full bg-gold px-3 text-sm font-semibold text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                : "inline-flex min-h-11 items-center rounded-full bg-white/10 px-3 text-sm font-semibold text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            }
            onClick={() => {
              onChange(code);
            }}
            onKeyDown={(event) => {
              onKeyDown(event, index);
            }}
          >
            {localeMeta[code].nativeName}
          </button>
        );
      })}
    </div>
  );
}
