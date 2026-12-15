import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Globe,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import { DashboardShell, type DashboardNavItem } from './DashboardShell';
import { apiRequest } from '../auth/apiClient';
import { applyClientSeoMeta } from '../utils/seoRouting';

interface TechOverview {
  telemetry: {
    uptimeSeconds: number;
    nodeVersion: string;
    environment: string;
    totalRequests: number;
    total4xx: number;
    total5xx: number;
    avgLatencyMs: number;
    p95LatencyMs: number;
    memoryMb: { rss: number; heapUsed: number; heapTotal: number };
    recentRequests: Array<{
      method: string;
      path: string;
      statusCode: number;
      durationMs: number;
    }>;
  };
  infrastructure: {
    databaseEngine: string;
    dbSizeKb: number;
    activeSessions: number;
    unresolvedErrors: number;
    geminiConfigured: boolean;
  };
}

export const TechnicalDashboard: React.FC = () => {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<TechOverview | null>(null);
  const [seo, setSeo] = useState<Record<string, unknown> | null>(null);
  const [errors, setErrors] = useState<Array<Record<string, unknown>>>([]);
  const [sessions, setSessions] = useState<Array<Record<string, unknown>>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, unknown>>>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    applyClientSeoMeta({
      title: 'Technical Operations — BEHO Global',
      description: 'BEHO Global infrastructure, telemetry, and engineering console.',
      robots: 'noindex, nofollow',
    });
  }, []);

  const loadTab = useCallback(async (targetTab: string) => {
    setLoading(true);
    try {
      if (targetTab === 'overview') {
        const res = await apiRequest<TechOverview>('/api/technical/overview');
        setOverview(res);
      } else if (targetTab === 'seo') {
        const res = await apiRequest<{ seo: Record<string, unknown> }>('/api/technical/seo-diagnostics');
        setSeo(res.seo);
      } else if (targetTab === 'errors') {
        const res = await apiRequest<{ errors: Array<Record<string, unknown>> }>('/api/technical/errors');
        setErrors(res.errors);
      } else if (targetTab === 'sessions') {
        const res = await apiRequest<{ sessions: Array<Record<string, unknown>> }>('/api/technical/sessions');
        setSessions(res.sessions);
      } else if (targetTab === 'audit') {
        const res = await apiRequest<{ logs: Array<Record<string, unknown>> }>('/api/technical/audit-logs');
        setAuditLogs(res.logs);
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load technical telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTab(tab);
  }, [tab, loadTab]);

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Runtime Telemetry', icon: Activity },
    { id: 'seo', label: 'SEO & Crawl Health', icon: Globe },
    {
      id: 'errors',
      label: 'System Errors',
      icon: AlertTriangle,
      badge: overview?.infrastructure.unresolvedErrors || 0,
    },
    { id: 'sessions', label: 'Session Security', icon: KeyRound },
    { id: 'audit', label: 'Security Audit Log', icon: ClipboardList },
  ];

  const handleResolveError = async (id: string) => {
    await apiRequest(`/api/technical/errors/${encodeURIComponent(id)}/resolve`, {
      method: 'PATCH',
    });
    setNotice('Error record marked resolved.');
    await loadTab('errors');
  };

  const handleRevokeSession = async (id: string) => {
    await apiRequest(`/api/technical/sessions/${encodeURIComponent(id)}/revoke`, {
      method: 'POST',
    });
    setNotice('Session revoked immediately.');
    await loadTab('sessions');
  };

  return (
    <DashboardShell
      portalName="Technical Operations"
      portalSubtitle="Engineering · Telemetry & Infrastructure"
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-['Outfit'] text-2xl font-semibold tracking-tight text-white">
            {navItems.find((i) => i.id === tab)?.label}
          </h1>
          <p className="text-xs text-white/52 mt-1">
            Real server runtime metrics, Express route health, SEO diagnostics, and session controls.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadTab(tab)}
          className="h-9 px-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-medium text-white/80 flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {notice && (
        <div className="mb-5 rounded-xl bg-[#e5be57]/10 border border-[#e5be57]/30 px-4 py-2.5 text-xs text-[#fbe59d] flex items-center justify-between">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-white/60 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Process Uptime', value: `${overview.telemetry.uptimeSeconds}s` },
              {
                label: 'Latency (Avg / P95)',
                value: `${overview.telemetry.avgLatencyMs} / ${overview.telemetry.p95LatencyMs} ms`,
              },
              {
                label: 'Memory (RSS / Heap)',
                value: `${overview.telemetry.memoryMb.rss} / ${overview.telemetry.memoryMb.heapUsed} MB`,
              },
              {
                label: 'SQLite WAL Size',
                value: `${overview.infrastructure.dbSizeKb} KB`,
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5"
              >
                <p className="text-xs text-white/50">{card.label}</p>
                <p className="font-['Outfit'] text-2xl font-semibold text-white mt-2 tabular-nums">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-4 flex items-center justify-between">
              <span className="text-white/55">Node Runtime</span>
              <span className="font-mono text-white">
                {overview.telemetry.nodeVersion} · {overview.telemetry.environment}
              </span>
            </div>
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-4 flex items-center justify-between">
              <span className="text-white/55">HTTP Errors (4xx / 5xx)</span>
              <span className="font-mono text-[#e5be57]">
                {overview.telemetry.total4xx} / {overview.telemetry.total5xx}
              </span>
            </div>
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-4 flex items-center justify-between">
              <span className="text-white/55">Active Sessions / Gemini</span>
              <span className="font-mono text-white">
                {overview.infrastructure.activeSessions} ·{' '}
                {overview.infrastructure.geminiConfigured ? 'Configured' : 'Offline-first'}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06]">
              <h2 className="font-['Outfit'] text-sm font-semibold text-white">
                Recent HTTP Requests ({overview.telemetry.totalRequests} total)
              </h2>
            </div>
            <div className="divide-y divide-white/[0.05]">
              {overview.telemetry.recentRequests.map((r, idx) => (
                <div
                  key={`${r.path}-${idx}`}
                  className="px-5 py-2.5 flex items-center justify-between text-xs font-mono"
                >
                  <span className="text-white/80 truncate">
                    <span className="text-[#e5be57] mr-2">{r.method}</span>
                    {r.path}
                  </span>
                  <span
                    className={`shrink-0 ml-4 ${
                      r.statusCode >= 500
                        ? 'text-red-400'
                        : r.statusCode >= 400
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }`}
                  >
                    HTTP {r.statusCode} · {r.durationMs}ms
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'seo' && seo && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
              <p className="text-xs text-white/50">robots.txt Present</p>
              <p className="font-['Outfit'] text-xl font-semibold text-white mt-2">
                {seo.robotsExists ? 'Verified' : 'Missing'}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
              <p className="text-xs text-white/50">Sitemap URLs</p>
              <p className="font-['Outfit'] text-xl font-semibold text-white mt-2 tabular-nums">
                {String(seo.sitemapUrlCount || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
              <p className="text-xs text-white/50">Indexed Tier 1 Sellers</p>
              <p className="font-['Outfit'] text-xl font-semibold text-white mt-2 tabular-nums">
                {String(seo.sellerUrlCount || 0)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
            <p className="text-xs font-medium text-white/60 mb-2">robots.txt Live Content</p>
            <pre className="text-xs font-mono text-white/80 whitespace-pre-wrap">
              {String(seo.robotsPreview || '')}
            </pre>
          </div>
        </div>
      )}

      {tab === 'errors' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
          {errors.length === 0 ? (
            <p className="text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Zero 5xx server errors recorded.</span>
            </p>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {errors.map((e) => (
                <div
                  key={String(e.id)}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="text-red-300 font-mono">{String(e.message)}</p>
                    <p className="text-white/45 mt-1">
                      {new Date(String(e.created_at)).toLocaleString()}
                    </p>
                  </div>
                  {Number(e.resolved) === 1 ? (
                    <span className="text-emerald-300 font-mono text-[11px]">Resolved</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleResolveError(String(e.id))}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'sessions' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-white/50">
              <tr>
                <th className="px-5 py-3.5 font-medium">Account</th>
                <th className="px-5 py-3.5 font-medium">Role</th>
                <th className="px-5 py-3.5 font-medium">IP Address</th>
                <th className="px-5 py-3.5 font-medium">Last Seen</th>
                <th className="px-5 py-3.5 font-medium text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {sessions.map((s) => (
                <tr key={String(s.id)}>
                  <td className="px-5 py-3.5 text-white">{String(s.email)}</td>
                  <td className="px-5 py-3.5 font-mono text-[#e5be57]">{String(s.role)}</td>
                  <td className="px-5 py-3.5 font-mono text-white/55">{String(s.ip_address || '-')}</td>
                  <td className="px-5 py-3.5 text-white/60">
                    {new Date(String(s.last_seen_at)).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {s.revoked_at ? (
                      <span className="text-white/35">Revoked</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleRevokeSession(String(s.id))}
                        className="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-300 hover:bg-red-500/25 cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] divide-y divide-white/[0.05]">
          {auditLogs.map((log) => (
            <div
              key={String(log.id)}
              className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-mono text-[#e5be57]">{String(log.action)}</span>
                <span className="text-white/55 ml-2">{String(log.actor_email || 'system')}</span>
              </div>
              <span className="font-mono text-[11px] text-white/40">
                {new Date(String(log.created_at)).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
};

export default TechnicalDashboard;
