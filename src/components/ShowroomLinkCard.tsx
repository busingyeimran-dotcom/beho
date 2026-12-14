import React from 'react';
import { BadgeCheck, Box, Check, Clock, Copy } from 'lucide-react';
import {
  formatCountdownHMS,
  PrivateShowroomItem,
  TWENTY_FOUR_HOURS_MS,
} from '../marketplace/data/showroomHubStore';

export interface ShowroomLinkCardProps {
  item: PrivateShowroomItem;
  now: number;
  copied?: boolean;
  onInspect: (item: PrivateShowroomItem) => void;
  onCopyLink: (item: PrivateShowroomItem) => void;
  /** Compact spacing for portrait showroom container while preserving identical visual language & pictography */
  compact?: boolean;
}

export const ShowroomLinkCard: React.FC<ShowroomLinkCardProps> = ({
  item,
  now,
  copied = false,
  onInspect,
  onCopyLink,
  compact = false,
}) => {
  const remainingMs = item.timerPaused
    ? item.pausedRemainingMs ?? TWENTY_FOUR_HOURS_MS
    : Math.max(0, item.expiresAt - now);
  const progressPct = Math.max(
    2,
    Math.min(100, (remainingMs / TWENTY_FOUR_HOURS_MS) * 100)
  );

  const openThisShowroom = () => onInspect(item);

  return (
    <article
      className={`group rounded-2xl bg-[#0a1433]/95 hover:bg-[#0d1940] border border-sky-400/30 hover:border-sky-300/55 overflow-hidden flex flex-col justify-between transition-all ${
        compact
          ? 'shadow-[0_10px_24px_-14px_rgba(15,23,66,0.9)]'
          : 'shadow-[0_16px_40px_-20px_rgba(15,23,66,0.95)]'
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={openThisShowroom}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openThisShowroom();
          }
        }}
        className="cursor-pointer focus:outline-none flex-1 flex flex-col"
      >
        <div
          className={`relative w-full overflow-hidden bg-[#050a1c] ${
            compact ? 'aspect-[4/3]' : 'aspect-[16/10]'
          }`}
        >
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060c22] via-[#060c22]/25 to-transparent" />

          {/* Centered Interactive 3D Badge */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div
              className={
                compact
                  ? 'px-2 py-1 rounded-lg bg-[#07112e]/85 border border-sky-400/40 backdrop-blur-md flex items-center gap-1 text-[9.5px] font-semibold text-white shadow-[0_6px_16px_rgba(37,99,235,0.35)] group-hover:bg-[#132968]/90 transition-colors whitespace-nowrap'
                  : 'px-3.5 py-2 rounded-xl bg-[#07112e]/85 border border-sky-400/40 backdrop-blur-md flex items-center gap-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,0.35)] group-hover:bg-[#132968]/90 transition-colors'
              }
            >
              <span
                className={`${
                  compact ? 'w-1.5 h-1.5' : 'w-2 h-2'
                } rounded-full bg-emerald-400 animate-pulse shrink-0`}
              />
              <Box
                className={`${
                  compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'
                } text-sky-300 shrink-0`}
              />
              <span>{compact ? 'Live 3D' : 'Live 3D · Tap to Inspect'}</span>
            </div>
          </div>

          {/* Bottom Category + Live 24-Hour Countdown Strip */}
          <div
            className={`absolute flex items-center justify-between ${
              compact
                ? 'bottom-1.5 left-1.5 right-1.5 gap-1'
                : 'bottom-3 left-3 right-3 gap-2'
            }`}
          >
            <div
              className={`${
                compact ? 'text-[8.5px]' : 'text-[11px]'
              } font-medium text-sky-200/95 truncate min-w-0`}
            >
              {item.category}
            </div>
            <div
              className={`flex items-center font-mono font-bold text-white bg-[#060d24]/85 backdrop-blur-md border border-sky-400/35 tabular-nums shrink-0 ${
                compact
                  ? 'gap-1 text-[8.5px] px-1.5 py-0.5 rounded-md'
                  : 'gap-1.5 text-[11px] sm:text-xs px-2.5 py-1 rounded-lg'
              }`}
            >
              <Clock
                className={`${
                  compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'
                } text-sky-300 shrink-0`}
              />
              <span>{formatCountdownHMS(remainingMs)}</span>
            </div>
          </div>
        </div>

        {/* 24-Hour Progress Hairline */}
        <div className={`w-full bg-white/[0.07] ${compact ? 'h-[3px]' : 'h-1'}`}>
          <div
            className="h-full bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 transition-all duration-1000"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div
          className={
            compact
              ? 'p-2 space-y-1.5 flex-1 flex flex-col justify-between'
              : 'p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between'
          }
        >
          <div className={compact ? 'space-y-1' : 'space-y-3'}>
            <div>
              <h4
                className={`${
                  compact
                    ? 'text-[11px] leading-tight line-clamp-1'
                    : 'text-base leading-snug'
                } font-bold text-white font-['Outfit'] group-hover:text-sky-200 transition-colors`}
              >
                {item.title}
              </h4>
              <p
                className={
                  compact
                    ? 'text-[9px] text-slate-300/80 mt-0.5 line-clamp-1'
                    : 'text-xs text-slate-300/80 mt-1 line-clamp-2'
                }
              >
                {item.subtitle}
              </p>
            </div>

            <div className="flex items-baseline justify-between gap-1">
              <span
                className={`${
                  compact ? 'text-[10.5px]' : 'text-base'
                } font-extrabold text-[#f4c84a] tabular-nums truncate`}
              >
                {item.priceLabel}
              </span>
              <span
                className={`${
                  compact ? 'text-[8.5px]' : 'text-[11px]'
                } text-emerald-300/90 font-medium whitespace-nowrap shrink-0`}
              >
                {compact ? '24h live' : '24h access active'}
              </span>
            </div>
          </div>

          {/* Clean Unboxed Seller Metadata */}
          <div
            className={`border-t border-white/[0.08] flex items-center justify-between text-slate-300 ${
              compact ? 'pt-1.5 gap-1 text-[9.5px]' : 'pt-2.5 gap-2 text-xs'
            }`}
          >
            <div className={`flex items-center min-w-0 ${compact ? 'gap-1.5' : 'gap-2'}`}>
              <img
                src={item.seller.avatar}
                alt={item.seller.name}
                referrerPolicy="no-referrer"
                className={`${
                  compact ? 'w-4 h-4' : 'w-6 h-6'
                } rounded-full object-cover shrink-0 ring-1 ring-sky-400/40`}
              />
              <span className="font-semibold text-white truncate">
                {item.seller.name}
              </span>
              {item.seller.verified && (
                <BadgeCheck
                  className={`${
                    compact ? 'w-3 h-3' : 'w-3.5 h-3.5'
                  } text-sky-400 shrink-0`}
                />
              )}
            </div>
            {!compact && (
              <span className="text-[11px] text-slate-400 truncate">
                {item.seller.location.split('·')[0].trim()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        className={
          compact
            ? 'px-2 pb-2 flex items-center gap-1.5'
            : 'px-4 pb-4 sm:px-5 sm:pb-5 flex items-center gap-2.5'
        }
      >
        <button
          type="button"
          onClick={openThisShowroom}
          className={`flex-1 bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] font-bold text-white flex items-center justify-center transition-all cursor-pointer whitespace-nowrap ${
            compact
              ? 'h-[30px] px-2 rounded-lg text-[10px] gap-1 shadow-[0_6px_16px_rgba(37,99,235,0.34)]'
              : 'min-h-[44px] px-4 rounded-xl text-xs sm:text-sm gap-2 shadow-[0_8px_22px_rgba(37,99,235,0.34)]'
          }`}
        >
          <Box className={compact ? 'w-3 h-3 shrink-0' : 'w-4 h-4 shrink-0'} />
          <span>{compact ? 'Inspect 3D' : 'Inspect in 3D'}</span>
        </button>

        <button
          type="button"
          onClick={() => onCopyLink(item)}
          aria-label="Copy showroom link"
          title="Copy showroom link"
          className={`bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            compact
              ? 'h-[30px] w-[30px] rounded-lg'
              : 'min-h-[44px] min-w-[44px] rounded-xl'
          }`}
        >
          {copied ? (
            <Check
              className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} text-emerald-400`}
            />
          ) : (
            <Copy className={compact ? 'w-3 h-3' : 'w-4 h-4'} />
          )}
        </button>
      </div>
    </article>
  );
};
