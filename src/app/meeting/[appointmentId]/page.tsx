'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, Loader2, Video } from 'lucide-react';
import { ChatWindow } from '@/components/portal/ChatWindow';
import { PortalHeader } from '@/components/portal/PortalHeader';
import { StatusBadge } from '@/components/portal/StatusBadge';
import { formatDateDisplay } from '@/lib/ist-time';
import type { PortalAppointment, PublicUser } from '@/types/portal';

export default function MeetingRoomPage() {
  const params = useParams<{ appointmentId: string }>();
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [appointment, setAppointment] = useState<PortalAppointment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meData = (await meRes.json()) as {
        authenticated: boolean;
        user: PublicUser | null;
      };
      if (!meData.authenticated || !meData.user) {
        router.replace('/login');
        return;
      }
      setUser(meData.user);

      const res = await fetch(`/api/appointments/${params.appointmentId}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        success: boolean;
        appointment?: PortalAppointment;
        error?: string;
      };
      if (!res.ok || !data.success || !data.appointment) {
        setError(data.error || 'Could not load consultation room.');
        return;
      }
      setAppointment(data.appointment);
    } finally {
      setLoading(false);
    }
  }, [params.appointmentId, router]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-botanical" />
      </main>
    );
  }

  if (error || !appointment || !user) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center p-6">
        <div className="bento-tile bg-white p-8 max-w-md text-center space-y-4">
          <p className="font-display text-2xl font-semibold text-ink">
            {error || 'Consultation unavailable'}
          </p>
          <Link
            href={user?.role === 'doctor' ? '/doctor' : '/patient'}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-botanical text-ivory text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portal
          </Link>
        </div>
      </main>
    );
  }

  const backHref = user.role === 'doctor' ? '/doctor' : '/patient';
  const jitsiUrl =
    appointment.meetingLink ||
    `https://meet.jit.si/MohiniClinic-${appointment.refId}`;

  return (
    <div className="min-h-screen bg-paper pb-10">
      <PortalHeader user={user} subtitle={`Consultation • ${appointment.refId}`} />

      <main className="max-w-[1200px] mx-auto px-3 sm:px-4 pt-4 space-y-4">
        <div className="bento-tile bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={backHref}
              className="w-9 h-9 rounded-full bg-paper border border-ink/15 flex items-center justify-center text-ink shrink-0"
              aria-label="Back to portal"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-vermilion">
                  {appointment.refId}
                </span>
                <StatusBadge status={appointment.status} />
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink truncate">
                {appointment.patientName} • {formatDateDisplay(appointment.dateISO)}
              </h1>
            </div>
          </div>

          <a
            href={jitsiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-botanical-mint border border-botanical/25 text-botanical-dark text-xs font-semibold hover:bg-botanical hover:text-ivory transition-colors"
          >
            <Video className="w-3.5 h-3.5" />
            Open Fullscreen
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Jitsi Video Panel */}
          <div className="lg:col-span-8 bento-tile bg-botanical overflow-hidden h-[440px] lg:h-[580px] relative">
            <iframe
              title={`Video consultation ${appointment.refId}`}
              src={`${jitsiUrl}#config.prejoinPageEnabled=true`}
              allow="camera; microphone; fullscreen; display-capture"
              className="w-full h-full border-0"
            />
          </div>

          {/* Live Polling Chat Panel */}
          <div className="lg:col-span-4">
            <ChatWindow
              appointmentId={appointment.id}
              currentRole={user.role}
              currentUserId={user.id}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
