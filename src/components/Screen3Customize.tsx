import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShoppingCart,
  Gift,
  Ban,
  Plug,
  PlugZap,
  Headphones,
  Store,
} from 'lucide-react';
import { Phone3DCanvas, CameraPreset } from './Phone3DCanvas';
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
import {
  CHARGER_STUDIO_IMAGE,
  LuxuryMiniCatalogCard,
  resolveAccessoryVisual,
  resolveSellerAddonVisual,
} from './LuxuryMiniCatalogCard';

interface Screen3CustomizeProps {
  product: PhoneProduct;
  paused?: boolean;
  onAddToCart: (items: Array<{ id: string; name: string; priceUgx: number; subtitle?: string }>) => void;
  onBackToExperience: () => void;
}

type CustomizeTabId =
  | 'covers'
  | 'accessories'
  | 'charger'
  | 'airpods'
  | 'bumpers'
  | 'wheels'
  | 'aero';

const CAR_SWATCHES: ColorSwatch[] = [
  { id: 'none', label: 'Used Factory Paint', hex: 'transparent', isNone: true, pattern: 'none', accessoryId: 'car-obsidian-wrap' },
  { id: 'black', label: 'Obsidian Satin', hex: '#1d222c', pattern: 'matte', accessoryId: 'car-obsidian-wrap' },
  { id: 'blue', label: 'Cobalt Wrap', hex: '#1e3a8a', pattern: 'silicone', accessoryId: 'car-ceramic-cobalt' },
  { id: 'emerald', label: 'Emerald Metallic', hex: '#064e3b', pattern: 'matte', accessoryId: 'car-obsidian-wrap' },
  { id: 'silver', label: 'Pearl Silver', hex: '#cbd5e1', pattern: 'clear', accessoryId: 'car-ppf-ceramic' },
  { id: 'bronze', label: 'Titanium Sand', hex: '#9f8f79', pattern: 'sand', accessoryId: 'car-obsidian-wrap' },
];

const MIN_DRAWER_HEIGHT = 104;
const DEFAULT_DRAWER_HEIGHT = 285;

export const Screen3Customize: React.FC<Screen3CustomizeProps> = ({
  product,
  paused = false,
  onAddToCart,
  onBackToExperience,
}) => {
  const isCar = product.category === 'Cars' || product.cameraLayout === 'car';
  const isLaptop = product.category === 'Laptops' || product.cameraLayout === 'laptop';
  const isPhone = !isCar && !isLaptop;

  // Freely draggable customization drawer height so user can pull it down to inspect the 3D GLB clearly
  const rootContainerRef = useRef<HTMLDivElement | null>(null);
  const [drawerHeight, setDrawerHeight] = useState<number>(DEFAULT_DRAWER_HEIGHT);
  const [isDraggingDrawer, setIsDraggingDrawer] = useState<boolean>(false);
  const dragSessionRef = useRef<{ startY: number; startHeight: number; moved: boolean } | null>(null);

  const clampDrawerHeight = (rawHeight: number) => {
    const containerH = rootContainerRef.current?.clientHeight ?? 760;
    const maxH = Math.max(260, Math.round(containerH * 0.68));
    return Math.max(MIN_DRAWER_HEIGHT, Math.min(maxH, Math.round(rawHeight)));
  };

  useEffect(() => {
    if (!isDraggingDrawer) return;

    const handleMove = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session) return;
      const dy = session.startY - e.clientY;
      if (Math.abs(dy) > 4) session.moved = true;
      setDrawerHeight(clampDrawerHeight(session.startHeight + dy));
    };

    const handleEnd = () => {
      dragSessionRef.current = null;
      setIsDraggingDrawer(false);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [isDraggingDrawer]);

  const handleDrawerHandlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    dragSessionRef.current = {
      startY: e.clientY,
      startHeight: drawerHeight,
      moved: false,
    };
    setIsDraggingDrawer(true);
  };

  const toggleDrawerSnap = () => {
    setDrawerHeight((curr) => (curr <= 145 ? DEFAULT_DRAWER_HEIGHT : MIN_DRAWER_HEIGHT));
  };

  const catalogItems = useMemo(() => {
    if (isCar) return CAR_UPGRADES;
    if (isLaptop) return LAPTOP_ACCESSORIES;
    return ACCESSORIES;
  }, [isCar, isLaptop]);

  const swatches = isCar
    ? CAR_SWATCHES
    : isLaptop
    ? LAPTOP_COLOR_SWATCHES
    : CASE_COLOR_SWATCHES;

  const [activeTab, setActiveTab] = useState<CustomizeTabId>('covers');
  const [selectedSwatchId, setSelectedSwatchId] = useState<string>('none');
  const [selectedCover, setSelectedCover] = useState<AccessoryItem>(catalogItems[0]);
  const [coverPickedFromCard, setCoverPickedFromCard] = useState<boolean>(false);
  const [selectedScreenGuard, setSelectedScreenGuard] = useState<AccessoryItem | null>(null);
  const [selectedLensOrHub, setSelectedLensOrHub] = useState<AccessoryItem | null>(null);
  const [keyboardSkinEnabled, setKeyboardSkinEnabled] = useState(false);
  const [coolingStandEnabled, setCoolingStandEnabled] = useState(false);

  // Car-specific 3D accessories
  const [selectedFrontBumper, setSelectedFrontBumper] = useState<AccessoryItem | null>(null);
  const [selectedRearBumper, setSelectedRearBumper] = useState<AccessoryItem | null>(null);
  const [selectedCarTyres, setSelectedCarTyres] = useState<AccessoryItem | null>(null);
  const [selectedCarAero, setSelectedCarAero] = useState<AccessoryItem | null>(null);
  const [carWindowTintEnabled, setCarWindowTintEnabled] = useState(false);
  const [carCeramicBuffEnabled, setCarCeramicBuffEnabled] = useState(false);

  // Included Charger 3D Preview & Live Plug-In / Plug-Out Motion + Extra Adapter 3D Style
  const [showCharger3D, setShowCharger3D] = useState<boolean>(isLaptop);
  const [chargerPluggedIn, setChargerPluggedIn] = useState<boolean>(true);
  const [selectedAdapter, setSelectedAdapter] = useState<SellerAddonItem | null>(null);

  // AirPods / Earbuds 3D Preview beside Phone (sold separately)
  const [previewAirPods, setPreviewAirPods] = useState<SellerAddonItem | null>(null);
  const [bundleSelected, setBundleSelected] = useState(false);
  const [focusAngleOverride, setFocusAngleOverride] = useState<CameraPreset | null>(null);

  useEffect(() => {
    setActiveTab('covers');
    setSelectedSwatchId('none');
    setSelectedCover(catalogItems[0]);
    setCoverPickedFromCard(false);
    setSelectedScreenGuard(null);
    setSelectedLensOrHub(null);
    setKeyboardSkinEnabled(false);
    setCoolingStandEnabled(false);
    setSelectedFrontBumper(null);
    setSelectedRearBumper(null);
    setSelectedCarTyres(null);
    setSelectedCarAero(null);
    setCarWindowTintEnabled(false);
    setCarCeramicBuffEnabled(false);
    setShowCharger3D(isLaptop);
    setChargerPluggedIn(true);
    setSelectedAdapter(null);
    setPreviewAirPods(null);
    setBundleSelected(false);
    setFocusAngleOverride(null);
  }, [product.id, catalogItems, isLaptop]);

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

  const laptopKeyboardItem = useMemo(
    () => LAPTOP_ACCESSORIES.find((a) => a.category === 'keyboard-skin')!,
    []
  );
  const laptopStandItem = useMemo(
    () => LAPTOP_ACCESSORIES.find((a) => a.category === 'cooling-stand')!,
    []
  );
  const laptopPrivacyItem = useMemo(
    () => LAPTOP_ACCESSORIES.find((a) => a.category === 'screen-guard')!,
    []
  );
  const laptopHubItem = useMemo(
    () => LAPTOP_ACCESSORIES.find((a) => a.category === 'lens-protector')!,
    []
  );
  const carBuffItem = useMemo(() => CAR_UPGRADES.find((a) => a.id === 'car-ppf-ceramic')!, []);
  const carTintItem = useMemo(() => CAR_UPGRADES.find((a) => a.id === 'car-window-tint')!, []);
  const carBumperItems = useMemo(
    () => CAR_UPGRADES.filter((a) => a.category === 'front-bumper' || a.category === 'rear-bumper'),
    []
  );
  const carWheelItems = useMemo(
    () => CAR_UPGRADES.filter((a) => a.category === 'tyres' || a.category === 'lens-protector'),
    []
  );
  const carAeroCareItems = useMemo(
    () => CAR_UPGRADES.filter((a) => a.category === 'screen-guard' || a.category === 'car-aero'),
    []
  );

  const extraAdapters = isLaptop ? SELLER_LAPTOP_ADAPTERS : SELLER_PHONE_ADAPTERS;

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

  const cameraPreset: CameraPreset = useMemo(() => {
    if (focusAngleOverride) return focusAngleOverride;
    if (isLaptop) return 'hero';
    if (isCar) {
      if (activeTab === 'bumpers') return 'front';
      if (activeTab === 'wheels') return 'side';
      if (activeTab === 'aero') return 'back';
      return 'case-back';
    }
    if (activeTab === 'charger' && activeChargerStyle === 'wireless-pad') {
      return 'case-back';
    }
    if (activeTab === 'charger' || activeTab === 'airpods' || showCharger3D || previewAirPods) {
      return 'front';
    }
    return 'case-back';
  }, [focusAngleOverride, isLaptop, isCar, activeTab, activeChargerStyle, showCharger3D, previewAirPods]);

  const handleTabSwitch = (next: CustomizeTabId) => {
    setActiveTab(next);
    setFocusAngleOverride(null);
    if (next === 'charger') {
      setShowCharger3D(true);
    } else if (next === 'airpods' && !previewAirPods) {
      setPreviewAirPods(SELLER_AUDIO_AIRPODS[0]);
    }
  };

  const handleSelectCoverCard = (item: AccessoryItem) => {
    setFocusAngleOverride(isCar ? 'hero' : isPhone ? 'case-back' : 'hero');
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

  const handleAddConfiguredToCart = () => {
    if (bundleSelected) {
      const guard =
        selectedScreenGuard ||
        catalogItems.find((a) => a.category === 'screen-guard') ||
        catalogItems[0];
      const rawTotal = product.priceUgx + selectedCover.priceUgx + guard.priceUgx;
      const discountedBundle = Math.round(rawTotal * 0.85);
      onAddToCart([
        {
          id: `bundle-${product.id}-${selectedCover.id}`,
          name: `${product.name} + ${selectedCover.shortName} + ${guard.shortName}`,
          subtitle: '15% Bundle Discount · Original Charger Included Free',
          priceUgx: discountedBundle,
        },
      ]);
      return;
    }

    const itemsToAdd: Array<{ id: string; name: string; priceUgx: number; subtitle?: string }> = [];
    if (selectedSwatchId !== 'none') {
      itemsToAdd.push({
        id: selectedCover.id,
        name: selectedCover.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedCover.priceUgx,
      });
    }
    if (!isCar && selectedScreenGuard) {
      itemsToAdd.push({
        id: selectedScreenGuard.id,
        name: selectedScreenGuard.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedScreenGuard.priceUgx,
      });
    }
    if (selectedLensOrHub) {
      itemsToAdd.push({
        id: selectedLensOrHub.id,
        name: selectedLensOrHub.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedLensOrHub.priceUgx,
      });
    }
    if (isLaptop && keyboardSkinEnabled) {
      itemsToAdd.push({
        id: laptopKeyboardItem.id,
        name: laptopKeyboardItem.name,
        subtitle: `For ${product.name}`,
        priceUgx: laptopKeyboardItem.priceUgx,
      });
    }
    if (isLaptop && coolingStandEnabled) {
      itemsToAdd.push({
        id: laptopStandItem.id,
        name: laptopStandItem.name,
        subtitle: `For ${product.name}`,
        priceUgx: laptopStandItem.priceUgx,
      });
    }
    if (isCar && selectedFrontBumper) {
      itemsToAdd.push({
        id: selectedFrontBumper.id,
        name: selectedFrontBumper.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedFrontBumper.priceUgx,
      });
    }
    if (isCar && selectedRearBumper) {
      itemsToAdd.push({
        id: selectedRearBumper.id,
        name: selectedRearBumper.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedRearBumper.priceUgx,
      });
    }
    if (isCar && selectedCarTyres) {
      itemsToAdd.push({
        id: selectedCarTyres.id,
        name: selectedCarTyres.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedCarTyres.priceUgx,
      });
    }
    if (isCar && selectedCarAero) {
      itemsToAdd.push({
        id: selectedCarAero.id,
        name: selectedCarAero.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedCarAero.priceUgx,
      });
    }
    if (isCar && carCeramicBuffEnabled) {
      itemsToAdd.push({
        id: carBuffItem.id,
        name: carBuffItem.name,
        subtitle: `For ${product.name}`,
        priceUgx: carBuffItem.priceUgx,
      });
    }
    if (isCar && carWindowTintEnabled) {
      itemsToAdd.push({
        id: carTintItem.id,
        name: carTintItem.name,
        subtitle: `For ${product.name}`,
        priceUgx: carTintItem.priceUgx,
      });
    }
    if (itemsToAdd.length === 0) {
      itemsToAdd.push({
        id: selectedCover.id,
        name: selectedCover.name,
        subtitle: `For ${product.name}`,
        priceUgx: selectedCover.priceUgx,
      });
    }
    onAddToCart(itemsToAdd);
  };

  const handleAddSellerAddon = (addon: SellerAddonItem) => {
    onAddToCart([
      {
        id: addon.id,
        name: addon.name,
        subtitle: `${addon.sellerName} · ${addon.notIncludedNote}`,
        priceUgx: addon.priceUgx,
      },
    ]);
  };

  const coverItems = useMemo(
    () => catalogItems.filter((a) => a.category === 'covers'),
    [catalogItems]
  );

  const phoneGuardItems = useMemo(
    () => ACCESSORIES.filter((a) => a.category === 'screen-guard' || a.category === 'lens-protector'),
    []
  );

  const tabs: Array<{ id: CustomizeTabId; label: string }> = isCar
    ? [
        { id: 'covers', label: 'Wraps' },
        { id: 'bumpers', label: 'Bumpers' },
        { id: 'wheels', label: 'Tyres & Rims' },
        { id: 'aero', label: 'Aero & Care' },
      ]
    : isLaptop
    ? [
        { id: 'covers', label: 'Shells' },
        { id: 'accessories', label: 'Add-Ons' },
        { id: 'charger', label: 'Chargers' },
      ]
    : [
        { id: 'covers', label: 'Covers' },
        { id: 'accessories', label: 'Guards' },
        { id: 'charger', label: 'Chargers' },
        { id: 'airpods', label: 'AirPods' },
      ];

  const activeAddonsTotal =
    (selectedSwatchId !== 'none' ? selectedCover.priceUgx : 0) +
    (!isCar && selectedScreenGuard ? selectedScreenGuard.priceUgx : 0) +
    (selectedLensOrHub ? selectedLensOrHub.priceUgx : 0) +
    (isLaptop && keyboardSkinEnabled ? laptopKeyboardItem.priceUgx : 0) +
    (isLaptop && coolingStandEnabled ? laptopStandItem.priceUgx : 0) +
    (isCar && selectedFrontBumper ? selectedFrontBumper.priceUgx : 0) +
    (isCar && selectedRearBumper ? selectedRearBumper.priceUgx : 0) +
    (isCar && selectedCarTyres ? selectedCarTyres.priceUgx : 0) +
    (isCar && selectedCarAero ? selectedCarAero.priceUgx : 0) +
    (isCar && carCeramicBuffEnabled ? carBuffItem.priceUgx : 0) +
    (isCar && carWindowTintEnabled ? carTintItem.priceUgx : 0);

  const isDrawerMinimized = drawerHeight <= 145;

  return (
    <div
      ref={rootContainerRef}
      className="flex flex-col h-full px-4 pt-1 pb-1.5 text-slate-900 dark:text-white select-none overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-1 shrink-0 relative">
        <button
          type="button"
          onClick={onBackToExperience}
          title="Back"
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-slate-200/75 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 text-center pr-8">
          <div className="inline-flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-[#a78bfa] shrink-0" />
            <h2 className="text-[15.5px] font-bold text-slate-900 dark:text-white leading-tight tracking-tight">
              {isCar ? 'Customize Your Ride' : isLaptop ? 'Customize Laptop' : 'Customize Phone'}
            </h2>
          </div>
          <p className="text-[10.5px] text-slate-600 dark:text-slate-300/80 mt-0.5 truncate">
            {isCar
              ? 'Preview satin wraps, buff used scratches & fit alloys'
              : isLaptop
              ? 'Shells, cooling stand, keyboard skin & included charger'
              : 'Covers, charger plug motion, adapters & AirPods'}
          </p>
        </div>
      </div>

      {/* Live Interactive 3D Stage (automatically grows when drawer is dragged down!) */}
      <div className="relative flex-1 min-h-[145px] my-0.5 flex items-center">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none pl-4">
          <div className="w-[205px] h-[205px] rounded-full border-[2.5px] border-indigo-400/45 dark:border-[#3b82f6]/65 shadow-[0_0_32px_rgba(79,70,229,0.2),inset_0_0_24px_rgba(99,102,241,0.14)] dark:shadow-[0_0_36px_rgba(59,130,246,0.45),inset_0_0_26px_rgba(99,102,241,0.3)] flex items-center justify-center">
            <div className="w-[162px] h-[162px] rounded-full border border-indigo-400/25 dark:border-[#60a5fa]/35" />
          </div>
        </div>

        {/* Left Vertical Column of 6 Circular Swatches */}
        <div className="relative z-10 flex flex-col gap-1.5">
          {swatches.map((swatch) => {
            const active = selectedSwatchId === swatch.id;
            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => {
                  setSelectedSwatchId(swatch.id);
                  setCoverPickedFromCard(false);
                  const matched = catalogItems.find((a) => a.id === swatch.accessoryId);
                  if (matched) setSelectedCover(matched);
                }}
                title={swatch.label}
                className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-transform ${
                  active
                    ? 'ring-2 ring-indigo-500 dark:ring-sky-400 ring-offset-2 ring-offset-[#f4f7fe] dark:ring-offset-[#070b1a] scale-105'
                    : 'ring-1 ring-slate-900/20 dark:ring-white/30 hover:scale-105'
                }`}
                style={{
                  background: swatch.isNone
                    ? '#0f172a'
                    : swatch.pattern === 'carbon'
                    ? 'repeating-linear-gradient(45deg, #1b1f29, #1b1f29 2px, #374054 2px, #374054 4px)'
                    : swatch.hex,
                }}
              >
                {swatch.isNone && <Ban className="w-3.5 h-3.5 text-sky-300" />}
              </button>
            );
          })}
        </div>

        {/* Live 3D Customizer GLB Preview */}
        <div className="flex-1 h-full min-w-0 ml-1">
          <Phone3DCanvas
            product={product}
            cameraPreset={cameraPreset}
            showSPen={false}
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
            interactive={true}
            paused={paused}
          />
        </div>

        {/* Top-Right Quick Live Charger Plug-In / Plug-Out Pill (Laptops & Phones) */}
        {!isCar && (
          <div className="absolute right-0 top-1 z-20 flex flex-col items-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (!showCharger3D) {
                  setShowCharger3D(true);
                  setChargerPluggedIn(true);
                } else {
                  setChargerPluggedIn((v) => !v);
                }
              }}
              className={`h-7 px-2.5 rounded-xl border text-[10px] font-semibold flex items-center gap-1.5 shadow-md transition-all ${
                showCharger3D && chargerPluggedIn
                  ? 'bg-emerald-600 border-emerald-500 text-white dark:bg-emerald-600/85 dark:border-emerald-300/60'
                  : 'bg-white/95 border-slate-200/90 text-slate-800 hover:bg-slate-50 dark:bg-[#121626]/92 dark:border-white/18 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {showCharger3D && chargerPluggedIn ? (
                <>
                  <PlugZap className="w-3.5 h-3.5 text-emerald-100" />
                  <span>Unplug Charger</span>
                </>
              ) : (
                <>
                  <Plug className="w-3.5 h-3.5 text-indigo-600 dark:text-sky-300" />
                  <span>{showCharger3D ? 'Plug In' : 'Show Charger'}</span>
                </>
              )}
            </button>

            {isPhone && previewAirPods && (
              <button
                type="button"
                onClick={() => setPreviewAirPods(null)}
                className="h-6 px-2 rounded-lg bg-white/95 border border-slate-200/90 text-[9.5px] font-medium text-slate-800 hover:text-slate-950 shadow-xs dark:shadow-none dark:bg-[#121626]/90 dark:border-white/15 dark:text-slate-200 dark:hover:text-white flex items-center gap-1"
              >
                <Headphones className="w-3 h-3 text-indigo-600 dark:text-sky-300" />
                <span>Hide AirPods</span>
              </button>
            )}
          </div>
        )}

        {/* Bottom-Right Compact Live Summary Pill */}
        <div className="absolute right-0 bottom-1 z-20 rounded-xl bg-white/95 dark:bg-[#0d111e]/92 border border-slate-200/90 dark:border-white/16 px-2.5 py-1.5 shadow-[0_8px_20px_-8px_rgba(15,23,42,0.18)] dark:shadow-xl flex items-center gap-2 max-w-[205px]">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold text-slate-900 dark:text-white truncate">
              {selectedSwatchId === 'none' ? 'Factory Finish' : selectedCover.shortName}
              {showCharger3D && !isCar ? (chargerPluggedIn ? ' · Charging' : ' · Unplugged') : ''}
            </div>
            <div className="text-[11px] font-bold text-[#b45309] dark:text-[#f4c84a] tabular-nums leading-tight">
              {activeAddonsTotal > 0 ? `+${formatUgx(activeAddonsTotal)}` : 'Included Charger Free'}
            </div>
          </div>
        </div>
      </div>

      {/* Freely Draggable-Height Customization Sheet */}
      <div
        style={{
          height: `${drawerHeight}px`,
          transition: isDraggingDrawer ? 'none' : 'height 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="shrink-0 -mx-4 px-4 pt-1 pb-1.5 rounded-t-[24px] bg-white/96 dark:bg-[#0a0f22]/96 border-t border-slate-200/95 dark:border-white/16 shadow-[0_-10px_30px_rgba(15,23,42,0.1)] dark:shadow-[0_-12px_32px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden"
      >
        {/* Tactile Drag Handle Bar (drag to ANY height or tap toggle button) */}
        <div
          onPointerDown={handleDrawerHandlePointerDown}
          style={{ touchAction: 'none' }}
          title="Drag up or down to resize customization panel"
          className="shrink-0 flex flex-col items-center pt-1 pb-1.5 cursor-ns-resize select-none"
        >
          <div className="w-11 h-1.5 rounded-full bg-slate-300 hover:bg-slate-400 dark:bg-white/32 dark:hover:bg-white/55 transition-colors" />
          <div className="w-full flex items-center justify-between mt-1 text-[9.5px] text-slate-500 dark:text-slate-400">
            <span>{isDrawerMinimized ? 'Pull up to customize' : 'Drag down for full 3D view'}</span>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={toggleDrawerSnap}
              className="inline-flex items-center gap-0.5 text-indigo-600 hover:text-indigo-700 dark:text-sky-300 dark:hover:text-sky-200 font-semibold"
            >
              {isDrawerMinimized ? (
                <>
                  <span>Expand</span>
                  <ChevronUp className="w-3 h-3" />
                </>
              ) : (
                <>
                  <span>Minimize</span>
                  <ChevronDown className="w-3 h-3" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          className={`grid gap-1.5 mb-1.5 shrink-0 ${
            tabs.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  handleTabSwitch(tab.id);
                  if (drawerHeight < 210) setDrawerHeight(DEFAULT_DRAWER_HEIGHT);
                }}
                className={`py-1.5 px-1 rounded-full text-[10.5px] font-semibold transition-all whitespace-nowrap truncate ${
                  active
                    ? 'bg-gradient-to-r from-[#5b4bff] to-[#4f46e5] text-white shadow-[0_4px_14px_rgba(91,75,255,0.38)] dark:shadow-[0_4px_14px_rgba(91,75,255,0.45)]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-slate-200/90 dark:bg-[#12172b] dark:text-slate-200 dark:hover:bg-white/12 dark:border-white/15'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic Mini Luxury Product Catalog Area (Expands/Collapses smoothly with drawer height) */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar mb-1.5 space-y-2">
        {/* TAB 1: COVERS / SHELLS / WRAPS (Mini Luxury Studio Cards) */}
        {activeTab === 'covers' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {coverItems.map((item) => {
              const isSelected = selectedSwatchId !== 'none' && selectedCover.id === item.id;
              const vis = resolveAccessoryVisual(item);
              return (
                <LuxuryMiniCatalogCard
                  key={item.id}
                  title={item.shortName}
                  subtitle={vis.caption}
                  priceText={formatUgx(item.priceUgx)}
                  imageSrc={vis.imageSrc}
                  objectPosition={vis.objectPosition}
                  swatchHex={vis.swatchHex}
                  active={isSelected}
                  compact={true}
                  onSelect={() => handleSelectCoverCard(item)}
                />
              );
            })}
          </div>
        )}

        {/* TAB 2 (LAPTOP): FULL 3D ACCESSORIES MINI LUXURY CARDS */}
        {activeTab === 'accessories' && isLaptop && (
          <div className="grid grid-cols-2 gap-1.5">
            {[
              {
                item: laptopStandItem,
                enabled: coolingStandEnabled,
                toggle: () => setCoolingStandEnabled((v) => !v),
              },
              {
                item: laptopKeyboardItem,
                enabled: keyboardSkinEnabled,
                toggle: () => setKeyboardSkinEnabled((v) => !v),
              },
              {
                item: laptopHubItem,
                enabled: Boolean(selectedLensOrHub),
                toggle: () =>
                  setSelectedLensOrHub((curr) => (curr ? null : laptopHubItem)),
              },
              {
                item: laptopPrivacyItem,
                enabled: Boolean(selectedScreenGuard),
                toggle: () =>
                  setSelectedScreenGuard((curr) => (curr ? null : laptopPrivacyItem)),
              },
            ].map(({ item, enabled, toggle }) => {
              const vis = resolveAccessoryVisual(item);
              return (
                <LuxuryMiniCatalogCard
                  key={item.id}
                  title={item.shortName}
                  subtitle={vis.caption}
                  priceText={`+${formatUgx(item.priceUgx)}`}
                  imageSrc={vis.imageSrc}
                  objectPosition={vis.objectPosition}
                  swatchHex={vis.swatchHex}
                  active={enabled}
                  compact={true}
                  onSelect={toggle}
                />
              );
            })}
          </div>
        )}

        {/* TAB 2 (PHONE): SCREEN GUARDS & LENS RINGS MINI LUXURY CARDS */}
        {activeTab === 'accessories' && isPhone && (
          <div className="grid grid-cols-2 gap-1.5">
            {phoneGuardItems.map((item) => {
              const enabled =
                item.category === 'screen-guard'
                  ? selectedScreenGuard?.id === item.id
                  : selectedLensOrHub?.id === item.id;
              const vis = resolveAccessoryVisual(item);
              return (
                <LuxuryMiniCatalogCard
                  key={item.id}
                  title={item.shortName}
                  subtitle={vis.caption}
                  priceText={`+${formatUgx(item.priceUgx)}`}
                  imageSrc={vis.imageSrc}
                  objectPosition={vis.objectPosition}
                  swatchHex={vis.swatchHex}
                  active={enabled}
                  compact={true}
                  onSelect={() => {
                    if (item.category === 'screen-guard') {
                      setFocusAngleOverride('front');
                      setSelectedScreenGuard((curr) => (curr?.id === item.id ? null : item));
                    } else {
                      setFocusAngleOverride('case-back');
                      setSelectedLensOrHub((curr) => (curr?.id === item.id ? null : item));
                    }
                  }}
                />
              );
            })}
          </div>
        )}

        {/* TAB 2 (CARS): FRONT & REAR BUMPERS MINI LUXURY CARDS */}
        {isCar && activeTab === 'bumpers' && (
          <div className="grid grid-cols-2 gap-1.5">
            {carBumperItems.map((item) => {
              const enabled =
                item.category === 'front-bumper'
                  ? selectedFrontBumper?.id === item.id
                  : selectedRearBumper?.id === item.id;
              const vis = resolveAccessoryVisual(item);
              return (
                <LuxuryMiniCatalogCard
                  key={item.id}
                  title={item.shortName}
                  subtitle={vis.caption}
                  priceText={`+${formatUgx(item.priceUgx)}`}
                  imageSrc={vis.imageSrc}
                  objectPosition={vis.objectPosition}
                  swatchHex={vis.swatchHex}
                  active={enabled}
                  compact={true}
                  onSelect={() => {
                    if (item.category === 'front-bumper') {
                      setFocusAngleOverride('front');
                      setSelectedFrontBumper((curr) => (curr?.id === item.id ? null : item));
                    } else {
                      setFocusAngleOverride('back');
                      setSelectedRearBumper((curr) => (curr?.id === item.id ? null : item));
                    }
                  }}
                />
              );
            })}
          </div>
        )}

        {/* TAB 3 (CARS): TYRES & FORGED ALLOY RIMS MINI LUXURY CARDS */}
        {isCar && activeTab === 'wheels' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {carWheelItems.map((item) => {
              const enabled =
                item.category === 'tyres'
                  ? selectedCarTyres?.id === item.id
                  : selectedLensOrHub?.id === item.id;
              const vis = resolveAccessoryVisual(item);
              return (
                <LuxuryMiniCatalogCard
                  key={item.id}
                  title={item.shortName}
                  subtitle={vis.caption}
                  priceText={`+${formatUgx(item.priceUgx)}`}
                  imageSrc={vis.imageSrc}
                  objectPosition={vis.objectPosition}
                  swatchHex={vis.swatchHex}
                  active={enabled}
                  compact={true}
                  onSelect={() => {
                    setFocusAngleOverride('side');
                    if (item.category === 'tyres') {
                      setSelectedCarTyres((curr) => (curr?.id === item.id ? null : item));
                    } else {
                      setSelectedLensOrHub((curr) => (curr?.id === item.id ? null : item));
                    }
                  }}
                />
              );
            })}
          </div>
        )}

        {/* TAB 4 (CARS): AERO SPOILERS, LIMO TINT & 9H BUFF MINI LUXURY CARDS */}
        {isCar && activeTab === 'aero' && (
          <div className="grid grid-cols-2 gap-1.5">
            {carAeroCareItems.map((item) => {
              const enabled =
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
                  priceText={`+${formatUgx(item.priceUgx)}`}
                  imageSrc={vis.imageSrc}
                  objectPosition={vis.objectPosition}
                  swatchHex={vis.swatchHex}
                  active={enabled}
                  compact={true}
                  onSelect={() => {
                    if (item.id === 'car-ppf-ceramic') {
                      setFocusAngleOverride('hero');
                      setCarCeramicBuffEnabled((v) => !v);
                    } else if (item.id === 'car-window-tint') {
                      setFocusAngleOverride('side');
                      setCarWindowTintEnabled((v) => !v);
                    } else {
                      setFocusAngleOverride(item.id === 'car-gt-spoiler' ? 'back' : 'hero');
                      setSelectedCarAero((curr) => (curr?.id === item.id ? null : item));
                    }
                  }}
                />
              );
            })}
          </div>
        )}

        {/* TAB 3 (LAPTOPS & PHONES): INCLUDED CHARGER (LIVE PLUG MOTION) + EXTRA SELLER ADAPTERS MINI CATALOG */}
        {activeTab === 'charger' && !isCar && (
          <div className="space-y-2">
            {/* Included Original Charger Luxury Strip */}
            <div className="rounded-xl bg-emerald-50/90 dark:bg-emerald-950/45 border border-emerald-300/80 dark:border-emerald-400/40 p-2 flex items-center gap-2">
              <img
                src={CHARGER_STUDIO_IMAGE}
                alt="Included original charger"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="opti-dark-card-img w-12 h-10 rounded-lg object-cover border border-slate-900/15 dark:border-white/15 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                  Included Free in Box
                </div>
                <div className="text-[10px] font-bold text-slate-900 dark:text-white truncate">
                  {product.includedCharger?.name ||
                    (isLaptop ? '65W USB-C Laptop Adapter' : 'Fast USB-C Charger & Cable')}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedAdapter(null);
                  setShowCharger3D(true);
                  setChargerPluggedIn((v) => !v);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 text-[10px] font-bold shrink-0 flex items-center gap-1 transition-colors"
              >
                {chargerPluggedIn ? (
                  <>
                    <Plug className="w-3 h-3" />
                    <span>Unplug</span>
                  </>
                ) : (
                  <>
                    <PlugZap className="w-3 h-3" />
                    <span>Plug In</span>
                  </>
                )}
              </button>
            </div>

            {/* Extra Adapters Sold Separately from Same Seller */}
            <div className="flex items-center justify-between px-0.5 text-[9.5px]">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Store className="w-3 h-3 text-indigo-600 dark:text-sky-400" />
                Extra Adapters · {SELLER_INFO.name}
              </span>
              <span className="text-[8.5px] text-amber-700 dark:text-amber-300/90 font-semibold">Sold Separately</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {extraAdapters.map((addon) => {
                const vis = resolveSellerAddonVisual(addon);
                const isSelectedAd = showCharger3D && selectedAdapter?.id === addon.id;
                return (
                  <LuxuryMiniCatalogCard
                    key={addon.id}
                    title={addon.shortName}
                    subtitle={addon.specs}
                    priceText={formatUgx(addon.priceUgx)}
                    imageSrc={vis.imageSrc}
                    objectPosition={vis.objectPosition}
                    swatchHex={vis.swatchHex}
                    active={isSelectedAd}
                    compact={true}
                    actionLabel="Add Adapter"
                    onSelect={() => {
                      if (isSelectedAd) {
                        setSelectedAdapter(null);
                        setShowCharger3D(false);
                      } else {
                        setSelectedAdapter(addon);
                        setShowCharger3D(true);
                        setChargerPluggedIn(true);
                        if (addon.id === 'seller-ph-magsafe-pad') {
                          setFocusAngleOverride('case-back');
                        } else {
                          setFocusAngleOverride('front');
                        }
                      }
                    }}
                    onQuickAdd={() => handleAddSellerAddon(addon)}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4 (PHONES): AIRPODS & EARBUDS MINI LUXURY CATALOG (NOT INCLUDED WITH PHONE) */}
        {activeTab === 'airpods' && isPhone && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5 text-[9.5px]">
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <Headphones className="w-3 h-3 text-indigo-600 dark:text-sky-400" />
                AirPods & Audio · {SELLER_INFO.name}
              </span>
              <span className="text-[8.5px] font-semibold text-amber-700 dark:text-amber-300">
                Not Included with Phone
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {SELLER_AUDIO_AIRPODS.map((pod) => {
                const isPreviewing = previewAirPods?.id === pod.id;
                const vis = resolveSellerAddonVisual(pod);
                return (
                  <LuxuryMiniCatalogCard
                    key={pod.id}
                    title={pod.shortName}
                    subtitle={isPreviewing ? 'Previewing on 3D' : 'Tap to preview 3D'}
                    priceText={formatUgx(pod.priceUgx)}
                    imageSrc={vis.imageSrc}
                    objectPosition={vis.objectPosition}
                    swatchHex={vis.swatchHex}
                    active={isPreviewing}
                    compact={true}
                    actionLabel="Add Audio"
                    onSelect={() => setPreviewAirPods((curr) => (curr?.id === pod.id ? null : pod))}
                    onQuickAdd={() => handleAddSellerAddon(pod)}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

        {/* Recommended Bundle Card (shown when drawer has room) */}
        {drawerHeight >= 225 && (
          <button
            type="button"
            onClick={() => setBundleSelected((v) => !v)}
            className={`w-full rounded-2xl border px-3 py-1.5 mb-1.5 flex items-center justify-between gap-2 text-left transition-all shrink-0 ${
              bundleSelected
                ? 'bg-amber-50/90 border-amber-400/80 shadow-[0_4px_14px_rgba(217,119,6,0.16)] dark:bg-indigo-950/75 dark:border-amber-400/60 dark:shadow-[0_0_14px_rgba(244,200,74,0.2)]'
                : 'bg-slate-50/95 border-slate-200/90 hover:border-indigo-300 dark:bg-[#0e1325]/95 dark:border-white/14 dark:hover:border-white/28'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-xl bg-amber-100 dark:bg-amber-400/15 border border-amber-300 dark:border-amber-400/30 flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4 text-amber-700 dark:text-[#f4c84a]" />
              </div>
              <div className="min-w-0">
                <div className="text-[11.5px] font-bold text-slate-900 dark:text-white truncate">Recommended Bundle</div>
                <div className="text-[9.5px] text-slate-600 dark:text-slate-300/80 truncate">
                  {isCar
                    ? 'Vehicle + Satin Wrap + 9H Scratch Buff'
                    : isLaptop
                    ? 'Laptop + Shell + Privacy Filter + Free Charger'
                    : 'Phone + Case + Screen Guard + Free Charger'}
                </div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[#e11d48] text-white text-[10.5px] font-bold shrink-0 tabular-nums">
              -15%
            </span>
          </button>
        )}

        {/* Primary Bottom Pill CTA */}
        <button
          type="button"
          onClick={handleAddConfiguredToCart}
          className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#5b4bff] via-[#4f46e5] to-[#3b82f6] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[13px] font-semibold text-white shadow-[0_6px_22px_rgba(91,75,255,0.45)] whitespace-nowrap shrink-0"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>
            {bundleSelected
              ? 'Add Bundle (-15%)'
              : activeAddonsTotal > 0
              ? `Add Customized (${formatUgx(activeAddonsTotal)})`
              : 'Add to Cart'}
          </span>
        </button>
      </div>
    </div>
  );
};
