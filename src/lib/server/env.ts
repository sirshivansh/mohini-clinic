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
    doctorEmail: (
      process.env.DOCTOR_EMAIL?.trim() || 'doctor@mohiniclinic.in'
    ).toLowerCase(),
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
