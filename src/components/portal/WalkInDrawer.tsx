'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  Loader2,
  UserCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { SYMPTOM_LABELS } from '@/lib/booking';
import { compressParchaImage, type CompressedImage } from '@/lib/image-compress';
import { getIstDateISO, getIstNow } from '@/lib/ist-time';
import { normalizeIndianPhone } from '@/lib/phone';
import type { SymptomChipId } from '@/types';
import type {
  FamilyMember,
  FamilyRelation,
  PhoneLookupResult,
  PortalAppointment,
} from '@/types/portal';

const QUICK_SYMPTOMS: readonly SymptomChipId[] = [
  'womens_health',
  'child_health',
  'general_medicine',
  'ayurvedic_care',
  'fever',
  'bp_sugar',
  'other',
];

interface WalkInDrawerProps {
  open: boolean;
  defaultFee: number;
  onClose: () => void;
  onCreated: (appt: PortalAppointment) => void;
}

export function WalkInDrawer({
  open,
  defaultFee,
  onClose,
  onCreated,
}: WalkInDrawerProps) {
  const [phone, setPhone] = useState('');
  const [lookup, setLookup] = useState<PhoneLookupResult | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [selectedFamily, setSelectedFamily] = useState<FamilyMember | null>(null);
  const [patientName, setPatientName] = useState('');
  const [relation, setRelation] = useState<FamilyRelation>('SELF');
  const [age, setAge] = useState('');
  const [symptoms, setSymptoms] = useState<SymptomChipId[]>(['general_medicine']);
  const [doctorNotes, setDoctorNotes] = useState('');
  const [fee, setFee] = useState(String(defaultFee));
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'UPI' | 'UNPAID'>('CASH');
  const [followUpDate, setFollowUpDate] = useState('');
  const [parcha, setParcha] = useState<CompressedImage | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setFee(String(defaultFee));
    }
  }, [open, defaultFee]);

  useEffect(() => {
    const norm = normalizeIndianPhone(phone);
    if (norm.length !== 10) {
      setLookup(null);
      return;
    }
    let cancelled = false;
    setLookingUp(true);
    fetch(`/api/doctor/lookup?phone=${encodeURIComponent(norm)}`, {
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then((d: PhoneLookupResult & { success?: boolean }) => {
        if (cancelled) return;
        setLookup(d);
        if (d.found && d.familyMembers.length > 0 && !patientName) {
          const first =
            d.familyMembers.find((f) => f.relation === 'SELF') ??
            d.familyMembers[0];
          setSelectedFamily(first);
          setPatientName(first.name);
          setRelation(first.relation);
          setAge(first.age || '');
        } else if (d.found && d.primaryName && !patientName) {
          setPatientName(d.primaryName);
        }
      })
      .finally(() => {
        if (!cancelled) setLookingUp(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone]);

  if (!open) return null;

  const setFollowUpDays = (days: number | null) => {
    if (days === null) {
      setFollowUpDate('');
      return;
    }
    setFollowUpDate(getIstDateISO(days, getIstNow()));
  };

  const handleParchaFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCompressing(true);
    try {
      const comp = await compressParchaImage(file, 1200, 0.68);
      setParcha(comp);
      toast.success(`Parcha ready (${comp.sizeKb} KB)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Compression failed');
    } finally {
      setCompressing(false);
    }
  };

  const resetForm = () => {
    setPhone('');
    setLookup(null);
    setSelectedFamily(null);
    setPatientName('');
    setRelation('SELF');
    setAge('');
    setSymptoms(['general_medicine']);
    setDoctorNotes('');
    setFee(String(defaultFee));
    setPaymentMode('CASH');
    setFollowUpDate('');
    setParcha(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericFee = Number.parseInt(fee, 10);
    if (!Number.isFinite(numericFee) || numericFee < 0) {
      toast.error('Enter a valid fee amount.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/doctor/walkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          patientName,
          familyMemberId: selectedFamily?.id,
          familyRelation: relation,
          age: age || undefined,
          symptoms,
          doctorNotes: doctorNotes || undefined,
          fee: numericFee,
          paymentMode,
          followUpDate: followUpDate || undefined,
        }),
      });
      const data = (await res.json()) as {
        success: boolean;
        appointment?: PortalAppointment;
        error?: string;
      };
      if (!res.ok || !data.success || !data.appointment) {
        toast.error(data.error || 'Could not log walk-in.');
        return;
      }

      let finalAppt = data.appointment;
      if (parcha) {
        const pRes = await fetch(`/api/appointments/${finalAppt.id}/parcha`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            label: `Walk-in Parcha (${parcha.sizeKb} KB)`,
            mimeType: parcha.mimeType,
            dataUrl: parcha.dataUrl,
            sizeKb: parcha.sizeKb,
          }),
        });
        if (pRes.ok) {
          finalAppt = { ...finalAppt, parchaCount: 1 };
        }
      }

      onCreated(finalAppt);
      toast.success(
        `Walk-in saved (${finalAppt.refId}) • ${paymentMode === 'UNPAID' ? 'Unpaid' : `₹${numericFee} ${paymentMode}`}`
      );
      resetForm();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Log walk-in patient"
        className="relative w-full md:max-w-xl max-h-[92vh] flex flex-col overflow-hidden rounded-t-[24px] md:rounded-[24px] bg-paper border-[1.5px] border-botanical-dark shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-ink/15 bg-white shrink-0">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-vermilion">
              10-SECOND REGISTER
            </p>
            <h2 className="font-display text-2xl font-semibold text-ink">
              + Walk-in Patient
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close walk-in modal"
            className="w-9 h-9 rounded-full bg-paper border border-ink/15 flex items-center justify-center text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-4">
          {/* 1. Phone + Instant Lookup */}
          <div className="space-y-2">
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
              10-Digit Mobile Number *
            </label>
            <div className="relative">
              <input
                type="tel"
                inputMode="numeric"
                required
                autoFocus
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setSelectedFamily(null);
                }}
                placeholder="9876543210"
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-white border-[1.5px] border-ink/20 font-mono text-base text-ink focus:outline-none focus:border-botanical"
              />
              {lookingUp && (
                <Loader2 className="w-4 h-4 animate-spin text-botanical absolute right-3 top-3.5" />
              )}
            </div>

            {lookup?.found && (
              <div className="rounded-xl bg-botanical-mint border border-botanical/25 p-3 space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-botanical-dark">
                  <UserCheck className="w-4 h-4" />
                  Returning • {lookup.priorVisits} prior{' '}
                  {lookup.priorVisits === 1 ? 'visit' : 'visits'}
                </p>

                {lookup.familyMembers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {lookup.familyMembers.map((fm) => (
                      <button
                        key={fm.id}
                        type="button"
                        onClick={() => {
                          setSelectedFamily(fm);
                          setPatientName(fm.name);
                          setRelation(fm.relation);
                          setAge(fm.age || '');
                        }}
                        className={`px-2.5 py-1 rounded-full border text-xs font-semibold ${
                          selectedFamily?.id === fm.id
                            ? 'bg-botanical text-ivory border-botanical'
                            : 'bg-white text-ink border-ink/15'
                        }`}
                      >
                        {fm.name} ({fm.relation})
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFamily(null);
                        setPatientName('');
                        setRelation('CHILD');
                        setAge('');
                      }}
                      className="px-2.5 py-1 rounded-full border border-dashed border-botanical text-botanical-dark text-xs font-semibold"
                    >
                      + New Member
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Patient Name / Age / Relation */}
          <div className="grid grid-cols-12 gap-2.5">
            <div className="col-span-6">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1">
                Name *
              </label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Sunita Devi"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border-[1.5px] border-ink/15 text-sm"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1">
                Age
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="34"
                className="w-full min-h-[44px] px-2 rounded-xl bg-white border-[1.5px] border-ink/15 font-mono text-sm"
              />
            </div>
            <div className="col-span-4">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65 mb-1">
                Relation
              </label>
              <select
                value={relation}
                onChange={(e) => setRelation(e.target.value as FamilyRelation)}
                className="w-full min-h-[44px] px-2 rounded-xl bg-white border-[1.5px] border-ink/15 text-xs font-semibold"
              >
                <option value="SELF">Self</option>
                <option value="CHILD">Child</option>
                <option value="SPOUSE">Spouse</option>
                <option value="PARENT">Parent</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          {/* 3. Symptom Chips */}
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
              Care / Symptoms
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SYMPTOMS.map((id) => {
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
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${
                      active
                        ? 'bg-botanical text-ivory border-botanical'
                        : 'bg-white text-ink/80 border-ink/15'
                    }`}
                  >
                    {SYMPTOM_LABELS[id].en.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Fee + Payment Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
                Fee (₹)
              </label>
              <input
                type="number"
                min={0}
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl bg-white border-[1.5px] border-ink/15 font-mono text-sm font-semibold"
              />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setFee(String(defaultFee))}
                  className="px-2 py-0.5 rounded-md bg-white border border-ink/15 font-mono text-[10px] font-semibold"
                >
                  ₹{defaultFee}
                </button>
                <button
                  type="button"
                  onClick={() => setFee('100')}
                  className="px-2 py-0.5 rounded-md bg-white border border-ink/15 font-mono text-[10px] font-semibold"
                >
                  ₹100
                </button>
                <button
                  type="button"
                  onClick={() => setFee('0')}
                  className="px-2 py-0.5 rounded-md bg-white border border-ink/15 font-mono text-[10px] font-semibold"
                >
                  ₹0 Follow-up
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
                Payment Mode
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['CASH', 'UPI', 'UNPAID'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMode(m)}
                    className={`min-h-[42px] rounded-xl border-[1.5px] font-mono text-[11px] font-semibold transition-colors ${
                      paymentMode === m
                        ? m === 'UNPAID'
                          ? 'bg-vermilion text-ivory border-vermilion'
                          : 'bg-botanical text-ivory border-botanical'
                        : 'bg-white text-ink border-ink/15'
                    }`}
                  >
                    {m === 'UPI' ? 'UPI' : m === 'CASH' ? 'Cash' : 'Unpaid'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Next Follow-up Quick Pills */}
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
              Next Follow-up (Optional)
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: 'None', days: null },
                { label: '3 Days', days: 3 },
                { label: '7 Days', days: 7 },
                { label: '15 Days', days: 15 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setFollowUpDays(opt.days)}
                  className="px-2.5 py-1 rounded-full bg-white border border-ink/15 text-[11px] font-semibold hover:border-botanical"
                >
                  {opt.label}
                </button>
              ))}
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="min-h-[32px] px-2 rounded-lg bg-white border border-ink/15 font-mono text-[11px]"
              />
            </div>
          </div>

          {/* 6. Note + Optional Parcha Camera Upload */}
          <div className="grid grid-cols-1 gap-2.5">
            <textarea
              rows={2}
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              placeholder="Short clinical note (optional)…"
              className="w-full px-3 py-2 rounded-xl bg-white border-[1.5px] border-ink/15 text-sm resize-none"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-botanical-mint border border-botanical/30 text-botanical-dark text-xs font-semibold">
                {compressing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
                <span>
                  {parcha
                    ? `Parcha attached (${parcha.sizeKb} KB)`
                    : 'Attach Parcha / Report'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleParchaFile}
                  className="sr-only"
                />
              </label>
              {parcha && (
                <button
                  type="button"
                  onClick={() => setParcha(null)}
                  className="text-xs text-vermilion font-semibold"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[50px] rounded-2xl bg-botanical text-ivory font-semibold text-sm tactile-btn disabled:opacity-55"
          >
            {submitting
              ? 'Saving…'
              : `Save Walk-in (${paymentMode === 'UNPAID' ? 'Unpaid' : `₹${fee} ${paymentMode}`})`}
          </button>
        </form>
      </div>
    </div>
  );
}
