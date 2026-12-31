import { NextResponse } from 'next/server';
import { z } from 'zod';
import { makeRefId } from '@/lib/booking';
import { getIstNow } from '@/lib/ist-time';
import { isValidIndianPhone, normalizeIndianPhone } from '@/lib/phone';
import { requireAuth } from '@/lib/server/auth';
import {
  createAppointment,
  createFamilyMember,
  findUserByPhone,
  listFamilyMembersByPhone,
} from '@/lib/server/db';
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

const walkInSchema = z.object({
  phone: z.string().trim().min(10, 'Enter 10-digit mobile number').max(18),
  patientName: z.string().trim().min(2, 'Enter patient name').max(80),
  familyMemberId: z.string().optional(),
  familyRelation: z
    .enum(['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'OTHER'])
    .optional(),
  age: z.string().trim().max(4).optional(),
  gender: z.enum(['F', 'M', 'OTHER']).optional(),
  symptoms: z.array(SYMPTOM_ENUM).default([]),
  doctorNotes: z.string().trim().max(1000).optional(),
  fee: z.number().finite().min(0).max(10000),
  paymentMode: z.enum(['CASH', 'UPI', 'UNPAID']),
  followUpDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal('')),
});

export async function POST(req: Request) {
  const { errorResponse } = await requireAuth(req, 'doctor');
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = walkInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid walk-in entry.',
        },
        { status: 400 }
      );
    }

    if (!isValidIndianPhone(parsed.data.phone)) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    const phoneNormalized = normalizeIndianPhone(parsed.data.phone);
    const ist = getIstNow();
    const session = ist.totalMinutes >= 15 * 60 ? 'evening' : 'morning';

    const existingUser = await findUserByPhone(phoneNormalized);
    const userId = existingUser ? existingUser.id : `walkin-${phoneNormalized}`;

    // Link existing family member or create one automatically
    let familyMemberId = parsed.data.familyMemberId;
    let familyRelation = parsed.data.familyRelation ?? 'SELF';
    let familyMemberName = parsed.data.patientName.trim();

    if (!familyMemberId) {
      const existingFam = await listFamilyMembersByPhone(phoneNormalized);
      const match = existingFam.find(
        (f) => f.name.toLowerCase() === familyMemberName.toLowerCase()
      );
      if (match) {
        familyMemberId = match.id;
        familyRelation = match.relation;
        familyMemberName = match.name;
      } else {
        const createdFam = await createFamilyMember({
          phoneNormalized,
          ownerUserId: existingUser?.id,
          name: familyMemberName,
          relation: existingFam.length === 0 ? 'SELF' : familyRelation,
          age: parsed.data.age,
          gender: parsed.data.gender,
        });
        familyMemberId = createdFam.id;
        familyRelation = createdFam.relation;
      }
    }

    const isPaid =
      parsed.data.paymentMode === 'CASH' || parsed.data.paymentMode === 'UPI';

    const appointment = await createAppointment({
      refId: makeRefId(),
      userId,
      patientName: familyMemberName,
      patientPhone: `+91 ${phoneNormalized.slice(0, 5)} ${phoneNormalized.slice(5)}`,
      phoneNormalized,
      familyMemberId,
      familyMemberName,
      familyRelation,
      age: parsed.data.age,
      dateISO: ist.dateISO,
      session,
      consultationType: 'IN_CLINIC',
      bookingSource: 'WALK_IN',
      symptoms: parsed.data.symptoms as SymptomChipId[],
      doctorNotes: parsed.data.doctorNotes,
      status: isPaid ? 'COMPLETED' : 'CONFIRMED',
      fee: Math.round(parsed.data.fee),
      paymentStatus: isPaid ? 'PAID' : 'UNPAID',
      paymentMethod:
        parsed.data.paymentMode === 'CASH'
          ? 'CASH'
          : parsed.data.paymentMode === 'UPI'
            ? 'UPI'
            : undefined,
      followUpDate: parsed.data.followUpDate || undefined,
    });

    return NextResponse.json({ success: true, appointment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not log walk-in patient.' },
      { status: 500 }
    );
  }
}
