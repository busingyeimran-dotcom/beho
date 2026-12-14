import React, { useState } from 'react';
import { BehoBrandLockup } from '../../components/BehoBrand';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  CheckCircle2,
  Heart,
  ChevronDown,
  Search,
  ShoppingCart,
  ArrowRight,
  ArrowUp,
  X,
  Sparkles,
  User,
} from 'lucide-react';
import {
  FASHION_CATEGORIES,
  FEATURED_FASHION_PRODUCTS,
  FashionProduct,
} from '../data/fashionData';
import {
  getUserFashionProducts,
  useUserListingsVersion,
} from '../data/userListingsStore';
import { orderWithPinnedPremium } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';

interface FashionPageProps {
  onBackToHome: () => void;
  onOpenAutomotive?: () => void;
  onOpenElectronics?: () => void;
  onOpenHomeLiving?: () => void;
  onOpenRealEstate?: () => void;
  onAddToCart: (item: any) => void;
  onSelectProduct?: (productId: string) => void;
  cartCount: number;
}

export const FashionPage: React.FC<FashionPageProps> = ({
  onBackToHome,
  onOpenAutomotive,
  onOpenElectronics,
  onOpenHomeLiving,
  onOpenRealEstate,
  onAddToCart,
  onSelectProduct,
  cartCount,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState<string[]>(['fash-1', 'fash-4']);
  const [selectedColors, setSelectedColors] = useState<{ [id: string]: number }>({
    'fash-1': 0,
    'fash-2': 1,
    'fash-3': 1,
    'fash-4': 0,
    'fash-5': 0,
    'fash-6': 0,
  });
  const [selectedSizes, setSelectedSizes] = useState<{ [id: string]: string }>({
    'fash-1': '40R',
    'fash-2': 'M (UK 10)',
    'fash-3': 'EU 42 (US 9)',
    'fash-4': 'Medium Tote (32cm x 24cm x 14cm)',
    'fash-5': '8-9 Years',
    'fash-6': 'L (Chest 42")',
  });
  const [selectedProductModal, setSelectedProductModal] = useState<FashionProduct | null>(null);
  const [activeTrustModal, setActiveTrustModal] = useState<{ title: string; content: string } | null>(null);
  const [addedItemNotification, setAddedItemNotification] = useState<string | null>(null);
  const [showCategoriesDropdown, setShowCategoriesDropdown] = useState(false);

  const toggleWishlist = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleProductAddToCart = (p: FashionProduct, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const colorIndex = selectedColors[p.id] || 0;
    const chosenColor = p.colors[colorIndex]?.name || 'Standard';
    const chosenSize = selectedSizes[p.id] || p.sizes[0];

    onAddToCart({
      id: `${p.id}-${chosenColor}-${chosenSize}`,
      title: `${p.name} (${chosenColor}, ${chosenSize})`,
      category: p.category,
      price: p.price,
      priceRaw: p.priceRaw,
      rating: p.rating,
      reviewsCount: p.reviewsCount,
      image: p.photo,
      is3d: false,
      description: `${p.name} - ${p.category}. ${p.description}`,
    });

    setAddedItemNotification(`${p.name} (${chosenColor})`);
    setTimeout(() => {
      setAddedItemNotification(null);
    }, 2800);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const listingsVersion = useUserListingsVersion();
  const allFashionProducts = React.useMemo(
    () => [...getUserFashionProducts(), ...FEATURED_FASHION_PRODUCTS],
    [listingsVersion]
  );

  // Filter products by selected category group or search query
  const displayedProducts = allFashionProducts.filter((p) => {
    if (selectedGroup !== 'All' && p.categoryGroup !== selectedGroup) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#06080d] text-stone-900 dark:text-[#f1f3f7] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-amber-500/30 selection:text-amber-950 dark:selection:text-amber-200 transition-colors duration-200">
      {/* Toast Notification for Add to Cart */}
      {addedItemNotification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white dark:bg-[#111522] border border-amber-500 dark:border-amber-400 text-amber-800 dark:text-amber-300 text-xs shadow-[0_12px_30px_rgba(32,22,8,0.16)] dark:shadow-[0_0_25px_rgba(234,179,8,0.4)] animate-in slide-in-from-bottom-3 duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            Added <strong>{addedItemNotification}</strong> to Cart!
          </span>
        </div>
      )}

      {/* 1. TOP NAVBAR (Exact match to beho Luxury Fashion Dashboard) */}
      <header className="sticky top-0 z-40 w-full bg-[#fcfaf5]/95 dark:bg-[#07090f]/95 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08] shadow-[0_2px_14px_rgba(32,22,8,0.04)] dark:shadow-none px-4 py-3">
        <div className="flex items-center justify-between gap-4 max-w-[1254px] mx-auto w-full">
          {/* Brand Logo */}
          <div
            className="flex items-center cursor-pointer shrink-0 group"
            onClick={onBackToHome}
          >
            <BehoBrandLockup iconSize={22} wordmarkHeight={16} framed={true} />
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-stone-600 dark:text-neutral-300">
            <button
              onClick={onBackToHome}
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('featured-collection')}
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
            >
              Shop
            </button>

            {/* Categories Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowCategoriesDropdown(!showCategoriesDropdown)}
                className="flex items-center gap-1 hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer text-amber-700 dark:text-amber-400 font-semibold"
              >
                <span>Categories</span>
                <ChevronDown className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              </button>

              {showCategoriesDropdown && (
                <div className="absolute top-full left-0 mt-2 w-56 py-2 bg-white dark:bg-[#0c0f18] border border-amber-500/35 dark:border-amber-500/30 rounded-xl shadow-[0_14px_34px_rgba(32,22,8,0.16)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-50 backdrop-blur-md">
                  <button
                    onClick={() => {
                      setSelectedGroup('All');
                      setShowCategoriesDropdown(false);
                      scrollToSection('featured-collection');
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-stone-800 dark:text-neutral-200 hover:bg-amber-500/10 hover:text-amber-800 dark:hover:text-amber-300 transition-colors flex items-center justify-between"
                  >
                    <span>All Fashion & Apparel</span>
                    <span className="text-[10px] text-stone-400 dark:text-neutral-500">View</span>
                  </button>
                  <div className="h-px bg-stone-200/80 dark:bg-white/5 my-1" />
                  {FASHION_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedGroup(cat.groupKey);
                        setShowCategoriesDropdown(false);
                        scrollToSection('featured-collection');
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-800 dark:text-neutral-200 hover:bg-amber-500/10 hover:text-amber-800 dark:hover:text-amber-300 transition-colors flex items-center justify-between"
                    >
                      <span>{cat.name}</span>
                      <span className="text-[10px] text-stone-400 dark:text-neutral-500">{cat.itemCount}</span>
                    </button>
                  ))}
                  <div className="h-px bg-stone-200/80 dark:bg-white/5 my-1" />
                  {onOpenRealEstate && (
                    <button
                      onClick={() => {
                        setShowCategoriesDropdown(false);
                        onOpenRealEstate();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-600 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white transition-colors"
                    >
                      Real Estate
                    </button>
                  )}
                  {onOpenAutomotive && (
                    <button
                      onClick={() => {
                        setShowCategoriesDropdown(false);
                        onOpenAutomotive();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-600 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white transition-colors"
                    >
                      Automotive
                    </button>
                  )}
                  {onOpenElectronics && (
                    <button
                      onClick={() => {
                        setShowCategoriesDropdown(false);
                        onOpenElectronics();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-600 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white transition-colors"
                    >
                      Electronics
                    </button>
                  )}
                  {onOpenHomeLiving && (
                    <button
                      onClick={() => {
                        setShowCategoriesDropdown(false);
                        onOpenHomeLiving();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-600 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white transition-colors"
                    >
                      Home & Living
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() =>
                setActiveTrustModal({
                  title: 'Verified beho Fashion Ateliers',
                  content:
                    'All fashion designers, couturiers, and luxury merchants undergo rigorous authenticity and craftsmanship verifications.',
                })
              }
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
            >
              Sellers
            </button>
            <button
              onClick={() => {
                setSelectedGroup('All');
                scrollToSection('featured-collection');
              }}
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer text-amber-800 dark:text-amber-300 font-semibold flex items-center gap-1"
            >
              <span>Deals</span>
              <span className="px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-amber-400 text-neutral-950">
                HOT
              </span>
            </button>
          </nav>

          {/* Search Bar */}
          <div className="flex-1 max-w-sm hidden sm:block relative">
            <div className="flex items-center w-full bg-white dark:bg-[#121520] border border-stone-200 dark:border-white/10 rounded-full px-3.5 py-1.5 focus-within:border-amber-500/70 dark:focus-within:border-amber-400/60 focus-within:ring-1 focus-within:ring-amber-500/35 dark:focus-within:ring-amber-400/40 transition-all shadow-sm dark:shadow-none">
              <Search className="w-3.5 h-3.5 text-stone-400 dark:text-neutral-400 shrink-0 mr-2" />
              <input
                type="text"
                placeholder="Search for products, brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs text-stone-900 dark:text-neutral-200 placeholder-stone-400 dark:placeholder-neutral-500 outline-none w-full"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-stone-400 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white text-xs"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Right Header Icons */}
          <div className="flex items-center gap-4 shrink-0">
            {/* User Profile */}
            <button
              aria-label="User Profile"
              onClick={() =>
                setActiveTrustModal({
                  title: 'beho Fashion Membership',
                  content:
                    'Enjoy complimentary express dispatch, bespoke tailoring consultations, and VIP previews on luxury collections.',
                })
              }
              className="p-1.5 rounded-full hover:bg-stone-200/70 dark:hover:bg-white/10 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" />
            </button>

            {/* Wishlist */}
            <button
              aria-label="Wishlist"
              onClick={() => {
                if (wishlist.length > 0) {
                  scrollToSection('featured-collection');
                }
              }}
              className="p-1.5 rounded-full hover:bg-stone-200/70 dark:hover:bg-white/10 text-stone-600 dark:text-neutral-300 hover:text-rose-500 dark:hover:text-rose-400 transition-colors relative cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  wishlist.length > 0 ? 'text-rose-500 dark:text-rose-400 fill-rose-500 dark:fill-rose-400' : ''
                }`}
              />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-bold text-[9px] flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Cart with Badge */}
            <button
              aria-label="Shopping Cart"
              onClick={() => scrollToSection('featured-collection')}
              className="p-1.5 rounded-full hover:bg-stone-200/70 dark:hover:bg-white/10 text-stone-600 dark:text-neutral-300 hover:text-amber-700 dark:hover:text-amber-400 transition-colors relative cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-neutral-950 font-bold text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(234,179,8,0.6)]">
                {cartCount > 0 ? cartCount : 2}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER (Centered max width matching 1254px screenshot) */}
      <div className="w-full max-w-[1254px] mx-auto px-4 py-4 flex flex-col gap-6">
        {/* 2. HERO BANNER: "Style That Speaks You" (100% Exact Cropped Visual with Interactive Layering) */}
        <section className="relative w-full rounded-2xl overflow-hidden border border-amber-500/45 dark:border-amber-500/30 bg-[#090c13] shadow-[0_18px_42px_rgba(32,22,8,0.16)] dark:shadow-[0_0_40px_rgba(234,179,8,0.15)]">
          <div className="relative w-full aspect-[1150/294] min-h-[220px] sm:min-h-[280px]">
            <img
              src="/assets/fashion/hero_fashion_full.png"
              alt="beho Luxury Fashion Marketplace - Style That Speaks You"
              className="w-full h-full object-cover block select-none pointer-events-none mkt-dark-card-img"
            />

            {/* Interactive Hotspot 1: Explore Collection button */}
            <button
              onClick={() => scrollToSection('featured-collection')}
              title="Explore Collection"
              className="absolute left-[6.5%] bottom-[19%] w-[13.5%] min-w-[140px] max-w-[185px] h-[17%] rounded-full opacity-0 hover:opacity-20 active:opacity-40 bg-white transition-opacity cursor-pointer z-20"
            />

            {/* Interactive Hotspot 2: Top Hanger badge */}
            <button
              onClick={() => {
                setSelectedGroup('All');
                scrollToSection('shop-by-category');
              }}
              title="Fashion & Apparel"
              className="absolute left-[6.5%] top-[12%] w-[15%] h-[12%] opacity-0 hover:opacity-10 cursor-pointer z-20"
            />

            {/* Interactive Hotspot 3: Premium Quality Right Card */}
            <div
              onClick={() =>
                setActiveTrustModal({
                  title: 'Premium Quality Assurance',
                  content:
                    'Only authentic luxury garments, genuine leather footwear, and verified couture crafted from the finest European and African materials.',
                })
              }
              title="Premium Quality"
              className="absolute right-[2.5%] top-[8%] w-[16.5%] h-[27%] rounded-xl cursor-pointer hover:bg-amber-400/10 transition-colors z-20"
            />

            {/* Interactive Hotspot 4: Verified Sellers Right Card */}
            <div
              onClick={() =>
                setActiveTrustModal({
                  title: 'Verified Ugandan & International Boutiques',
                  content:
                    'All listed ateliers, designers, and merchants operate certified physical showrooms and pass authenticity verification.',
                })
              }
              title="Verified Sellers"
              className="absolute right-[2.5%] top-[37%] w-[16.5%] h-[27%] rounded-xl cursor-pointer hover:bg-amber-400/10 transition-colors z-20"
            />

            {/* Interactive Hotspot 5: Fast & Secure Delivery Right Card */}
            <div
              onClick={() =>
                setActiveTrustModal({
                  title: 'Fast & Secure Delivery Across Uganda',
                  content:
                    'Doorstep delivery within 24 hours in Greater Kampala and 48 hours upcountry with tamper-evident premium garment bags.',
                })
              }
              title="Fast & Secure Delivery"
              className="absolute right-[2.5%] top-[66%] w-[16.5%] h-[27%] rounded-xl cursor-pointer hover:bg-amber-400/10 transition-colors z-20"
            />
          </div>
        </section>

        {/* 3. SHOP BY CATEGORY SECTION (Exact 6 Category Cards with lossless PNG visuals) */}
        <section id="shop-by-category" className="w-full flex flex-col gap-3">
          {/* Header Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChevronLeft className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-wide font-['Outfit']">
                Shop by Category
              </h2>
            </div>
            <button
              onClick={() => {
                setSelectedGroup('All');
                scrollToSection('featured-collection');
              }}
              className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300 hover:text-amber-950 dark:hover:text-amber-200 transition-colors font-semibold cursor-pointer"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            </button>
          </div>

          {/* 6 Exact Category Cards Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {FASHION_CATEGORIES.map((cat) => {
              const isActive = selectedGroup === cat.groupKey;
              return (
                <div
                  key={cat.id}
                  onClick={() => {
                    setSelectedGroup(isActive ? 'All' : cat.groupKey);
                    scrollToSection('featured-collection');
                  }}
                  className={`group relative rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer aspect-[180/182] mkt-media-stage shadow-[0_10px_24px_rgba(32,22,8,0.12)] dark:shadow-md hover:scale-[1.02] hover:shadow-[0_14px_30px_rgba(180,120,20,0.2)] dark:hover:shadow-[0_0_20px_rgba(234,179,8,0.25)] ${
                    isActive
                      ? 'border-amber-500 dark:border-amber-400 ring-2 ring-amber-500 dark:ring-amber-400 shadow-[0_0_22px_rgba(234,179,8,0.35)]'
                      : 'border-amber-500/30 dark:border-white/10 hover:border-amber-500/70 dark:hover:border-amber-400/60'
                  }`}
                >
                  {/* Category Image - Exact Crop from attachment */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover mkt-dark-card-img transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. FEATURED COLLECTION SECTION (Exact 6 Full Cards with Lossless PNG Fidelity) */}
        <section id="featured-collection" className="w-full flex flex-col gap-3 pt-2">
          {/* Header Bar with Carousel arrows */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChevronLeft
                onClick={() => {
                  const el = document.getElementById('cards-container');
                  if (el) el.scrollBy({ left: -260, behavior: 'smooth' });
                }}
                className="w-4 h-4 text-amber-700 dark:text-amber-400 cursor-pointer hover:scale-110 transition-transform"
              />
              <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-wide font-['Outfit']">
                Featured Collection
              </h2>
              <ChevronRight
                onClick={() => {
                  const el = document.getElementById('cards-container');
                  if (el) el.scrollBy({ left: 260, behavior: 'smooth' });
                }}
                className="w-4 h-4 text-amber-700 dark:text-amber-400 cursor-pointer hover:scale-110 transition-transform"
              />

              {selectedGroup !== 'All' && (
                <div className="flex items-center gap-1.5 ml-2 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-[10px] font-semibold">
                  <span>Showing: {selectedGroup}</span>
                  <button
                    onClick={() => setSelectedGroup('All')}
                    className="hover:text-stone-950 dark:hover:text-white"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedGroup('All')}
              className="flex items-center gap-1 text-xs text-amber-800 dark:text-amber-300 hover:text-amber-950 dark:hover:text-amber-200 transition-colors font-semibold cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            </button>
          </div>

          {/* Cards Carousel Container with left/right overlay navigation arrows */}
          <div className="relative group/carousel">
            {/* Left Nav Arrow */}
            <button
              onClick={() => {
                const el = document.getElementById('cards-container');
                if (el) el.scrollBy({ left: -260, behavior: 'smooth' });
              }}
              aria-label="Scroll Left"
              className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 dark:bg-black/80 hover:bg-amber-50 dark:hover:bg-neutral-900 border border-amber-500/50 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 flex items-center justify-center shadow-[0_8px_20px_rgba(32,22,8,0.16)] dark:shadow-[0_0_15px_rgba(0,0,0,0.8)] z-20 cursor-pointer hover:scale-105 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Right Nav Arrow */}
            <button
              onClick={() => {
                const el = document.getElementById('cards-container');
                if (el) el.scrollBy({ left: 260, behavior: 'smooth' });
              }}
              aria-label="Scroll Right"
              className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 dark:bg-black/80 hover:bg-amber-50 dark:hover:bg-neutral-900 border border-amber-500/50 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 flex items-center justify-center shadow-[0_8px_20px_rgba(32,22,8,0.16)] dark:shadow-[0_0_15px_rgba(0,0,0,0.8)] z-20 cursor-pointer hover:scale-105 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Fashion Product Cards Grid (Top 2 Pinned Premium in translucent pink-glass panel + verified seller provenance) */}
            <div
              id="cards-container"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 lg:gap-3 overflow-x-auto pb-2 scrollbar-none"
            >
              {orderWithPinnedPremium(
                displayedProducts,
                (p) => p.id,
                (p) => ({
                  isUserPosted: p.id.startsWith('user-prod-'),
                }),
                2
              ).map(({ item: p, isPinnedPremium, meta }) => {
                const isWished = wishlist.includes(p.id);

                return (
                  <div
                    key={p.id}
                    onClick={() => (onSelectProduct ? onSelectProduct(p.id) : setSelectedProductModal(p))}
                    className={`group relative rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 cursor-pointer select-none text-left ${getCatalogueCardSurfaceClasses(
                      isPinnedPremium
                    )}`}
                  >
                    <div className="relative w-full aspect-[4/3] overflow-hidden mkt-media-stage">
                      <img
                        src={p.photo || p.cardImage}
                        alt={p.name}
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
                            {p.badge || p.categoryGroup}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => toggleWishlist(p.id, e)}
                        aria-label="Toggle Favourite"
                        className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-black/60 hover:bg-black/85 border border-white/20 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isWished
                              ? 'fill-rose-500 text-rose-500'
                              : 'text-white/90 hover:text-white'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-2.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-bold text-stone-900 dark:text-white line-clamp-1 font-['Outfit'] group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                          {p.name}
                        </h3>
                        <p className="text-[10px] text-stone-500 dark:text-neutral-400 truncate mt-0.5">
                          {p.categoryGroup}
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
          </div>
        </section>

        {/* 5. BOTTOM BANNER: "Premium Fashion for Every Moment" (Exact Cropped Graphic with Hotspots) */}
        <section className="relative w-full rounded-2xl overflow-hidden border border-amber-500/45 dark:border-amber-500/30 bg-[#090c13] shadow-[0_16px_38px_rgba(32,22,8,0.16)] dark:shadow-[0_0_35px_rgba(234,179,8,0.15)] mt-2">
          <div className="relative w-full aspect-[1150/212] min-h-[170px] sm:min-h-[210px]">
            <img
              src="/assets/fashion/banner_fashion_bottom.png"
              alt="Premium Fashion for Every Moment"
              className="w-full h-full object-cover block select-none pointer-events-none mkt-dark-card-img"
            />

            {/* Shop Now Interactive Hotspot */}
            <button
              onClick={() => scrollToSection('featured-collection')}
              title="Shop Now"
              className="absolute left-[7.5%] bottom-[16%] w-[12%] min-w-[110px] max-w-[150px] h-[22%] rounded-full opacity-0 hover:opacity-20 active:opacity-40 bg-white transition-opacity cursor-pointer z-20"
            />

            {/* Right Card 1: Exclusive Brands */}
            <div
              onClick={() =>
                setActiveTrustModal({
                  title: 'Exclusive Fashion Brands',
                  content:
                    'Curated collections featuring international design houses and celebrated African couture masters.',
                })
              }
              title="Exclusive Brands"
              className="absolute right-[2.5%] top-[8%] w-[16.5%] h-[27%] rounded-xl cursor-pointer hover:bg-amber-400/10 transition-colors z-20"
            />

            {/* Right Card 2: Latest Trends */}
            <div
              onClick={() =>
                setActiveTrustModal({
                  title: 'Latest Trends & Seasonals',
                  content:
                    'Fresh runway edits, seasonal lookbooks, and avant-garde capsules refreshed weekly.',
                })
              }
              title="Latest Trends"
              className="absolute right-[2.5%] top-[37%] w-[16.5%] h-[27%] rounded-xl cursor-pointer hover:bg-amber-400/10 transition-colors z-20"
            />

            {/* Right Card 3: Easy Returns */}
            <div
              onClick={() =>
                setActiveTrustModal({
                  title: 'Hassle-Free 7-Day Returns',
                  content:
                    'Complimentary size exchanges and full refunds if garments fail to fit with perfection.',
                })
              }
              title="Easy Returns"
              className="absolute right-[2.5%] top-[66%] w-[16.5%] h-[27%] rounded-xl cursor-pointer hover:bg-amber-400/10 transition-colors z-20"
            />
          </div>
        </section>

        {/* 6. FOOTER (Exact Match to Screenshot Architecture) */}
        <footer className="w-full pt-6 pb-8 border-t border-stone-200/90 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-neutral-400">
          {/* Logo on Left */}
          <div
            className="flex items-center cursor-pointer group"
            onClick={scrollToTop}
          >
            <BehoBrandLockup iconSize={20} wordmarkHeight={15} framed={true} />
          </div>

          {/* Center Brand Motto */}
          <div className="flex items-center gap-3 text-stone-600 dark:text-neutral-400 text-xs tracking-wider">
            <span>Quality</span>
            <span className="text-amber-700 dark:text-amber-400">•</span>
            <span>Style</span>
            <span className="text-amber-700 dark:text-amber-400">•</span>
            <span>Satisfaction</span>
          </div>

          {/* Social Links & Scroll to top */}
          <div className="flex items-center gap-3">
            {/* Social icons */}
            <div className="flex items-center gap-2 text-stone-600 dark:text-neutral-400">
              <span className="w-7 h-7 rounded-full bg-stone-200/80 dark:bg-white/5 hover:bg-stone-300/80 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors text-stone-800 dark:text-white">
                f
              </span>
              <span className="w-7 h-7 rounded-full bg-stone-200/80 dark:bg-white/5 hover:bg-stone-300/80 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors text-stone-800 dark:text-white">
                ig
              </span>
              <span className="w-7 h-7 rounded-full bg-stone-200/80 dark:bg-white/5 hover:bg-stone-300/80 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors text-stone-800 dark:text-white">
                𝕏
              </span>
              <span className="w-7 h-7 rounded-full bg-stone-200/80 dark:bg-white/5 hover:bg-stone-300/80 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors text-stone-800 dark:text-white">
                yt
              </span>
            </div>

            {/* Scroll to Top Gold Circle Button */}
            <button
              onClick={scrollToTop}
              title="Scroll to Top"
              className="w-8 h-8 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-neutral-950 font-bold flex items-center justify-center hover:brightness-110 active:scale-95 transition-all shadow-[0_0_12px_rgba(234,179,8,0.4)] cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </footer>
      </div>

      {/* QUICK VIEW PRODUCT DETAIL MODAL */}
      {selectedProductModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedProductModal(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-white dark:bg-[#0d1019] border border-amber-500/45 dark:border-amber-500/40 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(32,22,8,0.24)] dark:shadow-[0_0_50px_rgba(234,179,8,0.25)] flex flex-col md:flex-row max-h-[90vh] overflow-y-auto text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedProductModal(null)}
              className="absolute top-3 right-3 z-30 w-8 h-8 rounded-full bg-white/90 dark:bg-black/70 border border-stone-200 dark:border-white/20 text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:border-amber-500 dark:hover:border-amber-400 flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Image Column */}
            <div className="w-full md:w-1/2 mkt-media-stage relative aspect-square md:aspect-auto">
              <img
                src={selectedProductModal.photo}
                alt={selectedProductModal.name}
                className="w-full h-full object-cover mkt-dark-card-img"
              />
              {selectedProductModal.badge && (
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-400 text-neutral-950 shadow-md">
                  {selectedProductModal.badge}
                </div>
              )}
            </div>

            {/* Right Information Column */}
            <div className="w-full md:w-1/2 p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="text-xs text-amber-700 dark:text-amber-400 font-semibold tracking-wider uppercase">
                  {selectedProductModal.category}
                </span>
                <h3 className="text-lg font-bold text-stone-900 dark:text-white mt-1">
                  {selectedProductModal.name}
                </h3>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-2 mt-1.5 text-xs">
                  <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400" />
                    <span className="font-bold">{selectedProductModal.rating}</span>
                  </div>
                  <span className="text-stone-400 dark:text-neutral-500">•</span>
                  <span className="text-stone-500 dark:text-neutral-400">
                    {selectedProductModal.reviewsCount} verified reviews
                  </span>
                </div>

                {/* Price */}
                <div className="text-xl font-bold text-amber-700 dark:text-amber-400 mt-2">
                  {selectedProductModal.price}
                </div>

                {/* Color Selector */}
                <div className="mt-4">
                  <div className="text-xs text-stone-600 dark:text-neutral-300 mb-1.5 font-medium">
                    Color:{' '}
                    <span className="text-amber-800 dark:text-amber-300 font-bold">
                      {selectedProductModal.colors[
                        selectedColors[selectedProductModal.id] || 0
                      ]?.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedProductModal.colors.map((c, idx) => (
                      <button
                        key={c.name}
                        onClick={() =>
                          setSelectedColors((prev) => ({
                            ...prev,
                            [selectedProductModal.id]: idx,
                          }))
                        }
                        title={c.name}
                        style={{ backgroundColor: c.hex }}
                        className={`w-6 h-6 rounded-full transition-all cursor-pointer ${
                          (selectedColors[selectedProductModal.id] || 0) === idx
                            ? 'ring-2 ring-amber-500 dark:ring-amber-400 ring-offset-2 ring-offset-white dark:ring-offset-[#0d1019] scale-110'
                            : 'opacity-75 hover:opacity-100 ring-1 ring-stone-300 dark:ring-white/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Size Selector */}
                <div className="mt-4">
                  <div className="text-xs text-stone-600 dark:text-neutral-300 mb-1.5 font-medium">
                    Size:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProductModal.sizes.map((sz) => {
                      const isSelected =
                        (selectedSizes[selectedProductModal.id] ||
                          selectedProductModal.sizes[0]) === sz;
                      return (
                        <button
                          key={sz}
                          onClick={() =>
                            setSelectedSizes((prev) => ({
                              ...prev,
                              [selectedProductModal.id]: sz,
                            }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-amber-400 text-neutral-950 border-amber-400 shadow-[0_0_10px_rgba(234,179,8,0.4)]'
                              : 'bg-[#f7f4ec] dark:bg-white/5 text-stone-700 dark:text-neutral-300 border-stone-200 dark:border-white/10 hover:border-amber-500/50 dark:hover:border-white/30'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Description & Material */}
                <div className="mt-4 text-xs text-stone-600 dark:text-neutral-300 leading-relaxed">
                  <p>{selectedProductModal.description}</p>
                  <p className="mt-2 text-stone-500 dark:text-neutral-400">
                    <strong className="text-stone-800 dark:text-neutral-200">Material:</strong>{' '}
                    {selectedProductModal.material}
                  </p>
                </div>

                {/* Seller Credentials */}
                <div className="mt-3 p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/90 dark:border-white/10 flex items-center justify-between text-xs">
                  <div>
                    <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Sold by</div>
                    <div className="font-bold text-stone-900 dark:text-white flex items-center gap-1">
                      <span>{selectedProductModal.seller.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  </div>
                  <div className="text-right text-stone-500 dark:text-neutral-400 text-[11px]">
                    <div>★ {selectedProductModal.seller.rating} rating</div>
                    <div>{selectedProductModal.seller.location}</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <button
                  onClick={() => toggleWishlist(selectedProductModal.id)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    wishlist.includes(selectedProductModal.id)
                      ? 'bg-rose-500/15 dark:bg-rose-500/20 border-rose-500 text-rose-600 dark:text-rose-400'
                      : 'bg-stone-100 dark:bg-white/5 border-stone-200 dark:border-white/10 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlist.includes(selectedProductModal.id)
                        ? 'fill-rose-500 dark:fill-rose-400'
                        : ''
                    }`}
                  />
                </button>

                <button
                  onClick={() => {
                    handleProductAddToCart(selectedProductModal);
                    setSelectedProductModal(null);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-xs shadow-[0_0_20px_rgba(234,179,8,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRUST MODAL */}
      {activeTrustModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setActiveTrustModal(null)}
        >
          <div
            className="relative w-full max-w-md bg-white dark:bg-[#0d1019] border border-amber-500/45 dark:border-amber-500/40 rounded-2xl p-6 text-left shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-[0_0_40px_rgba(234,179,8,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActiveTrustModal(null)}
              className="absolute top-3 right-3 w-7 h-7 rounded-full bg-stone-100 dark:bg-white/5 hover:bg-stone-200 dark:hover:bg-white/10 text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 text-amber-700 dark:text-amber-400 mb-2">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-bold text-stone-900 dark:text-white text-base font-['Outfit']">
                {activeTrustModal.title}
              </h3>
            </div>
            <p className="text-xs text-stone-600 dark:text-neutral-300 leading-relaxed">
              {activeTrustModal.content}
            </p>
            <button
              onClick={() => setActiveTrustModal(null)}
              className="w-full mt-5 py-2 rounded-xl bg-amber-400 text-neutral-950 font-bold text-xs hover:bg-amber-300 transition-colors cursor-pointer"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
