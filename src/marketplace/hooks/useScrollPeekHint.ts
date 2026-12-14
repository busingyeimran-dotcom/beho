import { RefObject, useEffect, useRef } from 'react';

interface UseScrollPeekHintOptions {
  /** Number of panel widths to peek right before gliding back left */
  panelsToPeek?: number;
  /** Approximate pixel width of one panel + gap (used as fallback if child measurement unavailable) */
  panelStepPx: number;
  /** Delay before starting the to-and-fro peek */
  delayMs?: number;
  /** If true, triggers automatically once on mount/visibility without requiring prior page scroll */
  triggerOnMount?: boolean;
}

/**
 * Triggers a single smooth horizontal "to-and-fro" scroll peek (right ~2 panels, then immediately back to start)
 * once per visit — either as the user scrolls down from the hero (default) or immediately on mount (triggerOnMount).
 * Cancels immediately if the user manually interacts with the rail, and respects prefers-reduced-motion.
 */
export function useScrollPeekHint(
  railRef: RefObject<HTMLDivElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
  { panelsToPeek = 2, panelStepPx, delayMs = 120, triggerOnMount = false }: UseScrollPeekHintOptions
) {
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    const rail = railRef.current;
    const section = sectionRef.current;
    if (!rail || !section) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId: number | null = null;
    let delayTimer: number | null = null;
    let cancelled = false;
    let isSectionVisible = false;

    const stopAnimation = () => {
      cancelled = true;
      if (delayTimer !== null) {
        window.clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const measurePanelStep = () => {
      const firstChild = rail.firstElementChild as HTMLElement | null;
      if (!firstChild) return panelStepPx;
      const rect = firstChild.getBoundingClientRect();
      if (rect.width <= 0) return panelStepPx;
      const computed = window.getComputedStyle(rail);
      const gap = parseFloat(computed.columnGap || computed.gap || '10') || 10;
      return rect.width + gap;
    };

    const runPeek = () => {
      if (hasPlayedRef.current || cancelled) return;
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      if (maxScroll < 16) {
        // Fallback subtle GPU nudge if viewport is ultra-wide and all cards already fit
        hasPlayedRef.current = true;
        rail.style.transition = 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)';
        rail.style.transform = 'translate3d(-36px, 0, 0)';
        delayTimer = window.setTimeout(() => {
          if (cancelled) return;
          rail.style.transform = 'translate3d(0, 0, 0)';
          delayTimer = window.setTimeout(() => {
            rail.style.transition = '';
            rail.style.transform = '';
          }, 480);
        }, 520);
        return;
      }

      hasPlayedRef.current = true;
      const stepPx = measurePanelStep();
      const targetOffset = Math.min(maxScroll, Math.round(stepPx * panelsToPeek));
      const startLeft = rail.scrollLeft;
      const forwardDuration = 620;
      const pauseDuration = 120;
      const returnDuration = 580;

      // Temporarily disable snap during programmatic glide so scrollLeft animates smoothly
      const prevSnap = rail.style.scrollSnapType;
      const prevBehavior = rail.style.scrollBehavior;
      rail.style.scrollSnapType = 'none';
      rail.style.scrollBehavior = 'auto';

      const finish = () => {
        rail.style.scrollSnapType = prevSnap;
        rail.style.scrollBehavior = prevBehavior;
      };

      const startTime = performance.now();
      const step = (now: number) => {
        if (cancelled) {
          finish();
          return;
        }
        const elapsed = now - startTime;
        if (elapsed <= forwardDuration) {
          const p = easeInOutCubic(elapsed / forwardDuration);
          rail.scrollLeft = startLeft + (targetOffset - startLeft) * p;
          rafId = window.requestAnimationFrame(step);
        } else if (elapsed <= forwardDuration + pauseDuration) {
          rail.scrollLeft = targetOffset;
          rafId = window.requestAnimationFrame(step);
        } else if (elapsed <= forwardDuration + pauseDuration + returnDuration) {
          const backElapsed = elapsed - forwardDuration - pauseDuration;
          const p = easeInOutCubic(backElapsed / returnDuration);
          rail.scrollLeft = targetOffset * (1 - p);
          rafId = window.requestAnimationFrame(step);
        } else {
          rail.scrollLeft = 0;
          finish();
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const maybeTrigger = () => {
      if (hasPlayedRef.current || cancelled) return;
      if (triggerOnMount) {
        if (delayTimer === null) {
          delayTimer = window.setTimeout(runPeek, delayMs);
        }
        return;
      }
      if (!isSectionVisible) return;
      // Trigger as the user actively scrolls down from the hero panel
      if (window.scrollY > 14) {
        delayTimer = window.setTimeout(runPeek, delayMs);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isSectionVisible = Boolean(entry && entry.isIntersecting);
        if (isSectionVisible) {
          maybeTrigger();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(section);

    if (triggerOnMount) {
      maybeTrigger();
    }

    const handleScroll = () => {
      maybeTrigger();
    };

    // Cancel immediately if user grabs or wheels the horizontal rail themselves
    const handleUserInteract = () => {
      if (hasPlayedRef.current) stopAnimation();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    rail.addEventListener('pointerdown', handleUserInteract, { passive: true });
    rail.addEventListener('touchstart', handleUserInteract, { passive: true });
    rail.addEventListener('wheel', handleUserInteract, { passive: true });

    return () => {
      stopAnimation();
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      rail.removeEventListener('pointerdown', handleUserInteract);
      rail.removeEventListener('touchstart', handleUserInteract);
      rail.removeEventListener('wheel', handleUserInteract);
    };
  }, [railRef, sectionRef, panelsToPeek, panelStepPx, delayMs, triggerOnMount]);
}
