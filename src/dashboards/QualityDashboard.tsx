import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  LayoutDashboard,
  PackageCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DashboardShell, type DashboardNavItem } from './DashboardShell';
import { apiRequest } from '../auth/apiClient';
import { applyClientSeoMeta } from '../utils/seoRouting';

interface QaOverviewData {
  summary: {
    sellerStats: Array<{ verification_status: string; count: number }>;
    listingStats: Array<{ moderation_status: string; count: number }>;
    issueStats: Array<{ status: string; count: number }>;
  };
}

export const QualityDashboard: React.FC = () => {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<QaOverviewData | null>(null);
  const [sellers, setSellers] = useState<Array<Record<string, unknown>>>([]);
  const [listings, setListings] = useState<Array<Record<string, unknown>>>([]);
  const [issues, setIssues] = useState<Array<Record<string, unknown>>>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Create New QA Issue form state
  const [showNewIssueForm, setShowNewIssueForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('listing_quality');
  const [newSeverity, setNewSeverity] = useState('medium');
  const [newEntityRef, setNewEntityRef] = useState('');
  const [newSummary, setNewSummary] = useState('');

  useEffect(() => {
    applyClientSeoMeta({
      title: 'Quality Assurance & Trust — BEHO Global',
      description: 'BEHO Global seller verification and catalog quality portal.',
      robots: 'noindex, nofollow',
    });
  }, []);

  const loadTab = useCallback(async (targetTab: string) => {
    setLoading(true);
    try {
      if (targetTab === 'overview') {
        const res = await apiRequest<QaOverviewData>('/api/quality/overview');
        setOverview(res);
      } else if (targetTab === 'issues') {
        const res = await apiRequest<{ issues: Array<Record<string, unknown>> }>('/api/quality/issues');
        setIssues(res.issues);
      } else if (targetTab === 'sellers') {
        const res = await apiRequest<{ sellers: Array<Record<string, unknown>> }>('/api/quality/sellers');
        setSellers(res.sellers);
      } else if (targetTab === 'listings') {
        const res = await apiRequest<{ listings: Array<Record<string, unknown>> }>('/api/quality/listings');
        setListings(res.listings);
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load QA portal data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTab(tab);
  }, [tab, loadTab]);

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'QA Overview', icon: LayoutDashboard },
    { id: 'issues', label: 'QA Verification Queue', icon: ClipboardCheck },
    { id: 'sellers', label: 'Seller Audits', icon: ShieldCheck },
    { id: 'listings', label: 'Listing Quality', icon: PackageCheck },
  ];

  const handleUpdateIssue = async (id: string, status: string) => {
    await apiRequest(`/api/quality/issues/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { status },
    });
    setNotice(`QA issue updated to ${status.replace('_', ' ')}.`);
    await loadTab('issues');
  };

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;
    await apiRequest('/api/quality/issues', {
      method: 'POST',
      body: {
        title: newTitle.trim(),
        category: newCategory,
        severity: newSeverity,
        entityRef: newEntityRef.trim() || undefined,
        summary: newSummary.trim(),
      },
    });
    setNewTitle('');
    setNewEntityRef('');
    setNewSummary('');
    setShowNewIssueForm(false);
    setNotice('New QA verification issue logged.');
    setTab('issues');
    await loadTab('issues');
  };

  const handleReviewSeller = async (sellerId: string, verificationStatus: string) => {
    await apiRequest(`/api/quality/sellers/${encodeURIComponent(sellerId)}`, {
      method: 'PATCH',
      body: { verificationStatus },
    });
    setNotice(`Seller QA status updated to ${verificationStatus}.`);
    await loadTab('sellers');
  };

  const handleReviewListing = async (id: string, moderationStatus: string) => {
    await apiRequest(`/api/quality/listings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { moderationStatus },
    });
    setNotice(`Listing QA status updated to ${moderationStatus}.`);
    await loadTab('listings');
  };

  return (
    <DashboardShell
      portalName="Quality Assurance & Trust"
      portalSubtitle="QA Admin · Catalog & Merchant Verification"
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
            Audit verified flagship merchants, catalog integrity, and quality escalations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setTab('issues');
              setShowNewIssueForm((v) => !v);
            }}
            className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-[#fbe59d] via-[#e5be57] to-[#c99831] text-[#07080b] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            {showNewIssueForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showNewIssueForm ? 'Close Form' : 'Log QA Issue'}</span>
          </button>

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

      {showNewIssueForm && (
        <form
          onSubmit={handleCreateIssue}
          className="mb-6 rounded-2xl bg-[#0b0e15] border border-[#e5be57]/30 p-5 space-y-3.5"
        >
          <h2 className="font-['Outfit'] text-sm font-semibold text-white">Log New QA Issue</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Issue title (e.g. Verify gallery resolution)"
              className="h-10 rounded-xl bg-[#07090e] border border-white/12 px-3 text-xs text-white placeholder-white/35 focus:outline-none focus:border-[#e5be57]"
            />
            <input
              type="text"
              value={newEntityRef}
              onChange={(e) => setNewEntityRef(e.target.value)}
              placeholder="Entity URL or ID (optional, e.g. /seller/kijani-motors-ltd)"
              className="h-10 rounded-xl bg-[#07090e] border border-white/12 px-3 text-xs text-white placeholder-white/35 focus:outline-none focus:border-[#e5be57]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="h-10 rounded-xl bg-[#07090e] border border-white/12 px-3 text-xs text-white focus:outline-none focus:border-[#e5be57]"
            >
              <option value="listing_quality">Listing Quality</option>
              <option value="seller_verification">Seller Verification</option>
              <option value="media_audit">Media Audit</option>
              <option value="link_integrity">Link Integrity</option>
              <option value="fraud_review">Fraud Review</option>
              <option value="support_escalation">Support Escalation</option>
            </select>
            <select
              value={newSeverity}
              onChange={(e) => setNewSeverity(e.target.value)}
              className="h-10 rounded-xl bg-[#07090e] border border-white/12 px-3 text-xs text-white focus:outline-none focus:border-[#e5be57]"
            >
              <option value="low">Low Severity</option>
              <option value="medium">Medium Severity</option>
              <option value="high">High Severity</option>
              <option value="critical">Critical Severity</option>
            </select>
          </div>
          <textarea
            required
            rows={2}
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            placeholder="Describe findings and required verification step..."
            className="w-full rounded-xl bg-[#07090e] border border-white/12 p-3 text-xs text-white placeholder-white/35 focus:outline-none focus:border-[#e5be57]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="h-9 px-4 rounded-xl bg-[#e5be57] text-[#07080b] text-xs font-semibold hover:brightness-105 cursor-pointer"
            >
              Submit QA Record
            </button>
          </div>
        </form>
      )}

      {tab === 'overview' && overview && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
            <p className="text-xs font-medium text-white/60 mb-3">Seller Verification Queue</p>
            <div className="space-y-2 text-xs">
              {overview.summary.sellerStats.map((s) => (
                <div key={s.verification_status} className="flex items-center justify-between">
                  <span className="capitalize text-white/75">{s.verification_status}</span>
                  <span className="tabular-nums font-semibold text-white">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
            <p className="text-xs font-medium text-white/60 mb-3">Listing Quality Status</p>
            <div className="space-y-2 text-xs">
              {overview.summary.listingStats.map((l) => (
                <div key={l.moderation_status} className="flex items-center justify-between">
                  <span className="text-white/75">{l.moderation_status.replace('_', ' ')}</span>
                  <span className="tabular-nums font-semibold text-white">{l.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5">
            <p className="text-xs font-medium text-white/60 mb-3">QA Escalations</p>
            <div className="space-y-2 text-xs">
              {overview.summary.issueStats.map((i) => (
                <div key={i.status} className="flex items-center justify-between">
                  <span className="text-white/75">{i.status.replace('_', ' ')}</span>
                  <span className="tabular-nums font-semibold text-[#e5be57]">{i.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'issues' && (
        <div className="space-y-3">
          {issues.map((issue) => (
            <div
              key={String(issue.id)}
              className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="text-[#e5be57] uppercase">{String(issue.severity)}</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white/60">{String(issue.category)}</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white/80">{String(issue.status)}</span>
                  {issue.entity_ref ? (
                    <>
                      <span className="text-white/40">·</span>
                      <span className="text-white/50">{String(issue.entity_ref)}</span>
                    </>
                  ) : null}
                </div>
                <h2 className="font-['Outfit'] text-sm font-semibold text-white">
                  {String(issue.title)}
                </h2>
                <p className="text-xs text-white/60 max-w-2xl">{String(issue.summary)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {String(issue.status) === 'open' && (
                  <button
                    type="button"
                    onClick={() => void handleUpdateIssue(String(issue.id), 'in_review')}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 text-xs font-medium cursor-pointer"
                  >
                    In Review
                  </button>
                )}
                {String(issue.status) !== 'resolved' && (
                  <button
                    type="button"
                    onClick={() => void handleUpdateIssue(String(issue.id), 'resolved')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Resolve</span>
                  </button>
                )}
                {String(issue.status) !== 'dismissed' && String(issue.status) !== 'resolved' && (
                  <button
                    type="button"
                    onClick={() => void handleUpdateIssue(String(issue.id), 'dismissed')}
                    className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] text-white/65 hover:text-white text-xs cursor-pointer"
                  >
                    Dismiss
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'sellers' && (
        <div className="rounded-2xl bg-[#0b0e15] border border-white/[0.08] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-white/50">
              <tr>
                <th className="px-5 py-3.5 font-medium">Seller ({sellers.length})</th>
                <th className="px-5 py-3.5 font-medium">Location</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">QA Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {sellers.map((s) => (
                <tr key={String(s.seller_id)}>
                  <td className="px-5 py-3.5 text-white font-medium">{String(s.display_name)}</td>
                  <td className="px-5 py-3.5 text-white/65">{String(s.location)}</td>
                  <td className="px-5 py-3.5 text-[#e5be57]">{String(s.verification_status)}</td>
                  <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void handleReviewSeller(String(s.seller_id), 'verified')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 cursor-pointer"
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReviewSeller(String(s.seller_id), 'pending')}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.07] text-white/75 cursor-pointer"
                    >
                      Pending
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReviewSeller(String(s.seller_id), 'flagged')}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 cursor-pointer"
                    >
                      Flag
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
                <th className="px-5 py-3.5 font-medium">Listing</th>
                <th className="px-5 py-3.5 font-medium">Seller</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">QA Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {listings.map((l) => (
                <tr key={String(l.id)}>
                  <td className="px-5 py-3.5 text-white font-medium">{String(l.title)}</td>
                  <td className="px-5 py-3.5 text-white/65">{String(l.seller_name)}</td>
                  <td className="px-5 py-3.5 text-[#e5be57]">{String(l.moderation_status)}</td>
                  <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void handleReviewListing(String(l.id), 'approved')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReviewListing(String(l.id), 'flagged')}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 cursor-pointer"
                    >
                      Flag
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
};

export default QualityDashboard;
