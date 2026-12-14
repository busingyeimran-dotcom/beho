import React, { useEffect, useRef, useState } from 'react';
import { BEHO_INTRO_VIDEO_PATH, BehoBrandLockup, BehoIcon } from './BehoBrand';

interface BehoVideoIntroOverlayProps {
  onComplete: () => void;
}

/**
 * Full-screen muted `beho` startup video intro.
 * Plays `/assets/aistudio/gemini_generated_video_d4caba66_04b7e3cc.mp4` strictly muted
 * on app launch and smoothly fades into the app on finish or Skip.
 */
export const BehoVideoIntroOverlay: React.FC<BehoVideoIntroOverlayProps> = ({
  onComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const finishedRef = useRef(false);
  const [exiting, setExiting] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const finishIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 360);
  };

  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      vid.muted = true;
      vid.defaultMuted = true;
      vid.volume = 0;
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If autoplay is blocked in a restricted environment, show clean logo briefly then enter
          setVideoFailed(true);
          window.setTimeout(finishIntro, 2400);
        });
      }
    }

    // Hard safety cap so startup intro can never block entering the app
    const fallbackTimer = window.setTimeout(finishIntro, 10800);
    return () => {
      window.clearTimeout(fallbackTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="beho startup intro"
      className={`fixed inset-0 z-[130] bg-[#040507] flex items-center justify-center overflow-hidden select-none transition-opacity duration-350 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top-Right Subtle Skip Control */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 min-h-[38px] px-4 py-1.5 rounded-full bg-black/55 hover:bg-black/80 border border-[#f2cf72]/35 text-[12px] font-semibold text-[#f6d97e] backdrop-blur-md transition-colors cursor-pointer"
      >
        Skip
      </button>

      {/* Luxury Glowing Beho Icon While First Video Frame Buffers */}
      {!videoReady && !videoFailed && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#040507]">
          <BehoIcon className="w-20 h-20" animatedGlow={true} />
        </div>
      )}

      {/* Fallback Clean Exact Beho Lockup if Video Fails */}
      {videoFailed ? (
        <div className="relative z-10 flex flex-col items-center justify-center px-6">
          <BehoBrandLockup layout="stacked" size="lg" showTagline={true} />
        </div>
      ) : (
        <video
          ref={videoRef}
          src={BEHO_INTRO_VIDEO_PATH}
          muted
          autoPlay
          playsInline
          preload="auto"
          onLoadedData={() => {
            if (videoRef.current) {
              videoRef.current.muted = true;
              videoRef.current.volume = 0;
            }
            setVideoReady(true);
          }}
          onPlay={() => {
            if (videoRef.current) {
              videoRef.current.muted = true;
              videoRef.current.volume = 0;
            }
            setVideoReady(true);
          }}
          onEnded={finishIntro}
          onError={() => {
            setVideoFailed(true);
            window.setTimeout(finishIntro, 2000);
          }}
          className="w-full h-full max-w-[540px] max-h-[100dvh] object-contain bg-[#040507]"
        />
      )}
    </div>
  );
};
