import { NextResponse } from 'next/server';
import { getSession } from '@/lib/server/auth';
import { findUserById, getDoctorFee, getStorageMode } from '@/lib/server/db';
import { isRazorpayConfigured } from '@/lib/server/env';

export async function GET(req: Request) {
  const session = await getSession(req);
  const storageMode = await getStorageMode();
  const consultationFee = await getDoctorFee();

  if (!session) {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        storageMode,
        consultationFee,
        razorpayConfigured: isRazorpayConfigured(),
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
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user,
      storageMode,
      consultationFee,
      razorpayConfigured: isRazorpayConfigured(),
    },
    { status: 200 }
  );
}
