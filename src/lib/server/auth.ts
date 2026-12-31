import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { PublicUser, UserRole } from '@/types/portal';
import { getEnv } from './env';

export const SESSION_COOKIE_NAME = 'mohini_session';
// Persistent 90-day sliding session so doctors & patients don't have to re-login constantly
export const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 90; // 90 days

export interface SessionPayload {
  userId: string;
  email?: string;
  phoneNormalized?: string;
  name: string;
  role: UserRole;
}

function getSecretKey(): Uint8Array {
  return new TextEncoder().encode(getEnv().jwtSecret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(user: PublicUser): Promise<string> {
  return new SignJWT({
    userId: user.id,
    email: user.email,
    phoneNormalized: user.phoneNormalized,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SEC}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== 'string' ||
      typeof payload.name !== 'string' ||
      (payload.role !== 'patient' && payload.role !== 'doctor')
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: typeof payload.email === 'string' ? payload.email : undefined,
      phoneNormalized:
        typeof payload.phoneNormalized === 'string'
          ? payload.phoneNormalized
          : undefined,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function getSession(
  req?: Request
): Promise<SessionPayload | null> {
  if (req) {
    const authHeader = req.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token) return verifySessionToken(token);
    }
  }

  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function requireAuth(
  req: Request,
  role?: UserRole
): Promise<
  | { session: SessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getSession(req);
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: 'Please sign in to continue.' },
        { status: 401 }
      ),
    };
  }
  if (role && session.role !== role) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: 'You do not have permission for this action.' },
        { status: 403 }
      ),
    };
  }
  return { session };
}
