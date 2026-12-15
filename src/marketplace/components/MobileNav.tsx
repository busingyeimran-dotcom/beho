import React, { useEffect } from 'react';
import {
  Home,
  Car,
  Compass,
  MessageCircle,
  Plus,
  X,
  Store,
  Box,
  BookOpen,
  Briefcase,
  Laptop,
  Shirt,
  Armchair,
  Sparkles,
  Bike,
  Wine,
  Hammer,
  Building2,
  ArrowRight,
  Truck,
  CreditCard,
  ChevronRight,
  LogIn,
} from 'lucide-react';
import { BehoBrandLockup } from '../../components/BehoBrand';
import { useAuth } from '../../auth/AuthContext';
import { ROLE_DESTINATIONS, ROLE_LABELS } from '../../auth/apiClient';
import { navigateToPath } from '../../utils/seoRouting';

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  selectedCategory: string | null;
  onSelectTab: (tab: string) => void;
  onSelectCategory: (cat: string | null) => void;
  onOpenMessenger: () => void;
  onOpenStoreModal: () => void;
  onOpenTrackingModal: () => void;
  onOpenPaymentModal: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  selectedCategory,
  onSelectTab,
  onSelectCategory,
  onOpenMessenger,
  onOpenStoreModal,
  onOpenTrackingModal,
  onOpenPaymentModal,
}) => {
  const { user } = useAuth();
  // Lock body scroll & support Escape key when drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const primaryLinks = [
    { id: 'Home', label: 'Home', icon: Home },
    { id: 'Marketplace', label: 'Marketplace', icon: Store },
    { id: '3D Showroom', label: '3D Showroom', icon: Box },
    { id: 'Catalogues', label: 'Catalogues', icon: BookOpen },
    { id: 'AI Agents', label: 'Messages', icon: MessageCircle },
    { id: 'For Sellers', label: 'Post an Item', icon: Briefcase },
  ];

  const categories = [
    { id: 'Automotive', label: 'Automotive Showroom', icon: Car, featured: true },
    { id: 'Real Estate', label: 'Real Estate', icon: Building2 },
    { id: 'Electronics', label: 'Electronics', icon: Laptop },
    { id: 'Fashion & Apparel', label: 'Fashion & Apparel', icon: Shirt },
    { id: 'Home & Living', label: 'Home & Living', icon: Armchair },
    { id: 'Beauty & Personal Care', label: 'Beauty & Care', icon: Sparkles },
    { id: 'Sports & Outdoors', label: 'Sports & Outdoors', icon: Bike },
    { id: 'Food & Beverages', label: 'Food & Beverages', icon: Wine },
    { id: 'Construction & Tools', label: 'Construction & Tools', icon: Hammer },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Scrim Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-stone-950/45 dark:bg-black/75 backdrop-blur-[2px]"
      />

      {/* GPU-accelerated Slide-over Sheet */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`absolute inset-y-0 left-0 w-[84vw] max-w-[320px] bg-[#fcfaf5] dark:bg-[#090c14] border-r border-stone-200/90 dark:border-white/10 shadow-2xl flex flex-col will-change-transform transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-stone-200/90 dark:border-white/[0.08] shrink-0">
          <BehoBrandLockup
            layout="horizontal"
            size="sm"
            showTagline={true}
            taglineText="The only app every business needs"
            framed={true}
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white active:scale-95 transition-transform cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5 overscroll-contain">
          {/* Account Summary Strip */}
          {user ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                if (user.role !== 'CUSTOMER') {
                  navigateToPath(ROLE_DESTINATIONS[user.role]);
                } else {
                  window.location.hash = '#profile';
                }
              }}
              className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-[#111522] border border-stone-200/90 dark:border-white/[0.07] shadow-2xs dark:shadow-none cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-[#0b0e15] ring-1 ring-amber-600/70 dark:ring-amber-400/70 shrink-0 flex items-center justify-center text-xs font-bold text-[#fbe59d]">
                {user.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="min-w-0 text-left flex-1">
                <div className="text-xs font-bold text-stone-900 dark:text-white truncate">
                  {user.fullName}
                </div>
                <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium truncate">
                  {ROLE_LABELS[user.role]} · {user.city || 'Kampala'}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-stone-400 dark:text-neutral-500 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                navigateToPath('/login');
              }}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-[#111522] border border-stone-200/90 dark:border-white/[0.07] shadow-2xs dark:shadow-none cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/35 shrink-0 flex items-center justify-center">
                  <LogIn className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                </div>
                <div className="min-w-0 text-left">
                  <div className="text-xs font-bold text-stone-900 dark:text-white truncate">
                    Sign in to BEHO Global
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-neutral-400 truncate">
                    Marketplace, 3D showrooms & account
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-stone-400 dark:text-neutral-500 shrink-0" />
            </button>
          )}

          {/* Primary Navigation */}
          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
              Navigate
            </div>
            <div className="flex flex-col gap-1">
              {primaryLinks.map((item) => {
                const Icon = item.icon;
                const isActive = !selectedCategory && activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'AI Agents') {
                        onOpenMessenger();
                      } else if (item.id === 'For Sellers') {
                        onOpenStoreModal();
                      } else {
                        onSelectCategory(null);
                        onSelectTab(item.id);
                      }
                      onClose();
                    }}
                    className={`min-h-[44px] px-3 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer active:scale-[0.98] ${
                      isActive
                        ? 'bg-amber-100/90 dark:bg-[#231b0e] text-amber-900 dark:text-amber-300 border border-amber-500/45 dark:border-amber-500/40 font-semibold'
                        : 'text-stone-700 dark:text-neutral-200 hover:bg-stone-200/60 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-neutral-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-stone-400 dark:text-neutral-500 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categories */}
          <div className="pt-3 border-t border-stone-200/90 dark:border-white/[0.07]">
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
              Departments
            </div>
            <div className="flex flex-col gap-1">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onClose();
                    }}
                    className={`min-h-[44px] px-3 rounded-xl flex items-center justify-between text-sm transition-colors cursor-pointer active:scale-[0.98] ${
                      isSelected
                        ? 'bg-amber-100/90 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/40 dark:border-amber-500/35 font-semibold'
                        : cat.featured
                        ? 'text-stone-900 dark:text-white bg-white dark:bg-white/[0.03] border border-stone-200/80 dark:border-transparent hover:bg-stone-100 dark:hover:bg-white/[0.06] font-medium'
                        : 'text-stone-700 dark:text-neutral-300 hover:bg-stone-200/60 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isSelected || cat.featured ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-neutral-400'}`} />
                      <span className="truncate">{cat.label}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-stone-400 dark:text-neutral-500 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Services */}
          <div className="pt-3 border-t border-stone-200/90 dark:border-white/[0.07]">
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
              Services
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onOpenTrackingModal();
                  onClose();
                }}
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-white/[0.04] hover:bg-stone-100 dark:hover:bg-white/[0.08] border border-stone-200/90 dark:border-white/[0.07] text-xs font-medium text-stone-800 dark:text-neutral-200 flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
              >
                <Truck className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                <span className="truncate">Track Order</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenPaymentModal();
                  onClose();
                }}
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-white/[0.04] hover:bg-stone-100 dark:hover:bg-white/[0.08] border border-stone-200/90 dark:border-white/[0.07] text-xs font-medium text-stone-800 dark:text-neutral-200 flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
              >
                <CreditCard className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                <span className="truncate">Escrow Pay</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-3 border-t border-stone-200/90 dark:border-white/[0.08] pb-safe shrink-0 bg-[#f4f0e8] dark:bg-[#070a11]">
          <button
            type="button"
            onClick={() => {
              onOpenStoreModal();
              onClose();
            }}
            className="w-full min-h-[44px] px-4 rounded-xl gold-gradient-btn font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Create Your 3D Store</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </div>
  );
};

export interface MobileBottomNavProps {
  currentView: 'home' | 'explore' | 'sell' | 'messenger' | 'showroom' | 'other';
  isDrawerOpen: boolean;
  onGoHome: () => void;
  onOpenExplore: () => void;
  onOpenSell: () => void;
  onOpenMessenger: () => void;
  onOpen3DShowroom?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  isDrawerOpen,
  onGoHome,
  onOpenExplore,
  onOpenSell,
  onOpenMessenger,
  onOpen3DShowroom,
}) => {
  const isHomeActive = currentView === 'home' && !isDrawerOpen;
  const isExploreActive = currentView === 'explore' && !isDrawerOpen;
  const isSellActive = currentView === 'sell' && !isDrawerOpen;
  const isMessagesActive = currentView === 'messenger' && !isDrawerOpen;
  const isShowroomActive = currentView === 'showroom' && !isDrawerOpen;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#fcfaf5]/96 dark:bg-[#080b12]/96 backdrop-blur-md border-t border-stone-200/90 dark:border-white/[0.09] pb-safe select-none shadow-[0_-6px_24px_rgba(32,22,8,0.08)] dark:shadow-[0_-6px_24px_rgba(0,0,0,0.45)]"
    >
      <div className="grid grid-cols-5 items-center h-[62px] max-w-lg mx-auto px-1">
        {/* 1. Home */}
        <button
          type="button"
          onClick={onGoHome}
          className={`relative min-h-[46px] flex flex-col items-center justify-center rounded-xl transition-transform duration-150 active:scale-90 cursor-pointer ${
            isHomeActive
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-neutral-200'
          }`}
        >
          <Home className={`w-5 h-5 ${isHomeActive ? 'stroke-[2.25]' : 'stroke-[1.8]'}`} />
          <span
            className={`text-[10px] mt-0.5 tracking-tight whitespace-nowrap ${
              isHomeActive
                ? 'font-bold text-amber-800 dark:text-amber-300'
                : 'font-medium text-stone-500 dark:text-neutral-400'
            }`}
          >
            Home
          </span>
          {isHomeActive && (
            <span className="absolute top-0.5 w-5 h-0.5 rounded-full bg-amber-600 dark:bg-amber-400" />
          )}
        </button>

        {/* 2. Explore */}
        <button
          type="button"
          onClick={onOpenExplore}
          className={`relative min-h-[46px] flex flex-col items-center justify-center rounded-xl transition-transform duration-150 active:scale-90 cursor-pointer ${
            isExploreActive
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-neutral-200'
          }`}
        >
          <Compass className={`w-5 h-5 ${isExploreActive ? 'stroke-[2.25]' : 'stroke-[1.8]'}`} />
          <span
            className={`text-[10px] mt-0.5 tracking-tight whitespace-nowrap ${
              isExploreActive
                ? 'font-bold text-amber-800 dark:text-amber-300'
                : 'font-medium text-stone-500 dark:text-neutral-400'
            }`}
          >
            Explore
          </span>
          {isExploreActive && (
            <span className="absolute top-0.5 w-5 h-0.5 rounded-full bg-amber-600 dark:bg-amber-400" />
          )}
        </button>

        {/* 3. Center Sell (+) Button */}
        <button
          type="button"
          onClick={onOpenSell}
          aria-label="Add item to marketplace"
          className="relative min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-transform duration-150 active:scale-90 cursor-pointer group"
        >
          <span
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${
              isSellActive
                ? 'bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-[#090c14] shadow-[0_0_18px_rgba(245,158,11,0.55)] ring-2 ring-amber-400/70 dark:ring-amber-300/70 scale-105'
                : 'bg-gradient-to-br from-amber-300 via-amber-500 to-amber-600 text-[#090c14] shadow-[0_4px_14px_rgba(217,119,6,0.35)] ring-1 ring-amber-500/40 dark:ring-amber-300/35 group-hover:brightness-105'
            }`}
          >
            <Plus className="w-5 h-5 stroke-[2.75]" />
          </span>
          <span
            className={`text-[9.5px] mt-0.5 tracking-tight whitespace-nowrap ${
              isSellActive
                ? 'font-bold text-amber-800 dark:text-amber-300'
                : 'font-semibold text-amber-800/85 dark:text-amber-400/90'
            }`}
          >
            Sell
          </span>
        </button>

        {/* 4. Messages */}
        <button
          type="button"
          onClick={onOpenMessenger}
          className={`relative min-h-[46px] flex flex-col items-center justify-center rounded-xl transition-transform duration-150 active:scale-90 cursor-pointer ${
            isMessagesActive
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-neutral-200'
          }`}
        >
          <MessageCircle className={`w-5 h-5 ${isMessagesActive ? 'stroke-[2.25]' : 'stroke-[1.8]'}`} />
          <span
            className={`text-[10px] mt-0.5 tracking-tight whitespace-nowrap ${
              isMessagesActive
                ? 'font-bold text-amber-800 dark:text-amber-300'
                : 'font-medium text-stone-500 dark:text-neutral-400'
            }`}
          >
            Messages
          </span>
          {isMessagesActive && (
            <span className="absolute top-0.5 w-5 h-0.5 rounded-full bg-amber-600 dark:bg-amber-400" />
          )}
        </button>

        {/* 5. 3D Showroom (Opens the Private 3D Showroom Control Hub) */}
        <button
          type="button"
          onClick={() => onOpen3DShowroom?.()}
          aria-label="Open 3D Showroom"
          className={`relative min-h-[46px] flex flex-col items-center justify-center rounded-xl transition-transform duration-150 active:scale-90 cursor-pointer ${
            isShowroomActive
              ? 'text-sky-600 dark:text-sky-300'
              : 'text-indigo-700 dark:text-sky-300 hover:text-indigo-900 dark:hover:text-sky-200'
          }`}
        >
          <span
            className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-all ${
              isShowroomActive
                ? 'bg-gradient-to-br from-[#4f46e5] to-[#2563eb] border-sky-300/60 shadow-[0_0_16px_rgba(37,99,235,0.5)]'
                : 'bg-gradient-to-br from-indigo-500/15 via-blue-500/15 to-sky-400/20 dark:from-indigo-500/25 dark:to-sky-400/20 border-indigo-500/35 dark:border-sky-400/35'
            }`}
          >
            <Box
              className={`w-4 h-4 stroke-[2.1] ${
                isShowroomActive ? 'text-white' : 'text-indigo-700 dark:text-sky-300'
              }`}
            />
          </span>
          <span
            className={`text-[9px] mt-0.5 tracking-tighter font-bold whitespace-nowrap ${
              isShowroomActive
                ? 'text-blue-700 dark:text-sky-300'
                : 'text-indigo-800 dark:text-sky-300'
            }`}
          >
            3D Showroom
          </span>
          {isShowroomActive && (
            <span className="absolute top-0.5 w-5 h-0.5 rounded-full bg-blue-600 dark:bg-sky-400" />
          )}
        </button>
      </div>
    </nav>
  );
};
