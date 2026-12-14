import React, { useEffect, useRef, useState } from 'react';
import { BehoIcon, BehoWordmark } from '../../components/BehoBrand';
import {
  ArrowRight,
  Bot,
  Box,
  ChevronLeft,
  ChevronRight,
  Film,
  LayoutGrid,
  Pause,
  Play,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import slideAutomotive from '../../assets/images/slide_luxury_automotive_1796709442447.jpg';
import slideRealEstate from '../../assets/images/slide_luxury_realestate_1796709452484.jpg';
import slideElectronics from '../../assets/images/slide_flagship_electronics_1796709444376.jpg';
import slideCoutureLiving from '../../assets/images/slide_couture_living_1796709447313.jpg';
import { UgandaFlagBadge } from './UgandaFlagBadge';

interface HeroSectionProps {
  searchQuery: string;
  isAiSearchActive: boolean;
  onSearchQueryChange: (query: string) => void;
  onStartShopping: () => void;
  onBrowseCategories: () => void;
  onWatchVideo: () => void;
  onSearchSubmit: (query: string, options?: { ai?: boolean }) => void;
  onClearSearch: () => void;
  onSelectCategory: (category: string) => void;
  onOpenConcierge: () => void;
  onOpenTracking?: () => void;
  onOpenPayments?: () => void;
  onOpenSellerModal: () => void;
  onOpen3DShowroom?: () => void;
}

interface HeroSlide {
  id: string;
  type: 'image' | 'video';
  src: string;
  poster?: string;
  department: string;
  categoryTarget: string;
  caption: string;
  durationMs: number;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'automotive',
    type: 'image',
    src: slideAutomotive,
    department: 'Automotive',
    categoryTarget: 'Automotive',
    caption: 'AMG & Executive Fleet',
    durationMs: 5600,
  },
  {
    id: 'real-estate',
    type: 'image',
    src: slideRealEstate,
    department: 'Real Estate',
    categoryTarget: 'Real Estate',
    caption: 'Kololo Hill Estates',
    durationMs: 5600,
  },
  {
    id: 'showroom-reel',
    type: 'video',
    src: '/assets/rukora_marketplace_reel.mp4',
    poster: slideAutomotive,
    department: 'Live Reel',
    categoryTarget: 'Home & Living',
    caption: 'beho Cinema Reel',
    durationMs: 10200,
  },
  {
    id: 'electronics',
    type: 'image',
    src: slideElectronics,
    department: 'Electronics',
    categoryTarget: 'Electronics',
    caption: 'Flagship Tech in 3D',
    durationMs: 5600,
  },
  {
    id: 'couture-living',
    type: 'image',
    src: slideCoutureLiving,
    department: 'Couture & Living',
    categoryTarget: 'Fashion & Apparel',
    caption: 'Bespoke Couture & Interiors',
    durationMs: 5600,
  },
];

const CYCLING_PLACEHOLDERS = [
  { display: 'Search "Land Cruiser V8 Executive"', query: 'Land Cruiser' },
  { display: 'Search "Kololo Hill luxury villa"', query: 'Kololo villa' },
  { display: 'Search "Samsung Galaxy S24 Ultra 3D"', query: 'Samsung S24' },
  { display: 'Search "bespoke Kampala couture"', query: 'suit' },
  { display: 'Search "Italian architectural sofa"', query: 'sofa' },
  { display: 'Ask AI: "best family SUV under 200M"', query: 'best family SUV under 200M' },
] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchQuery,
  isAiSearchActive,
  onSearchQueryChange,
  onStartShopping,
  onBrowseCategories,
  onWatchVideo,
  onSearchSubmit,
  onClearSearch,
  onSelectCategory,
  onOpenConcierge,
  onOpenSellerModal,
  onOpen3DShowroom,
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Horizontal sliding action buttons rail state
  const actionsRailRef = useRef<HTMLDivElement | null>(null);
  const [canSlideLeft, setCanSlideLeft] = useState(false);
  const [canSlideRight, setCanSlideRight] = useState(false);

  const activeSlide = HERO_SLIDES[activeSlideIndex];
  const shouldAnimateHero = !isSlideshowPaused && isHeroInView && isTabVisible;

  // Pause timers & video decoding whenever hero is scrolled offscreen or browser tab is hidden (keeps phone cool)
  useEffect(() => {
    const el = heroSectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsHeroInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    const handleVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Auto-advance background showcase slides only while hero is visible
  useEffect(() => {
    if (!shouldAnimateHero) return;
    const timer = window.setTimeout(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, activeSlide.durationMs);
    return () => window.clearTimeout(timer);
  }, [activeSlideIndex, activeSlide.durationMs, shouldAnimateHero]);

  // Play video only when the video slide is active AND visible on screen
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (activeSlide.type === 'video' && shouldAnimateHero) {
      videoEl.currentTime = 0;
      const playPromise = videoEl.play();
      if (playPromise) {
        playPromise.catch(() => {});
      }
    } else {
      videoEl.pause();
    }
  }, [activeSlide.type, shouldAnimateHero]);

  // Cycle interactive greyed placeholder text only when idle and visible
  useEffect(() => {
    if (searchQuery.length > 0 || isSearchFocused || !isHeroInView || !isTabVisible) return;
    const interval = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % CYCLING_PLACEHOLDERS.length);
    }, 3400);
    return () => window.clearInterval(interval);
  }, [searchQuery.length, isSearchFocused, isHeroInView, isTabVisible]);

  // Track horizontal overflow on the sliding action buttons bar
  const updateActionRailScroll = () => {
    const el = actionsRailRef.current;
    if (!el) return;
    setCanSlideLeft(el.scrollLeft > 4);
    setCanSlideRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateActionRailScroll();
    const el = actionsRailRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateActionRailScroll, { passive: true });
    window.addEventListener('resize', updateActionRailScroll);
    return () => {
      el.removeEventListener('scroll', updateActionRailScroll);
      window.removeEventListener('resize', updateActionRailScroll);
    };
  }, []);

  const slideActions = (direction: 'left' | 'right') => {
    const el = actionsRailRef.current;
    if (!el) return;
    const step = Math.max(180, Math.round(el.clientWidth * 0.6));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      onSearchSubmit(trimmed, { ai: isAiSearchActive });
      return;
    }
    const suggested = CYCLING_PLACEHOLDERS[placeholderIndex];
    if (suggested) {
      onSearchQueryChange(suggested.query);
      onSearchSubmit(suggested.query, { ai: isAiSearchActive });
      return;
    }
    onStartShopping();
  };

  const handleTriggerAiSearch = () => {
    const trimmed = searchQuery.trim();
    const queryToUse = trimmed || CYCLING_PLACEHOLDERS[placeholderIndex].query;
    if (!trimmed) {
      onSearchQueryChange(queryToUse);
    }
    onSearchSubmit(queryToUse, { ai: true });
  };

  return (
    <div className="w-full flex flex-col gap-2">
      {/* 1. Compact Quarter-Inch-Shorter Hero Panel (Blended Left Balance, Crystal-Clear Right Slides & Video) */}
      <section
        ref={heroSectionRef}
        aria-label="beho Flagship Marketplace Showcase"
        className="relative w-full min-h-[192px] sm:min-h-[214px] lg:h-[250px] xl:h-[268px] rounded-2xl overflow-hidden border border-amber-700/30 dark:border-amber-400/20 shadow-[0_16px_40px_-14px_rgba(104,74,22,0.22),0_2px_10px_rgba(28,25,23,0.08)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-amber-200/30 dark:ring-white/[0.06] bg-[#1a140e] dark:bg-[#080a10] flex flex-col justify-between px-4 py-3 sm:px-5 sm:py-3.5 lg:px-6 lg:py-4 select-none"
      >
        {/* Timed Multi-Slide & Video Background Showcase (Subjects Framed Clearly on the Open RIGHT Half) */}
        <div className="absolute inset-0 z-0 bg-[#1a140e] dark:bg-[#080a10] overflow-hidden">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlideIndex;
            // Only keep video decoded when active; keep image slides lightweight with async decoding
            if (slide.type === 'video' && !isActive) return null;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <div className="w-full h-full -scale-x-100">
                  {slide.type === 'video' ? (
                    <video
                      ref={videoRef}
                      src={slide.src}
                      poster={slide.poster}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover object-left brightness-[1.16] contrast-[1.03] saturate-[1.06] dark:brightness-100 dark:contrast-100 dark:saturate-100"
                    />
                  ) : (
                    <img
                      src={slide.src}
                      alt={`beho Marketplace — ${slide.caption}`}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-left brightness-[1.16] contrast-[1.03] saturate-[1.06] dark:brightness-100 dark:contrast-100 dark:saturate-100"
                    />
                  )}
                </div>
              </div>
            );
          })}

          {/* Smooth Multi-Stop Left Colour Blend Leaving the Right Half 100% Clear & Vivid */}
          <div className="absolute inset-0 z-[2] rukora-hero-scrim pointer-events-none" />
        </div>

        {/* Top Row: Compact Compressed Copy Anchored in Left Upper Corner + Minimal Top-Right Slide Caption */}
        <div className="relative z-10 flex items-start justify-between gap-2.5">
          <div className="w-full sm:w-[50%] lg:w-[44%] xl:w-[42%] flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-black/75 border border-[#d4af37]/35 mb-1.5">
              <BehoIcon size={14} />
              <BehoWordmark height={11} />
              <span aria-hidden="true" className="text-[#d4af37]/60 text-[9px]">
                ·
              </span>
              <span className="text-[8.5px] text-stone-300 font-medium tracking-wider uppercase">Uganda</span>
            </div>

            <h1 className="text-[15.5px] sm:text-[19px] lg:text-[22px] xl:text-[24px] font-extrabold text-white tracking-tight leading-[1.08] font-['Outfit'] text-balance drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
              Verified Luxury,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500">
                Inspected in 3D.
              </span>
            </h1>

            <p className="mt-1 text-[10px] sm:text-[11px] text-stone-200/90 leading-snug max-w-[320px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
              Cars, estates, tech &amp; couture — escrow protected.
            </p>
          </div>

          {/* Minimal Top-Right Active Slide Tag + Play/Pause Toggle */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0 self-start">
            <button
              type="button"
              onClick={() => onSelectCategory(activeSlide.categoryTarget)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1e1710]/72 hover:bg-[#2a2015]/88 dark:bg-black/62 dark:hover:bg-black/80 border border-amber-300/28 dark:border-white/15 text-[9.5px] font-semibold text-amber-100 dark:text-stone-200 transition-colors cursor-pointer"
            >
              {activeSlide.type === 'video' ? (
                <Film className="w-2.5 h-2.5 text-amber-300 shrink-0" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              )}
              <span className="uppercase tracking-[0.1em] text-amber-300/95">
                {activeSlide.department}
              </span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="text-stone-200/90 truncate max-w-[130px]">
                {activeSlide.caption}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsSlideshowPaused((prev) => !prev)}
              aria-label={isSlideshowPaused ? 'Play background showcase' : 'Pause background showcase'}
              title={isSlideshowPaused ? 'Resume showcase' : 'Pause showcase'}
              className="w-6 h-6 rounded-full bg-[#1e1710]/70 hover:bg-[#2c2116]/88 dark:bg-black/60 dark:hover:bg-black/80 border border-amber-300/25 dark:border-white/15 flex items-center justify-center text-amber-200 dark:text-stone-300 transition-colors cursor-pointer"
            >
              {isSlideshowPaused ? (
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              ) : (
                <Pause className="w-2.5 h-2.5" />
              )}
            </button>
          </div>
        </div>

        {/* Bottom-Right Slide Switcher Dots */}
        <div className="relative z-10 flex items-center justify-end pt-1">
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="Marketplace background slides"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${slide.department} slide`}
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'w-5 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]'
                      : 'w-1.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Category + AI Search Bar (with Circular Uganda Flag at Right End) & Horizontally Sliding Action Buttons */}
      <div className="w-full rounded-2xl bg-white/92 dark:bg-[#0d111b]/94 border border-stone-200/90 dark:border-white/10 shadow-[0_10px_26px_-12px_rgba(32,22,8,0.12)] dark:shadow-[0_10px_26px_rgba(0,0,0,0.45)] px-3 py-2.5 sm:px-4 sm:py-2.5 flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
        {/* Reference-Style Glowing Interactive Category + AI Search Bar with Circular Uganda Flag */}
        <form
          onSubmit={handleHeroSearch}
          className="w-full lg:w-[400px] xl:w-[445px] shrink-0"
          role="search"
          aria-label="Search beho Marketplace categories and AI"
        >
          <div className="rukora-search-glow relative flex items-center h-10 pl-3.5 pr-2 rounded-full bg-[#fffdf8] dark:bg-[#171410]/92 border border-amber-500/55 dark:border-amber-300/38">
            <Search
              aria-hidden="true"
              className="w-3.5 h-3.5 text-amber-700/80 dark:text-stone-400 shrink-0 mr-2"
            />

            <div className="relative flex-1 min-w-0 h-full flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                aria-label="Search beho Marketplace categories and products"
                className="w-full h-full bg-transparent text-xs text-stone-900 dark:text-white focus:outline-none text-left"
              />

              {searchQuery.length === 0 && (
                <span
                  key={placeholderIndex}
                  aria-hidden="true"
                  className="rukora-placeholder-cycle pointer-events-none absolute inset-0 flex items-center text-xs text-stone-500 dark:text-stone-400/90 truncate select-none text-left"
                >
                  {CYCLING_PLACEHOLDERS[placeholderIndex].display}
                </span>
              )}
            </div>

            {/* Right Controls inside Search Bar Space: Clear (if typing), AI Search Button, Circular Uganda Flag */}
            <div className="flex items-center gap-1.5 ml-1.5 shrink-0">
              {searchQuery.trim().length > 0 && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Clear search"
                  className="w-5 h-5 rounded-full bg-stone-200/90 hover:bg-stone-300 dark:bg-white/10 dark:hover:bg-white/20 text-stone-700 dark:text-neutral-300 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}

              <button
                type="button"
                onClick={handleTriggerAiSearch}
                title="AI Smart Search"
                aria-label="Run AI search"
                className={`h-6.5 px-2 rounded-full text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                  isAiSearchActive
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-sky-300/40 shadow-xs'
                    : 'bg-amber-100/90 hover:bg-amber-200/90 dark:bg-amber-400/15 dark:hover:bg-amber-400/25 text-amber-900 dark:text-amber-300 border-amber-500/40 dark:border-amber-400/35'
                }`}
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>AI</span>
              </button>

              {/* Circular Uganda Flag inside the right end of the search bar */}
              <UgandaFlagBadge sizeClass="w-5 h-5" />
            </div>
          </div>
        </form>

        {/* Horizontally Sliding Action Buttons Navigation Rail */}
        <div className="relative flex-1 min-w-0 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => slideActions('left')}
            disabled={!canSlideLeft}
            aria-label="Slide action buttons left"
            className={`hidden sm:flex w-7 h-7 rounded-full border items-center justify-center shrink-0 transition-all cursor-pointer ${
              canSlideLeft
                ? 'bg-[#f8f4ea] hover:bg-amber-50 dark:bg-[#151b2b] dark:hover:bg-[#1d253b] text-stone-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-400/35 shadow-xs'
                : 'bg-stone-100/70 dark:bg-white/[0.03] text-stone-400 dark:text-neutral-600 border-stone-200/80 dark:border-white/5 opacity-55 cursor-default'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <nav
            ref={actionsRailRef}
            aria-label="Quick marketplace actions"
            className="flex-1 min-w-0 flex flex-nowrap items-center gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth py-0.5"
          >
            <button
              type="button"
              onClick={onStartShopping}
              className="snap-start h-8 px-3.5 rounded-full gold-gradient-btn text-[11px] font-extrabold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(234,179,8,0.34)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="w-3 h-3" />
            </button>

            {onOpen3DShowroom && (
              <button
                type="button"
                onClick={onOpen3DShowroom}
                className="snap-start h-8 px-3.5 rounded-full bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0284c7] hover:brightness-110 text-white text-[11px] font-bold flex items-center gap-1.5 border border-sky-300/35 shadow-[0_4px_14px_rgba(59,130,246,0.32)] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Box className="w-3 h-3 text-sky-100" />
                <span>3D Showroom</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBrowseCategories}
              className="snap-start h-8 px-3.5 rounded-full bg-[#f8f5ee] hover:bg-amber-50 dark:bg-white/10 dark:hover:bg-white/18 text-stone-800 dark:text-white border border-stone-300/85 dark:border-white/18 hover:border-amber-500/60 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LayoutGrid className="w-3 h-3 text-amber-600 dark:text-amber-300" />
              <span>Categories</span>
            </button>

            <button
              type="button"
              onClick={onOpenConcierge}
              className="snap-start h-8 px-3.5 rounded-full bg-[#f8f5ee] hover:bg-amber-50 dark:bg-white/10 dark:hover:bg-white/18 text-stone-800 dark:text-white border border-stone-300/85 dark:border-white/18 hover:border-amber-500/60 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bot className="w-3 h-3 text-amber-600 dark:text-amber-300" />
              <span>Live Concierge</span>
            </button>

            <button
              type="button"
              onClick={onOpenSellerModal}
              className="snap-start h-8 px-3.5 rounded-full bg-[#1b1611] hover:bg-[#2a2118] dark:bg-black/55 dark:hover:bg-black/75 text-amber-200 border border-amber-500/45 dark:border-amber-400/38 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Store className="w-3 h-3 text-amber-400" />
              <span>Sell on beho</span>
            </button>

            <button
              type="button"
              onClick={onWatchVideo}
              className="snap-start h-8 px-3.5 rounded-full bg-[#1b1611] hover:bg-[#2a2118] dark:bg-black/55 dark:hover:bg-black/75 text-stone-100 border border-stone-700/65 dark:border-white/18 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
              <span>Watch Tour</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={() => slideActions('right')}
            disabled={!canSlideRight}
            aria-label="Slide action buttons right"
            className={`hidden sm:flex w-7 h-7 rounded-full border items-center justify-center shrink-0 transition-all cursor-pointer ${
              canSlideRight
                ? 'bg-[#f8f4ea] hover:bg-amber-50 dark:bg-[#151b2b] dark:hover:bg-[#1d253b] text-stone-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-400/35 shadow-xs'
                : 'bg-stone-100/70 dark:bg-white/[0.03] text-stone-400 dark:text-neutral-600 border-stone-200/80 dark:border-white/5 opacity-55 cursor-default'
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
