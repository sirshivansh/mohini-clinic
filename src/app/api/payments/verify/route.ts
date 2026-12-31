import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/server/auth';
import {
  buildMeetingLink,
  findAppointmentById,
  updateAppointment,
} from '@/lib/server/db';
import { getEnv, isRazorpayConfigured } from '@/lib/server/env';

const verifySchema = z.object({
  appointmentId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().optional(),
  mode: z.enum(['razorpay', 'sandbox']).default('sandbox'),
});

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(req, 'patient');
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid payment confirmation.' },
        { status: 400 }
      );
    }

    const appt = await findAppointmentById(parsed.data.appointmentId);
    if (!appt || appt.userId !== session.userId) {
      return NextResponse.json(
        { success: false, error: 'Appointment not found.' },
        { status: 404 }
      );
    }

    if (parsed.data.mode === 'razorpay' && isRazorpayConfigured()) {
      const { razorpayKeySecret } = getEnv();
      const expected = crypto
        .createHmac('sha256', razorpayKeySecret)
        .update(
          `${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`
        )
        .digest('hex');

      if (!parsed.data.razorpay_signature || expected !== parsed.data.razorpay_signature) {
        return NextResponse.json(
          { success: false, error: 'Payment signature verification failed.' },
          { status: 400 }
        );
      }
    }

    const updated = await updateAppointment(appt.id, {
      paymentStatus: 'PAID',
      paymentId: parsed.data.razorpay_payment_id,
      status: appt.status === 'PENDING' ? 'CONFIRMED' : appt.status,
      meetingLink:
        appt.consultationType === 'ONLINE_VIDEO'
          ? appt.meetingLink || buildMeetingLink(appt.refId)
          : appt.meetingLink,
    });

    return NextResponse.json({ success: true, appointment: updated });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not verify payment.' },
      { status: 500 }
    );
  }
}
