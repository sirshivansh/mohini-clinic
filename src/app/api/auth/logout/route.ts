import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/server/auth';

export async function POST() {
  const res = NextResponse.json({ success: true }, { status: 200 });
  clearSessionCookie(res);
  return res;
}
