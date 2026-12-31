'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Lock, Plus, Stethoscope, User } from 'lucide-react';
import { toast } from 'sonner';
import type { PublicUser } from '@/types/portal';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [isOfflineDemo, setIsOfflineDemo] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { storageMode?: 'mongodb' | 'offline' }) => {
        setIsOfflineDemo(d.storageMode === 'offline');
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = (await res.json()) as {
        success: boolean;
        user?: PublicUser;
        error?: string;
      };

      if (!res.ok || !data.success || !data.user) {
        toast.error(data.error || 'Invalid credentials');
        return;
      }

      toast.success(`Welcome, ${data.user.name}`);
      router.push(data.user.role === 'doctor' ? '/doctor' : '/patient');
      router.refresh();
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (role: 'patient' | 'doctor') => {
    if (role === 'doctor') {
      setIdentifier('doctor@mohiniclinic.in');
      setPassword('mohini123');
    } else {
      setIdentifier('9876543210');
      setPassword('patient123');
    }
  };

  return (
    <main className="min-h-screen bg-paper px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Clinic
          </Link>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-md bg-vermilion text-ivory flex items-center justify-center">
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
              Mohini Portal
            </span>
          </span>
        </div>

        <div className="bento-tile bg-white p-6 sm:p-8 shadow-[5px_5px_0px_#0B4F4A] border-botanical-dark space-y-6">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-vermilion">
              PATIENT & DOCTOR LOGIN
            </p>
            <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
              Sign in to Mohini Clinic
            </h1>
            <p className="text-sm text-ink/70">
              Use your <strong>10-digit Mobile Number</strong> (or Email) to view visit history, parchas, and appointments.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="login-identifier"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/70"
              >
                Mobile Number or Email
              </label>
              <input
                id="login-identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="9876543210 or email@example.com"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-paper border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/70"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-paper border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] rounded-2xl bg-botanical text-ivory font-semibold text-sm tactile-btn disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Sign In</span>
            </button>
          </form>

          {isOfflineDemo && (
            <div className="pt-4 border-t border-ink/15 space-y-2.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink/55">
                Quick Demo Credentials (Offline Mode Only)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('patient')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-botanical-mint border border-botanical/20 text-xs font-semibold text-botanical-dark hover:bg-botanical hover:text-ivory transition-colors"
                >
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  Patient Demo
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('doctor')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-paper border border-ink/15 text-xs font-semibold text-ink hover:border-botanical transition-colors"
                >
                  <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                  Doctor Demo
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-sm text-ink/70">
            New patient?{' '}
            <Link href="/signup" className="font-semibold text-botanical hover:underline">
              Register with Mobile Number
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
