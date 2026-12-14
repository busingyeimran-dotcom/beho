import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Minimize2 } from 'lucide-react';
import { triggerDetentTick } from '../utils/tactileFeedback';

export interface InspectionStage {
  id: number;
  label: string;
}

interface InspectionRadarBarProps {
  stages: InspectionStage[];
  pageIndex: number;
  /** Optional live normalized offset from edge swipe (-1..1) so the radar light trailer reacts in sync */
  liveSwipeOffset?: number;
  isPortraitFullApp?: boolean;
  onSelectPage: (index: number) => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onTogglePortraitFullApp?: () => void;
  onUserInteract?: () => void;
}

/**
 * Ultra-slim, colourless dark-grey iPhone-style light-trailer radar stick.
 * Tracks inspection progress across the 4 pages, supports tap-to-jump and
 * smooth press-and-drag scrubbing with tactile detents.
 */
export const InspectionRadarBar: React.FC<InspectionRadarBarProps> = ({
  stages,
  pageIndex,
  liveSwipeOffset = 0,
  isPortraitFullApp = false,
  onSelectPage,
  onStepPrev,
  onStepNext,
  onTogglePortraitFullApp,
  onUserInteract,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [scrubFraction, setScrubFraction] = useState<number | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  const dragMetaRef = useRef<{
    pointerId: number;
    startX: number;
    startTime: number;
    moved: boolean;
    lastStage: number;
  } | null>(null);

  const totalStages = stages.length;

  const fractionToStageIndex = (frac: number) => {
    const clamped = Math.max(0, Math.min(0.9999, frac));
    return Math.min(totalStages - 1, Math.floor(clamped * totalStages));
  };

  const getTrackFraction = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return (pageIndex + 1) / totalStages;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    onUserInteract?.();
    e.currentTarget.setPointerCapture(e.pointerId);
    const frac = getTrackFraction(e.clientX);
    const stageAtPointer = fractionToStageIndex(frac);

    dragMetaRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startTime: performance.now(),
      moved: false,
      lastStage: pageIndex,
    };

    setIsDragging(true);
    setScrubFraction(Math.max(0.08, frac));
    setPreviewIndex(stageAtPointer);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;

    const dx = e.clientX - meta.startX;
    if (Math.abs(dx) > 6) {
      meta.moved = true;
    }

    const frac = getTrackFraction(e.clientX);
    const visualFrac = Math.max(0.08, frac);
    setScrubFraction(visualFrac);

    const hoveredStage = fractionToStageIndex(frac);
    if (hoveredStage !== meta.lastStage) {
      meta.lastStage = hoveredStage;
      setPreviewIndex(hoveredStage);
      triggerDetentTick(hoveredStage);
      onSelectPage(hoveredStage);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;

    if (!cancelled) {
      const dx = e.clientX - meta.startX;
      const dt = Math.max(1, performance.now() - meta.startTime);
      const velocity = dx / dt; // px/ms

      if (!meta.moved) {
        // Crisp tap on the radar stick: jump to tapped stage, or step forward/back if tapping the current segment
        const frac = getTrackFraction(e.clientX);
        const tappedStage = fractionToStageIndex(frac);
        if (tappedStage !== pageIndex) {
          onSelectPage(tappedStage);
        } else {
          // Tapping right edge of current segment advances; left edge rewinds
          const segmentStart = pageIndex / totalStages;
          const segmentMid = segmentStart + 0.5 / totalStages;
          if (frac >= segmentMid) {
            onStepNext();
          } else {
            onStepPrev();
          }
        }
      } else if (Math.abs(velocity) > 0.45 && Math.abs(dx) >= 18) {
        // Quick iPhone home-bar flick along the stick
        if (dx > 0 && pageIndex < totalStages - 1 && meta.lastStage === pageIndex) {
          onStepNext();
        } else if (dx < 0 && pageIndex > 0 && meta.lastStage === pageIndex) {
          onStepPrev();
        }
      }
    }

    dragMetaRef.current = null;
    setIsDragging(false);
    setScrubFraction(null);
    setPreviewIndex(null);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
  };

  // Base progress fills from 25% -> 50% -> 75% -> 100% as inspection advances across the 4 pages
  const baseProgress = (pageIndex + 1) / totalStages;
  // Blend live edge-swipe pull smoothly into the radar progress bar
  const swipeAdjustedProgress = Math.max(
    0.12,
    Math.min(1, baseProgress + liveSwipeOffset * (1 / totalStages))
  );
  const displayProgress =
    isDragging && scrubFraction !== null ? scrubFraction : swipeAdjustedProgress;

  const activeDisplayIndex = isDragging && previewIndex !== null ? previewIndex : pageIndex;
  const activeStage = stages[activeDisplayIndex] ?? stages[0];

  return (
    <nav
      aria-label="Inspection progress radar navigation"
      className="shrink-0 relative px-3 pt-1.5 pb-2.5 bg-white/92 dark:bg-[#111215]/75 backdrop-blur-xl border-t border-slate-200/90 dark:border-white/[0.06] select-none transition-colors duration-200"
    >
      {/* Floating scrub preview pill (only while actively dragging the stick) */}
      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-white/95 dark:bg-[#242529]/90 backdrop-blur-md border border-slate-200 dark:border-white/[0.12] shadow-[0_6px_20px_rgba(15,23,42,0.16)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.45)] flex items-center gap-2 whitespace-nowrap"
          >
            <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-neutral-400">
              {activeDisplayIndex + 1}/{totalStages}
            </span>
            <span className="w-[1px] h-2.5 bg-slate-300 dark:bg-white/15" aria-hidden="true" />
            <span className="text-[11px] font-semibold text-slate-900 dark:text-neutral-100 tracking-tight">
              {activeStage.label}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quiet minimal inspection header line */}
      <div className="flex items-center justify-between px-1 mb-1">
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-neutral-400/90 leading-none">
          <span className="font-mono tabular-nums text-slate-700 dark:text-neutral-300/90 font-semibold">
            {activeDisplayIndex + 1}/{totalStages}
          </span>
          <span aria-hidden="true" className="text-slate-400 dark:text-neutral-600">
            ·
          </span>
          <span className="text-slate-700 dark:text-neutral-300/85 font-semibold truncate max-w-[140px]">
            {activeStage.label}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-neutral-500 leading-none tabular-nums">
          <span>{Math.round(((activeDisplayIndex + 1) / totalStages) * 100)}% inspected</span>
          {isPortraitFullApp && onTogglePortraitFullApp && (
            <button
              type="button"
              onClick={onTogglePortraitFullApp}
              aria-label="Exit full screen mode"
              title="Exit full screen"
              className="w-5 h-5 -mr-1 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-white/[0.08] transition-colors"
            >
              <Minimize2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Slim Radar Stick Row with Large Side Action Buttons */}
      <div className="flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => {
            onUserInteract?.();
            onStepPrev();
          }}
          aria-label="Previous inspection stage"
          title="Previous page"
          className="w-12 h-11 sm:w-14 sm:h-11 rounded-xl bg-slate-100 hover:bg-slate-200/90 dark:bg-[#27282c]/85 dark:hover:bg-[#35373d] active:scale-95 border border-slate-300/80 dark:border-white/[0.14] shadow-[0_3px_10px_rgba(15,23,42,0.08)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.4)] flex items-center justify-center text-slate-800 hover:text-slate-950 dark:text-neutral-100 dark:hover:text-white transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:focus-visible:ring-white/35"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={2.4} />
        </button>

        {/* Generous touch hitbox wrapping the ultra-thin radar stick */}
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Inspection stage progress slider"
          aria-valuemin={1}
          aria-valuemax={totalStages}
          aria-valuenow={pageIndex + 1}
          aria-valuetext={`${activeStage.label}, step ${pageIndex + 1} of ${totalStages}`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              onStepNext();
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              onStepPrev();
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          style={{ touchAction: 'none' }}
          className="relative flex-1 h-11 flex items-center justify-center cursor-grab active:cursor-grabbing group focus-visible:outline-none"
        >
          {/* Base slim radar stick */}
          <div
            className={`relative w-full rounded-full bg-slate-200/95 dark:bg-[#3a3a3d]/55 ring-1 ring-slate-300/80 dark:ring-white/[0.09] overflow-hidden transition-all duration-200 ${
              isDragging ? 'h-[7px] bg-slate-300 dark:bg-[#48484c]/70' : 'h-[5px] group-hover:h-[6px]'
            }`}
          >
            {/* Filled Inspection Progress Light Trailer */}
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full overflow-hidden bg-gradient-to-r from-indigo-400/75 via-blue-600/90 to-slate-900 dark:from-[#a0a4ac]/30 dark:via-[#d0d4dc]/65 dark:to-[#fafbff]/95"
              animate={{ width: `${Math.max(8, Math.min(100, displayProgress * 100))}%` }}
              transition={
                isDragging || Math.abs(liveSwipeOffset) > 0.001
                  ? { duration: 0.04, ease: 'linear' }
                  : { type: 'spring', stiffness: 360, damping: 32, mass: 0.7 }
              }
            >
              {/* Soft continuous light-trailer radar shimmer gliding along the inspected bar */}
              <div className="radar-trailer-sweep absolute inset-0 pointer-events-none" />
            </motion.div>

            {/* Hairline inspection milestone notches inside the stick */}
            {stages.slice(0, -1).map((st, idx) => {
              const leftPct = ((idx + 1) / totalStages) * 100;
              return (
                <span
                  key={st.id}
                  aria-hidden="true"
                  style={{ left: `${leftPct}%` }}
                  className="pointer-events-none absolute top-0 bottom-0 w-[1.5px] -translate-x-1/2 bg-white/90 dark:bg-[#0d0e12]/70"
                />
              );
            })}
          </div>

          {/* Soft luminous radar leading-edge glint */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full"
            animate={{
              left: `${Math.max(8, Math.min(100, displayProgress * 100))}%`,
              scale: isDragging ? 1.45 : 1,
            }}
            transition={
              isDragging || Math.abs(liveSwipeOffset) > 0.001
                ? { duration: 0.04, ease: 'linear' }
                : { type: 'spring', stiffness: 360, damping: 32, mass: 0.7 }
            }
          >
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-white/95 ring-2 ring-white dark:ring-0 shadow-[0_0_10px_rgba(79,70,229,0.55)] dark:shadow-[0_0_10px_rgba(255,255,255,0.85),0_0_20px_rgba(220,224,235,0.45)]" />
          </motion.div>
        </div>

        <button
          type="button"
          onClick={() => {
            onUserInteract?.();
            onStepNext();
          }}
          aria-label="Next inspection stage"
          title="Next page"
          className="w-12 h-11 sm:w-14 sm:h-11 rounded-xl bg-slate-100 hover:bg-slate-200/90 dark:bg-[#27282c]/85 dark:hover:bg-[#35373d] active:scale-95 border border-slate-300/80 dark:border-white/[0.14] shadow-[0_3px_10px_rgba(15,23,42,0.08)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.4)] flex items-center justify-center text-slate-800 hover:text-slate-950 dark:text-neutral-100 dark:hover:text-white transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:focus-visible:ring-white/35"
        >
          <ChevronRight className="w-6 h-6" strokeWidth={2.4} />
        </button>
      </div>
    </nav>
  );
};
