# Mohini Clinic — Dr. Sangita Mishra (Jaunpur)

Production-grade bilingual (**English ↔ हिंदी**) website for **Mohini Clinic**, built with Next.js 14 (App Router), TypeScript (strict mode), Tailwind CSS v3.4, Framer Motion 11, `vaul`, `lucide-react`, and `sonner`.

## Features

- **Bilingual (English ↔ हिंदी)** with warm, respectful Hindi copy, Devanagari line-height protection (`.devanagari-safe`), animated language toggle, and `localStorage` persistence.
- **Live IST Clinic Status Engine** (`src/lib/ist-time.ts`) powered purely by `Asia/Kolkata` via `Intl.DateTimeFormat` — handles Morning OPD (10:00 AM–2:00 PM), Midday Break, Evening OPD (6:00 PM–7:00 PM), After Hours, and Sunday Closed.
- **4 Verified Degree-Backed Care Areas**:
  - Women's Health & Gynecology (`C.G.O.`, Mumbai)
  - Child Health & Pediatrics (`C.C.H.`, Mumbai)
  - General & Family Medicine (`D. Pharma`, Lucknow)
  - Holistic Ayurvedic Care (`B.A.M.S.`, Mumbai)
- **WhatsApp Appointment Booking Flow**:
  - Swipeable `vaul` bottom drawer on mobile (`<768px`) / centered Framer Motion modal on desktop (`≥768px`).
  - Today/Tomorrow quick pills, Sunday warning (disables submit), past-session-today grace, symptom/care-area chips, `MC-XXXX` reference ID, WhatsApp handoff (`https://wa.me/919648656667`), and `sonner` toast confirmation.
- **Doctor Photo Monogram Fallback**: Loads `public/doctor.jpg` when present and gracefully falls back to an editorial emerald monogram card if absent or broken.
- **Internal `/desk` Route**: PIN-protected (default `1947`, 5-attempt lockout with 60s cooldown) appointment viewer backed by the swappable `AppointmentAdapter` interface (`LocalStorageAdapter` shipped by default).
- **SEO & Social Preview**: Schema.org `MedicalClinic` + `Physician` JSON-LD, lazy-loaded Google Maps iframe via `IntersectionObserver`, Web Share API with clipboard fallback, and dynamic 1200×630 OpenGraph image via `src/app/opengraph-image.tsx`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Quality Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Zero-Config Deployment (Vercel)

No environment variables are required.

```bash
git init
git add .
git commit -m "Initial Mohini Clinic website"
git branch -M main
# Add your remote repository, then:
git push -u origin main
```

Or deploy directly via Vercel CLI / Git import:

```bash
npx vercel --prod
```

## Directory Highlights

- `src/app/login/page.tsx` & `src/app/signup/page.tsx` — Patient & Doctor JWT auth (`httpOnly` cookie, rate-limited)
- `src/app/patient/page.tsx` — Patient portal: In-Clinic OPD & Online Video booking, Razorpay / sandbox checkout, status badges, Jitsi Meet & live chat
- `src/app/doctor/page.tsx` — Doctor dashboard: AnalyticsBar, consultation fee editor, date-grouped timeline, slide-out PatientDrawer (confirm/complete/cancel/clinical notes)
- `src/app/meeting/[appointmentId]/page.tsx` — Embedded Jitsi Meet video consultation + live polling chat (`GET`/`POST /api/messages/[appointmentId]`)
- `src/lib/server/` — Unified MongoDB Atlas (Mongoose) repository with automatic offline-resilient local JSON/memory fallback when `MONGODB_URI` is unset
- `src/app/api/` — Next.js App Router REST endpoints for auth, appointments, doctor settings, Razorpay payments, and live chat
- `src/app/opengraph-image.tsx` — Dynamic 1200×630 social card (`ImageResponse`)
- `src/app/desk/page.tsx` — PIN-gated (`1947`) local WhatsApp drafts viewer
- `src/lib/ist-time.ts` — Pure IST clock and OPD status engine
- `src/lib/booking.ts` — Booking validation, `MC-XXXX` ref IDs, WhatsApp URL builder
- `src/lib/desk-store.ts` — `AppointmentAdapter` interface and `LocalStorageAdapter`
- `src/i18n/dictionary.ts` — Strictly typed English & Hindi dictionary
- `v1-html/index.html` — Original static HTML reference (kept untouched)

## Environment Variables (Optional — See `.env.example`)

Without env vars, the portal automatically runs in **Offline Demo Mode** with seeded accounts:
- **Doctor:** `doctor@mohiniclinic.in` / `mohini123`
- **Patient:** `patient@mohiniclinic.in` / `patient123`

Add these in Vercel → Settings → Environment Variables for persistent cloud production:
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Strong random secret for signing session cookies
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Optional Razorpay live/test keys (falls back to instant Sandbox Test Mode if omitted)
- `DEFAULT_CONSULTATION_FEE` — Default fee in INR (default `300`)
