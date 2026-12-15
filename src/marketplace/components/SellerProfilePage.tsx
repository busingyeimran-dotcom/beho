import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { getAllVehicles } from '../data/automotiveData';
import { LUXURY_FOR_YOU_SHOWROOMS } from '../data/luxuryForYouCatalog';
import { getAllSectorProductDetails } from '../data/productDetailCatalog';
import {
  doesStaticListingMatchSeller,
  resolvePublicSellerById,
  resolvePublicSellerByName,
} from '../data/sellerRegistry';
import { getWhatsAppHref, normalizeUgandaPhone } from '../data/userListingsStore';
import {
  isUserLocalListingId,
  resolveInteractive3DShowroomId,
  SITE_ORIGIN,
} from '../../utils/seoRouting';
import { ContactSellerModal } from './ContactSellerModal';
import { UgandaFlagBadge } from './UgandaFlagBadge';

export interface SellerProfilePayload {
  name: string;
  tier: string;
  location: string;
  distance?: string;
  phone: string;
  whatsapp?: string;
  rating: number;
  reviewsCount: number;
  responseTime: string;
  verified: boolean;
  sector?: string;
  originProductId?: string;
  originProductTitle?: string;
  canonicalSellerId?: string;
  canonicalSlug?: string;
}

interface SellerProfilePageProps {
  seller: SellerProfilePayload;
  onBack: () => void;
  onOpenProduct: (productId: string) => void;
  onOpenShowroom?: (showroomId: string) => void;
  onOpenChat: (sellerName: string, productId?: string) => void;
  onAddToCart: (item: any) => void;
}

interface SellerListingTile {
  id: string;
  kind: 'vehicle' | 'product';
  href: string | null;
  title: string;
  category: string;
  price: string;
  priceRaw: number;
  image: string;
  rating: number;
  badge: string;
}

export const SellerProfilePage: React.FC<SellerProfilePageProps> = ({
  seller,
  onBack,
  onOpenProduct,
  onOpenShowroom,
  onOpenChat,
  onAddToCart,
}) => {
  const [activeTab, setActiveTab] = useState<'listings' | 'reviews' | 'about'>('listings');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const sellerPhone = normalizeUgandaPhone(seller.phone);
  const sellerWhatsapp = normalizeUgandaPhone(seller.whatsapp || seller.phone);

  const canonicalSeller = useMemo(() => {
    if (seller.canonicalSellerId) {
      const byId = resolvePublicSellerById(seller.canonicalSellerId);
      if (byId) return byId;
    }
    return resolvePublicSellerByName(seller.name);
  }, [seller.canonicalSellerId, seller.name]);

  const sellerListings = useMemo<SellerListingTile[]>(() => {
    const matchedVehicles: SellerListingTile[] = getAllVehicles()
      .filter((v) =>
        doesStaticListingMatchSeller({
          listingId: v.id,
          listingType: 'vehicle',
          listingSellerName: v.seller.name,
          targetSellerName: seller.name,
          resolvedTargetSeller: canonicalSeller,
        })
      )
      .map((v) => ({
        id: v.id,
        kind: 'vehicle' as const,
        href: isUserLocalListingId(v.id) ? null : `/vehicle/${encodeURIComponent(v.id)}`,
        title: v.title,
        category: `Automotive · ${v.category}`,
        price: v.price,
        priceRaw: v.priceRaw,
        image: v.image,
        rating: v.rating,
        badge: v.badge || 'Verified',
      }));

    const matchedSectorProducts: SellerListingTile[] = getAllSectorProductDetails()
      .filter((p) =>
        doesStaticListingMatchSeller({
          listingId: p.id,
          listingType: 'product',
          listingSellerName: p.seller.name,
          targetSellerName: seller.name,
          resolvedTargetSeller: canonicalSeller,
        })
      )
      .map((p) => ({
        id: p.id,
        kind: 'product' as const,
        href: isUserLocalListingId(p.id) ? null : `/product/${encodeURIComponent(p.id)}`,
        title: p.title,
        category: `${p.sector} · ${p.category}`,
        price: p.price,
        priceRaw: p.priceRaw,
        image: p.image,
        rating: p.rating,
        badge: p.badge || 'Verified',
      }));

    return [...matchedVehicles, ...matchedSectorProducts];
  }, [seller.name, canonicalSeller]);

  const linkedShowrooms = useMemo(() => {
    if (!canonicalSeller || canonicalSeller.linkedShowroomIds.length === 0) return [];
    const allowed = new Set(canonicalSeller.linkedShowroomIds);
    return LUXURY_FOR_YOU_SHOWROOMS.filter((sr) => allowed.has(sr.id)).map((sr) => {
      const canonicalShowroomId =
        (sr.isLiveInteractive3D && sr.linkedProductId
          ? resolveInteractive3DShowroomId(sr.linkedProductId)
          : null) ||
        resolveInteractive3DShowroomId(sr.id) ||
        sr.id;
      return {
        id: sr.id,
        canonicalShowroomId,
        href: `/showroom/${encodeURIComponent(canonicalShowroomId)}`,
        title: sr.title,
        category: sr.category,
        priceLabel: sr.priceLabel,
        image: sr.imageUrl,
        location: sr.location,
      };
    });
  }, [canonicalSeller]);

  const totalInventoryCount = sellerListings.length + linkedShowrooms.length;

  const sellerReviews = useMemo(
    () => [
      {
        id: 'sr-1',
        author: 'David Mukasa',
        city: 'Kololo, Kampala',
        rating: 5,
        date: '4 days ago',
        comment: `Smooth transaction with ${seller.name}. Everything matched the photos and inspection report, and Stanbic Escrow release was seamless.`,
      },
      {
        id: 'sr-2',
        author: 'Sarah Namukasa',
        city: 'Bugolobi, Kampala',
        rating: 5,
        date: '2 weeks ago',
        comment: `Very responsive on phone and WhatsApp. Delivery was arranged the same day with full documentation and warranty.`,
      },
      {
        id: 'sr-3',
        author: 'Eng. Ronald Kiggundu',
        city: 'Entebbe',
        rating: 5,
        date: '1 month ago',
        comment: `Professional showroom team and transparent pricing. Easily one of the most trustworthy merchants on beho Uganda.`,
      },
    ],
    [seller.name]
  );

  const initials = seller.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'RK';

  const handleShareProfile = () => {
    const shareUrl = canonicalSeller
      ? `${SITE_ORIGIN}/seller/${encodeURIComponent(canonicalSeller.slug)}`
      : window.location.href;
    navigator.clipboard?.writeText(shareUrl);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  return (
    <div className="min-h-screen w-full bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-[#f1f3f7] pb-24 lg:pb-12 transition-colors duration-200">
      {/* Top Sticky App Bar */}
      <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 bg-[#fcfaf5]/95 dark:bg-[#090c14]/96 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3 rounded-full bg-white dark:bg-white/[0.06] hover:bg-amber-50 dark:hover:bg-white/[0.12] border border-stone-200/90 dark:border-white/10 text-xs font-semibold text-stone-800 dark:text-white flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <span>Back</span>
          </button>

          <div className="min-w-0 text-left">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-extrabold text-stone-900 dark:text-white font-['Outfit'] truncate">
                {seller.name}
              </h1>
              {seller.verified && (
                <BadgeCheck className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              )}
            </div>
            <p className="text-[10.5px] text-stone-500 dark:text-neutral-400 truncate">
              Verified beho Uganda Storefront
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleShareProfile}
            aria-label="Share seller profile"
            className="h-9 px-3 rounded-full bg-white dark:bg-white/[0.06] border border-stone-200/90 dark:border-white/10 text-xs font-semibold text-stone-700 dark:text-neutral-200 flex items-center gap-1.5 cursor-pointer"
          >
            {shareCopied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{shareCopied ? 'Copied' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFollowing((prev) => !prev)}
            className={`h-9 px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              isFollowing
                ? 'bg-emerald-600 text-white'
                : 'gold-gradient-btn'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFollowing ? 'fill-white' : ''}`} />
            <span>{isFollowing ? 'Following' : 'Follow'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-5 space-y-4">
        {/* Flagship Editorial Seller Banner Card */}
        <section className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#201911] via-[#17130d] to-[#100d09] dark:from-[#121829] dark:via-[#0d1220] dark:to-[#080b14] border border-amber-500/35 dark:border-amber-400/25 p-5 sm:p-7 text-white shadow-[0_18px_46px_-18px_rgba(32,22,8,0.28)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4 text-left">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-neutral-950 font-black text-xl sm:text-2xl flex items-center justify-center shrink-0 shadow-lg ring-2 ring-amber-300/40 font-['Outfit']">
                {initials}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight font-['Outfit']">
                    {seller.name}
                  </h2>
                  {seller.verified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300">
                      <BadgeCheck className="w-4 h-4" />
                      Verified Merchant
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-amber-300 font-semibold mt-0.5">
                  {seller.tier}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-xs text-stone-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    {seller.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    {seller.responseTime}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <UgandaFlagBadge sizeClass="w-3.5 h-3.5" />
                    <span>Uganda · UGX</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onOpenChat(
                    seller.name,
                    seller.originProductId || sellerListings[0]?.id
                  )
                }
                className="flex-1 sm:flex-none h-11 px-4 rounded-xl gold-gradient-btn text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat with Seller</span>
              </button>

              <button
                type="button"
                onClick={() => setIsContactOpen(true)}
                className="flex-1 sm:flex-none h-11 px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-amber-300" />
                <span>Contact Seller</span>
              </button>
            </div>
          </div>
        </section>

        {/* 4 Seller KPI Tiles */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-left">
          <div className="rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 p-3.5">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
              Merchant Rating
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xl font-black text-stone-900 dark:text-white tabular-nums">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>{seller.rating.toFixed(1)}</span>
              <span className="text-xs font-medium text-stone-400">/ 5.0</span>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 p-3.5">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
              Verified Reviews
            </div>
            <div className="mt-1 text-xl font-black text-stone-900 dark:text-white tabular-nums">
              {seller.reviewsCount}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 p-3.5">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
              Active Listings
            </div>
            <div className="mt-1 text-xl font-black text-amber-700 dark:text-amber-400 tabular-nums">
              {totalInventoryCount}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 p-3.5">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
              Buyer Protection
            </div>
            <div className="mt-1 text-sm font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Stanbic Escrow</span>
            </div>
          </div>
        </section>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'listings', label: `Listings (${totalInventoryCount})`, icon: Store },
              { id: 'reviews', label: `Reviews (${sellerReviews.length})`, icon: Star },
              { id: 'about', label: 'About & Contact', icon: ShieldCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-9 px-4 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  active
                    ? 'gold-gradient-btn border-amber-500'
                    : 'bg-white dark:bg-[#0d111b] text-stone-700 dark:text-neutral-300 border-stone-200/90 dark:border-white/10 hover:border-amber-500/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: SELLER LISTINGS & LINKED SHOWROOMS */}
        {activeTab === 'listings' && (
          totalInventoryCount > 0 ? (
            <div className="space-y-4">
              {sellerListings.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-left">
                  {sellerListings.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => onOpenProduct(item.id)}
                      className="group rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 hover:border-amber-500/70 p-2.5 flex flex-col justify-between cursor-pointer transition-colors"
                    >
                      {item.href ? (
                        <a
                          href={item.href}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onOpenProduct(item.id);
                          }}
                          className="block flex-1 focus:outline-none"
                        >
                          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-900">
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            />
                          </div>
                          <div className="mt-2">
                            <h3 className="text-xs font-bold text-stone-900 dark:text-white line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-300">
                              {item.title}
                            </h3>
                            <p className="text-[10.5px] text-stone-500 dark:text-neutral-400 truncate mt-0.5">
                              {item.category}
                            </p>
                          </div>
                        </a>
                      ) : (
                        <div className="flex-1">
                          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-900">
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            />
                          </div>
                          <div className="mt-2">
                            <h3 className="text-xs font-bold text-stone-900 dark:text-white line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-300">
                              {item.title}
                            </h3>
                            <p className="text-[10.5px] text-stone-500 dark:text-neutral-400 truncate mt-0.5">
                              {item.category}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="mt-1.5 flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-amber-700 dark:text-amber-400 tabular-nums truncate">
                          {item.price}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart({
                              id: item.id,
                              title: item.title,
                              category: item.category,
                              price: item.price,
                              priceRaw: item.priceRaw,
                              rating: item.rating,
                              reviewsCount: 50,
                              image: item.image,
                              is3d: true,
                              description: `${item.title} by ${seller.name}`,
                            });
                          }}
                          aria-label="Add to cart"
                          className="w-7 h-7 rounded-lg gold-gradient-btn flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {linkedShowrooms.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-left">
                  {linkedShowrooms.map((sr) => (
                    <a
                      key={sr.id}
                      href={sr.href}
                      onClick={(e) => {
                        if (onOpenShowroom) {
                          e.preventDefault();
                          onOpenShowroom(sr.canonicalShowroomId);
                        }
                      }}
                      className="group rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 hover:border-amber-500/70 p-2.5 flex flex-col justify-between cursor-pointer transition-colors"
                    >
                      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-900">
                        <img
                          src={sr.image}
                          alt={sr.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>

                      <div className="mt-2 flex-1">
                        <h3 className="text-xs font-bold text-stone-900 dark:text-white line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-300">
                          {sr.title}
                        </h3>
                        <p className="text-[10.5px] text-stone-500 dark:text-neutral-400 truncate mt-0.5">
                          3D Showroom · {sr.category}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold text-amber-700 dark:text-amber-400 tabular-nums truncate">
                            {sr.priceLabel}
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 p-8 text-center">
              <Store className="w-8 h-8 text-amber-600 dark:text-amber-400 mx-auto mb-2.5 opacity-80" />
              <p className="text-sm font-bold text-stone-900 dark:text-white">
                No active marketplace listings yet
              </p>
              <p className="text-xs text-stone-500 dark:text-neutral-400 mt-1">
                Contact {seller.name} directly for showroom availability and bespoke orders.
              </p>
            </div>
          )
        )}

        {/* TAB 2: SELLER REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="space-y-3 text-left">
            {sellerReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-stone-900 dark:text-white">
                      {rev.author} · <span className="font-normal text-stone-500 dark:text-neutral-400">{rev.city}</span>
                    </div>
                  </div>
                  <span className="text-[11px] text-stone-400 dark:text-neutral-500">{rev.date}</span>
                </div>
                <div className="flex items-center gap-0.5 mt-1.5">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <p className="text-xs text-stone-600 dark:text-neutral-300 mt-2 leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: ABOUT, PHONE & WHATSAPP */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div className="rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 p-5 space-y-3">
              <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                Direct Contact Numbers
              </h3>
              <div className="p-3 rounded-xl bg-[#faf8f3] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10.5px] text-stone-500 dark:text-neutral-400">Direct Phone</div>
                  <div className="text-sm font-extrabold text-stone-900 dark:text-white tabular-nums">
                    {sellerPhone}
                  </div>
                </div>
                <a
                  href={`tel:${sellerPhone.replace(/[^+0-9]/g, '')}`}
                  className="h-8 px-3 rounded-lg gold-gradient-btn text-xs font-bold flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call
                </a>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/25 flex items-center justify-between">
                <div>
                  <div className="text-[10.5px] text-emerald-800 dark:text-emerald-300">WhatsApp</div>
                  <div className="text-sm font-extrabold text-stone-900 dark:text-white tabular-nums">
                    {sellerWhatsapp}
                  </div>
                </div>
                <a
                  href={getWhatsAppHref(sellerWhatsapp, seller.originProductTitle)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-3 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0d111b] border border-stone-200/90 dark:border-white/10 p-5 space-y-3">
              <h3 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                Showroom &amp; Guarantees
              </h3>
              {canonicalSeller?.hasGenuineDescription && canonicalSeller.description && (
                <p className="text-xs text-stone-600 dark:text-neutral-300 leading-relaxed">
                  {canonicalSeller.description}
                </p>
              )}
              <div className="space-y-2.5 text-xs text-stone-600 dark:text-neutral-300">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {canonicalSeller?.fullAddress || seller.location}
                    {canonicalSeller?.hasGenuineWorkingHours && canonicalSeller.workingHoursFull
                      ? ` · ${canonicalSeller.workingHoursFull}`
                      : ' · Open Mon–Sat, 8:30 AM – 6:30 PM EAT'}
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Truck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>Same-day Greater Kampala courier &amp; insured upcountry Uganda dispatch.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>KYC-verified merchant eligible for Stanbic Bank Uganda Escrow protection.</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <ContactSellerModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        sellerName={seller.name}
        sellerTier={seller.tier}
        sellerLocation={seller.location}
        phone={sellerPhone}
        whatsapp={sellerWhatsapp}
        productTitle={seller.originProductTitle}
        onOpenChat={() =>
          onOpenChat(seller.name, seller.originProductId || sellerListings[0]?.id)
        }
      />
    </div>
  );
};
