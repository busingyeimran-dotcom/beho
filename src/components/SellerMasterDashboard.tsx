import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BadgeCheck,
  BarChart3,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Eye,
  Laptop,
  Layers,
  Link2,
  MapPin,
  Plus,
  Radar,
  Smartphone,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  OPTISPACE_PLANS,
  OptiSpacePlan,
  PhoneProduct,
  SELLER_INFO,
  UserAccount,
  ViewerProfile,
  formatUgx,
  normalizeShowroomProduct,
} from '../data/catalog';
import { AddProductWizard } from './AddProductWizard';

interface SellerMasterDashboardProps {
  account: UserAccount;
  products: PhoneProduct[];
  categories: string[];
  viewers: ViewerProfile[];
  onBackToBuyerApp: () => void;
  onOpenProfileModal: () => void;
  onSelectProductForBuyerView: (product: PhoneProduct) => void;
  onAddProduct: (product: PhoneProduct) => void;
  onAddCategory: (category: string) => void;
  onSelectPlan: (planId: OptiSpacePlan['id']) => void;
  onShowToast: (msg: string) => void;
}

const WEEKLY_NAV_SERIES = [
  { day: 'Thu', osMin: 5.4, scanMin: 3.6, visits: 142 },
  { day: 'Fri', osMin: 6.1, scanMin: 4.0, visits: 178 },
  { day: 'Sat', osMin: 7.3, scanMin: 4.8, visits: 224 },
  { day: 'Sun', osMin: 6.8, scanMin: 4.2, visits: 196 },
  { day: 'Mon', osMin: 6.4, scanMin: 4.1, visits: 185 },
  { day: 'Tue', osMin: 7.6, scanMin: 4.9, visits: 241 },
  { day: 'Dec 2', osMin: 8.2, scanMin: 5.3, visits: 268 },
];

const WORKING_DAY_DEC = 2;
const TOTAL_DAYS_DEC = 31;
const DAYS_REMAINING_DEC = TOTAL_DAYS_DEC - WORKING_DAY_DEC;

function getTrialCountdownParts(trialEndsAt?: number, now = Date.now()) {
  const target = trialEndsAt ?? now + 7 * 24 * 60 * 60 * 1000;
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  const pct = Math.min(100, Math.max(0, (diff / (7 * 24 * 60 * 60 * 1000)) * 100));
  return {
    days,
    hours: String(hours).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
    pct,
  };
}

export const SellerMasterDashboard: React.FC<SellerMasterDashboardProps> = ({
  account,
  products,
  categories,
  viewers,
  onBackToBuyerApp,
  onOpenProfileModal,
  onSelectProductForBuyerView,
  onAddProduct,
  onAddCategory,
  onSelectPlan,
  onShowToast,
}) => {
  const [tab, setTab] = useState<'control' | 'analytics' | 'add' | 'plans'>('control');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [generatedLinkId, setGeneratedLinkId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [viewerDrawerProductId, setViewerDrawerProductId] = useState<string | null>(null);
  const [selectedViewer, setSelectedViewer] = useState<ViewerProfile | null>(null);
  const [selectedChartDayIdx, setSelectedChartDayIdx] = useState<number>(WEEKLY_NAV_SERIES.length - 1);
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');
  const [isScrolled, setIsScrolled] = useState(false);

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const handleSwitchTab = (nextTab: 'control' | 'analytics' | 'add' | 'plans') => {
    setTab(nextTab);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const trialTimer = getTrialCountdownParts(account.trialEndsAt, nowMs);

  const initials = account.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return products;
    return products.filter((p) => (p.category || 'Phones') === selectedCategory);
  }, [products, selectedCategory]);

  const totalViewers = useMemo(
    () => products.reduce((sum, p) => sum + (p.viewerCount ?? 1284), 0),
    [products]
  );

  const avgExperienceMin = useMemo(() => {
    if (products.length === 0) return 0;
    const total = products.reduce((sum, p) => sum + (p.avgSessionMinutes ?? 15.2), 0);
    return Number((total / products.length).toFixed(1));
  }, [products]);

  const activePlan = OPTISPACE_PLANS.find((p) => p.id === account.planId) ?? OPTISPACE_PLANS[0];

  const getProductLink = (productId: string) => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://beho.app';
    return `${base}/?seller=optitech&product=${encodeURIComponent(productId)}`;
  };

  const handleGenerateAndCopyLink = (product: PhoneProduct) => {
    const url = getProductLink(product.id);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setGeneratedLinkId(product.id);
    setCopiedId(product.id);
    onShowToast(`Link generated & copied for ${product.name}`);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === product.id ? null : curr));
    }, 2000);
  };

  const categoryIcon = (cat: string) => {
    const lower = cat.toLowerCase();
    if (lower.includes('car')) return Car;
    if (lower.includes('laptop')) return Laptop;
    if (lower.includes('phone')) return Smartphone;
    return Layers;
  };

  const sweepAngleDeg = (WORKING_DAY_DEC / TOTAL_DAYS_DEC) * 360;
  const sweepRad = ((sweepAngleDeg - 90) * Math.PI) / 180;
  const radarR = 48;
  const dotX = 60 + radarR * Math.cos(sweepRad);
  const dotY = 60 + radarR * Math.sin(sweepRad);

  const selectedDayData = WEEKLY_NAV_SERIES[selectedChartDayIdx] ?? WEEKLY_NAV_SERIES[WEEKLY_NAV_SERIES.length - 1];

  const drawerProduct = products.find((p) => p.id === viewerDrawerProductId) ?? null;
  const matchedViewers = drawerProduct
    ? viewers.filter((v) => v.productId === drawerProduct.id)
    : [];
  const drawerViewers = matchedViewers.length > 0 ? matchedViewers : viewers;

  const activeTabTitle =
    tab === 'control'
      ? 'Master Showroom'
      : tab === 'analytics'
      ? 'Live Telemetry'
      : tab === 'add'
      ? 'Publish Asset'
      : 'Seller Plans';

  return (
    <div className="flex flex-col h-full bg-[#f5f8fe] dark:bg-[#050814] text-slate-900 dark:text-white select-none overflow-hidden relative">
      {/* 2026 Translucent Scroll-Reactive Top Header */}
      <header
        className={`z-30 px-4 transition-all duration-300 flex items-center justify-between shrink-0 ${
          isScrolled
            ? 'py-2 bg-white/88 dark:bg-[#070b1a]/80 backdrop-blur-xl border-b border-slate-200/90 dark:border-white/10 shadow-[0_8px_24px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.45)]'
            : 'pt-2.5 pb-2.5 bg-transparent border-b border-slate-200/70 dark:border-white/[0.06]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToBuyerApp}
            title="Back to Buyer 3D Showroom"
            className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-xs dark:shadow-none"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-white truncate">
                {isScrolled
                  ? activeTabTitle
                  : account.id === 'acc-optitech'
                  ? 'OptiTech Master Room'
                  : `${account.name.split(' ')[0]}'s Control Room`}
              </span>
              <BadgeCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-[#38bdf8] shrink-0" />
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
              {account.handle} · {activePlan.name}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSwitchTab('add')}
            className="h-8 px-3 rounded-full bg-white hover:bg-slate-100 dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-slate-200 dark:border-white/12 text-[11px] font-semibold text-slate-800 dark:text-white flex items-center gap-1 transition-all whitespace-nowrap shrink-0 shadow-xs dark:shadow-none"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-sky-400" />
            <span>Add</span>
          </button>
          <button
            type="button"
            onClick={onOpenProfileModal}
            title="Account & Settings"
            className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4f46e5] to-[#0ea5e9] p-[1.5px] relative shrink-0"
          >
            {account.avatarUrl ? (
              <img
                src={account.avatarUrl}
                alt={account.name}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover bg-white dark:bg-[#090e1f]"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-white dark:bg-[#090e1f] text-indigo-700 dark:text-white flex items-center justify-center text-[10px] font-bold">
                {initials}
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 border-2 border-[#f5f8fe] dark:border-[#070b1a]" />
          </button>
        </div>
      </header>

      {/* Main Scrollable Master Room Viewport */}
      <div
        ref={scrollBodyRef}
        onScroll={(e) => setIsScrolled(e.currentTarget.scrollTop > 18)}
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-2.5 pb-24 space-y-3.5 scroll-smooth"
      >
        {tab === 'control' && (
          <>
            {/* Active 7-Day Growth Seller Free Trial Countdown */}
            <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-sky-50 to-indigo-50 dark:from-[#0c1a2e] dark:via-[#101736] dark:to-[#161233] border border-emerald-500/30 dark:border-emerald-400/25 p-3 space-y-2 shadow-sm dark:shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-500/30 dark:border-emerald-400/30 flex items-center justify-center shrink-0">
                    <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-bold text-slate-900 dark:text-white truncate">
                      Growth Seller 7-Day Free Trial
                    </div>
                    <div className="text-[10px] text-emerald-700 dark:text-emerald-300/90 truncate">
                      Phones, Laptops & Used Cars 3D Unlocked
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 dark:border-emerald-400/30 text-[10px] font-mono-tech font-bold text-emerald-800 dark:text-emerald-200 tabular-nums whitespace-nowrap shrink-0">
                  {trialTimer.days}d {trialTimer.hours}h {trialTimer.mins}m {trialTimer.secs}s
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-sky-500 to-indigo-500 dark:from-emerald-400 dark:via-sky-400 dark:to-indigo-400"
                  style={{ width: `${trialTimer.pct.toFixed(1)}%` }}
                />
              </div>
            </div>

            {/* Working Day 2nd December Monthly Radar */}
            <div className="rounded-2xl bg-white dark:bg-gradient-to-br dark:from-[#0d152d] dark:via-[#090f21] dark:to-[#060a16] border border-slate-200/90 dark:border-white/10 p-3 flex items-center gap-3 shadow-[0_8px_24px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]">
              <div className="relative w-[96px] h-[96px] shrink-0 flex items-center justify-center rounded-full bg-[#091229] dark:bg-transparent p-0.5 dark:p-0">
                <svg viewBox="0 0 120 120" className="w-full h-full">
                  <defs>
                    <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.24" />
                      <stop offset="70%" stopColor="#2563eb" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#050814" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle cx="60" cy="60" r="54" fill="url(#radarGlow)" stroke="rgba(148,163,184,0.28)" strokeWidth="1" />
                  <circle cx="60" cy="60" r="38" fill="none" stroke="rgba(56,189,248,0.22)" strokeDasharray="3 3" strokeWidth="1" />
                  <circle cx="60" cy="60" r="22" fill="none" stroke="rgba(56,189,248,0.18)" strokeWidth="1" />
                  <line x1="60" y1="6" x2="60" y2="114" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  <line x1="6" y1="60" x2="114" y2="60" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

                  {Array.from({ length: TOTAL_DAYS_DEC }, (_, i) => {
                    const day = i + 1;
                    const a = (((day / TOTAL_DAYS_DEC) * 360 - 90) * Math.PI) / 180;
                    const x1 = 60 + 49 * Math.cos(a);
                    const y1 = 60 + 49 * Math.sin(a);
                    const x2 = 60 + 53 * Math.cos(a);
                    const y2 = 60 + 53 * Math.sin(a);
                    const passed = day <= WORKING_DAY_DEC;
                    return (
                      <line
                        key={day}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={passed ? '#38bdf8' : 'rgba(148,163,184,0.35)'}
                        strokeWidth={passed ? '2.2' : '1.2'}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  <path
                    d={`M 60 60 L 60 12 A 48 48 0 0 1 ${dotX.toFixed(2)} ${dotY.toFixed(2)} Z`}
                    fill="rgba(56, 189, 248, 0.28)"
                  />
                  <line x1="60" y1="60" x2={dotX} y2={dotY} stroke="#38bdf8" strokeWidth="2" />
                  <circle cx={dotX} cy={dotY} r="4" fill="#38bdf8" />
                  <circle cx="60" cy="60" r="16" fill="#070c1c" stroke="rgba(56,189,248,0.45)" strokeWidth="1.2" />
                  <text x="60" y="59" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">
                    DEC 2
                  </text>
                  <text x="60" y="68" textAnchor="middle" fill="#7dd3fc" fontSize="6.5" fontWeight="600">
                    DAY 02
                  </text>
                </svg>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-indigo-600 dark:text-sky-300">
                  <Radar className="w-3.5 h-3.5 shrink-0" />
                  <span>December Cycle Radar</span>
                </div>
                <div className="text-[14px] font-extrabold text-slate-900 dark:text-white leading-tight">
                  Working Day: 2nd December
                </div>
                <div className="text-[10.5px] text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-[#b45309] dark:text-[#f4c84a] tabular-nums">{DAYS_REMAINING_DEC} days left</span> until Dec 31 close
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden mt-1">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#4f46e5]"
                    style={{ width: `${Math.round((WORKING_DAY_DEC / TOTAL_DAYS_DEC) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Key Showroom Metrics Strip */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white dark:bg-white/[0.035] border border-slate-200/90 dark:border-white/10 p-2.5 shadow-xs dark:shadow-none">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Catalog</div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">{products.length} items</div>
                <div className="text-[9.5px] text-indigo-600 dark:text-sky-300 truncate">
                  {products.length === 0 ? 'No showrooms yet' : `${categories.length} Categories`}
                </div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-white/[0.035] border border-slate-200/90 dark:border-white/10 p-2.5 shadow-xs dark:shadow-none">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Live Viewers</div>
                <div className="text-base font-extrabold text-[#b45309] dark:text-[#f4c84a] tabular-nums mt-0.5">
                  {totalViewers.toLocaleString()}
                </div>
                <div className="text-[9.5px] text-emerald-600 dark:text-emerald-400">
                  {products.length === 0 ? '0 active now' : '38 active now'}
                </div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-white/[0.035] border border-slate-200/90 dark:border-white/10 p-2.5 shadow-xs dark:shadow-none">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Avg OS + 3D</div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">{avgExperienceMin}m</div>
                <div className="text-[9.5px] text-indigo-600 dark:text-indigo-300">
                  {products.length === 0 ? 'Ready to launch' : '+22% vs Nov'}
                </div>
              </div>
            </div>

            {/* Sleek Sticky Category Filter Strip */}
            <div className="sticky top-0 z-20 -mx-3.5 px-3.5 py-2 bg-[#f5f8fe]/90 dark:bg-[#050814]/85 backdrop-blur-md border-b border-slate-200/70 dark:border-white/[0.05] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {['All', ...categories].map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#3b82f6] to-[#6366f1] text-white shadow-[0_4px_14px_rgba(59,130,246,0.35)]'
                        : 'bg-white dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/12 border border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Luxury 2-Column Product Cards Grid (2 cards per row + final Add Another Item card) */}
            <div className="grid grid-cols-2 gap-2.5">
              {filteredProducts.map((product) => {
                const CatIcon = categoryIcon(product.category || 'Phones');
                const productViewers = product.viewerCount ?? 1284;
                const showroomLink = getProductLink(product.id);
                const isCopied = copiedId === product.id;
                const isLinkShown = generatedLinkId === product.id;
                const showPhoto = Boolean(product.imageUrl) && !failedImages[product.id];

                return (
                  <div
                    key={product.id}
                    className="group rounded-[20px] bg-white dark:bg-gradient-to-b dark:from-[#0f162c] dark:to-[#080d1c] border border-slate-200/90 dark:border-white/12 overflow-hidden flex flex-col justify-between shadow-[0_10px_26px_rgba(15,23,42,0.07)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-all hover:border-indigo-400/60 dark:hover:border-sky-400/40"
                  >
                    {/* Top Display Media (Studio-Framed Product Photo) */}
                    <div className="p-1.5 pb-0 dark:p-0">
                      <div
                        onClick={() => onSelectProductForBuyerView(product)}
                        className="relative aspect-[4/3] w-full opti-media-stage rounded-[14px] dark:rounded-none overflow-hidden cursor-pointer"
                      >
                        {showPhoto ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [product.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover object-center opti-dark-card-img transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center"
                            style={{
                              background: `radial-gradient(circle at 50% 35%, ${product.chassisColor}55, #0f172a 82%)`,
                            }}
                          >
                            <CatIcon className="w-10 h-10 text-white/85" />
                          </div>
                        )}

                        {/* Subtle Bottom Vignette Scrim */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 dark:from-[#080d1c] via-transparent to-black/25 dark:to-black/35 pointer-events-none" />

                        {/* Minimal Condition Micro-Tag Top-Left */}
                        {product.condition && (
                          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/65 backdrop-blur-md text-[8.5px] font-semibold text-slate-100 border border-white/15">
                            {product.condition === 'Brand New' ? 'New' : 'Used'}
                          </span>
                        )}

                        {/* Clickable Viewer Count Pill Top-Right */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewerDrawerProductId(product.id);
                          }}
                          title="Inspect Viewer Profiles"
                          className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/65 hover:bg-indigo-600/85 backdrop-blur-md border border-white/15 text-[9.5px] font-bold text-white flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3 h-3 text-sky-300" />
                          <span className="tabular-nums">{productViewers.toLocaleString()}</span>
                        </button>
                      </div>
                    </div>

                    {/* Clean Card Content */}
                    <div className="p-2.5 pt-2 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-[9.5px] font-semibold tracking-wide uppercase text-indigo-600 dark:text-sky-300/90 truncate">
                          {product.brand} · {product.category || 'Phones'}
                        </div>
                        <h3 className="text-[12px] font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 min-h-[32px] mt-0.5">
                          {product.name}
                        </h3>
                        <div className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {product.storage}
                        </div>
                        <div className="text-[12.5px] font-extrabold text-[#b45309] dark:text-[#f4c84a] tabular-nums mt-1">
                          {formatUgx(product.priceUgx)}
                        </div>
                      </div>

                      {/* Inline Smooth Generated Link Preview Chip */}
                      {isLinkShown && (
                        <div className="rounded-lg bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-400/25 px-2 py-1 flex items-center justify-between gap-1">
                          <span className="text-[8.5px] font-mono-tech text-sky-800 dark:text-sky-200 truncate">
                            {showroomLink.replace(/^https?:\/\//, '')}
                          </span>
                          <Copy className="w-2.5 h-2.5 text-sky-600 dark:text-sky-300 shrink-0" />
                        </div>
                      )}

                      {/* Smooth Luxury Card Action Row */}
                      <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-white/[0.07]">
                        <button
                          type="button"
                          onClick={() => handleGenerateAndCopyLink(product)}
                          className={`w-full py-1.5 px-2 rounded-xl text-[10px] font-semibold flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                            isCopied
                              ? 'bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-400/50 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-50 hover:bg-slate-100 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-100'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              <span>Link Copied</span>
                            </>
                          ) : (
                            <>
                              <Link2 className="w-3 h-3 text-indigo-600 dark:text-sky-400 shrink-0" />
                              <span>Generate Link</span>
                            </>
                          )}
                        </button>

                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewerDrawerProductId(product.id)}
                            title="Viewer Profiles"
                            className="py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-white/[0.05] dark:hover:bg-white/[0.12] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors"
                          >
                            <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-sky-300" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectProductForBuyerView(product)}
                            className="col-span-2 py-1.5 px-2 rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#2563eb] text-[10px] font-semibold text-white flex items-center justify-center gap-1 hover:brightness-110 transition-all whitespace-nowrap"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span>Open 3D</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Final Empty-Slot Card: Add Another Item (Crisp White Panel when user has no showroom products yet) */}
              <button
                type="button"
                onClick={() => handleSwitchTab('add')}
                className={
                  products.length === 0
                    ? 'col-span-2 group rounded-[22px] min-h-[260px] border-2 border-dashed border-indigo-400/70 bg-white hover:border-indigo-500 hover:bg-slate-50/95 p-6 flex flex-col items-center justify-center text-center gap-3 transition-all shadow-[0_14px_34px_rgba(15,23,42,0.14)]'
                    : 'group rounded-[20px] min-h-[246px] border border-dashed border-indigo-400/50 dark:border-sky-400/35 bg-white/80 dark:bg-gradient-to-b dark:from-white/[0.02] dark:to-sky-500/[0.04] hover:border-indigo-500 dark:hover:border-sky-400/75 hover:bg-indigo-50/50 dark:hover:bg-sky-500/[0.09] p-4 flex flex-col items-center justify-center text-center gap-2.5 transition-all'
                }
              >
                <div
                  className={
                    products.length === 0
                      ? 'w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 group-hover:scale-105 group-hover:bg-indigo-100 flex items-center justify-center transition-all shadow-sm'
                      : 'w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-sky-500/15 border border-indigo-200 dark:border-sky-400/35 group-hover:scale-105 group-hover:bg-indigo-100 dark:group-hover:bg-sky-500/25 flex items-center justify-center transition-all shadow-sm dark:shadow-[0_8px_24px_rgba(56,189,248,0.2)]'
                  }
                >
                  <Plus className={products.length === 0 ? 'w-7 h-7 text-indigo-600' : 'w-6 h-6 text-indigo-600 dark:text-sky-300'} />
                </div>
                <div className="space-y-1 max-w-[260px]">
                  <div className={products.length === 0 ? 'text-[14px] font-bold text-slate-900' : 'text-[12.5px] font-bold text-slate-900 dark:text-white'}>
                    Add Another Item
                  </div>
                  <div className={products.length === 0 ? 'text-[11px] text-slate-600 leading-relaxed' : 'text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed'}>
                    {products.length === 0
                      ? 'No 3D showroom product posted yet. Launch your first Phone, Laptop, or Car 3D showroom.'
                      : 'Launch a new Phone, Laptop, or Car 3D showroom'}
                  </div>
                </div>
                <span
                  className={
                    products.length === 0
                      ? 'px-3.5 py-1.5 rounded-full bg-indigo-600 text-white text-[10.5px] font-bold shadow-sm'
                      : 'px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-white/[0.07] border border-indigo-200 dark:border-white/10 text-[9.5px] font-semibold text-indigo-700 dark:text-sky-300'
                  }
                >
                  + Create Listing
                </span>
              </button>
            </div>

            {/* Compact Get Premium & Save Better Prompt */}
            <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-white to-indigo-50 dark:from-[#1a153a] dark:to-[#0e1836] border border-amber-400/50 dark:border-[#f4c84a]/35 p-3 flex items-center justify-between gap-2 shadow-xs dark:shadow-none">
              <div className="flex items-center gap-2 min-w-0">
                <Crown className="w-4.5 h-4.5 text-[#b45309] dark:text-[#f4c84a] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Get Premium & Save 29%</div>
                  <div className="text-[10px] text-amber-800 dark:text-amber-200/80 truncate">Unlock Unlimited 3D Showrooms</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleSwitchTab('plans')}
                className="px-3 py-1.5 rounded-xl bg-[#f4c84a] text-slate-950 text-[11px] font-bold whitespace-nowrap shrink-0"
              >
                View Plans
              </button>
            </div>
          </>
        )}

        {tab === 'analytics' && (
          <>
            {/* Graphical Time Spent: Product 3D Navigation vs Virtual Phone OS */}
            <div className="rounded-2xl bg-white dark:bg-[#0c1225] border border-slate-200/90 dark:border-white/12 p-3.5 space-y-3 shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-sky-400" />
                    <span>Time Spent in Virtual Experience</span>
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Buyer time across 3D navigation & virtual OS sessions
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">15.2m avg</span>
              </div>

              <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-900">
                <div className="bg-[#3b82f6] h-full" style={{ width: '44%' }} title="Virtual OS" />
                <div className="bg-[#8b5cf6] h-full" style={{ width: '28%' }} title="3D Product Scan" />
                <div className="bg-[#f4c84a] h-full" style={{ width: '17%' }} title="Gear Customizer" />
                <div className="bg-[#10b981] h-full" style={{ width: '11%' }} title="Seller Location" />
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                {[
                  { label: 'Virtual OS & Cockpits', time: '6m 42s (44%)', color: 'bg-[#3b82f6]' },
                  { label: '3D Scan & 360° Inspect', time: '4m 18s (28%)', color: 'bg-[#8b5cf6]' },
                  { label: 'Covers & Trim Studio', time: '2m 36s (17%)', color: 'bg-[#f4c84a]' },
                  { label: 'Seller & Store Map', time: '1m 42s (11%)', color: 'bg-[#10b981]' },
                ].map((seg) => (
                  <div key={seg.label} className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${seg.color} shrink-0`} />
                    <div className="min-w-0">
                      <div className="text-slate-800 dark:text-slate-200 truncate">{seg.label}</div>
                      <div className="text-slate-500 dark:text-slate-400 font-semibold tabular-nums">{seg.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive 7-Day Graphical Engagement Chart */}
            <div className="rounded-2xl bg-white dark:bg-[#0c1225] border border-slate-200/90 dark:border-white/12 p-3.5 space-y-2.5 shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>7-Day Navigation & OS Graph</span>
                </div>
                <span className="text-[10.5px] font-semibold text-indigo-600 dark:text-sky-300 tabular-nums">
                  {selectedDayData.day}: {(selectedDayData.osMin + selectedDayData.scanMin).toFixed(1)}m · {selectedDayData.visits} visits
                </span>
              </div>

              <div className="h-36 pt-3 pb-1 px-1 rounded-xl bg-slate-50 dark:bg-[#070b18] border border-slate-200/80 dark:border-white/8 flex items-end justify-between gap-2">
                {WEEKLY_NAV_SERIES.map((d, idx) => {
                  const totalMin = d.osMin + d.scanMin;
                  const heightPct = Math.min(100, Math.round((totalMin / 15) * 100));
                  const osShare = Math.round((d.osMin / totalMin) * 100);
                  const active = idx === selectedChartDayIdx;
                  return (
                    <button
                      key={d.day}
                      type="button"
                      onClick={() => setSelectedChartDayIdx(idx)}
                      className="flex-1 h-full flex flex-col items-center justify-end gap-1 group"
                    >
                      <div className="text-[8.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {totalMin.toFixed(1)}m
                      </div>
                      <div
                        className={`w-full max-w-[26px] rounded-t-lg overflow-hidden flex flex-col justify-end transition-all ${
                          active ? 'ring-2 ring-indigo-500 dark:ring-sky-400' : 'opacity-85 group-hover:opacity-100'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      >
                        <div className="w-full bg-[#8b5cf6]" style={{ height: `${100 - osShare}%` }} />
                        <div className="w-full bg-[#3b82f6]" style={{ height: `${osShare}%` }} />
                      </div>
                      <span
                        className={`text-[9.5px] font-semibold ${
                          active ? 'text-indigo-600 dark:text-sky-300' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {d.day}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-center gap-4 text-[10px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-[#3b82f6]" /> Virtual OS
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-[#8b5cf6]" /> 3D Product Scan
                </span>
              </div>
            </div>

            {/* Showroom Usage Monitor */}
            <div className="rounded-2xl bg-white dark:bg-[#0c1225] border border-slate-200/90 dark:border-white/12 p-3.5 space-y-2.5 shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Showroom Usage Monitor</span>
                </h3>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Live Telemetry</span>
              </div>

              {[
                { name: '3D Flagship & Car Showrooms', usage: 88, detail: '5,410 orbits · 21 active', color: 'from-sky-400 to-blue-600' },
                { name: 'Virtual One UI / iOS / Cockpits', usage: 92, detail: '2,180 sessions · 14 active', color: 'from-indigo-400 to-violet-600' },
                { name: 'AR Table & Driveway Placement', usage: 58, detail: '740 AR launches · 4 active', color: 'from-amber-400 to-orange-500' },
                { name: 'Custom Covers, Wraps & Gear', usage: 74, detail: '1,290 previews · 3 active', color: 'from-emerald-400 to-teal-600' },
              ].map((room) => (
                <div key={room.name} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{room.name}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">{room.detail}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-white/8 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${room.color}`}
                      style={{ width: `${room.usage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'add' && (
          <AddProductWizard
            categories={categories}
            onAddCategory={onAddCategory}
            onPublishProduct={(newProd) => {
              const ownerName =
                account.id === 'acc-optitech'
                  ? SELLER_INFO.name
                  : account.storeName && account.storeName !== 'Personal Buyer Account'
                  ? account.storeName
                  : account.name;
              const ownerPhone =
                account.id === 'acc-optitech' ? SELLER_INFO.phone : '+256 700 892 400';
              const stamped = normalizeShowroomProduct(
                {
                  ...newProd,
                  sellerName: ownerName,
                  sellerLocation: account.location || SELLER_INFO.address,
                  sellerPhone: ownerPhone,
                },
                {
                  name: ownerName,
                  location: account.location || SELLER_INFO.address,
                  phone: ownerPhone,
                }
              );
              onAddProduct(stamped);
              handleSwitchTab('control');
              setSelectedCategory('All');
              onShowToast(`Confirmed & live: ${stamped.name} in ${ownerName} showrooms`);
            }}
            onShowToast={onShowToast}
          />
        )}

        {tab === 'plans' && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-br from-amber-50 via-white to-indigo-50 dark:from-[#1f1742] dark:via-[#131c44] dark:to-[#0a1024] border border-amber-400/50 dark:border-[#f4c84a]/40 p-3.5 space-y-2 shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-[#b45309] dark:text-[#f4c84a]" />
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">Get Premium & Save Better</div>
                    <div className="text-[10.5px] text-amber-800 dark:text-amber-200/85">
                      Save up to 29% with annual beho Seller billing
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#070a16] border border-slate-200 dark:border-white/10 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`py-1.5 rounded-lg ${
                    billingCycle === 'annual' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Annual (Save 29%)
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`py-1.5 rounded-lg ${
                    billingCycle === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            {OPTISPACE_PLANS.map((plan) => {
              const isCurrent = account.planId === plan.id;
              const price = billingCycle === 'annual' ? plan.annualMonthlyUgx : plan.monthlyUgx;
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-3.5 border shadow-xs dark:shadow-none ${
                    plan.id === 'master-pro'
                      ? 'bg-indigo-50/70 dark:bg-[#10193c] border-indigo-400/70 dark:border-[#3b82f6]/60'
                      : 'bg-white dark:bg-[#0c1225] border-slate-200/90 dark:border-white/12'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>{plan.name}</span>
                        {plan.badge && <span className="text-[10px] text-[#b45309] dark:text-[#f4c84a]">· {plan.badge}</span>}
                      </div>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">{plan.tagline}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-extrabold text-[#b45309] dark:text-[#f4c84a] tabular-nums">
                        {price === 0 ? 'Free' : formatUgx(price)}
                      </div>
                      {price > 0 && <div className="text-[9.5px] text-slate-500 dark:text-slate-400">/month</div>}
                    </div>
                  </div>
                  <ul className="mt-2.5 space-y-1">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-1.5 text-[10.5px] text-slate-700 dark:text-slate-200">
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => onSelectPlan(plan.id)}
                    className={`mt-3 w-full py-2 rounded-xl text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-400/50 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-gradient-to-r from-[#4f46e5] to-[#2563eb] text-white hover:brightness-110'
                    }`}
                  >
                    {isCurrent ? 'Current Plan Active' : `Upgrade to ${plan.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2026 Floating Frosted Glass Navigation Dock */}
      <nav
        aria-label="Master Dashboard Navigation"
        className="absolute bottom-3 left-3.5 right-3.5 z-30 rounded-2xl bg-white/92 dark:bg-[#0a1024]/82 backdrop-blur-xl border border-slate-200/90 dark:border-white/15 p-1.5 shadow-[0_14px_34px_rgba(15,23,42,0.14)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.68)]"
      >
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'control' as const, label: 'Catalog', icon: Layers },
            { id: 'analytics' as const, label: 'Telemetry', icon: BarChart3 },
            { id: 'add' as const, label: 'Add Item', icon: Plus },
            { id: 'plans' as const, label: 'Plans', icon: Crown },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-b from-[#3b82f6]/95 to-[#4f46e5] text-white shadow-[0_4px_16px_rgba(59,130,246,0.4)]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Viewer Profiles Drawer Modal */}
      {drawerProduct && (
        <div className="absolute inset-0 z-40 bg-slate-900/45 dark:bg-black/82 backdrop-blur-xs flex flex-col justify-end p-3">
          <div className="w-full max-h-[84%] rounded-3xl bg-white dark:bg-[#0b1124] border border-slate-200 dark:border-white/15 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {selectedViewer ? selectedViewer.name : `Viewers · ${drawerProduct.name}`}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {selectedViewer
                    ? `${selectedViewer.handle} · ${selectedViewer.city}`
                    : `${(drawerProduct.viewerCount ?? 1284).toLocaleString()} total visits · Live profiles`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (selectedViewer) setSelectedViewer(null);
                  else setViewerDrawerProductId(null);
                }}
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-2">
              {selectedViewer ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{selectedViewer.name}</span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">{selectedViewer.intent}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-sky-400" />
                      <span>{selectedViewer.city} · Active {selectedViewer.lastSeen}</span>
                    </div>
                    <p className="text-[11px] text-slate-700 dark:text-slate-200 pt-1">{selectedViewer.actionNote}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400">3D Scan</div>
                      <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300 tabular-nums mt-0.5">
                        {selectedViewer.timeIn3DMin}m
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400">Virtual OS</div>
                      <div className="text-xs font-bold text-sky-600 dark:text-sky-300 tabular-nums mt-0.5">
                        {selectedViewer.timeInOSMin}m
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400">Customizer</div>
                      <div className="text-xs font-bold text-[#b45309] dark:text-[#f4c84a] tabular-nums mt-0.5">
                        {selectedViewer.timeInCustomizerMin}m
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onShowToast(`Sent showroom follow-up to ${selectedViewer.name}`);
                      setSelectedViewer(null);
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#2563eb] text-xs font-bold text-white"
                  >
                    Send Instant Offer to {selectedViewer.name.split(' ')[0]}
                  </button>
                </div>
              ) : (
                drawerViewers.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedViewer(v)}
                    className="w-full p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{v.name}</span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">· {v.intent}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{v.actionNote}</div>
                      <div className="flex items-center gap-2 text-[9.5px] text-indigo-600 dark:text-sky-300 mt-1 tabular-nums">
                        <span className="flex items-center gap-0.5">
                          <Clock className="w-3 h-3" />
                          {(v.timeIn3DMin + v.timeInOSMin + v.timeInCustomizerMin).toFixed(1)}m total
                        </span>
                        <span>· {v.city}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
