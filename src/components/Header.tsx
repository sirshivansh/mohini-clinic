'use client';

import Link from 'next/link';
import { ArrowUpRight, Plus } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { LanguageToggle } from './LanguageToggle';

export function Header() {
  const { lang, dict, openBooking } = useLang();

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-4 pt-2.5 sm:pt-3 pb-1">
      <nav
        aria-label="Primary navigation"
        className="max-w-[1200px] mx-auto bg-white/95 backdrop-blur-md border-[1.5px] border-ink/15 rounded-[18px] sm:rounded-[20px] px-3 sm:px-4 py-2 flex items-center justify-between gap-2 sm:gap-3"
      >
        {/* Geometric Vermilion Mark + Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2 sm:gap-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical rounded-xl"
        >
          <span
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] bg-vermilion text-ivory border-[1.5px] border-ink flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
          </span>
          <span className="min-w-0 truncate">
            <span
              className={`block font-semibold text-ink truncate ${
                lang === 'hi'
                  ? 'font-deva text-sm sm:text-base leading-[1.4]'
                  : 'font-mono text-xs sm:text-sm tracking-[0.08em] uppercase'
              }`}
            >
              {lang === 'hi' ? dict.meta.clinicName : 'MOHINI CLINIC'}
            </span>
          </span>
        </a>

        {/* Minimal Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-5 font-mono text-[11px] uppercase tracking-wider font-semibold text-ink/70">
          <a href="#services" className="hover:text-ink transition-colors">
            {lang === 'hi' ? <span className="font-deva text-xs normal-case tracking-normal">{dict.nav.services}</span> : dict.nav.services}
          </a>
          <a href="#location" className="hover:text-ink transition-colors">
            {lang === 'hi' ? <span className="font-deva text-xs normal-case tracking-normal">{dict.nav.location}</span> : dict.nav.location}
          </a>
          <a href="#faq" className="hover:text-ink transition-colors">
            {lang === 'hi' ? <span className="font-deva text-xs normal-case tracking-normal">{dict.nav.faq}</span> : dict.nav.faq}
          </a>
          <Link href="/guide" className="hover:text-botanical transition-colors">
            {lang === 'hi' ? <span className="font-deva text-xs normal-case tracking-normal">गाइड</span> : 'Guide'}
          </Link>
          <Link href="/login" className="text-botanical hover:text-vermilion transition-colors">
            {lang === 'hi' ? <span className="font-deva text-xs normal-case tracking-normal">पोर्टल</span> : 'Portal'}
          </Link>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <LanguageToggle />

          <button
            type="button"
            onClick={() => openBooking()}
            className="hidden md:inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-botanical text-ivory text-xs font-semibold tactile-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <span className={lang === 'hi' ? 'font-deva text-sm leading-[1.4]' : 'font-mono uppercase tracking-wider text-[11px]'}>
              {dict.nav.book}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </header>
  );
}
