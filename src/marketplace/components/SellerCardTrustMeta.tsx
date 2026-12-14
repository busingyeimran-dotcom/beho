import React from 'react';
import { BadgeCheck, Clock, MapPin, Pin } from 'lucide-react';
import type { SellerCrystalRank, SellerTrustMeta } from '../data/sellerTrustMeta';

/**
 * Faceted crystal emblem SVG representing a seller's tier on beho
 * (Diamond, Platinum, Gold, Sapphire) — crisp at 12–16px in both Light & Dark themes.
 */
export const CrystalRankIcon: React.FC<{
  rank: SellerCrystalRank;
  className?: string;
}> = ({ rank, className = 'w-3.5 h-3.5 shrink-0' }) => {
  if (rank === 'Diamond') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M6.5 3.5H17.5L21.5 9L12 20.5L2.5 9L6.5 3.5Z"
          fill="url(#rukoraDiamondFill)"
          stroke="#f43f5e"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M2.5 9H21.5" stroke="#ffe4e6" strokeWidth="1" />
        <path d="M8.5 9L12 20.5L15.5 9L12 3.5L8.5 9Z" fill="rgba(255,255,255,0.34)" />
        <defs>
          <linearGradient id="rukoraDiamondFill" x1="2.5" y1="3.5" x2="21.5" y2="20.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffe4e6" />
            <stop offset="0.48" stopColor="#fda4af" />
            <stop offset="1" stopColor="#e11d48" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (rank === 'Platinum') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M12 2.5L20 9.5L12 21.5L4 9.5L12 2.5Z"
          fill="url(#rukoraPlatinumFill)"
          stroke="#94a3b8"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M4 9.5H20" stroke="#f8fafc" strokeWidth="0.9" />
        <path d="M12 2.5L15.5 9.5L12 21.5L8.5 9.5L12 2.5Z" fill="rgba(255,255,255,0.42)" />
        <defs>
          <linearGradient id="rukoraPlatinumFill" x1="4" y1="2.5" x2="20" y2="21.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f8fafc" />
            <stop offset="0.5" stopColor="#cbd5e1" />
            <stop offset="1" stopColor="#64748b" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (rank === 'Gold') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M7 3.5H17L21 9.5L12 20.5L3 9.5L7 3.5Z"
          fill="url(#rukoraGoldFill)"
          stroke="#d97706"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M3 9.5H21" stroke="#fef3c7" strokeWidth="0.95" />
        <path d="M12 3.5L15 9.5L12 20.5L9 9.5L12 3.5Z" fill="rgba(255,255,255,0.3)" />
        <defs>
          <linearGradient id="rukoraGoldFill" x1="3" y1="3.5" x2="21" y2="20.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fef08a" />
            <stop offset="0.5" stopColor="#f59e0b" />
            <stop offset="1" stopColor="#b45309" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 2.5L19.5 9L12 21.5L4.5 9L12 2.5Z"
        fill="url(#rukoraSapphireFill)"
        stroke="#0284c7"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M4.5 9H19.5" stroke="#e0f2fe" strokeWidth="0.9" />
      <path d="M12 2.5L15 9L12 21.5L9 9L12 2.5Z" fill="rgba(255,255,255,0.28)" />
      <defs>
        <linearGradient id="rukoraSapphireFill" x1="4.5" y1="2.5" x2="19.5" y2="21.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#bae6fd" />
          <stop offset="0.5" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0369a1" />
        </linearGradient>
      </defs>
    </svg>
  );
};

/**
 * Shared container class for catalogue product cards:
 * - Pinned Premium cards use a refined translucent blush/rose-glass ("pink colourless") luxury panel.
 * - Standard cards use crisp warm-paper / obsidian surfaces.
 */
export function getCatalogueCardSurfaceClasses(isPinnedPremium: boolean): string {
  if (isPinnedPremium) {
    return [
      'bg-gradient-to-br from-rose-500/[0.085] via-pink-400/[0.05] to-white/75',
      'dark:from-rose-400/[0.14] dark:via-pink-500/[0.075] dark:to-[#130d15]/85',
      'backdrop-blur-md',
      'border border-rose-300/75 dark:border-rose-400/35',
      'hover:border-rose-400 dark:hover:border-rose-300/70',
      'shadow-[0_10px_28px_rgba(244,63,94,0.11)] dark:shadow-[0_10px_28px_rgba(244,63,94,0.14)]',
      'ring-1 ring-inset ring-rose-200/45 dark:ring-rose-300/15',
    ].join(' ');
  }

  return [
    'bg-white dark:bg-[#0c0f17]',
    'border border-stone-200/90 dark:border-white/10',
    'hover:border-amber-500/75 dark:hover:border-amber-400/60',
    'shadow-[0_8px_22px_rgba(32,22,8,0.06)] dark:shadow-md',
  ].join(' ');
}

/**
 * Subtle pinned-premium overlay marker placed in the top-left of a pinned Premium card's image.
 */
export const PinnedPremiumCornerTag: React.FC = () => (
  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-950/75 dark:bg-rose-950/85 backdrop-blur-md border border-rose-300/50 text-[9px] font-bold text-rose-100 tracking-wide shadow-sm">
    <Pin className="w-2.5 h-2.5 text-rose-300 fill-rose-300/40 shrink-0" />
    <span>Premium</span>
  </div>
);

/**
 * Seller trust & provenance block replacing "View 3D" & "Add to Cart" on every catalogue card:
 * Location Pin + Experience on beho + Verified Badge + Crystal Rank Icon.
 */
export const SellerCardTrustMeta: React.FC<{
  meta: SellerTrustMeta;
  isPinnedPremium?: boolean;
  compact?: boolean;
}> = ({ meta, isPinnedPremium = false, compact = false }) => {
  const rankTextTone: Record<SellerCrystalRank, string> = {
    Diamond: 'text-rose-700 dark:text-rose-300',
    Platinum: 'text-slate-700 dark:text-slate-200',
    Gold: 'text-amber-800 dark:text-amber-300',
    Sapphire: 'text-sky-700 dark:text-sky-300',
  };

  return (
    <div
      className={`mt-2 pt-2 border-t ${
        isPinnedPremium
          ? 'border-rose-300/45 dark:border-rose-300/20'
          : 'border-stone-200/80 dark:border-white/[0.08]'
      } flex flex-col gap-1.5 text-left`}
    >
      {/* Row 1: Seller Location Pin + Experience on beho */}
      <div className="flex items-center justify-between gap-1.5 text-[10px] leading-tight">
        <span className="flex items-center gap-1 min-w-0 text-stone-700 dark:text-neutral-200 font-medium">
          <MapPin
            className={`w-3 h-3 shrink-0 ${
              isPinnedPremium
                ? 'text-rose-600 dark:text-rose-300'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          />
          <span className="truncate">{meta.location}</span>
        </span>

        <span className="flex items-center gap-0.5 shrink-0 text-[9.5px] font-semibold text-stone-500 dark:text-neutral-400 tabular-nums whitespace-nowrap">
          <Clock className="w-2.5 h-2.5 shrink-0 opacity-80" />
          <span>{meta.yearsOnRukora} yrs</span>
        </span>
      </div>

      {/* Row 2: Verified Badge + Crystal Rank Emblem */}
      <div className="flex items-center justify-between gap-1.5 text-[10px] leading-tight">
        {meta.verified ? (
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold whitespace-nowrap">
            <BadgeCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Verified</span>
          </span>
        ) : (
          <span className="text-[9.5px] text-stone-400 dark:text-neutral-500">Member</span>
        )}

        <span
          className={`inline-flex items-center gap-1 font-bold whitespace-nowrap ${rankTextTone[meta.rank]}`}
          title={`${meta.rank} Tier Seller on beho`}
        >
          <CrystalRankIcon rank={meta.rank} className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
          <span>{meta.rank}</span>
        </span>
      </div>
    </div>
  );
};
