import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  RotateCw,
  Scan,
  ShoppingCart,
  Download,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Orbit,
  Compass,
  Focus,
  Infinity as InfinityIcon,
  Hand,
  Film,
  Ban,
  Check,
  Gift,
  Sparkles,
  Smartphone,
  Laptop,
  Car,
  ShieldCheck,
  MapPin,
  Phone,
  MessageCircle,
  LayoutGrid,
  Cpu,
  BatteryCharging,
  Gauge,
  ExternalLink,
  Plug,
  PlugZap,
  Headphones,
  ShieldAlert,
  Wrench,
  BadgeCheck,
  Star,
  Share2,
  Heart,
  Map,
  Navigation,
  Eye,
  EyeOff,
  TrendingUp,
  Sun,
  Layers,
  Aperture,
  Palette,
  Clock,
  CheckCircle2,
  Store,
} from 'lucide-react';
import { Phone3DCanvas, CameraPreset, CameraMotionMode } from './Phone3DCanvas';
import {
  STUDIO_BACKGROUNDS,
  StudioBackgroundId,
  getStudioBackground,
} from './studioBackgrounds';
import { CarAccessoriesState, PhoneChargerStyle } from './Showroom3DAssets';
import {
  ACCESSORIES,
  AccessoryItem,
  CAR_UPGRADES,
  CASE_COLOR_SWATCHES,
  ColorSwatch,
  LAPTOP_ACCESSORIES,
  LAPTOP_COLOR_SWATCHES,
  PhoneProduct,
  SELLER_AUDIO_AIRPODS,
  SELLER_INFO,
  SELLER_LAPTOP_ADAPTERS,
  SELLER_PHONE_ADAPTERS,
  SellerAddonItem,
  formatUgx,
} from '../data/catalog';
import { AndroidAppId } from './OneUIPhoneOS';
import { loadGlbFromIndexedDB } from '../utils/glbScannerPipeline';
import { triggerDetentTick, triggerPageSwitchFeedback } from '../utils/tactileFeedback';
import {
  CHARGER_STUDIO_IMAGE,
  LuxuryMiniCatalogCard,
  resolveAccessoryVisual,
  resolveSellerAddonVisual,
} from './LuxuryMiniCatalogCard';
import { InteractiveShopMap } from './InteractiveShopMap';
import { useAppTheme } from '../utils/theme';
import shopCoverImg from '../assets/images/shop_cover_boutique_1796536643086.jpg';
import shopAvatarImg from '../assets/images/shop_avatar_storefront_1796536643502.jpg';

export interface Explore3DStudioProps {
  product: PhoneProduct;
  initialAr?: boolean;
  initialStage?: number;
  initialFaultInspect?: boolean;
  onClose: () => void;
  onAddPhoneToCart: () => void;
  onAddItemsToCart?: (
    items: Array<{ id: string; name: string; priceUgx: number; subtitle?: string }>
  ) => void;
  onOpenFullOS?: (initialApp?: AndroidAppId) => void;
  onOpenDirections?: () => void;
  onOpenCatalog?: () => void;
  onContactAction?: (channel: 'call' | 'whatsapp' | 'share') => void;
}

const CAR_SWATCHES: ColorSwatch[] = [
  { id: 'none', label: 'Factory Paint', hex: 'transparent', isNone: true, pattern: 'none', accessoryId: 'car-obsidian-wrap' },
  { id: 'black', label: 'Obsidian Satin', hex: '#1d222c', pattern: 'matte', accessoryId: 'car-obsidian-wrap' },
  { id: 'blue', label: 'Cobalt Wrap', hex: '#1e3a8a', pattern: 'silicone', accessoryId: 'car-ceramic-cobalt' },
  { id: 'emerald', label: 'Emerald Metallic', hex: '#064e3b', pattern: 'matte', accessoryId: 'car-obsidian-wrap' },
  { id: 'silver', label: 'Pearl Silver', hex: '#cbd5e1', pattern: 'clear', accessoryId: 'car-ppf-ceramic' },
  { id: 'bronze', label: 'Titanium Sand', hex: '#9f8f79', pattern: 'sand', accessoryId: 'car-obsidian-wrap' },
];

export const Explore3DStudio: React.FC<Explore3DStudioProps> = ({
  product,
  initialAr = false,
  initialStage = 0,
  initialFaultInspect = false,
  onClose,
  onAddPhoneToCart,
  onAddItemsToCart,
  onOpenFullOS,
  onOpenDirections,
  onOpenCatalog,
  onContactAction,
}) => {
  const isCar = product.category === 'Cars' || product.cameraLayout === 'car';
  const isLaptop = product.category === 'Laptops' || product.cameraLayout === 'laptop';
  const isPhone = !isCar && !isLaptop;

  const { isLight } = useAppTheme();

  // 4-page studio stage inside the full-screen 3D GLB view:
  // 0 = 3D Studio, 1 = OS / Cockpit Experience, 2 = Live 3D Customizer, 3 = Showroom & Seller
  const [stageIndex, setStageIndex] = useState<number>(Math.max(0, Math.min(3, initialStage)));
  const [preset, setPreset] = useState<CameraPreset>('hero');
  const [presetNonce, setPresetNonce] = useState(0);
  const [cameraMotion, setCameraMotion] = useState<CameraMotionMode>('showcase');
  const [studioBgId, setStudioBgId] = useState<StudioBackgroundId>(() =>
    isLight ? 'titanium-mist' : 'obsidian'
  );
  const [bgPickerOpen, setBgPickerOpen] = useState<boolean>(false);
  const [arMode, setArMode] = useState(initialAr);
  const [showSPen, setShowSPen] = useState(product.hasSPen);
  const [specsExpanded, setSpecsExpanded] = useState(false);
  const [dockVisible, setDockVisible] = useState(true);
  const [faultInspectMode, setFaultInspectMode] = useState(initialFaultInspect);

  useEffect(() => {
    setStudioBgId((prev) => {
      if (isLight && prev === 'obsidian') return 'titanium-mist';
      if (!isLight && prev === 'titanium-mist') return 'obsidian';
      return prev;
    });
  }, [isLight]);

  const activeStudioBg = useMemo(() => getStudioBackground(studioBgId), [studioBgId]);

  // Touch-reactive state: dims & greys out left/right iPhone-grey nav buttons while user's fingers move the GLB
  const [isTouchingGlb, setIsTouchingGlb] = useState(false);
  const releaseTimerRef = useRef<number | null>(null);

  const setGlbTouchActive = (active: boolean) => {
    if (releaseTimerRef.current) {
      window.clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = null;
    }
    if (active) {
      setIsTouchingGlb(true);
    } else {
      releaseTimerRef.current = window.setTimeout(() => {
        setIsTouchingGlb(false);
        releaseTimerRef.current = null;
      }, 150);
    }
  };

  useEffect(() => {
    return () => {
      if (releaseTimerRef.current) window.clearTimeout(releaseTimerRef.current);
    };
  }, []);

  // Category-specific customization catalog & state (mutates the full-screen GLB LIVE while camera keeps moving!)
  const catalogItems = useMemo(() => {
    if (isCar) return CAR_UPGRADES;
    if (isLaptop) return LAPTOP_ACCESSORIES;
    return ACCESSORIES;
  }, [isCar, isLaptop]);

  const swatches = isCar ? CAR_SWATCHES : isLaptop ? LAPTOP_COLOR_SWATCHES : CASE_COLOR_SWATCHES;

  const [selectedSwatchId, setSelectedSwatchId] = useState<string>('none');
  const [selectedCover, setSelectedCover] = useState<AccessoryItem>(catalogItems[0]);
  const [coverPickedFromCard, setCoverPickedFromCard] = useState<boolean>(false);
  const [selectedScreenGuard, setSelectedScreenGuard] = useState<AccessoryItem | null>(null);
  const [selectedLensOrHub, setSelectedLensOrHub] = useState<AccessoryItem | null>(null);
  const [keyboardSkinEnabled, setKeyboardSkinEnabled] = useState<boolean>(false);
  const [coolingStandEnabled, setCoolingStandEnabled] = useState<boolean>(false);
  const [showCharger3D, setShowCharger3D] = useState<boolean>(false);
  const [chargerPluggedIn, setChargerPluggedIn] = useState<boolean>(true);
  const [selectedAdapter, setSelectedAdapter] = useState<SellerAddonItem | null>(null);
  const [previewAirPods, setPreviewAirPods] = useState<SellerAddonItem | null>(null);
  const [bundleSelected, setBundleSelected] = useState<boolean>(false);

  // Car-specific 3D accessories (Bumpers, Tyres, Aero, Limo Tint, 9H Buff)
  const [selectedFrontBumper, setSelectedFrontBumper] = useState<AccessoryItem | null>(null);
  const [selectedRearBumper, setSelectedRearBumper] = useState<AccessoryItem | null>(null);
  const [selectedCarTyres, setSelectedCarTyres] = useState<AccessoryItem | null>(null);
  const [selectedCarAero, setSelectedCarAero] = useState<AccessoryItem | null>(null);
  const [carWindowTintEnabled, setCarWindowTintEnabled] = useState<boolean>(false);
  const [carCeramicBuffEnabled, setCarCeramicBuffEnabled] = useState<boolean>(false);

  // Down-arrow accordion states for Stage 2 colourless side panels (clean, minimal, zero clutter!)
  const [openLeftAcc, setOpenLeftAcc] = useState<'skins' | 'chargers' | 'bumpers' | null>('skins');
  const [openRightAcc, setOpenRightAcc] = useState<'guards' | 'audio' | 'aero' | null>(null);

  // Stage 3 Seller overlay states
  const [followingSeller, setFollowingSeller] = useState<boolean>(false);
  const [peekGlbBehindSeller, setPeekGlbBehindSeller] = useState<boolean>(false);

  // Reset customization cleanly if product changes
  useEffect(() => {
    setSelectedSwatchId('none');
    setSelectedCover(catalogItems[0]);
    setCoverPickedFromCard(false);
    setSelectedScreenGuard(null);
    setSelectedLensOrHub(null);
    setKeyboardSkinEnabled(false);
    setCoolingStandEnabled(false);
    setShowCharger3D(false);
    setChargerPluggedIn(true);
    setSelectedAdapter(null);
    setPreviewAirPods(null);
    setBundleSelected(false);
    setSelectedFrontBumper(null);
    setSelectedRearBumper(null);
    setSelectedCarTyres(null);
    setSelectedCarAero(null);
    setCarWindowTintEnabled(false);
    setCarCeramicBuffEnabled(false);
    setOpenLeftAcc('skins');
    setOpenRightAcc(null);
    setPeekGlbBehindSeller(false);
    setFaultInspectMode(initialFaultInspect);
  }, [product.id, catalogItems, initialFaultInspect]);

  const activeSwatch = swatches.find((s) => s.id === selectedSwatchId);
  const activePattern: AccessoryItem['pattern'] =
    selectedSwatchId === 'none'
      ? 'none'
      : coverPickedFromCard
      ? selectedCover.pattern
      : activeSwatch?.pattern || selectedCover.pattern;
  const activeColorHex =
    selectedSwatchId === 'none'
      ? product.chassisColor
      : coverPickedFromCard
      ? selectedCover.colorHex
      : activeSwatch?.hex || selectedCover.colorHex;

  const screenGuardItem = useMemo(
    () => catalogItems.find((a) => a.category === 'screen-guard') || catalogItems[0],
    [catalogItems]
  );
  const keyboardSkinItem = useMemo(
    () => LAPTOP_ACCESSORIES.find((a) => a.category === 'keyboard-skin')!,
    []
  );
  const coolingStandItem = useMemo(
    () => LAPTOP_ACCESSORIES.find((a) => a.category === 'cooling-stand')!,
    []
  );
  const coverItems = useMemo(
    () => catalogItems.filter((a) => a.category === 'covers'),
    [catalogItems]
  );
  const guardAndLensItems = useMemo(
    () =>
      catalogItems.filter(
        (a) =>
          a.category === 'screen-guard' ||
          a.category === 'lens-protector' ||
          a.category === 'keyboard-skin' ||
          a.category === 'cooling-stand'
      ),
    [catalogItems]
  );
  const carBumperItems = useMemo(
    () => CAR_UPGRADES.filter((a) => a.category === 'front-bumper' || a.category === 'rear-bumper'),
    []
  );
  const carTyreAndRimItems = useMemo(
    () => CAR_UPGRADES.filter((a) => a.category === 'tyres' || a.category === 'lens-protector'),
    []
  );
  const carAeroAndCareItems = useMemo(
    () => CAR_UPGRADES.filter((a) => a.category === 'screen-guard' || a.category === 'car-aero'),
    []
  );
  const carBuffItem = useMemo(() => CAR_UPGRADES.find((a) => a.id === 'car-ppf-ceramic')!, []);
  const carTintItem = useMemo(() => CAR_UPGRADES.find((a) => a.id === 'car-window-tint')!, []);
  const extraAdapters = isLaptop ? SELLER_LAPTOP_ADAPTERS : SELLER_PHONE_ADAPTERS;
  const productFaults = product.faults ?? [];
  const healthPercent = product.healthPercent ?? 100;

  const activeChargerStyle: PhoneChargerStyle = useMemo(() => {
    if (!selectedAdapter) return 'cable';
    if (selectedAdapter.id === 'seller-ph-magsafe-pad') return 'wireless-pad';
    if (selectedAdapter.id === 'seller-ph-powerbank') return 'powerbank';
    return 'cable';
  }, [selectedAdapter]);

  const activeScreenGuardStyle: 'glass-9h' | 'privacy' | 'sapphire' =
    (selectedScreenGuard?.visualStyle as 'glass-9h' | 'privacy' | 'sapphire') || 'glass-9h';
  const activeLensProtectorStyle: 'titanium' | 'sapphire-ar' =
    (selectedLensOrHub?.visualStyle as 'titanium' | 'sapphire-ar') || 'titanium';

  const activeCarFrontBumper =
    (selectedFrontBumper?.visualStyle as CarAccessoriesState['frontBumper']) || 'none';
  const activeCarRearBumper =
    (selectedRearBumper?.visualStyle as CarAccessoriesState['rearBumper']) || 'none';
  const activeCarTyreStyle =
    (selectedCarTyres?.visualStyle as CarAccessoriesState['tyreStyle']) || 'none';
  const activeCarRimStyle =
    (isCar && (selectedLensOrHub?.visualStyle as CarAccessoriesState['rimStyle'])) || 'none';
  const activeCarAeroStyle =
    (selectedCarAero?.visualStyle as CarAccessoriesState['aeroStyle']) || 'none';

  const stageDefs = useMemo(
    () => [
      { id: 0, label: '3D Studio', short: 'Studio' },
      {
        id: 1,
        label: isCar ? 'Cockpit & Telemetry' : isLaptop ? 'Windows System' : 'Phone OS',
        short: isCar ? 'Cockpit' : isLaptop ? 'Windows' : 'OS',
      },
      {
        id: 2,
        label: isCar ? 'Customize Ride' : isLaptop ? 'Customize Laptop' : 'Customize Phone',
        short: 'Customize',
      },
      { id: 3, label: 'Contact Seller', short: 'Seller' },
    ],
    [isCar, isLaptop]
  );

  const goToStage = (next: number) => {
    const wrapped = ((next % stageDefs.length) + stageDefs.length) % stageDefs.length;
    if (wrapped === stageIndex) return;
    const dir = wrapped > stageIndex ? 1 : -1;
    setStageIndex(wrapped);
    setPeekGlbBehindSeller(false);
    triggerPageSwitchFeedback(dir, wrapped);
    // Keep automated camera motion active when entering Customize or Seller showcase
    if (wrapped === 2) {
      if (cameraMotion === 'off') setCameraMotion('showcase');
      if (isLaptop) setShowCharger3D(true);
    } else if (wrapped === 3 && cameraMotion === 'off') {
      setCameraMotion('pendulum-glaze');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key.toLowerCase() === 'h') setDockVisible((v) => !v);
      else if (e.key === 'ArrowRight') goToStage(stageIndex + 1);
      else if (e.key === 'ArrowLeft') goToStage(stageIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, stageIndex]);

  const motionModes: Array<{
    id: CameraMotionMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'showcase', label: 'Auto Tour', icon: Film },
    { id: 'low-hero', label: 'Low Hero', icon: Aperture },
    { id: 'spiral-reveal', label: 'Spiral Rise', icon: TrendingUp },
    { id: 'pendulum-glaze', label: 'Studio Glaze', icon: Sun },
    { id: 'top-orbit', label: 'Zenith Glide', icon: Layers },
    { id: 'edge-corners', label: 'Edges & Corners', icon: Compass },
    { id: 'hero-orbit', label: '360° Orbit', icon: Orbit },
    {
      id: 'lens-macro',
      label: isCar ? 'Front Macro' : isLaptop ? 'Hinge Macro' : 'Optics Macro',
      icon: Focus,
    },
    { id: 'figure-eight', label: 'Infinity Arc', icon: InfinityIcon },
    { id: 'off', label: 'Manual', icon: Hand },
  ];

  const anglePresets = isCar
    ? [
        { id: 'hero' as const, label: '3/4 View' },
        { id: 'front' as const, label: 'Front' },
        { id: 'back' as const, label: 'Rear' },
        { id: 'side' as const, label: 'Profile' },
      ]
    : isLaptop
    ? [
        { id: 'hero' as const, label: 'Desk' },
        { id: 'front' as const, label: 'Display' },
        { id: 'back' as const, label: 'Lid' },
        { id: 'side' as const, label: 'Ports' },
      ]
    : [
        { id: 'hero' as const, label: 'Hero' },
        { id: 'front' as const, label: 'Display' },
        { id: 'back' as const, label: 'Cameras' },
        { id: 'side' as const, label: 'Edge Rail' },
      ];

  const handleDownloadGlb = async () => {
    if (product.scanAssets?.glbStorageKey) {
      const buf = await loadGlbFromIndexedDB(product.scanAssets.glbStorageKey);
      if (!buf) return;
      const url = URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = product.scanAssets?.glbFileName || `${product.id}.glb`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } else if (product.scanAssets?.glbUrl) {
      const a = document.createElement('a');
      a.href = product.scanAssets.glbUrl;
      a.download = product.scanAssets.glbFileName || `${product.id}.glb`;
      a.click();
    }
  };

  // Compute live configured pricing for Customize stage
  const customAddOnsPrice =
    (selectedSwatchId !== 'none' ? selectedCover.priceUgx : 0) +
    (!isCar && selectedScreenGuard ? selectedScreenGuard.priceUgx : 0) +
    (selectedLensOrHub ? selectedLensOrHub.priceUgx : 0) +
    (isLaptop && keyboardSkinEnabled ? keyboardSkinItem.priceUgx : 0) +
    (isLaptop && coolingStandEnabled ? coolingStandItem.priceUgx : 0) +
    (isCar && selectedFrontBumper ? selectedFrontBumper.priceUgx : 0) +
    (isCar && selectedRearBumper ? selectedRearBumper.priceUgx : 0) +
    (isCar && selectedCarTyres ? selectedCarTyres.priceUgx : 0) +
    (isCar && selectedCarAero ? selectedCarAero.priceUgx : 0) +
    (isCar && carCeramicBuffEnabled ? carBuffItem.priceUgx : 0) +
    (isCar && carWindowTintEnabled ? carTintItem.priceUgx : 0);

  const activeGuardsCount =
    (!isCar && selectedScreenGuard ? 1 : 0) +
    (selectedLensOrHub ? 1 : 0) +
    (isLaptop && keyboardSkinEnabled ? 1 : 0) +
    (isLaptop && coolingStandEnabled ? 1 : 0);

  const activeBumpersCount =
    (selectedFrontBumper ? 1 : 0) + (selectedRearBumper ? 1 : 0);
  const activeWheelsCount =
    (selectedCarTyres ? 1 : 0) + (selectedLensOrHub ? 1 : 0);
  const activeAeroCareCount =
    (selectedCarAero ? 1 : 0) +
    (carCeramicBuffEnabled ? 1 : 0) +
    (carWindowTintEnabled ? 1 : 0);

  const configuredTotalUgx = bundleSelected
    ? Math.round(
        (product.priceUgx +
          selectedCover.priceUgx +
          (selectedScreenGuard?.priceUgx || screenGuardItem.priceUgx)) *
          0.85
      )
    : product.priceUgx + customAddOnsPrice;

  const handleAddSellerAddon = (addon: SellerAddonItem) => {
    triggerDetentTick(2);
    if (!onAddItemsToCart) return;
    onAddItemsToCart([
      {
        id: addon.id,
        name: addon.name,
        subtitle: `${addon.sellerName} · ${addon.notIncludedNote}`,
        priceUgx: addon.priceUgx,
      },
    ]);
  };

  const handleSelectCoverItem = (item: AccessoryItem) => {
    triggerDetentTick(2);
    if (selectedSwatchId !== 'none' && selectedCover.id === item.id) {
      setSelectedSwatchId('none');
      setCoverPickedFromCard(false);
      return;
    }
    setSelectedCover(item);
    setCoverPickedFromCard(true);
    if (item.id === 'car-emerald-wrap') setSelectedSwatchId('emerald');
    else if (item.id === 'car-glacier-white') setSelectedSwatchId('silver');
    else if (item.pattern === 'carbon') setSelectedSwatchId('carbon');
    else if (item.pattern === 'matte') setSelectedSwatchId('black');
    else if (item.pattern === 'silicone') setSelectedSwatchId('blue');
    else if (item.pattern === 'clear') setSelectedSwatchId(isCar ? 'silver' : 'clear');
    else if (item.pattern === 'sand') setSelectedSwatchId('sand');
    else setSelectedSwatchId('black');
  };

  const handleCommitCustomizedCart = () => {
    if (!onAddItemsToCart) {
      onAddPhoneToCart();
      return;
    }

    if (bundleSelected) {
      const guard = selectedScreenGuard || screenGuardItem;
      onAddItemsToCart([
        {
          id: `bundle-3d-${product.id}-${selectedCover.id}`,
          name: `${product.name} + ${selectedCover.shortName} + ${guard.shortName}`,
          subtitle: '15% 3D Studio Bundle Applied',
          priceUgx: configuredTotalUgx,
        },
      ]);
      onClose();
      return;
    }

    const items: Array<{ id: string; name: string; priceUgx: number; subtitle?: string }> = [
      {
        id: product.id,
        name: product.name,
        subtitle: `${product.storage} · ${product.ram}`,
        priceUgx: product.priceUgx,
      },
    ];
    if (selectedSwatchId !== 'none') {
      items.push({
        id: selectedCover.id,
        name: selectedCover.name,
        subtitle: `${coverPickedFromCard ? selectedCover.shortName : activeSwatch?.label || selectedCover.shortName} · For ${product.name}`,
        priceUgx: selectedCover.priceUgx,
      });
    }
    if (!isCar && selectedScreenGuard) {
      items.push({
        id: selectedScreenGuard.id,
        name: selectedScreenGuard.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedScreenGuard.priceUgx,
      });
    }
    if (selectedLensOrHub) {
      items.push({
        id: selectedLensOrHub.id,
        name: selectedLensOrHub.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedLensOrHub.priceUgx,
      });
    }
    if (isLaptop && keyboardSkinEnabled) {
      items.push({
        id: keyboardSkinItem.id,
        name: keyboardSkinItem.name,
        subtitle: `For ${product.name}`,
        priceUgx: keyboardSkinItem.priceUgx,
      });
    }
    if (isLaptop && coolingStandEnabled) {
      items.push({
        id: coolingStandItem.id,
        name: coolingStandItem.name,
        subtitle: `For ${product.name}`,
        priceUgx: coolingStandItem.priceUgx,
      });
    }
    if (isCar && selectedFrontBumper) {
      items.push({
        id: selectedFrontBumper.id,
        name: selectedFrontBumper.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedFrontBumper.priceUgx,
      });
    }
    if (isCar && selectedRearBumper) {
      items.push({
        id: selectedRearBumper.id,
        name: selectedRearBumper.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedRearBumper.priceUgx,
      });
    }
    if (isCar && selectedCarTyres) {
      items.push({
        id: selectedCarTyres.id,
        name: selectedCarTyres.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedCarTyres.priceUgx,
      });
    }
    if (isCar && selectedCarAero) {
      items.push({
        id: selectedCarAero.id,
        name: selectedCarAero.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedCarAero.priceUgx,
      });
    }
    if (isCar && carCeramicBuffEnabled) {
      items.push({
        id: carBuffItem.id,
        name: carBuffItem.name,
        subtitle: `For ${product.name}`,
        priceUgx: carBuffItem.priceUgx,
      });
    }
    if (isCar && carWindowTintEnabled) {
      items.push({
        id: carTintItem.id,
        name: carTintItem.name,
        subtitle: `For ${product.name}`,
        priceUgx: carTintItem.priceUgx,
      });
    }
    onAddItemsToCart(items);
    onClose();
  };

  const prevStage = stageDefs[(stageIndex - 1 + stageDefs.length) % stageDefs.length];
  const nextStage = stageDefs[(stageIndex + 1) % stageDefs.length];

  // Authentic iPhone Space-Grey colourless translucent glass surfaces (adapts opacity gently on bright gallery backdrops)
  const isLightBackdrop = activeStudioBg.isLight;
  const neutralGlassClass = isLightBackdrop
    ? 'bg-[#1a1b20]/76 border border-black/[0.18] shadow-[0_12px_30px_rgba(0,0,0,0.22)]'
    : 'bg-[#1d1e22]/56 border border-white/[0.14] shadow-[0_10px_28px_rgba(0,0,0,0.34)]';
  const customizeGlassClass = isLightBackdrop
    ? 'bg-[#1a1b20]/78 border border-black/[0.2] shadow-[0_12px_32px_rgba(0,0,0,0.24)]'
    : 'bg-[#1c1d21]/58 border border-white/[0.15] shadow-[0_10px_30px_rgba(0,0,0,0.36)]';
  const topCornerGlassClass = isLightBackdrop
    ? 'bg-[#18191d]/76 border border-black/[0.18] shadow-[0_8px_24px_rgba(0,0,0,0.2)]'
    : 'bg-[#18191d]/38 border border-white/[0.13] shadow-[0_6px_24px_rgba(0,0,0,0.24)]';
  const dockGlassClass = isLightBackdrop
    ? 'bg-[#18191d]/78 border border-black/[0.18] shadow-[0_12px_32px_rgba(0,0,0,0.22)]'
    : 'bg-[#18191d]/42 border border-white/[0.13] shadow-[0_10px_32px_rgba(0,0,0,0.3)]';

  const sidePanelFadeClass = isTouchingGlb
    ? 'opacity-20 pointer-events-none scale-[0.98]'
    : 'opacity-100 pointer-events-auto scale-100';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none bg-[#04060c]">
      {/* Smooth Cross-Fading Multi-Background Studio Atmosphere Stack (zero WebGL interruption) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {STUDIO_BACKGROUNDS.map((bg) => {
          const isCurrent = bg.id === studioBgId;
          return (
            <div
              key={bg.id}
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                isCurrent ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ background: bg.backdropCss }}
            >
              <div
                className="absolute inset-0"
                style={{ background: bg.ambientGlowCss }}
              />
            </div>
          );
        })}
      </div>

      {/* Full-Room Unobstructed 3D GLB Canvas (Testing Asset across ALL 4 stages) */}
      <div
        className="absolute inset-0 w-full h-full"
        onPointerDown={() => setGlbTouchActive(true)}
        onPointerUp={() => setGlbTouchActive(false)}
        onPointerCancel={() => setGlbTouchActive(false)}
      >
        <Phone3DCanvas
          product={product}
          cameraPreset={preset}
          presetNonce={presetNonce}
          cameraMotion={cameraMotion}
          studioBackground={studioBgId}
          onUserInteract={() => setCameraMotion('off')}
          onOrbitDragChange={setGlbTouchActive}
          showSPen={showSPen}
          casePattern={activePattern}
          caseColorHex={activeColorHex}
          hasScreenGuard={isCar ? carCeramicBuffEnabled : Boolean(selectedScreenGuard)}
          screenGuardStyle={activeScreenGuardStyle}
          hasLensProtector={Boolean(selectedLensOrHub)}
          lensProtectorStyle={activeLensProtectorStyle}
          hasKeyboardSkin={isLaptop && keyboardSkinEnabled}
          hasCoolingStand={isLaptop && coolingStandEnabled}
          showCharger={!isCar && showCharger3D}
          chargerPluggedIn={chargerPluggedIn}
          chargerStyle={activeChargerStyle}
          chargerAccentHex={selectedAdapter?.accentHex || '#38bdf8'}
          carFrontBumper={activeCarFrontBumper}
          carRearBumper={activeCarRearBumper}
          carTyreStyle={activeCarTyreStyle}
          carRimStyle={activeCarRimStyle}
          carAeroStyle={activeCarAeroStyle}
          carWindowTint={carWindowTintEnabled}
          showAirPods={isPhone && Boolean(previewAirPods)}
          airPodsColorHex={previewAirPods?.accentHex || '#f8fafc'}
          airPodsStyle={previewAirPods?.earbudStyle || 'pro'}
          faultInspectMode={faultInspectMode}
          faults={productFaults}
          arMode={arMode}
          autoRotate={false}
          interactive={true}
          paused={stageIndex === 3 && !peekGlbBehindSeller}
        />
      </div>

      {/* Top Corners: Compressed Colourless Panels leaving Center Sky Open for the GLB */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-start justify-between gap-2.5 pointer-events-none">
        {/* Top-Left Compressed Colourless Product Details Corner Panel */}
        <div className={`pointer-events-auto max-w-[54%] sm:max-w-[320px] rounded-2xl px-3 py-1.5 transition-colors duration-300 ${topCornerGlassClass}`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[12.5px] sm:text-[14.5px] font-semibold text-white tracking-tight truncate drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
              {product.name}
            </h3>
            <button
              type="button"
              onClick={() => setSpecsExpanded((v) => !v)}
              aria-label={specsExpanded ? 'Collapse details' : 'Expand details'}
              className="shrink-0 inline-flex items-center gap-0.5 text-[10px] font-medium text-neutral-300/80 hover:text-white transition-colors whitespace-nowrap"
            >
              <span>Specs</span>
              {specsExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[10.5px] text-neutral-300/75 truncate mt-0.5 drop-shadow-[0_1px_5px_rgba(0,0,0,0.85)]">
            <span
              className={`font-semibold tabular-nums ${
                healthPercent >= 90
                  ? 'text-emerald-300'
                  : healthPercent >= 80
                  ? 'text-sky-300'
                  : 'text-amber-300'
              }`}
            >
              {healthPercent}% Healthy
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate text-neutral-200/90">
              {product.refurbishedStatus || product.condition || 'Brand New'}
            </span>
          </div>

          {specsExpanded && (
            <div className="mt-2 pt-2 border-t border-white/[0.1] space-y-1 text-[10.5px] text-neutral-200/85 leading-snug">
              <div>{product.display}</div>
              <div>{product.processor}</div>
              <div className="text-neutral-400">{product.cameraSpec}</div>
              <div className="text-neutral-400">{product.battery}</div>
              {product.refurbishedParts && product.refurbishedParts.length > 0 && (
                <div className="pt-1.5 border-t border-white/[0.08] space-y-0.5">
                  <div className="text-[9.5px] font-semibold text-neutral-300 flex items-center gap-1">
                    <Wrench className="w-3 h-3" />
                    <span>Refurbishment / Parts History</span>
                  </div>
                  {product.refurbishedParts.map((part) => (
                    <div key={part} className="text-[10px] text-neutral-300">
                      · {part}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Center Slim Colourless Stage Progress Stick (desktop/tablet) */}
        <div
          className={`hidden md:flex pointer-events-auto flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition-all duration-300 ${topCornerGlassClass} ${
            isTouchingGlb ? 'opacity-25' : 'opacity-100'
          }`}
        >
          <div className="flex items-center gap-2 text-[10px] text-neutral-300/90 leading-none">
            <span className="font-mono tabular-nums text-neutral-400">
              {stageIndex + 1}/{stageDefs.length}
            </span>
            <span aria-hidden="true" className="text-neutral-600">
              ·
            </span>
            <span className="font-medium text-neutral-100 whitespace-nowrap">
              {stageDefs[stageIndex].label}
            </span>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            {stageDefs.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => goToStage(idx)}
                title={st.label}
                aria-label={`Go to ${st.label}`}
                className={`h-[4px] rounded-full transition-all duration-200 ${
                  idx <= stageIndex
                    ? 'w-7 bg-white/85 shadow-[0_0_8px_rgba(255,255,255,0.45)]'
                    : 'w-5 bg-white/18 hover:bg-white/35'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Top-Right Compressed Colourless Action & Price Corner Panel */}
        <div className={`pointer-events-auto rounded-2xl px-2 py-1.5 flex items-center gap-1.5 shrink-0 transition-colors duration-300 ${topCornerGlassClass}`}>
          <span className="hidden sm:inline text-[12.5px] font-semibold text-neutral-100 tabular-nums whitespace-nowrap pl-1">
            {formatUgx(stageIndex === 2 ? configuredTotalUgx : product.priceUgx)}
          </span>

          {(product.scanAssets?.glbStorageKey || product.scanAssets?.glbUrl) && (
            <button
              type="button"
              onClick={handleDownloadGlb}
              title="Download .GLB model"
              className="h-8 px-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.14] border border-white/[0.12] text-[11px] font-medium text-neutral-100 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">.GLB</span>
            </button>
          )}

          <button
            type="button"
            onClick={stageIndex === 2 ? handleCommitCustomizedCart : onAddPhoneToCart}
            className="h-8 px-2.5 sm:px-3 rounded-xl bg-white/[0.12] hover:bg-white/[0.22] border border-white/[0.2] text-[11px] font-semibold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isCar ? 'Reserve' : stageIndex === 2 && customAddOnsPrice > 0 ? 'Add Setup' : 'Add'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D studio"
            className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.16] border border-white/[0.12] flex items-center justify-center text-white transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* TWO TOUCH-REACTIVE IPHONE-GREY COLOURLESS LEFT & RIGHT NAV BUTTONS    */}
      {/* Crisp Space-Grey when untouched; greyed-out & faded while moving GLB  */}
      {/* -------------------------------------------------------------------- */}
      <button
        type="button"
        onClick={() => goToStage(stageIndex - 1)}
        aria-label={`Previous page: ${prevStage.label}`}
        title={`Previous: ${prevStage.label}`}
        className={`fixed left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 group flex flex-col items-center justify-center w-12 h-20 sm:w-14 sm:h-24 rounded-2xl border transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
          isTouchingGlb
            ? 'opacity-20 grayscale scale-90 pointer-events-none bg-[#1c1c1e]/22 border-white/[0.05] text-neutral-500 shadow-none'
            : 'opacity-100 scale-100 pointer-events-auto bg-[#2c2c2e]/65 hover:bg-[#3a3a3d]/85 active:scale-95 border-white/[0.2] text-neutral-100 shadow-[0_12px_32px_rgba(0,0,0,0.48)]'
        }`}
      >
        <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-150 group-hover:-translate-x-0.5" strokeWidth={2.3} />
        <span className="text-[9.5px] sm:text-[10.5px] font-semibold text-neutral-200/90 mt-1 max-w-[46px] sm:max-w-[52px] truncate">
          {prevStage.short}
        </span>
      </button>

      <button
        type="button"
        onClick={() => goToStage(stageIndex + 1)}
        aria-label={`Next page: ${nextStage.label}`}
        title={`Next: ${nextStage.label}`}
        className={`fixed right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-30 group flex flex-col items-center justify-center w-12 h-20 sm:w-14 sm:h-24 rounded-2xl border transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
          isTouchingGlb
            ? 'opacity-20 grayscale scale-90 pointer-events-none bg-[#1c1c1e]/22 border-white/[0.05] text-neutral-500 shadow-none'
            : 'opacity-100 scale-100 pointer-events-auto bg-[#2c2c2e]/65 hover:bg-[#3a3a3d]/85 active:scale-95 border-white/[0.2] text-neutral-100 shadow-[0_12px_32px_rgba(0,0,0,0.48)]'
        }`}
      >
        <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={2.3} />
        <span className="text-[9.5px] sm:text-[10.5px] font-semibold text-neutral-200/90 mt-1 max-w-[46px] sm:max-w-[52px] truncate">
          {nextStage.short}
        </span>
      </button>

      {/* -------------------------------------------------------------------- */}
      {/* CATEGORY-TAILORED COLOURLESS SIDE PANELS (CENTER GLB ALWAYS OPEN!)    */}
      {/* -------------------------------------------------------------------- */}
      <AnimatePresence mode="wait">
        {/* STAGE 1: Interactive OS / Windows / Car Cockpit Telemetry Side Panels */}
        {stageIndex === 1 && (
          <motion.div
            key="stage-1-os"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 z-20"
          >
            {/* Left Side Colourless Data Rail */}
            <motion.aside
              initial={{ x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute left-3 sm:left-[72px] top-[76px] sm:top-20 w-[158px] sm:w-[232px] max-h-[calc(50dvh-114px)] sm:max-h-[calc(100dvh-225px)] overflow-y-auto no-scrollbar rounded-2xl p-3 space-y-2.5 transition-all duration-200 ${neutralGlassClass} ${sidePanelFadeClass}`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-100">
                {isCar ? (
                  <Car className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                ) : isLaptop ? (
                  <Laptop className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                ) : (
                  <Smartphone className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                )}
                <span className="truncate">
                  {isCar
                    ? 'Powertrain & Cabin'
                    : isLaptop
                    ? product.craftedUI?.osVersionLabel || 'Windows 11 Pro'
                    : product.craftedUI?.osVersionLabel ||
                      (product.cameraLayout === 'iphone-11'
                        ? 'iOS 17 · Super Retina'
                        : product.cameraLayout === 'tecno-camon20'
                        ? 'HiOS 13 · Android'
                        : 'One UI 6.1 · Android')}
                </span>
              </div>

              <div className="space-y-2 text-[10.5px]">
                <div className="border-t border-white/[0.08] pt-2">
                  <div className="text-neutral-400 text-[9.5px] flex items-center gap-1">
                    {isCar ? <Gauge className="w-3 h-3" /> : <Cpu className="w-3 h-3" />}
                    <span>{isCar ? 'Engine & Drivetrain' : 'Processor'}</span>
                  </div>
                  <div className="text-neutral-100 font-medium mt-0.5 leading-snug">
                    {product.craftedUI?.engineSpec || product.processor}
                  </div>
                </div>

                <div className="border-t border-white/[0.08] pt-2">
                  <div className="text-neutral-400 text-[9.5px]">
                    {isCar ? 'Odometer & Trim' : 'Display'}
                  </div>
                  <div className="text-neutral-100 font-medium mt-0.5 leading-snug">
                    {isCar
                      ? `${product.mileageKm || product.storage} · ${product.ram}`
                      : product.display}
                  </div>
                </div>

                <div className="border-t border-white/[0.08] pt-2">
                  <div className="text-neutral-400 text-[9.5px] flex items-center gap-1">
                    <BatteryCharging className="w-3 h-3" />
                    <span>{isCar ? 'Fuel & Economy' : 'Battery & Power'}</span>
                  </div>
                  <div className="text-neutral-200 mt-0.5 leading-snug">{product.battery}</div>
                </div>

                {product.craftedUI?.detectedApps && product.craftedUI.detectedApps.length > 0 && (
                  <div className="border-t border-white/[0.08] pt-2">
                    <div className="text-neutral-400 text-[9.5px] mb-1">Installed Apps</div>
                    <div className="text-[10px] text-neutral-300 leading-relaxed">
                      {product.craftedUI.detectedApps
                        .slice(0, 5)
                        .map((a) => a.name)
                        .join(' · ')}
                    </div>
                  </div>
                )}
              </div>
            </motion.aside>

            {/* Right Side Colourless Interactive Test Rail */}
            <motion.aside
              initial={{ x: 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute right-3 sm:right-[72px] top-[76px] sm:top-20 w-[154px] sm:w-[224px] max-h-[calc(50dvh-114px)] sm:max-h-[calc(100dvh-225px)] overflow-y-auto no-scrollbar rounded-2xl p-3 space-y-2 transition-all duration-200 ${neutralGlassClass} ${sidePanelFadeClass}`}
            >
              <div className="text-[11px] font-semibold text-neutral-100">
                {isCar
                  ? 'Test Car Cockpit'
                  : isLaptop
                  ? 'Test Windows Desktop'
                  : 'Test Live Phone OS'}
              </div>
              <p className="text-[10px] text-neutral-400 leading-snug">
                {isCar
                  ? 'Open the live infotainment & gauge simulator or inspect exterior angles.'
                  : isLaptop
                  ? 'Launch the interactive Windows 11 desktop built for this unit.'
                  : 'Try apps, camera & settings while keeping 3D inspection ready.'}
              </p>

              <div className="space-y-1.5 pt-1">
                {onOpenFullOS && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick(1);
                      onOpenFullOS('home');
                    }}
                    className="w-full h-8 px-2.5 rounded-xl bg-white/[0.14] hover:bg-white/[0.22] border border-white/[0.2] text-[10.5px] font-semibold text-white flex items-center justify-between gap-1.5 transition-colors"
                  >
                    <span className="truncate">
                      {isCar ? 'Open Cockpit UI' : isLaptop ? 'Launch Windows' : 'Open Phone OS'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </button>
                )}

                {onOpenFullOS && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick(2);
                      onOpenFullOS(isCar ? 'settings' : 'camera');
                    }}
                    className="w-full h-7.5 px-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-[10.5px] font-medium text-neutral-200 flex items-center justify-between transition-colors"
                  >
                    <span className="truncate">
                      {isCar ? 'Drive & Diagnostics' : isLaptop ? 'System About' : 'Camera Live Test'}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  </button>
                )}

                {onOpenFullOS && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick(2);
                      onOpenFullOS('settings');
                    }}
                    className="w-full h-7.5 px-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-[10.5px] font-medium text-neutral-200 flex items-center justify-between transition-colors"
                  >
                    <span className="truncate">
                      {isCar ? 'Cabin Features' : 'Hardware Settings'}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => goToStage(2)}
                  className="w-full h-7.5 px-2.5 rounded-xl bg-[#24322b]/55 hover:bg-[#2c3f35]/70 border border-[#d6ebe0]/[0.18] text-[10.5px] font-medium text-neutral-100 flex items-center justify-between transition-colors"
                >
                  <span className="truncate">
                    {isCar ? 'Customize Paint' : isLaptop ? 'Customize Shell' : 'Try Cases Live'}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}

        {/* STAGE 2: LIVE 3D CUSTOMIZER WITH COLOURLESS IPHONE-GREY DOWN-ARROW MINI CATALOGS */}
        {stageIndex === 2 && (
          <motion.div
            key="stage-2-customize"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 z-20"
          >
            {/* LEFT SIDE COLOURLESS IPHONE-GREY ACCORDION PANEL (Skins/Covers + Chargers/Adapters) */}
            <motion.aside
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -16, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute left-3 sm:left-[72px] top-[76px] sm:top-20 w-[166px] sm:w-[252px] max-h-[calc(52dvh-108px)] sm:max-h-[calc(100dvh-228px)] overflow-y-auto no-scrollbar rounded-2xl p-2 space-y-1.5 transition-all duration-200 ${customizeGlassClass} ${sidePanelFadeClass}`}
            >
              {/* Dropdown Accordion 1: Customize Covers / Shells / Wraps */}
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.09] overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    triggerDetentTick(2);
                    setOpenLeftAcc((curr) => (curr === 'skins' ? null : 'skins'));
                  }}
                  className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 text-left hover:bg-white/[0.06] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold text-white truncate">
                      {isCar ? 'Paint & Wraps' : isLaptop ? 'Shells & Skins' : 'Covers & Skins'}
                    </div>
                    <div className="text-[9px] text-neutral-400 truncate">
                      {selectedSwatchId === 'none'
                        ? 'Factory finish'
                        : activeSwatch?.label || selectedCover.shortName}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-neutral-300 shrink-0 transition-transform duration-200 ${
                      openLeftAcc === 'skins' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openLeftAcc === 'skins' && (
                  <div className="px-2 pb-2 pt-1.5 border-t border-white/[0.08] space-y-2">
                    {/* Quick Finish Swatch Row */}
                    <div className="flex items-center justify-between gap-1">
                      {swatches.map((swatch) => {
                        const active = selectedSwatchId === swatch.id;
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => {
                              triggerDetentTick(2);
                              setSelectedSwatchId(swatch.id);
                              setCoverPickedFromCard(false);
                              const matched = catalogItems.find((a) => a.id === swatch.accessoryId);
                              if (matched) setSelectedCover(matched);
                            }}
                            title={swatch.label}
                            className={`w-6 h-6 rounded-full flex items-center justify-center border transition-transform ${
                              active
                                ? 'border-white scale-110 shadow-[0_0_8px_rgba(255,255,255,0.45)]'
                                : 'border-white/30 hover:scale-105'
                            }`}
                            style={{
                              background: swatch.isNone
                                ? 'rgba(20, 22, 26, 0.9)'
                                : swatch.pattern === 'carbon'
                                ? 'repeating-linear-gradient(45deg, #1b1f29, #1b1f29 2px, #343b4c 2px, #343b4c 4px)'
                                : swatch.hex,
                            }}
                          >
                            {swatch.isNone && <Ban className="w-3 h-3 text-neutral-300" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Mini Luxury Studio Product Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {coverItems.map((item) => {
                        const isPicked = selectedSwatchId !== 'none' && selectedCover.id === item.id;
                        const vis = resolveAccessoryVisual(item);
                        return (
                          <LuxuryMiniCatalogCard
                            key={item.id}
                            title={item.shortName}
                            subtitle={vis.caption}
                            priceText={formatUgx(item.priceUgx).replace('UGX ', '')}
                            imageSrc={vis.imageSrc}
                            objectPosition={vis.objectPosition}
                            swatchHex={vis.swatchHex}
                            active={isPicked}
                            compact={true}
                            neutralTheme={true}
                            onSelect={() => handleSelectCoverItem(item)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown Accordion 2 (Cars): Front & Rear Bumpers Mini Luxury Catalog */}
              {isCar && (
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.09] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick(2);
                      setOpenLeftAcc((curr) => (curr === 'bumpers' ? null : 'bumpers'));
                    }}
                    className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 text-left hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-semibold text-white truncate">
                        Front & Rear Bumpers
                      </div>
                      <div className="text-[9px] text-neutral-400 truncate">
                        {activeBumpersCount > 0
                          ? `${activeBumpersCount} bumper${activeBumpersCount > 1 ? 's' : ''} fitted`
                          : 'Splitter, Bull Bar, Diffuser'}
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-neutral-300 shrink-0 transition-transform duration-200 ${
                        openLeftAcc === 'bumpers' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {openLeftAcc === 'bumpers' && (
                    <div className="px-2 pb-2 pt-1.5 border-t border-white/[0.08]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {carBumperItems.map((item) => {
                          const active =
                            item.category === 'front-bumper'
                              ? selectedFrontBumper?.id === item.id
                              : selectedRearBumper?.id === item.id;
                          const vis = resolveAccessoryVisual(item);
                          return (
                            <LuxuryMiniCatalogCard
                              key={item.id}
                              title={item.shortName}
                              subtitle={vis.caption}
                              priceText={`+${formatUgx(item.priceUgx).replace('UGX ', '')}`}
                              imageSrc={vis.imageSrc}
                              objectPosition={vis.objectPosition}
                              swatchHex={vis.swatchHex}
                              active={active}
                              compact={true}
                              neutralTheme={true}
                              onSelect={() => {
                                triggerDetentTick(2);
                                if (item.category === 'front-bumper') {
                                  setSelectedFrontBumper((curr) =>
                                    curr?.id === item.id ? null : item
                                  );
                                } else {
                                  setSelectedRearBumper((curr) =>
                                    curr?.id === item.id ? null : item
                                  );
                                }
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Dropdown Accordion 2 (Phones & Laptops): Chargers & Same-Seller Adapters */}
              {!isCar && (
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.09] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick(2);
                      setOpenLeftAcc((curr) => (curr === 'chargers' ? null : 'chargers'));
                    }}
                    className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 text-left hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-semibold text-white truncate">
                        Chargers & Adapters
                      </div>
                      <div className="text-[9px] text-emerald-300/90 truncate">
                        {showCharger3D
                          ? selectedAdapter
                            ? `3D: ${selectedAdapter.shortName}`
                            : chargerPluggedIn
                            ? '3D Plugged In · Free in Box'
                            : '3D Unplugged · Free in Box'
                          : 'Included Free + Extra Bricks'}
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-neutral-300 shrink-0 transition-transform duration-200 ${
                        openLeftAcc === 'chargers' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {openLeftAcc === 'chargers' && (
                    <div className="px-2 pb-2 pt-1.5 border-t border-white/[0.08] space-y-2">
                      {/* Included Free Charger with Luxury Studio Thumb + Live Plug Motion */}
                      <div className="rounded-xl bg-white/[0.06] border border-white/[0.12] p-1.5 space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <img
                            src={CHARGER_STUDIO_IMAGE}
                            alt="Included charger"
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-10 h-8 rounded-lg object-cover border border-white/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[8.5px] font-semibold text-emerald-300">
                              Included Free
                            </div>
                            <div className="text-[9.5px] font-medium text-white truncate">
                              {product.includedCharger?.name ||
                                (isLaptop ? '65W USB-C Adapter' : 'Fast USB-C Charger')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              triggerDetentTick(2);
                              setSelectedAdapter(null);
                              setShowCharger3D((v) => !v);
                            }}
                            className={`flex-1 h-6.5 px-1.5 rounded-lg border text-[9px] font-medium transition-colors ${
                              showCharger3D && !selectedAdapter
                                ? 'bg-white/[0.16] border-white/35 text-white'
                                : 'bg-white/[0.04] border-white/10 text-neutral-300'
                            }`}
                          >
                            {showCharger3D && !selectedAdapter ? 'Hide 3D' : 'Show Free'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              triggerDetentTick(2);
                              if (!showCharger3D) {
                                setShowCharger3D(true);
                                setChargerPluggedIn(true);
                              } else {
                                setChargerPluggedIn((v) => !v);
                              }
                            }}
                            className={`flex-1 h-6.5 px-1.5 rounded-lg border text-[9px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                              showCharger3D && chargerPluggedIn
                                ? 'bg-emerald-600/80 border-emerald-300/50 text-white'
                                : 'bg-white/[0.08] border-white/18 text-neutral-100 hover:bg-white/[0.16]'
                            }`}
                          >
                            {showCharger3D && chargerPluggedIn ? (
                              <>
                                <Plug className="w-2.5 h-2.5" />
                                <span>Unplug</span>
                              </>
                            ) : (
                              <>
                                <PlugZap className="w-2.5 h-2.5" />
                                <span>Plug In</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Same-Seller Extra Adapters Mini Luxury Catalog */}
                      <div className="text-[8.5px] text-neutral-400 px-0.5">
                        Extra Adapters · {SELLER_INFO.name} (Separate)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {extraAdapters.map((ad) => {
                          const vis = resolveSellerAddonVisual(ad);
                          const isSelectedAd = showCharger3D && selectedAdapter?.id === ad.id;
                          return (
                            <LuxuryMiniCatalogCard
                              key={ad.id}
                              title={ad.shortName}
                              subtitle={vis.caption}
                              priceText={formatUgx(ad.priceUgx).replace('UGX ', '')}
                              imageSrc={vis.imageSrc}
                              objectPosition={vis.objectPosition}
                              swatchHex={vis.swatchHex}
                              active={isSelectedAd}
                              compact={true}
                              neutralTheme={true}
                              actionLabel="Add"
                              onSelect={() => {
                                triggerDetentTick(2);
                                if (isSelectedAd) {
                                  setSelectedAdapter(null);
                                  setShowCharger3D(false);
                                } else {
                                  setSelectedAdapter(ad);
                                  setShowCharger3D(true);
                                  setChargerPluggedIn(true);
                                }
                              }}
                              onQuickAdd={() => handleAddSellerAddon(ad)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.aside>

            {/* RIGHT SIDE COLOURLESS IPHONE-GREY ACCORDION PANEL (Guards/Gear / Car Tyres+Aero + AirPods + Live Checkout) */}
            <motion.aside
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 16, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute right-3 sm:right-[72px] top-[76px] sm:top-20 w-[166px] sm:w-[252px] max-h-[calc(52dvh-108px)] sm:max-h-[calc(100dvh-228px)] overflow-y-auto no-scrollbar rounded-2xl p-2 space-y-1.5 transition-all duration-200 ${customizeGlassClass} ${sidePanelFadeClass}`}
            >
              {/* Dropdown Accordion 1: Car Tyres & Rims OR Phone/Laptop Guards & 3D Gear */}
              {isCar ? (
                <>
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.09] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        triggerDetentTick(2);
                        setOpenRightAcc((curr) => (curr === 'guards' ? null : 'guards'));
                      }}
                      className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 text-left hover:bg-white/[0.06] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-semibold text-white truncate">
                          Tyres & Alloy Rims
                        </div>
                        <div className="text-[9px] text-neutral-400 truncate">
                          {activeWheelsCount > 0
                            ? `${activeWheelsCount} wheel upgrade${activeWheelsCount > 1 ? 's' : ''} fitted`
                            : 'Sport, Off-Road, Forged Rims'}
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-neutral-300 shrink-0 transition-transform duration-200 ${
                          openRightAcc === 'guards' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openRightAcc === 'guards' && (
                      <div className="px-2 pb-2 pt-1.5 border-t border-white/[0.08]">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {carTyreAndRimItems.map((item) => {
                            const active =
                              item.category === 'tyres'
                                ? selectedCarTyres?.id === item.id
                                : selectedLensOrHub?.id === item.id;
                            const vis = resolveAccessoryVisual(item);
                            return (
                              <LuxuryMiniCatalogCard
                                key={item.id}
                                title={item.shortName}
                                subtitle={vis.caption}
                                priceText={`+${formatUgx(item.priceUgx).replace('UGX ', '')}`}
                                imageSrc={vis.imageSrc}
                                objectPosition={vis.objectPosition}
                                swatchHex={vis.swatchHex}
                                active={active}
                                compact={true}
                                neutralTheme={true}
                                onSelect={() => {
                                  triggerDetentTick(2);
                                  if (item.category === 'tyres') {
                                    setSelectedCarTyres((curr) =>
                                      curr?.id === item.id ? null : item
                                    );
                                  } else {
                                    setSelectedLensOrHub((curr) =>
                                      curr?.id === item.id ? null : item
                                    );
                                  }
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Car Right Accordion 2: Aero, Limo Tint & 9H Buff */}
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.09] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        triggerDetentTick(2);
                        setOpenRightAcc((curr) => (curr === 'aero' ? null : 'aero'));
                      }}
                      className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 text-left hover:bg-white/[0.06] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-semibold text-white truncate">
                          Aero, Tint & 9H Buff
                        </div>
                        <div className="text-[9px] text-neutral-400 truncate">
                          {activeAeroCareCount > 0
                            ? `${activeAeroCareCount} fitted on 3D`
                            : 'GT Wing, Roof Rack, Tint'}
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-neutral-300 shrink-0 transition-transform duration-200 ${
                          openRightAcc === 'aero' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openRightAcc === 'aero' && (
                      <div className="px-2 pb-2 pt-1.5 border-t border-white/[0.08]">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {carAeroAndCareItems.map((item) => {
                            const active =
                              item.id === 'car-ppf-ceramic'
                                ? carCeramicBuffEnabled
                                : item.id === 'car-window-tint'
                                ? carWindowTintEnabled
                                : selectedCarAero?.id === item.id;
                            const vis = resolveAccessoryVisual(item);
                            return (
                              <LuxuryMiniCatalogCard
                                key={item.id}
                                title={item.shortName}
                                subtitle={vis.caption}
                                priceText={`+${formatUgx(item.priceUgx).replace('UGX ', '')}`}
                                imageSrc={vis.imageSrc}
                                objectPosition={vis.objectPosition}
                                swatchHex={vis.swatchHex}
                                active={active}
                                compact={true}
                                neutralTheme={true}
                                onSelect={() => {
                                  triggerDetentTick(2);
                                  if (item.id === 'car-ppf-ceramic') {
                                    setCarCeramicBuffEnabled((v) => !v);
                                  } else if (item.id === 'car-window-tint') {
                                    setCarWindowTintEnabled((v) => !v);
                                  } else {
                                    setSelectedCarAero((curr) =>
                                      curr?.id === item.id ? null : item
                                    );
                                  }
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.09] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick(2);
                      setOpenRightAcc((curr) => (curr === 'guards' ? null : 'guards'));
                    }}
                    className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 text-left hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-semibold text-white truncate">
                        {isLaptop ? 'Guards & 3D Gear' : 'Screen & Lens Guards'}
                      </div>
                      <div className="text-[9px] text-neutral-400 truncate">
                        {activeGuardsCount > 0
                          ? `${activeGuardsCount} fitted on 3D`
                          : 'Tap arrow to browse mini catalog'}
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-neutral-300 shrink-0 transition-transform duration-200 ${
                        openRightAcc === 'guards' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {openRightAcc === 'guards' && (
                    <div className="px-2 pb-2 pt-1.5 border-t border-white/[0.08]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {guardAndLensItems.map((item) => {
                          const active =
                            item.category === 'screen-guard'
                              ? selectedScreenGuard?.id === item.id
                              : item.category === 'lens-protector'
                              ? selectedLensOrHub?.id === item.id
                              : item.category === 'keyboard-skin'
                              ? keyboardSkinEnabled
                              : coolingStandEnabled;
                          const vis = resolveAccessoryVisual(item);
                          return (
                            <LuxuryMiniCatalogCard
                              key={item.id}
                              title={item.shortName}
                              subtitle={vis.caption}
                              priceText={`+${formatUgx(item.priceUgx).replace('UGX ', '')}`}
                              imageSrc={vis.imageSrc}
                              objectPosition={vis.objectPosition}
                              swatchHex={vis.swatchHex}
                              active={active}
                              compact={true}
                              neutralTheme={true}
                              onSelect={() => {
                                triggerDetentTick(2);
                                if (item.category === 'screen-guard') {
                                  setSelectedScreenGuard((curr) =>
                                    curr?.id === item.id ? null : item
                                  );
                                } else if (item.category === 'lens-protector') {
                                  setSelectedLensOrHub((curr) =>
                                    curr?.id === item.id ? null : item
                                  );
                                } else if (item.category === 'keyboard-skin') {
                                  setKeyboardSkinEnabled((v) => !v);
                                } else if (item.category === 'cooling-stand') {
                                  setCoolingStandEnabled((v) => !v);
                                }
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Dropdown Accordion 2 (Phones): AirPods & Audio Mini Luxury Catalog */}
              {isPhone && (
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.09] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick(2);
                      setOpenRightAcc((curr) => (curr === 'audio' ? null : 'audio'));
                    }}
                    className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 text-left hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-semibold text-white truncate flex items-center gap-1">
                        <Headphones className="w-3 h-3 text-neutral-300 shrink-0" />
                        <span>AirPods & Audio</span>
                      </div>
                      <div className="text-[9px] text-amber-300/90 truncate">
                        {previewAirPods
                          ? `3D On · ${previewAirPods.shortName}`
                          : 'Not included · Sold separately'}
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-neutral-300 shrink-0 transition-transform duration-200 ${
                        openRightAcc === 'audio' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {openRightAcc === 'audio' && (
                    <div className="px-2 pb-2 pt-1.5 border-t border-white/[0.08] space-y-1.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {SELLER_AUDIO_AIRPODS.map((pod) => {
                          const isPrev = previewAirPods?.id === pod.id;
                          const vis = resolveSellerAddonVisual(pod);
                          return (
                            <LuxuryMiniCatalogCard
                              key={pod.id}
                              title={pod.shortName}
                              subtitle={isPrev ? '3D Preview On' : 'Preview 3D'}
                              priceText={formatUgx(pod.priceUgx).replace('UGX ', '')}
                              imageSrc={vis.imageSrc}
                              objectPosition={vis.objectPosition}
                              swatchHex={vis.swatchHex}
                              active={isPrev}
                              compact={true}
                              neutralTheme={true}
                              actionLabel="Add"
                              onSelect={() => {
                                triggerDetentTick(2);
                                setPreviewAirPods((curr) => (curr?.id === pod.id ? null : pod));
                              }}
                              onQuickAdd={() => handleAddSellerAddon(pod)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* S-Pen Quick Toggle (S24 Ultra) */}
              {product.hasSPen && (
                <button
                  type="button"
                  onClick={() => {
                    triggerDetentTick(2);
                    setShowSPen((v) => !v);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                    showSPen
                      ? 'bg-white/[0.14] border-white/35 text-white'
                      : 'bg-white/[0.03] border-white/[0.09] text-neutral-300 hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="text-[10px] font-medium">Preview S-Pen</span>
                  <span className="text-[9px] text-neutral-300">{showSPen ? 'On 3D' : 'Off'}</span>
                </button>
              )}

              {/* Compact Bundle Toggle & Live Configured Total */}
              <div className="pt-1 border-t border-white/[0.09] space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerDetentTick(2);
                    setBundleSelected((v) => !v);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-xl border text-left transition-all flex items-center justify-between gap-1.5 ${
                    bundleSelected
                      ? 'bg-white/[0.16] border-white/45 text-white'
                      : 'bg-white/[0.03] border-white/[0.09] text-neutral-300 hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Gift className="w-3.5 h-3.5 text-neutral-200 shrink-0" />
                    <span className="text-[10px] font-semibold truncate">Bundle Save</span>
                  </div>
                  <span className="text-[9.5px] font-mono tabular-nums text-white shrink-0">
                    -15%
                  </span>
                </button>

                <div className="flex items-center justify-between text-[10px] px-0.5">
                  <span className="text-neutral-400">Live Total</span>
                  <span className="font-semibold text-white tabular-nums">
                    {formatUgx(configuredTotalUgx)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCommitCustomizedCart}
                  className="w-full h-8 px-2.5 rounded-xl bg-white/[0.18] hover:bg-white/[0.26] border border-white/[0.25] text-[10.5px] font-semibold text-white flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {bundleSelected
                      ? 'Add Bundle (-15%)'
                      : isCar
                      ? 'Reserve Upgraded'
                      : 'Add Configured'}
                  </span>
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}

        {/* STAGE 3: LARGE NEAR-FULLSCREEN COLOURLESS IPHONE-GREY SELLER PROFILE & LIVE GOOGLE MAP */}
        {stageIndex === 3 && (
          <motion.div
            key="stage-3-seller"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-3 sm:px-6 pt-[58px] pb-[78px]"
          >
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className={`relative w-full max-w-[700px] h-full rounded-[28px] border border-white/[0.18] shadow-[0_24px_64px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col transition-opacity duration-200 ${
                peekGlbBehindSeller
                  ? 'opacity-10 pointer-events-none bg-[#18191d]/20'
                  : 'opacity-100 pointer-events-auto bg-[#18191e]/86'
              }`}
            >
              {/* Smooth Single Scrollable Real Shop Profile + Live Interactive Map */}
              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
                {/* Real Shop Interior Banner (Colourless Monochrome Grading) + Overlapping Storefront Portrait */}
                <div className="relative h-[126px] sm:h-[146px] w-full shrink-0 border-b border-white/[0.1] bg-[#14151a]">
                  <img
                    src={shopCoverImg}
                    alt={`${SELLER_INFO.name} showroom`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale contrast-110 brightness-90"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(16,17,22,0.35) 0%, rgba(16,17,22,0.18) 45%, rgba(24,25,30,0.96) 100%)',
                    }}
                  />

                  {/* Peek 3D Background Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setPeekGlbBehindSeller((v) => !v)}
                    className="pointer-events-auto absolute top-3 right-3 h-7 px-3 rounded-full bg-[#1f2026]/90 hover:bg-[#2d2f37] border border-white/[0.2] text-[10.5px] font-medium text-neutral-100 flex items-center gap-1.5 transition-colors shadow"
                  >
                    {peekGlbBehindSeller ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show Seller</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Peek 3D</span>
                      </>
                    )}
                  </button>

                  {/* Overlapping Circular Real Storefront Avatar */}
                  <div className="absolute left-1/2 -bottom-9 -translate-x-1/2 w-[86px] h-[86px] rounded-full p-[2.5px] bg-gradient-to-b from-white/90 via-neutral-300/60 to-neutral-600/40 shadow-2xl z-20">
                    <img
                      src={shopAvatarImg}
                      alt={`${SELLER_INFO.name} portrait`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover grayscale-[45%] contrast-105 bg-[#18191e]"
                    />
                    <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-neutral-200 border-2 border-[#18191e] flex items-center justify-center shadow">
                      <BadgeCheck className="w-3.5 h-3.5 text-neutral-950" />
                    </span>
                  </div>
                </div>

                {/* Shop Profile Content Body */}
                <div className="px-4 sm:px-6 pt-11 pb-5 space-y-3.5 text-white">
                  {/* Seller Identity, Verified Check & Clean Rating Metadata */}
                  <div className="text-center space-y-1">
                    <div className="inline-flex items-center justify-center gap-1.5">
                      <h2 className="text-[17px] sm:text-[18px] font-bold text-white tracking-tight">
                        {SELLER_INFO.name}
                      </h2>
                      <BadgeCheck className="w-4.5 h-4.5 text-neutral-100 fill-neutral-500 stroke-white shrink-0" />
                    </div>
                    <p className="text-[11.5px] text-neutral-300/85">{SELLER_INFO.tagline}</p>
                    <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-neutral-300">
                      <span className="inline-flex items-center gap-1 font-bold text-white tabular-nums">
                        <Star className="w-3.5 h-3.5 text-neutral-100 fill-neutral-100" />
                        {SELLER_INFO.rating}
                        <span className="font-normal text-neutral-400">({SELLER_INFO.reviewCount})</span>
                      </span>
                      <span className="text-neutral-600" aria-hidden="true">·</span>
                      <span className="text-neutral-100 font-semibold">Open Now</span>
                      <span className="text-neutral-600" aria-hidden="true">·</span>
                      <span className="text-neutral-300">{SELLER_INFO.address}</span>
                    </div>
                  </div>

                  {/* 4 Colourless iPhone-Grey Action Tiles */}
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        triggerDetentTick(3);
                        onContactAction?.('call');
                      }}
                      className="py-2.5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/[0.13] flex flex-col items-center justify-center gap-1 transition-colors"
                    >
                      <Phone className="w-4 h-4 text-neutral-100" />
                      <span className="text-[10.5px] text-neutral-100 font-medium">Call</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerDetentTick(3);
                        onContactAction?.('whatsapp');
                      }}
                      className="py-2.5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/[0.13] flex flex-col items-center justify-center gap-1 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-neutral-100" />
                      <span className="text-[10.5px] text-neutral-100 font-medium">WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerDetentTick(3);
                        onContactAction?.('share');
                      }}
                      className="py-2.5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/[0.13] flex flex-col items-center justify-center gap-1 transition-colors"
                    >
                      <Share2 className="w-4 h-4 text-neutral-100" />
                      <span className="text-[10.5px] text-neutral-100 font-medium">Share</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerDetentTick(3);
                        setFollowingSeller((v) => !v);
                      }}
                      className={`py-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-colors ${
                        followingSeller
                          ? 'bg-white/[0.2] border-white/45 text-white'
                          : 'bg-white/[0.07] hover:bg-white/[0.15] border-white/[0.13] text-neutral-100'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          followingSeller ? 'fill-white text-white' : 'text-neutral-100'
                        }`}
                      />
                      <span className="text-[10.5px] font-medium">
                        {followingSeller ? 'Following' : 'Follow'}
                      </span>
                    </button>
                  </div>

                  {/* Live Interactive Google Maps (Monochrome iPhone Theme, Walk & Ride ETAs, Real-Time GPS) */}
                  <InteractiveShopMap
                    variant="monochrome"
                    heightClass="h-[225px] sm:h-[260px]"
                    shopName={isCar ? `${SELLER_INFO.name} · Inspection Yard` : SELLER_INFO.name}
                    shopAddress={SELLER_INFO.address}
                    showDirectionsButton={true}
                    onOpenDirections={() => {
                      triggerDetentTick(3);
                      onOpenDirections?.();
                    }}
                  />

                  {/* About This Store & Verification Details */}
                  <div className="rounded-2xl bg-white/[0.05] border border-white/[0.12] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[12px] font-bold text-white">
                        <Store className="w-4 h-4 text-neutral-200 shrink-0" />
                        <span>About This Store</span>
                      </div>
                      <span className="text-[10px] font-semibold text-neutral-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified Showroom
                      </span>
                    </div>

                    <div className="space-y-1.5 text-[11px] text-neutral-300">
                      <div className="flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-neutral-100 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-white">
                            {isCar ? 'Logbook & Mechanical Checked · 2+ Years' : SELLER_INFO.trustLabel}
                          </div>
                          <div className="text-[10px] text-neutral-400">{SELLER_INFO.warranty}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1 border-t border-white/[0.08]">
                        <Clock className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                        <span>{SELLER_INFO.hours}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                        <span className="tabular-nums">{SELLER_INFO.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom View Full Store Catalog CTA */}
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick(3);
                      onOpenCatalog?.();
                    }}
                    className="w-full py-3 rounded-full bg-white hover:bg-neutral-100 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13px] font-bold text-neutral-950 shadow-lg whitespace-nowrap"
                  >
                    <LayoutGrid className="w-4 h-4 text-neutral-900" />
                    <span>View Full Store Catalog</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Restore Seller Panel Pill when Peeking at Background 3D GLB */}
            {peekGlbBehindSeller && !isTouchingGlb && (
              <button
                type="button"
                onClick={() => setPeekGlbBehindSeller(false)}
                className="pointer-events-auto absolute top-20 left-1/2 -translate-x-1/2 h-8 px-3.5 rounded-full bg-[#24252a]/90 hover:bg-[#32343b] border border-white/25 text-[11px] font-semibold text-white flex items-center gap-1.5 shadow-xl"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Show Contact Seller</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Independent Bottom Colourless Control, Background Switcher & Camera Motion Panel */}
      <div
        className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-[700px] flex flex-col items-center gap-1.5 pointer-events-none transition-opacity duration-200 ${
          isTouchingGlb ? 'opacity-25' : 'opacity-100'
        }`}
      >
        {/* Expandable Colourless Studio Background & Atmosphere Picker Strip */}
        <AnimatePresence>
          {bgPickerOpen && (
            <motion.div
              key="bg-picker-tray"
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto w-full rounded-2xl px-2.5 py-2 transition-colors duration-300 ${dockGlassClass}`}
            >
              <div className="flex items-center justify-between gap-2 px-1 pb-1.5">
                <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-white">
                  <Palette className="w-3.5 h-3.5 text-neutral-300" />
                  <span>3D Studio Backdrop</span>
                  <span className="text-neutral-400 font-normal">· {activeStudioBg.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBgPickerOpen(false)}
                  className="text-[10px] text-neutral-300 hover:text-white px-1.5 py-0.5 rounded-md hover:bg-white/10 transition-colors"
                >
                  Done
                </button>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {STUDIO_BACKGROUNDS.map((bg) => {
                  const isActive = bg.id === studioBgId;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => {
                        triggerDetentTick(0);
                        setStudioBgId(bg.id);
                      }}
                      className={`group flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition-all shrink-0 ${
                        isActive
                          ? 'bg-white/[0.18] border-white/55 text-white shadow-[0_0_14px_rgba(255,255,255,0.14)]'
                          : 'bg-white/[0.04] border-white/[0.1] text-neutral-300 hover:bg-white/[0.1] hover:text-white'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center transition-transform group-hover:scale-105 ${
                          isActive ? 'border-white ring-2 ring-white/30' : 'border-white/30'
                        }`}
                        style={{ background: bg.swatchGradient }}
                      >
                        {isActive && (
                          <Check
                            className={`w-3 h-3 ${bg.isLight ? 'text-neutral-900' : 'text-white'}`}
                            strokeWidth={3}
                          />
                        )}
                      </span>
                      <div className="leading-tight">
                        <div className="text-[10.5px] font-semibold whitespace-nowrap">{bg.name}</div>
                        <div className="text-[8.5px] text-neutral-400 whitespace-nowrap">
                          {bg.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile slim colourless stage indicator pill + Quick Backdrop Pill + Collapse Toggle */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <div className="md:hidden flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1a1b1f]/75 border border-white/[0.14] text-[10px] text-neutral-200">
            <span className="font-mono tabular-nums text-neutral-400">
              {stageIndex + 1}/{stageDefs.length}
            </span>
            <span aria-hidden="true" className="text-neutral-600">
              ·
            </span>
            <span className="font-medium whitespace-nowrap">{stageDefs[stageIndex].short}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerDetentTick(0);
              setBgPickerOpen((v) => !v);
            }}
            className={`px-2.5 py-0.5 rounded-full border text-[10px] font-medium flex items-center gap-1.5 transition-all whitespace-nowrap ${
              bgPickerOpen
                ? 'bg-white/[0.22] border-white/50 text-white shadow-[0_0_12px_rgba(255,255,255,0.16)]'
                : 'bg-[#1a1b1f]/72 hover:bg-white/[0.14] border-white/[0.15] text-neutral-200 hover:text-white'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
              style={{ background: activeStudioBg.swatchGradient }}
            />
            <span>{activeStudioBg.name}</span>
          </button>

          <button
            type="button"
            onClick={() => setDockVisible((v) => !v)}
            className="px-3 py-0.5 rounded-full bg-[#1a1b1f]/72 hover:bg-white/[0.14] border border-white/[0.15] text-[10px] font-medium text-neutral-200/90 hover:text-white flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            {dockVisible ? (
              <>
                <ChevronDown className="w-3 h-3" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3 h-3" />
                <span>Camera & Motion</span>
              </>
            )}
          </button>
        </div>

        {dockVisible && (
          <div className={`pointer-events-auto w-full rounded-2xl px-2.5 sm:px-3.5 py-2 space-y-2 transition-colors duration-300 ${dockGlassClass}`}>
            {/* Row 1: Cinematic Automatic & Switchable Camera Motions */}
            <div className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {motionModes.map((m) => {
                const Icon = m.icon;
                const active = cameraMotion === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      triggerDetentTick(0);
                      setCameraMotion(m.id);
                    }}
                    className={`h-8 px-2.5 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white/[0.18] border-white/45 text-white shadow-[0_0_12px_rgba(255,255,255,0.12)]'
                        : 'bg-transparent border-white/[0.1] text-neutral-300/80 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Row 2: Precision Angle Presets + Backdrop / Auto-Spin / AR Grid / Faults / S-Pen Actions */}
            <div className="pt-1.5 border-t border-white/[0.09] flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto no-scrollbar">
              {anglePresets.map((cam) => {
                const active = cameraMotion === 'off' && preset === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => {
                      triggerDetentTick(0);
                      setCameraMotion('off');
                      setPreset(cam.id);
                      setPresetNonce((n) => n + 1);
                    }}
                    className={`h-7 px-2.5 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white/[0.16] border-white/40 text-white'
                        : 'bg-transparent border-white/[0.09] text-neutral-300/75 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    {cam.label}
                  </button>
                );
              })}

              <div className="w-px h-4 bg-white/[0.14] mx-0.5 shrink-0" />

              <button
                type="button"
                onClick={() => {
                  triggerDetentTick(0);
                  setBgPickerOpen((v) => !v);
                }}
                className={`h-7 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  bgPickerOpen
                    ? 'bg-white/[0.2] border-white/50 text-white'
                    : 'bg-transparent border-white/[0.12] text-neutral-200 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-white/45 shrink-0"
                  style={{ background: activeStudioBg.swatchGradient }}
                />
                <span>Backdrop</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setCameraMotion((curr) => (curr === 'hero-orbit' ? 'off' : 'hero-orbit'))
                }
                className={`h-7 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  cameraMotion === 'hero-orbit'
                    ? 'bg-white/[0.18] border-white/45 text-white'
                    : 'bg-transparent border-white/[0.09] text-neutral-300/80 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <RotateCw className="w-3 h-3 shrink-0" />
                <span>Auto-Spin</span>
              </button>

              <button
                type="button"
                onClick={() => setArMode((v) => !v)}
                className={`h-7 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  arMode
                    ? 'bg-white/[0.18] border-white/45 text-white'
                    : 'bg-transparent border-white/[0.09] text-neutral-300/80 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <Scan className="w-3 h-3 shrink-0" />
                <span>AR Grid</span>
              </button>

              {/* Red-Danger Faults / Errors Inspector Toggle Button */}
              <button
                type="button"
                onClick={() => {
                  triggerDetentTick(0);
                  setFaultInspectMode((v) => !v);
                }}
                className={`h-7 px-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                  faultInspectMode
                    ? 'bg-red-600/85 border-red-300/80 text-white shadow-[0_0_16px_rgba(239,68,68,0.55)]'
                    : 'bg-red-950/55 border-red-500/45 text-red-200 hover:bg-red-900/70 hover:text-white'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {productFaults.length > 0 ? `Faults (${productFaults.length})` : '0 Faults'}
                </span>
              </button>

              {product.hasSPen && (
                <button
                  type="button"
                  onClick={() => setShowSPen((v) => !v)}
                  className={`h-7 px-2.5 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showSPen
                      ? 'bg-white/[0.18] border-white/45 text-white'
                      : 'bg-transparent border-white/[0.09] text-neutral-300/75 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  S-Pen
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating Red-Danger Faults Diagnostic Report Overlay when Fault Mode is ON */}
      {faultInspectMode && (
        <div
          className={`absolute left-3 sm:left-[72px] bottom-[126px] z-25 w-[240px] sm:w-[275px] rounded-2xl border p-3 shadow-2xl transition-opacity duration-200 ${
            productFaults.length > 0
              ? 'bg-[#21090c]/88 border-red-500/55 text-red-50'
              : 'bg-[#071f17]/88 border-emerald-400/50 text-emerald-50'
          } ${isTouchingGlb ? 'opacity-20 pointer-events-none' : 'opacity-100 pointer-events-auto'}`}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              <ShieldAlert
                className={`w-4 h-4 shrink-0 ${
                  productFaults.length > 0 ? 'text-red-400' : 'text-emerald-400'
                }`}
              />
              <span>
                {productFaults.length > 0
                  ? `${productFaults.length} Detected Issues`
                  : 'Zero Faults · Factory Clean'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFaultInspectMode(false)}
              className="text-[10px] text-white/70 hover:text-white"
            >
              Close
            </button>
          </div>

          {productFaults.length === 0 ? (
            <p className="text-[10.5px] text-emerald-100/90 mt-2 leading-snug">
              100% healthy sealed device. No cosmetic wear, battery degradation, or hardware faults detected.
            </p>
          ) : (
            <div className="mt-2 space-y-1.5 max-h-[155px] overflow-y-auto no-scrollbar">
              {productFaults.map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl bg-red-950/60 border border-red-500/30 px-2.5 py-1.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10.5px] font-semibold text-white truncate">
                      {f.part}
                    </span>
                    <span className="text-[8.5px] font-bold px-1.5 py-0.5 rounded bg-red-500/30 text-red-200 shrink-0">
                      {f.severity}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-red-100/80 mt-0.5 leading-snug">
                    {f.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
