import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  Box,
  Building2,
  Calendar,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUp,
  Crown,
  Dumbbell,
  Film,
  Flower2,
  Gem,
  Glasses,
  Headphones,
  Home,
  Image as ImageIcon,
  Minus,
  MoreVertical,
  Palmtree,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  Waves,
  Wifi,
  X,
} from 'lucide-react';
import { BehoBrandLockup } from '../../components/BehoBrand';
import type { LuxuryForYouShowroom } from '../data/luxuryForYouCatalog';
import type {
  DomainAmenity,
  DomainGalleryPhoto,
  DomainPackage,
  DomainProfile,
  PropertyDetailDomain,
} from './LuxuryPropertyShowroomDetailPage';

type ExplorerViewMode = '3d-tour' | 'video-tour' | 'vr-view' | 'gallery';

const renderExplorerAmenityIcon = (icon: DomainAmenity['icon']) => {
  const cls = 'w-5 h-5 sm:w-[21px] sm:h-[21px] text-[#e8c067] stroke-[1.85]';
  switch (icon) {
    case 'bed':
      return <BedDouble className={cls} />;
    case 'dining':
      return <Utensils className={cls} />;
    case 'spa':
      return <Flower2 className={cls} />;
    case 'pool':
      return <Waves className={cls} />;
    case 'fitness':
      return <Dumbbell className={cls} />;
    case 'wifi':
      return <Wifi className={cls} />;
    case 'palm':
      return <Palmtree className={cls} />;
    case 'yacht':
      return <Sparkles className={cls} />;
    case 'cinema':
      return <Film className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'car':
      return <Car className={cls} />;
    case 'home':
    default:
      return <Home className={cls} />;
  }
};

interface LuxuryProperty3DExplorerPageProps {
  item: LuxuryForYouShowroom;
  domain: PropertyDetailDomain;
  profile: DomainProfile;
  initialPhotoIdx?: number;
  onBack: () => void;
  onSelectPackageForBooking: (pkg: DomainPackage) => void;
  onOpenChat?: (sellerName: string, productId?: string) => void;
}

export const LuxuryProperty3DExplorerPage: React.FC<LuxuryProperty3DExplorerPageProps> = ({
  item,
  domain,
  profile,
  initialPhotoIdx = 0,
  onBack,
  onSelectPackageForBooking,
  onOpenChat,
}) => {
  const [activePhotoIdx, setActivePhotoIdx] = useState(initialPhotoIdx);
  const [viewMode, setViewMode] = useState<ExplorerViewMode>('3d-tour');
  const [yaw, setYaw] = useState(0); // horizontal orbit -42 .. 42
  const [pitch, setPitch] = useState(0); // vertical tilt -14 .. 14
  const [zoom, setZoom] = useState(1.12); // 1.04 .. 1.95
  const [isAutoOrbit, setIsAutoOrbit] = useState(false);
  const [stepPulse, setStepPulse] = useState(false);
  const [showAllPackages, setShowAllPackages] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    (profile.packages[1] || profile.packages[0]).id
  );

  const thumbRailRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    baseYaw: number;
    basePitch: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    baseYaw: 0,
    basePitch: 0,
  });

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  // Smooth Video Tour or 360 Auto-Orbit animation
  useEffect(() => {
    if (!isAutoOrbit && viewMode !== 'video-tour') return;
    let tick = 0;
    const motionTimer = window.setInterval(() => {
      tick += 1;
      setYaw(Math.sin(tick * 0.085) * 26);
      setPitch(Math.cos(tick * 0.05) * 3.5);
    }, 60);

    let slideTimer: number | null = null;
    if (viewMode === 'video-tour') {
      slideTimer = window.setInterval(() => {
        setActivePhotoIdx((prev) => (prev + 1) % profile.gallery.length);
      }, 3600);
    }

    return () => {
      window.clearInterval(motionTimer);
      if (slideTimer !== null) window.clearInterval(slideTimer);
    };
  }, [isAutoOrbit, viewMode, profile.gallery.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsAutoOrbit(false);
    if (viewMode === 'video-tour') setViewMode('3d-tour');
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      baseYaw: yaw,
      basePitch: pitch,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setYaw(Math.max(-42, Math.min(42, dragRef.current.baseYaw + dx * 0.16)));
    setPitch(Math.max(-14, Math.min(14, dragRef.current.basePitch + dy * 0.09)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleResetView = () => {
    setYaw(0);
    setPitch(0);
    setZoom(1.12);
    setIsAutoOrbit(false);
    setViewMode('3d-tour');
    showToast('Camera angle reset');
  };

  const handleWalkForward = () => {
    setStepPulse(true);
    setZoom((prev) => Math.min(1.55, Number((prev + 0.14).toFixed(2))));
    window.setTimeout(() => {
      setActivePhotoIdx((prev) => (prev + 1) % profile.gallery.length);
      setYaw(0);
      setPitch(0);
      setZoom(1.14);
      setStepPulse(false);
    }, 260);
  };

  const nudgeCamera = (dYaw: number, dPitch: number) => {
    setIsAutoOrbit(false);
    setYaw((prev) => Math.max(-42, Math.min(42, prev + dYaw)));
    setPitch((prev) => Math.max(-14, Math.min(14, prev + dPitch)));
  };

  const scrollThumbsRight = () => {
    const el = thumbRailRef.current;
    if (!el) return;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: 170, behavior: 'smooth' });
    }
  };

  const activePhoto: DomainGalleryPhoto =
    profile.gallery[activePhotoIdx] || profile.gallery[0];

  const HeaderDomainIcon =
    domain === 'hotel' ? Building2 : domain === 'resort' ? Palmtree : Home;

  const viewChipLabel =
    domain === 'hotel'
      ? '3D Room View'
      : domain === 'resort'
      ? '3D Villa View'
      : '3D Estate View';

  const detailHeadline =
    domain === 'hotel'
      ? 'Explore Every Detail'
      : domain === 'resort'
      ? 'Explore Every Sanctuary'
      : 'Inspect Every Detail';

  const detailSubline =
    domain === 'hotel'
      ? 'Walk around, zoom and experience the luxury from every angle.'
      : domain === 'resort'
      ? 'Step across overwater decks, reefs and sunset pavilions in 3D.'
      : 'Walk room-to-room, zoom materials and inspect architectural finishes.';

  const packagesTitle =
    domain === 'hotel'
      ? 'Room Packages'
      : domain === 'resort'
      ? 'Villa Packages'
      : 'Residence Packages';

  const conciergeTitle =
    domain === 'realestate' ? 'Private Advisor' : 'Need Help?';

  const conciergeSub =
    domain === 'realestate'
      ? 'Our estate advisor is here for you'
      : 'Our concierge is here for you';

  const selectedPackage =
    profile.packages.find((p) => p.id === selectedPkgId) ||
    profile.packages[1] ||
    profile.packages[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`3D Explorer — ${item.title}`}
      className="fixed inset-0 z-[60] bg-[#050608] text-white overflow-y-auto no-scrollbar showroom-no-scrollbar font-['Plus_Jakarta_Sans']"
    >
      {/* Subtle Ambient Gold Radial Depth */}
      <div
        className="showroom-ambient-aura pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 72% 28% at 50% -4%, rgba(232, 192, 103, 0.12) 0%, rgba(12, 11, 9, 0.2) 44%, rgba(5, 6, 8, 0) 76%)',
        }}
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[80] px-4 py-2 rounded-full bg-[#15120c]/95 border border-[#f2cf72]/60 text-xs font-semibold text-[#fdf3d1] shadow-[0_12px_32px_rgba(0,0,0,0.8)] backdrop-blur-md whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      <div className="relative z-10 max-w-[680px] mx-auto min-h-screen flex flex-col pb-[104px]">
        {/* ================================================================= */}
        {/* 1. TOP BRANDED OBSIDIAN BAR (EXACT ARTIFACT MATCH)                */}
        {/* ================================================================= */}
        <header className="sticky top-0 z-30 bg-[#050608]/95 backdrop-blur-md border-b border-white/[0.06] px-3.5 sm:px-5 pt-2.5 pb-2 space-y-2.5">
          {/* Row A: Back Circle + Brand Identity + Quick Actions */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to showroom overview"
                className="w-9 h-9 rounded-full bg-[#111216] hover:bg-[#1a1c22] border border-white/15 flex items-center justify-center text-white active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 min-w-0">
                <BehoBrandLockup
                  iconSize={22}
                  wordmarkHeight={17}
                  showTagline={true}
                  taglineText="The only app every business needs"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                aria-label="Browse all room angles"
                className="w-9 h-9 rounded-full hover:bg-white/[0.07] flex items-center justify-center text-stone-200 hover:text-[#f2cf72] transition-colors cursor-pointer"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => onSelectPackageForBooking(selectedPackage)}
                aria-label="Open booking packages"
                className="relative w-9 h-9 rounded-full hover:bg-white/[0.07] flex items-center justify-center text-stone-200 hover:text-[#f2cf72] transition-colors cursor-pointer"
              >
                <Calendar className="w-[18px] h-[18px]" />
                <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9.5px] font-bold flex items-center justify-center leading-none">
                  {profile.packages.length}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset 3D room camera"
                className="w-8 h-9 rounded-full hover:bg-white/[0.07] flex items-center justify-center text-stone-200 hover:text-white transition-colors cursor-pointer"
              >
                <MoreVertical className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>

          {/* Row B: Domain Gold Icon + Showroom Title + Rating Pill */}
          <div className="flex items-center justify-between gap-2.5 pb-0.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#16120a] border border-[#e8c067]/35 flex items-center justify-center shrink-0">
                <HeaderDomainIcon className="w-5 h-5 text-[#e8c067] stroke-[1.9]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[16.5px] sm:text-[20px] font-bold leading-[1.12] tracking-[-0.02em] text-white truncate">
                  {item.title}
                </h1>
                <p className="text-[11px] sm:text-[12.5px] text-stone-300/90 leading-tight truncate mt-0.5">
                  {profile.headerSubtitle}
                </p>
              </div>
            </div>

            <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#12100c] border border-[#e8c067]/50 text-[11px] sm:text-[12px] font-semibold text-white whitespace-nowrap shadow-[0_0_12px_rgba(232,192,103,0.14)]">
              <Star className="w-3.5 h-3.5 text-[#f2cf72] fill-[#f2cf72] shrink-0" />
              <span>{profile.reviewsBadge}</span>
            </div>
          </div>
        </header>

        {/* ================================================================= */}
        {/* 2. INTERACTIVE 3D ROOM VIEWPORT WITH ZOOM, FLOOR STEP & D-PAD     */}
        {/* ================================================================= */}
        <section className="relative w-full bg-[#07080b]">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative w-full aspect-[4/3.65] sm:aspect-[16/10.5] overflow-hidden select-none cursor-grab active:cursor-grabbing"
          >
            {/* Interactive 3D Perspective Stage */}
            {viewMode === 'vr-view' ? (
              <div className="absolute inset-0 grid grid-cols-2 gap-[2px] bg-black">
                {[0, 1].map((eye) => (
                  <div key={eye} className="relative overflow-hidden">
                    <img
                      src={activePhoto.imageUrl}
                      alt={activePhoto.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover pointer-events-none transition-transform duration-200 ease-out"
                      style={{
                        transform: `scale(${zoom + 0.08}) translate3d(${yaw * 0.32 + (eye === 0 ? -1.4 : 1.4)}%, ${pitch * 0.25}%, 0)`,
                      }}
                    />
                  </div>
                ))}
                <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/75 border border-[#f2cf72]/60 text-[10.5px] font-bold text-[#f2cf72]">
                  Stereoscopic VR View · Drag or Use D-Pad
                </div>
              </div>
            ) : (
              <div
                className="w-full h-full"
                style={{ perspective: '1100px' }}
              >
                <img
                  src={activePhoto.imageUrl}
                  alt={activePhoto.label}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover pointer-events-none transition-transform ${
                    stepPulse ? 'duration-250 ease-in' : 'duration-200 ease-out'
                  }`}
                  style={{
                    transform: `scale(${zoom}) rotateY(${yaw * 0.14}deg) rotateX(${-pitch * 0.14}deg) translate3d(${yaw * 0.26}%, ${pitch * 0.24}%, 0)`,
                  }}
                />
              </div>
            )}

            {/* Subtle Bottom Edge Fade ONLY Behind Thumbnail Dock */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(to top, rgba(5,6,8,0.92) 0%, rgba(5,6,8,0.35) 56%, rgba(5,6,8,0) 100%)',
              }}
            />

            {/* TOP-LEFT: "3D Room View" Pill (Exact Artifact Match) */}
            <button
              type="button"
              onClick={() => {
                setViewMode('3d-tour');
                setActivePhotoIdx((prev) => (prev + 1) % profile.gallery.length);
              }}
              className="absolute top-3 left-3 z-20 px-3 py-1.5 rounded-full bg-black/62 hover:bg-black/80 border border-white/25 backdrop-blur-md text-[11.5px] sm:text-[12.5px] font-semibold text-white inline-flex items-center gap-1.5 shadow-[0_6px_18px_rgba(0,0,0,0.55)] cursor-pointer transition-colors"
            >
              <Box className="w-4 h-4 text-white shrink-0" />
              <span>{viewChipLabel}</span>
            </button>

            {/* TOP-RIGHT: Circular 360° Interactive Emblem (Exact Artifact Match) */}
            <button
              type="button"
              onClick={() => {
                setIsAutoOrbit((o) => !o);
                showToast(!isAutoOrbit ? '360° smooth orbit active' : '360° orbit paused');
              }}
              aria-label="Toggle 360 degree smooth orbit"
              className={`absolute top-2.5 right-3 z-20 w-[50px] h-[50px] sm:w-[56px] sm:h-[56px] rounded-full backdrop-blur-md border flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 shadow-[0_6px_22px_rgba(0,0,0,0.65)] ${
                isAutoOrbit
                  ? 'bg-[#1a150b]/85 border-[#f2cf72] text-[#f2cf72] shadow-[0_0_20px_rgba(242,207,114,0.42)]'
                  : 'bg-black/58 hover:bg-black/78 border-white/40 text-white'
              }`}
            >
              <span className="text-[13px] sm:text-[14.5px] font-bold leading-none">360°</span>
              <svg
                viewBox="0 0 40 14"
                className="w-7 sm:w-8 h-3 mt-0.5 text-current"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M7 3C3.5 4.4 2 6.2 2 7.8C2 10.4 10 12.2 20 12.2C30 12.2 38 10.4 38 7.8C38 6.2 36.5 4.4 33 3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <path
                  d="M17.5 9.6L21.5 12.2L17.5 14"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* MIDDLE-LEFT: Vertical + / - Zoom Capsule (Exact Artifact Match) */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute left-3 bottom-[86px] sm:bottom-[104px] z-20 w-9 sm:w-10 rounded-full bg-black/62 border border-white/25 backdrop-blur-md flex flex-col items-center overflow-hidden shadow-[0_8px_22px_rgba(0,0,0,0.65)]"
            >
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.95, Number((z + 0.16).toFixed(2))))}
                aria-label="Zoom in"
                className="w-full h-9 sm:h-10 flex items-center justify-center text-white hover:text-[#f2cf72] hover:bg-white/[0.08] active:scale-90 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </button>
              <div className="w-5 h-px bg-white/20" />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1.04, Number((z - 0.16).toFixed(2))))}
                aria-label="Zoom out"
                className="w-full h-9 sm:h-10 flex items-center justify-center text-white hover:text-[#f2cf72] hover:bg-white/[0.08] active:scale-90 transition-all cursor-pointer"
              >
                <Minus className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* BOTTOM-CENTER: Perspective Floor Walk-Forward Oval Ring with Gold Double Chevron (Exact Artifact Match) */}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={handleWalkForward}
              aria-label="Step forward to next room angle"
              title={`Step into next space (${activePhoto.label})`}
              className="group absolute left-1/2 -translate-x-1/2 bottom-[84px] sm:bottom-[102px] z-20 w-[108px] sm:w-[126px] h-[34px] sm:h-[38px] rounded-[999px] border-2 border-white/85 hover:border-[#f2cf72] bg-black/28 hover:bg-black/45 backdrop-blur-[2px] flex items-center justify-center shadow-[0_6px_22px_rgba(0,0,0,0.6),0_0_16px_rgba(255,255,255,0.2)] active:scale-95 transition-all cursor-pointer"
            >
              <ChevronsUp className="w-5 h-5 sm:w-6 sm:h-6 text-[#f2cf72] group-hover:-translate-y-0.5 transition-transform stroke-[2.5]" />
            </button>

            {/* BOTTOM-RIGHT: Circular 3D Directional Navigation D-Pad (Exact Artifact Match) */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute right-3 bottom-[80px] sm:bottom-[98px] z-20 w-[76px] h-[76px] sm:w-[86px] sm:h-[86px] rounded-full bg-black/58 border border-white/28 backdrop-blur-md shadow-[0_10px_26px_rgba(0,0,0,0.7)] flex items-center justify-center"
            >
              <button
                type="button"
                onClick={() => nudgeCamera(0, 5)}
                aria-label="Tilt camera up"
                className="absolute top-1 left-1/2 -translate-x-1/2 w-6 h-6 flex items-center justify-center text-white/90 hover:text-[#f2cf72] cursor-pointer active:scale-90"
              >
                <ChevronUp className="w-4 h-4 stroke-[2.8]" />
              </button>
              <button
                type="button"
                onClick={() => nudgeCamera(0, -5)}
                aria-label="Tilt camera down"
                className="absolute bottom-1 left-1/2 -translate-x-1/2 w-6 h-6 flex items-center justify-center text-white/90 hover:text-[#f2cf72] cursor-pointer active:scale-90"
              >
                <ChevronDown className="w-4 h-4 stroke-[2.8]" />
              </button>
              <button
                type="button"
                onClick={() => nudgeCamera(12, 0)}
                aria-label="Pan camera left"
                className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-white/90 hover:text-[#f2cf72] cursor-pointer active:scale-90"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.8]" />
              </button>
              <button
                type="button"
                onClick={() => nudgeCamera(-12, 0)}
                aria-label="Pan camera right"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-white/90 hover:text-[#f2cf72] cursor-pointer active:scale-90"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.8]" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Center camera"
                title="Center camera"
                className="w-3.5 h-3.5 rounded-full bg-white hover:bg-[#f2cf72] shadow-[0_0_8px_rgba(255,255,255,0.65)] transition-colors cursor-pointer"
              />
            </div>

            {/* OVERLAPPING BOTTOM THUMBNAIL STRIP + RIGHT ARROW (EXACT ARTIFACT MATCH) */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-x-3 bottom-2.5 z-20 flex items-center gap-2"
            >
              <div
                ref={thumbRailRef}
                className="flex-1 flex flex-nowrap overflow-x-auto gap-2 py-0.5 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {profile.gallery.map((photo, idx) => {
                  const isActive = idx === activePhotoIdx;
                  return (
                    <button
                      key={`exp-thumb-${photo.label}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActivePhotoIdx(idx);
                        setYaw(0);
                        setPitch(0);
                      }}
                      aria-label={`Enter ${photo.label}`}
                      className={`relative w-[calc((100%-24px)/4)] min-w-[68px] aspect-[16/10.5] rounded-[11px] overflow-hidden shrink-0 border transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'border-[#f2cf72] ring-1 ring-[#f2cf72]/80 shadow-[0_0_16px_rgba(242,207,114,0.52)]'
                          : 'border-white/25 opacity-85 hover:opacity-100 hover:border-[#f2cf72]/60'
                      }`}
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={scrollThumbsRight}
                aria-label="Next room thumbnails"
                className="w-8 h-8 rounded-full bg-black/72 hover:bg-black/90 border border-white/30 hover:border-[#f2cf72] text-white flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. FOUR-PILL MODE BAR: 3D Tour | Video Tour | VR View | Gallery   */}
        {/* ================================================================= */}
        <section className="px-3.5 sm:px-5 pt-3.5">
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { id: '3d-tour', label: '3D Tour', icon: Box },
                { id: 'video-tour', label: 'Video Tour', icon: Play },
                { id: 'vr-view', label: 'VR View', icon: Glasses },
                { id: 'gallery', label: 'Gallery', icon: ImageIcon },
              ] as const
            ).map((mode) => {
              const Icon = mode.icon;
              const isActive = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    setViewMode(mode.id);
                    if (mode.id === 'video-tour') {
                      showToast('Playing cinematic 3D walkthrough');
                    } else if (mode.id === 'vr-view') {
                      showToast('VR stereoscopic horizon enabled');
                    }
                  }}
                  className={`min-h-[38px] sm:min-h-[42px] px-2 py-1.5 rounded-full border inline-flex items-center justify-center gap-1.5 text-[11px] sm:text-[12.5px] font-semibold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                    isActive
                      ? 'bg-gradient-to-b from-[#231d11] via-[#13110c] to-[#1d170c] border-[#f2cf72] text-white shadow-[0_0_20px_rgba(242,207,114,0.38),inset_0_0_10px_rgba(242,207,114,0.16)]'
                      : 'bg-[#0e1015] hover:bg-[#151822] border-white/20 text-stone-200'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                      isActive ? 'text-[#f2cf72]' : 'text-white/90'
                    }`}
                  />
                  <span className="truncate">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. "EXPLORE EVERY DETAIL" + "RESET VIEW" ROW                      */}
        {/* ================================================================= */}
        <section className="px-3.5 sm:px-5 pt-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Gem className="w-5 h-5 sm:w-6 sm:h-6 text-[#f2cf72] fill-[#f2cf72]/25 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h2 className="text-[15.5px] sm:text-[17.5px] font-bold text-white leading-tight tracking-tight">
                  {detailHeadline}
                </h2>
                <p className="text-[11.5px] sm:text-[12.5px] text-stone-300/85 leading-snug mt-1">
                  {detailSubline}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetView}
              className="shrink-0 min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-full bg-[#12100b] hover:bg-[#1c180f] border border-[#e8c067]/55 text-[11.5px] sm:text-[12.5px] font-semibold text-[#f2cf72] inline-flex items-center gap-1.5 shadow-[0_0_16px_rgba(232,192,103,0.14)] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reset View</span>
            </button>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 5. BORDERED 6-ICON GOLD AMENITIES CARD (EXACT ARTIFACT MATCH)     */}
        {/* ================================================================= */}
        <section className="px-3.5 sm:px-5 pt-4">
          <div className="rounded-[18px] bg-[#0a0b0e] border border-[#e8c067]/26 px-2.5 sm:px-4 py-3.5 shadow-[inset_0_0_24px_rgba(232,192,103,0.04)]">
            <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
              {profile.amenities.map((am) => (
                <div key={`exp-am-${am.label}`} className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#1e180d] to-[#0b0a08] border border-[#e8c067]/38 flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.65)]">
                    {renderExplorerAmenityIcon(am.icon)}
                  </div>
                  <span className="mt-1.5 text-[9.5px] sm:text-[11px] font-medium leading-[1.16] text-stone-200/95">
                    {am.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 6. GOLD-BORDERED ROOM / VILLA / RESIDENCE PACKAGES CARD           */}
        {/* ================================================================= */}
        <section className="px-3.5 sm:px-5 pt-4">
          <div className="rounded-[20px] bg-gradient-to-b from-[#0f0d0a] via-[#0a0a0d] to-[#08090c] border border-[#e8c067]/35 p-3 sm:p-4 shadow-[0_18px_46px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-[#f2cf72] fill-[#f2cf72]/35 shrink-0" />
                <h3 className="text-[15px] sm:text-[17px] font-bold tracking-tight text-white">
                  {packagesTitle}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowAllPackages((v) => !v)}
                className="text-[11.5px] sm:text-[12.5px] font-medium text-stone-200 hover:text-[#f2cf72] inline-flex items-center gap-0.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{showAllPackages ? 'Compact View' : 'View All Packages'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 items-stretch">
              {profile.packages.map((pkg) => {
                const isSelected = selectedPkgId === pkg.id;
                return (
                  <div
                    key={`exp-pkg-${pkg.id}`}
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`relative rounded-[14px] bg-[#0c0d11] border p-1.5 sm:p-2 flex flex-col justify-between transition-all cursor-pointer ${
                      pkg.popular || isSelected
                        ? 'border-[#e8c067]/65 shadow-[0_0_20px_rgba(232,192,103,0.18)]'
                        : 'border-white/[0.12] hover:border-[#e8c067]/45'
                    }`}
                  >
                    {pkg.popular && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 px-2 sm:px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#f6d97e] to-[#dfaf44] text-[#0c0d11] text-[8.5px] sm:text-[10px] font-bold whitespace-nowrap shadow-[0_4px_12px_rgba(242,207,114,0.38)]">
                        Most Popular
                      </span>
                    )}

                    <div>
                      <div className="relative w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-[#14161e]">
                        <img
                          src={pkg.imageUrl}
                          alt={pkg.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="mt-2 px-0.5 text-left">
                        <h4 className="text-[11px] sm:text-[13.5px] font-bold text-white leading-tight line-clamp-1">
                          {pkg.title}
                        </h4>
                        <p className="text-[9.5px] sm:text-[11px] text-stone-400 leading-tight mt-0.5 line-clamp-1">
                          {pkg.subtitle}
                        </p>
                        <div className="mt-1.5 text-[10px] sm:text-[12px] font-bold text-[#f2cf72] leading-tight font-['JetBrains_Mono'] tabular-nums">
                          <span>{pkg.price}</span>
                          {pkg.unit && (
                            <span className="text-[8.5px] sm:text-[10px] font-normal text-stone-300 ml-0.5">
                              {pkg.unit}
                            </span>
                          )}
                        </div>
                        {showAllPackages && (
                          <p className="mt-1.5 text-[9.5px] sm:text-[10.5px] text-stone-300/90 leading-snug">
                            {pkg.includes}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPkgId(pkg.id);
                        onSelectPackageForBooking(pkg);
                      }}
                      className="mt-2.5 w-full min-h-[28px] sm:min-h-[32px] px-2 py-1 rounded-full bg-gradient-to-r from-[#f4d476] via-[#e4b954] to-[#d6a43c] hover:brightness-105 active:scale-[0.97] text-[#0b0c10] text-[10px] sm:text-[11.5px] font-bold inline-flex items-center justify-center gap-0.5 transition-all cursor-pointer whitespace-nowrap"
                    >
                      <span>{pkg.ctaLabel}</span>
                      <ChevronRight className="w-3 h-3 stroke-[2.6]" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* =================================================================== */}
      {/* 7. FLOATING ROUNDED BOTTOM CONCIERGE & BOOK NOW BAR (ARTIFACT MATCH)*/}
      {/* =================================================================== */}
      <footer className="fixed bottom-0 inset-x-0 z-40 px-3.5 sm:px-5 pb-3 pt-2 bg-gradient-to-t from-[#050608] via-[#050608]/95 to-transparent">
        <div className="max-w-[650px] mx-auto rounded-[24px] bg-[#0b0b0e]/96 border border-[#e8c067]/38 px-3 sm:px-4 py-2 flex items-center justify-between gap-3 shadow-[0_14px_40px_rgba(0,0,0,0.92),0_0_22px_rgba(232,192,103,0.12)] backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              if (onOpenChat) {
                onBack();
                onOpenChat(item.hostName, item.linkedProductId);
              } else {
                showToast(`Concierge line: ${item.hostPhone}`);
              }
            }}
            className="flex items-center gap-2.5 text-left min-w-0 pr-2 sm:pr-4 border-r border-white/15 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Headphones className="w-6 h-6 text-[#e8c067] shrink-0" />
            <div className="min-w-0">
              <div className="text-[12.5px] sm:text-[13.5px] font-bold text-white leading-tight truncate">
                {conciergeTitle}
              </div>
              <div className="text-[10px] sm:text-[11px] text-stone-400 leading-tight truncate mt-0.5">
                {conciergeSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectPackageForBooking(selectedPackage)}
            className="flex-1 max-w-[240px] min-h-[46px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f6d97e] via-[#eac15d] to-[#daa842] hover:brightness-105 active:scale-[0.98] text-[#0c0d11] text-[15px] sm:text-[16px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(242,207,114,0.34)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            <span>{profile.bottomCtaLabel}</span>
          </button>
        </div>
      </footer>

      {/* =================================================================== */}
      {/* 8. FULL GALLERY LIGHTBOX OVERLAY (WHEN "Gallery" PILL IS CLICKED)   */}
      {/* =================================================================== */}
      {viewMode === 'gallery' && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto no-scrollbar"
          onClick={() => setViewMode('3d-tour')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[24px] bg-[#0a0b0f] border border-[#e8c067]/35 p-4 sm:p-5 space-y-4 my-auto shadow-[0_28px_80px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {item.title} · Full Space Gallery
                </h3>
                <p className="text-xs text-stone-400">
                  Select any angle to enter 3D interactive room inspection
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('3d-tour')}
                aria-label="Close gallery"
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {profile.gallery.map((g, idx) => {
                const isSelected = idx === activePhotoIdx;
                return (
                  <button
                    key={`gal-card-${g.label}-${idx}`}
                    type="button"
                    onClick={() => {
                      setActivePhotoIdx(idx);
                      setYaw(0);
                      setPitch(0);
                      setViewMode('3d-tour');
                    }}
                    className={`group relative aspect-[4/3] rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#f2cf72] ring-1 ring-[#f2cf72]/70'
                        : 'border-white/15 hover:border-[#f2cf72]/60'
                    }`}
                  >
                    <img
                      src={g.imageUrl}
                      alt={g.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between gap-1">
                      <span className="text-[10.5px] font-semibold text-white truncate">
                        {g.label}
                      </span>
                      {isSelected && <Check className="w-3 h-3 text-[#f2cf72] shrink-0" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
