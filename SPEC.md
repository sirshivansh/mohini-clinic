```markdown
# MASTER PROMPT — Build "Mohini Clinic" Production Website (Next.js + TypeScript + Tailwind + Framer Motion)

---

## 1. ROLE, GOAL & EXECUTION PLAN

**You are Antigravity acting as a senior full-stack product engineer.** Build a production-grade, bilingual (English ↔ हिंदी) website for a real Ayurvedic/outpatient clinic in Jaunpur, Uttar Pradesh, India. This is NOT a template exercise — every screen must feel hand-crafted, warm, trustworthy, and native-app-like on mobile.

**Hard product context you must internalize before writing a single line:**
- ~85% of visitors arrive from Google Maps links or forwarded WhatsApp messages, on **mid-range Android phones over 4G**. The site must feel like a thumb-friendly native app on mobile and a refined editorial healthcare site on desktop.
- The clinic's primary booking channel is **WhatsApp (`https://wa.me/919451162372`)** — zero backend, zero failure surface. A hidden, PIN-protected `/desk` route exists for internal use only.
- All time logic is **strictly `Asia/Kolkata` (IST)** — never device-local time.

**Execute in this exact order. Do not skip phases. After each phase, run a typecheck before moving on:**

- **Phase 1 — Scaffold:** Create the project, install deps, configure Tailwind, fonts, base layout, and verify `npm run build` passes on an empty shell.
- **Phase 2 — Design tokens & i18n engine:** Define CSS variables / Tailwind theme, load fonts, build the typed bilingual dictionary + React Context + animated language toggle with `localStorage` persistence (hydration-safe).
- **Phase 3 — Core UI components:** Header, Hero, Doctor card, Services, Schedule, Location, Footer, sticky mobile action dock — all responsive, all bilingual.
- **Phase 4 — IST status engine + booking flow:** Live clinic-open/closed countdown logic; `vaul` bottom drawer booking flow (mobile) / inline modal (desktop) with WhatsApp handoff and `MC-XXXX` reference IDs.
- **Phase 5 — `/desk` route:** PIN-gated appointments viewer backed by a data-adapter interface over `localStorage`.
- **Phase 6 — SEO, metadata, JSON-LD, OG image, Web Share, polish:** Schema.org markup, OpenGraph, lazy map, share card, `prefers-reduced-motion` audit, accessibility pass.
- **Phase 7 — Self-verification:** Run every command and check in Section 8. Fix all failures before declaring done.

---

## 2. TECH STACK & EXACT SETUP COMMANDS

**Stack (use exactly this — no substitutions):**
- **Next.js 14 (App Router) + React 18 + TypeScript (strict mode)** — App Router for RSC-first performance; use `"use client"` only where state/interactivity demands it.
- **Tailwind CSS v3.4** (deliberately NOT v4 — v4's CSS-first config changes break many plugin/edge-case setups; stay on stable v3.4 with `tailwind.config.ts`).
- **Framer Motion 11** — micro-interactions, drawer transitions, language-toggle animation.
- **vaul** — swipeable bottom drawer (mobile booking sheet). vaul is App-Router-native and conflict-free with Framer Motion.
- **lucide-react** — icons (tree-shakeable, no icon-font bloat).
- **sonner** — toasts (copy-address confirmation, booking confirmation). Use `Toaster` from `next/font`-friendly, SSR-safe usage; render only client-side.
- **`next/font/google`** — `Fraunces` (display serif), `Plus Jakarta Sans` (UI sans), `Noto Sans Devanagari` (Hindi). Self-hosted by Next, zero layout shift via `display: 'swap'` + `adjustFontFallback`.

**Exact commands:**

```bash
npx create-next-app@14 mohini-clinic --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
cd mohini-clinic
npm install framer-motion@^11 vaul@^1 lucide-react@^0.454.0 sonner@^1.7
npm run build   # must pass before proceeding to Phase 2
```

**Mandatory pitfall guards (apply throughout):**
1. **Hydration safety:** Any component touching `Date`, `Intl`, `localStorage`, `window`, or `navigator` must (a) be a `"use client"` component, (b) render a deterministic skeleton/placeholder on first paint, and (c) resolve real values inside `useEffect` or behind a `mounted` flag. NEVER compute IST time during SSR render in a way that can differ from client render — the clinic-status header must render a neutral "Mohini Clinic" placeholder server-side and animate to live status after mount.
2. **No inline `new Date()` in JSX** during render for user-visible times.
3. **Tailwind:** keep config in `tailwind.config.ts`, extend `colors`, `fontFamily`, `borderRadius`, `boxShadow` there. No `@apply` abuse in globals beyond 3–4 base utility classes.
4. **Viewport:** add `maximumScale` NOT set (never block zoom — accessibility), ensure `viewport` export includes `themeColor: '#0B4F4A'`.
5. ESLint must pass: `npm run lint`.

---

## 3. DIRECTORY & COMPONENT ARCHITECTURE

```
mohini-clinic/
├── public/
│   ├── doctor.jpg                  # provided asset; may be absent → fallback must work
│   └── og-image.png                # generated 1200×630 social card (see §7)
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root: fonts, metadata, JSON-LD, LangProvider, Toaster
│   │   ├── page.tsx                # Home — composes all sections (server component)
│   │   ├── desk/page.tsx           # PIN-gated internal appointment viewer ("use client")
│   │   └── globals.css             # Tailwind directives, CSS vars, base typography
│   ├── components/
│   │   ├── Header.tsx              # Sticky slim header: logo mark, lang toggle, call button
│   │   ├── Hero.tsx                # Clinic name (EN+हिंदी), live status pill, CTAs
│   │   ├── ClinicStatusPill.tsx    # Live IST open/break/closed + countdown ("use client")
│   │   ├── DoctorCard.tsx          # Photo w/ monogram fallback, qualifications, editorial bio
│   │   ├── ServicesSection.tsx     # Care areas as calm cards (Ayurveda/general consultation)
│   │   ├── ScheduleSection.tsx     # OPD table + today's hours highlighted dynamically
│   │   ├── LocationSection.tsx     # Lazy map iframe + address + copy + directions buttons
│   │   ├── BookingSheet.tsx        # vaul Drawer (mobile) / Dialog-style (desktop ≥ md)
│   │   ├── BookingForm.tsx         # Date pills, session cards, symptom chips, ref ID, WhatsApp
│   │   ├── ShareClinicCard.tsx     # Web Share API button + clipboard fallback ("use client")
│   │   ├── MobileDock.tsx          # Fixed bottom dock: Call | WhatsApp | Book (safe-area aware)
│   │   ├── LanguageToggle.tsx      # Animated EN/हिं switch ("use client")
│   │   └── Footer.tsx              # Hours summary, address, credits, schema-adjacent NAP
│   ├── context/
│   │   └── LanguageContext.tsx     # LangProvider + useLang() hook, localStorage persistence
│   ├── i18n/
│   │   ├── dictionary.ts           # Typed nested const object: `as const` + `Dict` type
│   │   └── index.ts                # t() helpers, formatNumber/format helpers
│   ├── lib/
│   │   ├── ist-time.ts             # Pure functions: getIstNow(), getClinicStatus(), nextOpening()
│   │   ├── booking.ts              # buildWhatsAppUrl(), makeRefId(), validateBooking()
│   │   └── desk-store.ts           # DataAdapter interface + LocalStorageAdapter implementation
│   └── types/
│       └── index.ts                # Lang, ClinicStatus, BookingDraft, AppointmentRecord, DataAdapter
```

**Responsibility rules:**
- `lib/ist-time.ts` and `lib/booking.ts` are **pure, framework-free, unit-testable** functions. All timezone math lives ONLY here — never inside components.
- `desk-store.ts` must export an interface: `interface AppointmentAdapter { list(): Promise<AppointmentRecord[]>; add(a: AppointmentRecord): Promise<void>; clear(): Promise<void>; }` with `LocalStorageAdapter` as the shipped implementation, so a Firebase/Supabase adapter can be swapped in later by changing one import.
- Interactive components (`ClinicStatusPill`, `BookingSheet`, `LanguageToggle`, `ShareClinicCard`, `desk/page.tsx`) are `"use client"`. Everything else stays server-rendered where possible.

---

## 4. DESIGN SYSTEM & RESPONSIVE RULES

**Palette (exact tokens — define as CSS variables in `globals.css` AND mirror in `tailwind.config.ts`):**

| Token | Hex | Usage |
|---|---|---|
| `--emerald` (Deep Botanical Emerald) | `#0B4F4A` | Primary: headers, buttons, status-open accents |
| `--alabaster` (Warm Cream) | `#FAF8F5` | Page background — never pure white |
| `--sage` (Soft Sage) | `#EAF4F2` | Section tints, card hover, chips |
| `--terracotta` (Warm Terracotta) | `#C96A3B` | Accent: CTAs, highlights, terracotta used sparingly (<10% of surface) |
| `--charcoal` (Rich Charcoal) | `#172322` | Body text — never pure black |
| Derived: `--emerald-soft` `rgba(11,79,74,0.08)`, `--border` `#E3DFD8` warm hairline borders | | |

**Explicitly FORBIDDEN (anti-template rules):**
- ❌ No stock photography of any kind. No generic "doctor handshake" imagery.
- ❌ No cyan/blue-purple SaaS gradients, no glassmorphism soup, no hero with floating dashboard mockups.
- ❌ No overlapping floating bars that cover content; no cramped 1px-bordered card grids everywhere.
- ❌ No emoji-as-icons. Use `lucide-react` only.

**Typography:**
- **Fraunces** (variable, `opsz` axis) → clinic name, section headings, doctor name. Weight 500–600, slightly tight tracking.
- **Plus Jakarta Sans** → UI text, body (Latin). 16px base, 1.65 line-height.
- **Noto Sans Devanagari** → all Hindi text. **Critical rule:** Devanagari needs `line-height: 1.9` minimum and `padding-block: 0.15em` on heading classes — matras (ि ु ू े ै ो ौ) and shirorekha must NEVER clip. Apply via a `.devanagari-safe` utility: `font-family: 'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif; line-height: 1.9;` Test every Hindi string visually for clipping.
- Font stack: `fontFamily: { display: ['Fraunces', 'serif'], sans: ['"Plus Jakarta Sans"', 'sans-serif'], deva: ['"Noto Sans Devanagari"', '"Plus Jakarta Sans"', 'sans-serif'] }`.
- When `lang='hi'`, apply `.devanagari-safe` globally on `<html>` via the layout (set `lang` attribute dynamically on the client after mount — do NOT flip it during SSR to avoid hydration mismatch; instead scope it to Hindi-text elements with the utility class).

**Responsive layout specs:**
- **Mobile (<768px):** single column, generous 20px side padding, 48px minimum tap targets, 16px body minimum. Section vertical rhythm 56–72px. Bottom `MobileDock` fixed, height 64px + `env(safe-area-inset-bottom)`.
- **Desktop (≥1024px):** content max-width 1120px, two-column editorial layouts (DoctorCard: photo left / text right; Location: map left / info right). Dock hidden ≥ md; CTAs live inline in header + hero.
- **Safe-area:** `MobileDock` and any bottom sheets must use `padding-bottom: calc(1rem + env(safe-area-inset-bottom))`. Add `<meta name="viewport-fit=cover">` via Next viewport export.
- **No horizontal overflow ever:** audit with 320px-wide emulation. `overflow-x: clip` on body as a backstop, but fix root causes.

**Motion:**
- Framer Motion for: status pill transition, drawer spring, language toggle crossfade (150ms), section reveal on scroll (`whileInView`, subtle 12px y-shift, once).
- **Every animation must be wrapped in a `useReducedMotion()` check from Framer Motion** — if reduced, render final state instantly, no transitions.

---

## 5. EXACT CLINIC DATA & BILINGUAL CONTENT GUIDELINES

**These facts are VERIFIED. Do not alter, translate incorrectly, or invent anything:**

- **Clinic:** Mohini Clinic / मोहिनी क्लिनिक
- **Doctor:** Dr. Sangita Mishra / डा. संगीता मिश्रा
- **Qualifications (keep acronyms in Latin script even in Hindi):** B.A.M.S. (Mumbai), C.C.H. (Mumbai), C.G.O. (Mumbai), D. Pharma (Lucknow)
- **OPD:** Morning 10:00 AM – 2:00 PM (Mon–Sat) · Evening 6:00 PM – 7:00 PM (Mon–Sat) · Sunday: Closed
- **Address:** Mirzapur Road (Jaunpur–Bhadohi Rd), Ruhatta / Parmanatpur, Olandganj, Jaunpur, Uttar Pradesh 222002
- **Phone/WhatsApp:** +91 94511 62372 · WhatsApp: `https://wa.me/919451162372`
- **Google Maps rating:** 5.0 ★
- **Maps link:** `https://www.google.com/maps/place/Mohini+Clinic.+Dr.Sangita+Mishra/@25.7404924,82.6778284,17z/data=!4m6!3m5!1s0x39903bc774fdce39:0x66a9a14eaba59054!8m2!3d25.7404924!4d82.6778284!16s%2Fg%2F11f1vnx8c7`
- **Maps embed:** `https://maps.google.com/maps?q=25.7404924,82.6778284&z=16&output=embed`

**Hindi tone rules (non-negotiable):**
- Hindi must sound like a respectful, warm local clinic — using honorifics **आप, साहब, जी** where natural. NEVER robotic literal translation.
- Example standards:
  - "Book Appointment" → **"अपॉइंटमेंट बुक करें"** (not the stiffer "नियुक्ति आरक्षित करें")
  - "Open Now" → **"अभी खुला है"** · "Closed Today" → **"आज बंद है"**
  - "Sunday — clinic closed. Opens Monday 10 AM." → **"रविवार को क्लिनिक बंद रहता है। सोमवार सुबह 10 बजे से फिर मिलेंगे।"** (warm closing, not terse)
  - "We look forward to seeing you" → **"आपसे मिलकर खुशी होगी।"**
  - "Midday break, evening OPD at 6 PM" → **"अभी विश्राम का समय है। शाम की OPD 6:00 बजे से।"**
- Keep medical/credential terms and "OPD" in common usage (Indians say "OPD" naturally).
- Every string in `dictionary.ts` must be typed: `const dictionary = { en: {...}, hi: {...} } as const; export type Dict = typeof dictionary.en;` and the `hi` object must be type-checked against `Dict` so **no key can ever be missing in Hindi**.

**Content sections to write (both languages, natural not literal):**
Hero (clinic name, tagline about trusted family healthcare), DoctorCard (qualifications editorially listed), Services (general consultation & Ayurvedic wellness — do NOT invent specific treatments beyond general consultation; keep it honest and general), Schedule, Location, Booking, Footer.

---

## 6. FEATURE SPECIFICATIONS & EDGE CASES

### 6.1 Live IST Clinic Status Engine (`lib/ist-time.ts`)
- Compute current IST time via **pure string/UTC math, no device-tz dependence**:
  ```ts
  function getIstParts(now = new Date()) {
    const fmt = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata', hour12: false,
      weekday: 'short', hour: '2-digit', minute: '2-digit'
    });
    // parse parts → { weekday, hour, minute }
  }
  ```
- Status model:
  - `OPEN_MORNING` (Mon–Sat 10:00–14:00) → "Open Now • Closes in 1h 20m" / "अभी खुला है • 1 घंटे 20 मिनट में बंद होगा" (round minutes; hide segment when <1m)
  - `MIDDAY_BREAK` (Mon–Sat 14:00–18:00) → "Midday Break • Evening OPD at 6:00 PM"
  - `OPEN_EVENING` (Mon–Sat 18:00–19:00) → "Open Now • Closes in Xm"
  - `AFTER_HOURS` (Mon–Sat 19:00–24:00 & 00:00–10:00) → "Closed • Opens today/tomorrow at 10:00 AM"
  - `SUNDAY` → "Sunday Closed • Opens Monday 10:00 AM"
- **Hydration safety:** `ClinicStatusPill` renders a shimmer placeholder server-side and on first client paint; inside `useEffect`, compute status and start a `setInterval` (30s tick). Clean up interval on unmount. This guarantees zero hydration mismatch regardless of visitor timezone.
- Edge cases: exactly 10:00:00 → OPEN; exactly 14:00 → BREAK; countdown must never show negative values; DST does not apply to IST but the code must not assume fixed +05:30 offset if using Date arithmetic — always go through `Intl` with `timeZone: 'Asia/Kolkata'`.

### 6.2 Booking Flow (`BookingSheet` + `BookingForm`)
- **Mobile (<md):** trigger opens `vaul` `<Drawer>` (swipeable, snapPoints `['auto']`, drag handle, scrim `rgba(23,35,34,0.5)`).
- **Desktop (≥md):** same content rendered in a centered Framer Motion modal (same component, different shell — keep one `BookingForm` source of truth).
- Flow (aim for <30 seconds, 3 taps minimum):
  1. **Date:** Quick pills **Today / कल (Tomorrow)** + native date input. If selected date is **Sunday**, show an amber inline warning: "रविवार को क्लिनिक बंद है — सोमवार चुनें" and disable the WhatsApp button until a valid date is chosen.
  2. **Session:** Two cards — Morning (10:00 AM–2:00 PM) / Evening (6:00 PM–7:00 PM). If Today is selected and current IST time is past a session's start, mark that session "कल के लिए चुनें / unavailable today" gracefully (still selectable for tomorrow re-selection prompt).
  3. **Symptom chips:** tap-to-select multi-chips (General checkup / बुखार-ज्वर, Stomach / पेट, BP-Sugar / बी.पी.-शुगर, Skin / त्वचा, Other / अन्य). Chips are optional.
  4. **Name + optional age field** (name required, age optional).
  5. **Generate reference ID:** `MC-` + 4 alphanumeric uppercase chars (e.g., `MC-7K2P`), generated on submit.
  6. **Handoff:** Build WhatsApp URL with `encodeURIComponent` on the full message:
     ```ts
     const msg = `नमस्ते! मैं अपॉइंटमेंट बुक करना चाहता/चाहती हूँ।\nRef: MC-XXXX\nName: ...\nDate: ...\nSession: Morning/Evening\nSymptoms: ...`;
     window.open(`https://wa.me/919451162372?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
     ```
- Also persist the draft to `localStorage` via `LocalStorageAdapter.add()` (feeds `/desk`).
- After opening WhatsApp, show a `sonner` success toast: "WhatsApp opened — refer to {refId} / व्हाट्सएप खुल गया — {refId} का उल्लेख करें".

### 6.3 `/desk` Internal Route
- Not linked anywhere in public UI. Renders a PIN pad (4-digit, PIN = `1947` — configurable const in `desk-store.ts`).
- Wrong PIN: gentle shake + toast, max 5 attempts then 60s cooldown.
- On success: table/list of appointments from `DataAdapter` (name, ref ID, date, session, symptoms, timestamp), with "Clear week" action (double-confirm).
- PIN screen state must not leak into `localStorage`; store only a session flag in `sessionStorage`.

### 6.4 Doctor Photo Fallback
- `/public/doctor.jpg` may or may not exist. In `DoctorCard`, use a client component that tries `<img src="/doctor.jpg">` with `onError` → swap to an **editorial monogram fallback**: emerald circle, cream "S" in Fraunces with a thin terracotta ring, subtle sage texture. Never show a broken-image icon. Set explicit width/height + `priority` (eager) since it's above the fold on mobile.

### 6.5 Share Clinic Card (`ShareClinicCard`)
- If `navigator.share` exists → native share with `{ title: 'Mohini Clinic — Dr. Sangita Mishra', text: <short bilingual blurb>, url: window.location.href }`.
- Fallback (desktop/unsupported): copy URL to clipboard + `sonner` toast "Link copied / लिंक कॉपी हो गया".
- Same pattern for the **Copy Address** button with the full postal address.

### 6.6 MobileDock
- Fixed bottom bar on <md: three actions — **Call** (`tel:+919451162372`), **WhatsApp** (green-tinted, `wa.me` link), **Book** (terracotta, opens BookingSheet).
- Hide the dock when BookingSheet is open (avoid double overlays). Add `pb-[env(safe-area-inset-bottom)]`. Add bottom page padding equal to dock height so footer content is never obscured.

---

## 7. LOCAL SEO & PERFORMANCE CHECKLIST

- **JSON-LD in `layout.tsx`** (`<script type="application/ld+json" dangerouslySetInnerHTML>`), a `MedicalClinic` node with:
  - `name`: "Mohini Clinic", `medicalSpecialty`: "PrimaryCare" (include an Ayurvedic/GeneralPractice flavor via `additionalType` if desired — keep truthful)
  - `address` (PostalAddress, full string above), `telephone`: "+919451162372", `openingHoursSpecification` for Mo–Sa 10:00–14:00 and 18:00–19:00, `geo`: lat 25.7404924 / lng 82.6778284, `aggregateRating` { ratingValue: 5.0, bestRating: 5 }, plus a nested/linked `Physician` node for Dr. Sangita Mishra with her `medicalDegree` values (B.A.M.S., C.C.H., C.G.O., D. Pharma).
- **Metadata API in `layout.tsx`:** title "Mohini Clinic — Dr. Sangita Mishra | Jaunpur", description bilingual-friendly English, `openGraph` with `images: ['/og-image.png']`, `twitter:card: summary_large_image`. **Generate `og-image.png`** (1200×630): cream background, emerald Fraunces clinic name, terracotta accent line, "5.0 ★" badge — create it programmatically (e.g., a small Node canvas/SVG→PNG script or a static SVG converted at build; if PNG generation is impractical in this environment, ship `public/og-image.svg` AND a simple generated PNG placeholder, and document the swap).
- **Map iframe:** lazy — render via IntersectionObserver or Next `<Image>`-free `<iframe loading="lazy" title="Mohini Clinic map" class="rounded-2xl">` only when the Location section nears viewport; show a static sage placeholder with the pin icon before load.
- **Performance:** no layout CLS (explicit dimensions on all media), `next/font` auto-optimization, no heavy animation libraries beyond Framer Motion, target LCP < 2.5s on emulated Moto G4 / 4G.
- **Accessibility:** all interactive elements keyboard-reachable, drawer focus-trapped (vaul handles this), `aria-label` on icon-only buttons, contrast ≥ 4.5:1 (verify terracotta on cream for large text only; use emerald for small text on light bg), `prefers-reduced-motion` honored everywhere.

---

## 8. ANTIGRAVITY SELF-VERIFICATION CHECKLIST

Run and pass ALL of the following before declaring done. Report results for each:

**Build & code quality:**
1. `npm run lint` → 0 errors, 0 warnings.
2. `npx tsc --noEmit` → 0 errors (strict mode).
3. `npm run build` → succeeds; note route sizes; no page exceeds ~200KB first-load JS.
4. Grep audit: no `new Date()` called directly in JSX render paths of client components (only inside `useEffect`/handlers); no `localStorage` access outside `useEffect`/event handlers.

**Runtime checks (`npm run dev` + browser):**
5. Load page → no hydration warnings in console (check with React strict dev mode).
6. Toggle language → all strings switch, Hindi matras render without clipping (visually inspect headings AND body at 320px width), refresh page → Hindi persists (localStorage).
7. Verify status engine by temporarily mocking `getIstNow` inputs for: Mon 11:00 (OPEN), Mon 15:00 (BREAK), Mon 18:30 (OPEN evening), Mon 21:00 (CLOSED, opens tomorrow), Sunday any time (SUNDAY CLOSED) — all five states render correct copy in both languages.
8. Booking flow end-to-end: open drawer on mobile emulation → pick Tomorrow → Evening → 2 chips → name → submit → confirm `wa.me/919451162372?text=` URL is correctly percent-encoded and opens; confirm `MC-XXXX` toast; confirm record appears in `/desk` after PIN `1947`.
9. Sunday date selection → warning shows, WhatsApp button disabled.
10. Delete/rename `/public/doctor.jpg` temporarily → monogram fallback renders, no broken image, restore file.
11. Copy Address + Share buttons → toast confirms; native share absent in desktop Chrome → clipboard fallback fires.
12. `/desk` wrong PIN ×5 → cooldown engages.

**Responsive & edge cases:**
13. Chrome DevTools: iPhone SE (375×667), Pixel 7 (412×915), 320px width, iPad (768), desktop (1440) — **zero horizontal scrollbars** at every width; dock respects safe-area (test with iPhone 14 Pro emulation).
14. Lighthouse (mobile, throttled): Performance ≥ 90, Accessibility ≥ 95, SEO = 100, Best Practices ≥ 95.
15. Validate JSON-LD with Google Rich Results expectations (manual field audit — `MedicalClinic`, `Physician`, `openingHoursSpecification`, `aggregateRating` all present and well-formed).
16. OS-level reduced-motion setting → all animations disabled, content fully visible.

**Final gate:** Only after all 16 checks pass, produce a short summary: what was built, any deviations from this spec (there should be none without explicit justification), and the exact commands to deploy (`git init`, push, `vercel` or Vercel Git import — document in README.md with env-var-free zero-config note).
```