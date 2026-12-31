import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getEnv, isGoogleConfigured } from '@/lib/server/env';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!isGoogleConfigured()) {
    const loginUrl = new URL('/login?error=google_not_configured', req.url);
    return NextResponse.redirect(loginUrl);
  }

  const env = getEnv();
  const origin = new URL(req.url).origin || env.appUrl;
  const redirectUri = `${origin}/api/auth/google/callback`;
  const state = crypto.randomBytes(16).toString('hex');

  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });

  const res = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
  res.cookies.set('mohini_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    path: '/',
    maxAge: 600,
  });
  return res;
}
