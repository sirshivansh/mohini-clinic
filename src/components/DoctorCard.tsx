'use client';

import { useEffect, useRef, useState } from 'react';
import { Award, MapPin, Star } from 'lucide-react';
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
      className="bento-tile overflow-hidden bg-botanical h-full flex flex-col scroll-mt-24"
    >
      {/* Portrait Area — completely unobstructed by text */}
      <div className="relative flex-1 min-h-[260px] sm:min-h-[300px] bg-botanical-mint overflow-hidden">
        {!imgFailed ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            ref={imgRef}
            src="/doctor.jpg"
            alt="Dr. Sangita Mishra — Mohini Clinic"
            width={520}
            height={420}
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
                'radial-gradient(rgba(11,79,74,0.08) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          >
            <div className="w-28 h-28 rounded-full bg-botanical text-ivory border-2 border-vermilion flex items-center justify-center">
              <span className="font-display text-6xl font-semibold leading-none select-none">
                S
              </span>
            </div>
          </div>
        )}

        {/* Top Left: 28 Years Experience Badge */}
        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-botanical border-[1.5px] border-ivory/30 text-ivory font-mono text-[10px] sm:text-[11px] font-semibold shadow-tactile-sm">
          <Award className="w-3.5 h-3.5 text-[#A7ECCF] shrink-0" aria-hidden="true" />
          <span className={lang === 'hi' ? 'font-deva text-[11px] leading-none' : 'tracking-wider'}>
            {dict.hero.experienceBadge}
          </span>
        </div>

        {/* Top Right: Rating Pill Badge */}
        <a
          href={CLINIC.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white border-[1.5px] border-botanical-dark text-ink font-mono text-[11px] font-semibold shadow-tactile-sm hover:bg-ivory transition-colors"
        >
          <Star
            className="w-3.5 h-3.5 fill-vermilion text-vermilion shrink-0"
            aria-hidden="true"
          />
          <span>5.0</span>
          <span className="hidden sm:inline text-ink/75 font-sans font-medium">
            Google Maps
          </span>
        </a>
      </div>

      {/* Solid Deep Botanical Emerald Caption Block — High Contrast */}
      <div className="bg-botanical text-ivory px-4 sm:px-5 py-4 border-t border-ivory/15 space-y-2.5 shrink-0">
        <div>
          <h2
            className={`font-display text-2xl sm:text-[1.65rem] font-semibold text-ivory leading-tight tracking-tight ${
              lang === 'hi' ? 'devanagari-safe !font-deva !leading-[1.45] !tracking-normal' : ''
            }`}
          >
            {dict.doctor.name}
          </h2>
          <p
            className={`text-xs sm:text-sm text-ivory/85 mt-0.5 ${
              lang === 'hi' ? 'font-deva leading-[1.6]' : 'leading-snug'
            }`}
          >
            {dict.hero.doctorRole}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory/15 border border-ivory/20 text-ivory font-medium ${
              lang === 'hi' ? 'font-deva text-[11px] leading-[1.35]' : 'font-mono text-[10px] tracking-wide'
            }`}
          >
            <MapPin className="w-3 h-3 text-[#A7ECCF] shrink-0" aria-hidden="true" />
            {lang === 'hi' ? '8 वर्ष मुंबई' : '8 yrs Mumbai'}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory/15 border border-ivory/20 text-ivory font-medium ${
              lang === 'hi' ? 'font-deva text-[11px] leading-[1.35]' : 'font-mono text-[10px] tracking-wide'
            }`}
          >
            <MapPin className="w-3 h-3 text-[#F5B89A] shrink-0" aria-hidden="true" />
            {lang === 'hi' ? '20 वर्ष जौनपुर' : '20 yrs Jaunpur'}
          </span>
        </div>
      </div>
    </div>
  );
}
