import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type UserRole = 'SUPER_ADMIN' | 'TECHNICAL_ADMIN' | 'QA_ADMIN' | 'CUSTOMER';

export type SignupMethod =
  | 'google'
  | 'apple'
  | 'gmail_quick'
  | 'registration_form'
  | 'system_seed';

export type PriorityStatus =
  | 'qualified'
  | 'invited'
  | 'tested'
  | 'founder_preview'
  | 'staff';

export interface DbUserRow {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  status: 'active' | 'suspended';
  password_hash: string;
  password_salt: string;
  must_change_password: number;
  phone: string | null;
  city: string | null;
  country: string | null;
  address: string | null;
  signup_method?: SignupMethod | string | null;
  priority_status?: PriorityStatus | string | null;
  login_count?: number | null;
  password_claimed?: number;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
}

let dbInstance: DatabaseSync | null = null;
let dbFilePath = '';

export function getPlatformDb(rootDir?: string): DatabaseSync {
  if (dbInstance) return dbInstance;
  const baseDir = rootDir || process.cwd();
  const envDbPath = process.env.BEHO_DB_PATH?.trim();
  const isValidDbPath = Boolean(
    envDbPath &&
      (/\.(?:db|sqlite|sqlite3)$/i.test(envDbPath) || envDbPath.includes('/') || envDbPath.includes('\\'))
  );
  const targetPath = isValidDbPath && envDbPath
    ? path.resolve(envDbPath)
    : path.join(path.resolve(baseDir, 'data'), 'beho-platform.db');
  const dataDir = path.dirname(targetPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  dbFilePath = targetPath;
  const db = new DatabaseSync(dbFilePath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  dbInstance = db;
  return db;
}

export function getPlatformDbPath(): string {
  return dbFilePath;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN','TECHNICAL_ADMIN','QA_ADMIN','CUSTOMER')),
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      must_change_password INTEGER NOT NULL DEFAULT 0,
      phone TEXT,
      city TEXT,
      country TEXT,
      address TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      remember_me INTEGER NOT NULL DEFAULT 1,
      ip_address TEXT,
      user_agent TEXT,
      created_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);

    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT,
      actor_email TEXT,
      actor_role TEXT,
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      details_json TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

    CREATE TABLE IF NOT EXISTS seller_verifications (
      seller_id TEXT PRIMARY KEY,
      seller_slug TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      tier TEXT NOT NULL,
      location TEXT NOT NULL,
      categories TEXT NOT NULL,
      verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('verified','pending','flagged','suspended')),
      notes TEXT,
      updated_by TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listing_moderations (
      id TEXT PRIMARY KEY,
      listing_type TEXT NOT NULL CHECK (listing_type IN ('product','vehicle','showroom')),
      listing_ref TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      seller_name TEXT NOT NULL,
      category TEXT NOT NULL,
      price_label TEXT NOT NULL,
      moderation_status TEXT NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('approved','pending_review','flagged','removed')),
      flag_reason TEXT,
      updated_by TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_email TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      seller_name TEXT NOT NULL,
      item_title TEXT NOT NULL,
      amount_ugx INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending','escrow_funded','in_transit','delivered','disputed','refunded')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS qa_issues (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('seller_verification','listing_quality','media_audit','link_integrity','fraud_review','support_escalation')),
      severity TEXT NOT NULL CHECK (severity IN ('low','medium','high','critical')),
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_review','resolved','dismissed')),
      entity_ref TEXT,
      summary TEXT NOT NULL,
      assigned_to TEXT,
      resolution_notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS system_errors (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL,
      method TEXT,
      path TEXT,
      status_code INTEGER,
      message TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'error',
      resolved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_system_errors_created ON system_errors(created_at DESC);

    CREATE TABLE IF NOT EXISTS platform_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_by TEXT,
      updated_at TEXT NOT NULL
    );
  `);

  migrateUsersPriorityColumns(db);
}

function migrateUsersPriorityColumns(db: DatabaseSync): void {
  const columns = db.prepare(`PRAGMA table_info(users)`).all() as Array<{ name: string }>;
  const existingCols = new Set(columns.map((c) => c.name));

  if (!existingCols.has('signup_method')) {
    db.exec(`ALTER TABLE users ADD COLUMN signup_method TEXT NOT NULL DEFAULT 'registration_form'`);
  }
  if (!existingCols.has('priority_status')) {
    db.exec(`ALTER TABLE users ADD COLUMN priority_status TEXT NOT NULL DEFAULT 'qualified'`);
  }
  if (!existingCols.has('login_count')) {
    db.exec(`ALTER TABLE users ADD COLUMN login_count INTEGER NOT NULL DEFAULT 1`);
  }
  if (!existingCols.has('password_claimed')) {
    db.exec(`ALTER TABLE users ADD COLUMN password_claimed INTEGER NOT NULL DEFAULT 1`);
  }

  const founderEmail = (process.env['BEHO_FOUNDER_PREVIEW_EMAIL'] || 'me@gmail.com')
    .trim()
    .toLowerCase();

  // Ensure staff and founder preview accounts have accurate classification
  db.prepare(
    `UPDATE users
     SET signup_method = 'system_seed', priority_status = 'staff'
     WHERE role != 'CUSTOMER' AND priority_status != 'staff'`
  ).run();

  db.prepare(
    `UPDATE users
     SET signup_method = 'system_seed', priority_status = 'founder_preview'
     WHERE LOWER(email) = LOWER(?)`
  ).run(founderEmail);

  // Backfill signup_method and login_count from audit_logs for existing customer accounts
  const customers = db
    .prepare(
      `SELECT id, email, signup_method, priority_status, login_count
       FROM users
       WHERE role = 'CUSTOMER' AND LOWER(email) != LOWER(?)`
    )
    .all(founderEmail) as Array<{
    id: string;
    email: string;
    signup_method: string | null;
    priority_status: string | null;
    login_count: number | null;
  }>;

  for (const customer of customers) {
    if (!customer.priority_status || customer.priority_status === 'staff') {
      db.prepare(`UPDATE users SET priority_status = 'qualified' WHERE id = ?`).run(customer.id);
    }

    const regLog = db
      .prepare(
        `SELECT action, details_json FROM audit_logs
         WHERE LOWER(actor_email) = LOWER(?)
           AND action IN ('auth.oauth_registered', 'auth.oauth_login_success', 'auth.early_access_gmail_registered', 'auth.customer_registered')
         ORDER BY created_at ASC LIMIT 1`
      )
      .get(customer.email) as { action?: string; details_json?: string | null } | undefined;

    if (regLog?.action && (!customer.signup_method || customer.signup_method === 'registration_form')) {
      let inferredMethod = 'registration_form';
      if (regLog.action === 'auth.early_access_gmail_registered') {
        inferredMethod = 'gmail_quick';
      } else if (
        regLog.action === 'auth.oauth_registered' ||
        regLog.action === 'auth.oauth_login_success'
      ) {
        let provider = 'google';
        if (regLog.details_json) {
          try {
            const parsed = JSON.parse(regLog.details_json) as { provider?: string };
            if (parsed.provider === 'apple') provider = 'apple';
          } catch {
            // Keep default google
          }
        }
        inferredMethod = provider;
      }
      if (inferredMethod !== customer.signup_method) {
        db.prepare(`UPDATE users SET signup_method = ? WHERE id = ?`).run(
          inferredMethod,
          customer.id
        );
      }
    }

    const loginStats = db
      .prepare(
        `SELECT COUNT(*) AS count FROM audit_logs
         WHERE LOWER(actor_email) = LOWER(?)
           AND action IN ('auth.login_success', 'auth.oauth_login_success', 'auth.oauth_registered', 'auth.early_access_gmail_registered', 'auth.customer_registered')`
      )
      .get(customer.email) as { count?: number } | undefined;
    const observedLogins = Math.max(1, Number(loginStats?.count || 0));
    if (observedLogins > Number(customer.login_count || 0)) {
      db.prepare(`UPDATE users SET login_count = ? WHERE id = ?`).run(observedLogins, customer.id);
    }
  }
}

