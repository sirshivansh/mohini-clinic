'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Calendar,
  MapPin,
  Phone,
} from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';
import { ClinicStatusPill } from './ClinicStatusPill';
import { DoctorCard } from './DoctorCard';
import { HowToUseStrip } from './HowToUseStrip';

export function Hero() {
  const { lang, dict, openBooking } = useLang();
  const prefersReduced = useReducedMotion();

  const enter = prefersReduced
    ? {}
    : {
        initial: { opacity: 0.92, y: 10 },
        animate: { opacity: 1, y: 0 },
      };

  return (
    <section
      id="top"
      className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-3 sm:pt-4 scroll-mt-24"
    >
      <div className="grid grid-cols-2 md:grid-cols-12 gap-3.5 sm:gap-4">
        {/* ROW 1 LEFT: Editorial Doctor Portrait (first thing patients see!) */}
        <motion.div
          {...enter}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-2 md:col-span-5 min-w-0"
        >
          <DoctorCard />
        </motion.div>

        {/* ROW 1 RIGHT: Verified Qualifications (with 25 Yrs Experience) + Instant Action Row */}
        <motion.div
          {...enter}
          transition={{ duration: 0.42, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-2 md:col-span-7 grid grid-cols-2 gap-3.5 sm:gap-4 min-w-0"
        >
          {/* Credentials Index Tile (first right below photo on mobile) */}
          <div className="col-span-2 bento-tile bg-white p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className={`text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/60 ${
                  lang === 'hi' ? 'font-deva text-xs normal-case tracking-normal' : 'font-mono'
                }`}
              >
                {dict.hero.credentialsEyebrow}
              </p>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-botanical-mint border border-ink/15 text-botanical-dark font-semibold ${
                  lang === 'hi'
                    ? 'font-deva text-[11px] leading-[1.35]'
                    : 'font-mono text-[10px] uppercase tracking-wider'
                }`}
              >
                {dict.hero.experienceLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CLINIC.degrees.map((deg, idx) => (
                <div
                  key={deg.code}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-paper border border-ink/10"
                >
                  <span className="font-mono text-xs font-semibold text-vermilion tabular-nums pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-xs sm:text-sm text-ink leading-snug">
                      {deg.code}{' '}
                      <span className="text-ink/55 font-normal">
                        {deg.institution}
                      </span>
                    </p>
                    <p
                      className={`text-xs text-ink/70 mt-0.5 ${
                        lang === 'hi' ? 'font-deva leading-[1.65]' : 'leading-snug'
                      }`}
                    >
                      {lang === 'hi' ? deg.hiLabel : deg.enLabel}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 1-Tap Call Tile (Soft Mint Wash) */}
          <a
            href={`tel:${CLINIC.phoneRaw}`}
            className="col-span-1 rounded-[20px] md:rounded-[24px] bg-botanical-mint text-ink p-4 sm:p-5 tactile-btn flex flex-col justify-between gap-4 min-h-[136px] min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="w-10 h-10 rounded-xl bg-botanical text-ivory border-[1.5px] border-ink flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </span>
              <ArrowUpRight className="w-4 h-4 text-ink/70 shrink-0" aria-hidden="true" />
            </div>

            <div className="min-w-0 space-y-1">
              <p
                className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-botanical-dark ${
                  lang === 'hi' ? 'font-deva text-xs normal-case tracking-normal' : 'font-mono'
                }`}
              >
                {dict.hero.callTileEyebrow}
              </p>
              <p className="font-mono font-semibold text-xs sm:text-base text-ink tabular-nums break-words leading-tight">
                {CLINIC.phoneDisplay}
              </p>
            </div>
          </a>

          {/* 1-Tap Directions Tile (Crisp White) */}
          <a
            href={CLINIC.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="col-span-1 rounded-[20px] md:rounded-[24px] bg-white text-ink p-4 sm:p-5 tactile-btn flex flex-col justify-between gap-4 min-h-[136px] min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="w-10 h-10 rounded-xl bg-paper text-vermilion border-[1.5px] border-ink flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </span>
              <ArrowUpRight className="w-4 h-4 text-ink/70 shrink-0" aria-hidden="true" />
            </div>

            <div className="min-w-0 space-y-1">
              <p
                className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-ink/60 ${
                  lang === 'hi' ? 'font-deva text-xs normal-case tracking-normal' : 'font-mono'
                }`}
              >
                {dict.hero.mapTileEyebrow}
              </p>
              <p
                className={`font-semibold text-xs sm:text-sm text-ink leading-snug ${
                  lang === 'hi' ? 'font-deva leading-[1.55]' : ''
                }`}
              >
                {dict.hero.mapTileSnippet}
              </p>
            </div>
          </a>
        </motion.div>

        {/* HOW TO USE QUICK STRIP — right below Doctor Photo & Qualifications */}
        <HowToUseStrip />

        {/* ROW 2 LEFT: Editorial Masthead Tile */}
        <motion.div
          {...enter}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-2 md:col-span-7 bento-tile bg-white p-5 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2 h-2 rounded-full bg-vermilion shrink-0"
                aria-hidden="true"
              />
              <p
                className={`font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.09em] sm:tracking-[0.12em] text-ink/70 min-w-0 ${
                  lang === 'hi' ? 'font-deva text-xs tracking-normal normal-case' : ''
                }`}
              >
                {dict.hero.eyebrow}
              </p>
            </div>

            <h1
              className={`font-display font-semibold text-[1.95rem] sm:text-[2.75rem] lg:text-[3.35rem] text-ink tracking-[-0.03em] break-words ${
                lang === 'hi'
                  ? 'devanagari-safe !font-deva !leading-[1.4] !tracking-normal py-[0.1em]'
                  : 'leading-[1.06]'
              }`}
            >
              {dict.hero.headline}
            </h1>

            <p
              className={`text-sm sm:text-base text-ink/75 max-w-xl ${
                lang === 'hi' ? 'devanagari-safe' : 'leading-[1.6]'
              }`}
            >
              {dict.hero.subheadline}
            </p>
          </div>

          {/* Primary Tactile CTA Row */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => openBooking()}
              data-testid="hero-book-btn"
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-4 sm:px-6 py-3.5 rounded-2xl bg-botanical text-ivory font-semibold text-sm sm:text-base tactile-btn whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className={lang === 'hi' ? 'font-deva' : ''}>
                {dict.hero.bookCta}
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <span className="font-mono text-[11px] text-ink/55 uppercase tracking-wider text-center lg:text-left whitespace-nowrap">
              {dict.hero.monSatBadge} • {dict.hero.morningTime}
            </span>
          </div>
        </motion.div>

        {/* ROW 2 RIGHT: Live IST Status & Digital Clock Tile */}
        <motion.div
          {...enter}
          transition={{ duration: 0.45, delay: 0.11, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-2 md:col-span-5 min-w-0"
        >
          <ClinicStatusPill />
        </motion.div>
      </div>
    </section>
  );
}
