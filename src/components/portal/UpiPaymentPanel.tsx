'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  IndianRupee,
  Loader2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { CLINIC } from '@/lib/clinic-data';
import type { PortalAppointment } from '@/types/portal';

interface UpiPaymentPanelProps {
  appointment: PortalAppointment;
  onUpdated: (updated: PortalAppointment) => void;
}

export function UpiPaymentPanel({
  appointment,
  onUpdated,
}: UpiPaymentPanelProps) {
  const [open, setOpen] = useState(false);
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);

  const upiUrl = `upi://pay?pa=${encodeURIComponent(
    CLINIC.upiId
  )}&pn=${encodeURIComponent(CLINIC.upiPayeeName)}&am=${encodeURIComponent(
    String(appointment.fee)
  )}&cu=INR&tn=${encodeURIComponent(`Mohini Clinic ${appointment.refId}`)}`;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(CLINIC.upiId);
      toast.success('UPI ID copied!');
    } catch {
      toast.error('Could not copy UPI ID.');
    }
  };

  const submitChoice = async (method: 'UPI' | 'PAY_AT_CLINIC') => {
    setBusy(true);
    try {
      const res = await fetch('/api/payments/upi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: appointment.id,
          method,
          utrNumber: method === 'UPI' ? utr.trim() : undefined,
        }),
      });
      const data = (await res.json()) as {
        success: boolean;
        appointment?: PortalAppointment;
        error?: string;
      };
      if (res.ok && data.success && data.appointment) {
        onUpdated(data.appointment);
        setOpen(false);
        toast.success(
          method === 'UPI'
            ? 'UPI noted! Doctor will confirm once received.'
            : 'Marked as Pay at Clinic — see you at OPD!'
        );
      } else {
        toast.error(data.error || 'Could not update payment status.');
      }
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-vermilion text-ivory text-xs font-semibold tactile-btn"
        >
          <IndianRupee className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Pay ₹{appointment.fee} (UPI • 0% Fee)</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => submitChoice('PAY_AT_CLINIC')}
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-paper border border-ink/15 text-ink text-xs font-semibold hover:border-botanical transition-colors"
        >
          Pay at Clinic
        </button>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl bg-paper border-[1.5px] border-botanical/30 p-4 space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-botanical">
            DIRECT UPI • ZERO TRANSACTION FEE
          </p>
          <p className="text-sm font-semibold text-ink mt-0.5">
            Pay ₹{appointment.fee} to {CLINIC.upiPayeeName}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close UPI panel"
          className="w-7 h-7 rounded-full bg-white border border-ink/15 flex items-center justify-center text-ink"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* UPI ID Copy Box */}
      <div className="flex items-center justify-between gap-2 bg-white border-[1.5px] border-ink/15 rounded-xl px-3 py-2.5">
        <span className="font-mono text-xs sm:text-sm font-semibold text-ink truncate">
          {CLINIC.upiId}
        </span>
        <button
          type="button"
          onClick={handleCopyUpi}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-botanical-mint text-botanical-dark text-[11px] font-semibold shrink-0 hover:bg-botanical hover:text-ivory transition-colors"
        >
          <Copy className="w-3 h-3" aria-hidden="true" />
          Copy
        </button>
      </div>

      {/* 1-Tap UPI App Launch (Mobile) */}
      <a
        href={upiUrl}
        className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-botanical text-ivory text-xs sm:text-sm font-semibold tactile-btn"
      >
        <span>Open GPay / PhonePe / Paytm (₹{appointment.fee})</span>
        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
      </a>

      {/* Optional UTR Input */}
      <div className="space-y-1.5 pt-1 border-t border-ink/10">
        <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/65">
          UTR / Transaction Ref (Optional)
        </label>
        <input
          type="text"
          value={utr}
          onChange={(e) => setUtr(e.target.value)}
          placeholder="e.g., 436512349876"
          className="w-full min-h-[40px] px-3 rounded-xl bg-white border-[1.5px] border-ink/15 font-mono text-xs text-ink focus:outline-none focus:border-botanical"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => submitChoice('UPI')}
          className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-botanical-mint border-[1.5px] border-botanical text-botanical-dark text-xs font-semibold hover:bg-botanical hover:text-ivory transition-colors"
        >
          {busy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          I&apos;ve Paid via UPI
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => submitChoice('PAY_AT_CLINIC')}
          className="min-h-[40px] px-3 rounded-xl bg-white border border-ink/15 text-ink text-xs font-semibold hover:border-botanical transition-colors"
        >
          Pay at Clinic
        </button>
      </div>
    </div>
  );
}
