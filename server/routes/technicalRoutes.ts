import fs from 'node:fs';
import path from 'node:path';
import express, { type Response } from 'express';
import { getPlatformDb, getPlatformDbPath } from '../db';
import { logAudit, requireRoles, type AuthedRequest } from '../security';
import { getTelemetrySummary } from '../telemetry';

export function createTechnicalRouter(rootDir: string): express.Router {
  const router = express.Router();
  router.use(requireRoles(['TECHNICAL_ADMIN']));

  router.get('/overview', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const dbPath = getPlatformDbPath();
    let dbSizeKb = 0;
    try {
      dbSizeKb = Math.round((fs.statSync(dbPath).size / 1024) * 10) / 10;
    } catch {
      dbSizeKb = 0;
    }

    const activeSessions = (
      db
        .prepare(`SELECT COUNT(*) AS count FROM sessions WHERE revoked_at IS NULL AND expires_at > ?`)
        .get(new Date().toISOString()) as { count: number }
    ).count;
    const unresolvedErrors = (
      db.prepare(`SELECT COUNT(*) AS count FROM system_errors WHERE resolved = 0`).get() as { count: number }
    ).count;

    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );

    res.status(200).json({
      ok: true,
      telemetry: getTelemetrySummary(),
      infrastructure: {
        databaseEngine: 'SQLite (WAL)',
        dbSizeKb,
        activeSessions,
        unresolvedErrors,
        geminiConfigured,
        trustProxy: true,
      },
    });
  });

  router.get('/seo-diagnostics', (_req: AuthedRequest, res: Response) => {
    const staticDir =
      process.env.NODE_ENV === 'production'
        ? path.resolve(rootDir, 'dist')
        : path.resolve(rootDir, 'public');
    const robotsPath = path.join(staticDir, 'robots.txt');
    const sitemapPath = path.join(staticDir, 'sitemap.xml');

    const robotsExists = fs.existsSync(robotsPath);
    const sitemapExists = fs.existsSync(sitemapPath);
    const robotsContent = robotsExists ? fs.readFileSync(robotsPath, 'utf8') : '';
    const sitemapContent = sitemapExists ? fs.readFileSync(sitemapPath, 'utf8') : '';
    const sitemapUrlCount = (sitemapContent.match(/<loc>/g) || []).length;
    const sellerUrlCount = (sitemapContent.match(/\/seller\//g) || []).length;

    res.status(200).json({
      ok: true,
      seo: {
        robotsExists,
        robotsPreview: robotsContent.slice(0, 600),
        sitemapExists,
        sitemapUrlCount,
        sellerUrlCount,
        internalPortalsNoindex: ['/login', '/admin', '/technical', '/quality'],
      },
    });
  });

  router.get('/errors', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const errors = db
      .prepare(`SELECT * FROM system_errors ORDER BY created_at DESC LIMIT 60`)
      .all();
    res.status(200).json({ ok: true, errors });
  });

  router.patch('/errors/:id/resolve', (req: AuthedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const db = getPlatformDb();
    db.prepare(`UPDATE system_errors SET resolved = 1 WHERE id = ?`).run(id);
    logAudit({
      actor: req.authUser,
      action: 'technical.error_resolved',
      targetType: 'system_error',
      targetId: id,
      req,
    });
    res.status(200).json({ ok: true, id });
  });

  router.get('/sessions', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const sessions = db
      .prepare(
        `SELECT s.id, s.user_id, s.ip_address, s.user_agent, s.created_at, s.last_seen_at, s.expires_at, s.revoked_at,
                u.email, u.full_name, u.role
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         ORDER BY s.last_seen_at DESC
         LIMIT 50`
      )
      .all();
    res.status(200).json({ ok: true, sessions });
  });

  router.post('/sessions/:id/revoke', (req: AuthedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const db = getPlatformDb();
    db.prepare(`UPDATE sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL`).run(
      new Date().toISOString(),
      id
    );
    logAudit({
      actor: req.authUser,
      action: 'technical.session_revoked',
      targetType: 'session',
      targetId: id,
      req,
    });
    res.status(200).json({ ok: true, id });
  });

  router.get('/audit-logs', (_req: AuthedRequest, res: Response) => {
    const db = getPlatformDb();
    const logs = db.prepare(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 60`).all();
    res.status(200).json({ ok: true, logs });
  });

  return router;
}
