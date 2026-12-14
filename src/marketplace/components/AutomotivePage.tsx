import React, { useState } from 'react';
import { BehoBrandLockup } from '../../components/BehoBrand';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Truck,
  CheckCircle2,
  Heart,
  SlidersHorizontal,
  ChevronDown,
  ShieldCheck,
  RotateCcw,
  Headphones,
  CreditCard,
  MapPin,
  Crown,
  Search,
  Bell,
  ShoppingCart,
  ArrowRight,
  Monitor,
  Shirt,
  Home as HomeIcon,
  Sparkles as SparklesIcon,
  Trophy,
  ShoppingBag,
  Wrench,
  Sprout,
  Car,
  MoreHorizontal,
  X,
  Mail,
  Lock,
  Compass,
  Check,
} from 'lucide-react';
import { VEHICLES, Vehicle } from '../data/automotiveData';
import { getUserVehicles, useUserListingsVersion } from '../data/userListingsStore';
import { orderWithPinnedPremium } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';

interface AutomotivePageProps {
  onBackToHome: () => void;
  onOpenElectronics?: () => void;
  onOpenHomeLiving?: () => void;
  onOpenRealEstate?: () => void;
  onOpenFashion?: () => void;
  onAddToCart: (item: any) => void;
  cartCount: number;
  onSelectVehicle?: (vehicleId: string) => void;
  wishlistIds?: string[];
  onOpenMessenger?: (sellerId?: string, vehicleId?: string) => void;
}

export const AutomotivePage: React.FC<AutomotivePageProps> = ({
  onBackToHome,
  onOpenElectronics,
  onOpenHomeLiving,
  onOpenRealEstate,
  onOpenFashion,
  onAddToCart,
  cartCount,
  onSelectVehicle,
  wishlistIds,
  onOpenMessenger,
}) => {
  const [selectedCategoryPill, setSelectedCategoryPill] = useState('Automotive');
  const [activeCatalogueSubmenu, setActiveCatalogueSubmenu] = useState('Automotive');
  const [sortBy, setSortBy] = useState('Popular');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>(['veh-1', 'veh-4']);
  const [selectedVehicleModal, setSelectedVehicleModal] = useState<Vehicle | null>(null);
  const [testDriveSubmitted, setTestDriveSubmitted] = useState(false);
  const [heroCarouselIndex, setHeroCarouselIndex] = useState(0);
  const [addedItemNotification, setAddedItemNotification] = useState<string | null>(null);
  const [activeTrustModal, setActiveTrustModal] = useState<string | null>(null);

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleVehicleAddToCart = (v: Vehicle, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart({
      id: v.id,
      title: v.title,
      category: v.category,
      price: v.price,
      priceRaw: v.priceRaw,
      rating: v.rating,
      reviewsCount: v.reviewsCount,
      image: v.image,
      is3d: false,
      description: `${v.year || '2024'} ${v.title} - ${v.category}. ${v.fuel || ''} ${v.transmission || ''}`,
    });
    setAddedItemNotification(v.title);
    setTimeout(() => {
      setAddedItemNotification(null);
    }, 2800);
  };

  // 11 Horizontal Category Selector Pills matching the screenshot
  const categoryPills = [
    { id: 'All', label: 'All', icon: SparklesIcon },
    { id: 'Electronics', label: 'Electronics', icon: Monitor },
    { id: 'Fashion', label: 'Fashion', icon: Shirt },
    { id: 'Home & Living', label: 'Home & Living', icon: HomeIcon },
    { id: 'Beauty & Health', label: 'Beauty & Health', icon: SparklesIcon },
    { id: 'Sports', label: 'Sports', icon: Trophy },
    { id: 'Food & Beverages', label: 'Food & Beverages', icon: ShoppingBag },
    { id: 'Construction', label: 'Construction', icon: Wrench },
    { id: 'Agriculture', label: 'Agriculture', icon: Sprout },
    { id: 'Automotive', label: 'Automotive', icon: Car },
    { id: 'More', label: 'More', icon: MoreHorizontal },
  ];

  // Catalogue Sidebar Submenu Items
  const catalogueSubmenu = [
    'All Products',
    'Electronics',
    'Fashion',
    'Home & Living',
    'Beauty & Health',
    'Sports & Outdoors',
    'Food & Beverages',
    'Construction',
    'Agriculture',
    'Automotive',
    'Books & Stationery',
    'More Categories',
  ];

  const listingsVersion = useUserListingsVersion();
  const allVehicles = React.useMemo(
    () => [...getUserVehicles(), ...VEHICLES],
    [listingsVersion]
  );

  // Filtered & Sorted Vehicles
  const displayedVehicles = allVehicles.filter((v) => {
    if (!selectedCategoryFilter) return true;
    return v.category.toLowerCase().includes(selectedCategoryFilter.toLowerCase());
  }).sort((a, b) => {
    if (sortBy === 'Price: Low to High') return a.priceRaw - b.priceRaw;
    if (sortBy === 'Price: High to Low') return b.priceRaw - a.priceRaw;
    if (sortBy === 'Rating') return b.rating - a.rating;
    return 0; // Popular
  });

  return (
    <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#06080d] text-stone-900 dark:text-[#f1f3f7] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-amber-500/30 selection:text-amber-900 dark:selection:text-amber-200 transition-colors duration-300">
      {/* Toast Notification for Add to Cart */}
      {addedItemNotification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white dark:bg-[#111522] border border-amber-500/60 dark:border-amber-400 text-amber-900 dark:text-amber-300 text-xs shadow-[0_10px_28px_rgba(32,22,8,0.16)] dark:shadow-[0_0_25px_rgba(234,179,8,0.4)] animate-in slide-in-from-bottom-3 duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Added <strong>{addedItemNotification}</strong> to Cart!</span>
        </div>
      )}

      {/* 1. TOP HEADER (Exact match to beho Automotive picture) */}
      <header className="sticky top-0 z-40 w-full bg-[#fcfaf5]/95 dark:bg-[#07090f]/95 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08] px-4 py-2.5 shadow-[0_2px_14px_rgba(32,22,8,0.04)] dark:shadow-none">
        <div className="flex items-center justify-between gap-4 max-w-[1720px] mx-auto w-full">
          {/* Logo */}
          <div className="flex items-center cursor-pointer shrink-0" onClick={onBackToHome}>
            <BehoBrandLockup iconSize={22} wordmarkHeight={16} framed={true} />
          </div>

          {/* Search Bar with "All" dropdown */}
          <div className="hidden md:flex items-center flex-1 max-w-xl mx-4">
            <div className="relative w-full flex items-center bg-white dark:bg-[#101420] border border-stone-200/90 dark:border-white/10 rounded-full py-1.5 pl-3.5 pr-2 focus-within:border-amber-500/70 dark:focus-within:border-amber-400/60 shadow-[inset_0_1px_2px_rgba(32,22,8,0.04)] dark:shadow-inner">
              <Search className="w-4 h-4 text-stone-400 dark:text-neutral-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search for products, brands, sellers..."
                className="w-full bg-transparent text-xs text-stone-800 dark:text-neutral-200 placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none"
              />
              <div className="flex items-center gap-1 shrink-0 pl-2 border-l border-stone-200 dark:border-white/10 text-xs text-stone-600 dark:text-neutral-300 font-medium cursor-pointer hover:text-stone-900 dark:hover:text-white">
                <span>All</span>
                <ChevronDown className="w-3 h-3 text-stone-400 dark:text-neutral-400" />
              </div>
            </div>
          </div>

          {/* Right Icons: Bell, Cart, User Profile */}
          <div className="flex items-center gap-3 shrink-0">
            <button aria-label="Notifications" className="p-1.5 rounded-full text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
            </button>

            <button aria-label="Cart" className="relative p-1.5 rounded-full text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <ShoppingCart className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 flex items-center justify-center text-[9px] font-black text-black bg-gradient-to-r from-amber-400 to-amber-500 rounded-full shadow-[0_2px_8px_rgba(217,119,6,0.45)] dark:shadow-[0_0_8px_rgba(234,179,8,0.7)]">
                {cartCount > 0 ? cartCount : 2}
              </span>
            </button>

            {/* Imran Kallisa Profile */}
            <div className="flex items-center gap-2 pl-1.5 pr-2 py-0.5 rounded-full border border-stone-200/90 dark:border-white/10 bg-white/80 dark:bg-transparent hover:bg-stone-100 dark:hover:bg-white/5 cursor-pointer">
              <div className="w-7 h-7 rounded-full overflow-hidden ring-1.5 ring-amber-500/80 dark:ring-amber-400/80 shrink-0">
                <img
                  src="/src/assets/images/imran_avatar_1792162225536.jpg"
                  alt="Imran Kallisa"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:flex flex-col text-left leading-none">
                <span className="text-[11px] font-semibold text-stone-900 dark:text-white">Imran Kallisa</span>
                <span className="text-[9px] text-amber-700 dark:text-amber-400 font-medium flex items-center gap-0.5 mt-0.5">
                  Premium <ChevronDown className="w-2.5 h-2.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. BODY LAYOUT: Left Sidebar + Main Automotive Feed */}
      <div className="flex-1 flex w-full max-w-[1720px] mx-auto">
        {/* LEFT SIDEBAR (Exact layout from pic) */}
        <aside className="w-52 shrink-0 hidden lg:flex flex-col justify-between py-3 px-2.5 bg-[#f4f0e8] dark:bg-[#070a10] border-r border-stone-200/90 dark:border-white/[0.07] min-h-[calc(100vh-65px)] select-none text-left">
          <div className="flex flex-col gap-1">
            {/* Home Link */}
            <button
              onClick={onBackToHome}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/5 transition-all cursor-pointer text-left"
            >
              <HomeIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Home</span>
            </button>

            {/* Catalogue Menu (Expanded & Active with golden glow matching screenshot) */}
            <div className="rounded-xl bg-gradient-to-b from-amber-50 to-amber-100/70 dark:from-[#231b0e] dark:to-[#181208] border border-amber-500/45 shadow-[0_6px_18px_rgba(180,83,9,0.10)] dark:shadow-[0_0_20px_rgba(234,179,8,0.22)] p-1.5">
              <div className="flex items-center justify-between px-2 py-1 text-xs font-bold text-amber-800 dark:text-amber-400">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Catalogue</span>
                </div>
                <ChevronDown className="w-3 h-3 text-amber-700 dark:text-amber-400" />
              </div>

              {/* Submenu List */}
              <div className="mt-1 flex flex-col gap-0.5 pl-2">
                {catalogueSubmenu.map((sub) => {
                  const isCurrent = sub === 'Automotive';
                  return (
                    <button
                      key={sub}
                      onClick={() => {
                        setActiveCatalogueSubmenu(sub);
                        if (sub === 'Electronics' && onOpenElectronics) {
                          onOpenElectronics();
                        } else if (sub === 'Home & Living' && onOpenHomeLiving) {
                          onOpenHomeLiving();
                        } else if (sub !== 'Automotive') {
                          onBackToHome();
                        }
                      }}
                      className={`flex items-center gap-2 px-2 py-1 rounded text-[11px] transition-colors text-left cursor-pointer ${
                        isCurrent
                          ? 'text-amber-900 dark:text-amber-300 font-bold bg-amber-500/20 shadow-sm'
                          : 'text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-neutral-200 hover:bg-white/70 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-amber-600 dark:bg-amber-400 shadow-[0_0_8px_rgba(217,119,6,0.7)]' : 'bg-transparent'}`} />
                      <span className="truncate">{sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Other Sidebar items matching pic */}
            <div className="pt-2 flex flex-col gap-0.5">
              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <SparklesIcon className="w-3.5 h-3.5" />
                <span>3D Library</span>
              </button>

              <button className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Messages</span>
                </div>
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-black font-extrabold text-[9px] shadow-[0_0_6px_rgba(234,179,8,0.5)]">
                  5
                </span>
              </button>

              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <Truck className="w-3.5 h-3.5" />
                <span>Orders</span>
              </button>

              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <Heart className="w-3.5 h-3.5" />
                <span>Favourites</span>
              </button>

              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Wallet</span>
              </button>

              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <Wrench className="w-3.5 h-3.5" />
                <span>Settings</span>
              </button>
            </div>
          </div>

          {/* Bottom Card: beho Premium with Crown & Glow */}
          <div className="pt-3">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#fffdf8] to-[#f5ede0] dark:from-[#151926] dark:to-[#0a0d14] border border-amber-500/40 dark:border-amber-500/35 p-3 text-center shadow-[0_8px_22px_rgba(180,83,9,0.10)] dark:shadow-[0_0_20px_rgba(234,179,8,0.22)] group">
              <div className="mx-auto w-8 h-8 mb-1.5 rounded-full bg-amber-500/15 dark:bg-amber-400/20 border border-amber-500/35 dark:border-amber-400/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                <Crown className="w-4 h-4 fill-amber-500 dark:fill-amber-400" />
              </div>
              <h4 className="text-[11px] font-bold text-stone-900 dark:text-white tracking-tight">beho Premium</h4>
              <p className="text-[9px] text-stone-600 dark:text-neutral-400 mt-0.5 leading-snug">
                Get exclusive deals, faster delivery and more.
              </p>
              <button className="w-full mt-2.5 py-1 px-2.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-[10px] shadow-[0_4px_12px_rgba(217,119,6,0.28)] dark:shadow-[0_0_15px_rgba(234,179,8,0.35)] hover:brightness-110 active:scale-95 transition-all cursor-pointer">
                Upgrade Now
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 min-w-0 px-3 sm:px-4 lg:px-5 py-3 overflow-x-hidden text-left">
          {/* HERO BANNER: "Drive Your Dreams" with EXACT ROLLS-ROYCE ARCHITECT DESIGN & BALANCED LIGHTING */}
          <div className="relative w-full rounded-2xl overflow-hidden border border-amber-500/40 dark:border-amber-500/35 bg-[#090c13] shadow-[0_14px_34px_rgba(32,22,8,0.14)] dark:shadow-[0_0_35px_rgba(234,179,8,0.2)] my-2 min-h-[220px] sm:min-h-[250px] lg:min-h-[270px] flex items-center">
            {/* High Definition Rolls-Royce Cullinan in luxury architectural showroom */}
            <img
              src="/assets/automotive/hd_car_1_rolls.jpg"
              alt="Drive Your Dreams - Rolls-Royce Cullinan"
              className="absolute inset-0 w-full h-full object-cover object-[72%_center] select-none mkt-dark-card-img"
            />

            {/* Balanced lighting overlay: dark vignette on the left for crisp text contrast, clear reflective floor & showroom lighting on right */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#06080d]/95 via-[#06080d]/80 via-42% to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#06080d]/80 to-transparent pointer-events-none" />

            {/* Banner Content Container */}
            <div className="relative z-10 w-full px-5 sm:px-8 py-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              {/* Left text column */}
              <div className="max-w-md">
                <div className="flex items-center gap-1.5 text-amber-400 text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase mb-1">
                  <span>LUXURY & PERFORMANCE</span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight font-['Outfit',serif]">
                  Drive Your Dreams
                </h1>
                <p className="text-neutral-300 text-xs sm:text-[13px] leading-relaxed mt-2 max-w-sm">
                  Premium cars, trusted sellers, genuine deals. Find the perfect ride on beho.
                </p>

                <div className="mt-4 flex items-center gap-4">
                  <button
                    onClick={() => {
                      const el = document.getElementById('vehicles-grid');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="py-2 px-5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs sm:text-sm shadow-[0_2px_14px_rgba(234,179,8,0.35)] hover:shadow-[0_4px_18px_rgba(234,179,8,0.5)] active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Shop Cars</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Carousel navigation dots */}
                <div className="flex items-center gap-2 mt-5">
                  {[0, 1, 2, 3].map((dot) => (
                    <button
                      key={dot}
                      onClick={() => setHeroCarouselIndex(dot)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        heroCarouselIndex === dot
                          ? 'w-5 bg-amber-400 shadow-[0_0_8px_rgba(234,179,8,1)]'
                          : 'w-1.5 bg-white/40 hover:bg-white/70'
                      }`}
                      title={`Slide ${dot + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Right Floating Trust Card */}
              <div className="hidden sm:flex flex-col gap-2.5 bg-[#0b0e16]/85 backdrop-blur-md border border-amber-500/30 rounded-2xl p-3.5 lg:p-4 min-w-[210px] shadow-[0_4px_25px_rgba(0,0,0,0.8)]">
                <div
                  onClick={() => setActiveTrustModal('Verified Sellers: Every car seller is vetted and verified with official dealer documentation.')}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">Verified Sellers</div>
                    <div className="text-[10px] text-neutral-400">100% authentic</div>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTrustModal('Secure Payments: Safe escrow payments. Your funds are protected until you inspect the vehicle.')}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform shrink-0">
                    <CreditCard className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">Secure Payments</div>
                    <div className="text-[10px] text-neutral-400">Safe & trusted</div>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTrustModal('Easy Returns: 7-day hassle-free money-back return policy on all certified cars.')}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform shrink-0">
                    <RotateCcw className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">Easy Returns</div>
                    <div className="text-[10px] text-neutral-400">Hassle-free</div>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTrustModal('24/7 Concierge Support: Call or message our luxury automotive specialists anytime.')}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform shrink-0">
                    <Headphones className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">24/7 Support</div>
                    <div className="text-[10px] text-neutral-400">We're always here</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Left Chevron button */}
            <button
              onClick={() => setHeroCarouselIndex((prev) => (prev > 0 ? prev - 1 : 3))}
              aria-label="Previous Car"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 hover:bg-black/70 border border-white/20 hover:border-amber-400 text-white flex items-center justify-center cursor-pointer transition-all shadow-lg backdrop-blur-sm z-20 group"
            >
              <ChevronLeft className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
            </button>
          </div>

          {/* 3. HORIZONTAL CATEGORY SELECTOR (11 Cards with glowing All and Automotive) */}
          <div className="my-3.5 grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2">
            {categoryPills.map((p) => {
              const Icon = p.icon;
              // In the screenshot, both 'All' and 'Automotive' are highlighted with amber glow
              const isGlowPill = p.id === 'All' || p.id === 'Automotive';

              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedCategoryPill(p.id);
                    if (p.id === 'Electronics' && onOpenElectronics) {
                      onOpenElectronics();
                    } else if (p.id !== 'Automotive' && p.id !== 'All') {
                      onBackToHome();
                    }
                  }}
                  className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    isGlowPill
                      ? 'bg-amber-100/90 dark:bg-[#231b0e] border-amber-500/70 dark:border-amber-400 text-amber-900 dark:text-amber-400 shadow-[0_6px_16px_rgba(180,83,9,0.12)] dark:shadow-[0_0_16px_rgba(234,179,8,0.3)]'
                      : 'bg-white dark:bg-[#0d1019] border-stone-200/90 dark:border-white/10 text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:border-amber-500/40 dark:hover:border-white/20 shadow-[0_2px_8px_rgba(32,22,8,0.03)] dark:shadow-none'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-semibold truncate w-full text-center">{p.label}</span>
                  {/* Bottom indicator dash */}
                  <span
                    className={`block rounded-full ${
                      isGlowPill ? 'w-4 h-0.5 bg-amber-600 dark:bg-amber-400 shadow-[0_0_6px_rgba(234,179,8,0.8)]' : 'w-2.5 h-0.5 bg-stone-300 dark:bg-neutral-700/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* 4. SECTION HEADER: "Automotive & Vehicles" */}
          <div id="vehicles-grid" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pt-1">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-tight font-['Outfit']">
                Automotive & Vehicles
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
                From everyday rides to luxury machines — find your perfect vehicle.
              </p>
            </div>

            {/* Sort & Filter Controls */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="py-1 px-3 rounded-lg bg-white dark:bg-[#111522] border border-stone-200/90 dark:border-white/10 text-xs text-stone-700 dark:text-neutral-300 flex items-center gap-1.5 hover:border-amber-500/60 dark:hover:border-amber-400/50 cursor-pointer transition-colors shadow-[0_2px_8px_rgba(32,22,8,0.04)] dark:shadow-none"
                >
                  <span>Sort by: {sortBy}</span>
                  <ChevronDown className="w-3 h-3 text-stone-400 dark:text-neutral-400" />
                </button>

                {showSortDropdown && (
                  <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#111522] border border-stone-200 dark:border-white/15 rounded-xl shadow-[0_14px_30px_rgba(32,22,8,0.12)] dark:shadow-2xl z-30 p-1 text-xs backdrop-blur-md">
                    {['Popular', 'Price: Low to High', 'Price: High to Low', 'Rating'].map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setSortBy(option);
                          setShowSortDropdown(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded cursor-pointer transition-colors ${
                          sortBy === option ? 'text-amber-800 dark:text-amber-300 font-bold bg-amber-100/80 dark:bg-amber-500/10' : 'text-stone-700 dark:text-neutral-200 hover:bg-stone-100 dark:hover:bg-white/5'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowFilterModal(!showFilterModal)}
                className="py-1 px-3 rounded-lg bg-white dark:bg-[#111522] border border-stone-200/90 dark:border-white/10 text-xs text-stone-700 dark:text-neutral-300 flex items-center gap-1.5 hover:border-amber-500/60 dark:hover:border-amber-400/50 cursor-pointer transition-colors shadow-[0_2px_8px_rgba(32,22,8,0.04)] dark:shadow-none"
              >
                <SlidersHorizontal className="w-3 h-3 text-stone-500 dark:text-neutral-400" />
                <span>Filter</span>
              </button>
            </div>
          </div>

          {/* Filter Chips if filter is active */}
          {selectedCategoryFilter && (
            <div className="mb-3 flex items-center gap-2 text-xs">
              <span className="text-stone-500 dark:text-neutral-400">Filtered by:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 border border-amber-500/40 text-amber-900 dark:text-amber-300 font-medium flex items-center gap-1 shadow-[0_2px_8px_rgba(180,83,9,0.12)] dark:shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                {selectedCategoryFilter}
                <X className="w-3 h-3 cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => setSelectedCategoryFilter(null)} />
              </span>
            </div>
          )}

          {/* 5. VEHICLE CATALOGUE CARDS (Top 2 Pinned Premium in translucent pink-glass panel + verified seller provenance) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 lg:gap-3">
            {orderWithPinnedPremium(
              displayedVehicles,
              (v) => v.id,
              (v) => ({
                location: v.seller?.location,
                sellerName: v.seller?.name,
                isUserPosted: v.id.startsWith('user-prod-'),
              }),
              2
            ).map(({ item: v, isPinnedPremium, meta }) => {
              const isFav = wishlist.includes(v.id);

              const badgeStyle: Record<string, string> = {
                Featured: 'border-amber-400/80 text-amber-300',
                Luxury: 'border-amber-400/80 text-amber-300',
                Popular: 'border-emerald-400/80 text-emerald-300',
                'Best Seller': 'border-amber-500/80 text-amber-300',
                New: 'border-cyan-400/80 text-cyan-300',
              };
              const activeBadgeStyle = badgeStyle[v.badge] || 'border-amber-400/80 text-amber-300';

              return (
                <div
                  key={v.id}
                  onClick={() => {
                    if (onSelectVehicle) {
                      onSelectVehicle(v.id);
                    } else {
                      setSelectedVehicleModal(v);
                    }
                  }}
                  className={`group relative rounded-2xl transition-all duration-150 overflow-hidden flex flex-col justify-between cursor-pointer ${getCatalogueCardSurfaceClasses(
                    isPinnedPremium
                  )}`}
                >
                  {/* Top Image Stage */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden mkt-media-stage">
                    <img
                      src={v.image}
                      alt={v.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-200 group-hover:scale-105 select-none mkt-dark-card-img"
                    />

                    <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/65 dark:from-black/75 to-transparent pointer-events-none" />
                    <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/40 dark:from-[#0b0e14] via-black/15 dark:via-[#0b0e14]/40 to-transparent pointer-events-none" />

                    {/* Top-Left Pinned Premium or Vehicle Tag */}
                    <div className="absolute top-2 left-2 z-10">
                      {isPinnedPremium ? (
                        <PinnedPremiumCornerTag />
                      ) : (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/80 border ${activeBadgeStyle}`}>
                          {v.badge}
                        </span>
                      )}
                    </div>

                    {/* Top-Right Wishlist Heart Button */}
                    <button
                      onClick={(e) => toggleWishlist(v.id, e)}
                      aria-label="Toggle Favourite"
                      className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-black/75 hover:bg-black/95 border border-white/20 flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform duration-150"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFav ? 'fill-red-500 text-red-500' : 'text-white/90 hover:text-white'
                        }`}
                      />
                    </button>

                    <div className="absolute bottom-1.5 left-2 z-10 pointer-events-none select-none">
                      <span className="text-amber-400 text-[11px] font-black drop-shadow-[0_0_6px_rgba(250,204,21,1)]">✦</span>
                    </div>

                    <div className="absolute bottom-1.5 right-2 z-10 pointer-events-none select-none flex items-center gap-0.5 px-1 py-0.2 rounded bg-black/80 border border-amber-400/50 text-[8px] font-bold text-amber-300">
                      <RotateCcw className="w-2.5 h-2.5 text-amber-400" />
                      <span>360°</span>
                    </div>
                  </div>

                  {/* Bottom Card Content */}
                  <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between text-left">
                    <div>
                      <h3 className="font-bold text-stone-900 dark:text-white text-[12px] sm:text-[13px] leading-tight truncate font-['Outfit',sans-serif] group-hover:text-amber-800 dark:group-hover:text-amber-200 transition-colors">
                        {v.title}
                      </h3>
                      <p className="text-[10.5px] font-medium text-sky-700 dark:text-sky-400 tracking-wide mt-0.5 truncate">
                        {v.category}
                      </p>

                      <div className="flex items-baseline justify-between gap-1 mt-1.5">
                        <div
                          className={`text-[12px] sm:text-[13px] font-extrabold tracking-tight tabular-nums truncate ${
                            isPinnedPremium
                              ? 'text-rose-700 dark:text-rose-300'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {v.price}
                        </div>
                        <div className="flex items-center gap-0.5 text-[10px] shrink-0 tabular-nums">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
                          <span className="font-bold text-stone-900 dark:text-white">{v.rating}</span>
                        </div>
                      </div>
                    </div>

                    {/* Seller Location Pin, Years on beho, Verified Badge & Crystal Rank */}
                    <SellerCardTrustMeta meta={meta} isPinnedPremium={isPinnedPremium} compact />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 6. SPECIAL OFFER / PREMIUM VEHICLES BANNER with Golden Glow */}
          <div className="relative w-full rounded-2xl overflow-hidden border border-amber-500/40 dark:border-amber-500/35 bg-[#090c13] my-5 shadow-[0_14px_32px_rgba(32,22,8,0.14)] dark:shadow-[0_0_30px_rgba(234,179,8,0.18)] min-h-[170px] sm:min-h-[190px] flex items-center">
            {/* High Definition Mercedes-Benz S-Class/Maybach at night */}
            <img
              src="/assets/automotive/special_offer_car.jpg"
              alt="Special Offer - Premium Vehicles"
              className="absolute inset-0 w-full h-full object-cover object-[30%_center] select-none mkt-dark-card-img"
            />

            {/* Balanced lighting overlay: dark gradient on left for text legibility, clear vehicle reflections on center/right */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#06080d]/92 via-[#06080d]/75 via-48% to-[#06080d]/85 pointer-events-none" />

            {/* Content Container */}
            <div className="relative z-10 w-full px-5 sm:px-8 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              {/* Left text column */}
              <div className="max-w-md">
                <span className="text-amber-400 text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase">
                  SPECIAL OFFER
                </span>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight font-['Outfit'] mt-1">
                  Premium Vehicles
                </h3>
                <p className="text-neutral-300 text-xs sm:text-[13px] leading-relaxed mt-1.5 max-w-sm">
                  Quality used and brand new cars at the best prices. Drive with confidence.
                </p>

                <button
                  onClick={() => {
                    const el = document.getElementById('vehicles-grid');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-3.5 py-1.5 px-4 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs shadow-[0_2px_12px_rgba(234,179,8,0.3)] hover:shadow-[0_4px_16px_rgba(234,179,8,0.45)] active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Explore Cars</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Right feature badges matching screenshot */}
              <div className="flex flex-col gap-2.5 min-w-[200px]">
                <div
                  onClick={() => setActiveTrustModal('Certified Vehicles: Multi-point mechanical inspection by certified master technicians.')}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">Certified Vehicles</div>
                    <div className="text-[10px] text-neutral-400">Inspected and verified</div>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTrustModal('Flexible Financing: Competitive loan rates, low down payments, and trade-in options.')}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform shrink-0">
                    <CreditCard className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">Flexible Financing</div>
                    <div className="text-[10px] text-neutral-400">Easy payment plans</div>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTrustModal('Nationwide Delivery: Flatbed delivery directly to your home or office across Uganda.')}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform shrink-0">
                    <Truck className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">Nationwide Delivery</div>
                    <div className="text-[10px] text-neutral-400">Your car, anywhere</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 7. FOUR TRUST PILLARS BAR with Glowing Amber Badges */}
          <div className="my-5 p-4 rounded-2xl bg-white dark:bg-[#0a0d14] border border-stone-200/90 dark:border-white/[0.08] shadow-[0_6px_20px_rgba(32,22,8,0.05)] dark:shadow-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100/90 dark:bg-amber-500/15 border border-amber-500/40 dark:border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-[0_4px_12px_rgba(180,83,9,0.12)] dark:shadow-[0_0_14px_rgba(234,179,8,0.25)]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">100% Genuine Products</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">Authenticity guaranteed</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100/90 dark:bg-amber-500/15 border border-amber-500/40 dark:border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-[0_4px_12px_rgba(180,83,9,0.12)] dark:shadow-[0_0_14px_rgba(234,179,8,0.25)]">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">Secure Transactions</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">Your safety is our priority</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100/90 dark:bg-amber-500/15 border border-amber-500/40 dark:border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-[0_4px_12px_rgba(180,83,9,0.12)] dark:shadow-[0_0_14px_rgba(234,179,8,0.25)]">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">Fast & Reliable Delivery</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">Across Uganda</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100/90 dark:bg-amber-500/15 border border-amber-500/40 dark:border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-[0_4px_12px_rgba(180,83,9,0.12)] dark:shadow-[0_0_14px_rgba(234,179,8,0.25)]">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">Dedicated Support</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">We're here to help</p>
              </div>
            </div>
          </div>

          {/* 8. FOOTER (Exact structure & styling from pic) */}
          <footer className="mt-8 pt-8 pb-4 border-t border-stone-200/90 dark:border-white/[0.08] text-xs text-stone-600 dark:text-neutral-400 text-left">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
              {/* Col 1: Brand */}
              <div>
                <div className="inline-flex cursor-pointer mb-2" onClick={onBackToHome}>
                  <BehoBrandLockup iconSize={20} wordmarkHeight={15} framed={true} />
                </div>
                <p className="text-[11px] text-stone-500 dark:text-neutral-400">The only app every business needs</p>
              </div>

              {/* Col 2: Quick Links */}
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white mb-2.5">Quick Links</h4>
                <ul className="space-y-1.5 text-[11px]">
                  <li><button onClick={onBackToHome} className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer">Home</button></li>
                  <li><a href="#vehicles-grid" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">Catalogue</a></li>
                  <li><a href="#" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">3D Library</a></li>
                  <li><a href="#" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">Sell</a></li>
                </ul>
              </div>

              {/* Col 3: Support */}
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white mb-2.5">Support</h4>
                <ul className="space-y-1.5 text-[11px]">
                  <li><a href="#" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">Help Center</a></li>
                  <li><a href="#" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">Contact Us</a></li>
                  <li><a href="#" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">Terms of Service</a></li>
                  <li><a href="#" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">Privacy Policy</a></li>
                </ul>
              </div>

              {/* Col 4: Stay Connected & Newsletter */}
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white mb-2.5">Stay Connected</h4>
                <div className="flex items-center gap-3 mb-2.5 text-stone-500 dark:text-neutral-400">
                  <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer transition-colors font-bold text-[10px]">FB</span>
                  <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer transition-colors font-bold text-[10px]">X</span>
                  <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer transition-colors font-bold text-[10px]">IG</span>
                  <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer transition-colors font-bold text-[10px]">YT</span>
                  <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer transition-colors font-bold text-[10px]">IN</span>
                </div>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400 mb-2">
                  Subscribe to get the latest updates and offers from beho.
                </p>
                <div className="flex items-center bg-white dark:bg-[#101420] border border-stone-200/90 dark:border-white/10 rounded-full p-1 pl-3 shadow-inner">
                  <input
                    type="email"
                    placeholder="Enter your email address..."
                    className="w-full bg-transparent text-[10px] text-stone-800 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none"
                  />
                  <button className="w-6 h-6 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black flex items-center justify-center hover:brightness-110 shrink-0 cursor-pointer shadow-[0_0_8px_rgba(234,179,8,0.4)]">
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Col 5: Better Tools / Bigger Dreams Promo Card */}
              <div className="rounded-2xl overflow-hidden bg-gradient-to-b from-[#fffdf8] to-[#f5ede0] dark:from-[#0e121b] dark:to-[#0e121b] border border-amber-500/35 dark:border-amber-500/30 p-3 flex flex-col justify-between shadow-[0_8px_20px_rgba(180,83,9,0.08)] dark:shadow-[0_0_15px_rgba(234,179,8,0.12)]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/assets/automotive/footer_better_tools_clean.jpg"
                    alt="Better Tools"
                    className="w-12 h-12 rounded-lg object-cover shrink-0 border border-amber-500/35 dark:border-amber-400/30 shadow-md mkt-dark-card-img"
                  />
                  <div className="text-left">
                    <h5 className="text-[11px] font-bold text-amber-800 dark:text-amber-400 leading-tight">Better Tools</h5>
                    <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400">Bigger Dreams</p>
                  </div>
                </div>
                <p className="text-[9px] text-stone-600 dark:text-neutral-400 mt-2">
                  Join thousands of creators and professionals on beho.
                </p>
                <button
                  onClick={() => {
                    const el = document.getElementById('vehicles-grid');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-2.5 py-1.5 px-3 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-black font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer shadow-[0_4px_12px_rgba(217,119,6,0.28)] dark:shadow-[0_0_12px_rgba(234,179,8,0.3)] hover:brightness-110 transition-all"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Copyright & Legal */}
            <div className="pt-4 border-t border-stone-200/80 dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-stone-500 dark:text-neutral-500">
              <p>© 2025 beho. All rights reserved.</p>
              <div className="flex items-center gap-4">
                <a href="#" className="hover:text-stone-800 dark:hover:text-neutral-400">Privacy</a>
                <a href="#" className="hover:text-stone-800 dark:hover:text-neutral-400">Terms</a>
                <a href="#" className="hover:text-stone-800 dark:hover:text-neutral-400">Cookies</a>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* FILTER MODAL */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-[#0d101a] border border-amber-500/35 dark:border-amber-500/30 rounded-2xl p-5 text-left shadow-[0_24px_56px_rgba(32,22,8,0.22)] dark:shadow-[0_0_40px_rgba(234,179,8,0.2)]">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
              <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">Filter Vehicles by Category</h3>
              <button onClick={() => setShowFilterModal(false)} className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Luxury Cars', 'SUVs', 'Sports Cars', 'Pickup Trucks', 'Sedans', '4x4 / Off-Road', 'Vans & Minibuses', 'Motorcycles'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategoryFilter(selectedCategoryFilter === cat ? null : cat);
                    setShowFilterModal(false);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategoryFilter === cat
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-[0_4px_12px_rgba(217,119,6,0.3)]'
                      : 'bg-stone-100 dark:bg-white/10 text-stone-700 dark:text-neutral-300 hover:bg-stone-200 dark:hover:bg-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TRUST BADGE INFO MODAL */}
      {activeTrustModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-[#0d101a] border border-amber-500/40 rounded-2xl p-5 text-left shadow-[0_24px_56px_rgba(32,22,8,0.22)] dark:shadow-[0_0_40px_rgba(234,179,8,0.25)]">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">beho Assurance</h3>
              </div>
              <button onClick={() => setActiveTrustModal(null)} className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-4 text-xs text-stone-700 dark:text-neutral-200 leading-relaxed">
              {activeTrustModal}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setActiveTrustModal(null)}
                className="py-1.5 px-4 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs cursor-pointer shadow-[0_4px_12px_rgba(217,119,6,0.28)] hover:brightness-110"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VEHICLE DETAILS / TEST DRIVE MODAL */}
      {selectedVehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#0c0f18] border border-amber-500/40 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(32,22,8,0.24)] dark:shadow-[0_0_50px_rgba(234,179,8,0.25)] p-5 text-left">
            <button
              onClick={() => {
                setSelectedVehicleModal(null);
                setTestDriveSubmitted(false);
              }}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col md:flex-row gap-5">
              <div className="w-full md:w-1/2 aspect-[4/3] rounded-xl overflow-hidden mkt-media-stage p-2 flex items-center justify-center border border-stone-200 dark:border-white/10">
                <img
                  src={selectedVehicleModal.image}
                  alt={selectedVehicleModal.title}
                  className="w-full h-full object-cover rounded-lg mkt-dark-card-img"
                />
              </div>

              <div className="w-full md:w-1/2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wider text-sky-700 dark:text-[#38bdf8] uppercase">
                      {selectedVehicleModal.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 dark:bg-amber-400/20 text-amber-800 dark:text-amber-300 border border-amber-500/35 dark:border-amber-400/30">
                      {selectedVehicleModal.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-stone-900 dark:text-white mt-1 font-['Outfit']">
                    {selectedVehicleModal.title}
                  </h3>

                  <div className="mt-2 text-xl font-black text-amber-700 dark:text-amber-400 tracking-tight">
                    {selectedVehicleModal.price}
                  </div>

                  <div className="flex items-center gap-2 mt-1.5 text-xs text-stone-600 dark:text-neutral-300">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
                      <span className="font-bold text-stone-900 dark:text-white">{selectedVehicleModal.rating}</span>
                      <span className="text-stone-500 dark:text-neutral-400">({selectedVehicleModal.reviewsCount} reviews)</span>
                    </div>
                  </div>

                  {/* Specifications Grid */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-lg bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/80 dark:border-white/5">
                      <span className="text-[10px] text-stone-500 dark:text-neutral-400 block">Year</span>
                      <span className="font-semibold text-stone-900 dark:text-white">{selectedVehicleModal.year || '2024'}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/80 dark:border-white/5">
                      <span className="text-[10px] text-stone-500 dark:text-neutral-400 block">Engine / Fuel</span>
                      <span className="font-semibold text-stone-900 dark:text-white">{selectedVehicleModal.fuel || 'Petrol'}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/80 dark:border-white/5">
                      <span className="text-[10px] text-stone-500 dark:text-neutral-400 block">Transmission</span>
                      <span className="font-semibold text-stone-900 dark:text-white">{selectedVehicleModal.transmission || 'Automatic'}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/80 dark:border-white/5">
                      <span className="text-[10px] text-stone-500 dark:text-neutral-400 block">Mileage</span>
                      <span className="font-semibold text-stone-900 dark:text-white">{selectedVehicleModal.mileage || '0 km'}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 pt-3 border-t border-stone-200 dark:border-white/10 flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      handleVehicleAddToCart(selectedVehicleModal, e);
                      setSelectedVehicleModal(null);
                    }}
                    className="flex-1 py-2 px-4 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-black font-bold text-xs flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(217,119,6,0.3)] hover:brightness-110 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    onClick={() => setTestDriveSubmitted(true)}
                    className="py-2 px-4 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/15 text-stone-800 dark:text-white font-bold text-xs border border-stone-300 dark:border-white/20 cursor-pointer transition-colors"
                  >
                    {testDriveSubmitted ? 'Booked ✓' : 'Book Test Drive'}
                  </button>
                </div>

                {testDriveSubmitted && (
                  <p className="mt-2 text-[10px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Test drive scheduled! Our VIP concierge will contact you.</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
