import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/server/auth';
import { findAppointmentById, updateAppointment } from '@/lib/server/db';

const upiSchema = z.object({
  appointmentId: z.string().min(1),
  method: z.enum(['UPI', 'PAY_AT_CLINIC']),
  utrNumber: z.string().trim().max(40).optional(),
});

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(req, 'patient');
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = upiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid payment selection.' },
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
        { success: false, error: 'This appointment is already marked paid.' },
        { status: 400 }
      );
    }

    const updated = await updateAppointment(
      appt.id,
      parsed.data.method === 'UPI'
        ? {
            paymentStatus: 'UPI_SUBMITTED',
            paymentMethod: 'UPI',
            utrNumber: parsed.data.utrNumber || undefined,
          }
        : {
            paymentStatus: 'PAY_AT_CLINIC',
            paymentMethod: 'PAY_AT_CLINIC',
          }
    );

    return NextResponse.json({ success: true, appointment: updated });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not save payment preference.' },
      { status: 500 }
    );
  }
}
