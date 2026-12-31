import { NextResponse } from 'next/server';
import {
  attachSessionCookie,
  getSession,
  signSessionToken,
} from '@/lib/server/auth';
import { findUserById, getDoctorFee, getStorageMode } from '@/lib/server/db';
import { isGoogleConfigured, isRazorpayConfigured } from '@/lib/server/env';

export async function GET(req: Request) {
  const session = await getSession(req);
  const storageMode = await getStorageMode();
  const consultationFee = await getDoctorFee();
  const googleConfigured = isGoogleConfigured();

  if (!session) {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        storageMode,
        consultationFee,
        razorpayConfigured: isRazorpayConfigured(),
        googleConfigured,
      },
      { status: 200 }
    );
  }

  const user = await findUserById(session.userId);
  if (!user) {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        storageMode,
        consultationFee,
        razorpayConfigured: isRazorpayConfigured(),
        googleConfigured,
      },
      { status: 200 }
    );
  }

  // Sliding persistent session: silently refresh the 90-day httpOnly cookie
  const refreshedToken = await signSessionToken(user);
  const res = NextResponse.json(
    {
      authenticated: true,
      user,
      storageMode,
      consultationFee,
      razorpayConfigured: isRazorpayConfigured(),
      googleConfigured,
    },
    { status: 200 }
  );
  attachSessionCookie(res, refreshedToken);
  return res;
}
