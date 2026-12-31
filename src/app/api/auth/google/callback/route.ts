import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  attachSessionCookie,
  hashPassword,
  signSessionToken,
} from '@/lib/server/auth';
import {
  createUser,
  findDoctorAccount,
  findUserByEmail,
} from '@/lib/server/db';
import { getEnv, isGoogleConfigured } from '@/lib/server/env';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const failRedirect = (reason: string) =>
    NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(reason)}`);

  if (!isGoogleConfigured()) {
    return failRedirect('google_not_configured');
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const storedState = cookies().get('mohini_oauth_state')?.value;

  if (!code || !state || !storedState || state !== storedState) {
    return failRedirect('google_state_mismatch');
  }

  try {
    const env = getEnv();
    const redirectUri = `${origin}/api/auth/google/callback`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.googleClientId,
        client_secret: env.googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });

    if (!tokenRes.ok) {
      return failRedirect('google_token_failed');
    }

    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) {
      return failRedirect('google_token_missing');
    }

    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!userRes.ok) {
      return failRedirect('google_profile_failed');
    }

    const profile = (await userRes.json()) as {
      email?: string;
      name?: string;
      email_verified?: boolean;
    };

    if (!profile.email || profile.email_verified !== true) {
      return failRedirect('google_email_unverified');
    }

    const emailNormalized = profile.email.trim().toLowerCase();
    const isDoctorGoogleAccount =
      env.doctorGoogleEmails.includes(emailNormalized);

    let publicUser = null;

    if (isDoctorGoogleAccount) {
      // Sign verified clinic doctor Google accounts directly into the primary doctor account
      publicUser = await findDoctorAccount();
      if (!publicUser) {
        const randomSecret = crypto.randomBytes(24).toString('hex');
        const passwordHash = await hashPassword(randomSecret);
        publicUser = await createUser({
          name: profile.name?.trim() || 'Dr. Sangita Mishra',
          email: emailNormalized,
          passwordHash,
          role: 'doctor',
        });
      }
    } else {
      const existing = await findUserByEmail(emailNormalized);
      if (existing) {
        publicUser = {
          id: existing.id,
          name: existing.name,
          email: existing.email,
          phone: existing.phone,
          phoneNormalized: existing.phoneNormalized,
          role: existing.role,
          consultationFee: existing.consultationFee,
          createdAt: existing.createdAt,
        };
      } else {
        const randomSecret = crypto.randomBytes(24).toString('hex');
        const passwordHash = await hashPassword(randomSecret);
        publicUser = await createUser({
          name: profile.name?.trim() || emailNormalized.split('@')[0],
          email: emailNormalized,
          passwordHash,
          role: 'patient',
        });
      }
    }

    const sessionToken = await signSessionToken(publicUser);
    const dest = publicUser.role === 'doctor' ? '/doctor' : '/patient';
    const res = NextResponse.redirect(`${origin}${dest}`);
    attachSessionCookie(res, sessionToken);
    res.cookies.set('mohini_oauth_state', '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProd,
      path: '/',
      maxAge: 0,
    });
    return res;
  } catch {
    return failRedirect('google_error');
  }
}
