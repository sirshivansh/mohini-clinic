'use client';

import {
  CalendarCheck,
  Clock,
  IndianRupee,
  Users,
} from 'lucide-react';
import { getIstNow } from '@/lib/ist-time';
import type { PortalAppointment } from '@/types/portal';

interface AnalyticsBarProps {
  appointments: PortalAppointment[];
}

export function AnalyticsBar({ appointments }: AnalyticsBarProps) {
  const todayISO = getIstNow().dateISO;
  const total = appointments.length;
  const todayCount = appointments.filter((a) => a.dateISO === todayISO).length;
  const pendingCount = appointments.filter((a) => a.status === 'PENDING').length;
  const revenue = appointments
    .filter((a) => a.paymentStatus === 'PAID')
    .reduce((sum, a) => sum + a.fee, 0);

  const cards = [
    { label: 'Total Bookings', value: String(total), icon: Users, accent: 'bg-white text-ink' },
    { label: "Today's OPD", value: String(todayCount), icon: CalendarCheck, accent: 'bg-botanical-mint text-botanical-dark' },
    { label: 'Pending Review', value: String(pendingCount), icon: Clock, accent: 'bg-amber-50 text-amber-900' },
    { label: 'Paid Revenue', value: `₹${revenue}`, icon: IndianRupee, accent: 'bg-botanical text-ivory' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map(({ label, value, icon: Icon, accent }) => {
        const isDark = accent.includes('bg-botanical ');
        return (
          <div key={label} className={`bento-tile p-4 sm:p-5 space-y-2 ${accent}`}>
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
            <p className="font-display text-3xl font-semibold tabular-nums leading-none">
              {value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
