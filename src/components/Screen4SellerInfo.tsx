import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  BadgeCheck,
  Star,
  Phone,
  MessageCircle,
  Mic,
  Share2,
  Heart,
  Clock,
  ShieldCheck,
  LayoutGrid,
  CheckCircle2,
  Store,
  ArrowUpRight,
} from 'lucide-react';
import { PhoneProduct, SELLER_INFO } from '../data/catalog';
import {
  InteractiveShopMap,
  resolveShopCoordsFromLocation,
} from './InteractiveShopMap';
import shopCoverImg from '../assets/images/shop_cover_boutique_1796536643086.jpg';
import shopAvatarImg from '../assets/images/shop_avatar_storefront_1796536643502.jpg';

interface Screen4SellerInfoProps {
  product?: PhoneProduct;
  onOpenDirections: () => void;
  onOpenCatalog: () => void;
  onContactAction: (channel: 'call' | 'whatsapp' | 'share') => void;
  onBackToCustomize: () => void;
  onOpenVoiceAgent?: () => void;
}

export const Screen4SellerInfo: React.FC<Screen4SellerInfoProps> = ({
  product,
  onOpenDirections,
  onOpenCatalog,
  onContactAction,
  onBackToCustomize,
  onOpenVoiceAgent,
}) => {
  const [following, setFollowing] = useState(false);
  const isCar = product?.category === 'Cars' || product?.cameraLayout === 'car';
  const isLaptop = product?.category === 'Laptops' || product?.cameraLayout === 'laptop';

  const sellerName = product?.sellerName || SELLER_INFO.name;
  const sellerAddress = product?.sellerLocation || SELLER_INFO.address;
  const sellerPhone = product?.sellerPhone || SELLER_INFO.phone;
  const sellerRating = product?.rating ?? SELLER_INFO.rating;
  const sellerReviews = product?.reviewsCount || `${SELLER_INFO.reviewCount}`;
  const sellerTagline = isCar
    ? 'Verified Luxury Automotive Showroom · Kampala'
    : isLaptop
    ? 'Verified Flagship Laptops & Pro Workstations'
    : SELLER_INFO.tagline;
  const sellerShortArea = sellerAddress.split(',')[0] || 'Kampala Road';
  const destCoords = useMemo(
    () => resolveShopCoordsFromLocation(sellerAddress),
    [sellerAddress]
  );

  const coverPhoto =
    product?.sellerName && product.sellerName !== SELLER_INFO.name && product?.imageUrl
      ? product.imageUrl
      : shopCoverImg;

  const whatsappHref = `https://wa.me/${sellerPhone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    `Hello ${sellerName}, I just finished inspecting ${product?.name || 'this item'} on beho 3D Showroom and would like to continue our talk.`
  )}`;

  return (
    <div className="flex flex-col h-full text-slate-900 dark:text-white select-none overflow-hidden">
      {/* Smooth Scrollable Real Shop Profile */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar showroom-no-scrollbar pb-6">
        {/* Top Real Shop Cover Banner + Overlapping Circular Store Portrait */}
        <div className="relative h-[148px] w-full bg-slate-900 dark:bg-[#0c1226] shrink-0">
          <img
            src={coverPhoto}
            alt={`${sellerName} showroom interior`}
            referrerPolicy="no-referrer"
            className="opti-dark-card-img w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-[#f5f8fe] dark:to-[#070b18]" />

          {/* Top-Left Back Button */}
          <div className="absolute top-1.5 left-3.5 right-3.5 flex items-center justify-between z-10">
            <button
              type="button"
              onClick={onBackToCustomize}
              title="Back"
              className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 border border-white/15 flex items-center justify-center text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="w-8 h-8" aria-hidden="true" />
          </div>

          {/* Overlapping Real Storefront Circular Profile Photo */}
          <div className="absolute left-1/2 -bottom-9 -translate-x-1/2 w-[92px] h-[92px] rounded-full p-[3px] bg-gradient-to-b from-white via-sky-200 to-indigo-400 shadow-[0_12px_30px_rgba(15,23,42,0.22)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.65)] z-20">
            <img
              src={shopAvatarImg}
              alt={`${sellerName} storefront`}
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover bg-slate-100 dark:bg-[#111827]"
            />
            <span
              title="Verified Physical Showroom"
              className="absolute bottom-0.5 right-0.5 w-6 h-6 rounded-full bg-[#2563eb] border-2 border-[#f5f8fe] dark:border-[#070b18] flex items-center justify-center shadow"
            >
              <BadgeCheck className="w-3.5 h-3.5 text-white" />
            </span>
          </div>
        </div>

        {/* Profile Identity, Actions, Continue to WhatsApp, Live Interactive Map & Trust Details */}
        <div className="px-4 pt-11 space-y-3.5">
          {/* Store Title, Verified Badge, Tagline & Clean Metadata */}
          <div className="text-center space-y-1">
            <div className="inline-flex items-center justify-center gap-1.5">
              <h2 className="text-[18px] font-bold text-slate-900 dark:text-white tracking-tight">
                {sellerName}
              </h2>
              <BadgeCheck className="w-4.5 h-4.5 text-[#2563eb] dark:text-[#3b82f6] fill-[#2563eb] dark:fill-[#3b82f6] stroke-white shrink-0" />
            </div>
            <p className="text-[12px] text-slate-600 dark:text-slate-300/85">{sellerTagline}</p>

            {/* Unboxed Clean Rating & Hours Metadata Row */}
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-0.5 text-[11.5px] text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1 font-bold text-slate-900 dark:text-white tabular-nums">
                <Star className="w-3.5 h-3.5 text-amber-500 dark:text-[#f4c84a] fill-amber-500 dark:fill-[#f4c84a]" />
                {sellerRating}
                <span className="font-normal text-slate-500 dark:text-slate-400">({sellerReviews})</span>
              </span>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">Open Now</span>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-600 dark:text-slate-300">{sellerShortArea}</span>
            </div>
          </div>

          {/* 4 Quick Shop Action Tiles */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => onContactAction('call')}
              className="py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-xs dark:shadow-none dark:bg-[#10162b] dark:border-white/12 dark:hover:bg-white/10 active:scale-[0.97] flex flex-col items-center justify-center gap-1 transition-all"
            >
              <Phone className="w-4 h-4 text-blue-600 dark:text-sky-300" />
              <span className="text-[10.5px] text-slate-800 dark:text-slate-100 font-medium">Call</span>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onContactAction('whatsapp')}
              className="py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-xs dark:shadow-none dark:bg-[#10162b] dark:border-white/12 dark:hover:bg-white/10 active:scale-[0.97] flex flex-col items-center justify-center gap-1 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[10.5px] text-slate-800 dark:text-slate-100 font-medium">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => onContactAction('share')}
              className="py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-xs dark:shadow-none dark:bg-[#10162b] dark:border-white/12 dark:hover:bg-white/10 active:scale-[0.97] flex flex-col items-center justify-center gap-1 transition-all"
            >
              <Share2 className="w-4 h-4 text-slate-700 dark:text-slate-200" />
              <span className="text-[10.5px] text-slate-800 dark:text-slate-100 font-medium">Share</span>
            </button>

            <button
              type="button"
              onClick={() => setFollowing((v) => !v)}
              className={`py-2.5 rounded-2xl border active:scale-[0.97] flex flex-col items-center justify-center gap-1 transition-all ${
                following
                  ? 'bg-rose-50 border-rose-300 text-rose-700 dark:bg-rose-500/20 dark:border-rose-400/50 dark:text-rose-200'
                  : 'bg-white hover:bg-slate-50 border-slate-200/90 text-slate-800 shadow-xs dark:shadow-none dark:bg-[#10162b] dark:border-white/12 dark:hover:bg-white/10 dark:text-slate-100'
              }`}
            >
              <Heart className={`w-4 h-4 ${following ? 'fill-rose-500 text-rose-500' : 'text-slate-700 dark:text-slate-200'}`} />
              <span className="text-[10.5px] font-medium">{following ? 'Following' : 'Follow'}</span>
            </button>
          </div>

          {/* Primary Continue to WhatsApp CTA */}
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onContactAction('whatsapp')}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#16a34a] via-[#15803d] to-[#059669] hover:brightness-110 text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13px] font-bold shadow-[0_10px_24px_rgba(22,163,74,0.28)]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Continue to WhatsApp · {sellerName}</span>
            <ArrowUpRight className="w-4 h-4 opacity-90" />
          </a>

          {/* Live Interactive Google Map + Real-Time Location & Walk/Ride ETA */}
          <InteractiveShopMap
            variant="default"
            heightClass="h-[225px]"
            shopName={isCar ? `${sellerName} · Inspection Yard` : sellerName}
            shopAddress={sellerAddress}
            destCoords={destCoords}
            showDirectionsButton={true}
            onOpenDirections={onOpenDirections}
          />

          {/* Shop Profile Details, Hours & Buyer Protection */}
          <div className="rounded-2xl bg-white dark:bg-[#0b1022] border border-slate-200/90 dark:border-white/12 p-3.5 space-y-2.5 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.12)] dark:shadow-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[12.5px] font-bold text-slate-900 dark:text-white">
                <Store className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>About {sellerName}</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Verified Merchant
              </span>
            </div>

            <div className="space-y-2 text-[11.5px] text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {isCar ? 'Logbook & Mechanical Checked · 2+ Years' : SELLER_INFO.trustLabel}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400">{SELLER_INFO.warranty}</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1.5 border-t border-slate-200/80 dark:border-white/[0.08]">
                <Clock className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>{SELLER_INFO.hours}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-indigo-600 dark:text-indigo-300 shrink-0" />
                <span className="tabular-nums">{sellerPhone}</span>
              </div>
            </div>
          </div>

          {/* Step 4: OptiTech Offline Voice AI Chat CTA */}
          {onOpenVoiceAgent && (
            <button
              type="button"
              onClick={onOpenVoiceAgent}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0284c7] hover:brightness-110 text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13px] font-bold shadow-[0_10px_24px_rgba(37,99,235,0.3)] whitespace-nowrap"
            >
              <Mic className="w-4 h-4" />
              <span>Ask {sellerName} AI · Step 4</span>
            </button>
          )}

          {/* Bottom Full Store Catalog CTA */}
          <button
            type="button"
            onClick={onOpenCatalog}
            className="w-full py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-slate-100 dark:text-slate-950 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13.5px] font-bold shadow-lg whitespace-nowrap"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>View Full Store Catalog</span>
          </button>
        </div>
      </div>
    </div>
  );
};
