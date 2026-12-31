import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidIndianPhone } from '@/lib/phone';
import {
  attachSessionCookie,
  requireAuth,
  signSessionToken,
} from '@/lib/server/auth';
import { linkPhoneToUser } from '@/lib/server/db';

const schema = z.object({
  phone: z.string().trim().min(10, 'Enter a valid 10-digit mobile number').max(18),
});

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success || !isValidIndianPhone(parsed.data.phone)) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    const user = await linkPhoneToUser(session.userId, parsed.data.phone);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Account not found.' },
        { status: 404 }
      );
    }

    const token = await signSessionToken(user);
    const res = NextResponse.json({ success: true, user });
    attachSessionCookie(res, token);
    return res;
  } catch (err) {
    if (err instanceof Error && err.message === 'PHONE_EXISTS') {
      return NextResponse.json(
        {
          success: false,
          error: 'This mobile number is already linked to another account.',
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Could not link mobile number.' },
      { status: 500 }
    );
  }
}
