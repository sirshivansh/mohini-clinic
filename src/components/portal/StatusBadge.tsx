'use client';

import type { AppointmentStatus, PaymentStatus } from '@/types/portal';

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-900 border-amber-300',
  CONFIRMED: 'bg-botanical-mint text-botanical-dark border-botanical/30',
  COMPLETED: 'bg-botanical text-ivory border-botanical-dark',
  CANCELLED: 'bg-vermilion/10 text-vermilion-dark border-vermilion/35',
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  PAID: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  UPI_SUBMITTED: 'bg-amber-50 text-amber-900 border-amber-300',
  PAY_AT_CLINIC: 'bg-botanical-mint text-botanical-dark border-botanical/25',
  UNPAID: 'bg-paper text-ink/70 border-ink/15',
};

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  PAID: 'PAID',
  UPI_SUBMITTED: 'UPI VERIFYING',
  PAY_AT_CLINIC: 'PAY AT CLINIC',
  UNPAID: 'UNPAID',
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap ${PAYMENT_STYLES[status]}`}
    >
      {PAYMENT_LABELS[status]}
    </span>
  );
}
