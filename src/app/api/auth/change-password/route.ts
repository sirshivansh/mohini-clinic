import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  hashPassword,
  requireAuth,
  verifyPassword,
} from '@/lib/server/auth';
import {
  findUserWithHashById,
  updateUserPassword,
} from '@/lib/server/db';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(72),
});

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid password input.',
        },
        { status: 400 }
      );
    }

    const stored = await findUserWithHashById(session.userId);
    if (!stored) {
      return NextResponse.json(
        { success: false, error: 'Account not found.' },
        { status: 404 }
      );
    }

    const ok = await verifyPassword(
      parsed.data.currentPassword,
      stored.passwordHash
    );
    if (!ok) {
      return NextResponse.json(
        { success: false, error: 'Current password is incorrect.' },
        { status: 401 }
      );
    }

    const nextHash = await hashPassword(parsed.data.newPassword);
    await updateUserPassword(session.userId, nextHash);

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not update password.' },
      { status: 500 }
    );
  }
}
