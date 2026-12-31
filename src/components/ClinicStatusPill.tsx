'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Moon, Phone, Sun } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { interpolate } from '@/i18n';
import { CLINIC } from '@/lib/clinic-data';
import {
  EVENING_END,
  EVENING_START,
  formatDuration,
  getClinicStatus,
  getIstNow,
  MORNING_END,
  MORNING_START,
} from '@/lib/ist-time';
import type { ClinicStatus, IstParts } from '@/types';

function formatIstClock(ist: IstParts, seconds: number): string {
  const hh = String(ist.hour).padStart(2, '0');
  const mm = String(ist.minute).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function ClinicStatusPill() {
  const { lang, dict } = useLang();
  const prefersReduced = useReducedMotion();
  const [snapshot, setSnapshot] = useState<{
    status: ClinicStatus;
    ist: IstParts;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    const compute = () => {
      const now = new Date();
      const ist = getIstNow();
      const secParts = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        second: '2-digit',
      }).formatToParts(now);
      const secStr = secParts.find((p) => p.type === 'second')?.value ?? '00';
      const seconds = Number.parseInt(secStr, 10) || 0;
      setSnapshot({ status: getClinicStatus(ist), ist, seconds });
    };
    compute();
    const timer = window.setInterval(compute, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const status = snapshot?.status ?? null;
  const ist = snapshot?.ist ?? null;

  let statusMessage = dict.status.loading;
  if (status) {
    switch (status.code) {
      case 'OPEN_MORNING':
        statusMessage = interpolate(dict.status.openMorning, {
          time: formatDuration(status.minutesUntilChange, lang),
        });
        break;
      case 'OPEN_EVENING':
        statusMessage = interpolate(dict.status.openEvening, {
          time: formatDuration(status.minutesUntilChange, lang),
        });
        break;
      case 'MIDDAY_BREAK':
        statusMessage = dict.status.middayBreak;
        break;
      case 'SUNDAY':
        statusMessage = dict.status.sunday;
        break;
      case 'AFTER_HOURS':
        statusMessage =
          status.opensDay === 'today'
            ? dict.status.closedOpensToday
            : status.opensDay === 'monday'
              ? dict.status.closedOpensMonday
              : dict.status.closedOpensTomorrow;
        break;
    }
  }

  const isOpen = status?.isOpen ?? false;
  const isBreak = status?.code === 'MIDDAY_BREAK';

  // Position along 09:00–20:00 timeline (660 mins)
  const TL_START = 9 * 60;
  const TL_END = 20 * 60;
  const TL_SPAN = TL_END - TL_START;
  const pct = (m: number) => Math.max(0, Math.min(100, ((m - TL_START) / TL_SPAN) * 100));
  const morningLeft = pct(MORNING_START);
  const morningWidth = pct(MORNING_END) - morningLeft;
  const eveningLeft = pct(EVENING_START);
  const eveningWidth = pct(EVENING_END) - eveningLeft;
  const markerLeft =
    ist && ist.totalMinutes >= TL_START && ist.totalMinutes <= TL_END
      ? pct(ist.totalMinutes)
      : null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="clinic-status-pill"
      data-status-code={status?.code ?? 'LOADING'}
      className="bento-tile bg-botanical text-ivory p-5 sm:p-6 flex flex-col justify-between gap-5 h-full"
    >
      {/* Top Row: Eyebrow + Status Dot */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ivory/65">
          {dict.hero.opdEyebrow}
        </span>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ivory/15 border border-ivory/20 font-mono text-[10px] font-semibold uppercase tracking-wider text-ivory">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            {isOpen && !prefersReduced && (
              <motion.span
                className="absolute inline-flex h-full w-full rounded-full bg-botanical-mint opacity-75"
                animate={{ scale: [1, 1.85], opacity: [0.75, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isOpen
                  ? 'bg-[#3DD9A6]'
                  : isBreak
                    ? 'bg-amber-400'
                    : 'bg-vermilion'
              }`}
            />
          </span>
          <span className={lang === 'hi' ? 'font-deva text-[11px] leading-none normal-case tracking-normal' : ''}>
            {!status
              ? 'IST'
              : isOpen
                ? lang === 'hi'
                  ? 'खुला है'
                  : 'OPEN'
                : isBreak
                  ? lang === 'hi'
                    ? 'विश्राम'
                    : 'BREAK'
                  : lang === 'hi'
                    ? 'बंद है'
                    : 'CLOSED'}
          </span>
        </span>
      </div>

      {/* Centerpiece: Live Digital IST Clock */}
      <div className="space-y-2">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span
            data-testid="ist-live-clock"
            className="font-mono text-[2.25rem] sm:text-[2.75rem] font-semibold leading-none tracking-tight text-ivory tabular-nums"
          >
            {ist && snapshot ? formatIstClock(ist, snapshot.seconds) : '--:--:--'}
          </span>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-ivory/55">
            IST
          </span>
        </div>

        <p
          className={`text-sm font-medium ${
            isOpen ? 'text-[#86E6C6]' : isBreak ? 'text-amber-200' : 'text-ivory/85'
          } ${lang === 'hi' ? 'devanagari-safe !leading-[1.7]' : 'leading-snug'}`}
        >
          {statusMessage}
        </p>
      </div>

      {/* Visual OPD Timeline Bar */}
      <div className="space-y-3 pt-4 border-t border-ivory/15">
        <div className="relative h-2.5 rounded-full bg-ivory/15 overflow-visible">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 rounded-full bg-[#8CE0BF]"
            style={{ left: `${morningLeft}%`, width: `${morningWidth}%` }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 rounded-full bg-[#53BE96]"
            style={{ left: `${eveningLeft}%`, width: `${eveningWidth}%` }}
          />
          {markerLeft !== null && ist?.dayIndex !== 0 && (
            <span
              aria-hidden="true"
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-vermilion border-2 border-botanical"
              style={{ left: `${markerLeft}%` }}
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 lg:gap-2.5 text-xs">
          <div className="rounded-xl bg-ivory/[0.06] border border-ivory/10 px-2.5 lg:px-3 py-2.5 min-w-0">
            <div className="flex items-center gap-1.5 text-ivory/65 mb-0.5">
              <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className={`truncate ${lang === 'hi' ? 'font-deva text-[11px]' : 'font-mono text-[10px] uppercase tracking-wider'}`}>
                {dict.hero.morningLabel}
              </span>
            </div>
            <p className="font-mono font-semibold text-ivory text-[11px] lg:text-xs tabular-nums whitespace-nowrap">
              {dict.hero.morningTime}
            </p>
          </div>

          <div className="rounded-xl bg-ivory/[0.06] border border-ivory/10 px-2.5 lg:px-3 py-2.5 min-w-0">
            <div className="flex items-center gap-1.5 text-ivory/65 mb-0.5">
              <Moon className="w-3.5 h-3.5 text-[#86E6C6] shrink-0" aria-hidden="true" />
              <span className={`truncate ${lang === 'hi' ? 'font-deva text-[11px]' : 'font-mono text-[10px] uppercase tracking-wider'}`}>
                {dict.hero.eveningLabel}
              </span>
            </div>
            <p className="font-mono font-semibold text-ivory text-[11px] lg:text-xs tabular-nums whitespace-nowrap">
              {dict.hero.eveningTime}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-vermilion/25 border border-vermilion/55 text-[#FFE1D4] font-mono text-[10px] font-semibold uppercase tracking-wider">
            {dict.hero.sundayClosedBadge}
          </span>
          <a
            href={`tel:${CLINIC.phoneRaw}`}
            className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-ivory/75 hover:text-ivory transition-colors tabular-nums whitespace-nowrap"
          >
            <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
            {CLINIC.phoneDisplay}
          </a>
        </div>
      </div>
    </div>
  );
}
