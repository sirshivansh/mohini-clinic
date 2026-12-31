'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Copy,
  Download,
  FileImage,
  Globe,
  HeartHandshake,
  MapPin,
  Phone,
  Plus,
  Printer,
  Smartphone,
  Users,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useLang } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';

const GUIDE_CONTENT = {
  en: {
    eyebrow: 'PATIENT GUIDE',
    title: 'Mohini Clinic — Patient Website & Online Booking Guide',
    subtitle: 'A simple guide for patients and families — Namaste, welcome!',
    printBtn: 'Print / Save PDF',
    backBtn: 'Back to Clinic',
    openPortal: 'Open Patient Portal',
    copyUpi: 'Copy UPI ID',
    upiCopied: 'UPI ID copied!',
    sec1Title: '1. Welcome to Mohini Clinic',
    docName: 'Dr. Sangita Mishra',
    docCreds: 'B.A.M.S. (Mumbai), C.G.O. (Mumbai), C.C.H. (Mumbai), D. Pharma (Lucknow)',
    docExp: '28 Years of Trusted Clinical Experience (8 yrs Mumbai, 20 yrs Jaunpur)',
    infoRows: [
      { label: 'Website', value: 'https://mohini-clinic.vercel.app' },
      { label: 'Phone & WhatsApp', value: '+91 96486 56667' },
      {
        label: 'Address',
        value:
          'Mirzapur Road (Jaunpur–Bhadohi Rd), Ruhatta / Parmanatpur, Olandganj, Jaunpur, Uttar Pradesh 222002',
      },
      {
        label: 'OPD Timings',
        value:
          'Monday to Saturday • Morning 10:00 AM – 2:00 PM | Evening 6:00 PM – 7:00 PM • Sunday Closed',
      },
      {
        label: 'Areas of Care',
        value:
          "Women's Health & Gynecology (C.G.O.) • Child Health & Pediatrics (C.C.H.) • General & Family Medicine (D. Pharma) • Holistic Ayurvedic Care (B.A.M.S.)",
      },
    ],
    tip1: 'Tip: Save our WhatsApp number (+91 96486 56667) in your phone. We are always ready to help you.',
    sec2Title: '2. Using the Website in Seconds (No Login Needed)',
    sec2Points: [
      'Switch Language (EN / Hindi): tap the top-right button anytime to read the whole website in Hindi or English.',
      'Check Live Clinic Status: the live IST clock shows OPEN, MIDDAY BREAK or CLOSED. Check before leaving home.',
      '1-Tap Call & Directions: tap “Call Clinic” to call directly, or “Directions” to open Google Maps.',
    ],
    guestTitle: '30-Second WhatsApp Booking (Guest Mode)',
    guestSteps: [
      'Tap “Book OPD” (or tap any Area of Care tile).',
      'Pick today, tomorrow or another date (Sundays and past slots are automatically blocked) and choose the Morning or Evening session.',
      'Select symptoms or care area, enter the patient’s name, and tap “Book”.',
      'A Reference ID (MC-XXXX) is created and WhatsApp opens with your message ready — just tap “Send”!',
    ],
    tip2: 'Tip: Note down your Reference ID (MC-XXXX) and mention it when you visit.',
    sec3Title: '3. Create Your Free Patient Account',
    sec3Intro:
      'A free account takes about 1 minute and keeps all your visits and prescriptions safe in one place.',
    sec3Steps: [
      'Tap “Portal” on the website (or visit https://mohini-clinic.vercel.app/signup).',
      'Sign up with your 10-digit mobile number and a password. Email is optional!',
      'Automatic History Sync: if you have already visited Mohini Clinic using the same mobile number, your past visits, doctor’s advice and digital prescription photos appear in your account automatically.',
    ],
    sec4Title: '4. One Account for Your Whole Family',
    sec4Points: [
      'In your Patient Portal (/patient), add Family Member Profiles — Self, Spouse, Child, Parent, Other — under the same mobile number.',
      'While booking, choose which family member the visit is for, so each person’s health history stays separate.',
    ],
    sec5Title: '5. In-Clinic or Online Video Consultation & Easy Payments',
    sec5Intro:
      'In /patient, choose “In-Clinic OPD” or “Online Video Consultation”, then select the date and session, family member and symptoms.',
    payTitle: 'Two Easy Payment Options (No Extra Fees)',
    pay1Title: 'Pay at Clinic',
    pay1Text: 'Book now and pay by cash or UPI QR at the clinic counter.',
    pay2Title: 'Direct UPI Payment (0% fee)',
    pay2Text:
      "Tap to open GPay / PhonePe / Paytm (or copy the UPI ID below), pay the consultation fee, enter your UTR / transaction number (optional), and tap “I've Paid via UPI”. Dr. Sangita will verify and confirm your booking.",
    sec6Title: '6. Past Visits, Digital Prescriptions & Video Calls',
    sec6Points: [
      "My Appointments: track live status (PENDING, CONFIRMED, COMPLETED) and read the doctor's notes and advice anytime.",
      'View & Download Digital Parcha (Prescription): never worry about losing a paper prescription. Tap “View Parcha” on any past visit to view or download the prescription or report photo.',
      'Online Video Consultation: at your appointment time, tap “Join Video Call” to enter the private video room and live chat in your browser. No extra app needed.',
    ],
    sec7Title: '7. Install as an App on Your Phone',
    sec7Points: [
      'Android (Chrome): open mohini-clinic.vercel.app → tap the “Install App” popup (or the 3-dot browser menu → “Add to Home screen”).',
      'iPhone (Safari): open the website → tap the Share icon → tap “Add to Home Screen”.',
    ],
    bringTitle: 'What to Bring for Your Visit',
    bringItems: [
      'Previous prescriptions',
      'Recent lab reports',
      'A list of current medicines',
    ],
    closingQuote: '“Warm, attentive healthcare for women, children & families in Jaunpur.”',
    closingSign: 'Thank you — The Mohini Clinic Family',
  },
  hi: {
    eyebrow: 'मरीज़ गाइड',
    title: 'मोहिनी क्लिनिक — मरीज़ वेबसाइट और ऑनलाइन बुकिंग गाइड',
    subtitle: 'मरीज़ों और परिवारों के लिए एक सरल गाइड — नमस्ते, आपका स्वागत है!',
    printBtn: 'प्रिंट / PDF सेव करें',
    backBtn: 'क्लिनिक पेज पर लौटें',
    openPortal: 'मरीज़ पोर्टल खोलें',
    copyUpi: 'UPI कॉपी करें',
    upiCopied: 'UPI आईडी कॉपी हो गई!',
    sec1Title: '1. मोहिनी क्लिनिक में आपका स्वागत है',
    docName: 'डॉ. संगीता मिश्रा',
    docCreds: 'B.A.M.S. (मुंबई), C.G.O. (मुंबई), C.C.H. (मुंबई), D. Pharma (लखनऊ)',
    docExp: '28 वर्षों का भरोसेमंद चिकित्सा अनुभव (8 वर्ष मुंबई, 20 वर्ष जौनपुर)',
    infoRows: [
      { label: 'वेबसाइट', value: 'https://mohini-clinic.vercel.app' },
      { label: 'फ़ोन और व्हाट्सएप', value: '+91 96486 56667' },
      {
        label: 'पता',
        value:
          'मिर्ज़ापुर रोड (जौनपुर–भदोही रोड), रुहट्टा / परमानतपुर, ओलंदगंज, जौनपुर, उत्तर प्रदेश 222002',
      },
      {
        label: 'ओपीडी का समय',
        value:
          'सोमवार से शनिवार • सुबह 10:00 – दोपहर 2:00 | शाम 6:00 – 7:00 • रविवार बंद',
      },
      {
        label: 'इलाज के क्षेत्र',
        value:
          'महिला स्वास्थ्य एवं स्त्री रोग (C.G.O.) • बाल स्वास्थ्य एवं शिशु रोग (C.C.H.) • सामान्य एवं पारिवारिक चिकित्सा (D. Pharma) • समग्र आयुर्वेदिक देखभाल (B.A.M.S.)',
      },
    ],
    tip1: 'सलाह : हमारा व्हाट्सएप नंबर (+91 96486 56667) अपने फ़ोन में सेव कर लें। हम आपकी मदद के लिए हमेशा तैयार हैं।',
    sec2Title: '2. वेबसाइट का इस्तेमाल कुछ ही सेकंड में (लॉगिन ज़रूरी नहीं)',
    sec2Points: [
      'भाषा बदलें (EN / Hindi): पूरी वेबसाइट हिंदी या अंग्रेज़ी में पढ़ने के लिए कभी भी ऊपर दाईं ओर के बटन पर टैप करें।',
      'क्लिनिक की लाइव स्थिति देखें: लाइव भारतीय समय घड़ी OPEN (खुला), MIDDAY BREAK (दोपहर का विराम) या CLOSED (बंद) दिखाती है। घर से निकलने से पहले देख लें।',
      'एक टैप में कॉल और रास्ता: सीधे कॉल करने के लिए “Call Clinic” और गूगल मैप्स खोलने के लिए “Directions” पर टैप करें।',
    ],
    guestTitle: '30 सेकंड में व्हाट्सएप बुकिंग (गेस्ट मोड)',
    guestSteps: [
      '“Book OPD” (या इलाज के किसी भी क्षेत्र के बॉक्स) पर टैप करें।',
      'आज, कल या कोई और तारीख चुनें (रविवार और बीता हुआ समय अपने-आप बंद रहता है), फिर सुबह या शाम का सत्र चुनें।',
      'लक्षण या इलाज का क्षेत्र चुनें, मरीज़ का नाम लिखें और “Book” पर टैप करें।',
      'एक रेफ़रेंस आईडी (MC-XXXX) बनती है और आपका संदेश तैयार होकर व्हाट्सएप खुल जाता है — बस “Send” दबाएँ!',
    ],
    tip2: 'सलाह : अपनी रेफ़रेंस आईडी (MC-XXXX) लिख लें और क्लिनिक आने पर बताएँ।',
    sec3Title: '3. अपना मुफ़्त मरीज़ खाता बनाएँ',
    sec3Intro:
      'मुफ़्त खाता लगभग 1 मिनट में बन जाता है और आपकी सभी विज़िट और पर्चे एक जगह सुरक्षित रखता है।',
    sec3Steps: [
      'वेबसाइट पर “Portal” पर टैप करें (या https://mohini-clinic.vercel.app/signup खोलें)।',
      'अपने 10 अंकों के मोबाइल नंबर और पासवर्ड से साइन अप करें। ईमेल देना ज़रूरी नहीं है!',
      'पुराना रिकॉर्ड अपने-आप: अगर आप इसी मोबाइल नंबर से पहले मोहिनी क्लिनिक आ चुके हैं, तो पिछली विज़िट, डॉक्टर की सलाह और डिजिटल पर्चे की फ़ोटो आपके खाते में अपने-आप दिखाई देंगी।',
    ],
    sec4Title: '4. पूरे परिवार के लिए एक खाता',
    sec4Points: [
      'मरीज़ पोर्टल (/patient) में उसी मोबाइल नंबर पर परिवार के सदस्यों की प्रोफ़ाइल जोड़ें — स्वयं, जीवनसाथी, बच्चा, माता/पिता, अन्य।',
      'बुकिंग करते समय चुनें कि विज़िट किस सदस्य के लिए है, ताकि हर व्यक्ति का स्वास्थ्य रिकॉर्ड अलग और व्यवस्थित रहे।',
    ],
    sec5Title: '5. क्लिनिक में या वीडियो पर परामर्श और आसान भुगतान',
    sec5Intro:
      '/patient में “In-Clinic OPD” (क्लिनिक में) या “Online Video Consultation” (वीडियो परामर्श) चुनें, फिर तारीख/सत्र, परिवार का सदस्य और लक्षण चुनें।',
    payTitle: 'भुगतान के दो आसान विकल्प (कोई अतिरिक्त शुल्क नहीं)',
    pay1Title: 'क्लिनिक पर भुगतान',
    pay1Text: 'अभी बुक करें और क्लिनिक काउंटर पर नकद या UPI QR से भुगतान करें।',
    pay2Title: 'सीधा UPI भुगतान (0% शुल्क)',
    pay2Text:
      'GPay / PhonePe / Paytm खोलने के लिए टैप करें (या नीचे UPI आईडी कॉपी करें), परामर्श शुल्क भरें, चाहें तो UTR / ट्रांज़ैक्शन नंबर लिखें, और “I\'ve Paid via UPI” पर टैप करें। डॉ. संगीता जाँचकर आपकी बुकिंग पक्की करेंगी।',
    sec6Title: '6. पुरानी विज़िट, डिजिटल पर्चे और वीडियो कॉल',
    sec6Points: [
      'My Appointments (मेरी अपॉइंटमेंट): स्थिति लाइव देखें — PENDING (लंबित), CONFIRMED (पक्की), COMPLETED (पूरी) — और डॉक्टर के नोट्स / सलाह कभी भी पढ़ें।',
      'डिजिटल पर्चा देखें और डाउनलोड करें: कागज़ का पर्चा खोने की चिंता नहीं — किसी भी पिछली विज़िट पर “View Parcha” टैप करके पर्चे या रिपोर्ट की फ़ोटो देखें या डाउनलोड करें।',
      'ऑनलाइन वीडियो परामर्श: अपॉइंटमेंट के समय “Join Video Call” टैप करें और ब्राउज़र में ही निजी वीडियो रूम व लाइव चैट का उपयोग करें — किसी अलग ऐप की ज़रूरत नहीं।',
    ],
    sec7Title: '7. फ़ोन पर ऐप की तरह इंस्टॉल करें और त्वरित सहायता',
    sec7Points: [
      'एंड्रॉइड (Chrome): mohini-clinic.vercel.app खोलें → “Install App” पॉपअप पर टैप करें (या ब्राउज़र के 3 बिंदु वाले मेन्यू से “Add to Home screen”)।',
      'आईफ़ोन (Safari): वेबसाइट खोलें → Share आइकन टैप करें → “Add to Home Screen” टैप करें।',
    ],
    bringTitle: 'विज़िट पर क्या लाएँ',
    bringItems: [
      'पुराने पर्चे',
      'हाल की लैब रिपोर्ट',
      'चल रही दवाओं की सूची',
    ],
    closingQuote: '“जौनपुर में महिलाओं, बच्चों और परिवारों के लिए स्नेहपूर्ण और ध्यानपूर्ण स्वास्थ्य सेवा।”',
    closingSign: 'धन्यवाद जी — मोहिनी क्लिनिक परिवार',
  },
} as const;

export default function PatientGuidePage() {
  const { lang } = useLang();
  const c = GUIDE_CONTENT[lang];
  const hiClass = lang === 'hi' ? 'devanagari-safe' : '';

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(CLINIC.upiId);
      toast.success(c.upiCopied);
    } catch {
      toast.error('Could not copy UPI ID.');
    }
  };

  return (
    <div className="min-h-screen bg-paper pb-16">
      {/* Screen-only Header */}
      <header className="print:hidden sticky top-0 z-40 px-3 sm:px-4 pt-3 pb-1">
        <div className="max-w-[920px] mx-auto bg-white/95 backdrop-blur-md border-[1.5px] border-ink/15 rounded-[20px] px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical hover:underline"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className={lang === 'hi' ? 'font-deva text-xs normal-case tracking-normal' : ''}>
              {c.backBtn}
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle />
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-botanical text-ivory text-xs font-semibold tactile-btn"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className={lang === 'hi' ? 'font-deva' : ''}>{c.printBtn}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[920px] mx-auto px-3 sm:px-4 pt-4 space-y-4">
        {/* Hero Banner */}
        <section className="bento-tile bg-botanical text-ivory p-6 sm:p-8 border-b-4 border-b-vermilion space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-vermilion text-ivory flex items-center justify-center shrink-0">
                <Plus className="w-4 h-4 stroke-[3]" />
              </span>
              <span className={`font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B7E4D4] ${lang === 'hi' ? 'font-deva text-xs tracking-normal normal-case' : ''}`}>
                {c.eyebrow}
              </span>
            </div>

            <Link
              href="/signup"
              className="print:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-ivory/15 border border-ivory/25 text-xs font-semibold text-ivory hover:bg-ivory hover:text-botanical transition-colors"
            >
              <span className={lang === 'hi' ? 'font-deva' : ''}>{c.openPortal}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <h1
            className={`font-display text-2xl sm:text-4xl font-semibold text-ivory leading-tight ${
              lang === 'hi' ? '!font-deva !leading-[1.4]' : ''
            }`}
          >
            {c.title}
          </h1>
          <p className={`text-sm sm:text-base text-ivory/85 ${hiClass}`}>
            {c.subtitle}
          </p>
        </section>

        {/* Section 1: Welcome + Table */}
        <section className="bento-tile bg-white p-5 sm:p-7 space-y-4">
          <h2 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg sm:text-xl font-semibold ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
            {c.sec1Title}
          </h2>

          <div className="space-y-1">
            <p className={`font-display text-xl font-semibold text-ink ${lang === 'hi' ? '!font-deva' : ''}`}>
              {c.docName}
            </p>
            <p className={`text-xs sm:text-sm text-ink/80 font-mono ${lang === 'hi' ? 'font-deva' : ''}`}>
              {c.docCreds}
            </p>
            <p className={`text-sm text-botanical font-semibold ${hiClass}`}>
              {c.docExp}
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border-[1.5px] border-botanical/20 divide-y divide-botanical/15">
            {c.infoRows.map((row) => (
              <div key={row.label} className="grid grid-cols-1 sm:grid-cols-12">
                <div className={`sm:col-span-4 bg-botanical text-ivory px-4 py-2.5 text-xs sm:text-sm font-semibold ${lang === 'hi' ? 'font-deva' : ''}`}>
                  {row.label}
                </div>
                <div className={`sm:col-span-8 bg-white px-4 py-2.5 text-xs sm:text-sm text-ink/90 ${hiClass}`}>
                  {row.value}
                </div>
              </div>
            ))}
          </div>

          <p className={`rounded-xl bg-amber-50 border border-amber-300 px-4 py-2.5 text-xs sm:text-sm font-medium text-amber-950 ${hiClass}`}>
            {c.tip1}
          </p>
        </section>

        {/* Section 2: Quick Use + Guest Mode */}
        <section className="bento-tile bg-white p-5 sm:p-7 space-y-5">
          <div className="space-y-3">
            <h2 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg sm:text-xl font-semibold ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
              {c.sec2Title}
            </h2>
            <ul className="space-y-2.5">
              {c.sec2Points.map((pt, i) => {
                const Icons = [Globe, Phone, MapPin];
                const Icon = Icons[i] ?? Globe;
                return (
                  <li key={pt} className="flex items-start gap-3 p-3.5 rounded-2xl bg-paper border border-ink/10 text-sm text-ink/85">
                    <Icon className="w-4 h-4 text-vermilion shrink-0 mt-1" aria-hidden="true" />
                    <span className={hiClass}>{pt}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg font-semibold ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
              {c.guestTitle}
            </h3>
            <ol className="space-y-2.5">
              {c.guestSteps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 p-3.5 rounded-2xl bg-paper border border-ink/10 text-sm text-ink/85">
                  <span className="w-6 h-6 rounded-full bg-botanical text-ivory font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className={hiClass}>{step}</span>
                </li>
              ))}
            </ol>
            <p className={`rounded-xl bg-amber-50 border border-amber-300 px-4 py-2.5 text-xs sm:text-sm font-medium text-amber-950 ${hiClass}`}>
              {c.tip2}
            </p>
          </div>
        </section>

        {/* Section 3 & 4 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="bento-tile bg-white p-5 sm:p-6 space-y-3.5">
            <h2 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg font-semibold ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
              {c.sec3Title}
            </h2>
            <p className={`text-sm text-ink/75 ${hiClass}`}>{c.sec3Intro}</p>
            <ol className="space-y-2.5">
              {c.sec3Steps.map((step, i) => (
                <li key={step} className="flex items-start gap-2.5 p-3 rounded-xl bg-paper border border-ink/10 text-xs sm:text-sm text-ink/85">
                  <span className="w-5 h-5 rounded-full bg-botanical text-ivory font-mono text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className={hiClass}>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="bento-tile bg-white p-5 sm:p-6 space-y-3.5">
            <h2 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg font-semibold flex items-center gap-2 ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
              <Users className="w-4 h-4 shrink-0" />
              <span>{c.sec4Title}</span>
            </h2>
            <ul className="space-y-2.5">
              {c.sec4Points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 p-3 rounded-xl bg-paper border border-ink/10 text-xs sm:text-sm text-ink/85">
                  <span className="w-2 h-2 rounded-full bg-vermilion shrink-0 mt-2" />
                  <span className={hiClass}>{pt}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Section 5: Payments */}
        <section className="bento-tile bg-white p-5 sm:p-7 space-y-4">
          <h2 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg sm:text-xl font-semibold ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
            {c.sec5Title}
          </h2>
          <p className={`text-sm text-ink/80 ${hiClass}`}>{c.sec5Intro}</p>

          <h3 className={`font-display text-base font-semibold text-botanical ${lang === 'hi' ? '!font-deva' : ''}`}>
            {c.payTitle}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-paper border border-ink/10 space-y-1.5">
              <p className={`font-semibold text-sm text-ink flex items-center gap-2 ${lang === 'hi' ? 'font-deva' : ''}`}>
                <span className="w-5 h-5 rounded-full bg-botanical text-ivory font-mono text-[11px] flex items-center justify-center">1</span>
                {c.pay1Title}
              </p>
              <p className={`text-xs sm:text-sm text-ink/80 ${hiClass}`}>{c.pay1Text}</p>
            </div>

            <div className="p-4 rounded-2xl bg-botanical-mint/60 border border-botanical/25 space-y-2.5">
              <p className={`font-semibold text-sm text-ink flex items-center gap-2 ${lang === 'hi' ? 'font-deva' : ''}`}>
                <span className="w-5 h-5 rounded-full bg-botanical text-ivory font-mono text-[11px] flex items-center justify-center">2</span>
                {c.pay2Title}
              </p>
              <p className={`text-xs sm:text-sm text-ink/80 ${hiClass}`}>{c.pay2Text}</p>
              <div className="flex items-center justify-between gap-2 bg-white border border-botanical/25 rounded-xl px-3 py-2">
                <span className="font-mono text-xs font-semibold text-ink truncate">
                  {CLINIC.upiId}
                </span>
                <button
                  type="button"
                  onClick={copyUpi}
                  className="print:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-botanical text-ivory text-[11px] font-semibold shrink-0"
                >
                  <Copy className="w-3 h-3" />
                  {c.copyUpi}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Digital Parcha & Video */}
        <section className="bento-tile bg-white p-5 sm:p-7 space-y-3.5">
          <h2 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg sm:text-xl font-semibold ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
            {c.sec6Title}
          </h2>
          <ul className="space-y-2.5">
            {c.sec6Points.map((pt, i) => {
              const Icons = [HeartHandshake, FileImage, Video];
              const Icon = Icons[i] ?? FileImage;
              return (
                <li key={pt} className="flex items-start gap-3 p-3.5 rounded-2xl bg-paper border border-ink/10 text-sm text-ink/85">
                  <Icon className="w-4 h-4 text-botanical shrink-0 mt-1" />
                  <span className={hiClass}>{pt}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Section 7 + What to Bring */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="bento-tile bg-white p-5 sm:p-6 space-y-3.5">
            <h2 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg font-semibold flex items-center gap-2 ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>{c.sec7Title}</span>
            </h2>
            <ul className="space-y-2.5">
              {c.sec7Points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 p-3 rounded-xl bg-paper border border-ink/10 text-xs sm:text-sm text-ink/85">
                  <Download className="w-4 h-4 text-vermilion shrink-0 mt-0.5" />
                  <span className={hiClass}>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bento-tile bg-white p-5 sm:p-6 space-y-3.5">
            <h2 className={`px-3.5 py-2 rounded-xl bg-botanical-mint text-botanical-dark font-display text-lg font-semibold ${lang === 'hi' ? '!font-deva !leading-[1.5]' : ''}`}>
              {c.bringTitle}
            </h2>
            <ul className="space-y-2.5">
              {c.bringItems.map((item) => (
                <li key={item} className="flex items-center gap-2.5 p-3 rounded-xl bg-paper border border-ink/10 text-sm font-medium text-ink">
                  <span className="w-2 h-2 rounded-full bg-vermilion shrink-0" />
                  <span className={hiClass}>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Closing Banner */}
        <section className="bento-tile bg-botanical text-ivory p-6 text-center space-y-1.5">
          <p className={`text-base sm:text-lg font-medium ${hiClass}`}>
            {c.closingQuote}
          </p>
          <p className={`text-sm font-semibold text-[#B7E4D4] ${hiClass}`}>
            {c.closingSign}
          </p>
        </section>
      </main>
    </div>
  );
}
