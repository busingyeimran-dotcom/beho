import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BadgeCheck, MapPin, ShieldCheck, Star } from 'lucide-react';
import { BehoBrandLockup, BehoIcon, BehoWordmark } from './BehoBrand';
import { SELLER_INFO } from '../data/catalog';
import shopAvatarImg from '../assets/images/shop_avatar_storefront_1796536643502.jpg';

interface LaunchIntroOverlayProps {
  sellerName?: string;
  sellerTagline?: string;
  sellerAddress?: string;
  sellerRating?: number;
  sellerReviewCount?: string;
  onWarmupReady?: () => void;
  onComplete: () => void;
}

const INTRO_MESSAGES = [
  {
    headline: 'Enjoy your inspection experience',
    caption: 'Explore every product angle in real-time 3D on beho',
  },
  {
    headline: 'Change and customize your product',
    caption: 'Preview finishes, upgrades & live accessories',
  },
  {
    headline: 'Shop · Explore · Experience',
    caption: 'The only app every business needs',
  },
] as const;

export const LaunchIntroOverlay: React.FC<LaunchIntroOverlayProps> = ({
  sellerName = SELLER_INFO.name,
  sellerTagline = SELLER_INFO.tagline,
  sellerAddress = SELLER_INFO.address,
  sellerRating = SELLER_INFO.rating,
  sellerReviewCount = SELLER_INFO.reviewCount,
  onWarmupReady,
  onComplete,
}) => {
  const [messageIdx, setMessageIdx] = useState(0);
  const [phase, setPhase] = useState<'brand' | 'seller' | 'exiting'>('brand');

  const shortSellerName = sellerName.split(' ')[0] || 'OptiTech';

  useEffect(() => {
    const timers: number[] = [];

    timers.push(window.setTimeout(() => setMessageIdx(1), 1600));
    timers.push(window.setTimeout(() => setMessageIdx(2), 3200));
    timers.push(window.setTimeout(() => onWarmupReady?.(), 900));
    timers.push(window.setTimeout(() => setPhase('seller'), 4600));
    timers.push(window.setTimeout(() => setPhase('exiting'), 6800));
    timers.push(window.setTimeout(() => onComplete(), 7150));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSkip = () => {
    onWarmupReady?.();
    setPhase('exiting');
    window.setTimeout(() => onComplete(), 220);
  };

  return (
    <motion.div
      initial={{ opacity: 1, scale: 1 }}
      animate={
        phase === 'exiting'
          ? { opacity: 0, scale: 1.06 }
          : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-50 flex flex-col justify-between px-6 py-6 text-white select-none overflow-hidden bg-[#050608]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 85% 55% at 50% 34%, rgba(232,192,103,0.16) 0%, rgba(180,130,36,0.06) 54%, transparent 78%), radial-gradient(ellipse 70% 45% at 50% 90%, rgba(212,165,56,0.1) 0%, transparent 72%)',
      }}
    >
      {/* Top Minimal Header Row */}
      <div className="flex items-center justify-between shrink-0 relative z-10">
        <BehoBrandLockup layout="horizontal" size="xs" />
        <button
          type="button"
          onClick={handleSkip}
          className="text-[11px] font-semibold text-[#f2cf72] hover:text-white px-2.5 py-1 rounded-lg hover:bg-white/[0.07] transition-colors cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Center Choreographed Stage */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10">
        <AnimatePresence mode="wait">
          {phase === 'brand' ? (
            <motion.div
              key="brand-stage"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14, scale: 0.96 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center w-full max-w-[320px]"
            >
              {/* Luxury Gold Edge-Glow Beho Icon */}
              <div className="relative w-32 h-32 flex items-center justify-center mb-5">
                <div
                  aria-hidden="true"
                  className="beho-halo-breathe absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(242,207,114,0.34) 0%, rgba(198,146,46,0.14) 48%, transparent 74%)',
                  }}
                />
                <BehoIcon className="w-24 h-24 relative z-10" animatedGlow={true} />
              </div>

              <BehoWordmark
                size="lg"
                showTagline={true}
                taglineText="The only app every business needs"
                className="items-center"
              />

              {/* Cycling Story Headline + Caption */}
              <div className="h-[64px] mt-5 w-full flex flex-col items-center justify-start">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={messageIdx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-1 px-2"
                  >
                    <p className="text-[14.5px] font-semibold text-[#f6d97e] leading-snug text-balance">
                      {INTRO_MESSAGES[messageIdx].headline}
                    </p>
                    <p className="text-[11.5px] text-stone-400 leading-snug">
                      {INTRO_MESSAGES[messageIdx].caption}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="seller-handoff"
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[336px] flex flex-col items-center text-center space-y-4"
            >
              <div className="relative w-14 h-14 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="beho-halo-breathe absolute -inset-3 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(242,207,114,0.38) 0%, transparent 72%)',
                  }}
                />
                <BehoIcon className="w-12 h-12 relative z-10" animatedGlow={true} />
              </div>

              <div className="space-y-1">
                <p className="text-[11.5px] font-medium text-[#f2cf72]">
                  Preparing beho 3D Showroom
                </p>
                <h2 className="text-[17.5px] font-bold text-white tracking-tight leading-snug text-balance">
                  Continuing to {shortSellerName} inspection
                </h2>
              </div>

              <div className="w-full rounded-2xl bg-[#0c0d12] border border-[#f2cf72]/25 p-4 text-left shadow-[0_18px_46px_rgba(0,0,0,0.65)] space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-13 h-13 rounded-full p-[2px] bg-gradient-to-br from-[#f6d97e] via-[#d7a847] to-[#7a5a1e] shrink-0">
                    <img
                      src={shopAvatarImg}
                      alt={sellerName}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover bg-[#11131a]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="text-[14px] font-bold text-white truncate">
                        {sellerName}
                      </span>
                      <BadgeCheck className="w-4 h-4 text-[#f2cf72] shrink-0" />
                    </div>
                    <p className="text-[11px] text-stone-300/85 truncate mt-0.5">
                      {sellerTagline}
                    </p>
                    <div className="flex items-center gap-1.5 text-[11px] text-stone-300 mt-1">
                      <Star className="w-3 h-3 text-[#f4c84a] fill-[#f4c84a] shrink-0" />
                      <span className="font-bold text-white tabular-nums">{sellerRating}</span>
                      <span className="text-stone-400">({sellerReviewCount})</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[10.5px] text-stone-300">
                  <span className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#f2cf72] shrink-0" />
                    <span className="truncate">{sellerAddress}</span>
                  </span>
                  <span className="flex items-center gap-1 text-emerald-300 font-semibold shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified</span>
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Gold Progress Strip */}
      <div className="shrink-0 relative z-10 space-y-2">
        <div className="w-full h-[3px] rounded-full bg-white/12 overflow-hidden">
          <div className="opti-progress-10s h-full w-full rounded-full bg-gradient-to-r from-[#a67824] via-[#f2cf72] to-[#fff0b3]" />
        </div>
        <div className="flex items-center justify-between text-[10.5px] text-stone-400">
          <span>
            {phase === 'brand'
              ? 'Loading beho 3D showroom assets'
              : `Entering ${shortSellerName} Showroom`}
          </span>
          <span className="tabular-nums text-[#f6d97e] font-medium">
            {phase === 'brand' ? `${messageIdx + 1} / 3` : 'Ready'}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
