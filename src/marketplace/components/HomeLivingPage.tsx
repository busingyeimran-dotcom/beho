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
  Home as HomeIcon,
  Sparkles as SparklesIcon,
  ShoppingBag,
  Wrench,
  X,
  Mail,
  Lock,
  Tag,
  LayoutGrid,
  Armchair,
  Lamp,
  CookingPot,
  Bed,
  Archive,
  Leaf,
  Coffee,
  MoreHorizontal,
  Building,
  Box as BoxIcon,
  Award,
  ArrowUp,
} from 'lucide-react';
import {
  HOME_LIVING_PRODUCTS,
  HomeLivingProduct,
  TOP_HOME_BRANDS,
} from '../data/homeLivingData';
import {
  getUserHomeLivingProducts,
  useUserListingsVersion,
} from '../data/userListingsStore';
import { orderWithPinnedPremium } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';

interface HomeLivingPageProps {
  onBackToHome: () => void;
  onOpenAutomotive?: () => void;
  onOpenElectronics?: () => void;
  onOpenRealEstate?: () => void;
  onOpenFashion?: () => void;
  onAddToCart: (item: any) => void;
  onSelectProduct?: (productId: string) => void;
  cartCount: number;
}

export const HomeLivingPage: React.FC<HomeLivingPageProps> = ({
  onBackToHome,
  onOpenAutomotive,
  onOpenElectronics,
  onOpenRealEstate,
  onOpenFashion,
  onAddToCart,
  onSelectProduct,
  cartCount,
}) => {
  const [selectedCategoryTile, setSelectedCategoryTile] = useState('All');
  const [activeCatalogueSubmenu, setActiveCatalogueSubmenu] = useState('Home & Living');
  const [sortBy, setSortBy] = useState('Popular');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>(['home-1', 'home-4', 'home-8']);
  const [selectedProductModal, setSelectedProductModal] = useState<HomeLivingProduct | null>(null);
  const [addedItemNotification, setAddedItemNotification] = useState<string | null>(null);
  const [activeTrustModal, setActiveTrustModal] = useState<string | null>(null);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleProductAddToCart = (p: HomeLivingProduct, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart({
      id: p.id,
      title: p.title,
      category: p.category,
      price: p.price,
      priceRaw: p.priceRaw,
      rating: p.rating,
      reviewsCount: parseInt(p.reviewsCount) || 500,
      image: p.photo,
      is3d: false,
      description: `${p.title} - ${p.category}. ${p.description}`,
    });
    setAddedItemNotification(p.title);
    setTimeout(() => {
      setAddedItemNotification(null);
    }, 2800);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 10 Category Tiles matching the screenshot under the hero
  const categoryTiles = [
    { id: 'All', label: 'All', icon: LayoutGrid },
    { id: 'Furniture', label: 'Furniture', icon: Armchair },
    { id: 'Home Décor', label: 'Home Décor', icon: Lamp },
    { id: 'Kitchen & Dining', label: 'Kitchen & Dining', icon: CookingPot },
    { id: 'Bedding & Bath', label: 'Bedding & Bath', icon: Bed },
    { id: 'Lighting', label: 'Lighting', icon: SparklesIcon },
    { id: 'Storage & Organizers', label: 'Storage & Organizers', icon: Archive },
    { id: 'Garden & Outdoor', label: 'Garden & Outdoor', icon: Leaf },
    { id: 'Home Appliances', label: 'Home Appliances', icon: Coffee },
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
  const allHomeProducts = React.useMemo(
    () => [...getUserHomeLivingProducts(), ...HOME_LIVING_PRODUCTS],
    [listingsVersion]
  );

  // Filtered & Sorted Products
  const displayedProducts = allHomeProducts.filter((p) => {
    // Category Tile Filter
    if (selectedCategoryTile !== 'All') {
      if (selectedCategoryTile === 'Kitchen & Dining') {
        if (p.category !== 'Dining' && p.category !== 'Kitchen' && p.category !== 'Kitchen Appliances') {
          return false;
        }
      } else if (selectedCategoryTile === 'Bedding & Bath') {
        if (p.category !== 'Bedroom' && p.category !== 'Bedding & Bath') {
          return false;
        }
      } else if (selectedCategoryTile === 'Home Appliances') {
        if (p.category !== 'Kitchen Appliances') {
          return false;
        }
      } else if (selectedCategoryTile === 'Storage & Organizers') {
        if (p.category !== 'Storage') {
          return false;
        }
      } else if (p.category !== selectedCategoryTile) {
        return false;
      }
    }

    // Brand Filter
    if (selectedBrandFilter && !p.brand.toLowerCase().includes(selectedBrandFilter.toLowerCase())) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === 'Price: Low to High') return a.priceRaw - b.priceRaw;
    if (sortBy === 'Price: High to Low') return b.priceRaw - a.priceRaw;
    if (sortBy === 'Rating') return b.rating - a.rating;
    return 0; // Popular
  });

  return (
    <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#06080d] text-stone-900 dark:text-[#f1f3f7] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-amber-500/30 selection:text-amber-950 dark:selection:text-amber-200 transition-colors duration-200">
      {/* Toast Notification for Add to Cart */}
      {addedItemNotification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white dark:bg-[#111522] border border-amber-500 dark:border-amber-400 text-amber-800 dark:text-amber-300 text-xs shadow-[0_12px_30px_rgba(32,22,8,0.16)] dark:shadow-[0_0_25px_rgba(234,179,8,0.4)] animate-in slide-in-from-bottom-3 duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Added <strong>{addedItemNotification}</strong> to Cart!</span>
        </div>
      )}

      {/* 1. TOP HEADER (Exact match to beho Gold Marketplace Header) */}
      <header className="sticky top-0 z-40 w-full bg-[#fcfaf5]/95 dark:bg-[#07090f]/95 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08] shadow-[0_2px_14px_rgba(32,22,8,0.04)] dark:shadow-none px-4 py-2.5">
        <div className="flex items-center justify-between gap-4 max-w-[1720px] mx-auto w-full">
          {/* Logo */}
          <div className="flex items-center cursor-pointer shrink-0" onClick={onBackToHome}>
            <BehoBrandLockup iconSize={22} wordmarkHeight={16} framed={true} />
          </div>

          {/* Search Bar with "All" dropdown */}
          <div className="hidden md:flex items-center flex-1 max-w-xl mx-4">
            <div className="relative w-full flex items-center bg-white dark:bg-[#101420] border border-stone-200 dark:border-white/10 rounded-full py-1.5 pl-3.5 pr-2 focus-within:border-amber-500/70 dark:focus-within:border-amber-400/60 shadow-sm dark:shadow-inner">
              <Search className="w-4 h-4 text-stone-400 dark:text-neutral-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search for products, brands, sellers..."
                className="w-full bg-transparent text-xs text-stone-900 dark:text-neutral-200 placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none"
              />
              <div className="flex items-center gap-1 shrink-0 pl-2 border-l border-stone-200 dark:border-white/10 text-xs text-stone-600 dark:text-neutral-300 font-medium cursor-pointer hover:text-stone-900 dark:hover:text-white">
                <span>All</span>
                <ChevronDown className="w-3 h-3 text-stone-400 dark:text-neutral-400" />
              </div>
            </div>
          </div>

          {/* Right Icons: Bell, Cart, User Profile */}
          <div className="flex items-center gap-3 shrink-0">
            <button aria-label="Notifications" className="p-1.5 rounded-full text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/70 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
            </button>

            <button aria-label="Cart" className="relative p-1.5 rounded-full text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/70 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <ShoppingCart className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 flex items-center justify-center text-[9px] font-black text-black bg-gradient-to-r from-amber-400 to-amber-500 rounded-full shadow-[0_0_8px_rgba(234,179,8,0.7)]">
                {cartCount > 0 ? cartCount : 2}
              </span>
            </button>

            {/* Imran Kallisa Profile */}
            <div className="flex items-center gap-2 pl-1.5 pr-2 py-0.5 rounded-full border border-stone-200 dark:border-white/10 bg-white/80 dark:bg-transparent hover:bg-stone-100 dark:hover:bg-white/5 cursor-pointer">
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

      {/* 2. BODY LAYOUT: Left Sidebar + Main Home & Living Feed */}
      <div className="flex-1 flex w-full max-w-[1720px] mx-auto">
        {/* LEFT SIDEBAR (Exact match to screenshot) */}
        <aside className="w-52 shrink-0 hidden lg:flex flex-col justify-between py-3 px-2.5 bg-[#f4f0e8] dark:bg-[#070a10] border-r border-stone-200/90 dark:border-white/[0.07] min-h-[calc(100vh-65px)] select-none text-left">
          <div className="flex flex-col gap-1">
            {/* Home Link */}
            <button
              onClick={onBackToHome}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-all cursor-pointer text-left"
            >
              <HomeIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Home</span>
            </button>

            {/* Catalogue Menu (Expanded & Active with Home & Living Highlighted) */}
            <div className="rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#f7ebd4] dark:from-[#231b0e] dark:to-[#181208] border border-amber-500/45 shadow-[0_8px_20px_rgba(180,120,20,0.12)] dark:shadow-[0_0_20px_rgba(234,179,8,0.22)] p-1.5">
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
                  const isCurrent = sub === 'Home & Living';
                  return (
                    <button
                      key={sub}
                      onClick={() => {
                        setActiveCatalogueSubmenu(sub);
                        if (sub === 'Automotive' && onOpenAutomotive) {
                          onOpenAutomotive();
                        } else if (sub === 'Electronics' && onOpenElectronics) {
                          onOpenElectronics();
                        } else if (sub !== 'Home & Living') {
                          onBackToHome();
                        }
                      }}
                      className={`flex items-center gap-2 px-2 py-1 rounded text-[11px] transition-colors text-left cursor-pointer ${
                        isCurrent
                          ? 'text-amber-900 dark:text-amber-300 font-bold bg-amber-500/20 shadow-sm'
                          : 'text-stone-600 dark:text-neutral-400 hover:text-stone-950 dark:hover:text-neutral-200 hover:bg-amber-500/10 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-amber-600 dark:bg-amber-400 shadow-[0_0_8px_rgba(234,179,8,1)]' : 'bg-transparent'}`} />
                      <span className="truncate">{sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Other Sidebar items */}
            <div className="pt-2 flex flex-col gap-0.5">
              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <SparklesIcon className="w-3.5 h-3.5" />
                <span>3D Library</span>
              </button>

              <button className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Messages</span>
                </div>
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-black font-extrabold text-[9px] shadow-[0_0_6px_rgba(234,179,8,0.5)]">
                  5
                </span>
              </button>

              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <Truck className="w-3.5 h-3.5" />
                <span>Orders</span>
              </button>

              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <Heart className="w-3.5 h-3.5" />
                <span>Favourites</span>
              </button>

              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Wallet</span>
              </button>

              <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/5 transition-colors text-left cursor-pointer">
                <Wrench className="w-3.5 h-3.5" />
                <span>Settings</span>
              </button>
            </div>
          </div>

          {/* Bottom Card: beho Premium with Crown & Glow */}
          <div className="pt-3">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#fffbf2] to-[#f4e8cf] dark:from-[#151926] dark:to-[#0a0d14] border border-amber-500/40 dark:border-amber-500/35 p-3 text-center shadow-[0_8px_20px_rgba(180,120,20,0.12)] dark:shadow-[0_0_20px_rgba(234,179,8,0.22)] group">
              <div className="mx-auto w-8 h-8 mb-1.5 rounded-full bg-amber-500/15 dark:bg-amber-400/20 border border-amber-500/35 dark:border-amber-400/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shadow-[0_0_10px_rgba(234,179,8,0.25)]">
                <Crown className="w-4 h-4 fill-amber-600 dark:fill-amber-400" />
              </div>
              <h4 className="text-[11px] font-bold text-stone-900 dark:text-white tracking-tight">beho Premium</h4>
              <p className="text-[9px] text-stone-600 dark:text-neutral-400 mt-0.5 leading-snug">
                Get exclusive deals, faster delivery and more.
              </p>
              <button className="w-full mt-2.5 py-1 px-2.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-[10px] shadow-[0_0_15px_rgba(234,179,8,0.35)] hover:brightness-110 active:scale-95 transition-all cursor-pointer">
                Upgrade Now
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT STREAM */}
        <main className="flex-1 min-w-0 px-3 sm:px-4 lg:px-5 py-3 overflow-x-hidden text-left">
          {/* HERO BANNER: "Beautiful Homes Start Here" (Exact replica with panoramic luxury interior) */}
          <div className="relative w-full rounded-2xl overflow-hidden border border-amber-500/45 dark:border-amber-500/40 bg-[#090c13] shadow-[0_18px_40px_rgba(32,22,8,0.16)] dark:shadow-[0_0_35px_rgba(234,179,8,0.2)] my-2">
            <div className="relative w-full aspect-[852/222] min-h-[195px] sm:min-h-[220px]">
              <img
                src="/assets/homeliving/hero_homeliving_full.jpg"
                alt="Beautiful Homes Start Here - Modern Luxury Penthouse Living Room"
                className="w-full h-full object-cover block select-none pointer-events-none mkt-dark-card-img"
              />

              {/* Interactive Overlays on top of the exact artwork */}
              {/* 1. Left Arrow Hotspot */}
              <button
                onClick={() => setHeroSlideIndex((prev) => (prev > 0 ? prev - 1 : 3))}
                aria-label="Previous Slide"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 border border-white/20 hover:border-amber-400 text-white flex items-center justify-center cursor-pointer transition-all shadow-lg backdrop-blur-sm z-20 group"
              >
                <ChevronLeft className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
              </button>

              {/* 2. Shop Home & Living Button Hotspot */}
              <button
                onClick={() => {
                  const el = document.getElementById('homeliving-grid');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="absolute left-[3.5%] bottom-[13%] w-[18%] min-w-[120px] max-w-[180px] h-[21%] rounded-full opacity-0 hover:opacity-20 active:opacity-40 bg-white transition-opacity cursor-pointer z-20"
                title="Shop Home & Living"
              />

              {/* 3. Trust Badges Interactive Hotspots (Right Panel) */}
              <div
                onClick={() => setActiveTrustModal('Premium Quality: Handcrafted from solid hardwoods, sintered stone, and aerospace-grade structural alloys with 5-year structural warranty.')}
                className="absolute right-[2%] top-[8%] w-[17%] h-[20%] cursor-pointer z-20 rounded-lg hover:bg-amber-400/10 transition-colors"
                title="Premium Quality"
              />
              <div
                onClick={() => setActiveTrustModal('Fast Delivery: White-glove direct delivery with in-room placement and assembly across Uganda.')}
                className="absolute right-[2%] top-[30%] w-[17%] h-[20%] cursor-pointer z-20 rounded-lg hover:bg-amber-400/10 transition-colors"
                title="Fast Delivery Across Uganda"
              />
              <div
                onClick={() => setActiveTrustModal('Secure Payments: Safe escrow payments. Your funds are protected until complete inspection and sign-off.')}
                className="absolute right-[2%] top-[52%] w-[17%] h-[20%] cursor-pointer z-20 rounded-lg hover:bg-amber-400/10 transition-colors"
                title="Secure Payments & Escrow"
              />
              <div
                onClick={() => setActiveTrustModal('24/7 Support: Dedicated interior design specialists and customer care representatives on standby.')}
                className="absolute right-[2%] top-[74%] w-[17%] h-[20%] cursor-pointer z-20 rounded-lg hover:bg-amber-400/10 transition-colors"
                title="24/7 Home Concierge Support"
              />
            </div>
          </div>

          {/* 3. HORIZONTAL CATEGORY TILES (10 Tiles from Screenshot with glowing All) */}
          <div className="my-3.5 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
            {categoryTiles.map((tile) => {
              const Icon = tile.icon;
              const isSelected = selectedCategoryTile === tile.id;

              return (
                <button
                  key={tile.id}
                  onClick={() => setSelectedCategoryTile(tile.id)}
                  className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#fff8e6] dark:bg-[#231b0e] border-amber-500 dark:border-amber-400 text-amber-800 dark:text-amber-400 shadow-[0_6px_16px_rgba(180,120,20,0.16)] dark:shadow-[0_0_16px_rgba(234,179,8,0.3)]'
                      : 'bg-white dark:bg-[#0d1019] border-stone-200/90 dark:border-white/10 text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:border-amber-500/50 dark:hover:border-white/20 shadow-[0_2px_8px_rgba(32,22,8,0.04)] dark:shadow-none'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-semibold truncate w-full text-center">{tile.label}</span>
                  {/* Bottom indicator dash */}
                  <span
                    className={`block rounded-full ${
                      isSelected ? 'w-4 h-0.5 bg-amber-600 dark:bg-amber-400 shadow-[0_0_6px_rgba(234,179,8,0.8)]' : 'w-2.5 h-0.5 bg-stone-300 dark:bg-neutral-700/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* 4. SECTION HEADER: "Featured Home & Living" */}
          <div id="homeliving-grid" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pt-1">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-tight font-['Outfit']">
                Featured Home & Living
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
                Handpicked essentials to make your space more beautiful and comfortable.
              </p>
            </div>

            {/* Sort & Filter Controls */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="py-1 px-3 rounded-lg bg-white dark:bg-[#111522] border border-stone-200 dark:border-white/10 text-xs text-stone-700 dark:text-neutral-300 flex items-center gap-1.5 hover:border-amber-500/60 dark:hover:border-amber-400/50 cursor-pointer transition-colors shadow-sm dark:shadow-none"
                >
                  <span>Sort by: {sortBy}</span>
                  <ChevronDown className="w-3 h-3 text-stone-400 dark:text-neutral-400" />
                </button>

                {showSortDropdown && (
                  <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#111522] border border-stone-200 dark:border-white/15 rounded-xl shadow-[0_14px_30px_rgba(32,22,8,0.14)] dark:shadow-2xl z-30 p-1 text-xs backdrop-blur-md">
                    {['Popular', 'Price: Low to High', 'Price: High to Low', 'Rating'].map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setSortBy(option);
                          setShowSortDropdown(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded cursor-pointer transition-colors ${
                          sortBy === option ? 'text-amber-800 dark:text-amber-300 font-bold bg-amber-500/15 dark:bg-amber-500/10' : 'text-stone-700 dark:text-neutral-200 hover:bg-stone-100 dark:hover:bg-white/5'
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
                className="py-1 px-3 rounded-lg bg-white dark:bg-[#111522] border border-stone-200 dark:border-white/10 text-xs text-stone-700 dark:text-neutral-300 flex items-center gap-1.5 hover:border-amber-500/60 dark:hover:border-amber-400/50 cursor-pointer transition-colors shadow-sm dark:shadow-none"
              >
                <SlidersHorizontal className="w-3 h-3 text-stone-400 dark:text-neutral-400" />
                <span>Filter</span>
              </button>
            </div>
          </div>

          {/* Active Filter Chip */}
          {selectedBrandFilter && (
            <div className="mb-3 flex items-center gap-2 text-xs">
              <span className="text-stone-500 dark:text-neutral-400">Brand filter:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/40 text-amber-800 dark:text-amber-300 font-medium flex items-center gap-1 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                {selectedBrandFilter}
                <X className="w-3 h-3 cursor-pointer hover:text-stone-950 dark:hover:text-white" onClick={() => setSelectedBrandFilter(null)} />
              </span>
            </div>
          )}

          {/* 5. HOME & LIVING CATALOGUE CARDS (Top 2 Pinned Premium in translucent pink-glass panel + verified seller provenance) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 lg:gap-3">
            {orderWithPinnedPremium(
              displayedProducts,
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
                  className={`group relative rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 cursor-pointer text-left select-none ${getCatalogueCardSurfaceClasses(
                    isPinnedPremium
                  )}`}
                >
                  <div className="relative w-full aspect-[4/3] overflow-hidden mkt-media-stage">
                    <img
                      src={p.photo || p.fullCardImage}
                      alt={p.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover mkt-dark-card-img transition-transform duration-300 group-hover:scale-105"
                    />

                    <div className="absolute top-2 left-2 z-10">
                      {isPinnedPremium ? (
                        <PinnedPremiumCornerTag />
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-black/75 border border-white/15 text-[9px] font-bold text-amber-300">
                          {p.badge || p.category}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => toggleWishlist(p.id, e)}
                      aria-label="Toggle Favourite"
                      className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-black/60 hover:bg-black/85 border border-white/20 flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFav ? 'fill-red-500 text-red-500' : 'text-white/90 hover:text-white'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-stone-900 dark:text-white line-clamp-1 font-['Outfit'] group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                        {p.title}
                      </h3>
                      <p className="text-[10px] text-stone-500 dark:text-neutral-400 truncate mt-0.5">
                        {p.brand} · {p.category}
                      </p>

                      <div className="flex items-baseline justify-between gap-1 mt-1.5">
                        <span
                          className={`text-[11.5px] font-extrabold tabular-nums truncate ${
                            isPinnedPremium
                              ? 'text-rose-700 dark:text-rose-300'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {p.price}
                        </span>
                        <span className="flex items-center gap-0.5 text-[9.5px] text-stone-600 dark:text-neutral-300 shrink-0 tabular-nums">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
                          <span className="font-semibold text-stone-900 dark:text-white">{p.rating}</span>
                        </span>
                      </div>
                    </div>

                    {/* Seller Location Pin, Years on beho, Verified Badge & Crystal Rank */}
                    <SellerCardTrustMeta meta={meta} isPinnedPremium={isPinnedPremium} compact />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 6. CREATE YOUR PERFECT SPACE PANORAMIC BANNER */}
          <div className="relative w-full rounded-2xl overflow-hidden border border-amber-500/45 dark:border-amber-500/40 bg-[#090c13] my-5 shadow-[0_16px_38px_rgba(32,22,8,0.16)] dark:shadow-[0_0_30px_rgba(234,179,8,0.2)]">
            <div className="relative w-full aspect-[852/164] min-h-[140px]">
              <img
                src="/assets/homeliving/banner_perfect_space_test.jpg"
                alt="Create Your Perfect Space - Stylish, functional and affordable home essentials"
                className="w-full h-full object-cover block select-none pointer-events-none mkt-dark-card-img"
              />

              {/* Interactive Hotspot for "Explore Home & Living" button */}
              <button
                onClick={() => {
                  const el = document.getElementById('homeliving-grid');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="absolute left-[3.5%] bottom-[12%] w-[18%] min-w-[120px] max-w-[190px] h-[26%] rounded-full opacity-0 hover:opacity-20 bg-white transition-opacity cursor-pointer z-20"
                title="Explore Home & Living"
              />

              {/* Right Panel Benefit Hotspots */}
              <div
                onClick={() => setActiveTrustModal('Trendy Designs: Curated Scandinavian, Japandi, and Mid-Century contemporary aesthetic collections.')}
                className="absolute right-[2%] top-[12%] w-[20%] h-[24%] cursor-pointer z-20 rounded-lg hover:bg-amber-400/10 transition-colors"
                title="Trendy Designs"
              />
              <div
                onClick={() => setActiveTrustModal('Best Prices: Direct from factory manufacturers with guaranteed price-matching across Uganda.')}
                className="absolute right-[2%] top-[40%] w-[20%] h-[24%] cursor-pointer z-20 rounded-lg hover:bg-amber-400/10 transition-colors"
                title="Best Prices"
              />
              <div
                onClick={() => setActiveTrustModal('Easy Returns: 14-day hassle-free return and exchange policy on all home essentials.')}
                className="absolute right-[2%] top-[68%] w-[20%] h-[24%] cursor-pointer z-20 rounded-lg hover:bg-amber-400/10 transition-colors"
                title="Easy Returns"
              />
            </div>
          </div>

          {/* 7. TOP HOME & LIVING BRANDS SECTION */}
          <div className="my-5">
            <div className="flex items-center justify-between mb-3 px-1">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-stone-900 dark:text-white tracking-tight font-['Outfit']">
                  Top Home & Living Brands
                </h3>
                <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
                  Trusted brands for a better home and lifestyle.
                </p>
              </div>

              <button
                onClick={() => setSelectedBrandFilter(null)}
                className="flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-400 hover:text-amber-950 dark:hover:text-amber-300 transition-colors cursor-pointer"
              >
                <span>View All Brands</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 6 Brand Cards matching the screenshot */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {TOP_HOME_BRANDS.map((b) => {
                const isSelected = selectedBrandFilter === b.name;
                return (
                  <button
                    key={b.name}
                    onClick={() => setSelectedBrandFilter(isSelected ? null : b.name)}
                    className={`py-3 px-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#fff8e6] dark:bg-[#231b0e] border-amber-500 dark:border-amber-400 text-amber-800 dark:text-amber-300 shadow-[0_8px_18px_rgba(180,120,20,0.16)] dark:shadow-[0_0_15px_rgba(234,179,8,0.3)]'
                        : 'bg-white dark:bg-[#0d1019] border-stone-200/90 dark:border-amber-500/20 text-stone-700 dark:text-neutral-300 hover:border-amber-500/60 dark:hover:border-amber-400/50 hover:bg-[#fcfaf5] dark:hover:bg-[#121622] shadow-[0_4px_12px_rgba(32,22,8,0.04)] dark:shadow-none'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-amber-500/15 dark:bg-amber-400/10 border border-amber-500/35 dark:border-amber-400/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shadow-[0_0_8px_rgba(234,179,8,0.18)]">
                      {b.iconName === 'Home' && <HomeIcon className="w-4 h-4" />}
                      {b.iconName === 'Crown' && <Crown className="w-4 h-4" />}
                      {b.iconName === 'Sprout' && <Leaf className="w-4 h-4" />}
                      {b.iconName === 'Building' && <Building className="w-4 h-4" />}
                      {b.iconName === 'Leaf' && <Leaf className="w-4 h-4" />}
                      {b.iconName === 'Box' && <BoxIcon className="w-4 h-4" />}
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-bold text-stone-900 dark:text-white block leading-tight">{b.name}</span>
                      {b.subtitle && (
                        <span className="text-[9px] text-amber-700 dark:text-amber-400/80 font-medium block">{b.subtitle}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8. FOOTER (Exact structure & styling from pic) */}
          <footer className="mt-8 pt-8 pb-4 border-t border-stone-200/90 dark:border-white/[0.08] text-xs text-stone-500 dark:text-neutral-400 text-left relative">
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
                  <li><a href="#homeliving-grid" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors">Catalogue</a></li>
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

              {/* Col 5: Better Homes / Bigger Dreams Promo Card cropped directly from attachment */}
              <div className="rounded-2xl overflow-hidden border border-amber-500/45 dark:border-amber-500/35 bg-[#0a0d14] shadow-[0_12px_26px_rgba(32,22,8,0.14)] dark:shadow-[0_0_20px_rgba(234,179,8,0.15)] group relative">
                <img
                  src="/assets/homeliving/footer_card_full.jpg"
                  alt="Better Homes Bigger Dreams"
                  className="w-full h-auto block select-none pointer-events-none mkt-dark-card-img"
                />
                <button
                  onClick={() => {
                    const el = document.getElementById('homeliving-grid');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="absolute right-4 bottom-3 w-28 h-7 rounded-full opacity-0 hover:opacity-20 bg-white cursor-pointer transition-opacity z-20"
                  title="Get Started"
                />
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

            {/* Floating Back to Top Button */}
            <button
              onClick={scrollToTop}
              aria-label="Back to top"
              className="absolute right-4 bottom-4 w-8 h-8 rounded-full border border-amber-500/50 dark:border-amber-500/40 bg-white/95 dark:bg-black/80 hover:bg-amber-50 dark:hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shadow-[0_8px_18px_rgba(32,22,8,0.14)] dark:shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-all cursor-pointer hover:scale-110"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </footer>
        </main>
      </div>

      {/* FILTER MODAL */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-[#0d101a] border border-amber-500/40 dark:border-amber-500/30 rounded-2xl p-5 text-left shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-[0_0_40px_rgba(234,179,8,0.2)]">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
              <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">Filter by Brand</h3>
              <button onClick={() => setShowFilterModal(false)} className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {['HomeStyle', 'Royal Décor', 'ComfortHome', 'UrbanSpace', 'EcoLiving', 'Kichwa'].map((brand) => (
                <button
                  key={brand}
                  onClick={() => {
                    setSelectedBrandFilter(selectedBrandFilter === brand ? null : brand);
                    setShowFilterModal(false);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    selectedBrandFilter === brand
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-[0_0_12px_rgba(234,179,8,0.4)]'
                      : 'bg-stone-100 dark:bg-white/10 text-stone-700 dark:text-neutral-300 hover:bg-stone-200 dark:hover:bg-white/20'
                  }`}
                >
                  {brand}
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
                  src={selectedProductModal.photo}
                  alt={selectedProductModal.title}
                  className="w-full h-full object-cover rounded-lg mkt-dark-card-img"
                />
              </div>

              <div className="w-full md:w-1/2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wider text-sky-700 dark:text-[#38bdf8] uppercase">
                      {selectedProductModal.category}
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

                  {/* Specifications & Materials */}
                  <div className="mt-3.5 p-2.5 rounded-lg bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/80 dark:border-white/5 text-xs space-y-1.5">
                    <div>
                      <span className="text-[10px] text-stone-500 dark:text-neutral-400 block font-semibold">Description</span>
                      <p className="text-[11px] text-stone-800 dark:text-neutral-200 mt-0.5">{selectedProductModal.description}</p>
                    </div>
                    {selectedProductModal.dimensions && (
                      <div>
                        <span className="text-[10px] text-stone-500 dark:text-neutral-400 block font-semibold">Dimensions</span>
                        <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium mt-0.5">{selectedProductModal.dimensions}</p>
                      </div>
                    )}
                    {selectedProductModal.material && (
                      <div>
                        <span className="text-[10px] text-stone-500 dark:text-neutral-400 block font-semibold">Materials & Craftsmanship</span>
                        <p className="text-[11px] text-stone-700 dark:text-neutral-300 mt-0.5">{selectedProductModal.material}</p>
                      </div>
                    )}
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
