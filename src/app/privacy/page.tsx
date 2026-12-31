import type { Metadata } from 'next';
import { PrivacyPolicyClient } from './PrivacyPolicyClient';

export const metadata: Metadata = {
  title: 'Privacy Policy — Mohini Clinic (Dr. Sangita Mishra)',
  description:
    'Privacy Policy for Mohini Clinic, Jaunpur. Learn how patient accounts, 10-digit mobile numbers, clinic records, session cookies, and Google OAuth 2.0 sign-in data are protected.',
  alternates: {
    canonical: '/privacy',
  },
};

export default function PrivacyPage() {
  return <PrivacyPolicyClient />;
}
