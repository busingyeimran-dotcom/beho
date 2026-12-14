import React, { useState, useEffect, Suspense, useCallback, useMemo } from 'react';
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
import { resolveAutomotiveVehicleId } from './data/productDetailCatalog';
import { useUserListingsVersion } from './data/userListingsStore';
import type { SellerProfilePayload } from './components/SellerProfilePage';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useAppTheme } from '../utils/theme';
import { BehoPageLoader } from '../components/BehoBrand';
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
  const [automatedAgentContext, setAutomatedAgentContext] =
    useState<AgentNavigationContext | null>(null);
  const [activeSellerProfile, setActiveSellerProfile] = useState<SellerProfilePayload | null>(null);
  const [messengerVehicleId, setMessengerVehicleId] = useState<string | null>(null);
  const [messengerSellerId, setMessengerSellerId] = useState<string | null>(null);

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

  // Hash-based routing to support stable direct URLs, page refreshes, and browser back/forward
  useEffect(() => {
    const handleHashSync = () => {
      const hash = window.location.hash;
      const parsedAgent = parseAgentHash(hash);
      if (parsedAgent) {
        setIsShowroomHubOpen(false);
        setIsProfileOpen(false);
        setIsExploreOpen(false);
        setIsAddListingOpen(false);
        setIsMessengerOpen(false);
        setIsMessengerInActiveThread(false);
        setActiveSellerProfile(null);
        setSelectedProductId(null);
        setSelectedVehicleId(null);
        setAutomatedAgentContext(parsedAgent);
        return;
      }
      setAutomatedAgentContext(null);
      if (hash === '#showroom-hub') {
        setIsProfileOpen(false);
        setIsExploreOpen(false);
        setIsAddListingOpen(false);
        setIsMessengerOpen(false);
        setIsMessengerInActiveThread(false);
        setActiveSellerProfile(null);
        setSelectedProductId(null);
        setSelectedVehicleId(null);
        setIsShowroomHubOpen(true);
      } else if (hash === '#explore') {
        setIsShowroomHubOpen(false);
        setIsProfileOpen(false);
        setIsAddListingOpen(false);
        setIsMessengerOpen(false);
        setIsMessengerInActiveThread(false);
        setActiveSellerProfile(null);
        setSelectedProductId(null);
        setSelectedVehicleId(null);
        setIsExploreOpen(true);
      } else if (hash === '#sell') {
        setIsShowroomHubOpen(false);
        setIsProfileOpen(false);
        setIsExploreOpen(false);
        setIsMessengerOpen(false);
        setIsMessengerInActiveThread(false);
        setActiveSellerProfile(null);
        setSelectedProductId(null);
        setSelectedVehicleId(null);
        setIsAddListingOpen(true);
      } else if (hash === '#profile') {
        setIsShowroomHubOpen(false);
        setIsAddListingOpen(false);
        setIsExploreOpen(false);
        setIsMessengerOpen(false);
        setIsMessengerInActiveThread(false);
        setActiveSellerProfile(null);
        setSelectedProductId(null);
        setSelectedVehicleId(null);
        setIsProfileOpen(true);
      } else if (hash.startsWith('#chat/')) {
        setIsShowroomHubOpen(false);
        setIsProfileOpen(false);
        setIsExploreOpen(false);
        setIsAddListingOpen(false);
        setActiveSellerProfile(null);
        const parts = hash.replace('#chat/', '').split('/');
        setMessengerSellerId(parts[0] ? decodeURIComponent(parts[0]) : null);
        setMessengerVehicleId(parts[1] ? decodeURIComponent(parts[1]) : null);
        setIsMessengerOpen(true);
      } else if (hash === '#messenger') {
        setIsShowroomHubOpen(false);
        setIsProfileOpen(false);
        setIsExploreOpen(false);
        setIsAddListingOpen(false);
        setActiveSellerProfile(null);
        setMessengerSellerId(null);
        setMessengerVehicleId(null);
        setIsMessengerInActiveThread(false);
        setIsMessengerOpen(true);
      } else if (hash.startsWith('#vehicle/')) {
        setIsShowroomHubOpen(false);
        setIsProfileOpen(false);
        setIsExploreOpen(false);
        setIsAddListingOpen(false);
        setIsMessengerOpen(false);
        setIsMessengerInActiveThread(false);
        setActiveSellerProfile(null);
        setSelectedProductId(null);
        const vId = hash.replace('#vehicle/', '');
        setSelectedVehicleId(vId);
        setSelectedCategory('Automotive');
      } else if (hash.startsWith('#product/')) {
        setIsShowroomHubOpen(false);
        setIsProfileOpen(false);
        setIsExploreOpen(false);
        setIsAddListingOpen(false);
        setIsMessengerOpen(false);
        setIsMessengerInActiveThread(false);
        setActiveSellerProfile(null);
        setSelectedVehicleId(null);
        const pId = decodeURIComponent(hash.replace('#product/', ''));
        setSelectedProductId(pId);
      } else if (hash === '#automotive') {
        setIsShowroomHubOpen(false);
        setIsProfileOpen(false);
        setIsExploreOpen(false);
        setIsAddListingOpen(false);
        setIsMessengerOpen(false);
        setIsMessengerInActiveThread(false);
        setActiveSellerProfile(null);
        setSelectedVehicleId(null);
        setSelectedProductId(null);
        setSelectedCategory('Automotive');
      } else if (hash === '#home' || hash === '' || hash === '#') {
        setAutomatedAgentContext(null);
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
      } else {
        setAutomatedAgentContext(null);
      }
    };

    handleHashSync();
    window.addEventListener('hashchange', handleHashSync);
    window.addEventListener('popstate', handleHashSync);
    return () => {
      window.removeEventListener('hashchange', handleHashSync);
      window.removeEventListener('popstate', handleHashSync);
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
    automatedAgentContext,
    activeSellerProfile,
  ]);

  const handleGoHome = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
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
    window.location.hash = '#home';
  }, []);

  const handleOpenAutomatedAgent = useCallback((ctx: AgentNavigationContext) => {
    setIsShowroomHubOpen(false);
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
    window.location.hash = buildInternalAgentHash(ctx);
  }, []);

  const handleOpenShowroomHub = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsProfileOpen(false);
    setIsExploreOpen(false);
    setIsAddListingOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setIsShowroomHubOpen(true);
    window.location.hash = '#showroom-hub';
  }, []);

  const handleOpenExplore = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
    setIsProfileOpen(false);
    setIsAddListingOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setIsExploreOpen(true);
    window.location.hash = '#explore';
  }, []);

  const handleOpenProfile = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
    setIsAddListingOpen(false);
    setIsExploreOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setIsProfileOpen(true);
    window.location.hash = '#profile';
  }, []);

  const handleOpenAddListing = useCallback(() => {
    setAutomatedAgentContext(null);
    setIsShowroomHubOpen(false);
    setIsProfileOpen(false);
    setIsExploreOpen(false);
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    setActiveSellerProfile(null);
    setIsMobileDrawerOpen(false);
    setSelectedProductId(null);
    setSelectedVehicleId(null);
    setIsAddListingOpen(true);
    window.location.hash = '#sell';
  }, []);

  const handleOpenSellerProfile = useCallback((seller: SellerProfilePayload) => {
    setIsMobileDrawerOpen(false);
    setActiveSellerProfile(seller);
  }, []);

  const handleCloseSellerProfile = useCallback(() => {
    setActiveSellerProfile(null);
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
      window.location.hash = `#vehicle/${vId}`;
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

      setIsShowroomHubOpen(false);
      setIsProfileOpen(false);
      setIsExploreOpen(false);
      setIsAddListingOpen(false);
      setIsMessengerOpen(false);
      setIsMessengerInActiveThread(false);
      setActiveSellerProfile(null);
      setSelectedVehicleId(null);
      setDetailReturnCategory(originCategory);
      setSelectedProductId(rawId);
      setIsMobileDrawerOpen(false);
      window.location.hash = `#product/${encodeURIComponent(rawId)}`;
    },
    [handleOpenVehicleDetail]
  );

  const handleBackFromDetail = useCallback(() => {
    setSelectedVehicleId(null);
    setSelectedProductId(null);
    setActiveSellerProfile(null);
    if (detailReturnCategory) {
      const target = detailReturnCategory;
      setDetailReturnCategory(null);
      setSelectedCategory(target);
      if (target === 'Automotive') {
        window.location.hash = '#automotive';
      } else {
        window.history.replaceState(null, '', '#');
      }
      return;
    }
    setSelectedCategory(null);
    setActiveTab('Home');
    window.location.hash = '#home';
  }, [detailReturnCategory]);

  const handleOpenMessenger = useCallback((sellerId?: string, vehicleId?: string) => {
    setIsShowroomHubOpen(false);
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
      window.location.hash = `#chat/${encodeURIComponent(sellerId || 'dealer')}/${encodeURIComponent(vehicleId)}`;
    } else {
      window.location.hash = '#messenger';
    }
  }, []);

  const handleCloseMessenger = useCallback(() => {
    setIsMessengerOpen(false);
    setIsMessengerInActiveThread(false);
    if (selectedVehicleId) {
      window.location.hash = `#vehicle/${selectedVehicleId}`;
    } else if (selectedProductId) {
      window.location.hash = `#product/${encodeURIComponent(selectedProductId)}`;
    } else if (selectedCategory === 'Automotive') {
      window.location.hash = '#automotive';
    } else {
      window.location.hash = '#home';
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
    if (cat === 'Real Estate') {
      setSelectedCategory('Real Estate');
    } else if (cat === 'Fashion & Apparel' || cat === 'Fashion') {
      setSelectedCategory('Fashion & Apparel');
    } else if (cat === 'Automotive') {
      setSelectedCategory('Automotive');
      window.location.hash = '#automotive';
    } else if (cat === 'Electronics') {
      setSelectedCategory('Electronics');
    } else if (cat === 'Home & Living') {
      setSelectedCategory('Home & Living');
    } else {
      setSelectedCategory(cat);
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
            {activeSellerProfile ? (
              <SellerProfilePage
                seller={activeSellerProfile}
                onBack={handleCloseSellerProfile}
                onOpenProduct={(itemId) => {
                  setActiveSellerProfile(null);
                  handleOpenMarketplaceItem(itemId, detailReturnCategory);
                }}
                onOpenChat={(sellerName, productId) => {
                  setActiveSellerProfile(null);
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
