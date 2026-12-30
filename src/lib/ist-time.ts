import type { ClinicStatus, IstParts, Lang, SessionKey } from '@/types';

const IST_TIMEZONE = 'Asia/Kolkata';

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export const MORNING_START = 10 * 60; // 10:00 IST
export const MORNING_END = 14 * 60; // 14:00 IST
export const EVENING_START = 18 * 60; // 18:00 IST
export const EVENING_END = 19 * 60; // 19:00 IST

/**
 * Extracts calendar & clock parts strictly in Asia/Kolkata (IST)
 * using Intl.DateTimeFormat — never relies on device-local timezone.
 */
export function getIstParts(now: Date = new Date()): IstParts {
  const fmt = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    hour12: false,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const parts = fmt.formatToParts(now);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }

  const weekday = map.weekday || 'Mon';
  const rawHour = Number.parseInt(map.hour ?? '0', 10);
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number.parseInt(map.minute ?? '0', 10);
  const year = Number.parseInt(map.year ?? '2026', 10);
  const month = Number.parseInt(map.month ?? '1', 10);
  const day = Number.parseInt(map.day ?? '1', 10);

  const dateISO = `${String(year).padStart(4, '0')}-${String(month).padStart(
    2,
    '0'
  )}-${String(day).padStart(2, '0')}`;

  return {
    weekday,
    dayIndex: WEEKDAY_INDEX[weekday] ?? 1,
    year,
    month,
    day,
    hour,
    minute,
    totalMinutes: hour * 60 + minute,
    dateISO,
  };
}

/**
 * Convenience wrapper for the current IST clock.
 */
export function getIstNow(): IstParts {
  return getIstParts(new Date());
}

/**
 * Computes the live clinic status purely from IST parts.
 * Edge cases:
 *  - 10:00 exact -> OPEN_MORNING
 *  - 14:00 exact -> MIDDAY_BREAK
 *  - 18:00 exact -> OPEN_EVENING
 *  - 19:00 exact -> AFTER_HOURS
 *  - Sunday any time -> SUNDAY
 *  - Countdown is clamped >= 0.
 */
export function getClinicStatus(ist: IstParts = getIstNow()): ClinicStatus {
  if (ist.dayIndex === 0) {
    return {
      code: 'SUNDAY',
      isOpen: false,
      minutesUntilChange: 0,
      opensDay: 'monday',
    };
  }

  const m = ist.totalMinutes;

  if (m >= MORNING_START && m < MORNING_END) {
    return {
      code: 'OPEN_MORNING',
      isOpen: true,
      minutesUntilChange: Math.max(0, MORNING_END - m),
      opensDay: 'today',
    };
  }

  if (m >= MORNING_END && m < EVENING_START) {
    return {
      code: 'MIDDAY_BREAK',
      isOpen: false,
      minutesUntilChange: Math.max(0, EVENING_START - m),
      opensDay: 'today',
    };
  }

  if (m >= EVENING_START && m < EVENING_END) {
    return {
      code: 'OPEN_EVENING',
      isOpen: true,
      minutesUntilChange: Math.max(0, EVENING_END - m),
      opensDay: 'today',
    };
  }

  if (m < MORNING_START) {
    return {
      code: 'AFTER_HOURS',
      isOpen: false,
      minutesUntilChange: Math.max(0, MORNING_START - m),
      opensDay: 'today',
    };
  }

  // m >= EVENING_END
  return {
    code: 'AFTER_HOURS',
    isOpen: false,
    minutesUntilChange: 0,
    opensDay: ist.dayIndex === 6 ? 'monday' : 'tomorrow',
  };
}

/**
 * Formats a positive minute countdown without showing zero segments.
 */
export function formatDuration(minutes: number, lang: Lang): string {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 1) {
    return lang === 'hi' ? '1 मिनट से कम' : 'less than 1m';
  }
  const h = Math.floor(safe / 60);
  const m = safe % 60;

  if (lang === 'hi') {
    const hrLabel = h === 1 ? 'घंटा' : 'घंटे';
    if (h > 0 && m > 0) return `${h} ${hrLabel} ${m} मिनट`;
    if (h > 0) return `${h} ${hrLabel}`;
    return `${m} मिनट`;
  }

  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

/**
 * Returns the ISO date string (YYYY-MM-DD) offset by `offsetDays` from IST today.
 * Uses pure UTC calendar arithmetic on the IST YYYY-MM-DD tuple so device TZ cannot shift the day.
 */
export function getIstDateISO(offsetDays = 0, base: IstParts = getIstNow()): string {
  const utc = new Date(Date.UTC(base.year, base.month - 1, base.day + offsetDays));
  const y = utc.getUTCFullYear();
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Checks whether a YYYY-MM-DD calendar date falls on Sunday.
 */
export function isSundayDate(dateISO: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateISO);
  if (!match) return false;
  const y = Number.parseInt(match[1], 10);
  const m = Number.parseInt(match[2], 10);
  const d = Number.parseInt(match[3], 10);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0;
}

/**
 * Formats YYYY-MM-DD as DD-MM-YYYY for Indian readability.
 */
export function formatDateDisplay(dateISO: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateISO);
  if (!match) return dateISO;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

/**
 * Returns whether the given session is still bookable for "today" in IST.
 * Per spec: if current IST time is past a session's start, mark it unavailable today.
 */
export function isSessionPastToday(
  dateISO: string,
  session: SessionKey,
  ist: IstParts = getIstNow()
): boolean {
  if (dateISO !== ist.dateISO) return false;
  if (session === 'morning') {
    return ist.totalMinutes >= MORNING_START;
  }
  return ist.totalMinutes >= EVENING_START;
}

/**
 * Returns a human description of the next opening slot.
 */
export function nextOpening(ist: IstParts = getIstNow()): 'today_morning' | 'today_evening' | 'tomorrow_morning' | 'monday_morning' {
  if (ist.dayIndex === 0) return 'monday_morning';
  if (ist.totalMinutes < MORNING_START) return 'today_morning';
  if (ist.totalMinutes < EVENING_START) return 'today_evening';
  return ist.dayIndex === 6 ? 'monday_morning' : 'tomorrow_morning';
}
