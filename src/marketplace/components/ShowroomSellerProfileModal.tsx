import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  BadgeCheck,
  Star,
  Phone,
  MessageCircle,
  Share2,
  Heart,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Store,
  MapPin,
  ExternalLink,
  Navigation,
  Sparkles,
  Copy,
  Check,
  ArrowUpRight,
} from 'lucide-react';
import {
  LuxuryForYouShowroom,
  getShowroomWorkingHours,
} from '../data/luxuryForYouCatalog';
import {
  InteractiveShopMap,
  resolveShopCoordsFromLocation,
} from '../../components/InteractiveShopMap';
import { resolvePublicSellerByName } from '../data/sellerRegistry';

interface ShowroomSellerProfileModalProps {
  item: LuxuryForYouShowroom;
  isFollowing?: boolean;
  onToggleFollow?: () => void;
  onOpenChat?: () => void;
  onOpenPublicSeller?: (slug: string) => void;
  onClose: () => void;
}

function getSellerWarrantyAndTrust(item: LuxuryForYouShowroom): {
  trustLabel: string;
  warrantyLabel: string;
  shopTagline: string;
} {
  const cat = item.category;
  if (cat === 'Hotels & Resorts') {
    return {
      trustLabel: 'Verified Hospitality Concierge · Direct Suite Reservation',
      warrantyLabel: 'Instant booking confirmation, 24/7 front desk support & private airport transfer desk.',
      shopTagline: `${item.category} · ${item.spatialFormat}`,
    };
  }
  if (cat === 'Real Estate') {
    return {
      trustLabel: 'Licensed Property Agency · Verified Title Deed',
      warrantyLabel: 'Private on-site viewing, legal title verification & structured milestone payments.',
      shopTagline: `${item.category} · ${item.spatialFormat}`,
    };
  }
  if (cat === 'Automotive') {
    return {
      trustLabel: 'Logbook & 140-Point Mechanical Inspection Certified',
      warrantyLabel: 'Original customs papers, verified mileage check & escorted test-drive from showroom bay.',
      shopTagline: `${item.category} · ${item.spatialFormat}`,
    };
  }
  if (cat === 'Machinery' || cat === 'Spare Parts') {
    return {
      trustLabel: 'Authorized Commercial Equipment & OEM Parts Dealer',
      warrantyLabel: 'Genuine serial-checked parts, technician installation & commercial performance warranty.',
      shopTagline: `${item.category} · ${item.spatialFormat}`,
    };
  }
  if (cat === 'Interior Design' || cat === 'Living Room' || cat === 'Furniture') {
    return {
      trustLabel: 'Bespoke Design Studio · White-Glove Delivery & Setup',
      warrantyLabel: 'Material authenticity guarantee, in-home fitting & custom finish consultation.',
      shopTagline: `${item.category} · ${item.spatialFormat}`,
    };
  }
  if (cat === 'Clothes' || cat === 'Beauty & Spa') {
    return {
      trustLabel: 'Verified Luxury Maison & Private Fitting Lounge',
      warrantyLabel: 'Authenticity sealed, tailored alterations & concierge same-day Kampala dispatch.',
      shopTagline: `${item.category} · ${item.spatialFormat}`,
    };
  }
  return {
    trustLabel: 'Verified Physical Showroom · Direct Manufacturer Warranty',
    warrantyLabel: '12-month showroom guarantee, hands-on inspection & safe mobile money or card checkout.',
    shopTagline: `${item.category} · ${item.spatialFormat}`,
  };
}

export const ShowroomSellerProfileModal: React.FC<ShowroomSellerProfileModalProps> = ({
  item,
  isFollowing = false,
  onToggleFollow,
  onOpenChat,
  onOpenPublicSeller,
  onClose,
}) => {
  const canonicalHostSeller = useMemo(
    () => resolvePublicSellerByName(item.hostName),
    [item.hostName]
  );
  const [localFollowing, setLocalFollowing] = useState(isFollowing);
  const [copiedToast, setCopiedToast] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const following = onToggleFollow ? isFollowing : localFollowing;
  const workingHours = useMemo(() => getShowroomWorkingHours(item), [item]);
  const trustInfo = useMemo(() => getSellerWarrantyAndTrust(item), [item]);

  const shopAddress = item.hostLocation || item.location;
  const destCoords = useMemo(() => resolveShopCoordsFromLocation(shopAddress), [shopAddress]);
  const cleanPhoneDigits = (item.hostPhone || '+256701482910').replace(/[^\d]/g, '');

  const whatsappHref = useMemo(() => {
    const msg = `Hello ${item.hostName}, I just inspected "${item.title}" (${item.priceLabel}) in your 3D Showroom on beho and would like to continue our conversation.`;
    return `https://wa.me/${cleanPhoneDigits}?text=${encodeURIComponent(msg)}`;
  }, [cleanPhoneDigits, item.hostName, item.title, item.priceLabel]);

  const googleMapsDirectionsHref = `https://www.google.com/maps/dir/?api=1&destination=${destCoords.lat},${destCoords.lng}&travelmode=driving`;

  const showToast = (text: string) => {
    setCopiedToast(text);
    window.setTimeout(() => {
      setCopiedToast((curr) => (curr === text ? null : curr));
    }, 2400);
  };

  const handleCall = () => {
    if (item.hostPhone) {
      window.location.href = `tel:${item.hostPhone.replace(/\s+/g, '')}`;
      showToast(`Dialing ${item.hostName} (${item.hostPhone})`);
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(item.hostPhone);
      setCopiedPhone(true);
      showToast(`Copied ${item.hostPhone}`);
      window.setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      showToast(`Shop line: ${item.hostPhone}`);
    }
  };

  const handleShare = async () => {
    const shareText = `${item.hostName} — ${item.title} (${item.priceLabel}) · ${shopAddress}`;
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: `${item.hostName} · Verified 3D Showroom`,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast(`Shared ${item.hostName} showroom details`);
    } catch {
      showToast(`Ready to share ${item.hostName}`);
    }
  };

  const handleFollowClick = () => {
    if (onToggleFollow) {
      onToggleFollow();
    } else {
      setLocalFollowing((v) => !v);
    }
    showToast(following ? `Unfollowed ${item.hostName}` : `Following ${item.hostName}`);
  };

  const handleOpenGoogleMaps = () => {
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
      aria-label={`${item.hostName} Seller Profile`}
      className="fixed inset-0 z-[80] bg-[#050608] text-white overflow-y-auto no-scrollbar showroom-no-scrollbar font-['Plus_Jakarta_Sans'] select-none"
    >
      {/* Ambient Obsidian & Champagne Gold Radial Depth */}
      <div
        className="showroom-ambient-aura pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 80% 34% at 50% -4%, rgba(232, 192, 103, 0.16) 0%, rgba(12, 11, 9, 0.25) 46%, rgba(5, 6, 8, 0) 80%)',
        }}
      />

      {/* Toast Feedback */}
      {copiedToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[95] px-4 py-2 rounded-full bg-[#15120c]/95 border border-[#f2cf72]/60 text-[12px] font-semibold text-[#fdf3d1] shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md whitespace-nowrap">
          {copiedToast}
        </div>
      )}

      <div className="relative z-10 max-w-[680px] mx-auto min-h-screen flex flex-col pb-10">
        {/* Top Real Showroom Cover Banner + Overlapping Circular Verified Storefront Portrait */}
        <div className="relative h-[176px] sm:h-[205px] w-full bg-[#0b0d12] shrink-0 overflow-visible">
          <div className="relative w-full h-full overflow-hidden">
            <img
              src={item.imageUrl}
              alt={`${item.hostName} showroom interior`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-[#050608]" />
          </div>

          {/* Top Bar Controls */}
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between z-20">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Showroom"
              className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {canonicalHostSeller ? (
              <a
                href={`/seller/${encodeURIComponent(canonicalHostSeller.slug)}`}
                onClick={(e) => {
                  if (onOpenPublicSeller) {
                    e.preventDefault();
                    onOpenPublicSeller(canonicalHostSeller.slug);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 hover:bg-black/75 border border-[#f2cf72]/40 backdrop-blur-md text-[10.5px] font-semibold text-[#f6d97e] transition-colors"
              >
                <Sparkles className="w-3 h-3 text-[#f2cf72]" />
                <span>Verified Showroom Seller</span>
              </a>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 border border-[#f2cf72]/40 backdrop-blur-md text-[10.5px] font-semibold text-[#f6d97e]">
                <Sparkles className="w-3 h-3 text-[#f2cf72]" />
                <span>Verified Showroom Seller</span>
              </div>
            )}
          </div>

          {/* Overlapping Circular Storefront Portrait */}
          <div className="absolute left-1/2 -bottom-10 -translate-x-1/2 w-[96px] h-[96px] rounded-full p-[3px] bg-gradient-to-b from-[#f7df99] via-[#e2b659] to-[#7a5a1e] shadow-[0_14px_34px_rgba(0,0,0,0.75)] z-20">
            <img
              src={item.gallery?.[1]?.imageUrl || item.imageUrl}
              alt={`${item.hostName} storefront`}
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

        {/* Profile Identity, Actions, Continue to WhatsApp, Live Map & About This Store */}
        <div className="px-4 sm:px-5 pt-12 space-y-4">
          {/* Seller Title, Handle, Tagline, Rating & Working Hours */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center justify-center gap-1.5">
              <h1 className="text-[20px] sm:text-[22px] font-bold text-white tracking-tight">
                {item.hostName}
              </h1>
              <BadgeCheck className="w-5 h-5 text-[#3b82f6] fill-[#3b82f6] stroke-white shrink-0" />
            </div>

            <div className="text-[11.5px] font-medium text-[#f2cf72]">
              {item.hostHandle} · <span className="text-stone-300">{trustInfo.shopTagline}</span>
            </div>

            {/* Clean Rating, Working Hours & Location Row */}
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-0.5 text-[11.5px] text-stone-300">
              <span className="inline-flex items-center gap-1 font-bold text-white tabular-nums">
                <Star className="w-3.5 h-3.5 text-[#f4c84a] fill-[#f4c84a]" />
                {item.rating.toFixed(1)}
                <span className="font-normal text-stone-400">({item.savesCount.toLocaleString()} saves)</span>
              </span>
              <span className="text-stone-600" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                <Clock className="w-3 h-3" />
                {workingHours.shortLabel}
              </span>
              <span className="text-stone-600" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-stone-300">
                <MapPin className="w-3 h-3 text-[#f2cf72]" />
                {item.location}
              </span>
            </div>
          </div>

          {/* 4 Quick Shop Action Tiles (Call, WhatsApp, Share, Follow) */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={handleCall}
              className="py-2.5 rounded-2xl bg-[#0e1016] hover:bg-[#171a22] border border-white/[0.1] active:scale-[0.97] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <Phone className="w-4 h-4 text-[#f2cf72]" />
              <span className="text-[11px] text-stone-100 font-medium">Call</span>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => showToast(`Opening WhatsApp for ${item.hostName}`)}
              className="py-2.5 rounded-2xl bg-[#0e1016] hover:bg-[#171a22] border border-white/[0.1] active:scale-[0.97] flex flex-col items-center justify-center gap-1 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] text-stone-100 font-medium">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleShare}
              className="py-2.5 rounded-2xl bg-[#0e1016] hover:bg-[#171a22] border border-white/[0.1] active:scale-[0.97] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-stone-200" />
              <span className="text-[11px] text-stone-100 font-medium">Share</span>
            </button>

            <button
              type="button"
              onClick={handleFollowClick}
              className={`py-2.5 rounded-2xl border active:scale-[0.97] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                following
                  ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                  : 'bg-[#0e1016] hover:bg-[#171a22] border-white/[0.1] text-stone-100'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  following ? 'fill-rose-400 text-rose-400' : 'text-stone-200'
                }`}
              />
              <span className="text-[11px] font-medium">{following ? 'Following' : 'Follow'}</span>
            </button>
          </div>

          {/* Primary Prominent "Continue to WhatsApp" CTA + Optional Direct In-App Message */}
          <div className="space-y-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => showToast(`Continuing to WhatsApp with ${item.hostName}`)}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#16a34a] via-[#15803d] to-[#059669] hover:brightness-110 text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 text-[14px] font-bold shadow-[0_12px_28px_rgba(22,163,74,0.32)] border border-emerald-300/30"
            >
              <MessageCircle className="w-4.5 h-4.5 fill-white/15" />
              <span>Continue to WhatsApp · {item.hostName}</span>
              <ArrowUpRight className="w-4 h-4 opacity-90" />
            </a>

            {onOpenChat && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenChat();
                }}
                className="w-full py-2.5 px-4 rounded-2xl bg-[#13110c] hover:bg-[#1b170f] border border-[#f2cf72]/40 text-[#f6d97e] active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[12.5px] font-semibold cursor-pointer"
              >
                <Store className="w-4 h-4 text-[#f2cf72]" />
                <span>Message {item.hostName} Inside beho</span>
              </button>
            )}
          </div>

          {/* Currently Inspected Showroom Item Strip */}
          <div className="rounded-2xl bg-[#0b0c10] border border-white/[0.08] p-3 flex items-center gap-3">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/10"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] uppercase tracking-[0.14em] text-[#f2cf72] font-semibold">
                Inquiring About
              </div>
              <div className="text-[13px] font-bold text-white truncate">{item.title}</div>
              <div className="text-[12px] font-semibold text-stone-300 font-['JetBrains_Mono'] tabular-nums">
                {item.priceLabel}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-[11px] font-semibold text-white shrink-0 cursor-pointer transition-colors"
            >
              3D View
            </button>
          </div>

          {/* Live Interactive Google Map Pinned to THIS Seller's Exact Shop Location */}
          <InteractiveShopMap
            variant="obsidian"
            heightClass="h-[235px]"
            shopName={item.hostName}
            shopAddress={shopAddress}
            destCoords={destCoords}
            showDirectionsButton={true}
            onOpenDirections={handleOpenGoogleMaps}
          />

          {/* About This Store / Showroom Details, Working Hours & Buyer Protection */}
          <div className="rounded-2xl bg-[#0b0c10] border border-white/[0.09] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] font-bold text-white">
                <Store className="w-4 h-4 text-[#f2cf72] shrink-0" />
                <span>About {item.hostName}</span>
              </div>
              <span className="text-[10.5px] font-semibold text-emerald-400 flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified Merchant
              </span>
            </div>

            <p className="text-[12px] text-stone-300 leading-relaxed">
              {item.editorialNote}
            </p>

            <div className="space-y-2.5 text-[12px] text-stone-300 pt-1">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">{trustInfo.trustLabel}</div>
                  <div className="text-[11px] text-stone-400 mt-0.5">{trustInfo.warrantyLabel}</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2 border-t border-white/[0.07]">
                <Clock className="w-4 h-4 text-[#f2cf72] shrink-0" />
                <span>{workingHours.fullLabel}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#f2cf72] shrink-0" />
                <span>{shopAddress}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="tabular-nums font-['JetBrains_Mono'] text-[12px] text-white">
                    {item.hostPhone}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-[10.5px] font-semibold text-stone-200 inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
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

            {item.highlights && item.highlights.length > 0 && (
              <div className="pt-2.5 border-t border-white/[0.07] flex flex-wrap gap-1.5">
                {item.highlights.map((hl) => (
                  <span
                    key={hl}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.08] text-[10.5px] text-stone-200 font-medium"
                  >
                    {hl}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Open Live Directions in Google Maps CTA */}
          <button
            type="button"
            onClick={handleOpenGoogleMaps}
            className="w-full py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.14] text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13px] font-bold cursor-pointer"
          >
            <Navigation className="w-4 h-4 text-[#f2cf72]" />
            <span>Open Directions to {item.hostName}</span>
            <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
          </button>

          {/* Return to Showroom Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#f2cf72] via-[#e5b857] to-[#d49e38] hover:brightness-105 text-[#0b0c10] active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13.5px] font-bold shadow-[0_10px_28px_rgba(232,192,103,0.28)] cursor-pointer"
          >
            <span>Back to {item.title} Showroom</span>
          </button>
        </div>
      </div>
    </div>
  );
};
