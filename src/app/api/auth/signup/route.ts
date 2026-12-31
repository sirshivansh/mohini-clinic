import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  attachSessionCookie,
  hashPassword,
  signSessionToken,
} from '@/lib/server/auth';
import { createUser, findUserByEmail } from '@/lib/server/db';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(80),
  email: z.string().trim().email('Please enter a valid email'),
  phone: z.string().trim().min(10, 'Enter a 10-digit phone number').max(15).optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters').max(72),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`signup:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Please wait a minute.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid details.',
        },
        { status: 400 }
      );
    }

    const existing = await findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || undefined,
      passwordHash,
      role: 'patient',
    });

    const token = await signSessionToken(user);
    const res = NextResponse.json({ success: true, user }, { status: 201 });
    attachSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not create account.' },
      { status: 500 }
    );
  }
}
