import type { Metadata, Viewport } from 'next';
import {
  Fraunces,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import { ToasterClient } from '@/components/ToasterClient';
import { LanguageProvider } from '@/context/LanguageContext';
import { CLINIC } from '@/lib/clinic-data';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-fraunces',
  display: 'swap',
  adjustFontFallback: true,
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
  adjustFontFallback: true,
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-devanagari',
  display: 'swap',
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: 'Mohini Clinic — Dr. Sangita Mishra | Jaunpur',
  description:
    'Mohini Clinic by Dr. Sangita Mishra (25 years experience; B.A.M.S., C.C.H., C.G.O., D. Pharma) on Mirzapur Road, Ruhatta, Jaunpur. Women’s health, child health, general & Ayurvedic outpatient care.',
  metadataBase: new URL('https://mohiniclinic.in'),
  openGraph: {
    title: 'Mohini Clinic — Dr. Sangita Mishra | Jaunpur',
    description:
      'Trusted family healthcare in Jaunpur: Women’s Health (C.G.O.), Child Health (C.C.H.), General Medicine (D. Pharma), and Holistic Ayurvedic Care (B.A.M.S.).',
    type: 'website',
    locale: 'en_IN',
    alternateLocale: ['hi_IN'],
    siteName: 'Mohini Clinic',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mohini Clinic — Dr. Sangita Mishra | Jaunpur',
    description:
      'Trusted family healthcare by Dr. Sangita Mishra on Mirzapur Road, Ruhatta, Jaunpur. 5.0 ★ on Google Maps.',
  },
};

export const viewport: Viewport = {
  themeColor: '#111413',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'MedicalClinic',
      '@id': 'https://mohiniclinic.in/#clinic',
      name: 'Mohini Clinic',
      alternateName: 'मोहिनी क्लिनिक',
      medicalSpecialty: ['PrimaryCare', 'Gynecologic', 'Pediatric'],
      additionalType: 'https://schema.org/MedicalBusiness',
      telephone: CLINIC.phoneRaw,
      url: 'https://mohiniclinic.in',
      hasMap: CLINIC.mapsUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress:
          'Mirzapur Road (Jaunpur–Bhadohi Rd), Ruhatta / Parmanatpur, Olandganj',
        addressLocality: 'Jaunpur',
        addressRegion: 'Uttar Pradesh',
        postalCode: '222002',
        addressCountry: 'IN',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: CLINIC.geo.lat,
        longitude: CLINIC.geo.lng,
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
          ],
          opens: '10:00',
          closes: '14:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
          ],
          opens: '18:00',
          closes: '19:00',
        },
      ],
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: 5.0,
        bestRating: 5,
      },
      availableService: [
        { '@type': 'MedicalProcedure', name: "Women's Health & Gynecology (C.G.O.)" },
        { '@type': 'MedicalProcedure', name: 'Child Health & Pediatrics (C.C.H.)' },
        { '@type': 'MedicalProcedure', name: 'General & Family Medicine (D. Pharma)' },
        { '@type': 'MedicalProcedure', name: 'Holistic Ayurvedic Care (B.A.M.S.)' },
      ],
      employee: {
        '@id': 'https://mohiniclinic.in/#physician',
      },
    },
    {
      '@type': 'Physician',
      '@id': 'https://mohiniclinic.in/#physician',
      name: 'Dr. Sangita Mishra',
      alternateName: 'डा. संगीता मिश्रा',
      worksFor: {
        '@id': 'https://mohiniclinic.in/#clinic',
      },
      telephone: CLINIC.phoneRaw,
      medicalSpecialty: ['PrimaryCare', 'Gynecologic', 'Pediatric'],
      hasCredential: [
        {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'degree',
          name: 'B.A.M.S. (Mumbai)',
        },
        {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'certificate',
          name: 'C.C.H. (Mumbai)',
        },
        {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'certificate',
          name: 'C.G.O. (Mumbai)',
        },
        {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'diploma',
          name: 'D. Pharma (Lucknow)',
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable} ${devanagari.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-paper text-ink selection:bg-ink selection:text-ivory">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>
          {children}
          <ToasterClient />
        </LanguageProvider>
      </body>
    </html>
  );
}
