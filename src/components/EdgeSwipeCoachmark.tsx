import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface EdgeSwipeCoachmarkProps {
  visible: boolean;
  onDismiss: () => void;
}

/**
 * Clean minimal hand-pointer vector icon (Apple / gesture-guide style).
 */
const GestureHandIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 40 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Subtle soft glow shadow */}
    <path
      d="M17.5 6.5C17.5 4.84315 18.8431 3.5 20.5 3.5C22.1569 3.5 23.5 4.84315 23.5 6.5V18.2L25.4 17.5C26.9 16.95 28.55 17.72 29.05 19.22L29.6 20.9C30.95 20.5 32.4 21.25 32.85 22.62L33.4 24.4C34.55 24.2 35.7 25 35.9 26.2L36.2 28.4C36.6 31.8 35.2 35.5 32.5 37.8C30.3 39.7 27.4 40.5 24.4 40.5H20.8C17.4 40.5 14.3 38.7 12.6 35.7L8.2 28C7.35 26.55 7.85 24.7 9.3 23.85C10.7 23.02 12.5 23.48 13.38 24.85L16.5 29.4C16.9 29.95 17.5 29.68 17.5 29V6.5Z"
      fill="rgba(244, 244, 247, 0.96)"
      stroke="rgba(24, 25, 29, 0.72)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Subtle finger knuckle creases */}
    <path
      d="M23.5 18.5V23.2M29.4 21V24.6M33.2 24.4V27.2"
      stroke="rgba(30, 32, 38, 0.32)"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Always-on-open interactive swipe onboarding coachmark.
 * Demonstrates swiping inward from the right edge (next inspection stage)
 * and left edge (previous inspection stage) using an animated hand & light trail.
 */
export const EdgeSwipeCoachmark: React.FC<EdgeSwipeCoachmarkProps> = ({ visible, onDismiss }) => {
  // Phase 0: demonstrate right-edge -> swipe left (Next), Phase 1: demonstrate left-edge -> swipe right (Back)
  const [phase, setPhase] = useState<'right' | 'left'>('right');

  useEffect(() => {
    if (!visible) return;
    setPhase('right');

    const switchToLeftTimer = window.setTimeout(() => {
      setPhase('left');
    }, 3100);

    const autoDismissTimer = window.setTimeout(() => {
      onDismiss();
    }, 6400);

    return () => {
      window.clearTimeout(switchToLeftTimer);
      window.clearTimeout(autoDismissTimer);
    };
  }, [visible, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
          aria-live="polite"
        >
          {/* Subtle edge illumination ribbon matching active demo side */}
          <motion.div
            key={`edge-ribbon-${phase}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0.45, 0] }}
            transition={{ duration: 2.8, times: [0, 0.2, 0.75, 1], ease: 'easeInOut' }}
            className={`absolute top-1/2 -translate-y-1/2 h-40 w-1.5 rounded-full ${
              phase === 'right' ? 'right-0.5' : 'left-0.5'
            }`}
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.75) 50%, transparent 100%)',
              boxShadow: '0 0 18px rgba(255,255,255,0.4)',
            }}
          />

          {/* Animated Hand & Frosted Swipe Trail */}
          {phase === 'right' ? (
            <div className="absolute right-2 top-[52%] -translate-y-1/2 flex items-center">
              {/* Frosted swipe streak behind hand */}
              <motion.div
                key="trail-right"
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: [0, 0.7, 0.5, 0], scaleX: [0.1, 1, 1, 0.6] }}
                transition={{ duration: 2.3, repeat: 0, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'right center' }}
                className="w-28 h-[3px] rounded-full bg-gradient-to-l from-white/75 via-white/35 to-transparent mr-1"
              />

              {/* Animated Hand gliding inward from Right Edge to Left */}
              <motion.div
                key="hand-right"
                initial={{ x: 10, opacity: 0, scale: 0.95 }}
                animate={{
                  x: [10, 0, -108, -118],
                  opacity: [0, 1, 1, 0],
                  scale: [1, 0.92, 0.92, 0.98],
                  rotate: [0, -8, -12, -6],
                }}
                transition={{
                  duration: 2.5,
                  times: [0, 0.18, 0.78, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative -ml-6"
              >
                {/* Touch-point ripple ring at fingertip */}
                <motion.span
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: [0.5, 1.5, 1.9], opacity: [0, 0.75, 0] }}
                  transition={{ duration: 1.1, delay: 0.25, ease: 'easeOut' }}
                  className="absolute -top-1 left-2.5 w-6 h-6 rounded-full border border-white/75"
                />
                <GestureHandIcon className="w-10 h-10 drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]" />
              </motion.div>
            </div>
          ) : (
            <div className="absolute left-2 top-[52%] -translate-y-1/2 flex items-center">
              {/* Animated Hand gliding inward from Left Edge to Right */}
              <motion.div
                key="hand-left"
                initial={{ x: -10, opacity: 0, scale: 0.95 }}
                animate={{
                  x: [-10, 0, 108, 118],
                  opacity: [0, 1, 1, 0],
                  scale: [1, 0.92, 0.92, 0.98],
                  rotate: [0, 8, 12, 6],
                }}
                transition={{
                  duration: 2.5,
                  times: [0, 0.18, 0.78, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-10"
              >
                <motion.span
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: [0.5, 1.5, 1.9], opacity: [0, 0.75, 0] }}
                  transition={{ duration: 1.1, delay: 0.25, ease: 'easeOut' }}
                  className="absolute -top-1 left-2.5 w-6 h-6 rounded-full border border-white/75"
                />
                <GestureHandIcon className="w-10 h-10 drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]" />
              </motion.div>

              {/* Frosted swipe streak behind hand */}
              <motion.div
                key="trail-left"
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: [0, 0.7, 0.5, 0], scaleX: [0.1, 1, 1, 0.6] }}
                transition={{ duration: 2.3, repeat: 0, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="w-28 h-[3px] rounded-full bg-gradient-to-r from-white/75 via-white/35 to-transparent -ml-5"
              />
            </div>
          )}

          {/* Compact Colourless Dark-Grey Glass Guidance Toast positioned cleanly above the bottom radar stick */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[330px] flex justify-center">
            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex items-center gap-2.5 pl-3 pr-2 py-2 rounded-2xl bg-[#1c1c1f]/88 backdrop-blur-xl border border-white/[0.12] shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
            >
              <div className="w-7 h-7 rounded-xl bg-white/[0.08] border border-white/[0.08] flex items-center justify-center text-neutral-100 shrink-0">
                {phase === 'right' ? (
                  <ChevronLeft className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] font-semibold text-neutral-100 leading-tight truncate">
                  {phase === 'right'
                    ? 'Swipe from right edge to inspect next'
                    : 'Swipe from left edge to go back'}
                </p>
                <p className="text-[10px] text-neutral-400 leading-tight mt-0.5 truncate">
                  Or tap &amp; slide the radar stick below
                </p>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss swipe guide"
                className="w-7 h-7 rounded-xl flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
