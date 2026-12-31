'use client';

import { ArrowRight, Baby, HeartPulse, Leaf, ShieldPlus } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import type { SymptomChipId } from '@/types';
import { Reveal } from './Reveal';

const SERVICE_ICONS = {
  womens_health: HeartPulse,
  child_health: Baby,
  general_medicine: ShieldPlus,
  ayurvedic_care: Leaf,
} as const;

export function ServicesSection() {
  const { lang, dict, openBooking } = useLang();

  return (
    <section
      id="services"
      className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-3.5 sm:pt-4 scroll-mt-24"
    >
      <Reveal>
        {/* Header Tile */}
        <div className="bento-tile bg-white p-5 sm:p-7 mb-3.5 sm:mb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p
              className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-vermilion ${
                lang === 'hi' ? 'font-deva text-xs tracking-normal normal-case' : ''
              }`}
            >
              {dict.services.eyebrow}
            </p>
            <h2
              className={`font-display text-3xl sm:text-4xl font-semibold text-ink tracking-[-0.025em] ${
                lang === 'hi' ? 'devanagari-safe !font-deva !tracking-normal py-[0.1em]' : ''
              }`}
            >
              {dict.services.title}
            </h2>
          </div>

          <p
            className={`text-sm sm:text-base text-ink/70 max-w-md ${
              lang === 'hi' ? 'devanagari-safe' : 'leading-relaxed'
            }`}
          >
            {dict.services.subtitle}
          </p>
        </div>

        {/* 4 Numbered Interactive Bento Tiles (asymmetric 7/5 + 5/7 on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">
          {dict.services.cards.map((card, idx) => {
            const Icon =
              SERVICE_ICONS[card.id as keyof typeof SERVICE_ICONS] ?? Leaf;
            const colClass =
              idx === 0
                ? 'md:col-span-7 bg-botanical-mint'
                : idx === 1
                  ? 'md:col-span-5 bg-white'
                  : idx === 2
                    ? 'md:col-span-5 bg-white'
                    : 'md:col-span-7 bg-botanical text-ivory';
            const isDark = idx === 3;
            const chipId = card.id as SymptomChipId;

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => openBooking(chipId)}
                data-testid={`service-tile-${card.id}`}
                className={`text-left rounded-[20px] md:rounded-[24px] p-5 sm:p-7 flex flex-col justify-between gap-6 tactile-btn group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${colClass}`}
              >
                <div className="flex items-start justify-between gap-4 w-full">
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-display text-4xl sm:text-5xl font-semibold leading-none tracking-tight tabular-nums ${
                        isDark ? 'text-ivory/35' : 'text-ink/20'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`w-10 h-10 rounded-xl border-[1.5px] flex items-center justify-center shrink-0 ${
                        isDark
                          ? 'bg-ivory/15 text-[#B7E4D4] border-ivory/25'
                          : 'bg-white text-botanical border-ink/20'
                      }`}
                      aria-hidden="true"
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                  </div>

                  <span
                    className={`font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                      isDark
                        ? 'bg-ivory/10 border-ivory/20 text-ivory'
                        : 'bg-white border-ink/15 text-ink'
                    }`}
                  >
                    {card.degree} • {card.institution}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h3
                    className={`font-display font-semibold text-2xl sm:text-[1.75rem] tracking-[-0.02em] ${
                      isDark ? 'text-ivory' : 'text-ink'
                    } ${lang === 'hi' ? 'devanagari-safe !font-deva !tracking-normal !leading-[1.45]' : 'leading-tight'}`}
                  >
                    {card.title}
                  </h3>
                  <p
                    className={`text-sm sm:text-[15px] max-w-xl ${
                      isDark ? 'text-ivory/80' : 'text-ink/75'
                    } ${lang === 'hi' ? 'devanagari-safe' : 'leading-relaxed'}`}
                  >
                    {card.description}
                  </p>
                </div>

                <div
                  className={`flex flex-wrap items-center justify-between gap-3 pt-4 border-t w-full ${
                    isDark ? 'border-ivory/15' : 'border-ink/12'
                  }`}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                          isDark
                            ? 'bg-ivory/10 text-ivory/85'
                            : 'bg-paper text-ink/80 border border-ink/10'
                        } ${lang === 'hi' ? 'font-deva' : ''}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider shrink-0 ${
                      isDark ? 'text-[#86E6C6]' : 'text-botanical-dark'
                    }`}
                  >
                    <span className={lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : ''}>
                      {dict.services.bookForThis}
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
