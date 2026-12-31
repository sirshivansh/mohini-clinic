import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server/auth';
import { lookupByPhone } from '@/lib/server/db';

export async function GET(req: Request) {
  const { errorResponse } = await requireAuth(req, 'doctor');
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const phone = url.searchParams.get('phone') || '';
  const result = await lookupByPhone(phone);
  return NextResponse.json({ success: true, ...result });
}
