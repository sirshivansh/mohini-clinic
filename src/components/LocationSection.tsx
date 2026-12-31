'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Copy, MapPin, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { useLang } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';
import { Reveal } from './Reveal';
import { ShareClinicCard } from './ShareClinicCard';

export function LocationSection() {
  const { lang, dict } = useLang();
  const [mapReady, setMapReady] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setMapReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMapReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleCopyAddress = async () => {
    const text = dict.location.addressValue;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const input = document.createElement('textarea');
        input.value = text;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      toast.success(dict.location.copiedAddress);
    } catch {
      toast.error(
        lang === 'hi'
          ? 'पता कॉपी नहीं हो सका।'
          : 'Could not copy address.'
      );
    }
  };

  return (
    <section
      id="location"
      className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-3.5 sm:pt-4 scroll-mt-24"
    >
      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">
          {/* Map Left Tile (md:col-span-7) */}
          <div
            ref={sentinelRef}
            className="md:col-span-7 bento-tile bg-botanical-mint overflow-hidden relative min-h-[300px] md:min-h-[420px] flex items-center justify-center order-2 md:order-1"
          >
            {/* Floating Monospace Coordinates Pill */}
            <div className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-botanical text-ivory border border-ivory/20 font-mono text-[10px] sm:text-[11px] font-semibold tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-vermilion shrink-0" aria-hidden="true" />
              <span>25.7405° N, 82.6778° E</span>
            </div>

            {mapReady ? (
              <iframe
                title={dict.location.mapIframeTitle}
                src={CLINIC.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[300px] md:min-h-[420px] border-0"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-8 gap-3">
                <span
                  className="w-12 h-12 rounded-2xl bg-botanical text-ivory flex items-center justify-center"
                  aria-hidden="true"
                >
                  <MapPin className="w-6 h-6" />
                </span>
                <p
                  className={`font-display font-semibold text-xl text-ink ${
                    lang === 'hi' ? 'font-deva' : ''
                  }`}
                >
                  {dict.location.mapPlaceholderTitle}
                </p>
                <p
                  className={`text-sm text-ink/70 ${
                    lang === 'hi' ? 'font-deva' : ''
                  }`}
                >
                  {dict.location.mapPlaceholderSub}
                </p>
                <button
                  type="button"
                  onClick={() => setMapReady(true)}
                  className="mt-1 min-h-[44px] px-5 py-2 rounded-full bg-botanical text-ivory text-xs font-mono font-semibold uppercase tracking-wider tactile-btn"
                >
                  {dict.location.mapLoadButton}
                </button>
              </div>
            )}
          </div>

          {/* Stacked Right Info Tiles (md:col-span-5) */}
          <div className="md:col-span-5 flex flex-col gap-3.5 sm:gap-4 order-1 md:order-2">
            <div className="bento-tile bg-white p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <p
                  className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-vermilion ${
                    lang === 'hi' ? 'font-deva text-xs normal-case tracking-normal' : ''
                  }`}
                >
                  {dict.location.eyebrow}
                </p>
                <h2
                  className={`font-display text-3xl font-semibold text-ink tracking-[-0.025em] ${
                    lang === 'hi' ? 'devanagari-safe !font-deva !tracking-normal py-[0.1em]' : ''
                  }`}
                >
                  {dict.location.title}
                </h2>
                <p
                  className={`text-sm sm:text-base text-ink/80 ${
                    lang === 'hi' ? 'devanagari-safe' : 'leading-relaxed'
                  }`}
                >
                  {dict.location.addressValue}
                </p>
              </div>

              <div className="pt-4 border-t border-ink/15 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                <Phone className="w-4 h-4 text-botanical shrink-0" aria-hidden="true" />
                <span className={`text-ink/70 font-medium whitespace-nowrap ${lang === 'hi' ? 'font-deva' : ''}`}>
                  {dict.location.phoneLabel}:
                </span>
                <a
                  href={`tel:${CLINIC.phoneRaw}`}
                  className="font-mono font-semibold text-ink hover:text-botanical hover:underline tabular-nums whitespace-nowrap"
                >
                  {CLINIC.phoneDisplay}
                </a>
              </div>
            </div>

            {/* Action Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <a
                href={CLINIC.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sm:col-span-2 inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-2xl bg-botanical text-ivory font-semibold text-sm tactile-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical"
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className={lang === 'hi' ? 'font-deva' : ''}>
                  {dict.location.directions}
                </span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                data-testid="copy-address-btn"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-2xl bg-white text-ink font-semibold text-sm tactile-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical"
              >
                <Copy className="w-4 h-4 text-botanical shrink-0" aria-hidden="true" />
                <span className={lang === 'hi' ? 'font-deva' : ''}>
                  {dict.location.copyAddress}
                </span>
              </button>

              <ShareClinicCard />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
