'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useLang } from '@/context/LanguageContext';

function GoogleGIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const { lang } = useLang();
  const hi = lang === 'hi';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleConfigured, setGoogleConfigured] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { authenticated?: boolean; googleConfigured?: boolean }) => {
        if (d.authenticated) {
          router.replace('/patient');
          return;
        }
        setGoogleConfigured(Boolean(d.googleConfigured));
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, password }),
      });
      const data = (await res.json()) as {
        success: boolean;
        error?: string;
      };
      if (!res.ok || !data.success) {
        toast.error(data.error || 'Could not create account');
        return;
      }
      toast.success(
        hi
          ? 'खाता बन गया! इस नंबर की पुरानी विज़िट अपने-आप जुड़ गई हैं।'
          : 'Account created! Past clinic visits with this number are now linked.'
      );
      router.push('/patient');
      router.refresh();
    } catch {
      toast.error(hi ? 'नेटवर्क समस्या।' : 'Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-paper px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between gap-2 px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className={hi ? 'font-deva text-xs normal-case tracking-normal' : ''}>
              {hi ? 'क्लिनिक पेज' : 'Back to Clinic'}
            </span>
          </Link>
          <LanguageToggle />
        </div>

        <div className="bento-tile bg-white p-6 sm:p-8 shadow-[5px_5px_0px_#0B4F4A] border-botanical-dark space-y-5">
          <div className="space-y-1.5">
            <p className={`font-semibold text-vermilion ${hi ? 'font-deva text-xs' : 'font-mono text-[11px] uppercase tracking-[0.12em]'}`}>
              {hi ? 'मुफ़्त मरीज़ खाता' : 'FREE PATIENT ACCOUNT'}
            </p>
            <h1 className={`font-display text-3xl font-semibold text-ink tracking-tight ${hi ? '!font-deva !leading-[1.4]' : ''}`}>
              {hi ? '1 मिनट में खाता बनाएँ' : 'Create your account'}
            </h1>
            <p className={`text-sm text-ink/70 ${hi ? 'devanagari-safe !leading-[1.65]' : ''}`}>
              {hi
                ? 'क्लिनिक पर दिया हुआ मोबाइल नंबर डालें — पुरानी विज़िट और डिजिटल पर्चे अपने-आप दिखेंगे।'
                : 'Use your clinic mobile number to see past visits & digital parchas automatically.'}
            </p>
          </div>

          {googleConfigured && (
            <div className="space-y-3">
              <a
                href="/api/auth/google"
                className="w-full inline-flex items-center justify-center gap-2.5 min-h-[48px] px-4 rounded-2xl bg-paper border-[1.5px] border-ink/20 text-sm font-semibold text-ink hover:border-botanical hover:bg-botanical-mint/40 transition-colors"
              >
                <GoogleGIcon />
                <span className={hi ? 'font-deva' : ''}>
                  {hi ? 'Google से साइन अप करें' : 'Continue with Google'}
                </span>
              </a>

              <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-wider text-ink/45">
                <span className="flex-1 h-px bg-ink/15" />
                <span>{hi ? 'या मोबाइल से' : 'OR'}</span>
                <span className="flex-1 h-px bg-ink/15" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signup-name"
                className={`block font-semibold text-ink/75 ${hi ? 'font-deva text-sm' : 'font-mono text-[11px] uppercase tracking-wider'}`}
              >
                {hi ? 'पूरा नाम *' : 'Full Name *'}
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={hi ? 'जैसे: सुनीता देवी' : 'e.g., Sunita Devi'}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-paper border-[1.5px] border-ink/15 text-base text-ink focus:outline-none focus:border-botanical"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-phone"
                className={`block font-semibold text-ink/75 ${hi ? 'font-deva text-sm' : 'font-mono text-[11px] uppercase tracking-wider'}`}
              >
                {hi ? '10 अंकों का मोबाइल नंबर *' : '10-Digit Mobile Number *'}
              </label>
              <input
                id="signup-phone"
                type="tel"
                required
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-paper border-[1.5px] border-ink/15 font-mono text-base text-ink focus:outline-none focus:border-botanical"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-password"
                className={`block font-semibold text-ink/75 ${hi ? 'font-deva text-sm' : 'font-mono text-[11px] uppercase tracking-wider'}`}
              >
                {hi ? 'नया पासवर्ड (कम से कम 6 अक्षर) *' : 'Password (min 6 chars) *'}
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-paper border-[1.5px] border-ink/15 text-base text-ink focus:outline-none focus:border-botanical"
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
              <span className={hi ? 'font-deva text-base' : ''}>
                {hi ? 'खाता बनाएँ' : 'Create Account'}
              </span>
            </button>
          </form>

          <p className={`text-center text-sm text-ink/70 ${hi ? 'font-deva' : ''}`}>
            {hi ? 'पहले से खाता है?' : 'Already registered?'}{' '}
            <Link href="/login" className="font-semibold text-botanical hover:underline">
              {hi ? 'लॉगिन करें' : 'Sign in'}
            </Link>
          </p>

          <p className="text-center text-[11px] text-ink/55 pt-1 flex flex-wrap items-center justify-center gap-2">
            <Link href="/privacy" className="hover:text-botanical underline underline-offset-2">
              <span className={hi ? 'font-deva text-xs' : 'font-mono uppercase tracking-wider'}>
                {hi ? 'गोपनीयता नीति' : 'Privacy Policy'}
              </span>
            </Link>
            <span aria-hidden="true">•</span>
            <Link href="/terms" className="hover:text-botanical underline underline-offset-2">
              <span className={hi ? 'font-deva text-xs' : 'font-mono uppercase tracking-wider'}>
                {hi ? 'सेवा की शर्तें' : 'Terms of Service'}
              </span>
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
