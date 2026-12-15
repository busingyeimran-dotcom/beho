import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  Bot,
  Box,
  Check,
  CreditCard,
  Edit3,
  Eye,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  Package,
  Phone,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Sun,
  Trash2,
  Truck,
} from 'lucide-react';
import imranAvatar from '../../assets/images/imran_avatar_1792162225536.jpg';
import { useAppTheme } from '../../utils/theme';
import { useAuth } from '../../auth/AuthContext';
import { navigateToPath } from '../../utils/seoRouting';
import type { Product } from '../data/mockData';
import {
  getUnifiedMarketplaceCatalog,
  type UnifiedMarketplaceItem,
} from '../data/searchCatalog';
import { UgandaFlagBadge } from './UgandaFlagBadge';
import type { AgentNavigationContext } from '../agent/agentConfig';
import { SELLER_IDS } from '../agent/knowledgeSources';

interface MarketplaceProfilePageProps {
  wishlistIds: string[];
  cartCount: number;
  onBack: () => void;
  onSelectProduct?: (product: UnifiedMarketplaceItem) => void;
  onOpen3dViewer: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onOpenCart: () => void;
  onOpenTracking: () => void;
  onOpenPayments: () => void;
  onOpenSellerModal: () => void;
  onOpenConcierge: () => void;
  onOpen3DShowroom?: () => void;
  onOpenAutomatedAgent?: (context: AgentNavigationContext) => void;
  onNavigateCategory: (cat: string) => void;
}

interface StoredProfile {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
}

const PROFILE_STORAGE_KEY = 'rukora_ug_profile_v1';

const DEFAULT_PROFILE: StoredProfile = {
  fullName: 'Imran Kallisa',
  email: 'busingyeimran@gmail.com',
  phone: '+256 700 892 400',
  city: 'Kololo, Kampala',
  address: 'Plot 18 Acacia Avenue, Kololo, Kampala, Uganda',
};

const RECENT_ORDERS = [
  {
    id: 'RUK-UG-8492',
    title: 'Samsung Galaxy S24 Ultra 5G',
    status: 'In Transit · Kampala Express',
    escrow: 'Stanbic Escrow Protected',
    amount: 'UGX 3,900,000',
    date: 'Today, 09:40 EAT',
    progress: 78,
  },
  {
    id: 'RUK-UG-8315',
    title: 'Luxury L-Shaped Italian Linen Sofa',
    status: 'Delivered & Verified',
    escrow: 'Escrow Released',
    amount: 'UGX 3,500,000',
    date: 'Dec 03, 2026',
    progress: 100,
  },
] as const;

export const MarketplaceProfilePage: React.FC<MarketplaceProfilePageProps> = ({
  wishlistIds,
  cartCount,
  onBack,
  onSelectProduct,
  onOpen3dViewer,
  onAddToCart,
  onToggleWishlist,
  onOpenCart,
  onOpenTracking,
  onOpenPayments,
  onOpenSellerModal,
  onOpenConcierge,
  onOpen3DShowroom,
  onOpenAutomatedAgent,
  onNavigateCategory,
}) => {
  const { theme, setTheme } = useAppTheme();
  const { user, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'wishlist' | 'orders' | 'settings'>('overview');
  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState<StoredProfile>(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_PROFILE;
  });

  useEffect(() => {
    if (!user) return;
    const synced: StoredProfile = {
      fullName: user.fullName || DEFAULT_PROFILE.fullName,
      email: user.email || DEFAULT_PROFILE.email,
      phone: user.phone || DEFAULT_PROFILE.phone,
      city: user.city || DEFAULT_PROFILE.city,
      address: user.address || DEFAULT_PROFILE.address,
    };
    setProfile(synced);
    setDraft(synced);
  }, [user]);

  const [draft, setDraft] = useState<StoredProfile>(profile);
  const [prefs, setPrefs] = useState({
    orderAlerts: true,
    escrowSms: true,
    vipDrops: true,
    twoFactor: true,
  });

  const savedProducts = useMemo(() => {
    const catalog = getUnifiedMarketplaceCatalog();
    return catalog.filter((item) => wishlistIds.includes(item.id));
  }, [wishlistIds]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: StoredProfile = {
      fullName: draft.fullName.trim() || DEFAULT_PROFILE.fullName,
      email: draft.email.trim() || DEFAULT_PROFILE.email,
      phone: draft.phone.trim() || DEFAULT_PROFILE.phone,
      city: draft.city.trim() || DEFAULT_PROFILE.city,
      address: draft.address.trim() || DEFAULT_PROFILE.address,
    };
    setProfile(cleaned);
    if (user) {
      try {
        await updateProfile({
          fullName: cleaned.fullName,
          phone: cleaned.phone,
          city: cleaned.city,
          address: cleaned.address,
        });
      } catch {
        // Fallback to local state if network fails
      }
    }
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cleaned));
    } catch {
      // Ignore quota errors
    }
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-[#f1f3f7] pb-20 lg:pb-10">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#fcfaf5]/95 dark:bg-[#080b12]/96 border-b border-stone-200/90 dark:border-white/[0.08] px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="h-9 px-3 rounded-full bg-white dark:bg-white/[0.06] hover:bg-amber-50 dark:hover:bg-white/[0.12] border border-stone-200/90 dark:border-white/12 text-xs font-semibold text-stone-800 dark:text-white flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span>Back to Marketplace</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-white font-['Outfit']">
            <span>My beho Account</span>
            <UgandaFlagBadge sizeClass="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            className="h-8 px-3 rounded-full bg-white dark:bg-white/[0.06] border border-stone-200/90 dark:border-white/12 text-xs font-semibold text-stone-800 dark:text-neutral-200 flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Cart ({cartCount})</span>
          </button>
          <button
            type="button"
            onClick={onOpenSellerModal}
            className="h-8 px-3.5 rounded-full gold-gradient-btn text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Store className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Seller Studio</span>
          </button>
          {user ? (
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigateToPath('/login');
              }}
              className="h-8 px-3 rounded-full bg-white dark:bg-white/[0.06] hover:bg-red-50 dark:hover:bg-red-500/15 border border-stone-200/90 dark:border-white/12 text-xs font-semibold text-stone-700 dark:text-neutral-200 hover:text-red-600 dark:hover:text-red-300 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateToPath('/login')}
              className="h-8 px-3 rounded-full bg-white dark:bg-white/[0.06] border border-stone-200/90 dark:border-white/12 text-xs font-semibold text-stone-800 dark:text-neutral-200 flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 sm:px-6 pt-5 space-y-4">
        {/* Identity Hero Card */}
        <section className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#1f1912] via-[#17130e] to-[#110e0a] dark:from-[#121726] dark:via-[#0d111c] dark:to-[#090c14] border border-amber-500/35 dark:border-amber-400/25 p-5 sm:p-6 text-white shadow-[0_18px_42px_-16px_rgba(32,22,8,0.28)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden ring-2 ring-amber-400/80 shadow-lg shrink-0">
                <img
                  src={imranAvatar}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#17130e] flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </span>
              </div>

              <div className="text-left min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight font-['Outfit'] truncate">
                    {profile.fullName}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/45 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                    <Sparkles className="w-2.5 h-2.5" />
                    Premium Member
                  </span>
                </div>

                <p className="text-xs text-stone-300 mt-1 truncate">{profile.email}</p>

                <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-stone-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    {profile.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3 h-3 text-amber-400" />
                    {profile.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold">
                    <UgandaFlagBadge sizeClass="w-3.5 h-3.5" />
                    <span>Uganda · UGX</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDraft(profile);
                  setIsEditing((prev) => !prev);
                }}
                className="h-9 px-3.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-amber-300" />
                <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
              </button>
            </div>
          </div>

          {/* Inline Edit Profile Form */}
          {isEditing && (
            <form
              onSubmit={handleSaveProfile}
              className="mt-4 pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left"
            >
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Full Name
                </span>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  className="mt-1 w-full h-9 px-3 rounded-xl bg-black/45 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Phone Number
                </span>
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="mt-1 w-full h-9 px-3 rounded-xl bg-black/45 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Email
                </span>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="mt-1 w-full h-9 px-3 rounded-xl bg-black/45 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Delivery Location
                </span>
                <input
                  type="text"
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="mt-1 w-full h-9 px-3 rounded-xl bg-black/45 border border-white/20 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </label>
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="submit"
                  className="h-9 px-5 rounded-full gold-gradient-btn text-xs font-extrabold cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          )}
        </section>

        {/* 4 Account KPI Tiles */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-3.5 text-left shadow-xs">
            <div className="flex items-center justify-between text-stone-500 dark:text-neutral-400">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider">Orders</span>
              <Package className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="mt-1.5 text-lg font-extrabold text-stone-900 dark:text-white tabular-nums">
              {RECENT_ORDERS.length} Active
            </div>
            <div className="text-[10.5px] text-emerald-600 dark:text-emerald-400 font-medium">
              1 out for Kampala delivery
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-3.5 text-left shadow-xs">
            <div className="flex items-center justify-between text-stone-500 dark:text-neutral-400">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider">Saved Items</span>
              <Heart className="w-4 h-4 text-rose-500" />
            </div>
            <div className="mt-1.5 text-lg font-extrabold text-stone-900 dark:text-white tabular-nums">
              {savedProducts.length}
            </div>
            <div className="text-[10.5px] text-stone-500 dark:text-neutral-400">
              Synced across 3D categories
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-3.5 text-left shadow-xs">
            <div className="flex items-center justify-between text-stone-500 dark:text-neutral-400">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider">Escrow Shield</span>
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="mt-1.5 text-lg font-extrabold text-amber-700 dark:text-amber-400 tabular-nums">
              UGX 3.9M
            </div>
            <div className="text-[10.5px] text-stone-500 dark:text-neutral-400">
              Stanbic Bank Uganda verified
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-3.5 text-left shadow-xs">
            <div className="flex items-center justify-between text-stone-500 dark:text-neutral-400">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider">Trust Score</span>
              <BadgeCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            </div>
            <div className="mt-1.5 text-lg font-extrabold text-stone-900 dark:text-white tabular-nums">
              99.4%
            </div>
            <div className="text-[10.5px] text-stone-500 dark:text-neutral-400">
              KYC &amp; Mobile Money verified
            </div>
          </div>
        </section>

        {/* Horizontal Tab Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'overview', label: 'Overview', icon: ShoppingBag },
              { id: 'wishlist', label: `Saved (${savedProducts.length})`, icon: Heart },
              { id: 'orders', label: 'Orders & Escrow', icon: Truck },
              { id: 'settings', label: 'Preferences & Theme', icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-9 px-4 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border transition-all ${
                  active
                    ? 'gold-gradient-btn border-amber-500 shadow-xs'
                    : 'bg-white dark:bg-[#0e121d] text-stone-700 dark:text-neutral-300 border-stone-200/90 dark:border-white/10 hover:border-amber-500/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Panel Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-left">
            <div className="lg:col-span-2 space-y-3">
              <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                    Active &amp; Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={onOpenTracking}
                    className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    Live GPS Track
                  </button>
                </div>

                <div className="space-y-2.5">
                  {RECENT_ORDERS.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl bg-[#faf8f3] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/10 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-stone-900 dark:text-white">
                            {order.title}
                          </div>
                          <div className="text-[10.5px] text-stone-500 dark:text-neutral-400 mt-0.5">
                            {order.id} · {order.date}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-400 tabular-nums">
                            {order.amount}
                          </div>
                          <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                            {order.status}
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-stone-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500"
                          style={{ width: `${order.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-4">
                <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] mb-2">
                  Primary Delivery Address
                </h2>
                <div className="flex items-start gap-2.5 text-xs text-stone-600 dark:text-neutral-300">
                  <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-stone-900 dark:text-white">{profile.city}</p>
                    <p className="mt-0.5">{profile.address}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Workspace Shortcuts */}
            <div className="space-y-2.5">
              <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-4 space-y-2">
                <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] mb-1">
                  Quick Actions
                </h2>

                {onOpenAutomatedAgent && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAutomatedAgent({
                        sellerId: SELLER_IDS.CURRENT_USER,
                        sellerName: `${profile.fullName}'s Store`,
                        showroomContext: 'profile_seller',
                        initialMode: 'seller_manage',
                      })
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-900 dark:bg-sky-500/15 hover:bg-slate-800 dark:hover:bg-sky-500/25 border border-slate-900 dark:border-sky-400/35 text-white dark:text-sky-200 text-xs font-bold flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Bot className="w-4 h-4 text-sky-400 dark:text-sky-300" />
                      Automated Agent
                    </span>
                    <span className="text-[11px] font-medium opacity-80">Manage &amp; Chat →</span>
                  </button>
                )}

                {onOpen3DShowroom && (
                  <button
                    type="button"
                    onClick={onOpen3DShowroom}
                    className="w-full h-10 px-3.5 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0284c7] text-white text-xs font-bold flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Box className="w-4 h-4" />
                      beho 3D Showroom
                    </span>
                    <span>→</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onBack();
                    onNavigateCategory('Automotive');
                  }}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-white/[0.04] hover:bg-amber-50 dark:hover:bg-white/[0.08] border border-stone-200/80 dark:border-white/10 text-xs font-semibold text-stone-800 dark:text-white flex items-center justify-between cursor-pointer"
                >
                  <span>Automotive 3D Showcase</span>
                  <span className="text-amber-600 dark:text-amber-400">→</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenConcierge}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-white/[0.04] hover:bg-amber-50 dark:hover:bg-white/[0.08] border border-stone-200/80 dark:border-white/10 text-xs font-semibold text-stone-800 dark:text-white flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Deal Concierge Chat
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">→</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenPayments}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-white/[0.04] hover:bg-amber-50 dark:hover:bg-white/[0.08] border border-stone-200/80 dark:border-white/10 text-xs font-semibold text-stone-800 dark:text-white flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Escrow &amp; Mobile Money
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">→</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-4 text-left">
            <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] mb-3">
              Saved 3D Listings ({savedProducts.length})
            </h2>
            {savedProducts.length === 0 ? (
              <div className="py-8 text-center text-xs text-stone-500 dark:text-neutral-400">
                No saved items yet. Tap the heart icon on any marketplace listing to save it here.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {savedProducts.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => (onSelectProduct ? onSelectProduct(item) : onOpen3dViewer(item))}
                    className="rounded-xl bg-[#faf8f3] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/10 hover:border-amber-500/60 p-2.5 flex items-center gap-3 cursor-pointer transition-colors"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="w-16 h-16 rounded-lg object-cover shrink-0 mkt-media-stage"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-stone-900 dark:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-neutral-400 truncate">
                        {item.department}
                      </div>
                      <div className="text-xs font-bold text-amber-700 dark:text-amber-400 mt-0.5">
                        {item.price}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onSelectProduct) onSelectProduct(item);
                            else onOpen3dViewer(item);
                          }}
                          className="h-6 px-2 rounded-full bg-white dark:bg-white/10 border border-stone-200 dark:border-white/15 text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                          3D
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(item);
                          }}
                          className="h-6 px-2 rounded-full gold-gradient-btn text-[10px] font-bold cursor-pointer"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist(item);
                          }}
                          aria-label="Remove from wishlist"
                          className="ml-auto p-1 text-stone-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-4 text-left space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                Stanbic Escrow &amp; Payment Protection
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenTracking}
                  className="h-8 px-3 rounded-full bg-stone-100 dark:bg-white/10 text-xs font-semibold cursor-pointer"
                >
                  Track Shipment
                </button>
                <button
                  type="button"
                  onClick={onOpenPayments}
                  className="h-8 px-3 rounded-full gold-gradient-btn text-xs font-bold cursor-pointer"
                >
                  Payment Methods
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {RECENT_ORDERS.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl bg-[#faf8f3] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/10 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      {order.id}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {order.escrow}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-stone-900 dark:text-white mt-1">
                    {order.title}
                  </div>
                  <div className="text-sm font-extrabold text-amber-700 dark:text-amber-300 mt-1 tabular-nums">
                    {order.amount}
                  </div>
                  <div className="text-[10.5px] text-stone-500 dark:text-neutral-400 mt-1">
                    {order.status} · {order.date}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            {/* Theme Appearance Card */}
            <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-4 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                  Marketplace Appearance
                </h2>
                <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
                  Switch smoothly between Light Ivory and Dark Obsidian themes.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    theme === 'light'
                      ? 'bg-amber-50 border-amber-500 text-amber-900 ring-2 ring-amber-400/35'
                      : 'bg-[#faf8f3] dark:bg-white/[0.04] border-stone-200 dark:border-white/10 text-stone-700 dark:text-neutral-300'
                  }`}
                >
                  <Sun className="w-4 h-4 text-amber-600" />
                  <span>Light Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    theme === 'dark'
                      ? 'bg-[#141a2e] border-amber-400 text-amber-300 ring-2 ring-amber-400/30'
                      : 'bg-[#faf8f3] dark:bg-white/[0.04] border-stone-200 dark:border-white/10 text-stone-700 dark:text-neutral-300'
                  }`}
                >
                  <Moon className="w-4 h-4 text-amber-400" />
                  <span>Dark Mode</span>
                </button>
              </div>

              <div className="pt-2 border-t border-stone-200/80 dark:border-white/10 flex items-center justify-between text-xs">
                <span className="text-stone-600 dark:text-neutral-300 font-medium">Active Region</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-stone-900 dark:text-white">
                  <UgandaFlagBadge sizeClass="w-4 h-4" />
                  Uganda (UG · UGX)
                </span>
              </div>
            </div>

            {/* Notification & Security Toggles */}
            <div className="rounded-2xl bg-white dark:bg-[#0e121d] border border-stone-200/90 dark:border-white/10 p-4 space-y-2.5">
              <div className="flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                  Alerts &amp; Security
                </h2>
              </div>

              {(
                [
                  { key: 'orderAlerts', label: 'Live Kampala Delivery Alerts' },
                  { key: 'escrowSms', label: 'Stanbic Escrow SMS Confirmations' },
                  { key: 'vipDrops', label: 'Verified 3D Luxury Drops' },
                  { key: 'twoFactor', label: 'Two-Factor Escrow Sign-In' },
                ] as const
              ).map((item) => {
                const enabled = prefs[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, [item.key]: !p[item.key] }))}
                    className="w-full py-2 px-3 rounded-xl bg-[#faf8f3] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/10 flex items-center justify-between text-xs cursor-pointer"
                  >
                    <span className="font-medium text-stone-800 dark:text-neutral-200">
                      {item.label}
                    </span>
                    <span
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                        enabled
                          ? 'bg-amber-500 justify-end'
                          : 'bg-stone-300 dark:bg-white/15 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
