import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Award,
  Check,
  ClipboardList,
  Copy,
  Download,
  LayoutDashboard,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import { DashboardShell, type DashboardNavItem } from './DashboardShell';
import { apiRequest } from '../auth/apiClient';
import { applyClientSeoMeta } from '../utils/seoRouting';

interface PriorityTesterRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  status: string;
  phone: string | null;
  city: string | null;
  country: string | null;
  signup_method: string;
  priority_status: 'qualified' | 'invited' | 'tested' | string;
  login_count: number;
  created_at: string;
  last_login_at: string | null;
  priority_rank: number;
}

interface EarlyAccessSummary {
  total: number;
  qualified: number;
  invited: number;
  tested: number;
  byMethod: {
    google: number;
    gmail_quick: number;
    registration_form: number;
    apple: number;
  };
}

interface EarlyAccessResponse {
  ok: boolean;
  summary: EarlyAccessSummary;
  testers: PriorityTesterRow[];
}

interface AdminOverviewData {
  kpis: {
    totalUsers: number;
    usersByRole: Array<{ role: string; count: number }>;
    earlyAccessCount: number;
    invitedEarlyAccessCount: number;
    testedEarlyAccessCount: number;
    totalSellers: number;
    sellerStats: Array<{ verification_status: string; count: number }>;
    totalModeratedListings: number;
    listingStats: Array<{ moderation_status: string; count: number }>;
    totalOrders: number;
    totalGmvUgx: number;
    activeSessions: number;
    openQaCount: number;
  };
  priorityQueuePreview: PriorityTesterRow[];
  recentAudit: Array<{
    id: string;
    actor_email: string | null;
    actor_role: string | null;
    action: string;
    target_type: string | null;
    created_at: string;
  }>;
}

const ORDER_STATUSES = [
  'pending',
  'escrow_funded',
  'in_transit',
  'delivered',
  'disputed',
  'refunded',
] as const;

const PRIORITY_STAGE_OPTIONS: Array<{ value: 'qualified' | 'invited' | 'tested'; label: string }> = [
  { value: 'qualified', label: 'Qualified (1st Priority)' },
  { value: 'invited', label: 'Invited to Test' },
  { value: 'tested', label: 'Completed Test' },
];

function formatSignupMethod(method: unknown): string {
  const raw = String(method || '').toLowerCase();
  if (raw === 'google') return 'Google';
  if (raw === 'gmail_quick') return 'Gmail Sign-In';
  if (raw === 'registration_form') return 'Sign-Up Form';
  if (raw === 'apple') return 'Apple';
  if (raw === 'system_seed') return 'System Account';
  return raw ? raw.replace(/_/g, ' ') : 'Sign-Up Form';
}

function formatDateTime(value: unknown): string {
  if (!value) return 'Never';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function escapeCsvCell(value: unknown): string {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [earlyAccessTesters, setEarlyAccessTesters] = useState<PriorityTesterRow[]>([]);
  const [earlyAccessSummary, setEarlyAccessSummary] = useState<EarlyAccessSummary | null>(null);
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [sellers, setSellers] = useState<Array<Record<string, unknown>>>([]);
  const [listings, setListings] = useState<Array<Record<string, unknown>>>([]);
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);
  const [settings, setSettings] = useState<Array<{ key: string; value: string; updated_by: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, unknown>>>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [prioritySortOrder, setPrioritySortOrder] = useState<'earliest' | 'newest'>('earliest');
  const [usersSortOrder, setUsersSortOrder] = useState<'earliest' | 'newest'>('earliest');
  const [updatingTesterId, setUpdatingTesterId] = useState<string | null>(null);
  const [copiedEmails, setCopiedEmails] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    applyClientSeoMeta({
      title: 'Executive Administration — BEHO Global',
      description: 'BEHO Global Super Admin governance portal.',
      robots: 'noindex, nofollow',
    });
  }, []);

  const loadTab = useCallback(async (targetTab: string, options: { silent?: boolean } = {}) => {
    if (!options.silent) {
      setLoading(true);
    }
    try {
      if (targetTab === 'overview') {
        const res = await apiRequest<AdminOverviewData>('/api/admin/overview');
        setOverview(res);
      } else if (targetTab === 'early-access') {
        const res = await apiRequest<EarlyAccessResponse>('/api/admin/early-access');
        setEarlyAccessTesters(res.testers);
        setEarlyAccessSummary(res.summary);
      } else if (targetTab === 'users') {
        const res = await apiRequest<{ users: Array<Record<string, unknown>> }>('/api/admin/users');
        setUsers(res.users);
      } else if (targetTab === 'sellers') {
        const res = await apiRequest<{ sellers: Array<Record<string, unknown>> }>('/api/admin/sellers');
        setSellers(res.sellers);
      } else if (targetTab === 'listings') {
        const res = await apiRequest<{ listings: Array<Record<string, unknown>> }>('/api/admin/listings');
        setListings(res.listings);
      } else if (targetTab === 'orders') {
        const res = await apiRequest<{ orders: Array<Record<string, unknown>> }>('/api/admin/orders');
        setOrders(res.orders);
      } else if (targetTab === 'settings') {
        const res = await apiRequest<{ settings: Array<{ key: string; value: string; updated_by: string }> }>(
          '/api/admin/settings'
        );
        setSettings(res.settings);
      } else if (targetTab === 'audit') {
        const res = await apiRequest<{ logs: Array<Record<string, unknown>> }>('/api/admin/audit-logs');
        setAuditLogs(res.logs);
      }
    } catch (err) {
      if (!options.silent) {
        setNotice(err instanceof Error ? err.message : 'Unable to load administration data.');
      }
    } finally {
      if (!options.silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    setSearchQuery('');
    void loadTab(tab);
  }, [tab, loadTab]);

  // Keep the sidebar badge & priority queue synchronized every 15s while monitoring active tabs
  useEffect(() => {
    if (!['overview', 'early-access', 'users'].includes(tab)) return;
    const timer = window.setInterval(() => {
      void loadTab(tab, { silent: true });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [tab, loadTab]);

  const earlyAccessBadgeCount =
    earlyAccessSummary?.total ?? overview?.kpis.earlyAccessCount ?? 0;

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    {
      id: 'early-access',
      label: 'First-Priority Testers',
      icon: Award,
      badge: earlyAccessBadgeCount,
    },
    { id: 'users', label: 'Accounts & Roles', icon: Users },
    { id: 'sellers', label: 'Seller Governance', icon: Store },
    { id: 'listings', label: 'Listing Moderation', icon: Package },
    { id: 'orders', label: 'Orders & Escrow', icon: ShoppingBag },
    { id: 'settings', label: 'Platform Controls', icon: Settings },
    { id: 'audit', label: 'Audit Trail', icon: ClipboardList },
  ];

  const handleUpdatePriorityStage = async (
    id: string,
    nextStage: 'qualified' | 'invited' | 'tested',
    email: string
  ) => {
    setUpdatingTesterId(id);
    try {
      await apiRequest(`/api/admin/early-access/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { priorityStatus: nextStage },
      });
      setNotice(`Updated ${email} testing stage to "${nextStage}".`);
      await Promise.all([
        loadTab(tab, { silent: true }),
        tab === 'overview'
          ? loadTab('early-access', { silent: true })
          : loadTab('overview', { silent: true }),
      ]);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to update priority stage.');
    } finally {
      setUpdatingTesterId(null);
    }
  };

  const handleToggleUserStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await apiRequest(`/api/admin/users/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setNotice(`Account status updated to ${nextStatus}.`);
      await loadTab(tab);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to update account status.');
    }
  };

  const handleUpdateSeller = async (sellerId: string, verificationStatus: string) => {
    await apiRequest(`/api/admin/sellers/${encodeURIComponent(sellerId)}`, {
      method: 'PATCH',
      body: { verificationStatus },
    });
    setNotice(`Seller verification set to ${verificationStatus}.`);
    await loadTab('sellers');
  };

  const handleUpdateListing = async (id: string, moderationStatus: string) => {
    await apiRequest(`/api/admin/listings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { moderationStatus },
    });
    setNotice(`Listing moderation updated to ${moderationStatus}.`);
    await loadTab('listings');
  };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    await apiRequest(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { status },
    });
    setNotice(`Order status updated to ${status.replace('_', ' ')}.`);
    await loadTab('orders');
  };

  const handleToggleSetting = async (key: string, currentVal: string) => {
    const nextVal = currentVal === 'true' ? 'false' : 'true';
    await apiRequest('/api/admin/settings', {
      method: 'PATCH',
      body: { key, value: nextVal },
    });
    setNotice(`Setting "${key}" updated to ${nextVal}.`);
    await loadTab('settings');
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredPriorityTesters = useMemo(() => {
    const matches = !q
      ? earlyAccessTesters
      : earlyAccessTesters.filter(
          (t) =>
            t.full_name.toLowerCase().includes(q) ||
            t.email.toLowerCase().includes(q) ||
            formatSignupMethod(t.signup_method).toLowerCase().includes(q) ||
            t.priority_status.toLowerCase().includes(q) ||
            `#${t.priority_rank}`.includes(q)
        );
    return prioritySortOrder === 'earliest' ? matches : [...matches].reverse();
  }, [earlyAccessTesters, q, prioritySortOrder]);

  const handleCopyPriorityEmails = async () => {
    const list = filteredPriorityTesters.map((t) => t.email);
    if (list.length === 0) {
      setNotice('No priority tester emails available to copy.');
      return;
    }
    try {
      await navigator.clipboard.writeText(list.join(', '));
      setCopiedEmails(true);
      setNotice(
        `Copied ${list.length} priority tester email${list.length === 1 ? '' : 's'} in priority order.`
      );
      window.setTimeout(() => setCopiedEmails(false), 2400);
    } catch {
      setNotice('Unable to access clipboard. Use Export CSV to download all tester emails.');
    }
  };

  const handleExportPriorityCsv = () => {
    if (filteredPriorityTesters.length === 0) {
      setNotice('No priority testers available to export.');
      return;
    }
    const headers = [
      'Priority Rank',
      'Full Name',
      'Email',
      'Sign-Up Method',
      'City',
      'Country',
      'Registered At',
      'Last Login',
      'Logins',
      'Priority Stage',
      'Account Status',
    ];
    const rows = filteredPriorityTesters.map((t) => [
      `#${t.priority_rank}`,
      t.full_name,
      t.email,
      formatSignupMethod(t.signup_method),
      t.city || '',
      t.country || '',
      t.created_at,
      t.last_login_at || '',
      t.login_count,
      t.priority_status,
      t.status,
    ]);
    const csvContent = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((r) => r.map(escapeCsvCell).join(',')),
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `beho-first-priority-testers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice(
      `Exported ${filteredPriorityTesters.length} first-priority tester record${
        filteredPriorityTesters.length === 1 ? '' : 's'
      } to CSV.`
    );
  };

  const filteredUsers = useMemo(() => {
    const matches = !q
      ? users
      : users.filter(
          (u) =>
            String(u.full_name || '').toLowerCase().includes(q) ||
            String(u.email || '').toLowerCase().includes(q) ||
            String(u.role || '').toLowerCase().includes(q) ||
            formatSignupMethod(u.signup_method).toLowerCase().includes(q)
        );
    return usersSortOrder === 'earliest' ? matches : [...matches].reverse();
  }, [users, q, usersSortOrder]);

  const filteredSellers = useMemo(
    () =>
      !q
        ? sellers
        : sellers.filter(
            (s) =>
              String(s.display_name || '').toLowerCase().includes(q) ||
              String(s.location || '').toLowerCase().includes(q) ||
              String(s.verification_status || '').toLowerCase().includes(q)
          ),
    [sellers, q]
  );

  const filteredListings = useMemo(
    () =>
      !q
        ? listings
        : listings.filter(
            (l) =>
              String(l.title || '').toLowerCase().includes(q) ||
              String(l.seller_name || '').toLowerCase().includes(q) ||
              String(l.moderation_status || '').toLowerCase().includes(q)
          ),
    [listings, q]
  );

  const filteredAudit = useMemo(
    () =>
      !q
        ? auditLogs
        : auditLogs.filter(
            (l) =>
              String(l.action || '').toLowerCase().includes(q) ||
              String(l.actor_email || '').toLowerCase().includes(q)
          ),
    [auditLogs, q]
  );

  const showSearchBar = ['early-access', 'users', 'sellers', 'listings', 'audit'].includes(tab);

  return (
    <DashboardShell
      portalName="Executive Administration"
      portalSubtitle="Super Admin · Full Governance"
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
            {tab === 'early-access'
              ? 'Ordered earliest registered first (#1, #2, #3...) so the first people who created accounts hold first priority on deployment.'
              : 'Live platform state synchronized with BEHO Global account records.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {showSearchBar && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  tab === 'early-access' ? 'Search name, email, #rank...' : 'Filter records...'
                }
                className="h-9 w-48 sm:w-56 rounded-xl bg-[#0b0e15] border border-white/10 pl-8 pr-3 text-xs text-white placeholder-white/35 focus:outline-none focus:border-[#e5be57]/60"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => void loadTab(tab)}
            className="h-9 px-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-medium text-white/80 flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-5 rounded-xl bg-[#e5be57]/10 border border-[#e5be57]/30 px-4 py-2.5 text-xs text-[#fbe59d] flex items-center justify-between gap-4">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-white/60 hover:text-white cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setTab('early-access')}
              className="text-left rounded-2xl bg-[#0f0d09] border border-[#e5be57]/35 hover:border-[#e5be57]/65 p-5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#f3d17a]">First-Priority Testers</p>
                <Award className="w-4 h-4 text-[#e5be57]" />
              </div>
              <p className="font-['Outfit'] text-2xl font-semibold text-white mt-2 tabular-nums">
                {overview.kpis.earlyAccessCount}
              </p>
              <p className="text-[11px] text-white/50 mt-1 tabular-nums">
                {overview.kpis.invitedEarlyAccessCount} invited · {overview.kpis.testedEarlyAccessCount} tested
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTab('users')}
              className="text-left rounded-2xl bg-[#0b0e15] border border-white/[0.08] hover:border-white/20 p-5 transition-colors cursor-pointer"
            >
              <p className="text-xs text-white/50">Total Accounts</p>
              <p className="font-['Outfit'] text-2xl font-semibold text-white mt-2 tabular-nums">
                {overview.kpis.totalUsers}
              </p>
              <p className="text-[11px] text-white/45 mt-1 tabular-nums">
                {overview.kpis.activeSessions} active session{overview.kpis.activeSessions === 1 ? '' : 's'}
              </p>
            </button>

            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
              <p className="text-xs text-white/50">Registered Sellers</p>
              <p className="font-['Outfit'] text-2xl font-semibold text-white mt-2 tabular-nums">
                {overview.kpis.totalSellers}
              </p>
              <p className="text-[11px] text-white/45 mt-1 tabular-nums">
                {overview.kpis.openQaCount} open QA item{overview.kpis.openQaCount === 1 ? '' : 's'}
              </p>
            </div>

            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
              <p className="text-xs text-white/50">Order Escrow Volume</p>
              <p className="font-['Outfit'] text-2xl font-semibold text-white mt-2 tabular-nums">
                UGX {overview.kpis.totalGmvUgx.toLocaleString()}
              </p>
              <p className="text-[11px] text-white/45 mt-1 tabular-nums">
                {overview.kpis.totalOrders} tracked order{overview.kpis.totalOrders === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {/* Live First-Priority Queue directly on Executive Overview */}
          <div className="rounded-2xl bg-[#0b0e15] border border-[#e5be57]/25 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-['Outfit'] text-sm font-semibold text-white">
                  First-Priority Testing Queue · Earliest Registered First
                </h2>
                <p className="text-[11.5px] text-white/48 mt-0.5">
                  Every external account created via Google, Gmail, or Sign-Up is automatically ranked here from #1 onwards.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('early-access')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e5be57]/12 hover:bg-[#e5be57]/20 border border-[#e5be57]/30 text-xs font-medium text-[#fbe59d] transition-colors cursor-pointer"
              >
                <span>Open Full Queue ({overview.kpis.earlyAccessCount})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {overview.priorityQueuePreview.length === 0 ? (
              <div className="px-5 py-8 text-xs text-white/50">
                No external early-access accounts have registered yet. As soon as users sign in or create accounts, they will appear here ranked #1, #2, #3 in registration order.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/[0.07] text-white/48">
                    <tr>
                      <th className="px-5 py-3 font-medium">Priority</th>
                      <th className="px-5 py-3 font-medium">Member</th>
                      <th className="px-5 py-3 font-medium">Sign-Up Method</th>
                      <th className="px-5 py-3 font-medium">Registered At</th>
                      <th className="px-5 py-3 font-medium text-right">Logins</th>
                      <th className="px-5 py-3 font-medium text-right">Testing Stage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {overview.priorityQueuePreview.map((tester) => (
                      <tr key={tester.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="font-mono font-semibold text-[#f3d17a] tabular-nums">
                            #{tester.priority_rank}
                          </span>
                          {tester.priority_rank === 1 && (
                            <span className="ml-2 text-[10.5px] uppercase tracking-wider text-emerald-300">
                              First
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-white font-medium">{tester.full_name}</p>
                          <p className="text-white/55 text-[11.5px]">{tester.email}</p>
                        </td>
                        <td className="px-5 py-3.5 text-white/75 whitespace-nowrap">
                          {formatSignupMethod(tester.signup_method)}
                        </td>
                        <td className="px-5 py-3.5 text-white/55 font-mono text-[11px] tabular-nums whitespace-nowrap">
                          {formatDateTime(tester.created_at)}
                        </td>
                        <td className="px-5 py-3.5 text-right text-white/75 tabular-nums">
                          {tester.login_count}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <select
                            aria-label={`Priority stage for ${tester.email}`}
                            value={tester.priority_status}
                            disabled={updatingTesterId === tester.id}
                            onChange={(e) =>
                              void handleUpdatePriorityStage(
                                tester.id,
                                e.target.value as 'qualified' | 'invited' | 'tested',
                                tester.email
                              )
                            }
                            className="h-8 rounded-lg bg-[#07090e] border border-white/15 px-2.5 text-xs text-white focus:outline-none focus:border-[#e5be57]"
                          >
                            {PRIORITY_STAGE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value} className="bg-[#0b0e15] text-white">
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
              <p className="text-xs font-medium text-white/60 mb-3">Role Distribution</p>
              <div className="space-y-2 text-xs">
                {overview.kpis.usersByRole.map((r) => (
                  <div key={r.role} className="flex items-center justify-between">
                    <span className="font-mono text-[#e5be57]">{r.role}</span>
                    <span className="tabular-nums text-white">{r.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
              <p className="text-xs font-medium text-white/60 mb-3">Seller Verification</p>
              <div className="space-y-2 text-xs">
                {overview.kpis.sellerStats.map((s) => (
                  <div key={s.verification_status} className="flex items-center justify-between">
                    <span className="capitalize text-white/75">{s.verification_status}</span>
                    <span className="tabular-nums text-white">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
              <p className="text-xs font-medium text-white/60 mb-3">Catalog Moderation</p>
              <div className="space-y-2 text-xs">
                {overview.kpis.listingStats.map((l) => (
                  <div key={l.moderation_status} className="flex items-center justify-between">
                    <span className="text-white/75">{l.moderation_status.replace('_', ' ')}</span>
                    <span className="tabular-nums text-white">{l.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06]">
              <h2 className="font-['Outfit'] text-sm font-semibold text-white">
                Recent Security & Governance Activity
              </h2>
            </div>
            <div className="divide-y divide-white/[0.05]">
              {overview.recentAudit.map((entry) => (
                <div
                  key={entry.id}
                  className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono text-[#e5be57]">{entry.action}</span>
                    <span className="text-white/50 ml-2">
                      {entry.actor_email || 'system'} {entry.actor_role ? `(${entry.actor_role})` : ''}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-white/40 tabular-nums">
                    {formatDateTime(entry.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'early-access' && (
        <div className="space-y-5">
          {earlyAccessSummary && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-[#0f0d09] border border-[#e5be57]/35 p-5">
                <p className="text-xs text-[#f3d17a]">Total Priority Testers</p>
                <p className="font-['Outfit'] text-2xl font-semibold text-white mt-2 tabular-nums">
                  {earlyAccessSummary.total}
                </p>
                <p className="text-[11px] text-white/50 mt-1">
                  Ranked #1 earliest first
                </p>
              </div>
              <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
                <p className="text-xs text-white/50">Qualified & Waiting</p>
                <p className="font-['Outfit'] text-2xl font-semibold text-white mt-2 tabular-nums">
                  {earlyAccessSummary.qualified}
                </p>
                <p className="text-[11px] text-white/45 mt-1">Ready for first-wave invite</p>
              </div>
              <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
                <p className="text-xs text-white/50">Invited · Completed Test</p>
                <p className="font-['Outfit'] text-2xl font-semibold text-white mt-2 tabular-nums">
                  {earlyAccessSummary.invited} · {earlyAccessSummary.tested}
                </p>
                <p className="text-[11px] text-white/45 mt-1">Deployment rollout progress</p>
              </div>
              <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
                <p className="text-xs text-white/50">Registration Sources</p>
                <div className="mt-2 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between text-white/80">
                    <span>Google</span>
                    <span>{earlyAccessSummary.byMethod.google}</span>
                  </div>
                  <div className="flex justify-between text-white/80">
                    <span>Gmail Sign-In</span>
                    <span>{earlyAccessSummary.byMethod.gmail_quick}</span>
                  </div>
                  <div className="flex justify-between text-white/80">
                    <span>Sign-Up Form</span>
                    <span>{earlyAccessSummary.byMethod.registration_form}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Priority Queue Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setPrioritySortOrder((prev) => (prev === 'earliest' ? 'newest' : 'earliest'))
              }
              className="h-9 px-3.5 rounded-xl bg-[#0b0e15] hover:bg-white/[0.06] border border-white/10 text-xs font-medium text-white/85 inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#e5be57]" />
              <span>
                {prioritySortOrder === 'earliest'
                  ? 'Order: Earliest First (#1 → Latest)'
                  : 'Order: Newest Registrations First'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyPriorityEmails()}
                className="h-9 px-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-medium text-white/85 inline-flex items-center gap-2 cursor-pointer"
              >
                {copiedEmails ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#e5be57]" />
                )}
                <span>{copiedEmails ? 'Copied Emails' : 'Copy Priority Emails'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportPriorityCsv}
                className="h-9 px-3.5 rounded-xl bg-[#e5be57]/15 hover:bg-[#e5be57]/25 border border-[#e5be57]/35 text-xs font-medium text-[#fbe59d] inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-x-auto">
            {filteredPriorityTesters.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-white/50">
                {earlyAccessTesters.length === 0
                  ? 'No early-access accounts registered yet. Every user who signs in with Google, Gmail, or Sign-Up will appear here automatically starting at #1.'
                  : 'No priority testers match your current search filter.'}
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.08] text-white/50">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Priority</th>
                    <th className="px-5 py-3.5 font-medium">Full Name</th>
                    <th className="px-5 py-3.5 font-medium">Email Address</th>
                    <th className="px-5 py-3.5 font-medium">Method</th>
                    <th className="px-5 py-3.5 font-medium">Registered At</th>
                    <th className="px-5 py-3.5 font-medium">Last Sign-In</th>
                    <th className="px-5 py-3.5 font-medium text-right">Logins</th>
                    <th className="px-5 py-3.5 font-medium">Testing Stage</th>
                    <th className="px-5 py-3.5 font-medium text-right">Account</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filteredPriorityTesters.map((tester) => (
                    <tr key={tester.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="font-mono font-semibold text-[#f3d17a] tabular-nums">
                          #{tester.priority_rank}
                        </span>
                        {tester.priority_rank === 1 && (
                          <span className="ml-2 text-[10.5px] uppercase tracking-wider text-emerald-300">
                            1st
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-white font-medium whitespace-nowrap">
                        {tester.full_name}
                      </td>
                      <td className="px-5 py-3.5 text-white/80">{tester.email}</td>
                      <td className="px-5 py-3.5 text-white/70 whitespace-nowrap">
                        {formatSignupMethod(tester.signup_method)}
                      </td>
                      <td className="px-5 py-3.5 text-white/60 font-mono text-[11px] tabular-nums whitespace-nowrap">
                        {formatDateTime(tester.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-white/45 font-mono text-[11px] tabular-nums whitespace-nowrap">
                        {formatDateTime(tester.last_login_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right text-white/80 tabular-nums">
                        {tester.login_count}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <select
                          aria-label={`Priority stage for ${tester.email}`}
                          value={tester.priority_status}
                          disabled={updatingTesterId === tester.id}
                          onChange={(e) =>
                            void handleUpdatePriorityStage(
                              tester.id,
                              e.target.value as 'qualified' | 'invited' | 'tested',
                              tester.email
                            )
                          }
                          className="h-8 rounded-lg bg-[#07090e] border border-white/15 px-2.5 text-xs text-white focus:outline-none focus:border-[#e5be57]"
                        >
                          {PRIORITY_STAGE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value} className="bg-[#0b0e15] text-white">
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void handleToggleUserStatus(tester.id, tester.status)}
                          className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white/85 cursor-pointer"
                        >
                          {tester.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setUsersSortOrder((prev) => (prev === 'earliest' ? 'newest' : 'earliest'))
              }
              className="h-9 px-3.5 rounded-xl bg-[#0b0e15] hover:bg-white/[0.06] border border-white/10 text-xs font-medium text-white/85 inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#e5be57]" />
              <span>
                {usersSortOrder === 'earliest'
                  ? 'Order: Earliest Registered First'
                  : 'Order: Newest Registered First'}
              </span>
            </button>
            <span className="text-xs text-white/45 tabular-nums">
              Showing {filteredUsers.length} account{filteredUsers.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] text-white/50">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Priority</th>
                  <th className="px-5 py-3.5 font-medium">Name</th>
                  <th className="px-5 py-3.5 font-medium">Email</th>
                  <th className="px-5 py-3.5 font-medium">Role</th>
                  <th className="px-5 py-3.5 font-medium">Method</th>
                  <th className="px-5 py-3.5 font-medium">Registered At</th>
                  <th className="px-5 py-3.5 font-medium">Last Login</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredUsers.map((u) => {
                  const rank = typeof u.priority_rank === 'number' ? u.priority_rank : null;
                  const priorityStatus = String(u.priority_status || '');
                  return (
                    <tr key={String(u.id)}>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {rank ? (
                          <span className="font-mono font-semibold text-[#f3d17a] tabular-nums">
                            #{rank}
                          </span>
                        ) : priorityStatus === 'founder_preview' ? (
                          <span className="text-white/50">Founder</span>
                        ) : (
                          <span className="text-white/35">Staff</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-white font-medium whitespace-nowrap">
                        {String(u.full_name)}
                      </td>
                      <td className="px-5 py-3.5 text-white/75">{String(u.email)}</td>
                      <td className="px-5 py-3.5 font-mono text-[#e5be57]">{String(u.role)}</td>
                      <td className="px-5 py-3.5 text-white/65 whitespace-nowrap">
                        {formatSignupMethod(u.signup_method)}
                      </td>
                      <td className="px-5 py-3.5 text-white/55 font-mono text-[11px] tabular-nums whitespace-nowrap">
                        {formatDateTime(u.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-white/45 font-mono text-[11px] tabular-nums whitespace-nowrap">
                        {formatDateTime(u.last_login_at)}
                      </td>
                      <td className="px-5 py-3.5 text-white/75">{String(u.status)}</td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        {String(u.role) !== 'SUPER_ADMIN' && (
                          <button
                            type="button"
                            onClick={() => void handleToggleUserStatus(String(u.id), String(u.status))}
                            className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white/85 cursor-pointer"
                          >
                            {String(u.status) === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'sellers' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-white/50">
              <tr>
                <th className="px-5 py-3.5 font-medium">Seller ({filteredSellers.length})</th>
                <th className="px-5 py-3.5 font-medium">Tier</th>
                <th className="px-5 py-3.5 font-medium">Location</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Governance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredSellers.map((s) => (
                <tr key={String(s.seller_id)}>
                  <td className="px-5 py-3.5 text-white font-medium">{String(s.display_name)}</td>
                  <td className="px-5 py-3.5 font-mono text-white/60 uppercase">{String(s.tier)}</td>
                  <td className="px-5 py-3.5 text-white/65">{String(s.location)}</td>
                  <td className="px-5 py-3.5 text-[#e5be57]">{String(s.verification_status)}</td>
                  <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void handleUpdateSeller(String(s.seller_id), 'verified')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleUpdateSeller(String(s.seller_id), 'flagged')}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                    >
                      Flag
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleUpdateSeller(String(s.seller_id), 'suspended')}
                      className="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-300 hover:bg-red-500/25 cursor-pointer"
                    >
                      Suspend
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'listings' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-white/50">
              <tr>
                <th className="px-5 py-3.5 font-medium">Title</th>
                <th className="px-5 py-3.5 font-medium">Seller</th>
                <th className="px-5 py-3.5 font-medium">Price</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredListings.map((l) => (
                <tr key={String(l.id)}>
                  <td className="px-5 py-3.5 text-white font-medium">{String(l.title)}</td>
                  <td className="px-5 py-3.5 text-white/65">{String(l.seller_name)}</td>
                  <td className="px-5 py-3.5 text-white/75">{String(l.price_label)}</td>
                  <td className="px-5 py-3.5 text-[#e5be57]">{String(l.moderation_status)}</td>
                  <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void handleUpdateListing(String(l.id), 'approved')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleUpdateListing(String(l.id), 'flagged')}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 cursor-pointer"
                    >
                      Flag
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleUpdateListing(String(l.id), 'removed')}
                      className="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-300 cursor-pointer"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-white/50">
              <tr>
                <th className="px-5 py-3.5 font-medium">Order</th>
                <th className="px-5 py-3.5 font-medium">Customer</th>
                <th className="px-5 py-3.5 font-medium">Item</th>
                <th className="px-5 py-3.5 font-medium">Amount</th>
                <th className="px-5 py-3.5 font-medium text-right">Escrow Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {orders.map((o) => (
                <tr key={String(o.id)}>
                  <td className="px-5 py-3.5 font-mono text-[#e5be57]">{String(o.order_number)}</td>
                  <td className="px-5 py-3.5 text-white/80">{String(o.customer_name)}</td>
                  <td className="px-5 py-3.5 text-white/70">{String(o.item_title)}</td>
                  <td className="px-5 py-3.5 tabular-nums text-white">
                    UGX {Number(o.amount_ugx || 0).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <select
                      aria-label={`Order status for ${String(o.order_number)}`}
                      value={String(o.status)}
                      onChange={(e) => void handleUpdateOrderStatus(String(o.id), e.target.value)}
                      className="h-8 rounded-lg bg-[#07090e] border border-white/15 px-2.5 text-xs text-white focus:outline-none focus:border-[#e5be57]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-[#0b0e15] text-white">
                          {st.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'settings' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] divide-y divide-white/[0.06]">
          {settings.map((s) => (
            <div key={s.key} className="px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-white">{s.key}</p>
                <p className="text-[11px] text-white/45 mt-0.5">Last updated by {s.updated_by}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleToggleSetting(s.key, s.value)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  s.value === 'true'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    : 'bg-white/[0.06] text-white/65 border border-white/10'
                }`}
              >
                {s.value === 'true' ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] divide-y divide-white/[0.05]">
          {filteredAudit.map((log) => (
            <div
              key={String(log.id)}
              className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-mono text-[#e5be57]">{String(log.action)}</span>
                <span className="text-white/55 ml-2">{String(log.actor_email || 'system')}</span>
              </div>
              <span className="font-mono text-[11px] text-white/40 tabular-nums">
                {formatDateTime(log.created_at)}
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
};

export default AdminDashboard;
