import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { getPlatformDb, type DbUserRow } from './db';
import {
  createSessionForUser,
  generateStrongPassword,
  hashPassword,
  logAudit,
  parseCookies,
  toAuthenticatedUser,
  type AuthenticatedUser,
} from './security';

export type OAuthProvider = 'google' | 'apple';

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PENDING_STATES = 1000;
const APPLE_JWKS_CACHE_MS = 60 * 60 * 1000; // 1 hour

export const OAUTH_STATE_COOKIE_NAME = 'oauth_state_nonce';

interface PendingOAuthState {
  provider: OAuthProvider;
  nonceHash: string;
  codeVerifier?: string;
  expiresAt: number;
}

interface AppleJwk {
  kty: string;
  kid: string;
  use?: string;
  alg?: string;
  n: string;
  e: string;
}

const globalStore = globalThis as typeof globalThis & {
  __behoOAuthPendingStates?: Map<string, PendingOAuthState>;
  __behoAppleJwksCache?: { keys: AppleJwk[]; fetchedAt: number };
};

const pendingStates = (globalStore.__behoOAuthPendingStates ??= new Map());

export function getAppUrl(): string {
  const raw = process.env['APP_URL'] || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function getOAuthRedirectUri(provider: OAuthProvider): string {
  return `${getAppUrl()}/auth/callback/${provider}`;
}

export function isGoogleOAuthConfigured(): boolean {
  const clientId = (process.env['GOOGLE_CLIENT_ID'] || '').trim();
  const clientSecret = (process.env['GOOGLE_CLIENT_SECRET'] || '').trim();
  return Boolean(
    clientId &&
      clientSecret &&
      clientId.endsWith('.apps.googleusercontent.com') &&
      !/\s/.test(clientId)
  );
}

export function isAppleOAuthConfigured(): boolean {
  const clientId = (process.env['APPLE_CLIENT_ID'] || '').trim();
  const directSecret = (process.env['APPLE_CLIENT_SECRET'] || '').trim();
  const hasSigningKey = Boolean(
    process.env['APPLE_TEAM_ID'] &&
      process.env['APPLE_KEY_ID'] &&
      process.env['APPLE_PRIVATE_KEY']
  );
  return Boolean(
    clientId &&
      clientId.includes('.') &&
      !/\s/.test(clientId) &&
      (directSecret || hasSigningKey)
  );
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function isSecureOAuthRequest(req: Request): boolean {
  if (req.secure) return true;
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  if (forwardedProto.includes('https')) return true;
  if (getAppUrl().startsWith('https://')) return true;
  return process.env['NODE_ENV'] === 'production';
}

export function buildOAuthStateCookie(
  req: Request,
  nonce: string,
  maxAgeSeconds: number
): string {
  const secure = isSecureOAuthRequest(req);
  const parts = [
    `${OAUTH_STATE_COOKIE_NAME}=${encodeURIComponent(nonce)}`,
    'Path=/auth/callback',
    'HttpOnly',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (secure) {
    // Unpartitioned SameSite=None; Secure so top-level OAuth popup and iframe share the same cookie jar
    parts.push('SameSite=None', 'Secure');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

export function createOAuthState(
  provider: OAuthProvider,
  withPkce = false
): { state: string; nonce: string; codeChallenge?: string } {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }

  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  const codeVerifier = withPkce ? base64UrlEncode(crypto.randomBytes(32)) : undefined;
  const codeChallenge = codeVerifier
    ? base64UrlEncode(crypto.createHash('sha256').update(codeVerifier).digest())
    : undefined;

  pendingStates.set(state, {
    provider,
    nonceHash: sha256Hex(nonce),
    codeVerifier,
    expiresAt: now + STATE_TTL_MS,
  });

  return { state, nonce, codeChallenge };
}

export function consumeOAuthState(
  provider: OAuthProvider,
  incomingState: string | undefined,
  cookieNonce: string | undefined
): { valid: boolean; codeVerifier?: string } {
  if (!incomingState || !cookieNonce) return { valid: false };
  const entry = pendingStates.get(incomingState);
  if (!entry) return { valid: false };
  pendingStates.delete(incomingState); // Single-use

  if (entry.provider !== provider || entry.expiresAt <= Date.now()) {
    return { valid: false };
  }

  const expectedBuf = Buffer.from(entry.nonceHash, 'utf8');
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return { valid: false };
  }

  return { valid: true, codeVerifier: entry.codeVerifier };
}

export function buildGoogleAuthorizeUrl(state: string, codeChallenge?: string): string {
  const clientId = process.env['GOOGLE_CLIENT_ID'] || '';
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getOAuthRedirectUri('google'),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });
  if (codeChallenge) {
    params.set('code_challenge', codeChallenge);
    params.set('code_challenge_method', 'S256');
  }
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export function buildAppleAuthorizeUrl(state: string): string {
  const clientId = process.env['APPLE_CLIENT_ID'] || '';
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getOAuthRedirectUri('apple'),
    response_type: 'code',
    response_mode: 'form_post',
    scope: 'name email',
    state,
  });
  return `https://appleid.apple.com/auth/authorize?${params.toString()}`;
}

function generateAppleClientSecret(): string {
  const directSecret = process.env['APPLE_CLIENT_SECRET'];
  if (directSecret) return directSecret;

  const teamId = process.env['APPLE_TEAM_ID'] || '';
  const keyId = process.env['APPLE_KEY_ID'] || '';
  const clientId = process.env['APPLE_CLIENT_ID'] || '';
  const rawPrivateKey = (process.env['APPLE_PRIVATE_KEY'] || '').replace(/\\n/g, '\n');

  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'ES256', kid: keyId, typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: teamId,
      iat: nowSec,
      exp: nowSec + 5 * 60,
      aud: 'https://appleid.apple.com',
      sub: clientId,
    })
  );
  const signingInput = `${header}.${payload}`;
  const signature = crypto.sign('sha256', Buffer.from(signingInput, 'utf8'), {
    key: rawPrivateKey,
    dsaEncoding: 'ieee-p1363',
  });
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

async function fetchAppleJwks(): Promise<AppleJwk[]> {
  const cached = globalStore.__behoAppleJwksCache;
  if (cached && Date.now() - cached.fetchedAt < APPLE_JWKS_CACHE_MS) {
    return cached.keys;
  }
  const resp = await fetch('https://appleid.apple.com/auth/keys', {
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) {
    throw new Error('Unable to fetch Apple signing keys.');
  }
  const data = (await resp.json()) as { keys?: AppleJwk[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  globalStore.__behoAppleJwksCache = { keys, fetchedAt: Date.now() };
  return keys;
}

async function verifyAppleIdToken(
  idToken: string
): Promise<{ email?: string; emailVerified: boolean; sub: string }> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Apple identity token.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8')) as {
    kid?: string;
    alg?: string;
  };
  const payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8')) as {
    iss?: string;
    aud?: string;
    exp?: number;
    sub?: string;
    email?: string;
    email_verified?: boolean | string;
  };

  if (payload.iss !== 'https://appleid.apple.com') {
    throw new Error('Invalid Apple token issuer.');
  }
  if (payload.aud !== process.env['APPLE_CLIENT_ID']) {
    throw new Error('Invalid Apple token audience.');
  }
  if (!payload.exp || payload.exp * 1000 <= Date.now()) {
    throw new Error('Apple identity token has expired.');
  }

  const keys = await fetchAppleJwks();
  const matchingKey = keys.find((k) => k.kid === header.kid);
  if (!matchingKey) {
    throw new Error('Unable to match Apple signing key.');
  }

  const publicKey = crypto.createPublicKey({
    key: matchingKey as unknown as crypto.JsonWebKey,
    format: 'jwk',
  });
  const verified = crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${headerB64}.${payloadB64}`, 'utf8'),
    publicKey,
    base64UrlDecode(signatureB64)
  );
  if (!verified) {
    throw new Error('Apple identity token signature verification failed.');
  }

  return {
    email: typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : undefined,
    emailVerified: payload.email_verified === true || payload.email_verified === 'true',
    sub: String(payload.sub || ''),
  };
}

export async function verifyGoogleAccessTokenForProfile(
  accessToken: string
): Promise<{ email: string; fullName: string }> {
  const trimmed = accessToken.trim();
  if (!trimmed || trimmed.length < 20 || /\s/.test(trimmed)) {
    throw new Error('Invalid Google authorization token.');
  }

  const userResp = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: {
      Authorization: `Bearer ${trimmed}`,
      Accept: 'application/json',
    },
  });

  if (!userResp.ok) {
    throw new Error('Google authorization token could not be verified. Please sign in again.');
  }

  const profile = (await userResp.json()) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
    given_name?: string;
    family_name?: string;
  };

  if (!profile.email) {
    throw new Error('Google did not return a verified email address.');
  }
  if (profile.email_verified === false) {
    throw new Error('Please verify your Google email address before signing in.');
  }

  const email = profile.email.trim().toLowerCase();
  const fullName =
    (profile.name || `${profile.given_name || ''} ${profile.family_name || ''}`).trim() ||
    email.split('@')[0] ||
    'BEHO Member';

  return { email, fullName: fullName.slice(0, 120) };
}

export async function exchangeGoogleCodeForProfile(
  code: string,
  codeVerifier?: string
): Promise<{ email: string; fullName: string }> {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: (process.env['GOOGLE_CLIENT_ID'] || '').trim(),
    client_secret: (process.env['GOOGLE_CLIENT_SECRET'] || '').trim(),
    code,
    redirect_uri: getOAuthRedirectUri('google'),
  });
  if (codeVerifier) {
    body.set('code_verifier', codeVerifier);
  }

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  const tokenData = (await tokenResp.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };
  if (!tokenResp.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || 'Google token exchange failed.');
  }

  return verifyGoogleAccessTokenForProfile(tokenData.access_token);
}

export async function exchangeAppleCodeForProfile(
  code: string,
  rawUserField?: string
): Promise<{ email: string; fullName: string }> {
  const clientSecret = generateAppleClientSecret();
  const tokenResp = await fetch('https://appleid.apple.com/auth/token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: process.env['APPLE_CLIENT_ID'] || '',
      client_secret: clientSecret,
      code,
      redirect_uri: getOAuthRedirectUri('apple'),
    }),
  });

  const tokenData = (await tokenResp.json()) as {
    id_token?: string;
    error?: string;
  };
  if (!tokenResp.ok || !tokenData.id_token) {
    throw new Error(tokenData.error || 'Apple token exchange failed.');
  }

  const verified = await verifyAppleIdToken(tokenData.id_token);

  let parsedName = '';
  let parsedEmail = verified.email;
  if (rawUserField) {
    try {
      const parsed = JSON.parse(rawUserField) as {
        name?: { firstName?: string; lastName?: string };
        email?: string;
      };
      const first = parsed.name?.firstName?.trim() || '';
      const last = parsed.name?.lastName?.trim() || '';
      parsedName = `${first} ${last}`.trim();
      if (!parsedEmail && parsed.email) {
        parsedEmail = parsed.email.trim().toLowerCase();
      }
    } catch {
      // Ignore malformed optional user payload
    }
  }

  if (!parsedEmail) {
    throw new Error('Apple did not share an email address for this account.');
  }

  const fullName = parsedName || parsedEmail.split('@')[0] || 'BEHO Member';
  return { email: parsedEmail, fullName: fullName.slice(0, 120) };
}

export function completeSocialSignIn(
  req: Request,
  res: Response,
  provider: OAuthProvider,
  profile: { email: string; fullName: string }
):
  | { ok: true; user: AuthenticatedUser; newlyRegistered: boolean; sessionToken: string }
  | { ok: false; error: string } {
  const db = getPlatformDb();
  const email = profile.email.trim().toLowerCase();
  const nowIso = new Date().toISOString();

  const existing = db
    .prepare(`SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`)
    .get(email) as unknown as DbUserRow | undefined;

  if (existing) {
    if (existing.status !== 'active') {
      logAudit({
        action: 'auth.oauth_blocked_suspended',
        targetType: 'user',
        targetId: existing.id,
        details: { provider, email },
        req,
      });
      return {
        ok: false,
        error: 'This account has been suspended. Please contact BEHO Global support.',
      };
    }

    db.prepare(
      `UPDATE users
       SET last_login_at = ?, updated_at = ?, login_count = COALESCE(login_count, 0) + 1
       WHERE id = ?`
    ).run(nowIso, nowIso, existing.id);
    const updatedRow: DbUserRow = {
      ...existing,
      last_login_at: nowIso,
      updated_at: nowIso,
      login_count: Number(existing.login_count || 0) + 1,
    };
    const authUser = toAuthenticatedUser(updatedRow);
    const session = createSessionForUser(req, res, existing.id, true);

    logAudit({
      actor: authUser,
      action: 'auth.oauth_login_success',
      targetType: 'user',
      targetId: existing.id,
      details: { provider, existingAccount: true },
      req,
    });

    return { ok: true, user: authUser, newlyRegistered: false, sessionToken: session.rawToken };
  }

  const regSetting = db
    .prepare(`SELECT value FROM platform_settings WHERE key = 'customer_registration_enabled' LIMIT 1`)
    .get() as { value?: string } | undefined;
  if (regSetting?.value === 'false') {
    return { ok: false, error: 'Customer registration is temporarily paused.' };
  }

  if (email.endsWith('@behoglobal.com')) {
    return {
      ok: false,
      error: 'Internal @behoglobal.com accounts must be provisioned by BEHO Administration.',
    };
  }

  const userId = crypto.randomUUID();
  const { hash, salt } = hashPassword(generateStrongPassword(28));
  db.prepare(
    `INSERT INTO users (id, email, full_name, role, status, password_hash, password_salt, must_change_password, phone, city, country, signup_method, priority_status, login_count, created_at, updated_at, last_login_at)
     VALUES (?, ?, ?, 'CUSTOMER', 'active', ?, ?, 0, NULL, NULL, 'Uganda', ?, 'qualified', 1, ?, ?, ?)`
  ).run(userId, email, profile.fullName, hash, salt, provider, nowIso, nowIso, nowIso);

  const createdRow = db
    .prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`)
    .get(userId) as unknown as DbUserRow;
  const authUser = toAuthenticatedUser(createdRow);
  const session = createSessionForUser(req, res, userId, true);

  logAudit({
    actor: authUser,
    action: 'auth.oauth_registered',
    targetType: 'user',
    targetId: userId,
    details: { provider },
    req,
  });

  return { ok: true, user: authUser, newlyRegistered: true, sessionToken: session.rawToken };
}

export function getStateNonceFromRequest(req: Request): string | undefined {
  const cookies = parseCookies(req.headers.cookie);
  return cookies[OAUTH_STATE_COOKIE_NAME];
}

export function renderOAuthCallbackHtml(
  success: boolean,
  errorMessage?: string,
  provider?: OAuthProvider
): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS', provider }
    : {
        type: 'OAUTH_AUTH_ERROR',
        provider,
        error: errorMessage || 'Authentication failed. Please try again.',
      };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const heading = success ? 'Signed in to BEHO' : 'Sign-in could not be completed';
  const statusText = success
    ? 'Authentication complete. This window will close automatically.'
    : errorMessage || 'You can close this window and try again.';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>BEHO Global — Authentication</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #070605;
        color: #f8f5ef;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        padding: 24px;
      }
      .card {
        max-width: 380px;
        width: 100%;
        border-radius: 18px;
        border: 1px solid rgba(212, 168, 75, 0.55);
        background: rgba(18, 15, 11, 0.96);
        padding: 28px 24px;
        text-align: center;
      }
      h1 { font-size: 18px; margin: 0 0 8px; font-weight: 600; color: #ffffff; }
      p { font-size: 13.5px; margin: 0; color: rgba(255,255,255,0.74); line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${heading}</h1>
      <p>${statusText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
    </div>
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = ${success ? "'/'" : "'/login'"};
        }
      })();
    </script>
  </body>
</html>`;
}
