'use client';

import { Award, CalendarCheck2, HeartHandshake, Star } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { Reveal } from './Reveal';

const TRUST_ICONS = [Award, Star, HeartHandshake, CalendarCheck2] as const;

export function TrustStrip() {
  const { lang, dict } = useLang();

  return (
    <section className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-3.5 sm:pt-4">
      <Reveal>
        <div className="bento-tile bg-botanical-mint text-ink p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-botanical/15">
            <p
              className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-botanical ${
                lang === 'hi' ? 'font-deva text-xs tracking-normal normal-case' : ''
              }`}
            >
              {dict.trust.eyebrow}
            </p>
            <p
              className={`text-xs sm:text-sm text-ink/80 max-w-xl ${
                lang === 'hi' ? 'devanagari-safe !leading-[1.65]' : 'leading-snug'
              }`}
            >
              {dict.trust.note}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {dict.trust.items.map((item, idx) => {
              const Icon = TRUST_ICONS[idx] ?? Award;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl bg-white border-[1.5px] border-botanical/15 p-3.5 sm:p-4 flex flex-col justify-between gap-2 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-display text-xl sm:text-3xl font-semibold text-botanical leading-none tracking-tight tabular-nums whitespace-nowrap ${
                        lang === 'hi' && idx >= 2 ? '!font-deva text-lg sm:text-2xl' : ''
                      }`}
                    >
                      {item.value}
                    </span>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        idx === 1
                          ? 'text-vermilion fill-vermilion'
                          : idx === 2
                            ? 'text-botanical'
                            : 'text-botanical/65'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className={`text-xs text-ink/75 font-medium ${
                      lang === 'hi' ? 'font-deva leading-[1.55]' : 'leading-snug'
                    }`}
                  >
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
