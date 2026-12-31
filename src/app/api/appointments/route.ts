import { NextResponse } from 'next/server';
import { z } from 'zod';
import { makeRefId } from '@/lib/booking';
import { getIstNow, isSessionPastToday, isSundayDate } from '@/lib/ist-time';
import { normalizeIndianPhone } from '@/lib/phone';
import { requireAuth } from '@/lib/server/auth';
import {
  createAppointment,
  getDoctorFee,
  getStorageMode,
  listAppointments,
} from '@/lib/server/db';
import { isRazorpayConfigured } from '@/lib/server/env';
import type { SymptomChipId } from '@/types';

const SYMPTOM_ENUM = z.enum([
  'womens_health',
  'child_health',
  'general_medicine',
  'ayurvedic_care',
  'fever',
  'stomach',
  'bp_sugar',
  'skin',
  'other',
]);

const createBookingSchema = z.object({
  patientName: z.string().trim().min(2, 'Please enter patient name').max(80),
  patientPhone: z.string().trim().max(20).optional(),
  familyMemberId: z.string().optional(),
  familyMemberName: z.string().trim().max(80).optional(),
  familyRelation: z
    .enum(['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'OTHER'])
    .optional(),
  age: z.string().trim().max(4).optional(),
  dateISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  session: z.enum(['morning', 'evening']),
  consultationType: z.enum(['IN_CLINIC', 'ONLINE_VIDEO']).default('IN_CLINIC'),
  symptoms: z.array(SYMPTOM_ENUM).default([]),
  notes: z.string().trim().max(500).optional(),
});

export async function GET(req: Request) {
  const { session, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const appointments = await listAppointments(
      session.role,
      session.userId,
      session.phoneNormalized
    );
    const consultationFee = await getDoctorFee();
    const storageMode = await getStorageMode();
    return NextResponse.json(
      {
        success: true,
        appointments,
        consultationFee,
        storageMode,
        razorpayConfigured: isRazorpayConfigured(),
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to load appointments.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(req, 'patient');
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid booking data.',
        },
        { status: 400 }
      );
    }

    const istNow = getIstNow();
    if (parsed.data.dateISO < istNow.dateISO) {
      return NextResponse.json(
        { success: false, error: 'Cannot book a date in the past.' },
        { status: 400 }
      );
    }

    if (isSundayDate(parsed.data.dateISO)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Clinic is closed on Sundays. Please choose Monday–Saturday.',
        },
        { status: 400 }
      );
    }

    // Strict Asia/Kolkata IST past-session lock for patient bookings
    if (isSessionPastToday(parsed.data.dateISO, parsed.data.session, istNow)) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.data.session === 'morning'
              ? "Today's morning OPD has already started. Please choose Evening or Tomorrow."
              : "Today's evening OPD has already started. Please choose Tomorrow.",
        },
        { status: 400 }
      );
    }

    const fee = await getDoctorFee();
    const refId = makeRefId();
    const phoneNormalized =
      normalizeIndianPhone(parsed.data.patientPhone) ||
      session.phoneNormalized ||
      undefined;

    const appointment = await createAppointment({
      refId,
      userId: session.userId,
      patientName: parsed.data.patientName,
      patientPhone: parsed.data.patientPhone || session.phoneNormalized,
      phoneNormalized,
      familyMemberId: parsed.data.familyMemberId,
      familyMemberName: parsed.data.familyMemberName,
      familyRelation: parsed.data.familyRelation,
      age: parsed.data.age,
      dateISO: parsed.data.dateISO,
      session: parsed.data.session,
      consultationType: parsed.data.consultationType,
      bookingSource: 'ONLINE',
      symptoms: parsed.data.symptoms as SymptomChipId[],
      notes: parsed.data.notes,
      fee,
    });

    return NextResponse.json({ success: true, appointment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not create appointment.' },
      { status: 500 }
    );
  }
}
