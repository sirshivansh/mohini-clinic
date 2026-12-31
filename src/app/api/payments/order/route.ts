import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/server/auth';
import { findAppointmentById, updateAppointment } from '@/lib/server/db';
import { getEnv, isRazorpayConfigured } from '@/lib/server/env';

const orderSchema = z.object({
  appointmentId: z.string().min(1),
});

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(req, 'patient');
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Appointment ID is required.' },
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

    if (appt.paymentStatus === 'PAID') {
      return NextResponse.json(
        { success: false, error: 'Appointment is already paid.' },
        { status: 400 }
      );
    }

    const amountPaise = Math.max(100, Math.round(appt.fee * 100));
    const env = getEnv();

    if (isRazorpayConfigured()) {
      const auth = Buffer.from(
        `${env.razorpayKeyId}:${env.razorpayKeySecret}`
      ).toString('base64');

      const rpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: appt.refId,
        }),
      });

      if (!rpRes.ok) {
        return NextResponse.json(
          { success: false, error: 'Razorpay order creation failed.' },
          { status: 502 }
        );
      }

      const order = (await rpRes.json()) as { id: string; amount: number; currency: string };
      await updateAppointment(appt.id, { razorpayOrderId: order.id });

      return NextResponse.json({
        success: true,
        mode: 'razorpay',
        keyId: env.razorpayKeyId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      });
    }

    // Sandbox test mode when Razorpay keys are not yet configured
    const mockOrderId = `order_test_${crypto.randomBytes(6).toString('hex')}`;
    await updateAppointment(appt.id, { razorpayOrderId: mockOrderId });

    return NextResponse.json({
      success: true,
      mode: 'sandbox',
      keyId: 'rzp_test_sandbox',
      orderId: mockOrderId,
      amount: amountPaise,
      currency: 'INR',
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Unable to create payment order.' },
      { status: 500 }
    );
  }
}
