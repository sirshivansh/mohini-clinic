'use client';

import Link from 'next/link';
import { MapPin, Phone, Plus, Star } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';

export function Footer() {
  const { lang, dict } = useLang();

  return (
    <footer className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-3.5 sm:pt-4 pb-28 md:pb-6">
      <div className="bento-tile bg-botanical text-ivory p-6 sm:p-8">
        <div className="grid md:grid-cols-12 gap-7 pb-6 border-b border-ivory/15">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-[10px] bg-vermilion text-ivory flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
              </span>
              <p
                className={`font-display text-2xl font-semibold text-ivory ${
                  lang === 'hi' ? 'devanagari-safe !font-deva py-[0.06em]' : ''
                }`}
              >
                {dict.meta.clinicName}
              </p>
            </div>
            <p
              className={`text-sm text-ivory/75 max-w-sm ${
                lang === 'hi' ? 'devanagari-safe' : 'leading-relaxed'
              }`}
            >
              {dict.footer.summary}
            </p>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              <Star className="w-3.5 h-3.5 fill-amber-300" aria-hidden="true" />
              <span className={lang === 'hi' ? 'font-deva normal-case tracking-normal text-xs' : ''}>
                {dict.footer.ratingBadge}
              </span>
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <h3
              className={`font-mono text-[11px] font-semibold uppercase tracking-wider text-ivory/55 ${
                lang === 'hi' ? 'font-deva normal-case tracking-normal text-xs' : ''
              }`}
            >
              {dict.footer.hoursTitle}
            </h3>
            <p
              className={`text-sm text-ivory/90 font-mono ${
                lang === 'hi' ? 'font-deva !leading-[1.7]' : 'leading-relaxed'
              }`}
            >
              {dict.footer.hoursValue}
            </p>
            <p
              className={`font-mono text-xs uppercase tracking-wider text-[#FFB4A0] font-semibold ${
                lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : ''
              }`}
            >
              {dict.footer.hoursSunday}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3
              className={`font-mono text-[11px] font-semibold uppercase tracking-wider text-ivory/55 ${
                lang === 'hi' ? 'font-deva normal-case tracking-normal text-xs' : ''
              }`}
            >
              {dict.footer.contactTitle}
            </h3>
            <a
              href={`tel:${CLINIC.phoneRaw}`}
              className="flex items-center gap-2 font-mono text-sm text-ivory hover:text-[#86E6C6] transition-colors tabular-nums whitespace-nowrap"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{CLINIC.phoneDisplay}</span>
            </a>
            <a
              href={CLINIC.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 text-xs sm:text-sm text-ivory/75 hover:text-ivory transition-colors"
            >
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className={lang === 'hi' ? 'devanagari-safe !leading-[1.6]' : 'leading-relaxed'}>
                {lang === 'hi' ? CLINIC.addressHi : CLINIC.addressEn}
              </span>
            </a>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ivory/55">
          <p className={lang === 'hi' ? 'font-deva' : ''}>{dict.footer.copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
            <Link
              href="/guide"
              className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase text-[#B7E4D4] hover:text-ivory underline underline-offset-4"
            >
              How to Use Guide
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/login"
              className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase text-[#B7E4D4] hover:text-ivory underline underline-offset-4"
            >
              Patient & Doctor Portal
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/privacy"
              className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase text-[#B7E4D4] hover:text-ivory underline underline-offset-4"
            >
              {lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/terms"
              className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase text-[#B7E4D4] hover:text-ivory underline underline-offset-4"
            >
              {lang === 'hi' ? 'सेवा की शर्तें' : 'Terms of Service'}
            </Link>
            <span aria-hidden="true">•</span>
            <p className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase">
              B.A.M.S. • C.G.O. • C.C.H. • D. PHARMA
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
