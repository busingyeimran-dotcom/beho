import React, { Suspense, startTransition, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ShoppingCart,
  Signal,
  Wifi,
  BatteryFull,
  ArrowLeft,
  ArrowUpRight,
} from 'lucide-react';
import type { AndroidAppId } from './components/Screen2RealExperience';
import type { CartEntry } from './components/ModalsAndDrawers';
import type { AppPreferences } from './components/ProfileAccountModal';
import { InspectionRadarBar } from './components/InspectionRadarBar';
import { EdgeSwipeOverlay, ActiveEdgeSwipe } from './components/EdgeSwipeOverlay';
import { EdgeSwipeCoachmark } from './components/EdgeSwipeCoachmark';
import { LaunchIntroOverlay } from './components/LaunchIntroOverlay';
import type { ShowroomLaunchOptions } from './marketplace/App';
import { buildInternalAgentHash } from './marketplace/agent/agentConfig';
import { SELLER_IDS } from './marketplace/agent/knowledgeSources';
import {
  MARKETPLACE_USER_PRODUCTS_STORAGE_KEY,
  OPTITECH_PRODUCTS_STORAGE_KEY,
  readMarketplaceProfile,
  saveProductListSafe,
  SHOWROOMS_UPDATED_EVENT,
  syncProductsToConfirmedShowrooms,
  upsertConfirmedShowroomFromProduct,
} from './marketplace/data/showroomHubStore';
import imranAvatarImg from './assets/images/imran_avatar_1792162225536.jpg';
import { triggerDetentTick, triggerPageSwitchFeedback } from './utils/tactileFeedback';
import { useAppTheme } from './utils/theme';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { BehoPageLoader } from './components/BehoBrand';

// Code-split heavy 3D showroom screens, 3D studio, OS simulators, maps & modals off the initial Marketplace startup path
const Screen1ScanView = lazyWithRetry(() =>
  import('./components/Screen1ScanView').then((m) => ({ default: m.Screen1ScanView }))
);
const Screen2RealExperience = lazyWithRetry(() =>
  import('./components/Screen2RealExperience').then((m) => ({ default: m.Screen2RealExperience }))
);
const Screen3Customize = lazyWithRetry(() =>
  import('./components/Screen3Customize').then((m) => ({ default: m.Screen3Customize }))
);
const Screen4SellerInfo = lazyWithRetry(() =>
  import('./components/Screen4SellerInfo').then((m) => ({ default: m.Screen4SellerInfo }))
);
const AutomatedAgentPage = lazyWithRetry(() =>
  import('./marketplace/components/AutomatedAgentPage').then((m) => ({
    default: m.AutomatedAgentPage,
  }))
);
const ProfileAccountModal = lazyWithRetry(() =>
  import('./components/ProfileAccountModal').then((m) => ({ default: m.ProfileAccountModal }))
);
const SellerMasterDashboard = lazyWithRetry(() =>
  import('./components/SellerMasterDashboard').then((m) => ({ default: m.SellerMasterDashboard }))
);
const Fullscreen3DModal = lazyWithRetry(() =>
  import('./components/Explore3DStudio').then((m) => ({ default: m.Explore3DStudio }))
);
const FullPhoneModal = lazyWithRetry(() =>
  import('./components/ModalsAndDrawers').then((m) => ({ default: m.FullPhoneModal }))
);
const CartDrawer = lazyWithRetry(() =>
  import('./components/ModalsAndDrawers').then((m) => ({ default: m.CartDrawer }))
);
const CatalogModal = lazyWithRetry(() =>
  import('./components/ModalsAndDrawers').then((m) => ({ default: m.CatalogModal }))
);
const DirectionsModal = lazyWithRetry(() =>
  import('./components/ModalsAndDrawers').then((m) => ({ default: m.DirectionsModal }))
);

const LazyScreenFallback: React.FC = () => (
  <BehoPageLoader compact={true} label="Loading beho 3D view…" />
);
import {
  INITIAL_VIEWER_PROFILES,
  normalizeShowroomProduct,
  OPTISPACE_PLANS,
  OptiSpacePlan,
  PHONE_CATALOG,
  PhoneProduct,
  SAVED_ACCOUNTS,
  SELLER_INFO,
  UserAccount,
  ViewerProfile,
} from './data/catalog';

const BASE_PAGES = [
  { id: 1, label: '3D Scan' },
  { id: 2, label: 'Phone OS' },
  { id: 3, label: 'Customize' },
  { id: 4, label: 'Voice AI' },
  { id: 5, label: 'Seller' },
] as const;

const EDGE_ACTIVATION_PX = 34;
const EDGE_COMMIT_PX = 66;

const pageVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '94%' : '-94%',
    opacity: 0.35,
    scale: 0.985,
  }),
  center: {
    x: '0%',
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? '-38%' : '38%',
    opacity: 0,
    scale: 0.975,
  }),
};

const STORAGE_KEYS = {
  products: 'optispace_optitech_products_v2',
  marketplaceUserProducts: 'optispace_marketplace_user_products_v1',
  categories: 'optispace_optitech_categories_v2',
  account: 'optispace_active_account_v2',
  accounts: 'optispace_saved_accounts_v2',
};

interface OptiSpaceShowroomAppProps {
  launchOptions?: ShowroomLaunchOptions;
  onBackToMarketplace: () => void;
}

export default function OptiSpaceShowroomApp({
  launchOptions,
  onBackToMarketplace,
}: OptiSpaceShowroomAppProps) {
  // OptiTech store inventory seeded with Phones (S24 Ultra, iPhone 11 Pro Max, Tecno Camon 20), Laptops & Used Cars
  const [sellerProducts, setSellerProducts] = useState<PhoneProduct[]>(() => {
    const optiOwner = {
      name: SELLER_INFO.name,
      location: SELLER_INFO.address,
      phone: SELLER_INFO.phone,
    };
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.products);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = parsed.map((item: PhoneProduct) => {
            const seed = PHONE_CATALOG.find((p) => p.id === item.id);
            const combined = seed
              ? {
                  ...seed,
                  ...item,
                  name:
                    item.id === 'dell-gen10' && item.name === 'Dell Latitude 5410 (10th Gen)'
                      ? seed.name
                      : item.name,
                  imageUrl: item.imageUrl || seed.imageUrl,
                  wearNotes: item.wearNotes || seed.wearNotes,
                  healthPercent: item.healthPercent ?? seed.healthPercent,
                  refurbishedStatus: item.refurbishedStatus || seed.refurbishedStatus,
                  refurbishedParts: item.refurbishedParts || seed.refurbishedParts,
                  includedCharger: item.includedCharger || seed.includedCharger,
                  faults: item.faults || seed.faults,
                  scanAssets:
                    seed.scanAssets || item.scanAssets
                      ? {
                          ...seed.scanAssets,
                          ...item.scanAssets,
                          glbUrl: item.scanAssets?.glbUrl || seed.scanAssets?.glbUrl,
                          glbFileName: item.scanAssets?.glbFileName || seed.scanAssets?.glbFileName,
                          glbSizeKb: item.scanAssets?.glbSizeKb ?? seed.scanAssets?.glbSizeKb,
                        }
                      : undefined,
                }
              : item;
            return normalizeShowroomProduct(combined, optiOwner);
          });
          const missingSeeds = PHONE_CATALOG.filter(
            (seed) => !merged.some((m: PhoneProduct) => m.id === seed.id)
          ).map((seed) => normalizeShowroomProduct(seed, optiOwner));
          return [...merged, ...missingSeeds];
        }
      }
    } catch {
      // Fallback to seeded multi-category catalog
    }
    return PHONE_CATALOG.map((p) => normalizeShowroomProduct(p, optiOwner));
  });

  // Marketplace user's own 3D showroom listings (starts empty — shows only white Add Another Item panel)
  const [marketplaceUserProducts, setMarketplaceUserProducts] = useState<PhoneProduct[]>(() => {
    const mp = readMarketplaceProfile();
    const mpOwner = {
      name: `${mp.fullName}'s Showroom`,
      location: mp.city || 'Kampala, Uganda',
      phone: mp.phone || '+256 700 892 400',
    };
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.marketplaceUserProducts);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item: PhoneProduct) => normalizeShowroomProduct(item, mpOwner));
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [categories, setCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.categories);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return ['Phones', 'Cars', 'Laptops'];
  });

  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.accounts);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return SAVED_ACCOUNTS;
  });

  const [currentAccount, setCurrentAccount] = useState<UserAccount>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.account);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return SAVED_ACCOUNTS[0];
  });

  const [activeProduct, setActiveProduct] = useState<PhoneProduct>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const pid = params.get('product');
      if (pid) {
        const found = PHONE_CATALOG.find((p) => p.id === pid);
        if (found) return found;
      }
    }
    return sellerProducts[0] ?? PHONE_CATALOG[0];
  });

  const { theme, setTheme } = useAppTheme();
  const [viewers] = useState<ViewerProfile[]>(INITIAL_VIEWER_PROFILES);
  const [preferences, setPreferences] = useState<AppPreferences>({
    ultraPbr: true,
    autoRotateDefault: false,
    arGridDefault: true,
    priceAlerts: true,
  });

  const [pageIndex, setPageIndex] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [isPortraitFullApp, setIsPortraitFullApp] = useState<boolean>(false);

  // Edge-swipe & always-on-open hand coachmark states
  const viewportMainRef = useRef<HTMLElement | null>(null);
  const [edgeSwipe, setEdgeSwipe] = useState<ActiveEdgeSwipe | null>(null);
  const [showSwipeCoachmark, setShowSwipeCoachmark] = useState<boolean>(false);
  const edgeGestureRef = useRef<{
    pointerId: number;
    side: 'left' | 'right';
    startX: number;
    startY: number;
    startTime: number;
    lockedAxis: 'none' | 'horizontal' | 'vertical';
    wasReady: boolean;
  } | null>(null);

  // 10-Second beho 3D Showroom Launch Intro & iPhone Lock-to-Home Entrance Choreography
  const [introStage, setIntroStage] = useState<'intro' | 'entering' | 'done'>('intro');
  const [canvasWarmupReady, setCanvasWarmupReady] = useState<boolean>(false);

  const marketplaceOpen = false;

  // Profile Full-Page & Seller Master Control Room States
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [masterDashboardOpen, setMasterDashboardOpen] = useState<boolean>(false);
  // True only when opened from the '#' Reference Seller Profile icon on the 3D Showroom Hub
  const [profileReferenceMode, setProfileReferenceMode] = useState<boolean>(false);
  const [returnToMarketplaceOnProfileClose, setReturnToMarketplaceOnProfileClose] = useState<boolean>(false);
  const [marketplaceProfileTick, setMarketplaceProfileTick] = useState<number>(0);
  const [marketplaceUserPlanId, setMarketplaceUserPlanId] = useState<OptiSpacePlan['id']>('starter');

  // Google Maps Demo Key Quota Exceeded State (persisted at app root)
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Quietly prefetch secondary 3D showroom screens during the 10s showroom intro so swiping is instantaneous
  useEffect(() => {
    if (marketplaceOpen || !canvasWarmupReady) return;
    const t = window.setTimeout(() => {
      import('./components/Screen2RealExperience').catch(() => {});
      import('./components/Screen3Customize').catch(() => {});
      import('./components/Screen4SellerInfo').catch(() => {});
    }, 2600);
    return () => window.clearTimeout(t);
  }, [marketplaceOpen, canvasWarmupReady]);

  const prefetchMarketplace = useCallback(() => {
    // MarketplaceApp is already eagerly loaded as the landing experience
  }, []);

  const handleIntroComplete = useCallback(() => {
    setCanvasWarmupReady(true);
    setIntroStage('entering');
  }, []);

  useEffect(() => {
    if (marketplaceOpen || introStage !== 'entering') return;
    // Unpause WebGL cleanly right after the 620ms iPhone corner-convergence spring settles
    const t = window.setTimeout(() => setIntroStage('done'), 720);
    return () => window.clearTimeout(t);
  }, [marketplaceOpen, introStage]);

  // Modal & Drawer States
  const [fullscreen3D, setFullscreen3D] = useState<{ open: boolean; ar: boolean }>({
    open: false,
    ar: false,
  });
  const [fullPhone, setFullPhone] = useState<{ open: boolean; app: AndroidAppId }>({
    open: false,
    app: 'home',
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveProductListSafe(STORAGE_KEYS.products, sellerProducts);
    syncProductsToConfirmedShowrooms(sellerProducts, {
      name: SELLER_INFO.name,
      handle: '@optitech',
      location: SELLER_INFO.address,
      phone: SELLER_INFO.phone,
    });
  }, [sellerProducts]);

  useEffect(() => {
    saveProductListSafe(STORAGE_KEYS.marketplaceUserProducts, marketplaceUserProducts);
    const mp = readMarketplaceProfile();
    syncProductsToConfirmedShowrooms(marketplaceUserProducts, {
      name: `${mp.fullName}'s Showroom`,
      location: mp.city || 'Kampala, Uganda',
      phone: mp.phone || '+256 700 892 400',
    });
  }, [marketplaceUserProducts]);

  // Keep sellerProducts / marketplaceUserProducts live if a showroom is created from ShowroomHubPage
  useEffect(() => {
    const reloadExternalProducts = () => {
      try {
        const optiRaw = localStorage.getItem(OPTITECH_PRODUCTS_STORAGE_KEY);
        if (optiRaw) {
          const parsed = JSON.parse(optiRaw);
          if (Array.isArray(parsed)) {
            setSellerProducts((prev) => {
              const incoming = parsed.filter(
                (item: PhoneProduct) => !prev.some((p) => p.id === item.id)
              );
              if (incoming.length === 0) return prev;
              return [
                ...incoming.map((item: PhoneProduct) =>
                  normalizeShowroomProduct(item, {
                    name: SELLER_INFO.name,
                    location: SELLER_INFO.address,
                    phone: SELLER_INFO.phone,
                  })
                ),
                ...prev,
              ];
            });
          }
        }
        const mpRaw = localStorage.getItem(MARKETPLACE_USER_PRODUCTS_STORAGE_KEY);
        if (mpRaw) {
          const parsed = JSON.parse(mpRaw);
          if (Array.isArray(parsed)) {
            const mp = readMarketplaceProfile();
            setMarketplaceUserProducts((prev) => {
              const incoming = parsed.filter(
                (item: PhoneProduct) => !prev.some((p) => p.id === item.id)
              );
              if (incoming.length === 0) return prev;
              return [
                ...incoming.map((item: PhoneProduct) =>
                  normalizeShowroomProduct(item, {
                    name: `${mp.fullName}'s Showroom`,
                    location: mp.city || 'Kampala, Uganda',
                    phone: mp.phone || '+256 700 892 400',
                  })
                ),
                ...prev,
              ];
            });
          }
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener(SHOWROOMS_UPDATED_EVENT, reloadExternalProducts);
    return () => window.removeEventListener(SHOWROOMS_UPDATED_EVENT, reloadExternalProducts);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // ignore
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.account, JSON.stringify(currentAccount));
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [currentAccount, accounts]);

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const inspectionStages = useMemo(
    () =>
      BASE_PAGES.map((p, idx) => ({
        id: p.id,
        label:
          idx === 1
            ? activeProduct.category === 'Cars'
              ? 'Cockpit'
              : activeProduct.category === 'Laptops'
              ? 'Windows'
              : 'Phone OS'
            : idx === 2 && activeProduct.category === 'Cars'
            ? 'Upgrades'
            : p.label,
      })),
    [activeProduct.category]
  );

  // Show the animated hand edge-swipe guide briefly AFTER the showroom intro & iOS entrance complete
  useEffect(() => {
    if (marketplaceOpen || introStage !== 'done') return;
    const t = window.setTimeout(() => {
      setShowSwipeCoachmark(true);
    }, 650);
    return () => window.clearTimeout(t);
  }, [marketplaceOpen, introStage]);

  const dismissCoachmark = useCallback(() => {
    setShowSwipeCoachmark(false);
  }, []);

  const navigateToPage = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(BASE_PAGES.length - 1, nextIdx));
      if (clamped === pageIndex) return;
      const dir = clamped > pageIndex ? 1 : -1;
      startTransition(() => {
        setDirection(dir);
        setPageIndex(clamped);
        setShowSwipeCoachmark(false);
      });
      triggerPageSwitchFeedback(dir, clamped);
    },
    [pageIndex]
  );

  const handleStepNext = useCallback(() => {
    const nextIdx = (pageIndex + 1) % BASE_PAGES.length;
    startTransition(() => {
      setDirection(1);
      setPageIndex(nextIdx);
      setShowSwipeCoachmark(false);
    });
    triggerPageSwitchFeedback(1, nextIdx);
  }, [pageIndex]);

  const handleStepPrev = useCallback(() => {
    const prevIdx = (pageIndex - 1 + BASE_PAGES.length) % BASE_PAGES.length;
    startTransition(() => {
      setDirection(-1);
      setPageIndex(prevIdx);
      setShowSwipeCoachmark(false);
    });
    triggerPageSwitchFeedback(-1, prevIdx);
  }, [pageIndex]);

  const anyModalOpen =
    introStage !== 'done' ||
    marketplaceOpen ||
    masterDashboardOpen ||
    profileModalOpen ||
    fullscreen3D.open ||
    fullPhone.open ||
    cartOpen ||
    catalogOpen ||
    directionsOpen;

  // Telegram / iPhone style left & right edge swipe detector
  const handleViewportPointerDownCapture = (e: React.PointerEvent<HTMLElement>) => {
    if (anyModalOpen) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = viewportMainRef.current?.getBoundingClientRect();
    if (!rect) return;

    const offsetX = e.clientX - rect.left;
    const fromLeft = offsetX <= EDGE_ACTIVATION_PX;
    const fromRight = rect.width - offsetX <= EDGE_ACTIVATION_PX;

    if (!fromLeft && !fromRight) return;

    edgeGestureRef.current = {
      pointerId: e.pointerId,
      side: fromLeft ? 'left' : 'right',
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      lockedAxis: 'none',
      wasReady: false,
    };
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const g = edgeGestureRef.current;
      if (!g || g.pointerId !== e.pointerId) return;

      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const inwardDx = g.side === 'left' ? dx : -dx;

      if (g.lockedAxis === 'none') {
        if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx) * 1.15) {
          g.lockedAxis = 'vertical';
          edgeGestureRef.current = null;
          setEdgeSwipe(null);
          return;
        }
        if (inwardDx > 10 && Math.abs(dx) > Math.abs(dy)) {
          g.lockedAxis = 'horizontal';
          setShowSwipeCoachmark(false);
        } else if (inwardDx < -12) {
          edgeGestureRef.current = null;
          setEdgeSwipe(null);
          return;
        } else {
          return;
        }
      }

      if (g.lockedAxis !== 'horizontal') return;

      const rect = viewportMainRef.current?.getBoundingClientRect();
      const relY = rect ? e.clientY - rect.top : 240;
      const pullPx = Math.max(0, inwardDx);
      const canNavigate =
        g.side === 'left' ? pageIndex > 0 : pageIndex < BASE_PAGES.length - 1;
      const progress = Math.min(1.25, pullPx / EDGE_COMMIT_PX);
      const ready = canNavigate && pullPx >= EDGE_COMMIT_PX;

      if (ready && !g.wasReady) {
        g.wasReady = true;
        triggerDetentTick(g.side === 'left' ? pageIndex - 1 : pageIndex + 1);
      } else if (!ready && g.wasReady) {
        g.wasReady = false;
      }

      const targetIndex = g.side === 'left' ? pageIndex - 1 : pageIndex + 1;
      const targetLabel =
        canNavigate && inspectionStages[targetIndex]
          ? inspectionStages[targetIndex].label
          : undefined;

      setEdgeSwipe({
        side: g.side,
        pullPx,
        progress: Math.min(1, progress),
        y: relY,
        ready,
        canNavigate,
        targetLabel,
      });
    };

    const handlePointerEnd = (e: PointerEvent) => {
      const g = edgeGestureRef.current;
      if (!g || g.pointerId !== e.pointerId) return;

      const dx = e.clientX - g.startX;
      const inwardDx = g.side === 'left' ? dx : -dx;
      const dt = Math.max(1, performance.now() - g.startTime);
      const velocity = inwardDx / dt; // px/ms

      if (g.lockedAxis === 'horizontal') {
        const shouldCommit = inwardDx >= EDGE_COMMIT_PX || (inwardDx >= 28 && velocity >= 0.42);
        if (shouldCommit) {
          if (g.side === 'left' && pageIndex > 0) {
            navigateToPage(pageIndex - 1);
          } else if (g.side === 'right' && pageIndex < BASE_PAGES.length - 1) {
            navigateToPage(pageIndex + 1);
          }
        }
      }

      edgeGestureRef.current = null;
      setEdgeSwipe(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [pageIndex, inspectionStages, navigateToPage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen || pageIndex === 3) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') handleStepNext();
      else if (e.key === 'ArrowLeft') handleStepPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen, pageIndex, handleStepNext, handleStepPrev]);

  const togglePortraitFullApp = async () => {
    const next = !isPortraitFullApp;
    setIsPortraitFullApp(next);
    try {
      if (next && !document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Iframe environments may restrict native fullscreen
    }
    showToast(next ? 'Full-screen portrait app enabled' : 'Exited full-screen mode');
  };

  useEffect(() => {
    let wasNative = false;
    const onFsChange = () => {
      if (document.fullscreenElement) {
        wasNative = true;
      } else if (wasNative) {
        wasNative = false;
        setIsPortraitFullApp(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFavorite = () => {
    setFavorites((prev) => {
      const next = !prev[activeProduct.id];
      showToast(next ? `Saved ${activeProduct.name} to wishlist` : `Removed from wishlist`);
      return { ...prev, [activeProduct.id]: next };
    });
  };

  const handleAddToCart = (
    entries: Array<{ id: string; name: string; priceUgx: number; subtitle?: string }>
  ) => {
    setCart((prev) => {
      const next = [...prev];
      entries.forEach((entry) => {
        const existing = next.find((i) => i.id === entry.id);
        if (existing) existing.qty += 1;
        else next.push({ ...entry, qty: 1 });
      });
      return next;
    });
    setCartOpen(true);
    showToast(`Added ${entries.length > 1 ? `${entries.length} items` : entries[0].name} to bag`);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleContactAction = (channel: 'call' | 'whatsapp' | 'share') => {
    if (channel === 'call') {
      showToast(`Store Hotline: ${SELLER_INFO.phone}`);
    } else if (channel === 'whatsapp') {
      showToast(`WhatsApp chat ready with ${SELLER_INFO.name}`);
    } else {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
      showToast(`Copied ${SELLER_INFO.name} showroom link`);
    }
  };

  const handleSelectPlan = (planId: OptiSpacePlan['id']) => {
    const plan = OPTISPACE_PLANS.find((p) => p.id === planId);
    if (!profileReferenceMode) {
      setMarketplaceUserPlanId(planId);
      if (plan) showToast(`Activated ${plan.name} plan`);
      return;
    }
    setCurrentAccount((prev) => ({ ...prev, planId }));
    setAccounts((prev) => prev.map((a) => (a.id === currentAccount.id ? { ...a, planId } : a)));
    if (plan) showToast(`Activated ${plan.name} plan`);
  };

  const handleSignInNewAccount = (payload: { name: string; email: string; role: 'seller' | 'buyer' }) => {
    const created: UserAccount = {
      id: `acc-${Date.now()}`,
      name: payload.name,
      handle: `@${payload.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'user'}`,
      email: payload.email,
      role: payload.role,
      storeName: payload.role === 'seller' ? payload.name : 'Personal Buyer Account',
      location: 'Kampala, Uganda',
      planId: 'starter',
      verified: true,
    };
    setAccounts((prev) => [created, ...prev]);
    setCurrentAccount(created);
    showToast(`Signed in as ${created.name}`);
  };

  const marketplaceUserAccount = useMemo<UserAccount>(() => {
    const mp = readMarketplaceProfile();
    const handleBase = mp.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    return {
      id: 'acc-marketplace-user',
      name: mp.fullName,
      handle: `@${handleBase || 'beho_member'}`,
      email: mp.email,
      role: 'buyer',
      storeName: `${mp.fullName}'s Showroom`,
      location: mp.city || 'Kampala, Uganda',
      planId: marketplaceUserPlanId,
      verified: true,
      avatarUrl: imranAvatarImg,
    };
  }, [marketplaceProfileTick, marketplaceUserPlanId]);

  const displayedProfileAccount = profileReferenceMode ? currentAccount : marketplaceUserAccount;
  const displayedProfileAccounts = useMemo(
    () =>
      profileReferenceMode
        ? accounts
        : [marketplaceUserAccount, ...accounts.filter((a) => a.id !== 'acc-optitech')],
    [profileReferenceMode, accounts, marketplaceUserAccount]
  );
  const displayedMasterProducts = profileReferenceMode ? sellerProducts : marketplaceUserProducts;

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const profileInitials = displayedProfileAccount.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  // Merge OptiTech seller products, user-created showrooms, and flagship catalog items without duplicates
  const allShowroomProducts = useMemo(() => {
    const seen = new Set<string>();
    const combined: PhoneProduct[] = [];
    for (const item of [...sellerProducts, ...marketplaceUserProducts, ...PHONE_CATALOG]) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      combined.push(item);
    }
    return combined;
  }, [sellerProducts, marketplaceUserProducts]);

  const handleOpenMarketplace = useCallback(() => {
    window.scrollTo({ top: 0 });
    onBackToMarketplace();
  }, [onBackToMarketplace]);

  useEffect(() => {
    if (!launchOptions) return;
    if (launchOptions.openReferenceSellerProfile) {
      const optiTechAcc =
        accounts.find((a) => a.id === 'acc-optitech') ?? SAVED_ACCOUNTS[0];
      setCurrentAccount(optiTechAcc);
      setProfileReferenceMode(true);
      setReturnToMarketplaceOnProfileClose(true);
      setCanvasWarmupReady(true);
      setIntroStage('done');
      setMasterDashboardOpen(false);
      setProfileModalOpen(true);
      window.scrollTo({ top: 0 });
      return;
    }

    setProfileReferenceMode(false);
    setReturnToMarketplaceOnProfileClose(false);
    setMarketplaceProfileTick((t) => t + 1);

    if (launchOptions.productId) {
      let found =
        allShowroomProducts.find((p) => p.id === launchOptions.productId) ??
        PHONE_CATALOG.find((p) => p.id === launchOptions.productId);
      if (!found) {
        try {
          for (const key of [OPTITECH_PRODUCTS_STORAGE_KEY, MARKETPLACE_USER_PRODUCTS_STORAGE_KEY]) {
            const raw = localStorage.getItem(key);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              const hit = parsed.find((p: PhoneProduct) => p.id === launchOptions.productId);
              if (hit) {
                found = normalizeShowroomProduct(hit);
                break;
              }
            }
          }
        } catch {
          // ignore
        }
      }
      if (found) {
        setActiveProduct(normalizeShowroomProduct(found));
      }
    }

    setMasterDashboardOpen(false);
    setProfileModalOpen(false);
    setCanvasWarmupReady(false);
    setIntroStage('intro');
    setShowSwipeCoachmark(false);
    setPageIndex(0);
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchOptions]);

  useEffect(() => {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    document.documentElement.style.overflowY = '';
    document.body.style.overflowY = '';
  }, []);

  if (pageIndex === 3 && !masterDashboardOpen && !profileModalOpen) {
    return (
      <div className="min-h-screen w-full bg-[#f7f5f0] dark:bg-[#090b10] relative overflow-x-clip transition-colors duration-200">
        <Suspense fallback={<LazyScreenFallback />}>
          <AutomatedAgentPage
            context={{
              sellerId: SELLER_IDS.OPTITECH,
              sellerName: SELLER_INFO.name,
              productId: activeProduct.id,
              productName: activeProduct.name,
              productCategory: activeProduct.category,
              showroomContext: 'showroom_3d',
              initialMode: 'customer',
            }}
            isDark={theme === 'dark'}
            onBack={() => navigateToPage(2)}
            onStepPrev={() => navigateToPage(2)}
            onStepNext={() => navigateToPage(4)}
            onOpenProduct={(productId) => {
              const found = allShowroomProducts.find((p) => p.id === productId);
              if (found) {
                setActiveProduct(found);
                navigateToPage(0);
                showToast(`Loaded ${found.name} in 3D Showroom`);
              } else {
                navigateToPage(0);
              }
            }}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full bg-gradient-to-b from-[#eef3fc] via-[#e7eefb] to-[#dfe8f7] dark:from-[#04060e] dark:via-[#04060e] dark:to-[#04060e] flex flex-col items-center justify-center overflow-hidden relative transition-colors duration-200">
      {/* Sticky Google Maps Platform Demo Quota Banner (non-intrusive, z-50) */}
      {mapsQuotaExceeded && (
        <div className="w-full bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm shrink-0">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Lightweight Ambient Backdrop on Wide Screens (zero CSS blur filter cost) */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        style={{
          backgroundImage:
            theme === 'light'
              ? 'radial-gradient(ellipse 460px 280px at 26% 6%, rgba(79,70,229,0.12), transparent 72%), radial-gradient(ellipse 460px 280px at 74% 94%, rgba(56,189,248,0.13), transparent 72%)'
              : 'radial-gradient(ellipse 420px 260px at 30% 4%, rgba(79,70,229,0.14), transparent 70%), radial-gradient(ellipse 420px 260px at 72% 96%, rgba(37,99,235,0.13), transparent 70%)',
        }}
      />

      {/* Full-Fit App Viewport Container */}
      <div
        className={`relative z-10 w-full bg-gradient-to-b from-[#fcfdff] via-[#f5f8fe] to-[#edf2fb] dark:from-[#080c1c] dark:via-[#070b18] dark:to-[#050711] flex flex-col overflow-hidden transition-all duration-200 ${
          isPortraitFullApp
            ? 'sm:max-w-[440px] h-[100dvh] max-h-none rounded-none border-x border-slate-300/75 dark:border-white/10'
            : 'sm:max-w-[430px] h-full sm:h-[calc(100dvh-16px)] sm:max-h-[860px] sm:rounded-[32px] sm:border sm:border-slate-300/80 dark:sm:border-white/12 sm:shadow-[0_24px_70px_rgba(15,23,42,0.16)] dark:sm:shadow-[0_28px_80px_rgba(0,0,0,0.85)]'
        }`}
      >
        {/* Default Time & Battery Status Bar in Full-Screen Portrait App Mode */}
        {isPortraitFullApp && (
          <div className="shrink-0 h-7 px-5 flex items-center justify-between text-[11px] font-semibold text-slate-900 dark:text-white/95 bg-white/90 dark:bg-[#060916]/90 select-none">
            <span className="tabular-nums tracking-tight">9:41</span>
            <div className="flex items-center gap-1.5 text-slate-800 dark:text-white/90">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <BatteryFull className="w-4 h-4 fill-slate-800 dark:fill-white/90" />
            </div>
          </div>
        )}

        {masterDashboardOpen ? (
          /* ---------------- SELLER / USER MASTER CONTROL ROOM ---------------- */
          <main className="flex-1 min-h-0 relative overflow-hidden">
            <Suspense fallback={<LazyScreenFallback />}>
              <SellerMasterDashboard
                account={displayedProfileAccount}
                products={displayedMasterProducts}
                categories={categories}
                viewers={viewers}
                onBackToBuyerApp={() => {
                  setMasterDashboardOpen(false);
                  if (profileReferenceMode && returnToMarketplaceOnProfileClose) {
                    setProfileModalOpen(true);
                  }
                }}
                onOpenProfileModal={() => {
                  setMasterDashboardOpen(false);
                  setProfileModalOpen(true);
                }}
                onSelectProductForBuyerView={(prod) => {
                  setActiveProduct(prod);
                  setMasterDashboardOpen(false);
                  setProfileModalOpen(false);
                  setReturnToMarketplaceOnProfileClose(false);
                  setPageIndex(0);
                  showToast(`Viewing ${prod.name} in 3D Showroom`);
                }}
                onAddProduct={(prod) => {
                  const isOptiOwner =
                    profileReferenceMode ||
                    displayedProfileAccount.id === 'acc-optitech' ||
                    displayedProfileAccount.name.toLowerCase().includes('optitech');
                  const ownerName = isOptiOwner
                    ? SELLER_INFO.name
                    : displayedProfileAccount.storeName || displayedProfileAccount.name;
                  const ownerLocation = displayedProfileAccount.location || SELLER_INFO.address;
                  const ownerPhone = isOptiOwner ? SELLER_INFO.phone : '+256 700 892 400';
                  const confirmedProduct = normalizeShowroomProduct(
                    {
                      ...prod,
                      sellerName: ownerName,
                      sellerLocation: ownerLocation,
                      sellerPhone: ownerPhone,
                    },
                    {
                      name: ownerName,
                      location: ownerLocation,
                      phone: ownerPhone,
                    }
                  );
                  if (isOptiOwner) {
                    setSellerProducts((prev) => [
                      confirmedProduct,
                      ...prev.filter((p) => p.id !== confirmedProduct.id),
                    ]);
                  } else {
                    setMarketplaceUserProducts((prev) => [
                      confirmedProduct,
                      ...prev.filter((p) => p.id !== confirmedProduct.id),
                    ]);
                  }
                  upsertConfirmedShowroomFromProduct(confirmedProduct, {
                    name: ownerName,
                    handle: isOptiOwner ? '@optitech' : displayedProfileAccount.handle,
                    location: ownerLocation,
                    phone: ownerPhone,
                    avatar: displayedProfileAccount.avatarUrl,
                  });
                }}
                onAddCategory={(cat) =>
                  setCategories((prev) => (prev.includes(cat) ? prev : [...prev, cat]))
                }
                onSelectPlan={handleSelectPlan}
                onShowToast={showToast}
              />
            </Suspense>
          </main>
        ) : profileModalOpen ? (
          /* ---------------- FULL-PAGE ACCOUNT & STORE HUB ---------------- */
          <main className="flex-1 min-h-0 relative overflow-hidden">
            <Suspense fallback={<LazyScreenFallback />}>
              <ProfileAccountModal
                account={displayedProfileAccount}
                accounts={displayedProfileAccounts}
                preferences={preferences}
                theme={theme}
                onChangeTheme={(next) => {
                  setTheme(next);
                  showToast(
                    next === 'light'
                      ? 'Light Theme enabled — Ceramic & Ivory'
                      : 'Dark Theme enabled — Obsidian Night'
                  );
                }}
                onUpdatePreferences={(next) => {
                  setPreferences(next);
                  showToast('App settings updated');
                }}
                onSwitchAccount={(acc) => {
                  if (acc.id === 'acc-marketplace-user') {
                    setProfileReferenceMode(false);
                  } else {
                    setCurrentAccount(acc);
                  }
                  showToast(`Switched to ${acc.name}`);
                }}
                onSignInNewAccount={handleSignInNewAccount}
                onSelectPlan={handleSelectPlan}
                onOpenMasterDashboard={() => {
                  if (profileReferenceMode && currentAccount.role !== 'seller') {
                    const sellerAcc = accounts.find((a) => a.role === 'seller') ?? SAVED_ACCOUNTS[0];
                    setCurrentAccount(sellerAcc);
                  }
                  setProfileModalOpen(false);
                  setMasterDashboardOpen(true);
                }}
                onOpenAutomatedAgent={() => {
                  const targetSellerId = profileReferenceMode
                    ? SELLER_IDS.OPTITECH
                    : SELLER_IDS.CURRENT_USER;
                  const targetHash = buildInternalAgentHash({
                    sellerId: targetSellerId,
                    sellerName: displayedProfileAccount.storeName || displayedProfileAccount.name,
                    productId: !profileReferenceMode ? activeProduct.id : undefined,
                    productName: !profileReferenceMode ? activeProduct.name : undefined,
                    showroomContext: 'profile_seller',
                    initialMode: 'seller_manage',
                  });
                  setProfileModalOpen(false);
                  setMasterDashboardOpen(false);
                  setReturnToMarketplaceOnProfileClose(false);
                  onBackToMarketplace();
                  window.location.hash = targetHash;
                }}
                onClose={() => {
                  setProfileModalOpen(false);
                  if (returnToMarketplaceOnProfileClose) {
                    setReturnToMarketplaceOnProfileClose(false);
                    onBackToMarketplace();
                  }
                }}
              />
            </Suspense>
          </main>
        ) : (
          <>
            {/* Active Buyer App Page Content (Maximised Portrait Area with Edge-Swipe) */}
            <main
              ref={viewportMainRef}
              onPointerDownCapture={handleViewportPointerDownCapture}
              className="flex-1 min-h-0 relative overflow-hidden"
            >
              {/* Upper-Right Corner Profile Icon Action Button */}
              <button
                type="button"
                onClick={() => {
                  setMarketplaceProfileTick((t) => t + 1);
                  setProfileModalOpen(true);
                }}
                title={`${displayedProfileAccount.name} · Profile & Control Room`}
                aria-label="Open account profile and master control room"
                style={
                  introStage === 'done'
                    ? undefined
                    : ({
                        '--ios-x': '36px',
                        '--ios-y': '-36px',
                        '--ios-s': '0.76',
                        '--ios-d': '60ms',
                      } as React.CSSProperties)
                }
                className={`absolute ${
                  isPortraitFullApp ? 'top-1.5' : 'top-3'
                } right-3.5 z-30 w-8 h-8 rounded-full bg-gradient-to-br from-[#4f46e5] via-[#3b82f6] to-[#0ea5e9] p-[1.5px] shadow-[0_4px_14px_rgba(37,99,235,0.45)] hover:scale-105 active:scale-95 transition-transform ${
                  introStage === 'intro'
                    ? 'ios-spring-hidden'
                    : introStage === 'entering'
                    ? 'ios-spring-enter'
                    : ''
                }`}
              >
                {displayedProfileAccount.avatarUrl ? (
                  <img
                    src={displayedProfileAccount.avatarUrl}
                    alt={displayedProfileAccount.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover bg-white dark:bg-[#090e1f]"
                  />
                ) : (
                  <span className="w-full h-full rounded-full bg-white dark:bg-[#090e1f] flex items-center justify-center text-[10px] font-extrabold text-indigo-700 dark:text-white">
                    {profileInitials}
                  </span>
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 border-2 border-[#f8faff] dark:border-[#080c1c]" />
              </button>

              {/* Smooth live edge-swipe follow + overlapping native-style page transitions */}
              <div
                style={{
                  transform: edgeSwipe
                    ? `translate3d(${
                        (edgeSwipe.side === 'left' ? 1 : -1) *
                        Math.min(46, edgeSwipe.pullPx * (edgeSwipe.canNavigate ? 0.32 : 0.1))
                      }px, 0, 0)`
                    : 'translate3d(0, 0, 0)',
                  transition: edgeSwipe ? 'none' : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative w-full h-full"
              >
                <AnimatePresence initial={false} mode="wait" custom={direction}>
                  <motion.div
                    key={pageIndex}
                    custom={direction}
                    variants={pageVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                      opacity: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
                      scale: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                    }}
                    className={`absolute inset-0 w-full h-full ${
                      isPortraitFullApp ? 'pt-0.5' : 'pt-2'
                    }`}
                  >
                    {pageIndex === 0 && (
                      <Suspense fallback={<LazyScreenFallback />}>
                        <Screen1ScanView
                          product={activeProduct}
                          allProducts={allShowroomProducts}
                          isFavorite={Boolean(favorites[activeProduct.id])}
                          onToggleFavorite={handleToggleFavorite}
                          onOpenFullscreen3D={(ar) => setFullscreen3D({ open: true, ar: Boolean(ar) })}
                          onOpenCatalog={() => setCatalogOpen(true)}
                          onSelectProduct={(prod) => {
                            setActiveProduct(prod);
                            showToast(`Loaded ${prod.name} in 3D Showroom`);
                          }}
                          onOpenSellerProfile={() => navigateToPage(4)}
                          onOpenMarketplace={handleOpenMarketplace}
                          onPrefetchMarketplace={prefetchMarketplace}
                          isPortraitFullApp={isPortraitFullApp}
                          onTogglePortraitFullApp={togglePortraitFullApp}
                          paused={
                            introStage !== 'done' ||
                            fullscreen3D.open ||
                            fullPhone.open ||
                            masterDashboardOpen ||
                            profileModalOpen
                          }
                          entranceState={
                            introStage === 'intro'
                              ? 'hidden'
                              : introStage === 'entering'
                              ? 'entering'
                              : 'settled'
                          }
                          deferCanvasMount={!canvasWarmupReady}
                        />
                      </Suspense>
                    )}

                    {pageIndex === 1 && (
                      <Suspense fallback={<LazyScreenFallback />}>
                        <Screen2RealExperience
                          product={activeProduct}
                          onOpenFullPhone={(app) => setFullPhone({ open: true, app: app || 'home' })}
                          onJumpToCustomize={() => navigateToPage(2)}
                          onBackToScan={() => navigateToPage(0)}
                        />
                      </Suspense>
                    )}

                    {pageIndex === 2 && (
                      <Suspense fallback={<LazyScreenFallback />}>
                        <Screen3Customize
                          product={activeProduct}
                          onAddToCart={handleAddToCart}
                          onBackToExperience={() => navigateToPage(1)}
                          paused={fullscreen3D.open || fullPhone.open || masterDashboardOpen}
                        />
                      </Suspense>
                    )}

                    {pageIndex === 4 && (
                      <Suspense fallback={<LazyScreenFallback />}>
                        <Screen4SellerInfo
                          product={activeProduct}
                          onOpenDirections={() => setDirectionsOpen(true)}
                          onOpenCatalog={() => setCatalogOpen(true)}
                          onContactAction={handleContactAction}
                          onBackToCustomize={() => navigateToPage(3)}
                          onOpenVoiceAgent={() => navigateToPage(3)}
                        />
                      </Suspense>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Dedicated Telegram/iPhone extreme-edge swipe gutters (keep top header clear & prevent 3D orbit conflict) */}
              {!anyModalOpen && (
                <>
                  <div
                    aria-hidden="true"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      handleViewportPointerDownCapture(e);
                    }}
                    style={{ touchAction: 'pan-y' }}
                    className="absolute left-0 top-14 bottom-2 w-5 z-20"
                  />
                  <div
                    aria-hidden="true"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      handleViewportPointerDownCapture(e);
                    }}
                    style={{ touchAction: 'pan-y' }}
                    className="absolute right-0 top-14 bottom-2 w-5 z-20"
                  />
                </>
              )}

              {/* Telegram / iPhone curved elastic edge-swipe indicator */}
              <EdgeSwipeOverlay
                swipe={edgeSwipe}
                canGoPrev={pageIndex > 0}
                canGoNext={pageIndex < BASE_PAGES.length - 1}
              />

              {/* Animated hand onboarding guide shown on app open */}
              <EdgeSwipeCoachmark
                visible={showSwipeCoachmark && !anyModalOpen}
                onDismiss={dismissCoachmark}
              />

              {/* Floating Bag Chip when items exist */}
              {totalCartCount > 0 && (
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  aria-label="Open shopping bag"
                  className="absolute top-3 right-[88px] z-30 h-8 px-2.5 rounded-full bg-[#f4c84a] text-slate-950 text-[11px] font-bold flex items-center gap-1 shadow-lg hover:brightness-105 transition-all tabular-nums"
                >
                  <ShoppingCart className="w-3 h-3" />
                  <span>{totalCartCount}</span>
                </button>
              )}
            </main>

            {/* Constant High-End Rectangular WhatsApp Action Bar (Pinned Directly Above Radar on Page 5) */}
            {pageIndex === 4 && (
              <div className="shrink-0 px-3.5 pt-2 pb-1.5 bg-gradient-to-t from-[#eef3fc]/95 via-[#eef3fc]/85 to-transparent dark:from-[#04060e]/95 dark:via-[#04060e]/85">
                <a
                  href={`https://wa.me/${SELLER_INFO.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                    `Hello ${SELLER_INFO.name}, I just finished inspecting the ${activeProduct.name} on beho 3D Showroom and would like to continue our talk.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    triggerDetentTick();
                    showToast(`Continuing talk with ${SELLER_INFO.name} on WhatsApp`);
                  }}
                  aria-label={`Continue talk with ${SELLER_INFO.name} on WhatsApp`}
                  className="group w-full h-12 px-4 rounded-xl bg-gradient-to-r from-[#128C7E] via-[#1ea853] to-[#25D366] hover:brightness-105 active:scale-[0.985] text-white border border-emerald-300/35 ring-1 ring-inset ring-white/20 shadow-[0_12px_28px_-8px_rgba(22,163,74,0.52)] transition-all duration-150 flex items-center justify-between gap-3 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-white/18 flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-4 h-4 fill-current text-white"
                        aria-hidden="true"
                      >
                        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.88 11.88 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.91-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                      </svg>
                    </span>
                    <span className="text-[14px] font-bold tracking-tight text-white">
                      Continue Talk
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-white/90 shrink-0">
                    <span>WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </a>
              </div>
            )}

            {/* Ultra-Slim Colourless Dark-Grey iPhone Light-Trailer Radar Inspection Stick */}
            <div
              style={
                introStage === 'done'
                  ? undefined
                  : ({
                      '--ios-x': '0px',
                      '--ios-y': '34px',
                      '--ios-s': '0.94',
                      '--ios-d': '190ms',
                    } as React.CSSProperties)
              }
              className={`shrink-0 ${
                introStage === 'intro'
                  ? 'ios-spring-hidden'
                  : introStage === 'entering'
                  ? 'ios-spring-enter'
                  : ''
              }`}
            >
              <InspectionRadarBar
                stages={inspectionStages}
                pageIndex={pageIndex}
                liveSwipeOffset={
                  edgeSwipe && edgeSwipe.canNavigate
                    ? (edgeSwipe.side === 'right' ? 1 : -1) * edgeSwipe.progress
                    : 0
                }
                isPortraitFullApp={isPortraitFullApp}
                onSelectPage={navigateToPage}
                onStepPrev={handleStepPrev}
                onStepNext={handleStepNext}
                onTogglePortraitFullApp={togglePortraitFullApp}
                onUserInteract={dismissCoachmark}
              />
            </div>
          </>
        )}

        {/* 10-Second Lightweight Choreographed Launch Intro + Seller Inspection Handoff */}
        {introStage === 'intro' && (
          <LaunchIntroOverlay
            sellerName={
              currentAccount.role === 'seller' && currentAccount.storeName
                ? currentAccount.storeName
                : SELLER_INFO.name
            }
            sellerTagline={SELLER_INFO.tagline}
            sellerAddress={SELLER_INFO.address}
            sellerRating={SELLER_INFO.rating}
            sellerReviewCount={SELLER_INFO.reviewCount}
            onWarmupReady={() => setCanvasWarmupReady(true)}
            onComplete={handleIntroComplete}
          />
        )}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/95 dark:bg-slate-900/95 border border-indigo-400/40 text-xs font-medium text-white shadow-2xl pointer-events-none">
          {toastMessage}
        </div>
      )}

      {/* Lazy-Loaded Interactive Modals & Drawers */}
      <Suspense fallback={null}>
        {fullscreen3D.open && (
          <Fullscreen3DModal
            product={activeProduct}
            initialAr={fullscreen3D.ar}
            onClose={() => setFullscreen3D({ open: false, ar: false })}
            onAddPhoneToCart={() => {
              setFullscreen3D({ open: false, ar: false });
              handleAddToCart([
                {
                  id: activeProduct.id,
                  name: activeProduct.name,
                  subtitle: `${activeProduct.storage} | ${activeProduct.ram}`,
                  priceUgx: activeProduct.priceUgx,
                },
              ]);
            }}
            onAddItemsToCart={(items) => handleAddToCart(items)}
            onOpenFullOS={(app) => {
              setFullPhone({ open: true, app: app || 'home' });
            }}
            onOpenDirections={() => setDirectionsOpen(true)}
            onOpenCatalog={() => setCatalogOpen(true)}
            onContactAction={handleContactAction}
          />
        )}

        {fullPhone.open && (
          <FullPhoneModal
            product={activeProduct}
            initialApp={fullPhone.app}
            onClose={() => setFullPhone({ open: false, app: 'home' })}
          />
        )}

        {cartOpen && (
          <CartDrawer
            items={cart}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemoveCartItem}
            onClearCart={() => setCart([])}
            onClose={() => setCartOpen(false)}
          />
        )}

        {catalogOpen && (
          <CatalogModal
            activeProductId={activeProduct.id}
            products={allShowroomProducts}
            onSelectProduct={(phone) => {
              setActiveProduct(phone);
              showToast(`Loaded ${phone.name} in 3D Showroom`);
            }}
            onAddPhoneToCart={(phone) => {
              setCatalogOpen(false);
              handleAddToCart([
                {
                  id: phone.id,
                  name: phone.name,
                  subtitle: `${phone.storage} | ${phone.ram}`,
                  priceUgx: phone.priceUgx,
                },
              ]);
            }}
            onClose={() => setCatalogOpen(false)}
          />
        )}

        {directionsOpen && <DirectionsModal onClose={() => setDirectionsOpen(false)} />}
      </Suspense>
    </div>
  );
}
