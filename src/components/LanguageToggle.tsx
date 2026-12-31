'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useLang } from '@/context/LanguageContext';

export function LanguageToggle() {
  const { lang, setLang } = useLang();
  const prefersReduced = useReducedMotion();

  const spring = prefersReduced
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 450, damping: 32 };

  return (
    <div
      role="group"
      aria-label="Language switch"
      data-testid="lang-toggle-group"
      className="relative inline-flex items-center p-1 rounded-full bg-paper border-[1.5px] border-ink/20 shrink-0"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        data-testid={lang === 'hi' ? 'lang-toggle' : undefined}
        className={`relative z-10 min-h-[30px] px-2.5 sm:px-3 py-1 rounded-full font-mono text-[11px] font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical ${
          lang === 'en' ? 'text-ivory' : 'text-ink/75 hover:text-ink'
        }`}
      >
        {lang === 'en' && (
          <motion.span
            layoutId="lang-pill"
            transition={spring}
            className="absolute inset-0 rounded-full bg-botanical -z-10"
          />
        )}
        EN
      </button>

      <button
        type="button"
        onClick={() => setLang('hi')}
        aria-pressed={lang === 'hi'}
        data-testid={lang === 'en' ? 'lang-toggle' : undefined}
        className={`relative z-10 min-h-[30px] px-2.5 sm:px-3 py-1 rounded-full font-deva text-[12px] font-semibold leading-[1.45] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical ${
          lang === 'hi' ? 'text-ivory' : 'text-ink/75 hover:text-ink'
        }`}
      >
        {lang === 'hi' && (
          <motion.span
            layoutId="lang-pill"
            transition={spring}
            className="absolute inset-0 rounded-full bg-botanical -z-10"
          />
        )}
        हिंदी
      </button>
    </div>
  );
}
