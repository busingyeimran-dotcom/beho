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
  Tag,
  Smartphone,
  Laptop,
  Tablet,
  Watch,
  Tv,
  Camera,
  Gamepad2,
  Cable,
} from 'lucide-react';
import { ELECTRONIC_PRODUCTS, ElectronicProduct } from '../data/electronicsData';
import {
  getUserElectronicProducts,
  useUserListingsVersion,
} from '../data/userListingsStore';
import { orderWithPinnedPremium } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';

interface ElectronicsPageProps {
  onBackToHome: () => void;
  onOpenAutomotive?: () => void;
  onOpenHomeLiving?: () => void;
  onOpenRealEstate?: () => void;
  onOpenFashion?: () => void;
  onAddToCart: (item: any) => void;
  onSelectProduct?: (productId: string) => void;
  cartCount: number;
}

export const ElectronicsPage: React.FC<ElectronicsPageProps> = ({
  onBackToHome,
  onOpenAutomotive,
  onOpenHomeLiving,
  onOpenRealEstate,
  onOpenFashion,
  onAddToCart,
  onSelectProduct,
  cartCount,
}) => {
  const [selectedSubCategory, setSelectedSubCategory] = useState('All');
  const [selectedCategoryPill, setSelectedCategoryPill] = useState('Electronics');
  const [activeCatalogueSubmenu, setActiveCatalogueSubmenu] = useState('Electronics');
  const [sortBy, setSortBy] = useState('Popular');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>(['elec-1', 'elec-3', 'elec-5']);
  const [selectedProductModal, setSelectedProductModal] = useState<ElectronicProduct | null>(null);
  const [addedItemNotification, setAddedItemNotification] = useState<string | null>(null);
  const [activeTrustModal, setActiveTrustModal] = useState<string | null>(null);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleProductAddToCart = (p: ElectronicProduct, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart({
      id: p.id,
      title: p.title,
      category: p.category,
      price: p.price,
      priceRaw: p.priceRaw,
      rating: p.rating,
      reviewsCount: parseInt(p.reviewsCount) || 100,
      image: p.image,
      is3d: false,
      description: `${p.title} - ${p.subCategory}. ${p.specs || ''}`,
    });
    setAddedItemNotification(p.title);
    setTimeout(() => {
      setAddedItemNotification(null);
    }, 2800);
  };

  // 11 Horizontal Sector Pills matching the screenshot exactly
  const sectorPills = [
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

  // Electronics Subcategory Filters
  const subCategoryFilters = [
    'All',
    'Smartphones',
    'Laptops',
    'Tablets',
    'Smart Watches',
    'Audio',
    'TV & Home Theatre',
    'Cameras',
    'Gaming',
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
  const allElectronics = React.useMemo(
    () => [...getUserElectronicProducts(), ...ELECTRONIC_PRODUCTS],
    [listingsVersion]
  );

  // Filtered & Sorted Electronics
  const displayedElectronics = allElectronics.filter((p) => {
    if (selectedSubCategory !== 'All' && p.category !== selectedSubCategory) {
      return false;
    }
    if (!selectedCategoryFilter) return true;
    return p.category.toLowerCase().includes(selectedCategoryFilter.toLowerCase());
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

      {/* 1. TOP HEADER (Exact match to beho Gold Marketplace) */}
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
                {cartCount > 0 ? cartCount : 0}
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

      {/* 2. BODY LAYOUT: Left Sidebar + Main Electronics Feed */}
      <div className="flex-1 flex w-full max-w-[1720px] mx-auto">
        {/* LEFT SIDEBAR (Exact match to screenshot) */}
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
                <ChevronDown className="w-3 h-3 text-amber-400" />
              </div>

              {/* Submenu List */}
              <div className="mt-1 flex flex-col gap-0.5 pl-2">
                {catalogueSubmenu.map((sub) => {
                  const isCurrent = sub === 'Electronics';
                  return (
                    <button
                      key={sub}
                      onClick={() => {
                        setActiveCatalogueSubmenu(sub);
                        if (sub === 'Automotive' && onOpenAutomotive) {
                          onOpenAutomotive();
                        } else if (sub !== 'Electronics') {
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

            {/* Other Sidebar items */}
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
          {/* HERO BANNER: "Smarter Tech for a Better Tomorrow" with panoramic layout & golden glow */}
          <div className="relative w-full rounded-2xl overflow-hidden border border-amber-500/40 bg-[#090c13] shadow-[0_14px_34px_rgba(32,22,8,0.14)] dark:shadow-[0_0_35px_rgba(234,179,8,0.2)] my-2 p-5 sm:p-6 lg:p-7 flex flex-col lg:flex-row items-center justify-between gap-6 group">
            {/* Background Image overlay with smooth ambient lighting */}
            <div className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none">
              <img
                src="/assets/electronics/hero_electronics.jpg"
                alt="Smarter Tech"
                className="w-full h-full object-cover mkt-dark-card-img"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#07090f] via-[#090d16]/90 to-transparent pointer-events-none z-0" />

            {/* Left Carousel Chevron Hotspot */}
            <button
              onClick={() => setHeroSlideIndex((prev) => (prev > 0 ? prev - 1 : 3))}
              aria-label="Previous Slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 border border-white/20 hover:border-amber-400 text-white flex items-center justify-center cursor-pointer transition-all shadow-lg backdrop-blur-sm z-20"
            >
              <ChevronLeft className="w-4 h-4 text-amber-300" />
            </button>

            {/* Right Carousel Chevron Hotspot */}
            <button
              onClick={() => setHeroSlideIndex((prev) => (prev < 3 ? prev + 1 : 0))}
              aria-label="Next Slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 border border-white/20 hover:border-amber-400 text-white items-center justify-center cursor-pointer transition-all shadow-lg backdrop-blur-sm z-20"
            >
              <ChevronRight className="w-4 h-4 text-amber-300" />
            </button>

            {/* Left Content */}
            <div className="relative z-10 max-w-sm sm:max-w-md shrink-0 pl-6 sm:pl-8">
              <span className="text-[10px] font-bold tracking-[0.2em] text-amber-400 uppercase block mb-1.5">
                ELECTRONICS & GADGETS
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold text-white tracking-tight font-['Outfit'] leading-tight">
                Smarter Tech <br className="hidden sm:inline" />
                for a Better Tomorrow
              </h1>
              <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                Top brands. Latest gadgets. Unbeatable prices.
                <br />
                Discover the future, today.
              </p>
              <div className="flex items-center gap-3 mt-4">
                <button
                  onClick={() => {
                    const el = document.getElementById('electronics-grid');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="py-2 px-6 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-[0_0_15px_rgba(234,179,8,0.35)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  <span>Shop Electronics</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Slide Indicator Dots */}
              <div className="flex items-center gap-2 mt-4">
                {[0, 1, 2, 3].map((dot) => (
                  <button
                    key={dot}
                    onClick={() => setHeroSlideIndex(dot)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      heroSlideIndex === dot
                        ? 'w-5 bg-amber-400 shadow-[0_0_8px_rgba(234,179,8,1)]'
                        : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                    title={`Slide ${dot + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Center: Hero Tech Products showcase */}
            <div className="relative z-10 flex-1 max-w-md hidden md:flex items-center justify-center">
              <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shadow-2xl border border-amber-500/30 group">
                <img
                  src="/assets/electronics/hero_electronics.jpg"
                  alt="High Tech Setup"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                <span className="absolute bottom-2 left-3 text-[10px] font-bold text-amber-300 drop-shadow">
                  2025 Flagship Tech Collection
                </span>
              </div>
            </div>

            {/* Right: 4 Vertically Stacked Trust Badges in dedicated glass card matching screenshot */}
            <div className="relative z-10 shrink-0 w-full sm:w-auto p-3.5 rounded-2xl bg-black/45 backdrop-blur-md border border-amber-500/35 shadow-[0_0_20px_rgba(234,179,8,0.12)] flex flex-col gap-3">
              <div
                onClick={() => setActiveTrustModal('Original Products: Guaranteed 100% genuine with factory seal and manufacturer warranty.')}
                className="flex items-center gap-2.5 cursor-pointer hover:bg-white/5 p-1 rounded-lg transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white leading-tight">Original Products</h4>
                  <p className="text-[9px] text-neutral-400">100% genuine</p>
                </div>
              </div>

              <div
                onClick={() => setActiveTrustModal('Fast Delivery: Same-day express dispatch across Kampala and express transit across Uganda.')}
                className="flex items-center gap-2.5 cursor-pointer hover:bg-white/5 p-1 rounded-lg transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                  <Truck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white leading-tight">Fast Delivery</h4>
                  <p className="text-[9px] text-neutral-400">Across Uganda</p>
                </div>
              </div>

              <div
                onClick={() => setActiveTrustModal('Secure Payments: Safe escrow transactions via Mobile Money, Visa, Mastercard, and Bank Transfer.')}
                className="flex items-center gap-2.5 cursor-pointer hover:bg-white/5 p-1 rounded-lg transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                  <Lock className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white leading-tight">Secure Payments</h4>
                  <p className="text-[9px] text-neutral-400">Safe & trusted</p>
                </div>
              </div>

              <div
                onClick={() => setActiveTrustModal('24/7 Support: Live chat, phone, and technical support specialists available 24/7.')}
                className="flex items-center gap-2.5 cursor-pointer hover:bg-white/5 p-1 rounded-lg transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                  <Headphones className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white leading-tight">24/7 Support</h4>
                  <p className="text-[9px] text-neutral-400">We're always here</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3. HORIZONTAL SECTOR SELECTOR (11 Tiles with glowing All and Electronics) */}
          <div className="my-3.5 grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2">
            {sectorPills.map((p) => {
              const Icon = p.icon;
              const isGlowPill = p.id === 'All' || p.id === 'Electronics';

              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedCategoryPill(p.id);
                    if (p.id === 'Automotive' && onOpenAutomotive) {
                      onOpenAutomotive();
                    } else if (p.id !== 'Electronics' && p.id !== 'All') {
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

          {/* Subcategory Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none my-2.5">
            <span className="text-[10px] text-stone-500 dark:text-neutral-400 font-bold uppercase tracking-wider shrink-0 mr-1">
              Category:
            </span>
            {subCategoryFilters.map((sub) => {
              const isCurrent = selectedSubCategory === sub;
              return (
                <button
                  key={sub}
                  onClick={() => setSelectedSubCategory(sub)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-[0_4px_12px_rgba(217,119,6,0.28)] dark:shadow-[0_0_12px_rgba(234,179,8,0.4)]'
                      : 'bg-white dark:bg-[#101420] text-stone-700 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white border border-stone-200/90 dark:border-white/10 hover:border-amber-500/50 dark:hover:border-white/20'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>

          {/* 4. SECTION HEADER: "Featured Electronics" */}
          <div id="electronics-grid" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pt-1">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-tight font-['Outfit']">
                Featured Electronics
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
                Premium electronics, handpicked for you.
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

          {/* 5. ELECTRONICS CATALOGUE CARDS (Top 2 Pinned Premium in translucent pink-glass panel + verified seller provenance) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 lg:gap-3">
            {orderWithPinnedPremium(
              displayedElectronics,
              (p) => p.id,
              (p) => ({
                isUserPosted: p.id.startsWith('user-prod-'),
              }),
              2
            ).map(({ item: p, isPinnedPremium, meta }) => {
              const isFav = wishlist.includes(p.id);

              return (
                <div
                  key={p.id}
                  onClick={() => (onSelectProduct ? onSelectProduct(p.id) : setSelectedProductModal(p))}
                  className={`group relative rounded-2xl transition-all duration-200 overflow-hidden flex flex-col justify-between cursor-pointer ${getCatalogueCardSurfaceClasses(
                    isPinnedPremium
                  )}`}
                >
                  {/* Card Top: Product Photography with Pinned Premium / Badge & Heart */}
                  <div className="relative w-full aspect-[4/3] mkt-media-stage overflow-hidden flex items-center justify-center">
                    <div className="absolute top-2 left-2 z-20">
                      {isPinnedPremium ? (
                        <PinnedPremiumCornerTag />
                      ) : (
                        <span
                          className={`text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full shadow-md ${
                            p.badge === 'Bestseller' || p.badge === 'Best Seller'
                              ? 'bg-[#c59a3f] text-black'
                              : p.badge === 'New'
                              ? 'bg-[#2dd4bf] text-black'
                              : 'bg-[#34d399] text-black'
                          }`}
                        >
                          {p.badge}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => toggleWishlist(p.id, e)}
                      aria-label="Wishlist"
                      className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-black/50 hover:bg-black/80 flex items-center justify-center text-white cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-md backdrop-blur-sm"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] ${
                          isFav ? 'fill-red-500 text-red-500 scale-110' : 'text-white/90 hover:text-white'
                        }`}
                      />
                    </button>

                    <img
                      src={p.image}
                      alt={p.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 mkt-dark-card-img"
                    />

                    <span className="absolute bottom-1.5 left-2 z-10 text-[9px] text-amber-400 font-bold opacity-85 drop-shadow">
                      ✦
                    </span>
                    <span className="absolute bottom-1.5 right-2 z-10 text-[9px] text-amber-400 font-bold opacity-85 drop-shadow">
                      360°
                    </span>
                  </div>

                  {/* Card Info Details */}
                  <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between text-left">
                    <div>
                      <h3 className="text-[12px] font-bold text-stone-900 dark:text-white tracking-tight truncate leading-tight group-hover:text-amber-800 dark:group-hover:text-amber-300 transition-colors">
                        {p.title}
                      </h3>
                      <span className="text-[10px] text-sky-700 dark:text-[#38bdf8] font-semibold block mt-0.5 truncate">
                        {p.subCategory}
                      </span>

                      <div className="mt-1.5 flex items-baseline justify-between gap-1">
                        <div className="flex items-baseline gap-1.5 min-w-0">
                          <span
                            className={`text-[12px] font-black tracking-tight tabular-nums truncate ${
                              isPinnedPremium
                                ? 'text-rose-700 dark:text-rose-300'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {p.price}
                          </span>
                          {p.originalPrice && (
                            <span className="text-[9.5px] text-stone-400 dark:text-neutral-500 line-through font-normal truncate hidden sm:inline">
                              {p.originalPrice}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5 text-[9.5px] shrink-0 tabular-nums">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
                          <span className="font-bold text-stone-900 dark:text-white">{p.rating}</span>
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

          {/* 6. LIMITED TIME OFFER - TECH DEALS YOU'LL LOVE BANNER */}
          <div className="relative w-full rounded-2xl overflow-hidden border border-amber-500/40 bg-[#090c13] p-5 my-5 shadow-[0_14px_32px_rgba(32,22,8,0.14)] dark:shadow-[0_0_30px_rgba(234,179,8,0.2)] flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Background image ambient layer */}
            <div className="w-full md:w-64 aspect-[16/10] overflow-hidden rounded-xl shrink-0 flex items-center justify-center shadow-md border border-white/10">
              <img
                src="/assets/electronics/tech_deals_banner.jpg"
                alt="Tech Deals"
                className="w-full h-full object-cover rounded-xl mkt-dark-card-img"
              />
            </div>

            {/* Center Content */}
            <div className="max-w-md text-left">
              <span className="text-[10px] font-bold tracking-[0.2em] text-amber-400 uppercase block mb-1">
                LIMITED TIME OFFER
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit']">
                Tech Deals You'll Love
              </h2>
              <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                Get the best prices on top electronics. Limited time only.
              </p>
              <button
                onClick={() => {
                  const el = document.getElementById('electronics-grid');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-3.5 py-1.5 px-5 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-[0_0_15px_rgba(234,179,8,0.35)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                <span>Explore Deals</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Right: 3 Benefit Items in dedicated glass panel matching screenshot */}
            <div className="shrink-0 p-3.5 rounded-2xl bg-black/45 backdrop-blur-md border border-amber-500/35 shadow-[0_0_20px_rgba(234,179,8,0.12)] flex flex-col gap-2.5 text-left">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white">Top Global Brands</h4>
                  <p className="text-[9px] text-neutral-400">Apple, Samsung, Sony, etc.</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                  <Tag className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white">Exclusive Discounts</h4>
                  <p className="text-[9px] text-neutral-400">Save more, always</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                  <RotateCcw className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white">Easy Returns</h4>
                  <p className="text-[9px] text-neutral-400">Hassle-free returns</p>
                </div>
              </div>
            </div>
          </div>

          {/* 7. FOUR TRUST PILLARS BAR with Glowing Amber Badges */}
          <div className="my-5 p-4 rounded-2xl bg-white dark:bg-[#0a0d14] border border-stone-200/90 dark:border-white/[0.08] shadow-[0_8px_22px_rgba(32,22,8,0.05)] dark:shadow-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-[0_0_14px_rgba(234,179,8,0.2)] dark:shadow-[0_0_14px_rgba(234,179,8,0.25)]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">100% Genuine Products</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">Authenticity guaranteed</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-[0_0_14px_rgba(234,179,8,0.2)] dark:shadow-[0_0_14px_rgba(234,179,8,0.25)]">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">Secure Transactions</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">Your safety is our priority</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-[0_0_14px_rgba(234,179,8,0.2)] dark:shadow-[0_0_14px_rgba(234,179,8,0.25)]">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">Fast & Reliable Delivery</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">Across Uganda</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-[0_0_14px_rgba(234,179,8,0.2)] dark:shadow-[0_0_14px_rgba(234,179,8,0.25)]">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">Dedicated Support</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">We're here to help</p>
              </div>
            </div>
          </div>

          {/* 8. FOOTER (Exact structure & styling from pic) */}
          <footer className="mt-8 pt-8 pb-4 border-t border-stone-200/90 dark:border-white/[0.08] text-xs text-stone-500 dark:text-neutral-400 text-left">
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
                  <li><a href="#electronics-grid" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">Catalogue</a></li>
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
                <div className="flex items-center bg-white dark:bg-[#101420] border border-stone-200 dark:border-white/10 rounded-full p-1 pl-3 shadow-inner">
                  <input
                    type="email"
                    placeholder="Enter your email address..."
                    className="w-full bg-transparent text-[10px] text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none"
                  />
                  <button className="w-6 h-6 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black flex items-center justify-center hover:brightness-110 shrink-0 cursor-pointer shadow-[0_0_8px_rgba(234,179,8,0.4)]">
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Col 5: Better Tech / Bigger Dreams Promo Card */}
              <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#fffaf0] to-[#f4ece0] dark:from-[#0e121b] dark:to-[#0e121b] border border-amber-500/35 dark:border-amber-500/30 p-3 flex flex-col justify-between shadow-[0_8px_20px_rgba(180,120,20,0.1)] dark:shadow-[0_0_15px_rgba(234,179,8,0.12)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-amber-500/35 dark:border-amber-400/30 shadow-md mkt-media-stage">
                    <img
                      src="/assets/electronics/hero_electronics.jpg"
                      alt="Better Tech"
                      className="w-full h-full object-cover mkt-dark-card-img"
                    />
                  </div>
                  <div className="text-left">
                    <h5 className="text-[11px] font-bold text-amber-800 dark:text-amber-400 leading-tight">Better Tech</h5>
                    <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400">Bigger Dreams</p>
                  </div>
                </div>
                <p className="text-[9px] text-stone-600 dark:text-neutral-400 mt-2">
                  Join thousands of creators and professionals on beho.
                </p>
                <button
                  onClick={() => {
                    const el = document.getElementById('electronics-grid');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-2.5 py-1.5 px-3 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-black font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer shadow-[0_0_12px_rgba(234,179,8,0.3)] hover:brightness-110 transition-all"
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
                <a href="#" className="hover:text-stone-900 dark:hover:text-neutral-400">Privacy</a>
                <a href="#" className="hover:text-stone-900 dark:hover:text-neutral-400">Terms</a>
                <a href="#" className="hover:text-stone-900 dark:hover:text-neutral-400">Cookies</a>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* FILTER MODAL */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-[#0d101a] border border-amber-500/40 dark:border-amber-500/30 rounded-2xl p-5 text-left shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-[0_0_40px_rgba(234,179,8,0.2)]">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
              <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">Filter Electronics by Category</h3>
              <button onClick={() => setShowFilterModal(false)} className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Smartphones', 'Laptops', 'Tablets', 'Smart Watches', 'Audio', 'TV & Home Theatre', 'Cameras', 'Gaming'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategoryFilter(selectedCategoryFilter === cat ? null : cat);
                    setShowFilterModal(false);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategoryFilter === cat
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-[0_0_12px_rgba(234,179,8,0.4)]'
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
          <div className="relative w-full max-w-md bg-white dark:bg-[#0d101a] border border-amber-500/40 rounded-2xl p-5 text-left shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-[0_0_40px_rgba(234,179,8,0.25)]">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">beho Assurance</h3>
              </div>
              <button onClick={() => setActiveTrustModal(null)} className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-4 text-xs text-stone-600 dark:text-neutral-200 leading-relaxed">
              {activeTrustModal}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setActiveTrustModal(null)}
                className="py-1.5 px-4 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs cursor-pointer shadow-[0_0_12px_rgba(234,179,8,0.3)] hover:brightness-110"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT DETAILS MODAL */}
      {selectedProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#0c0f18] border border-amber-500/45 dark:border-amber-500/40 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(32,22,8,0.24)] dark:shadow-[0_0_50px_rgba(234,179,8,0.25)] p-5 text-left">
            <button
              onClick={() => setSelectedProductModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col md:flex-row gap-5">
              <div className="w-full md:w-1/2 aspect-[4/3] rounded-xl overflow-hidden mkt-media-stage p-2 flex items-center justify-center border border-stone-200/80 dark:border-white/10">
                <img
                  src={selectedProductModal.image}
                  alt={selectedProductModal.title}
                  className="w-full h-full object-cover rounded-lg mkt-dark-card-img"
                />
              </div>

              <div className="w-full md:w-1/2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wider text-sky-700 dark:text-[#38bdf8] uppercase">
                      {selectedProductModal.subCategory}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/15 dark:bg-amber-400/20 text-amber-800 dark:text-amber-300 border border-amber-500/35 dark:border-amber-400/30">
                      {selectedProductModal.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-stone-900 dark:text-white mt-1 font-['Outfit']">
                    {selectedProductModal.title}
                  </h3>

                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-xl font-black text-amber-700 dark:text-amber-400 tracking-tight">
                      {selectedProductModal.price}
                    </span>
                    <span className="text-xs text-stone-400 dark:text-neutral-500 line-through font-normal">
                      {selectedProductModal.originalPrice}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1.5 text-xs text-stone-600 dark:text-neutral-300">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400" />
                      <span className="font-bold text-stone-900 dark:text-white">{selectedProductModal.rating}</span>
                      <span className="text-stone-500 dark:text-neutral-400">({selectedProductModal.reviewsCount} reviews)</span>
                    </div>
                  </div>

                  {/* Specifications */}
                  <div className="mt-3.5 p-2.5 rounded-lg bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/80 dark:border-white/5 text-xs space-y-1.5">
                    <div>
                      <span className="text-[10px] text-stone-500 dark:text-neutral-400 block font-semibold">Features & Specs</span>
                      <p className="text-[11px] text-stone-800 dark:text-neutral-200 mt-0.5">{selectedProductModal.specs}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 dark:text-neutral-400 block font-semibold">Warranty</span>
                      <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium mt-0.5">{selectedProductModal.warranty}</p>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="mt-4 pt-3 border-t border-stone-200 dark:border-white/10 flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      handleProductAddToCart(selectedProductModal, e);
                      setSelectedProductModal(null);
                    }}
                    className="w-full py-2 px-4 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-black font-bold text-xs flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(234,179,8,0.3)] hover:brightness-110 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
