import { NextResponse } from 'next/server';
import { z } from 'zod';
import { normalizeIndianPhone } from '@/lib/phone';
import { requireAuth } from '@/lib/server/auth';
import {
  createFamilyMember,
  listFamilyMembersByPhone,
} from '@/lib/server/db';

const createSchema = z.object({
  phone: z.string().optional(),
  name: z.string().trim().min(2, 'Enter member name').max(80),
  relation: z.enum(['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'OTHER']),
  age: z.string().trim().max(4).optional(),
  gender: z.enum(['F', 'M', 'OTHER']).optional(),
});

export async function GET(req: Request) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const requestedPhone = normalizeIndianPhone(url.searchParams.get('phone'));
  const targetPhone =
    session.role === 'doctor'
      ? requestedPhone
      : session.phoneNormalized || requestedPhone;

  if (!targetPhone || targetPhone.length !== 10) {
    return NextResponse.json({ success: true, members: [] });
  }

  const members = await listFamilyMembersByPhone(targetPhone);
  return NextResponse.json({ success: true, members });
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid family member data.',
        },
        { status: 400 }
      );
    }

    const targetPhone =
      session.role === 'doctor'
        ? normalizeIndianPhone(parsed.data.phone)
        : session.phoneNormalized || normalizeIndianPhone(parsed.data.phone);

    if (!targetPhone || targetPhone.length !== 10) {
      return NextResponse.json(
        {
          success: false,
          error: 'Valid 10-digit mobile number is required to save family profiles.',
        },
        { status: 400 }
      );
    }

    const member = await createFamilyMember({
      phoneNormalized: targetPhone,
      ownerUserId: session.role === 'patient' ? session.userId : undefined,
      name: parsed.data.name,
      relation: parsed.data.relation,
      age: parsed.data.age,
      gender: parsed.data.gender,
    });

    return NextResponse.json({ success: true, member }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not add family member.' },
      { status: 500 }
    );
  }
}
