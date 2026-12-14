import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BadgeCheck, Globe, ShieldCheck, Store } from 'lucide-react';
import { BehoBrandLockup, BehoIcon, BehoWordmark } from '../../components/BehoBrand';

interface MarketplaceIntroOverlayProps {
  onComplete: () => void;
}

const MARKETPLACE_MESSAGES = [
  {
    headline: 'Welcome to beho',
    caption: 'Curated vehicles, estates, electronics, couture & luxury living',
  },
  {
    headline: 'Search, compare & negotiate live',
    caption: 'Direct verified dealers, escrow & instant concierge',
  },
  {
    headline: 'Inspect every flagship in live 3D',
    caption: 'Launch beho 3D Showroom anytime with one tap',
  },
] as const;

export const MarketplaceIntroOverlay: React.FC<MarketplaceIntroOverlayProps> = ({
  onComplete,
}) => {
  const [messageIdx, setMessageIdx] = useState(0);
  const [phase, setPhase] = useState<'brand' | 'handoff' | 'exiting'>('brand');
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishNow = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  useEffect(() => {
    const timers: number[] = [];

    timers.push(window.setTimeout(() => setMessageIdx(1), 650));
    timers.push(window.setTimeout(() => setMessageIdx(2), 1300));
    timers.push(window.setTimeout(() => setPhase('handoff'), 1850));
    timers.push(window.setTimeout(() => setPhase('exiting'), 2450));
    timers.push(window.setTimeout(finishNow, 2750));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleSkip = () => {
    setPhase('exiting');
    finishNow();
  };

  return (
    <motion.div
      initial={{ opacity: 1, scale: 1 }}
      animate={
        phase === 'exiting'
          ? { opacity: 0, scale: 1.04 }
          : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8 text-white select-none overflow-hidden bg-[#050608]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 72% 48% at 50% 34%, rgba(232,192,103,0.16) 0%, rgba(190,136,36,0.06) 52%, transparent 76%)',
      }}
    >
      {/* Top Minimal Header Row */}
      <div className="flex items-center justify-between shrink-0 relative z-10 max-w-5xl w-full mx-auto">
        <BehoBrandLockup layout="horizontal" size="xs" />

        <button
          type="button"
          onClick={handleSkip}
          className="text-xs font-semibold text-[#f2cf72] hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/[0.07] transition-colors cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Center Choreographed Stage */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10">
        <AnimatePresence mode="wait">
          {phase === 'brand' ? (
            <motion.div
              key="mkt-brand-stage"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center w-full max-w-md"
            >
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

              <div className="h-[68px] mt-4 w-full flex flex-col items-center justify-start">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={messageIdx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-1 px-2"
                  >
                    <p className="text-[15px] font-bold text-[#f6d97e] leading-snug text-balance">
                      {MARKETPLACE_MESSAGES[messageIdx].headline}
                    </p>
                    <p className="text-xs text-stone-400 leading-snug">
                      {MARKETPLACE_MESSAGES[messageIdx].caption}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="mkt-handoff-stage"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[380px] flex flex-col items-center text-center space-y-4"
            >
              <BehoIcon className="w-14 h-14" animatedGlow={true} />

              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#f2cf72]">
                  Flagship Showroom Ready
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-snug text-balance font-['Outfit']">
                  Entering beho Luxury Marketplace
                </h2>
              </div>

              <div className="w-full rounded-2xl bg-[#0c0d12] border border-[#f2cf72]/25 p-4 text-left shadow-[0_18px_46px_rgba(0,0,0,0.6)] space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#16120a] border border-[#f2cf72]/35 flex items-center justify-center shrink-0">
                    <Store className="w-5 h-5 text-[#f2cf72]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white truncate">
                        beho Verified Flagship
                      </span>
                      <BadgeCheck className="w-4 h-4 text-[#f2cf72] shrink-0" />
                    </div>
                    <p className="text-[11px] text-stone-300 truncate mt-0.5">
                      Automotive · Estates · Electronics · Couture
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-stone-300">
                  <span className="flex items-center gap-1.5 truncate">
                    <Globe className="w-3.5 h-3.5 text-[#f2cf72] shrink-0" />
                    <span className="truncate">Kampala · Worldwide Delivery</span>
                  </span>
                  <span className="flex items-center gap-1 text-emerald-300 font-semibold shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Escrow Active</span>
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Gold Progress Strip */}
      <div className="shrink-0 relative z-10 max-w-md w-full mx-auto space-y-2">
        <div className="w-full h-[3px] rounded-full bg-white/12 overflow-hidden">
          <div className="mkt-progress-5s h-full w-full rounded-full bg-gradient-to-r from-[#a67824] via-[#f2cf72] to-[#fff0b3]" />
        </div>
        <div className="flex items-center justify-between text-[11px] text-stone-400">
          <span>
            {phase === 'brand'
              ? 'Preparing flagship collections'
              : 'Opening beho'}
          </span>
          <span className="tabular-nums text-[#f6d97e] font-medium">
            {phase === 'brand' ? `${messageIdx + 1} / 3` : 'Ready'}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
