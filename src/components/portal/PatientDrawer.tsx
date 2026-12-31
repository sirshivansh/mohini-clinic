'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  MessageCircle,
  MessageSquare,
  Phone,
  Video,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { SYMPTOM_LABELS } from '@/lib/booking';
import { CLINIC } from '@/lib/clinic-data';
import { formatDateDisplay } from '@/lib/ist-time';
import type { AppointmentStatus, PortalAppointment } from '@/types/portal';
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
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setNotes(appointment?.doctorNotes ?? '');
  }, [appointment]);

  if (!appointment) return null;

  const update = async (
    payload: Partial<{
      status: AppointmentStatus;
      paymentStatus: PortalAppointment['paymentStatus'];
      doctorNotes: string;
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

  const whatsappUrl = appointment.patientPhone
    ? `https://wa.me/91${appointment.patientPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
        `Namaste ${appointment.patientName} ji, this is Mohini Clinic regarding your appointment (${appointment.refId}) on ${formatDateDisplay(appointment.dateISO)}.`
      )}`
    : CLINIC.whatsappBaseUrl;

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
            <p className="font-mono text-xs font-semibold text-vermilion">
              {appointment.refId}
            </p>
            <h2 className="font-display text-2xl font-semibold text-ink">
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

        <div className="flex flex-wrap gap-2">
          <StatusBadge status={appointment.status} />
          <PaymentBadge status={appointment.paymentStatus} />
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-ink/15 font-mono text-[10px] font-semibold text-ink">
            ₹{appointment.fee}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-ink/15 font-mono text-[10px] font-semibold text-ink uppercase">
            {appointment.consultationType === 'ONLINE_VIDEO'
              ? 'Online Video'
              : 'In-Clinic OPD'}
          </span>
        </div>

        {/* Direct Payment Verification */}
        {appointment.paymentStatus !== 'PAID' &&
          appointment.status !== 'CANCELLED' && (
            <div className="bento-tile bg-botanical-mint/70 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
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
                    Confirm once received in SBI / cash
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  update({ paymentStatus: 'PAID' }, `Marked ₹${appointment.fee} paid`)
                }
                className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-xl bg-botanical text-ivory text-xs font-semibold shrink-0 hover:bg-botanical-mid"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mark Paid
              </button>
            </div>
          )}

        {/* Contact Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          {appointment.patientPhone ? (
            <a
              href={`tel:${appointment.patientPhone}`}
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

        {/* Symptoms & Notes */}
        <div className="bento-tile bg-white p-4 space-y-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/55 mb-1.5">
              Care Areas / Symptoms
            </p>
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
          </div>

          {appointment.notes && (
            <div className="pt-2 border-t border-ink/10">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/55 mb-1">
                Patient Note
              </p>
              <p className="text-sm text-ink/85 leading-relaxed">
                {appointment.notes}
              </p>
            </div>
          )}
        </div>

        {/* Doctor Notes */}
        <div className="space-y-2">
          <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
            Doctor&apos;s Clinical Note / Advice
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Write advice, medicines, or follow-up date…"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical resize-none"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => update({ doctorNotes: notes }, 'Doctor note saved')}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-white border-[1.5px] border-botanical-dark text-xs font-semibold text-botanical-dark hover:bg-botanical-mint transition-colors"
          >
            Save Note
          </button>
        </div>

        {/* Video Call & Chat */}
        <div className="grid grid-cols-1 gap-2">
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
        </div>

        {/* Status Transition Buttons */}
        <div className="pt-3 border-t border-ink/15 space-y-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/55">
            Update Status
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => update({ status: 'CONFIRMED' }, 'Marked confirmed')}
              className="inline-flex items-center justify-center gap-1 min-h-[40px] rounded-xl bg-botanical-mint border border-botanical/30 text-botanical-dark text-xs font-semibold hover:bg-botanical hover:text-ivory transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirm
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => update({ status: 'COMPLETED' }, 'Marked completed')}
              className="inline-flex items-center justify-center gap-1 min-h-[40px] rounded-xl bg-botanical text-ivory text-xs font-semibold hover:bg-botanical-mid transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Complete
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => update({ status: 'CANCELLED' }, 'Marked cancelled')}
              className="inline-flex items-center justify-center gap-1 min-h-[40px] rounded-xl bg-white border border-vermilion/40 text-vermilion-dark text-xs font-semibold hover:bg-vermilion hover:text-ivory transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
