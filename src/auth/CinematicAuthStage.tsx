import React, { useEffect, useState } from 'react';
import { BehoIcon, BehoWordmark } from '../components/BehoBrand';
import { GoldenParticleWave } from './GoldenParticleWave';
import showroomBackdrop from '../assets/images/beho_showroom_backdrop_1797348065058.jpg';

export interface ShowroomEditorialSlide {
  id: string;
  headlineTop: string;
  headlineBottom: string;
  description: string;
}

export const SHOWROOM_EDITORIAL_SLIDES: ShowroomEditorialSlide[] = [
  {
    id: 'immerse',
    headlineTop: 'Shop. Explore.',
    headlineBottom: 'Experience.',
    description:
      'Immersive digital showrooms bringing products, spaces, and brands closer to you.',
  },
  {
    id: 'business',
    headlineTop: 'The Only App',
    headlineBottom: 'Every Business Needs.',
    description:
      'Turn physical inventory into interactive 3D showrooms, verified storefronts, and instant global reach.',
  },
  {
    id: 'inspect',
    headlineTop: 'Inspect Before',
    headlineBottom: 'You Step Inside.',
    description:
      'Explore flagship devices, luxury vehicles, real estate, and curated collections in true-to-life detail.',
  },
  {
    id: 'trust',
    headlineTop: 'Built For Trust.',
    headlineBottom: 'Engineered To Scale.',
    description:
      'Verified merchants, transparent hardware diagnostics, and escrow-protected commerce in one unified platform.',
  },
];

interface CinematicAuthStageProps {
  activeSlideIndex?: number;
  onSelectSlide?: (idx: number) => void;
}

/**
 * Left Luxury Showroom Showcase:
 * - Living animated two-story black-and-gold marble showroom interior with gentle breathing motion + mouse depth parallax
 * - Luminous, breathing embedded BEHO icon + wordmark lockup (stays immersed on the login stage; never exits to marketplace)
 * - Auto-sliding editorial platform descriptions ("Shop. Explore. Experience.", "The Only App Every Business Needs.", etc.)
 * - Living sweeping golden dot-mesh particle ribbon across the lower-left marble floor
 */
export const CinematicAuthStage: React.FC<CinematicAuthStageProps> = ({
  activeSlideIndex,
  onSelectSlide,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [logoBurst, setLogoBurst] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const slideIndex = typeof activeSlideIndex === 'number' ? activeSlideIndex : internalIndex;
  const setSlideIndex = (next: number) => {
    if (onSelectSlide) {
      onSelectSlide(next);
    } else {
      setInternalIndex(next);
    }
  };

  useEffect(() => {
    if (typeof activeSlideIndex === 'number' || paused) return;
    const timer = window.setInterval(() => {
      setInternalIndex((prev) => (prev + 1) % SHOWROOM_EDITORIAL_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [activeSlideIndex, paused]);

  const currentSlide =
    SHOWROOM_EDITORIAL_SLIDES[slideIndex % SHOWROOM_EDITORIAL_SLIDES.length];

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
    setPaused(false);
  };

  const triggerLogoGlow = () => {
    setLogoBurst(true);
    window.setTimeout(() => setLogoBurst(false), 750);
  };

  return (
    <section
      aria-label="BEHO Global Luxury Showroom Showcase"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={handleMouseLeave}
      className="relative hidden lg:flex lg:w-[59.5%] min-h-screen overflow-hidden bg-[#050506] flex-col justify-between select-none"
    >
      {/* Clean Luxury Black-and-Gold Marble Showroom Interior Photograph with Cinematic Breathing + Parallax */}
      <div
        aria-hidden="true"
        className="beho-auth-stage-reveal absolute inset-0 pointer-events-none overflow-hidden"
      >
        <div
          className="absolute inset-0 transition-transform duration-500 ease-out will-change-transform"
          style={{
            transform: `translate3d(${(-parallax.x * 10).toFixed(1)}px, ${(-parallax.y * 7).toFixed(1)}px, 0)`,
          }}
        >
          <img
            src={showroomBackdrop}
            alt=""
            decoding="async"
            className="beho-showroom-breathe absolute inset-y-0 left-0 h-full w-[168.5%] max-w-none object-cover object-left"
          />
        </div>

        {/* Exact Color-Balancing Obsidian Left Scrim & Corner Vignettes */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(4,4,5,0.97) 0%, rgba(5,5,6,0.90) 18%, rgba(5,5,6,0.58) 36%, rgba(5,5,6,0.16) 54%, rgba(5,5,6,0.0) 72%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,4,5,0.52) 0%, rgba(4,4,5,0.08) 28%, rgba(4,4,5,0.04) 64%, rgba(4,4,5,0.72) 100%)',
          }}
        />
        {/* Dynamic interactive warm golden light reflection following pointer gently */}
        <div
          className="absolute inset-0 transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${(parallax.x * 26).toFixed(1)}px, ${(parallax.y * 18).toFixed(1)}px, 0)`,
            background:
              'radial-gradient(56% 46% at 60% 50%, rgba(238,188,82,0.12) 0%, rgba(0,0,0,0) 70%)',
          }}
        />
      </div>

      {/* Living Sweeping Bottom-Left Luminous Golden Particle Wave Ribbon */}
      <GoldenParticleWave
        variant="left-ribbon"
        className="absolute inset-0 w-full h-full z-[4]"
      />

      {/* Left Foreground Brand & Sliding Editorial Narrative Layer */}
      <div className="relative z-10 flex flex-col justify-start h-full px-10 xl:px-14 pt-[8.5vh] pb-16">
        {/* Top-Left Glowing & Animated Official BEHO Brand Lockup (Pure Interactive Centerpiece) */}
        <button
          type="button"
          onClick={triggerLogoGlow}
          aria-label="BEHO Global — Shop, Explore, Experience"
          className="relative inline-flex items-center gap-4 w-fit group cursor-pointer focus:outline-none rounded-2xl"
        >
          {/* Animated Multi-Layer Luminous Gold Halo Behind Embedded BEHO Icon */}
          <span className="relative flex items-center justify-center shrink-0">
            <span
              aria-hidden="true"
              className={`beho-icon-aura pointer-events-none absolute -inset-4 rounded-full blur-xl transition-transform duration-500 ${
                logoBurst ? 'scale-150 opacity-100' : 'group-hover:scale-125'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(246, 206, 108, 0.55) 0%, rgba(212, 152, 42, 0.18) 52%, rgba(0,0,0,0) 75%)',
              }}
            />
            <span
              aria-hidden="true"
              className="beho-ring-orbit pointer-events-none absolute -inset-1.5 rounded-2xl border border-[#f0c96a]/30"
            />
            <BehoIcon
              className={`beho-icon-float relative z-10 w-[64px] h-[64px] xl:w-[74px] xl:h-[74px] shrink-0 transition-transform duration-300 ${
                logoBurst ? 'scale-110' : 'group-hover:scale-105'
              } drop-shadow-[0_0_24px_rgba(235,186,74,0.52)]`}
            />
          </span>

          <div className="relative">
            <BehoWordmark
              size="xl"
              showTagline={true}
              taglineText="Shop · Explore · Experience"
              className="text-left drop-shadow-[0_4px_22px_rgba(229,190,87,0.16)]"
            />
          </div>
        </button>

        {/* Mid-Left Auto-Sliding Editorial Display Headline & Description Block */}
        <div className="mt-[14vh] xl:mt-[15.5vh] max-w-[470px]">
          <div key={currentSlide.id} className="beho-slide-copy-enter">
            <h1
              className="font-['Outfit'] text-[44px] xl:text-[54px] font-bold tracking-[-0.025em] leading-[1.06] text-white"
              style={{ textShadow: '0 4px 28px rgba(0, 0, 0, 0.68)' }}
            >
              {currentSlide.headlineTop}
              <br />
              {currentSlide.headlineBottom}
            </h1>

            {/* Signature Animated Luminous Warm Gold Accent Bar */}
            <div className="relative mt-6 w-[64px] h-[3.5px] rounded-full overflow-hidden bg-gradient-to-r from-[#dfb14c] via-[#f7dc8c] to-[#d9a63c] shadow-[0_0_16px_rgba(235,186,74,0.65)]">
              <span
                aria-hidden="true"
                className="beho-glass-sheen absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/85 to-transparent"
              />
            </div>

            <p
              className="mt-5 text-[16.5px] xl:text-[18.5px] leading-[1.48] text-white/90 font-normal max-w-[410px]"
              style={{ textShadow: '0 2px 18px rgba(0, 0, 0, 0.72)' }}
            >
              {currentSlide.description}
            </p>
          </div>

          {/* Minimalist Interactive Gold Slide Progress Indicators */}
          <div
            role="tablist"
            aria-label="Platform highlights"
            className="mt-8 flex items-center gap-2.5"
          >
            {SHOWROOM_EDITORIAL_SLIDES.map((slide, idx) => {
              const isActive = idx === slideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Highlight ${idx + 1}: ${slide.headlineTop} ${slide.headlineBottom}`}
                  onClick={() => setSlideIndex(idx)}
                  className="group py-2 cursor-pointer focus:outline-none"
                >
                  <span
                    className={`relative block h-[3px] rounded-full overflow-hidden transition-all duration-300 ${
                      isActive
                        ? 'w-12 bg-white/20'
                        : 'w-5 bg-white/20 group-hover:bg-white/40'
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`${slide.id}-${paused ? 'paused' : 'run'}`}
                        className={`block h-full w-full rounded-full bg-gradient-to-r from-[#d4a442] via-[#fff2be] to-[#d4a442] shadow-[0_0_10px_rgba(235,186,74,0.8)] ${
                          paused ? '' : 'beho-slide-progress'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Full-Bleed Mobile & Tablet Luxury Showroom Showcase (< lg):
 * Brings 100% parity with the desktop CinematicAuthStage into a sleek vertical flow:
 * - Edge-to-edge breathing black-and-gold marble showroom interior with exact obsidian/gold scrims
 * - Living sweeping GoldenParticleWave ribbon across the lower marble floor
 * - Interactive glowing BEHO icon with orbiting gold halo & tap burst + wordmark lockup
 * - Auto-sliding two-line editorial headlines, shimmering gold accent bar, full description copy,
 *   clickable 44px touch-friendly gold progress bars, and horizontal thumb-swipe gesture support
 */
export const MobileAuthStage: React.FC<CinematicAuthStageProps> = ({
  activeSlideIndex,
  onSelectSlide,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const [logoBurst, setLogoBurst] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const slideIndex = typeof activeSlideIndex === 'number' ? activeSlideIndex : internalIndex;
  const setSlideIndex = (next: number) => {
    const total = SHOWROOM_EDITORIAL_SLIDES.length;
    const normalized = ((next % total) + total) % total;
    if (onSelectSlide) {
      onSelectSlide(normalized);
    } else {
      setInternalIndex(normalized);
    }
  };

  useEffect(() => {
    if (typeof activeSlideIndex === 'number') return;
    const timer = window.setInterval(() => {
      setInternalIndex((prev) => (prev + 1) % SHOWROOM_EDITORIAL_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [activeSlideIndex]);

  const currentSlide =
    SHOWROOM_EDITORIAL_SLIDES[slideIndex % SHOWROOM_EDITORIAL_SLIDES.length];

  const triggerLogoGlow = () => {
    setLogoBurst(true);
    window.setTimeout(() => setLogoBurst(false), 750);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    setTouchStartX(e.touches[0]?.clientX ?? null);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX === null) return;
    const endX = e.changedTouches[0]?.clientX;
    setTouchStartX(null);
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartX;
    if (Math.abs(delta) < 36) return;
    if (delta < 0) {
      setSlideIndex(slideIndex + 1);
    } else {
      setSlideIndex(slideIndex - 1);
    }
  };

  return (
    <section
      aria-label="BEHO Global Luxury Showroom Showcase"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative lg:hidden w-full overflow-hidden bg-[#050506] select-none"
    >
      {/* Full-Bleed Breathing Black-and-Gold Marble Showroom Backdrop */}
      <div
        aria-hidden="true"
        className="beho-auth-stage-reveal absolute inset-0 pointer-events-none overflow-hidden"
      >
        <img
          src={showroomBackdrop}
          alt=""
          decoding="async"
          className="beho-showroom-breathe absolute inset-0 w-[142%] sm:w-[122%] max-w-none h-full object-cover object-[24%_center] sm:object-left opacity-90"
        />

        {/* Exact Color-Balancing Obsidian Left/Right Scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(4,4,5,0.94) 0%, rgba(5,5,6,0.74) 44%, rgba(5,5,6,0.34) 76%, rgba(5,5,6,0.52) 100%)',
          }}
        />
        {/* Smooth Top Vignette + Seamless Bottom Melt into #070605 Sign-In Canvas */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,4,5,0.58) 0%, rgba(5,5,6,0.14) 30%, rgba(7,6,5,0.58) 74%, #070605 100%)',
          }}
        />
        {/* Warm Chandelier Golden Ambient Reflection */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(65% 55% at 78% 28%, rgba(238,188,82,0.16) 0%, rgba(0,0,0,0) 70%)',
          }}
        />
      </div>

      {/* Living Sweeping Luminous Golden Particle Wave Ribbon Across Mobile Marble Floor */}
      <GoldenParticleWave
        variant="left-ribbon"
        className="absolute inset-0 w-full h-full z-[3] opacity-90"
      />

      {/* Subtle Horizontal Architectural Gold Hairline Seam Where Showroom Merges Into Obsidian Panel */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#e5be57]/30 to-transparent z-[4] pointer-events-none"
      />

      {/* Foreground Brand Lockup + Complete Auto-Sliding Editorial Story */}
      <div className="relative z-10 w-full max-w-[460px] mx-auto px-5 sm:px-7 pt-6 pb-14 sm:pt-8 sm:pb-16 flex flex-col">
        {/* Top Glowing & Interactive Official BEHO Brand Lockup */}
        <button
          type="button"
          onClick={triggerLogoGlow}
          aria-label="BEHO Global — Shop, Explore, Experience"
          className="relative inline-flex items-center gap-3.5 w-fit min-h-[44px] group cursor-pointer focus:outline-none rounded-2xl"
        >
          <span className="relative flex items-center justify-center shrink-0">
            <span
              aria-hidden="true"
              className={`beho-icon-aura pointer-events-none absolute -inset-3 rounded-full blur-lg transition-transform duration-500 ${
                logoBurst ? 'scale-150 opacity-100' : 'group-active:scale-125'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(246, 206, 108, 0.56) 0%, rgba(212, 152, 42, 0.18) 54%, rgba(0,0,0,0) 76%)',
              }}
            />
            <span
              aria-hidden="true"
              className="beho-ring-orbit pointer-events-none absolute -inset-1 rounded-[14px] border border-[#f0c96a]/35"
            />
            <BehoIcon
              className={`beho-icon-float relative z-10 w-12 h-12 sm:w-14 sm:h-14 shrink-0 transition-transform duration-300 ${
                logoBurst ? 'scale-110' : 'group-active:scale-105'
              } drop-shadow-[0_0_20px_rgba(235,186,74,0.52)]`}
            />
          </span>

          <div className="relative">
            <BehoWordmark
              size="lg"
              showTagline={true}
              taglineText="Shop · Explore · Experience"
              className="text-left drop-shadow-[0_4px_18px_rgba(229,190,87,0.18)]"
            />
          </div>
        </button>

        {/* Complete Sliding Editorial Headline + Shimmering Gold Accent Bar + Full Description */}
        <div className="mt-7 sm:mt-8 max-w-[390px]">
          <div key={currentSlide.id} className="beho-slide-copy-enter">
            <h1
              className="font-['Outfit'] text-[30px] sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.07] text-white"
              style={{ textShadow: '0 4px 24px rgba(0, 0, 0, 0.72)' }}
            >
              {currentSlide.headlineTop}
              <br />
              {currentSlide.headlineBottom}
            </h1>

            {/* Signature Animated Luminous Warm Gold Accent Bar */}
            <div className="relative mt-4 w-[52px] h-[3px] rounded-full overflow-hidden bg-gradient-to-r from-[#dfb14c] via-[#f7dc8c] to-[#d9a63c] shadow-[0_0_14px_rgba(235,186,74,0.68)]">
              <span
                aria-hidden="true"
                className="beho-glass-sheen absolute inset-y-0 w-9 bg-gradient-to-r from-transparent via-white/85 to-transparent"
              />
            </div>

            <p
              className="mt-3.5 text-[14px] sm:text-[15px] leading-[1.5] text-white/90 font-normal"
              style={{ textShadow: '0 2px 16px rgba(0, 0, 0, 0.76)' }}
            >
              {currentSlide.description}
            </p>
          </div>

          {/* Interactive 44px Touch-Friendly Gold Slide Progress Indicators */}
          <div
            role="tablist"
            aria-label="Platform highlights"
            className="mt-3 -ml-1 flex items-center gap-1.5"
          >
            {SHOWROOM_EDITORIAL_SLIDES.map((slide, idx) => {
              const isActive = idx === slideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Highlight ${idx + 1}: ${slide.headlineTop} ${slide.headlineBottom}`}
                  onClick={() => setSlideIndex(idx)}
                  className="group min-h-[44px] px-1 flex items-center cursor-pointer focus:outline-none"
                >
                  <span
                    className={`relative block h-[3px] rounded-full overflow-hidden transition-all duration-300 ${
                      isActive
                        ? 'w-11 bg-white/22'
                        : 'w-5 bg-white/24 group-hover:bg-white/45'
                    }`}
                  >
                    {isActive && (
                      <span
                        key={slide.id}
                        className="beho-slide-progress block h-full w-full rounded-full bg-gradient-to-r from-[#d4a442] via-[#fff2be] to-[#d4a442] shadow-[0_0_10px_rgba(235,186,74,0.85)]"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

