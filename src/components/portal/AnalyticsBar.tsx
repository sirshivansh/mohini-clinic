'use client';

import { useMemo, useState } from 'react';
import {
  Banknote,
  CalendarCheck,
  Clock,
  Download,
  IndianRupee,
  QrCode,
  Users,
} from 'lucide-react';
import { getIstDateISO, getIstNow } from '@/lib/ist-time';
import type { PortalAppointment } from '@/types/portal';

type RangeKey = 'today' | 'week' | 'month' | 'all';

interface AnalyticsBarProps {
  appointments: PortalAppointment[];
}

const RANGES: readonly { key: RangeKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'all', label: 'All Time' },
];

function escapeCsv(val: string | number | undefined): string {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function AnalyticsBar({ appointments }: AnalyticsBarProps) {
  const [range, setRange] = useState<RangeKey>('today');

  const filtered = useMemo(() => {
    const ist = getIstNow();
    const todayISO = ist.dateISO;
    const weekAgoISO = getIstDateISO(-6, ist);
    const monthPrefix = todayISO.slice(0, 7);

    return appointments.filter((a) => {
      if (range === 'today') return a.dateISO === todayISO;
      if (range === 'week') return a.dateISO >= weekAgoISO && a.dateISO <= todayISO;
      if (range === 'month') return a.dateISO.startsWith(monthPrefix);
      return true;
    });
  }, [appointments, range]);

  const metrics = useMemo(() => {
    const active = filtered.filter((a) => a.status !== 'CANCELLED');
    const paid = active.filter((a) => a.paymentStatus === 'PAID');
    const cash = paid
      .filter((a) => a.paymentMethod === 'CASH')
      .reduce((sum, a) => sum + a.fee, 0);
    const upi = paid
      .filter((a) => a.paymentMethod === 'UPI' || a.paymentMethod === 'RAZORPAY')
      .reduce((sum, a) => sum + a.fee, 0);
    const totalRev = paid.reduce((sum, a) => sum + a.fee, 0);
    const unpaid = active
      .filter((a) => a.paymentStatus !== 'PAID')
      .reduce((sum, a) => sum + a.fee, 0);

    return {
      patients: active.length,
      cash,
      upi,
      totalRev,
      unpaid,
    };
  }, [filtered]);

  const handleExportCsv = () => {
    const headers = [
      'Date',
      'Ref ID',
      'Patient',
      'Family Member',
      'Phone',
      'Visit #',
      'Mode',
      'Source',
      'Fee',
      'Payment Mode',
      'Payment Status',
      'Follow-up Date',
    ];
    const rows = filtered.map((a) =>
      [
        a.dateISO,
        a.refId,
        a.patientName,
        a.familyMemberName || a.patientName,
        a.phoneNormalized || a.patientPhone || '',
        a.visitNumber ?? '',
        a.consultationType,
        a.bookingSource,
        a.fee,
        a.paymentMethod || '',
        a.paymentStatus,
        a.followUpDate || '',
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mohini-clinic-hisaab-${range}-${getIstNow().dateISO}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const cards = [
    { label: 'Total Patients', value: String(metrics.patients), icon: Users, accent: 'bg-white text-ink' },
    { label: 'Cash Collected', value: `₹${metrics.cash}`, icon: Banknote, accent: 'bg-botanical-mint text-botanical-dark' },
    { label: 'UPI Collected', value: `₹${metrics.upi}`, icon: QrCode, accent: 'bg-white text-ink' },
    { label: 'Total Revenue', value: `₹${metrics.totalRev}`, icon: IndianRupee, accent: 'bg-botanical text-ivory' },
    { label: 'Unpaid / Pending', value: `₹${metrics.unpaid}`, icon: Clock, accent: 'bg-amber-50 text-amber-900' },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/60 mr-1">
            <CalendarCheck className="w-3.5 h-3.5 text-botanical" />
            Hisaab:
          </span>
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={`min-h-[34px] px-3 py-1 rounded-full border font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                range === r.key
                  ? 'bg-botanical text-ivory border-botanical'
                  : 'bg-white text-ink/75 border-ink/15 hover:border-botanical'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 min-h-[34px] px-3.5 rounded-full bg-white border-[1.5px] border-botanical-dark font-mono text-[10px] font-semibold uppercase tracking-wider text-botanical-dark hover:bg-botanical-mint transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {cards.map(({ label, value, icon: Icon, accent }) => {
          const isDark = accent.includes('bg-botanical ');
          return (
            <div key={label} className={`bento-tile p-4 space-y-1.5 ${accent}`}>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                    isDark ? 'text-ivory/75' : 'text-ink/60'
                  }`}
                >
                  {label}
                </span>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isDark ? 'text-[#A7ECCF]' : 'text-botanical'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-semibold tabular-nums leading-none">
                {value}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
