export function getEnv() {
  const defaultFeeRaw = Number.parseInt(
    process.env.DEFAULT_CONSULTATION_FEE ?? '300',
    10
  );

  return {
    mongoUri: process.env.MONGODB_URI?.trim() || '',
    jwtSecret:
      process.env.JWT_SECRET?.trim() ||
      'mohini-clinic-dev-secret-change-in-production-min-32-chars',
    razorpayKeyId: process.env.RAZORPAY_KEY_ID?.trim() || '',
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET?.trim() || '',
    googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || '',
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim() || '',
    appUrl: (
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : 'http://localhost:3000')
    ).replace(/\/$/, ''),
    doctorEmail: (
      process.env.DOCTOR_EMAIL?.trim() || 'doctor@mohiniclinic.in'
    ).toLowerCase(),
    doctorGoogleEmails: Array.from(
      new Set(
        [
          'sangita1972mishra@gmail.com',
          ...(process.env.DOCTOR_GOOGLE_EMAILS?.split(',') ?? []),
          process.env.DOCTOR_EMAIL?.trim() || '',
        ]
          .map((e) => e.trim().toLowerCase())
          .filter(Boolean)
      )
    ),
    doctorPassword: process.env.DOCTOR_PASSWORD?.trim() || 'mohini123',
    defaultConsultationFee:
      Number.isFinite(defaultFeeRaw) && defaultFeeRaw >= 0 ? defaultFeeRaw : 300,
    isProd: process.env.NODE_ENV === 'production',
  };
}

export function isRazorpayConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

export function isGoogleConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.googleClientId && env.googleClientSecret);
}
