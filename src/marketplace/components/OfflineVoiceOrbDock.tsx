import React, { useEffect, useRef } from 'react';
import { Languages, LayoutGrid, MapPin, Mic, MicOff, UserRoundCheck, Waves, X } from 'lucide-react';
import type { AgentLanguage } from '../agent/agentConfig';

export type VoiceOrbPhase = 'autosense' | 'listening' | 'thinking' | 'speaking' | 'paused';

interface OfflineVoiceOrbDockProps {
  phase: VoiceOrbPhase;
  micLevel: number;
  speechPulse: number;
  language: AgentLanguage;
  autoSenseEnabled?: boolean;
  activeVoiceName?: string;
  modeCaption: string;
  agentName?: string;
  compact?: boolean;
  minimalVoiceFirst?: boolean;
  isDark?: boolean;
  onOrbTap: () => void;
  onToggleMute: () => void;
  onToggleAutoSense?: () => void;
  onChangeLanguage?: (lang: AgentLanguage) => void;
  onOpenVoiceStudio?: () => void;
  onQuickVisualAction?: (prompt: string) => void;
  onClose: () => void;
}

/**
 * High-end ChatGPT-style fluid circular Voice Orb docked at the bottom of the messenger chat.
 * Supports hands-free Voice Activity Auto-Sense, live microphone amplitude reaction,
 * rhythmic speech playback cadence, and instant visual triggers (Catalogue / Map) while
 * keeping the live messenger text & visual cards visible in the background.
 */
export const OfflineVoiceOrbDock: React.FC<OfflineVoiceOrbDockProps> = ({
  phase,
  micLevel,
  speechPulse,
  language,
  autoSenseEnabled = true,
  activeVoiceName,
  modeCaption,
  agentName = 'OptiTech AI',
  compact = false,
  minimalVoiceFirst = false,
  isDark,
  onOrbTap,
  onToggleMute,
  onToggleAutoSense,
  onChangeLanguage,
  onOpenVoiceStudio,
  onQuickVisualAction,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<VoiceOrbPhase>(phase);
  const micLevelRef = useRef<number>(micLevel);
  const speechPulseRef = useRef<number>(speechPulse);

  phaseRef.current = phase;
  micLevelRef.current = micLevel;
  speechPulseRef.current = speechPulse;

  const orbSize = compact ? 108 : minimalVoiceFirst ? 96 : 126;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
    canvas.width = Math.round(orbSize * dpr);
    canvas.height = Math.round(orbSize * dpr);

    let rafId = 0;
    let t = 0;
    let smoothLevel = 0.08;
    let smoothSpeech = 0;
    let lastPulseSeen = speechPulseRef.current;

    const draw = () => {
      const currentPhase = phaseRef.current;
      const targetMic =
        currentPhase === 'listening'
          ? Math.max(0.1, micLevelRef.current)
          : currentPhase === 'autosense'
          ? Math.max(0.06, micLevelRef.current * 0.85)
          : 0.05;

      if (speechPulseRef.current !== lastPulseSeen) {
        lastPulseSeen = speechPulseRef.current;
        smoothSpeech = Math.min(1, smoothSpeech + 0.56);
      }

      if (currentPhase === 'speaking') {
        const cadence =
          0.36 +
          Math.sin(t * 5.4) * 0.17 +
          Math.sin(t * 8.9 + 1.2) * 0.12 +
          Math.cos(t * 3.2) * 0.08;
        smoothSpeech = smoothSpeech * 0.85 + Math.max(0.24, cadence) * 0.15;
      } else {
        smoothSpeech *= 0.85;
      }

      smoothLevel = smoothLevel * 0.76 + targetMic * 0.24;

      const energy =
        currentPhase === 'listening'
          ? smoothLevel
          : currentPhase === 'autosense'
          ? 0.18 + smoothLevel * 0.55
          : currentPhase === 'speaking'
          ? smoothSpeech
          : currentPhase === 'thinking'
          ? 0.48
          : 0.1;

      const speed =
        currentPhase === 'thinking'
          ? 0.062
          : currentPhase === 'speaking'
          ? 0.04 + energy * 0.026
          : currentPhase === 'listening'
          ? 0.028 + energy * 0.036
          : currentPhase === 'autosense'
          ? 0.02 + energy * 0.018
          : 0.012;

      if (!prefersReducedMotion) {
        t += speed;
      }

      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = w * 0.49;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Luminous glass-sky volumetric core (clean light-hearted sheen, zero muddy dark-navy slab)
      const baseGrad = ctx.createRadialGradient(
        cx - r * 0.22,
        cy - r * 0.28,
        r * 0.05,
        cx,
        cy,
        r * 1.04
      );

      if (currentPhase === 'paused') {
        baseGrad.addColorStop(0, '#ffffff');
        baseGrad.addColorStop(0.38, '#dbeafe');
        baseGrad.addColorStop(0.76, '#60a5fa');
        baseGrad.addColorStop(1, '#2563eb');
      } else if (currentPhase === 'speaking') {
        baseGrad.addColorStop(0, '#ffffff');
        baseGrad.addColorStop(0.3, '#bae6fd');
        baseGrad.addColorStop(0.68, '#38bdf8');
        baseGrad.addColorStop(1, '#2563eb');
      } else if (currentPhase === 'autosense') {
        baseGrad.addColorStop(0, '#ffffff');
        baseGrad.addColorStop(0.36, '#cceeff');
        baseGrad.addColorStop(0.74, '#38bdf8');
        baseGrad.addColorStop(1, '#1d4ed8');
      } else {
        baseGrad.addColorStop(0, '#ffffff');
        baseGrad.addColorStop(0.34, '#bae6fd');
        baseGrad.addColorStop(0.72, '#3b82f6');
        baseGrad.addColorStop(1, '#1d4ed8');
      }

      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      // Multi-layered fluid silk clouds inside the sphere
      const blobs = [
        {
          ax: Math.cos(t * 0.92) * r * (0.27 + energy * 0.15),
          ay: Math.sin(t * 1.18) * r * (0.25 + energy * 0.13),
          rad: r * (0.7 + energy * 0.18),
          c0:
            currentPhase === 'speaking'
              ? 'rgba(255, 255, 255, 0.88)'
              : 'rgba(232, 246, 255, 0.82)',
          c1: 'rgba(125, 211, 252, 0.0)',
        },
        {
          ax: Math.cos(t * 1.38 + 2.1) * r * (0.31 + energy * 0.15),
          ay: Math.sin(t * 0.88 + 1.4) * r * (0.29 + energy * 0.12),
          rad: r * (0.74 + energy * 0.16),
          c0:
            currentPhase === 'listening'
              ? 'rgba(56, 189, 248, 0.78)'
              : currentPhase === 'autosense'
              ? 'rgba(56, 189, 248, 0.62)'
              : 'rgba(96, 165, 250, 0.74)',
          c1: 'rgba(37, 99, 235, 0.0)',
        },
        {
          ax: Math.sin(t * 1.08 + 4.0) * r * (0.28 + energy * 0.14),
          ay: Math.cos(t * 1.28 + 3.2) * r * (0.31 + energy * 0.12),
          rad: r * (0.64 + energy * 0.15),
          c0:
            currentPhase === 'paused'
              ? 'rgba(30, 58, 138, 0.55)'
              : 'rgba(37, 99, 235, 0.65)',
          c1: 'rgba(15, 23, 42, 0.0)',
        },
        {
          ax: Math.cos(t * 1.75 + 5.1) * r * (0.21 + energy * 0.17),
          ay: Math.sin(t * 1.58 + 0.6) * r * (0.23 + energy * 0.14),
          rad: r * (0.48 + energy * 0.22),
          c0: 'rgba(255, 255, 255, 0.72)',
          c1: 'rgba(255, 255, 255, 0.0)',
        },
      ];

      ctx.globalCompositeOperation = 'screen';
      for (const b of blobs) {
        const g = ctx.createRadialGradient(
          cx + b.ax,
          cy + b.ay,
          0,
          cx + b.ax,
          cy + b.ay,
          b.rad
        );
        g.addColorStop(0, b.c0);
        g.addColorStop(1, b.c1);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx + b.ax, cy + b.ay, b.rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';

      // Specular glass crescent highlight at top-left
      const spec = ctx.createRadialGradient(
        cx - r * 0.3,
        cy - r * 0.36,
        r * 0.02,
        cx - r * 0.25,
        cy - r * 0.3,
        r * 0.42
      );
      spec.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
      spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = spec;
      ctx.fillRect(0, 0, w, h);

      // Soft specular glass rim (no heavy dark-blue outer ring)
      const innerRim = ctx.createRadialGradient(
        cx,
        cy + r * 0.1,
        r * 0.62,
        cx,
        cy,
        r
      );
      innerRim.addColorStop(0, 'rgba(255, 255, 255, 0)');
      innerRim.addColorStop(0.86, 'rgba(37, 99, 235, 0.1)');
      innerRim.addColorStop(1, 'rgba(255, 255, 255, 0.45)');
      ctx.fillStyle = innerRim;
      ctx.fillRect(0, 0, w, h);

      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [orbSize]);

  const statusHeading =
    phase === 'autosense'
      ? language === 'lg'
        ? 'Wetegefu — tandika okwogera'
        : 'Ready — just start talking'
      : phase === 'listening'
      ? language === 'lg'
        ? 'Mpuliiriza...'
        : 'Listening...'
      : phase === 'thinking'
      ? language === 'lg'
        ? 'Nnoonya okuddamu...'
        : 'Thinking offline...'
      : phase === 'speaking'
      ? language === 'lg'
        ? `${agentName} ayogera`
        : `${agentName} speaking`
      : language === 'lg'
      ? 'Koona ku nkulungo oyogere'
      : 'Tap circle to speak';

  const orbHint =
    phase === 'autosense'
      ? language === 'lg'
        ? 'Auto-Sense ekola — toetaaga kukoona'
        : 'Auto-Sense armed — hands-free'
      : phase === 'speaking'
      ? language === 'lg'
        ? 'Koona oyogereko'
        : 'Tap circle to interrupt'
      : phase === 'listening'
      ? language === 'lg'
        ? 'Yogera bulungi kati'
        : 'Speak naturally — voice reply'
      : phase === 'thinking'
      ? language === 'lg'
        ? 'Kikola offline'
        : 'Instant offline lookup'
      : language === 'lg'
      ? 'Mikolofooni eyimiridde'
      : 'Mic paused';

  const orbScale =
    phase === 'listening'
      ? 1 + Math.min(0.15, micLevel * 0.17)
      : phase === 'autosense'
      ? 1 + Math.min(0.08, micLevel * 0.12)
      : phase === 'speaking'
      ? 1.04
      : 1;

  const haloScale =
    phase === 'listening'
      ? 1.12 + Math.min(0.28, micLevel * 0.35)
      : phase === 'autosense'
      ? 1.08 + Math.min(0.16, micLevel * 0.24)
      : phase === 'speaking'
      ? 1.2
      : 1.04;

  const surfaceDockClasses =
    isDark === undefined
      ? 'bg-gradient-to-t from-[#eef3fc] via-[#f4f7fd]/95 to-transparent dark:from-[#060a16] dark:via-[#080f22]/95 dark:to-transparent'
      : isDark
      ? 'bg-gradient-to-t from-[#060a16] via-[#080f22]/95 to-transparent'
      : 'bg-gradient-to-t from-[#f8f6f1] via-[#f8f6f1]/95 to-transparent';

  const sideBtnClasses =
    isDark === undefined
      ? 'bg-white/95 hover:bg-slate-100 border-slate-200 text-slate-800 shadow-sm dark:bg-[#101933]/90 dark:hover:bg-[#18254a] dark:border-white/12 dark:text-slate-100'
      : isDark
      ? 'bg-[#101933]/90 hover:bg-[#18254a] border-white/12 text-slate-100'
      : 'bg-white/95 hover:bg-slate-100 border-slate-200 text-slate-800 shadow-sm';

  const headingTextClass =
    isDark === undefined
      ? 'text-slate-900 dark:text-white'
      : isDark
      ? 'text-white'
      : 'text-slate-900';

  const subTextClass =
    isDark === undefined
      ? 'text-slate-500 dark:text-slate-400'
      : isDark
      ? 'text-slate-400'
      : 'text-slate-500';

  const actionChipClass =
    isDark === undefined
      ? 'bg-white/90 hover:bg-blue-50 border-slate-200/90 text-slate-700 dark:bg-[#101a36]/90 dark:hover:bg-[#182850] dark:border-white/12 dark:text-sky-100'
      : isDark
      ? 'bg-[#101a36]/90 hover:bg-[#182850] border-white/12 text-sky-100'
      : 'bg-white/90 hover:bg-slate-100 border-slate-200 text-slate-700';

  if (minimalVoiceFirst) {
    return (
      <div
        className="relative shrink-0 pt-2 pb-1 px-4 flex flex-col items-center justify-center bg-transparent"
        role="region"
        aria-label="Voice Chatbot Controls"
      >
        {/* Subtle single-line live status above orb */}
        <p className={`text-[11px] font-medium tracking-tight mb-2.5 text-center ${subTextClass}`}>
          {statusHeading}
        </p>

        {/* Centered Living Voice Chatbot Circle — Pure Transparent Integration Inside Chat */}
        <div className="relative flex items-center justify-center bg-transparent">
          {(phase === 'listening' || phase === 'speaking' || phase === 'autosense') && (
            <span
              aria-hidden="true"
              style={{
                width: orbSize,
                height: orbSize,
                transform: `scale(${haloScale})`,
              }}
              className="absolute rounded-full pointer-events-none border border-sky-400/35 dark:border-sky-300/30 transition-transform duration-150"
            />
          )}

          <button
            type="button"
            onClick={onOrbTap}
            aria-label={
              phase === 'speaking'
                ? 'Interrupt voice reply and speak'
                : phase === 'listening'
                ? 'Pause listening'
                : 'Start listening now'
            }
            style={{
              width: orbSize,
              height: orbSize,
              transform: `scale(${orbScale})`,
            }}
            className="relative rounded-full overflow-hidden shadow-[0_12px_28px_-10px_rgba(37,99,235,0.34)] ring-1 ring-white/60 dark:ring-white/20 transition-transform duration-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 bg-transparent"
          >
            <canvas
              ref={canvasRef}
              style={{ width: orbSize, height: orbSize }}
              className="block rounded-full bg-transparent"
            />
          </button>
        </div>

        {/* Small hyperlinked switch to text input */}
        <button
          type="button"
          onClick={onClose}
          className={`mt-2.5 py-1 px-2 text-[11.5px] font-medium underline underline-offset-4 transition-colors ${
            isDark
              ? 'text-slate-400 hover:text-slate-100'
              : 'text-stone-500 hover:text-slate-900'
          }`}
        >
          Use text instead
        </button>
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 pt-2.5 ${compact ? 'pb-1.5 px-2' : 'pb-4 px-4'} ${surfaceDockClasses}`}
      role="region"
      aria-label="Offline Voice Chat Mode"
    >
      {/* Quick Voice Controls: 1-Tap Luganda / UG-EN Mic Mode, Luganda Voices, Catalogue, Map, Auto-Sense */}
      {(onQuickVisualAction || onChangeLanguage || onOpenVoiceStudio) && (
        <div className="flex items-center justify-center gap-1.5 mb-2 overflow-x-auto no-scrollbar">
          {onChangeLanguage && (
            <button
              type="button"
              onClick={() => onChangeLanguage(language === 'lg' ? 'en' : 'lg')}
              className={`h-7 px-2.5 rounded-lg border text-[10.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors active:scale-95 ${
                language === 'lg'
                  ? 'bg-emerald-600/15 border-emerald-500/45 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-400/45 dark:text-emerald-200'
                  : actionChipClass
              }`}
              title="Switch voice recognition between Luganda and Ugandan English"
            >
              <Languages className="w-3 h-3" />
              <span>{language === 'lg' ? 'Luganda Mic' : 'UG-EN Mic'}</span>
            </button>
          )}

          {onOpenVoiceStudio && (
            <button
              type="button"
              onClick={onOpenVoiceStudio}
              className={`h-7 px-2.5 rounded-lg border text-[10.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors active:scale-95 ${actionChipClass}`}
              title="Choose one of the 4 Ugandan Luganda voice characters"
            >
              <UserRoundCheck className="w-3 h-3 text-blue-500 dark:text-sky-400" />
              <span>{activeVoiceName ? `Voice · ${activeVoiceName}` : 'Voices'}</span>
            </button>
          )}

          {onQuickVisualAction && (
            <>
              <button
                type="button"
                onClick={() =>
                  onQuickVisualAction(language === 'lg' ? 'Ndaga catalogue' : 'Show catalogue')
                }
                className={`h-7 px-2.5 rounded-lg border text-[10.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors active:scale-95 ${actionChipClass}`}
              >
                <LayoutGrid className="w-3 h-3 text-blue-500 dark:text-sky-400" />
                <span>Catalogue</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onQuickVisualAction(language === 'lg' ? 'Ndaga maapu' : 'Show shop map')
                }
                className={`h-7 px-2.5 rounded-lg border text-[10.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors active:scale-95 ${actionChipClass}`}
              >
                <MapPin className="w-3 h-3 text-blue-500 dark:text-sky-400" />
                <span>{language === 'lg' ? 'Maapu' : 'Shop Map'}</span>
              </button>
            </>
          )}

          {onToggleAutoSense && (
            <button
              type="button"
              onClick={onToggleAutoSense}
              className={`h-7 px-2.5 rounded-lg border text-[10.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors active:scale-95 ${
                autoSenseEnabled
                  ? 'bg-blue-600/14 border-blue-500/40 text-blue-700 dark:bg-sky-500/18 dark:border-sky-400/40 dark:text-sky-200'
                  : actionChipClass
              }`}
            >
              <Waves className="w-3 h-3" />
              <span>{autoSenseEnabled ? 'Auto-Sense' : 'Tap Mode'}</span>
            </button>
          )}
        </div>
      )}

      {/* Clean unboxed live voice status header */}
      <div className="text-center mb-2.5">
        <div
          className={`font-semibold tracking-tight ${
            compact ? 'text-[12.5px]' : 'text-sm'
          } ${headingTextClass}`}
        >
          {statusHeading}
        </div>
        <div
          className={`mt-0.5 flex items-center justify-center gap-1.5 ${
            compact ? 'text-[10px]' : 'text-[11px]'
          } ${subTextClass}`}
        >
          <span>{orbHint}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-[165px]">{modeCaption}</span>
        </div>
      </div>

      {/* Main Thumb-Zone Voice Orb Stage */}
      <div className="flex items-center justify-center gap-6 sm:gap-9">
        {/* Left Control: Pause / Resume Mic */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={phase === 'paused' ? 'Resume microphone' : 'Pause microphone'}
          title={phase === 'paused' ? 'Resume mic' : 'Pause mic'}
          className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all active:scale-95 ${
            phase === 'paused'
              ? 'bg-amber-500/15 border-amber-400/50 text-amber-500 dark:text-amber-300'
              : sideBtnClasses
          }`}
        >
          {phase === 'paused' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Center Hero: Big Living Fluid Voice Circle */}
        <div className="relative flex items-center justify-center">
          {/* Outer reactive acoustic halo */}
          <span
            aria-hidden="true"
            style={{
              width: orbSize,
              height: orbSize,
              transform: `scale(${haloScale})`,
            }}
            className={`absolute rounded-full pointer-events-none transition-transform duration-150 ${
              phase === 'listening'
                ? 'bg-sky-400/22 dark:bg-sky-400/20 ring-1 ring-sky-400/40'
                : phase === 'autosense'
                ? 'bg-sky-400/14 dark:bg-sky-400/14 ring-1 ring-sky-400/30'
                : phase === 'speaking'
                ? 'bg-blue-500/24 dark:bg-blue-400/22 ring-1 ring-blue-400/45 animate-pulse'
                : 'bg-slate-400/10 ring-1 ring-slate-400/15'
            }`}
          />

          {/* Secondary outer wave ring while actively listening, auto-sensing, or speaking */}
          {(phase === 'listening' || phase === 'speaking' || phase === 'autosense') && (
            <span
              aria-hidden="true"
              style={{
                width: orbSize,
                height: orbSize,
                transform: `scale(${haloScale + 0.14})`,
              }}
              className="absolute rounded-full pointer-events-none border border-sky-400/20 dark:border-sky-300/20 transition-transform duration-200"
            />
          )}

          {/* Interactive Orb Button */}
          <button
            type="button"
            onClick={onOrbTap}
            aria-label={
              phase === 'speaking'
                ? 'Interrupt voice reply and speak'
                : phase === 'listening'
                ? 'Pause listening'
                : 'Start listening now'
            }
            style={{
              width: orbSize,
              height: orbSize,
              transform: `scale(${orbScale})`,
            }}
            className="relative rounded-full overflow-hidden shadow-[0_16px_42px_-6px_rgba(37,99,235,0.58)] ring-1 ring-white/45 dark:ring-sky-200/35 transition-transform duration-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <canvas
              ref={canvasRef}
              style={{ width: orbSize, height: orbSize }}
              className="block rounded-full"
            />
          </button>
        </div>

        {/* Right Control: Exit Voice Mode back to Text Chat */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close voice mode and return to text chat"
          title="Return to text chat"
          className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all active:scale-95 ${sideBtnClasses}`}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
