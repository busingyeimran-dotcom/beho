import React, { useState, useEffect } from 'react';
import { BehoBrandLockup } from '../../components/BehoBrand';
import {
  ChevronLeft,
  Star,
  ShieldCheck,
  Heart,
  Share2,
  Scale,
  MessageSquare,
  Sparkles,
  RotateCcw,
  Box,
  Maximize2,
  Eye,
  Check,
  CheckCircle2,
  MapPin,
  Clock,
  X,
  ExternalLink,
  Info,
  Lock,
  Play,
  Layers,
  Search,
  Bell,
  ShoppingCart,
  Sliders,
  Calendar,
  Calculator,
  Phone,
  Download,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import {
  getAllSectorProductDetails,
  getRelatedSectorProducts,
  getSectorProductDetailById,
  type SectorProductDetail,
} from '../data/productDetailCatalog';
import {
  downloadCatalogueWatermarkedPhotosOnly,
  type MediaDownloadProgress,
} from '../../utils/watermarkedMediaDownloader';
import { orderWithPinnedPremium } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';
import { ContactSellerModal } from './ContactSellerModal';
import type { SellerProfilePayload } from './SellerProfilePage';
import { UgandaFlagBadge } from './UgandaFlagBadge';
import { resolvePublicSellerByName } from '../data/sellerRegistry';
import { isUserLocalListingId } from '../../utils/seoRouting';

interface ProductDetailPageProps {
  productId: string;
  backLabel?: string;
  onBack: () => void;
  onGoHome: () => void;
  onNavigateProduct: (productId: string) => void;
  onNavigateCategory?: (cat: string) => void;
  onAddToCart: (item: any) => void;
  onOpenCart?: () => void;
  onOpenProfile?: () => void;
  onSearchSubmit?: (query: string) => void;
  cartCount: number;
  wishlistIds?: string[];
  onToggleWishlist?: (id: string) => void;
  onOpenMessenger?: (sellerId?: string, productId?: string) => void;
  onOpenSellerProfile?: (seller: SellerProfilePayload) => void;
  onOpen3DShowroom?: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  backLabel = 'Back to Catalogue',
  onBack,
  onGoHome,
  onNavigateProduct,
  onNavigateCategory,
  onAddToCart,
  onOpenCart,
  onOpenProfile,
  onSearchSubmit,
  cartCount,
  wishlistIds = [],
  onToggleWishlist,
  onOpenMessenger,
  onOpenSellerProfile,
  onOpen3DShowroom,
}) => {
  const product = getSectorProductDetailById(productId);
  const canonicalSeller =
    product && !isUserLocalListingId(product.id)
      ? resolvePublicSellerByName(product.seller.name)
      : null;
  const canonicalSellerHref = canonicalSeller
    ? `/seller/${encodeURIComponent(canonicalSeller.slug)}`
    : null;

  // Gallery & 3D Stage State
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [is3DMode, setIs3DMode] = useState(true);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [showWireframe, setShowWireframe] = useState(false);

  // Configuration State
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(0);
  const [headerSearch, setHeaderSearch] = useState('');

  // Sector-specific planner state (Real Estate mortgage / viewing, etc.)
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [mortgageYears, setMortgageYears] = useState(10);
  const [preferredViewingSlot, setPreferredViewingSlot] = useState('Tomorrow · 10:30 AM EAT');
  const [customNote, setCustomNote] = useState('');

  // Tabs (Similar Products first & default active)
  const [activeTab, setActiveTab] = useState<
    'Similar Products' | 'Overview' | 'Specifications' | 'Features' | 'Reviews' | 'Seller Info'
  >('Similar Products');

  // Modals
  const [isFullscreenGalleryOpen, setIsFullscreenGalleryOpen] = useState(false);
  const [isShowroomModalOpen, setIsShowroomModalOpen] = useState(false);
  const [isChatSellerOpen, setIsChatSellerOpen] = useState(false);
  const [isContactSellerOpen, setIsContactSellerOpen] = useState(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareTargetId, setCompareTargetId] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Wishlist
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Direct Seller Chat State
  const [sellerMessageInput, setSellerMessageInput] = useState('');
  const [sellerMessageSent, setSellerMessageSent] = useState(false);

  // Watermarked Photo-Only Download State
  const [photoDownloadBusy, setPhotoDownloadBusy] = useState(false);
  const [photoDownloadProgress, setPhotoDownloadProgress] =
    useState<MediaDownloadProgress | null>(null);

  useEffect(() => {
    setActiveImageIndex(0);
    setRotationAngle(0);
    setSelectedColorIndex(0);
    setSelectedOptionIndex(0);
    setActiveTab('Similar Products');
    setCustomNote('');
    setPhotoDownloadBusy(false);
    setPhotoDownloadProgress(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId]);

  useEffect(() => {
    if (product) {
      setIsWishlisted(wishlistIds.includes(product.id) || wishlistIds.includes(`mkt-${product.id}`));
      const peers = getRelatedSectorProducts(product, 4);
      if (peers[0]) {
        setCompareTargetId(peers[0].id);
      }
    }
  }, [product, wishlistIds]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-amber-500/12 border border-amber-500/35 flex items-center justify-center text-amber-700 dark:text-amber-400 mb-4">
          <Info className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold font-['Outfit']">Listing Not Found</h2>
        <p className="text-stone-500 dark:text-neutral-400 text-sm mt-2 max-w-md">
          This marketplace listing is unavailable or has been updated.
        </p>
        <button
          onClick={onBack}
          className="mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs shadow-lg hover:brightness-110 cursor-pointer"
        >
          ← Return to Marketplace
        </button>
      </div>
    );
  }

  const relatedProducts = getRelatedSectorProducts(product, 12);
  const orderedSimilarProducts = orderWithPinnedPremium(
    relatedProducts,
    (item) => item.id,
    (item) => ({
      location: item.seller.location,
      sellerName: item.seller.name,
      isUserPosted: item.id.startsWith('user-prod-'),
    }),
    2
  );
  const sameSectorPeers = getAllSectorProductDetails().filter(
    (item) => item.sector === product.sector && item.id !== product.id
  );
  const compareCandidates =
    sameSectorPeers.length > 0 ? sameSectorPeers : relatedProducts;
  const compareProduct: SectorProductDetail =
    getSectorProductDetailById(compareTargetId) || compareCandidates[0] || product;

  const galleryImages =
    product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
  const currentDisplayImage = galleryImages[activeImageIndex] || product.image;

  const activeColor = product.colors?.[selectedColorIndex];
  const activeOption = product.options[selectedOptionIndex] || product.options[0];

  // Pointer drag handlers (works smoothly on both desktop mouse and mobile touch)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!is3DMode) return;
    setIsDragging(true);
    setDragStartX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !is3DMode) return;
    const delta = e.clientX - dragStartX;
    setRotationAngle((prev) => prev + delta * 0.45);
    setDragStartX(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handlePrimaryOrder = () => {
    const configBits = [activeColor?.name, activeOption].filter(Boolean).join(' · ');
    onAddToCart({
      id: `${product.id}${configBits ? `-${selectedColorIndex}-${selectedOptionIndex}` : ''}`,
      title: configBits ? `${product.title} (${configBits})` : product.title,
      category: product.sectorLabel,
      price: product.price,
      priceRaw: product.priceRaw,
      rating: product.rating,
      reviewsCount: parseInt(product.reviewsCount.replace(/[^0-9]/g, ''), 10) || 120,
      image: product.image,
      is3d: true,
      description: `${product.subtitle}${customNote ? ` · Note: ${customNote}` : ''}`,
    });
    showToast(
      product.sector === 'Real Estate'
        ? `Private viewing reserved for ${product.title}`
        : `Added ${product.title} to Cart!`
    );
  };

  const handleToggleFav = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsWishlisted((prev) => !prev);
    onToggleWishlist?.(product.id);
    showToast(isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Product link copied to clipboard!');
    } else {
      showToast('Listing link ready to share');
    }
  };

  const handleDownloadWatermarkedPhotos = async () => {
    if (photoDownloadBusy) return;
    setPhotoDownloadBusy(true);
    setPhotoDownloadProgress({
      phase: 'photos',
      percent: 8,
      detail: 'Preparing watermarked photos…',
    });

    try {
      const photosToExport = [
        ...galleryImages.map((url, idx) => ({
          url,
          label: idx === 0 ? 'Main View' : `Angle ${idx + 1}`,
        })),
        ...product.detailGallery.map((d) => ({
          url: d.image,
          label: d.label,
        })),
      ];

      const sellerAbout = [
        product.seller.tier,
        product.seller.responseTime ? `Replies ${product.seller.responseTime}` : null,
        product.subtitle,
      ]
        .filter(Boolean)
        .join(' · ');

      const res = await downloadCatalogueWatermarkedPhotosOnly({
        photos: photosToExport,
        meta: {
          sellerName: product.seller.name,
          sellerHandle: product.seller.tier,
          sellerAbout: sellerAbout || `${product.sectorLabel} Verified Merchant`,
          sellerLocation: product.seller.location,
          sellerPhone: product.seller.phone,
          sellerRating: String(product.seller.rating),
          verified: product.seller.verified,
          productTitle: product.title,
          productPrice: product.price,
          sourceLabel: 'beho MARKETPLACE',
        },
        onProgress: (prog) => setPhotoDownloadProgress(prog),
      });

      showToast(
        `Saved ${res.photosSaved} watermarked ${
          res.photosSaved === 1 ? 'photo' : 'photos'
        } to phone memory`
      );
      window.setTimeout(() => setPhotoDownloadProgress(null), 4000);
    } catch {
      showToast('Could not save photos — tap to try again');
      setPhotoDownloadProgress(null);
    } finally {
      setPhotoDownloadBusy(false);
    }
  };

  const handleSendSellerMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellerMessageInput.trim()) return;
    setSellerMessageSent(true);
    setTimeout(() => {
      setSellerMessageSent(false);
      setIsChatSellerOpen(false);
      setSellerMessageInput('');
      showToast(`Message sent to ${product.seller.name}!`);
    }, 1000);
  };

  // Real Estate live mortgage calculation
  const mortgageLoanAmount = Math.max(0, product.priceRaw * (1 - downPaymentPercent / 100));
  const monthlyRate = 0.145 / 12;
  const totalMonths = mortgageYears * 12;
  const estimatedMonthlyPayment =
    mortgageLoanAmount > 0
      ? Math.round(
          (mortgageLoanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
            (Math.pow(1 + monthlyRate, totalMonths) - 1)
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-[#f1f3f7] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-amber-500/30 selection:text-amber-900 dark:selection:text-amber-200 transition-colors duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white dark:bg-[#111522] border border-amber-500/50 dark:border-amber-400 text-amber-800 dark:text-amber-300 text-xs shadow-[0_12px_30px_rgba(32,22,8,0.14)] dark:shadow-[0_0_25px_rgba(234,179,8,0.4)]">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER (Matches AutomotiveDetailPage + beho UG Branding) */}
      <header className="sticky top-0 z-40 w-full bg-[#fcfaf5]/95 dark:bg-[#07090f]/95 border-b border-stone-200/90 dark:border-white/[0.08] shadow-[0_2px_14px_rgba(32,22,8,0.04)] dark:shadow-none px-4 py-2.5">
        <div className="flex items-center justify-between gap-4 max-w-[1720px] mx-auto w-full">
          {/* Logo & UG Tag */}
          <div
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
            onClick={onGoHome}
          >
            <BehoBrandLockup iconSize={22} wordmarkHeight={16} framed={true} />
            <span className="hidden sm:block text-[10px] text-stone-500 dark:text-neutral-400 tracking-wider">
              {product.sectorLabel} • Verified Showcase
            </span>
          </div>

          {/* Search Bar with Uganda Flag Emblem */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (headerSearch.trim() && onSearchSubmit) {
                onSearchSubmit(headerSearch.trim());
              }
            }}
            className="hidden md:flex flex-1 max-w-xl mx-4"
          >
            <div className="relative w-full flex items-center bg-[#f7f4ec] dark:bg-[#0d101a] border border-stone-200 dark:border-white/10 rounded-full px-3.5 py-1.5 focus-within:border-amber-500/60 dark:focus-within:border-amber-400/60">
              <Search className="w-4 h-4 text-stone-400 dark:text-neutral-400 shrink-0" />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder={`Search ${product.sectorLabel.toLowerCase()}, brands, or categories...`}
                className="w-full bg-transparent text-xs text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none px-2"
              />
              <UgandaFlagBadge sizeClass="w-4 h-4 shrink-0" />
            </div>
          </form>

          {/* Navigation Links */}
          <nav className="hidden xl:flex items-center gap-6 text-xs text-stone-600 dark:text-neutral-300 font-medium">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-semibold cursor-pointer whitespace-nowrap"
            >
              <span>{product.sectorLabel}</span>
            </button>
            <button
              onClick={onGoHome}
              className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Marketplace Home
            </button>
            <button
              onClick={() => {
                if (onOpen3DShowroom) onOpen3DShowroom();
                else setIsShowroomModalOpen(true);
              }}
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>3D Showroom</span>
            </button>
            <button
              onClick={() => setIsChatSellerOpen(true)}
              className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Verified Seller
            </button>
          </nav>

          {/* User Profile & Cart Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => showToast('Notifications synced for Uganda')}
              aria-label="Notifications"
              className="relative p-1.5 text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
            </button>

            <button
              onClick={handleToggleFav}
              aria-label="Toggle Wishlist"
              className="p-1.5 text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
              />
            </button>

            <button
              onClick={() => (onOpenCart ? onOpenCart() : handlePrimaryOrder())}
              aria-label="Shopping Cart"
              className="relative p-1.5 text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-black text-[9px] font-extrabold flex items-center justify-center shadow-md tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Avatar */}
            <button
              type="button"
              onClick={() => onOpenProfile?.()}
              className="flex items-center gap-2 pl-2 border-l border-stone-200 dark:border-white/10 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 p-0.5">
                <div className="w-full h-full rounded-full bg-white dark:bg-[#090c14] flex items-center justify-center text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  IK
                </div>
              </div>
              <div className="hidden lg:block text-left text-xs leading-tight">
                <div className="font-semibold text-stone-900 dark:text-white">Imran Kallisa</div>
                <div className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                  ★ Premium
                </div>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* 2. BREADCRUMBS BAR */}
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-neutral-400">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <button
            onClick={onGoHome}
            className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Home
          </button>
          <span>›</span>
          <button
            onClick={() => {
              if (onNavigateCategory && product.sector !== 'Green Energy') {
                onNavigateCategory(product.sector);
              } else {
                onBack();
              }
            }}
            className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            {product.sectorLabel}
          </button>
          <span>›</span>
          <span className="text-stone-900 dark:text-white font-medium truncate max-w-[200px] sm:max-w-md">
            {product.title}
          </span>
        </div>

        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* 3. HERO SHOWCASE SECTION (Gallery + Info/Purchase + Contextual beho AI) */}
      <main className="w-full max-w-[1720px] mx-auto px-3 sm:px-5 lg:px-6 py-2 flex-1 flex flex-col gap-5 text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* A. LEFT THUMBNAIL STRIP (xl:col-span-1) */}
          <div className="hidden xl:flex xl:col-span-1 flex-col gap-2">
            {galleryImages.slice(0, 5).map((imgUrl, idx) => {
              const isActive = activeImageIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`mkt-media-stage relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-stone-900 dark:bg-[#0c0f18] transition-all cursor-pointer ${
                    isActive
                      ? 'border-2 border-amber-500 dark:border-amber-400 shadow-[0_8px_18px_rgba(180,83,9,0.28)] dark:shadow-[0_0_14px_rgba(234,179,8,0.5)] scale-[1.02]'
                      : 'border border-stone-300 dark:border-white/10 opacity-85 dark:opacity-75 hover:opacity-100 hover:border-amber-500/60 dark:hover:border-white/30'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.title} view ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="mkt-dark-card-img w-full h-full object-cover"
                  />
                </button>
              );
            })}

            <button
              onClick={() => setIsFullscreenGalleryOpen(true)}
              className="w-full py-2.5 rounded-xl bg-white dark:bg-[#0c0f18] border border-stone-200 dark:border-white/10 hover:border-amber-500/60 dark:hover:border-amber-400/50 text-stone-700 dark:text-neutral-300 hover:text-amber-700 dark:hover:text-amber-300 font-bold text-xs flex items-center justify-center transition-colors cursor-pointer shadow-sm dark:shadow-none"
            >
              +{galleryImages.length + product.detailGallery.length}
            </button>
          </div>

          {/* B. MAIN CINEMATIC 3D / SHOWCASE STAGE (lg:col-span-7 xl:col-span-7) */}
          <div className="col-span-1 lg:col-span-7 xl:col-span-7 flex flex-col">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-gradient-to-b from-[#171b29] via-[#0c101b] to-[#06080f] dark:from-[#131724] dark:via-[#090c14] dark:to-[#05070c] border border-amber-500/45 dark:border-amber-500/25 shadow-[0_18px_42px_rgba(32,22,8,0.18)] dark:shadow-[0_8px_40px_rgba(0,0,0,0.8)] flex items-center justify-center cursor-grab active:cursor-grabbing select-none group touch-pan-y"
            >
              {/* Ambient Stage Spotlight */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-500/15 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-[8%] w-[70%] h-[18%] rounded-[100%] border border-amber-400/30 shadow-[0_0_30px_rgba(234,179,8,0.28)] pointer-events-none" />

              {/* Top-Left Sector Indicator */}
              <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 border border-white/15 text-[10px] font-bold text-white">
                <span>{product.sectorLabel}</span>
                <span className="text-amber-400">·</span>
                <span className="text-amber-300">{product.category}</span>
              </div>

              {/* Top-Right Badge inside stage */}
              <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 border border-amber-400/35 text-[10px] font-bold text-amber-300 shadow-md">
                <Box className="w-3.5 h-3.5 text-amber-400" />
                <span>Real-time 3D</span>
              </div>

              {/* Displayed Product Visual with Interactive 360° Perspective */}
              <div
                style={{
                  transform: `perspective(1000px) rotateY(${rotationAngle}deg)`,
                  transition: isDragging ? 'none' : 'transform 0.25s ease-out',
                }}
                className="relative w-[92%] h-[92%] flex items-center justify-center p-2"
              >
                <img
                  src={currentDisplayImage}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className={`mkt-dark-card-img max-w-full max-h-full rounded-xl object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.85)] transition-all duration-300 ${
                    showWireframe ? 'opacity-75 invert hue-rotate-180' : ''
                  }`}
                />
              </div>

              {/* Right Vertical Action Strip inside stage */}
              <div className="absolute right-3.5 top-14 bottom-14 hidden sm:flex flex-col justify-between items-end z-20">
                <div className="flex flex-col gap-1.5">
                  {galleryImages.slice(1, 5).map((angImg, aIdx) => (
                    <button
                      key={aIdx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImageIndex(aIdx + 1);
                      }}
                      className={`w-12 h-8 rounded-lg overflow-hidden border bg-black/50 transition-all cursor-pointer ${
                        activeImageIndex === aIdx + 1
                          ? 'border-amber-400 scale-105'
                          : 'border-white/25 hover:border-amber-400'
                      }`}
                    >
                      <img
                        src={angImg}
                        alt={`${product.title} angle ${aIdx + 2}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>

                {/* Tailored Stage CTA Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsShowroomModalOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-black/80 border border-amber-400/50 hover:border-amber-400 text-amber-300 font-bold text-[10px] flex items-center gap-1.5 shadow-lg cursor-pointer hover:bg-black transition-colors whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                  <span>{product.stageCtaLabel}</span>
                </button>
              </div>

              {/* Bottom-Left inside stage */}
              <div className="absolute bottom-3 left-3.5 z-20 hidden sm:flex items-center gap-1.5 text-neutral-300 text-[10px] bg-black/65 px-2.5 py-1 rounded-full border border-white/10 pointer-events-none">
                <RotateCcw className="w-3 h-3 text-amber-400" />
                <span className="font-semibold text-white">360°</span>
                <span className="text-neutral-300">Drag to rotate</span>
              </div>

              {/* Bottom-Center Floating Control Dock */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-[#0b0e17]/90 border border-amber-500/30 rounded-full p-1 shadow-2xl">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIs3DMode(!is3DMode);
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                    is3DMode
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-[0_0_12px_rgba(234,179,8,0.5)]'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  <Box className="w-3 h-3" />
                  <span>3D</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowWireframe(!showWireframe);
                  }}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    showWireframe ? 'text-amber-400 bg-white/10' : 'text-neutral-400 hover:text-white'
                  }`}
                  title="Toggle Blueprint Mode"
                >
                  <Layers className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFullscreenGalleryOpen(true);
                  }}
                  className="p-1.5 rounded-full text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  title="Fullscreen Gallery"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setRotationAngle((prev) => prev + 90);
                  }}
                  className="p-1.5 rounded-full text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  title="Rotate 90°"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Mobile & Tablet Thumbnails Row */}
            <div className="flex xl:hidden items-center gap-2 mt-2 overflow-x-auto pb-1 no-scrollbar">
              {galleryImages.slice(0, 6).map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`mkt-media-stage w-16 h-12 rounded-lg overflow-hidden border shrink-0 bg-stone-900 cursor-pointer ${
                    activeImageIndex === idx
                      ? 'border-amber-500 dark:border-amber-400 ring-1 ring-amber-400'
                      : 'border-stone-300 dark:border-white/10 opacity-80 dark:opacity-70'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`thumb ${idx + 1}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="mkt-dark-card-img w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Catalogue Photo-Only Watermarked Download Bar (No Video) */}
            <button
              type="button"
              disabled={photoDownloadBusy}
              onClick={() => void handleDownloadWatermarkedPhotos()}
              className="mt-2.5 w-full min-h-[44px] px-4 py-2 rounded-xl border border-amber-500/45 dark:border-[#f2cf72]/45 bg-white dark:bg-gradient-to-r dark:from-[#13110c] dark:via-[#1b160d] dark:to-[#110f0b] hover:border-amber-600 dark:hover:border-[#f6d97e] text-stone-900 dark:text-white flex items-center justify-between gap-2.5 shadow-sm dark:shadow-[0_6px_18px_rgba(0,0,0,0.45)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-90"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-amber-500/12 dark:bg-[#f2cf72]/15 border border-amber-500/35 dark:border-[#f2cf72]/45 flex items-center justify-center shrink-0 text-amber-700 dark:text-[#f6d97e]">
                  {photoDownloadBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : photoDownloadProgress?.phase === 'done' ? (
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                </span>
                <div className="min-w-0 text-left">
                  <div className="text-xs font-bold leading-tight truncate">
                    {photoDownloadBusy && photoDownloadProgress
                      ? photoDownloadProgress.detail
                      : photoDownloadProgress?.phase === 'done'
                      ? photoDownloadProgress.detail
                      : 'Download Product Photos (Watermarked)'}
                  </div>
                  <div className="text-[10px] text-stone-500 dark:text-[#f2cf72]/85 leading-tight truncate mt-0.5">
                    Saves photos only to device · Includes {product.seller.name} seller watermark
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/12 dark:bg-[#f2cf72]/15 border border-amber-500/35 dark:border-[#f2cf72]/35 text-[10px] font-bold text-amber-800 dark:text-[#f6d97e] shrink-0 whitespace-nowrap">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{photoDownloadBusy ? `${photoDownloadProgress?.percent ?? 0}%` : 'Save Pics'}</span>
              </span>
            </button>
          </div>

          {/* C. RIGHT: PRODUCT INFORMATION & PURCHASE PANEL (lg:col-span-5 xl:col-span-4) */}
          <div className="col-span-1 lg:col-span-5 xl:col-span-4 flex flex-col justify-between bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-amber-500/25 rounded-2xl p-4 sm:p-5 shadow-[0_12px_30px_rgba(32,22,8,0.07)] dark:shadow-[0_4px_25px_rgba(0,0,0,0.6)]">
            <div>
              {/* Badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-extrabold text-[10px] tracking-wide shadow-sm">
                  {product.badge}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-500/12 dark:bg-sky-500/15 border border-sky-500/35 dark:border-sky-400/40 text-sky-700 dark:text-sky-300 font-semibold text-[10px] flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                  <span>Verified {product.sector === 'Real Estate' ? 'Agency' : 'Seller'}</span>
                </span>
              </div>

              {/* Title & Subtitle */}
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-white tracking-tight mt-2.5 font-['Outfit'] leading-snug">
                {product.title}
              </h1>
              <p className="text-xs text-stone-500 dark:text-neutral-400 mt-0.5 font-medium">
                {product.subtitle}
              </p>

              {/* Rating & Availability */}
              <div className="flex items-center gap-2 mt-2 text-xs flex-wrap">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.floor(product.rating)
                          ? 'fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400'
                          : 'fill-stone-300 dark:fill-neutral-700 text-stone-300 dark:text-neutral-700'
                      }`}
                    />
                  ))}
                  <span className="font-bold text-stone-900 dark:text-white ml-1 tabular-nums">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-stone-500 dark:text-neutral-400 text-[11px]">
                    ({product.reviewsCount} reviews)
                  </span>
                </div>
                <span className="text-stone-400 dark:text-neutral-500">·</span>
                <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                  {product.availabilityLabel}
                </span>
              </div>

              {/* Price & Discount/Negotiable */}
              <div className="mt-3 flex items-baseline gap-2.5 flex-wrap">
                <div className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white font-['Outfit'] tracking-tight tabular-nums">
                  {product.price}
                </div>
                {product.originalPrice && (
                  <span className="text-xs text-stone-400 dark:text-neutral-500 line-through tabular-nums">
                    {product.originalPrice}
                  </span>
                )}
                {product.isNegotiable && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/12 dark:bg-amber-400/15 border border-amber-500/35 dark:border-amber-400/30 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                    Negotiable
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-xs text-stone-600 dark:text-neutral-300 mt-2 leading-relaxed line-clamp-3">
                {product.description}
              </p>

              {/* Inline Sector Finish / Color & Option Selector */}
              <div className="mt-3 pt-2.5 border-t border-stone-200 dark:border-white/[0.08] space-y-2.5">
                {product.colors && product.colors.length > 0 && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-semibold text-stone-600 dark:text-neutral-300 truncate">
                      Finish: <strong className="text-stone-900 dark:text-white">{activeColor?.name}</strong>
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {product.colors.map((c, idx) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColorIndex(idx)}
                          title={c.name}
                          style={{ backgroundColor: c.hex }}
                          className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                            selectedColorIndex === idx
                              ? 'ring-2 ring-amber-500 dark:ring-amber-400 ring-offset-2 ring-offset-white dark:ring-offset-[#0b0e17] scale-110'
                              : 'ring-1 ring-stone-300 dark:ring-white/25 opacity-80 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {product.options.length > 0 && (
                  <div>
                    <div className="text-[10px] font-semibold text-stone-500 dark:text-neutral-400 mb-1">
                      {product.optionsLabel}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {product.options.slice(0, 4).map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOptionIndex(idx)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer ${
                            selectedOptionIndex === idx
                              ? 'bg-amber-400 text-neutral-950 border-amber-500 font-bold'
                              : 'bg-[#f7f4ec] dark:bg-white/[0.04] text-stone-700 dark:text-neutral-300 border-stone-200 dark:border-white/10 hover:border-amber-500/50'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Key Spec Quick Badges */}
              <div className="grid grid-cols-4 gap-1.5 mt-3 pt-3 border-t border-stone-200 dark:border-white/[0.08] text-center">
                {product.specBadges.map((sb, idx) => (
                  <div
                    key={idx}
                    className="p-1.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5 flex flex-col items-center justify-center"
                  >
                    <span className="text-[10.5px] font-bold text-stone-900 dark:text-white truncate w-full">
                      {sb.value}
                    </span>
                    <span className="text-[9px] text-stone-500 dark:text-neutral-400 truncate w-full">
                      {sb.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTAs and Interaction Buttons */}
            <div className="mt-4 space-y-2">
              <button
                onClick={handlePrimaryOrder}
                className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs sm:text-sm shadow-[0_6px_18px_rgba(180,83,9,0.28)] dark:shadow-[0_4px_20px_rgba(234,179,8,0.35)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{product.primaryCtaLabel}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    if (onOpenMessenger) {
                      onOpenMessenger(product.seller.name, product.id);
                    } else {
                      setIsChatSellerOpen(true);
                    }
                  }}
                  className="py-2 px-3 rounded-full bg-[#f7f4ec] dark:bg-[#121624] hover:bg-amber-500/15 dark:hover:bg-[#181d2e] border border-amber-500/45 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 hover:text-stone-900 dark:hover:text-white font-bold text-[11px] transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span className="truncate">Chat Seller</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsContactSellerOpen(true)}
                  className="py-2 px-3 rounded-full bg-emerald-500/12 dark:bg-emerald-500/15 hover:bg-emerald-500/20 border border-emerald-500/45 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">Contact Seller</span>
                </button>
              </div>

              {/* Secondary 3 Actions: Wishlist, Compare, Share */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <button
                  onClick={handleToggleFav}
                  className={`py-1.5 px-2 rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'bg-red-500/10 border-red-500/40 text-red-600 dark:text-red-400'
                      : 'bg-[#f7f4ec] dark:bg-white/[0.04] border-stone-200 dark:border-white/10 text-stone-700 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  <span className="text-[10px] font-medium">Wishlist</span>
                </button>

                <button
                  onClick={() => setIsCompareOpen(true)}
                  className="py-1.5 px-2 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 text-stone-700 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5 text-stone-500 dark:text-neutral-400" />
                  <span className="text-[10px] font-medium">Compare</span>
                </button>

                <button
                  onClick={handleShare}
                  className="py-1.5 px-2 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 text-stone-700 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-stone-500 dark:text-neutral-400" />
                  <span className="text-[10px] font-medium">Share</span>
                </button>
              </div>

              {/* 3 Tailored Trust Assurances */}
              <div className="pt-2 border-t border-stone-200 dark:border-white/[0.08] flex items-center justify-between gap-1 text-[9.5px] text-stone-600 dark:text-neutral-400">
                <div className="flex items-center gap-1 truncate">
                  <Lock className="w-3 h-3 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{product.trustAssurances[0]}</span>
                </div>
                <div className="flex items-center gap-1 truncate">
                  <ShieldCheck className="w-3 h-3 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{product.trustAssurances[1]}</span>
                </div>
                <div className="flex items-center gap-1 truncate">
                  <CheckCircle2 className="w-3 h-3 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{product.trustAssurances[2]}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. PRODUCT INFORMATION TABS BAR (Similar Products First) */}
        <div className="border-b border-stone-200 dark:border-white/[0.08] mt-2">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar text-xs sm:text-sm font-semibold text-stone-500 dark:text-neutral-400">
            {(
              [
                'Similar Products',
                'Overview',
                'Specifications',
                'Features',
                'Reviews',
                'Seller Info',
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2.5 transition-colors relative shrink-0 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-amber-700 dark:text-amber-400 font-bold'
                      : 'hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <span>{tab}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-amber-500 to-amber-600 dark:from-amber-400 dark:to-amber-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. TABBED CONTENT PANELS */}
        <div className="pb-6">
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Card: Sector Headline + 4 Key Metrics + 3D Tour Banner (col-span-4) */}
              <div className="col-span-1 lg:col-span-4 flex flex-col justify-between rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-amber-500/20 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                <div>
                  <h3 className="text-lg font-bold text-stone-900 dark:text-white font-['Outfit']">
                    {product.overviewHeadline}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-neutral-300 mt-2 leading-relaxed">
                    {product.overviewText}
                  </p>

                  {/* 4 Tailored Stat Metric Boxes */}
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {product.keyMetrics.map((metric, mIdx) => (
                      <div
                        key={mIdx}
                        className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5"
                      >
                        <div className="text-sm font-extrabold text-amber-700 dark:text-amber-400 font-['Outfit'] truncate tabular-nums">
                          {metric.value}
                        </div>
                        <div className="text-[10px] text-stone-500 dark:text-neutral-400 mt-0.5">
                          {metric.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom 3D Interactive Tour Banner */}
                <div className="relative mt-4 rounded-xl overflow-hidden border border-amber-500/35 dark:border-amber-500/30 bg-[#f7f4ec] dark:bg-[#121625] p-3 flex items-center justify-between gap-2 shadow-sm dark:shadow-md">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-amber-500/15 dark:bg-amber-400/20 border border-amber-500 dark:border-amber-400 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
                      <Play className="w-3.5 h-3.5 fill-amber-600 dark:fill-amber-400 ml-0.5" />
                    </div>
                    <div className="text-left min-w-0">
                      <div className="text-xs font-bold text-stone-900 dark:text-white truncate">
                        Experience in 3D
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-neutral-400 truncate">
                        {product.stageCtaLabel}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsShowroomModalOpen(true)}
                    className="py-1.5 px-3 rounded-full bg-amber-400 text-black font-bold text-[10px] hover:brightness-110 cursor-pointer shadow-sm shrink-0 whitespace-nowrap"
                  >
                    Launch 3D Tour
                  </button>
                </div>
              </div>

              {/* Middle Card: Key Features (col-span-4) */}
              <div className="col-span-1 lg:col-span-4 rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] pb-2 border-b border-stone-200 dark:border-white/[0.08]">
                  Key Highlights &amp; Advantages
                </h3>
                <div className="mt-3 space-y-3">
                  {product.keyFeatures.map((kf, kfIdx) => (
                    <div key={kfIdx} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-amber-500/12 dark:bg-amber-400/10 border border-amber-500/35 dark:border-amber-400/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-900 dark:text-white">
                          {kf.title}
                        </div>
                        <div className="text-[11px] text-stone-600 dark:text-neutral-400 mt-0.5 leading-snug">
                          {kf.description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Card: Tailored 2x2 Detail Gallery + Sector Customizer CTA (col-span-4) */}
              <div className="col-span-1 lg:col-span-4 flex flex-col justify-between rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] pb-2 border-b border-stone-200 dark:border-white/[0.08]">
                    {product.detailGalleryTitle}
                  </h3>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    {product.detailGallery.map((viewItem, vIdx) => (
                      <div
                        key={vIdx}
                        onClick={() => {
                          setActiveImageIndex(vIdx % galleryImages.length);
                          setIsFullscreenGalleryOpen(true);
                        }}
                        className="mkt-media-stage relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 dark:border-white/10 bg-stone-900 dark:bg-black cursor-pointer group"
                      >
                        <img
                          src={viewItem.image}
                          alt={viewItem.label}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute bottom-1 left-1.5 text-[9px] font-semibold text-white bg-black/70 px-1.5 py-0.5 rounded">
                          {viewItem.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sector-Tailored Customizer / Planner CTA Banner */}
                <div className="mt-4 pt-3 border-t border-stone-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-stone-900 dark:text-white truncate">
                      {product.customizerTitle}
                    </div>
                    <div className="text-[10px] text-stone-500 dark:text-neutral-400 truncate">
                      {product.customizerSubtitle}
                    </div>
                  </div>
                  <button
                    onClick={() => setIsCustomizerOpen(true)}
                    className="py-1.5 px-3 rounded-full bg-[#f7f4ec] dark:bg-[#141824] hover:bg-amber-400 hover:text-black border border-amber-500/45 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 font-bold text-[10px] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {product.customizerCtaLabel}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Specifications' && (
            <div className="rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 space-y-6 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none">
              {Object.entries(product.specifications).map(([sectionTitle, specsObj]) => (
                <div key={sectionTitle}>
                  <h4 className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-2.5">
                    {sectionTitle}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {Object.entries(specsObj).map(([specKey, specVal]) => (
                      <div
                        key={specKey}
                        className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.02] border border-stone-200/80 dark:border-white/5 flex items-center justify-between gap-4"
                      >
                        <span className="text-stone-500 dark:text-neutral-400 shrink-0">{specKey}</span>
                        <span className="font-semibold text-stone-900 dark:text-white text-right">
                          {specVal}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Features' && (
            <div className="rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none">
              <h4 className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-3">
                Included Specifications &amp; Craftsmanship
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {product.keyFeatures.map((feat, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-stone-900 dark:text-white">{feat.title}</div>
                      <div className="text-[11px] text-stone-600 dark:text-neutral-400 mt-0.5 leading-snug">
                        {feat.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'Reviews' && (
            <div className="rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 space-y-4 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/[0.08]">
                <div>
                  <h4 className="text-sm font-bold text-stone-900 dark:text-white">
                    Verified Buyer Reviews &amp; Ratings
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-neutral-400">
                    Authenticated beho Uganda deliveries &amp; inspections
                  </p>
                </div>
                <div className="text-xl font-black text-amber-700 dark:text-amber-400 tabular-nums">
                  {product.rating.toFixed(1)} / 5.0
                </div>
              </div>

              <div className="space-y-3">
                {product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5 text-xs"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="font-bold text-stone-900 dark:text-white flex items-center gap-2">
                        <span>{rev.author}</span>
                        {rev.verifiedPurchase && (
                          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                            · Verified Buyer
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-stone-500 dark:text-neutral-400">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i < rev.rating
                              ? 'fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400'
                              : 'fill-stone-300 dark:fill-neutral-700 text-stone-300 dark:text-neutral-700'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-stone-600 dark:text-neutral-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'Seller Info' && (
            <div className="rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none">
              <div
                onClick={() =>
                  onOpenSellerProfile?.({
                    name: canonicalSeller?.displayName || product.seller.name,
                    tier: product.seller.tier,
                    location: product.seller.location,
                    distance: product.seller.distance,
                    phone: product.seller.phone,
                    rating: product.seller.rating,
                    reviewsCount: product.seller.reviewsCount,
                    responseTime: product.seller.responseTime,
                    verified: product.seller.verified,
                    sector: product.sector,
                    originProductId: product.id,
                    originProductTitle: product.title,
                    canonicalSellerId: canonicalSeller?.id,
                    canonicalSlug: canonicalSeller?.slug,
                  })
                }
                className="flex items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-white/[0.08] cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-extrabold text-sm shrink-0">
                    {product.seller.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-stone-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                      <span>{product.seller.name}</span>
                      <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    </div>
                    <div className="text-xs text-amber-700 dark:text-amber-400">{product.seller.tier}</div>
                  </div>
                </div>
                {canonicalSellerHref ? (
                  <a
                    href={canonicalSellerHref}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onOpenSellerProfile?.({
                        name: canonicalSeller?.displayName || product.seller.name,
                        tier: product.seller.tier,
                        location: product.seller.location,
                        distance: product.seller.distance,
                        phone: product.seller.phone,
                        rating: product.seller.rating,
                        reviewsCount: product.seller.reviewsCount,
                        responseTime: product.seller.responseTime,
                        verified: product.seller.verified,
                        sector: product.sector,
                        originProductId: product.id,
                        originProductTitle: product.title,
                        canonicalSellerId: canonicalSeller?.id,
                        canonicalSlug: canonicalSeller?.slug,
                      });
                    }}
                    className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1 shrink-0"
                  >
                    View Profile
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1 shrink-0">
                    View Profile
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-xs">
                <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                  <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Showroom Location</div>
                  <div className="font-semibold text-stone-900 dark:text-white mt-1">
                    {product.seller.location}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                  <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Proximity / Tours</div>
                  <div className="font-semibold text-stone-900 dark:text-white mt-1">
                    {product.seller.distance}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                  <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Direct Concierge Phone</div>
                  <div className="font-semibold text-amber-700 dark:text-amber-300 mt-1">
                    {product.seller.phone}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                  <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Response Speed</div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                    {product.seller.responseTime}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => {
                    if (onOpenMessenger) {
                      onOpenMessenger(product.seller.name, product.id);
                    } else {
                      setIsChatSellerOpen(true);
                    }
                  }}
                  className="py-2.5 px-5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs flex items-center gap-2 shadow-lg hover:brightness-110 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-black" />
                  <span>Chat Directly with {product.seller.name}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsContactSellerOpen(true)}
                  className="py-2.5 px-5 rounded-full bg-emerald-500/12 dark:bg-emerald-500/15 hover:bg-emerald-500/20 border border-emerald-500/45 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Contact Seller (Phone &amp; WhatsApp)</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'Similar Products' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-stone-900 dark:text-white font-['Outfit']">
                    Similar in {product.sectorLabel}
                  </h3>
                  <p className="text-[11px] text-stone-500 dark:text-neutral-400">
                    Verified beho listings matching {product.category} &amp; {product.sectorLabel}
                  </p>
                </div>
                <span className="text-[10.5px] font-semibold text-stone-500 dark:text-neutral-400 tabular-nums shrink-0">
                  {orderedSimilarProducts.length} listings
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {orderedSimilarProducts.map(({ item: rel, meta: sellerMeta, isPinnedPremium }) => {
                  const isRelWishlisted =
                    wishlistIds.includes(rel.id) || wishlistIds.includes(`mkt-${rel.id}`);
                  return (
                    <div
                      key={rel.id}
                      onClick={() => onNavigateProduct(rel.id)}
                      className={`group rounded-2xl p-2 sm:p-2.5 transition-all duration-200 flex flex-col justify-between cursor-pointer ${getCatalogueCardSurfaceClasses(
                        isPinnedPremium
                      )}`}
                    >
                      <div className="mkt-media-stage relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-900 dark:bg-black/80 border border-stone-200/80 dark:border-white/5">
                        <img
                          src={rel.image}
                          alt={rel.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />

                        <div className="absolute top-1.5 left-1.5 z-10">
                          {isPinnedPremium ? (
                            <PinnedPremiumCornerTag />
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-black/78 border border-white/15 text-[9px] font-bold text-amber-300 tracking-wide">
                              {rel.sectorLabel}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist?.(rel.id);
                          }}
                          aria-label="Toggle wishlist"
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/75 hover:bg-black/95 border border-white/20 flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-95"
                          title="Wishlist"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 transition-colors ${
                              isRelWishlisted
                                ? 'fill-rose-500 text-rose-500'
                                : 'text-neutral-200 hover:text-white'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="mt-2 flex-1 flex flex-col justify-between">
                        <div>
                          <h5 className="text-xs font-bold text-stone-900 dark:text-white tracking-tight line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                            {rel.title}
                          </h5>
                          <div className="text-[10px] text-stone-500 dark:text-neutral-400 mt-0.5 truncate">
                            {rel.category}
                          </div>

                          <div className="flex items-baseline justify-between gap-1 mt-1.5">
                            <span
                              className={`text-[11.5px] font-extrabold tabular-nums truncate ${
                                isPinnedPremium
                                  ? 'text-rose-700 dark:text-rose-300'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {rel.price}
                            </span>
                            <div className="flex items-center gap-0.5 text-[9px] text-stone-500 dark:text-neutral-400 shrink-0 tabular-nums">
                              <span className="text-amber-500 dark:text-amber-400">★</span>
                              <span className="text-stone-900 dark:text-white font-semibold">
                                {rel.rating.toFixed(1)}
                              </span>
                              <span>({rel.reviewsCount})</span>
                            </div>
                          </div>
                        </div>

                        <SellerCardTrustMeta
                          meta={sellerMeta}
                          isPinnedPremium={isPinnedPremium}
                          compact
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 6. BOTTOM ROW: SELLER CARD & EXPLORE MORE IN SECTOR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pb-12">
          {/* Seller Profile Card (lg:col-span-8) — Clicking opens High-End SellerProfilePage */}
          <div
            onClick={() =>
              onOpenSellerProfile?.({
                name: canonicalSeller?.displayName || product.seller.name,
                tier: product.seller.tier,
                location: product.seller.location,
                distance: product.seller.distance,
                phone: product.seller.phone,
                rating: product.seller.rating,
                reviewsCount: product.seller.reviewsCount,
                responseTime: product.seller.responseTime,
                verified: product.seller.verified,
                sector: product.sector,
                originProductId: product.id,
                originProductTitle: product.title,
                canonicalSellerId: canonicalSeller?.id,
                canonicalSlug: canonicalSeller?.slug,
              })
            }
            className="col-span-1 lg:col-span-8 rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 hover:border-amber-500/70 dark:hover:border-amber-400/50 p-4 sm:p-5 flex flex-col justify-between shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none cursor-pointer transition-colors group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400/20 to-emerald-500/15 border border-amber-500/40 dark:border-amber-400/35 flex items-center justify-center text-amber-800 dark:text-amber-300 font-extrabold text-base shrink-0">
                  {product.seller.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-stone-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                    <span>{product.seller.name}</span>
                    <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  </div>
                  <div className="text-xs text-amber-700 dark:text-amber-400">
                    ★ {product.seller.tier}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5 flex-wrap">
                    <Star className="w-3 h-3 fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400" />
                    <span>
                      {product.seller.rating} ({product.seller.reviewsCount} reviews)
                    </span>
                    <span className="mx-1">·</span>
                    <MapPin className="w-3 h-3 text-stone-400 dark:text-neutral-400" />
                    <span>{product.seller.location}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsContactSellerOpen(true);
                  }}
                  className="py-1.5 px-3.5 rounded-full bg-emerald-500/12 dark:bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/45 text-emerald-800 dark:text-emerald-300 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3 h-3" />
                  <span>Contact</span>
                </button>
                {canonicalSellerHref ? (
                  <a
                    href={canonicalSellerHref}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onOpenSellerProfile?.({
                        name: canonicalSeller?.displayName || product.seller.name,
                        tier: product.seller.tier,
                        location: product.seller.location,
                        distance: product.seller.distance,
                        phone: product.seller.phone,
                        rating: product.seller.rating,
                        reviewsCount: product.seller.reviewsCount,
                        responseTime: product.seller.responseTime,
                        verified: product.seller.verified,
                        sector: product.sector,
                        originProductId: product.id,
                        originProductTitle: product.title,
                        canonicalSellerId: canonicalSeller?.id,
                        canonicalSlug: canonicalSeller?.slug,
                      });
                    }}
                    className="py-1.5 px-4 rounded-full bg-[#f7f4ec] dark:bg-[#121624] hover:bg-amber-400 hover:text-black border border-amber-500/45 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Seller Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSellerProfile?.({
                        name: product.seller.name,
                        tier: product.seller.tier,
                        location: product.seller.location,
                        distance: product.seller.distance,
                        phone: product.seller.phone,
                        rating: product.seller.rating,
                        reviewsCount: product.seller.reviewsCount,
                        responseTime: product.seller.responseTime,
                        verified: product.seller.verified,
                        sector: product.sector,
                        originProductId: product.id,
                        originProductTitle: product.title,
                      });
                    }}
                    className="py-1.5 px-4 rounded-full bg-[#f7f4ec] dark:bg-[#121624] hover:bg-amber-400 hover:text-black border border-amber-500/45 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Seller Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-stone-200 dark:border-white/[0.08] text-[10px] text-stone-600 dark:text-neutral-300">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Verified Business</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>{product.seller.responseTime}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>{product.trustAssurances[2]}</span>
              </div>
            </div>
          </div>

          {/* Explore More in Sector (lg:col-span-4) */}
          <div className="col-span-1 lg:col-span-4 rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-4 flex flex-col justify-between shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-white/[0.08]">
              <span className="text-xs font-bold text-stone-900 dark:text-white">
                Explore More {product.sectorLabel}
              </span>
              <button
                onClick={onBack}
                className="text-[10px] font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-3">
              {relatedProducts.slice(0, 4).map((rel) => (
                <button
                  key={rel.id}
                  onClick={() => onNavigateProduct(rel.id)}
                  title={rel.title}
                  className="mkt-media-stage rounded-lg overflow-hidden border border-stone-200 dark:border-white/10 hover:border-amber-500 dark:hover:border-amber-400 aspect-[4/3] bg-stone-900 dark:bg-black transition-all cursor-pointer group"
                >
                  <img
                    src={rel.image}
                    alt={rel.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* MODAL 1: FULLSCREEN GALLERY LIGHTBOX */}
      {isFullscreenGalleryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 dark:bg-black/90 p-4"
          onClick={() => setIsFullscreenGalleryOpen(false)}
        >
          <div
            className="relative w-full max-w-5xl bg-white dark:bg-[#0b0e17] border border-amber-500/45 dark:border-amber-500/30 rounded-3xl overflow-hidden p-5 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsFullscreenGalleryOpen(false)}
              aria-label="Close gallery"
              className="absolute top-4 right-4 p-2 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-700 dark:text-white cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mkt-media-stage w-full aspect-[16/9] flex items-center justify-center bg-stone-950 dark:bg-black rounded-2xl overflow-hidden mb-4">
              <img
                src={currentDisplayImage}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="mkt-dark-card-img max-w-full max-h-full object-contain"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`mkt-media-stage w-20 h-14 rounded-lg overflow-hidden border shrink-0 bg-stone-900 cursor-pointer ${
                    activeImageIndex === i
                      ? 'border-amber-500 dark:border-amber-400 ring-1 ring-amber-400'
                      : 'border-stone-300 dark:border-white/20 opacity-75'
                  }`}
                >
                  <img
                    src={img}
                    alt={`Gallery ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="mkt-dark-card-img w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: 3D INTERACTIVE SHOWCASE MODAL */}
      {isShowroomModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 dark:bg-black/90 p-4"
          onClick={() => setIsShowroomModalOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl bg-white dark:bg-[#0b0e17] border border-amber-500/45 dark:border-amber-500/40 rounded-3xl overflow-hidden p-5 sm:p-6 text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsShowroomModalOpen(false)}
              aria-label="Close 3D stage"
              className="absolute top-4 right-4 p-2 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-700 dark:text-white cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <h3 className="text-base font-bold text-stone-900 dark:text-white font-['Outfit']">
                {product.stageCtaLabel}: {product.title}
              </h3>
            </div>
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-gradient-to-b from-[#161c2c] to-[#07090f] border border-amber-500/35 dark:border-white/10 flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-pan-y"
            >
              <div
                style={{ transform: `perspective(1000px) rotateY(${rotationAngle}deg)` }}
                className="relative w-full h-full flex items-center justify-center p-6 sm:p-8"
              >
                <img
                  src={currentDisplayImage}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="mkt-dark-card-img max-w-full max-h-full rounded-xl object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.9)]"
                />
              </div>
              <div className="absolute bottom-4 left-4 text-xs text-neutral-300 bg-black/65 px-3 py-1 rounded-full border border-white/10">
                Drag horizontally to rotate 360°
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-stone-600 dark:text-neutral-400">
                {product.title} · <strong className="text-amber-700 dark:text-amber-400">{product.price}</strong>
              </div>
              <button
                onClick={() => {
                  setIsShowroomModalOpen(false);
                  handlePrimaryOrder();
                }}
                className="py-2 px-5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs hover:brightness-110 cursor-pointer shadow-md"
              >
                {product.primaryCtaLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: CHAT WITH SELLER CONCIERGE */}
      {isChatSellerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 dark:bg-black/80 p-4"
          onClick={() => setIsChatSellerOpen(false)}
        >
          <div
            className="relative w-full max-w-md bg-white dark:bg-[#0c0f18] border border-amber-500/45 dark:border-amber-500/35 rounded-2xl p-5 text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsChatSellerOpen(false)}
              aria-label="Close seller chat"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-stone-100 dark:bg-white/10 text-stone-600 dark:text-neutral-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-200 dark:border-white/10">
              <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                {product.seller.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">{product.seller.name}</h4>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400">
                  {product.seller.responseTime} · {product.seller.location}
                </p>
              </div>
            </div>

            {sellerMessageSent ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-stone-900 dark:text-white">Inquiry Sent!</p>
                <p className="text-xs text-stone-500 dark:text-neutral-400 mt-1">
                  {product.seller.name} will reply shortly via beho Concierge.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendSellerMessage} className="mt-4 space-y-3">
                <div className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 text-[11px] text-stone-700 dark:text-neutral-300">
                  Inquiring about: <strong>{product.title}</strong> ({product.price})
                </div>
                <textarea
                  rows={3}
                  value={sellerMessageInput}
                  onChange={(e) => setSellerMessageInput(e.target.value)}
                  placeholder={`Ask ${product.seller.name} about availability, customization, or Kampala delivery...`}
                  className="w-full rounded-xl bg-[#f7f4ec] dark:bg-[#121624] border border-stone-200 dark:border-white/15 p-3 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs cursor-pointer shadow-md"
                >
                  Send Direct Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 4: SECTOR-TAILORED CUSTOMIZER / PLANNER MODAL */}
      {isCustomizerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 dark:bg-black/80 p-4"
          onClick={() => setIsCustomizerOpen(false)}
        >
          <div
            className="relative w-full max-w-lg bg-white dark:bg-[#0c0f18] border border-amber-500/45 dark:border-amber-500/35 rounded-2xl p-5 text-left shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsCustomizerOpen(false)}
              aria-label="Close customizer"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-stone-100 dark:bg-white/10 text-stone-600 dark:text-neutral-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-1">
              {product.sector === 'Real Estate' ? (
                <Calculator className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              ) : (
                <Sliders className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              )}
              <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                {product.customizerTitle}
              </h3>
            </div>
            <p className="text-xs text-stone-500 dark:text-neutral-400 mb-4">
              {product.customizerSubtitle}
            </p>

            {/* Real Estate Mortgage & Viewing Planner */}
            {product.sector === 'Real Estate' ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.04] border border-amber-500/30">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-stone-600 dark:text-neutral-300">Down Payment ({downPaymentPercent}%)</span>
                    <strong className="text-amber-700 dark:text-amber-400 tabular-nums">
                      UGX {Math.round((product.priceRaw * downPaymentPercent) / 100).toLocaleString()}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={60}
                    step={5}
                    value={downPaymentPercent}
                    onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-xs mt-3 mb-1">
                    <span className="text-stone-600 dark:text-neutral-300">Tenure ({mortgageYears} Years)</span>
                    <strong className="text-stone-900 dark:text-white tabular-nums">
                      Est. UGX {estimatedMonthlyPayment.toLocaleString()} / mo
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={20}
                    step={1}
                    value={mortgageYears}
                    onChange={(e) => setMortgageYears(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700 dark:text-neutral-300 flex items-center gap-1.5 mb-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Preferred Private Viewing Slot</span>
                  </label>
                  <select
                    value={preferredViewingSlot}
                    onChange={(e) => setPreferredViewingSlot(e.target.value)}
                    className="w-full rounded-xl bg-[#f7f4ec] dark:bg-[#121624] border border-stone-200 dark:border-white/15 px-3 py-2 text-xs text-stone-900 dark:text-white"
                  >
                    <option>Tomorrow · 10:30 AM EAT</option>
                    <option>Tomorrow · 3:00 PM EAT</option>
                    <option>This Saturday · 11:00 AM EAT</option>
                    <option>Virtual Video Walkthrough</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {product.colors && product.colors.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-stone-700 dark:text-neutral-300 mb-2">
                      Select Colour / Finish:{' '}
                      <span className="text-amber-700 dark:text-amber-400">{activeColor?.name}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((c, idx) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColorIndex(idx)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-2 cursor-pointer ${
                            selectedColorIndex === idx
                              ? 'border-amber-500 bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 font-bold'
                              : 'border-stone-200 dark:border-white/10 bg-[#f7f4ec] dark:bg-white/[0.03] text-stone-700 dark:text-neutral-300'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="text-xs font-semibold text-stone-700 dark:text-neutral-300 mb-2">
                    {product.optionsLabel}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOptionIndex(idx)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          selectedOptionIndex === idx
                            ? 'bg-amber-400 text-black border-amber-500'
                            : 'bg-[#f7f4ec] dark:bg-white/[0.04] border-stone-200 dark:border-white/10 text-stone-700 dark:text-neutral-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700 dark:text-neutral-300 block mb-1.5">
                    Special Request / Tailoring / Delivery Notes
                  </label>
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="e.g. Left chaise orientation, gift wrap, afternoon Kampala drop-off..."
                    className="w-full rounded-xl bg-[#f7f4ec] dark:bg-[#121624] border border-stone-200 dark:border-white/15 px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            )}

            <div className="mt-5 pt-3 border-t border-stone-200 dark:border-white/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCustomizerOpen(false)}
                className="px-4 py-2 rounded-full border border-stone-300 dark:border-white/15 text-xs font-semibold text-stone-700 dark:text-neutral-300 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCustomizerOpen(false);
                  handlePrimaryOrder();
                }}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs cursor-pointer shadow-md"
              >
                Apply &amp; {product.primaryCtaLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: SIDE-BY-SIDE SECTOR COMPARISON MODAL */}
      {isCompareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 dark:bg-black/80 p-4"
          onClick={() => setIsCompareOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white dark:bg-[#0c0f18] border border-amber-500/45 dark:border-amber-500/35 rounded-2xl p-5 text-left shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsCompareOpen(false)}
              aria-label="Close comparison"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-stone-100 dark:bg-white/10 text-stone-600 dark:text-neutral-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] mb-1">
              {product.sectorLabel} Comparison
            </h3>
            <p className="text-xs text-stone-500 dark:text-neutral-400 mb-4">
              Compare {product.title} side-by-side with other verified listings.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Current Product */}
              <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-amber-500/40 dark:border-amber-400/30">
                <div className="mkt-media-stage aspect-[4/3] rounded-lg overflow-hidden bg-stone-900 dark:bg-black mb-2">
                  <img
                    src={product.image}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    className="mkt-dark-card-img w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-bold text-sm text-stone-900 dark:text-white truncate">
                  {product.title}
                </h4>
                <div className="text-xs font-black text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
                  {product.price}
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-stone-600 dark:text-neutral-300">
                  {product.compareSummary.map((row) => (
                    <div key={row.label} className="flex justify-between gap-2">
                      <span className="text-stone-500 dark:text-neutral-400">{row.label}:</span>
                      <strong className="text-stone-900 dark:text-white text-right truncate">
                        {row.value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selectable Peer */}
              <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200 dark:border-white/10">
                <select
                  value={compareProduct.id}
                  onChange={(e) => setCompareTargetId(e.target.value)}
                  className="w-full bg-white dark:bg-[#121624] border border-stone-300 dark:border-white/20 rounded-lg p-1.5 text-xs text-stone-900 dark:text-white mb-2"
                >
                  {compareCandidates.map((cand) => (
                    <option key={cand.id} value={cand.id}>
                      {cand.title} ({cand.price})
                    </option>
                  ))}
                </select>

                <div className="mkt-media-stage aspect-[4/3] rounded-lg overflow-hidden bg-stone-900 dark:bg-black mb-2">
                  <img
                    src={compareProduct.image}
                    alt={compareProduct.title}
                    referrerPolicy="no-referrer"
                    className="mkt-dark-card-img w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-bold text-sm text-stone-900 dark:text-white truncate">
                  {compareProduct.title}
                </h4>
                <div className="text-xs font-black text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
                  {compareProduct.price}
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-stone-600 dark:text-neutral-300">
                  {compareProduct.compareSummary.map((row) => (
                    <div key={row.label} className="flex justify-between gap-2">
                      <span className="text-stone-500 dark:text-neutral-400">{row.label}:</span>
                      <strong className="text-stone-900 dark:text-white text-right truncate">
                        {row.value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTACT SELLER MODAL (PHONE & WHATSAPP) */}
      <ContactSellerModal
        isOpen={isContactSellerOpen}
        onClose={() => setIsContactSellerOpen(false)}
        sellerName={product.seller.name}
        sellerTier={product.seller.tier}
        sellerLocation={product.seller.location}
        phone={product.seller.phone}
        whatsapp={product.seller.phone}
        productTitle={product.title}
        onOpenChat={() => {
          if (onOpenMessenger) {
            onOpenMessenger(product.seller.name, product.id);
          } else {
            setIsChatSellerOpen(true);
          }
        }}
      />
    </div>
  );
};
