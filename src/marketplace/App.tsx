import React, { useState, useEffect, Suspense, useCallback, useMemo, useRef } from 'react';
import { behoServerFetch } from '../components/BehoBrand';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { HeroSection } from './components/HeroSection';
import { FeatureCards } from './components/FeatureCards';
import { CategorySection } from './components/CategorySection';
import { FeaturedProducts } from './components/FeaturedProducts';
import { StatsFooter } from './components/StatsFooter';
import { MobileDrawer, MobileBottomNav } from './components/MobileNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { CartItem } from './components/CartDrawer';
import type { AiSearchResponseState } from './components/MarketplaceSearchPanel';
import { Product, FEATURED_PRODUCTS } from './data/mockData';
import {
  getUnifiedMarketplaceCatalog,
  searchMarketplaceLocally,
} from './data/searchCatalog';
import {
  getSectorProductDetailById,
  resolveAutomotiveVehicleId,
} from './data/productDetailCatalog';
import { getVehicleById } from './data/automotiveData';
import { useUserListingsVersion } from './data/userListingsStore';
import type { CanonicalPublicSeller } from './data/sellerRegistry';
import type { SellerProfilePayload } from './components/SellerProfilePage';
import { buildSellerSeoPageMeta } from '../seo/sellerSeoMeta';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useAppTheme } from '../utils/theme';
import { BehoPageLoader } from '../components/BehoBrand';
import {
  applyClientSeoMeta,
  BEHO_ROUTE_CHANGE_EVENT,
  DEFAULT_HOME_META,
  isPrivateHash,
  isUserLocalListingId,
  navigateToPath,
  normalizePublicProductId,
  parsePublicPathname,
  resolveCategoryByName,
  resolveInteractive3DShowroomId,
  SITE_ORIGIN,
} from '../utils/seoRouting';
import {
  buildInternalAgentHash,
  parseAgentHash,
  type AgentNavigationContext,
} from './agent/agentConfig';

// Code-split heavyweight sub-pages, 3D viewers & modals off the initial startup path
const MarketplaceSearchPanel = lazyWithRetry(() =>
  import('./components/MarketplaceSearchPanel').then((m) => ({ default: m.MarketplaceSearchPanel }))
);
const Modal3DViewer = lazyWithRetry(() =>
  import('./components/Modal3DViewer').then((m) => ({ default: m.Modal3DViewer }))
);
const CartDrawer = lazyWithRetry(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const VideoModal = lazyWithRetry(() =>
  import('./components/InfoModals').then((m) => ({ default: m.VideoModal }))
);
const TrackingModal = lazyWithRetry(() =>
  import('./components/InfoModals').then((m) => ({ default: m.TrackingModal }))
);
const PaymentMethodsModal = lazyWithRetry(() =>
  import('./components/InfoModals').then((m) => ({ default: m.PaymentMethodsModal }))
);
const SellerModal = lazyWithRetry(() =>
  import('./components/InfoModals').then((m) => ({ default: m.SellerModal }))
);
const MarketplaceProfilePage = lazyWithRetry(() =>
  import('./components/MarketplaceProfilePage').then((m) => ({ default: m.MarketplaceProfilePage }))
);
const AutomotivePage = lazyWithRetry(() =>
  import('./components/AutomotivePage').then((m) => ({ default: m.AutomotivePage }))
);
const AutomotiveDetailPage = lazyWithRetry(() =>
  import('./components/AutomotiveDetailPage').then((m) => ({ default: m.AutomotiveDetailPage }))
);
const ProductDetailPage = lazyWithRetry(() =>
  import('./components/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ElectronicsPage = lazyWithRetry(() =>
  import('./components/ElectronicsPage').then((m) => ({ default: m.ElectronicsPage }))
);
const HomeLivingPage = lazyWithRetry(() =>
  import('./components/HomeLivingPage').then((m) => ({ default: m.HomeLivingPage }))
);
const FashionPage = lazyWithRetry(() =>
  import('./components/FashionPage').then((m) => ({ default: m.FashionPage }))
);
const RealEstatePage = lazyWithRetry(() =>
  import('./components/RealEstatePage').then((m) => ({ default: m.RealEstatePage }))
);
const LuxuryMessengerPage = lazyWithRetry(() =>
  import('./components/LuxuryMessengerPage').then((m) => ({ default: m.LuxuryMessengerPage }))
);
const AddListingPage = lazyWithRetry(() =>
  import('./components/AddListingPage').then((m) => ({ default: m.AddListingPage }))
);
const SellerProfilePage = lazyWithRetry(() =>
  import('./components/SellerProfilePage').then((m) => ({ default: m.SellerProfilePage }))
);
const ExplorePage = lazyWithRetry(() =>
  import('./components/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const ShowroomHubPage = lazyWithRetry(() =>
  import('./components/ShowroomHubPage').then((m) => ({ default: m.ShowroomHubPage }))
);
const AutomatedAgentPage = lazyWithRetry(() =>
  import('./components/AutomatedAgentPage').then((m) => ({ default: m.AutomatedAgentPage }))
);

const PageLoader: React.FC = () => (
  <BehoPageLoader label="Loading beho…" />
);

export interface ShowroomLaunchOptions {
  productId?: string;
  openReferenceSellerProfile?: boolean;
}

interface MarketplaceAppProps {
  onOpen3DShowroom?: (options?: ShowroomLaunchOptions) => void;
}

export default function App({ onOpen3DShowroom }: MarketplaceAppProps = {}) {
  // Navigation & UI state
  const [activeTab, setActiveTab] = useState<string>('Home');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [detailReturnCategory, setDetailReturnCategory] = useState<string | null>(null);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Live user listings version for reactive search & catalog updates
  const userListingsVersion = useUserListingsVersion();

  // Luxury Messenger, Profile, Explore, Add Listing, 3D Showroom Hub & Seller Profile state
  const [isMessengerOpen, setIsMessengerOpen] = useState(false);
  const [isMessengerInActiveThread, setIsMessengerInActiveThread] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isAddListingOpen, setIsAddListingOpen] = useState(false);
  const { theme } = useAppTheme();
  const [isShowroomHubOpen, setIsShowroomHubOpen] = useState(false);
  const [activePublicShowroomId, setActivePublicShowroomId] = useState<string | null>(null);
  const [activePublicShowroomMeta, setActivePublicShowroomMeta] = useState<{
    id: string;
    title: string;
    category: string;
    priceLabel: string;
    location: string;
    description: string;
  } | null>(null);
  const [notFoundRoute, setNotFoundRoute] = useState<{
    pathname: string;
    entityType: 'category' | 'product' | 'vehicle' | 'showroom' | 'seller' | 'page';
  } | null>(null);
  const [automatedAgentContext, setAutomatedAgentContext] =
    useState<AgentNavigationContext | null>(null);
  const [activeSellerProfile, setActiveSellerProfile] = useState<SellerProfilePayload | null>(null);
  const [activeCanonicalSeller, setActiveCanonicalSeller] = useState<CanonicalPublicSeller | null>(null);
  const sellerEntryFromInAppRef = useRef(false);
  const [messengerVehicleId, setMessengerVehicleId] = useState<string | null>(null);
  const [messengerSellerId, setMessengerSellerId] = useState<string | null>(null);

  const buildSellerPayloadFromCanonical = useCallback(
    (canonical: CanonicalPublicSeller): SellerProfilePayload => ({
      name: canonical.displayName,
      tier: canonical.tier,
      location: canonical.fullAddress || canonical.location,
      phone: canonical.phone || '+256 700 412 890',
      rating: canonical.rating,
      reviewsCount: canonical.reviewsCount,
      responseTime: canonical.responseTime,
      verified: canonical.verified,
      sector: canonical.primarySector,
      canonicalSellerId: canonical.id,
      canonicalSlug: canonical.slug,
    }),
    []
  );

  // Unified Category + AI Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isAiSearchActive, setIsAiSearchActive] = useState(false);
  const [aiSearchState, setAiSearchState] = useState<AiSearchResponseState>({
    loading: false,
    error: null,
    aiSummary: '',
    matchedCategory: 'All',
    recommendedItems: [],
    followUpSuggestions: [],
  });

  // Unified native History API + legacy hash routing for clean SEO URLs,
  // page refreshes, browser Back/Forward, and full backwards compatibility.
  useEffect(() => {
    let lookupSeq = 0;

    const resetOverlayViews = () => {
      setAutomatedAgentContext(null);
      setIsShowroomHubOpen(false);
      setActivePublicShowroomId(null);
      setActivePublicShowroomMeta(null);
      setNotFoundRoute(null);
      setIsProfileOpen(false);
      setIsExploreOpen(false);
      setIsAddListingOpen(false);
      setIsMessengerOpen(false);
      setIsMessengerInActiveThread(false);
      setActiveSellerProfile(null);
      setActiveCanonicalSeller(null);
      setSelectedProductId(null);
      setSelectedVehicleId(null);
      setSelectedCategory(null);
    };

    const syncRouteFromLocation = () => {
      lookupSeq += 1;
      const currentSeq = lookupSeq;
      const hash = window.location.hash;
      const parsedAgent = parseAgentHash(hash);

      // 1. Private & legacy hash routes (always preserved for backwards compatibility)
      if (parsedAgent) {
        resetOverlayViews();
        setAutomatedAgentContext(parsedAgent);
        return;
      }
      if (hash === '#showroom-hub') {
        resetOverlayViews();
        setIsShowroomHubOpen(true);
        return;
      }
      if (hash === '#explore') {
        resetOverlayViews();
        setIsExploreOpen(true);
        return;
      }
      if (hash === '#sell') {
        resetOverlayViews();
        setIsAddListingOpen(true);
        return;
      }
      if (hash === '#profile') {
        resetOverlayViews();
        setIsProfileOpen(true);
        return;
      }
      if (hash.startsWith('#chat/')) {
        resetOverlayViews();
        const parts = hash.replace('#chat/', '').split('/');
        setMessengerSellerId(parts[0] ? decodeURIComponent(parts[0]) : null);
        setMessengerVehicleId(parts[1] ? decodeURIComponent(parts[1]) : null);
        setIsMessengerOpen(true);
        return;
      }
      if (hash === '#messenger') {
        resetOverlayViews();
        setMessengerSellerId(null);
        setMessengerVehicleId(null);
        setIsMessengerOpen(true);
        return;
      }
      if (hash.startsWith('#vehicle/')) {
        resetOverlayViews();
        const vId = decodeURIComponent(hash.replace('#vehicle/', ''));
        setSelectedVehicleId(vId);
        setSelectedCategory('Automotive');
        return;
      }
      if (hash.startsWith('#product/')) {
        resetOverlayViews();
        const pId = decodeURIComponent(hash.replace('#product/', ''));
        const resolvedVeh = resolveAutomotiveVehicleId(pId);
        if (resolvedVeh) {
          setSelectedVehicleId(resolvedVeh);
          setSelectedCategory('Automotive');
        } else {
          setSelectedProductId(pId);
        }
        return;
      }
      if (hash === '#automotive') {
        resetOverlayViews();
        setSelectedCategory('Automotive');
        return;
      }
      if (hash === '#home') {
        resetOverlayViews();
        setActiveTab('Home');
        if (window.location.pathname !== '/' || window.location.hash) {
          navigateToPath('/', { replace: true, silent: true });
        }
        return;
      }

      // 2. Clean History API path routes
      const parsed = parsePublicPathname(window.location.pathname);

      if (parsed.kind === 'home') {
        resetOverlayViews();
        setActiveTab('Home');
        return;
      }

      if (parsed.kind === 'explore') {
        resetOverlayViews();
        setIsExploreOpen(true);
        return;
      }

      if (parsed.kind === 'showrooms') {
        resetOverlayViews();
        setIsShowroomHubOpen(true);
        return;
      }

      if (parsed.kind === 'category') {
        resetOverlayViews();
        if (parsed.isAlias) {
          navigateToPath(`/category/${parsed.slug}`, { replace: true, silent: true });
        }
        setSelectedCategory(parsed.category.name);
        return;
      }

      if (parsed.kind === 'vehicle') {
        resetOverlayViews();
        if (isUserLocalListingId(parsed.id)) {
          setNotFoundRoute({ pathname: window.location.pathname, entityType: 'vehicle' });
          return;
        }
        setSelectedVehicleId(parsed.id);
        setSelectedCategory('Automotive');
        return;
      }

      if (parsed.kind === 'product') {
        resetOverlayViews();
        if (isUserLocalListingId(parsed.id)) {
          setNotFoundRoute({ pathname: window.location.pathname, entityType: 'product' });
          return;
        }
        const resolvedVeh = resolveAutomotiveVehicleId(parsed.id);
        if (resolvedVeh && !isUserLocalListingId(resolvedVeh)) {
          navigateToPath(`/vehicle/${encodeURIComponent(resolvedVeh)}`, {
            replace: true,
            silent: true,
          });
          setSelectedVehicleId(resolvedVeh);
          setSelectedCategory('Automotive');
          return;
        }
        if (parsed.rawId !== parsed.id) {
          navigateToPath(`/product/${encodeURIComponent(parsed.id)}`, {
            replace: true,
            silent: true,
          });
        }
        setSelectedProductId(parsed.id);
        return;
      }

      if (parsed.kind === 'showroom') {
        resetOverlayViews();
        // Interactive 3D studio showrooms are mounted by top-level src/App.tsx
        if (resolveInteractive3DShowroomId(parsed.id)) {
          setIsShowroomHubOpen(true);
          return;
        }
        // Lazily verify against genuine public curated showrooms without bloating homepage bundle
        import('./data/luxuryForYouCatalog')
          .then(({ LUXURY_FOR_YOU_SHOWROOMS }) => {
            if (currentSeq !== lookupSeq) return;
            const match = LUXURY_FOR_YOU_SHOWROOMS.find((item) => item.id === parsed.id);
            if (match) {
              setIsShowroomHubOpen(true);
              setActivePublicShowroomId(match.id);
              setActivePublicShowroomMeta({
                id: match.id,
                title: match.title,
                category: match.category,
                priceLabel: match.priceLabel,
                location: match.location,
                description: match.subtitle,
              });
            } else {
              setNotFoundRoute({ pathname: window.location.pathname, entityType: 'showroom' });
            }
          })
          .catch(() => {
            if (currentSeq !== lookupSeq) return;
            setNotFoundRoute({ pathname: window.location.pathname, entityType: 'showroom' });
          });
        return;
      }

      if (parsed.kind === 'seller') {
        resetOverlayViews();
        import('./data/sellerRegistry')
          .then(({ resolvePublicSellerBySlug }) => {
            if (currentSeq !== lookupSeq) return;
            const canonical = resolvePublicSellerBySlug(parsed.slug);
            if (canonical) {
              const canonicalPath = `/seller/${encodeURIComponent(canonical.slug)}`;
              if (window.location.pathname !== canonicalPath) {
                navigateToPath(canonicalPath, { replace: true, silent: true });
              }
              setActiveCanonicalSeller(canonical);
              setActiveSellerProfile(buildSellerPayloadFromCanonical(canonical));
            } else {
              setNotFoundRoute({ pathname: window.location.pathname, entityType: 'seller' });
            }
          })
          .catch(() => {
            if (currentSeq !== lookupSeq) return;
            setNotFoundRoute({ pathname: window.location.pathname, entityType: 'seller' });
          });
        return;
      }

      if (
        parsed.kind === 'login' ||
        parsed.kind === 'admin' ||
        parsed.kind === 'technical' ||
        parsed.kind === 'quality'
      ) {
        return;
      }

      // Unknown path — render clean 404 recovery view instead of misleading homepage
      resetOverlayViews();
      setNotFoundRoute({
        pathname: parsed.pathname,
        entityType: parsed.entityType,
      });
    };

    syncRouteFromLocation();
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    window.addEventListener(BEHO_ROUTE_CHANGE_EVENT, syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
      window.removeEventListener(BEHO_ROUTE_CHANGE_EVENT, syncRouteFromLocation);
    };
  }, []);

  // Scroll instantly to top when switching top-level views
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [
    selectedCategory,
    selectedVehicleId,
    selectedProductId,
    isMessengerOpen,
    isProfileOpen,
    isExploreOpen,
    isAddListingOpen,
    isShowroomHubOpen,
    activePublicShowroomId,
    notFoundRoute,
    automatedAgentContext,
    activeSellerProfile,
  ]);

  // Apply unique route-specific <title>, <meta name="description">, <link rel="canonical">,
  // and robots directives so deep pages never inherit the homepage canonical URL.
  useEffect(() => {
    const hash = window.location.hash;

    if (notFoundRoute) {
      const label =
        notFoundRoute.entityType === 'product'
          ? 'Product Not Found'
          : notFoundRoute.entityType === 'vehicle'
          ? 'Vehicle Not Found'
          : notFoundRoute.entityType === 'category'
          ? 'Category Not Found'
          : notFoundRoute.entityType === 'showroom'
          ? 'Showroom Not Found'
          : notFoundRoute.entityType === 'seller'
          ? 'Seller Not Found'
          : 'Page Not Found';
      applyClientSeoMeta({
        title: `${label} (404) | BEHO Global`,
        description:
          'The requested BEHO Global page could not be found. Browse verified products, categories, and interactive 3D showrooms on BEHO Global.',
        robots: 'noindex, nofollow',
      });
      return;
    }

    if (activeSellerProfile) {
      if (activeCanonicalSeller) {
        const sellerSeo = buildSellerSeoPageMeta(activeCanonicalSeller);
        applyClientSeoMeta({
          title: sellerSeo.title,
          description: sellerSeo.description,
          canonical: sellerSeo.canonical || undefined,
          robots: sellerSeo.robots,
          ogType: sellerSeo.ogType,
          image: sellerSeo.image,
        });
      } else {
        // Browser-local / non-registry seller profile — never indexable
        applyClientSeoMeta({
          title: `${activeSellerProfile.name} | BEHO Global`,
          description: DEFAULT_HOME_META.description,
          robots: 'noindex, nofollow',
        });
      }
      return;
    }

    if (
      automatedAgentContext ||
      isProfileOpen ||
      isAddListingOpen ||
      isMessengerOpen ||
      isPrivateHash(hash)
    ) {
      const title = isProfileOpen
        ? 'Account & Profile | BEHO Global'
        : isAddListingOpen
        ? 'Create Listing | BEHO Global'
        : isMessengerOpen
        ? 'Messages | BEHO Global'
        : 'Automated Concierge | BEHO Global';
      applyClientSeoMeta({
        title,
        description: DEFAULT_HOME_META.description,
        robots: 'noindex, nofollow',
      });
      return;
    }

    if (selectedVehicleId) {
      const vehicle = getVehicleById(selectedVehicleId);
      const isPrivateUserVehicle = isUserLocalListingId(selectedVehicleId);
      if (vehicle && !isPrivateUserVehicle) {
        applyClientSeoMeta({
          title: `${vehicle.title} — ${vehicle.category} | BEHO Global`,
          description: `${vehicle.title} (${vehicle.price}) · ${vehicle.category} from ${vehicle.seller.name}. ${vehicle.description}`.slice(
            0,
            158
          ),
          canonical: `${SITE_ORIGIN}/vehicle/${encodeURIComponent(vehicle.id)}`,
          robots: 'index, follow',
          ogType: 'product',
        });
      } else {
        applyClientSeoMeta({
          title: vehicle ? `${vehicle.title} | BEHO Global` : 'Vehicle Not Found (404) | BEHO Global',
          description: vehicle
            ? vehicle.description
            : 'The requested vehicle could not be found on BEHO Global.',
          robots: 'noindex, nofollow',
        });
      }
      return;
    }

    if (selectedProductId) {
      const cleanId = normalizePublicProductId(selectedProductId);
      const product = getSectorProductDetailById(cleanId);
      const isPrivateUserProduct = isUserLocalListingId(cleanId);
      if (product && !isPrivateUserProduct) {
        applyClientSeoMeta({
          title: `${product.title} — ${product.sector} | BEHO Global`,
          description: `${product.title} (${product.price}) by ${product.brand} in ${product.sector}. ${product.description || product.subtitle}`.slice(
            0,
            158
          ),
          canonical: `${SITE_ORIGIN}/product/${encodeURIComponent(product.id)}`,
          robots: 'index, follow',
          ogType: 'product',
        });
      } else {
        applyClientSeoMeta({
          title: product ? `${product.title} | BEHO Global` : 'Product Not Found (404) | BEHO Global',
          description: product
            ? product.description || product.subtitle
            : 'The requested product could not be found on BEHO Global.',
          robots: 'noindex, nofollow',
        });
      }
      return;
    }

    if (isShowroomHubOpen) {
      if (activePublicShowroomId && activePublicShowroomMeta) {
        applyClientSeoMeta({
          title: `${activePublicShowroomMeta.title} — ${activePublicShowroomMeta.category} 3D Showroom | BEHO Global`,
          description: `${activePublicShowroomMeta.title} (${activePublicShowroomMeta.priceLabel}) · ${activePublicShowroomMeta.category} in ${activePublicShowroomMeta.location}. ${activePublicShowroomMeta.description}`.slice(
            0,
            158
          ),
          canonical: `${SITE_ORIGIN}/showroom/${encodeURIComponent(activePublicShowroomMeta.id)}`,
          robots: 'index, follow',
          ogType: 'website',
        });
      } else {
        applyClientSeoMeta({
          title: '3D Showrooms — Immersive Virtual Inspection & Luxury Spaces | BEHO Global',
          description:
            'Step inside interactive 3D showrooms for flagship smartphones, laptops, vehicles, luxury real estate, hotels, and curated interiors on BEHO Global.',
          canonical: `${SITE_ORIGIN}/showrooms`,
          robots: 'index, follow',
          ogType: 'website',
        });
      }
      return;
    }

    if (isExploreOpen) {
      applyClientSeoMeta({
        title: 'Explore Marketplace — Trending Products & Luxury Collections | BEHO Global',
        description:
          'Explore trending verified electronics, luxury automotive, real estate, bespoke interiors, and flagship brands on BEHO Global.',
        canonical: `${SITE_ORIGIN}/explore`,
        robots: 'index, follow',
        ogType: 'website',
      });
      return;
    }

    if (selectedCategory) {
      const catDef = resolveCategoryByName(selectedCategory);
      if (catDef) {
        applyClientSeoMeta({
          title: catDef.title,
          description: catDef.description,
          canonical: `${SITE_ORIGIN}/category/${catDef.slug}`,
          robots: 'index, follow',
          ogType: 'website',
        });
        return;
      }
    }

    applyClientSeoMeta(DEFAULT_HOME_META);
  }, [
    notFoundRoute,
    activeSellerProfile,
    activeCanonicalSeller,
    automatedAgentContext,
    isProfileOpen,
    isAddListingOpen,
    isMessengerOpen,
    selectedVehicleId,
    selectedProductId,
    isShowroomHubOpen,
    activePublicShowroomId,
    activePublicShowroomMeta,
    isExploreOpen,
    selectedCategory,
  ]);

  const handleGoHome = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
    setActivePublicShowroomId(null);
    setActivePublicShowroomMeta(null);
    setNotFoundRoute(null);
    setIsProfileOpen(false);
    setIsExploreOpen(false);
    setIsAddListingOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setSelectedVehicleId(null);
    setSelectedProductId(null);
    setDetailReturnCategory(null);
    setSelectedCategory(null);
    setActiveTab('Home');
    setIsMobileDrawerOpen(false);
    navigateToPath('/', { silent: true });
  }, []);

  const handleOpenAutomatedAgent = useCallback((ctx: AgentNavigationContext) => {
    setIsShowroomHubOpen(false);
    setActivePublicShowroomId(null);
    setActivePublicShowroomMeta(null);
    setNotFoundRoute(null);
    setIsProfileOpen(false);
    setIsExploreOpen(false);
    setIsAddListingOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setAutomatedAgentContext(ctx);
    navigateToPath('/', { hash: buildInternalAgentHash(ctx), silent: true });
  }, []);

  const handleOpenShowroomHub = useCallback(() => {
    setAutomatedAgentContext(null);
    setNotFoundRoute(null);
    setIsProfileOpen(false);
    setIsExploreOpen(false);
    setIsAddListingOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setActivePublicShowroomId(null);
    setActivePublicShowroomMeta(null);
    setIsShowroomHubOpen(true);
    navigateToPath('/showrooms', { silent: true });
  }, []);

  const handleSelectPublicShowroom = useCallback((showroomId: string | null) => {
    if (!showroomId) {
      setActivePublicShowroomId(null);
      setActivePublicShowroomMeta(null);
      navigateToPath('/showrooms', { silent: true });
      return;
    }
    setActivePublicShowroomId(showroomId);
    navigateToPath(`/showroom/${encodeURIComponent(showroomId)}`, { silent: true });
    import('./data/luxuryForYouCatalog')
      .then(({ LUXURY_FOR_YOU_SHOWROOMS }) => {
        const match = LUXURY_FOR_YOU_SHOWROOMS.find((item) => item.id === showroomId);
        if (match) {
          setActivePublicShowroomMeta({
            id: match.id,
            title: match.title,
            category: match.category,
            priceLabel: match.priceLabel,
            location: match.location,
            description: match.subtitle,
          });
        }
      })
      .catch(() => {
        // Ignore non-critical metadata enrichment failure
      });
  }, []);

  const handleOpenExplore = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
    setActivePublicShowroomId(null);
    setActivePublicShowroomMeta(null);
    setNotFoundRoute(null);
    setIsProfileOpen(false);
    setIsAddListingOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setIsExploreOpen(true);
    navigateToPath('/explore', { silent: true });
  }, []);

  const handleOpenProfile = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
    setActivePublicShowroomId(null);
    setActivePublicShowroomMeta(null);
    setNotFoundRoute(null);
    setIsAddListingOpen(false);
    setIsExploreOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setIsProfileOpen(true);
    navigateToPath('/', { hash: '#profile', silent: true });
  }, []);

  const handleOpenAddListing = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
    setActivePublicShowroomId(null);
    setActivePublicShowroomMeta(null);
    setNotFoundRoute(null);
    setIsProfileOpen(false);
    setIsExploreOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setIsAddListingOpen(true);
    navigateToPath('/', { hash: '#sell', silent: true });
  }, []);

  const handleOpenSellerProfile = useCallback(
    (seller: SellerProfilePayload) => {
      setIsMobileDrawerOpen(false);
      setNotFoundRoute(null);
      sellerEntryFromInAppRef.current = true;
      setActiveSellerProfile(seller);

      import('./data/sellerRegistry')
        .then(({ resolvePublicSellerById, resolvePublicSellerBySlug, resolvePublicSellerByName }) => {
          const canonical =
            (seller.canonicalSellerId ? resolvePublicSellerById(seller.canonicalSellerId) : null) ||
            (seller.canonicalSlug ? resolvePublicSellerBySlug(seller.canonicalSlug) : null) ||
            resolvePublicSellerByName(seller.name);

          if (canonical) {
            setActiveCanonicalSeller(canonical);
            setActiveSellerProfile((prev) =>
              prev
                ? {
                    ...prev,
                    name: canonical.displayName,
                    canonicalSellerId: canonical.id,
                    canonicalSlug: canonical.slug,
                  }
                : buildSellerPayloadFromCanonical(canonical)
            );
            navigateToPath(`/seller/${encodeURIComponent(canonical.slug)}`, { silent: true });
          } else {
            setActiveCanonicalSeller(null);
          }
        })
        .catch(() => {
          setActiveCanonicalSeller(null);
        });
    },
    [buildSellerPayloadFromCanonical]
  );

  const handleOpenPublicSellerBySlug = useCallback((slug: string) => {
    const clean = slug.trim().toLowerCase();
    if (!clean) return;
    sellerEntryFromInAppRef.current = true;
    navigateToPath(`/seller/${encodeURIComponent(clean)}`);
  }, []);

  const handleCloseSellerProfile = useCallback(() => {
    const parsed = parsePublicPathname(window.location.pathname);
    setActiveSellerProfile(null);
    setActiveCanonicalSeller(null);
    if (parsed.kind === 'seller') {
      if (sellerEntryFromInAppRef.current && window.history.length > 1) {
        sellerEntryFromInAppRef.current = false;
        window.history.back();
      } else {
        sellerEntryFromInAppRef.current = false;
        navigateToPath('/');
      }
    }
  }, []);

  const handleToggleMenu = useCallback(() => {
    if (window.innerWidth < 1024) {
      setIsMobileDrawerOpen((prev) => !prev);
    } else {
      setIsDesktopSidebarOpen((prev) => !prev);
    }
  }, []);

  const handleOpenVehicleDetail = useCallback(
    (vId: string, originCategory: string | null = 'Automotive') => {
      setIsShowroomHubOpen(false);
      setActivePublicShowroomId(null);
      setActivePublicShowroomMeta(null);
      setNotFoundRoute(null);
      setIsProfileOpen(false);
      setIsExploreOpen(false);
      setIsAddListingOpen(false);
      setIsMessengerOpen(false);
      setIsMessengerInActiveThread(false);
      setActiveSellerProfile(null);
      setSelectedProductId(null);
      setDetailReturnCategory(originCategory);
      setSelectedVehicleId(vId);
      setSelectedCategory('Automotive');
      setIsMobileDrawerOpen(false);
      if (isUserLocalListingId(vId)) {
        navigateToPath('/', { hash: `#vehicle/${encodeURIComponent(vId)}`, silent: true });
      } else {
        navigateToPath(`/vehicle/${encodeURIComponent(vId)}`, { silent: true });
      }
    },
    []
  );

  const handleOpenMarketplaceItem = useCallback(
    (
      productOrId: string | { id: string; vehicleId?: string },
      originCategory: string | null = null
    ) => {
      const rawId = typeof productOrId === 'string' ? productOrId : productOrId.id;
      const directVehicleId =
        typeof productOrId === 'string' ? undefined : productOrId.vehicleId;
      const resolvedVehicleId = directVehicleId || resolveAutomotiveVehicleId(rawId);

      if (resolvedVehicleId) {
        handleOpenVehicleDetail(resolvedVehicleId, originCategory);
        return;
      }

      const cleanId = normalizePublicProductId(rawId);
      setIsShowroomHubOpen(false);
      setActivePublicShowroomId(null);
      setActivePublicShowroomMeta(null);
      setNotFoundRoute(null);
      setIsProfileOpen(false);
      setIsExploreOpen(false);
      setIsAddListingOpen(false);
      setIsMessengerOpen(false);
      setIsMessengerInActiveThread(false);
      setActiveSellerProfile(null);
      setSelectedVehicleId(null);
      setDetailReturnCategory(originCategory);
      setSelectedProductId(cleanId);
      setIsMobileDrawerOpen(false);

      if (isUserLocalListingId(cleanId)) {
        navigateToPath('/', { hash: `#product/${encodeURIComponent(cleanId)}`, silent: true });
      } else {
        navigateToPath(`/product/${encodeURIComponent(cleanId)}`, { silent: true });
      }
    },
    [handleOpenVehicleDetail]
  );

  const handleBackFromDetail = useCallback(() => {
    setSelectedVehicleId(null);
    setSelectedProductId(null);
    setActiveSellerProfile(null);
    setNotFoundRoute(null);
    if (detailReturnCategory) {
      const target = detailReturnCategory;
      setDetailReturnCategory(null);
      setSelectedCategory(target);
      const catDef = resolveCategoryByName(target);
      if (catDef) {
        navigateToPath(`/category/${catDef.slug}`, { silent: true });
      } else {
        navigateToPath('/', { silent: true });
      }
      return;
    }
    setSelectedCategory(null);
    setActiveTab('Home');
    navigateToPath('/', { silent: true });
  }, [detailReturnCategory]);

  const handleOpenMessenger = useCallback((sellerId?: string, vehicleId?: string) => {
    setIsShowroomHubOpen(false);
    setActivePublicShowroomId(null);
    setActivePublicShowroomMeta(null);
    setNotFoundRoute(null);
    setIsProfileOpen(false);
    setIsExploreOpen(false);
    setIsAddListingOpen(false);
    setActiveSellerProfile(null);
    setMessengerSellerId(sellerId || null);
    setMessengerVehicleId(vehicleId || null);
    setIsMessengerInActiveThread(Boolean(vehicleId));
    setIsMessengerOpen(true);
    setIsMobileDrawerOpen(false);
    if (vehicleId) {
      navigateToPath('/', {
        hash: `#chat/${encodeURIComponent(sellerId || 'dealer')}/${encodeURIComponent(vehicleId)}`,
        silent: true,
      });
    } else {
      navigateToPath('/', { hash: '#messenger', silent: true });
    }
  }, []);

  const handleCloseMessenger = useCallback(() => {
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    if (selectedVehicleId) {
      if (isUserLocalListingId(selectedVehicleId)) {
        navigateToPath('/', { hash: `#vehicle/${encodeURIComponent(selectedVehicleId)}`, silent: true });
      } else {
        navigateToPath(`/vehicle/${encodeURIComponent(selectedVehicleId)}`, { silent: true });
      }
    } else if (selectedProductId) {
      if (isUserLocalListingId(selectedProductId)) {
        navigateToPath('/', { hash: `#product/${encodeURIComponent(selectedProductId)}`, silent: true });
      } else {
        navigateToPath(`/product/${encodeURIComponent(selectedProductId)}`, { silent: true });
      }
    } else if (selectedCategory) {
      const catDef = resolveCategoryByName(selectedCategory);
      navigateToPath(catDef ? `/category/${catDef.slug}` : '/', { silent: true });
    } else {
      navigateToPath('/', { silent: true });
    }
  }, [selectedVehicleId, selectedProductId, selectedCategory]);

  // Cart & Wishlist state
  const [cartItems, setCartItems] = useState<CartItem[]>([
    { product: FEATURED_PRODUCTS[1] || FEATURED_PRODUCTS[0], quantity: 1 },
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>(['prod-1']);

  // Modals state
  const [active3dProduct, setActive3dProduct] = useState<Product | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSellerModalOpen, setIsSellerModalOpen] = useState(false);

  // Cart Handlers
  const handleAddToCart = useCallback((product: any) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  }, []);

  const handleUpdateQuantity = useCallback((productId: string, quantity: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const handleRemoveFromCart = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleToggleWishlist = useCallback((product: Product) => {
    setWishlistIds((prev) =>
      prev.includes(product.id)
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id]
    );
  }, []);

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Check which specialized marketplace view is active
  const isRealEstateView =
    selectedCategory === 'Real Estate' ||
    selectedCategory === 'real-estate' ||
    activeTab === 'Real Estate';

  const isFashionView =
    selectedCategory === 'Fashion' ||
    selectedCategory === 'Fashion & Apparel' ||
    selectedCategory === 'fashion' ||
    activeTab === 'Fashion' ||
    activeTab === 'Fashion & Apparel';

  const isAutomotiveView =
    selectedCategory === 'Automotive' || activeTab === 'Automotive';

  const isElectronicsView =
    selectedCategory === 'Electronics' || activeTab === 'Electronics';

  const isHomeLivingView =
    selectedCategory === 'Home & Living' ||
    selectedCategory === 'home' ||
    activeTab === 'Home & Living';

  const handleNavigateCategory = useCallback((cat: string) => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
    setActivePublicShowroomId(null);
    setActivePublicShowroomMeta(null);
    setNotFoundRoute(null);
    setIsProfileOpen(false);
    setIsExploreOpen(false);
    setIsAddListingOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setSelectedVehicleId(null);
    setSelectedProductId(null);
    setDetailReturnCategory(null);
    setIsMobileDrawerOpen(false);
    const catDef = resolveCategoryByName(cat);
    if (cat === 'Real Estate') {
      setSelectedCategory('Real Estate');
    } else if (cat === 'Fashion & Apparel' || cat === 'Fashion') {
      setSelectedCategory('Fashion & Apparel');
    } else if (cat === 'Automotive') {
      setSelectedCategory('Automotive');
    } else if (cat === 'Electronics') {
      setSelectedCategory('Electronics');
    } else if (cat === 'Home & Living') {
      setSelectedCategory('Home & Living');
    } else {
      setSelectedCategory(catDef ? catDef.name : cat);
    }
    if (catDef) {
      navigateToPath(`/category/${catDef.slug}`, { silent: true });
    }
  }, []);

  const localSearchMatches = useMemo(
    () => searchMarketplaceLocally(searchQuery),
    [searchQuery, userListingsVersion]
  );

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setIsAiSearchActive(false);
    setAiSearchState({
      loading: false,
      error: null,
      aiSummary: '',
      matchedCategory: 'All',
      recommendedItems: [],
      followUpSuggestions: [],
    });
  }, []);

  const runAiMarketplaceSearch = useCallback(async (rawQuery: string) => {
    const clean = rawQuery.trim();
    if (!clean) return;
    setSearchQuery(clean);
    setIsAiSearchActive(true);
    setAiSearchState({
      loading: true,
      error: null,
      aiSummary: '',
      matchedCategory: 'All',
      recommendedItems: [],
      followUpSuggestions: [],
    });

    try {
      const catalog = getUnifiedMarketplaceCatalog();
      const catalogSummary = catalog.map((item) => ({
        id: item.id,
        title: item.title,
        department: item.department,
        price: item.price,
      }));

      const resp = await behoServerFetch('/api/marketplace-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, catalogSummary }),
      });
      const data = await resp.json();
      if (!resp.ok || data.error) {
        throw new Error(data.error || 'AI search request failed.');
      }

      const idMap = new Map(catalog.map((item) => [item.id, item]));
      const recommendedItems = Array.isArray(data.recommendedIds)
        ? data.recommendedIds
            .map((id: string) => idMap.get(id))
            .filter(Boolean)
        : [];

      setAiSearchState({
        loading: false,
        error: null,
        aiSummary: data.aiSummary || '',
        matchedCategory: data.matchedCategory || 'All',
        recommendedItems,
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions
          : [],
      });
    } catch (err: unknown) {
      setAiSearchState({
        loading: false,
        error: err instanceof Error ? err.message : 'Unable to complete AI search right now.',
        aiSummary: '',
        matchedCategory: 'All',
        recommendedItems: [],
        followUpSuggestions: [],
      });
    }
  }, []);

  const handleSmartSearch = useCallback(
    (query: string, options?: { ai?: boolean }) => {
      const clean = query.trim();
      if (!clean) return;
      setIsShowroomHubOpen(false);
      setIsProfileOpen(false);
      setIsExploreOpen(false);
      setIsAddListingOpen(false);
      setIsMessengerOpen(false);
      setIsMessengerInActiveThread(false);
      setActiveSellerProfile(null);
      setSelectedVehicleId(null);
      setSelectedProductId(null);
      setSelectedCategory(null);
      setSearchQuery(clean);

      if (options?.ai) {
        runAiMarketplaceSearch(clean);
      } else {
        setIsAiSearchActive(false);
        setAiSearchState((prev) =>
          prev.aiSummary || prev.error
            ? {
                loading: false,
                error: null,
                aiSummary: '',
                matchedCategory: 'All',
                recommendedItems: [],
                followUpSuggestions: [],
              }
            : prev
        );
      }
    },
    [runAiMarketplaceSearch]
  );

  const hideBottomNav =
    (isMessengerOpen && isMessengerInActiveThread) || Boolean(automatedAgentContext);

  const currentBottomNavView: 'home' | 'explore' | 'sell' | 'messenger' | 'showroom' | 'other' =
    isShowroomHubOpen
      ? 'showroom'
      : isAddListingOpen
      ? 'sell'
      : isMessengerOpen
      ? 'messenger'
      : isExploreOpen
      ? 'explore'
      : !selectedCategory && !selectedProductId && !selectedVehicleId && !isProfileOpen && !activeSellerProfile
      ? 'home'
      : 'other';

  return (
    <ErrorBoundary onResetHome={handleGoHome}>
      <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#07090e] text-[#181512] dark:text-[#f1f3f7] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] transition-colors duration-300">
        <div className={!hideBottomNav ? 'pb-16 lg:pb-0 flex-1 flex flex-col' : 'flex-1 flex flex-col'}>
          <Suspense fallback={<PageLoader />}>
            {notFoundRoute ? (
              <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-white flex flex-col items-center justify-center p-6 text-center">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-600 dark:text-[#f2cf72] mb-2">
                  404 · Not Found
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold font-['Outfit']">
                  {notFoundRoute.entityType === 'showroom'
                    ? 'Showroom Not Found'
                    : notFoundRoute.entityType === 'category'
                    ? 'Category Not Found'
                    : notFoundRoute.entityType === 'product'
                    ? 'Product Not Found'
                    : notFoundRoute.entityType === 'vehicle'
                    ? 'Vehicle Not Found'
                    : notFoundRoute.entityType === 'seller'
                    ? 'Seller Not Found'
                    : 'Page Not Found'}
                </h1>
                <p className="text-stone-500 dark:text-neutral-400 text-sm mt-2 max-w-md">
                  The requested BEHO Global address does not match an active public listing, category, seller, or showroom.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleGoHome}
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs shadow-lg hover:brightness-110 cursor-pointer"
                  >
                    Return to Marketplace Home
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenShowroomHub}
                    className="px-6 py-2.5 rounded-full border border-stone-300 dark:border-white/15 bg-white/70 dark:bg-white/[0.05] text-stone-800 dark:text-white font-semibold text-xs hover:bg-white dark:hover:bg-white/[0.1] cursor-pointer"
                  >
                    Explore 3D Showrooms
                  </button>
                </div>
              </div>
            ) : activeSellerProfile ? (
              <SellerProfilePage
                seller={activeSellerProfile}
                onBack={handleCloseSellerProfile}
                onOpenProduct={(itemId) => {
                  setActiveSellerProfile(null);
                  setActiveCanonicalSeller(null);
                  handleOpenMarketplaceItem(itemId, detailReturnCategory);
                }}
                onOpenShowroom={(showroomId) => {
                  setActiveSellerProfile(null);
                  setActiveCanonicalSeller(null);
                  const interactiveId = resolveInteractive3DShowroomId(showroomId);
                  if (interactiveId && onOpen3DShowroom) {
                    onOpen3DShowroom({ productId: interactiveId });
                  } else {
                    navigateToPath(`/showroom/${encodeURIComponent(showroomId)}`);
                  }
                }}
                onOpenChat={(sellerName, productId) => {
                  setActiveSellerProfile(null);
                  setActiveCanonicalSeller(null);
                  handleOpenMessenger(sellerName, productId);
                }}
                onAddToCart={handleAddToCart}
              />
            ) : automatedAgentContext ? (
              <AutomatedAgentPage
                context={automatedAgentContext}
                isDark={theme === 'dark'}
                onBack={() => {
                  const src = automatedAgentContext.showroomContext;
                  setAutomatedAgentContext(null);
                  if (src === 'showroom_hub') {
                    handleOpenShowroomHub();
                  } else if (src === 'profile_seller' || src === 'profile_buyer') {
                    handleOpenProfile();
                  } else {
                    handleGoHome();
                  }
                }}
                onOpenProduct={(productId, _productName, has3DShowroom) => {
                  setAutomatedAgentContext(null);
                  if (has3DShowroom && onOpen3DShowroom) {
                    onOpen3DShowroom({ productId });
                  } else {
                    handleOpenMarketplaceItem(productId, null);
                  }
                }}
              />
            ) : isShowroomHubOpen ? (
              <ShowroomHubPage
                onBack={handleGoHome}
                onOpenReferenceShowroom={() => onOpen3DShowroom?.({ productId: 's24-ultra' })}
                onOpenShowroomProduct={(productId) =>
                  onOpen3DShowroom?.({ productId: productId || 'dell-gen10' })
                }
                onOpenReferenceSellerProfile={() =>
                  onOpen3DShowroom?.({ openReferenceSellerProfile: true })
                }
                onOpenAutomatedAgent={handleOpenAutomatedAgent}
                onOpenChat={(sellerName) => handleOpenMessenger(sellerName)}
                activeShowroomId={activePublicShowroomId}
                onSelectPublicShowroom={handleSelectPublicShowroom}
                onOpenPublicSeller={handleOpenPublicSellerBySlug}
              />
            ) : isAddListingOpen ? (
              <AddListingPage
                onBack={handleGoHome}
                onPublishedOpenItem={(listing) => {
                  setIsAddListingOpen(false);
                  handleOpenMarketplaceItem(
                    listing.id,
                    listing.department === 'Green Energy' ? null : listing.department
                  );
                }}
                onNavigateCategory={(cat) => {
                  setIsAddListingOpen(false);
                  handleNavigateCategory(cat);
                }}
                onGoHome={handleGoHome}
              />
            ) : isExploreOpen ? (
              <ExplorePage
                wishlistIds={wishlistIds}
                onBack={handleGoHome}
                onSelectProduct={(prod) => handleOpenMarketplaceItem(prod, null)}
                onNavigateCategory={handleNavigateCategory}
                onToggleWishlist={handleToggleWishlist}
                onOpen3DShowroom={handleOpenShowroomHub}
              />
            ) : isProfileOpen ? (
              <MarketplaceProfilePage
                wishlistIds={wishlistIds}
                cartCount={totalCartCount}
                onBack={handleGoHome}
                onSelectProduct={(prod) => handleOpenMarketplaceItem(prod, null)}
                onOpen3dViewer={(prod) => setActive3dProduct(prod)}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                onOpenCart={() => setIsCartOpen(true)}
                onOpenTracking={() => setIsTrackingModalOpen(true)}
                onOpenPayments={() => setIsPaymentModalOpen(true)}
                onOpenSellerModal={handleOpenAddListing}
                onOpenConcierge={() => handleOpenMessenger()}
                onOpen3DShowroom={handleOpenShowroomHub}
                onOpenAutomatedAgent={handleOpenAutomatedAgent}
                onNavigateCategory={handleNavigateCategory}
              />
            ) : isMessengerOpen ? (
              <LuxuryMessengerPage
                initialVehicleId={messengerVehicleId || undefined}
                initialSellerId={messengerSellerId || undefined}
                onBack={handleCloseMessenger}
                onNavigateVehicle={(itemId) => {
                  setIsMessengerOpen(false);
                  setIsMessengerInActiveThread(false);
                  handleOpenMarketplaceItem(itemId, null);
                }}
                onAddToCart={handleAddToCart}
                onThreadViewChange={setIsMessengerInActiveThread}
              />
            ) : selectedVehicleId ? (
              <AutomotiveDetailPage
                vehicleId={selectedVehicleId}
                onBackToCatalogue={handleBackFromDetail}
                onNavigateVehicle={(vId) => handleOpenVehicleDetail(vId, detailReturnCategory)}
                onAddToCart={handleAddToCart}
                cartCount={totalCartCount}
                wishlistIds={wishlistIds}
                onToggleWishlist={(vId) => {
                  setWishlistIds((prev) =>
                    prev.includes(vId) ? prev.filter((id) => id !== vId) : [...prev, vId]
                  );
                }}
                onOpenStoreModal={handleOpenAddListing}
                onOpenMessenger={handleOpenMessenger}
                onOpenSellerProfile={handleOpenSellerProfile}
              />
            ) : selectedProductId ? (
              <ProductDetailPage
                productId={selectedProductId}
                backLabel={
                  detailReturnCategory ? `Back to ${detailReturnCategory}` : 'Back to Home'
                }
                onBack={handleBackFromDetail}
                onGoHome={handleGoHome}
                onNavigateProduct={(pId) =>
                  handleOpenMarketplaceItem(pId, detailReturnCategory)
                }
                onNavigateCategory={handleNavigateCategory}
                onAddToCart={handleAddToCart}
                onOpenCart={() => setIsCartOpen(true)}
                onOpenProfile={handleOpenProfile}
                onSearchSubmit={(q) => handleSmartSearch(q)}
                cartCount={totalCartCount}
                wishlistIds={wishlistIds}
                onToggleWishlist={(pId) => {
                  setWishlistIds((prev) =>
                    prev.includes(pId) ? prev.filter((id) => id !== pId) : [...prev, pId]
                  );
                }}
                onOpenMessenger={handleOpenMessenger}
                onOpenSellerProfile={handleOpenSellerProfile}
                onOpen3DShowroom={() => onOpen3DShowroom?.()}
              />
            ) : isRealEstateView ? (
              <RealEstatePage
                onBackToHome={handleGoHome}
                onOpenFashion={() => handleNavigateCategory('Fashion & Apparel')}
                onOpenAutomotive={() => handleNavigateCategory('Automotive')}
                onOpenElectronics={() => handleNavigateCategory('Electronics')}
                onOpenHomeLiving={() => handleNavigateCategory('Home & Living')}
                onAddToCart={handleAddToCart}
                onSelectProduct={(pId) => handleOpenMarketplaceItem(pId, 'Real Estate')}
                cartCount={totalCartCount}
              />
            ) : isFashionView ? (
              <FashionPage
                onBackToHome={handleGoHome}
                onOpenRealEstate={() => handleNavigateCategory('Real Estate')}
                onOpenAutomotive={() => handleNavigateCategory('Automotive')}
                onOpenElectronics={() => handleNavigateCategory('Electronics')}
                onOpenHomeLiving={() => handleNavigateCategory('Home & Living')}
                onAddToCart={handleAddToCart}
                onSelectProduct={(pId) => handleOpenMarketplaceItem(pId, 'Fashion & Apparel')}
                cartCount={totalCartCount}
              />
            ) : isAutomotiveView ? (
              <AutomotivePage
                onBackToHome={handleGoHome}
                onOpenElectronics={() => handleNavigateCategory('Electronics')}
                onOpenHomeLiving={() => handleNavigateCategory('Home & Living')}
                onAddToCart={handleAddToCart}
                cartCount={totalCartCount}
                onSelectVehicle={(vId) => handleOpenVehicleDetail(vId, 'Automotive')}
                wishlistIds={wishlistIds}
                onOpenMessenger={handleOpenMessenger}
              />
            ) : isElectronicsView ? (
              <ElectronicsPage
                onBackToHome={handleGoHome}
                onOpenAutomotive={() => handleNavigateCategory('Automotive')}
                onOpenHomeLiving={() => handleNavigateCategory('Home & Living')}
                onAddToCart={handleAddToCart}
                onSelectProduct={(pId) => handleOpenMarketplaceItem(pId, 'Electronics')}
                cartCount={totalCartCount}
              />
            ) : isHomeLivingView ? (
              <HomeLivingPage
                onBackToHome={handleGoHome}
                onOpenAutomotive={() => handleNavigateCategory('Automotive')}
                onOpenElectronics={() => handleNavigateCategory('Electronics')}
                onAddToCart={handleAddToCart}
                onSelectProduct={(pId) => handleOpenMarketplaceItem(pId, 'Home & Living')}
                cartCount={totalCartCount}
              />
            ) : (
              <>
                {/* 1. Top Navbar */}
                <Navbar
                  activeTab={activeTab}
                  setActiveTab={(tab) => {
                    if (tab === '3D Showroom') {
                      handleOpenShowroomHub();
                    } else if (tab === 'AI Agents') {
                      handleOpenMessenger();
                    } else if (
                      tab === 'Automotive' ||
                      tab === 'Electronics' ||
                      tab === 'Home & Living' ||
                      tab === 'Real Estate' ||
                      tab === 'Fashion & Apparel' ||
                      tab === 'Fashion'
                    ) {
                      handleNavigateCategory(tab);
                    } else {
                      setActiveTab(tab);
                      setSelectedCategory(null);
                    }
                  }}
                  cartCount={totalCartCount}
                  wishlistCount={wishlistIds.length}
                  isMenuOpen={isMobileDrawerOpen}
                  onOpenCart={() => setIsCartOpen(true)}
                  onToggleSidebar={handleToggleMenu}
                  onOpenAiAssistant={() => handleOpenMessenger()}
                  onOpenTracking={() => setIsTrackingModalOpen(true)}
                  onOpenPayments={() => setIsPaymentModalOpen(true)}
                  onOpenSellerModal={() => setIsSellerModalOpen(true)}
                  onOpenProfile={handleOpenProfile}
                  onSearchSubmit={handleSmartSearch}
                />

                {/* 2. Main Layout (Sidebar + Main Content Area) */}
                <div className="flex-1 flex w-full max-w-[1720px] mx-auto">
                  {/* Left Sidebar (Desktop) */}
                  {isDesktopSidebarOpen && (
                    <div className="hidden lg:block">
                      <Sidebar
                        activeTab={activeTab}
                        setActiveTab={(tab) => {
                          if (tab === '3D Showroom') {
                            handleOpenShowroomHub();
                          } else if (tab === 'AI Agents') {
                            handleOpenMessenger();
                          } else if (
                            tab === 'Automotive' ||
                            tab === 'Electronics' ||
                            tab === 'Home & Living' ||
                            tab === 'Real Estate' ||
                            tab === 'Fashion & Apparel' ||
                            tab === 'Fashion'
                          ) {
                            handleNavigateCategory(tab);
                          } else {
                            setActiveTab(tab);
                            setSelectedCategory(null);
                          }
                        }}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={(cat) => {
                          if (cat) handleNavigateCategory(cat);
                          else setSelectedCategory(null);
                        }}
                        onOpenStoreModal={() => setIsSellerModalOpen(true)}
                      />
                    </div>
                  )}

                  {/* Center / Right Main Content Stream */}
                  <main className="flex-1 min-w-0 px-3 sm:px-4 lg:px-5 py-2 overflow-x-hidden">
                    {/* Top Row: Compact Flagship Hero Panel + Category/AI Search Bar + Sliding Actions */}
                    <div className="my-2 flex">
                      <HeroSection
                        searchQuery={searchQuery}
                        isAiSearchActive={isAiSearchActive}
                        onSearchQueryChange={(val) => {
                          setSearchQuery(val);
                          if (!val.trim()) handleClearSearch();
                        }}
                        onStartShopping={() => {
                          const el = document.getElementById('featured-section');
                          el?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        onBrowseCategories={() => {
                          const el = document.getElementById('categories-section');
                          el?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        onWatchVideo={() => setIsVideoModalOpen(true)}
                        onSearchSubmit={handleSmartSearch}
                        onClearSearch={handleClearSearch}
                        onSelectCategory={handleNavigateCategory}
                        onOpenConcierge={() => handleOpenMessenger()}
                        onOpenTracking={() => setIsTrackingModalOpen(true)}
                        onOpenPayments={() => setIsPaymentModalOpen(true)}
                        onOpenSellerModal={() => setIsSellerModalOpen(true)}
                        onOpen3DShowroom={handleOpenShowroomHub}
                      />
                    </div>

                    {/* Live Category + Gemini AI Search Results Panel */}
                    {(searchQuery.trim().length > 0 || isAiSearchActive) && (
                      <Suspense fallback={null}>
                        <MarketplaceSearchPanel
                          query={searchQuery}
                          matchedCategories={localSearchMatches.categories}
                          matchedProducts={localSearchMatches.products}
                          aiState={aiSearchState}
                          onAskAi={(q) => runAiMarketplaceSearch(q)}
                          onFollowUpClick={(q) => runAiMarketplaceSearch(q)}
                          onSelectCategory={(cat) => {
                            handleClearSearch();
                            handleNavigateCategory(cat);
                          }}
                          onSelectProduct={(prod) => handleOpenMarketplaceItem(prod, null)}
                          onOpen3dViewer={(prod) => setActive3dProduct(prod)}
                          onAddToCart={handleAddToCart}
                          onClear={handleClearSearch}
                        />
                      </Suspense>
                    )}

                    {/* Row of 5 Feature Cards */}
                    <FeatureCards
                      onExploreShowrooms={handleOpenShowroomHub}
                      onViewCatalogues={() => {
                        setActiveTab('Catalogues');
                        const el = document.getElementById('categories-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      onOpenAiAssistant={() => handleOpenMessenger()}
                      onViewPayments={() => setIsPaymentModalOpen(true)}
                      onTrackOrder={() => setIsTrackingModalOpen(true)}
                    />

                    {/* Shop by Category Section */}
                    <div id="categories-section">
                      <CategorySection
                        selectedCategory={selectedCategory}
                        onSelectCategory={(catName) => {
                          handleNavigateCategory(catName);
                        }}
                        onViewAllCategories={() => setSelectedCategory(null)}
                      />
                    </div>

                    {/* Featured 3D Products Section */}
                    <div id="featured-section">
                      <FeaturedProducts
                        onSelectProduct={(prod) => handleOpenMarketplaceItem(prod, null)}
                        onOpen3dViewer={(prod) => setActive3dProduct(prod)}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={handleToggleWishlist}
                        wishlistIds={wishlistIds}
                        onBecomeSeller={() => setIsSellerModalOpen(true)}
                        filterCategory={selectedCategory}
                      />
                    </div>

                    {/* Bottom Wave Divider & Stats Footer */}
                    <StatsFooter />
                  </main>
                </div>
              </>
            )}
          </Suspense>
        </div>

        {/* Native Phone-App Slide-Over Drawer (Works from every screen) */}
        <MobileDrawer
          isOpen={isMobileDrawerOpen}
          onClose={() => setIsMobileDrawerOpen(false)}
          activeTab={activeTab}
          selectedCategory={selectedCategory}
          onSelectTab={(tab) => {
            if (tab === '3D Showroom') {
              setIsMobileDrawerOpen(false);
              handleOpenShowroomHub();
              return;
            }
            setIsShowroomHubOpen(false);
            setIsMessengerOpen(false);
            setSelectedVehicleId(null);
            setSelectedProductId(null);
            setActiveTab(tab);
          }}
          onSelectCategory={(cat) => {
            if (cat) handleNavigateCategory(cat);
            else handleGoHome();
          }}
          onOpenMessenger={() => handleOpenMessenger()}
          onOpenStoreModal={handleOpenAddListing}
          onOpenTrackingModal={() => setIsTrackingModalOpen(true)}
          onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
        />

        {/* Native Phone-App Bottom Tab Bar: Home, Explore, Sell (+), Messages, 3D Showroom */}
        {!hideBottomNav && (
          <MobileBottomNav
            currentView={currentBottomNavView}
            isDrawerOpen={isMobileDrawerOpen}
            onGoHome={handleGoHome}
            onOpenExplore={handleOpenExplore}
            onOpenSell={handleOpenAddListing}
            onOpenMessenger={() => handleOpenMessenger()}
            onOpen3DShowroom={handleOpenShowroomHub}
          />
        )}

        {/* Lazily Mounted Global Modals & Cart Drawer */}
        <Suspense fallback={null}>
          {active3dProduct && (
            <Modal3DViewer
              product={active3dProduct}
              onClose={() => setActive3dProduct(null)}
              onAddToCart={handleAddToCart}
            />
          )}

          {isVideoModalOpen && (
            <VideoModal
              isOpen={isVideoModalOpen}
              onClose={() => setIsVideoModalOpen(false)}
            />
          )}

          {isTrackingModalOpen && (
            <TrackingModal
              isOpen={isTrackingModalOpen}
              onClose={() => setIsTrackingModalOpen(false)}
            />
          )}

          {isPaymentModalOpen && (
            <PaymentMethodsModal
              isOpen={isPaymentModalOpen}
              onClose={() => setIsPaymentModalOpen(false)}
            />
          )}

          {isSellerModalOpen && (
            <SellerModal
              isOpen={isSellerModalOpen}
              onClose={() => setIsSellerModalOpen(false)}
            />
          )}

          {isCartOpen && (
            <CartDrawer
              isOpen={isCartOpen}
              onClose={() => setIsCartOpen(false)}
              items={cartItems}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveFromCart}
              onCheckout={() => {
                setIsCartOpen(false);
                setIsPaymentModalOpen(true);
              }}
            />
          )}
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}
