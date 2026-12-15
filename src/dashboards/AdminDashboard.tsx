import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ClipboardList,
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

interface AdminOverviewData {
  kpis: {
    totalUsers: number;
    usersByRole: Array<{ role: string; count: number }>;
    totalSellers: number;
    sellerStats: Array<{ verification_status: string; count: number }>;
    totalModeratedListings: number;
    listingStats: Array<{ moderation_status: string; count: number }>;
    totalOrders: number;
    totalGmvUgx: number;
    activeSessions: number;
    openQaCount: number;
  };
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

export const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [sellers, setSellers] = useState<Array<Record<string, unknown>>>([]);
  const [listings, setListings] = useState<Array<Record<string, unknown>>>([]);
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);
  const [settings, setSettings] = useState<Array<{ key: string; value: string; updated_by: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, unknown>>>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    applyClientSeoMeta({
      title: 'Executive Administration — BEHO Global',
      description: 'BEHO Global Super Admin governance portal.',
      robots: 'noindex, nofollow',
    });
  }, []);

  const loadTab = useCallback(async (targetTab: string) => {
    setLoading(true);
    try {
      if (targetTab === 'overview') {
        const res = await apiRequest<AdminOverviewData>('/api/admin/overview');
        setOverview(res);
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
      setNotice(err instanceof Error ? err.message : 'Unable to load administration data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSearchQuery('');
    void loadTab(tab);
  }, [tab, loadTab]);

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Accounts & Roles', icon: Users },
    { id: 'sellers', label: 'Seller Governance', icon: Store },
    { id: 'listings', label: 'Listing Moderation', icon: Package },
    { id: 'orders', label: 'Orders & Escrow', icon: ShoppingBag },
    { id: 'settings', label: 'Platform Controls', icon: Settings },
    { id: 'audit', label: 'Audit Trail', icon: ClipboardList },
  ];

  const handleToggleUserStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    await apiRequest(`/api/admin/users/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status: nextStatus },
    });
    setNotice(`Account status updated to ${nextStatus}.`);
    await loadTab('users');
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

  const filteredUsers = useMemo(
    () =>
      !q
        ? users
        : users.filter(
            (u) =>
              String(u.full_name || '').toLowerCase().includes(q) ||
              String(u.email || '').toLowerCase().includes(q) ||
              String(u.role || '').toLowerCase().includes(q)
          ),
    [users, q]
  );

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

  const showSearchBar = ['users', 'sellers', 'listings', 'audit'].includes(tab);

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
            Live platform state synchronized with BEHO Global SQLite records.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {showSearchBar && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter records..."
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
              { label: 'Total Accounts', value: String(overview.kpis.totalUsers) },
              { label: 'Registered Sellers', value: String(overview.kpis.totalSellers) },
              {
                label: 'Order Escrow Volume',
                value: `UGX ${overview.kpis.totalGmvUgx.toLocaleString()}`,
              },
              {
                label: 'Active Sessions / Open QA',
                value: `${overview.kpis.activeSessions} · ${overview.kpis.openQaCount}`,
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
                  <span className="font-mono text-[11px] text-white/40">
                    {new Date(entry.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-white/50">
              <tr>
                <th className="px-5 py-3.5 font-medium">Name</th>
                <th className="px-5 py-3.5 font-medium">Email</th>
                <th className="px-5 py-3.5 font-medium">Role</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Last Login</th>
                <th className="px-5 py-3.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredUsers.map((u) => (
                <tr key={String(u.id)}>
                  <td className="px-5 py-3.5 text-white font-medium">{String(u.full_name)}</td>
                  <td className="px-5 py-3.5 text-white/70">{String(u.email)}</td>
                  <td className="px-5 py-3.5 font-mono text-[#e5be57]">{String(u.role)}</td>
                  <td className="px-5 py-3.5 text-white/75">{String(u.status)}</td>
                  <td className="px-5 py-3.5 text-white/45 font-mono text-[11px]">
                    {u.last_login_at ? new Date(String(u.last_login_at)).toLocaleString() : 'Never'}
                  </td>
                  <td className="px-5 py-3.5 text-right">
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
              ))}
            </tbody>
          </table>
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

export default AdminDashboard;
