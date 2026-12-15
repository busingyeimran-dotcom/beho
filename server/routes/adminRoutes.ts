import express, { type Response } from 'express';
import { getPlatformDb } from '../db';
import {
  getFounderPreviewEmail,
  logAudit,
  requireRoles,
  type AuthedRequest,
} from '../security';

interface EarlyAccessDbRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  status: string;
  phone: string | null;
  city: string | null;
  country: string | null;
  signup_method: string | null;
  priority_status: string | null;
  login_count: number | null;
  created_at: string;
  last_login_at: string | null;
}

function queryPriorityQueue() {
  const db = getPlatformDb();
  const founderEmail = getFounderPreviewEmail();
  const rows = db
    .prepare(
      `SELECT id, email, full_name, role, status, phone, city, country,
              signup_method, priority_status, login_count, created_at, last_login_at
       FROM users
       WHERE role = 'CUSTOMER' AND LOWER(email) != LOWER(?)
       ORDER BY created_at ASC, rowid ASC`
    )
    .all(founderEmail) as unknown as EarlyAccessDbRow[];

  return rows.map((row, idx) => ({
    ...row,
    priority_rank: idx + 1,
    signup_method: row.signup_method || 'registration_form',
    priority_status:
      row.priority_status && row.priority_status !== 'staff' && row.priority_status !== 'founder_preview'
        ? row.priority_status
        : 'qualified',
    login_count: Math.max(1, Number(row.login_count || 1)),
  }));
}

export function createAdminRouter(): express.Router {
  const router = express.Router();
  router.use(requireRoles(['SUPER_ADMIN']));

  router.get('/overview', (_req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const db = getPlatformDb();
    const usersByRole = db
      .prepare(`SELECT role, COUNT(*) AS count FROM users GROUP BY role`)
      .all() as Array<{ role: string; count: number }>;
    const sellerStats = db
      .prepare(`SELECT verification_status, COUNT(*) AS count FROM seller_verifications GROUP BY verification_status`)
      .all() as Array<{ verification_status: string; count: number }>;
    const listingStats = db
      .prepare(`SELECT moderation_status, COUNT(*) AS count FROM listing_moderations GROUP BY moderation_status`)
      .all() as Array<{ moderation_status: string; count: number }>;
    const orderRows = db
      .prepare(`SELECT amount_ugx, status FROM orders`)
      .all() as Array<{ amount_ugx: number; status: string }>;
    const activeSessions = (
      db
        .prepare(`SELECT COUNT(*) AS count FROM sessions WHERE revoked_at IS NULL AND expires_at > ?`)
        .get(new Date().toISOString()) as { count: number }
    ).count;
    const openQaCount = (
      db
        .prepare(`SELECT COUNT(*) AS count FROM qa_issues WHERE status IN ('open', 'in_review')`)
        .get() as { count: number }
    ).count;
    const recentAudit = db
      .prepare(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 20`)
      .all();

    const priorityQueue = queryPriorityQueue();
    const invitedCount = priorityQueue.filter((u) => u.priority_status === 'invited').length;
    const testedCount = priorityQueue.filter((u) => u.priority_status === 'tested').length;

    const totalGmvUgx = orderRows.reduce((sum: number, item: { amount_ugx: number; status: string }) => {
      return sum + Number(item.amount_ugx || 0);
    }, 0);

    res.status(200).json({
      ok: true,
      kpis: {
        totalUsers: usersByRole.reduce((s, r) => s + Number(r.count), 0),
        usersByRole,
        earlyAccessCount: priorityQueue.length,
        invitedEarlyAccessCount: invitedCount,
        testedEarlyAccessCount: testedCount,
        totalSellers: sellerStats.reduce((s, r) => s + Number(r.count), 0),
        sellerStats,
        totalModeratedListings: listingStats.reduce((s, r) => s + Number(r.count), 0),
        listingStats,
        totalOrders: orderRows.length,
        totalGmvUgx,
        activeSessions,
        openQaCount,
      },
      priorityQueuePreview: priorityQueue.slice(0, 15),
      recentAudit,
    });
  });

  // Dedicated First-Priority Early Access Testers Queue (ordered earliest registered first: #1, #2, #3...)
  router.get('/early-access', (_req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const queue = queryPriorityQueue();
    const summary = {
      total: queue.length,
      qualified: queue.filter((u) => u.priority_status === 'qualified').length,
      invited: queue.filter((u) => u.priority_status === 'invited').length,
      tested: queue.filter((u) => u.priority_status === 'tested').length,
      byMethod: {
        google: queue.filter((u) => u.signup_method === 'google').length,
        gmail_quick: queue.filter((u) => u.signup_method === 'gmail_quick').length,
        registration_form: queue.filter((u) => u.signup_method === 'registration_form').length,
        apple: queue.filter((u) => u.signup_method === 'apple').length,
      },
    };
    res.status(200).json({ ok: true, summary, testers: queue });
  });

  router.patch('/early-access/:id', (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id || '');
    const allowed = new Set(['qualified', 'invited', 'tested']);
    const priorityStatus =
      typeof req.body?.priorityStatus === 'string' ? req.body.priorityStatus.trim() : '';
    if (!allowed.has(priorityStatus)) {
      res.status(400).json({ error: 'Invalid priority stage. Use qualified, invited, or tested.' });
      return;
    }

    const db = getPlatformDb();
    const target = db
      .prepare(`SELECT id, email, role FROM users WHERE id = ? LIMIT 1`)
      .get(targetId) as { id: string; email: string; role: string } | undefined;
    if (!target || target.role !== 'CUSTOMER') {
      res.status(404).json({ error: 'Early-access tester account not found.' });
      return;
    }

    const nowIso = new Date().toISOString();
    db.prepare(`UPDATE users SET priority_status = ?, updated_at = ? WHERE id = ?`).run(
      priorityStatus,
      nowIso,
      targetId
    );

    logAudit({
      actor: req.authUser,
      action: 'admin.priority_status_updated',
      targetType: 'user',
      targetId,
      details: { email: target.email, priorityStatus },
      req,
    });

    res.status(200).json({ ok: true, id: targetId, priorityStatus });
  });

  router.get('/users', (_req: AuthedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const db = getPlatformDb();
    const priorityMap = new Map(queryPriorityQueue().map((item) => [item.id, item.priority_rank]));
    const rows = db
      .prepare(
        `SELECT id, email, full_name, role, status, must_change_password, phone, city, country,
                signup_method, priority_status, login_count, created_at, last_login_at
         FROM users ORDER BY created_at ASC, rowid ASC`
      )
      .all() as unknown as Array<Record<string, unknown>>;

    const users = rows.map((row) => ({
      ...row,
      priority_rank: priorityMap.get(String(row.id)) ?? null,
    }));
    res.status(200).json({ ok: true, users });
  });

  router.patch('/users/:id/status', (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id || '');
    const status = req.body?.status === 'suspended' ? 'suspended' : req.body?.status === 'active' ? 'active' : null;
    if (!status) {
      res.status(400).json({ error: 'Invalid status. Use active or suspended.' });
      return;
    }
    if (targetId === req.authUser!.id) {
      res.status(400).json({ error: 'You cannot suspend your own Super Admin account.' });
      return;
    }

    const db = getPlatformDb();
    const target = db.prepare(`SELECT id, email, role FROM users WHERE id = ? LIMIT 1`).get(targetId) as
      | { id: string; email: string; role: string }
      | undefined;
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const nowIso = new Date().toISOString();
    db.prepare(`UPDATE users SET status = ?, updated_at = ? WHERE id = ?`).run(status, nowIso, targetId);
    if (status === 'suspended') {
      db.prepare(`UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL`).run(
        nowIso,
        targetId
      );
    }

    logAudit({
      actor: req.authUser,
      action: `admin.user_${status}`,
      targetType: 'user',
      targetId,
      details: { email: target.email, role: target.role },
      req,
    });

    res.status(200).json({ ok: true, id: targetId, status });
  });

  router.get('/sellers', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const sellers = db
      .prepare(`SELECT * FROM seller_verifications ORDER BY tier ASC, display_name ASC`)
      .all();
    res.status(200).json({ ok: true, sellers });
  });

  router.patch('/sellers/:sellerId', (req: AuthedRequest, res: Response) => {
    const sellerId = String(req.params.sellerId || '');
    const allowed = new Set(['verified', 'pending', 'flagged', 'suspended']);
    const status = typeof req.body?.verificationStatus === 'string' ? req.body.verificationStatus : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : undefined;
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid seller verification status.' });
      return;
    }

    const db = getPlatformDb();
    const existing = db
      .prepare(`SELECT seller_id, display_name, notes FROM seller_verifications WHERE seller_id = ? LIMIT 1`)
      .get(sellerId) as { seller_id: string; display_name: string; notes: string | null } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Seller record not found.' });
      return;
    }

    const nowIso = new Date().toISOString();
    db.prepare(
      `UPDATE seller_verifications SET verification_status = ?, notes = ?, updated_by = ?, updated_at = ? WHERE seller_id = ?`
    ).run(status, notes ?? existing.notes, req.authUser!.email, nowIso, sellerId);

    logAudit({
      actor: req.authUser,
      action: 'admin.seller_status_updated',
      targetType: 'seller',
      targetId: sellerId,
      details: { displayName: existing.display_name, status },
      req,
    });

    res.status(200).json({ ok: true, sellerId, verificationStatus: status });
  });

  router.get('/listings', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const listings = db.prepare(`SELECT * FROM listing_moderations ORDER BY updated_at DESC`).all();
    res.status(200).json({ ok: true, listings });
  });

  router.patch('/listings/:id', (req: AuthedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const allowed = new Set(['approved', 'pending_review', 'flagged', 'removed']);
    const status = typeof req.body?.moderationStatus === 'string' ? req.body.moderationStatus : '';
    const flagReason =
      typeof req.body?.flagReason === 'string' ? req.body.flagReason.trim().slice(0, 300) : null;
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid listing moderation status.' });
      return;
    }

    const db = getPlatformDb();
    const existing = db.prepare(`SELECT id, title FROM listing_moderations WHERE id = ? LIMIT 1`).get(id) as
      | { id: string; title: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Listing not found.' });
      return;
    }

    db.prepare(
      `UPDATE listing_moderations SET moderation_status = ?, flag_reason = ?, updated_by = ?, updated_at = ? WHERE id = ?`
    ).run(status, flagReason, req.authUser!.email, new Date().toISOString(), id);

    logAudit({
      actor: req.authUser,
      action: 'admin.listing_moderated',
      targetType: 'listing',
      targetId: id,
      details: { title: existing.title, status },
      req,
    });

    res.status(200).json({ ok: true, id, moderationStatus: status });
  });

  router.get('/orders', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const orders = db.prepare(`SELECT * FROM orders ORDER BY created_at DESC`).all();
    res.status(200).json({ ok: true, orders });
  });

  router.patch('/orders/:id', (req: AuthedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const allowed = new Set(['pending', 'escrow_funded', 'in_transit', 'delivered', 'disputed', 'refunded']);
    const status = typeof req.body?.status === 'string' ? req.body.status : '';
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const db = getPlatformDb();
    const existing = db.prepare(`SELECT id, order_number FROM orders WHERE id = ? LIMIT 1`).get(id) as
      | { id: string; order_number: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    db.prepare(`UPDATE orders SET status = ?, updated_at = ? WHERE id = ?`).run(
      status,
      new Date().toISOString(),
      id
    );
    logAudit({
      actor: req.authUser,
      action: 'admin.order_status_updated',
      targetType: 'order',
      targetId: id,
      details: { orderNumber: existing.order_number, status },
      req,
    });
    res.status(200).json({ ok: true, id, status });
  });

  router.get('/settings', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const settings = db.prepare(`SELECT * FROM platform_settings ORDER BY key ASC`).all();
    res.status(200).json({ ok: true, settings });
  });

  router.patch('/settings', (req: AuthedRequest, res: Response) => {
    const key = typeof req.body?.key === 'string' ? req.body.key.trim() : '';
    const value = typeof req.body?.value === 'string' ? req.body.value.trim().slice(0, 120) : '';
    const allowedKeys = new Set([
      'maintenance_mode',
      'customer_registration_enabled',
      'strict_seller_verification',
      'escrow_protection_enabled',
      'seo_indexing_enabled',
    ]);
    if (!allowedKeys.has(key)) {
      res.status(400).json({ error: 'Unknown platform setting key.' });
      return;
    }
    const db = getPlatformDb();
    const nowIso = new Date().toISOString();
    db.prepare(
      `INSERT INTO platform_settings (key, value, updated_by, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at`
    ).run(key, value, req.authUser!.email, nowIso);

    logAudit({
      actor: req.authUser,
      action: 'admin.setting_updated',
      targetType: 'setting',
      targetId: key,
      details: { value },
      req,
    });

    res.status(200).json({ ok: true, key, value });
  });

  router.get('/audit-logs', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const logs = db.prepare(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 80`).all();
    res.status(200).json({ ok: true, logs });
  });

  return router;
}
