'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Calendar, Lock, LogOut, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { SYMPTOM_LABELS } from '@/lib/booking';
import {
  appointmentAdapter,
  DESK_COOLDOWN_MS,
  DESK_LOCKOUT_KEY,
  DESK_MAX_ATTEMPTS,
  DESK_PIN,
  DESK_SESSION_KEY,
} from '@/lib/desk-store';
import { formatDateDisplay } from '@/lib/ist-time';
import type { AppointmentRecord } from '@/types';

export default function DeskPage() {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number>(0);
  const [cooldownLeftSec, setCooldownLeftSec] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [records, setRecords] = useState<AppointmentRecord[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      if (window.sessionStorage.getItem(DESK_SESSION_KEY) === '1') {
        setUnlocked(true);
      }
      const savedLock = Number.parseInt(
        window.sessionStorage.getItem(DESK_LOCKOUT_KEY) ?? '0',
        10
      );
      if (savedLock > Date.now()) {
        setLockoutUntil(savedLock);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    appointmentAdapter.list().then(setRecords);
  }, [unlocked]);

  useEffect(() => {
    if (lockoutUntil <= 0) {
      setCooldownLeftSec(0);
      return;
    }

    const tick = () => {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockoutUntil(0);
        setCooldownLeftSec(0);
        setAttempts(0);
        try {
          window.sessionStorage.removeItem(DESK_LOCKOUT_KEY);
        } catch {
          // Ignore
        }
      } else {
        setCooldownLeftSec(remaining);
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [lockoutUntil]);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (cooldownLeftSec > 0) return;

    if (pin.trim() === DESK_PIN) {
      setUnlocked(true);
      setPin('');
      setAttempts(0);
      try {
        window.sessionStorage.setItem(DESK_SESSION_KEY, '1');
      } catch {
        // Ignore
      }
      toast.success('Desk unlocked');
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setPin('');
    setShakeTick((t) => t + 1);

    if (nextAttempts >= DESK_MAX_ATTEMPTS) {
      const until = Date.now() + DESK_COOLDOWN_MS;
      setLockoutUntil(until);
      try {
        window.sessionStorage.setItem(DESK_LOCKOUT_KEY, String(until));
      } catch {
        // Ignore
      }
      toast.error('Too many attempts. Locked for 60 seconds.');
    } else {
      const remainingAttempts = DESK_MAX_ATTEMPTS - nextAttempts;
      toast.error(
        `Incorrect PIN (${remainingAttempts} ${remainingAttempts === 1 ? 'attempt' : 'attempts'} left)`
      );
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    try {
      window.sessionStorage.removeItem(DESK_SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const handleClearWeek = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      toast.info('Click again to confirm clearing all stored requests.');
      return;
    }
    await appointmentAdapter.clear();
    setRecords([]);
    setConfirmClear(false);
    toast.success('Appointments cleared');
  };

  if (!mounted) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center p-6">
        <p className="font-mono text-xs uppercase tracking-widest text-ink/60">
          Loading desk…
        </p>
      </main>
    );
  }

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center p-4">
        <motion.div
          key={shakeTick}
          animate={
            shakeTick > 0 && !prefersReduced
              ? { x: [0, -10, 10, -8, 8, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.35 }}
          className="w-full max-w-sm bg-white border-[1.5px] border-botanical-dark rounded-[24px] p-7 shadow-[5px_5px_0px_#0B4F4A] space-y-6"
        >
          <div className="text-center space-y-2.5">
            <span className="mx-auto w-12 h-12 rounded-2xl bg-botanical text-ivory flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </span>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-vermilion font-semibold">
              INTERNAL ACCESS
            </p>
            <h1 className="font-display text-2xl font-semibold text-ink tracking-tight">
              Mohini Clinic Desk
            </h1>
            <p className="text-sm text-ink/70">
              Enter 4-digit clinic PIN to view requests.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label htmlFor="desk-pin-input" className="sr-only">
                4-digit PIN
              </label>
              <input
                id="desk-pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                autoFocus
                disabled={cooldownLeftSec > 0}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                data-testid="desk-pin-input"
                className="w-full min-h-[54px] text-center font-mono text-2xl tracking-[0.5em] rounded-2xl border-[1.5px] border-ink/25 bg-paper text-ink focus:outline-none focus:border-ink disabled:opacity-60"
              />
            </div>

            {cooldownLeftSec > 0 && (
              <p
                role="alert"
                data-testid="desk-cooldown-msg"
                className="font-mono text-xs font-semibold text-center text-ink bg-vermilion/15 border-[1.5px] border-vermilion rounded-xl py-2 px-3"
              >
                Too many wrong attempts. Try again in {cooldownLeftSec}s.
              </p>
            )}

            <button
              type="submit"
              disabled={cooldownLeftSec > 0 || pin.length < 4}
              data-testid="desk-unlock-btn"
              className="w-full min-h-[50px] rounded-2xl bg-botanical text-ivory font-mono text-xs uppercase tracking-wider font-semibold tactile-btn disabled:bg-ink/20 disabled:text-ink/55 disabled:border-ink/20 disabled:shadow-none"
            >
              Unlock Desk
            </button>
          </form>

          <div className="text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/70 hover:text-ink"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Clinic Site
            </Link>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper px-4 sm:px-6 py-8">
      <div className="max-w-5xl mx-auto space-y-4">
        <header className="bento-tile bg-white p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Public Site
              </Link>
              <Link
                href="/doctor"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-vermilion hover:underline"
              >
                Open Full Doctor Dashboard →
              </Link>
            </div>
            <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
              Appointment Requests
            </h1>
            <p className="font-mono text-xs text-ink/60 uppercase tracking-wider">
              {records.length} {records.length === 1 ? 'RECORD' : 'RECORDS'} • LOCALSTORAGE ADAPTER
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearWeek}
              disabled={records.length === 0}
              className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider font-semibold tactile-btn disabled:opacity-40 disabled:shadow-none ${
                confirmClear
                  ? 'bg-vermilion text-ivory'
                  : 'bg-white text-ink'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              {confirmClear ? 'Confirm Clear' : 'Clear Week'}
            </button>

            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-botanical text-ivory text-xs font-mono uppercase tracking-wider font-semibold tactile-btn"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Lock
            </button>
          </div>
        </header>

        {records.length === 0 ? (
          <div className="bento-tile bg-white p-10 text-center space-y-2">
            <Calendar className="w-8 h-8 text-ink/35 mx-auto" aria-hidden="true" />
            <p className="font-display text-xl font-semibold text-ink">
              No requests saved yet
            </p>
            <p className="text-sm text-ink/65">
              Booking requests submitted on this device will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="bento-tile bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-ink/15 bg-paper font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/65">
                    <th className="py-3.5 px-4">Ref</th>
                    <th className="py-3.5 px-4">Patient</th>
                    <th className="py-3.5 px-4">Date & Session</th>
                    <th className="py-3.5 px-4">Care / Symptoms</th>
                    <th className="py-3.5 px-4">Logged</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10 text-sm">
                  {records.map((rec) => (
                    <tr key={rec.id} className="hover:bg-paper/60">
                      <td className="py-3.5 px-4 font-mono font-semibold text-vermilion whitespace-nowrap">
                        {rec.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-ink">{rec.name}</p>
                        {rec.age && (
                          <p className="font-mono text-xs text-ink/60">Age: {rec.age}</p>
                        )}
                        {rec.notes && (
                          <p className="text-xs text-ink/70 mt-0.5 max-w-xs">
                            {rec.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-mono font-medium text-ink tabular-nums">
                          {formatDateDisplay(rec.dateISO)}
                        </p>
                        <p className="text-xs text-ink/65">
                          {rec.session === 'morning'
                            ? 'Morning (10:00 – 14:00)'
                            : 'Evening (18:00 – 19:00)'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        {rec.symptoms.length === 0 ? (
                          <span className="text-ink/50 text-xs">General</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {rec.symptoms.map((sym) => (
                              <span
                                key={sym}
                                className="px-2 py-0.5 rounded-full bg-botanical-mint border border-ink/10 text-ink text-xs font-medium"
                              >
                                {SYMPTOM_LABELS[sym]?.en ?? sym}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-ink/60 whitespace-nowrap tabular-nums">
                        {new Date(rec.createdAtISO).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
