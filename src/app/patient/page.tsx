'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CalendarPlus,
  FileImage,
  Loader2,
  MessageSquare,
  Plus,
  Stethoscope,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { ParchaSection } from '@/components/portal/ParchaSection';
import { PortalHeader } from '@/components/portal/PortalHeader';
import { PaymentBadge, StatusBadge } from '@/components/portal/StatusBadge';
import { UpiPaymentPanel } from '@/components/portal/UpiPaymentPanel';
import { SYMPTOM_LABELS } from '@/lib/booking';
import {
  formatDateDisplay,
  getIstDateISO,
  getIstNow,
  isSessionPastToday,
  isSundayDate,
} from '@/lib/ist-time';
import type { IstParts, SessionKey, SymptomChipId } from '@/types';
import type {
  ConsultationType,
  FamilyMember,
  FamilyRelation,
  PortalAppointment,
  PublicUser,
} from '@/types/portal';

const CARE_CHIPS: readonly SymptomChipId[] = [
  'womens_health',
  'child_health',
  'general_medicine',
  'ayurvedic_care',
  'fever',
  'stomach',
  'bp_sugar',
  'skin',
];

export default function PatientPortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [linkPhoneInput, setLinkPhoneInput] = useState('');
  const [linkingPhone, setLinkingPhone] = useState(false);
  const [storageMode, setStorageMode] = useState<'mongodb' | 'offline'>('offline');
  const [fee, setFee] = useState(300);
  const [appointments, setAppointments] = useState<PortalAppointment[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRel, setNewMemberRel] = useState<FamilyRelation>('CHILD');
  const [newMemberAge, setNewMemberAge] = useState('');
  const [expandedParchaId, setExpandedParchaId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [istNow, setIstNow] = useState<IstParts | null>(null);
  const [todayISO, setTodayISO] = useState('');
  const [patientName, setPatientName] = useState('');
  const [age, setAge] = useState('');
  const [dateISO, setDateISO] = useState('');
  const [session, setSession] = useState<SessionKey>('morning');
  const [consultationType, setConsultationType] =
    useState<ConsultationType>('IN_CLINIC');
  const [symptoms, setSymptoms] = useState<SymptomChipId[]>(['womens_health']);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

      if (meData.user.role === 'doctor') {
        router.replace('/doctor');
        return;
      }

      setUser(meData.user);
      setStorageMode(meData.storageMode);
      setFee(meData.consultationFee);
      setPatientName((prev) => prev || meData.user!.name);

      const [apptRes, famRes] = await Promise.all([
        fetch('/api/appointments', { cache: 'no-store' }),
        fetch('/api/family', { cache: 'no-store' }),
      ]);
      const apptData = (await apptRes.json()) as {
        success: boolean;
        appointments?: PortalAppointment[];
      };
      if (apptData.success && Array.isArray(apptData.appointments)) {
        setAppointments(apptData.appointments);
      }

      const famData = (await famRes.json()) as {
        success: boolean;
        members?: FamilyMember[];
      };
      if (famData.success && Array.isArray(famData.members)) {
        setFamilyMembers(famData.members);
        if (famData.members.length > 0) {
          const self =
            famData.members.find((m) => m.relation === 'SELF') ??
            famData.members[0];
          setSelectedMemberId(self.id);
          setPatientName(self.name);
          if (self.age) setAge(self.age);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const now = getIstNow();
    const today = getIstDateISO(0, now);
    const tomorrow = getIstDateISO(1, now);
    const nextValid = isSundayDate(tomorrow) ? getIstDateISO(2, now) : tomorrow;

    setIstNow(now);
    setTodayISO(today);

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
      setDateISO(nextValid);
      setSession('morning');
    }

    loadData();
  }, [loadData]);

  const isSunday = Boolean(dateISO) && isSundayDate(dateISO);
  const morningPast =
    istNow !== null && Boolean(dateISO) && isSessionPastToday(dateISO, 'morning', istNow);
  const eveningPast =
    istNow !== null && Boolean(dateISO) && isSessionPastToday(dateISO, 'evening', istNow);
  const selectedSessionPast =
    session === 'morning' ? morningPast : eveningPast;

  const selectFamily = (m: FamilyMember) => {
    setSelectedMemberId(m.id);
    setPatientName(m.name);
    setAge(m.age || '');
  };

  const handleAddFamily = async () => {
    if (!newMemberName.trim()) {
      toast.error('Enter family member name');
      return;
    }
    const res = await fetch('/api/family', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newMemberName.trim(),
        relation: newMemberRel,
        age: newMemberAge.trim() || undefined,
      }),
    });
    const data = (await res.json()) as {
      success: boolean;
      member?: FamilyMember;
      error?: string;
    };
    if (res.ok && data.success && data.member) {
      setFamilyMembers((prev) => [...prev, data.member!]);
      selectFamily(data.member);
      setNewMemberName('');
      setNewMemberAge('');
      setShowAddMember(false);
      toast.success(`Added ${data.member.name}`);
    } else {
      toast.error(data.error || 'Could not add member.');
    }
  };

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    if (isSunday || selectedSessionPast) return;

    const chosenMember = familyMembers.find((m) => m.id === selectedMemberId);
    setSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName,
          patientPhone: user?.phone || user?.phoneNormalized,
          familyMemberId: chosenMember?.id,
          familyMemberName: chosenMember?.name,
          familyRelation: chosenMember?.relation,
          age,
          dateISO,
          session,
          consultationType,
          symptoms,
          notes,
        }),
      });
      const data = (await res.json()) as {
        success: boolean;
        appointment?: PortalAppointment;
        error?: string;
      };
      if (!res.ok || !data.success || !data.appointment) {
        toast.error(data.error || 'Could not book appointment.');
        return;
      }

      setAppointments((prev) => [data.appointment!, ...prev]);
      setNotes('');
      toast.success(`Booked! Ref: ${data.appointment.refId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLinkPhone = async (e: FormEvent) => {
    e.preventDefault();
    setLinkingPhone(true);
    try {
      const res = await fetch('/api/auth/link-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: linkPhoneInput }),
      });
      const data = (await res.json()) as {
        success: boolean;
        user?: PublicUser;
        error?: string;
      };
      if (!res.ok || !data.success || !data.user) {
        toast.error(data.error || 'Could not link mobile number.');
        return;
      }
      setUser(data.user);
      setLinkPhoneInput('');
      toast.success('Mobile number linked! Loading your past visits…');
      await loadData();
    } finally {
      setLinkingPhone(false);
    }
  };

  const handleCancel = async (id: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CANCELLED' }),
    });
    const data = (await res.json()) as {
      success: boolean;
      appointment?: PortalAppointment;
      error?: string;
    };
    if (res.ok && data.success && data.appointment) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? data.appointment! : a))
      );
      toast.success('Appointment cancelled');
    } else {
      toast.error(data.error || 'Could not cancel.');
    }
  };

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
        subtitle="Patient & Family Portal"
        storageMode={storageMode}
      />

      <main className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-5">
          <div className="bento-tile bg-white p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-ink/15">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-vermilion">
                  BOOK APPOINTMENT
                </p>
                <h1 className="font-display text-2xl font-semibold text-ink">
                  Schedule a Visit
                </h1>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-botanical-mint border border-botanical/20 font-mono text-xs font-semibold text-botanical-dark whitespace-nowrap">
                Fee: ₹{fee}
              </span>
            </div>

            <form onSubmit={handleBook} className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
                    <Users className="w-3.5 h-3.5 text-botanical" />
                    Who is this visit for?
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddMember((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-botanical hover:underline"
                  >
                    <Plus className="w-3 h-3" />
                    Add Member
                  </button>
                </div>

                {familyMembers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {familyMembers.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => selectFamily(m)}
                        className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
                          selectedMemberId === m.id
                            ? 'bg-botanical text-ivory border-botanical'
                            : 'bg-paper text-ink border-ink/15'
                        }`}
                      >
                        {m.name}
                        <span className="opacity-70 ml-1 text-[10px]">
                          ({m.relation})
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {showAddMember && (
                  <div className="rounded-xl bg-paper border border-ink/15 p-3 space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={newMemberName}
                        onChange={(e) => setNewMemberName(e.target.value)}
                        placeholder="Member name"
                        className="col-span-2 min-h-[38px] px-2.5 rounded-lg bg-white border border-ink/15 text-xs"
                      />
                      <input
                        type="number"
                        value={newMemberAge}
                        onChange={(e) => setNewMemberAge(e.target.value)}
                        placeholder="Age"
                        className="min-h-[38px] px-2.5 rounded-lg bg-white border border-ink/15 text-xs font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={newMemberRel}
                        onChange={(e) => setNewMemberRel(e.target.value as FamilyRelation)}
                        className="flex-1 min-h-[38px] px-2.5 rounded-lg bg-white border border-ink/15 text-xs font-semibold"
                      >
                        <option value="CHILD">Child</option>
                        <option value="SPOUSE">Spouse</option>
                        <option value="PARENT">Parent</option>
                        <option value="OTHER">Other</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleAddFamily}
                        className="min-h-[38px] px-3 rounded-lg bg-botanical text-ivory text-xs font-semibold"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConsultationType('IN_CLINIC')}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border-[1.5px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    consultationType === 'IN_CLINIC'
                      ? 'bg-botanical text-ivory border-botanical'
                      : 'bg-paper text-ink border-ink/15'
                  }`}
                >
                  <Stethoscope className="w-4 h-4 shrink-0" />
                  In-Clinic OPD
                </button>
                <button
                  type="button"
                  onClick={() => setConsultationType('ONLINE_VIDEO')}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border-[1.5px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    consultationType === 'ONLINE_VIDEO'
                      ? 'bg-botanical text-ivory border-botanical'
                      : 'bg-paper text-ink border-ink/15'
                  }`}
                >
                  <Video className="w-4 h-4 shrink-0" />
                  Online Video
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1">
                    Patient Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-paper border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="32"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-paper border-[1.5px] border-ink/15 font-mono text-sm text-ink focus:outline-none focus:border-botanical"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={todayISO || undefined}
                    value={dateISO}
                    onChange={(e) => {
                      const nextDate = e.target.value;
                      setDateISO(nextDate);
                      if (
                        istNow &&
                        isSessionPastToday(nextDate, session, istNow) &&
                        !isSessionPastToday(nextDate, 'evening', istNow)
                      ) {
                        setSession('evening');
                      }
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-paper border-[1.5px] border-ink/15 font-mono text-xs text-ink focus:outline-none focus:border-botanical"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1">
                    Session *
                  </label>
                  <select
                    value={session}
                    onChange={(e) => setSession(e.target.value as SessionKey)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-paper border-[1.5px] border-ink/15 text-xs font-semibold text-ink focus:outline-none focus:border-botanical"
                  >
                    <option value="morning" disabled={morningPast}>
                      Morning (10–2){morningPast ? ' — Passed' : ''}
                    </option>
                    <option value="evening" disabled={eveningPast}>
                      Evening (6–7){eveningPast ? ' — Passed' : ''}
                    </option>
                  </select>
                </div>
              </div>

              {(isSunday || selectedSessionPast) && (
                <div className="flex items-start gap-2 rounded-xl bg-vermilion/10 border border-vermilion px-3 py-2 text-xs font-medium text-ink">
                  <AlertCircle className="w-4 h-4 text-vermilion shrink-0 mt-0.5" />
                  {isSunday
                    ? 'Clinic is closed on Sundays — please choose Monday to Saturday.'
                    : 'Selected session has already started today in IST — please pick a future session or tomorrow.'}
                </div>
              )}

              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1.5">
                  Care Area / Symptoms
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CARE_CHIPS.map((id) => {
                    const active = symptoms.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          setSymptoms((prev) =>
                            prev.includes(id)
                              ? prev.filter((item) => item !== id)
                              : [...prev, id]
                          )
                        }
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-colors ${
                          active
                            ? 'bg-botanical text-ivory border-botanical'
                            : 'bg-paper text-ink/80 border-ink/15'
                        }`}
                      >
                        {SYMPTOM_LABELS[id].en.split(' (')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share symptoms or questions…"
                  className="w-full px-3 py-2 rounded-xl bg-paper border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSunday || selectedSessionPast || submitting}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] rounded-2xl bg-botanical text-ivory font-semibold text-sm tactile-btn disabled:opacity-50 disabled:shadow-none"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CalendarPlus className="w-4 h-4" />
                )}
                <span>Book Appointment</span>
              </button>
            </form>
          </div>
        </section>

        <section className="lg:col-span-7 space-y-3.5">
          <div className="bento-tile bg-botanical-mint p-5 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-botanical">
                VISIT HISTORY & APPOINTMENTS
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Welcome, {user?.name}
              </h2>
              {user?.phoneNormalized && (
                <p className="font-mono text-[11px] text-botanical-dark mt-0.5">
                  ID: +91 {user.phoneNormalized.slice(0, 5)} {user.phoneNormalized.slice(5)}
                </p>
              )}
            </div>
            <span className="font-display text-3xl font-semibold text-botanical tabular-nums">
              {appointments.filter((a) => a.status !== 'CANCELLED').length}
            </span>
          </div>

          {user && !user.phoneNormalized && (
            <form
              onSubmit={handleLinkPhone}
              className="bento-tile bg-amber-50 border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-amber-950">
                  Link your 10-digit mobile number
                </p>
                <p className="text-[11px] text-amber-900/80">
                  Automatically pulls past walk-in visits & digital parchas.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="tel"
                  required
                  inputMode="numeric"
                  value={linkPhoneInput}
                  onChange={(e) => setLinkPhoneInput(e.target.value)}
                  placeholder="9876543210"
                  className="w-36 min-h-[38px] px-3 rounded-xl bg-white border border-amber-300 font-mono text-xs text-ink"
                />
                <button
                  type="submit"
                  disabled={linkingPhone}
                  className="min-h-[38px] px-3.5 rounded-xl bg-botanical text-ivory text-xs font-semibold"
                >
                  {linkingPhone ? '…' : 'Link'}
                </button>
              </div>
            </form>
          )}

          {appointments.length === 0 ? (
            <div className="bento-tile bg-white p-10 text-center space-y-2">
              <p className="font-display text-xl font-semibold text-ink">
                No visits yet
              </p>
              <p className="text-sm text-ink/65">
                Book your first OPD or online video consultation from the left.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <article
                  key={appt.id}
                  className="bento-tile bg-white p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-vermilion">
                          {appt.refId}
                        </span>
                        {appt.visitNumber && (
                          <span className="px-2 py-0.5 rounded-full bg-botanical text-ivory font-mono text-[10px] font-semibold">
                            Visit #{appt.visitNumber}
                          </span>
                        )}
                        <StatusBadge status={appt.status} />
                        <PaymentBadge status={appt.paymentStatus} />
                        {appt.bookingSource === 'WALK_IN' && (
                          <span className="px-2 py-0.5 rounded-full bg-paper border border-ink/15 font-mono text-[10px] font-semibold text-ink/70">
                            WALK-IN
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        {appt.patientName}
                        {appt.familyRelation && appt.familyRelation !== 'SELF' && (
                          <span className="font-mono text-[11px] text-botanical ml-2">
                            ({appt.familyRelation})
                          </span>
                        )}
                        {appt.age ? (
                          <span className="font-sans text-sm font-normal text-ink/60 ml-2">
                            Age {appt.age}
                          </span>
                        ) : null}
                      </h3>
                    </div>

                    <div className="text-left sm:text-right font-mono text-xs">
                      <p className="font-semibold text-ink tabular-nums">
                        {formatDateDisplay(appt.dateISO)}
                      </p>
                      <p className="text-ink/65">
                        {appt.session === 'morning'
                          ? 'Morning 10:00–14:00'
                          : 'Evening 18:00–19:00'}
                      </p>
                    </div>
                  </div>

                  {appt.symptoms.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {appt.symptoms.map((sym) => (
                        <span
                          key={sym}
                          className="px-2.5 py-0.5 rounded-full bg-botanical-mint border border-botanical/15 text-botanical-dark text-[11px] font-medium"
                        >
                          {SYMPTOM_LABELS[sym]?.en ?? sym}
                        </span>
                      ))}
                    </div>
                  )}

                  {appt.paymentStatus === 'UPI_SUBMITTED' && (
                    <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950">
                      <span className="font-mono font-semibold uppercase tracking-wider block mb-0.5">
                        UPI Verification Pending
                      </span>
                      Sent to{' '}
                      <span className="font-mono font-semibold">
                        sangita1972mishra-1@oksbi
                      </span>
                      {appt.utrNumber ? ` • UTR: ${appt.utrNumber}` : ''}.
                    </div>
                  )}

                  {appt.doctorNotes && (
                    <div className="rounded-xl bg-paper border border-ink/10 p-3 text-xs text-ink/85">
                      <span className="font-mono font-semibold uppercase tracking-wider text-botanical block mb-1">
                        Doctor&apos;s Note
                      </span>
                      {appt.doctorNotes}
                    </div>
                  )}

                  {appt.followUpDate && (
                    <p className="font-mono text-[11px] text-vermilion-dark font-semibold">
                      Next Follow-up: {formatDateDisplay(appt.followUpDate)}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-ink/15">
                    {appt.paymentStatus === 'UNPAID' &&
                      appt.status !== 'CANCELLED' && (
                        <UpiPaymentPanel
                          appointment={appt}
                          onUpdated={(updated) =>
                            setAppointments((prev) =>
                              prev.map((a) => (a.id === updated.id ? updated : a))
                            )
                          }
                        />
                      )}

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedParchaId((cur) =>
                          cur === appt.id ? null : appt.id
                        )
                      }
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-paper border border-ink/15 text-ink text-xs font-semibold hover:border-botanical transition-colors"
                    >
                      <FileImage className="w-3.5 h-3.5 text-botanical" />
                      {expandedParchaId === appt.id
                        ? 'Hide Parcha'
                        : `View Parcha${appt.parchaCount ? ` (${appt.parchaCount})` : ''}`}
                    </button>

                    <Link
                      href={`/meeting/${appt.id}`}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-botanical-mint border border-botanical/25 text-botanical-dark text-xs font-semibold hover:bg-botanical hover:text-ivory transition-colors"
                    >
                      {appt.meetingLink ? (
                        <>
                          <Video className="w-3.5 h-3.5" />
                          Join Video & Chat
                        </>
                      ) : (
                        <>
                          <MessageSquare className="w-3.5 h-3.5" />
                          Open Chat
                        </>
                      )}
                    </Link>

                    {(appt.status === 'PENDING' || appt.status === 'CONFIRMED') && (
                      <button
                        type="button"
                        onClick={() => handleCancel(appt.id)}
                        className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-ink/15 text-vermilion-dark text-xs font-semibold hover:border-vermilion transition-colors ml-auto"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>

                  {expandedParchaId === appt.id && (
                    <div className="pt-3 border-t border-ink/10">
                      <ParchaSection appointmentId={appt.id} canEdit={false} />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
