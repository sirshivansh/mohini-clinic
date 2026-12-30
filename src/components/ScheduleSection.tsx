'use client';

import { useEffect, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { getIstNow } from '@/lib/ist-time';
import { Reveal } from './Reveal';

const DAYS_ORDER = [
  { key: 'mon', dayIndex: 1 },
  { key: 'tue', dayIndex: 2 },
  { key: 'wed', dayIndex: 3 },
  { key: 'thu', dayIndex: 4 },
  { key: 'fri', dayIndex: 5 },
  { key: 'sat', dayIndex: 6 },
  { key: 'sun', dayIndex: 0 },
] as const;

export function ScheduleSection() {
  const { lang, dict, openBooking } = useLang();
  const [todayIndex, setTodayIndex] = useState<number | null>(null);

  useEffect(() => {
    setTodayIndex(getIstNow().dayIndex);
  }, []);

  return (
    <section
      id="schedule"
      className="max-w-[1120px] mx-auto px-4 sm:px-6 py-12 sm:py-16 scroll-mt-24"
    >
      <Reveal>
        <div className="bg-white border border-warmborder rounded-3xl p-6 sm:p-10 shadow-card">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div className="space-y-2">
              <p
                className={`text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-dark ${
                  lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : ''
                }`}
              >
                {dict.schedule.eyebrow}
              </p>
              <h2
                className={`font-display text-3xl sm:text-4xl font-semibold text-charcoal tracking-tight ${
                  lang === 'hi' ? 'devanagari-safe !font-deva py-[0.15em]' : ''
                }`}
              >
                {dict.schedule.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl bg-emerald-deep text-alabaster font-semibold text-sm hover:bg-emerald-mid transition-colors active:scale-95 shrink-0 self-start md:self-auto"
            >
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className={lang === 'hi' ? 'font-deva' : ''}>
                {dict.schedule.bookSlotCta}
              </span>
            </button>
          </div>

          <p
            className={`text-sm sm:text-base text-charcoal/75 mb-6 max-w-2xl ${
              lang === 'hi' ? 'devanagari-safe' : 'leading-relaxed'
            }`}
          >
            {dict.schedule.subtitle}
          </p>

          {/* Responsive Weekly OPD Table */}
          <div className="divide-y divide-warmborder border-y border-warmborder">
            <div className="hidden sm:grid grid-cols-12 gap-4 py-3 text-xs font-semibold uppercase tracking-wider text-charcoal/60">
              <span className={`col-span-4 ${lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : ''}`}>
                {lang === 'hi' ? 'दिन' : 'Day'}
              </span>
              <span className={`col-span-4 ${lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : ''}`}>
                {dict.schedule.morningCol}
              </span>
              <span className={`col-span-4 ${lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : ''}`}>
                {dict.schedule.eveningCol}
              </span>
            </div>

            {DAYS_ORDER.map(({ key, dayIndex }) => {
              const isToday = todayIndex === dayIndex;
              const isSunday = dayIndex === 0;
              const dayName = dict.schedule.days[key];

              return (
                <div
                  key={key}
                  className={`grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 py-3.5 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-xl transition-colors items-center ${
                    isToday
                      ? 'bg-sage/80'
                      : isSunday
                        ? 'bg-alabaster/60'
                        : 'hover:bg-alabaster/50'
                  }`}
                >
                  <div className="sm:col-span-4 flex items-center gap-2.5">
                    <span
                      className={`font-semibold text-sm sm:text-base ${
                        isToday
                          ? 'text-emerald-deep'
                          : isSunday
                            ? 'text-charcoal/70'
                            : 'text-charcoal'
                      } ${lang === 'hi' ? 'font-deva' : ''}`}
                    >
                      {dayName}
                    </span>
                    {isToday && (
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-deep text-alabaster ${
                          lang === 'hi' ? 'font-deva' : ''
                        }`}
                      >
                        {dict.schedule.todayBadge}
                      </span>
                    )}
                  </div>

                  {isSunday ? (
                    <div className="sm:col-span-8 flex items-center gap-2 text-sm text-terracotta-dark font-medium">
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className={lang === 'hi' ? 'font-deva leading-[1.6]' : ''}>
                        {dict.schedule.sundayNote}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="sm:col-span-4 flex items-center justify-between sm:justify-start gap-2 text-sm text-charcoal/85">
                        <span
                          className={`sm:hidden text-xs text-charcoal/60 ${
                            lang === 'hi' ? 'font-deva' : ''
                          }`}
                        >
                          {dict.schedule.morningCol}:
                        </span>
                        <span className="tabular-nums font-medium">
                          {dict.schedule.morningHours}
                        </span>
                      </div>
                      <div className="sm:col-span-4 flex items-center justify-between sm:justify-start gap-2 text-sm text-charcoal/85">
                        <span
                          className={`sm:hidden text-xs text-charcoal/60 ${
                            lang === 'hi' ? 'font-deva' : ''
                          }`}
                        >
                          {dict.schedule.eveningCol}:
                        </span>
                        <span className="tabular-nums font-medium">
                          {dict.schedule.eveningHours}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
