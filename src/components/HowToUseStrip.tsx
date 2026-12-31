'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';

const STEPS = {
  en: {
    eyebrow: 'HOW TO USE THIS WEBSITE',
    cta: 'Full Guide',
    items: [
      { num: '01', title: 'Book in 30s', desc: 'Guest WhatsApp or /patient slot' },
      { num: '02', title: 'Sign In w/ Phone', desc: 'Auto-links past visits & parchas' },
      { num: '03', title: 'Pay 0% Fee or Cash', desc: 'Direct UPI or at clinic counter' },
    ],
  },
  hi: {
    eyebrow: 'वेबसाइट का उपयोग कैसे करें',
    cta: 'पूरी गाइड पढ़ें',
    items: [
      { num: '01', title: '30 सेकंड में बुक करें', desc: 'WhatsApp या /patient पोर्टल से' },
      { num: '02', title: 'मोबाइल से लॉगिन', desc: 'पुरानी विज़िट और पर्चा अपने-आप' },
      { num: '03', title: '0% शुल्क या नकद', desc: 'सीधा UPI या क्लिनिक पर भुगतान' },
    ],
  },
} as const;

export function HowToUseStrip() {
  const { lang } = useLang();
  const c = STEPS[lang];

  return (
    <div className="col-span-2 md:col-span-12 bento-tile bg-botanical-mint p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 font-semibold text-botanical-dark ${
            lang === 'hi'
              ? 'font-deva text-xs sm:text-sm leading-[1.4]'
              : 'font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-vermilion shrink-0" aria-hidden="true" />
          {c.eyebrow}
        </span>

        <Link
          href="/guide"
          data-testid="how-to-use-full-guide-link"
          className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-full bg-botanical text-ivory text-[11px] font-semibold tactile-btn whitespace-nowrap"
        >
          <span className={lang === 'hi' ? 'font-deva leading-[1.35]' : 'font-mono uppercase tracking-wider text-[10px]'}>
            {c.cta}
          </span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {c.items.map((item) => (
          <Link
            key={item.num}
            href="/guide"
            className="rounded-xl bg-white border-[1.5px] border-botanical/15 px-3.5 py-2.5 flex items-start gap-2.5 hover:border-botanical transition-colors min-w-0"
          >
            <span className="font-mono text-xs font-semibold text-vermilion tabular-nums pt-0.5 shrink-0">
              {item.num}
            </span>
            <div className="min-w-0">
              <p
                className={`text-xs sm:text-sm font-semibold text-ink ${
                  lang === 'hi' ? 'font-deva leading-[1.5]' : 'leading-snug'
                }`}
              >
                {item.title}
              </p>
              <p
                className={`text-[11px] text-ink/70 mt-0.5 ${
                  lang === 'hi' ? 'font-deva leading-[1.5]' : 'leading-snug'
                }`}
              >
                {item.desc}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
