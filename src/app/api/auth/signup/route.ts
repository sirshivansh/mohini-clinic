import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidIndianPhone, normalizeIndianPhone } from '@/lib/phone';
import {
  attachSessionCookie,
  hashPassword,
  signSessionToken,
} from '@/lib/server/auth';
import {
  createFamilyMember,
  createUser,
  findUserByEmail,
  findUserByPhone,
  listFamilyMembersByPhone,
} from '@/lib/server/db';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(80),
  phone: z.string().trim().min(10, 'Enter a 10-digit Indian mobile number').max(18),
  email: z.string().trim().email('Enter a valid email').optional().or(z.literal('')),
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

    if (!isValidIndianPhone(parsed.data.phone)) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    const phoneNormalized = normalizeIndianPhone(parsed.data.phone);
    const existingPhone = await findUserByPhone(phoneNormalized);
    if (existingPhone) {
      return NextResponse.json(
        { success: false, error: 'An account with this mobile number already exists. Please sign in.' },
        { status: 409 }
      );
    }

    if (parsed.data.email) {
      const existingEmail = await findUserByEmail(parsed.data.email);
      if (existingEmail) {
        return NextResponse.json(
          { success: false, error: 'An account with this email already exists.' },
          { status: 409 }
        );
      }
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await createUser({
      name: parsed.data.name,
      email: parsed.data.email || undefined,
      phone: phoneNormalized,
      passwordHash,
      role: 'patient',
    });

    // Ensure a SELF family profile exists for this phone number
    const existingFam = await listFamilyMembersByPhone(phoneNormalized);
    if (!existingFam.some((f) => f.relation === 'SELF')) {
      await createFamilyMember({
        phoneNormalized,
        ownerUserId: user.id,
        name: user.name,
        relation: 'SELF',
      });
    }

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
