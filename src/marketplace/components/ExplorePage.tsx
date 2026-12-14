import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Compass,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import slideAutomotive from '../../assets/images/slide_luxury_automotive_1796709442447.jpg';
import slideRealEstate from '../../assets/images/slide_luxury_realestate_1796709452484.jpg';
import slideElectronics from '../../assets/images/slide_flagship_electronics_1796709444376.jpg';
import slideCoutureLiving from '../../assets/images/slide_couture_living_1796709447313.jpg';
import type { Product } from '../data/mockData';
import {
  getUnifiedMarketplaceCatalog,
  SEARCHABLE_CATEGORIES,
  type MarketplaceDepartment,
  type UnifiedMarketplaceItem,
} from '../data/searchCatalog';
import { useUserListingsVersion } from '../data/userListingsStore';
import { orderWithPinnedPremium } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';
import { UgandaFlagBadge } from './UgandaFlagBadge';

export interface ExplorePageProps {
  wishlistIds: string[];
  onBack: () => void;
  onSelectProduct: (product: UnifiedMarketplaceItem) => void;
  onNavigateCategory: (category: string) => void;
  onToggleWishlist: (product: Product) => void;
  onOpen3DShowroom?: () => void;
}

const EXPLORE_DEPARTMENTS: readonly ('All Fields' | MarketplaceDepartment)[] = [
  'All Fields',
  'Automotive',
  'Real Estate',
  'Electronics',
  'Fashion & Apparel',
  'Home & Living',
  'Green Energy',
];

const UGANDA_HUBS = [
  'All Uganda',
  'Kampala',
  'Kololo',
  'Bugolobi',
  'Muyenga',
  'Entebbe',
  'Munyonyo',
  'Ntinda',
] as const;

type SortMode = 'curated' | 'price-asc' | 'price-desc' | 'rating';

interface EditorialCollection {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  department: MarketplaceDepartment;
  image: string;
  countLabel: string;
}

const EDITORIAL_COLLECTIONS: EditorialCollection[] = [
  {
    id: 'col-motors',
    eyebrow: 'Kampala Motors',
    title: 'Executive SUVs & Fleet',
    subtitle: 'Duty-paid Land Cruisers, AMG & Range Rovers',
    department: 'Automotive',
    image: slideAutomotive,
    countLabel: '12+ verified',
  },
  {
    id: 'col-estates',
    eyebrow: 'Prime Estates',
    title: 'Kololo & Lakefront Villas',
    subtitle: 'Title-verified residences, penthouses & plots',
    department: 'Real Estate',
    image: slideRealEstate,
    countLabel: 'Title checked',
  },
  {
    id: 'col-tech',
    eyebrow: 'Flagship Tech',
    title: 'Sealed Devices & Studio Gear',
    subtitle: 'Official warranty phones, laptops & OLED displays',
    department: 'Electronics',
    image: slideElectronics,
    countLabel: 'Warranty backed',
  },
  {
    id: 'col-atelier',
    eyebrow: 'Design & Couture',
    title: 'Kampala Couture & Interiors',
    subtitle: 'Tailored garments & architectural living pieces',
    department: 'Fashion & Apparel',
    image: slideCoutureLiving,
    countLabel: 'Curated drop',
  },
];

export const ExplorePage: React.FC<ExplorePageProps> = ({
  wishlistIds,
  onBack,
  onSelectProduct,
  onNavigateCategory,
  onToggleWishlist,
  onOpen3DShowroom,
}) => {
  const listingsVersion = useUserListingsVersion();
  const [query, setQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<'All Fields' | MarketplaceDepartment>('All Fields');
  const [selectedHub, setSelectedHub] = useState<(typeof UGANDA_HUBS)[number]>('All Uganda');
  const [sortMode, setSortMode] = useState<SortMode>('curated');
  const [showSortMenu, setShowSortMenu] = useState(false);

  const catalog = useMemo(() => getUnifiedMarketplaceCatalog(), [listingsVersion]);

  const rankedItems = useMemo(() => {
    const cleanQ = query.trim().toLowerCase();

    const filtered = catalog.filter((item) => {
      if (selectedDepartment !== 'All Fields' && item.department !== selectedDepartment) {
        return false;
      }
      if (cleanQ) {
        const hay = `${item.title} ${item.category} ${item.department} ${item.searchTokens}`.toLowerCase();
        if (!hay.includes(cleanQ)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortMode === 'price-asc') {
      sorted.sort((a, b) => a.priceRaw - b.priceRaw);
    } else if (sortMode === 'price-desc') {
      sorted.sort((a, b) => b.priceRaw - a.priceRaw);
    } else if (sortMode === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    }

    const withMeta = orderWithPinnedPremium(
      sorted,
      (item) => item.id,
      (item) => ({
        isUserPosted: item.id.startsWith('user-prod-'),
      }),
      2
    );

    if (selectedHub === 'All Uganda') return withMeta;
    const hubLower = selectedHub.toLowerCase();
    return withMeta.filter((entry) =>
      entry.meta.location.toLowerCase().includes(hubLower)
    );
  }, [catalog, query, selectedDepartment, selectedHub, sortMode]);

  const sortLabels: Record<SortMode, string> = {
    curated: 'Curated',
    'price-asc': 'Price: Low to High',
    'price-desc': 'Price: High to Low',
    rating: 'Highest Rated',
  };

  return (
    <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-white flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-[#fcfaf5]/95 dark:bg-[#090c14]/95 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2.5 flex flex-col gap-2.5">
          {/* Row 1: Back, Title, 3D Showroom shortcut on desktop */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to Home"
                className="w-9 h-9 rounded-xl bg-white dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] border border-stone-200/90 dark:border-white/10 flex items-center justify-center text-stone-700 dark:text-neutral-200 shrink-0 active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                  <h1 className="text-base sm:text-lg font-extrabold tracking-tight font-['Outfit'] text-stone-900 dark:text-white truncate">
                    Explore beho
                  </h1>
                  <sup className="text-[9px] font-bold text-amber-700 dark:text-amber-400 tracking-wider">
                    UG
                  </sup>
                </div>
                <p className="text-[11px] text-stone-500 dark:text-neutral-400 truncate">
                  Verified showrooms, estates &amp; curated collections across Uganda
                </p>
              </div>
            </div>

            {onOpen3DShowroom && (
              <button
                type="button"
                onClick={onOpen3DShowroom}
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:brightness-110 text-white text-xs font-bold shadow-sm cursor-pointer whitespace-nowrap shrink-0 transition-all active:scale-95"
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D Showroom</span>
              </button>
            )}
          </div>

          {/* Row 2: Search Input + Sort Control */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0 flex items-center h-10 pl-3.5 pr-2.5 rounded-full bg-white dark:bg-[#111522] border border-stone-300/85 dark:border-white/12 focus-within:border-amber-500 dark:focus-within:border-amber-400 shadow-2xs transition-colors">
              <Search className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mr-2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cars, Kololo villas, phones, couture..."
                aria-label="Explore beho listings"
                className="w-full h-full bg-transparent text-xs sm:text-[13px] text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-neutral-500 focus:outline-none"
              />
              {query.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="w-6 h-6 rounded-full bg-stone-100 dark:bg-white/10 text-stone-600 dark:text-neutral-300 flex items-center justify-center mr-1.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              <UgandaFlagBadge sizeClass="w-5 h-5" />
            </div>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowSortMenu((prev) => !prev)}
                className="h-10 px-3 rounded-full bg-white dark:bg-[#111522] border border-stone-300/85 dark:border-white/12 text-xs font-semibold text-stone-800 dark:text-neutral-200 flex items-center gap-1.5 hover:border-amber-500/60 cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span className="hidden sm:inline">{sortLabels[sortMode]}</span>
                <span className="sm:hidden">Sort</span>
              </button>

              {showSortMenu && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white dark:bg-[#111522] border border-stone-200/90 dark:border-white/15 shadow-xl p-1 z-40">
                  {(Object.keys(sortLabels) as SortMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setSortMode(mode);
                        setShowSortMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        sortMode === mode
                          ? 'bg-amber-100/90 dark:bg-amber-400/15 text-amber-900 dark:text-amber-300 font-bold'
                          : 'text-stone-700 dark:text-neutral-300 hover:bg-stone-100 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      {sortLabels[mode]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Department Segmented Filter Rail */}
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {EXPLORE_DEPARTMENTS.map((dept) => {
              const isActive = selectedDepartment === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDepartment(dept)}
                  className={`h-8 px-3.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                    isActive
                      ? 'gold-gradient-btn border-amber-500 font-bold shadow-xs'
                      : 'bg-white dark:bg-[#111522] text-stone-700 dark:text-neutral-300 border-stone-200/90 dark:border-white/10 hover:border-amber-500/55'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-5 py-4 space-y-6">
        {/* 1. Editorial Curated Collections (Horizontal Snap Rail) */}
        <section aria-label="Curated collections">
          <div className="flex items-baseline justify-between mb-2.5 px-0.5">
            <div className="text-left">
              <h2 className="text-sm sm:text-base font-bold text-stone-900 dark:text-white font-['Outfit'] tracking-tight">
                Curated Uganda Edits
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-neutral-400">
                Handpicked flagship showrooms ready for inspection
              </p>
            </div>
            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
              {EDITORIAL_COLLECTIONS.length} edits
            </span>
          </div>

          <div className="flex flex-nowrap lg:grid lg:grid-cols-4 gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1">
            {EDITORIAL_COLLECTIONS.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => onNavigateCategory(col.department)}
                className="snap-start relative w-[78vw] sm:w-[300px] lg:w-auto shrink-0 aspect-[16/10] rounded-2xl overflow-hidden border border-stone-200/80 dark:border-white/10 hover:border-amber-500/70 group text-left cursor-pointer shadow-sm"
              >
                <img
                  src={col.image}
                  alt={col.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/40 to-black/10" />
                <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-amber-300 tracking-wide">
                      {col.eyebrow} · {col.countLabel}
                    </div>
                    <h3 className="text-sm font-bold text-white font-['Outfit'] leading-snug truncate mt-0.5">
                      {col.title}
                    </h3>
                    <p className="text-[10.5px] text-stone-200/85 line-clamp-1 mt-0.5">
                      {col.subtitle}
                    </p>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shrink-0 group-hover:bg-amber-400 group-hover:text-neutral-950 transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 2. Quick Department Launch Strip */}
        <section aria-label="Browse departments">
          <div className="flex items-baseline justify-between mb-2 px-0.5">
            <h2 className="text-sm sm:text-base font-bold text-stone-900 dark:text-white font-['Outfit'] tracking-tight">
              Browse Departments
            </h2>
            <span className="text-[11px] text-stone-500 dark:text-neutral-400">
              Tap to enter full showroom
            </span>
          </div>

          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {SEARCHABLE_CATEGORIES.slice(0, 6).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigateCategory(cat.departmentTarget)}
                className="shrink-0 flex items-center gap-2.5 pl-2 pr-3.5 py-2 rounded-2xl bg-white dark:bg-[#0e121e] hover:bg-amber-50/70 dark:hover:bg-[#151c2e] border border-stone-200/90 dark:border-white/10 hover:border-amber-500/60 transition-colors cursor-pointer"
              >
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-xl object-cover shrink-0"
                  />
                )}
                <div className="text-left">
                  <div className="text-xs font-bold text-stone-900 dark:text-white whitespace-nowrap">
                    {cat.name}
                  </div>
                  <div className="text-[10px] text-amber-700 dark:text-amber-400 font-medium whitespace-nowrap">
                    Open sector
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 3. Uganda Location Hub Filter + Discovery Catalogue */}
        <section aria-label="Explore catalogue">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-3 px-0.5">
            <div className="text-left">
              <div className="flex items-baseline gap-2">
                <h2 className="text-sm sm:text-base lg:text-lg font-bold text-stone-900 dark:text-white font-['Outfit'] tracking-tight">
                  {selectedDepartment === 'All Fields'
                    ? 'Discovery Feed'
                    : `${selectedDepartment} Discovery`}
                </h2>
                <span className="text-xs text-stone-500 dark:text-neutral-400 tabular-nums">
                  · {rankedItems.length} listings
                </span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
                Top 2 verified Premium sellers pinned first · Tap any card for full specs &amp; direct seller contact
              </p>
            </div>

            {/* Neighborhood / Hub Filter */}
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {UGANDA_HUBS.map((hub) => {
                const active = selectedHub === hub;
                return (
                  <button
                    key={hub}
                    type="button"
                    onClick={() => setSelectedHub(hub)}
                    className={`h-7 px-2.5 rounded-lg text-[10.5px] font-semibold whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer transition-colors border ${
                      active
                        ? 'bg-stone-900 dark:bg-amber-400 text-white dark:text-neutral-950 border-stone-900 dark:border-amber-400'
                        : 'bg-white dark:bg-[#0e121e] text-stone-600 dark:text-neutral-300 border-stone-200/90 dark:border-white/10 hover:border-amber-500/50'
                    }`}
                  >
                    <MapPin className="w-2.5 h-2.5 shrink-0" />
                    <span>{hub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {rankedItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3 items-stretch">
              {rankedItems.map(({ item, isPinnedPremium, meta }) => {
                const isWishlisted = wishlistIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectProduct(item)}
                    className={`mkt-card-cv group relative rounded-2xl p-2.5 flex flex-col justify-between transition-all duration-150 cursor-pointer text-left select-none ${getCatalogueCardSurfaceClasses(
                      isPinnedPremium
                    )}`}
                  >
                    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mkt-media-stage flex items-center justify-center">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover mkt-dark-card-img group-hover:scale-105 transition-transform duration-200"
                      />

                      <div className="absolute top-1.5 left-1.5 z-10">
                        {isPinnedPremium ? (
                          <PinnedPremiumCornerTag />
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-black/75 text-[9px] font-bold text-amber-300 tracking-wide">
                            {item.department}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(item);
                        }}
                        aria-label="Toggle wishlist"
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition-colors ${
                            isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-neutral-200'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="mt-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-bold text-stone-900 dark:text-white tracking-tight line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                          {item.title}
                        </h3>
                        <div className="text-[10px] text-stone-500 dark:text-neutral-400 mt-0.5 truncate">
                          {item.category}
                        </div>

                        <div className="flex items-baseline justify-between gap-1 mt-1.5">
                          <span
                            className={`text-[11.5px] font-extrabold tabular-nums truncate ${
                              isPinnedPremium
                                ? 'text-rose-700 dark:text-rose-300'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {item.price}
                          </span>
                          <span className="text-[9.5px] text-stone-500 dark:text-neutral-400 shrink-0 tabular-nums">
                            <span className="text-amber-500 dark:text-amber-400">★</span>{' '}
                            <span className="font-semibold text-stone-900 dark:text-white">
                              {item.ratingStr}
                            </span>
                          </span>
                        </div>
                      </div>

                      <SellerCardTrustMeta meta={meta} isPinnedPremium={isPinnedPremium} compact />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0e121e] border border-stone-200/90 dark:border-white/10 py-10 px-4 text-center">
              <p className="text-sm font-bold text-stone-900 dark:text-white">
                No listings match this filter yet
              </p>
              <p className="text-xs text-stone-500 dark:text-neutral-400 mt-1">
                Try clearing your neighborhood or search filter to browse all verified Uganda listings.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedDepartment('All Fields');
                  setSelectedHub('All Uganda');
                }}
                className="mt-3 h-9 px-4 rounded-full gold-gradient-btn text-xs font-bold cursor-pointer"
              >
                Reset Explore Filters
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
