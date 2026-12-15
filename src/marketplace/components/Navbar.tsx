import React, { useState } from 'react';
import {
  Menu,
  X,
  Search,
  Home,
  Store,
  Box,
  BookOpen,
  Bot,
  Briefcase,
  Bell,
  Heart,
  ShoppingCart,
  Sparkles,
  LogIn,
} from 'lucide-react';
import imranAvatar from '../../assets/images/imran_avatar_1792162225536.jpg';
import { UgandaFlagBadge } from './UgandaFlagBadge';
import { BehoBrandLockup } from '../../components/BehoBrand';
import { useAuth } from '../../auth/AuthContext';
import { ROLE_DESTINATIONS, ROLE_LABELS } from '../../auth/apiClient';
import { navigateToPath } from '../../utils/seoRouting';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  wishlistCount: number;
  isMenuOpen?: boolean;
  onOpenCart: () => void;
  onToggleSidebar?: () => void;
  onOpenAiAssistant?: () => void;
  onOpenTracking?: () => void;
  onOpenPayments?: () => void;
  onOpenSellerModal?: () => void;
  onOpenProfile?: () => void;
  onSearchSubmit?: (query: string, options?: { ai?: boolean }) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  cartCount,
  wishlistCount,
  isMenuOpen = false,
  onOpenCart,
  onToggleSidebar,
  onOpenAiAssistant,
  onOpenSellerModal,
  onOpenProfile,
  onSearchSubmit,
}) => {
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState('');
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(1);

  const navLinks = [
    { id: 'Home', label: 'Home', icon: Home },
    { id: 'Marketplace', label: 'Marketplace', icon: Store },
    { id: '3D Showroom', label: '3D Showroom', icon: Box },
    { id: 'Catalogues', label: 'Catalogues', icon: BookOpen },
    { id: 'AI Agents', label: 'AI Agents', icon: Bot },
    { id: 'For Sellers', label: 'For Sellers', icon: Briefcase },
  ];

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    if (!q) return;
    onSearchSubmit?.(q, { ai: false });
    setShowMobileSearch(false);
  };

  const handleAiSearchClick = () => {
    const q = searchValue.trim();
    if (q) {
      onSearchSubmit?.(q, { ai: true });
      setShowMobileSearch(false);
    } else {
      onOpenAiAssistant?.();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fcfaf5]/96 dark:bg-[#080b12]/97 border-b border-stone-200/90 dark:border-white/[0.08] px-2.5 sm:px-4 select-none shadow-[0_2px_14px_rgba(32,22,8,0.04)] dark:shadow-none">
      <div className="flex items-center justify-between gap-2 sm:gap-3 w-full h-14">
        {/* Left: Touch-Friendly Menu + beho UG Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            className="min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-xl text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/[0.06] active:scale-95 transition-transform cursor-pointer"
          >
            {isMenuOpen ? <X className="w-5 h-5 text-amber-700 dark:text-amber-400" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('Home');
              window.location.hash = '#home';
            }}
            aria-label="beho Home"
            className="flex items-center group cursor-pointer active:scale-[0.98] transition-transform"
          >
            <BehoBrandLockup
              layout="horizontal"
              size="sm"
              showTagline={false}
              framed={true}
              className="group-hover:border-[#f2cf72]/70 transition-colors"
            />
          </button>
        </div>

        {/* Center-Left: Desktop Search Bar (Category + AI Search + Circular Uganda Flag at Right End) */}
        <form
          onSubmit={handleSearchFormSubmit}
          className="hidden md:flex items-center flex-1 max-w-sm lg:max-w-md mx-2"
        >
          <div className="relative w-full flex items-center bg-white dark:bg-[#111522] hover:bg-stone-50/80 dark:hover:bg-[#141928] border border-stone-300/80 dark:border-white/10 rounded-full py-1.5 pl-3 pr-1.5 transition-colors focus-within:border-amber-600/70 dark:focus-within:border-amber-400/60 shadow-2xs dark:shadow-none">
            <Search className="w-3.5 h-3.5 text-stone-400 dark:text-neutral-400 shrink-0 mr-2" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search cars, villas, electronics, fashion..."
              className="w-full bg-transparent text-xs text-stone-800 dark:text-neutral-200 placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none"
            />
            <div className="flex items-center gap-1.5 shrink-0 pl-1.5">
              <button
                type="button"
                onClick={handleAiSearchClick}
                aria-label="AI Marketplace Search"
                title="AI Smart Search"
                className="px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:text-amber-300 bg-amber-50 dark:bg-amber-400/15 border border-amber-400/60 dark:border-amber-400/35 rounded-full hover:bg-amber-100 dark:hover:bg-amber-400/25 flex items-center gap-0.5 cursor-pointer transition-colors"
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>AI</span>
              </button>
              <UgandaFlagBadge sizeClass="w-5 h-5" />
            </div>
          </div>
        </form>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  if (link.id === 'AI Agents' && onOpenAiAssistant) {
                    onOpenAiAssistant();
                  } else if (link.id === 'For Sellers' && onOpenSellerModal) {
                    onOpenSellerModal();
                  } else {
                    setActiveTab(link.id);
                  }
                }}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-amber-800 dark:text-amber-400 bg-amber-100/80 dark:bg-amber-500/10 border border-amber-500/40 dark:border-amber-500/30 font-semibold'
                    : 'text-stone-600 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-neutral-400'}`} />
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Zone: Mobile Search Toggle, Notifications, Wishlist, Cart, Profile Page Trigger */}
        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowMobileSearch((prev) => !prev)}
            aria-label="Search marketplace"
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white active:scale-95 transition-transform cursor-pointer"
          >
            {showMobileSearch ? <X className="w-4 h-4 text-amber-700 dark:text-amber-400" /> : <Search className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifModal(!showNotifModal)}
              aria-label="Notifications"
              className="relative min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-full text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs > 0 && (
                <span className="absolute top-2.5 right-2.5 sm:top-1.5 sm:right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full ring-2 ring-[#fcfaf5] dark:ring-[#080b12]" />
              )}
            </button>

            {showNotifModal && (
              <div className="absolute right-0 mt-2 w-72 p-3 bg-white dark:bg-[#111522] border border-stone-200 dark:border-white/10 rounded-2xl shadow-2xl z-50 text-left">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200/80 dark:border-white/10">
                  <span className="text-xs font-semibold text-stone-900 dark:text-white">
                    Notifications ({unreadNotifs})
                  </span>
                  <button
                    type="button"
                    onClick={() => setUnreadNotifs(0)}
                    className="text-[11px] text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="mt-2.5 text-xs text-stone-600 dark:text-neutral-300">
                  <p className="font-medium text-amber-800 dark:text-amber-300 text-[11px]">beho UG 3D Live</p>
                  <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
                    Explore the Kampala Luxury Automotive &amp; Real Estate collections.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Wishlist (opens Profile Wishlist tab or section) */}
          <button
            type="button"
            onClick={() => (onOpenProfile ? onOpenProfile() : setActiveTab('Wishlist'))}
            aria-label="Wishlist"
            className="hidden sm:flex relative min-h-[36px] min-w-[36px] items-center justify-center rounded-full text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-3.5 h-3.5 px-1 flex items-center justify-center text-[9px] font-bold text-black bg-amber-400 rounded-full tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Cart"
            className="relative min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-full text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute top-1.5 right-1.5 sm:-top-0.5 sm:-right-0.5 min-w-3.5 h-3.5 px-1 flex items-center justify-center text-[9px] font-bold text-black bg-amber-400 rounded-full tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {/* Account / Sign In Trigger — Preserves exact existing Marketplace pill styling */}
          {user ? (
            <button
              type="button"
              onClick={() => {
                setShowNotifModal(false);
                if (user.role !== 'CUSTOMER') {
                  navigateToPath(ROLE_DESTINATIONS[user.role]);
                } else {
                  onOpenProfile?.();
                }
              }}
              aria-label={user.role !== 'CUSTOMER' ? 'Open Authorized Portal' : 'Open Marketplace Profile Page'}
              className="flex items-center gap-1.5 p-1 sm:pl-1 sm:pr-2.5 sm:py-0.5 rounded-full bg-white/85 dark:bg-white/[0.04] hover:bg-amber-50 dark:hover:bg-white/[0.08] border border-stone-200/90 dark:border-white/12 hover:border-amber-500/60 transition-colors cursor-pointer"
            >
              <div className="relative w-7 h-7 rounded-full overflow-hidden ring-1 ring-amber-600/80 dark:ring-amber-400/80 shrink-0 bg-[#0b0e15] flex items-center justify-center text-[11px] font-bold text-[#fbe59d]">
                {user.role === 'CUSTOMER' ? (
                  user.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                ) : (
                  <img
                    src={imranAvatar}
                    alt={user.fullName}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="hidden sm:flex flex-col text-left leading-none">
                <span className="text-[11px] font-semibold text-stone-900 dark:text-white whitespace-nowrap max-w-[120px] truncate">
                  {user.fullName}
                </span>
                <div className="flex items-center gap-0.5 mt-0.5">
                  <Sparkles className="w-2 h-2 text-amber-700 dark:text-amber-400" />
                  <span className="text-[9px] font-semibold text-amber-700 dark:text-amber-400">
                    {user.role !== 'CUSTOMER' ? ROLE_LABELS[user.role] : 'Profile · UG'}
                  </span>
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowNotifModal(false);
                navigateToPath('/login');
              }}
              aria-label="Sign in to BEHO Global"
              className="flex items-center gap-1.5 h-9 px-3 sm:px-3.5 rounded-full bg-white/90 dark:bg-white/[0.05] hover:bg-amber-50 dark:hover:bg-white/[0.1] border border-stone-200/90 dark:border-white/12 hover:border-amber-500/60 text-stone-900 dark:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
              <span className="whitespace-nowrap">Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Expandable Mobile Search Sheet Row with AI Search & Circular Uganda Flag */}
      {showMobileSearch && (
        <form
          onSubmit={handleSearchFormSubmit}
          className="md:hidden pb-2.5 pt-1 flex items-center gap-2"
        >
          <div className="flex-1 flex items-center bg-white dark:bg-[#111522] border border-amber-500/50 dark:border-amber-400/40 rounded-full pl-3 pr-2 h-10">
            <Search className="w-4 h-4 text-stone-400 dark:text-neutral-400 shrink-0 mr-2" />
            <input
              type="text"
              autoFocus
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search cars, phones, villas, fashion..."
              className="w-full bg-transparent text-xs text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none"
            />
            <div className="flex items-center gap-1.5 ml-1.5 shrink-0">
              <button
                type="button"
                onClick={handleAiSearchClick}
                aria-label="AI search"
                className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-400/15 text-amber-900 dark:text-amber-300 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>AI</span>
              </button>
              <UgandaFlagBadge sizeClass="w-5 h-5" />
            </div>
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-full gold-gradient-btn text-xs font-bold shrink-0 cursor-pointer"
          >
            Go
          </button>
        </form>
      )}
    </header>
  );
};
