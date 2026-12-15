import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import { getPlatformDb, type DbUserRow } from '../db';
import {
  clearAuthCookies,
  createRateLimiter,
  createSessionForUser,
  extractSessionTokenFromRequest,
  generateRandomToken,
  getStaffAccountDefinitionByEmail,
  hashPassword,
  hashToken,
  INTERNAL_STAFF_ACCOUNTS,
  isFounderMarketplaceEmail,
  logAudit,
  requireAuth,
  resolveConfiguredFounderPassword,
  resolveConfiguredStaffEmail,
  resolveConfiguredStaffPassword,
  resolveSessionFromRequest,
  revokeSessionByToken,
  ROLE_DESTINATIONS,
  timingSafeStringEqual,
  toAuthenticatedUser,
  validatePasswordStrength,
  verifyPassword,
  type AuthedRequest,
} from '../security';
import {
  buildAppleAuthorizeUrl,
  buildGoogleAuthorizeUrl,
  buildOAuthStateCookie,
  completeSocialSignIn,
  consumeOAuthState,
  createOAuthState,
  exchangeAppleCodeForProfile,
  exchangeGoogleCodeForProfile,
  getStateNonceFromRequest,
  isAppleOAuthConfigured,
  isGoogleOAuthConfigured,
  renderOAuthCallbackHtml,
  verifyGoogleAccessTokenForProfile,
  type OAuthProvider,
} from '../oauthHelpers';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginLimiter = createRateLimiter({
  keyPrefix: 'auth_login',
  windowMs: 15 * 60 * 1000,
  maxRequests: 25,
  message: 'Too many sign-in attempts. Please wait a few minutes before trying again.',
});

const registerLimiter = createRateLimiter({
  keyPrefix: 'auth_register',
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  message: 'Too many registration requests. Please try again shortly.',
});

const resetLimiter = createRateLimiter({
  keyPrefix: 'auth_reset',
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
  message: 'Too many password recovery requests. Please try again later.',
});

export function createAuthRouter(): express.Router {
  const router = express.Router();

  // Current authenticated user
  router.get('/me', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const session = resolveSessionFromRequest(req);
    if (!session) {
      res.status(200).json({ authenticated: false, user: null });
      return;
    }
    res.status(200).json({
      authenticated: true,
      user: session.user,
      rememberMe: session.rememberMe,
    });
  });

  // Check whether any internal staff account still requires one-time first-run password activation
  // (Only returns accounts when no server env secret is configured AND password_claimed = 0)
  router.get('/staff-setup-status', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const db = getPlatformDb();
    const unclaimedStaff: Array<{
      email: string;
      role: string;
      portalLabel: string;
      destination: string;
    }> = [];

    for (const def of INTERNAL_STAFF_ACCOUNTS) {
      if (resolveConfiguredStaffPassword(def.role)) continue;
      const staffEmail = resolveConfiguredStaffEmail(def);
      const row = db
        .prepare(
          `SELECT id, email, role, password_claimed FROM users
           WHERE LOWER(email) = LOWER(?) OR LOWER(email) = LOWER(?)
           LIMIT 1`
        )
        .get(staffEmail, def.defaultEmail) as
        | { id: string; email: string; role: string; password_claimed?: number }
        | undefined;
      if (row && Number(row.password_claimed ?? 1) === 0) {
        unclaimedStaff.push({
          email: row.email,
          role: row.role,
          portalLabel: def.portalLabel,
          destination: ROLE_DESTINATIONS[def.role],
        });
      }
    }

    res.status(200).json({
      ok: true,
      unclaimedStaff,
    });
  });

  // One-time atomic first-run password claim for unclaimed staff accounts (locked immediately once claimed or when env secret is set)
  router.post('/staff-claim', loginLimiter, (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const newPassword = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = req.body?.rememberMe !== false;

    const staffDef = getStaffAccountDefinitionByEmail(rawEmail);
    if (!staffDef) {
      res.status(400).json({ error: 'Please select a valid BEHO staff account.' });
      return;
    }

    if (resolveConfiguredStaffPassword(staffDef.role)) {
      res.status(409).json({
        error: 'This staff account is managed by server secrets. Please sign in with your configured password.',
      });
      return;
    }

    const strengthErr = validatePasswordStrength(newPassword);
    if (strengthErr) {
      res.status(400).json({ error: strengthErr });
      return;
    }

    const db = getPlatformDb();
    const staffEmail = resolveConfiguredStaffEmail(staffDef);
    const existing = db
      .prepare(
        `SELECT * FROM users
         WHERE LOWER(email) = LOWER(?) OR LOWER(email) = LOWER(?)
         LIMIT 1`
      )
      .get(staffEmail, staffDef.defaultEmail) as unknown as DbUserRow | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Staff account record not found.' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    const nowIso = new Date().toISOString();

    // Atomic one-time claim: succeeds ONLY if password_claimed = 0
    const updateResult = db
      .prepare(
        `UPDATE users
         SET password_hash = ?, password_salt = ?, password_claimed = 1, must_change_password = 0,
             last_login_at = ?, updated_at = ?, login_count = COALESCE(login_count, 0) + 1
         WHERE id = ? AND password_claimed = 0`
      )
      .run(hash, salt, nowIso, nowIso, existing.id);

    if (Number(updateResult.changes || 0) !== 1) {
      res.status(409).json({
        error: 'This staff account has already been activated. Please sign in with your password.',
      });
      return;
    }

    const claimedRow = db
      .prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`)
      .get(existing.id) as unknown as DbUserRow;
    const authUser = toAuthenticatedUser(claimedRow);
    const session = createSessionForUser(req, res, claimedRow.id, rememberMe);

    logAudit({
      actor: authUser,
      action: 'auth.staff_account_claimed',
      targetType: 'user',
      targetId: claimedRow.id,
      details: { role: claimedRow.role, email: claimedRow.email },
      req,
    });

    res.status(200).json({
      ok: true,
      user: authUser,
      destination: authUser.destination,
      sessionToken: session.rawToken,
    });
  });

  // Real login for all 4 roles
  router.post('/login', loginLimiter, (req: Request, res: Response) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = req.body?.rememberMe !== false;

    if (!rawEmail || !EMAIL_REGEX.test(rawEmail) || !password) {
      res.status(400).json({ error: 'Please enter a valid email address and password.' });
      return;
    }

    const db = getPlatformDb();
    const foundRow = db
      .prepare(`SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`)
      .get(rawEmail) as unknown as DbUserRow | undefined;

    let activeRow: DbUserRow;
    let newlyRegistered = false;

    // Accept new Gmail sign-ins directly as saved Early Access customer accounts
    const isGmailAddress =
      rawEmail.endsWith('@gmail.com') || rawEmail.endsWith('@googlemail.com');
    if (!foundRow && isGmailAddress) {
      const regSetting = db
        .prepare(
          `SELECT value FROM platform_settings WHERE key = 'customer_registration_enabled' LIMIT 1`
        )
        .get() as { value?: string } | undefined;
      if (regSetting?.value === 'false') {
        res.status(403).json({ error: 'New account registration is temporarily paused.' });
        return;
      }
      if (password.length < 4) {
        res.status(400).json({
          error: 'Please enter a password of at least 4 characters to register your Gmail account.',
        });
        return;
      }

      const derivedName =
        rawEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .trim()
          .replace(/\b\w/g, (c: string) => c.toUpperCase())
          .slice(0, 80) || 'BEHO Early Tester';

      const userId = crypto.randomUUID();
      const { hash, salt } = hashPassword(password);
      const createdAt = new Date().toISOString();

      db.prepare(
        `INSERT INTO users (id, email, full_name, role, status, password_hash, password_salt, must_change_password, phone, city, country, signup_method, priority_status, login_count, created_at, updated_at, last_login_at)
         VALUES (?, ?, ?, 'CUSTOMER', 'active', ?, ?, 0, NULL, NULL, 'Uganda', 'gmail_quick', 'qualified', 1, ?, ?, ?)`
      ).run(userId, rawEmail, derivedName, hash, salt, createdAt, createdAt, createdAt);

      const insertedRow = db
        .prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`)
        .get(userId) as unknown as DbUserRow | undefined;
      if (!insertedRow) {
        res.status(500).json({ error: 'Unable to complete registration right now. Please try again.' });
        return;
      }
      activeRow = insertedRow;
      newlyRegistered = true;
    } else if (!foundRow) {
      logAudit({
        action: 'auth.login_failed',
        details: { email: rawEmail },
        req,
      });
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    } else {
      activeRow = foundRow;
      // For internal staff accounts (and founder override), configured server process.env secrets ALWAYS take precedence
      const configuredStaffPass =
        activeRow.role !== 'CUSTOMER' ? resolveConfiguredStaffPassword(activeRow.role) : null;
      const configuredFounderPass =
        activeRow.role === 'CUSTOMER' && isFounderMarketplaceEmail(activeRow.email)
          ? resolveConfiguredFounderPassword()
          : null;
      const authoritativeEnvPass = configuredStaffPass || configuredFounderPass;

      let authenticatedByEnvSecret = false;
      if (authoritativeEnvPass && timingSafeStringEqual(password, authoritativeEnvPass)) {
        authenticatedByEnvSecret = true;
        // Keep SQLite hash & claimed flags synced with the authoritative server secret
        if (
          !verifyPassword(password, activeRow.password_hash, activeRow.password_salt) ||
          Number(activeRow.password_claimed ?? 1) === 0 ||
          activeRow.must_change_password === 1
        ) {
          const { hash, salt } = hashPassword(password);
          const syncIso = new Date().toISOString();
          db.prepare(
            `UPDATE users
             SET password_hash = ?, password_salt = ?, password_claimed = 1, must_change_password = 0, updated_at = ?
             WHERE id = ?`
          ).run(hash, salt, syncIso, activeRow.id);
          activeRow = {
            ...activeRow,
            password_hash: hash,
            password_salt: salt,
            password_claimed: 1,
            must_change_password: 0,
          };
        }
      }

      if (!authenticatedByEnvSecret) {
        // If this is an unclaimed staff account with no env secret configured yet, prompt one-time activation
        if (
          activeRow.role !== 'CUSTOMER' &&
          Number(activeRow.password_claimed ?? 1) === 0 &&
          !configuredStaffPass
        ) {
          res.status(409).json({
            code: 'STAFF_CLAIM_REQUIRED',
            staffRole: activeRow.role,
            email: activeRow.email,
            error:
              'This staff portal has not been activated on this server yet. Set your permanent password now to open your dashboard.',
          });
          return;
        }

        if (!verifyPassword(password, activeRow.password_hash, activeRow.password_salt)) {
          logAudit({
            action: 'auth.login_failed',
            details: { email: rawEmail },
            req,
          });
          res.status(401).json({ error: 'Invalid email address or password.' });
          return;
        }
      }
    }

    if (activeRow.status !== 'active') {
      logAudit({
        action: 'auth.login_blocked_suspended',
        targetType: 'user',
        targetId: activeRow.id,
        details: { email: activeRow.email },
        req,
      });
      res.status(403).json({
        error: 'This account has been suspended. Please contact BEHO Global support.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    if (!newlyRegistered) {
      db.prepare(
        `UPDATE users
         SET last_login_at = ?, updated_at = ?, login_count = COALESCE(login_count, 0) + 1
         WHERE id = ?`
      ).run(nowIso, nowIso, activeRow.id);
    }

    const updatedRow: DbUserRow = {
      ...activeRow,
      last_login_at: nowIso,
      updated_at: nowIso,
      login_count: newlyRegistered ? 1 : Number(activeRow.login_count || 0) + 1,
    };
    const authUser = toAuthenticatedUser(updatedRow);
    const session = createSessionForUser(req, res, activeRow.id, rememberMe);

    logAudit({
      actor: authUser,
      action: newlyRegistered ? 'auth.early_access_gmail_registered' : 'auth.login_success',
      targetType: 'user',
      targetId: activeRow.id,
      details: { role: activeRow.role, rememberMe, newlyRegistered },
      req,
    });

    res.status(newlyRegistered ? 201 : 200).json({
      ok: true,
      user: authUser,
      destination: authUser.destination,
      newlyRegistered,
      sessionToken: session.rawToken,
    });
  });

  // Public customer registration ONLY (internal domains strictly blocked)
  router.post('/register', registerLimiter, (req: Request, res: Response) => {
    const db = getPlatformDb();
    const regSetting = db
      .prepare(`SELECT value FROM platform_settings WHERE key = 'customer_registration_enabled' LIMIT 1`)
      .get() as { value?: string } | undefined;
    if (regSetting?.value === 'false') {
      res.status(403).json({ error: 'Customer registration is temporarily paused.' });
      return;
    }

    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 160) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const city = typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 80) : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim().slice(0, 80) : 'Uganda';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 40) : '';

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (email.endsWith('@behoglobal.com')) {
      res.status(403).json({
        error: 'Internal @behoglobal.com addresses cannot self-register. Contact BEHO Administration.',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const existing = db
      .prepare(`SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`)
      .get(email) as { id?: string } | undefined;
    if (existing?.id) {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }

    const userId = crypto.randomUUID();
    const { hash, salt } = hashPassword(password);
    const nowIso = new Date().toISOString();

    db.prepare(
      `INSERT INTO users (id, email, full_name, role, status, password_hash, password_salt, must_change_password, phone, city, country, signup_method, priority_status, login_count, created_at, updated_at, last_login_at)
       VALUES (?, ?, ?, 'CUSTOMER', 'active', ?, ?, 0, ?, ?, ?, 'registration_form', 'qualified', 1, ?, ?, ?)`
    ).run(
      userId,
      email,
      fullName,
      hash,
      salt,
      phone || null,
      city || null,
      country || 'Uganda',
      nowIso,
      nowIso,
      nowIso
    );

    const createdRow = db
      .prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`)
      .get(userId) as unknown as DbUserRow;
    const authUser = toAuthenticatedUser(createdRow);

    const session = createSessionForUser(req, res, userId, true);

    logAudit({
      actor: authUser,
      action: 'auth.customer_registered',
      targetType: 'user',
      targetId: userId,
      details: { city: city || null, country: country || 'Uganda' },
      req,
    });

    res.status(201).json({
      ok: true,
      user: authUser,
      destination: authUser.destination,
      sessionToken: session.rawToken,
    });
  });

  // Sliding session refresh
  router.post('/refresh', (req: Request, res: Response) => {
    const session = resolveSessionFromRequest(req);
    if (!session) {
      res.status(401).json({ error: 'Session expired. Please sign in again.' });
      return;
    }
    revokeSessionByToken(extractSessionTokenFromRequest(req) || undefined);
    const nextSession = createSessionForUser(req, res, session.user.id, session.rememberMe);
    res.status(200).json({
      ok: true,
      user: session.user,
      sessionToken: nextSession.rawToken,
    });
  });

  // Logout and invalidate session in SQLite
  router.post('/logout', (req: Request, res: Response) => {
    const session = resolveSessionFromRequest(req);
    revokeSessionByToken(extractSessionTokenFromRequest(req) || undefined);
    clearAuthCookies(req, res);

    if (session) {
      logAudit({
        actor: session.user,
        action: 'auth.logout',
        targetType: 'session',
        targetId: session.sessionId,
        req,
      });
    }

    res.status(200).json({ ok: true });
  });

  // Change password (supports mandatory first-login password update)
  router.post('/change-password', requireAuth, (req: AuthedRequest, res: Response) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !newPassword) {
      res.status(400).json({ error: 'Current password and new password are required.' });
      return;
    }
    if (currentPassword === newPassword) {
      res.status(400).json({ error: 'New password must be different from your current password.' });
      return;
    }
    const strengthErr = validatePasswordStrength(newPassword);
    if (strengthErr) {
      res.status(400).json({ error: strengthErr });
      return;
    }

    const db = getPlatformDb();
    const row = db
      .prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`)
      .get(req.authUser!.id) as unknown as DbUserRow | undefined;

    if (!row || !verifyPassword(currentPassword, row.password_hash, row.password_salt)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    const nowIso = new Date().toISOString();
    db.prepare(
      `UPDATE users SET password_hash = ?, password_salt = ?, must_change_password = 0, updated_at = ? WHERE id = ?`
    ).run(hash, salt, nowIso, row.id);

    // Revoke other sessions for this user
    if (req.authSessionId) {
      db.prepare(
        `UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL`
      ).run(nowIso, row.id, req.authSessionId);
    }

    const updated = db
      .prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`)
      .get(row.id) as unknown as DbUserRow;
    const authUser = toAuthenticatedUser(updated);

    logAudit({
      actor: authUser,
      action: 'auth.password_changed',
      targetType: 'user',
      targetId: row.id,
      req,
    });

    res.status(200).json({
      ok: true,
      user: authUser,
      destination: authUser.destination,
    });
  });

  // Password reset request (never leaks whether account exists)
  router.post('/request-reset', resetLimiter, (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const db = getPlatformDb();
    const row = db
      .prepare(`SELECT id, email, status FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`)
      .get(email) as { id: string; email: string; status: string } | undefined;

    if (row && row.status === 'active') {
      const rawToken = generateRandomToken(24);
      const tokenHash = hashToken(rawToken);
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();
      db.prepare(
        `INSERT INTO password_resets (id, user_id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?, ?)`
      ).run(crypto.randomUUID(), row.id, tokenHash, now.toISOString(), expiresAt);

      logAudit({
        action: 'auth.password_reset_requested',
        targetType: 'user',
        targetId: row.id,
        details: { email: row.email },
        req,
      });
    }

    res.status(200).json({
      ok: true,
      message:
        'If an active BEHO Global account matches this email, recovery instructions and a single-use token have been issued.',
    });
  });

  // Complete password reset using issued single-use token
  router.post('/reset-password', resetLimiter, (req: Request, res: Response) => {
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!token || token.length < 16) {
      res.status(400).json({ error: 'Please enter a valid password recovery token.' });
      return;
    }
    const strengthErr = validatePasswordStrength(newPassword);
    if (strengthErr) {
      res.status(400).json({ error: strengthErr });
      return;
    }

    const db = getPlatformDb();
    const tokenHash = hashToken(token);
    const resetRow = db
      .prepare(
        `SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ? LIMIT 1`
      )
      .get(tokenHash) as
      | { id: string; user_id: string; expires_at: string; used_at: string | null }
      | undefined;

    if (!resetRow || resetRow.used_at || new Date(resetRow.expires_at).getTime() <= Date.now()) {
      res.status(400).json({ error: 'Recovery token is invalid or has expired.' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    const nowIso = new Date().toISOString();
    db.prepare(
      `UPDATE users SET password_hash = ?, password_salt = ?, must_change_password = 0, updated_at = ? WHERE id = ?`
    ).run(hash, salt, nowIso, resetRow.user_id);
    db.prepare(`UPDATE password_resets SET used_at = ? WHERE id = ?`).run(nowIso, resetRow.id);
    db.prepare(`UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL`).run(
      nowIso,
      resetRow.user_id
    );

    logAudit({
      action: 'auth.password_reset_completed',
      targetType: 'user',
      targetId: resetRow.user_id,
      req,
    });

    res.status(200).json({
      ok: true,
      message: 'Password updated successfully. You may now sign in with your new password.',
    });
  });

  // Authenticated profile update (name, phone, city, address)
  router.patch('/profile', requireAuth, (req: AuthedRequest, res: Response) => {
    const fullName =
      typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : undefined;
    const phone =
      typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 40) : undefined;
    const city =
      typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 80) : undefined;
    const address =
      typeof req.body?.address === 'string' ? req.body.address.trim().slice(0, 200) : undefined;

    if (fullName !== undefined && fullName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }

    const db = getPlatformDb();
    const existing = db
      .prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`)
      .get(req.authUser!.id) as unknown as DbUserRow | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const nowIso = new Date().toISOString();
    db.prepare(
      `UPDATE users SET full_name = ?, phone = ?, city = ?, address = ?, updated_at = ? WHERE id = ?`
    ).run(
      fullName ?? existing.full_name,
      phone !== undefined ? phone || null : existing.phone,
      city !== undefined ? city || null : existing.city,
      address !== undefined ? address || null : existing.address,
      nowIso,
      existing.id
    );

    const updated = db
      .prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`)
      .get(existing.id) as unknown as DbUserRow;
    const authUser = toAuthenticatedUser(updated);

    logAudit({
      actor: authUser,
      action: 'auth.profile_updated',
      targetType: 'user',
      targetId: existing.id,
      req,
    });

    res.status(200).json({ ok: true, user: authUser });
  });

  // OAuth provider availability status
  router.get('/oauth/providers', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      google: { configured: true },
      apple: { configured: isAppleOAuthConfigured() },
    });
  });

  // Verify client-obtained Google OAuth access token via Authorization: Bearer <token>
  router.post('/oauth/google/verify', loginLimiter, async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const authHeader = String(req.headers.authorization || '').trim();
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    const accessToken = match?.[1]?.trim() || '';

    if (!accessToken) {
      res.status(401).json({ error: 'Missing Google authorization token.' });
      return;
    }

    try {
      const profile = await verifyGoogleAccessTokenForProfile(accessToken);
      const outcome = completeSocialSignIn(req, res, 'google', profile);
      if (!outcome.ok) {
        res.status(403).json({ error: outcome.error });
        return;
      }
      res.status(outcome.newlyRegistered ? 201 : 200).json({
        ok: true,
        user: outcome.user,
        destination: outcome.user.destination,
        newlyRegistered: outcome.newlyRegistered,
        sessionToken: outcome.sessionToken,
      });
    } catch (err) {
      console.error('Google Bearer token verification error:', err);
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to verify your Google sign-in right now. Please try again.';
      res.status(401).json({ error: message });
    }
  });

  // Return OAuth authorization URL for popup flow (Google or Apple)
  router.get('/oauth/:provider/url', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const rawProvider = String(req.params['provider'] || '').toLowerCase();
    if (rawProvider !== 'google' && rawProvider !== 'apple') {
      res.status(400).json({ error: 'Unsupported sign-in provider.' });
      return;
    }

    const provider: OAuthProvider = rawProvider;
    if (provider === 'google') {
      if (isGoogleOAuthConfigured()) {
        const { state, nonce, codeChallenge } = createOAuthState('google', true);
        res.append('Set-Cookie', buildOAuthStateCookie(req, nonce, 10 * 60));
        res.status(200).json({ url: buildGoogleAuthorizeUrl(state, codeChallenge), provider });
        return;
      }
      res.status(409).json({
        error: 'Google Sign-In was just updated. Please refresh this preview once and tap Continue with Google again.',
        code: 'CLIENT_RELOAD_REQUIRED',
      });
      return;
    }
    if (provider === 'apple' && !isAppleOAuthConfigured()) {
      res.status(400).json({
        error:
          'Apple Sign-In is ready to connect once APPLE_CLIENT_ID and Apple signing credentials are added in Settings > Secrets.',
        code: 'PROVIDER_NOT_CONFIGURED',
      });
      return;
    }

    const { state, nonce } = createOAuthState('apple', false);
    res.append('Set-Cookie', buildOAuthStateCookie(req, nonce, 10 * 60));

    const url = buildAppleAuthorizeUrl(state);

    res.status(200).json({ url, provider: 'apple' });
  });

  return router;
}

export function registerOAuthCallbackRoutes(app: express.Express): void {
  const formParser = express.urlencoded({ extended: false });

  // Google OAuth 2.0 / OIDC callback (with and without trailing slash)
  app.get(['/auth/callback/google', '/auth/callback/google/'], async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
    const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
    const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
    const stateNonce = getStateNonceFromRequest(req);

    res.append('Set-Cookie', buildOAuthStateCookie(req, '', 0));

    if (error) {
      res
        .status(400)
        .type('html')
        .send(
          renderOAuthCallbackHtml(
            false,
            error === 'access_denied' ? 'Google sign-in was cancelled.' : `Google sign-in error: ${error}`,
            'google'
          )
        );
      return;
    }

    const verifiedState = consumeOAuthState('google', state, stateNonce);
    if (!code || !verifiedState.valid) {
      res
        .status(400)
        .type('html')
        .send(
          renderOAuthCallbackHtml(
            false,
            'Your sign-in session expired or could not be verified. Please try again.',
            'google'
          )
        );
      return;
    }

    try {
      const profile = await exchangeGoogleCodeForProfile(code, verifiedState.codeVerifier);
      const outcome = completeSocialSignIn(req, res, 'google', profile);
      if (!outcome.ok) {
        res.status(403).type('html').send(renderOAuthCallbackHtml(false, outcome.error, 'google'));
        return;
      }
      res.status(200).type('html').send(renderOAuthCallbackHtml(true, undefined, 'google'));
    } catch (err) {
      console.error('Google OAuth callback error:', err);
      const message =
        err instanceof Error ? err.message : 'Unable to complete Google sign-in right now.';
      res.status(500).type('html').send(renderOAuthCallbackHtml(false, message, 'google'));
    }
  });

  // Apple Sign-In callback (Apple uses form_post; register both POST and GET with and without trailing slash)
  const handleAppleCallback = async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const source = req.method === 'POST' ? (req.body as Record<string, unknown> | undefined) : req.query;
    const error = typeof source?.['error'] === 'string' ? source['error'] : undefined;
    const code = typeof source?.['code'] === 'string' ? source['code'] : undefined;
    const state = typeof source?.['state'] === 'string' ? source['state'] : undefined;
    const rawUser = typeof source?.['user'] === 'string' ? source['user'] : undefined;
    const stateNonce = getStateNonceFromRequest(req);

    res.append('Set-Cookie', buildOAuthStateCookie(req, '', 0));

    if (error) {
      res
        .status(400)
        .type('html')
        .send(
          renderOAuthCallbackHtml(
            false,
            error === 'user_cancelled_authorize'
              ? 'Apple sign-in was cancelled.'
              : `Apple sign-in error: ${error}`,
            'apple'
          )
        );
      return;
    }

    const verifiedState = consumeOAuthState('apple', state, stateNonce);
    if (!code || !verifiedState.valid) {
      res
        .status(400)
        .type('html')
        .send(
          renderOAuthCallbackHtml(
            false,
            'Your sign-in session expired or could not be verified. Please try again.',
            'apple'
          )
        );
      return;
    }

    try {
      const profile = await exchangeAppleCodeForProfile(code, rawUser);
      const outcome = completeSocialSignIn(req, res, 'apple', profile);
      if (!outcome.ok) {
        res.status(403).type('html').send(renderOAuthCallbackHtml(false, outcome.error, 'apple'));
        return;
      }
      res.status(200).type('html').send(renderOAuthCallbackHtml(true, undefined, 'apple'));
    } catch (err) {
      console.error('Apple OAuth callback error:', err);
      const message =
        err instanceof Error ? err.message : 'Unable to complete Apple sign-in right now.';
      res.status(500).type('html').send(renderOAuthCallbackHtml(false, message, 'apple'));
    }
  };

  app.post(['/auth/callback/apple', '/auth/callback/apple/'], formParser, handleAppleCallback);
  app.get(['/auth/callback/apple', '/auth/callback/apple/'], handleAppleCallback);
}
