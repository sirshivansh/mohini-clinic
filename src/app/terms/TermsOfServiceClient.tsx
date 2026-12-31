'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarCheck,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useLang } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';

const EFFECTIVE_DATE_EN = 'December 31, 2026';
const EFFECTIVE_DATE_HI = '31 दिसंबर 2026';

export function TermsOfServiceClient() {
  const { lang } = useLang();
  const hi = lang === 'hi';

  const sections = hi
    ? [
        {
          num: '01',
          icon: CalendarCheck,
          title: 'सेवा का दायरा',
          body: [
            'मोहिनी क्लिनिक की वेबसाइट और मरीज़ पोर्टल निम्नलिखित सुविधाओं के लिए बनाए गए हैं:',
          ],
          bullets: [
            'लाइव क्लिनिक स्थिति (OPD खुला/बंद), समय और पते की जानकारी देखना।',
            'इन-क्लिनिक या ऑनलाइन अपॉइंटमेंट बुक करना (WhatsApp बुकिंग विकल्प सहित)।',
            'मोहिनी क्लिनिक द्वारा जारी आपकी डिजिटल विज़िट हिस्ट्री और डिजिटल पर्चे (प्रिस्क्रिप्शन) देखना और डाउनलोड करना।',
          ],
        },
        {
          num: '02',
          icon: AlertTriangle,
          title: 'चिकित्सा अस्वीकरण (Medical Disclaimer)',
          highlight: true,
          body: [
            'इस वेबसाइट और पोर्टल पर दी गई जानकारी केवल सामान्य सूचना और रिकॉर्ड-कीपिंग के उद्देश्य से है। यह किसी प्रत्यक्ष शारीरिक जांच या डॉक्टर के व्यक्तिगत परामर्श का विकल्प नहीं है।',
            'आपातकालीन स्थिति (Medical Emergency) के लिए इस पोर्टल या WhatsApp का उपयोग न करें। किसी भी गंभीर या तत्काल समस्या में तुरंत स्थानीय आपातकालीन सेवाओं (108 / 112) से संपर्क करें या नज़दीकी अस्पताल जाएँ।',
          ],
        },
        {
          num: '03',
          icon: UserCheck,
          title: 'खाते और जानकारी की ज़िम्मेदारी',
          body: [
            'मरीज़ अपने खाते में सही और सटीक जानकारी दर्ज करने के लिए स्वयं ज़िम्मेदार हैं:',
          ],
          bullets: [
            'अपने क्लिनिक रिकॉर्ड जोड़ते समय केवल अपना ही 10 अंकों का मोबाइल नंबर दर्ज करें।',
            'अपने लॉगिन पासवर्ड और डिवाइस को सुरक्षित रखें ताकि कोई अन्य व्यक्ति आपके रिकॉर्ड न देख सके।',
            'यदि आपको अपने खाते में कोई गलत जानकारी या अनधिकृत गतिविधि दिखे, तो तुरंत हमें सूचित करें।',
          ],
        },
        {
          num: '04',
          icon: RefreshCw,
          title: 'सेवा उपलब्धता और बदलाव',
          body: [
            'हम पोर्टल को हमेशा सुचारु और उपयोगी बनाए रखने का प्रयास करते हैं, लेकिन क्लिनिक के समय, लाइव स्टेटस इंडिकेटर, अपॉइंटमेंट स्लॉट और पोर्टल की सुविधाएँ आवश्यकतानुसार कभी भी अपडेट या संशोधित की जा सकती हैं।',
            'समय-समय पर इन शर्तों को अपडेट किया जा सकता है। नई तारीख इस पेज के ऊपर दिखाई जाती है।',
          ],
        },
      ]
    : [
        {
          num: '01',
          icon: CalendarCheck,
          title: 'Scope of Service',
          body: [
            'The Mohini Clinic website and patient portal are provided strictly to help patients and families:',
          ],
          bullets: [
            'View live clinic status, OPD timings, qualifications, and directions.',
            'Book in-clinic or online appointments (including optional booking via WhatsApp).',
            'Access digital visit history and prescriptions (parchas) issued by Mohini Clinic.',
          ],
        },
        {
          num: '02',
          icon: AlertTriangle,
          title: 'Medical Disclaimer',
          highlight: true,
          body: [
            'All information available on this website and portal is for informational and record-keeping purposes only. It does not replace an in-person medical examination or clinical diagnosis.',
            'This service is NOT intended for medical emergencies. For any urgent or life-threatening condition, please call local emergency services (108 / 112 in India) or visit the nearest hospital immediately.',
          ],
        },
        {
          num: '03',
          icon: UserCheck,
          title: 'Account Responsibility',
          body: [
            'By creating or using an account on the Mohini Clinic portal, you agree that:',
          ],
          bullets: [
            'You will enter accurate details — especially your own 10-digit mobile number when linking clinic records.',
            'You are responsible for keeping your login credentials and device secure.',
            'You will notify the clinic promptly if you notice any incorrect record or unauthorized access.',
          ],
        },
        {
          num: '04',
          icon: RefreshCw,
          title: 'Service Availability & Changes',
          body: [
            'We aim to keep the website and portal accurate and available, but clinic timings, live status indicators, online slots, and portal features may be updated, paused, or modified as needed for real-world clinic operations.',
            'These Terms of Service may be revised from time to time. The latest revision date is displayed at the top of this page.',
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
              href="/privacy"
              className={`font-semibold text-ink/70 hover:text-botanical underline underline-offset-4 ${
                hi ? 'font-deva text-xs' : 'font-mono text-[11px] uppercase tracking-wider'
              }`}
            >
              {hi ? 'गोपनीयता नीति' : 'Privacy'}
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
              <FileText className="w-4 h-4" />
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
              {hi ? 'सेवा की शर्तें (Terms of Service)' : 'Terms of Service'}
            </h1>
            <p
              className={`text-sm sm:text-base text-ink/75 ${
                hi ? 'devanagari-safe !leading-[1.8]' : 'leading-relaxed'
              }`}
            >
              {hi
                ? 'मोहिनी क्लिनिक (डा. संगीता मिश्रा, जौनपुर) की वेबसाइट और मरीज़ पोर्टल का उपयोग करते समय नीचे दी गई सरल शर्तें लागू होती हैं।'
                : 'By using the Mohini Clinic (Dr. Sangita Mishra, Jaunpur) website and patient portal, you agree to the following simple terms.'}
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

        {/* Terms sections */}
        <div className="space-y-3.5">
          {sections.map((section) => {
            const Icon = section.icon;
            const isAlert = Boolean(section.highlight);
            return (
              <section
                key={section.num}
                className={`bento-tile p-5 sm:p-6 space-y-3 ${
                  isAlert ? 'bg-[#FFF5F2] border-vermilion/40' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 mt-0.5 ${
                      isAlert
                        ? 'bg-vermilion/15 text-vermilion'
                        : 'bg-botanical-mint text-botanical'
                    }`}
                  >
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
                      className={`text-sm sm:text-[15px] text-ink/85 ${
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
                            className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2.5 ${
                              isAlert ? 'bg-vermilion' : 'bg-botanical'
                            }`}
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
              {hi ? 'संपर्क विवरण' : 'Contact Details'}
            </h2>
          </div>

          <p
            className={`text-sm text-ivory/80 ${
              hi ? 'devanagari-safe !leading-[1.8]' : 'leading-relaxed'
            }`}
          >
            {hi
              ? 'इन शर्तों या मोहिनी क्लिनिक पोर्टल से जुड़े किसी भी सवाल के लिए हमसे संपर्क करें:'
              : 'If you have any questions about these Terms of Service or the Mohini Clinic portal, please reach out:'}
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
              href="/privacy"
              className="font-mono uppercase tracking-wider text-ink/70 hover:text-botanical underline underline-offset-4"
            >
              {hi ? 'गोपनीयता नीति (Privacy)' : 'Privacy Policy'}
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
