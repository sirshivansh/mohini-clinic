import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server/auth';
import { listPatientDirectory } from '@/lib/server/db';

export async function GET(req: Request) {
  const { errorResponse } = await requireAuth(req, 'doctor');
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const q = url.searchParams.get('q') || '';
  const patients = await listPatientDirectory(q);
  return NextResponse.json({ success: true, patients });
}
