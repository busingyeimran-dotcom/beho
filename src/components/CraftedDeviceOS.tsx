import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  Bluetooth,
  Calculator as CalcIcon,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FileText,
  Flashlight,
  Globe,
  Grid,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Phone,
  Search,
  Settings,
  ShieldCheck,
  Signal,
  Smartphone,
  Sparkles,
  Square,
  Store,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CraftedDetectedApp, PhoneProduct, formatUgx } from '../data/catalog';
import { AndroidAppId, OneUIPhoneOS } from './OneUIPhoneOS';
import {
  RealisticMobileAppView,
  RealisticSocialIcon,
  SocialOrStoreAppId,
} from './RealisticMobileApps';
import { triggerDetentTick, triggerPageSwitchFeedback } from '../utils/tactileFeedback';

interface CraftedDeviceOSProps {
  product: PhoneProduct;
  activeApp: AndroidAppId;
  onAppChange: (app: AndroidAppId) => void;
  compact?: boolean;
  overrideOverlay?: React.ReactNode;
}

function getAppIcon(matchedId: CraftedDetectedApp['matchedId'], sizeClass = 'w-4 h-4') {
  switch (matchedId) {
    case 'camera':
      return <Camera className={`${sizeClass} text-white`} />;
    case 'gallery':
      return <ImageIcon className={`${sizeClass} text-white`} />;
    case 'phone':
      return <Phone className={`${sizeClass} text-white`} />;
    case 'messages':
      return <MessageSquare className={`${sizeClass} text-white`} />;
    case 'chrome':
    case 'google':
      return <Globe className={`${sizeClass} text-white`} />;
    case 'settings':
      return <Settings className={`${sizeClass} text-white`} />;
    case 'playstore':
      return <Store className={`${sizeClass} text-white`} />;
    case 'calculator':
      return <CalcIcon className={`${sizeClass} text-white`} />;
    case 'clock':
      return <Clock className={`${sizeClass} text-white`} />;
    case 'notes':
      return <FileText className={`${sizeClass} text-white`} />;
    case 'calendar':
      return <Calendar className={`${sizeClass} text-white`} />;
    default:
      return <Sparkles className={`${sizeClass} text-white`} />;
  }
}

export const CraftedDeviceOS: React.FC<CraftedDeviceOSProps> = ({
  product,
  activeApp,
  onAppChange,
  compact = false,
  overrideOverlay,
}) => {
  const crafted = product.craftedUI;
  const [isLocked, setIsLocked] = useState(activeApp === 'home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickPanelOpen, setQuickPanelOpen] = useState(false);
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [torchOn, setTorchOn] = useState(false);
  const [screenBrightness, setScreenBrightness] = useState(95);
  const [activeCustomApp, setActiveCustomApp] = useState<CraftedDetectedApp | null>(null);
  const [showRawSettingsShot, setShowRawSettingsShot] = useState(false);

  const lockStartY = useRef<number | null>(null);
  const [lockDragY, setLockDragY] = useState(0);
  const homeGestureStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (activeApp !== 'home') {
      setIsLocked(false);
    }
  }, [activeApp]);

  if (!crafted) {
    return (
      <OneUIPhoneOS
        product={product}
        activeApp={activeApp}
        onAppChange={onAppChange}
        compact={compact}
        overrideOverlay={overrideOverlay}
      />
    );
  }

  const isIos = crafted.osFamily === 'ios';
  const homeWallpaper = crafted.homeScreenshotUrl || crafted.lockscreenScreenshotUrl || product.imageUrl;
  const lockWallpaper = crafted.lockscreenScreenshotUrl || crafted.homeScreenshotUrl || product.imageUrl;
  const detectedApps = crafted.detectedApps ?? [];
  const homeApps = detectedApps.slice(0, 8);
  const dockApps: CraftedDetectedApp[] =
    crafted.dockAppNames && crafted.dockAppNames.length > 0
      ? crafted.dockAppNames.slice(0, 4).map((name) => {
          const found = detectedApps.find((a) => a.name.toLowerCase() === name.toLowerCase());
          if (found) return found;
          const lower = name.toLowerCase();
          const matchedId: CraftedDetectedApp['matchedId'] = lower.includes('phone') || lower.includes('call')
            ? 'phone'
            : lower.includes('messag') || lower.includes('chat')
            ? 'messages'
            : lower.includes('cam')
            ? 'camera'
            : 'chrome';
          return {
            name,
            matchedId,
            badgeColor:
              matchedId === 'phone'
                ? '#10b981'
                : matchedId === 'messages'
                ? '#2563eb'
                : matchedId === 'camera'
                ? '#f43f5e'
                : '#0ea5e9',
          };
        })
      : [
          { name: 'Phone', matchedId: 'phone', badgeColor: '#10b981' },
          { name: 'Messages', matchedId: 'messages', badgeColor: '#2563eb' },
          { name: 'Chrome', matchedId: 'chrome', badgeColor: '#0ea5e9' },
          { name: 'Camera', matchedId: 'camera', badgeColor: '#f43f5e' },
        ];

  const unlockCrafted = () => {
    triggerPageSwitchFeedback();
    setIsLocked(false);
    setLockDragY(0);
  };

  const handleLaunchDetectedApp = (app: CraftedDetectedApp) => {
    triggerDetentTick();
    setDrawerOpen(false);
    setQuickPanelOpen(false);
    setIsLocked(false);
    const lowerName = app.name.toLowerCase();
    if (lowerName.includes('facebook')) {
      setActiveCustomApp(null);
      onAppChange('facebook');
      return;
    }
    if (lowerName.includes('whatsapp')) {
      setActiveCustomApp(null);
      onAppChange('whatsapp');
      return;
    }
    if (lowerName.includes('instagram')) {
      setActiveCustomApp(null);
      onAppChange('instagram');
      return;
    }
    if (lowerName.includes('youtube')) {
      setActiveCustomApp(null);
      onAppChange('youtube');
      return;
    }
    if (lowerName.includes('tiktok')) {
      setActiveCustomApp(null);
      onAppChange('tiktok');
      return;
    }
    if (lowerName.includes('spotify')) {
      setActiveCustomApp(null);
      onAppChange('spotify');
      return;
    }
    if (app.matchedId === 'custom') {
      setActiveCustomApp(app);
    } else {
      setActiveCustomApp(null);
      onAppChange(app.matchedId);
    }
  };

  const isRealisticMobileApp = [
    'playstore',
    'chrome',
    'facebook',
    'whatsapp',
    'instagram',
    'youtube',
    'tiktok',
    'spotify',
    'files',
  ].includes(activeApp);

  // Delegate standard utility apps directly into the full interactive OneUIPhoneOS engine
  if (
    !isLocked &&
    !drawerOpen &&
    !quickPanelOpen &&
    !activeCustomApp &&
    !overrideOverlay &&
    !isRealisticMobileApp &&
    activeApp !== 'home' &&
    activeApp !== 'settings'
  ) {
    return (
      <OneUIPhoneOS
        product={product}
        activeApp={activeApp}
        onAppChange={onAppChange}
        compact={compact}
      />
    );
  }

  const iconBox = compact ? 'w-9 h-9 rounded-[28%]' : 'w-11 h-11 rounded-[30%]';
  const labelClass = compact ? 'text-[8.5px]' : 'text-[10.5px]';

  return (
    <div className="relative flex-1 flex flex-col h-full w-full bg-black text-white overflow-hidden select-none">
      {/* Side Lock Button */}
      <button
        type="button"
        onClick={() => {
          setDrawerOpen(false);
          setActiveCustomApp(null);
          setIsLocked((v) => !v);
        }}
        title={isLocked ? 'Unlock Crafted Screen' : 'Show Lockscreen'}
        className="absolute right-1 top-12 z-40 px-1.5 py-1 rounded-l-md bg-black/60 hover:bg-black/85 border border-r-0 border-white/20 text-[8px] text-white/85 flex items-center gap-0.5 backdrop-blur-sm"
      >
        <Lock className="w-2.5 h-2.5" />
      </button>

      {/* Authentic Uploaded Home / Lockscreen Wallpaper Backdrop */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-300"
        style={{
          backgroundImage: (isLocked ? lockWallpaper : homeWallpaper)
            ? `url('${isLocked ? lockWallpaper : homeWallpaper}')`
            : `linear-gradient(155deg, ${product.chassisColor}55, #091022, #04070e)`,
          filter: drawerOpen ? 'blur(10px) brightness(0.45)' : activeApp === 'home' && !isLocked ? 'brightness(0.88)' : 'brightness(0.28)',
        }}
      />

      {/* Device Top Status Bar (Tap to pull Quick Panel / Control Center) */}
      <button
        type="button"
        onClick={() => {
          if (isLocked) return;
          triggerDetentTick();
          setDrawerOpen(false);
          setQuickPanelOpen((v) => !v);
        }}
        className={`relative z-30 w-full flex items-center justify-between ${
          compact ? 'px-3 pt-1.5 pb-1 text-[8.5px]' : 'px-4 pt-2 pb-1 text-[10.5px]'
        } font-semibold bg-gradient-to-b from-black/55 to-transparent shrink-0`}
      >
        <span className="tabular-nums">09:41</span>
        {isIos ? (
          <div className="w-16 h-3.5 rounded-b-lg bg-black flex items-center justify-center gap-1 -mt-1.5 border border-white/10">
            <span className="w-5 h-1 rounded-full bg-slate-800" />
          </div>
        ) : (
          <span className="w-2.5 h-2.5 rounded-full bg-black border border-slate-700" />
        )}
        <div className="flex items-center gap-1">
          <Signal className="w-2.5 h-2.5" />
          {wifiOn && <Wifi className="w-2.5 h-2.5" />}
          <BatteryCharging className="w-3 h-3 text-emerald-300" />
        </div>
      </button>

      {/* Main Crafted UI Stage */}
      <div
        className="relative z-20 flex-1 min-h-0 flex flex-col overflow-hidden"
        style={{ filter: `brightness(${screenBrightness}%)` }}
      >
        {overrideOverlay ? (
          overrideOverlay
        ) : isLocked ? (
          /* LOCKSCREEN VIEW WITH REAL SWIPE-UP-TO-UNLOCK GESTURE */
          <motion.div
            key="crafted-lockscreen"
            animate={{ y: lockDragY, opacity: Math.max(0.25, 1 + lockDragY / 210) }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            onPointerDown={(e) => {
              lockStartY.current = e.clientY;
            }}
            onPointerMove={(e) => {
              if (lockStartY.current === null) return;
              setLockDragY(Math.min(0, e.clientY - lockStartY.current));
            }}
            onPointerUp={() => {
              if (lockDragY < -28) unlockCrafted();
              else setLockDragY(0);
              lockStartY.current = null;
            }}
            className="flex-1 flex flex-col justify-between items-center p-3 bg-gradient-to-b from-black/25 via-transparent to-black/65 touch-none cursor-grab"
          >
            <div className="text-center mt-2">
              {!crafted.lockscreenScreenshotUrl && (
                <>
                  <div className={`${compact ? 'text-[38px]' : 'text-[54px]'} font-light leading-none tabular-nums drop-shadow`}>
                    09:41
                  </div>
                  <div className="text-[10px] text-white/90 mt-1">Fri, Dec 5 · {product.name}</div>
                </>
              )}
            </div>

            <div className="w-full flex items-center justify-between px-1 pb-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  unlockCrafted();
                  onAppChange('phone');
                }}
                className="w-8 h-8 rounded-full bg-black/55 border border-white/25 flex items-center justify-center"
              >
                <Phone className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  unlockCrafted();
                }}
                className="px-3.5 py-1.5 rounded-full bg-black/65 border border-white/30 text-[10px] font-semibold text-white backdrop-blur-md hover:bg-white/20 inline-flex items-center gap-1"
              >
                <ChevronUp className="w-3 h-3" /> Swipe up to unlock
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  unlockCrafted();
                  onAppChange('camera');
                }}
                className="w-8 h-8 rounded-full bg-black/55 border border-white/25 flex items-center justify-center"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ) : isRealisticMobileApp ? (
          <RealisticMobileAppView
            appId={activeApp as SocialOrStoreAppId}
            osStyle={isIos ? 'ios' : crafted.osFamily === 'hios' ? 'hios' : 'oneui'}
            product={product}
            compact={compact}
            onGoHome={() => onAppChange('home')}
            onLaunchApp={(target) => {
              setDrawerOpen(false);
              setQuickPanelOpen(false);
              onAppChange(target);
            }}
          />
        ) : activeCustomApp ? (
          /* INTERACTIVE CUSTOM DETECTED APP SCREEN */
          <div className="flex-1 bg-[#0b1020]/96 flex flex-col justify-between p-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <button
                type="button"
                onClick={() => setActiveCustomApp(null)}
                className="flex items-center gap-1 text-xs font-semibold text-sky-400"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Home</span>
              </button>
              <span className="text-xs font-bold text-white truncate">{activeCustomApp.name}</span>
              <span className="w-8" />
            </div>

            <div className="my-auto text-center space-y-2.5 p-3 rounded-2xl bg-white/[0.04] border border-white/10">
              <div
                className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center shadow-lg"
                style={{ backgroundColor: activeCustomApp.badgeColor || product.accentColor }}
              >
                {getAppIcon(activeCustomApp.matchedId, 'w-6 h-6')}
              </div>
              <div className="text-sm font-bold text-white">{activeCustomApp.name}</div>
              <p className="text-[10.5px] text-slate-300 leading-relaxed">
                Detected from {product.name} screenshot · Running natively inside crafted {crafted.osVersionLabel}.
              </p>
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9.5px] font-semibold text-emerald-300">
                <ShieldCheck className="w-3 h-3" />
                <span>Responsive Touch Verified</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveCustomApp(null)}
              className="w-full py-2 rounded-full bg-white/10 hover:bg-white/18 text-xs font-semibold text-white"
            >
              Back to {product.brand} Launcher
            </button>
          </div>
        ) : drawerOpen ? (
          /* CRAFTED APP DRAWER (DETECTED APPS + FULL REALISTIC SOCIAL/STORE ECOSYSTEM) */
          <div className="flex-1 flex flex-col p-3 overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-white">
                <Search className="w-3.5 h-3.5 text-sky-300" />
                <span>All Apps</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-2 py-0.5 rounded-full bg-white/15 text-[9.5px] font-semibold"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar grid grid-cols-4 gap-2.5 content-start py-1">
              {(
                [
                  { id: 'facebook', label: 'Facebook' },
                  { id: 'whatsapp', label: 'WhatsApp' },
                  { id: 'instagram', label: 'Instagram' },
                  { id: 'youtube', label: 'YouTube' },
                  { id: 'tiktok', label: 'TikTok' },
                  { id: 'spotify', label: 'Spotify' },
                  { id: 'files', label: 'Files' },
                ] as const
              ).map((soc) => (
                <button
                  key={soc.id}
                  type="button"
                  onClick={() => {
                    triggerDetentTick();
                    setDrawerOpen(false);
                    onAppChange(soc.id);
                  }}
                  className="flex flex-col items-center gap-1 group"
                >
                  <RealisticSocialIcon id={soc.id} shapeClass={iconBox} />
                  <span className={`${labelClass} text-white font-medium truncate w-full text-center`}>
                    {soc.label}
                  </span>
                </button>
              ))}
              {detectedApps.map((app, idx) => (
                <button
                  key={`${app.name}-${idx}`}
                  type="button"
                  onClick={() => handleLaunchDetectedApp(app)}
                  className="flex flex-col items-center gap-1 group"
                >
                  <div
                    className={`${iconBox} flex items-center justify-center shadow-md group-active:scale-90 transition-transform border border-white/15`}
                    style={{ backgroundColor: app.badgeColor || '#3b82f6' }}
                  >
                    {getAppIcon(app.matchedId, compact ? 'w-4 h-4' : 'w-5 h-5')}
                  </div>
                  <span className={`${labelClass} text-white font-medium truncate w-full text-center`}>
                    {app.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : activeApp === 'settings' ? (
          /* EXTRACTED DEVICE SETTINGS SCREEN */
          <div className="flex-1 bg-[#0a0d16]/95 p-3 overflow-y-auto no-scrollbar space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => onAppChange('home')}
                className="text-sky-400 text-[10.5px] font-semibold flex items-center gap-0.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <span className="text-xs font-bold">Settings · About Device</span>
              {crafted.settingsScreenshotUrl ? (
                <button
                  type="button"
                  onClick={() => setShowRawSettingsShot((v) => !v)}
                  className="text-[9.5px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-semibold"
                >
                  {showRawSettingsShot ? 'Parsed' : 'Original'}
                </button>
              ) : (
                <span className="w-6" />
              )}
            </div>

            {showRawSettingsShot && crafted.settingsScreenshotUrl ? (
              <div className="rounded-xl overflow-hidden border border-white/15">
                <img
                  src={crafted.settingsScreenshotUrl}
                  alt="Uploaded Settings Screenshot"
                  className="w-full h-auto object-contain"
                />
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#151926] border border-white/10 p-2.5 flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 border border-white/20"
                    style={{ backgroundColor: product.accentColor }}
                  >
                    <Smartphone className="w-4 h-4 text-slate-950" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{product.name}</div>
                    <div className="text-[10px] text-sky-300 truncate">
                      {crafted.osVersionLabel} {crafted.modelCode ? `· ${crafted.modelCode}` : ''}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {(crafted.settingsItems && crafted.settingsItems.length > 0
                    ? crafted.settingsItems
                    : [
                        { label: 'Processor', value: product.processor },
                        { label: 'Memory & Storage', value: `${product.ram} · ${product.storage}` },
                        { label: 'Display', value: product.display },
                        { label: 'Battery', value: product.battery },
                        { label: 'Camera', value: product.cameraSpec },
                      ]
                  ).map((item) => (
                    <div
                      key={item.label}
                      className="p-2 rounded-xl bg-[#151926] border border-white/8 flex items-center justify-between gap-2 text-[10px]"
                    >
                      <span className="text-slate-400 shrink-0">{item.label}</span>
                      <span className="font-semibold text-white text-right truncate">{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-emerald-950/35 border border-emerald-400/25 p-2 text-[9.5px] text-emerald-200 flex items-center justify-between">
                  <span>Showroom Price</span>
                  <span className="font-bold text-[#f4c84a] tabular-nums">{formatUgx(product.priceUgx)}</span>
                </div>
              </>
            )}
          </div>
        ) : (
          /* CRAFTED HOME LAUNCHER WITH SWIPE-UP DRAWER & SWIPE-DOWN QUICK PANEL */
          <motion.div
            key="crafted-home"
            initial={{ opacity: 0, scale: isIos ? 1.06 : 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onPointerDown={(e) => {
              homeGestureStart.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              if (!homeGestureStart.current) return;
              const dx = e.clientX - homeGestureStart.current.x;
              const dy = e.clientY - homeGestureStart.current.y;
              homeGestureStart.current = null;
              if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 32) {
                if (dy < -32) {
                  triggerDetentTick();
                  setDrawerOpen(true);
                } else if (dy > 32) {
                  triggerDetentTick();
                  setQuickPanelOpen(true);
                }
              }
            }}
            className={`flex-1 flex flex-col justify-between touch-none ${compact ? 'px-2.5 py-2' : 'px-4 py-3'}`}
          >
            {/* Subtle System Badge */}
            <div className="rounded-2xl bg-black/50 backdrop-blur-md border border-white/15 px-2.5 py-1.5 flex items-center justify-between">
              <div className="min-w-0">
                <div className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-white truncate`}>
                  {product.name}
                </div>
                <div className="text-[8.5px] text-sky-300 truncate">{crafted.osVersionLabel}</div>
              </div>
              <button
                type="button"
                onClick={() => onAppChange('settings')}
                className="px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-[8.5px] font-semibold text-white shrink-0"
              >
                Specs
              </button>
            </div>

            {/* Interactive Home Apps Grid */}
            <div className="grid grid-cols-4 gap-2 text-center my-auto">
              {homeApps.map((app, idx) => (
                <button
                  key={`${app.name}-${idx}`}
                  type="button"
                  onClick={() => handleLaunchDetectedApp(app)}
                  className="flex flex-col items-center gap-0.5 group"
                >
                  <div
                    className={`${iconBox} flex items-center justify-center shadow-lg border border-white/20 group-active:scale-90 transition-transform`}
                    style={{ backgroundColor: app.badgeColor || '#3b82f6' }}
                  >
                    {getAppIcon(app.matchedId, compact ? 'w-4 h-4' : 'w-5 h-5')}
                  </div>
                  <span className={`${labelClass} font-medium text-white drop-shadow truncate w-full`}>
                    {app.name}
                  </span>
                </button>
              ))}
            </div>

            {/* App Drawer Pill + Crafted Persistent Dock */}
            <div className="space-y-1.5">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="px-2.5 py-0.5 rounded-full bg-black/55 border border-white/20 text-[8.5px] font-semibold text-white/90 flex items-center gap-1 hover:bg-white/20"
                >
                  <Grid className="w-2.5 h-2.5" />
                  <span>Swipe up · All Apps</span>
                </button>
              </div>

              <div className="rounded-2xl bg-black/45 backdrop-blur-md border border-white/15 p-1.5 grid grid-cols-4 gap-1.5">
                {dockApps.map((d, idx) => (
                  <button
                    key={`${d.name}-dock-${idx}`}
                    type="button"
                    onClick={() => handleLaunchDetectedApp(d)}
                    title={d.name}
                    className="flex items-center justify-center group"
                  >
                    <div
                      className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-[28%] flex items-center justify-center shadow group-active:scale-90 transition-transform border border-white/20`}
                      style={{ backgroundColor: d.badgeColor || '#2563eb' }}
                    >
                      {getAppIcon(d.matchedId, 'w-4 h-4')}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Settings / Control Center Overlay */}
        <AnimatePresence>
          {quickPanelOpen && (
            <motion.div
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -60 }}
              className="absolute inset-0 z-30 bg-black/88 backdrop-blur-2xl p-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{isIos ? 'Control Center' : 'Quick Settings'}</span>
                  <button type="button" onClick={() => setQuickPanelOpen(false)}>
                    <X className="w-3.5 h-3.5 text-white/75" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[9px]">
                  {[
                    { label: 'Wi-Fi', on: wifiOn, icon: Wifi, toggle: () => setWifiOn((v) => !v) },
                    { label: 'Bluetooth', on: btOn, icon: Bluetooth, toggle: () => setBtOn((v) => !v) },
                    { label: 'Torch', on: torchOn, icon: Flashlight, toggle: () => setTorchOn((v) => !v) },
                  ].map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={t.toggle}
                      className={`p-2 rounded-2xl flex flex-col items-center gap-1 ${
                        t.on ? 'bg-blue-600 text-white' : 'bg-white/12 text-slate-300'
                      }`}
                    >
                      <t.icon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
                <div className="p-2.5 rounded-2xl bg-white/10 flex items-center gap-2">
                  <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <input
                    type="range"
                    min={55}
                    max={105}
                    value={screenBrightness}
                    onChange={(e) => setScreenBrightness(Number(e.target.value))}
                    className="w-full accent-blue-500 h-1"
                  />
                </div>
                <div className="p-2.5 rounded-2xl bg-white/10 text-[9.5px]">
                  <div className="font-bold text-sky-300 flex items-center gap-1">
                    <Bell className="w-3 h-3" /> {product.name}
                  </div>
                  <p className="text-slate-300 mt-0.5">{crafted.osVersionLabel} · Notifications ready</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickPanelOpen(false)}
                className="w-12 h-1 rounded-full bg-white/40 mx-auto"
                aria-label="Close Quick Panel"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* System Navigation Bar */}
      {isIos ? (
        <div className="relative z-20 h-5 flex items-center justify-center bg-black/40">
          <button
            type="button"
            onClick={() => {
              setActiveCustomApp(null);
              setDrawerOpen(false);
              onAppChange('home');
            }}
            aria-label="Home Bar"
            className="w-20 h-1 rounded-full bg-white/85"
          />
        </div>
      ) : (
        <div className="relative z-20 h-7 bg-black/75 border-t border-white/10 px-6 flex items-center justify-between text-slate-300">
          <button
            type="button"
            onClick={() => {
              if (activeCustomApp) setActiveCustomApp(null);
              else if (drawerOpen) setDrawerOpen(false);
              else onAppChange('home');
            }}
            aria-label="Back"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveCustomApp(null);
              setDrawerOpen(false);
              onAppChange('home');
            }}
            aria-label="Home"
          >
            <ChevronRight className="w-3.5 h-3.5 -rotate-90" />
          </button>
          <button type="button" onClick={() => setDrawerOpen((v) => !v)} aria-label="Apps Drawer">
            <Square className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
