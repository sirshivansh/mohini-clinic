'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Moon,
  Sun,
} from 'lucide-react';
import { toast } from 'sonner';
import { useLang } from '@/context/LanguageContext';
import { interpolate } from '@/i18n';
import {
  buildWhatsAppUrl,
  createAppointmentRecord,
  makeRefId,
  validateBooking,
} from '@/lib/booking';
import { appointmentAdapter } from '@/lib/desk-store';
import {
  getIstDateISO,
  getIstNow,
  isSessionPastToday,
  isSundayDate,
} from '@/lib/ist-time';
import type { IstParts, SessionKey, SymptomChipId } from '@/types';

const CHIP_ORDER: readonly SymptomChipId[] = [
  'womens_health',
  'child_health',
  'general_medicine',
  'ayurvedic_care',
  'fever',
  'stomach',
  'bp_sugar',
  'skin',
  'other',
];

interface SubmittedState {
  refId: string;
  whatsappUrl: string;
}

export function BookingForm() {
  const { lang, dict, preselectedSymptom } = useLang();
  const [istNow, setIstNow] = useState<IstParts | null>(null);
  const [todayISO, setTodayISO] = useState('');
  const [tomorrowISO, setTomorrowISO] = useState('');
  const [dateISO, setDateISO] = useState('');
  const [session, setSession] = useState<SessionKey>('morning');
  const [symptoms, setSymptoms] = useState<SymptomChipId[]>(
    preselectedSymptom ? [preselectedSymptom] : []
  );
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [notes, setNotes] = useState('');
  const [nameError, setNameError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedState | null>(null);

  useEffect(() => {
    if (preselectedSymptom) {
      setSymptoms([preselectedSymptom]);
      setSubmitted(null);
    }
  }, [preselectedSymptom]);

  useEffect(() => {
    const now = getIstNow();
    const today = getIstDateISO(0, now);
    const tomorrow = getIstDateISO(1, now);
    setIstNow(now);
    setTodayISO(today);
    setTomorrowISO(tomorrow);

    if (isSundayDate(today)) {
      setDateISO(tomorrow);
      setSession('morning');
    } else if (!isSessionPastToday(today, 'morning', now)) {
      setDateISO(today);
      setSession('morning');
    } else if (!isSessionPastToday(today, 'evening', now)) {
      setDateISO(today);
      setSession('evening');
    } else {
      setDateISO(isSundayDate(tomorrow) ? getIstDateISO(2, now) : tomorrow);
      setSession('morning');
    }
  }, []);

  const isSunday = Boolean(dateISO) && isSundayDate(dateISO);
  const morningPastToday =
    istNow !== null && Boolean(dateISO) && isSessionPastToday(dateISO, 'morning', istNow);
  const eveningPastToday =
    istNow !== null && Boolean(dateISO) && isSessionPastToday(dateISO, 'evening', istNow);

  const toggleSymptom = (id: SymptomChipId) => {
    setSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectDateQuick = (targetISO: string) => {
    setDateISO(targetISO);
    if (istNow && targetISO === todayISO) {
      if (isSessionPastToday(targetISO, 'morning', istNow) && !isSessionPastToday(targetISO, 'evening', istNow)) {
        setSession('evening');
      }
    } else {
      setSession('morning');
    }
  };

  const handleSessionClick = (key: SessionKey, isPast: boolean) => {
    if (isPast && tomorrowISO) {
      setDateISO(tomorrowISO);
      setSession(key);
      toast.info(
        lang === 'hi'
          ? 'आज का यह सत्र शुरू हो चुका है — कल की तारीख चुन ली गई है।'
          : 'This session has already started today — switched to tomorrow.'
      );
      return;
    }
    setSession(key);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const draft = {
      name,
      age,
      dateISO,
      session,
      symptoms,
      notes,
      lang,
    };

    const result = validateBooking(draft);
    setNameError(Boolean(result.errors.name));
    if (!result.valid) {
      return;
    }

    setSubmitting(true);
    try {
      const refId = makeRefId();
      const whatsappUrl = buildWhatsAppUrl(draft, refId);
      const record = createAppointmentRecord(
        draft,
        refId,
        new Date().toISOString()
      );

      await appointmentAdapter.add(record);
      setSubmitted({ refId, whatsappUrl });

      toast.success(interpolate(dict.booking.toastSuccess, { refId }));
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        data-testid="booking-success-card"
        className="space-y-5 py-2 text-center"
      >
        <div className="mx-auto w-14 h-14 rounded-2xl bg-botanical-mint border-[1.5px] border-ink text-botanical flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
            {submitted.refId}
          </p>
          <h3
            className={`font-display text-2xl font-semibold text-ink ${
              lang === 'hi' ? 'devanagari-safe !font-deva' : ''
            }`}
          >
            {interpolate(dict.booking.confirmHeading, { refId: submitted.refId })}
          </h3>
          <p
            className={`text-sm text-ink/75 max-w-sm mx-auto ${
              lang === 'hi' ? 'devanagari-safe' : 'leading-relaxed'
            }`}
          >
            {dict.booking.confirmBody}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2">
          <a
            href={submitted.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="whatsapp-confirm-link"
            className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-2xl bg-botanical text-ivory font-semibold text-sm tactile-btn"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className={lang === 'hi' ? 'font-deva' : ''}>
              {dict.booking.openAgain}
            </span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setName('');
              setAge('');
              setNotes('');
              setSymptoms([]);
            }}
            className="inline-flex items-center justify-center min-h-[48px] px-4 py-2.5 rounded-2xl bg-white border-[1.5px] border-ink/20 text-ink font-semibold text-sm hover:border-ink transition-colors"
          >
            <span className={lang === 'hi' ? 'font-deva' : ''}>
              {dict.booking.newBooking}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Date Picker */}
      <div className="space-y-2">
        <label
          htmlFor="booking-date-input"
          className={`block text-[11px] font-semibold uppercase tracking-wider text-ink/70 ${
            lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : 'font-mono'
          }`}
        >
          {dict.booking.dateLabel}
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => todayISO && handleSelectDateQuick(todayISO)}
            data-testid="date-today-btn"
            className={`min-h-[46px] px-3 py-2 rounded-xl border-[1.5px] text-sm font-semibold transition-colors ${
              dateISO === todayISO
                ? 'bg-botanical text-ivory border-botanical'
                : 'bg-white text-ink border-ink/15 hover:border-botanical/50'
            } ${lang === 'hi' ? 'font-deva' : ''}`}
          >
            {dict.booking.today}
          </button>

          <button
            type="button"
            onClick={() => tomorrowISO && handleSelectDateQuick(tomorrowISO)}
            data-testid="date-tomorrow-btn"
            className={`min-h-[46px] px-3 py-2 rounded-xl border-[1.5px] text-sm font-semibold transition-colors ${
              dateISO === tomorrowISO
                ? 'bg-botanical text-ivory border-botanical'
                : 'bg-white text-ink border-ink/15 hover:border-botanical/50'
            } ${lang === 'hi' ? 'font-deva' : ''}`}
          >
            {dict.booking.tomorrow}
          </button>

          <input
            id="booking-date-input"
            type="date"
            value={dateISO}
            min={todayISO || undefined}
            onChange={(e) => setDateISO(e.target.value)}
            data-testid="date-native-input"
            className="col-span-2 sm:col-span-1 min-h-[46px] px-3 py-2 rounded-xl border-[1.5px] border-ink/15 bg-white font-mono text-xs sm:text-sm font-medium text-ink focus:outline-none focus:border-ink"
          />
        </div>

        {isSunday && (
          <div
            role="alert"
            data-testid="sunday-warning"
            className="flex items-start gap-2 rounded-xl bg-vermilion/10 border-[1.5px] border-vermilion px-3.5 py-2.5 text-xs sm:text-sm font-medium text-ink"
          >
            <AlertCircle className="w-4 h-4 text-vermilion shrink-0 mt-0.5" aria-hidden="true" />
            <span className={lang === 'hi' ? 'devanagari-safe !leading-[1.6]' : ''}>
              {dict.booking.sundayWarning}
            </span>
          </div>
        )}
      </div>

      {/* Session Selector */}
      <div className="space-y-2">
        <p
          className={`text-[11px] font-semibold uppercase tracking-wider text-ink/70 ${
            lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : 'font-mono'
          }`}
        >
          {dict.booking.sessionLabel}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSessionClick('morning', morningPastToday)}
            data-testid="session-morning-btn"
            className={`text-left p-3.5 rounded-2xl border-[1.5px] transition-colors min-h-[68px] flex items-start gap-3 ${
              session === 'morning' && !morningPastToday
                ? 'border-ink bg-botanical-mint shadow-tactile-sm'
                : morningPastToday
                  ? 'border-ink/10 bg-paper opacity-75'
                  : 'border-ink/15 bg-white hover:border-ink/45'
            }`}
          >
            <span
              className="w-8 h-8 rounded-lg bg-white border border-ink/15 text-amber-600 flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <Sun className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span
                className={`block font-semibold text-sm text-ink ${
                  lang === 'hi' ? 'font-deva' : ''
                }`}
              >
                {dict.booking.morningTitle}
              </span>
              <span className="block font-mono text-xs text-ink/75 tabular-nums mt-0.5">
                {dict.booking.morningTime}
              </span>
              {morningPastToday && (
                <span
                  className={`inline-block mt-1 text-[11px] font-medium text-vermilion-dark ${
                    lang === 'hi' ? 'font-deva' : ''
                  }`}
                >
                  {dict.booking.unavailableToday}
                </span>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSessionClick('evening', eveningPastToday)}
            data-testid="session-evening-btn"
            className={`text-left p-3.5 rounded-2xl border-[1.5px] transition-colors min-h-[68px] flex items-start gap-3 ${
              session === 'evening' && !eveningPastToday
                ? 'border-ink bg-botanical-mint shadow-tactile-sm'
                : eveningPastToday
                  ? 'border-ink/10 bg-paper opacity-75'
                  : 'border-ink/15 bg-white hover:border-ink/45'
            }`}
          >
            <span
              className="w-8 h-8 rounded-lg bg-white border border-ink/15 text-botanical flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <Moon className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span
                className={`block font-semibold text-sm text-ink ${
                  lang === 'hi' ? 'font-deva' : ''
                }`}
              >
                {dict.booking.eveningTitle}
              </span>
              <span className="block font-mono text-xs text-ink/75 tabular-nums mt-0.5">
                {dict.booking.eveningTime}
              </span>
              {eveningPastToday && (
                <span
                  className={`inline-block mt-1 text-[11px] font-medium text-vermilion-dark ${
                    lang === 'hi' ? 'font-deva' : ''
                  }`}
                >
                  {dict.booking.unavailableToday}
                </span>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Care Area & Symptom Chips */}
      <div className="space-y-2">
        <p
          className={`text-[11px] font-semibold uppercase tracking-wider text-ink/70 ${
            lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : 'font-mono'
          }`}
        >
          {dict.booking.symptomsLabel}
        </p>

        <div className="flex flex-wrap gap-2">
          {CHIP_ORDER.map((chipId) => {
            const active = symptoms.includes(chipId);
            return (
              <button
                key={chipId}
                type="button"
                aria-pressed={active}
                data-testid={`chip-${chipId}`}
                onClick={() => toggleSymptom(chipId)}
                className={`min-h-[38px] px-3 py-1.5 rounded-full border-[1.5px] text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-botanical text-ivory border-botanical'
                    : 'bg-white text-ink/85 border-ink/15 hover:border-botanical/50'
                } ${lang === 'hi' ? 'font-deva leading-[1.55]' : ''}`}
              >
                {dict.booking.chips[chipId]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Patient Name & Optional Age */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="booking-name-input"
            className={`block text-[11px] font-semibold uppercase tracking-wider text-ink/70 ${
              lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : 'font-mono'
            }`}
          >
            {dict.booking.nameLabel}
          </label>
          <input
            id="booking-name-input"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError && e.target.value.trim()) setNameError(false);
            }}
            placeholder={dict.booking.namePlaceholder}
            data-testid="booking-name-input"
            className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-white border-[1.5px] text-base text-ink placeholder:text-ink/35 focus:outline-none focus:border-ink ${
              nameError ? 'border-vermilion' : 'border-ink/15'
            } ${lang === 'hi' ? 'font-deva' : ''}`}
          />
          {nameError && (
            <p className="text-xs font-medium text-vermilion-dark">
              {dict.booking.nameError}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="booking-age-input"
            className={`block text-[11px] font-semibold uppercase tracking-wider text-ink/70 ${
              lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : 'font-mono'
            }`}
          >
            {dict.booking.ageLabel}
          </label>
          <input
            id="booking-age-input"
            type="number"
            min={0}
            max={120}
            inputMode="numeric"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder={dict.booking.agePlaceholder}
            className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-white border-[1.5px] border-ink/15 font-mono text-base text-ink placeholder:text-ink/35 focus:outline-none focus:border-ink"
          />
        </div>
      </div>

      {/* Optional Note */}
      <div className="space-y-1.5">
        <label
          htmlFor="booking-notes-input"
          className={`block text-[11px] font-semibold uppercase tracking-wider text-ink/70 ${
            lang === 'hi' ? 'font-deva normal-case tracking-normal text-sm' : 'font-mono'
          }`}
        >
          {dict.booking.notesLabel}
        </label>
        <textarea
          id="booking-notes-input"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={dict.booking.notesPlaceholder}
          className={`w-full px-3.5 py-2.5 rounded-xl bg-white border-[1.5px] border-ink/15 text-sm sm:text-base text-ink placeholder:text-ink/35 focus:outline-none focus:border-ink resize-none ${
            lang === 'hi' ? 'font-deva' : ''
          }`}
        />
      </div>

      {/* Submit */}
      <div className="space-y-2.5 pt-1">
        <button
          type="submit"
          disabled={isSunday || submitting}
          data-testid="booking-submit-btn"
          className="w-full inline-flex items-center justify-center gap-2 min-h-[54px] px-6 py-3.5 rounded-2xl bg-botanical text-ivory font-semibold text-base tactile-btn disabled:bg-ink/20 disabled:text-ink/55 disabled:border-ink/20 disabled:shadow-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className={lang === 'hi' ? 'font-deva' : ''}>
            {dict.booking.submitCta}
          </span>
        </button>

        <p
          className={`text-xs text-center text-ink/60 ${
            lang === 'hi' ? 'devanagari-safe !leading-[1.6]' : ''
          }`}
        >
          {dict.booking.disclaimer}
        </p>
      </div>
    </form>
  );
}
