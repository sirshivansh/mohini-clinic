'use client';

import { useEffect, useRef, useState } from 'react';
import { Award, Star } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';

export function DoctorCard() {
  const { lang, dict } = useLang();
  const [imgFailed, setImgFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      setImgFailed(true);
    }
  }, []);

  return (
    <div
      id="doctor"
      className="bento-tile relative overflow-hidden bg-botanical-mint h-full min-h-[360px] sm:min-h-[410px] scroll-mt-24 group"
    >
      {!imgFailed ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={imgRef}
          src="/doctor.jpg"
          alt="Dr. Sangita Mishra — Mohini Clinic"
          width={520}
          height={560}
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      ) : (
        <div
          data-testid="doctor-monogram-fallback"
          className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-botanical-mint"
          style={{
            backgroundImage:
              'radial-gradient(rgba(17,20,19,0.08) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        >
          <div className="w-28 h-28 rounded-full bg-botanical text-ivory border-2 border-vermilion flex items-center justify-center mb-10">
            <span className="font-display text-6xl font-semibold leading-none select-none">
              S
            </span>
          </div>
        </div>
      )}

      {/* Top Left: 25 Years Experience Badge */}
      <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-botanical/95 backdrop-blur-sm border-[1.5px] border-ivory/25 text-ivory font-mono text-[10px] sm:text-[11px] font-semibold shadow-tactile-sm">
        <Award className="w-3.5 h-3.5 text-[#86E6C6] shrink-0" aria-hidden="true" />
        <span className={lang === 'hi' ? 'font-deva text-[11px] leading-none' : 'tracking-wider'}>
          {dict.hero.experienceBadge}
        </span>
      </div>

      {/* Top Right: Rating Pill Badge */}
      <a
        href={CLINIC.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ivory/95 backdrop-blur-sm border-[1.5px] border-ink text-ink font-mono text-[11px] font-semibold shadow-tactile-sm hover:bg-white transition-colors"
      >
        <Star
          className="w-3.5 h-3.5 fill-vermilion text-vermilion shrink-0"
          aria-hidden="true"
        />
        <span>5.0</span>
        <span className="hidden sm:inline text-ink/70 font-sans font-medium">
          Google Maps
        </span>
      </a>

      {/* Frosted / Deep Emerald Editorial Bottom Caption Bar */}
      <div className="absolute inset-x-0 bottom-0 bg-botanical/92 backdrop-blur-md text-ivory p-4 sm:p-5 border-t border-ivory/15">
        <p
          className={`font-display text-xl sm:text-2xl font-semibold text-ivory leading-tight ${
            lang === 'hi' ? 'devanagari-safe !font-deva !leading-[1.45]' : ''
          }`}
        >
          {dict.doctor.name}
        </p>
        <p
          className={`text-xs sm:text-sm text-ivory/80 mt-1 ${
            lang === 'hi' ? 'font-deva leading-[1.6]' : ''
          }`}
        >
          {dict.hero.doctorRole} •{' '}
          <span className="text-[#86E6C6] font-semibold">
            {dict.hero.experienceLabel}
          </span>
        </p>
      </div>
    </div>
  );
}
