import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Box,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  ShieldCheck,
  Truck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import catalogueTabletImg from '../../assets/images/catalogue_tablet_preview_1792162086793.jpg';
import { useScrollPeekHint } from '../hooks/useScrollPeekHint';

interface FeatureCardsProps {
  onExploreShowrooms: () => void;
  onViewCatalogues: () => void;
  onOpenAiAssistant: () => void;
  onViewPayments: () => void;
  onTrackOrder: () => void;
}

export const FeatureCards: React.FC<FeatureCardsProps> = ({
  onExploreShowrooms,
  onViewCatalogues,
  onOpenAiAssistant,
  onViewPayments,
  onTrackOrder,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Scroll-triggered horizontal to-and-fro peek (shows ~2 more panels right then returns left and stops once per home visit)
  useScrollPeekHint(scrollContainerRef, sectionRef, {
    panelsToPeek: 2,
    panelStepPx: 238,
    delayMs: 90,
  });

  const updateScrollState = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollState();
    const el = scrollContainerRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  const scrollRail = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distance = Math.max(220, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const cardBaseClass =
    'group relative shrink-0 w-[212px] sm:w-[232px] md:w-[248px] lg:w-[266px] h-[126px] sm:h-[134px] snap-start rounded-xl overflow-hidden bg-[#161310] dark:bg-[#0c0f17] border border-amber-800/22 dark:border-white/10 transition-colors duration-200 flex flex-col justify-between p-2.5 text-left shadow-[0_8px_22px_-8px_rgba(32,22,8,0.16)] dark:shadow-lg cursor-pointer select-none';

  return (
    <section ref={sectionRef} aria-label="Marketplace Highlights" className="relative w-full my-2.5">
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollRail('left')}
          aria-label="Scroll highlights left"
          className="hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/95 dark:bg-[#101420]/95 hover:bg-amber-50 dark:hover:bg-[#192033] text-stone-800 dark:text-amber-300 border border-amber-700/25 dark:border-amber-400/35 shadow-md items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollRail('right')}
          aria-label="Scroll highlights right"
          className="hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/95 dark:bg-[#101420]/95 hover:bg-amber-50 dark:hover:bg-[#192033] text-stone-800 dark:text-amber-300 border border-amber-700/25 dark:border-amber-400/35 shadow-md items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Compact Horizontally Scrollable Feature Strip */}
      <div
        ref={scrollContainerRef}
        className="flex flex-nowrap items-stretch gap-2.5 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth py-0.5"
      >
        {/* Panel 1: 3D Showrooms */}
        <div
          onClick={onExploreShowrooms}
          className={`${cardBaseClass} hover:border-amber-500/70 dark:hover:border-amber-400/60`}
        >
          <div className="absolute inset-0 z-0">
            <img
              src="/assets/home_v2/feature_1_showrooms_new.jpg"
              alt="3D Showrooms"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center brightness-[1.12] contrast-[1.03] saturate-[1.06] dark:brightness-100 dark:contrast-100 dark:saturate-100 group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/90 via-black/48 to-transparent pointer-events-none" />
          </div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-6 h-6 rounded-lg bg-black/62 border border-amber-400/55 flex items-center justify-center shadow-sm">
              <Box className="w-3 h-3 text-amber-400" />
            </div>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-[11.5px] sm:text-xs font-bold text-white tracking-tight leading-tight group-hover:text-amber-300 transition-colors truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                3D Showrooms
              </h3>
              <p className="text-[9.5px] text-stone-200/90 leading-tight mt-0.5 truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                Walk virtual stores live
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExploreShowrooms();
              }}
              className="py-1 px-2.5 rounded-full bg-black/68 hover:bg-black/88 border border-white/20 hover:border-amber-400 text-[9.5px] font-semibold text-white hover:text-amber-300 transition-colors flex items-center gap-1 cursor-pointer shrink-0 group/btn"
            >
              <span>Explore</span>
              <ArrowRight className="w-2.5 h-2.5 text-amber-400 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Panel 2: Interactive Catalogues */}
        <div
          onClick={onViewCatalogues}
          className={`${cardBaseClass} hover:border-amber-500/70 dark:hover:border-amber-400/60`}
        >
          <div className="absolute inset-0 z-0">
            <img
              src={catalogueTabletImg}
              alt="Interactive Catalogues"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center brightness-[1.12] contrast-[1.03] saturate-[1.06] dark:brightness-100 dark:contrast-100 dark:saturate-100 group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/90 via-black/48 to-transparent pointer-events-none" />
          </div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-6 h-6 rounded-lg bg-black/62 border border-amber-400/55 flex items-center justify-center shadow-sm">
              <BookOpen className="w-3 h-3 text-amber-400" />
            </div>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-[11.5px] sm:text-xs font-bold text-white tracking-tight leading-tight group-hover:text-amber-300 transition-colors truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                3D Catalogues
              </h3>
              <p className="text-[9.5px] text-stone-200/90 leading-tight mt-0.5 truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                Flip &amp; zoom rich details
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewCatalogues();
              }}
              className="py-1 px-2.5 rounded-full bg-black/68 hover:bg-black/88 border border-white/20 hover:border-amber-400 text-[9.5px] font-semibold text-white hover:text-amber-300 transition-colors flex items-center gap-1 cursor-pointer shrink-0 group/btn"
            >
              <span>View</span>
              <ArrowRight className="w-2.5 h-2.5 text-amber-400 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Panel 3: AI Seller Agents */}
        <div
          onClick={onOpenAiAssistant}
          className={`${cardBaseClass} border-blue-900/20 hover:border-blue-500/70 dark:hover:border-blue-400/60`}
        >
          <div className="absolute inset-0 z-0">
            <img
              src="/assets/home_v2/feature_ai_robot_new.jpg"
              alt="AI Seller Agents"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-[center_28%] brightness-[1.12] contrast-[1.03] saturate-[1.06] dark:brightness-100 dark:contrast-100 dark:saturate-100 group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/90 via-black/48 to-transparent pointer-events-none" />
          </div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-6 h-6 rounded-lg bg-black/62 border border-blue-400/55 flex items-center justify-center shadow-sm">
              <Bot className="w-3 h-3 text-blue-400" />
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted((prev) => !prev);
                }}
                aria-label={isMuted ? 'Unmute voice' : 'Mute voice'}
                title={isMuted ? 'Unmute voice' : 'Mute voice'}
                className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isMuted
                    ? 'bg-red-500/45 border-red-400 text-red-200'
                    : 'bg-black/64 hover:bg-black/85 border-white/20 text-stone-200'
                }`}
              >
                {isMuted ? <VolumeX className="w-2.5 h-2.5" /> : <Volume2 className="w-2.5 h-2.5" />}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMicActive((prev) => !prev);
                }}
                aria-label={isMicActive ? 'Stop listening' : 'Speak to agent'}
                title={isMicActive ? 'Stop listening' : 'Speak to agent'}
                className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isMicActive
                    ? 'bg-blue-500/55 border-blue-400 text-cyan-200'
                    : 'bg-black/64 hover:bg-black/85 border-white/20 text-stone-200'
                }`}
              >
                {isMicActive ? <Mic className="w-2.5 h-2.5 text-cyan-300" /> : <MicOff className="w-2.5 h-2.5" />}
              </button>
            </div>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-[11.5px] sm:text-xs font-bold text-white tracking-tight leading-tight group-hover:text-blue-300 transition-colors truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                AI Seller Agents
              </h3>
              <p className="text-[9.5px] text-stone-200/90 leading-tight mt-0.5 truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                Instant product &amp; order help
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenAiAssistant();
              }}
              className="py-1 px-2.5 rounded-full bg-black/68 hover:bg-black/88 border border-white/20 hover:border-blue-400 text-[9.5px] font-semibold text-white hover:text-blue-300 transition-colors flex items-center gap-1 cursor-pointer shrink-0 group/btn"
            >
              <span>Ask</span>
              <ArrowRight className="w-2.5 h-2.5 text-blue-400 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Panel 4: Secure & Flexible Payments */}
        <div
          onClick={onViewPayments}
          className={`${cardBaseClass} border-blue-900/20 hover:border-blue-500/70 dark:hover:border-blue-400/60`}
        >
          <div className="absolute inset-0 z-0">
            <img
              src="/assets/home_v2/feature_payments_new.jpg"
              alt="Secure Payments"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center brightness-[1.12] contrast-[1.03] saturate-[1.06] dark:brightness-100 dark:contrast-100 dark:saturate-100 group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/90 via-black/48 to-transparent pointer-events-none" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-1">
            <div className="w-6 h-6 rounded-lg bg-black/62 border border-blue-400/55 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-3 h-3 text-blue-400" />
            </div>

            <div className="flex items-center gap-1">
              <span className="px-1.5 py-0.5 rounded bg-[#ffcc00] text-black font-extrabold text-[8px] leading-none shadow-sm">
                MoMo
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#e60000] text-white font-bold text-[8px] leading-none shadow-sm">
                airtel
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#1a1f71] text-white font-black text-[8px] leading-none shadow-sm">
                VISA
              </span>
            </div>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-[11.5px] sm:text-xs font-bold text-white tracking-tight leading-tight group-hover:text-blue-300 transition-colors truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                Secure Payments
              </h3>
              <p className="text-[9.5px] text-stone-200/90 leading-tight mt-0.5 truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                Escrow, MoMo &amp; cards
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewPayments();
              }}
              className="py-1 px-2.5 rounded-full bg-black/68 hover:bg-black/88 border border-white/20 hover:border-blue-400 text-[9.5px] font-semibold text-white hover:text-blue-300 transition-colors flex items-center gap-1 cursor-pointer shrink-0 group/btn"
            >
              <span>Methods</span>
              <ArrowRight className="w-2.5 h-2.5 text-blue-400 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Panel 5: Fast Delivery Across Uganda */}
        <div
          onClick={onTrackOrder}
          className={`${cardBaseClass} hover:border-amber-500/70 dark:hover:border-amber-400/60`}
        >
          <div className="absolute inset-0 z-0">
            <img
              src="/assets/home_v2/feature_delivery_new.jpg"
              alt="Fast Delivery Uganda"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center brightness-[1.12] contrast-[1.03] saturate-[1.06] dark:brightness-100 dark:contrast-100 dark:saturate-100 group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/90 via-black/48 to-transparent pointer-events-none" />
          </div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-6 h-6 rounded-lg bg-black/62 border border-amber-400/55 flex items-center justify-center shadow-sm">
              <Truck className="w-3 h-3 text-amber-400" />
            </div>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-[11.5px] sm:text-xs font-bold text-white tracking-tight leading-tight group-hover:text-amber-300 transition-colors truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                Uganda Delivery
              </h3>
              <p className="text-[9.5px] text-stone-200/90 leading-tight mt-0.5 truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                Fast insured doorstep drop
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTrackOrder();
              }}
              className="py-1 px-2.5 rounded-full bg-black/68 hover:bg-black/88 border border-white/20 hover:border-amber-400 text-[9.5px] font-semibold text-white hover:text-amber-300 transition-colors flex items-center gap-1 cursor-pointer shrink-0 group/btn"
            >
              <span>Track</span>
              <ArrowRight className="w-2.5 h-2.5 text-amber-400 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
