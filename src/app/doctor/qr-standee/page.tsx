'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { ArrowLeft, Loader2, Plus, Printer } from 'lucide-react';

const CLINIC_URL = 'https://mohini-clinic.vercel.app';

export default function QrStandeePage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [qrSvg, setQrSvg] = useState('');

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { authenticated: boolean; user?: { role: string } | null }) => {
        if (!d.authenticated || d.user?.role !== 'doctor') {
          router.replace('/login');
          return;
        }
        setAuthorized(true);
      })
      .catch(() => router.replace('/login'));

    QRCode.toString(CLINIC_URL, {
      type: 'svg',
      margin: 1,
      width: 360,
      color: {
        dark: '#0B4F4A',
        light: '#FFFFFF',
      },
    })
      .then(setQrSvg)
      .catch(() => {});
  }, [router]);

  if (!authorized) {
    return (
      <main className="min-h-screen bg-paper flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-botanical" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper p-4 sm:p-8 flex flex-col items-center gap-6">
      {/* Screen-only toolbar */}
      <div className="print:hidden w-full max-w-[560px] flex items-center justify-between gap-3">
        <Link
          href="/doctor"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-botanical hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-2xl bg-botanical text-ivory text-sm font-semibold tactile-btn"
        >
          <Printer className="w-4 h-4" />
          Print / Save PDF
        </button>
      </div>

      {/* Printable A5 / A4 Counter Standee Card */}
      <article className="w-full max-w-[560px] bg-paper border-[3px] border-botanical rounded-[28px] p-6 sm:p-9 shadow-xl print:shadow-none print:border-2 print:max-w-none print:rounded-2xl space-y-6 text-center">
        {/* Header Band */}
        <div className="space-y-2 pb-5 border-b-2 border-botanical/15">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-vermilion text-ivory border-2 border-botanical flex items-center justify-center">
              <Plus className="w-6 h-6 stroke-[3]" />
            </span>
            <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-botanical">
              JAUNPUR • EST. 28 YRS EXP
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold text-botanical leading-tight">
            Mohini Clinic
          </h1>
          <p className="font-deva text-xl font-bold text-vermilion">
            मोहिनी क्लिनिक — डा. संगीता मिश्रा
          </p>
          <p className="font-mono text-xs font-semibold text-ink/75">
            B.A.M.S. • C.G.O. • C.C.H. • D. Pharma
          </p>
        </div>

        {/* Large Scannable QR */}
        <div className="flex flex-col items-center gap-3">
          <p className="font-deva text-base font-bold text-ink">
            स्कैन करें — ऑनलाइन OPD और पुराना पर्चा देखें
          </p>
          <div className="p-4 bg-white rounded-3xl border-[3px] border-botanical inline-block shadow-sm">
            {qrSvg ? (
              <div
                className="w-60 h-60 sm:w-64 sm:h-64 [&>svg]:w-full [&>svg]:h-full"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            ) : (
              <div className="w-60 h-60 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-botanical" />
              </div>
            )}
          </div>
          <p className="font-mono text-xs font-bold text-botanical tracking-wide">
            mohini-clinic.vercel.app
          </p>
        </div>

        {/* 3 Clear Bilingual Instructions */}
        <div className="grid grid-cols-1 gap-2.5 text-left bg-botanical-mint/70 border-[1.5px] border-botanical/20 rounded-2xl p-4 sm:p-5">
          {[
            ['1', 'Online OPD Booking', 'घर बैठे ऑनलाइन अपॉइंटमेंट बुक करें'],
            ['2', 'Visit History & Digital Parcha', 'पुरानी विज़िट हिस्ट्री और डिजिटल पर्चा देखें'],
            ['3', 'Live Timing & Directions', 'क्लिनिक का लाइव समय और पता जानें'],
          ].map(([num, en, hi]) => (
            <div key={num} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-botanical text-ivory font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {num}
              </span>
              <div>
                <p className="text-sm font-bold text-ink leading-tight">{en}</p>
                <p className="font-deva text-xs text-botanical-dark leading-[1.6]">
                  {hi}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Timings & Phone */}
        <div className="pt-4 border-t-2 border-botanical/15 space-y-1 text-xs text-ink">
          <p className="font-mono font-bold text-botanical">
            OPD (Mon–Sat): 10:00 AM – 2:00 PM &nbsp;|&nbsp; 6:00 PM – 7:00 PM
          </p>
          <p className="font-mono font-semibold text-vermilion">
            Sunday Closed &nbsp;•&nbsp; Call / WhatsApp: +91 96486 56667
          </p>
          <p className="text-[11px] text-ink/65">
            Mirzapur Road, Ruhatta, Olandganj, Jaunpur 222002
          </p>
        </div>
      </article>
    </main>
  );
}
