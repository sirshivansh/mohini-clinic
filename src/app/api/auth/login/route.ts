import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  attachSessionCookie,
  signSessionToken,
  verifyPassword,
} from '@/lib/server/auth';
import { findUserByIdentifier } from '@/lib/server/db';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your mobile number or email').optional(),
  email: z.string().trim().optional(),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { success: false, error: 'Too many login attempts. Try again in a minute.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid credentials.',
        },
        { status: 400 }
      );
    }

    const loginId = (parsed.data.identifier || parsed.data.email || '').trim();
    if (!loginId) {
      return NextResponse.json(
        { success: false, error: 'Enter your 10-digit mobile number or email.' },
        { status: 400 }
      );
    }

    const stored = await findUserByIdentifier(loginId);
    if (!stored) {
      return NextResponse.json(
        { success: false, error: 'Invalid mobile/email or password.' },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, stored.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { success: false, error: 'Invalid mobile/email or password.' },
        { status: 401 }
      );
    }

    const user = {
      id: stored.id,
      name: stored.name,
      email: stored.email,
      phone: stored.phone,
      phoneNormalized: stored.phoneNormalized,
      role: stored.role,
      consultationFee: stored.consultationFee,
      createdAt: stored.createdAt,
    };

    const token = await signSessionToken(user);
    const res = NextResponse.json({ success: true, user }, { status: 200 });
    attachSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json(
      { success: false, error: 'Unable to sign in right now.' },
      { status: 500 }
    );
  }
}
