'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Banknote,
  CheckCircle2,
  MessageCircle,
  Phone,
  QrCode,
  Video,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { SYMPTOM_LABELS } from '@/lib/booking';
import { formatDateDisplay, getIstDateISO, getIstNow } from '@/lib/ist-time';
import { buildWhatsAppLink } from '@/lib/phone';
import type {
  AppointmentStatus,
  PaymentMethod,
  PortalAppointment,
} from '@/types/portal';
import { ParchaSection } from './ParchaSection';
import { PaymentBadge, StatusBadge } from './StatusBadge';

interface PatientDrawerProps {
  appointment: PortalAppointment | null;
  onClose: () => void;
  onUpdated: (updated: PortalAppointment) => void;
}

export function PatientDrawer({
  appointment,
  onClose,
  onUpdated,
}: PatientDrawerProps) {
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setNotes(appointment?.doctorNotes ?? '');
    setFollowUpDate(appointment?.followUpDate ?? '');
  }, [appointment]);

  if (!appointment) return null;

  const update = async (
    payload: Partial<{
      status: AppointmentStatus;
      paymentStatus: PortalAppointment['paymentStatus'];
      paymentMethod: PaymentMethod;
      doctorNotes: string;
      followUpDate: string;
      enableVideo: boolean;
    }>,
    successMsg: string
  ) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/appointments/${appointment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        success: boolean;
        appointment?: PortalAppointment;
        error?: string;
      };
      if (res.ok && data.success && data.appointment) {
        onUpdated(data.appointment);
        toast.success(successMsg);
      } else {
        toast.error(data.error || 'Update failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  const whatsappUrl = buildWhatsAppLink(
    appointment.phoneNormalized || appointment.patientPhone || '',
    `Namaste ${appointment.patientName} ji, this is Mohini Clinic regarding your appointment (${appointment.refId}) on ${formatDateDisplay(appointment.dateISO)}.`
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Patient appointment details"
        className="relative w-full max-w-md bg-paper border-l-[1.5px] border-botanical-dark h-full overflow-y-auto p-5 sm:p-6 flex flex-col gap-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-ink/15">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-mono text-xs font-semibold text-vermilion">
                {appointment.refId}
              </p>
              {appointment.visitNumber && (
                <span className="px-2 py-0.5 rounded-full bg-botanical text-ivory font-mono text-[10px] font-semibold">
                  Visit #{appointment.visitNumber}
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
              {appointment.patientName}
            </h2>
            <p className="text-xs text-ink/65 mt-0.5">
              {appointment.age ? `Age ${appointment.age} • ` : ''}
              {formatDateDisplay(appointment.dateISO)} •{' '}
              {appointment.session === 'morning'
                ? 'Morning 10:00–14:00'
                : 'Evening 18:00–19:00'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-9 h-9 rounded-full bg-white border-[1.5px] border-botanical-dark flex items-center justify-center text-ink shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={appointment.status} />
          <PaymentBadge status={appointment.paymentStatus} />
          {appointment.paymentMethod && (
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-ink/15 font-mono text-[10px] font-semibold text-ink">
              {appointment.paymentMethod}
            </span>
          )}
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-ink/15 font-mono text-[10px] font-semibold text-ink">
            ₹{appointment.fee}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-ink/15 font-mono text-[10px] font-semibold text-ink uppercase">
            {appointment.bookingSource}
          </span>
        </div>

        {appointment.paymentStatus !== 'PAID' &&
          appointment.status !== 'CANCELLED' && (
            <div className="bento-tile bg-botanical-mint/80 p-3.5 space-y-2.5">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-botanical">
                  {appointment.paymentStatus === 'UPI_SUBMITTED'
                    ? 'UPI VERIFICATION PENDING'
                    : appointment.paymentStatus === 'PAY_AT_CLINIC'
                      ? 'COLLECT AT CLINIC'
                      : 'PAYMENT PENDING'}
                </p>
                {appointment.utrNumber ? (
                  <p className="font-mono text-xs font-semibold text-ink truncate">
                    UTR: {appointment.utrNumber}
                  </p>
                ) : (
                  <p className="text-xs text-ink/70">
                    Record exact payment mode for Daily Hisaab (₹{appointment.fee})
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    update(
                      { paymentStatus: 'PAID', paymentMethod: 'CASH' },
                      `Marked ₹${appointment.fee} Paid (Cash)`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1 min-h-[36px] px-2.5 rounded-xl bg-botanical text-ivory text-xs font-semibold hover:bg-botanical-mid"
                >
                  <Banknote className="w-3.5 h-3.5" />
                  Mark Paid (Cash)
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    update(
                      { paymentStatus: 'PAID', paymentMethod: 'UPI' },
                      `Marked ₹${appointment.fee} Paid (UPI)`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1 min-h-[36px] px-2.5 rounded-xl bg-white border-[1.5px] border-botanical text-botanical-dark text-xs font-semibold hover:bg-botanical hover:text-ivory transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  Mark Paid (UPI)
                </button>
              </div>
            </div>
          )}

        <div className="grid grid-cols-2 gap-2.5">
          {appointment.phoneNormalized || appointment.patientPhone ? (
            <a
              href={`tel:+91${appointment.phoneNormalized || appointment.patientPhone}`}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl bg-white border border-ink/15 text-xs font-semibold text-ink hover:border-botanical"
            >
              <Phone className="w-3.5 h-3.5 text-botanical" />
              Call Patient
            </a>
          ) : (
            <div />
          )}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl bg-botanical-mint border border-botanical/25 text-xs font-semibold text-botanical-dark hover:bg-botanical hover:text-ivory transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
        </div>

        <div className="bento-tile bg-white p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {appointment.symptoms.length > 0 ? (
              appointment.symptoms.map((sym) => (
                <span
                  key={sym}
                  className="px-2.5 py-0.5 rounded-full bg-botanical-mint text-botanical-dark text-xs font-medium"
                >
                  {SYMPTOM_LABELS[sym]?.en ?? sym}
                </span>
              ))
            ) : (
              <span className="text-xs text-ink/55">General consultation</span>
            )}
          </div>
          {appointment.notes && (
            <p className="text-sm text-ink/85 pt-2 border-t border-ink/10 leading-relaxed">
              {appointment.notes}
            </p>
          )}
        </div>

        <div className="bento-tile bg-white p-4">
          <ParchaSection
            appointmentId={appointment.id}
            canEdit={true}
            onCountChange={(count) => {
              if (count !== appointment.parchaCount) {
                onUpdated({ ...appointment, parchaCount: count });
              }
            }}
          />
        </div>

        <div className="space-y-2.5">
          <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
            Doctor&apos;s Clinical Note / Advice
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Write advice, medicines, or follow-up note…"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical resize-none"
          />

          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
              Next Follow-up Date
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {[3, 7, 15].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFollowUpDate(getIstDateISO(d, getIstNow()))}
                  className="px-2 py-1 rounded-lg bg-white border border-ink/15 text-[11px] font-semibold"
                >
                  +{d}d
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

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              update(
                { doctorNotes: notes, followUpDate },
                'Clinical note & follow-up saved'
              )
            }
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-white border-[1.5px] border-botanical-dark text-xs font-semibold text-botanical-dark hover:bg-botanical-mint transition-colors"
          >
            Save Note & Follow-up
          </button>
        </div>

        <Link
          href={`/meeting/${appointment.id}`}
          onClick={async () => {
            if (!appointment.meetingLink) {
              await update({ enableVideo: true }, 'Video room created');
            }
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl bg-botanical text-ivory text-sm font-semibold tactile-btn"
        >
          <Video className="w-4 h-4" />
          <span>Open Video Room & Live Chat</span>
        </Link>

        <div className="pt-3 border-t border-ink/15 space-y-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/55">
            Update Status
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => update({ status: 'CONFIRMED' }, 'Marked confirmed')}
              className="inline-flex items-center justify-center gap-1 min-h-[40px] rounded-xl bg-botanical-mint border border-botanical/30 text-botanical-dark text-xs font-semibold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirm
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => update({ status: 'COMPLETED' }, 'Marked completed')}
              className="min-h-[40px] rounded-xl bg-botanical text-ivory text-xs font-semibold"
            >
              Complete
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => update({ status: 'CANCELLED' }, 'Marked cancelled')}
              className="min-h-[40px] rounded-xl bg-white border border-vermilion/40 text-vermilion-dark text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
