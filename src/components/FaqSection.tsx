'use client';

import { Plus } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { Reveal } from './Reveal';

export function FaqSection() {
  const { lang, dict } = useLang();

  return (
    <section
      id="faq"
      className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-3.5 sm:pt-4 scroll-mt-24"
    >
      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">
          <div className="md:col-span-4 md:self-start bento-tile bg-white p-5 sm:p-7 flex flex-col gap-3">
            <p
              className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-vermilion ${
                lang === 'hi' ? 'font-deva text-xs tracking-normal normal-case' : ''
              }`}
            >
              {dict.faq.eyebrow}
            </p>
            <h2
              className={`font-display text-3xl font-semibold text-ink tracking-[-0.025em] ${
                lang === 'hi' ? 'devanagari-safe !font-deva !tracking-normal py-[0.1em]' : ''
              }`}
            >
              {dict.faq.title}
            </h2>
          </div>

          <div className="md:col-span-8 flex flex-col gap-3">
            {dict.faq.items.map((item) => (
              <details
                key={item.q}
                className="bento-tile bg-white px-5 py-4 group open:bg-botanical-mint/45 transition-colors"
              >
                <summary className="flex items-center justify-between gap-3 cursor-pointer list-none">
                  <span
                    className={`font-semibold text-sm sm:text-base text-ink ${
                      lang === 'hi' ? 'devanagari-safe !leading-[1.6]' : 'leading-snug'
                    }`}
                  >
                    {item.q}
                  </span>
                  <span
                    aria-hidden="true"
                    className="faq-plus w-7 h-7 rounded-full border-[1.5px] border-ink/25 bg-paper flex items-center justify-center shrink-0 transition-transform duration-200"
                  >
                    <Plus className="w-4 h-4 text-ink" />
                  </span>
                </summary>
                <p
                  className={`mt-3 pt-3 border-t border-ink/10 text-sm text-ink/75 ${
                    lang === 'hi' ? 'devanagari-safe' : 'leading-relaxed'
                  }`}
                >
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
