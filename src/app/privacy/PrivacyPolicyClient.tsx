'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Cookie,
  Database,
  FileCheck2,
  FileText,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useLang } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';

const EFFECTIVE_DATE_EN = 'December 31, 2026';
const EFFECTIVE_DATE_HI = '31 दिसंबर 2026';

export function PrivacyPolicyClient() {
  const { lang } = useLang();
  const hi = lang === 'hi';

  const sections = hi
    ? [
        {
          num: '01',
          icon: Database,
          title: 'हम कौन-सी जानकारी एकत्र करते हैं',
          body: [
            'जब आप मोहिनी क्लिनिक पोर्टल पर खाता बनाते हैं या लॉगिन करते हैं, तो हम केवल आवश्यक जानकारी एकत्र करते हैं:',
          ],
          bullets: [
            'आपका पूरा नाम।',
            'आपका 10 अंकों का मोबाइल नंबर।',
            'पासवर्ड (सुरक्षित रूप से हैश करके स्टोर किया जाता है — हम आपका वास्तविक पासवर्ड नहीं देख सकते)।',
            'यदि आप "Google से जारी रखें (Continue with Google)" चुनते हैं, तो Google OAuth 2.0 के माध्यम से केवल बुनियादी Google प्रोफ़ाइल जानकारी — आपका नाम, ईमेल पता और Google अकाउंट आईडी।',
          ],
        },
        {
          num: '02',
          icon: FileCheck2,
          title: 'क्लिनिक रिकॉर्ड और डिजिटल पर्चे',
          body: [
            'जब आप अपना 10 अंकों का मोबाइल नंबर अपने खाते से जोड़ते हैं, तो पोर्टल आपको मोहिनी क्लिनिक में उसी नंबर पर दर्ज पुरानी वॉक-इन विज़िट, डॉक्टर के नोट्स और डिजिटल पर्चों (प्रिस्क्रिप्शन/रिपोर्ट फोटो) से जोड़ता है। इससे आप और आपका परिवार अपना पूरा इलाज इतिहास एक ही जगह सुरक्षित देख सकते हैं।',
          ],
        },
        {
          num: '03',
          icon: Cookie,
          title: 'कुकीज़ और लॉगिन सेशन',
          body: [
            'हम केवल एक आवश्यक HTTP-only सेशन कुकी (mohini_session) का उपयोग करते हैं ताकि मरीज़ और डॉक्टर सुरक्षित रूप से लॉगिन रहें। यह कुकी 90 दिनों तक मान्य रहती है और हर बार पोर्टल खोलने पर अपने-आप रीफ़्रेश हो जाती है।',
            'हम किसी भी विज्ञापन कुकी या थर्ड-पार्टी ट्रैकिंग कुकी का उपयोग नहीं करते।',
          ],
        },
        {
          num: '04',
          icon: FileText,
          title: 'आपकी जानकारी का उपयोग कैसे होता है',
          body: ['आपकी जानकारी का उपयोग केवल निम्नलिखित क्लिनिक सेवाओं के लिए किया जाता है:'],
          bullets: [
            'आपके मरीज़ या डॉक्टर खाते की सुरक्षित पहचान (authentication) और लॉगिन के लिए।',
            'आपका पिछला क्लिनिक विज़िट इतिहास और डिजिटल पर्चे दिखाने के लिए।',
            'इन-क्लिनिक या ऑनलाइन अपॉइंटमेंट बुक करने और (वैकल्पिक रूप से) WhatsApp बुकिंग पर भेजने के लिए।',
          ],
        },
        {
          num: '05',
          icon: Lock,
          title: 'डेटा सुरक्षा और साझाकरण',
          body: [
            'मरीज़ का डेटा और Google उपयोगकर्ता डेटा कभी भी किसी विज्ञापनदाता, ब्रोकर या थर्ड-पार्टी को बेचा, किराए पर दिया या साझा नहीं किया जाता।',
            'आपकी जानकारी सुरक्षित डेटाबेस और एन्क्रिप्टेड कनेक्शन (HTTPS) के माध्यम से केवल मोहिनी क्लिनिक के संचालन और मरीज़ देखभाल के लिए ही रखी जाती है।',
          ],
        },
        {
          num: '06',
          icon: Trash2,
          title: 'आपके अधिकार और डेटा हटाने का अनुरोध',
          body: [
            'आप किसी भी समय अपने पोर्टल खाते की जानकारी अपडेट करने या अपना पोर्टल खाता और व्यक्तिगत डेटा हटाने का अनुरोध कर सकते हैं।',
            `इसके लिए कृपया हमें ईमेल (${CLINIC.supportEmail}) या WhatsApp (${CLINIC.phoneDisplay}) पर अपने नाम और पंजीकृत 10 अंकों के मोबाइल नंबर के साथ संदेश भेजें। पहचान सत्यापित करने के बाद हम उचित समय में आपका अनुरोध पूरा करेंगे।`,
          ],
        },
      ]
    : [
        {
          num: '01',
          icon: Database,
          title: 'Information We Collect',
          body: [
            'When you register or sign in on the Mohini Clinic portal, we collect only the basic information needed to provide clinic services:',
          ],
          bullets: [
            'Your full name.',
            'Your 10-digit mobile number.',
            'Your password (securely hashed — we never store or see your plain-text password).',
            'If you choose "Continue with Google", basic Google profile information via Google OAuth 2.0: your name, email address, and Google account ID.',
          ],
        },
        {
          num: '02',
          icon: FileCheck2,
          title: 'Clinic Records & Digital Prescriptions',
          body: [
            'Linking your 10-digit mobile number connects your portal account to existing Mohini Clinic walk-in visits, consultation notes, and digital prescriptions (parchas) recorded under that number, so you and your family can view your visit history in one place.',
          ],
        },
        {
          num: '03',
          icon: Cookie,
          title: 'Cookies & Login Sessions',
          body: [
            'We use a single essential HTTP-only session cookie (mohini_session) strictly to keep patients and doctors signed in securely. It remains valid for up to 90 days and automatically refreshes when you visit the portal.',
            'We do not use advertising cookies or third-party tracking cookies.',
          ],
        },
        {
          num: '04',
          icon: FileText,
          title: 'How Your Information Is Used',
          body: ['Your information is used strictly for Mohini Clinic operations:'],
          bullets: [
            'Authenticating your patient or doctor account and keeping you signed in.',
            'Displaying your clinic visit history, follow-up dates, and digital parchas.',
            'Facilitating appointment bookings, including optional redirection to WhatsApp booking.',
          ],
        },
        {
          num: '05',
          icon: Lock,
          title: 'Data Sharing & Protection',
          body: [
            'Patient data and Google user data are never sold, rented, or shared with third-party advertisers or data brokers.',
            'All data is transmitted over HTTPS and stored securely for Mohini Clinic operations and direct patient care only.',
          ],
        },
        {
          num: '06',
          icon: Trash2,
          title: 'Your Rights & Data Deletion',
          body: [
            'You may request to update or delete your portal account and personal data at any time.',
            `Simply contact us by email at ${CLINIC.supportEmail} or on WhatsApp at ${CLINIC.phoneDisplay} with your name and registered 10-digit mobile number. Once verified, we will process your update or deletion request promptly.`,
          ],
        },
      ];

  return (
    <main className="min-h-screen bg-paper px-3 sm:px-4 py-6 sm:py-10">
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className={hi ? 'font-deva text-xs normal-case tracking-normal' : ''}>
              {hi ? 'होम पेज पर लौटें' : 'Back to Clinic'}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/terms"
              className={`font-semibold text-ink/70 hover:text-botanical underline underline-offset-4 ${
                hi ? 'font-deva text-xs' : 'font-mono text-[11px] uppercase tracking-wider'
              }`}
            >
              {hi ? 'सेवा की शर्तें' : 'Terms'}
            </Link>
            <LanguageToggle />
          </div>
        </div>

        {/* Hero header card */}
        <header className="bento-tile bg-white p-6 sm:p-8 shadow-[5px_5px_0px_#0B4F4A] border-botanical-dark space-y-4">
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-[10px] bg-botanical text-ivory flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <ShieldCheck className="w-4 h-4" />
            </span>
            <p
              className={`font-semibold text-vermilion ${
                hi ? 'font-deva text-xs' : 'font-mono text-[11px] uppercase tracking-[0.14em]'
              }`}
            >
              {hi ? 'मोहिनी क्लिनिक • कानूनी जानकारी' : 'MOHINI CLINIC • LEGAL'}
            </p>
          </div>

          <div className="space-y-2">
            <h1
              className={`font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight ${
                hi ? '!font-deva !leading-[1.35]' : ''
              }`}
            >
              {hi ? 'गोपनीयता नीति (Privacy Policy)' : 'Privacy Policy'}
            </h1>
            <p
              className={`text-sm sm:text-base text-ink/75 ${
                hi ? 'devanagari-safe !leading-[1.8]' : 'leading-relaxed'
              }`}
            >
              {hi
                ? 'मोहिनी क्लिनिक (डा. संगीता मिश्रा, जौनपुर) आपकी निजता का सम्मान करता है। यह नीति सरल भाषा में बताती है कि हम आपकी कौन-सी जानकारी लेते हैं, उसे कैसे सुरक्षित रखते हैं और आप उसे कैसे हटवा सकते हैं।'
                : 'Mohini Clinic (Dr. Sangita Mishra, Jaunpur) respects your privacy. This policy explains in plain language what information we collect, how we protect it, and how you can request updates or deletion.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-botanical-mint border border-botanical/20 font-mono text-[11px] font-semibold text-botanical-dark">
              <span className={hi ? 'font-deva text-xs' : ''}>
                {hi ? `प्रभावी एवं अंतिम अपडेट: ${EFFECTIVE_DATE_HI}` : `Effective / Last Updated: ${EFFECTIVE_DATE_EN}`}
              </span>
            </span>
          </div>
        </header>

        {/* Policy sections */}
        <div className="space-y-3.5">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.num}
                className="bento-tile bg-white p-5 sm:p-6 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-botanical-mint text-botanical shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-vermilion">
                      {hi ? `अनुभाग ${section.num}` : `SECTION ${section.num}`}
                    </p>
                    <h2
                      className={`font-display text-xl sm:text-2xl font-semibold text-ink ${
                        hi ? '!font-deva !leading-[1.4]' : 'leading-snug'
                      }`}
                    >
                      {section.title}
                    </h2>
                  </div>
                </div>

                <div className="space-y-2.5 sm:pl-12">
                  {section.body.map((para, i) => (
                    <p
                      key={i}
                      className={`text-sm sm:text-[15px] text-ink/80 ${
                        hi ? 'devanagari-safe !leading-[1.85]' : 'leading-relaxed'
                      }`}
                    >
                      {para}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-2 pt-1">
                      {section.bullets.map((item, i) => (
                        <li
                          key={i}
                          className={`flex items-start gap-2.5 text-sm sm:text-[15px] text-ink/85 ${
                            hi ? 'devanagari-safe !leading-[1.8]' : 'leading-relaxed'
                          }`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-botanical shrink-0 mt-2.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Contact card */}
        <section className="bento-tile bg-botanical text-ivory p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[10px] bg-vermilion text-ivory flex items-center justify-center shrink-0">
              <Plus className="w-4 h-4 stroke-[3]" aria-hidden="true" />
            </span>
            <h2
              className={`font-display text-xl sm:text-2xl font-semibold text-ivory ${
                hi ? '!font-deva' : ''
              }`}
            >
              {hi ? 'गोपनीयता एवं सहायता संपर्क' : 'Privacy & Support Contact'}
            </h2>
          </div>

          <p
            className={`text-sm text-ivory/80 ${
              hi ? 'devanagari-safe !leading-[1.8]' : 'leading-relaxed'
            }`}
          >
            {hi
              ? 'इस गोपनीयता नीति से जुड़े किसी भी सवाल, जानकारी सुधारने या खाता हटाने के लिए मोहिनी क्लिनिक से संपर्क करें:'
              : 'For any privacy questions, data updates, or account deletion requests, please contact Mohini Clinic:'}
          </p>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <a
              href={`mailto:${CLINIC.supportEmail}`}
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-ivory/10 border border-ivory/15 hover:bg-ivory/15 transition-colors break-all"
            >
              <Mail className="w-4 h-4 text-[#86E6C6] shrink-0" aria-hidden="true" />
              <span className="font-mono text-xs sm:text-sm text-ivory">
                {CLINIC.supportEmail}
              </span>
            </a>
            <a
              href={CLINIC.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-ivory/10 border border-ivory/15 hover:bg-ivory/15 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#86E6C6] shrink-0" aria-hidden="true" />
              <span className="font-mono text-xs sm:text-sm text-ivory">
                WhatsApp: {CLINIC.phoneDisplay}
              </span>
            </a>
          </div>

          <div className="pt-2 border-t border-ivory/15 space-y-1.5 text-xs sm:text-sm text-ivory/75">
            <p className="flex items-center gap-2 font-medium text-ivory/90">
              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {hi ? 'डा. संगीता मिश्रा — मोहिनी क्लिनिक' : 'Dr. Sangita Mishra — Mohini Clinic'} •{' '}
                <a href={`tel:${CLINIC.phoneRaw}`} className="font-mono hover:underline">
                  {CLINIC.phoneDisplay}
                </a>
              </span>
            </p>
            <p className={`flex items-start gap-2 ${hi ? 'devanagari-safe !leading-[1.7]' : ''}`}>
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-1" aria-hidden="true" />
              <span>{hi ? CLINIC.addressHi : CLINIC.addressEn}</span>
            </p>
          </div>
        </section>

        {/* Cross navigation footer */}
        <nav
          aria-label="Legal navigation"
          className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1 pb-6 text-xs"
        >
          <Link
            href="/"
            className="font-mono uppercase tracking-wider text-botanical hover:underline"
          >
            {hi ? '← होम पेज' : '← Home Page'}
          </Link>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/terms"
              className="font-mono uppercase tracking-wider text-ink/70 hover:text-botanical underline underline-offset-4"
            >
              {hi ? 'सेवा की शर्तें (Terms)' : 'Terms of Service'}
            </Link>
            <Link
              href="/login"
              className="font-mono uppercase tracking-wider text-ink/70 hover:text-botanical underline underline-offset-4"
            >
              {hi ? 'लॉगिन' : 'Sign In'}
            </Link>
          </div>
        </nav>
      </div>
    </main>
  );
}
