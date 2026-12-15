import React, { useEffect, useRef } from 'react';

interface GoldenParticleWaveProps {
  variant: 'left-ribbon' | 'right-wave';
  className?: string;
}

interface BokehSpark {
  t: number;
  yOffset: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
}

/**
 * Renders living, gently flowing golden dot-mesh particle waves matching the BEHO Luxury Showroom:
 * - 'left-ribbon': Flowing luminous golden particle wave sweeping from mid-left across the dark marble floor
 * - 'right-wave': Delicate warm gold-dusted particle mesh curving across the upper-right obsidian panel
 *
 * Smoothly animated at ~30fps using GPU-lightweight canvas rendering, auto-pauses when tab is hidden,
 * and respects prefers-reduced-motion with a crisp static luxury frame.
 */
export const GoldenParticleWave: React.FC<GoldenParticleWaveProps> = ({
  variant,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    // Pre-generate deterministic bokeh sparks & jitter table once for silky zero-allocation frames
    let seed = variant === 'left-ribbon' ? 42197 : 88421;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const sparks: BokehSpark[] = [];
    const sparkCount = variant === 'left-ribbon' ? 96 : 44;
    for (let b = 0; b < sparkCount; b++) {
      sparks.push({
        t: rand(),
        yOffset: (rand() - 0.38) * 0.28,
        radius: 0.8 + Math.pow(rand(), 2.2) * (variant === 'left-ribbon' ? 3.2 : 2.1),
        baseAlpha: 0.2 + rand() * 0.62,
        phase: rand() * Math.PI * 2,
        speed: 0.6 + rand() * 1.4,
        driftX: (rand() - 0.5) * 18,
        driftY: -6 - rand() * 16,
      });
    }

    const sizeJitter = new Float32Array(256);
    for (let j = 0; j < sizeJitter.length; j++) {
      sizeJitter[j] = 0.78 + rand() * 0.44;
    }

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (timeSec: number) => {
      if (width <= 0 || height <= 0) return;
      const W = width;
      const H = height;
      ctx.clearRect(0, 0, W, H);

      if (variant === 'left-ribbon') {
        const pulse = 0.88 + 0.12 * Math.sin(timeSec * 0.9);
        const bloomShiftX = Math.sin(timeSec * 0.45) * W * 0.025;

        const bloom1 = ctx.createRadialGradient(
          W * 0.14 + bloomShiftX,
          H * 0.78,
          0,
          W * 0.14 + bloomShiftX,
          H * 0.78,
          W * 0.38
        );
        bloom1.addColorStop(0, `rgba(255, 226, 134, ${(0.36 * pulse).toFixed(3)})`);
        bloom1.addColorStop(0.35, `rgba(224, 162, 48, ${(0.17 * pulse).toFixed(3)})`);
        bloom1.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bloom1;
        ctx.fillRect(0, 0, W, H);

        const bloom2 = ctx.createRadialGradient(
          W * 0.52 - bloomShiftX * 0.8,
          H * 0.96,
          0,
          W * 0.52 - bloomShiftX * 0.8,
          H * 0.96,
          W * 0.46
        );
        bloom2.addColorStop(0, `rgba(235, 184, 72, ${(0.24 * pulse).toFixed(3)})`);
        bloom2.addColorStop(0.55, 'rgba(180, 120, 26, 0.08)');
        bloom2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bloom2;
        ctx.fillRect(0, 0, W, H);

        const strands = 30;
        const steps = 115;
        const wavePhase = timeSec * 0.72;
        const crestTravel = 0.19 + 0.045 * Math.sin(timeSec * 0.55);

        for (let s = 0; s < strands; s++) {
          const sn = s / (strands - 1);
          const centerFocus = 1 - Math.abs(sn - 0.46) * 2;

          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = W * (-0.04 + t * 1.08);
            const spineY =
              H *
              (0.46 +
                0.49 * Math.pow(t, 0.72) +
                0.055 * Math.sin(t * Math.PI * 2.1 - 0.35 + wavePhase * 0.45) -
                0.03 * Math.cos(t * Math.PI * 1.3 - wavePhase * 0.32));

            const spread =
              H *
              (0.11 + 0.145 * Math.sin(t * Math.PI * 1.25 + 0.2 + wavePhase * 0.35)) *
              (sn - 0.5) *
              Math.cos(t * Math.PI * 1.55 + sn * 1.2 - wavePhase * 0.28);

            const waveHarmonic =
              H * 0.03 * Math.sin(t * Math.PI * 4.2 + sn * 4.8 - wavePhase) * (0.4 + 0.6 * t);

            const y = spineY + spread + waveHarmonic;
            if (y < H * 0.3 || y > H * 1.04) continue;

            const crestBoost = Math.exp(-Math.pow((t - crestTravel) / 0.19, 2));
            const rightFade = 1 - Math.max(0, (t - 0.78) / 0.28) * 0.52;
            const twinkle = 0.85 + 0.15 * Math.sin(timeSec * 2.1 + i * 0.35 + s * 0.7);
            const alpha = Math.min(
              0.96,
              (0.16 + 0.58 * Math.max(0, centerFocus) + 0.34 * crestBoost) * rightFade * twinkle
            );

            const jitter = sizeJitter[(s * 31 + i * 17) & 255];
            const radius =
              (0.68 + 1.05 * Math.max(0, centerFocus) + 0.85 * crestBoost) * jitter;

            if (crestBoost > 0.58 && centerFocus > 0.45) {
              ctx.fillStyle = `rgba(255, 248, 212, ${alpha.toFixed(3)})`;
            } else if (centerFocus > 0.28) {
              ctx.fillStyle = `rgba(246, 206, 108, ${alpha.toFixed(3)})`;
            } else {
              ctx.fillStyle = `rgba(212, 152, 44, ${(alpha * 0.78).toFixed(3)})`;
            }

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Shimmering floating golden bokeh sparks
        for (let b = 0; b < sparks.length; b++) {
          const sp = sparks[b];
          const x = W * (sp.t * 0.96) + Math.sin(timeSec * 0.45 + sp.phase) * sp.driftX;
          const baseY = H * (0.52 + 0.44 * Math.pow(sp.t, 0.72));
          const cycle = (timeSec * 0.12 * sp.speed + sp.phase) % 1;
          const y = baseY + sp.yOffset * H + cycle * sp.driftY;
          if (y < H * 0.36 || y > H) continue;

          const shimmer = 0.55 + 0.45 * Math.sin(timeSec * sp.speed * 1.9 + sp.phase);
          const a = sp.baseAlpha * shimmer;
          const glowR = sp.radius * 2.45;
          const g = ctx.createRadialGradient(x, y, 0, x, y, glowR);
          g.addColorStop(0, `rgba(255, 244, 196, ${a.toFixed(3)})`);
          g.addColorStop(0.45, `rgba(232, 178, 62, ${(a * 0.55).toFixed(3)})`);
          g.addColorStop(1, 'rgba(232, 178, 62, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // 'right-wave': Delicate animated gold-dusted mesh across top-right dark obsidian panel
        const pulse = 0.85 + 0.15 * Math.sin(timeSec * 0.85 + 1.2);
        const glow = ctx.createRadialGradient(
          W * (0.9 + 0.03 * Math.sin(timeSec * 0.4)),
          H * 0.05,
          0,
          W * 0.9,
          H * 0.05,
          W * 0.88
        );
        glow.addColorStop(0, `rgba(232, 182, 76, ${(0.24 * pulse).toFixed(3)})`);
        glow.addColorStop(0.45, `rgba(175, 126, 38, ${(0.08 * pulse).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        const strands = 24;
        const steps = 90;
        const wavePhase = timeSec * 0.62;

        for (let s = 0; s < strands; s++) {
          const sn = s / (strands - 1);
          const core = 1 - Math.abs(sn - 0.5) * 2;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = W * (0.12 + t * 0.96);
            const spineY =
              H *
              (0.2 -
                0.18 * Math.pow(t, 0.85) +
                0.06 * Math.sin(t * Math.PI * 1.9 + wavePhase * 0.42));
            const fan =
              H * (0.16 * (sn - 0.5) * (0.35 + 0.95 * t)) +
              H * 0.028 * Math.cos(t * Math.PI * 3.4 + sn * 3.6 - wavePhase * 0.65);
            const y = spineY + fan;
            if (y < -10 || y > H * 0.54) continue;

            const twinkle = 0.82 + 0.18 * Math.sin(timeSec * 1.6 + i * 0.25 + s * 0.5);
            const edgeFade = Math.min(1, t * 2.2) * (0.35 + 0.65 * core);
            const alpha = Math.min(0.6, (0.09 + edgeFade * 0.44) * twinkle);
            const r = 0.58 + core * 0.88;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle =
              core > 0.5
                ? `rgba(248, 212, 124, ${alpha.toFixed(3)})`
                : `rgba(196, 146, 52, ${(alpha * 0.74).toFixed(3)})`;
            ctx.fill();
          }
        }

        // Subtle drifting warm dust motes across the obsidian panel
        for (let b = 0; b < sparks.length; b++) {
          const sp = sparks[b];
          const x = W * sp.t + Math.sin(timeSec * 0.35 + sp.phase) * 14;
          const y = H * (0.06 + (b / sparks.length) * 0.86) + Math.cos(timeSec * 0.4 + sp.phase) * 10;
          const shimmer = 0.4 + 0.6 * Math.sin(timeSec * sp.speed * 1.4 + sp.phase);
          const a = sp.baseAlpha * 0.38 * shimmer;
          ctx.beginPath();
          ctx.arc(x, y, sp.radius * 0.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 210, 122, ${a.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    resize();
    drawFrame(0);

    let rafId = 0;
    let lastDrawMs = 0;
    const startMs = performance.now();

    const tick = (nowMs: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;
      if (nowMs - lastDrawMs < 33) return; // Smooth ~30fps luxury cadence
      lastDrawMs = nowMs;
      drawFrame((nowMs - startMs) / 1000);
    };

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    const ro = new ResizeObserver(() => {
      resize();
      drawFrame((performance.now() - startMs) / 1000);
    });
    ro.observe(canvas);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
