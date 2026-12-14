import React, { useEffect, useId, useState } from 'react';

export const BEHO_LOGO_IMAGE_PATH =
  '/assets/aistudio/Gemini_Generated_Image_kdrpr7kdrpr7kdrp__1__b2d2058d.jpeg';
export const BEHO_INTRO_VIDEO_PATH =
  '/assets/aistudio/gemini_generated_video_d4caba66_04b7e3cc.mp4';

interface BehoIconProps {
  className?: string;
  size?: number;
  animatedGlow?: boolean;
}

/**
 * Exact geometric recreation of the official `beho` gold shopping-bag + b-play icon.
 * Matches the attached logo proportions, rounded trapezoid bag, continuous left handle
 * descending into the lowercase `b` play-triangle loop, and clean right stem.
 */
export const BehoIcon: React.FC<BehoIconProps> = ({
  className = 'w-8 h-8',
  size,
  animatedGlow = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `behoGold_${uid}`;
  const glowGradId = `behoEdgeGlow_${uid}`;
  const filterId = `behoGlowFilter_${uid}`;

  // Exact bag body contour (rounded trapezoid matching the beho emblem)
  const bagPath =
    'M 28 38 L 92 38 C 96.5 38 100 41.3 100.8 45.8 L 106.5 94.5 C 107.4 101.6 101.9 108 94.7 108 L 25.3 108 C 18.1 108 12.6 101.6 13.5 94.5 L 19.2 45.8 C 20 41.3 23.5 38 28 38 Z';

  // Exact top arch handle + left vertical leg descending into the lowercase `b` play loop + right inner stem
  const handleAndBPath =
    'M 75 49 L 75 34 C 75 21.5 68.3 13 60 13 C 51.7 13 45 21.5 45 34 L 45 84.5 C 45 89.2 49.6 92.6 54.4 90.2 L 77.6 77.6 C 82.6 74.9 82.6 67.7 77.6 65 L 57.5 54.2';

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={size ? `shrink-0 ${className === 'w-8 h-8' ? '' : className}`.trim() : className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbe59d" />
          <stop offset="32%" stopColor="#e5be57" />
          <stop offset="68%" stopColor="#c99831" />
          <stop offset="100%" stopColor="#f3d47a" />
        </linearGradient>

        {animatedGlow && (
          <>
            <linearGradient id={glowGradId} x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff9db" />
              <stop offset="50%" stopColor="#f9db7c" />
              <stop offset="100%" stopColor="#d9a538" />
            </linearGradient>
            <filter id={filterId} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </>
        )}
      </defs>

      {/* Base brushed metallic gold beho emblem */}
      <path
        d={bagPath}
        stroke={`url(#${gradId})`}
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={handleAndBPath}
        stroke={`url(#${gradId})`}
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Luxury animated gold light-sweep gliding smoothly along every edge */}
      {animatedGlow && (
        <>
          <path
            d={bagPath}
            pathLength={100}
            stroke={`url(#${glowGradId})`}
            strokeWidth="7.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${filterId})`}
            className="beho-edge-sweep-outer"
          />
          <path
            d={handleAndBPath}
            pathLength={100}
            stroke={`url(#${glowGradId})`}
            strokeWidth="7.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${filterId})`}
            className="beho-edge-sweep-inner"
          />
        </>
      )}
    </svg>
  );
};

interface BehoWordmarkProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  height?: number;
  showTagline?: boolean;
  taglineText?: string;
  className?: string;
}

const WORDMARK_SIZE_MAP = {
  xs: { text: 'text-[15px]', oBox: 'w-[12px] h-[12px] border-[2.1px]', play: 'w-[5px] h-[6px]', bar: 'w-5 h-[1.5px]', tag: 'text-[8px]' },
  sm: { text: 'text-[18px]', oBox: 'w-[14px] h-[14px] border-[2.4px]', play: 'w-[6px] h-[7px]', bar: 'w-6 h-[2px]', tag: 'text-[9px]' },
  md: { text: 'text-[22px]', oBox: 'w-[17px] h-[17px] border-[2.8px]', play: 'w-[7px] h-[8.5px]', bar: 'w-8 h-[2px]', tag: 'text-[10px]' },
  lg: { text: 'text-[34px]', oBox: 'w-[26px] h-[26px] border-[4.2px]', play: 'w-[10px] h-[12px]', bar: 'w-11 h-[3px]', tag: 'text-[11.5px]' },
  xl: { text: 'text-[46px]', oBox: 'w-[35px] h-[35px] border-[5.4px]', play: 'w-[13px] h-[15px]', bar: 'w-14 h-[3.5px]', tag: 'text-[13px]' },
} as const;

function resolveWordmarkSize(
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl',
  height?: number
): 'xs' | 'sm' | 'md' | 'lg' | 'xl' {
  if (size) return size;
  if (typeof height === 'number') {
    if (height <= 14) return 'xs';
    if (height <= 18) return 'sm';
    if (height <= 24) return 'md';
    if (height <= 36) return 'lg';
    return 'xl';
  }
  return 'sm';
}

/**
 * Exact `beho` lowercase geometric wordmark:
 * Crisp white/metallic `beh` + circular `o` housing the solid metallic gold play triangle (`▶`),
 * plus optional gold horizontal accent bar & "The only app every business needs" tagline.
 */
export const BehoWordmark: React.FC<BehoWordmarkProps> = ({
  size,
  height,
  showTagline = false,
  taglineText = 'The only app every business needs',
  className = '',
}) => {
  const s = WORDMARK_SIZE_MAP[resolveWordmarkSize(size, height)];

  return (
    <div className={`inline-flex flex-col select-none ${className}`}>
      <span
        className={`inline-flex items-baseline font-['Outfit'] font-semibold tracking-[-0.03em] leading-none text-white ${s.text}`}
        aria-label="beho"
      >
        <span className="bg-gradient-to-b from-white via-[#f3f4f6] to-[#cbd0d8] bg-clip-text text-transparent">
          beh
        </span>
        <span
          className={`relative inline-flex items-center justify-center rounded-full border-white align-baseline ml-[0.5px] translate-y-[0.04em] shrink-0 ${s.oBox}`}
        >
          <svg
            viewBox="0 0 12 14"
            fill="none"
            className={`${s.play} translate-x-[0.5px]`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="behoOPlayGold" x1="0" y1="0" x2="12" y2="14" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#f5b833" />
                <stop offset="100%" stopColor="#d98a1c" />
              </linearGradient>
            </defs>
            <path
              d="M2.2 1.6 C1.5 1.2 0.7 1.7 0.7 2.5 L0.7 11.5 C0.7 12.3 1.5 12.8 2.2 12.4 L10.6 7.9 C11.3 7.5 11.3 6.5 10.6 6.1 Z"
              fill="url(#behoOPlayGold)"
            />
          </svg>
        </span>
      </span>

      {showTagline && (
        <div className="flex items-center gap-1.5 mt-1">
          <span
            aria-hidden="true"
            className={`${s.bar} rounded-full shrink-0 bg-gradient-to-r from-[#8f641c] via-[#e6bc53] to-[#f8df8f]`}
          />
          <span className={`${s.tag} font-normal text-white/85 tracking-[0.01em] whitespace-nowrap`}>
            {taglineText}
          </span>
        </div>
      )}
    </div>
  );
};

interface BehoBrandLockupProps {
  layout?: 'horizontal' | 'stacked';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  iconSize?: number;
  wordmarkHeight?: number;
  showTagline?: boolean;
  taglineText?: string;
  framed?: boolean;
  className?: string;
}

/**
 * Complete `beho` Brand Lockup preserving the exact black, gold & white visual formatting
 * across both dark obsidian and light surfaces (`framed` wraps in a crisp obsidian badge).
 */
export const BehoBrandLockup: React.FC<BehoBrandLockupProps> = ({
  layout = 'horizontal',
  size,
  iconSize,
  wordmarkHeight,
  showTagline = false,
  taglineText = 'The only app every business needs',
  framed = false,
  className = '',
}) => {
  const effectiveSize = size ?? (wordmarkHeight ? undefined : 'sm');
  const iconClass =
    effectiveSize === 'xs'
      ? 'w-5 h-5'
      : effectiveSize === 'md'
      ? 'w-9 h-9'
      : effectiveSize === 'lg'
      ? 'w-16 h-16'
      : 'w-7 h-7';

  const content =
    layout === 'stacked' ? (
      <div className="inline-flex flex-col items-center text-center gap-2">
        <BehoIcon size={iconSize} className={iconSize ? undefined : iconClass} />
        <BehoWordmark
          size={effectiveSize}
          height={wordmarkHeight}
          showTagline={showTagline}
          taglineText={taglineText}
          className="items-center"
        />
      </div>
    ) : (
      <div className="inline-flex items-center gap-2">
        <BehoIcon size={iconSize} className={iconSize ? undefined : `${iconClass} shrink-0`} />
        <BehoWordmark
          size={effectiveSize}
          height={wordmarkHeight}
          showTagline={showTagline}
          taglineText={taglineText}
        />
      </div>
    );

  if (framed) {
    return (
      <div
        className={`inline-flex items-center rounded-xl bg-[#07080b] border border-[#e3ba52]/35 px-2.5 py-1.5 shadow-[0_6px_20px_rgba(0,0,0,0.28)] ${className}`}
      >
        {content}
      </div>
    );
  }

  return <div className={`inline-flex items-center ${className}`}>{content}</div>;
};

interface BehoPageLoaderProps {
  label?: string;
  fullScreen?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Luxury Gold Edge-Glow `beho` Loader for every page load, route transition, and server fetch.
 */
export const BehoPageLoader: React.FC<BehoPageLoaderProps> = ({
  label = 'Loading beho…',
  fullScreen = false,
  compact = false,
  className = '',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`w-full flex flex-col items-center justify-center bg-[#050608] text-white select-none ${
        fullScreen ? 'fixed inset-0 z-[110] h-[100dvh]' : compact ? 'py-10' : 'min-h-[60vh] h-full'
      } ${className}`}
    >
      <div className="relative flex flex-col items-center gap-4">
        {/* Breathing Champagne-Gold Ambient Aura Behind Exact Beho Icon */}
        <div className="relative flex items-center justify-center w-28 h-28">
          <div
            aria-hidden="true"
            className="beho-halo-breathe absolute inset-0 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(242, 207, 114, 0.34) 0%, rgba(198, 146, 46, 0.14) 45%, transparent 72%)',
            }}
          />
          <div
            aria-hidden="true"
            className="beho-ring-orbit absolute inset-2 rounded-full border border-[#f2cf72]/25 pointer-events-none"
          />
          <BehoIcon
            className={compact ? 'w-14 h-14 relative z-10' : 'w-20 h-20 relative z-10'}
            animatedGlow={true}
          />
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <BehoWordmark size={compact ? 'sm' : 'md'} />
          {label && (
            <span className="text-[11.5px] font-medium text-[#f2cf72]/80 tracking-wide">
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

type ServerActivityListener = (pendingCount: number) => void;

let activeBehoServerRequests = 0;
const serverActivityListeners = new Set<ServerActivityListener>();

function notifyServerActivityListeners(): void {
  serverActivityListeners.forEach((listener) => {
    try {
      listener(activeBehoServerRequests);
    } catch {
      // ignore listener errors
    }
  });
}

export function beginBehoServerActivity(): void {
  activeBehoServerRequests += 1;
  notifyServerActivityListeners();
}

export function endBehoServerActivity(): void {
  activeBehoServerRequests = Math.max(0, activeBehoServerRequests - 1);
  notifyServerActivityListeners();
}

/**
 * Safe fetch wrapper for interactive server requests.
 * Shows the animated luxury gold-glow `beho` emblem while reaching the server,
 * without ever mutating read-only/getter-only `window.fetch`.
 */
export async function behoServerFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  beginBehoServerActivity();
  try {
    return await fetch(input, init);
  } finally {
    endBehoServerActivity();
  }
}

/**
 * Global Server-Request Beho Gold-Glow Loader:
 * Displays a sleek floating luxury gold-glowing `beho` icon overlay while the app reaches the server.
 */
export const BehoServerActivityOverlay: React.FC = () => {
  const [pendingCount, setPendingCount] = useState(activeBehoServerRequests);

  useEffect(() => {
    const listener: ServerActivityListener = (count) => {
      setPendingCount(count);
    };
    serverActivityListeners.add(listener);
    setPendingCount(activeBehoServerRequests);
    return () => {
      serverActivityListeners.delete(listener);
    };
  }, []);

  if (pendingCount <= 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Connecting to beho server"
      className="fixed inset-0 z-[115] pointer-events-none flex items-center justify-center bg-[#050608]/55 backdrop-blur-[3px]"
    >
      <div className="rounded-3xl bg-[#07080c]/95 border border-[#f2cf72]/35 px-7 py-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] flex flex-col items-center gap-3">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="beho-halo-breathe absolute -inset-2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(242, 207, 114, 0.34) 0%, rgba(198, 146, 46, 0.12) 48%, transparent 74%)',
            }}
          />
          <BehoIcon className="w-16 h-16 relative z-10" animatedGlow={true} />
        </div>
        <BehoWordmark size="sm" />
      </div>
    </div>
  );
};
