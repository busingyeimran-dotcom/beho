import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Bell,
  Heart,
  Box,
  Maximize2,
  ChevronRight,
  Check,
  Scan,
  Smartphone,
  Laptop,
  AlertCircle,
  ShieldAlert,
  Wrench,
  Activity,
  X,
  BadgeCheck,
  Star,
  MapPin,
  ArrowUpRight,
  Store,
  ChevronDown,
  CheckCircle2,
  ShieldCheck,
  Phone,
  Clock,
  Play,
  Car,
  Cpu,
  MemoryStick,
  HardDrive,
  Monitor,
  Gem,
  Crown,
  ArrowRight,
  RotateCw,
  Download,
  Loader2,
  Video,
} from 'lucide-react';
import { OptiSpaceLogo } from './OptiSpaceLogo';
import type { CameraMotionMode, CameraPreset } from './Phone3DCanvas';
import {
  downloadShowroomMediaBundle,
  type DownloadableMediaPhoto,
  type MediaDownloadProgress,
} from '../utils/watermarkedMediaDownloader';
import {
  CAR_SHOP_ENVIRONMENTS,
  LAPTOP_SHOP_ENVIRONMENTS,
  type CarShopEnvironmentId,
  type LaptopShopEnvironmentId,
} from './Showroom3DAssets';
import {
  formatUgx,
  isCarProduct,
  isLaptopProduct,
  isMercedesProduct,
  isSameSellerAccountName,
  normalizeShowroomProduct,
  PhoneProduct,
  resolveShowroomProductCategory,
  SELLER_INFO,
} from '../data/catalog';
import { ELECTRONIC_PRODUCTS } from '../marketplace/data/electronicsData';
import { getAllVehicles } from '../marketplace/data/automotiveData';
import { orderWithPinnedPremium } from '../marketplace/data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from '../marketplace/components/SellerCardTrustMeta';
import {
  loadShowroomHubState,
  SHOWROOMS_UPDATED_EVENT,
  TWENTY_FOUR_HOURS_MS,
  type PrivateShowroomItem,
} from '../marketplace/data/showroomHubStore';
import { ShowroomLinkCard } from './ShowroomLinkCard';
import shopAvatarImg from '../assets/images/shop_avatar_storefront_1796536643502.jpg';
import laptopPanelFrontImg from '../assets/images/laptop_panel_front_studio_1797172235245.jpg';
import laptopPanelLidImg from '../assets/images/laptop_panel_rear_lid_1797172238884.jpg';
import laptopPanelSideImg from '../assets/images/laptop_panel_side_ports_1797172238222.jpg';
import laptopPanelThreeQuarterImg from '../assets/images/laptop_panel_three_quarter_1797172239518.jpg';
import laptopPanelKeyboardImg from '../assets/images/laptop_panel_keyboard_macro_1797172240857.jpg';

const Phone3DCanvas = lazy(() =>
  import('./Phone3DCanvas').then((m) => ({ default: m.Phone3DCanvas }))
);

const SHOWROOM_CINEMATIC_MOTIONS: Exclude<CameraMotionMode, 'off'>[] = [
  'pendulum-glaze',
  'hero-orbit',
  'lens-macro',
  'edge-corners',
  'top-orbit',
  'showcase',
  'low-hero',
  'figure-eight',
  'spiral-reveal',
];

const LAPTOP_RANDOM_MOTIONS: Exclude<CameraMotionMode, 'off'>[] = [
  'laptop-three-quarter',
  'laptop-front-focus',
  'laptop-side-ports',
  'laptop-lid-focus',
  'laptop-keyboard-macro',
  'laptop-crane-swoop',
  'laptop-hinge-glaze',
  'laptop-dolly-reveal',
  'pendulum-glaze',
  'hero-orbit',
  'spiral-reveal',
  'figure-eight',
];

const pickRandomLaptopMotion = (
  exclude?: Exclude<CameraMotionMode, 'off'>
): Exclude<CameraMotionMode, 'off'> => {
  const pool = exclude
    ? LAPTOP_RANDOM_MOTIONS.filter((m) => m !== exclude)
    : LAPTOP_RANDOM_MOTIONS;
  return pool[Math.floor(Math.random() * pool.length)];
};

type LaptopFocusPanelId = 'front' | 'lid' | 'side' | 'three-quarter' | 'keyboard';

interface LaptopSideFocusPanelConfig {
  id: LaptopFocusPanelId;
  shortLabel: string;
  focusTitle: string;
  image: string;
  motionMode: Exclude<CameraMotionMode, 'off'>;
  preset: CameraPreset;
}

const LAPTOP_SIDE_FOCUS_PANELS: LaptopSideFocusPanelConfig[] = [
  {
    id: 'front',
    shortLabel: 'Front',
    focusTitle: 'Front Display & Bezel Focus',
    image: laptopPanelFrontImg,
    motionMode: 'laptop-front-focus',
    preset: 'front',
  },
  {
    id: 'lid',
    shortLabel: 'Back Lid',
    focusTitle: 'Brushed Rear Lid & Hinge Focus',
    image: laptopPanelLidImg,
    motionMode: 'laptop-lid-focus',
    preset: 'back',
  },
  {
    id: 'side',
    shortLabel: 'Side Ports',
    focusTitle: 'Ultra-Thin Profile & Ports Focus',
    image: laptopPanelSideImg,
    motionMode: 'laptop-side-ports',
    preset: 'side',
  },
  {
    id: 'three-quarter',
    shortLabel: '3/4 View',
    focusTitle: 'Angled 3/4 Open Showcase Focus',
    image: laptopPanelThreeQuarterImg,
    motionMode: 'laptop-three-quarter',
    preset: 'hero',
  },
  {
    id: 'keyboard',
    shortLabel: 'Keyboard',
    focusTitle: 'Keyboard Deck & Trackpad Focus',
    image: laptopPanelKeyboardImg,
    motionMode: 'laptop-keyboard-macro',
    preset: 'hero',
  },
];

const resolveLaptopPanelForMotion = (
  mode: CameraMotionMode
): LaptopFocusPanelId => {
  switch (mode) {
    case 'laptop-lid-focus':
      return 'lid';
    case 'laptop-side-ports':
    case 'laptop-hinge-glaze':
      return 'side';
    case 'laptop-three-quarter':
    case 'laptop-crane-swoop':
    case 'laptop-dolly-reveal':
    case 'hero-orbit':
    case 'spiral-reveal':
      return 'three-quarter';
    case 'laptop-keyboard-macro':
    case 'figure-eight':
      return 'keyboard';
    default:
      return 'front';
  }
};

const SIDE_PRESET_TO_ANIMATED_MOTION: Record<
  'back' | 'hero' | 'side' | 'front',
  Exclude<CameraMotionMode, 'off'>
> = {
  back: 'laptop-lid-focus',
  hero: 'laptop-three-quarter',
  side: 'laptop-side-ports',
  front: 'laptop-front-focus',
};

const pickRandomShowroomMotionIndex = (excludeIdx?: number): number => {
  const len = SHOWROOM_CINEMATIC_MOTIONS.length;
  if (len <= 1) return 0;
  let next = Math.floor(Math.random() * len);
  if (excludeIdx !== undefined && next === excludeIdx) {
    next = (next + 1 + Math.floor(Math.random() * (len - 1))) % len;
  }
  return next;
};

type ShowroomDetailTab =
  | 'Similar Products'
  | 'Overview'
  | 'Specifications'
  | 'Features'
  | 'Reviews'
  | 'Seller Info';

interface Screen1ScanViewProps {
  product: PhoneProduct;
  allProducts?: PhoneProduct[];
  isFavorite: boolean;
  favoritesMap?: Record<string, boolean>;
  onToggleFavorite: () => void;
  onToggleProductFavorite?: (id: string, name: string) => void;
  onOpenFullscreen3D: (startAr?: boolean) => void;
  onOpenCatalog: () => void;
  onSelectProduct?: (product: PhoneProduct) => void;
  onOpenSellerProfile?: () => void;
  onOpenMarketplace?: () => void;
  onPrefetchMarketplace?: () => void;
  isPortraitFullApp?: boolean;
  onTogglePortraitFullApp?: () => void;
  paused?: boolean;
  entranceState?: 'hidden' | 'entering' | 'settled';
  deferCanvasMount?: boolean;
}

interface CarOrientationDummyIconProps {
  kind: 'back' | 'hero' | 'side' | 'front';
  isSedan: boolean;
  active: boolean;
}

const CarOrientationDummyIcon: React.FC<CarOrientationDummyIconProps> = ({
  kind,
  isSedan,
  active,
}) => {
  const stroke = active ? '#e0f2fe' : '#94a3b8';
  const accent = active ? '#38bdf8' : '#64748b';
  const lightGlow = active ? '#fde68a' : '#cbd5e1';

  if (kind === 'back') {
    return (
      <svg viewBox="0 0 64 38" className="w-11 h-7" fill="none" aria-hidden="true">
        {/* Rear wheels */}
        <rect x="9" y="25" width="7" height="7" rx="1.8" stroke={stroke} strokeWidth="1.5" />
        <rect x="48" y="25" width="7" height="7" rx="1.8" stroke={stroke} strokeWidth="1.5" />
        {/* Side mirrors */}
        <path d="M9 13.5 L12.5 14" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M55 13.5 L51.5 14" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        {/* Cabin & rear body stick silhouette */}
        <path
          d={
            isSedan
              ? 'M12 18 L17.5 8.5 C19 6.5 22 6 32 6 C42 6 45 6.5 46.5 8.5 L52 18 L54 25.5 C54 27.5 52.5 28.5 50 28.5 L14 28.5 C11.5 28.5 10 27.5 10 25.5 Z'
              : 'M11.5 17.5 L16 7 C17.5 5.2 21 4.8 32 4.8 C43 4.8 46.5 5.2 48 7 L52.5 17.5 L54 25.5 C54 27.5 52.5 28.5 50 28.5 L14 28.5 C11.5 28.5 10 27.5 10 25.5 Z'
          }
          stroke={stroke}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Rear windshield */}
        <path d="M17.5 14 L20 8.5 L44 8.5 L46.5 14 Z" stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
        {/* Taillights */}
        <rect x="13" y="18.2" width="10" height="3.2" rx="1" stroke="#fb7185" strokeWidth="1.4" />
        <rect x="41" y="18.2" width="10" height="3.2" rx="1" stroke="#fb7185" strokeWidth="1.4" />
        {/* Plate recess & dual exhausts */}
        <rect x="27.5" y="19" width="9" height="3.6" rx="0.8" stroke={accent} strokeWidth="1.1" />
        <circle cx="17.5" cy="26.5" r="1.3" stroke={stroke} strokeWidth="1.2" />
        <circle cx="46.5" cy="26.5" r="1.3" stroke={stroke} strokeWidth="1.2" />
      </svg>
    );
  }

  if (kind === 'side') {
    return (
      <svg viewBox="0 0 72 38" className="w-12 h-7" fill="none" aria-hidden="true">
        {/* Ground baseline */}
        <line x1="6" y1="31.5" x2="66" y2="31.5" stroke={accent} strokeWidth="1" strokeOpacity="0.45" />
        {/* Body silhouette */}
        <path
          d={
            isSedan
              ? 'M8 25 L8.5 19.5 C9.5 16.5 15 15.5 22 15 L30.5 8.5 C34.5 7.5 43.5 7.5 48.5 9 L57 15.2 L62.5 16.2 C64.5 16.8 65 19 64.5 24.5 L61 25.5 M25 25.5 L47 25.5 M12.5 25.5 L9.5 25.5'
              : 'M8 25 L8.5 19.5 C9.5 16.2 15 15.2 21.5 14.8 L29.5 7.5 C34 6.8 50 6.8 56 8 L61.5 15.2 L64 16.8 C65 18 65 21 64.5 24.5 L61 25.5 M25 25.5 L47 25.5 M12.5 25.5 L9.5 25.5'
          }
          stroke={stroke}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Side window line */}
        <path
          d={
            isSedan
              ? 'M26 15 L32 10.2 L46.5 10.2 L53 15 Z'
              : 'M25.5 14.5 L31 9.5 L53.5 9.5 L57.5 14.5 Z'
          }
          stroke={accent}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <line x1="39.5" y1="9.8" x2="39.5" y2="14.8" stroke={accent} strokeWidth="1.2" />
        {/* Front & Rear wheels */}
        <circle cx="19" cy="25.5" r="5" stroke={stroke} strokeWidth="1.6" />
        <circle cx="19" cy="25.5" r="1.7" stroke={accent} strokeWidth="1.2" />
        <circle cx="53.5" cy="25.5" r="5" stroke={stroke} strokeWidth="1.6" />
        <circle cx="53.5" cy="25.5" r="1.7" stroke={accent} strokeWidth="1.2" />
      </svg>
    );
  }

  if (kind === 'front') {
    return (
      <svg viewBox="0 0 64 38" className="w-11 h-7" fill="none" aria-hidden="true">
        {/* Front tires */}
        <rect x="9" y="25" width="7" height="7" rx="1.8" stroke={stroke} strokeWidth="1.5" />
        <rect x="48" y="25" width="7" height="7" rx="1.8" stroke={stroke} strokeWidth="1.5" />
        {/* Side mirrors */}
        <path d="M8.5 13.5 L12.5 14.2" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M55.5 13.5 L51.5 14.2" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        {/* Roof + Hood + Bumper */}
        <path
          d={
            isSedan
              ? 'M12 17 L17.5 8.5 C19.5 6.8 23 6.2 32 6.2 C41 6.2 44.5 6.8 46.5 8.5 L52 17 L54 25 C54 27 52.5 28.2 50 28.2 L14 28.2 C11.5 28.2 10 27 10 25 Z'
              : 'M11.5 16.5 L16.5 6.8 C18.5 5.2 22 4.8 32 4.8 C42 4.8 45.5 5.2 47.5 6.8 L52.5 16.5 L54 25 C54 27 52.5 28.2 50 28.2 L14 28.2 C11.5 28.2 10 27 10 25 Z'
          }
          stroke={stroke}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Windshield */}
        <path d="M17.5 14.5 L20.5 8.5 L43.5 8.5 L46.5 14.5 Z" stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
        {/* Headlights */}
        <path d="M13 18.5 L19.5 19 L18.5 21.5 L12.5 21 Z" stroke={lightGlow} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M51 18.5 L44.5 19 L45.5 21.5 L51.5 21 Z" stroke={lightGlow} strokeWidth="1.4" strokeLinejoin="round" />
        {/* Front Grille */}
        <path d="M24.5 18.5 L39.5 18.5 L38 23.8 L26 23.8 Z" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
        <line x1="25.5" y1="21.1" x2="38.5" y2="21.1" stroke={accent} strokeWidth="1.1" />
      </svg>
    );
  }

  // 'hero' -> 3/4 angled perspective stick car dummy
  return (
    <svg viewBox="0 0 68 38" className="w-12 h-7" fill="none" aria-hidden="true">
      {/* Ground line */}
      <line x1="7" y1="31.5" x2="61" y2="31.5" stroke={accent} strokeWidth="1" strokeOpacity="0.45" />
      {/* 3/4 car silhouette angled toward bottom-left */}
      <path
        d={
          isSedan
            ? 'M10 24.5 L11 18 C12.5 15.5 19 14.5 26 14 L34 8.2 C38 7.4 47 7.5 52 9.5 L57.5 14.8 C59.5 16 60 19 59.5 23 L56.5 24.5 M27 25.5 L44.5 25.5 M14.5 25.5 L11 24.5'
            : 'M10 24.5 L11 18 C12.5 15.2 19 14.2 25.5 13.8 L33 7.2 C38 6.5 50 6.8 55 8.5 L58.5 14.8 C60 16.2 60 19.5 59.5 23 L56.5 24.5 M27 25.5 L44.5 25.5 M14.5 25.5 L11 24.5'
        }
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Angled Windshield + Side Glass */}
      <path d="M27.5 14.5 L34.5 9.2 L43 9.2 L38 14.8 Z" stroke={accent} strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M40 14.8 L44.8 9.6 L52.5 10.6 L55.5 15 Z" stroke={accent} strokeWidth="1.1" strokeLinejoin="round" />
      {/* Front 3/4 grille & corner headlight */}
      <path d="M12.5 19.5 L19 20 L18.5 22.8 L12.5 22.5 Z" stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
      <line x1="21" y1="19" x2="25.5" y2="18.2" stroke={lightGlow} strokeWidth="1.6" strokeLinecap="round" />
      {/* Front-side & rear-side angled wheels */}
      <ellipse cx="21" cy="25.8" rx="4.2" ry="4.8" stroke={stroke} strokeWidth="1.6" />
      <circle cx="21" cy="25.8" r="1.4" stroke={accent} strokeWidth="1.1" />
      <ellipse cx="50" cy="24.2" rx="3.5" ry="4.3" stroke={stroke} strokeWidth="1.5" />
      <circle cx="50" cy="24.2" r="1.1" stroke={accent} strokeWidth="1.1" />
    </svg>
  );
};

export const Screen1ScanView: React.FC<Screen1ScanViewProps> = React.memo(({
  product,
  allProducts = [],
  isFavorite,
  favoritesMap = {},
  onToggleFavorite,
  onToggleProductFavorite,
  onOpenFullscreen3D,
  onOpenCatalog,
  onSelectProduct,
  onOpenSellerProfile,
  onOpenMarketplace,
  onPrefetchMarketplace,
  isPortraitFullApp = false,
  onTogglePortraitFullApp,
  paused = false,
  entranceState = 'settled',
  deferCanvasMount = false,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const stage3DHostRef = useRef<HTMLDivElement | null>(null);
  const detailTabsRef = useRef<HTMLElement | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [autoRotate, setAutoRotate] = useState(false);
  const [arActive, setArActive] = useState(false);
  const [showNotice, setShowNotice] = useState(false);
  const [faultInspectMode, setFaultInspectMode] = useState(false);
  const [showRefurbSheet, setShowRefurbSheet] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<ShowroomDetailTab>('Similar Products');
  const [selectedSellerCategoryTab, setSelectedSellerCategoryTab] = useState<string>('');
  const [copiedShowroomId, setCopiedShowroomId] = useState<string | null>(null);
  const [showroomNow, setShowroomNow] = useState<number>(() => Date.now());
  const [motionIndex, setMotionIndex] = useState<number>(() => pickRandomShowroomMotionIndex());
  const [laptopRandomMotion, setLaptopRandomMotion] = useState<Exclude<CameraMotionMode, 'off'>>(
    () => pickRandomLaptopMotion()
  );
  const [focusedLaptopPanelId, setFocusedLaptopPanelId] = useState<LaptopFocusPanelId | null>(null);
  const [focusedSideKind, setFocusedSideKind] = useState<'back' | 'hero' | 'side' | 'front' | null>(null);
  const [mediaDownloadBusy, setMediaDownloadBusy] = useState(false);
  const [mediaDownloadProgress, setMediaDownloadProgress] = useState<MediaDownloadProgress | null>(null);
  const [isMotionPausedByUser, setIsMotionPausedByUser] = useState<boolean>(false);
  const [laptopShopEnv, setLaptopShopEnv] = useState<LaptopShopEnvironmentId>('luxury-boutique');
  const [selectedLaptopVariantIdx, setSelectedLaptopVariantIdx] = useState<number>(0);
  const [isLaptop3DTouchActive, setIsLaptop3DTouchActive] = useState<boolean>(false);
  const [carShopEnv, setCarShopEnv] = useState<CarShopEnvironmentId>('kampala-bond');
  const isPointerDownRef = useRef<boolean>(false);
  const isLaptopCanvasHeldRef = useRef<boolean>(false);
  const focusedLaptopPanelIdRef = useRef<LaptopFocusPanelId | null>(null);
  const focusedSideKindRef = useRef<'back' | 'hero' | 'side' | 'front' | null>(null);
  const resumeMotionTimerRef = useRef<number | null>(null);
  const laptopOverlayReturnTimerRef = useRef<number | null>(null);
  const lastStagePointerRef = useRef<{ x: number; y: number } | null>(null);

  focusedLaptopPanelIdRef.current = focusedLaptopPanelId;
  focusedSideKindRef.current = focusedSideKind;

  const clearLaptopOverlayTimer = () => {
    if (laptopOverlayReturnTimerRef.current !== null) {
      window.clearTimeout(laptopOverlayReturnTimerRef.current);
      laptopOverlayReturnTimerRef.current = null;
    }
  };

  const handleLaptop3DTouchStart = () => {
    clearLaptopOverlayTimer();
    isLaptopCanvasHeldRef.current = true;
    setIsLaptop3DTouchActive(true);
  };

  const handleLaptop3DTouchEnd = () => {
    if (!isLaptopCanvasHeldRef.current) return;
    isLaptopCanvasHeldRef.current = false;
    clearLaptopOverlayTimer();
    laptopOverlayReturnTimerRef.current = window.setTimeout(() => {
      laptopOverlayReturnTimerRef.current = null;
      if (!isLaptopCanvasHeldRef.current) {
        setIsLaptop3DTouchActive(false);
      }
    }, 1000);
  };

  const clearResumeTimer = () => {
    if (resumeMotionTimerRef.current !== null) {
      window.clearTimeout(resumeMotionTimerRef.current);
      resumeMotionTimerRef.current = null;
    }
  };

  const scheduleMotionResume = (delayMs = 1700, advanceNext = true) => {
    clearResumeTimer();
    resumeMotionTimerRef.current = window.setTimeout(() => {
      resumeMotionTimerRef.current = null;
      if (isPointerDownRef.current) return;
      if (advanceNext) {
        if (!focusedSideKindRef.current) {
          setMotionIndex((prev) => pickRandomShowroomMotionIndex(prev));
        }
        if (!focusedLaptopPanelIdRef.current) {
          setLaptopRandomMotion((prev) => pickRandomLaptopMotion(prev));
        }
      }
      setIsMotionPausedByUser(false);
    }, delayMs);
  };

  const pauseMotionOnTouchOrMove = (isHoldingPointer: boolean, resumeDelayMs = 1700) => {
    clearResumeTimer();
    if (isHoldingPointer) {
      isPointerDownRef.current = true;
    }
    setIsMotionPausedByUser(true);
    if (!isHoldingPointer) {
      scheduleMotionResume(resumeDelayMs, false);
    }
  };

  const releaseTouchAndScheduleResume = (resumeDelayMs = 1700) => {
    isPointerDownRef.current = false;
    scheduleMotionResume(resumeDelayMs, true);
  };

  const iosAnimClass =
    entranceState === 'hidden'
      ? 'ios-spring-hidden'
      : entranceState === 'entering'
      ? 'ios-spring-enter'
      : '';

  const iosVarStyle = (
    x: string,
    y: string,
    s = '0.86',
    delayMs = 0
  ): React.CSSProperties | undefined =>
    entranceState === 'settled'
      ? undefined
      : ({
          '--ios-x': x,
          '--ios-y': y,
          '--ios-s': s,
          '--ios-d': `${delayMs}ms`,
        } as React.CSSProperties);

  const isCar = isCarProduct(product);
  const isLaptop = isLaptopProduct(product);
  const isIphone = product.cameraLayout === 'iphone-11';
  const isTecno = product.cameraLayout === 'tecno-camon20';

  useEffect(() => {
    setFaultInspectMode(false);
    setShowRefurbSheet(false);
    setActiveDetailTab('Similar Products');
    setSelectedSellerCategoryTab('');
    setSelectedLaptopVariantIdx(0);
    setFocusedLaptopPanelId(null);
    setFocusedSideKind(null);
    setMediaDownloadBusy(false);
    setMediaDownloadProgress(null);
    setLaptopRandomMotion((prev) => pickRandomLaptopMotion(prev));
    clearResumeTimer();
    clearLaptopOverlayTimer();
    isPointerDownRef.current = false;
    isLaptopCanvasHeldRef.current = false;
    setIsLaptop3DTouchActive(false);
    setMotionIndex((prev) => pickRandomShowroomMotionIndex(prev));
    setIsMotionPausedByUser(false);
  }, [product.id]);

  // Global release safety net so releasing finger/pointer outside the stage always resumes smoothly
  useEffect(() => {
    const handleGlobalRelease = () => {
      if (isPointerDownRef.current) {
        releaseTouchAndScheduleResume(1700);
      }
      if (isLaptopCanvasHeldRef.current) {
        handleLaptop3DTouchEnd();
      }
    };
    window.addEventListener('pointerup', handleGlobalRelease, { passive: true });
    window.addEventListener('pointercancel', handleGlobalRelease, { passive: true });
    window.addEventListener('touchend', handleGlobalRelease, { passive: true });
    window.addEventListener('touchcancel', handleGlobalRelease, { passive: true });
    return () => {
      window.removeEventListener('pointerup', handleGlobalRelease);
      window.removeEventListener('pointercancel', handleGlobalRelease);
      window.removeEventListener('touchend', handleGlobalRelease);
      window.removeEventListener('touchcancel', handleGlobalRelease);
      clearResumeTimer();
      clearLaptopOverlayTimer();
    };
  }, []);

  // Continuously cycle randomly through varied cinematic 3D camera motion animations while untouched.
  useEffect(() => {
    if (paused || deferCanvasMount || isMotionPausedByUser) return;
    if (isLaptop) {
      if (focusedLaptopPanelId) return;
      const randomCycleTimer = window.setInterval(() => {
        setLaptopRandomMotion((prev) => pickRandomLaptopMotion(prev));
      }, 4400);
      return () => window.clearInterval(randomCycleTimer);
    }
    if (focusedSideKind) return;
    const cycleTimer = window.setInterval(() => {
      setMotionIndex((prev) => pickRandomShowroomMotionIndex(prev));
    }, 5200);
    return () => window.clearInterval(cycleTimer);
  }, [paused, deferCanvasMount, isMotionPausedByUser, isLaptop, focusedLaptopPanelId, focusedSideKind]);

  const focusedLaptopPanel = focusedLaptopPanelId
    ? LAPTOP_SIDE_FOCUS_PANELS.find((p) => p.id === focusedLaptopPanelId) ?? null
    : null;

  const effectiveCameraMotion: CameraMotionMode =
    paused || isMotionPausedByUser
      ? 'off'
      : isLaptop
      ? focusedLaptopPanel
        ? focusedLaptopPanel.motionMode
        : laptopRandomMotion
      : focusedSideKind
      ? SIDE_PRESET_TO_ANIMATED_MOTION[focusedSideKind]
      : SHOWROOM_CINEMATIC_MOTIONS[motionIndex % SHOWROOM_CINEMATIC_MOTIONS.length];

  const activeLaptopPanelId: LaptopFocusPanelId =
    focusedLaptopPanelId ?? resolveLaptopPanelForMotion(laptopRandomMotion);

  const currentCategory = resolveShowroomProductCategory(product);

  const [hubSyncVersion, setHubSyncVersion] = useState(0);
  useEffect(() => {
    const onShowroomsUpdated = () => setHubSyncVersion((v) => v + 1);
    window.addEventListener(SHOWROOMS_UPDATED_EVENT, onShowroomsUpdated);
    window.addEventListener('storage', onShowroomsUpdated);
    return () => {
      window.removeEventListener(SHOWROOMS_UPDATED_EVENT, onShowroomsUpdated);
      window.removeEventListener('storage', onShowroomsUpdated);
    };
  }, []);

  // Rich same-category similar catalog: native 3D Showroom peers + matching beho Marketplace items
  const similarShowroomProducts = useMemo<PhoneProduct[]>(() => {
    const activeNameKey = product.name.toLowerCase();
    const seenKeys = new Set<string>([product.id, activeNameKey]);

    const nativePeers = allProducts.filter((item) => {
      if (item.id === product.id) return false;
      const itemCat = resolveShowroomProductCategory(item);
      if (itemCat !== currentCategory) return false;
      seenKeys.add(item.id);
      seenKeys.add(item.name.toLowerCase());
      return true;
    });

    const marketPeers: PhoneProduct[] = [];

    if (currentCategory === 'Cars') {
      const vehicles = getAllVehicles();
      for (const v of vehicles) {
        const key = v.title.toLowerCase();
        if (seenKeys.has(v.id) || seenKeys.has(key)) continue;
        seenKeys.add(v.id);
        seenKeys.add(key);
        const origPrice = Math.round(v.priceRaw * 1.09);
        marketPeers.push({
          id: `sr-${v.id}`,
          name: v.title,
          brand: v.brand,
          category: 'Cars',
          condition: v.year && Number(v.year) >= 2024 ? 'Brand New' : 'Used · Grade A',
          healthPercent: v.year && Number(v.year) >= 2024 ? 100 : 92,
          refurbishedStatus:
            v.year && Number(v.year) >= 2024 ? 'Brand New Sealed' : 'Original Used (Unopened)',
          refurbishedParts: ['beho Uganda 150-Point Mechanical & Logbook Verified'],
          faults: [],
          imageUrl: v.image,
          storage: v.mileage || v.year || '2024',
          ram: v.trim || v.fuel || v.category,
          priceUgx: v.priceRaw,
          originalPriceUgx: origPrice,
          discountPercent: 8,
          chassisColor: v.colors?.[0]?.hex || '#4b5563',
          backColor: '#1f2937',
          accentColor: '#38bdf8',
          hasSPen: false,
          cameraLayout: 'car',
          processor: v.keyMetrics?.engineCapacity
            ? `${v.keyMetrics.engineCapacity} · ${v.transmission || 'Auto'}`
            : v.transmission || 'Automatic AWD',
          display: `${v.category} · ${v.seats || '5 Seats'}`,
          battery: v.fuel || 'Petrol / Hybrid',
          cameraSpec: v.keyMetrics?.maxPower
            ? `${v.keyMetrics.maxPower} · ${v.drivetrain || 'AWD'}`
            : '360° Surround Parking & Safety Suite',
          mileageKm: v.mileage || `${v.year || '2024'} Model`,
          sellerName: v.seller?.name,
          sellerLocation: v.seller?.location,
          sellerPhone: v.seller?.phone,
          rating: v.rating,
          reviewsCount: String(v.reviewsCount),
          scanAssets: {
            glbFileName: 'toyota-harrier-2018.glb',
            glbUrl:
              v.category === 'Sedan' || v.category === 'Sports'
                ? '/assets/models/mercedes-c300-2019.glb'
                : '/assets/models/toyota-harrier-2018.glb',
            heroPhotoUrl: v.image,
          },
        });
      }
    } else {
      const targetCats =
        currentCategory === 'Laptops'
          ? ['Laptops', 'Tablets', 'Gaming']
          : ['Smartphones', 'Tablets', 'Audio', 'Wearables'];

      const sortedElectronics = [...ELECTRONIC_PRODUCTS].sort((a, b) => {
        const aExact =
          (currentCategory === 'Laptops' && a.category === 'Laptops') ||
          (currentCategory === 'Phones' && a.category === 'Smartphones')
            ? 1
            : 0;
        const bExact =
          (currentCategory === 'Laptops' && b.category === 'Laptops') ||
          (currentCategory === 'Phones' && b.category === 'Smartphones')
            ? 1
            : 0;
        return bExact - aExact;
      });

      for (const ep of sortedElectronics) {
        if (!targetCats.includes(ep.category)) continue;
        const key = ep.title.toLowerCase();
        if (seenKeys.has(ep.id) || seenKeys.has(key)) continue;
        // Avoid duplicating S24 Ultra already in native Showroom
        if (key.includes('s24 ultra') && activeNameKey.includes('s24 ultra')) continue;
        seenKeys.add(ep.id);
        seenKeys.add(key);

        const origNumeric =
          parseInt((ep.originalPrice || '').replace(/[^0-9]/g, ''), 10) ||
          Math.round(ep.priceRaw * 1.12);
        const discount =
          origNumeric > ep.priceRaw
            ? Math.max(5, Math.round(((origNumeric - ep.priceRaw) / origNumeric) * 100))
            : 10;
        const specParts = (ep.specs || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const isEpLaptop = ep.category === 'Laptops';

        marketPeers.push({
          id: `sr-${ep.id}`,
          name: ep.title,
          brand: ep.brand,
          category: isEpLaptop ? 'Laptops' : 'Phones',
          condition: 'Brand New',
          healthPercent: 100,
          refurbishedStatus: 'Brand New Sealed',
          refurbishedParts: [ep.warranty || 'Official Factory Sealed Warranty'],
          faults: [],
          imageUrl: ep.image,
          storage: specParts[1] || (isEpLaptop ? '512GB SSD' : '256GB'),
          ram: specParts[2] || (isEpLaptop ? '16GB RAM' : ep.category),
          priceUgx: ep.priceRaw,
          originalPriceUgx: origNumeric,
          discountPercent: discount,
          chassisColor: ep.brand === 'Apple' ? '#9ca3af' : '#334155',
          backColor: '#1e293b',
          accentColor: '#38bdf8',
          hasSPen: ep.title.toLowerCase().includes('ultra'),
          cameraLayout: isEpLaptop
            ? 'laptop'
            : ep.brand === 'Apple'
            ? 'iphone-11'
            : ep.brand === 'Samsung'
            ? 's24-ultra'
            : 'pro-triple',
          processor: specParts[0] || `${ep.brand} Flagship Chipset`,
          display: specParts[3] || (isEpLaptop ? '14" High-Res Anti-Glare' : 'AMOLED 120Hz Display'),
          battery: isEpLaptop ? 'All-Day USB-C PD Battery' : 'All-Day Fast Charge Battery',
          cameraSpec: specParts[4] || ep.specs || 'Pro Optics & Sensors',
          sellerName: `${ep.brand} Flagship Hub UG`,
          sellerLocation: 'Kampala Road, Kampala',
          sellerPhone: SELLER_INFO.phone,
          rating: ep.rating,
          reviewsCount: ep.reviewsCount,
          scanAssets: { heroPhotoUrl: ep.image },
        });
      }
    }

    return [...nativePeers, ...marketPeers].slice(0, 10);
  }, [allProducts, product.id, product.name, currentCategory]);

  // Pin top 2 Premium listings with translucent pink-glass card surface & full SellerCardTrustMeta
  const orderedSimilarShowroom = useMemo(
    () =>
      orderWithPinnedPremium(
        similarShowroomProducts,
        (item) => item.id,
        (item) => ({
          location: item.sellerLocation || SELLER_INFO.address,
          sellerName: item.sellerName || SELLER_INFO.name,
        }),
        2
      ),
    [similarShowroomProducts]
  );

  const activeSellerName = product.sellerName || SELLER_INFO.name;
  const activeSellerLocation = product.sellerLocation || SELLER_INFO.address;
  const activeSellerPhone = product.sellerPhone || SELLER_INFO.phone;
  const activeRating = product.rating ?? 4.9;
  const activeReviewsCount = product.reviewsCount || '348';

  // Normalize any showroom category label into consistent tabs (Cars, Phones, Laptops, etc.)
  const normalizeShowroomCategoryType = (
    rawCategory?: string,
    cameraLayout?: PhoneProduct['cameraLayout'],
    titleHint?: string,
    brandHint?: string
  ): string => {
    return resolveShowroomProductCategory(
      {
        category: rawCategory,
        cameraLayout,
        name: titleHint,
        brand: brandHint,
      },
      rawCategory
    );
  };

  // Same-seller active showrooms: combine live hub showrooms + seller's active 3D inventory
  const { sameSellerSimilarShowrooms, sameSellerCategoryTabs } = useMemo(() => {
    type SellerShowroomEntry = {
      card: PrivateShowroomItem;
      typeKey: string;
      linkedProduct?: PhoneProduct;
    };

    const nowTs = Date.now();
    const seenProductIds = new Set<string>([product.id]);
    const seenTitles = new Set<string>([product.name.trim().toLowerCase()]);
    const entries: SellerShowroomEntry[] = [];

    // 1. Live active showrooms persisted in Showroom Hub belonging to the same seller account
    try {
      const hubState = loadShowroomHubState();
      for (const sr of hubState.showrooms) {
        const isActiveSr = sr.timerPaused || sr.expiresAt > nowTs;
        if (!isActiveSr) continue;
        if (!isSameSellerAccountName(sr.seller.name, activeSellerName)) continue;
        if (sr.linkedProductId && seenProductIds.has(sr.linkedProductId)) continue;
        const titleKey = sr.title.trim().toLowerCase();
        if (seenTitles.has(titleKey)) continue;

        const linkedProduct = sr.linkedProductId
          ? allProducts.find((p) => p.id === sr.linkedProductId)
          : undefined;
        const typeKey = normalizeShowroomCategoryType(
          linkedProduct?.category || sr.category,
          linkedProduct?.cameraLayout,
          linkedProduct?.name || sr.title,
          linkedProduct?.brand
        );

        if (sr.linkedProductId) seenProductIds.add(sr.linkedProductId);
        seenTitles.add(titleKey);
        entries.push({ card: sr, typeKey, linkedProduct });
      }
    } catch {
      // Ignore storage read errors
    }

    // 2. Seller's other active 3D showroom units from allProducts (same seller account)
    const sellerDigits = activeSellerPhone.replace(/\D/g, '') || '256700412890';
    for (const p of allProducts) {
      if (seenProductIds.has(p.id)) continue;
      const pSeller = p.sellerName || SELLER_INFO.name;
      if (!isSameSellerAccountName(pSeller, activeSellerName)) continue;

      const titleKey = p.name.trim().toLowerCase();
      if (seenTitles.has(titleKey)) continue;

      const typeKey = normalizeShowroomCategoryType(p.category, p.cameraLayout, p.name, p.brand);
      const displayCategory =
        typeKey === 'Laptops'
          ? 'Laptops & Pro Gear'
          : typeKey === 'Cars'
          ? 'Luxury Automotive'
          : typeKey === 'Phones'
          ? 'Smartphones'
          : typeKey;
      const subtitle =
        typeKey === 'Cars'
          ? `${p.mileageKm || p.storage} · ${p.ram} · Full 360° Walkaround & Cabin View`
          : `${p.storage} · ${p.ram} · Full 360° Chassis, Ports & Live OS Inspection`;

      const card: PrivateShowroomItem = {
        id: `seller-active-${p.id}`,
        linkedProductId: p.id,
        title: p.name,
        subtitle,
        category: displayCategory,
        priceLabel: formatUgx(p.priceUgx),
        imageUrl:
          p.scanAssets?.heroPhotoUrl ||
          p.imageUrl ||
          p.scanAssets?.frontTextureUrl ||
          '',
        shareUrl: `https://beho.app/3d/${p.id}`,
        addedAt: nowTs - 6 * 60 * 1000,
        expiresAt: nowTs + TWENTY_FOUR_HOURS_MS,
        timerPaused: true,
        pausedRemainingMs: TWENTY_FOUR_HOURS_MS,
        seller: {
          name: pSeller,
          handle: pSeller.toLowerCase().includes('optitech') ? '@optitech' : `@${pSeller.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          location: p.sellerLocation || activeSellerLocation,
          phone: p.sellerPhone || activeSellerPhone,
          whatsappDigits: (p.sellerPhone || sellerDigits).replace(/\D/g, '') || '256700412890',
          rating: p.rating ?? 4.8,
          reviewCount: 418,
          yearsOnRukora: 5,
          verified: true,
          avatar: shopAvatarImg,
        },
        inspectionHighlights: [p.processor, p.display, p.battery],
      };

      seenProductIds.add(p.id);
      seenTitles.add(titleKey);
      entries.push({ card, typeKey, linkedProduct: p });
    }

    const currentTypeKey = normalizeShowroomCategoryType(
      currentCategory,
      product.cameraLayout
    );

    const similarEntries = entries.filter((e) => e.typeKey === currentTypeKey);
    const otherMap = new Map<string, SellerShowroomEntry[]>();

    for (const entry of entries) {
      if (entry.typeKey === currentTypeKey) continue;
      const list = otherMap.get(entry.typeKey) || [];
      list.push(entry);
      otherMap.set(entry.typeKey, list);
    }

    // Order other showroom types: Cars first, then Phones, then Laptops, then any custom categories
    const preferredOrder = ['Cars', 'Phones', 'Laptops'];
    const sortedOtherTabs = Array.from(otherMap.entries())
      .sort(([catA], [catB]) => {
        const idxA = preferredOrder.indexOf(catA);
        const idxB = preferredOrder.indexOf(catB);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return catA.localeCompare(catB);
      })
      .map(([typeKey, items]) => ({ typeKey, items }));

    return {
      sameSellerSimilarShowrooms: similarEntries,
      sameSellerCategoryTabs: sortedOtherTabs,
    };
  }, [
    allProducts,
    product.id,
    product.name,
    product.cameraLayout,
    currentCategory,
    activeSellerName,
    activeSellerLocation,
    activeSellerPhone,
    hubSyncVersion,
  ]);

  const activeSellerTabKey = useMemo(() => {
    if (sameSellerCategoryTabs.length === 0) return '';
    if (
      selectedSellerCategoryTab &&
      sameSellerCategoryTabs.some((t) => t.typeKey === selectedSellerCategoryTab)
    ) {
      return selectedSellerCategoryTab;
    }
    return sameSellerCategoryTabs[0].typeKey;
  }, [sameSellerCategoryTabs, selectedSellerCategoryTab]);

  const activeSellerTabItems = useMemo(() => {
    const matched = sameSellerCategoryTabs.find((t) => t.typeKey === activeSellerTabKey);
    return matched ? matched.items : [];
  }, [sameSellerCategoryTabs, activeSellerTabKey]);

  // Only tick countdown if any displayed showroom has an active running timer
  const hasRunningShowroomTimer = useMemo(() => {
    const allCards = [
      ...sameSellerSimilarShowrooms.map((e) => e.card),
      ...sameSellerCategoryTabs.flatMap((t) => t.items.map((e) => e.card)),
    ];
    return allCards.some((c) => !c.timerPaused);
  }, [sameSellerSimilarShowrooms, sameSellerCategoryTabs]);

  useEffect(() => {
    if (!hasRunningShowroomTimer || paused) return;
    const timer = window.setInterval(() => setShowroomNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [hasRunningShowroomTimer, paused]);

  const handleOpenShowroomCard = (card: PrivateShowroomItem, linked?: PhoneProduct) => {
    const existing =
      linked ||
      (card.linkedProductId
        ? allProducts.find((p) => p.id === card.linkedProductId)
        : undefined);
    const parsedPrice = parseInt(card.priceLabel.replace(/[^0-9]/g, ''), 10) || 4500000;
    const target =
      existing ||
      normalizeShowroomProduct(
        {
          id: card.linkedProductId || card.id,
          name: card.title,
          brand: card.title.split(' ')[0] || 'OptiTech',
          category: card.category,
          condition: 'Used · Grade A',
          imageUrl: card.imageUrl,
          storage: card.subtitle.split('·')[0]?.trim() || '58,000 km',
          ram: card.subtitle.split('·')[1]?.trim() || 'Auto',
          priceUgx: parsedPrice,
          originalPriceUgx: Math.round(parsedPrice * 1.08),
          discountPercent: 8,
          chassisColor: '#5e646e',
          backColor: '#1f2937',
          accentColor: '#38bdf8',
          hasSPen: false,
          cameraLayout: 's24-ultra',
          processor: card.inspectionHighlights[0] || 'Verified Showroom Unit',
          display: card.inspectionHighlights[1] || '360° Interactive View',
          battery: card.inspectionHighlights[2] || 'Verified Condition',
          cameraSpec: '360° Inspection Suite',
          sellerName: card.seller.name,
          sellerLocation: card.seller.location,
          sellerPhone: card.seller.phone,
          rating: card.seller.rating,
          reviewsCount: String(card.seller.reviewCount),
        },
        {
          name: card.seller.name,
          location: card.seller.location,
          phone: card.seller.phone,
        }
      );

    if (target && onSelectProduct) {
      onSelectProduct(target);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCopyShowroomCardLink = (card: PrivateShowroomItem) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        void navigator.clipboard.writeText(card.shareUrl);
      }
    } catch {
      // Ignore clipboard permission errors
    }
    setCopiedShowroomId(card.id);
    window.setTimeout(() => {
      setCopiedShowroomId((prev) => (prev === card.id ? null : prev));
    }, 2000);
  };

  const healthPercent = product.healthPercent ?? (product.condition === 'Brand New' ? 100 : 85);
  const refurbishedStatus =
    product.refurbishedStatus ?? (product.condition === 'Brand New' ? 'Brand New Sealed' : 'Refurbished');
  const refurbishedParts = product.refurbishedParts ?? ['Factory Verified Components'];
  const productFaults = product.faults ?? [];
  const isRefurbished = refurbishedStatus === 'Refurbished';
  const healthBarColor =
    healthPercent >= 90
      ? 'bg-emerald-500 dark:bg-emerald-400'
      : healthPercent >= 80
      ? 'bg-sky-500 dark:bg-sky-400'
      : 'bg-amber-500 dark:bg-amber-400';
  const healthTextColor =
    healthPercent >= 90
      ? 'text-emerald-700 dark:text-emerald-300'
      : healthPercent >= 80
      ? 'text-sky-700 dark:text-sky-300'
      : 'text-amber-700 dark:text-amber-300';

  const thumbViews: Array<{ id: CameraPreset; label: string; kind: 'back' | 'hero' | 'side' | 'front' }> = isCar
    ? [
        { id: 'back', label: 'Rear & Trunk', kind: 'back' },
        { id: 'hero', label: '3/4 Used View', kind: 'hero' },
        { id: 'side', label: 'Side Profile', kind: 'side' },
        { id: 'front', label: 'Front Grille', kind: 'front' },
      ]
    : isLaptop
    ? [
        { id: 'back', label: 'Outer Lid', kind: 'back' },
        { id: 'hero', label: '3D Desk', kind: 'hero' },
        { id: 'side', label: 'Ports Side', kind: 'side' },
        { id: 'front', label: 'Windows 11', kind: 'front' },
      ]
    : [
        { id: 'back', label: 'Rear Finish', kind: 'back' },
        { id: 'hero', label: '3D Hero', kind: 'hero' },
        { id: 'side', label: 'Side Rail', kind: 'side' },
        { id: 'front', label: 'Lock Screen', kind: 'front' },
      ];

  const heroPreviewStyle: React.CSSProperties = isIphone
    ? {
        background: 'linear-gradient(155deg, #06120d 0%, #2d4c3b 52%, #08120d 100%)',
      }
    : isTecno
    ? {
        background: 'linear-gradient(155deg, #060b16 0%, #0e2c4f 52%, #04070e 100%)',
      }
    : {
        backgroundImage:
          "url('/assets/aistudio/samsung_s24_ultra_wallpaper_pattern_no_264_b_by_rix_wn_dic289z-fullview_3e8050ca.jpg')",
      };

  // Laptop luxury showcase derived metadata (strictly from active product & OptiTech store)
  const laptopNameLines = useMemo(() => {
    const words = product.name.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 3) {
      return {
        top: words.slice(0, 2).join(' '),
        gold: words.slice(2).join(' '),
      };
    }
    if (words.length === 2) {
      return { top: words[0], gold: words[1] };
    }
    return { top: product.brand || 'OptiTech', gold: product.name };
  }, [product.name, product.brand]);

  const laptopVariants = useMemo(() => {
    const ramNumMatch = product.ram.match(/\d+/);
    const baseRamNum = ramNumMatch ? parseInt(ramNumMatch[0], 10) : 16;
    const baseRamLabel = `${baseRamNum}GB`;
    const baseStorageClean = product.storage.replace(/SSD|NVMe/gi, '').trim() || '512GB';
    const basePrice = product.priceUgx;
    const proRam = baseRamNum <= 8 ? '16GB' : baseRamNum <= 16 ? '32GB' : '64GB';
    const proStorage = /1\s*TB/i.test(product.storage) ? '2TB' : '1TB';
    const maxRam = baseRamNum <= 8 ? '32GB' : '64GB';
    const maxStorage = /1\s*TB/i.test(product.storage) ? '2TB' : '2TB';
    const roundTenK = (val: number) => Math.round(val / 10000) * 10000;

    return [
      {
        id: 'base',
        title: `${baseRamLabel} RAM · ${baseStorageClean} SSD`,
        subtitle: product.condition || 'Verified Showroom Unit',
        badge: 'Current Unit',
        ramShort: baseRamLabel,
        storageShort: baseStorageClean,
        priceUgx: basePrice,
      },
      {
        id: 'pro',
        title: `${proRam} RAM · ${proStorage} NVMe`,
        subtitle: 'Upgraded Productivity Tier',
        badge: 'Most Popular',
        ramShort: proRam,
        storageShort: proStorage,
        priceUgx: roundTenK(basePrice * 1.16),
      },
      {
        id: 'max',
        title: `${maxRam} RAM · ${maxStorage} NVMe`,
        subtitle: 'Executive Studio Configuration',
        badge: 'Pro Max',
        ramShort: maxRam,
        storageShort: maxStorage,
        priceUgx: roundTenK(basePrice * 1.32),
      },
    ];
  }, [product.ram, product.storage, product.priceUgx, product.condition]);

  const activeLaptopVariant = laptopVariants[selectedLaptopVariantIdx] ?? laptopVariants[0];

  const laptopCpuLines = useMemo(() => {
    const raw = (product.processor || 'Intel Core i7').replace(/,/g, ' ').trim();
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 3) {
      return {
        line1: parts.slice(0, 2).join(' '),
        line2: parts.slice(2, 4).join(' '),
      };
    }
    return {
      line1: parts[0] || 'Core™',
      line2: parts[1] || 'Processor',
    };
  }, [product.processor]);

  const laptopDisplayLines = useMemo(() => {
    const raw = (product.display || '15.6" FHD IPS').trim();
    const inchMatch = raw.match(/\d+(\.\d+)?["”]/);
    const panelMatch = raw.match(/(WUXGA|OLED|Retina|QHD|4K|FHD\+|FHD|IPS|HD)/i);
    if (inchMatch) {
      return {
        line1: `${inchMatch[0]} ${panelMatch ? panelMatch[1].toUpperCase() : 'FHD'}`,
        line2: 'Display',
      };
    }
    const tokens = raw.split(/\s+/).filter(Boolean);
    return {
      line1: tokens.slice(0, 2).join(' ') || '15.6" FHD',
      line2: 'Display',
    };
  }, [product.display]);

  const optiTechShortTitle = useMemo(() => {
    if (/optitech/i.test(activeSellerName)) return 'OptiTech';
    return activeSellerName.split(' ').slice(0, 2).join(' ');
  }, [activeSellerName]);

  const optiTechHandle = useMemo(() => {
    if (/optitech/i.test(activeSellerName)) return '@optitech';
    const slug = activeSellerName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14);
    return `@${slug || 'optitech'}`;
  }, [activeSellerName]);

  const optiTechShortLocation = useMemo(() => {
    const firstPart = activeSellerLocation.split(',')[0]?.trim() || 'Kampala Rd';
    return `${firstPart} · Verified Store`;
  }, [activeSellerLocation]);

  const handleJumpToFullSpecs = () => {
    setActiveDetailTab('Specifications');
    window.setTimeout(() => {
      detailTabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const laptopHeroPhoto =
    product.scanAssets?.heroPhotoUrl ||
    product.imageUrl ||
    product.scanAssets?.frontTextureUrl;

  const handleDownloadShowroomMedia = async () => {
    if (mediaDownloadBusy) return;
    clearResumeTimer();
    isPointerDownRef.current = false;
    setAutoRotate(false);
    setIsMotionPausedByUser(false);
    setMediaDownloadBusy(true);
    setMediaDownloadProgress({
      phase: 'photos',
      percent: 5,
      detail: 'Preparing watermarked photos…',
    });

    try {
      const photosToExport: DownloadableMediaPhoto[] = [];

      if (isLaptop) {
        if (laptopHeroPhoto) {
          photosToExport.push({ url: laptopHeroPhoto, label: 'Hero Showcase' });
        }
        LAPTOP_SIDE_FOCUS_PANELS.forEach((p) => {
          photosToExport.push({ url: p.image, label: p.shortLabel });
        });
      } else {
        const candidates: Array<{ url?: string; label: string }> = [
          { url: product.scanAssets?.heroPhotoUrl || product.imageUrl, label: 'Hero View' },
          {
            url:
              product.craftedUI?.lockscreenScreenshotUrl ||
              product.scanAssets?.frontTextureUrl,
            label: isCar ? 'Front Grille' : 'Front Display',
          },
          {
            url: product.scanAssets?.backTextureUrl,
            label: isCar ? 'Rear View' : 'Rear Finish',
          },
          {
            url: product.scanAssets?.sideTextureUrl,
            label: isCar ? 'Side Profile' : 'Side Rail',
          },
        ];
        candidates.forEach((c) => {
          if (c.url) photosToExport.push({ url: c.url, label: c.label });
        });
      }

      const liveCanvas =
        (stage3DHostRef.current?.querySelector('canvas') as HTMLCanvasElement | null) || null;

      const sellerAboutSummary = `${
        product.condition || 'Verified Unit'
      } · 12-Month Store Warranty · ${SELLER_INFO.hours} · Certified 3D Showroom Inspection`;

      await downloadShowroomMediaBundle({
        photos: photosToExport,
        live3DCanvas: liveCanvas,
        videoDurationMs: 5600,
        meta: {
          sellerName: activeSellerName,
          sellerHandle: optiTechHandle,
          sellerAbout: sellerAboutSummary,
          sellerLocation: activeSellerLocation,
          sellerPhone: activeSellerPhone,
          sellerRating: activeRating.toFixed(1),
          verified: true,
          productTitle: product.name,
          productPrice: isLaptop
            ? formatUgx(activeLaptopVariant.priceUgx)
            : formatUgx(product.priceUgx),
          sourceLabel: 'beho 3D SHOWROOM',
        },
        onProgress: (prog) => setMediaDownloadProgress(prog),
      });

      window.setTimeout(() => {
        setMediaDownloadProgress(null);
      }, 4200);
    } catch {
      setMediaDownloadProgress({
        phase: 'error',
        percent: 0,
        detail: 'Could not complete download — tap to retry',
      });
      window.setTimeout(() => setMediaDownloadProgress(null), 3500);
    } finally {
      setMediaDownloadBusy(false);
    }
  };

  return (
    <div
      className={`flex flex-col h-full pt-1 pb-2.5 relative select-none overflow-hidden ${
        isLaptop
          ? 'dark bg-[#050608] text-white px-3.5'
          : 'px-4 text-slate-900 dark:text-white'
      }`}
    >
      {/* Top Bar: Midnight Obsidian OptiTech Summary for Laptops, standard beho bar for Phones/Cars */}
      {isLaptop ? (
        <div
          style={iosVarStyle('0px', '-34px', '0.92', 0)}
          className={`flex items-center justify-between gap-1.5 mb-2 pt-0.5 relative z-20 shrink-0 ${iosAnimClass}`}
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onOpenCatalog}
              title="Browse OptiTech catalog"
              className="w-7 h-7 rounded-full border border-white/12 bg-white/[0.05] hover:bg-white/[0.12] flex items-center justify-center text-white/90 shrink-0 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {onOpenMarketplace && (
              <button
                type="button"
                onClick={onOpenMarketplace}
                onPointerEnter={onPrefetchMarketplace}
                onFocus={onPrefetchMarketplace}
                title="Open Marketplace"
                aria-label="Open Marketplace"
                className="w-7 h-7 rounded-full flex items-center justify-center bg-[#f2cf72]/12 border border-[#f2cf72]/40 text-[#f2cf72] hover:bg-[#f2cf72]/22 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <Store className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenSellerProfile?.()}
              className="flex items-center gap-2 min-w-0 text-left group cursor-pointer"
              title={`View ${activeSellerName} store profile`}
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#28200f] via-[#15120a] to-[#0a0907] border border-[#f2cf72]/50 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(242,207,114,0.22)]">
                <Laptop className="w-4 h-4 text-[#f2cf72]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-[13.5px] font-extrabold tracking-tight text-white group-hover:text-[#f2cf72] transition-colors truncate">
                    {optiTechShortTitle}
                  </span>
                  <BadgeCheck className="w-3.5 h-3.5 text-[#f2cf72] fill-[#f2cf72]/20 shrink-0" />
                  <span className="text-[10px] font-semibold text-[#f2cf72]/85 truncate">
                    {optiTechHandle}
                  </span>
                </div>
                <p className="text-[9.5px] text-white/65 truncate mt-0.5 leading-none">
                  {optiTechShortLocation}
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1 mr-9 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveDetailTab('Reviews');
                window.setTimeout(() => {
                  detailTabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 40);
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[#f2cf72]/55 bg-[#100e09]/95 text-[10px] font-bold text-white shadow-[0_0_14px_rgba(242,207,114,0.16)] hover:border-[#f2cf72] transition-colors cursor-pointer whitespace-nowrap"
              title="View verified customer reviews"
            >
              <Star className="w-3 h-3 text-[#f2cf72] fill-[#f2cf72] shrink-0" />
              <span className="tabular-nums">{activeRating.toFixed(1)}</span>
              <span className="text-white/70 font-medium text-[9px] tabular-nums">
                ({activeReviewsCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowNotice((v) => !v)}
              title="Condition & Price Alerts"
              className="w-7 h-7 rounded-full border border-white/12 bg-white/[0.05] hover:bg-white/[0.12] flex items-center justify-center text-white/85 transition-colors relative cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          style={iosVarStyle('0px', '-34px', '0.92', 0)}
          className={`flex items-center justify-between mb-2 relative z-20 shrink-0 ${iosAnimClass}`}
        >
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenCatalog}
              title="Browse OptiTech catalog"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-slate-200/75 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {onOpenMarketplace && (
              <button
                type="button"
                onClick={onOpenMarketplace}
                onPointerEnter={onPrefetchMarketplace}
                onFocus={onPrefetchMarketplace}
                title="Open Marketplace"
                aria-label="Open Marketplace"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-amber-100/90 border border-amber-400/70 text-amber-800 hover:bg-amber-200/90 dark:bg-amber-400/15 dark:border-amber-300/40 dark:text-amber-300 dark:hover:bg-amber-400/25 dark:hover:text-amber-200 active:scale-95 transition-all shadow-[0_2px_10px_rgba(217,119,6,0.18)] dark:shadow-[0_2px_10px_rgba(245,158,11,0.22)]"
              >
                <Store className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenSellerProfile?.()}
            title={`View ${activeSellerName} store profile, WhatsApp & map`}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-slate-200/70 dark:hover:bg-white/10 active:scale-[0.98] transition-all cursor-pointer group min-w-0"
          >
            <OptiSpaceLogo className="w-5 h-5 shrink-0" />
            <span className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-sky-300 truncate max-w-[165px]">
              {activeSellerName}
            </span>
            <BadgeCheck className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setShowNotice((v) => !v)}
            title="Condition & Price Alerts"
            className="w-8 h-8 mr-9 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-slate-200/75 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/10 transition-colors relative"
          >
            <Bell className="w-[18px] h-[18px]" />
          </button>
        </div>
      )}

      {/* Optional Notification / Condition Popover */}
      {showNotice && (
        <div
          className={`absolute top-11 right-4 left-4 z-30 rounded-2xl border p-3 text-xs shadow-2xl space-y-1.5 backdrop-blur-md ${
            isLaptop
              ? 'bg-[#0e1015]/96 border-[#f2cf72]/40 text-white'
              : 'bg-white/96 dark:bg-[#0e1428]/95 border-indigo-200 dark:border-indigo-400/35'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`font-semibold ${
                isLaptop ? 'text-[#f2cf72]' : 'text-indigo-700 dark:text-sky-300'
              }`}
            >
              {product.wearNotes ? 'Inspection & Condition Report' : 'Price Drop Alert'}
            </span>
            <button
              type="button"
              onClick={() => setShowNotice(false)}
              className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white text-[11px]"
            >
              Close
            </button>
          </div>
          {product.wearNotes ? (
            <ul className="space-y-1 text-[11px] text-amber-800 dark:text-amber-200/95">
              {product.wearNotes.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-700 dark:text-slate-200 leading-snug">
              {product.name} is {product.discountPercent}% off today with verified 12-month store warranty.
            </p>
          )}
        </div>
      )}

      {/* Scrollable Body: 3D Showroom Hero + Interactive Sections + Bottom Detail Tabs */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-3 space-y-0"
      >
        {isLaptop ? (
          <>
            {/* ================================================================= */}
            {/* MIDNIGHT OBSIDIAN & CHAMPAGNE GOLD LAPTOP SHOWROOM (LIVE 3D HERO) */}
            {/* ================================================================= */}
            <div className="relative h-[312px] sm:h-[336px] -mx-3.5 overflow-hidden border-y border-[#f2cf72]/22 bg-[#06070a] shrink-0">
              {/* Live Interactive 3D Laptop + Ugandan Shop Environment + Active Camera Motions */}
              <div
                ref={stage3DHostRef}
                style={iosVarStyle('0px', '14px', '0.92', 55)}
                onPointerDown={handleLaptop3DTouchStart}
                onTouchStart={handleLaptop3DTouchStart}
                onPointerUp={handleLaptop3DTouchEnd}
                onPointerCancel={handleLaptop3DTouchEnd}
                onTouchEnd={handleLaptop3DTouchEnd}
                onTouchCancel={handleLaptop3DTouchEnd}
                className={`w-full h-full ${iosAnimClass}`}
              >
                {!deferCanvasMount && (
                  <Suspense fallback={null}>
                    <Phone3DCanvas
                      product={product}
                      cameraPreset={cameraPreset}
                      cameraMotion={effectiveCameraMotion}
                      onUserInteract={() => {
                        pauseMotionOnTouchOrMove(true);
                        handleLaptop3DTouchStart();
                      }}
                      onOrbitDragChange={(isTouching) => {
                        if (isTouching) {
                          pauseMotionOnTouchOrMove(true);
                          handleLaptop3DTouchStart();
                        } else {
                          releaseTouchAndScheduleResume(1700);
                          handleLaptop3DTouchEnd();
                        }
                      }}
                      showSPen={false}
                      dualShowcase={false}
                      faultInspectMode={faultInspectMode}
                      faults={productFaults}
                      arMode={arActive}
                      autoRotate={autoRotate}
                      showRetailLaptopDesk={true}
                      laptopShopEnv={laptopShopEnv}
                      showCarBondEnvironment={false}
                      carShopEnv={carShopEnv}
                      interactive={true}
                      paused={paused}
                    />
                  </Suspense>
                )}
              </div>

              {/* Tight Left-Only Gradient Scrim — dims smoothly while user moves the 3D laptop */}
              <div
                className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ease-out ${
                  isLaptop3DTouchActive ? 'opacity-20' : 'opacity-100'
                }`}
                style={{
                  background:
                    'linear-gradient(90deg, rgba(5,6,8,0.88) 0%, rgba(5,6,8,0.62) 29%, rgba(5,6,8,0.16) 50%, rgba(5,6,8,0) 68%)',
                }}
              />
              <div
                className={`absolute inset-x-0 bottom-0 h-16 pointer-events-none transition-opacity duration-300 ease-out ${
                  isLaptop3DTouchActive ? 'opacity-25' : 'opacity-100'
                }`}
                style={{
                  background:
                    'linear-gradient(0deg, rgba(5,6,8,0.72) 0%, rgba(5,6,8,0) 100%)',
                }}
              />

              {/* Left-Side Artifact Typography & Gold CTA Overlay — greys out on 3D touch, returns 1s after release */}
              <div
                style={iosVarStyle('-36px', '0px', '0.94', 75)}
                className={`absolute inset-y-0 left-0 z-10 w-[58%] max-w-[238px] pl-3.5 pr-1 py-3 flex flex-col justify-between pointer-events-none transition-all duration-300 ease-out ${
                  isLaptop3DTouchActive
                    ? 'opacity-20 grayscale brightness-75'
                    : 'opacity-100 grayscale-0 brightness-100'
                } ${iosAnimClass}`}
              >
                {/* Top Compact Brand Emblem + Live UGX Price */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0d0e13]/85 border border-[#f2cf72]/45 text-[9px] font-bold text-[#f2cf72] tracking-wide backdrop-blur-sm">
                      <BadgeCheck className="w-2.5 h-2.5 text-[#f2cf72]" />
                      <span>{optiTechHandle}</span>
                    </span>
                    {product.condition && product.condition !== 'Brand New' && (
                      <button
                        type="button"
                        onClick={() => setShowNotice(true)}
                        className="pointer-events-auto inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-black/70 border border-white/15 text-[8.5px] font-semibold text-amber-200 hover:border-[#f2cf72]/50 transition-colors cursor-pointer"
                      >
                        <span>{product.condition}</span>
                      </button>
                    )}
                  </div>

                  {/* Two-Line Hero Title (Crisp White + Warm Champagne Gold) */}
                  <div>
                    <h1 className="text-[20px] sm:text-[22px] font-extrabold text-white leading-[1.06] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.92)] line-clamp-1">
                      {laptopNameLines.top}
                    </h1>
                    <div className="text-[20px] sm:text-[22px] font-extrabold text-[#f2cf72] leading-[1.08] tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] line-clamp-1">
                      {laptopNameLines.gold}
                    </div>
                  </div>

                  {/* Subtitle + Live Price */}
                  <div className="space-y-0.5">
                    <p className="text-[10.5px] font-medium text-white/90 leading-snug drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                      Premium Business Laptop
                    </p>
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-[12.5px] font-extrabold text-[#f5d57a] tabular-nums drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                        {formatUgx(activeLaptopVariant.priceUgx)}
                      </span>
                      <span className="px-1 py-[1px] rounded bg-rose-600/90 text-white text-[8.5px] font-bold tabular-nums leading-tight">
                        -{product.discountPercent}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3 Gold Check Bullets */}
                <ul className="space-y-1 my-1">
                  {[
                    `Ultra-Premium Design · ${healthPercent}%`,
                    `${laptopCpuLines.line1} ${laptopCpuLines.line2}`,
                    'All-Day Battery & Warranty',
                  ].map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-center gap-1.5 text-[10px] font-medium text-white/92 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]"
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-[#f2cf72]/20 border border-[#f2cf72]/60 flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 text-[#f2cf72] stroke-[3]" />
                      </span>
                      <span className="truncate">{bullet}</span>
                    </li>
                  ))}
                </ul>

                {/* Warm Gold Pill Primary CTA matching artifact */}
                <div className="pointer-events-auto">
                  <button
                    type="button"
                    onClick={() => onOpenFullscreen3D(arActive)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-[#f7da86] via-[#e9be56] to-[#d6a036] hover:brightness-105 active:scale-[0.97] text-[#090806] font-extrabold text-[11.5px] shadow-[0_6px_22px_rgba(242,207,114,0.44)] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Box className="w-3.5 h-3.5 stroke-[2.4]" />
                    <span>Explore in 3D</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.8]" />
                  </button>
                </div>
              </div>

              {/* Top-Right Compact Translucent Tools (Wishlist, Faults, AR, Expand, Full) */}
              <div
                style={iosVarStyle('40px', '-10px', '0.88', 90)}
                className={`absolute top-2.5 right-2.5 z-10 flex flex-col items-end gap-1.5 ${iosAnimClass}`}
              >
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFaultInspectMode((v) => !v)}
                    title="Inspect device faults & errors in Red Danger mode"
                    className={`h-8 px-2 rounded-full border backdrop-blur-md flex items-center gap-1 text-[9.5px] font-bold transition-all cursor-pointer ${
                      faultInspectMode
                        ? 'bg-red-600/95 border-red-300 text-white shadow-[0_0_18px_rgba(239,68,68,0.55)]'
                        : 'bg-black/60 border-white/18 text-white/90 hover:border-red-400/60'
                    }`}
                  >
                    <ShieldAlert
                      className={`w-3.5 h-3.5 ${
                        faultInspectMode ? 'text-white' : 'text-rose-400'
                      }`}
                    />
                    <span className="tabular-nums">{productFaults.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleFavorite}
                    aria-label="Save to wishlist"
                    className="w-8 h-8 rounded-full border border-white/18 bg-black/60 hover:bg-black/80 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isFavorite ? 'fill-rose-500 text-rose-500' : 'text-white/90'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setArActive((v) => !v)}
                    title="Toggle AR Scale Mode"
                    className={`w-8 h-8 rounded-full border backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${
                      arActive
                        ? 'bg-[#f2cf72] border-[#f2cf72] text-[#090806]'
                        : 'bg-black/55 border-white/18 text-white/90 hover:border-[#f2cf72]/55'
                    }`}
                  >
                    <Scan className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenFullscreen3D(arActive)}
                    title="Expand 3D Studio"
                    className="w-8 h-8 rounded-full border border-white/18 bg-black/55 hover:border-[#f2cf72]/55 backdrop-blur-md text-white/90 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>

                  {onTogglePortraitFullApp && (
                    <button
                      type="button"
                      onClick={onTogglePortraitFullApp}
                      title={isPortraitFullApp ? 'Exit Full Screen App' : 'Full Screen Portrait App'}
                      className={`w-8 h-8 rounded-full border backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${
                        isPortraitFullApp
                          ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                          : 'bg-black/55 border-white/18 text-white/90 hover:border-[#f2cf72]/55'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Bottom-Right Circular 360° Interactive Camera Motion Button (jumps to a random live 3D motion) */}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  clearResumeTimer();
                  isPointerDownRef.current = false;
                  setCameraPreset('hero');
                  setAutoRotate(false);
                  setFocusedLaptopPanelId(null);
                  setLaptopRandomMotion((prev) => pickRandomLaptopMotion(prev));
                  setIsMotionPausedByUser(false);
                }}
                title="Switch to a random 3D camera motion"
                className={`absolute bottom-3 right-3 z-10 w-[54px] h-[54px] rounded-full border backdrop-blur-md flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer ${
                  effectiveCameraMotion !== 'off'
                    ? 'bg-black/68 border-[#f2cf72]/75 text-white shadow-[0_0_20px_rgba(242,207,114,0.38)]'
                    : 'bg-black/65 border-white/30 text-white/90 hover:border-[#f2cf72]/60'
                }`}
              >
                <span className="text-[13px] font-extrabold leading-none tracking-tight -mb-0.5">
                  360°
                </span>
                <svg width="34" height="12" viewBox="0 0 38 14" fill="none" aria-hidden="true">
                  <path
                    d="M5 4 C1 8, 9 11, 19 11 C29 11, 37 8, 33 4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M17 8.5 L21 11 L17 13"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {/* Red-Danger Fault Diagnostic Card Overlay on 3D Stage */}
              {faultInspectMode && (
                <div
                  className={`absolute inset-x-2 bottom-2 z-20 rounded-2xl border p-2.5 shadow-2xl ${
                    productFaults.length > 0
                      ? 'bg-[#20080b]/95 border-red-500/60 text-red-50'
                      : 'bg-[#061e16]/95 border-emerald-400/55 text-emerald-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/10">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <ShieldAlert
                        className={`w-3.5 h-3.5 shrink-0 ${
                          productFaults.length > 0 ? 'text-red-400' : 'text-emerald-400'
                        }`}
                      />
                      <span>
                        {productFaults.length > 0
                          ? `Red-Danger Fault Scan · ${productFaults.length} Issues`
                          : 'Clean Diagnostic · 0 Faults Detected'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFaultInspectMode(false)}
                      aria-label="Close fault scan"
                      className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  {productFaults.length === 0 ? (
                    <p className="text-[10px] text-emerald-100/90 mt-1.5 leading-snug">
                      {product.name} passed full hardware, display, keyboard, and battery diagnostics with zero faults.
                    </p>
                  ) : (
                    <div className="mt-1.5 space-y-1 max-h-[104px] overflow-y-auto no-scrollbar">
                      {productFaults.map((f) => (
                        <div
                          key={f.id}
                          className="rounded-lg bg-red-950/65 border border-red-500/30 px-2 py-1"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-semibold text-white truncate">
                              {f.part}
                            </span>
                            <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-red-500/30 text-red-200 shrink-0">
                              {f.severity}
                            </span>
                          </div>
                          <p className="text-[9.5px] text-red-100/80 leading-snug">{f.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 5 High-End Artifact-Matched Side-Focus Camera Motion Panels */}
            <div
              className="mt-2.5 shrink-0"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
            >
              {/* Compact Active Camera Focus Bar */}
              <div className="flex items-center justify-between gap-2 mb-1.5 px-0.5">
                <span className="text-[10px] font-semibold tracking-wide text-white/75 truncate">
                  {focusedLaptopPanel
                    ? `Side Focus · ${focusedLaptopPanel.focusTitle}`
                    : `Auto Camera · ${
                        LAPTOP_SIDE_FOCUS_PANELS.find((p) => p.id === activeLaptopPanelId)
                          ?.focusTitle ?? 'Random 3D Angles'
                      }`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearResumeTimer();
                    isPointerDownRef.current = false;
                    setAutoRotate(false);
                    setCameraPreset('hero');
                    setFocusedLaptopPanelId(null);
                    setLaptopRandomMotion((prev) => pickRandomLaptopMotion(prev));
                    setIsMotionPausedByUser(false);
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-bold transition-all active:scale-95 cursor-pointer shrink-0 ${
                    focusedLaptopPanelId === null
                      ? 'bg-[#f2cf72]/16 border-[#f2cf72]/55 text-[#f6d97e]'
                      : 'bg-white/[0.05] border-white/15 text-white/80 hover:border-[#f2cf72]/50 hover:text-[#f6d97e]'
                  }`}
                >
                  <RotateCw className="w-2.5 h-2.5" />
                  <span>{focusedLaptopPanelId === null ? 'Auto Random' : 'Resume Auto'}</span>
                </button>
              </div>

              {/* 5 Obsidian Studio Panels with Luminous Champagne-Gold Active Frame */}
              <div className="grid grid-cols-5 gap-1.5">
                {LAPTOP_SIDE_FOCUS_PANELS.map((panel) => {
                  const isActive = activeLaptopPanelId === panel.id;
                  const isLocked = focusedLaptopPanelId === panel.id;
                  return (
                    <button
                      key={panel.id}
                      type="button"
                      onClick={() => {
                        clearResumeTimer();
                        isPointerDownRef.current = false;
                        setAutoRotate(false);
                        setIsMotionPausedByUser(false);
                        if (isLocked) {
                          setFocusedLaptopPanelId(null);
                          setCameraPreset('hero');
                          setLaptopRandomMotion((prev) => pickRandomLaptopMotion(prev));
                        } else {
                          setCameraPreset(panel.preset);
                          setFocusedLaptopPanelId(panel.id);
                        }
                      }}
                      title={`${panel.focusTitle} — tap to focus camera on this side`}
                      className={`group relative h-[60px] rounded-[13px] overflow-hidden bg-[#0a0b0f] transition-all duration-300 active:scale-[0.97] cursor-pointer ${
                        isActive
                          ? 'border-[1.6px] border-[#f6dc8a] ring-1 ring-[#f2cf72]/80 shadow-[0_0_18px_rgba(242,207,114,0.62),inset_0_0_10px_rgba(242,207,114,0.24)] scale-[1.02] z-10'
                          : 'border border-white/14 hover:border-[#f2cf72]/55 opacity-88 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={panel.image}
                        alt={`${product.name} — ${panel.focusTitle}`}
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {/* Ultra-subtle bottom edge shade so studio photography stays luminous and crisp */}
                      <div
                        className="absolute inset-x-0 bottom-0 h-6 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(6,7,10,0) 0%, rgba(6,7,10,0.82) 100%)',
                        }}
                      />
                      {/* Top subtle studio specular rim */}
                      <div
                        className="absolute inset-x-0 top-0 h-3 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 100%)',
                        }}
                      />
                      <span
                        className={`absolute inset-x-0.5 bottom-0.5 z-10 text-[8px] font-bold tracking-tight truncate text-center drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                          isActive ? 'text-[#f8de8c]' : 'text-white/85'
                        }`}
                      >
                        {panel.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Signature Luminous Silver-Gold Floor Reflection Hairline beneath Panels */}
              <div className="relative mt-2.5 h-[2px] w-full overflow-hidden">
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0) 4%, rgba(242,207,114,0.34) 24%, rgba(255,244,214,0.75) 50%, rgba(242,207,114,0.34) 76%, rgba(255,255,255,0) 96%)',
                  }}
                />
              </div>

              {/* Download Watermarked Photos + 3D Camera Motion Video Action Bar */}
              <button
                type="button"
                disabled={mediaDownloadBusy}
                onClick={() => void handleDownloadShowroomMedia()}
                className="mt-2.5 w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#f2cf72]/45 bg-gradient-to-r from-[#14110b] via-[#1c170d] to-[#12100b] hover:border-[#f6d97e] hover:from-[#1b160d] hover:to-[#18140c] text-white flex items-center justify-between gap-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.45)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-90"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#f2cf72]/15 border border-[#f2cf72]/45 flex items-center justify-center shrink-0 text-[#f6d97e]">
                    {mediaDownloadBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : mediaDownloadProgress?.phase === 'done' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0 text-left">
                    <div className="text-[11.5px] font-bold text-white leading-tight truncate">
                      {mediaDownloadBusy && mediaDownloadProgress
                        ? mediaDownloadProgress.detail
                        : mediaDownloadProgress?.phase === 'done'
                        ? mediaDownloadProgress.detail
                        : 'Download Photos & 3D Motion Video'}
                    </div>
                    <div className="text-[9.5px] text-[#f2cf72]/85 leading-tight truncate mt-0.5">
                      Saves to phone memory · Includes {optiTechShortTitle} verified watermark
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#f2cf72]/15 border border-[#f2cf72]/35 text-[9.5px] font-bold text-[#f6d97e] shrink-0 whitespace-nowrap">
                  <Video className="w-3 h-3" />
                  <span>{mediaDownloadBusy ? `${mediaDownloadProgress?.percent ?? 0}%` : 'Save All'}</span>
                </span>
              </button>
            </div>

            {/* Shop Environment Action Buttons (switch live 3D Ugandan shop environments & counters) */}
            <div className="mt-3 pt-2.5 border-t border-white/10 shrink-0">
              <div className="flex items-center justify-between mb-1.5 px-0.5">
                <div className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#f2cf72]" />
                  <span className="text-[11px] font-bold tracking-tight text-white">
                    Shop Environment
                  </span>
                </div>
                <span className="text-[9.5px] font-medium text-[#f2cf72]/80 truncate">
                  {LAPTOP_SHOP_ENVIRONMENTS.find((env) => env.id === laptopShopEnv)?.subtitle}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {LAPTOP_SHOP_ENVIRONMENTS.map((env) => {
                  const isSelected = laptopShopEnv === env.id;
                  return (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() => setLaptopShopEnv(env.id)}
                      className={`group relative h-[54px] rounded-xl overflow-hidden border transition-all text-left flex flex-col justify-end p-1.5 cursor-pointer ${
                        isSelected
                          ? 'border-[#f2cf72] ring-1 ring-[#f2cf72]/70 shadow-[0_6px_18px_-6px_rgba(242,207,114,0.55)]'
                          : 'border-white/14 hover:border-[#f2cf72]/50'
                      }`}
                    >
                      <img
                        src={env.thumbnailUrl}
                        alt={env.label}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div
                        className={`absolute inset-0 transition-opacity ${
                          isSelected
                            ? 'bg-gradient-to-t from-black/82 via-black/32 to-black/10'
                            : 'bg-gradient-to-t from-black/88 via-black/45 to-black/20'
                        }`}
                      />
                      {isSelected && (
                        <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#f2cf72] text-[#090806] flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                      <span
                        className={`relative z-10 text-[9px] font-bold leading-tight drop-shadow-sm truncate ${
                          isSelected ? 'text-[#f7dc8a]' : 'text-white'
                        }`}
                      >
                        {env.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4-Column Obsidian Gold Spec Cards Grid (exact artifact match) */}
            <div className="grid grid-cols-4 gap-2 mt-3 shrink-0">
              {[
                {
                  key: 'cpu',
                  icon: Cpu,
                  top: laptopCpuLines.line1,
                  bottom: laptopCpuLines.line2,
                },
                {
                  key: 'ram',
                  icon: MemoryStick,
                  top: activeLaptopVariant.ramShort,
                  bottom: 'RAM',
                },
                {
                  key: 'ssd',
                  icon: HardDrive,
                  top: activeLaptopVariant.storageShort,
                  bottom: 'SSD',
                },
                {
                  key: 'display',
                  icon: Monitor,
                  top: laptopDisplayLines.line1,
                  bottom: laptopDisplayLines.line2,
                },
              ].map((spec) => {
                const IconComp = spec.icon;
                return (
                  <button
                    key={spec.key}
                    type="button"
                    onClick={handleJumpToFullSpecs}
                    className="rounded-2xl border border-white/15 hover:border-[#f2cf72]/55 bg-gradient-to-b from-[#17181d] via-[#0e0f13] to-[#08090c] py-2.5 px-1.5 flex flex-col items-center justify-center text-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <IconComp className="w-5 h-5 text-[#f2cf72] drop-shadow-[0_0_8px_rgba(242,207,114,0.35)] shrink-0" />
                    <div className="leading-tight min-w-0 w-full">
                      <div className="text-[10.5px] font-bold text-white truncate">
                        {spec.top}
                      </div>
                      <div className="text-[10px] font-semibold text-white/75 truncate">
                        {spec.bottom}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Compact Obsidian Health % & Refurbishment Transparency Strip */}
            <div className="mt-2.5 rounded-2xl bg-[#0d0e12] border border-white/12 px-3 py-2 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Activity className="w-3.5 h-3.5 shrink-0 text-[#f2cf72]" />
                  <span className="text-[10.5px] font-bold tabular-nums text-white">
                    {healthPercent}% Verified Health
                  </span>
                  <div className="w-14 h-1.5 rounded-full bg-white/12 overflow-hidden shrink-0">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#d8a43b] to-[#f6d984]"
                      style={{ width: `${Math.max(10, Math.min(100, healthPercent))}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowRefurbSheet((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[#f2cf72]/40 bg-[#f2cf72]/10 text-[#f2cf72] hover:bg-[#f2cf72]/20 text-[9px] font-semibold transition-colors shrink-0 cursor-pointer"
                >
                  <Wrench className="w-2.5 h-2.5 shrink-0" />
                  <span>{refurbishedStatus}</span>
                </button>
              </div>

              {showRefurbSheet && (
                <div className="mt-1.5 pt-1.5 border-t border-white/10 space-y-1">
                  <div className="flex items-center justify-between text-[9.5px] font-semibold text-white/75">
                    <span>{isRefurbished ? 'Refurbished / Replaced Parts:' : 'Parts Verification:'}</span>
                    <button
                      type="button"
                      onClick={() => setShowRefurbSheet(false)}
                      className="text-[#f2cf72] hover:underline cursor-pointer"
                    >
                      Hide
                    </button>
                  </div>
                  {refurbishedParts.map((part) => (
                    <div key={part} className="text-[10px] text-white/85 leading-snug">
                      • {part}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Key Highlights Split Card (exact artifact match — real laptop photo on right) */}
            <div className="mt-3 rounded-2xl border border-[#f2cf72]/38 bg-gradient-to-r from-[#0e0f13] via-[#13141a] to-[#0a0b0e] overflow-hidden relative shadow-[0_12px_30px_-14px_rgba(0,0,0,0.85)] shrink-0">
              <div className="grid grid-cols-12 items-stretch min-h-[154px]">
                {/* Left Column: Gold Gem + Key Highlights + 3 Bullets + View Full Specs */}
                <div className="col-span-7 p-3.5 pr-1 flex flex-col justify-between relative z-10">
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Gem className="w-4 h-4 text-[#f2cf72] fill-[#f2cf72]/25 shrink-0" />
                      <h3 className="text-[14px] font-extrabold tracking-tight text-white">
                        Key Highlights
                      </h3>
                    </div>

                    <ul className="space-y-1.5">
                      {[
                        'Business-Grade Security',
                        'Verified Performance',
                        'Ultra-Light & Durable',
                      ].map((hl) => (
                        <li
                          key={hl}
                          className="flex items-center gap-1.5 text-[10.5px] font-medium text-white/90"
                        >
                          <Check className="w-3.5 h-3.5 text-[#f2cf72] stroke-[2.8] shrink-0" />
                          <span className="truncate">{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={handleJumpToFullSpecs}
                    className="mt-3 self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#f2cf72]/75 bg-[#12100b]/80 hover:bg-[#f2cf72]/15 text-[#f2cf72] text-[11px] font-bold transition-colors active:scale-[0.98] cursor-pointer"
                  >
                    <span>View Full Specs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Right Column: Real Laptop Product Photo with Smooth Left-Edge Obsidian Fade */}
                <div className="col-span-5 relative min-h-[154px] overflow-hidden">
                  {laptopHeroPhoto ? (
                    <img
                      src={laptopHeroPhoto}
                      alt={`${product.name} Key Highlights`}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1b1d24] to-[#0a0b0e] flex items-center justify-center">
                      <Laptop className="w-10 h-10 text-[#f2cf72]/50" />
                    </div>
                  )}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(90deg, #111218 0%, rgba(17,18,24,0.45) 26%, rgba(17,18,24,0) 62%)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Available Variants Section (exact artifact match — gold Crown header + selectable configs) */}
            <div className="mt-3 rounded-2xl border border-[#f2cf72]/35 bg-gradient-to-b from-[#1a150b]/90 via-[#0e0d0b] to-[#090a0d] p-3 space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-[#f2cf72] fill-[#f2cf72]/25 shrink-0" />
                  <h3 className="text-[13.5px] font-extrabold tracking-tight text-white">
                    Available Variants
                  </h3>
                </div>
                <span className="text-[9.5px] font-semibold text-[#f2cf72]/85">
                  {laptopVariants.length} configurations
                </span>
              </div>

              <div className="space-y-1.5">
                {laptopVariants.map((variant, idx) => {
                  const isActiveVariant = idx === selectedLaptopVariantIdx;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedLaptopVariantIdx(idx)}
                      className={`w-full rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                        isActiveVariant
                          ? 'bg-[#f2cf72]/14 border-[#f2cf72]/75 shadow-[0_0_16px_rgba(242,207,114,0.18)]'
                          : 'bg-white/[0.03] border-white/10 hover:border-[#f2cf72]/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[11.5px] font-bold truncate ${
                              isActiveVariant ? 'text-[#f7dc8a]' : 'text-white'
                            }`}
                          >
                            {variant.title}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold shrink-0 ${
                              isActiveVariant
                                ? 'bg-[#f2cf72] text-[#090806]'
                                : 'bg-white/10 text-white/70'
                            }`}
                          >
                            {variant.badge}
                          </span>
                        </div>
                        <p className="text-[9.5px] text-white/60 truncate mt-0.5">
                          {variant.subtitle}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div
                          className={`text-[11.5px] font-extrabold tabular-nums ${
                            isActiveVariant ? 'text-[#f2cf72]' : 'text-white/90'
                          }`}
                        >
                          {formatUgx(variant.priceUgx)}
                        </div>
                        <div className="text-[8.5px] text-white/50">UGX</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Verified Seller Badge + Condition Note + Title + Specs + Heart + Price */}
            <div
              style={iosVarStyle('-42px', '-24px', '0.92', 40)}
              className={`shrink-0 ${iosAnimClass}`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200/90 text-blue-800 dark:bg-[#1a3470]/75 dark:border-[#3b82f6]/40 text-[11px] font-semibold dark:font-medium dark:text-sky-100">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#2563eb] flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                  </span>
                  <span>Verified Seller</span>
                </div>
                {product.condition && product.condition !== 'Brand New' && (
                  <button
                    type="button"
                    onClick={() => setShowNotice(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200"
                  >
                    <AlertCircle className="w-3 h-3" />
                    <span>{product.condition}</span>
                  </button>
                )}
              </div>

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-[19px] font-bold text-slate-900 dark:text-white leading-tight truncate tracking-tight">
                    {product.name}
                  </h2>
                  <p className="text-[12.5px] text-slate-600 dark:text-slate-300/85 mt-0.5 font-medium truncate">
                    {isCar
                      ? `${product.mileageKm || product.storage} | ${product.ram}`
                      : `${product.storage} | ${product.ram}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-label="Save to wishlist"
                  style={iosVarStyle('46px', '-26px', '0.82', 55)}
                  className={`w-9 h-9 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 shadow-xs dark:shadow-none dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors mt-0.5 ${iosAnimClass}`}
                >
                  <Heart
                    className={`w-[18px] h-[18px] transition-colors ${
                      isFavorite ? 'fill-rose-500 text-rose-500' : 'text-slate-600 dark:text-slate-200'
                    }`}
                  />
                </button>
              </div>

              {/* Price Block */}
              <div className="mt-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-[19px] font-extrabold text-[#b45309] dark:text-[#f4c84a] tabular-nums tracking-tight leading-none">
                    {formatUgx(product.priceUgx)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11.5px] text-slate-500 dark:text-slate-400 line-through tabular-nums">
                      {formatUgx(product.originalPriceUgx)}
                    </span>
                    <span className="px-1.5 py-[2px] rounded-md bg-[#e11d48] text-white text-[10.5px] font-bold tabular-nums leading-none">
                      -{product.discountPercent}%
                    </span>
                  </div>
                </div>

                {/* Product Health Percentage & Refurbishment Transparency Strip */}
                <div className="mt-2 rounded-xl bg-white/95 dark:bg-white/[0.045] border border-slate-200/90 dark:border-white/[0.11] px-2.5 py-1.5 shadow-[0_4px_14px_-10px_rgba(15,23,42,0.12)] dark:shadow-none">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Activity className={`w-3.5 h-3.5 shrink-0 ${healthTextColor}`} />
                      <span className={`text-[11px] font-bold tabular-nums ${healthTextColor}`}>
                        {healthPercent}% Healthy
                      </span>
                      <div className="w-14 h-1.5 rounded-full bg-slate-200 dark:bg-white/12 overflow-hidden shrink-0">
                        <div
                          className={`h-full rounded-full ${healthBarColor}`}
                          style={{ width: `${Math.max(10, Math.min(100, healthPercent))}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowRefurbSheet((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[9.5px] font-semibold transition-colors shrink-0 ${
                        isRefurbished
                          ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/15 dark:border-amber-400/35 dark:text-amber-200 dark:hover:bg-amber-500/25'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:border-emerald-400/35 dark:text-emerald-200 dark:hover:bg-emerald-500/25'
                      }`}
                    >
                      <Wrench className="w-2.5 h-2.5 shrink-0" />
                      <span>{refurbishedStatus}</span>
                    </button>
                  </div>

                  {showRefurbSheet ? (
                    <div className="mt-1.5 pt-1.5 border-t border-slate-200/80 dark:border-white/10 space-y-1">
                      <div className="flex items-center justify-between text-[9.5px] font-semibold text-slate-700 dark:text-slate-300">
                        <span>{isRefurbished ? 'Refurbished / Replaced Parts:' : 'Parts Verification:'}</span>
                        <button
                          type="button"
                          onClick={() => setShowRefurbSheet(false)}
                          className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                          Hide
                        </button>
                      </div>
                      {refurbishedParts.map((part) => (
                        <div key={part} className="text-[10px] text-slate-600 dark:text-slate-200/90 leading-snug">
                          • {part}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowRefurbSheet(true)}
                      className="w-full text-left text-[9.5px] text-slate-600 hover:text-slate-900 dark:text-slate-300/80 dark:hover:text-white truncate mt-1 transition-colors"
                    >
                      {isRefurbished
                        ? `Parts refurbished: ${refurbishedParts[0]}${refurbishedParts.length > 1 ? ` +${refurbishedParts.length - 1} more` : ''}`
                        : refurbishedParts[0]}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive 3D Stage */}
            <div className="relative h-[240px] sm:h-[258px] my-1.5 flex flex-col justify-center shrink-0">
              {(!isCar || faultInspectMode) && (
                <div
                  className="absolute inset-x-6 inset-y-4 rounded-full pointer-events-none transition-all duration-300"
                  style={{
                    background: faultInspectMode
                      ? productFaults.length > 0
                        ? 'radial-gradient(circle at 46% 48%, rgba(239, 68, 68, 0.34) 0%, rgba(127, 29, 29, 0) 72%)'
                        : 'radial-gradient(circle at 46% 48%, rgba(16, 185, 129, 0.28) 0%, rgba(6, 78, 59, 0) 72%)'
                      : 'radial-gradient(circle at 46% 48%, rgba(79, 107, 255, 0.25) 0%, rgba(16, 22, 48, 0) 72%)',
                  }}
                />
              )}

              <div
                ref={stage3DHostRef}
                style={iosVarStyle('0px', '14px', '0.86', 65)}
                className={`w-full h-full ${
                  isCar
                    ? 'rounded-2xl overflow-hidden border border-slate-300/60 dark:border-white/12 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.55)]'
                    : ''
                } ${iosAnimClass}`}
              >
                {!deferCanvasMount && (
                  <Suspense fallback={null}>
                    <Phone3DCanvas
                      product={product}
                      cameraPreset={cameraPreset}
                      cameraMotion={effectiveCameraMotion}
                      onUserInteract={() => pauseMotionOnTouchOrMove(true)}
                      onOrbitDragChange={(isTouching) => {
                        if (isTouching) {
                          pauseMotionOnTouchOrMove(true);
                        } else {
                          releaseTouchAndScheduleResume(1700);
                        }
                      }}
                      showSPen={product.hasSPen && !faultInspectMode}
                      dualShowcase={product.id === 's24-ultra' && cameraPreset === 'hero' && !autoRotate && !faultInspectMode}
                      faultInspectMode={faultInspectMode}
                      faults={productFaults}
                      arMode={arActive}
                      autoRotate={autoRotate}
                      showRetailLaptopDesk={false}
                      laptopShopEnv={laptopShopEnv}
                      showCarBondEnvironment={isCar}
                      carShopEnv={carShopEnv}
                      interactive={true}
                      paused={paused}
                    />
                  </Suspense>
                )}
              </div>

              {/* Left Floating Red-Danger Device Faults / Errors Inspector Button */}
              <div
                style={iosVarStyle('-58px', '10px', '0.84', 90)}
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-2 ${iosAnimClass}`}
              >
                <button
                  type="button"
                  onClick={() => setFaultInspectMode((v) => !v)}
                  title="Inspect device faults & physical errors in Red Danger mode"
                  className={`w-11 py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-bold transition-all relative ${
                    faultInspectMode
                      ? 'bg-red-600/95 border-red-300 text-white shadow-[0_0_20px_rgba(239,68,68,0.55)] scale-[1.03]'
                      : 'bg-rose-50/95 border-rose-300 text-rose-700 hover:bg-rose-100 shadow-[0_4px_14px_rgba(225,29,72,0.14)] dark:bg-[#2a0b10]/90 dark:border-red-500/55 dark:text-red-200 dark:hover:bg-red-900/80 dark:hover:text-white dark:shadow-[0_4px_14px_rgba(185,28,28,0.35)]'
                  }`}
                >
                  <div className="relative">
                    <Smartphone className={`w-4 h-4 ${faultInspectMode ? 'text-white' : 'text-rose-600 dark:text-red-200'}`} />
                    <ShieldAlert className="w-2.5 h-2.5 text-red-500 dark:text-red-400 fill-white dark:fill-red-950 absolute -top-1 -right-1.5" />
                  </div>
                  <span className="leading-tight mt-0.5">Faults</span>
                  <span
                    className={`px-1.5 rounded-full text-[8.5px] tabular-nums leading-tight ${
                      productFaults.length > 0
                        ? 'bg-red-500 text-white'
                        : 'bg-emerald-500 text-white dark:bg-emerald-500/80 dark:text-slate-950'
                    }`}
                  >
                    {productFaults.length}
                  </span>
                </button>
              </div>

              {/* Red-Danger Fault Diagnostic Card Overlay on 3D Stage */}
              {faultInspectMode && (
                <div
                  className={`absolute inset-x-1 bottom-1 z-20 rounded-2xl border p-2.5 shadow-2xl ${
                    productFaults.length > 0
                      ? 'bg-[#20080b]/94 border-red-500/60 text-red-50'
                      : 'bg-[#061e16]/94 border-emerald-400/55 text-emerald-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/10">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <ShieldAlert
                        className={`w-3.5 h-3.5 shrink-0 ${
                          productFaults.length > 0 ? 'text-red-400' : 'text-emerald-400'
                        }`}
                      />
                      <span>
                        {productFaults.length > 0
                          ? `Red-Danger Fault Scan · ${productFaults.length} Issues`
                          : 'Clean Diagnostic · 0 Faults Detected'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFaultInspectMode(false)}
                      aria-label="Close fault scan"
                      className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  {productFaults.length === 0 ? (
                    <p className="text-[10px] text-emerald-100/90 mt-1.5 leading-snug">
                      {product.name} is 100% factory sealed with zero hardware, battery, or cosmetic defects.
                    </p>
                  ) : (
                    <div className="mt-1.5 space-y-1 max-h-[108px] overflow-y-auto no-scrollbar">
                      {productFaults.map((f) => (
                        <div
                          key={f.id}
                          className="rounded-lg bg-red-950/65 border border-red-500/30 px-2 py-1"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-semibold text-white truncate">
                              {f.part}
                            </span>
                            <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-red-500/30 text-red-200 shrink-0">
                              {f.severity}
                            </span>
                          </div>
                          <p className="text-[9.5px] text-red-100/80 leading-snug">{f.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Right Floating 3D / AR / Expand / Full Controls */}
              <div
                style={iosVarStyle('58px', '10px', '0.84', 90)}
                className={`absolute right-0 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-10 ${iosAnimClass}`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearResumeTimer();
                    isPointerDownRef.current = false;
                    setCameraPreset('hero');
                    setAutoRotate(false);
                    setMotionIndex((prev) => (prev + 1) % SHOWROOM_CINEMATIC_MOTIONS.length);
                    setIsMotionPausedByUser(false);
                  }}
                  title="Cycle 3D camera animation"
                  className={`w-10 py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                    effectiveCameraMotion !== 'off'
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm dark:bg-indigo-600/85 dark:border-indigo-400'
                      : 'bg-white/95 border-slate-200/90 text-slate-700 hover:bg-slate-50 shadow-[0_4px_12px_rgba(15,23,42,0.08)] dark:shadow-none dark:bg-[#0e1428]/90 dark:border-white/18 dark:text-slate-100 dark:hover:bg-slate-800/90'
                  }`}
                >
                  <Box className="w-4 h-4" />
                  <span>3D</span>
                </button>

                <button
                  type="button"
                  onClick={() => setArActive((v) => !v)}
                  className={`w-10 py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                    arActive
                      ? 'bg-sky-600 border-sky-500 text-white shadow-sm dark:bg-sky-600/85 dark:border-sky-400'
                      : 'bg-white/95 border-slate-200/90 text-slate-700 hover:bg-slate-50 shadow-[0_4px_12px_rgba(15,23,42,0.08)] dark:shadow-none dark:bg-[#0e1428]/90 dark:border-white/18 dark:text-slate-100 dark:hover:bg-slate-800/90'
                  }`}
                >
                  <Scan className="w-4 h-4" />
                  <span>AR</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenFullscreen3D(arActive)}
                  title="Expand 3D Studio"
                  className="w-10 h-10 rounded-xl border bg-white/95 border-slate-200/90 text-slate-700 hover:bg-slate-50 shadow-[0_4px_12px_rgba(15,23,42,0.08)] dark:shadow-none dark:bg-[#0e1428]/90 dark:border-white/18 dark:text-slate-100 dark:hover:bg-slate-800/90 flex items-center justify-center transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                {onTogglePortraitFullApp && (
                  <button
                    type="button"
                    onClick={onTogglePortraitFullApp}
                    title={isPortraitFullApp ? 'Exit Full Screen App' : 'Full Screen Portrait App'}
                    className={`w-10 py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                      isPortraitFullApp
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)] dark:bg-emerald-600/85 dark:border-emerald-400'
                        : 'bg-white/95 border-slate-200/90 text-slate-700 hover:bg-slate-50 shadow-[0_4px_12px_rgba(15,23,42,0.08)] dark:shadow-none dark:bg-[#0e1428]/90 dark:border-white/18 dark:text-slate-100 dark:hover:bg-slate-800/90'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Full</span>
                  </button>
                )}
              </div>

              {/* 360° Curved Arc */}
              <div
                className={`absolute bottom-1 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center ${
                  isCar
                    ? 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]'
                    : 'text-slate-600 dark:text-white'
                }`}
              >
                <span
                  className={`text-[13px] font-semibold tracking-tight -mb-2.5 ${
                    isCar
                      ? 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]'
                      : 'text-slate-700 dark:text-white drop-shadow-xs dark:drop-shadow'
                  }`}
                >
                  360°
                </span>
                <svg width="136" height="28" viewBox="0 0 136 28" fill="none" aria-hidden="true">
                  <path
                    d="M34 6 C8 10, 12 22, 68 23 C124 22, 128 10, 102 6"
                    stroke="currentColor"
                    strokeOpacity="0.82"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M99 10 L103 5.5 L96 4.5"
                    stroke="currentColor"
                    strokeOpacity="0.9"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* 4 Side-Focus Camera Motion Angle Panels (Phones & Cars) */}
            <div
              className="mt-2 mb-2 shrink-0"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
            >
              <div className="relative flex items-center gap-2">
                <div className="grid grid-cols-4 gap-2 flex-1">
                  {thumbViews.map((thumb, idx) => {
                    const active =
                      focusedSideKind === thumb.kind ||
                      (!focusedSideKind && cameraPreset === thumb.id);
                    const isLocked = focusedSideKind === thumb.kind;
                    const thumbPhoto =
                      thumb.kind === 'front'
                        ? product.craftedUI?.lockscreenScreenshotUrl ||
                          product.scanAssets?.frontTextureUrl ||
                          product.imageUrl
                        : thumb.kind === 'back'
                        ? product.scanAssets?.backTextureUrl || product.imageUrl
                        : thumb.kind === 'side'
                        ? product.scanAssets?.sideTextureUrl || product.imageUrl
                        : product.scanAssets?.heroPhotoUrl || product.imageUrl;

                    const thumbFlyOffsets = [
                      { x: '-52px', y: '50px', s: '0.8', d: 115 },
                      { x: '-20px', y: '58px', s: '0.84', d: 145 },
                      { x: '20px', y: '58px', s: '0.84', d: 145 },
                      { x: '52px', y: '50px', s: '0.8', d: 115 },
                    ][idx] ?? { x: '0px', y: '48px', s: '0.85', d: 130 };

                    return (
                      <button
                        key={thumb.id}
                        type="button"
                        onClick={() => {
                          clearResumeTimer();
                          isPointerDownRef.current = false;
                          setAutoRotate(false);
                          setIsMotionPausedByUser(false);
                          if (isLocked) {
                            setFocusedSideKind(null);
                            setCameraPreset('hero');
                            setMotionIndex((prev) => pickRandomShowroomMotionIndex(prev));
                          } else {
                            setCameraPreset(thumb.id);
                            setFocusedSideKind(thumb.kind);
                          }
                        }}
                        title={`${thumb.label} — tap for automatic camera focus motion on this side`}
                        style={iosVarStyle(
                          thumbFlyOffsets.x,
                          thumbFlyOffsets.y,
                          thumbFlyOffsets.s,
                          thumbFlyOffsets.d
                        )}
                        className={`h-14 rounded-xl border overflow-hidden flex flex-col items-center justify-end transition-all relative opti-media-stage cursor-pointer ${iosAnimClass} ${
                          active
                            ? 'border-[#3b82f6] shadow-[0_0_14px_rgba(59,130,246,0.45)] ring-1 ring-sky-400/60 scale-[1.02]'
                            : 'border-slate-300/80 hover:border-indigo-400/70 dark:border-white/15 dark:hover:border-white/30'
                        }`}
                      >
                        {isCar ? (
                          <div className="flex-1 w-full flex items-center justify-center pt-1">
                            <CarOrientationDummyIcon
                              kind={thumb.kind}
                              isSedan={isMercedesProduct(product)}
                              active={active}
                            />
                          </div>
                        ) : thumbPhoto ? (
                          <>
                            <img
                              src={thumbPhoto}
                              alt={`${product.name} - ${thumb.label}`}
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className={`opti-dark-card-img absolute inset-0 w-full h-full object-cover transition-transform duration-300 ${
                                thumb.kind === 'back'
                                  ? 'scale-110 object-left'
                                  : thumb.kind === 'side'
                                  ? 'scale-125 object-center'
                                  : thumb.kind === 'front'
                                  ? 'scale-105 object-right'
                                  : 'object-center'
                              }`}
                            />
                            <div
                              className="absolute inset-0 pointer-events-none"
                              style={{
                                background:
                                  'linear-gradient(180deg, rgba(6,10,22,0.08) 0%, rgba(6,10,22,0.82) 100%)',
                              }}
                            />
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center" style={heroPreviewStyle}>
                            <Smartphone className="w-4 h-4 text-sky-300" />
                          </div>
                        )}

                        <span
                          className={`relative z-10 w-full px-1 pb-1 text-[8.5px] font-semibold truncate text-center ${
                            isCar
                              ? active
                                ? 'text-sky-200'
                                : 'text-slate-300'
                              : 'text-white/95 drop-shadow'
                          }`}
                        >
                          {isCar
                            ? thumb.kind === 'back'
                              ? 'Rear'
                              : thumb.kind === 'hero'
                              ? '3/4 View'
                              : thumb.kind === 'side'
                              ? 'Side'
                              : 'Front'
                            : thumb.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 -mr-1" />
              </div>

              {/* Download Watermarked Photos + 3D Camera Motion Video Action Button (Phones & Cars) */}
              <button
                type="button"
                disabled={mediaDownloadBusy}
                onClick={() => void handleDownloadShowroomMedia()}
                className="mt-2 w-full min-h-[42px] px-3 py-2 rounded-xl border border-indigo-200/90 dark:border-amber-400/40 bg-white/95 dark:bg-gradient-to-r dark:from-[#12141e] dark:via-[#18150f] dark:to-[#10131c] hover:border-indigo-400 dark:hover:border-amber-300 text-slate-900 dark:text-white flex items-center justify-between gap-2 shadow-sm dark:shadow-[0_6px_16px_rgba(0,0,0,0.4)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-90"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-amber-400/15 border border-indigo-200 dark:border-amber-400/40 flex items-center justify-center shrink-0 text-indigo-600 dark:text-amber-300">
                    {mediaDownloadBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : mediaDownloadProgress?.phase === 'done' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <div className="min-w-0 text-left">
                    <div className="text-[11px] font-bold leading-tight truncate">
                      {mediaDownloadBusy && mediaDownloadProgress
                        ? mediaDownloadProgress.detail
                        : mediaDownloadProgress?.phase === 'done'
                        ? mediaDownloadProgress.detail
                        : 'Download Photos & 3D Motion Video'}
                    </div>
                    <div className="text-[9px] text-slate-500 dark:text-amber-200/80 leading-tight truncate mt-0.5">
                      Saves to phone memory · {activeSellerName} watermark
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-600/10 dark:bg-amber-400/15 border border-indigo-300/60 dark:border-amber-400/35 text-[9.5px] font-bold text-indigo-700 dark:text-amber-300 shrink-0 whitespace-nowrap">
                  <Video className="w-3 h-3" />
                  <span>{mediaDownloadBusy ? `${mediaDownloadProgress?.percent ?? 0}%` : 'Save All'}</span>
                </span>
              </button>
            </div>

            {/* Bottom Royal-Blue Primary Pill CTA */}
            <button
              type="button"
              onClick={() => onOpenFullscreen3D(arActive)}
              style={iosVarStyle('0px', '56px', '0.9', 170)}
              className={`w-full py-3 rounded-full bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[14px] font-semibold text-white shadow-[0_6px_22px_rgba(59,130,246,0.38)] dark:shadow-[0_6px_22px_rgba(59,130,246,0.45)] whitespace-nowrap shrink-0 ${iosAnimClass}`}
            >
              <Box className="w-4 h-4" />
              <span>{isCar ? 'Walkaround in 3D' : 'Explore in 3D'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Car Bond & Dealership Environment Switcher (Page 1 only — beneath Walkaround in 3D) */}
            {isCar && (
              <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-white/10 shrink-0">
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <div className="flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    <span className="text-[11px] font-bold tracking-tight text-slate-800 dark:text-slate-100">
                      Bond &amp; Showroom Environment
                    </span>
                  </div>
                  <span className="text-[9.5px] font-medium text-slate-500 dark:text-slate-400">
                    {CAR_SHOP_ENVIRONMENTS.find((env) => env.id === carShopEnv)?.subtitle}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {CAR_SHOP_ENVIRONMENTS.map((env) => {
                    const isSelected = carShopEnv === env.id;
                    return (
                      <button
                        key={env.id}
                        type="button"
                        onClick={() => setCarShopEnv(env.id)}
                        className={`group relative h-[54px] rounded-xl overflow-hidden border transition-all text-left flex flex-col justify-end p-1.5 cursor-pointer ${
                          isSelected
                            ? 'border-amber-500 ring-1 ring-amber-400/70 shadow-[0_6px_16px_-6px_rgba(217,119,6,0.55)]'
                            : 'border-slate-300/80 dark:border-white/15 hover:border-amber-400/70 dark:hover:border-white/35'
                        }`}
                      >
                        <img
                          src={env.thumbnailUrl}
                          alt={env.label}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div
                          className={`absolute inset-0 transition-opacity ${
                            isSelected
                              ? 'bg-gradient-to-t from-black/80 via-black/30 to-black/10'
                              : 'bg-gradient-to-t from-black/85 via-black/40 to-black/20'
                          }`}
                        />
                        {isSelected && (
                          <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                        <span className="relative z-10 text-[9px] font-bold leading-tight text-white drop-shadow-sm truncate">
                          {env.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

      {/* Subtle Scroll Hint */}
      <div className="flex items-center justify-center gap-1 pt-2.5 pb-1 text-[10px] text-slate-500 dark:text-slate-400/80">
        <ChevronDown className="w-3 h-3" />
        <span>Scroll for similar {currentCategory.toLowerCase()} &amp; full details</span>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* PRODUCT DETAIL TABS (Similar Products First -> Overview -> ... )   */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={detailTabsRef}
        className="pt-2.5 mt-1 border-t border-slate-200/90 dark:border-white/10 space-y-3 pb-3"
      >
        {/* Horizontal Tab Bar */}
        <div className="border-b border-slate-200/90 dark:border-white/10 -mx-1 px-1">
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
            {(
              [
                'Similar Products',
                'Overview',
                'Specifications',
                'Features',
                'Reviews',
                'Seller Info',
              ] as const
            ).map((tab) => {
              const isActive = activeDetailTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveDetailTab(tab)}
                  className={`pb-2 transition-colors relative shrink-0 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-amber-700 dark:text-amber-400 font-bold'
                      : 'hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{tab}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-amber-500 to-amber-600 dark:from-amber-400 dark:to-amber-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: SIMILAR PRODUCTS (1. Same-Seller Similar Showrooms -> 2. More from Same Seller Tabs -> 3. Product Cards) */}
        {activeDetailTab === 'Similar Products' && (
          <div className="space-y-4">
            {/* 1. OTHER EXISTING ACTIVE SHOWROOMS OF SAME SELLER FOR SIMILAR PRODUCT TYPE */}
            {sameSellerSimilarShowrooms.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                      More {currentCategory} Showrooms
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      Active {currentCategory.toLowerCase()} showrooms from {activeSellerName}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-300 tabular-nums shrink-0">
                    {sameSellerSimilarShowrooms.length} live
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {sameSellerSimilarShowrooms.map(({ card, linkedProduct }) => (
                    <ShowroomLinkCard
                      key={card.id}
                      item={card}
                      now={showroomNow}
                      compact
                      copied={copiedShowroomId === card.id}
                      onInspect={(item) => handleOpenShowroomCard(item, linkedProduct)}
                      onCopyLink={handleCopyShowroomCardLink}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 2. MORE FROM SAME SELLER — CATEGORY TAB BAR (Cars, Phones, etc.) + RESPECTIVE SHOWROOM CARDS */}
            {sameSellerCategoryTabs.length > 0 && (
              <div
                className={`space-y-2.5 ${
                  sameSellerSimilarShowrooms.length > 0
                    ? 'pt-3.5 border-t border-slate-200/90 dark:border-white/10'
                    : ''
                }`}
              >
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                      More from {activeSellerName}
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      Other active 3D showrooms available on this account
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {sameSellerCategoryTabs.reduce((sum, t) => sum + t.items.length, 0)} showrooms
                  </span>
                </div>

                {/* Seller Showroom Type Tab Bar (Cars, Phones, etc.) */}
                <div
                  role="tablist"
                  aria-label={`More showroom categories from ${activeSellerName}`}
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                >
                  {sameSellerCategoryTabs.map(({ typeKey, items }) => {
                    const isTabSelected = activeSellerTabKey === typeKey;
                    const TypeIcon =
                      typeKey === 'Cars'
                        ? Car
                        : typeKey === 'Phones'
                        ? Smartphone
                        : typeKey === 'Laptops'
                        ? Laptop
                        : Box;

                    return (
                      <button
                        key={typeKey}
                        type="button"
                        role="tab"
                        aria-selected={isTabSelected}
                        onClick={() => setSelectedSellerCategoryTab(typeKey)}
                        className={`min-h-[36px] px-3.5 rounded-xl border text-[11.5px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98] ${
                          isTabSelected
                            ? 'bg-gradient-to-r from-[#264296] to-[#1e40af] text-white border-sky-400/50 shadow-[0_6px_18px_rgba(37,99,235,0.28)]'
                            : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-200/90 dark:bg-[#09122b] dark:hover:bg-[#0f1d45] dark:text-slate-300 dark:border-white/10'
                        }`}
                      >
                        <TypeIcon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isTabSelected
                              ? 'text-sky-300'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        />
                        <span>{typeKey}</span>
                        <span
                          className={`text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                            isTabSelected
                              ? 'bg-white/15 text-sky-100'
                              : 'bg-slate-200/80 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300'
                          }`}
                        >
                          {items.length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Showroom Cards Matching Selected Category Tab */}
                <div className="grid grid-cols-2 gap-2.5">
                  {activeSellerTabItems.map(({ card, linkedProduct }) => (
                    <ShowroomLinkCard
                      key={card.id}
                      item={card}
                      now={showroomNow}
                      compact
                      copied={copiedShowroomId === card.id}
                      onInspect={(item) => handleOpenShowroomCard(item, linkedProduct)}
                      onCopyLink={handleCopyShowroomCardLink}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 3. EXISTING PRODUCT CATALOGUE CARDS (SIMILAR PRODUCTS) */}
            <div
              className={`space-y-2.5 ${
                sameSellerSimilarShowrooms.length > 0 || sameSellerCategoryTabs.length > 0
                  ? 'pt-3.5 border-t border-slate-200/90 dark:border-white/10'
                  : ''
              }`}
            >
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                    Similar {currentCategory}
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Tap any verified listing to inspect in 3D Showroom
                  </p>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {orderedSimilarShowroom.length} items
                </span>
              </div>

              {orderedSimilarShowroom.length > 0 ? (
                <div className="grid grid-cols-2 gap-2.5">
                {orderedSimilarShowroom.map(({ item, meta: sellerMeta, isPinnedPremium }) => {
                  const itemThumb =
                    item.scanAssets?.heroPhotoUrl ||
                    item.imageUrl ||
                    item.scanAssets?.frontTextureUrl;
                  const isCardFav = Boolean(favoritesMap[item.id]);
                  const cardRating = (item.rating ?? 4.8).toFixed(1);
                  const cardReviews = item.reviewsCount || '180';

                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        onSelectProduct?.(item);
                        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`group rounded-2xl p-2 transition-all duration-200 flex flex-col justify-between cursor-pointer active:scale-[0.98] ${getCatalogueCardSurfaceClasses(
                        isPinnedPremium
                      )}`}
                    >
                      {/* Clean Product Media */}
                      <div className="relative aspect-[4/3] w-full rounded-xl opti-media-stage overflow-hidden bg-stone-900 dark:bg-black/80 border border-stone-200/80 dark:border-white/5">
                        {itemThumb ? (
                          <img
                            src={itemThumb}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="opti-dark-card-img w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950">
                            {isLaptop ? (
                              <Laptop className="w-7 h-7 text-sky-300/70" />
                            ) : (
                              <Smartphone className="w-7 h-7 text-sky-300/70" />
                            )}
                          </div>
                        )}

                        <div className="absolute top-1.5 left-1.5 z-10">
                          {isPinnedPremium ? (
                            <PinnedPremiumCornerTag />
                          ) : (
                            <span className="px-1.5 py-0.5 rounded-md bg-black/78 border border-white/15 text-[8.5px] font-bold text-amber-300 tracking-wide">
                              {item.category || currentCategory}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleProductFavorite?.(item.id, item.name);
                          }}
                          aria-label="Toggle wishlist"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 hover:bg-black/95 border border-white/20 flex items-center justify-center cursor-pointer transition-transform active:scale-90"
                        >
                          <Heart
                            className={`w-3 h-3 transition-colors ${
                              isCardFav
                                ? 'fill-rose-500 text-rose-500'
                                : 'text-neutral-200 hover:text-white'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Card Title, Price, Rating & Seller Trust Provenance */}
                      <div className="mt-2 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-[11.5px] font-bold text-stone-900 dark:text-white tracking-tight line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                            {item.name}
                          </h4>
                          <div className="text-[9.5px] text-stone-500 dark:text-neutral-400 mt-0.5 truncate">
                            {isCar
                              ? `${item.mileageKm || item.storage} · ${item.ram}`
                              : `${item.storage} · ${item.ram}`}
                          </div>

                          <div className="flex items-baseline justify-between gap-1 mt-1">
                            <span
                              className={`text-[11px] font-extrabold tabular-nums truncate ${
                                isPinnedPremium
                                  ? 'text-rose-700 dark:text-rose-300'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {formatUgx(item.priceUgx)}
                            </span>
                            <div className="flex items-center gap-0.5 text-[8.5px] text-stone-500 dark:text-neutral-400 shrink-0 tabular-nums">
                              <span className="text-amber-500 dark:text-amber-400">★</span>
                              <span className="text-stone-900 dark:text-white font-semibold">
                                {cardRating}
                              </span>
                              <span>({cardReviews})</span>
                            </div>
                          </div>
                        </div>

                        <SellerCardTrustMeta
                          meta={sellerMeta}
                          isPinnedPremium={isPinnedPremium}
                          compact
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              ) : (
                <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 p-3.5 text-center text-xs text-slate-500 dark:text-slate-400">
                  No other similar {currentCategory.toLowerCase()} available right now.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: OVERVIEW */}
        {activeDetailTab === 'Overview' && (
          <div className="rounded-2xl bg-white dark:bg-[#0c1124] border border-slate-200/90 dark:border-white/12 p-3.5 space-y-3 shadow-xs dark:shadow-none">
            <div>
              <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                {product.brand} {isCar ? 'Verified Showroom Inspection' : '3D Showroom Overview'}
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {product.name} ({product.condition || 'Verified'}) inspected in our interactive 3D
                studio with {healthPercent}% verified health and {refurbishedStatus.toLowerCase()} status.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/8">
                <div className="text-[9.5px] text-slate-500 dark:text-slate-400">
                  {isCar ? 'Powertrain' : 'Processor'}
                </div>
                <div className="text-[11px] font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-1">
                  {product.processor}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/8">
                <div className="text-[9.5px] text-slate-500 dark:text-slate-400">
                  {isCar ? 'Cockpit' : 'Display'}
                </div>
                <div className="text-[11px] font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-1">
                  {product.display}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/8">
                <div className="text-[9.5px] text-slate-500 dark:text-slate-400">
                  {isCar ? 'Fuel / System' : 'Battery'}
                </div>
                <div className="text-[11px] font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-1">
                  {product.battery}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/8">
                <div className="text-[9.5px] text-slate-500 dark:text-slate-400">Health Score</div>
                <div className={`text-[11px] font-extrabold mt-0.5 tabular-nums ${healthTextColor}`}>
                  {healthPercent}% · {productFaults.length} Faults
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenFullscreen3D(arActive)}
              className="w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-neutral-950 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-neutral-950" />
              <span>Launch Fullscreen 3D Inspection</span>
            </button>
          </div>
        )}

        {/* TAB 3: SPECIFICATIONS */}
        {activeDetailTab === 'Specifications' && (
          <div className="rounded-2xl bg-white dark:bg-[#0c1124] border border-slate-200/90 dark:border-white/12 p-3.5 space-y-2 shadow-xs dark:shadow-none">
            <h4 className="text-[10.5px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
              Technical Specifications
            </h4>
            <div className="space-y-1.5 text-[11px]">
              {[
                { label: 'Brand', value: product.brand },
                { label: 'Category', value: currentCategory },
                { label: 'Condition', value: product.condition || 'Verified Grade A' },
                { label: isCar ? 'Mileage / Year' : 'Storage', value: product.mileageKm || product.storage },
                { label: isCar ? 'Trim / Drive' : 'Memory', value: product.ram },
                { label: isCar ? 'Engine' : 'Processor', value: product.processor },
                { label: isCar ? 'Interior' : 'Display', value: product.display },
                { label: isCar ? 'Powertrain' : 'Battery', value: product.battery },
                { label: isCar ? 'Safety & Cameras' : 'Camera System', value: product.cameraSpec },
                { label: 'Verification', value: refurbishedStatus },
              ].map((row) => (
                <div
                  key={row.label}
                  className="p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/6 flex items-center justify-between gap-3"
                >
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">{row.label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-right truncate">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: FEATURES */}
        {activeDetailTab === 'Features' && (
          <div className="rounded-2xl bg-white dark:bg-[#0c1124] border border-slate-200/90 dark:border-white/12 p-3.5 space-y-2.5 shadow-xs dark:shadow-none">
            <h4 className="text-[10.5px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
              Verified Showroom Highlights
            </h4>
            <div className="space-y-2">
              {[
                {
                  title: '360° Real-Time 3D Inspection',
                  desc: `Orbit every angle, zoom into ${isCar ? 'body panels & alloys' : 'ports, rails & optics'}, and toggle AR scale mode.`,
                },
                {
                  title: 'Transparent Fault Diagnostics',
                  desc:
                    productFaults.length > 0
                      ? `${productFaults.length} documented minor notes mapped directly on the 3D mesh.`
                      : 'Zero hardware or cosmetic faults recorded during showroom intake.',
                },
                {
                  title: isCar ? 'Interactive Cabin & Trim Preview' : 'Live Device OS & Customizer',
                  desc: isCar
                    ? 'Test wraps, alloy rims, bumper kits, and inspect interior gauges before visiting.'
                    : 'Swipe to test the live interface and preview protective cases & accessories in 3D.',
                },
                {
                  title: 'Kampala Verified Warranty',
                  desc: SELLER_INFO.warranty,
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/6 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11.5px] font-bold text-slate-900 dark:text-white">
                      {feat.title}
                    </div>
                    <div className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                      {feat.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: REVIEWS */}
        {activeDetailTab === 'Reviews' && (
          <div className="rounded-2xl bg-white dark:bg-[#0c1124] border border-slate-200/90 dark:border-white/12 p-3.5 space-y-3 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-white/10">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Verified Uganda Buyer Reviews
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {activeReviewsCount} authenticated inspections
                </p>
              </div>
              <div className="text-base font-black text-amber-700 dark:text-amber-400 tabular-nums">
                {activeRating.toFixed(1)} / 5.0
              </div>
            </div>

            <div className="space-y-2">
              {[
                {
                  author: 'Ronald Ssemakula · Kampala',
                  date: '4 days ago',
                  rating: 5,
                  text: `Inspected the ${product.name} in 3D first before walking into Kampala Road — condition and health score matched 100%.`,
                },
                {
                  author: 'Brenda Namukasa · Kololo',
                  date: '2 weeks ago',
                  rating: 5,
                  text: 'Loved seeing the exact refurbishment and fault transparency upfront. Smooth escrow handoff and authentic warranty.',
                },
              ].map((rev) => (
                <div
                  key={rev.author}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/6 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {rev.author}
                    </span>
                    <span className="text-[9.5px] text-slate-400 shrink-0">{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5 mb-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-2.5 h-2.5 ${
                          i < rev.rating
                            ? 'fill-amber-500 text-amber-500'
                            : 'fill-slate-300 text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{rev.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: SELLER INFO */}
        {activeDetailTab === 'Seller Info' && (
          <div className="rounded-2xl bg-gradient-to-br from-white via-[#f8faff] to-[#eef3fc] dark:from-[#101730] dark:via-[#0c1124] dark:to-[#080c1a] border border-slate-200/90 dark:border-white/14 p-3.5 space-y-3 shadow-sm dark:shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-br from-amber-400 via-indigo-400 to-sky-300 shrink-0">
                <img
                  src={shopAvatarImg}
                  alt={activeSellerName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover bg-slate-100 dark:bg-[#111827]"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <h4 className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                    {activeSellerName}
                  </h4>
                  <BadgeCheck className="w-4 h-4 text-[#2563eb] dark:text-[#3b82f6] fill-[#2563eb] dark:fill-[#3b82f6] stroke-white shrink-0" />
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  <Star className="w-3 h-3 text-amber-500 dark:text-[#f4c84a] fill-amber-500 dark:fill-[#f4c84a] shrink-0" />
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                    {SELLER_INFO.rating}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    ({SELLER_INFO.reviewCount})
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  <MapPin className="w-3 h-3 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{activeSellerLocation}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
              <div className="p-2 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/8 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-semibold text-slate-900 dark:text-white truncate tabular-nums">
                  {activeSellerPhone}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/8 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="font-semibold text-emerald-700 dark:text-emerald-300 truncate">
                  Open Today
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-600 dark:text-slate-300/85 pt-2 border-t border-slate-200/80 dark:border-white/10">
              <span className="flex items-center gap-1 truncate">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{SELLER_INFO.trustLabel}</span>
              </span>
              <span className="text-amber-700 dark:text-amber-400 font-semibold shrink-0">
                Verified Hub
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenSellerProfile?.()}
              className="w-full py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-slate-100 dark:text-slate-950 active:scale-[0.98] transition-all text-[12px] font-bold flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
            >
              <span>Visit Seller Profile &amp; Live Map</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
      </div>
    </div>
  );
});
