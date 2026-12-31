'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, password }),
      });
      const data = (await res.json()) as {
        success: boolean;
        error?: string;
      };
      if (!res.ok || !data.success) {
        toast.error(data.error || 'Could not create account');
        return;
      }
      toast.success('Account created! Any past clinic visits with this number are now linked.');
      router.push('/patient');
      router.refresh();
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-paper px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical hover:underline px-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Clinic
        </Link>

        <div className="bento-tile bg-white p-6 sm:p-8 shadow-[5px_5px_0px_#0B4F4A] border-botanical-dark space-y-6">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-vermilion">
              PATIENT REGISTRATION
            </p>
            <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
              Create your account
            </h1>
            <p className="text-sm text-ink/70">
              Use the same mobile number given at the clinic to automatically see your past visits & digital parchas.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signup-name"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/70"
              >
                Full Name *
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sunita Devi"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-paper border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-phone"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/70"
              >
                10-Digit Mobile Number *
              </label>
              <input
                id="signup-phone"
                type="tel"
                required
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-paper border-[1.5px] border-ink/15 text-sm font-mono text-ink focus:outline-none focus:border-botanical"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-email"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/70"
              >
                Email (Optional)
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Optional"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-paper border-[1.5px] border-ink/15 text-sm text-ink focus:outline-none focus:border-botanical"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-password"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/70"
              >
                Password *
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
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
                <UserPlus className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Create Account</span>
            </button>
          </form>

          <p className="text-center text-sm text-ink/70">
            Already registered?{' '}
            <Link href="/login" className="font-semibold text-botanical hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
