'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LogOut, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { PublicUser } from '@/types/portal';

interface PortalHeaderProps {
  user: PublicUser | null;
  subtitle: string;
  storageMode?: 'mongodb' | 'offline';
}

export function PortalHeader({ user, subtitle, storageMode }: PortalHeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    toast.success('Signed out');
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-4 pt-3 pb-1">
      <div className="max-w-[1200px] mx-auto bg-white/95 backdrop-blur-md border-[1.5px] border-ink/15 rounded-[20px] px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-botanical rounded-xl"
          >
            <span
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] bg-vermilion text-ivory border-[1.5px] border-botanical-dark flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
            </span>
            <span className="min-w-0">
              <span className="block font-mono text-xs sm:text-sm font-semibold tracking-wider uppercase text-ink truncate">
                MOHINI CLINIC
              </span>
              <span className="block text-[11px] text-ink/60 truncate">
                {subtitle}
              </span>
            </span>
          </Link>

          {storageMode === 'offline' && (
            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-900">
              Offline Demo Mode
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-paper border border-ink/15 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/80 hover:text-ink"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Site
          </Link>

          {user && (
            <>
              <span className="hidden md:inline text-xs font-semibold text-ink/80 px-2">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-botanical-mint border border-botanical/20 font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical-dark hover:bg-botanical hover:text-ivory transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
