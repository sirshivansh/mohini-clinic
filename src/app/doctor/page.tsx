'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  IndianRupee,
  Loader2,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { AnalyticsBar } from '@/components/portal/AnalyticsBar';
import { PatientDrawer } from '@/components/portal/PatientDrawer';
import { PortalHeader } from '@/components/portal/PortalHeader';
import { PaymentBadge, StatusBadge } from '@/components/portal/StatusBadge';
import { formatDateDisplay, getIstNow } from '@/lib/ist-time';
import type { AppointmentStatus, PortalAppointment, PublicUser } from '@/types/portal';

const FILTERS: readonly ('ALL' | AppointmentStatus)[] = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
];

export default function DoctorDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [storageMode, setStorageMode] = useState<'mongodb' | 'offline'>('offline');
  const [appointments, setAppointments] = useState<PortalAppointment[]>([]);
  const [feeInput, setFeeInput] = useState('300');
  const [savingFee, setSavingFee] = useState(false);
  const [filter, setFilter] = useState<'ALL' | AppointmentStatus>('ALL');
  const [selected, setSelected] = useState<PortalAppointment | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meData = (await meRes.json()) as {
        authenticated: boolean;
        user: PublicUser | null;
        storageMode: 'mongodb' | 'offline';
        consultationFee: number;
      };

      if (!meData.authenticated || !meData.user) {
        router.replace('/login');
        return;
      }

      if (meData.user.role !== 'doctor') {
        router.replace('/patient');
        return;
      }

      setUser(meData.user);
      setStorageMode(meData.storageMode);
      setFeeInput(String(meData.consultationFee));

      const apptRes = await fetch('/api/appointments', { cache: 'no-store' });
      const apptData = (await apptRes.json()) as {
        success: boolean;
        appointments?: PortalAppointment[];
      };
      if (apptData.success && Array.isArray(apptData.appointments)) {
        setAppointments(apptData.appointments);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveFee = async () => {
    const val = Number.parseInt(feeInput, 10);
    if (!Number.isFinite(val) || val < 0) {
      toast.error('Enter a valid amount');
      return;
    }
    setSavingFee(true);
    try {
      const res = await fetch('/api/doctor/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consultationFee: val }),
      });
      const data = (await res.json()) as {
        success: boolean;
        consultationFee?: number;
        error?: string;
      };
      if (res.ok && data.success) {
        toast.success(`Consultation fee updated to ₹${data.consultationFee}`);
      } else {
        toast.error(data.error || 'Could not update fee.');
      }
    } finally {
      setSavingFee(false);
    }
  };

  const todayISO = useMemo(() => getIstNow().dateISO, []);

  const grouped = useMemo(() => {
    const filtered =
      filter === 'ALL'
        ? appointments
        : appointments.filter((a) => a.status === filter);
    const map = new Map<string, PortalAppointment[]>();
    for (const appt of filtered) {
      const arr = map.get(appt.dateISO) ?? [];
      arr.push(appt);
      map.set(appt.dateISO, arr);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [appointments, filter]);

  if (loading) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-botanical" />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-paper pb-12">
      <PortalHeader
        user={user}
        subtitle="Doctor Schedule Dashboard"
        storageMode={storageMode}
      />

      <main className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-4 space-y-4">
        {/* Top Greeting + Fee Editor */}
        <div className="bento-tile bg-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-vermilion">
              DOCTOR DASHBOARD
            </p>
            <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
              Dr. Sangita Mishra
            </h1>
            <p className="text-sm text-ink/70 mt-0.5">
              Tap any appointment card to open patient details, save advice, or start a video consult.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-2xl bg-paper border-[1.5px] border-ink/15 px-3 py-1.5">
              <IndianRupee className="w-4 h-4 text-botanical shrink-0" />
              <input
                type="number"
                min={0}
                max={10000}
                value={feeInput}
                onChange={(e) => setFeeInput(e.target.value)}
                aria-label="Consultation fee"
                className="w-20 bg-transparent font-mono text-sm font-semibold text-ink focus:outline-none"
              />
              <button
                type="button"
                disabled={savingFee}
                onClick={handleSaveFee}
                className="px-3 py-1.5 rounded-xl bg-botanical text-ivory text-[11px] font-mono uppercase tracking-wider font-semibold"
              >
                {savingFee ? '…' : 'Set Fee'}
              </button>
            </div>
            <Link
              href="/desk"
              className="inline-flex items-center min-h-[40px] px-3.5 rounded-2xl bg-botanical-mint border border-botanical/20 font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical-dark"
            >
              Local Desk
            </Link>
          </div>
        </div>

        {/* Analytics Strip */}
        <AnalyticsBar appointments={appointments} />

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full border-[1.5px] font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                filter === f
                  ? 'bg-botanical text-ivory border-botanical'
                  : 'bg-white text-ink/75 border-ink/15 hover:border-botanical'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Date-Grouped Appointment Timeline */}
        {grouped.length === 0 ? (
          <div className="bento-tile bg-white p-10 text-center space-y-2">
            <p className="font-display text-xl font-semibold text-ink">
              No appointments match this filter
            </p>
            <p className="text-sm text-ink/65">
              Switch back to ALL or wait for new patient bookings.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {grouped.map(([dateISO, items]) => (
              <section key={dateISO} className="space-y-2.5">
                <div className="flex items-center gap-2.5 px-1">
                  <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                    {formatDateDisplay(dateISO)}
                  </h2>
                  {dateISO === todayISO && (
                    <span className="px-2 py-0.5 rounded-full bg-vermilion text-ivory font-mono text-[10px] font-semibold uppercase tracking-wider">
                      Today
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-ink/50">
                    ({items.length})
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {items.map((appt) => (
                    <button
                      key={appt.id}
                      type="button"
                      onClick={() => setSelected(appt)}
                      className="text-left bento-tile bg-white p-4 sm:p-5 tactile-btn flex items-center justify-between gap-4 w-full"
                    >
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-semibold text-vermilion">
                            {appt.refId}
                          </span>
                          <StatusBadge status={appt.status} />
                          <PaymentBadge status={appt.paymentStatus} />
                        </div>
                        <div>
                          <p className="font-display text-xl font-semibold text-ink truncate">
                            {appt.patientName}
                            {appt.age ? (
                              <span className="font-sans text-xs font-normal text-ink/60 ml-2">
                                {appt.age}y
                              </span>
                            ) : null}
                          </p>
                          <p className="font-mono text-[11px] text-ink/65 mt-0.5 flex items-center gap-1.5">
                            {appt.consultationType === 'ONLINE_VIDEO' && (
                              <Video className="w-3.5 h-3.5 text-botanical shrink-0" />
                            )}
                            <span>
                              {appt.session === 'morning'
                                ? 'Morning 10:00–14:00'
                                : 'Evening 18:00–19:00'}
                            </span>
                            <span>• ₹{appt.fee}</span>
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-ink/40 shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <PatientDrawer
        appointment={selected}
        onClose={() => setSelected(null)}
        onUpdated={(updated) => {
          setAppointments((prev) =>
            prev.map((a) => (a.id === updated.id ? updated : a))
          );
          setSelected(updated);
        }}
      />
    </div>
  );
}
