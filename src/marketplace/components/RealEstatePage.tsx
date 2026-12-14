import React, { useState } from 'react';
import { BehoBrandLockup } from '../../components/BehoBrand';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  CheckCircle2,
  Heart,
  ChevronDown,
  ShieldCheck,
  Search,
  ShoppingCart,
  ArrowRight,
  ArrowUp,
  X,
  Sparkles,
  Building,
  Home as HomeIcon,
  Building2,
  Compass,
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Calendar,
  Phone,
  User,
  Clock,
  DollarSign,
  Calculator,
  Layers,
  FileCheck,
  Shield,
  CreditCard,
  Headphones,
} from 'lucide-react';
import {
  REAL_ESTATE_CATEGORIES,
  FEATURED_PROPERTIES,
  PropertyCategory,
  RealEstateProperty,
} from '../data/realEstateData';
import {
  getUserRealEstateProperties,
  useUserListingsVersion,
} from '../data/userListingsStore';
import { orderWithPinnedPremium } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';

interface RealEstatePageProps {
  onBackToHome: () => void;
  onOpenAutomotive?: () => void;
  onOpenElectronics?: () => void;
  onOpenHomeLiving?: () => void;
  onOpenFashion?: () => void;
  onAddToCart: (item: any) => void;
  onSelectProduct?: (productId: string) => void;
  cartCount: number;
}

export const RealEstatePage: React.FC<RealEstatePageProps> = ({
  onBackToHome,
  onOpenAutomotive,
  onOpenElectronics,
  onOpenHomeLiving,
  onOpenFashion,
  onAddToCart,
  onSelectProduct,
  cartCount,
}) => {
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState<string[]>(['prop-1', 'prop-6']);
  const [selectedPropertyModal, setSelectedPropertyModal] = useState<RealEstateProperty | null>(null);
  const [activeTrustModal, setActiveTrustModal] = useState<{ title: string; content: string } | null>(null);
  const [bookingNotification, setBookingNotification] = useState<string | null>(null);
  const [showCategoriesDropdown, setShowCategoriesDropdown] = useState(false);
  const [scheduleViewingDate, setScheduleViewingDate] = useState('Tomorrow, 10:00 AM');
  const [showMortgageCalculator, setShowMortgageCalculator] = useState(false);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);

  const toggleWishlist = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBookViewing = (p: RealEstateProperty, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onAddToCart({
      id: `viewing-${p.id}`,
      title: `VIP Inspection: ${p.title} (${p.location})`,
      category: 'Real Estate Viewing',
      price: 'UGX 0 (Complimentary VIP Inspection)',
      priceRaw: 0,
      rating: p.rating,
      reviewsCount: p.reviewsCount,
      image: p.image,
      is3d: false,
      description: `Scheduled property viewing with agent ${p.agent.name} for ${p.title}. Location: ${p.address}. Time: ${scheduleViewingDate}`,
    });

    setBookingNotification(`VIP Viewing booked for ${p.title}! Our agent will contact you.`);
    setTimeout(() => {
      setBookingNotification(null);
    }, 3500);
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
  const allProperties = React.useMemo(
    () => [...getUserRealEstateProperties(), ...FEATURED_PROPERTIES],
    [listingsVersion]
  );

  // Filter properties
  const filteredProperties = allProperties.filter((p) => {
    if (selectedCategoryKey !== 'All' && p.category !== selectedCategoryKey) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#06080d] text-stone-900 dark:text-[#f1f3f7] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-amber-500/30 selection:text-amber-900 dark:selection:text-amber-200 transition-colors duration-300">
      {/* Toast Notification for Booking / Inquiry */}
      {bookingNotification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white dark:bg-[#111522] border border-amber-500/50 dark:border-amber-400 text-amber-800 dark:text-amber-300 text-xs shadow-[0_12px_30px_rgba(32,22,8,0.14)] dark:shadow-[0_0_25px_rgba(234,179,8,0.4)] animate-in slide-in-from-bottom-3 duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{bookingNotification}</span>
        </div>
      )}

      {/* 1. TOP NAVBAR (Matches Screenshot Architecture) */}
      <header className="sticky top-0 z-40 w-full bg-[#fcfaf5]/95 dark:bg-[#07090f]/95 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08] shadow-[0_2px_14px_rgba(32,22,8,0.04)] dark:shadow-none px-4 py-3 transition-colors duration-300">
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
              onClick={() => scrollToSection('featured-properties')}
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
            >
              Shop
            </button>

            {/* Categories Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowCategoriesDropdown(!showCategoriesDropdown)}
                className="flex items-center gap-1 hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer text-amber-700 dark:text-amber-400"
              >
                <span>Categories</span>
                <ChevronDown className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              </button>

              {showCategoriesDropdown && (
                <div className="absolute top-full left-0 mt-2 w-56 py-2 bg-white dark:bg-[#0c0f18] border border-amber-500/35 dark:border-amber-500/30 rounded-xl shadow-[0_14px_34px_rgba(32,22,8,0.14)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-50 backdrop-blur-md text-stone-800 dark:text-neutral-200">
                  <button
                    onClick={() => {
                      setSelectedCategoryKey('All');
                      setShowCategoriesDropdown(false);
                      scrollToSection('featured-properties');
                    }}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-amber-500/10 hover:text-amber-800 dark:hover:text-amber-300 transition-colors flex items-center justify-between"
                  >
                    <span>All Real Estate</span>
                    <span className="text-[10px] text-stone-400 dark:text-neutral-500">View</span>
                  </button>
                  <div className="h-px bg-stone-200 dark:bg-white/5 my-1" />
                  {REAL_ESTATE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategoryKey(cat.categoryKey);
                        setShowCategoriesDropdown(false);
                        scrollToSection('featured-properties');
                      }}
                      className="w-full text-left px-4 py-2 text-xs hover:bg-amber-500/10 hover:text-amber-800 dark:hover:text-amber-300 transition-colors flex items-center justify-between"
                    >
                      <span>{cat.name}</span>
                      <span className="text-[10px] text-stone-400 dark:text-neutral-500">{cat.count}</span>
                    </button>
                  ))}
                  <div className="h-px bg-stone-200 dark:bg-white/5 my-1" />
                  {onOpenFashion && (
                    <button
                      onClick={() => {
                        setShowCategoriesDropdown(false);
                        onOpenFashion();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-500 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white transition-colors"
                    >
                      Fashion & Apparel
                    </button>
                  )}
                  {onOpenAutomotive && (
                    <button
                      onClick={() => {
                        setShowCategoriesDropdown(false);
                        onOpenAutomotive();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-500 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white transition-colors"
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
                      className="w-full text-left px-4 py-2 text-xs text-stone-500 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white transition-colors"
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
                      className="w-full text-left px-4 py-2 text-xs text-stone-500 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-white/5 hover:text-stone-900 dark:hover:text-white transition-colors"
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
                  title: 'Certified beho Real Estate Agents',
                  content:
                    'All listed properties are verified with Ministry of Lands land registries and supervised by licensed real estate advocates in Uganda.',
                })
              }
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
            >
              Sellers
            </button>
            <button
              onClick={() => {
                setSelectedCategoryKey('All');
                scrollToSection('featured-properties');
              }}
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer text-amber-700 dark:text-amber-300 flex items-center gap-1"
            >
              <span>Deals</span>
              <span className="px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-amber-400 text-neutral-950">
                PRIME
              </span>
            </button>
          </nav>

          {/* Search Bar */}
          <div className="flex-1 max-w-sm hidden sm:block relative">
            <div className="flex items-center w-full bg-[#f7f4ec] dark:bg-[#121520] border border-stone-200 dark:border-white/10 rounded-full px-3.5 py-1.5 focus-within:border-amber-500/60 dark:focus-within:border-amber-400/60 focus-within:ring-1 focus-within:ring-amber-400/40 transition-all">
              <Search className="w-3.5 h-3.5 text-stone-400 dark:text-neutral-400 shrink-0 mr-2" />
              <input
                type="text"
                placeholder="Search for properties, locations, or agents..."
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
                  title: 'beho Real Estate VIP Club',
                  content:
                    'Gain off-market private access to luxury penthouses, lakefront land holdings, and pre-launch commercial investments across Uganda.',
                })
              }
              className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-white/10 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" />
            </button>

            {/* Wishlist */}
            <button
              aria-label="Wishlist"
              onClick={() => {
                if (wishlist.length > 0) {
                  scrollToSection('featured-properties');
                }
              }}
              className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-white/10 text-stone-600 dark:text-neutral-300 hover:text-rose-500 dark:hover:text-rose-400 transition-colors relative cursor-pointer"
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

            {/* Shopping Cart / Inspections Bag */}
            <button
              aria-label="Inspections & Inquiries"
              onClick={() => scrollToSection('featured-properties')}
              className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-white/10 text-stone-600 dark:text-neutral-300 hover:text-amber-700 dark:hover:text-amber-400 transition-colors relative cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-neutral-950 font-bold text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(234,179,8,0.6)]">
                {cartCount > 0 ? cartCount : 2}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER (Matching 1254px Screenshot) */}
      <div className="w-full max-w-[1254px] mx-auto px-4 py-4 flex flex-col gap-6">
        {/* 2. HERO BANNER: "Find Your Dream Property" */}
        <section className="relative w-full rounded-2xl overflow-hidden border border-amber-500/45 dark:border-amber-500/30 bg-[#090c13] shadow-[0_18px_42px_rgba(32,22,8,0.16)] dark:shadow-[0_0_40px_rgba(234,179,8,0.15)]">
          <div className="relative w-full aspect-[1150/350] min-h-[300px] sm:min-h-[360px] flex flex-col justify-between p-6 sm:p-8">
            {/* Background Image with Twilight Pool Villa */}
            <img
              src="/assets/realestate/hero_villa.jpg"
              alt="Find Your Dream Property - beho Luxury Real Estate"
              className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none brightness-[0.86] dark:brightness-[0.78]"
            />

            {/* Radial Vignette & Dark Contrast Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30 pointer-events-none" />

            {/* Top Left Badge & Main Headline Area */}
            <div className="relative z-10 max-w-xl text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[11px] font-bold tracking-wider uppercase mb-3">
                <HomeIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>REAL ESTATE</span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white font-['Outfit'] leading-[1.1]">
                Find Your <br />
                <span className="bg-gradient-to-r from-[#ffe599] via-[#e2a852] to-[#c7822a] bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(234,179,8,0.4)]">
                  Dream Property
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-3 text-xs sm:text-sm text-neutral-300 max-w-md leading-relaxed">
                Premium homes, modern apartments, commercial spaces and land. Invest in a better tomorrow with beho Real Estate.
              </p>

              {/* CTA Explore Properties Button */}
              <button
                onClick={() => scrollToSection('featured-properties')}
                className="mt-5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#e7af5c] via-[#df9f46] to-[#c98028] text-neutral-950 font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(234,179,8,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-2 group"
              >
                <span>Explore Properties</span>
                <div className="w-5 h-5 rounded-full bg-neutral-950/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-3 h-3 text-neutral-950" />
                </div>
              </button>

              {/* 3 Trust Badges below CTA Button */}
              <div className="mt-6 flex flex-wrap items-center gap-4 sm:gap-6 pt-3 border-t border-white/10 text-xs">
                {/* 1. Verified Listings */}
                <div
                  onClick={() =>
                    setActiveTrustModal({
                      title: 'Verified Listings',
                      content:
                        'Every property title deed, surveying beacon, and municipal approval is verified by accredited property attorneys before publication.',
                    })
                  }
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-black/60 border border-amber-400/40 flex items-center justify-center group-hover:border-amber-400 transition-colors">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-[11px] group-hover:text-amber-300 transition-colors">
                      Verified Listings
                    </div>
                    <div className="text-[9px] text-neutral-400">Trusted & Secure</div>
                  </div>
                </div>

                {/* 2. Flexible Payment */}
                <div
                  onClick={() => setShowMortgageCalculator(true)}
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-black/60 border border-amber-400/40 flex items-center justify-center group-hover:border-amber-400 transition-colors">
                    <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-[11px] group-hover:text-amber-300 transition-colors">
                      Flexible Payment
                    </div>
                    <div className="text-[9px] text-neutral-400">Plans Available</div>
                  </div>
                </div>

                {/* 3. Expert Support */}
                <div
                  onClick={() =>
                    setActiveTrustModal({
                      title: 'Expert Support All the Way',
                      content:
                        'From site visits and valuation to escrow settlements and deed transfers, our senior real estate advisors guide you through every milestone.',
                    })
                  }
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-black/60 border border-amber-400/40 flex items-center justify-center group-hover:border-amber-400 transition-colors">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-[11px] group-hover:text-amber-300 transition-colors">
                      Expert Support
                    </div>
                    <div className="text-[9px] text-neutral-400">All the Way</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Vertical Assurance Panel (Exact match to Screenshot) */}
            <div className="hidden lg:flex absolute right-6 top-6 bottom-6 w-64 bg-[#0a0d15]/85 backdrop-blur-md border border-amber-500/30 rounded-xl p-4 flex-col justify-between z-20 shadow-[0_10px_35px_rgba(0,0,0,0.8)]">
              {/* Item 1: Premium Real Estate */}
              <div
                onClick={() =>
                  setActiveTrustModal({
                    title: 'Premium Real Estate',
                    content:
                      'The best properties. The right locations. Real value. Hand-picked estates with guaranteed high capital appreciation.',
                  })
                }
                className="flex items-start gap-3 p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <HomeIcon className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Premium Real Estate</h4>
                  <p className="text-[10px] text-neutral-400 leading-snug">
                    The best properties. The right locations. Real value.
                  </p>
                </div>
              </div>

              {/* Item 2: Homes */}
              <div
                onClick={() => {
                  setSelectedCategoryKey('Houses');
                  scrollToSection('featured-properties');
                }}
                className="flex items-start gap-3 p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <HomeIcon className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Homes</h4>
                  <p className="text-[10px] text-neutral-400 leading-snug">
                    Live in comfort
                  </p>
                </div>
              </div>

              {/* Item 3: Apartments */}
              <div
                onClick={() => {
                  setSelectedCategoryKey('Apartments');
                  scrollToSection('featured-properties');
                }}
                className="flex items-start gap-3 p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Apartments</h4>
                  <p className="text-[10px] text-neutral-400 leading-snug">
                    Modern & convenient
                  </p>
                </div>
              </div>

              {/* Item 4: Commercial Spaces */}
              <div
                onClick={() => {
                  setSelectedCategoryKey('Commercial');
                  scrollToSection('featured-properties');
                }}
                className="flex items-start gap-3 p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Building className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Commercial Spaces</h4>
                  <p className="text-[10px] text-neutral-400 leading-snug">
                    For your business
                  </p>
                </div>
              </div>

              {/* Item 5: Land & Plots */}
              <div
                onClick={() => {
                  setSelectedCategoryKey('Land');
                  scrollToSection('featured-properties');
                }}
                className="flex items-start gap-3 p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Land & Plots</h4>
                  <p className="text-[10px] text-neutral-400 leading-snug">
                    Build your future
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PROPERTY CATEGORIES SECTION */}
        <section id="property-categories" className="w-full flex flex-col gap-3">
          {/* Header Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChevronLeft className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-wide font-['Outfit']">
                Property Categories
              </h2>
              <ChevronRight className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            </div>
            <button
              onClick={() => {
                setSelectedCategoryKey('All');
                scrollToSection('featured-properties');
              }}
              className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 transition-colors font-medium cursor-pointer"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            </button>
          </div>

          {/* 6 Category Cards Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {REAL_ESTATE_CATEGORIES.map((cat) => {
              const isActive = selectedCategoryKey === cat.categoryKey;
              return (
                <div
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategoryKey(isActive ? 'All' : cat.categoryKey);
                    scrollToSection('featured-properties');
                  }}
                  className={`mkt-media-stage group relative rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer aspect-[180/182] bg-[#181512] dark:bg-[#0c0f18] shadow-[0_8px_22px_rgba(32,22,8,0.1)] dark:shadow-md hover:scale-[1.02] hover:shadow-[0_14px_28px_rgba(180,83,9,0.2)] dark:hover:shadow-[0_0_20px_rgba(234,179,8,0.25)] ${
                    isActive
                      ? 'border-amber-500 dark:border-amber-400 ring-1 ring-amber-500 dark:ring-amber-400 shadow-[0_12px_26px_rgba(180,83,9,0.24)] dark:shadow-[0_0_22px_rgba(234,179,8,0.35)]'
                      : 'border-stone-200/90 dark:border-white/10 hover:border-amber-500/70 dark:hover:border-amber-400/60'
                  }`}
                >
                  {/* Category Image */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="mkt-dark-card-img w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />

                  {/* Category Icon Badge in bottom left */}
                  <div className="absolute bottom-10 left-2.5 w-6 h-6 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-amber-400 z-10">
                    <HomeIcon className="w-3 h-3" />
                  </div>

                  {/* Title & Subtitle */}
                  <div className="absolute bottom-2.5 left-2.5 right-8 text-left z-10 pointer-events-none">
                    <h3 className="text-xs font-bold text-white tracking-tight group-hover:text-amber-300 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-[9px] text-neutral-300 dark:text-neutral-400 line-clamp-1 mt-0.5">
                      {cat.subtitle}
                    </p>
                  </div>

                  {/* Circular Arrow Button */}
                  <div className="absolute bottom-2.5 right-2.5 w-6 h-6 rounded-full bg-black/60 border border-white/20 group-hover:border-amber-400 group-hover:bg-amber-400 text-white group-hover:text-neutral-950 flex items-center justify-center transition-all shadow-md z-10">
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. FEATURED PROPERTIES SECTION */}
        <section id="featured-properties" className="w-full flex flex-col gap-3 pt-2">
          {/* Header Bar with Carousel arrows */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChevronLeft
                onClick={() => {
                  const el = document.getElementById('properties-container');
                  if (el) el.scrollBy({ left: -280, behavior: 'smooth' });
                }}
                className="w-4 h-4 text-amber-700 dark:text-amber-400 cursor-pointer hover:scale-110 transition-transform"
              />
              <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-wide font-['Outfit']">
                Featured Properties
              </h2>
              <ChevronRight
                onClick={() => {
                  const el = document.getElementById('properties-container');
                  if (el) el.scrollBy({ left: 280, behavior: 'smooth' });
                }}
                className="w-4 h-4 text-amber-700 dark:text-amber-400 cursor-pointer hover:scale-110 transition-transform"
              />

              {selectedCategoryKey !== 'All' && (
                <div className="flex items-center gap-1.5 ml-2 px-2.5 py-0.5 rounded-full bg-amber-500/12 dark:bg-amber-400/15 border border-amber-500/40 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 text-[10px]">
                  <span>Showing: {selectedCategoryKey}</span>
                  <button
                    onClick={() => setSelectedCategoryKey('All')}
                    className="hover:text-stone-900 dark:hover:text-white"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedCategoryKey('All')}
              className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 transition-colors font-medium cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            </button>
          </div>

          {/* Properties Carousel Container with left/right overlay navigation buttons */}
          <div className="relative group/carousel">
            {/* Left Nav Arrow */}
            <button
              onClick={() => {
                const el = document.getElementById('properties-container');
                if (el) el.scrollBy({ left: -280, behavior: 'smooth' });
              }}
              aria-label="Scroll Left"
              className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 dark:bg-black/80 hover:bg-[#f7f4ec] dark:hover:bg-neutral-900 border border-amber-500/45 dark:border-amber-400/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shadow-[0_6px_18px_rgba(32,22,8,0.14)] dark:shadow-[0_0_15px_rgba(0,0,0,0.8)] z-20 cursor-pointer hover:scale-105 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Right Nav Arrow */}
            <button
              onClick={() => {
                const el = document.getElementById('properties-container');
                if (el) el.scrollBy({ left: 280, behavior: 'smooth' });
              }}
              aria-label="Scroll Right"
              className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 dark:bg-black/80 hover:bg-[#f7f4ec] dark:hover:bg-neutral-900 border border-amber-500/45 dark:border-amber-400/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shadow-[0_6px_18px_rgba(32,22,8,0.14)] dark:shadow-[0_0_15px_rgba(0,0,0,0.8)] z-20 cursor-pointer hover:scale-105 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Property Cards Grid (Top 2 Pinned Premium in translucent pink-glass panel + verified seller provenance) */}
            <div
              id="properties-container"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 lg:gap-3 overflow-x-auto pb-2 scrollbar-none"
            >
              {orderWithPinnedPremium(
                filteredProperties,
                (p) => p.id,
                (p) => ({
                  location: p.location,
                  isUserPosted: p.id.startsWith('user-prod-'),
                }),
                2
              ).map(({ item: p, isPinnedPremium, meta }) => {
                const isWished = wishlist.includes(p.id);

                return (
                  <div
                    key={p.id}
                    onClick={() => (onSelectProduct ? onSelectProduct(p.id) : setSelectedPropertyModal(p))}
                    className={`group relative flex flex-col rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer text-left ${getCatalogueCardSurfaceClasses(
                      isPinnedPremium
                    )}`}
                  >
                    {/* Top Image Section with Badges */}
                    <div className="mkt-media-stage relative w-full aspect-[4/3] overflow-hidden bg-stone-900 dark:bg-black/40">
                      <img
                        src={p.image}
                        alt={p.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Top Left Pinned Premium or Property Tag */}
                      <div className="absolute top-2 left-2 z-10">
                        {isPinnedPremium ? (
                          <PinnedPremiumCornerTag />
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold shadow-md bg-amber-400 text-neutral-950">
                            {p.tag}
                          </span>
                        )}
                      </div>

                      {/* Top Right Wishlist Heart */}
                      <button
                        onClick={(e) => toggleWishlist(p.id, e)}
                        aria-label="Wishlist toggle"
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/80 border border-white/25 text-white flex items-center justify-center transition-all cursor-pointer z-10"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition-colors ${
                            isWished
                              ? 'text-rose-500 fill-rose-500 scale-110'
                              : 'text-neutral-200 hover:text-white'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Bottom Card Body */}
                    <div className="p-2.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-stone-900 dark:text-white tracking-tight line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                          {p.title}
                        </h4>

                        {/* Specs Row (Beds, Baths, Sq.Ft / Acres) */}
                        <div className="flex flex-wrap items-center gap-2 text-[9.5px] text-stone-600 dark:text-neutral-300 mt-1">
                          {p.beds && (
                            <span className="inline-flex items-center gap-0.5">
                              <Bed className="w-2.5 h-2.5 text-stone-400 dark:text-neutral-400" />
                              <span>{p.beds}</span>
                            </span>
                          )}
                          {p.baths && (
                            <span className="inline-flex items-center gap-0.5">
                              <Bath className="w-2.5 h-2.5 text-stone-400 dark:text-neutral-400" />
                              <span>{p.baths}</span>
                            </span>
                          )}
                          {(p.sqft || p.acres) && (
                            <span className="inline-flex items-center gap-0.5 truncate">
                              <Maximize2 className="w-2.5 h-2.5 text-stone-400 dark:text-neutral-400 shrink-0" />
                              <span className="truncate">{p.sqft || p.acres}</span>
                            </span>
                          )}
                        </div>

                        {/* Price & Rating */}
                        <div className="flex items-baseline justify-between gap-1 mt-1.5">
                          <div
                            className={`text-xs font-extrabold tabular-nums truncate ${
                              isPinnedPremium
                                ? 'text-rose-700 dark:text-rose-300'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {p.price}
                          </div>
                          <div className="flex items-center gap-0.5 text-[9.5px] text-stone-600 dark:text-neutral-300 shrink-0 tabular-nums">
                            <Star className="w-3 h-3 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400" />
                            <span className="font-semibold text-stone-900 dark:text-white">{p.rating}</span>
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
          </div>
        </section>

        {/* 5. BOTTOM BANNER: "Your Future Home Is Closer Than You Think" */}
        <section className="relative w-full rounded-2xl overflow-hidden border border-amber-500/45 dark:border-amber-500/30 bg-[#090c13] shadow-[0_18px_42px_rgba(32,22,8,0.16)] dark:shadow-[0_0_35px_rgba(234,179,8,0.15)] mt-2">
          <div className="relative w-full aspect-[1150/220] min-h-[190px] sm:min-h-[230px] flex items-center justify-between p-6 sm:p-8">
            {/* Background Image: Rooftop Sunset Skyline */}
            <img
              src="/assets/realestate/banner_rooftop.jpg"
              alt="Your Future Home Is Closer Than You Think"
              className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none brightness-[0.84] dark:brightness-[0.75]"
            />

            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-transparent pointer-events-none" />

            {/* Left Content Area */}
            <div className="relative z-10 max-w-md text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 text-amber-400 text-[10px] font-bold tracking-widest uppercase mb-1.5">
                <Compass className="w-3 h-3" />
                <span>INVEST TODAY</span>
              </div>

              {/* Title */}
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white font-['Outfit'] leading-tight">
                Your Future Home <br />
                Is Closer Than You Think
              </h3>

              {/* Subtitle */}
              <p className="mt-2 text-xs text-neutral-300 leading-relaxed max-w-sm">
                Whether you're buying, renting or investing, beho makes real estate simple, secure and rewarding.
              </p>

              {/* Button */}
              <button
                onClick={() => scrollToSection('featured-properties')}
                className="mt-4 px-5 py-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-xs shadow-[0_0_15px_rgba(234,179,8,0.35)] hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-2 group"
              >
                <span>Browse All Properties</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Right 4 Trust Cards (Stacked Vertically Matching Screenshot) */}
            <div className="hidden lg:flex flex-col gap-2 z-10 w-64">
              {/* 1. Prime Locations */}
              <div
                onClick={() =>
                  setActiveTrustModal({
                    title: 'Prime Locations',
                    content:
                      'All portfolio properties are situated in high-demand, secure enclaves across Kampala, Entebbe, and Jinja.',
                  })
                }
                className="flex items-center gap-3 p-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 hover:border-amber-400/50 transition-colors cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white">Prime Locations</h4>
                  <p className="text-[9px] text-neutral-400">The best areas in Uganda</p>
                </div>
              </div>

              {/* 2. Secure Transactions */}
              <div
                onClick={() =>
                  setActiveTrustModal({
                    title: 'Secure Transactions',
                    content:
                      'Title verification, surveyor reports, and regulated escrow accounts ensure 100% legal safety for buyers and sellers.',
                  })
                }
                className="flex items-center gap-3 p-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 hover:border-amber-400/50 transition-colors cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white">Secure Transactions</h4>
                  <p className="text-[9px] text-neutral-400">Safe & verified process</p>
                </div>
              </div>

              {/* 3. Flexible Options */}
              <div
                onClick={() => setShowMortgageCalculator(true)}
                className="flex items-center gap-3 p-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 hover:border-amber-400/50 transition-colors cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white">Flexible Options</h4>
                  <p className="text-[9px] text-neutral-400">Buy, rent or invest</p>
                </div>
              </div>

              {/* 4. Dedicated Support */}
              <div
                onClick={() =>
                  setActiveTrustModal({
                    title: 'Dedicated Real Estate Support',
                    content:
                      'Our bilingual property concierge and legal advisors are available 7 days a week to answer all acquisition inquiries.',
                  })
                }
                className="flex items-center gap-3 p-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 hover:border-amber-400/50 transition-colors cursor-pointer text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Headphones className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-white">Dedicated Support</h4>
                  <p className="text-[9px] text-neutral-400">We're always here to help</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FOOTER (Exact Match to Screenshot Architecture) */}
        <footer className="w-full pt-6 pb-8 border-t border-stone-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-neutral-400">
          {/* Logo on Left */}
          <div
            className="flex items-center cursor-pointer group"
            onClick={scrollToTop}
          >
            <BehoBrandLockup iconSize={20} wordmarkHeight={15} framed={true} />
          </div>

          {/* Center Links (About Us | Contact | Help | Privacy Policy | Terms & Conditions) */}
          <div className="flex flex-wrap items-center gap-3 text-stone-500 dark:text-neutral-400 text-xs">
            <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer">About Us</span>
            <span className="text-stone-300 dark:text-neutral-600">|</span>
            <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer">Contact</span>
            <span className="text-stone-300 dark:text-neutral-600">|</span>
            <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer">Help</span>
            <span className="text-stone-300 dark:text-neutral-600">|</span>
            <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer">Privacy Policy</span>
            <span className="text-stone-300 dark:text-neutral-600">|</span>
            <span className="hover:text-stone-900 dark:hover:text-white cursor-pointer">Terms & Conditions</span>
          </div>

          {/* Social Links & Scroll to top */}
          <div className="flex items-center gap-3">
            {/* Social icons */}
            <div className="flex items-center gap-2 text-stone-600 dark:text-neutral-400">
              <span className="w-7 h-7 rounded-full bg-stone-200/75 dark:bg-white/5 hover:bg-stone-300/75 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors text-stone-800 dark:text-white">
                f
              </span>
              <span className="w-7 h-7 rounded-full bg-stone-200/75 dark:bg-white/5 hover:bg-stone-300/75 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors text-stone-800 dark:text-white">
                ig
              </span>
              <span className="w-7 h-7 rounded-full bg-stone-200/75 dark:bg-white/5 hover:bg-stone-300/75 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors text-stone-800 dark:text-white">
                𝕏
              </span>
              <span className="w-7 h-7 rounded-full bg-stone-200/75 dark:bg-white/5 hover:bg-stone-300/75 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors text-stone-800 dark:text-white">
                yt
              </span>
            </div>

            {/* Scroll to Top Gold Circle Button */}
            <button
              onClick={scrollToTop}
              title="Scroll to Top"
              className="w-8 h-8 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-neutral-950 font-bold flex items-center justify-center hover:brightness-110 active:scale-95 transition-all shadow-[0_6px_14px_rgba(180,83,9,0.28)] dark:shadow-[0_0_12px_rgba(234,179,8,0.4)] cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </footer>
      </div>

      {/* PROPERTY DETAIL & VIP VIEWING MODAL */}
      {selectedPropertyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedPropertyModal(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-white dark:bg-[#0d1019] border border-amber-500/45 dark:border-amber-500/40 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-[0_0_50px_rgba(234,179,8,0.25)] flex flex-col md:flex-row max-h-[90vh] overflow-y-auto text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedPropertyModal(null)}
              className="absolute top-3 right-3 z-30 w-8 h-8 rounded-full bg-white/90 dark:bg-black/70 border border-stone-200 dark:border-white/20 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white hover:border-amber-500 dark:hover:border-amber-400 flex items-center justify-center transition-all cursor-pointer shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Image Column */}
            <div className="mkt-media-stage w-full md:w-1/2 bg-stone-900 dark:bg-black/40 relative aspect-video md:aspect-auto">
              <img
                src={selectedPropertyModal.image}
                alt={selectedPropertyModal.title}
                className="mkt-dark-card-img w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-400 text-neutral-950 shadow-md">
                {selectedPropertyModal.tag}
              </div>
              <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-black/70 backdrop-blur-sm border border-white/10 text-xs">
                <div className="text-amber-300 font-bold flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-400" />
                  <span>{selectedPropertyModal.address}</span>
                </div>
              </div>
            </div>

            {/* Right Information Column */}
            <div className="w-full md:w-1/2 p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="text-xs text-amber-700 dark:text-amber-400 font-semibold tracking-wider uppercase">
                  {selectedPropertyModal.category}
                </span>
                <h3 className="text-xl font-bold text-stone-900 dark:text-white mt-1">
                  {selectedPropertyModal.title}
                </h3>

                {/* Rating & Location */}
                <div className="flex items-center gap-2 mt-1.5 text-xs text-stone-600 dark:text-neutral-300">
                  <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400" />
                    <span className="font-bold">{selectedPropertyModal.rating}</span>
                  </div>
                  <span className="text-stone-400 dark:text-neutral-500">•</span>
                  <span>{selectedPropertyModal.reviewsCount} verified reviews</span>
                </div>

                {/* Price */}
                <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-2">
                  {selectedPropertyModal.price}
                </div>

                {/* Key Specs */}
                <div className="grid grid-cols-3 gap-2 my-3 p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200 dark:border-white/10 text-center text-xs">
                  {selectedPropertyModal.beds && (
                    <div>
                      <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Bedrooms</div>
                      <div className="font-bold text-stone-900 dark:text-white">{selectedPropertyModal.beds} Beds</div>
                    </div>
                  )}
                  {selectedPropertyModal.baths && (
                    <div>
                      <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Bathrooms</div>
                      <div className="font-bold text-stone-900 dark:text-white">{selectedPropertyModal.baths} Baths</div>
                    </div>
                  )}
                  {selectedPropertyModal.sqft && (
                    <div>
                      <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Floor Area</div>
                      <div className="font-bold text-stone-900 dark:text-white">{selectedPropertyModal.sqft}</div>
                    </div>
                  )}
                  {selectedPropertyModal.acres && (
                    <div>
                      <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Total Plot</div>
                      <div className="font-bold text-stone-900 dark:text-white">{selectedPropertyModal.acres}</div>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="text-xs text-stone-600 dark:text-neutral-300 leading-relaxed">
                  <p>{selectedPropertyModal.description}</p>
                </div>

                {/* Amenities List */}
                <div className="mt-3">
                  <div className="text-xs font-semibold text-stone-900 dark:text-white mb-1.5">Key Amenities & Features:</div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-stone-600 dark:text-neutral-300">
                    {selectedPropertyModal.amenities.map((item) => (
                      <div key={item} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Agent Card */}
                <div className="mt-3 p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-between text-xs">
                  <div>
                    <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Listing Representative</div>
                    <div className="font-bold text-stone-900 dark:text-white flex items-center gap-1">
                      <span>{selectedPropertyModal.agent.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="text-[10px] text-stone-500 dark:text-neutral-400">{selectedPropertyModal.agent.agency}</div>
                  </div>
                  <div className="text-right">
                    <a
                      href={`tel:${selectedPropertyModal.agent.phone}`}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/12 dark:bg-amber-400/15 border border-amber-500/40 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 font-bold text-[11px] flex items-center gap-1 hover:bg-amber-500/20 dark:hover:bg-amber-400/25 transition-colors"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{selectedPropertyModal.agent.phone}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <button
                  onClick={() => toggleWishlist(selectedPropertyModal.id)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    wishlist.includes(selectedPropertyModal.id)
                      ? 'bg-rose-500/15 dark:bg-rose-500/20 border-rose-500 text-rose-600 dark:text-rose-400'
                      : 'bg-[#f7f4ec] dark:bg-white/5 border-stone-200 dark:border-white/10 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlist.includes(selectedPropertyModal.id) ? 'fill-rose-500 dark:fill-rose-400' : ''
                    }`}
                  />
                </button>

                <button
                  onClick={() => setShowMortgageCalculator(true)}
                  className="px-3 py-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/10 hover:bg-stone-200/70 dark:hover:bg-white/15 text-stone-900 dark:text-white font-bold text-xs border border-stone-200 dark:border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                  <span>Calculator</span>
                </button>

                <button
                  onClick={() => {
                    handleBookViewing(selectedPropertyModal);
                    setSelectedPropertyModal(null);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-xs shadow-[0_6px_18px_rgba(180,83,9,0.28)] dark:shadow-[0_0_20px_rgba(234,179,8,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book VIP Viewing</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MORTGAGE & PAYMENT PLAN CALCULATOR MODAL */}
      {showMortgageCalculator && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setShowMortgageCalculator(false)}
        >
          <div
            className="relative w-full max-w-lg bg-white dark:bg-[#0d1019] border border-amber-500/45 dark:border-amber-500/40 rounded-2xl p-6 text-left shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-[0_0_40px_rgba(234,179,8,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowMortgageCalculator(false)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-stone-100 dark:bg-white/5 hover:bg-stone-200 dark:hover:bg-white/10 text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 mb-1">
              <Calculator className="w-5 h-5" />
              <h3 className="font-bold text-stone-900 dark:text-white text-lg font-['Outfit']">
                Mortgage & Flexible Financing Planner
              </h3>
            </div>
            <p className="text-xs text-stone-500 dark:text-neutral-400 mb-4">
              Estimate your monthly installment based on our verified banking partner rates in Uganda (Stanbic, Centenary, ABSA).
            </p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-stone-700 dark:text-neutral-300 font-semibold block mb-1">
                  Representative Property Value
                </label>
                <div className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200 dark:border-white/10 text-amber-800 dark:text-amber-300 font-bold">
                  UGX 650,000,000 (2 Bedroom Apartment Kisaasi)
                </div>
              </div>

              <div>
                <div className="flex justify-between text-stone-700 dark:text-neutral-300 font-semibold mb-1">
                  <span>Down Payment ({downPaymentPercent}%)</span>
                  <span className="text-amber-700 dark:text-amber-400">
                    UGX {((650000000 * downPaymentPercent) / 100).toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="50"
                  step="5"
                  value={downPaymentPercent}
                  onChange={(e) => setDownPaymentPercent(parseInt(e.target.value))}
                  className="w-full accent-amber-500 dark:accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/35 dark:border-amber-400/30">
                <div className="text-stone-600 dark:text-neutral-400 text-[11px]">Estimated Monthly Installment (15 Years @ 14% p.a.)</div>
                <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1">
                  UGX {Math.round(((650000000 * (1 - downPaymentPercent / 100)) * 0.0135)).toLocaleString()} / Month
                </div>
                <div className="text-[10px] text-stone-500 dark:text-neutral-400 mt-1">
                  *Subject to bank credit appraisal. Zero penalty for early repayment.
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setShowMortgageCalculator(false);
                setBookingNotification('Mortgage Pre-approval Application submitted! A financial consultant will reach out.');
              }}
              className="w-full mt-5 py-2.5 rounded-xl bg-amber-400 text-neutral-950 font-bold text-xs hover:bg-amber-300 transition-colors cursor-pointer"
            >
              Apply for Bank Pre-Approval
            </button>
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
