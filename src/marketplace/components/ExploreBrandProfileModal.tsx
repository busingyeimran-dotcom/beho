import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Plus,
  Share2,
  ShieldCheck,
  Star,
  Store,
  Users,
} from 'lucide-react';
import {
  formatFollowerCount,
  type ShowroomBrandProfile,
} from '../data/showroomBrandsCatalog';
import {
  getShowroomWorkingHours,
  type LuxuryForYouShowroom,
} from '../data/luxuryForYouCatalog';
import {
  InteractiveShopMap,
  resolveShopCoordsFromLocation,
} from '../../components/InteractiveShopMap';
import { resolvePublicSellerById } from '../data/sellerRegistry';
import { SITE_ORIGIN } from '../../utils/seoRouting';

interface ExploreBrandProfileModalProps {
  brand: ShowroomBrandProfile;
  allShowrooms: LuxuryForYouShowroom[];
  isFollowing: boolean;
  onToggleFollow: () => void;
  onOpenShowroom: (item: LuxuryForYouShowroom) => void;
  onOpenChat?: (sellerName: string, productId?: string) => void;
  onOpenPublicSeller?: (slug: string) => void;
  onClose: () => void;
}

type BrandProfileTab = 'overview' | 'location' | 'reviews';

export const ExploreBrandProfileModal: React.FC<ExploreBrandProfileModalProps> = ({
  brand,
  allShowrooms,
  isFollowing,
  onToggleFollow,
  onOpenShowroom,
  onOpenChat,
  onOpenPublicSeller,
  onClose,
}) => {
  const canonicalBrand = useMemo(() => resolvePublicSellerById(brand.id), [brand.id]);
  const [activeTab, setActiveTab] = useState<BrandProfileTab>('overview');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const displayFollowers = brand.followersCount + (isFollowing ? 1 : 0);
  const destCoords = useMemo(
    () => resolveShopCoordsFromLocation(brand.fullAddress || brand.location),
    [brand.fullAddress, brand.location]
  );

  const brandShowrooms = useMemo(() => {
    const matched = allShowrooms.filter((sr) =>
      brand.matchedCategories.includes(sr.category)
    );
    return matched.slice(0, 8);
  }, [allShowrooms, brand.matchedCategories]);

  const cleanPhoneDigits = brand.phone.replace(/[^\d]/g, '');
  const whatsappHref = useMemo(() => {
    const msg = `Hello ${brand.name}, I found your verified showroom profile on beho Explore and would like to inquire about your ${brand.dealsIn[0] || brand.primaryCategory}.`;
    return `https://wa.me/${cleanPhoneDigits}?text=${encodeURIComponent(msg)}`;
  }, [brand.name, brand.dealsIn, brand.primaryCategory, cleanPhoneDigits]);

  const googleMapsDirectionsHref = `https://www.google.com/maps/dir/?api=1&destination=${destCoords.lat},${destCoords.lng}&travelmode=driving`;

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleCall = () => {
    window.location.href = `tel:${brand.phone.replace(/\s+/g, '')}`;
    triggerToast(`Dialing ${brand.name} (${brand.phone})`);
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(brand.phone);
      setCopiedPhone(true);
      triggerToast(`Copied ${brand.phone}`);
      window.setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      triggerToast(`Shop phone: ${brand.phone}`);
    }
  };

  const handleShare = async () => {
    const shareUrl = canonicalBrand
      ? `${SITE_ORIGIN}/seller/${encodeURIComponent(canonicalBrand.slug)}`
      : window.location.href;
    const shareText = `${brand.name} (${brand.yearsExperience} yrs experience) — Deals in ${brand.dealsIn.join(', ')} · ${brand.fullAddress}`;
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: `${brand.name} · Verified 3D Showroom`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      triggerToast(`Copied ${brand.name} shop profile link`);
    } catch {
      triggerToast(`Ready to share ${brand.name}`);
    }
  };

  const handleOpenDirections = () => {
    const link = document.createElement('a');
    link.href = googleMapsDirectionsHref;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${brand.name} Shop Profile`}
      className="fixed inset-0 z-[80] bg-[#050608] text-white overflow-y-auto no-scrollbar showroom-no-scrollbar font-['Plus_Jakarta_Sans'] select-none"
    >
      {/* Ambient Obsidian & Champagne Gold Radial Depth */}
      <div
        className="showroom-ambient-aura pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 80% 34% at 50% -4%, rgba(232, 192, 103, 0.16) 0%, rgba(12, 11, 9, 0.24) 46%, rgba(5, 6, 8, 0) 80%)',
        }}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[95] px-4 py-2 rounded-full bg-[#15120c]/95 border border-[#f2cf72]/60 text-[12px] font-semibold text-[#fdf3d1] shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      <div className="relative z-10 max-w-[780px] mx-auto min-h-screen flex flex-col pb-12">
        {/* 1. Architectural Cover Hero + Back & Share Controls */}
        <div className="relative h-[200px] sm:h-[245px] w-full bg-[#0b0d12] shrink-0 overflow-visible">
          <div className="relative w-full h-full overflow-hidden">
            <img
              src={brand.coverImageUrl}
              alt={`${brand.name} flagship showroom`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-[#050608]" />
          </div>

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Explore"
              className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label={`Share ${brand.name}`}
              className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Overlapping Storefront Portrait */}
          <div className="absolute left-1/2 -bottom-11 -translate-x-1/2 w-[96px] h-[96px] sm:w-[104px] sm:h-[104px] rounded-full p-[3px] bg-gradient-to-b from-[#f7df99] via-[#e2b659] to-[#7a5a1e] shadow-[0_14px_34px_rgba(0,0,0,0.8)] z-20">
            <img
              src={brand.avatarImageUrl}
              alt={`${brand.name} emblem`}
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover bg-[#11131a]"
            />
            <span
              title="Verified Physical Showroom"
              className="absolute bottom-0.5 right-0.5 w-6 h-6 rounded-full bg-[#2563eb] border-2 border-[#050608] flex items-center justify-center shadow"
            >
              <BadgeCheck className="w-3.5 h-3.5 text-white" />
            </span>
          </div>
        </div>

        {/* 2. Brand Identity, Quantitative Proof Bar & Primary Actions */}
        <div className="px-4 sm:px-6 pt-14 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center justify-center gap-1.5">
              <h1 className="text-[22px] sm:text-[26px] font-bold text-white tracking-tight text-balance">
                {brand.name}
              </h1>
              <BadgeCheck className="w-5 h-5 text-[#3b82f6] fill-[#3b82f6] stroke-white shrink-0" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[12px] text-stone-300">
              {canonicalBrand ? (
                <a
                  href={`/seller/${encodeURIComponent(canonicalBrand.slug)}`}
                  onClick={(e) => {
                    if (onOpenPublicSeller) {
                      e.preventDefault();
                      onOpenPublicSeller(canonicalBrand.slug);
                    }
                  }}
                  className="text-[#f2cf72] font-semibold hover:underline"
                >
                  {brand.handle}
                </a>
              ) : (
                <span className="text-[#f2cf72] font-semibold">{brand.handle}</span>
              )}
              <span className="text-stone-600" aria-hidden="true">·</span>
              <span>{brand.primaryCategory}</span>
              <span className="text-stone-600" aria-hidden="true">·</span>
              <span>Est. {brand.foundedYear}</span>
            </div>

            <p className="text-[13px] text-stone-300 max-w-xl mx-auto leading-relaxed pt-0.5">
              {brand.tagline}
            </p>

            {/* Unboxed Hours & Area Row */}
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-1 text-[11.5px] text-stone-400">
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                <Clock className="w-3.5 h-3.5" />
                {brand.workingHoursShort}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-stone-300">
                <MapPin className="w-3.5 h-3.5 text-[#f2cf72]" />
                {brand.location}
              </span>
              <span aria-hidden="true">·</span>
              <span>{brand.clientsServedLabel}</span>
            </div>
          </div>

          {/* 3-Column Quantitative Proof Bar (Tabular Numerals, Hairline Dividers) */}
          <div className="grid grid-cols-3 divide-x divide-white/[0.08] rounded-2xl bg-[#0b0d13] border border-white/[0.09] py-3.5 px-2 text-center">
            <div className="px-2 space-y-0.5">
              <div className="flex items-center justify-center gap-1 text-[16px] sm:text-[18px] font-bold text-white tabular-nums">
                <Award className="w-4 h-4 text-[#f2cf72] shrink-0" />
                <span>{brand.yearsExperience}+ yrs</span>
              </div>
              <div className="text-[11px] text-stone-400">Experience</div>
            </div>

            <div className="px-2 space-y-0.5">
              <div className="flex items-center justify-center gap-1 text-[16px] sm:text-[18px] font-bold text-white tabular-nums">
                <Star className="w-4 h-4 text-[#f2cf72] fill-[#f2cf72] shrink-0" />
                <span>{brand.rating.toFixed(1)}</span>
              </div>
              <div className="text-[11px] text-stone-400 tabular-nums">
                {brand.reviewsCount} reviews
              </div>
            </div>

            <div className="px-2 space-y-0.5">
              <div className="flex items-center justify-center gap-1 text-[16px] sm:text-[18px] font-bold text-white tabular-nums">
                <Users className="w-4 h-4 text-[#f2cf72] shrink-0" />
                <span>{formatFollowerCount(displayFollowers)}</span>
              </div>
              <div className="text-[11px] text-stone-400">Followers</div>
            </div>
          </div>

          {/* Primary Actions: Follow Brand + Continue to WhatsApp + Quick Contact Row */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onToggleFollow();
                  triggerToast(
                    isFollowing ? `Unfollowed ${brand.name}` : `Now following ${brand.name}`
                  );
                }}
                aria-pressed={isFollowing}
                className={`min-h-[46px] px-4 py-3 rounded-2xl text-[13.5px] font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer border whitespace-nowrap ${
                  isFollowing
                    ? 'bg-[#16130b] border-[#f2cf72]/60 text-[#f6d97e] hover:bg-[#1e1a0f]'
                    : 'bg-gradient-to-r from-[#f2cf72] via-[#e5b857] to-[#d49e38] border-[#f2cf72] text-[#0b0c10] hover:brightness-105 shadow-[0_10px_26px_rgba(242,207,114,0.28)]'
                }`}
              >
                {isFollowing ? (
                  <>
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>Following Brand</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Follow {brand.name.split(' ')[0]}</span>
                  </>
                )}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerToast(`Continuing to WhatsApp with ${brand.name}`)}
                className="min-h-[46px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#16a34a] via-[#15803d] to-[#059669] hover:brightness-110 text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13.5px] font-bold shadow-[0_10px_24px_rgba(22,163,74,0.28)] border border-emerald-300/25 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Continue to WhatsApp</span>
                <ArrowUpRight className="w-4 h-4 opacity-90" />
              </a>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleCall}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-[#0d0f15] hover:bg-[#151822] border border-white/[0.1] text-[12px] font-semibold text-stone-100 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#f2cf72]" />
                <span>Call Shop</span>
              </button>

              {onOpenChat ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenChat(brand.name);
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-[#0d0f15] hover:bg-[#151822] border border-white/[0.1] text-[12px] font-semibold text-stone-100 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Store className="w-3.5 h-3.5 text-[#f2cf72]" />
                  <span>Message</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-[#0d0f15] hover:bg-[#151822] border border-white/[0.1] text-[12px] font-semibold text-stone-100 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Copy className="w-3.5 h-3.5 text-[#f2cf72]" />
                  <span>Copy Line</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenDirections}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-[#0d0f15] hover:bg-[#151822] border border-white/[0.1] text-[12px] font-semibold text-stone-100 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Navigation className="w-3.5 h-3.5 text-[#f2cf72]" />
                <span>Directions</span>
              </button>
            </div>
          </div>

          {/* 3. Segmented Profile Navigation Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#0b0d13] border border-white/[0.08]">
            {(
              [
                { id: 'overview', label: 'Showrooms & About' },
                { id: 'location', label: 'Location & Map' },
                { id: 'reviews', label: `Reviews (${brand.reviews.length})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[38px] px-2.5 py-2 rounded-xl text-[12px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1a170f] text-[#f6d97e] border border-[#f2cf72]/40'
                      : 'text-stone-400 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 4. Tab Panel Content */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* What They Deal In + Brand Heritage */}
              <div className="rounded-2xl bg-[#0b0d13] border border-white/[0.09] p-4 sm:p-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[14px] font-bold text-white flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-[#f2cf72]" />
                      <span>What {brand.name} Deals In</span>
                    </h2>
                    <span className="text-[11px] font-semibold text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified Merchant
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {brand.dealsIn.map((specialty, idx) => (
                      <div
                        key={specialty}
                        className="flex items-center gap-2.5 py-2 px-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-[12.5px] text-stone-100 font-medium"
                      >
                        <span className="text-[11px] font-bold text-[#f2cf72] font-['JetBrains_Mono'] tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{specialty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Heritage Story */}
                <div className="pt-3 border-t border-white/[0.07] space-y-1.5">
                  <h3 className="text-[13px] font-bold text-white">
                    Heritage &amp; Experience ({brand.yearsExperience} Years)
                  </h3>
                  <p className="text-[13px] text-stone-300 leading-relaxed">
                    {brand.story}
                  </p>
                </div>

                {/* Guarantees */}
                <div className="pt-3 border-t border-white/[0.07] space-y-2">
                  <h3 className="text-[13px] font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Showroom Guarantees</span>
                  </h3>
                  <ul className="space-y-1.5 text-[12.5px] text-stone-300">
                    {brand.guarantees.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#f2cf72] shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Working Hours & Direct Phone */}
                <div className="pt-3 border-t border-white/[0.07] space-y-2 text-[12.5px] text-stone-300">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#f2cf72] shrink-0" />
                    <span>{brand.workingHoursFull}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#f2cf72] shrink-0" />
                    <span>{brand.fullAddress}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                      <span className="font-['JetBrains_Mono'] tabular-nums text-white">
                        {brand.phone}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-[11px] font-semibold text-stone-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedPhone ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Brand's Live 3D Showrooms Showcase */}
              {brandShowrooms.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-bold text-white">
                      3D Showrooms by {brand.name}
                    </h2>
                    <span className="text-[12px] text-stone-400 tabular-nums">
                      {brandShowrooms.length} interactive spaces
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {brandShowrooms.map((sr) => {
                      const srHours = getShowroomWorkingHours(sr);
                      return (
                        <button
                          key={sr.id}
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenShowroom(sr);
                          }}
                          className="group text-left rounded-2xl bg-[#0b0d13] border border-white/[0.09] hover:border-[#f2cf72]/50 overflow-hidden transition-all cursor-pointer flex flex-col"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#12151f]">
                            <img
                              src={sr.imageUrl}
                              alt={sr.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                            />
                            <div
                              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                              aria-hidden="true"
                            />
                            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10.5px] font-semibold text-white">
                              <span className="inline-flex items-center gap-1">
                                <Star className="w-3 h-3 text-[#f2cf72] fill-[#f2cf72]" />
                                <span className="tabular-nums">{sr.rating.toFixed(1)}</span>
                              </span>
                              <span className="text-emerald-300">{srHours.shortLabel}</span>
                            </div>
                          </div>

                          <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="text-[13px] font-bold text-white group-hover:text-[#f2cf72] transition-colors line-clamp-1">
                                {sr.title}
                              </div>
                              <div className="text-[11px] text-stone-400 line-clamp-1 mt-0.5">
                                {sr.spatialFormat} · {sr.location}
                              </div>
                            </div>
                            <div className="pt-1.5 flex items-center justify-between gap-1 text-[11.5px]">
                              <span className="font-bold text-[#f6d97e] font-['JetBrains_Mono'] tabular-nums truncate">
                                {sr.priceLabel}
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 text-[#f2cf72] shrink-0" />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'location' && (
            <div className="space-y-4">
              <InteractiveShopMap
                variant="obsidian"
                heightClass="h-[270px]"
                shopName={brand.name}
                shopAddress={brand.fullAddress}
                destCoords={destCoords}
                showDirectionsButton={true}
                onOpenDirections={handleOpenDirections}
              />

              <button
                type="button"
                onClick={handleOpenDirections}
                className="w-full min-h-[46px] py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.14] text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13px] font-bold cursor-pointer"
              >
                <Navigation className="w-4 h-4 text-[#f2cf72]" />
                <span>Open Turn-by-Turn Google Maps to {brand.name}</span>
                <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
              </button>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-3.5">
              <div className="rounded-2xl bg-[#0b0d13] border border-white/[0.09] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[22px] font-bold text-white tabular-nums flex items-center gap-1.5">
                    <Star className="w-5 h-5 text-[#f2cf72] fill-[#f2cf72]" />
                    <span>{brand.rating.toFixed(1)} / 5.0</span>
                  </div>
                  <p className="text-[12px] text-stone-400 mt-0.5">
                    Based on {brand.reviewsCount} verified showroom visits · {brand.clientsServedLabel}
                  </p>
                </div>
                <div className="text-right text-[12px] text-[#f2cf72] font-semibold">
                  {brand.yearsExperience} Years Trusted
                </div>
              </div>

              {brand.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl bg-[#0b0d13] border border-white/[0.09] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[13.5px] font-bold text-white">{rev.author}</div>
                      <div className="text-[11px] text-stone-400">
                        {rev.location} · {rev.dateLabel}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-[#f2cf72] shrink-0">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#f2cf72]" />
                      ))}
                    </div>
                  </div>

                  <p className="text-[13px] text-stone-200 leading-relaxed">{rev.comment}</p>

                  <div className="pt-1 text-[11px] text-[#f2cf72]/90 font-medium">
                    Verified Showroom Visit: {rev.verifiedItem}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
