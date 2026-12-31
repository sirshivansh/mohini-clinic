import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/server/auth';
import {
  buildMeetingLink,
  findAppointmentById,
  updateAppointment,
} from '@/lib/server/db';

const patchSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']).optional(),
  paymentStatus: z
    .enum(['UNPAID', 'PAY_AT_CLINIC', 'UPI_SUBMITTED', 'PAID'])
    .optional(),
  paymentMethod: z
    .enum(['CASH', 'UPI', 'PAY_AT_CLINIC', 'RAZORPAY'])
    .optional(),
  doctorNotes: z.string().trim().max(1000).optional(),
  followUpDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
  followUpRemindedAt: z.string().optional(),
  enableVideo: z.boolean().optional(),
});

function canAccessPatient(
  session: { userId: string; phoneNormalized?: string; role: string },
  appt: { userId: string; phoneNormalized?: string }
): boolean {
  if (session.role === 'doctor') return true;
  if (appt.userId === session.userId) return true;
  if (
    session.phoneNormalized &&
    appt.phoneNormalized &&
    session.phoneNormalized === appt.phoneNormalized
  ) {
    return true;
  }
  return false;
}

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const appointment = await findAppointmentById(params.id);
  if (!appointment) {
    return NextResponse.json(
      { success: false, error: 'Appointment not found.' },
      { status: 404 }
    );
  }

  if (!canAccessPatient(session, appointment)) {
    return NextResponse.json(
      { success: false, error: 'Forbidden.' },
      { status: 403 }
    );
  }

  return NextResponse.json({ success: true, appointment }, { status: 200 });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const appointment = await findAppointmentById(params.id);
  if (!appointment) {
    return NextResponse.json(
      { success: false, error: 'Appointment not found.' },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid update payload.' },
        { status: 400 }
      );
    }

    if (session.role === 'patient') {
      if (!canAccessPatient(session, appointment)) {
        return NextResponse.json(
          { success: false, error: 'Forbidden.' },
          { status: 403 }
        );
      }
      if (parsed.data.status !== 'CANCELLED') {
        return NextResponse.json(
          { success: false, error: 'Patients can only cancel their appointments.' },
          { status: 403 }
        );
      }
      const updated = await updateAppointment(appointment.id, {
        status: 'CANCELLED',
      });
      return NextResponse.json({ success: true, appointment: updated });
    }

    const patch: Parameters<typeof updateAppointment>[1] = {};
    if (parsed.data.status) patch.status = parsed.data.status;
    if (parsed.data.paymentStatus) patch.paymentStatus = parsed.data.paymentStatus;
    if (parsed.data.paymentMethod) patch.paymentMethod = parsed.data.paymentMethod;
    if (parsed.data.doctorNotes !== undefined) {
      patch.doctorNotes = parsed.data.doctorNotes;
    }
    if (parsed.data.followUpDate !== undefined) {
      patch.followUpDate = parsed.data.followUpDate || '';
    }
    if (parsed.data.followUpRemindedAt !== undefined) {
      patch.followUpRemindedAt = parsed.data.followUpRemindedAt;
    }
    if (parsed.data.enableVideo && !appointment.meetingLink) {
      patch.meetingLink = buildMeetingLink(appointment.refId);
    }

    const updated = await updateAppointment(appointment.id, patch);
    return NextResponse.json({ success: true, appointment: updated });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not update appointment.' },
      { status: 500 }
    );
  }
}
