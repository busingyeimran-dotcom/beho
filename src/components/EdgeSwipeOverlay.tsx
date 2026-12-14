import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface ActiveEdgeSwipe {
  side: 'left' | 'right';
  /** Pull distance in pixels (>= 0) */
  pullPx: number;
  /** Normalized progress 0..1 toward commit threshold */
  progress: number;
  /** Vertical position inside viewport container (px) */
  y: number;
  /** Whether the pull has crossed commit threshold */
  ready: boolean;
  /** Whether a target page exists in this direction */
  canNavigate: boolean;
  /** Target stage label to preview */
  targetLabel?: string;
}

interface EdgeSwipeOverlayProps {
  swipe: ActiveEdgeSwipe | null;
  canGoPrev: boolean;
  canGoNext: boolean;
}

/**
 * Telegram / iPhone style elastic curved edge pull indicator.
 * Renders a colourless dark-grey frosted Bezier bulge pulling out from the left or right screen edge.
 */
export const EdgeSwipeOverlay: React.FC<EdgeSwipeOverlayProps> = ({
  swipe,
  canGoPrev,
  canGoNext,
}) => {
  const isLeft = swipe?.side === 'left';
  const pull = swipe ? Math.min(72, swipe.pullPx * (swipe.canNavigate ? 0.52 : 0.22)) : 0;
  const bulgeW = Math.max(0, pull);
  const svgH = 190;
  const midY = svgH / 2;

  // Elastic Bezier bulge curve anchored cleanly to screen edge
  const leftPath = `M 0 0 C 0 ${midY * 0.42}, ${bulgeW} ${midY * 0.62}, ${bulgeW} ${midY} C ${bulgeW} ${
    midY * 1.38
  }, 0 ${midY * 1.58}, 0 ${svgH} Z`;

  const rightPath = `M 80 0 C 80 ${midY * 0.42}, ${80 - bulgeW} ${midY * 0.62}, ${
    80 - bulgeW
  } ${midY} C ${80 - bulgeW} ${midY * 1.38}, 80 ${midY * 1.58}, 80 ${svgH} Z`;

  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      {/* Whisper-quiet iPhone-grey edge grip hairlines hinting at edge-swipeability */}
      {canGoPrev && !swipe && (
        <div
          aria-hidden="true"
          className="absolute left-0.5 top-1/2 -translate-y-1/2 w-[3px] h-12 rounded-full bg-slate-500/25 dark:bg-white/[0.11]"
        />
      )}
      {canGoNext && !swipe && (
        <div
          aria-hidden="true"
          className="absolute right-0.5 top-1/2 -translate-y-1/2 w-[3px] h-12 rounded-full bg-slate-500/25 dark:bg-white/[0.11]"
        />
      )}

      {/* Active Elastic Telegram/iOS Edge Curve */}
      {swipe && bulgeW > 3 && (
        <div
          style={{
            top: `${Math.max(96, Math.min(swipe.y, 640))}px`,
            transform: 'translateY(-50%)',
          }}
          className={`absolute ${isLeft ? 'left-0' : 'right-0'} flex items-center`}
        >
          <div className="relative w-[80px] h-[190px]">
            <svg
              viewBox={`0 0 80 ${svgH}`}
              className="w-full h-full drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]"
              aria-hidden="true"
            >
              <path
                d={isLeft ? leftPath : rightPath}
                fill={swipe.ready && swipe.canNavigate ? 'rgba(54, 56, 62, 0.88)' : 'rgba(34, 35, 39, 0.78)'}
                stroke={
                  swipe.ready && swipe.canNavigate
                    ? 'rgba(255, 255, 255, 0.28)'
                    : 'rgba(255, 255, 255, 0.12)'
                }
                strokeWidth="1"
              />
            </svg>

            {/* Centered Chevron Icon inside the Elastic Bulge */}
            <div
              style={{
                left: isLeft ? `${Math.max(4, bulgeW * 0.44 - 12)}px` : undefined,
                right: !isLeft ? `${Math.max(4, bulgeW * 0.44 - 12)}px` : undefined,
                opacity: Math.min(1, swipe.progress * 1.4),
                transform: `translateY(-50%) scale(${swipe.ready && swipe.canNavigate ? 1.12 : 0.9})`,
              }}
              className={`absolute top-1/2 w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-150 ${
                swipe.ready && swipe.canNavigate
                  ? 'bg-white/90 text-[#121316] shadow-[0_0_12px_rgba(255,255,255,0.45)]'
                  : 'bg-white/12 text-neutral-300'
              }`}
            >
              {isLeft ? (
                <ChevronLeft className="w-4 h-4 -ml-0.5" />
              ) : (
                <ChevronRight className="w-4 h-4 -mr-0.5" />
              )}
            </div>
          </div>

          {/* Crisp colourless stage label floating just ahead of the edge bulge */}
          {swipe.canNavigate && swipe.targetLabel && swipe.progress > 0.35 && (
            <div
              style={{
                opacity: Math.min(1, (swipe.progress - 0.35) * 2.2),
              }}
              className={`absolute top-1/2 -translate-y-1/2 ${
                isLeft ? 'left-[58px]' : 'right-[58px]'
              } px-2.5 py-1 rounded-full bg-[#1e1f23]/88 backdrop-blur-md border border-white/[0.12] text-[10.5px] font-medium text-neutral-100 whitespace-nowrap shadow-lg`}
            >
              {swipe.targetLabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
