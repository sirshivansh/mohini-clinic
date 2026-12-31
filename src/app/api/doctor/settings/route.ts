import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/server/auth';
import { getDoctorFee, updateDoctorFee } from '@/lib/server/db';

const feeSchema = z.object({
  consultationFee: z.number().finite().min(0).max(10000),
});

export async function GET(req: Request) {
  const { errorResponse } = await requireAuth(req, 'doctor');
  if (errorResponse) return errorResponse;

  const consultationFee = await getDoctorFee();
  return NextResponse.json({ success: true, consultationFee });
}

export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(req, 'doctor');
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = feeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid consultation fee (0–10000).' },
        { status: 400 }
      );
    }
    const consultationFee = await updateDoctorFee(
      session.userId,
      parsed.data.consultationFee
    );
    return NextResponse.json({ success: true, consultationFee });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not update fee.' },
      { status: 500 }
    );
  }
}
