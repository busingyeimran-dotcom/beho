import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getPlatformDb, type DbUserRow, type UserRole } from './db';

export const AUTH_COOKIE_NAME = 'beho_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const REMEMBER_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export const ROLE_DESTINATIONS: Record<UserRole, string> = {
  SUPER_ADMIN: '/admin',
  TECHNICAL_ADMIN: '/technical',
  QA_ADMIN: '/quality',
  CUSTOMER: '/',
};

export interface StaffAccountDefinition {
  defaultEmail: string;
  role: Exclude<UserRole, 'CUSTOMER'>;
  fullName: string;
  portalLabel: string;
  city: string;
  country: string;
  envEmailKeys: string[];
  envPasswordKeys: string[];
}

export const INTERNAL_STAFF_ACCOUNTS: StaffAccountDefinition[] = [
  {
    defaultEmail: 'admin@behoglobal.com',
    role: 'SUPER_ADMIN',
    fullName: 'BEHO Global Administration',
    portalLabel: 'Executive Administration',
    city: 'Kampala',
    country: 'Uganda',
    envEmailKeys: ['BEHO_ADMIN_EMAIL', 'BEHO_SUPER_ADMIN_EMAIL'],
    envPasswordKeys: [
      'BEHO_INIT_ADMIN_PASSWORD',
      'BEHO_ADMIN_PASSWORD',
      'BEHO_SEED_SUPER_ADMIN_PASSWORD',
      'SUPER_ADMIN_PASSWORD',
      'ADMIN_PASSWORD',
    ],
  },
  {
    defaultEmail: 'technical@behoglobal.com',
    role: 'TECHNICAL_ADMIN',
    fullName: 'BEHO Technical Operations',
    portalLabel: 'Technical Operations',
    city: 'Kampala',
    country: 'Uganda',
    envEmailKeys: ['BEHO_TECHNICAL_EMAIL', 'BEHO_TECH_ADMIN_EMAIL'],
    envPasswordKeys: [
      'BEHO_INIT_TECHNICAL_PASSWORD',
      'BEHO_TECHNICAL_PASSWORD',
      'BEHO_SEED_TECH_ADMIN_PASSWORD',
      'TECHNICAL_ADMIN_PASSWORD',
      'TECHNICAL_PASSWORD',
      'TECH_ADMIN_PASSWORD',
    ],
  },
  {
    defaultEmail: 'qa@behoglobal.com',
    role: 'QA_ADMIN',
    fullName: 'BEHO Quality Assurance & Verification',
    portalLabel: 'Quality Assurance & Trust',
    city: 'Kampala',
    country: 'Uganda',
    envEmailKeys: ['BEHO_QA_EMAIL', 'BEHO_QA_ADMIN_EMAIL'],
    envPasswordKeys: [
      'BEHO_INIT_QA_PASSWORD',
      'BEHO_QA_PASSWORD',
      'BEHO_SEED_QA_ADMIN_PASSWORD',
      'QA_ADMIN_PASSWORD',
      'QA_PASSWORD',
    ],
  },
];

export function resolveConfiguredStaffEmail(def: StaffAccountDefinition): string {
  for (const key of def.envEmailKeys) {
    const val = (process.env[key] || '').trim().toLowerCase();
    if (val && val.includes('@')) return val;
  }
  return def.defaultEmail;
}

export function resolveConfiguredStaffPassword(role: UserRole): string | null {
  if (role === 'CUSTOMER') return null;
  const def = INTERNAL_STAFF_ACCOUNTS.find((item) => item.role === role);
  if (!def) return null;
  for (const key of def.envPasswordKeys) {
    const val = (process.env[key] || '').trim();
    if (val.length > 0) return val;
  }
  return null;
}

export function getStaffAccountDefinitionByRole(role: UserRole): StaffAccountDefinition | null {
  return INTERNAL_STAFF_ACCOUNTS.find((item) => item.role === role) || null;
}

export function getStaffAccountDefinitionByEmail(email: string): StaffAccountDefinition | null {
  const normalized = email.trim().toLowerCase();
  return (
    INTERNAL_STAFF_ACCOUNTS.find(
      (item) =>
        item.defaultEmail.toLowerCase() === normalized ||
        resolveConfiguredStaffEmail(item) === normalized
    ) || null
  );
}

export function getFounderPreviewEmail(): string {
  return (process.env.BEHO_FOUNDER_PREVIEW_EMAIL || 'me@gmail.com').trim().toLowerCase();
}

export function resolveConfiguredFounderPassword(): string | null {
  const explicit = (
    process.env.BEHO_FOUNDER_PREVIEW_PASSWORD ||
    process.env.FOUNDER_PASSWORD ||
    ''
  ).trim();
  return explicit.length > 0 ? explicit : null;
}

export function isFounderMarketplaceEmail(email: string): boolean {
  return email.trim().toLowerCase() === getFounderPreviewEmail();
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a, 'utf8').digest();
  const bHash = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: 'active' | 'suspended';
  mustChangePassword: boolean;
  canAccessMarketplace: boolean;
  phone: string | null;
  city: string | null;
  country: string | null;
  address: string | null;
  signupMethod?: string;
  priorityStatus?: string;
  priorityRank?: number | null;
  destination: string;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AuthedRequest extends Request {
  authUser?: AuthenticatedUser;
  authSessionId?: string;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  if (!password || !storedHash || !storedSalt) return false;
  const derived = crypto.scryptSync(password, storedSalt, 64, { N: 16384, r: 8, p: 1 });
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateRandomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function generateStrongPassword(length = 20): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%^&*-+';
  const all = upper + lower + digits + symbols;
  const pick = (pool: string) => pool[crypto.randomInt(0, pool.length)];
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) {
    chars.push(pick(all));
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function validatePasswordStrength(password: string): string | null {
  if (typeof password !== 'string' || password.length < 10) {
    return 'Password must be at least 10 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must include at least one number.';
  }
  return null;
}

export function getEarlyAccessPriorityRank(userId: string): number | null {
  try {
    const db = getPlatformDb();
    const founderEmail = getFounderPreviewEmail();
    const rows = db
      .prepare(
        `SELECT id FROM users
         WHERE role = 'CUSTOMER' AND LOWER(email) != LOWER(?)
         ORDER BY created_at ASC, rowid ASC`
      )
      .all(founderEmail) as Array<{ id: string }>;
    const idx = rows.findIndex((r) => r.id === userId);
    return idx >= 0 ? idx + 1 : null;
  } catch {
    return null;
  }
}

export function toAuthenticatedUser(row: DbUserRow): AuthenticatedUser {
  const canAccessMarketplace = isFounderMarketplaceEmail(row.email);
  const isEarlyAccessCustomer = row.role === 'CUSTOMER' && !canAccessMarketplace;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    status: row.status,
    mustChangePassword: Boolean(row.must_change_password),
    canAccessMarketplace,
    phone: row.phone,
    city: row.city,
    country: row.country,
    address: row.address,
    signupMethod: String(row.signup_method || (isEarlyAccessCustomer ? 'registration_form' : 'system_seed')),
    priorityStatus: String(
      row.priority_status || (isEarlyAccessCustomer ? 'qualified' : canAccessMarketplace ? 'founder_preview' : 'staff')
    ),
    priorityRank: isEarlyAccessCustomer ? getEarlyAccessPriorityRank(row.id) : null,
    destination: ROLE_DESTINATIONS[row.role] || '/',
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
  };
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function isSecureRequest(req: Request): boolean {
  if (req.secure) return true;
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  if (forwardedProto.includes('https')) return true;
  const origin = String(req.headers.origin || '').toLowerCase();
  if (origin.startsWith('https://')) return true;
  return process.env.NODE_ENV === 'production';
}

export function buildCookieString(
  name: string,
  value: string,
  options: { maxAgeSeconds?: number; secure: boolean }
): string {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly'];
  if (typeof options.maxAgeSeconds === 'number') {
    parts.push(`Max-Age=${Math.max(0, Math.floor(options.maxAgeSeconds))}`);
  }
  if (options.secure) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

export function setAuthCookies(
  req: Request,
  res: Response,
  rawToken: string,
  rememberMe = true
): void {
  const secure = isSecureRequest(req);
  const maxAgeSeconds = rememberMe
    ? Math.floor(REMEMBER_SESSION_TTL_MS / 1000)
    : undefined;
  res.append(
    'Set-Cookie',
    buildCookieString(AUTH_COOKIE_NAME, rawToken, {
      maxAgeSeconds,
      secure,
    })
  );
}

export function clearAuthCookies(req: Request, res: Response): void {
  const secure = isSecureRequest(req);
  res.append(
    'Set-Cookie',
    buildCookieString(AUTH_COOKIE_NAME, '', {
      maxAgeSeconds: 0,
      secure,
    })
  );
}

export function getClientIp(req: Request): string {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0]?.trim();
  return forwarded || req.socket.remoteAddress || 'unknown';
}

export function createSessionForUser(
  req: Request,
  res: Response,
  userId: string,
  rememberMe = true
): { sessionId: string; rawToken: string; expiresAt: string } {
  const db = getPlatformDb();
  const sessionId = crypto.randomUUID();
  const rawToken = generateRandomToken(36);
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const ttl = rememberMe ? REMEMBER_SESSION_TTL_MS : SESSION_TTL_MS;
  const expiresAt = new Date(now.getTime() + ttl).toISOString();
  const nowIso = now.toISOString();

  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, remember_me, ip_address, user_agent, created_at, last_seen_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    sessionId,
    userId,
    tokenHash,
    rememberMe ? 1 : 0,
    getClientIp(req).slice(0, 80),
    String(req.headers['user-agent'] || '').slice(0, 240),
    nowIso,
    nowIso,
    expiresAt
  );

  setAuthCookies(req, res, rawToken, rememberMe);
  return { sessionId, rawToken, expiresAt };
}

export function revokeSessionByToken(rawToken: string | undefined): void {
  if (!rawToken) return;
  const db = getPlatformDb();
  const tokenHash = hashToken(rawToken);
  db.prepare(`UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL`).run(
    new Date().toISOString(),
    tokenHash
  );
}

export function extractSessionTokenFromRequest(req: Request): string | null {
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[AUTH_COOKIE_NAME];
  if (cookieToken) return cookieToken;

  // Allow server-verified Authorization: Bearer session tokens (held in client memory only)
  // Skip Google OAuth token verification route which sends a Google OAuth token in Authorization.
  if (req.path.includes('/oauth/google/verify')) {
    return null;
  }
  const authHeader = String(req.headers.authorization || '').trim();
  const match = /^Bearer\s+([A-Za-z0-9\-_]+)$/i.exec(authHeader);
  return match?.[1] || null;
}

export function resolveSessionFromRequest(
  req: Request
): { user: AuthenticatedUser; sessionId: string; rememberMe: boolean } | null {
  const rawToken = extractSessionTokenFromRequest(req);
  if (!rawToken) return null;

  const db = getPlatformDb();
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT
         s.id AS session_id,
         s.remember_me AS session_remember_me,
         s.expires_at AS session_expires_at,
         s.revoked_at AS session_revoked_at,
         u.*
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
       LIMIT 1`
    )
    .get(tokenHash) as (DbUserRow & {
      session_id: string;
      session_remember_me: number;
      session_expires_at: string;
      session_revoked_at: string | null;
    }) | undefined;

  if (!row || row.session_revoked_at) return null;
  if (new Date(row.session_expires_at).getTime() <= Date.now()) return null;
  if (row.status !== 'active') return null;

  db.prepare(`UPDATE sessions SET last_seen_at = ? WHERE id = ?`).run(
    new Date().toISOString(),
    row.session_id
  );

  return {
    user: toAuthenticatedUser(row),
    sessionId: row.session_id,
    rememberMe: Boolean(row.session_remember_me),
  };
}

export function logAudit(params: {
  actor?: AuthenticatedUser | null;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, unknown>;
  req?: Request;
}): void {
  const db = getPlatformDb();
  db.prepare(
    `INSERT INTO audit_logs (id, actor_id, actor_email, actor_role, action, target_type, target_id, details_json, ip_address, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    params.actor?.id ?? null,
    params.actor?.email ?? null,
    params.actor?.role ?? null,
    params.action,
    params.targetType ?? null,
    params.targetId ?? null,
    params.details ? JSON.stringify(params.details) : null,
    params.req ? getClientIp(params.req).slice(0, 80) : null,
    new Date().toISOString()
  );
}

// In-memory sliding window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function createRateLimiter(options: {
  keyPrefix: string;
  windowMs: number;
  maxRequests: number;
  message?: string;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = getClientIp(req);
    const key = `${options.keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + options.windowMs });
      if (rateBuckets.size > 4000) {
        for (const [k, v] of rateBuckets.entries()) {
          if (v.resetAt <= now) rateBuckets.delete(k);
        }
      }
      next();
      return;
    }
    bucket.count += 1;
    if (bucket.count > options.maxRequests) {
      const retrySec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySec));
      res.status(429).json({
        error: options.message || 'Too many requests. Please try again shortly.',
        retryAfterSeconds: retrySec,
      });
      return;
    }
    next();
  };
}

export function isAllowedOrigin(
  origin: string,
  requestHost?: string,
  forwardedHost?: string
): boolean {
  if (!origin) return false;
  const envOrigins = (process.env.BEHO_ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (envOrigins.includes(origin)) return true;

  const appUrl = (process.env.APP_URL || '').trim();
  if (appUrl) {
    try {
      if (new URL(appUrl).origin === origin) return true;
    } catch {
      // Ignore malformed APP_URL
    }
  }

  const normalizedForwardedHost = String(forwardedHost || '')
    .split(',')[0]
    ?.trim()
    .toLowerCase();
  const normalizedRequestHost = String(requestHost || '').trim().toLowerCase();

  try {
    const parsed = new URL(origin);
    const parsedHost = parsed.host.toLowerCase();
    const hostname = parsed.hostname.toLowerCase();
    if (normalizedRequestHost && parsedHost === normalizedRequestHost) return true;
    if (normalizedForwardedHost && parsedHost === normalizedForwardedHost) return true;
    if (
      hostname === 'behoglobal.com' ||
      hostname === 'www.behoglobal.com' ||
      hostname.endsWith('.behoglobal.com') ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.endsWith('.run.app') ||
      hostname.endsWith('.onrender.com') ||
      hostname.endsWith('.vercel.app') ||
      hostname.endsWith('.netlify.app') ||
      hostname.endsWith('.pages.dev')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const xrw = String(req.headers['x-requested-with'] || '');
  const authHeader = String(req.headers.authorization || '').trim();
  const origin = String(req.headers.origin || '');
  const host = String(req.headers.host || '');
  const forwardedHost = String(req.headers['x-forwarded-host'] || '');

  if (xrw === 'BEHO-Web' || /^Bearer\s+\S+/i.test(authHeader)) {
    next();
    return;
  }

  if (origin && isAllowedOrigin(origin, host, forwardedHost)) {
    next();
    return;
  }

  res.status(403).json({ error: 'Invalid request origin or missing security header.' });
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = resolveSessionFromRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.authUser = session.user;
  req.authSessionId = session.sessionId;
  next();
}

export function requireRoles(allowedRoles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const session = resolveSessionFromRequest(req);
    if (!session) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    if (!allowedRoles.includes(session.user.role)) {
      res.status(403).json({
        error: 'Access restricted. Your account role does not have permission for this portal.',
        requiredRoles: allowedRoles,
        currentRole: session.user.role,
      });
      return;
    }
    req.authUser = session.user;
    req.authSessionId = session.sessionId;
    next();
  };
}
