'use client';

import { Award, CheckCircle2, HeartHandshake, Leaf } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { Reveal } from './Reveal';

const ICONS = [Award, HeartHandshake, Leaf, CheckCircle2] as const;

export function HighlightsStrip() {
  const { lang, dict } = useLang();

  return (
    <section className="max-w-[1120px] mx-auto px-4 sm:px-6 -mt-3 sm:-mt-5 pb-12 sm:pb-16">
      <Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {dict.highlights.items.map((item, idx) => {
            const Icon = ICONS[idx] ?? CheckCircle2;
            return (
              <div
                key={item.title}
                className="bg-white border border-warmborder rounded-2xl p-4 shadow-card flex items-center gap-3.5"
              >
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    idx === 1
                      ? 'bg-terracotta/10 text-terracotta-dark'
                      : 'bg-sage text-emerald-deep'
                  }`}
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p
                    className={`font-semibold text-sm text-charcoal ${
                      lang === 'hi' ? 'devanagari-safe !leading-[1.55]' : 'leading-snug'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p
                    className={`text-xs text-charcoal/70 mt-0.5 ${
                      lang === 'hi' ? 'font-deva leading-[1.6]' : ''
                    }`}
                  >
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
