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
  Phone,
  Clock,
  X,
  Send,
  ExternalLink,
  Info,
  Lock,
  Play,
  Layers,
  Search,
  Bell,
  ShoppingCart,
  Download,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import {
  getAllVehicles,
  getVehicleById,
  getRelatedVehicles,
} from '../data/automotiveData';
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
import { resolvePublicSellerByName } from '../data/sellerRegistry';
import { isUserLocalListingId } from '../../utils/seoRouting';

interface AutomotiveDetailPageProps {
  vehicleId: string;
  onBackToCatalogue: () => void;
  onNavigateVehicle: (vehicleId: string) => void;
  onAddToCart: (item: any) => void;
  cartCount: number;
  wishlistIds?: string[];
  onToggleWishlist?: (id: string) => void;
  onOpenStoreModal?: () => void;
  onOpenMessenger?: (sellerId?: string, vehicleId?: string) => void;
  onOpenSellerProfile?: (seller: SellerProfilePayload) => void;
}

export const AutomotiveDetailPage: React.FC<AutomotiveDetailPageProps> = ({
  vehicleId,
  onBackToCatalogue,
  onNavigateVehicle,
  onAddToCart,
  cartCount,
  wishlistIds = [],
  onToggleWishlist,
  onOpenMessenger,
  onOpenSellerProfile,
}) => {
  const vehicle = getVehicleById(vehicleId);
  const canonicalSeller =
    vehicle && !isUserLocalListingId(vehicle.id)
      ? resolvePublicSellerByName(vehicle.seller.name)
      : null;
  const canonicalSellerHref = canonicalSeller
    ? `/seller/${encodeURIComponent(canonicalSeller.slug)}`
    : null;

  // Gallery and Stage state
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [is3DMode, setIs3DMode] = useState(true);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [showWireframe, setShowWireframe] = useState(false);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);

  // Tab State (Similar Products first & default active)
  const [activeTab, setActiveTab] = useState<
    'Similar Products' | 'Overview' | 'Specifications' | 'Features' | 'Reviews' | 'Seller Info'
  >('Similar Products');

  // Modals state
  const [isFullscreenGalleryOpen, setIsFullscreenGalleryOpen] = useState(false);
  const [isShowroomModalOpen, setIsShowroomModalOpen] = useState(false);
  const [isChatSellerOpen, setIsChatSellerOpen] = useState(false);
  const [isContactSellerOpen, setIsContactSellerOpen] = useState(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareWithVehicleId, setCompareWithVehicleId] = useState<string>('veh-6');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Local Wishlist state
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Direct dealer chat modal state
  const [sellerMessageInput, setSellerMessageInput] = useState('');
  const [sellerMessageSent, setSellerMessageSent] = useState(false);

  // Watermarked Photo-Only Download State
  const [photoDownloadBusy, setPhotoDownloadBusy] = useState(false);
  const [photoDownloadProgress, setPhotoDownloadProgress] =
    useState<MediaDownloadProgress | null>(null);

  // Reset view when vehicle changes
  useEffect(() => {
    setActiveImageIndex(0);
    setRotationAngle(0);
    setSelectedColorIndex(0);
    setActiveTab('Similar Products');
    setPhotoDownloadBusy(false);
    setPhotoDownloadProgress(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [vehicleId]);

  useEffect(() => {
    if (vehicle) {
      setIsWishlisted(wishlistIds.includes(vehicle.id));
    }
  }, [vehicle, wishlistIds]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-white flex flex-col items-center justify-center p-6 text-center transition-colors duration-300">
        <div className="w-16 h-16 rounded-full bg-amber-500/12 dark:bg-amber-500/10 border border-amber-500/35 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 mb-4">
          <Info className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold font-['Outfit']">Vehicle Not Found</h2>
        <p className="text-stone-500 dark:text-neutral-400 text-sm mt-2 max-w-md">
          The requested vehicle identifier does not exist or has been relocated.
        </p>
        <button
          onClick={onBackToCatalogue}
          className="mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs shadow-lg hover:brightness-110 cursor-pointer"
        >
          ← Return to Automotive Catalogue
        </button>
      </div>
    );
  }

  const allCatalogueVehicles = getAllVehicles();
  const relatedVehicles = getRelatedVehicles(vehicle.id);
  const similarVehiclePool = allCatalogueVehicles
    .filter((v) => v.id !== vehicle.id)
    .sort((a, b) => {
      const score = (v: typeof vehicle) =>
        (v.category === vehicle.category ? 2 : 0) + (v.brand === vehicle.brand ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 12);
  const orderedSimilarVehicles = orderWithPinnedPremium(
    similarVehiclePool,
    (v) => v.id,
    (v) => ({
      location: v.seller?.location,
      sellerName: v.seller?.name,
      isUserPosted: v.id.startsWith('user-prod-'),
    }),
    2
  );
  const compareVehicle = getVehicleById(compareWithVehicleId) || relatedVehicles[0];

  // Gallery images array with fallback
  const galleryImages =
    vehicle.gallery && vehicle.gallery.length > 0
      ? vehicle.gallery
      : [vehicle.image, vehicle.fullCardImage || vehicle.image];

  const currentDisplayImage = galleryImages[activeImageIndex] || vehicle.image;

  // Handlers for 3D Drag Rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!is3DMode) return;
    setIsDragging(true);
    setDragStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !is3DMode) return;
    const delta = e.clientX - dragStartX;
    setRotationAngle((prev) => prev + delta * 0.4);
    setDragStartX(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleBuyNow = () => {
    onAddToCart({
      id: vehicle.id,
      title: vehicle.title,
      category: vehicle.category,
      price: vehicle.price,
      priceRaw: vehicle.priceRaw,
      rating: vehicle.rating,
      reviewsCount: vehicle.reviewsCount,
      image: vehicle.image,
      is3d: true,
      description: `${vehicle.year || '2024'} ${vehicle.title} - ${vehicle.trim || ''}`,
    });
    showToast(`Added ${vehicle.title} to Cart!`);
  };

  const handleToggleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    if (onToggleWishlist) {
      onToggleWishlist(vehicle.id);
    }
    showToast(isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Vehicle link copied to clipboard!');
    } else {
      showToast('Vehicle URL ready to share');
    }
  };

  const handleDownloadVehiclePhotos = async () => {
    if (photoDownloadBusy) return;
    setPhotoDownloadBusy(true);
    setPhotoDownloadProgress({
      phase: 'photos',
      percent: 8,
      detail: 'Preparing watermarked photos…',
    });

    try {
      const photosToExport = galleryImages.map((url, idx) => ({
        url,
        label: idx === 0 ? 'Main View' : `Angle ${idx + 1}`,
      }));

      const sellerName = vehicle.seller?.name || 'beho Verified Motors';
      const sellerLocation = vehicle.seller?.location || 'Kampala, Uganda';
      const sellerAbout = [
        vehicle.seller?.verified ? 'Verified Dealership' : 'Authorized Dealer',
        vehicle.seller?.responseTime ? `Replies ${vehicle.seller.responseTime}` : null,
        `${vehicle.year || '2024'} ${vehicle.trim || vehicle.fuel || 'Inspected Stock'}`,
      ]
        .filter(Boolean)
        .join(' · ');

      const res = await downloadCatalogueWatermarkedPhotosOnly({
        photos: photosToExport,
        meta: {
          sellerName,
          sellerHandle: vehicle.category,
          sellerAbout,
          sellerLocation,
          sellerPhone: vehicle.seller?.phone,
          sellerRating: vehicle.seller?.rating
            ? String(vehicle.seller.rating)
            : String(vehicle.rating),
          verified: vehicle.seller?.verified !== false,
          productTitle: vehicle.title,
          productPrice: vehicle.price,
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
      showToast('Message sent to dealership concierge!');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-[#f1f3f7] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-amber-500/30 selection:text-amber-900 dark:selection:text-amber-200 transition-colors duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white dark:bg-[#111522] border border-amber-500/50 dark:border-amber-400 text-amber-800 dark:text-amber-300 text-xs shadow-[0_12px_30px_rgba(32,22,8,0.14)] dark:shadow-[0_0_25px_rgba(234,179,8,0.4)] animate-in slide-in-from-bottom-3 duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER (Exact beho Brand Architecture from Reference) */}
      <header className="sticky top-0 z-40 w-full bg-[#fcfaf5]/95 dark:bg-[#07090f]/95 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08] shadow-[0_2px_14px_rgba(32,22,8,0.04)] dark:shadow-none px-4 py-2.5 transition-colors duration-300">
        <div className="flex items-center justify-between gap-4 max-w-[1720px] mx-auto w-full">
          {/* Logo & Tagline */}
          <div
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
            onClick={onBackToCatalogue}
          >
            <BehoBrandLockup iconSize={22} wordmarkHeight={16} framed={true} />
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-xl mx-4">
            <div className="relative w-full flex items-center bg-[#f7f4ec] dark:bg-[#0d101a] border border-stone-200 dark:border-white/10 rounded-full px-3.5 py-1.5 focus-within:border-amber-500/60 dark:focus-within:border-amber-400/60 shadow-inner">
              <Search className="w-4 h-4 text-stone-400 dark:text-neutral-400 shrink-0" />
              <input
                type="text"
                placeholder="Search for products, brands, categories..."
                className="w-full bg-transparent text-xs text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none px-2"
              />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden xl:flex items-center gap-6 text-xs text-stone-600 dark:text-neutral-300 font-medium">
            <button
              onClick={onBackToCatalogue}
              className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-semibold cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400 shadow-[0_0_8px_rgba(234,179,8,1)]" />
              <span>Vehicles</span>
            </button>
            <button onClick={onBackToCatalogue} className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer">
              Catalogue
            </button>
            <button
              onClick={() => setIsShowroomModalOpen(true)}
              className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>3D Showroom</span>
            </button>
            <button
              onClick={() => setIsChatSellerOpen(true)}
              className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Dealerships
            </button>
          </nav>

          {/* User Profile & Cart Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => showToast('Notifications synced')}
              className="relative p-1.5 text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
            </button>

            <button
              onClick={handleToggleFav}
              className="p-1.5 text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
              />
            </button>

            <button
              onClick={handleBuyNow}
              className="relative p-1.5 text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-black text-[9px] font-extrabold flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Avatar */}
            <div className="flex items-center gap-2 pl-2 border-l border-stone-200 dark:border-white/10">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 p-0.5">
                <div className="w-full h-full rounded-full bg-white dark:bg-[#090c14] flex items-center justify-center text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  IK
                </div>
              </div>
              <div className="hidden lg:block text-left text-xs leading-tight">
                <div className="font-semibold text-stone-900 dark:text-white">Imran Kalliisa</div>
                <div className="text-[10px] text-amber-700 dark:text-amber-400 flex items-center gap-1 font-medium">
                  <span>★ Premium</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. BREADCRUMBS BAR */}
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between text-xs text-stone-500 dark:text-neutral-400">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onBackToCatalogue}
            className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Home
          </button>
          <span>›</span>
          <button
            onClick={onBackToCatalogue}
            className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Vehicles
          </button>
          <span>›</span>
          <span className="text-stone-900 dark:text-white font-medium truncate max-w-xs sm:max-w-md">
            {vehicle.title}
          </span>
        </div>

        <button
          onClick={onBackToCatalogue}
          className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Catalogue</span>
        </button>
      </div>

      {/* 3. HERO SHOWCASE SECTION (Gallery + Info/Purchase + AI Assistant) */}
      <main className="w-full max-w-[1720px] mx-auto px-3 sm:px-5 lg:px-6 py-2 flex-1 flex flex-col gap-5 text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* A. LEFT THUMBNAIL STRIP (col-span-1 on desktop) */}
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
                    alt={`${vehicle.title} thumb ${idx + 1}`}
                    className="mkt-dark-card-img w-full h-full object-cover"
                  />
                </button>
              );
            })}

            {/* +N More button */}
            <button
              onClick={() => setIsFullscreenGalleryOpen(true)}
              className="w-full py-2.5 rounded-xl bg-white dark:bg-[#0c0f18] border border-stone-200 dark:border-white/10 hover:border-amber-500/60 dark:hover:border-amber-400/50 text-stone-700 dark:text-neutral-300 hover:text-amber-700 dark:hover:text-amber-300 font-bold text-xs flex items-center justify-center transition-colors cursor-pointer shadow-sm dark:shadow-none"
            >
              +{galleryImages.length > 5 ? galleryImages.length : 8}
            </button>
          </div>

          {/* B. MAIN CINEMATIC 3D / SHOWCASE STAGE (lg:col-span-7 xl:col-span-7) */}
          <div className="col-span-1 lg:col-span-7 xl:col-span-7 flex flex-col">
            <div
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-gradient-to-b from-[#171b29] via-[#0c101b] to-[#06080f] dark:from-[#131724] dark:via-[#090c14] dark:to-[#05070c] border border-amber-500/45 dark:border-amber-500/25 shadow-[0_18px_42px_rgba(32,22,8,0.18)] dark:shadow-[0_8px_40px_rgba(0,0,0,0.8)] flex items-center justify-center cursor-grab active:cursor-grabbing select-none group"
            >
              {/* Circular Showroom Platform / Ambient Floor Grid */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-500/15 via-transparent to-transparent pointer-events-none" />

              {/* Turntable LED ring effect */}
              <div className="absolute bottom-[8%] w-[70%] h-[18%] rounded-[100%] border border-amber-400/30 shadow-[0_0_35px_rgba(234,179,8,0.3)] pointer-events-none" />

              {/* Top-Right Badge inside stage: "Real-time 3D" with info icon */}
              <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 border border-amber-400/35 backdrop-blur-md text-[10px] font-bold text-amber-300 shadow-md">
                <Box className="w-3.5 h-3.5 text-amber-400" />
                <span>Real-time 3D</span>
                <Info className="w-3 h-3 text-neutral-400 ml-0.5" />
              </div>

              {/* The Displayed Vehicle Image with interactive 3D rotation transform */}
              <div
                style={{
                  transform: `perspective(1000px) rotateY(${rotationAngle}deg)`,
                  transition: isDragging ? 'none' : 'transform 0.25s ease-out',
                }}
                className="relative w-[92%] h-[92%] flex items-center justify-center"
              >
                <img
                  src={currentDisplayImage}
                  alt={vehicle.title}
                  className={`mkt-dark-card-img w-full h-full object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.9)] transition-all duration-300 ${
                    showWireframe ? 'opacity-70 invert hue-rotate-180' : ''
                  }`}
                />
              </div>

              {/* Right Vertical Action Strip inside stage matching Master Reference */}
              <div className="absolute right-3.5 top-14 bottom-14 hidden sm:flex flex-col justify-between items-center z-20">
                <div className="flex flex-col gap-1.5">
                  {galleryImages.slice(1, 5).map((angImg, aIdx) => (
                    <button
                      key={aIdx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImageIndex(aIdx + 1);
                      }}
                      className="w-12 h-8 rounded-lg overflow-hidden border border-white/20 hover:border-amber-400 bg-black/50 transition-all cursor-pointer"
                    >
                      <img src={angImg} alt="angle" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>

                {/* Showroom CTA Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsShowroomModalOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-black/75 border border-amber-400/50 hover:border-amber-400 text-amber-300 font-bold text-[10px] flex items-center gap-1.5 shadow-lg backdrop-blur-md cursor-pointer hover:bg-black transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                  <span>View in Showroom</span>
                </button>
              </div>

              {/* Bottom-Left inside stage: "360° Drag to rotate" */}
              <div className="absolute bottom-3 left-3.5 z-20 flex items-center gap-1.5 text-neutral-300 text-[10px] bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/10 pointer-events-none">
                <RotateCcw className="w-3 h-3 text-amber-400 animate-spin-slow" />
                <span className="font-semibold text-white">360°</span>
                <span className="text-neutral-400">Drag to rotate</span>
              </div>

              {/* Bottom-Center Floating Control Dock */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-[#0b0e17]/85 backdrop-blur-md border border-amber-500/30 rounded-full p-1 shadow-2xl">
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
                  title="Toggle Wireframe"
                >
                  <Layers className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFullscreenGalleryOpen(true);
                  }}
                  className="p-1.5 rounded-full text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  title="Fullscreen"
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

            {/* Mobile Thumbnails Row */}
            <div className="flex xl:hidden items-center gap-2 mt-2 overflow-x-auto pb-1">
              {galleryImages.slice(0, 6).map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`mkt-media-stage w-16 h-12 rounded-lg overflow-hidden border shrink-0 bg-stone-900 ${
                    activeImageIndex === idx ? 'border-amber-500 dark:border-amber-400' : 'border-stone-300 dark:border-white/10 opacity-80 dark:opacity-70'
                  }`}
                >
                  <img src={imgUrl} alt="thumb" className="mkt-dark-card-img w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Catalogue Photo-Only Watermarked Download Bar (No Video) */}
            <button
              type="button"
              disabled={photoDownloadBusy}
              onClick={() => void handleDownloadVehiclePhotos()}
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
                      : 'Download Vehicle Photos (Watermarked)'}
                  </div>
                  <div className="text-[10px] text-stone-500 dark:text-[#f2cf72]/85 leading-tight truncate mt-0.5">
                    Saves photos only to device · Includes {vehicle.seller?.name || 'Verified Dealer'} watermark
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/12 dark:bg-[#f2cf72]/15 border border-amber-500/35 dark:border-[#f2cf72]/35 text-[10px] font-bold text-amber-800 dark:text-[#f6d97e] shrink-0 whitespace-nowrap">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{photoDownloadBusy ? `${photoDownloadProgress?.percent ?? 0}%` : 'Save Pics'}</span>
              </span>
            </button>
          </div>

          {/* C. RIGHT: VEHICLE INFORMATION & PURCHASE PANEL (lg:col-span-5 xl:col-span-4) */}
          <div className="col-span-1 lg:col-span-5 xl:col-span-4 flex flex-col justify-between bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-amber-500/25 rounded-2xl p-4 sm:p-5 shadow-[0_12px_30px_rgba(32,22,8,0.07)] dark:shadow-[0_4px_25px_rgba(0,0,0,0.6)]">
            <div>
              {/* Badges: Featured & Verified Seller */}
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-extrabold text-[10px] tracking-wide shadow-sm">
                  {vehicle.badge || 'Featured'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-500/12 dark:bg-sky-500/15 border border-sky-500/35 dark:border-sky-400/40 text-sky-700 dark:text-sky-300 font-semibold text-[10px] flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                  <span>Verified Seller</span>
                </span>
              </div>

              {/* Title & Trim */}
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-white tracking-tight mt-2.5 font-['Outfit']">
                {vehicle.title}
              </h1>
              <p className="text-xs text-stone-500 dark:text-neutral-400 mt-0.5 font-medium">
                {vehicle.year || '2024'} | {vehicle.trim || vehicle.fuel || 'Premium'}
              </p>

              {/* Rating & In Stock */}
              <div className="flex items-center gap-2 mt-2 text-xs">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.floor(vehicle.rating)
                          ? 'fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400'
                          : 'fill-stone-300 dark:fill-neutral-700 text-stone-300 dark:text-neutral-700'
                      }`}
                    />
                  ))}
                  <span className="font-bold text-stone-900 dark:text-white ml-1">{vehicle.rating}</span>
                  <span className="text-stone-500 dark:text-neutral-400 text-[11px]">
                    ({vehicle.reviewsCount} reviews)
                  </span>
                </div>
                <span className="text-stone-400 dark:text-neutral-500">•</span>
                <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                  <span>In Stock</span>
                </div>
              </div>

              {/* Price & Negotiable Badge */}
              <div className="mt-3.5 flex items-baseline gap-2.5 flex-wrap">
                <div className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white font-['Outfit'] tracking-tight">
                  {vehicle.price}
                </div>
                {vehicle.isNegotiable && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/12 dark:bg-amber-400/15 border border-amber-500/35 dark:border-amber-400/30 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                    Negotiable
                  </span>
                )}
              </div>

              {/* Description paragraph */}
              <p className="text-xs text-stone-600 dark:text-neutral-300 mt-2.5 leading-relaxed line-clamp-3">
                {vehicle.description}
              </p>

              {/* 4 Key Spec Quick Badges */}
              <div className="grid grid-cols-4 gap-1.5 mt-4 pt-3 border-t border-stone-200 dark:border-white/[0.08] text-center">
                {vehicle.specBadges.map((sb, idx) => (
                  <div
                    key={idx}
                    className="p-1.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5 flex flex-col items-center justify-center"
                  >
                    <span className="text-[11px] font-bold text-stone-900 dark:text-white truncate w-full">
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
            <div className="mt-5 space-y-2.5">
              {/* Primary: Buy Now */}
              <button
                onClick={handleBuyNow}
                className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs sm:text-sm shadow-[0_6px_18px_rgba(180,83,9,0.28)] dark:shadow-[0_4px_20px_rgba(234,179,8,0.35)] hover:shadow-[0_8px_24px_rgba(180,83,9,0.36)] dark:hover:shadow-[0_4px_25px_rgba(234,179,8,0.5)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Buy Now</span>
              </button>

              {/* Chat with Seller & Contact Seller (Phone + WhatsApp) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    if (onOpenMessenger) {
                      onOpenMessenger(vehicle.seller.name, vehicle.id);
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

              {/* Secondary 3 Actions: Add to Wishlist, Compare, Share */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <button
                  onClick={handleToggleFav}
                  className={`py-1.5 px-2 rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'bg-red-500/10 border-red-500/40 text-red-600 dark:text-red-400'
                      : 'bg-[#f7f4ec] dark:bg-white/[0.04] border-stone-200 dark:border-white/10 text-stone-700 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white hover:border-stone-300 dark:hover:border-white/20'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  <span className="text-[10px] font-medium">Wishlist</span>
                </button>

                <button
                  onClick={() => setIsCompareOpen(true)}
                  className="py-1.5 px-2 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 hover:border-stone-300 dark:hover:border-white/20 text-stone-700 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5 text-stone-500 dark:text-neutral-400" />
                  <span className="text-[10px] font-medium">Compare</span>
                </button>

                <button
                  onClick={handleShare}
                  className="py-1.5 px-2 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 hover:border-stone-300 dark:hover:border-white/20 text-stone-700 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-stone-500 dark:text-neutral-400" />
                  <span className="text-[10px] font-medium">Share</span>
                </button>
              </div>

              {/* 3 Trust Assurances */}
              <div className="pt-2 border-t border-stone-200 dark:border-white/[0.08] flex items-center justify-between text-[10px] text-stone-600 dark:text-neutral-400">
                <div className="flex items-center gap-1">
                  <Lock className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                  <span>Verified Seller</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                  <span>Warranty</span>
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
                    isActive ? 'text-amber-700 dark:text-amber-400 font-bold' : 'hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <span>{tab}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-amber-500 to-amber-600 dark:from-amber-400 dark:to-amber-500 shadow-[0_0_8px_rgba(234,179,8,0.8)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. TABBED CONTENT PANELS */}
        <div className="pb-8">
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Card: "Luxury Meets Power" (col-span-4) */}
              <div className="col-span-1 lg:col-span-4 flex flex-col justify-between rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-amber-500/20 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                <div>
                  <h3 className="text-lg font-bold text-stone-900 dark:text-white font-['Outfit']">
                    {vehicle.overviewHeadline || 'Luxury Meets Power'}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-neutral-300 mt-2 leading-relaxed">
                    {vehicle.overviewText}
                  </p>

                  {/* 4 Stat Metric Boxes */}
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <div className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                      <div className="text-base font-extrabold text-amber-700 dark:text-amber-400 font-['Outfit']">
                        {vehicle.keyMetrics.engineCapacity}
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-neutral-400">Engine Capacity</div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                      <div className="text-base font-extrabold text-amber-700 dark:text-amber-400 font-['Outfit']">
                        {vehicle.keyMetrics.maxPower}
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-neutral-400">Max Power</div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                      <div className="text-base font-extrabold text-amber-700 dark:text-amber-400 font-['Outfit']">
                        {vehicle.keyMetrics.torque}
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-neutral-400">Torque</div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                      <div className="text-base font-extrabold text-amber-700 dark:text-amber-400 font-['Outfit']">
                        {vehicle.keyMetrics.acceleration}
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-neutral-400">0 - 100 km/h</div>
                    </div>
                  </div>
                </div>

                {/* Bottom 3D Tour Banner matching Master Reference */}
                <div className="relative mt-4 rounded-xl overflow-hidden border border-amber-500/35 dark:border-amber-500/30 bg-[#f7f4ec] dark:bg-[#121625] p-3 flex items-center justify-between shadow-sm dark:shadow-md">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-amber-500/15 dark:bg-amber-400/20 border border-amber-500 dark:border-amber-400 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 shadow-sm">
                      <Play className="w-3.5 h-3.5 fill-amber-600 dark:fill-amber-400 ml-0.5" />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold text-stone-900 dark:text-white">Experience in 3D</div>
                      <div className="text-[10px] text-stone-500 dark:text-neutral-400">
                        Interactive showroom tour
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsShowroomModalOpen(true)}
                    className="py-1 px-3 rounded-full bg-amber-400 text-black font-bold text-[10px] hover:brightness-110 cursor-pointer shadow-sm"
                  >
                    Launch 3D Tour
                  </button>
                </div>
              </div>

              {/* Middle Card: Key Features (col-span-4) */}
              <div className="col-span-1 lg:col-span-4 rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] pb-2 border-b border-stone-200 dark:border-white/[0.08]">
                  Key Features
                </h3>
                <div className="mt-3 space-y-3">
                  {vehicle.keyFeatures.map((kf, kfIdx) => (
                    <div key={kfIdx} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-amber-500/12 dark:bg-amber-400/10 border border-amber-500/35 dark:border-amber-400/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-900 dark:text-white">{kf.title}</div>
                        <div className="text-[11px] text-stone-600 dark:text-neutral-400 mt-0.5 leading-snug">
                          {kf.description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Card: Interior & Exterior Gallery + Customizer (col-span-4) */}
              <div className="col-span-1 lg:col-span-4 flex flex-col justify-between rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] pb-2 border-b border-stone-200 dark:border-white/[0.08]">
                    Interior & Exterior Gallery
                  </h3>
                  {/* 2x2 Image Grid matching Master Reference */}
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <div
                      onClick={() => setIsFullscreenGalleryOpen(true)}
                      className="mkt-media-stage relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 dark:border-white/10 bg-stone-900 dark:bg-black cursor-pointer group"
                    >
                      <img
                        src={vehicle.interiorExteriorViews.interior}
                        alt="Interior View"
                        className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1 left-1.5 text-[9px] font-semibold text-white bg-black/65 px-1.5 py-0.5 rounded backdrop-blur-sm">
                        Interior View
                      </span>
                    </div>

                    <div
                      onClick={() => setIsFullscreenGalleryOpen(true)}
                      className="mkt-media-stage relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 dark:border-white/10 bg-stone-900 dark:bg-black cursor-pointer group"
                    >
                      <img
                        src={vehicle.interiorExteriorViews.seat}
                        alt="Seat View"
                        className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1 left-1.5 text-[9px] font-semibold text-white bg-black/65 px-1.5 py-0.5 rounded backdrop-blur-sm">
                        Seat View
                      </span>
                    </div>

                    <div
                      onClick={() => setIsFullscreenGalleryOpen(true)}
                      className="mkt-media-stage relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 dark:border-white/10 bg-stone-900 dark:bg-black cursor-pointer group"
                    >
                      <img
                        src={vehicle.interiorExteriorViews.rear}
                        alt="Rear View"
                        className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1 left-1.5 text-[9px] font-semibold text-white bg-black/65 px-1.5 py-0.5 rounded backdrop-blur-sm">
                        Rear View
                      </span>
                    </div>

                    <div
                      onClick={() => setIsFullscreenGalleryOpen(true)}
                      className="mkt-media-stage relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 dark:border-white/10 bg-stone-900 dark:bg-black cursor-pointer group"
                    >
                      <img
                        src={vehicle.interiorExteriorViews.dashboard}
                        alt="Dashboard"
                        className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1 left-1.5 text-[9px] font-semibold text-white bg-black/65 px-1.5 py-0.5 rounded backdrop-blur-sm">
                        Dashboard
                      </span>
                    </div>
                  </div>
                </div>

                {/* Customizer CTA Banner matching Master Reference */}
                <div className="mt-4 pt-3 border-t border-stone-200 dark:border-white/[0.08] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-stone-900 dark:text-white">Customise Vehicle</div>
                    <div className="text-[10px] text-stone-500 dark:text-neutral-400">
                      Choose colours, wheels, interior trims
                    </div>
                  </div>
                  <button
                    onClick={() => setIsCustomizerOpen(true)}
                    className="py-1.5 px-3 rounded-full bg-[#f7f4ec] dark:bg-[#141824] hover:bg-amber-400 hover:text-black border border-amber-500/45 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 font-bold text-[10px] transition-colors cursor-pointer"
                  >
                    Start Customisation
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Specifications' && (
            <div className="rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 space-y-6 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none">
              {Object.entries(vehicle.specifications).map(([sectionTitle, specsObj]) => (
                <div key={sectionTitle}>
                  <h4 className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-2.5">
                    {sectionTitle}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {Object.entries(specsObj).map(([specKey, specVal]) => (
                      <div
                        key={specKey}
                        className="p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.02] border border-stone-200/80 dark:border-white/5 flex items-center justify-between"
                      >
                        <span className="text-stone-500 dark:text-neutral-400">{specKey}</span>
                        <span className="font-semibold text-stone-900 dark:text-white text-right">{specVal}</span>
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
                Standard & Luxury Equipment
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {vehicle.keyFeatures.map((feat, idx) => (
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
                  <h4 className="text-sm font-bold text-stone-900 dark:text-white">Owner Reviews & Ratings</h4>
                  <p className="text-xs text-stone-500 dark:text-neutral-400">Verified buyer testimonials</p>
                </div>
                <div className="text-xl font-black text-amber-700 dark:text-amber-400">
                  {vehicle.rating} / 5.0
                </div>
              </div>

              {vehicle.reviews.length > 0 ? (
                <div className="space-y-3">
                  {vehicle.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5 text-xs"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="font-bold text-stone-900 dark:text-white flex items-center gap-2">
                          <span>{rev.author}</span>
                          {rev.verifiedPurchase && (
                            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded font-normal">
                              Verified Owner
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
              ) : (
                <p className="text-xs text-stone-500 dark:text-neutral-400">
                  No written reviews yet. Be the first certified owner to leave a review!
                </p>
              )}
            </div>
          )}

          {activeTab === 'Seller Info' && (
            <div className="rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-5 shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none">
              <div
                onClick={() =>
                  onOpenSellerProfile?.({
                    name: canonicalSeller?.displayName || vehicle.seller.name,
                    tier: vehicle.seller.tier,
                    location: vehicle.seller.location,
                    distance: vehicle.seller.distance,
                    phone: vehicle.seller.phone,
                    rating: vehicle.seller.rating,
                    reviewsCount: vehicle.seller.reviewsCount,
                    responseTime: vehicle.seller.responseTime,
                    verified: vehicle.seller.verified,
                    sector: 'Automotive',
                    originProductId: vehicle.id,
                    originProductTitle: vehicle.title,
                    canonicalSellerId: canonicalSeller?.id,
                    canonicalSlug: canonicalSeller?.slug,
                  })
                }
                className="flex items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-white/[0.08] cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-extrabold text-sm">
                    {vehicle.seller.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-stone-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                      <span>{vehicle.seller.name}</span>
                      <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    </div>
                    <div className="text-xs text-amber-700 dark:text-amber-400">{vehicle.seller.tier}</div>
                  </div>
                </div>
                {canonicalSellerHref ? (
                  <a
                    href={canonicalSellerHref}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onOpenSellerProfile?.({
                        name: canonicalSeller?.displayName || vehicle.seller.name,
                        tier: vehicle.seller.tier,
                        location: vehicle.seller.location,
                        distance: vehicle.seller.distance,
                        phone: vehicle.seller.phone,
                        rating: vehicle.seller.rating,
                        reviewsCount: vehicle.seller.reviewsCount,
                        responseTime: vehicle.seller.responseTime,
                        verified: vehicle.seller.verified,
                        sector: 'Automotive',
                        originProductId: vehicle.id,
                        originProductTitle: vehicle.title,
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
                  <div className="font-semibold text-stone-900 dark:text-white mt-1">{vehicle.seller.location}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                  <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Distance</div>
                  <div className="font-semibold text-stone-900 dark:text-white mt-1">{vehicle.seller.distance}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                  <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Direct Concierge Phone</div>
                  <div className="font-semibold text-amber-700 dark:text-amber-300 mt-1">{vehicle.seller.phone}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/5">
                  <div className="text-stone-500 dark:text-neutral-400 text-[10px]">Response Speed</div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                    {vehicle.seller.responseTime}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-4 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => {
                    if (onOpenMessenger) {
                      onOpenMessenger(vehicle.seller.name, vehicle.id);
                    } else {
                      setIsChatSellerOpen(true);
                    }
                  }}
                  className="py-2.5 px-5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs flex items-center gap-2 shadow-lg hover:brightness-110 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-black" />
                  <span>Chat Directly with {vehicle.seller.name}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsContactSellerOpen(true)}
                  className="py-2.5 px-5 rounded-full bg-emerald-500/12 dark:bg-emerald-500/15 hover:bg-emerald-500/20 border border-emerald-500/45 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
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
                    Similar Vehicles
                  </h3>
                  <p className="text-[11px] text-stone-500 dark:text-neutral-400">
                    Verified beho Uganda listings matching {vehicle.category} &amp; {vehicle.brand}
                  </p>
                </div>
                <span className="text-[10.5px] font-semibold text-stone-500 dark:text-neutral-400 tabular-nums shrink-0">
                  {orderedSimilarVehicles.length} vehicles
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {orderedSimilarVehicles.map(({ item: rel, meta: sellerMeta, isPinnedPremium }) => {
                  const isRelWishlisted =
                    wishlistIds.includes(rel.id) || wishlistIds.includes(`mkt-${rel.id}`);
                  return (
                    <div
                      key={rel.id}
                      onClick={() => onNavigateVehicle(rel.id)}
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
                              {rel.category}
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
                            {rel.year || '2024'} · {rel.fuel || rel.category}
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

        {/* 6. BOTTOM ROW: SELLER CARD & RELATED MODELS MATCHING MASTER REFERENCE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pb-12">
          {/* Seller Profile Card (col-span-8) — Clicking opens High-End SellerProfilePage */}
          <div
            onClick={() =>
              onOpenSellerProfile?.({
                name: canonicalSeller?.displayName || vehicle.seller.name,
                tier: vehicle.seller.tier,
                location: vehicle.seller.location,
                distance: vehicle.seller.distance,
                phone: vehicle.seller.phone,
                rating: vehicle.seller.rating,
                reviewsCount: vehicle.seller.reviewsCount,
                responseTime: vehicle.seller.responseTime,
                verified: vehicle.seller.verified,
                sector: 'Automotive',
                originProductId: vehicle.id,
                originProductTitle: vehicle.title,
                canonicalSellerId: canonicalSeller?.id,
                canonicalSlug: canonicalSeller?.slug,
              })
            }
            className="col-span-1 lg:col-span-8 rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 hover:border-amber-500/70 dark:hover:border-amber-400/50 p-4 sm:p-5 flex flex-col justify-between shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none cursor-pointer transition-colors group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400/20 to-emerald-500/15 border border-amber-500/40 dark:border-amber-400/35 flex items-center justify-center text-amber-800 dark:text-amber-300 font-extrabold text-base shrink-0">
                  {vehicle.seller.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-stone-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                    <span>{vehicle.seller.name}</span>
                    <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  </div>
                  <div className="text-xs text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <span>★ {vehicle.seller.tier}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-500 dark:fill-amber-400 text-amber-500 dark:text-amber-400" />
                    <span>{vehicle.seller.rating} ({vehicle.seller.reviewsCount} reviews)</span>
                    <span className="mx-1">•</span>
                    <MapPin className="w-3 h-3 text-stone-400 dark:text-neutral-400" />
                    <span>{vehicle.seller.distance}</span>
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
                        name: canonicalSeller?.displayName || vehicle.seller.name,
                        tier: vehicle.seller.tier,
                        location: vehicle.seller.location,
                        distance: vehicle.seller.distance,
                        phone: vehicle.seller.phone,
                        rating: vehicle.seller.rating,
                        reviewsCount: vehicle.seller.reviewsCount,
                        responseTime: vehicle.seller.responseTime,
                        verified: vehicle.seller.verified,
                        sector: 'Automotive',
                        originProductId: vehicle.id,
                        originProductTitle: vehicle.title,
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
                        name: vehicle.seller.name,
                        tier: vehicle.seller.tier,
                        location: vehicle.seller.location,
                        distance: vehicle.seller.distance,
                        phone: vehicle.seller.phone,
                        rating: vehicle.seller.rating,
                        reviewsCount: vehicle.seller.reviewsCount,
                        responseTime: vehicle.seller.responseTime,
                        verified: vehicle.seller.verified,
                        sector: 'Automotive',
                        originProductId: vehicle.id,
                        originProductTitle: vehicle.title,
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

            {/* 3 Seller Assurance Badges */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-stone-200 dark:border-white/[0.08] text-[10px] text-stone-600 dark:text-neutral-300">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Verified Business</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Fast Response</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Warranty Support</span>
              </div>
            </div>
          </div>

          {/* Explore More Models (col-span-4) */}
          <div className="col-span-1 lg:col-span-4 rounded-2xl bg-white dark:bg-[#0b0e17] border border-stone-200/90 dark:border-white/10 p-4 flex flex-col justify-between shadow-[0_10px_26px_rgba(32,22,8,0.06)] dark:shadow-none">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-white/[0.08]">
              <span className="text-xs font-bold text-stone-900 dark:text-white">
                Explore More {vehicle.brand} Models
              </span>
              <button
                onClick={onBackToCatalogue}
                className="text-[10px] font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-3">
              {relatedVehicles.map((rel) => (
                <button
                  key={rel.id}
                  onClick={() => onNavigateVehicle(rel.id)}
                  className="mkt-media-stage rounded-lg overflow-hidden border border-stone-200 dark:border-white/10 hover:border-amber-500 dark:hover:border-amber-400 aspect-[4/3] bg-stone-900 dark:bg-black transition-all cursor-pointer group"
                >
                  <img
                    src={rel.image}
                    alt={rel.title}
                    className="mkt-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* MODAL 1: FULLSCREEN IMAGE LIGHTBOX */}
      {isFullscreenGalleryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 dark:bg-black/90 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative w-full max-w-5xl bg-white dark:bg-[#0b0e17] border border-amber-500/45 dark:border-amber-500/30 rounded-3xl overflow-hidden p-6 shadow-[0_24px_60px_rgba(32,22,8,0.24)] dark:shadow-none">
            <button
              onClick={() => setIsFullscreenGalleryOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-700 dark:text-white cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mkt-media-stage w-full aspect-[16/9] flex items-center justify-center bg-stone-950 dark:bg-black rounded-2xl overflow-hidden mb-4">
              <img
                src={galleryImages[activeImageIndex] || vehicle.image}
                alt="fullscreen view"
                className="mkt-dark-card-img max-w-full max-h-full object-contain"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`mkt-media-stage w-20 h-14 rounded-lg overflow-hidden border shrink-0 bg-stone-900 ${
                    activeImageIndex === i ? 'border-amber-500 dark:border-amber-400' : 'border-stone-300 dark:border-white/20 opacity-75 dark:opacity-60'
                  }`}
                >
                  <img src={img} alt="thumb" className="mkt-dark-card-img w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: 3D INTERACTIVE SHOWROOM MODAL */}
      {isShowroomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 dark:bg-black/90 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative w-full max-w-4xl bg-white dark:bg-[#0b0e17] border border-amber-500/45 dark:border-amber-500/40 rounded-3xl overflow-hidden p-6 text-left shadow-[0_24px_60px_rgba(32,22,8,0.24)] dark:shadow-none">
            <button
              onClick={() => setIsShowroomModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-700 dark:text-white cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <h3 className="text-base font-bold text-stone-900 dark:text-white font-['Outfit']">
                3D Interactive Showroom: {vehicle.title}
              </h3>
            </div>
            <div
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-gradient-to-b from-[#161c2c] to-[#07090f] border border-amber-500/35 dark:border-white/10 flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
            >
              <div
                style={{
                  transform: `perspective(1000px) rotateY(${rotationAngle}deg)`,
                }}
                className="relative w-full h-full flex items-center justify-center p-8"
              >
                <img
                  src={vehicle.image}
                  alt={vehicle.title}
                  className="mkt-dark-card-img max-w-full max-h-full object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.9)]"
                />
              </div>
              <div className="absolute bottom-4 left-4 text-xs text-neutral-300 bg-black/60 px-3 py-1 rounded-full border border-white/10">
                Drag horizontally to rotate 360°
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-xs text-stone-600 dark:text-neutral-400">
                {vehicle.year} {vehicle.title} • {vehicle.price}
              </div>
              <button
                onClick={() => {
                  setIsShowroomModalOpen(false);
                  handleBuyNow();
                }}
                className="py-2 px-5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs hover:brightness-110 cursor-pointer shadow-md"
              >
                Proceed with Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: CHAT WITH DEALER CONCIERGE */}
      {isChatSellerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-[#0c0f18] border border-amber-500/45 dark:border-amber-500/35 rounded-2xl p-5 text-left shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-2xl">
            <button
              onClick={() => setIsChatSellerOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-200 dark:border-white/10">
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/40 dark:border-emerald-400/40 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                {vehicle.seller.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 dark:text-white">{vehicle.seller.name}</h4>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">
                  Concierge Inquiry for {vehicle.title}
                </p>
              </div>
            </div>

            {onOpenMessenger && (
              <div className="mt-3 mb-3 p-2.5 rounded-xl bg-gradient-to-r from-amber-500/12 via-cyan-500/12 to-transparent dark:from-amber-500/15 dark:via-cyan-500/15 border border-amber-500/35 dark:border-amber-400/30 flex items-center justify-between gap-2">
                <div className="text-[10px]">
                  <span className="font-bold text-amber-800 dark:text-amber-300 block">Dedicated Luxury Messenger</span>
                  <span className="text-stone-600 dark:text-neutral-400">Switch to live AI automated agent or direct human dealer</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsChatSellerOpen(false);
                    onOpenMessenger(vehicle.seller.name, vehicle.id);
                  }}
                  className="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-extrabold text-[10px] shrink-0 hover:brightness-110 cursor-pointer shadow"
                >
                  Launch ⚡
                </button>
              </div>
            )}

            <div className="my-4 p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200 dark:border-white/5 text-xs text-stone-600 dark:text-neutral-300">
              <div className="font-semibold text-stone-900 dark:text-white mb-1">Direct Hotline:</div>
              <div className="text-amber-700 dark:text-amber-400 font-bold">{vehicle.seller.phone}</div>
              <div className="text-[10px] text-stone-500 dark:text-neutral-400 mt-1">{vehicle.seller.location}</div>
            </div>

            <form onSubmit={handleSendSellerMessage} className="space-y-3">
              <div>
                <label className="text-[10px] text-stone-600 dark:text-neutral-400 block mb-1">
                  Message / Negotiation Offer
                </label>
                <textarea
                  rows={3}
                  value={sellerMessageInput}
                  onChange={(e) => setSellerMessageInput(e.target.value)}
                  placeholder={`Hello, I am interested in the ${vehicle.title} listed at ${vehicle.price}...`}
                  className="w-full bg-[#f7f4ec] dark:bg-[#121624] border border-stone-200 dark:border-white/10 rounded-xl p-2.5 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={sellerMessageSent}
                className="w-full py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs shadow-md hover:brightness-110 cursor-pointer flex items-center justify-center gap-1.5"
              >
                {sellerMessageSent ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-black" />
                    <span>Transmitted to Dealer</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Inquiry</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: CUSTOMIZER & COLOR CONFIGURATOR */}
      {isCustomizerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative w-full max-w-xl bg-white dark:bg-[#0c0f18] border border-amber-500/45 dark:border-amber-500/35 rounded-2xl p-5 text-left shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-none">
            <button
              onClick={() => setIsCustomizerOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] mb-1">
              Customise Your {vehicle.title}
            </h3>
            <p className="text-xs text-stone-500 dark:text-neutral-400 mb-4">
              Select your exterior paint finish and factory options.
            </p>

            <div className="mkt-media-stage w-full aspect-[16/9] rounded-xl overflow-hidden bg-stone-900 dark:bg-black/60 border border-stone-200 dark:border-white/10 flex items-center justify-center mb-4">
              <img
                src={vehicle.image}
                alt={vehicle.title}
                className="mkt-dark-card-img max-w-[90%] max-h-[90%] object-contain"
              />
            </div>

            <div>
              <span className="text-xs font-bold text-stone-900 dark:text-white block mb-2">Exterior Paint</span>
              <div className="flex items-center gap-3 flex-wrap">
                {vehicle.colors.map((c, cIdx) => (
                  <button
                    key={cIdx}
                    onClick={() => {
                      setSelectedColorIndex(cIdx);
                      showToast(`Selected ${c.name}`);
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs cursor-pointer ${
                      selectedColorIndex === cIdx
                        ? 'border-amber-500 dark:border-amber-400 bg-amber-500/12 dark:bg-amber-500/10 text-stone-900 dark:text-white font-semibold'
                        : 'border-stone-200 dark:border-white/10 text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: c.hex }}
                      className="w-3.5 h-3.5 rounded-full border border-stone-400/50 dark:border-white/30"
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => {
                  setIsCustomizerOpen(false);
                  showToast('Custom specification saved!');
                }}
                className="py-2 px-5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs cursor-pointer shadow-md"
              >
                Apply Custom Specification
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: COMPARISON MODAL */}
      {isCompareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 dark:bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative w-full max-w-3xl bg-white dark:bg-[#0c0f18] border border-amber-500/45 dark:border-amber-500/35 rounded-2xl p-5 text-left max-h-[90vh] overflow-y-auto shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-none">
            <button
              onClick={() => setIsCompareOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit'] mb-1">
              Vehicle Comparison
            </h3>
            <p className="text-xs text-stone-500 dark:text-neutral-400 mb-4">
              Compare {vehicle.title} side-by-side with catalogue alternatives.
            </p>

            <div className="grid grid-cols-2 gap-4">
              {/* Vehicle 1 */}
              <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-amber-500/40 dark:border-amber-400/30">
                <div className="mkt-media-stage aspect-[4/3] rounded-lg overflow-hidden bg-stone-900 dark:bg-black mb-2">
                  <img src={vehicle.image} alt={vehicle.title} className="mkt-dark-card-img w-full h-full object-cover" />
                </div>
                <h4 className="font-bold text-sm text-stone-900 dark:text-white">{vehicle.title}</h4>
                <div className="text-xs font-black text-amber-700 dark:text-amber-400 mt-1">{vehicle.price}</div>
                <div className="mt-3 space-y-1.5 text-xs text-stone-600 dark:text-neutral-300">
                  <div>Engine: <strong className="text-stone-900 dark:text-white">{vehicle.keyMetrics.engineCapacity}</strong></div>
                  <div>Power: <strong className="text-stone-900 dark:text-white">{vehicle.keyMetrics.maxPower}</strong></div>
                  <div>Torque: <strong className="text-stone-900 dark:text-white">{vehicle.keyMetrics.torque}</strong></div>
                  <div>0-100: <strong className="text-stone-900 dark:text-white">{vehicle.keyMetrics.acceleration}</strong></div>
                  <div>Transmission: <strong className="text-stone-900 dark:text-white">{vehicle.transmission}</strong></div>
                </div>
              </div>

              {/* Vehicle 2 (Selectable) */}
              <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/[0.03] border border-stone-200 dark:border-white/10">
                <select
                  value={compareWithVehicleId}
                  onChange={(e) => setCompareWithVehicleId(e.target.value)}
                  className="w-full bg-white dark:bg-[#121624] border border-stone-300 dark:border-white/20 rounded-lg p-1.5 text-xs text-stone-900 dark:text-white mb-2"
                >
                  {allCatalogueVehicles.filter((v) => v.id !== vehicle.id).map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.title} ({v.price})
                    </option>
                  ))}
                </select>

                <div className="mkt-media-stage aspect-[4/3] rounded-lg overflow-hidden bg-stone-900 dark:bg-black mb-2">
                  <img
                    src={compareVehicle.image}
                    alt={compareVehicle.title}
                    className="mkt-dark-card-img w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-bold text-sm text-stone-900 dark:text-white">{compareVehicle.title}</h4>
                <div className="text-xs font-black text-amber-700 dark:text-amber-400 mt-1">{compareVehicle.price}</div>
                <div className="mt-3 space-y-1.5 text-xs text-stone-600 dark:text-neutral-300">
                  <div>Engine: <strong className="text-stone-900 dark:text-white">{compareVehicle.keyMetrics?.engineCapacity || 'N/A'}</strong></div>
                  <div>Power: <strong className="text-stone-900 dark:text-white">{compareVehicle.keyMetrics?.maxPower || 'N/A'}</strong></div>
                  <div>Torque: <strong className="text-stone-900 dark:text-white">{compareVehicle.keyMetrics?.torque || 'N/A'}</strong></div>
                  <div>0-100: <strong className="text-stone-900 dark:text-white">{compareVehicle.keyMetrics?.acceleration || 'N/A'}</strong></div>
                  <div>Transmission: <strong className="text-stone-900 dark:text-white">{compareVehicle.transmission || 'N/A'}</strong></div>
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
        sellerName={vehicle.seller.name}
        sellerTier={vehicle.seller.tier}
        sellerLocation={vehicle.seller.location}
        phone={vehicle.seller.phone}
        whatsapp={vehicle.seller.phone}
        productTitle={vehicle.title}
        onOpenChat={() => {
          if (onOpenMessenger) {
            onOpenMessenger(vehicle.seller.name, vehicle.id);
          } else {
            setIsChatSellerOpen(true);
          }
        }}
      />
    </div>
  );
};
