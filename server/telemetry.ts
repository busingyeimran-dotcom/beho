import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getPlatformDb } from './db';

interface RequestSample {
  timestamp: number;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
}

const MAX_SAMPLES = 300;
const recentRequests: RequestSample[] = [];
const serverStartedAt = Date.now();
let totalRequests = 0;
let total5xx = 0;
let total4xx = 0;

export function telemetryMiddleware(req: Request, res: Response, next: NextFunction): void {
  const start = performance.now();
  res.on('finish', () => {
    const durationMs = Math.round((performance.now() - start) * 100) / 100;
    const statusCode = res.statusCode;
    totalRequests += 1;
    if (statusCode >= 500) total5xx += 1;
    else if (statusCode >= 400) total4xx += 1;

    recentRequests.push({
      timestamp: Date.now(),
      method: req.method,
      path: req.path,
      statusCode,
      durationMs,
    });
    if (recentRequests.length > MAX_SAMPLES) {
      recentRequests.shift();
    }

    if (statusCode >= 500) {
      try {
        const db = getPlatformDb();
        db.prepare(
          `INSERT INTO system_errors (id, source, method, path, status_code, message, severity, resolved, created_at)
           VALUES (?, 'http', ?, ?, ?, ?, 'error', 0, ?)`
        ).run(
          crypto.randomUUID(),
          req.method,
          req.path.slice(0, 200),
          statusCode,
          `Server returned HTTP ${statusCode} on ${req.method} ${req.path}`,
          new Date().toISOString()
        );
      } catch {
        // Ignore telemetry write errors
      }
    }
  });
  next();
}

export function getTelemetrySummary() {
  const durations = recentRequests.map((r) => r.durationMs).sort((a, b) => a - b);
  const avgLatencyMs =
    durations.length > 0
      ? Math.round((durations.reduce((s, v) => s + v, 0) / durations.length) * 100) / 100
      : 0;
  const p95LatencyMs =
    durations.length > 0 ? durations[Math.min(durations.length - 1, Math.floor(durations.length * 0.95))] : 0;

  const mem = process.memoryUsage();
  return {
    uptimeSeconds: Math.floor((Date.now() - serverStartedAt) / 1000),
    startedAt: new Date(serverStartedAt).toISOString(),
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development',
    totalRequests,
    total4xx,
    total5xx,
    avgLatencyMs,
    p95LatencyMs,
    memoryMb: {
      rss: Math.round(mem.rss / 1024 / 1024),
      heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
      heapTotal: Math.round(mem.heapTotal / 1024 / 1024),
    },
    recentRequests: recentRequests.slice(-25).reverse(),
  };
}
