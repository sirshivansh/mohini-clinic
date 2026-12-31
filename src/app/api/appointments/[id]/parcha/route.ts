import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/server/auth';
import {
  addParchaAttachment,
  deleteParchaAttachment,
  findAppointmentById,
  listParchasByAppointment,
} from '@/lib/server/db';

const uploadSchema = z.object({
  label: z.string().trim().max(80).optional(),
  mimeType: z.string().startsWith('image/'),
  dataUrl: z
    .string()
    .startsWith('data:image/')
    .max(2_000_000, 'Compressed image is too large.'),
  sizeKb: z.number().finite().min(1).max(2000),
});

function canAccess(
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

  const appt = await findAppointmentById(params.id);
  if (!appt) {
    return NextResponse.json(
      { success: false, error: 'Appointment not found.' },
      { status: 404 }
    );
  }
  if (!canAccess(session, appt)) {
    return NextResponse.json(
      { success: false, error: 'Forbidden.' },
      { status: 403 }
    );
  }

  const attachments = await listParchasByAppointment(appt.id, true);
  return NextResponse.json({ success: true, attachments });
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { errorResponse } = await requireAuth(req, 'doctor');
  if (errorResponse) return errorResponse;

  const appt = await findAppointmentById(params.id);
  if (!appt) {
    return NextResponse.json(
      { success: false, error: 'Appointment not found.' },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const parsed = uploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid image payload.',
        },
        { status: 400 }
      );
    }

    const attachment = await addParchaAttachment({
      appointmentId: appt.id,
      phoneNormalized: appt.phoneNormalized,
      label: parsed.data.label || 'Prescription / Parcha',
      mimeType: parsed.data.mimeType,
      dataUrl: parsed.data.dataUrl,
      sizeKb: parsed.data.sizeKb,
    });

    return NextResponse.json({ success: true, attachment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not save parcha image.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { errorResponse } = await requireAuth(req, 'doctor');
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const parchaId = url.searchParams.get('parchaId')?.trim();
  if (!parchaId) {
    return NextResponse.json(
      { success: false, error: 'parchaId is required.' },
      { status: 400 }
    );
  }

  const deleted = await deleteParchaAttachment(parchaId, params.id);
  if (!deleted) {
    return NextResponse.json(
      { success: false, error: 'Attachment not found.' },
      { status: 404 }
    );
  }
  return NextResponse.json({ success: true });
}
