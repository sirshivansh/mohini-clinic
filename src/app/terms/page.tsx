import type { Metadata } from 'next';
import { TermsOfServiceClient } from './TermsOfServiceClient';

export const metadata: Metadata = {
  title: 'Terms of Service — Mohini Clinic (Dr. Sangita Mishra)',
  description:
    'Terms of Service for Mohini Clinic, Jaunpur. Covers appointment booking, portal usage, medical disclaimer, account responsibility, and clinic contact details.',
  alternates: {
    canonical: '/terms',
  },
};

export default function TermsPage() {
  return <TermsOfServiceClient />;
}
