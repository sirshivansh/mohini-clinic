import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/server/auth';
import {
  addMessage,
  findAppointmentById,
  listMessages,
} from '@/lib/server/db';

const sendSchema = z.object({
  text: z.string().trim().min(1, 'Message cannot be empty').max(1000),
});

export async function GET(
  req: Request,
  { params }: { params: { appointmentId: string } }
) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const appt = await findAppointmentById(params.appointmentId);
  if (!appt) {
    return NextResponse.json(
      { success: false, error: 'Appointment not found.' },
      { status: 404 }
    );
  }

  if (session.role !== 'doctor' && appt.userId !== session.userId) {
    return NextResponse.json(
      { success: false, error: 'Forbidden.' },
      { status: 403 }
    );
  }

  const messages = await listMessages(appt.id);
  return NextResponse.json({ success: true, messages });
}

export async function POST(
  req: Request,
  { params }: { params: { appointmentId: string } }
) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const appt = await findAppointmentById(params.appointmentId);
  if (!appt) {
    return NextResponse.json(
      { success: false, error: 'Appointment not found.' },
      { status: 404 }
    );
  }

  if (session.role !== 'doctor' && appt.userId !== session.userId) {
    return NextResponse.json(
      { success: false, error: 'Forbidden.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = sendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Message cannot be empty.' },
        { status: 400 }
      );
    }

    const message = await addMessage({
      appointmentId: appt.id,
      senderId: session.userId,
      senderName: session.name,
      senderRole: session.role,
      text: parsed.data.text,
    });

    return NextResponse.json({ success: true, message }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not send message.' },
      { status: 500 }
    );
  }
}
