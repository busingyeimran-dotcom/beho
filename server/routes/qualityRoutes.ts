import crypto from 'node:crypto';
import express, { type Response } from 'express';
import { getPlatformDb } from '../db';
import { logAudit, requireRoles, type AuthedRequest } from '../security';

export function createQualityRouter(): express.Router {
  const router = express.Router();
  router.use(requireRoles(['QA_ADMIN']));

  router.get('/overview', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const sellerStats = db
      .prepare(`SELECT verification_status, COUNT(*) AS count FROM seller_verifications GROUP BY verification_status`)
      .all() as Array<{ verification_status: string; count: number }>;
    const listingStats = db
      .prepare(`SELECT moderation_status, COUNT(*) AS count FROM listing_moderations GROUP BY moderation_status`)
      .all() as Array<{ moderation_status: string; count: number }>;
    const issueStats = db
      .prepare(`SELECT status, COUNT(*) AS count FROM qa_issues GROUP BY status`)
      .all() as Array<{ status: string; count: number }>;

    res.status(200).json({
      ok: true,
      summary: {
        sellerStats,
        listingStats,
        issueStats,
      },
    });
  });

  router.get('/sellers', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const sellers = db
      .prepare(`SELECT * FROM seller_verifications ORDER BY verification_status DESC, display_name ASC`)
      .all();
    res.status(200).json({ ok: true, sellers });
  });

  router.patch('/sellers/:sellerId', (req: AuthedRequest, res: Response) => {
    const sellerId = String(req.params.sellerId || '');
    const allowed = new Set(['verified', 'pending', 'flagged']);
    const status = typeof req.body?.verificationStatus === 'string' ? req.body.verificationStatus : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : undefined;
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid QA verification status. Use verified, pending, or flagged.' });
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

    db.prepare(
      `UPDATE seller_verifications SET verification_status = ?, notes = ?, updated_by = ?, updated_at = ? WHERE seller_id = ?`
    ).run(status, notes ?? existing.notes, req.authUser!.email, new Date().toISOString(), sellerId);

    logAudit({
      actor: req.authUser,
      action: 'qa.seller_reviewed',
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
    const allowed = new Set(['approved', 'pending_review', 'flagged']);
    const status = typeof req.body?.moderationStatus === 'string' ? req.body.moderationStatus : '';
    const flagReason =
      typeof req.body?.flagReason === 'string' ? req.body.flagReason.trim().slice(0, 300) : null;
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid QA listing status.' });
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
      action: 'qa.listing_reviewed',
      targetType: 'listing',
      targetId: id,
      details: { title: existing.title, status },
      req,
    });

    res.status(200).json({ ok: true, id, moderationStatus: status });
  });

  router.get('/issues', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const issues = db.prepare(`SELECT * FROM qa_issues ORDER BY updated_at DESC`).all();
    res.status(200).json({ ok: true, issues });
  });

  router.post('/issues', (req: AuthedRequest, res: Response) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 180) : '';
    const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim().slice(0, 600) : '';
    const entityRef = typeof req.body?.entityRef === 'string' ? req.body.entityRef.trim().slice(0, 140) : null;
    const allowedCats = new Set([
      'seller_verification',
      'listing_quality',
      'media_audit',
      'link_integrity',
      'fraud_review',
      'support_escalation',
    ]);
    const allowedSev = new Set(['low', 'medium', 'high', 'critical']);
    const category = allowedCats.has(req.body?.category) ? String(req.body.category) : 'listing_quality';
    const severity = allowedSev.has(req.body?.severity) ? String(req.body.severity) : 'medium';

    if (title.length < 4 || summary.length < 6) {
      res.status(400).json({ error: 'Please provide a descriptive title and summary.' });
      return;
    }

    const db = getPlatformDb();
    const id = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    db.prepare(
      `INSERT INTO qa_issues (id, title, category, severity, status, entity_ref, summary, assigned_to, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'open', ?, ?, ?, ?, ?)`
    ).run(id, title, category, severity, entityRef, summary, req.authUser!.email, nowIso, nowIso);

    logAudit({
      actor: req.authUser,
      action: 'qa.issue_created',
      targetType: 'qa_issue',
      targetId: id,
      details: { title, severity },
      req,
    });

    res.status(201).json({ ok: true, id });
  });

  router.patch('/issues/:id', (req: AuthedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const allowed = new Set(['open', 'in_review', 'resolved', 'dismissed']);
    const status = typeof req.body?.status === 'string' ? req.body.status : '';
    const resolutionNotes =
      typeof req.body?.resolutionNotes === 'string'
        ? req.body.resolutionNotes.trim().slice(0, 400)
        : undefined;
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid QA issue status.' });
      return;
    }

    const db = getPlatformDb();
    const existing = db
      .prepare(`SELECT id, title, resolution_notes FROM qa_issues WHERE id = ? LIMIT 1`)
      .get(id) as { id: string; title: string; resolution_notes: string | null } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'QA issue not found.' });
      return;
    }

    db.prepare(
      `UPDATE qa_issues SET status = ?, resolution_notes = ?, updated_at = ? WHERE id = ?`
    ).run(status, resolutionNotes ?? existing.resolution_notes, new Date().toISOString(), id);

    logAudit({
      actor: req.authUser,
      action: 'qa.issue_updated',
      targetType: 'qa_issue',
      targetId: id,
      details: { title: existing.title, status },
      req,
    });

    res.status(200).json({ ok: true, id, status });
  });

  return router;
}
