import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  Armchair,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  Bath,
  BedDouble,
  Bookmark,
  Box,
  Briefcase,
  Building2,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  CookingPot,
  Download,
  Dumbbell,
  Factory,
  Heart,
  Home,
  Laptop,
  Loader2,
  MapPin,
  MessageCircle,
  Moon,
  MoveHorizontal,
  Palette,
  Pause,
  Plane,
  Play,
  RotateCcw,
  Search,
  Shirt,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Utensils,
  Video,
  Watch,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  HERO_SHOWCASE_SLIDES,
  LUXURY_FOR_YOU_SHOWROOMS,
  SUBCATEGORY_FILTERS_BY_CATEGORY,
  TOP_CATEGORY_TILES,
  getShowroomWorkingHours,
  mapAppShowroomToForYou,
  type BadgeTone,
  type CtaIconType,
  type LuxuryForYouShowroom,
  type LuxuryShowroomCategory,
  type SubCategoryFilterOption,
  type TopCategoryTile,
} from '../data/luxuryForYouCatalog';
import type { PrivateShowroomItem } from '../data/showroomHubStore';
import { useScrollPeekHint } from '../hooks/useScrollPeekHint';
import {
  LuxuryPropertyShowroomDetailPage,
  resolvePropertyDetailDomain,
  type PropertyDetailDomain,
} from './LuxuryPropertyShowroomDetailPage';
import { ShowroomSellerProfileModal } from './ShowroomSellerProfileModal';
import { ExploreShopBrandsSection } from './ExploreShopBrandsSection';
import { ExploreBrandProfileModal } from './ExploreBrandProfileModal';
import type { ShowroomBrandProfile } from '../data/showroomBrandsCatalog';
import {
  downloadShowroomMediaBundle,
  type MediaDownloadProgress,
} from '../../utils/watermarkedMediaDownloader';

const FOLLOWED_BRANDS_STORAGE_KEY = 'rukora_followed_shop_brands_v1';

export type ObsidianFeedSubTab = 'for-you' | 'explore' | 'live' | 'deals';

interface ForYouLuxuryShowroomsPageProps {
  activeSubTab: ObsidianFeedSubTab;
  showAllCategories: boolean;
  onToggleShowAllCategories: () => void;
  appShowrooms: PrivateShowroomItem[];
  savedShowroomIds: Set<string>;
  onOpenLive3D: (productId: string) => void;
  onSaveToFollowing: (item: LuxuryForYouShowroom) => void;
  onOpenChat?: (sellerName: string, productId?: string) => void;
  onOpenReferenceShowroom?: () => void;
  activeShowroomId?: string | null;
  onSelectPublicShowroom?: (showroomId: string | null) => void;
  onOpenPublicSeller?: (slug: string) => void;
}

const BADGE_TONE_CLASSES: Record<BadgeTone, string> = {
  indigo: 'bg-[#3b378f]/85 border-[#827df2]/45 text-white',
  blue: 'bg-[#0f5298]/85 border-[#4ba6ff]/50 text-white',
  emerald: 'bg-[#146545]/85 border-[#3dd99b]/45 text-white',
  purple: 'bg-[#5a2f82]/85 border-[#ad77ed]/45 text-white',
  steel: 'bg-[#174775]/85 border-[#56a6eb]/45 text-white',
  amber: 'bg-[#864b15]/85 border-[#f4a550]/50 text-white',
  gold: 'bg-[#6b5318]/85 border-[#f2cf72]/55 text-[#fdf3d1]',
  cyan: 'bg-[#0d586e]/85 border-[#45d0ec]/45 text-white',
  rose: 'bg-[#7d2444]/85 border-[#f4729e]/45 text-white',
  teal: 'bg-[#105b57]/85 border-[#3ee0d0]/45 text-white',
};

const renderActionIcon = (icon: CtaIconType, className = 'w-3.5 h-3.5 shrink-0') => {
  switch (icon) {
    case 'cube':
      return <Box className={className} />;
    case 'play':
      return <Play className={`${className} fill-current`} />;
    case 'home':
      return <Home className={className} />;
    case 'cart':
      return <ShoppingCart className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'watch':
      return <Watch className={className} />;
    case 'anchor':
      return <Anchor className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'factory':
      return <Factory className={className} />;
    case 'bath':
      return <Bath className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'sparkles':
    default:
      return <Compass className={className} />;
  }
};

const renderCategoryIcon = (icon: TopCategoryTile['icon'], className = 'w-3 h-3 sm:w-3.5 sm:h-3.5') => {
  switch (icon) {
    case 'sofa':
    case 'furniture':
      return <Armchair className={className} />;
    case 'bed':
      return <BedDouble className={className} />;
    case 'kitchen':
      return <CookingPot className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'hotel':
      return <Building2 className={className} />;
    case 'interior':
      return <Palette className={className} />;
    case 'bath':
      return <Bath className={className} />;
    case 'parts':
      return <Wrench className={className} />;
    case 'machine':
      return <Factory className={className} />;
    case 'clothes':
      return <Shirt className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'office':
      return <Briefcase className={className} />;
    case 'watch':
      return <Watch className={className} />;
    case 'yacht':
      return <Anchor className={className} />;
    case 'beauty':
      return <Sparkles className={className} />;
    case 'sports':
      return <Dumbbell className={className} />;
    case 'tech':
    default:
      return <Laptop className={className} />;
  }
};

const ResilientObsidianImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}> = ({ src, alt, className = '', style }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161924] via-[#0e1017] to-[#07080c] text-stone-400 ${className}`}
        style={style}
      >
        <Compass className="w-6 h-6 text-[#f2cf72]/75 mb-1.5" />
        <span className="text-[11px] font-medium text-stone-300 px-3 text-center line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
    />
  );
};

export const ForYouLuxuryShowroomsPage: React.FC<ForYouLuxuryShowroomsPageProps> = ({
  activeSubTab,
  showAllCategories,
  onToggleShowAllCategories,
  appShowrooms,
  savedShowroomIds,
  onOpenLive3D,
  onSaveToFollowing,
  onOpenChat,
  onOpenReferenceShowroom,
  activeShowroomId,
  onSelectPublicShowroom,
  onOpenPublicSeller,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<LuxuryShowroomCategory>('All');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [heroIndex, setHeroIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());
  const cardsSectionRef = useRef<HTMLElement | null>(null);
  const categoriesSectionRef = useRef<HTMLElement | null>(null);
  const categoriesRailRef = useRef<HTMLDivElement | null>(null);
  const [canScrollCatsLeft, setCanScrollCatsLeft] = useState(false);
  const [canScrollCatsRight, setCanScrollCatsRight] = useState(true);

  // Immediately on opening the 3D Showroom page, smoothly glide the Top Categories rail
  // 2 panels to the right and back to its original position (matching the Home Page peek hint)
  useScrollPeekHint(categoriesRailRef, categoriesSectionRef, {
    panelsToPeek: 2,
    panelStepPx: 140,
    delayMs: 320,
    triggerOnMount: true,
  });

  useEffect(() => {
    const el = categoriesRailRef.current;
    if (!el || showAllCategories) return;
    const updateScroll = () => {
      setCanScrollCatsLeft(el.scrollLeft > 4);
      setCanScrollCatsRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    updateScroll();
    el.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      el.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [showAllCategories]);

  const scrollCategoriesByStep = (dir: 'left' | 'right') => {
    const el = categoriesRailRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardW = firstCard ? firstCard.getBoundingClientRect().width + 10 : 140;
    const step = Math.max(Math.round(cardW * 2), Math.round(el.clientWidth * 0.42));
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' });
  };

  // Reset sub-category whenever parent department changes
  useEffect(() => {
    setSelectedSubCategory('all');
  }, [selectedCategory]);

  // Dedicated Obsidian Luxury Detail Page State (Hotels, Resorts, Real Estate)
  const [propertyDetailView, setPropertyDetailView] = useState<{
    item: LuxuryForYouShowroom;
    domain: PropertyDetailDomain;
  } | null>(null);

  // Full-Bleed Interactive 3D Showroom Detail Page State (All Remaining Departments)
  const [inspectingItem, setInspectingItem] = useState<LuxuryForYouShowroom | null>(null);
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [lightingMood, setLightingMood] = useState<'natural' | 'obsidian' | 'warm'>('natural');
  const [isInspectorPlaying, setIsInspectorPlaying] = useState(true);
  const [isFull3DExplorerOpen, setIsFull3DExplorerOpen] = useState(false);
  const [bookingConfirmedId, setBookingConfirmedId] = useState<string | null>(null);
  const [isInspectorDragging, setIsInspectorDragging] = useState(false);
  const [sellerProfileItem, setSellerProfileItem] = useState<LuxuryForYouShowroom | null>(null);
  const [activeBrandProfile, setActiveBrandProfile] = useState<ShowroomBrandProfile | null>(null);
  const [followedBrandIds, setFollowedBrandIds] = useState<Set<string>>(() => {
    try {
      const raw = window.localStorage.getItem(FOLLOWED_BRANDS_STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? new Set(parsed.filter((v): v is string => typeof v === 'string'))
        : new Set();
    } catch {
      return new Set();
    }
  });
  const [brandFollowToast, setBrandFollowToast] = useState<string | null>(null);
  const [inspectorDownloadBusy, setInspectorDownloadBusy] = useState(false);
  const [inspectorDownloadProgress, setInspectorDownloadProgress] =
    useState<MediaDownloadProgress | null>(null);
  const dragStateRef = useRef<{
    pointerDown: boolean;
    dragging: boolean;
    startX: number;
    startY: number;
    basePan: number;
  }>({
    pointerDown: false,
    dragging: false,
    startX: 0,
    startY: 0,
    basePan: 0,
  });

  // Gentle auto-advance on hero carousel (pauses while detail page or modal is open)
  useEffect(() => {
    if (inspectingItem || propertyDetailView || activeBrandProfile || sellerProfileItem) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SHOWCASE_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [inspectingItem, propertyDetailView, activeBrandProfile, sellerProfileItem]);

  // Merge user/seller newly added showrooms (e.g. Mercedes Benz 2016) cleanly after the top 6 signature artifact cards
  const allShowrooms = useMemo(() => {
    const curatedLinkedIds = new Set(
      LUXURY_FOR_YOU_SHOWROOMS.map((s) => s.linkedProductId).filter(Boolean)
    );
    const curatedTitles = new Set(
      LUXURY_FOR_YOU_SHOWROOMS.map((s) => s.title.trim().toLowerCase())
    );

    const extraAppCards = appShowrooms
      .filter((sr) => {
        if (sr.linkedProductId && curatedLinkedIds.has(sr.linkedProductId)) return false;
        if (curatedTitles.has(sr.title.trim().toLowerCase())) return false;
        if (sr.id.startsWith('saved-fy-')) return false;
        return true;
      })
      .map(mapAppShowroomToForYou);

    // Keep the exact 6 signature artifact cards first on For You, then user-added app showrooms + all remaining cards
    const topSix = LUXURY_FOR_YOU_SHOWROOMS.slice(0, 6);
    const rest = LUXURY_FOR_YOU_SHOWROOMS.slice(6);
    return [...topSix, ...extraAppCards, ...rest];
  }, [appShowrooms]);

  // Auto-cycle camera-motion angles smoothly inside the interactive showroom view
  useEffect(() => {
    if (!inspectingItem || !isInspectorPlaying || isInspectorDragging || isFull3DExplorerOpen) {
      return;
    }
    const count = inspectingItem.gallery?.length || 1;
    if (count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveAngleIdx((prev) => (prev + 1) % count);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [inspectingItem, isInspectorPlaying, isInspectorDragging, isFull3DExplorerOpen]);

  // Helper matching a showroom item against a SubCategoryFilterOption
  const matchesSubCategoryOption = (
    item: LuxuryForYouShowroom,
    parentCategory: LuxuryShowroomCategory,
    option: SubCategoryFilterOption
  ): boolean => {
    if (option.id === 'all') {
      if (parentCategory === 'All') return true;
      if (parentCategory === 'Bedroom') {
        return item.category === 'Bedroom' || item.category === 'Hotels & Resorts';
      }
      return item.category === parentCategory;
    }

    const crossCats = option.crossCategories ?? [];
    const inAllowedParent =
      parentCategory === 'All' ||
      item.category === parentCategory ||
      (parentCategory === 'Bedroom' && item.category === 'Hotels & Resorts') ||
      crossCats.includes(item.category);

    if (!inAllowedParent) return false;

    const haystack = [
      item.title,
      item.subtitle,
      item.category,
      item.subCategory || '',
      ...(item.subCategories || []),
      item.badgeLabel,
      item.editorialNote,
    ]
      .join(' ')
      .toLowerCase();

    if (crossCats.includes(item.category)) {
      if (!option.keywords || option.keywords.length === 0) return true;
      // Always include cross-category items when they belong to that dedicated department (e.g. Interior Design)
      return true;
    }

    if (!option.keywords || option.keywords.length === 0) return true;
    return option.keywords.some((kw) => haystack.includes(kw.toLowerCase()));
  };

  const activeSubCategoryOptions = useMemo(
    () => SUBCATEGORY_FILTERS_BY_CATEGORY[selectedCategory] || SUBCATEGORY_FILTERS_BY_CATEGORY.All,
    [selectedCategory]
  );

  // Base list filtered by activeSubTab & searchQuery (used to compute live sub-category counts)
  const tabAndSearchShowrooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allShowrooms.filter((item) => {
      if (activeSubTab === 'live' && !item.isLiveInteractive3D && !item.isLiveFeed) {
        return false;
      }
      if (activeSubTab === 'deals' && !item.isDeal && !item.dealTag) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.subCategory || '').toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.hostName.toLowerCase().includes(q)
      );
    });
  }, [allShowrooms, activeSubTab, searchQuery]);

  const subCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const opt of activeSubCategoryOptions) {
      counts[opt.id] = tabAndSearchShowrooms.filter((item) =>
        matchesSubCategoryOption(item, selectedCategory, opt)
      ).length;
    }
    return counts;
  }, [tabAndSearchShowrooms, selectedCategory, activeSubCategoryOptions]);

  const filteredShowrooms = useMemo(() => {
    const activeOpt =
      activeSubCategoryOptions.find((o) => o.id === selectedSubCategory) ||
      activeSubCategoryOptions[0];
    return tabAndSearchShowrooms.filter((item) =>
      matchesSubCategoryOption(item, selectedCategory, activeOpt)
    );
  }, [tabAndSearchShowrooms, selectedCategory, selectedSubCategory, activeSubCategoryOptions]);

  // =========================================================================
  // TIKTOK-STYLE ONE-BY-ONE SCROLL-DRIVEN CAMERA VIDEO REEL CONTROLLER
  // Only ONE showroom card plays animated camera motion at a time:
  // - Scrolling smoothly locks onto the card entering the viewport sweet spot
  // - While viewing a row, playback hands off one-by-one to the next visible card
  // - Multi-angle showrooms smoothly cut to a second camera angle mid-reel
  // =========================================================================
  const cardNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const [activeReelCardId, setActiveReelCardId] = useState<string | null>(null);
  const [activeReelAngleStep, setActiveReelAngleStep] = useState(0);
  const [reelCycleNonce, setReelCycleNonce] = useState(0);
  const activeReelIdRef = useRef<string | null>(null);
  activeReelIdRef.current = activeReelCardId;

  const getVisibleFeedCards = () => {
    const vh = window.innerHeight || 800;
    const focusY = vh * 0.44;
    const visible: Array<{
      id: string;
      top: number;
      left: number;
      distY: number;
      visibleRatio: number;
    }> = [];

    for (const item of filteredShowrooms) {
      const node = cardNodesRef.current.get(item.id);
      if (!node) continue;
      const rect = node.getBoundingClientRect();
      if (rect.height <= 0) continue;
      const visibleTop = Math.max(0, rect.top);
      const visibleBottom = Math.min(vh, rect.bottom);
      const visibleH = Math.max(0, visibleBottom - visibleTop);
      const visibleRatio = visibleH / rect.height;
      if (visibleRatio < 0.34) continue;
      const centerY = rect.top + rect.height / 2;
      visible.push({
        id: item.id,
        top: rect.top,
        left: rect.left,
        distY: Math.abs(centerY - focusY),
        visibleRatio,
      });
    }

    return visible;
  };

  // Scroll & filter watcher — immediately locks playback onto the card centered in viewport
  useEffect(() => {
    if (inspectingItem || propertyDetailView) return;

    let rafId = 0;

    const pickFocusedCardOnScroll = (forceSwitch: boolean) => {
      const visible = getVisibleFeedCards();
      if (visible.length === 0) {
        if (filteredShowrooms[0]) {
          setActiveReelCardId(filteredShowrooms[0].id);
        }
        return;
      }

      // Group cards on the same visual row (within 28px vertically), pick row closest to eye-level focusY
      const sortedByFocus = [...visible].sort((a, b) => {
        const rowDiff = Math.abs(a.top - b.top);
        if (rowDiff > 28) {
          return a.distY - b.distY;
        }
        return a.left - b.left;
      });

      const currentId = activeReelIdRef.current;
      const currentEntry = visible.find((v) => v.id === currentId);
      const bestEntry = sortedByFocus[0];

      // Keep current card if it's still in the primary focused row (same visual row as bestEntry)
      if (
        !forceSwitch &&
        currentEntry &&
        Math.abs(currentEntry.top - bestEntry.top) <= 28 &&
        currentEntry.visibleRatio >= 0.45
      ) {
        return;
      }

      if (bestEntry && bestEntry.id !== currentId) {
        setActiveReelCardId(bestEntry.id);
        setActiveReelAngleStep(0);
        setReelCycleNonce((n) => n + 1);
      }
    };

    const schedulePick = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        pickFocusedCardOnScroll(false);
      });
    };

    // Initial lock immediately after layout paints
    const initTimer = window.setTimeout(() => pickFocusedCardOnScroll(true), 120);

    window.addEventListener('scroll', schedulePick, { passive: true });
    window.addEventListener('resize', schedulePick, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedulePick);
      window.removeEventListener('resize', schedulePick);
    };
  }, [filteredShowrooms, inspectingItem, propertyDetailView]);

  // Mid-reel camera angle cut (2.6s) + smooth one-by-one sequential handoff to next visible card (5.2s)
  useEffect(() => {
    if (
      !activeReelCardId ||
      inspectingItem ||
      propertyDetailView ||
      activeBrandProfile ||
      sellerProfileItem
    ) {
      return;
    }

    const activeItem = filteredShowrooms.find((s) => s.id === activeReelCardId);
    const angleCount = activeItem?.gallery?.length || 1;

    const angleCutTimer =
      angleCount > 1
        ? window.setTimeout(() => {
            setActiveReelAngleStep((prev) => (prev + 1) % angleCount);
          }, 2600)
        : undefined;

    const handoffTimer = window.setTimeout(() => {
      const visible = getVisibleFeedCards();
      if (visible.length <= 1) {
        setActiveReelAngleStep((prev) => (angleCount > 1 ? (prev + 1) % angleCount : 0));
        setReelCycleNonce((n) => n + 1);
        return;
      }

      // Reading order (top-to-bottom row, then left-to-right within row)
      const readingOrder = [...visible].sort((a, b) => {
        if (Math.abs(a.top - b.top) > 28) return a.top - b.top;
        return a.left - b.left;
      });

      const currentIdx = readingOrder.findIndex((v) => v.id === activeReelCardId);
      const nextCard = readingOrder[(currentIdx + 1) % readingOrder.length];

      if (nextCard) {
        setActiveReelCardId(nextCard.id);
        setActiveReelAngleStep(0);
        setReelCycleNonce((n) => n + 1);
      }
    }, 5200);

    return () => {
      if (angleCutTimer) window.clearTimeout(angleCutTimer);
      window.clearTimeout(handoffTimer);
    };
  }, [
    activeReelCardId,
    reelCycleNonce,
    filteredShowrooms,
    inspectingItem,
    propertyDetailView,
    activeBrandProfile,
    sellerProfileItem,
  ]);

  const currentSlide = HERO_SHOWCASE_SLIDES[heroIndex % HERO_SHOWCASE_SLIDES.length];
  const visibleCategories = TOP_CATEGORY_TILES;

  const openShowroomView = (item: LuxuryForYouShowroom, syncUrl: boolean) => {
    const isPublicStaticShowroom = LUXURY_FOR_YOU_SHOWROOMS.some((s) => s.id === item.id);
    const propertyDomain = resolvePropertyDetailDomain(item);
    if (propertyDomain) {
      if (syncUrl && isPublicStaticShowroom) {
        onSelectPublicShowroom?.(item.id);
      }
      setInspectingItem(null);
      setPropertyDetailView({ item, domain: propertyDomain });
      return;
    }
    if (item.isLiveInteractive3D && item.linkedProductId) {
      onOpenLive3D(item.linkedProductId);
      return;
    }
    if (syncUrl && isPublicStaticShowroom) {
      onSelectPublicShowroom?.(item.id);
    }
    setPropertyDetailView(null);
    setInspectingItem(item);
    setActiveAngleIdx(0);
    setPanX((item.gallery[0]?.panOffset ?? 0) * 35);
    setPanY(0);
    setZoomLevel(1);
    setLightingMood('natural');
    setIsInspectorPlaying(true);
    setIsFull3DExplorerOpen(false);
  };

  const handleOpenShowroom = (item: LuxuryForYouShowroom) => {
    openShowroomView(item, true);
  };

  // Sync deep URL /showroom/:id (and browser Back/Forward) with open curated showroom view
  useEffect(() => {
    if (!activeShowroomId) {
      setPropertyDetailView(null);
      setInspectingItem(null);
      setIsFull3DExplorerOpen(false);
      return;
    }
    const target = LUXURY_FOR_YOU_SHOWROOMS.find((s) => s.id === activeShowroomId);
    if (target) {
      openShowroomView(target, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeShowroomId]);

  const handleHeroStartExploring = () => {
    const target = allShowrooms.find((s) => s.id === currentSlide.targetShowroomId);
    if (target) {
      handleOpenShowroom(target);
      return;
    }
    cardsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleFollowBrand = (brand: ShowroomBrandProfile) => {
    let nowFollowing = false;
    setFollowedBrandIds((prev) => {
      const next = new Set(prev);
      if (next.has(brand.id)) {
        next.delete(brand.id);
        nowFollowing = false;
      } else {
        next.add(brand.id);
        nowFollowing = true;
      }
      try {
        window.localStorage.setItem(FOLLOWED_BRANDS_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // ignore quota errors
      }
      return next;
    });
    const msg = nowFollowing ? `Following ${brand.name}` : `Unfollowed ${brand.name}`;
    setBrandFollowToast(msg);
    window.setTimeout(() => {
      setBrandFollowToast((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const isSavedInFollowing = (item: LuxuryForYouShowroom) =>
    savedShowroomIds.has(`saved-fy-${item.id}`) ||
    (item.linkedProductId ? savedShowroomIds.has(item.linkedProductId) : false);

  const handlePanPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStateRef.current = {
      pointerDown: true,
      dragging: false,
      startX: e.clientX,
      startY: e.clientY,
      basePan: panX,
    };
  };

  const handlePanPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.pointerDown) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (!dragStateRef.current.dragging) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        dragStateRef.current.pointerDown = false;
        return;
      }
      dragStateRef.current.dragging = true;
      setIsInspectorDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    const nextPan = Math.max(-50, Math.min(50, dragStateRef.current.basePan + dx * 0.22));
    setPanX(nextPan);
  };

  const handlePanPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasDragging = dragStateRef.current.dragging;
    dragStateRef.current.pointerDown = false;
    dragStateRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (wasDragging) {
      window.setTimeout(() => {
        setIsInspectorDragging(false);
      }, 1400);
    }
  };

  const handleDownloadInspectorMedia = async (item: LuxuryForYouShowroom) => {
    if (inspectorDownloadBusy) return;
    setInspectorDownloadBusy(true);
    setInspectorDownloadProgress({
      phase: 'photos',
      percent: 5,
      detail: 'Preparing watermarked photos…',
    });

    try {
      const photosToExport =
        item.gallery && item.gallery.length > 0
          ? item.gallery.map((g) => ({ url: g.imageUrl, label: g.label }))
          : [{ url: item.imageUrl, label: item.title }];

      await downloadShowroomMediaBundle({
        photos: photosToExport,
        videoDurationMs: 6000,
        meta: {
          sellerName: item.hostName,
          sellerHandle: item.category,
          sellerAbout: item.editorialNote || item.subtitle,
          sellerLocation: item.location,
          sellerRating: item.rating.toFixed(1),
          verified: true,
          productTitle: item.title,
          productPrice: `${item.priceLabel}${item.priceUnit || ''}`,
          sourceLabel: 'beho 3D SHOWROOM',
        },
        onProgress: (prog) => setInspectorDownloadProgress(prog),
      });

      window.setTimeout(() => setInspectorDownloadProgress(null), 4000);
    } catch {
      setInspectorDownloadProgress({
        phase: 'error',
        percent: 0,
        detail: 'Download interrupted — tap to retry',
      });
      window.setTimeout(() => setInspectorDownloadProgress(null), 3200);
    } finally {
      setInspectorDownloadBusy(false);
    }
  };

  return (
    <div className="w-full max-w-[1120px] mx-auto px-3 sm:px-5 pt-2.5 pb-24 space-y-5 sm:space-y-6 font-['Plus_Jakarta_Sans']">
      {/* ===================================================================== */}
      {/* 1. MIDNIGHT OBSIDIAN HERO BANNER (EXACT ARTIFACT MATCH)               */}
      {/* ===================================================================== */}
      <section aria-label="Featured 3D Showroom banner">
        <div className="relative w-full rounded-[20px] sm:rounded-[24px] overflow-hidden border border-white/[0.09] bg-[#0a0b10] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)] aspect-[16/10] sm:aspect-[16/7.4] min-h-[224px] sm:min-h-[300px]">
          <ResilientObsidianImage
            src={currentSlide.imageUrl}
            alt={`${currentSlide.headlineTop} ${currentSlide.headlineBottom}`}
            className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out"
          />

          {/* Tight left-edge directional scrim only — keeps 70%+ of the right penthouse, chandelier & skyline bright and crystal clear */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(90deg, rgba(4,5,8,0.88) 0%, rgba(4,5,8,0.64) 24%, rgba(4,5,8,0.22) 39%, rgba(4,5,8,0) 54%), linear-gradient(180deg, rgba(4,5,8,0.18) 0%, rgba(4,5,8,0) 18%, rgba(4,5,8,0) 82%, rgba(4,5,8,0.48) 100%)',
            }}
          />

          {/* Tight Left-Aligned Typography + Gold Pill CTA */}
          <div className="relative z-10 h-full flex flex-col justify-center items-start text-left pl-4 sm:pl-8 pr-3 py-5 max-w-[56%] sm:max-w-[45%]">
            <h2 className="text-[26px] sm:text-[40px] md:text-[46px] font-bold leading-[1.01] tracking-[-0.025em] text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.9),0_4px_24px_rgba(0,0,0,0.65)]">
              <span className="block">{currentSlide.headlineTop}</span>
              <span className="block">{currentSlide.headlineBottom}</span>
            </h2>

            <div className="text-[16.5px] sm:text-[26px] md:text-[30px] font-semibold leading-[1.12] tracking-[-0.015em] text-[#f2cf72] mt-0.5 [text-shadow:0_2px_12px_rgba(0,0,0,0.92),0_4px_20px_rgba(0,0,0,0.7)]">
              {currentSlide.goldLine}
            </div>

            <p className="text-[11.5px] sm:text-[14.5px] font-medium text-white/95 mt-1.5 tracking-tight [text-shadow:0_1px_10px_rgba(0,0,0,0.95)]">
              {currentSlide.tagline}
            </p>

            <div className="mt-3 sm:mt-4">
              <button
                type="button"
                onClick={handleHeroStartExploring}
                className="min-h-[36px] sm:min-h-[42px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-[#f6d97e] via-[#ecc35d] to-[#e4b54a] hover:brightness-105 active:scale-[0.98] text-[#0c0d11] text-[12px] sm:text-[14px] font-bold inline-flex items-center gap-1 shadow-[0_6px_20px_rgba(242,207,114,0.34)] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.6]" />
              </button>
            </div>
          </div>

          {/* Bottom-Right Circular 360° Interactive Emblem */}
          <button
            type="button"
            onClick={handleHeroStartExploring}
            aria-label="Open 360 degree interactive showroom view"
            className="absolute right-3.5 bottom-3.5 sm:right-6 sm:bottom-5 z-20 w-[52px] h-[52px] sm:w-[62px] sm:h-[62px] rounded-full bg-black/45 hover:bg-black/70 border border-white/45 hover:border-[#f2cf72] backdrop-blur-[3px] flex flex-col items-center justify-center text-white transition-all active:scale-95 cursor-pointer shadow-[0_6px_20px_rgba(0,0,0,0.55)]"
          >
            <span className="text-[13px] sm:text-[15px] font-bold leading-none tracking-tight">
              360°
            </span>
            <svg
              viewBox="0 0 40 14"
              className="w-8 sm:w-9 h-3 mt-0.5 text-white"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M7 3C3.5 4.4 2 6.2 2 7.8C2 10.4 10 12.2 20 12.2C30 12.2 38 10.4 38 7.8C38 6.2 36.5 4.4 33 3"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M17.5 9.6L21.5 12.2L17.5 14"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Bottom-Center Carousel Dots */}
          <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
            {HERO_SHOWCASE_SLIDES.map((slide, idx) => {
              const active = idx === heroIndex % HERO_SHOWCASE_SLIDES.length;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Show hero slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    active
                      ? 'w-5 bg-[#f2cf72] shadow-[0_0_10px_rgba(242,207,114,0.65)]'
                      : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Optional Quick Search Row + Verified Shop Brands Showcase when Explore tab is selected */}
      {activeSubTab === 'explore' && (
        <div className="space-y-5">
          {brandFollowToast && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[90] px-4 py-2 rounded-full bg-[#15120c]/95 border border-[#f2cf72]/60 text-[12px] font-semibold text-[#fdf3d1] shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md whitespace-nowrap">
              {brandFollowToast}
            </div>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search verified shop brands, Kampala showrooms, cars, kitchens, machinery..."
              aria-label="Search shop brands and 3D showrooms"
              className="w-full min-h-[44px] pl-10 pr-10 rounded-2xl bg-[#101219] border border-white/[0.12] focus:border-[#f2cf72]/65 focus:outline-none text-xs sm:text-sm text-white placeholder:text-stone-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <ExploreShopBrandsSection
            allShowrooms={allShowrooms}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            followedBrandIds={followedBrandIds}
            onToggleFollowBrand={handleToggleFollowBrand}
            onSelectBrand={(brand) => setActiveBrandProfile(brand)}
            onOpenPublicSeller={onOpenPublicSeller}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. TOP CATEGORIES (HORIZONTALLY NAVIGABLE + 2-PANEL ENTRY PEEK HINT)  */}
      {/* ===================================================================== */}
      <section
        ref={categoriesSectionRef}
        className="space-y-3"
        aria-label="Top showroom categories"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* Golden 4-point sparkle icon matching artifact */}
            <svg
              viewBox="0 0 24 24"
              className="w-[18px] h-[18px] text-[#f2cf72] shrink-0"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M11 2L13.1 8.4L19.5 10.5L13.1 12.6L11 19L8.9 12.6L2.5 10.5L8.9 8.4L11 2Z" />
              <path d="M18.5 14L19.4 16.6L22 17.5L19.4 18.4L18.5 21L17.6 18.4L15 17.5L17.6 16.6L18.5 14Z" opacity="0.85" />
            </svg>
            <h3 className="text-[15.5px] sm:text-[17.5px] font-bold text-white tracking-tight">
              Top Categories
            </h3>
            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="ml-1 text-[11px] font-semibold text-[#f2cf72] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!showAllCategories && (
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollCategoriesByStep('left')}
                  disabled={!canScrollCatsLeft}
                  aria-label="Scroll categories left"
                  className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                    canScrollCatsLeft
                      ? 'bg-[#12141c] border-[#f2cf72]/45 text-[#f2cf72] hover:bg-[#1a1d28] cursor-pointer'
                      : 'bg-white/[0.03] border-white/10 text-stone-600 opacity-50 cursor-default'
                  }`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCategoriesByStep('right')}
                  disabled={!canScrollCatsRight}
                  aria-label="Scroll categories right"
                  className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                    canScrollCatsRight
                      ? 'bg-[#12141c] border-[#f2cf72]/45 text-[#f2cf72] hover:bg-[#1a1d28] cursor-pointer'
                      : 'bg-white/[0.03] border-white/10 text-stone-600 opacity-50 cursor-default'
                  }`}
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleShowAllCategories}
              className="text-[12.5px] sm:text-[13.5px] font-medium text-white/85 hover:text-[#f2cf72] inline-flex items-center gap-0.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{showAllCategories ? 'Show Row' : 'See All'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div
          ref={categoriesRailRef}
          className={
            showAllCategories
              ? 'grid grid-cols-5 gap-2 sm:gap-3'
              : 'flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-2 sm:gap-3 pb-1 no-scrollbar scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          }
        >
          {visibleCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedCategory((prev) => (prev === cat.id ? 'All' : cat.id))
                }
                className={`group relative aspect-[3/4.25] rounded-[13px] sm:rounded-[16px] overflow-hidden border transition-all duration-200 cursor-pointer text-center select-none ${
                  showAllCategories
                    ? 'w-full'
                    : 'w-[calc((100%-32px)/5)] sm:w-[calc((100%-48px)/5)] min-w-[66px] shrink-0 snap-start'
                } ${
                  isSelected
                    ? 'border-[#f2cf72] ring-1 ring-[#f2cf72]/60 shadow-[0_0_20px_rgba(242,207,114,0.3)] -translate-y-0.5'
                    : 'border-white/[0.16] hover:border-white/40'
                }`}
              >
                <ResilientObsidianImage
                  src={cat.imageUrl}
                  alt={cat.label}
                  className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                {/* Bottom-only fade so the upper ~65% of every category photo stays completely bright and unobstructed */}
                <div
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(6,7,11,0.96) 0%, rgba(6,7,11,0.82) 25%, rgba(6,7,11,0.2) 42%, rgba(6,7,11,0) 56%)',
                  }}
                />

                <div className="relative z-10 h-full flex flex-col items-center justify-end pb-1.5 sm:pb-2.5 px-1">
                  <div
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center mb-1 backdrop-blur-[2px] border transition-colors ${
                      isSelected
                        ? 'bg-[#f2cf72] text-[#0b0c10] border-[#f2cf72]'
                        : 'bg-[#12141b]/70 text-white border-white/18 group-hover:border-[#f2cf72]/70'
                    }`}
                  >
                    {renderCategoryIcon(cat.icon)}
                  </div>
                  <span className="text-[9.5px] sm:text-[11.5px] font-semibold leading-[1.12] text-white line-clamp-2 [text-shadow:0_1px_6px_rgba(0,0,0,0.9)]">
                    {cat.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* 2B. SUB-CATEGORY FILTER ACTION BUTTONS (DIRECTLY BENEATH CATEGORIES)*/}
        {/*     Neat, dynamic sub-department chips (e.g. Home -> Interior Design)*/}
        {/* =================================================================== */}
        <div className="pt-1 space-y-2" aria-label="Sub-category filters">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-stone-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#f2cf72] shrink-0" />
              <span>
                {selectedCategory === 'All'
                  ? 'Quick Sub-Categories'
                  : `${selectedCategory} · Sub-Categories`}
              </span>
            </div>
            {(selectedCategory !== 'All' || selectedSubCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedSubCategory('all');
                }}
                className="text-[11px] font-semibold text-[#f2cf72] hover:underline cursor-pointer whitespace-nowrap"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5 scroll-smooth">
            {activeSubCategoryOptions.map((subOpt) => {
              const count = subCategoryCounts[subOpt.id] ?? 0;
              const isActive = selectedSubCategory === subOpt.id;
              if (subOpt.id !== 'all' && count === 0) return null;

              return (
                <button
                  key={`${selectedCategory}-${subOpt.id}`}
                  type="button"
                  onClick={() => setSelectedSubCategory(subOpt.id)}
                  className={`min-h-[34px] sm:min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-full border text-[11.5px] sm:text-[12.5px] inline-flex items-center gap-1.5 transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.97] ${
                    isActive
                      ? 'bg-gradient-to-r from-[#f6d97e] via-[#ecc35d] to-[#e0b248] border-[#f7d97e] text-[#0c0d11] font-bold shadow-[0_6px_18px_rgba(242,207,114,0.3)]'
                      : 'bg-[#11131b] hover:bg-[#191d28] border-white/[0.12] hover:border-[#f2cf72]/45 text-stone-200 font-medium'
                  }`}
                >
                  <span>{subOpt.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-['JetBrains_Mono'] tabular-nums leading-none ${
                      isActive
                        ? 'bg-[#0c0d11]/15 text-[#0c0d11] font-bold'
                        : 'bg-white/[0.08] text-stone-300'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. INTERACTIVE 2-COLUMN (3-COL DESKTOP) MIDNIGHT OBSIDIAN CARDS       */}
      {/*    Starts with the EXACT 6 artifact cards + all app & luxury cards!   */}
      {/* ===================================================================== */}
      <section ref={cardsSectionRef} className="space-y-4" aria-label="3D Showroom gallery cards">
        {(activeSubTab !== 'for-you' ||
          selectedCategory !== 'All' ||
          selectedSubCategory !== 'all') && (
          <div className="flex items-center justify-between text-xs text-stone-300">
            <span>
              Showing <strong className="text-white">{filteredShowrooms.length}</strong>{' '}
              {selectedSubCategory !== 'all'
                ? `${
                    activeSubCategoryOptions.find((o) => o.id === selectedSubCategory)?.label ||
                    selectedCategory
                  } showrooms`
                : activeSubTab === 'live'
                ? 'Live 3D & 360° showrooms'
                : activeSubTab === 'deals'
                ? 'exclusive showroom deals'
                : selectedCategory !== 'All'
                ? `${selectedCategory} showrooms`
                : 'curated showrooms'}
            </span>
            {(selectedCategory !== 'All' || selectedSubCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedSubCategory('all');
                }}
                className="text-[#f2cf72] font-semibold hover:underline cursor-pointer"
              >
                Show All Showrooms
              </button>
            )}
          </div>
        )}

        {filteredShowrooms.length === 0 ? (
          <div className="rounded-[20px] bg-[#101219] border border-white/[0.1] p-10 text-center space-y-2.5">
            <p className="text-base font-bold text-white">No showrooms match this filter yet</p>
            <p className="text-xs text-stone-400">
              Reset the category filter or explore all 3D showrooms.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedSubCategory('all');
                setSearchQuery('');
              }}
              className="mt-2 min-h-[40px] px-5 py-2 rounded-full bg-[#f2cf72] text-[#0c0d11] text-xs font-bold cursor-pointer"
            >
              Show All Showrooms
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {filteredShowrooms.map((item, cardIdx) => {
              const liked = likedIds.has(item.id);
              const pillClasses = BADGE_TONE_CLASSES[item.badgeTone];
              const hours = getShowroomWorkingHours(item);
              const isActiveReel =
                !inspectingItem &&
                !propertyDetailView &&
                !activeBrandProfile &&
                !sellerProfileItem &&
                activeReelCardId === item.id;
              const activeGalleryFrame =
                isActiveReel && item.gallery && item.gallery.length > 1
                  ? item.gallery[activeReelAngleStep % item.gallery.length]
                  : null;
              const displayImageUrl = activeGalleryFrame?.imageUrl || item.imageUrl;
              const motionVariant = (cardIdx + (isActiveReel ? activeReelAngleStep : 0)) % 8;

              const shortLocation = item.location
                .replace(/,\s*Uganda/i, ', UG')
                .replace(
                  /\s+(Luxury Wing|Auto Hub|Design Quarter|Architecture Row|Trade Centre|Commercial Hub|Industrial Area|Culinary Studio|Home Tech|Design District|Penthouse Row|Flagship|Living Gallery|Living Studio|Luxury Gallery|Athletic Quarter|Motor Wing|Design Loft|Couture Lane|Fashion House|Tuning Bay)/i,
                  ''
                );
              const shortCta =
                item.ctaLabel.length > 11
                  ? item.isLiveInteractive3D
                    ? '3D View'
                    : 'Explore'
                  : item.ctaLabel;

              return (
                <article
                  key={item.id}
                  ref={(el) => {
                    if (el) cardNodesRef.current.set(item.id, el);
                    else cardNodesRef.current.delete(item.id);
                  }}
                  onClick={() => handleOpenShowroom(item)}
                  onMouseEnter={() => {
                    if (activeReelCardId !== item.id) {
                      setActiveReelCardId(item.id);
                      setActiveReelAngleStep(0);
                      setReelCycleNonce((n) => n + 1);
                    }
                  }}
                  className={`group relative aspect-[4/4.15] sm:aspect-[4/3.65] rounded-[18px] sm:rounded-[22px] overflow-hidden border bg-[#0b0d13] cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 ${
                    isActiveReel
                      ? 'border-[#f2cf72]/70 shadow-[0_22px_48px_-16px_rgba(0,0,0,0.96),0_0_24px_rgba(242,207,114,0.22),inset_0_1px_0_rgba(255,255,255,0.16)]'
                      : 'border-white/[0.14] hover:border-[#f2cf72]/65 shadow-[0_18px_42px_-20px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.12)]'
                  }`}
                >
                  {/* Full-Bleed Showroom Visual — Plays Smooth Animated Camera Video Only When Active (TikTok-Style One-by-One) */}
                  <ResilientObsidianImage
                    key={isActiveReel ? `${item.id}-reel-${activeReelAngleStep}` : item.id}
                    src={displayImageUrl}
                    alt={item.title}
                    className={`absolute inset-0 w-full h-full object-cover object-center will-change-transform transition-opacity duration-500 ${
                      isActiveReel
                        ? ''
                        : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]'
                    }`}
                    style={
                      isActiveReel
                        ? {
                            animation: `luxury-cam-motion-${motionVariant} 5.4s ease-in-out infinite alternate`,
                          }
                        : undefined
                    }
                  />

                  {/* Subtle Bottom-Only Depth Whisper — Preserves 72%+ Crystal-Clear Photo Clarity */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(4,5,9,0.12) 0%, rgba(4,5,9,0) 18%, rgba(4,5,9,0) 64%, rgba(4,5,9,0.58) 100%)',
                    }}
                  />

                  {/* Top Row: Sleek Frosted Category Pill (Left) + Glowing Rating Pill & Heart (Right) */}
                  <div className="relative z-10 flex items-center justify-between gap-1 p-1.5 sm:p-2.5">
                    <div
                      className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full border backdrop-blur-md text-[8px] sm:text-[9.5px] font-semibold tracking-tight whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.35)] ${pillClasses}`}
                    >
                      {renderActionIcon(item.badgeIcon, 'w-2.5 h-2.5 shrink-0')}
                      <span className="truncate max-w-[74px] sm:max-w-[115px]">{item.badgeLabel}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* High-End Frosted Star Rating Pill */}
                      <div
                        aria-label={`Rated ${item.rating.toFixed(1)} out of 5`}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#0b0d13]/62 backdrop-blur-md border border-[#f2cf72]/40 text-[8.5px] sm:text-[9.5px] font-bold text-[#fdf3d1] font-['JetBrains_Mono'] tabular-nums shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
                      >
                        <Star className="w-2.5 h-2.5 fill-[#f2cf72] text-[#f2cf72] shrink-0" />
                        <span>{item.rating.toFixed(1)}</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleToggleLike(item.id, e)}
                        aria-label={liked ? 'Remove from favorites' : 'Save to favorites'}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#0b0d13]/52 hover:bg-[#0b0d13]/78 border border-white/[0.16] backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-all cursor-pointer shrink-0 shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
                      >
                        <Heart
                          className={`w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2] transition-colors ${
                            liked ? 'fill-rose-500 text-rose-500' : 'text-white'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* High-End Smooth Frosted Obsidian Glass Dock (Compact Bottom ~25% Strip) */}
                  <div className="absolute inset-x-1.5 bottom-1.5 sm:inset-x-2 sm:bottom-2 z-10 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-[13px] sm:rounded-[15px] bg-[#090b11]/74 group-hover:bg-[#090b11]/82 backdrop-blur-xl border border-white/[0.14] group-hover:border-[#f2cf72]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_24px_rgba(0,0,0,0.6)] transition-all duration-300 flex flex-col gap-1 text-left">
                    {/* Line 1: Summarized Single-Line Title */}
                    <div className="flex items-center justify-between gap-1.5 min-w-0">
                      <h4 className="text-[10.5px] sm:text-[12.5px] font-bold leading-[1.15] tracking-[-0.01em] text-white truncate">
                        {item.title}
                      </h4>
                      {activeSubTab === 'deals' && item.dealTag && (
                        <span className="shrink-0 text-[8px] sm:text-[9px] font-bold text-[#f2cf72] leading-none truncate max-w-[70px]">
                          {item.dealTag}
                        </span>
                      )}
                    </div>

                    {/* Line 2: Working Hours + Location (Left) & Smooth Pill Action (Right) */}
                    <div className="flex items-center justify-between gap-1 min-w-0">
                      <div className="flex items-center gap-1 min-w-0 text-[8px] sm:text-[9.5px] font-medium text-stone-200/90">
                        <span className="inline-flex items-center gap-0.5 shrink-0 text-emerald-300 font-semibold">
                          <Clock className="w-2.5 h-2.5 shrink-0" />
                          <span>{hours.shortLabel}</span>
                        </span>
                        <span className="text-white/30 shrink-0">·</span>
                        <span className="inline-flex items-center gap-0.5 min-w-0 text-white/80">
                          <MapPin className="w-2.5 h-2.5 text-[#f2cf72] shrink-0 hidden sm:inline" />
                          <span className="truncate">{shortLocation}</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenShowroom(item);
                        }}
                        className="shrink-0 inline-flex items-center gap-0.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-white/[0.1] group-hover:bg-gradient-to-r group-hover:from-[#f6d97e] group-hover:to-[#e4b54a] group-hover:text-[#0b0c10] border border-white/[0.2] group-hover:border-[#f7d97e] text-[8px] sm:text-[9.5px] font-semibold text-white transition-all duration-200 cursor-pointer whitespace-nowrap"
                      >
                        <span>{shortCta}</span>
                        <ChevronRight className="w-2.5 h-2.5 shrink-0" />
                      </button>
                    </div>
                  </div>

                  {/* Razor-Thin Champagne-Gold Video Reel Progress Line (Active Card Only) */}
                  {isActiveReel && (
                    <div
                      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/15 z-20 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        key={`reel-prog-${item.id}-${reelCycleNonce}`}
                        className="h-full bg-gradient-to-r from-[#f6d97e] via-[#ecc35d] to-[#daa842] origin-left"
                        style={{ animation: 'luxury-clip-progress 5.2s linear forwards' }}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Center Glowing Gold Quick 3D Studio Pill (Echoing the Artifact's Bottom Center Gold Accent) */}
      {onOpenReferenceShowroom && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={onOpenReferenceShowroom}
            className="min-h-[42px] px-4 py-2 rounded-full bg-[#0e1017]/95 hover:bg-[#161923] border border-[#f2cf72]/75 text-[#f2cf72] text-xs font-bold inline-flex items-center gap-2 shadow-[0_0_24px_rgba(242,207,114,0.34)] backdrop-blur-md active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <Box className="w-4 h-4" />
            <span>Launch Live 3D Studio</span>
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. FULL-BLEED HIGH-END INTERACTIVE 3D SHOWROOM DETAIL EXPERIENCE      */}
      {/*    (Spare Parts, Machinery, Kitchen, Bathroom, Clothes, Interior, etc.)*/}
      {/* ===================================================================== */}
      {inspectingItem && (() => {
        const galleryList =
          inspectingItem.gallery && inspectingItem.gallery.length > 0
            ? inspectingItem.gallery
            : [
                {
                  label: 'Showroom Hero',
                  imageUrl: inspectingItem.imageUrl,
                  caption: inspectingItem.subtitle,
                  panOffset: 0,
                },
              ];
        const currentAngle = galleryList[activeAngleIdx % galleryList.length] || galleryList[0];
        const moodFilter =
          lightingMood === 'obsidian'
            ? 'brightness(0.84) contrast(1.12) saturate(1.06)'
            : lightingMood === 'warm'
            ? 'brightness(1.02) contrast(1.05) sepia(0.14) saturate(1.15)'
            : 'brightness(1.04) contrast(1.03)';
        const isMotionRunning = isInspectorPlaying && !isInspectorDragging && !isFull3DExplorerOpen;

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={inspectingItem.title}
            className="fixed inset-0 z-50 bg-[#050608] text-white overflow-y-auto no-scrollbar showroom-no-scrollbar font-['Plus_Jakarta_Sans']"
          >
            {/* Ambient Obsidian & Champagne Gold Radial Depth */}
            <div
              className="showroom-ambient-aura pointer-events-none fixed inset-0 z-0"
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 75% 32% at 50% -6%, rgba(232, 192, 103, 0.13) 0%, rgba(12, 11, 9, 0.24) 45%, rgba(5, 6, 8, 0) 78%)',
              }}
            />

            <div className="relative z-10 max-w-[760px] mx-auto min-h-screen flex flex-col pb-[106px]">
              {/* Sticky Luxury Header */}
              <header className="sticky top-0 z-30 bg-[#050608]/88 backdrop-blur-xl border-b border-white/[0.08] px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFull3DExplorerOpen(false);
                      setInspectingItem(null);
                      onSelectPublicShowroom?.(null);
                    }}
                    aria-label="Back to showrooms"
                    className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.12] flex items-center justify-center text-white active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSellerProfileItem(inspectingItem)}
                    title={`View ${inspectingItem.hostName} shop details, WhatsApp & map`}
                    className="min-w-0 flex-1 text-left rounded-xl px-2 py-1 -mx-1 hover:bg-white/[0.06] active:scale-[0.99] transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] sm:text-sm font-bold text-white group-hover:text-[#f2cf72] transition-colors truncate">
                        {inspectingItem.hostName}
                      </span>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#f2cf72] shrink-0" />
                      <ChevronRight className="w-3.5 h-3.5 text-[#f2cf72]/75 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                    <div className="flex items-center gap-1.5 text-[10.5px] text-stone-400 truncate">
                      <span>{inspectingItem.category}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold shrink-0">
                        <Clock className="w-3 h-3" />
                        {getShowroomWorkingHours(inspectingItem).shortLabel}
                      </span>
                      <span>·</span>
                      <span className="truncate">{inspectingItem.location}</span>
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="px-2.5 py-1 rounded-full bg-[#14110b] border border-[#f2cf72]/40 text-[11px] font-bold text-[#f6d97e] inline-flex items-center gap-1 font-['JetBrains_Mono'] tabular-nums">
                    <Star className="w-3 h-3 fill-[#f2cf72] text-[#f2cf72]" />
                    <span>{inspectingItem.rating.toFixed(1)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSaveToFollowing(inspectingItem)}
                    aria-label="Save showroom"
                    className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                      isSavedInFollowing(inspectingItem)
                        ? 'bg-[#f2cf72] border-[#f2cf72] text-[#0b0c10]'
                        : 'bg-white/[0.06] border-white/[0.12] text-white hover:border-[#f2cf72]/50'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {/* Main Content Column */}
              <div className="px-3.5 sm:px-5 pt-3.5 space-y-4">
                {/* 1. CINEMATIC ANIMATED CAMERA-MOTION 360° HERO STAGE */}
                <div
                  onPointerDown={handlePanPointerDown}
                  onPointerMove={handlePanPointerMove}
                  onPointerUp={handlePanPointerUp}
                  onPointerCancel={handlePanPointerUp}
                  className="relative w-full aspect-[4/3.1] sm:aspect-[16/10] rounded-[22px] overflow-hidden border border-[#f2cf72]/30 bg-[#090b10] shadow-[0_24px_65px_rgba(0,0,0,0.88)] select-none cursor-grab active:cursor-grabbing touch-pan-y"
                >
                  <div
                    className="w-full h-full transition-transform duration-300 ease-out"
                    style={{
                      transform: `scale(${zoomLevel}) translate3d(${panX * 0.28}%, ${panY * 0.2}%, 0)`,
                    }}
                  >
                    <ResilientObsidianImage
                      key={`${inspectingItem.id}-angle-${activeAngleIdx}`}
                      src={currentAngle.imageUrl}
                      alt={`${inspectingItem.title} — ${currentAngle.label}`}
                      className="w-full h-full object-cover pointer-events-none will-change-transform"
                      style={{
                        animation: `luxury-cam-motion-${activeAngleIdx % 8} 9.2s ease-in-out infinite alternate`,
                        animationPlayState: isMotionRunning ? 'running' : 'paused',
                        filter: moodFilter,
                      }}
                    />
                  </div>

                  {/* Subtle cinematic framing vignette */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(5,6,9,0.52) 0%, rgba(5,6,9,0) 24%, rgba(5,6,9,0) 58%, rgba(5,6,9,0.88) 100%)',
                    }}
                  />

                  {/* Top Interactive Control Strip */}
                  <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                    <div className="px-2.5 py-1.5 rounded-full bg-black/60 border border-white/20 backdrop-blur-md text-[10.5px] font-semibold text-white inline-flex items-center gap-1.5">
                      <MoveHorizontal className="w-3.5 h-3.5 text-[#f2cf72]" />
                      <span>{currentAngle.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsInspectorPlaying((p) => !p)}
                        aria-label={isInspectorPlaying ? 'Pause camera motion' : 'Play camera motion'}
                        className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 border border-white/20 backdrop-blur-md text-[#f2cf72] flex items-center justify-center cursor-pointer"
                      >
                        {isInspectorPlaying ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLightingMood((m) =>
                            m === 'natural' ? 'obsidian' : m === 'obsidian' ? 'warm' : 'natural'
                          )
                        }
                        className="h-8 px-2.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/20 backdrop-blur-md text-[10.5px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        {lightingMood === 'natural' ? (
                          <Sun className="w-3 h-3 text-[#f2cf72]" />
                        ) : lightingMood === 'obsidian' ? (
                          <Moon className="w-3 h-3 text-[#f2cf72]" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-[#f2cf72]" />
                        )}
                        <span className="capitalize">{lightingMood}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoomLevel((z) => (z > 1.1 ? 1 : 1.32))}
                        aria-label={zoomLevel > 1.1 ? 'Zoom out' : 'Zoom in'}
                        className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 border border-white/20 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                      >
                        {zoomLevel > 1.1 ? (
                          <ZoomOut className="w-3.5 h-3.5" />
                        ) : (
                          <ZoomIn className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Title Overlay + "Continue to Explore in 3D" Golden Action Pill */}
                  <div className="absolute bottom-3 left-3 right-3 z-20 flex items-end justify-between gap-2.5">
                    <div className="min-w-0 space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-bold backdrop-blur-md bg-[#16120a]/80 border-[#f2cf72]/45 text-[#f6d97e]">
                        {renderActionIcon(inspectingItem.badgeIcon, 'w-3 h-3 shrink-0')}
                        <span>{inspectingItem.spatialFormat}</span>
                      </div>
                      <h2 className="text-lg sm:text-2xl font-bold text-white leading-tight [text-shadow:0_2px_12px_rgba(0,0,0,0.95)] line-clamp-2">
                        {inspectingItem.title}
                      </h2>
                      <p className="text-[11px] sm:text-xs text-stone-200 line-clamp-1 [text-shadow:0_1px_8px_rgba(0,0,0,0.95)]">
                        {currentAngle.caption}
                      </p>
                      <div className="pt-0.5">
                        <button
                          type="button"
                          onClick={() => setIsFull3DExplorerOpen(true)}
                          className="min-h-[36px] px-4 py-1.5 rounded-full bg-gradient-to-r from-[#f6d97e] via-[#ecc35d] to-[#e0b248] hover:brightness-105 active:scale-[0.98] text-[#0c0d11] text-[12px] font-bold inline-flex items-center gap-1.5 shadow-[0_8px_24px_rgba(242,207,114,0.38)] cursor-pointer whitespace-nowrap"
                        >
                          <Box className="w-3.5 h-3.5 stroke-[2.3]" />
                          <span>Continue to Explore in 3D</span>
                          <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                      </div>
                    </div>

                    {/* Circular 360° Interactive Emblem */}
                    <button
                      type="button"
                      onClick={() => setIsFull3DExplorerOpen(true)}
                      aria-label="Open full interactive 3D Explorer"
                      className="w-[50px] h-[50px] sm:w-[58px] sm:h-[58px] rounded-full bg-black/55 hover:bg-black/80 border border-white/45 hover:border-[#f2cf72] backdrop-blur-sm flex flex-col items-center justify-center text-white shrink-0 transition-all active:scale-95 cursor-pointer shadow-[0_8px_22px_rgba(0,0,0,0.6)]"
                    >
                      <span className="text-[12px] sm:text-[14px] font-bold leading-none">360°</span>
                      <span className="text-[8.5px] font-semibold text-[#f2cf72] mt-0.5">3D</span>
                    </button>
                  </div>

                  {/* Subtle Motion Progress Strip */}
                  {isMotionRunning && galleryList.length > 1 && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/15 z-20 overflow-hidden">
                      <div
                        key={`prog-${inspectingItem.id}-${activeAngleIdx}`}
                        className="h-full bg-gradient-to-r from-[#f6d97e] to-[#e4b54a] origin-left"
                        style={{ animation: 'luxury-clip-progress 6.8s linear forwards' }}
                      />
                    </div>
                  )}
                </div>

                {/* 2. HIGH-END VISUAL PHOTO ANGLE PANELS DIRECTLY BENEATH HERO */}
                {galleryList.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                    {galleryList.map((angle, idx) => {
                      const active = idx === activeAngleIdx % galleryList.length;
                      return (
                        <button
                          key={`${angle.label}-${idx}`}
                          type="button"
                          onClick={() => {
                            setActiveAngleIdx(idx);
                            setPanX(angle.panOffset * 35);
                            setPanY(0);
                          }}
                          className={`relative w-[108px] sm:w-[132px] aspect-[16/10] rounded-xl overflow-hidden shrink-0 border transition-all cursor-pointer group ${
                            active
                              ? 'border-[#f2cf72] ring-1 ring-[#f2cf72]/70 shadow-[0_0_20px_rgba(242,207,114,0.38)] scale-[1.02]'
                              : 'border-white/15 opacity-75 hover:opacity-100 hover:border-white/40'
                          }`}
                        >
                          <ResilientObsidianImage
                            src={angle.imageUrl}
                            alt={angle.label}
                            className="w-full h-full object-cover"
                          />
                          <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                            aria-hidden="true"
                          />
                          <span
                            className={`absolute bottom-1.5 left-2 right-2 text-left text-[10px] font-bold truncate ${
                              active ? 'text-[#f6d97e]' : 'text-white/90'
                            }`}
                          >
                            {angle.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 3. DOWNLOAD WATERMARKED PHOTOS + CAMERA MOTION VIDEO BAR */}
                <button
                  type="button"
                  disabled={inspectorDownloadBusy}
                  onClick={() => void handleDownloadInspectorMedia(inspectingItem)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#14110b] via-[#1d170d] to-[#12100b] hover:from-[#1f190f] hover:to-[#19140c] border border-[#f2cf72]/45 hover:border-[#f7d97e] text-white flex items-center justify-between gap-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.5)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-90"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#f2cf72]/15 border border-[#f2cf72]/45 flex items-center justify-center shrink-0 text-[#f6d97e]">
                      {inspectorDownloadBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : inspectorDownloadProgress?.phase === 'done' ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0 text-left">
                      <div className="text-[12.5px] font-bold text-white leading-tight truncate">
                        {inspectorDownloadBusy && inspectorDownloadProgress
                          ? inspectorDownloadProgress.detail
                          : inspectorDownloadProgress?.phase === 'done'
                          ? inspectorDownloadProgress.detail
                          : 'Download Photos & Camera Motion Video'}
                      </div>
                      <div className="text-[10.5px] text-[#f2cf72]/85 leading-tight truncate mt-0.5">
                        Saves to phone memory · Includes {inspectingItem.hostName} watermark
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f2cf72]/15 border border-[#f2cf72]/35 text-[10.5px] font-bold text-[#f6d97e] shrink-0 whitespace-nowrap">
                    <Video className="w-3.5 h-3.5" />
                    <span>
                      {inspectorDownloadBusy ? `${inspectorDownloadProgress?.percent ?? 0}%` : 'Save All'}
                    </span>
                  </span>
                </button>

                {/* 4. VALUATION, EDITORIAL OVERVIEW & 4-COLUMN SPECIFICATIONS */}
                <div className="rounded-[20px] bg-[#0b0d14] border border-white/[0.1] p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-300">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold ${BADGE_TONE_CLASSES[inspectingItem.badgeTone]}`}
                        >
                          {inspectingItem.badgeLabel}
                        </span>
                        {inspectingItem.subCategory && (
                          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-stone-200 text-[10.5px] font-medium">
                            {inspectingItem.subCategory}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                        {inspectingItem.title}
                      </h3>
                      <p className="text-xs sm:text-[13.5px] text-stone-300 leading-relaxed">
                        {inspectingItem.editorialNote}
                      </p>
                    </div>

                    <div className="sm:text-right shrink-0 pt-1 sm:pt-0">
                      <div className="text-[10.5px] text-stone-400">Showroom Price</div>
                      <div className="font-['JetBrains_Mono'] tabular-nums text-lg sm:text-xl font-bold text-[#f2cf72] mt-0.5">
                        {inspectingItem.priceLabel}
                        {inspectingItem.priceUnit && (
                          <span className="text-xs font-normal text-stone-300 ml-1">
                            {inspectingItem.priceUnit}
                          </span>
                        )}
                      </div>
                      {inspectingItem.dealTag && (
                        <div className="text-[10.5px] font-semibold text-emerald-400 mt-0.5">
                          {inspectingItem.dealTag}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 4-Column Spec Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-white/[0.08]">
                    {inspectingItem.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="rounded-xl bg-white/[0.035] border border-white/[0.08] px-3 py-2.5"
                      >
                        <div className="text-[10px] text-stone-400">{spec.label}</div>
                        <div className="text-[12px] font-bold text-white font-['JetBrains_Mono'] tabular-nums mt-0.5">
                          {spec.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Key Highlights */}
                  <div className="rounded-xl bg-[#11100b] border border-[#f2cf72]/20 p-3.5 space-y-2">
                    <div className="text-xs font-bold text-[#f6d97e] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Key Showroom Highlights</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-stone-200">
                      {inspectingItem.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#f2cf72] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Sticky Bottom Luxury Concierge Action Footer */}
              <footer className="fixed bottom-0 left-0 right-0 z-40 bg-[#07080d]/92 backdrop-blur-xl border-t border-white/[0.1] px-3.5 sm:px-5 py-3">
                <div className="max-w-[760px] mx-auto flex items-center justify-between gap-2.5">
                  {onOpenChat && (
                    <button
                      type="button"
                      onClick={() => {
                        const host = inspectingItem.hostName;
                        const prodId = inspectingItem.linkedProductId;
                        setInspectingItem(null);
                        onOpenChat(host, prodId);
                      }}
                      className="min-h-[44px] px-4 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-[#f2cf72]" />
                      <span>Message Host</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setBookingConfirmedId(inspectingItem.id)}
                    className="flex-1 max-w-[320px] min-h-[44px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f6d97e] via-[#ecc35d] to-[#daa842] hover:brightness-105 active:scale-[0.98] text-[#0c0d11] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(242,207,114,0.34)] transition-all cursor-pointer whitespace-nowrap"
                  >
                    {bookingConfirmedId === inspectingItem.id ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Showroom Viewing Confirmed</span>
                      </>
                    ) : (
                      <>
                        <span>{inspectingItem.ctaLabel} · Book Viewing</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </footer>
            </div>

            {/* =============================================================== */}
            {/* 4B. FULLSCREEN INTERACTIVE 3D STUDIO EXPLORER OVERLAY           */}
            {/* =============================================================== */}
            {isFull3DExplorerOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`3D Explorer — ${inspectingItem.title}`}
                className="fixed inset-0 z-[65] bg-[#050608] text-white flex flex-col overflow-hidden select-none"
              >
                {/* Top Explorer Header */}
                <div className="px-4 py-3 bg-[#08090e]/90 backdrop-blur-xl border-b border-white/[0.1] flex items-center justify-between gap-2 z-20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => setIsFull3DExplorerOpen(false)}
                      aria-label="Exit 3D Explorer"
                      className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 flex items-center justify-center text-white cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        {inspectingItem.title}
                      </div>
                      <div className="text-[10.5px] text-[#f2cf72] truncate">
                        Interactive 360° Spatial Studio · {currentAngle.label}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPanX(0);
                      setPanY(0);
                      setZoomLevel(1);
                    }}
                    className="px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-[11px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#f2cf72]" />
                    <span>Reset View</span>
                  </button>
                </div>

                {/* Full Interactive 360° Canvas */}
                <div
                  onPointerDown={handlePanPointerDown}
                  onPointerMove={handlePanPointerMove}
                  onPointerUp={handlePanPointerUp}
                  onPointerCancel={handlePanPointerUp}
                  className="relative flex-1 overflow-hidden bg-[#040507] cursor-grab active:cursor-grabbing"
                >
                  <div
                    className="w-full h-full transition-transform duration-300 ease-out"
                    style={{
                      transform: `scale(${zoomLevel}) translate3d(${panX * 0.42}%, ${panY * 0.35}%, 0)`,
                    }}
                  >
                    <ResilientObsidianImage
                      src={currentAngle.imageUrl}
                      alt={inspectingItem.title}
                      className="w-full h-full object-cover pointer-events-none"
                      style={{ filter: moodFilter }}
                    />
                  </div>

                  {/* Left Zoom Rail */}
                  <div className="absolute left-3.5 bottom-24 z-20 flex flex-col gap-1.5 bg-black/60 backdrop-blur-md border border-white/20 rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.min(1.85, Number((z + 0.22).toFixed(2))))}
                      aria-label="Zoom in"
                      className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.max(1, Number((z - 0.22).toFixed(2))))}
                      aria-label="Zoom out"
                      className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Right Directional Camera Pad (Matching Luxury 3D Explorer Artifact) */}
                  <div className="absolute right-3.5 bottom-24 z-20 w-[92px] h-[92px] rounded-full bg-black/60 backdrop-blur-md border border-white/25 grid grid-cols-3 grid-rows-3 place-items-center p-1 shadow-[0_12px_30px_rgba(0,0,0,0.75)]">
                    <span />
                    <button
                      type="button"
                      onClick={() => setPanY((y) => Math.min(35, y + 12))}
                      aria-label="Pan camera up"
                      className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <span />
                    <button
                      type="button"
                      onClick={() => setPanX((x) => Math.min(50, x + 15))}
                      aria-label="Pan camera left"
                      className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPanX(0);
                        setPanY(0);
                      }}
                      aria-label="Center camera"
                      className="w-4 h-4 rounded-full bg-[#f2cf72] cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setPanX((x) => Math.max(-50, x - 15))}
                      aria-label="Pan camera right"
                      className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <span />
                    <button
                      type="button"
                      onClick={() => setPanY((y) => Math.max(-35, y - 12))}
                      aria-label="Pan camera down"
                      className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <span />
                  </div>

                  {/* Bottom Interactive Angle Switcher Strip */}
                  <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-center gap-2 overflow-x-auto no-scrollbar">
                    {galleryList.map((angle, idx) => {
                      const active = idx === activeAngleIdx % galleryList.length;
                      return (
                        <button
                          key={`fs-${angle.label}-${idx}`}
                          type="button"
                          onClick={() => {
                            setActiveAngleIdx(idx);
                            setPanX(angle.panOffset * 30);
                            setPanY(0);
                          }}
                          className={`relative w-[84px] aspect-[16/10] rounded-lg overflow-hidden shrink-0 border transition-all cursor-pointer ${
                            active
                              ? 'border-[#f2cf72] shadow-[0_0_16px_rgba(242,207,114,0.45)]'
                              : 'border-white/25 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <ResilientObsidianImage
                            src={angle.imageUrl}
                            alt={angle.label}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}
      {/* ===================================================================== */}
      {/* 5. DEDICATED OBSIDIAN & GOLD DETAIL PAGE (HOTELS, RESORTS, ESTATES)   */}
      {/* ===================================================================== */}
      {propertyDetailView && (
        <LuxuryPropertyShowroomDetailPage
          item={propertyDetailView.item}
          domain={propertyDetailView.domain}
          isSaved={isSavedInFollowing(propertyDetailView.item)}
          onClose={() => {
            setPropertyDetailView(null);
            onSelectPublicShowroom?.(null);
          }}
          onSaveToFollowing={onSaveToFollowing}
          onOpenChat={onOpenChat}
        />
      )}

      {/* ===================================================================== */}
      {/* 6. CUSTOMIZED SELLER PROFILE PAGE (WHATSAPP, LIVE MAP & SHOP DETAILS) */}
      {/* ===================================================================== */}
      {sellerProfileItem && (
        <ShowroomSellerProfileModal
          item={sellerProfileItem}
          isFollowing={isSavedInFollowing(sellerProfileItem)}
          onToggleFollow={() => onSaveToFollowing(sellerProfileItem)}
          onOpenChat={
            onOpenChat
              ? () => onOpenChat(sellerProfileItem.hostName, sellerProfileItem.linkedProductId)
              : undefined
          }
          onOpenPublicSeller={(slug) => {
            setSellerProfileItem(null);
            onOpenPublicSeller?.(slug);
          }}
          onClose={() => setSellerProfileItem(null)}
        />
      )}

      {/* ===================================================================== */}
      {/* 7. EXPLORE SHOP BRAND PROFILE PAGE (EXPERIENCE, SHOWROOMS & LIVE MAP) */}
      {/* ===================================================================== */}
      {activeBrandProfile && (
        <ExploreBrandProfileModal
          brand={activeBrandProfile}
          allShowrooms={allShowrooms}
          isFollowing={followedBrandIds.has(activeBrandProfile.id)}
          onToggleFollow={() => handleToggleFollowBrand(activeBrandProfile)}
          onOpenShowroom={handleOpenShowroom}
          onOpenChat={onOpenChat}
          onOpenPublicSeller={(slug) => {
            setActiveBrandProfile(null);
            onOpenPublicSeller?.(slug);
          }}
          onClose={() => setActiveBrandProfile(null)}
        />
      )}
    </div>
  );
};
