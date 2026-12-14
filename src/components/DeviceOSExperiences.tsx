import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  Bluetooth,
  Camera,
  Car,
  Check,
  ChevronLeft,
  ChevronUp,
  Compass,
  Cpu,
  Flashlight,
  FolderOpen,
  Gauge,
  Globe,
  HardDrive,
  Home,
  Image as ImageIcon,
  Info,
  Lock,
  MessageCircle,
  Monitor,
  Moon,
  Music2,
  Navigation,
  Phone,
  Plane,
  Play,
  Power,
  RotateCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Sliders,
  Square,
  Store,
  Sun,
  Thermometer,
  Volume2,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PhoneProduct, formatUgx } from '../data/catalog';
import { AndroidAppId } from './OneUIPhoneOS';
import {
  RealisticMobileAppView,
  RealisticSocialIcon,
  SocialOrStoreAppId,
} from './RealisticMobileApps';
import { RealisticWindowsOS } from './RealisticWindowsOS';
import { triggerDetentTick, triggerPageSwitchFeedback } from '../utils/tactileFeedback';

interface DeviceOSProps {
  product: PhoneProduct;
  activeApp: AndroidAppId;
  onAppChange: (app: AndroidAppId) => void;
  compact?: boolean;
  overrideOverlay?: React.ReactNode;
}

const SOCIAL_STORE_IDS: ReadonlyArray<string> = [
  'playstore',
  'chrome',
  'facebook',
  'whatsapp',
  'instagram',
  'youtube',
  'tiktok',
  'spotify',
  'files',
];

function isSocialOrStoreApp(app: AndroidAppId): app is SocialOrStoreAppId {
  return SOCIAL_STORE_IDS.includes(app);
}

/* ============================================================================
 * 1. Authentic Apple iOS 17 Experience (iPhone · Face ID Lock Screen, Control Center, Notification Center, App Library & Real Apps)
 * ========================================================================== */
export const IPhoneIOSOS: React.FC<DeviceOSProps> = ({
  product,
  activeApp,
  onAppChange,
  compact = false,
  overrideOverlay,
}) => {
  const [isLocked, setIsLocked] = useState(activeApp === 'home');
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [notifCenterOpen, setNotifCenterOpen] = useState(false);
  const [appLibraryOpen, setAppLibraryOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState('');

  // Control Center states
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [cellularOn, setCellularOn] = useState(true);
  const [airplaneOn, setAirplaneOn] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [focusOn, setFocusOn] = useState(false);
  const [rotLock, setRotLock] = useState(true);
  const [iosBrightness, setIosBrightness] = useState(92);
  const [iosVolume, setIosVolume] = useState(70);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const [iosNotifications, setIosNotifications] = useState([
    { id: 'in1', app: 'WhatsApp', dot: 'bg-[#25D366]', title: 'OptiTech Showroom', body: `${product.name} Face ID & True Tone passed 100%.`, time: 'now', launch: 'whatsapp' as AndroidAppId },
    { id: 'in2', app: 'Facebook', dot: 'bg-[#1877F2]', title: 'Kampala Tech Market', body: 'New comment on iPhone Pro Max review thread', time: '6m', launch: 'facebook' as AndroidAppId },
    { id: 'in3', app: 'App Store', dot: 'bg-[#007AFF]', title: 'Essential apps installed', body: 'WhatsApp, Facebook, Instagram, YouTube & TikTok ready.', time: '18m', launch: 'playstore' as AndroidAppId },
  ]);

  const [camZoom, setCamZoom] = useState<'0.5x' | '1x' | '2x'>('1x');
  const [calcVal, setCalcVal] = useState('0');
  const [shutterFlash, setShutterFlash] = useState(false);

  // Gesture tracking refs
  const containerRef = useRef<HTMLDivElement>(null);
  const lockStartY = useRef<number | null>(null);
  const [lockDragY, setLockDragY] = useState(0);
  const homeGestureStart = useRef<{ x: number; y: number; relX: number; relY: number } | null>(null);
  const sheetStartY = useRef<number | null>(null);

  useEffect(() => {
    if (activeApp !== 'home') {
      setIsLocked(false);
    }
  }, [activeApp]);

  const unlockIos = () => {
    triggerPageSwitchFeedback();
    setIsLocked(false);
    setLockDragY(0);
  };

  const openIosApp = (app: AndroidAppId) => {
    triggerDetentTick();
    setControlCenterOpen(false);
    setNotifCenterOpen(false);
    setAppLibraryOpen(false);
    setSpotlightOpen(false);
    setIsLocked(false);
    onAppChange(app);
  };

  const appIconSize = compact ? 'w-9 h-9 rounded-[10px]' : 'w-11 h-11 rounded-[12px]';

  const allIosApps: Array<{ id: AndroidAppId; label: string; category: 'Social' | 'Entertainment' | 'Utilities'; social?: boolean; bg?: string; icon?: React.ComponentType<{ className?: string }> }> = [
    { id: 'playstore', label: 'App Store', category: 'Utilities', bg: 'from-[#0EA5E9] to-[#007AFF]', icon: Store },
    { id: 'facebook', label: 'Facebook', category: 'Social', social: true },
    { id: 'whatsapp', label: 'WhatsApp', category: 'Social', social: true },
    { id: 'instagram', label: 'Instagram', category: 'Social', social: true },
    { id: 'youtube', label: 'YouTube', category: 'Entertainment', social: true },
    { id: 'tiktok', label: 'TikTok', category: 'Entertainment', social: true },
    { id: 'spotify', label: 'Spotify', category: 'Entertainment', social: true },
    { id: 'gallery', label: 'Photos', category: 'Utilities', bg: 'from-rose-400 via-amber-300 to-sky-400', icon: ImageIcon },
    { id: 'camera', label: 'Camera', category: 'Utilities', bg: 'from-slate-600 to-slate-800', icon: Camera },
    { id: 'chrome', label: 'Safari', category: 'Utilities', bg: 'from-sky-400 to-blue-600', icon: Compass },
    { id: 'settings', label: 'Settings', category: 'Utilities', bg: 'from-slate-400 to-slate-600', icon: Settings },
    { id: 'calculator', label: 'Calculator', category: 'Utilities', bg: 'from-zinc-700 to-zinc-900', icon: Sliders },
    { id: 'files', label: 'Files', category: 'Utilities', social: true },
    { id: 'phone', label: 'Phone', category: 'Social', bg: 'from-emerald-400 to-green-600', icon: Phone },
    { id: 'messages', label: 'Messages', category: 'Social', bg: 'from-green-400 to-emerald-600', icon: MessageCircle },
  ];

  const renderIosIcon = (item: (typeof allIosApps)[number], sizeCls = appIconSize) => {
    if (item.social && ['facebook', 'whatsapp', 'instagram', 'youtube', 'tiktok', 'spotify', 'files'].includes(item.id)) {
      return (
        <RealisticSocialIcon
          id={item.id as 'facebook' | 'whatsapp' | 'instagram' | 'youtube' | 'tiktok' | 'spotify' | 'files'}
          shapeClass={sizeCls}
        />
      );
    }
    const Icon = item.icon ?? Store;
    return (
      <div
        className={`${sizeCls} bg-gradient-to-br ${item.bg ?? 'from-sky-500 to-blue-600'} flex items-center justify-center shadow-md group-active:scale-90 transition-transform`}
      >
        <Icon className="w-4.5 h-4.5 text-white drop-shadow" />
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col h-full w-full bg-[#040807] text-white overflow-hidden select-none"
      style={{ filter: `brightness(${Math.max(55, iosBrightness)}%)` }}
    >
      {/* Midnight Green Fluid Wallpaper */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 38% 36%, rgba(90, 130, 104, 0.78) 0%, rgba(30, 56, 42, 0.88) 40%, #040807 84%)',
        }}
      />

      {/* Side Power / Lock Toggle Button */}
      <button
        type="button"
        onClick={() => {
          setControlCenterOpen(false);
          setNotifCenterOpen(false);
          setAppLibraryOpen(false);
          setSpotlightOpen(false);
          setIsLocked((v) => !v);
        }}
        title={isLocked ? 'Unlock iPhone' : 'Lock iPhone'}
        className="absolute right-0.5 top-14 z-40 px-1.5 py-1 rounded-l-md bg-black/55 hover:bg-black/80 border border-r-0 border-white/20 text-white/80 backdrop-blur-sm"
      >
        <Lock className="w-2.5 h-2.5" />
      </button>

      {/* Top iOS Status Bar — Left opens Notification Center, Right opens Control Center */}
      <div className="relative z-30 px-3 pt-1.5 pb-1 flex items-center justify-between text-[10px] font-semibold shrink-0">
        <button
          type="button"
          onClick={() => {
            if (isLocked) return;
            triggerDetentTick();
            setControlCenterOpen(false);
            setNotifCenterOpen((v) => !v);
          }}
          className="tabular-nums pl-0.5 hover:text-sky-300 transition-colors"
          title="Pull Notification Center"
        >
          9:41
        </button>

        {/* Hardware Notch */}
        <div className="w-[82px] h-[16px] bg-black rounded-b-[11px] flex items-center justify-center gap-1.5 border-x border-b border-white/10 -mt-1.5">
          <span className="w-7 h-1 rounded-full bg-slate-800" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#13294b] ring-1 ring-white/15" />
        </div>

        <button
          type="button"
          onClick={() => {
            if (isLocked) return;
            triggerDetentTick();
            setNotifCenterOpen(false);
            setControlCenterOpen((v) => !v);
          }}
          className="flex items-center gap-1 pr-0.5 hover:text-sky-300 transition-colors"
          title="Pull iOS Control Center"
        >
          {wifiOn && !airplaneOn && <Wifi className="w-2.5 h-2.5" />}
          <span className="text-[9px] font-bold px-1 rounded-[3px] bg-white text-black leading-tight">86</span>
        </button>
      </div>

      {/* Main OS Stage */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
        {overrideOverlay ? (
          overrideOverlay
        ) : isLocked ? (
          /* ---------------- AUTHENTIC iOS 17 LOCK SCREEN (SWIPE UP TO UNLOCK) ---------------- */
          <motion.div
            key="ios-lockscreen"
            initial={{ opacity: 0.94 }}
            animate={{
              y: lockDragY,
              opacity: Math.max(0.2, 1 + lockDragY / 210),
            }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            onPointerDown={(e) => {
              lockStartY.current = e.clientY;
            }}
            onPointerMove={(e) => {
              if (lockStartY.current === null) return;
              setLockDragY(Math.min(0, e.clientY - lockStartY.current));
            }}
            onPointerUp={() => {
              if (lockDragY < -28) {
                unlockIos();
              } else {
                setLockDragY(0);
              }
              lockStartY.current = null;
            }}
            onPointerCancel={() => {
              lockStartY.current = null;
              setLockDragY(0);
            }}
            className="flex-1 flex flex-col justify-between items-center text-center px-3.5 pt-2 pb-2 bg-gradient-to-b from-black/25 via-transparent to-black/55 touch-none cursor-grab active:cursor-grabbing"
          >
            <div className="flex flex-col items-center w-full mt-1">
              <Lock className="w-3.5 h-3.5 text-white/90 mb-1" />
              <div className={`${compact ? 'text-[10px]' : 'text-[12px]'} font-semibold text-white/90 tracking-tight`}>
                Friday, December 5
              </div>
              <div
                className={`${
                  compact ? 'text-[46px]' : 'text-[66px]'
                } font-bold leading-none tracking-tight text-white tabular-nums drop-shadow-[0_4px_16px_rgba(0,0,0,0.55)]`}
              >
                9:41
              </div>

              {/* Lock Screen Frosted Notifications */}
              <div className={`w-full space-y-1.5 ${compact ? 'mt-3' : 'mt-5 max-w-[290px]'}`}>
                {iosNotifications.slice(0, 2).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openIosApp(n.launch);
                    }}
                    className="w-full px-2.5 py-2 rounded-2xl bg-white/16 backdrop-blur-xl border border-white/20 text-left flex items-center gap-2 hover:bg-white/24 transition-colors"
                  >
                    <span className={`w-2 h-2 rounded-full ${n.dot} shrink-0`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-[9px] font-bold">
                        <span className="truncate">{n.app}</span>
                        <span className="text-white/60 font-normal">{n.time}</span>
                      </div>
                      <p className="text-[8.5px] text-white/85 truncate">{n.body}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Flashlight, Swipe Up Cue, Camera */}
            <div className="w-full flex items-end justify-between px-2 pb-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerDetentTick();
                  setTorchOn((t) => !t);
                }}
                className={`w-9 h-9 rounded-full backdrop-blur-md border border-white/20 flex items-center justify-center transition-colors ${
                  torchOn ? 'bg-white text-black' : 'bg-black/45 text-white'
                }`}
                aria-label="Flashlight"
              >
                <Flashlight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  unlockIos();
                }}
                className="flex flex-col items-center gap-1 pb-0.5"
              >
                <span className="text-[9px] font-semibold text-white/90 flex items-center gap-0.5 drop-shadow">
                  <ChevronUp className="w-3 h-3" /> Swipe up to open
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openIosApp('camera');
                }}
                className="w-9 h-9 rounded-full bg-black/45 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20"
                aria-label="Open Camera"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : activeApp === 'home' ? (
          /* ---------------- AUTHENTIC iOS 17 HOME SCREEN ---------------- */
          <motion.div
            key="ios-home"
            initial={{ opacity: 0, scale: 1.07 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onPointerDown={(e) => {
              const rect = containerRef.current?.getBoundingClientRect();
              const relX = rect ? (e.clientX - rect.left) / rect.width : 0.5;
              const relY = rect ? (e.clientY - rect.top) / rect.height : 0.5;
              homeGestureStart.current = { x: e.clientX, y: e.clientY, relX, relY };
            }}
            onPointerUp={(e) => {
              if (!homeGestureStart.current) return;
              const dx = e.clientX - homeGestureStart.current.x;
              const dy = e.clientY - homeGestureStart.current.y;
              const { relX, relY } = homeGestureStart.current;
              homeGestureStart.current = null;
              if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 32) {
                if (dy > 32) {
                  triggerDetentTick();
                  if (relY < 0.35 && relX > 0.55) {
                    setControlCenterOpen(true);
                  } else if (relY < 0.35 && relX <= 0.55) {
                    setNotifCenterOpen(true);
                  } else {
                    setSpotlightOpen(true);
                  }
                } else if (dy < -32) {
                  triggerDetentTick();
                  setAppLibraryOpen(true);
                }
              } else if (dx < -45 && Math.abs(dx) > Math.abs(dy)) {
                triggerDetentTick();
                setAppLibraryOpen(true);
              }
            }}
            className="flex-1 flex flex-col justify-between px-3 pt-2 pb-1.5 touch-none"
          >
            {/* iOS Weather Widget + Realistic Everyday Apps Grid */}
            <div className="space-y-2.5">
              <div className="rounded-2xl bg-gradient-to-br from-[#1b4b66]/85 to-[#0d2230]/90 border border-white/20 p-2.5 shadow-lg flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-semibold text-sky-200">Kampala</div>
                  <div className="text-xl font-light leading-tight tabular-nums">24°</div>
                  <div className="text-[9px] text-white/80">Clear · H:27° L:18°</div>
                </div>
                <div className="text-right">
                  <div className="text-[9.5px] font-semibold text-emerald-300">iOS 17.6</div>
                  <div className="text-[8.5px] text-white/75 mt-0.5">{product.condition}</div>
                  <div className="text-[8.5px] text-amber-300 mt-0.5">Battery: 86%</div>
                </div>
              </div>

              {/* 4x3 iOS Squircle App Grid */}
              <div className="grid grid-cols-4 gap-2 text-center">
                {allIosApps.slice(0, 12).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openIosApp(item.id)}
                    className="flex flex-col items-center gap-0.5 group"
                  >
                    {renderIosIcon(item)}
                    <span className="text-[8.5px] font-medium text-white/95 truncate w-full drop-shadow">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* iOS Spotlight Search Pill + App Library Pill + Frosted Glass Dock */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerDetentTick();
                    setSpotlightOpen(true);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/15 flex items-center gap-1 text-[8.5px] text-white/95"
                >
                  <Search className="w-2.5 h-2.5" />
                  <span>Search</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerDetentTick();
                    setAppLibraryOpen(true);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/15 text-[8.5px] text-white/95"
                >
                  App Library
                </button>
              </div>

              <div className="rounded-[20px] bg-white/18 backdrop-blur-md border border-white/20 p-2 grid grid-cols-4 gap-2">
                {[
                  { id: 'phone' as const, bg: 'from-emerald-400 to-green-600', icon: Phone },
                  { id: 'chrome' as const, bg: 'from-sky-400 to-blue-600', icon: Compass },
                  { id: 'messages' as const, bg: 'from-green-400 to-emerald-600', icon: MessageCircle },
                  { id: 'camera' as const, bg: 'from-zinc-600 to-zinc-800', icon: Camera },
                ].map((d, i) => {
                  const Icon = d.icon;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => openIosApp(d.id)}
                      className="flex items-center justify-center group"
                    >
                      <div
                        className={`${compact ? 'w-8 h-8 rounded-[9px]' : 'w-10 h-10 rounded-[11px]'} bg-gradient-to-br ${d.bg} flex items-center justify-center shadow group-active:scale-90 transition-transform`}
                      >
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : isSocialOrStoreApp(activeApp) ? (
          <RealisticMobileAppView
            appId={activeApp}
            osStyle="ios"
            product={product}
            compact={compact}
            onGoHome={() => onAppChange('home')}
            onLaunchApp={(target) => openIosApp(target)}
          />
        ) : activeApp === 'camera' ? (
          <div className="flex-1 flex flex-col justify-between bg-black p-2.5">
            <div className="flex items-center justify-between text-[10px]">
              <button
                type="button"
                onClick={() => onAppChange('home')}
                className="text-amber-400 font-semibold flex items-center gap-0.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <span className="text-amber-300 font-bold">12MP Triple Cam</span>
              <span className="text-slate-400">HDR</span>
            </div>

            <div className="flex-1 my-2 rounded-xl overflow-hidden relative bg-gradient-to-b from-[#173024] via-[#0c1813] to-[#050807] border border-white/15 flex items-center justify-center">
              <div className={`text-center transition-transform duration-300 ${camZoom === '2x' ? 'scale-125' : camZoom === '0.5x' ? 'scale-75' : 'scale-100'}`}>
                <div className="text-xs font-bold text-emerald-200">{product.name} Lens</div>
                <div className="text-[10px] text-white/70 mt-0.5">Active: {camZoom} Optical</div>
              </div>
              {shutterFlash && <div className="absolute inset-0 bg-white/70 pointer-events-none" />}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2 text-[10px]">
                {(['0.5x', '1x', '2x'] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setCamZoom(z)}
                    className={`w-7 h-7 rounded-full font-bold transition-colors ${
                      camZoom === z ? 'bg-amber-400 text-black' : 'bg-white/15 text-white'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => {
                    triggerDetentTick();
                    setShutterFlash(true);
                    setTimeout(() => setShutterFlash(false), 160);
                  }}
                  aria-label="Take iOS Photo"
                  className="w-11 h-11 rounded-full border-[3px] border-white flex items-center justify-center"
                >
                  <span className="w-8.5 h-8.5 rounded-full bg-white" />
                </button>
              </div>
            </div>
          </div>
        ) : activeApp === 'settings' ? (
          <div className="flex-1 bg-[#0b0c10] p-3 overflow-y-auto no-scrollbar space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => onAppChange('home')}
                className="text-sky-400 text-[10.5px] font-semibold flex items-center gap-0.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <span className="text-xs font-bold">iPhone Settings</span>
              <span className="w-8" />
            </div>

            <div className="rounded-xl bg-white/8 p-2.5 space-y-1 text-[10.5px]">
              <div className="font-bold text-white">{product.name}</div>
              <div className="text-emerald-300 font-semibold">{product.condition} · iOS 17.6</div>
              <div className="text-slate-300">Chip: {product.processor}</div>
              <div className="text-slate-300">Capacity: {product.storage} · {product.ram}</div>
              <div className="text-amber-300 font-semibold">Battery Health: 86% Peak Capability</div>
            </div>

            {product.wearNotes && (
              <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/30 p-2.5 space-y-1 text-[10px]">
                <div className="font-bold text-emerald-300">Grade A Inspection Report</div>
                {product.wearNotes.map((w) => (
                  <div key={w} className="text-slate-200 flex items-start gap-1">
                    <Check className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeApp === 'calculator' ? (
          <div className="flex-1 bg-black p-3 flex flex-col justify-between">
            <button
              type="button"
              onClick={() => onAppChange('home')}
              className="text-amber-400 text-[10px] font-semibold self-start"
            >
              ‹ Back
            </button>
            <div className="text-right text-2xl font-light tabular-nums px-1">{calcVal}</div>
            <div className="grid grid-cols-4 gap-1.5 text-xs font-semibold">
              {['C', '7', '8', '9', '4', '5', '6', '+', '1', '2', '3', '='].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    if (k === 'C') setCalcVal('0');
                    else if (k === '=') {
                      try {
                        const parts = calcVal.split('+').map(Number);
                        setCalcVal(String(parts.reduce((a, b) => a + (isNaN(b) ? 0 : b), 0)));
                      } catch {
                        setCalcVal('0');
                      }
                    } else setCalcVal((v) => (v === '0' ? k : v + k));
                  }}
                  className={`py-2 rounded-full ${
                    k === '+' || k === '=' ? 'bg-amber-500 text-white' : k === 'C' ? 'bg-zinc-500 text-black' : 'bg-zinc-800 text-white'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-[#0a0f12] p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => onAppChange('home')}
                className="text-sky-400 text-[10.5px] font-semibold flex items-center gap-0.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <span className="text-[11px] font-bold capitalize">{activeApp}</span>
              <span className="w-6" />
            </div>
            <div className="rounded-2xl bg-white/8 border border-white/15 p-3 text-center space-y-1.5">
              <div className="text-xs font-bold text-emerald-300">Apple {activeApp.toUpperCase()}</div>
              <div className="text-[10.5px] text-slate-300">
                Running smoothly on {product.name} · Face ID & True Tone active.
              </div>
              <div className="text-[11px] font-bold text-[#f4c84a] tabular-nums">{formatUgx(product.priceUgx)}</div>
            </div>
            <button
              type="button"
              onClick={() => onAppChange('home')}
              className="w-full py-1.5 rounded-full bg-white/15 text-[10.5px] font-semibold"
            >
              Return to iOS Home
            </button>
          </div>
        )}

        {/* ==================== iOS 17 CONTROL CENTER (SWIPE DOWN TOP-RIGHT) ==================== */}
        <AnimatePresence>
          {controlCenterOpen && (
            <motion.div
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -60 }}
              transition={{ type: 'spring', stiffness: 390, damping: 32 }}
              onPointerDown={(e) => {
                sheetStartY.current = e.clientY;
              }}
              onPointerUp={(e) => {
                if (sheetStartY.current !== null && e.clientY - sheetStartY.current < -36) {
                  setControlCenterOpen(false);
                }
                sheetStartY.current = null;
              }}
              className="absolute inset-0 z-30 bg-black/78 backdrop-blur-2xl p-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5 overflow-y-auto no-scrollbar">
                <div className="flex items-center justify-between text-[9.5px] text-white/70 font-semibold">
                  <span>Control Center</span>
                  <button type="button" onClick={() => setControlCenterOpen(false)} className="text-white/80">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Top Row: 2x2 Connectivity Box + Now Playing Box */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-white/14 p-2 grid grid-cols-2 gap-1.5">
                    {[
                      { icon: Plane, on: airplaneOn, activeBg: 'bg-amber-500', toggle: () => setAirplaneOn((v) => !v) },
                      { icon: Signal, on: cellularOn && !airplaneOn, activeBg: 'bg-emerald-500', toggle: () => setCellularOn((v) => !v) },
                      { icon: Wifi, on: wifiOn && !airplaneOn, activeBg: 'bg-[#007AFF]', toggle: () => setWifiOn((v) => !v) },
                      { icon: Bluetooth, on: btOn, activeBg: 'bg-[#007AFF]', toggle: () => setBtOn((v) => !v) },
                    ].map((btn, i) => {
                      const Icon = btn.icon;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            triggerDetentTick();
                            btn.toggle();
                          }}
                          className={`h-8 rounded-full flex items-center justify-center transition-colors ${
                            btn.on ? `${btn.activeBg} text-white` : 'bg-white/12 text-white/70'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>

                  {/* Now Playing Tile */}
                  <div className="rounded-2xl bg-white/14 p-2 flex flex-col justify-between text-center">
                    <div className="text-[8.5px] text-white/60 font-medium">Apple Music</div>
                    <div className="text-[9.5px] font-bold truncate">Kampala Nights</div>
                    <button
                      type="button"
                      onClick={() => {
                        triggerDetentTick();
                        setMusicPlaying((p) => !p);
                      }}
                      className="mx-auto w-7 h-7 rounded-full bg-white/15 flex items-center justify-center"
                    >
                      {musicPlaying ? <Music2 className="w-3.5 h-3.5 text-emerald-300" /> : <Play className="w-3.5 h-3.5 fill-white ml-0.5" />}
                    </button>
                  </div>
                </div>

                {/* Middle Row: Lock/Focus + Brightness/Volume Sliders */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setRotLock((v) => !v)}
                        className={`h-10 rounded-2xl flex items-center justify-center ${
                          rotLock ? 'bg-white text-rose-500' : 'bg-white/14 text-white'
                        }`}
                      >
                        <RotateCw className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFocusOn((v) => !v)}
                        className={`h-10 rounded-2xl flex items-center justify-center ${
                          focusOn ? 'bg-indigo-500 text-white' : 'bg-white/14 text-white'
                        }`}
                      >
                        <Moon className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setControlCenterOpen(false);
                        setIsLocked(true);
                      }}
                      className="w-full py-2 rounded-2xl bg-white/14 text-[9px] font-semibold flex items-center justify-center gap-1"
                    >
                      <Lock className="w-3 h-3" /> Lock iPhone
                    </button>
                  </div>

                  {/* Brightness & Volume */}
                  <div className="rounded-2xl bg-white/14 p-2.5 flex flex-col justify-between gap-2">
                    <label className="flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <input
                        type="range"
                        min={55}
                        max={105}
                        value={iosBrightness}
                        onChange={(e) => setIosBrightness(Number(e.target.value))}
                        className="w-full accent-white h-1"
                      />
                    </label>
                    <label className="flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-white shrink-0" />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={iosVolume}
                        onChange={(e) => setIosVolume(Number(e.target.value))}
                        className="w-full accent-white h-1"
                      />
                    </label>
                  </div>
                </div>

                {/* Bottom Quick Actions Row */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { icon: Flashlight, active: torchOn, onClick: () => setTorchOn((v) => !v) },
                    { icon: Sliders, active: false, onClick: () => openIosApp('calculator') },
                    { icon: Camera, active: false, onClick: () => openIosApp('camera') },
                    { icon: Settings, active: false, onClick: () => openIosApp('settings') },
                  ].map((act, idx) => {
                    const Icon = act.icon;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={act.onClick}
                        className={`h-10 rounded-2xl flex items-center justify-center transition-colors ${
                          act.active ? 'bg-white text-black' : 'bg-white/14 text-white hover:bg-white/22'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setControlCenterOpen(false)}
                className="w-12 h-1 rounded-full bg-white/50 mx-auto mt-2 shrink-0"
                aria-label="Close Control Center"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== iOS 17 NOTIFICATION CENTER (SWIPE DOWN TOP-LEFT) ==================== */}
        <AnimatePresence>
          {notifCenterOpen && (
            <motion.div
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -60 }}
              transition={{ type: 'spring', stiffness: 390, damping: 32 }}
              onPointerDown={(e) => {
                sheetStartY.current = e.clientY;
              }}
              onPointerUp={(e) => {
                if (sheetStartY.current !== null && e.clientY - sheetStartY.current < -36) {
                  setNotifCenterOpen(false);
                }
                sheetStartY.current = null;
              }}
              className="absolute inset-0 z-30 bg-black/80 backdrop-blur-2xl p-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5 overflow-y-auto no-scrollbar">
                <div className="text-center pt-1">
                  <div className="text-[10px] text-white/75 font-semibold">Friday, December 5</div>
                  <div className="text-[36px] font-bold leading-none tabular-nums">9:41</div>
                </div>
                <div className="flex items-center justify-between px-1">
                  <span className="text-[10px] font-bold text-white/80">Notification Center</span>
                  {iosNotifications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIosNotifications([])}
                      className="text-[9px] text-white/70 bg-white/12 px-2 py-0.5 rounded-full"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {iosNotifications.length === 0 ? (
                  <p className="text-center text-[10px] text-white/50 py-6">No Older Notifications</p>
                ) : (
                  iosNotifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => openIosApp(n.launch)}
                      className="w-full p-2.5 rounded-2xl bg-white/14 hover:bg-white/20 border border-white/15 text-left"
                    >
                      <div className="flex items-center justify-between text-[9px]">
                        <span className="font-bold flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${n.dot}`} /> {n.app}
                        </span>
                        <span className="text-white/55">{n.time}</span>
                      </div>
                      <p className="text-[9.5px] font-semibold mt-0.5">{n.title}</p>
                      <p className="text-[8.5px] text-white/75 truncate">{n.body}</p>
                    </button>
                  ))
                )}
              </div>
              <button
                type="button"
                onClick={() => setNotifCenterOpen(false)}
                className="w-12 h-1 rounded-full bg-white/50 mx-auto mt-2 shrink-0"
                aria-label="Close Notification Center"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== iOS 17 APP LIBRARY (SWIPE UP / LEFT ON HOME) ==================== */}
        <AnimatePresence>
          {appLibraryOpen && (
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: 'spring', stiffness: 390, damping: 32 }}
              className="absolute inset-0 z-30 bg-black/84 backdrop-blur-2xl p-3 flex flex-col"
            >
              <div className="flex items-center gap-2 bg-white/14 rounded-xl px-2.5 py-1.5 mb-3 shrink-0">
                <Search className="w-3.5 h-3.5 text-white/60" />
                <input
                  value={spotlightQuery}
                  onChange={(e) => setSpotlightQuery(e.target.value)}
                  placeholder="App Library"
                  className="flex-1 bg-transparent text-[11px] text-white outline-none placeholder:text-white/55"
                />
                <button type="button" onClick={() => setAppLibraryOpen(false)}>
                  <X className="w-3.5 h-3.5 text-white/75" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5">
                {(['Social', 'Entertainment', 'Utilities'] as const).map((cat) => {
                  const items = allIosApps.filter(
                    (a) => a.category === cat && (!spotlightQuery.trim() || a.label.toLowerCase().includes(spotlightQuery.toLowerCase())),
                  );
                  if (items.length === 0) return null;
                  return (
                    <div key={cat} className="rounded-2xl bg-white/10 border border-white/12 p-2.5">
                      <div className="text-[9.5px] font-bold text-white/80 mb-2">{cat}</div>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        {items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => openIosApp(item.id)}
                            className="flex flex-col items-center gap-0.5 group"
                          >
                            {renderIosIcon(item, 'w-9 h-9 rounded-[10px]')}
                            <span className="text-[8px] text-white/90 truncate w-full">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== iOS SPOTLIGHT SEARCH ==================== */}
        <AnimatePresence>
          {spotlightOpen && (
            <motion.div
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="absolute inset-0 z-30 bg-black/82 backdrop-blur-2xl p-3 flex flex-col"
            >
              <div className="flex items-center gap-2 bg-white/15 rounded-xl px-2.5 py-1.5 mb-3">
                <Search className="w-3.5 h-3.5 text-white/70" />
                <input
                  value={spotlightQuery}
                  onChange={(e) => setSpotlightQuery(e.target.value)}
                  placeholder="Search iPhone apps..."
                  className="flex-1 bg-transparent text-[11px] text-white outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => {
                    setSpotlightQuery('');
                    setSpotlightOpen(false);
                  }}
                  className="text-[10px] text-sky-400 font-semibold"
                >
                  Cancel
                </button>
              </div>
              <div className="text-[9px] font-bold uppercase text-white/55 mb-2">Siri Suggestions</div>
              <div className="grid grid-cols-4 gap-2.5 text-center">
                {allIosApps
                  .filter((a) => !spotlightQuery.trim() || a.label.toLowerCase().includes(spotlightQuery.toLowerCase()))
                  .slice(0, 8)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openIosApp(item.id)}
                      className="flex flex-col items-center gap-1 group"
                    >
                      {renderIosIcon(item, 'w-10 h-10 rounded-[11px]')}
                      <span className="text-[8.5px] text-white/90 truncate w-full">{item.label}</span>
                    </button>
                  ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom iOS Home Gesture Indicator Bar */}
      <div className="relative z-20 h-5 flex items-center justify-center bg-black/35 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (isLocked) {
              unlockIos();
            } else {
              setControlCenterOpen(false);
              setNotifCenterOpen(false);
              setAppLibraryOpen(false);
              setSpotlightOpen(false);
              onAppChange('home');
            }
          }}
          aria-label="iOS Home Bar"
          className="w-20 h-1 rounded-full bg-white/85 hover:bg-white transition-colors"
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Authentic Used Tecno Camon 20 HiOS 13 Experience (Lock Screen, Swipe-Up App Drawer, Swipe-Down Quick Panel & Real Apps)
 * ========================================================================== */
export const TecnoHiOS: React.FC<DeviceOSProps> = ({
  product,
  activeApp,
  onAppChange,
  compact = false,
  overrideOverlay,
}) => {
  const [isLocked, setIsLocked] = useState(activeApp === 'home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerQuery, setDrawerQuery] = useState('');
  const [quickOpen, setQuickOpen] = useState(false);
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [torchOn, setTorchOn] = useState(false);
  const [hiosBrightness, setHiosBrightness] = useState(94);

  const lockStartY = useRef<number | null>(null);
  const [lockDragY, setLockDragY] = useState(0);
  const homeGestureStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (activeApp !== 'home') {
      setIsLocked(false);
    }
  }, [activeApp]);

  const unlockHiOS = () => {
    triggerPageSwitchFeedback();
    setIsLocked(false);
    setLockDragY(0);
  };

  const openHiOSApp = (app: AndroidAppId) => {
    triggerDetentTick();
    setDrawerOpen(false);
    setQuickOpen(false);
    setIsLocked(false);
    onAppChange(app);
  };

  const iconBox = compact ? 'w-9 h-9 rounded-xl' : 'w-11 h-11 rounded-2xl';

  const hiosAllApps: Array<{ id: AndroidAppId; label: string; social?: boolean; bg?: string; icon?: React.ComponentType<{ className?: string }> }> = [
    { id: 'playstore', label: 'Play Store', bg: 'from-indigo-500 to-purple-600', icon: Store },
    { id: 'facebook', label: 'Facebook', social: true },
    { id: 'whatsapp', label: 'WhatsApp', social: true },
    { id: 'instagram', label: 'Instagram', social: true },
    { id: 'youtube', label: 'YouTube', social: true },
    { id: 'tiktok', label: 'TikTok', social: true },
    { id: 'spotify', label: 'Spotify', social: true },
    { id: 'files', label: 'Files', social: true },
    { id: 'gallery', label: 'AI Gallery', bg: 'from-cyan-500 to-blue-600', icon: ImageIcon },
    { id: 'camera', label: '64MP Cam', bg: 'from-sky-500 to-cyan-600', icon: Camera },
    { id: 'chrome', label: 'Chrome', bg: 'from-amber-400 to-rose-500', icon: Globe },
    { id: 'settings', label: 'Settings', bg: 'from-slate-600 to-slate-800', icon: Settings },
    { id: 'phone', label: 'Dialer', bg: 'from-emerald-500 to-green-600', icon: Phone },
    { id: 'messages', label: 'Messages', bg: 'from-blue-500 to-indigo-600', icon: MessageCircle },
  ];

  const renderHiOSIcon = (app: (typeof hiosAllApps)[number]) => {
    if (app.social && ['facebook', 'whatsapp', 'instagram', 'youtube', 'tiktok', 'spotify', 'files'].includes(app.id)) {
      return (
        <RealisticSocialIcon
          id={app.id as 'facebook' | 'whatsapp' | 'instagram' | 'youtube' | 'tiktok' | 'spotify' | 'files'}
          shapeClass={iconBox}
        />
      );
    }
    const Icon = app.icon ?? Store;
    return (
      <div className={`${iconBox} bg-gradient-to-br ${app.bg ?? 'from-cyan-500 to-blue-600'} flex items-center justify-center shadow-md`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
    );
  };

  return (
    <div
      className="relative flex flex-col h-full w-full bg-[#060a14] text-white overflow-hidden select-none"
      style={{ filter: `brightness(${hiosBrightness}%)` }}
    >
      {/* Predawn Black & Cyan Geometric Polygon Wallpaper */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(150deg, #060a14 0%, #0d2244 45%, #083344 72%, #04070e 100%)',
        }}
      />

      {/* Side Lock Button */}
      <button
        type="button"
        onClick={() => {
          setDrawerOpen(false);
          setQuickOpen(false);
          setIsLocked((v) => !v);
        }}
        title="Lock / Unlock"
        className="absolute right-0.5 top-14 z-40 px-1.5 py-1 rounded-l-md bg-black/55 hover:bg-black/80 border border-r-0 border-white/20 text-white/80"
      >
        <Lock className="w-2.5 h-2.5" />
      </button>

      {/* Top Status Bar + Center Punch Hole (Tap to open HiOS Quick Panel) */}
      <button
        type="button"
        onClick={() => {
          if (isLocked) return;
          triggerDetentTick();
          setQuickOpen((v) => !v);
        }}
        className="relative z-30 w-full px-3 pt-1.5 pb-1 flex items-center justify-between text-[9.5px] font-semibold shrink-0"
      >
        <span>Airtel 4G+</span>
        <span className="w-2.5 h-2.5 rounded-full bg-black ring-1 ring-white/25" />
        <div className="flex items-center gap-1">
          {wifiOn && <Wifi className="w-2.5 h-2.5 text-cyan-300" />}
          <span className="text-cyan-200 tabular-nums">79%</span>
        </div>
      </button>

      {/* Body */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
        {overrideOverlay ? (
          overrideOverlay
        ) : isLocked ? (
          /* ---------------- HiOS 13 LOCK SCREEN (SWIPE UP TO UNLOCK) ---------------- */
          <motion.div
            key="hios-lockscreen"
            animate={{ y: lockDragY, opacity: Math.max(0.25, 1 + lockDragY / 210) }}
            transition={{ type: 'spring', stiffness: 410, damping: 34 }}
            onPointerDown={(e) => {
              lockStartY.current = e.clientY;
            }}
            onPointerMove={(e) => {
              if (lockStartY.current === null) return;
              setLockDragY(Math.min(0, e.clientY - lockStartY.current));
            }}
            onPointerUp={() => {
              if (lockDragY < -28) unlockHiOS();
              else setLockDragY(0);
              lockStartY.current = null;
            }}
            className="flex-1 flex flex-col justify-between items-center text-center px-4 py-3 bg-gradient-to-b from-black/30 via-transparent to-black/65 touch-none cursor-grab"
          >
            <div className="mt-2">
              <div className={`${compact ? 'text-[42px]' : 'text-[58px]'} font-extrabold leading-none tabular-nums`}>
                09:<span className="text-cyan-400">41</span>
              </div>
              <div className="text-[11px] text-slate-200 mt-1">Fri, Dec 5 · Kampala 24°C</div>
              <div className="mt-4 rounded-2xl bg-black/55 border border-cyan-400/25 px-3 py-2 text-left">
                <div className="text-[9.5px] font-bold text-cyan-300">WhatsApp · OptiTech</div>
                <div className="text-[9px] text-slate-200 truncate">{product.name} HiOS 13 ready to test</div>
              </div>
            </div>
            <button
              type="button"
              onClick={unlockHiOS}
              className="flex flex-col items-center gap-1 pb-1"
            >
              <div className="w-10 h-10 rounded-full border-2 border-cyan-400/70 bg-cyan-950/50 flex items-center justify-center">
                <Lock className="w-4 h-4 text-cyan-300" />
              </div>
              <span className="text-[9.5px] font-semibold text-cyan-200 flex items-center gap-0.5">
                <ChevronUp className="w-3 h-3" /> Swipe up to unlock
              </span>
            </button>
          </motion.div>
        ) : activeApp === 'home' ? (
          <motion.div
            key="hios-home"
            initial={{ opacity: 0, scale: 0.92 }}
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
                  setQuickOpen(true);
                }
              }
            }}
            className="flex-1 flex flex-col justify-between px-3 pt-2 pb-2 touch-none"
          >
            {/* HiOS Stacked Cyan Clock & Weather */}
            <div className="rounded-2xl bg-black/40 border border-cyan-400/25 p-2.5 flex items-center justify-between">
              <div>
                <div className="text-xl font-extrabold leading-none">
                  09:<span className="text-cyan-400">41</span>
                </div>
                <div className="text-[9px] text-slate-300 mt-1">Fri, Dec 5 · Kampala 24°C</div>
              </div>
              <div className="text-right">
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-[8.5px] font-bold text-amber-300">
                  {product.condition}
                </span>
                <div className="text-[8.5px] text-cyan-300 mt-1">HiOS 13</div>
              </div>
            </div>

            {/* HiOS App Icons (with Facebook, WhatsApp, Instagram, YouTube, Play Store) */}
            <div className="grid grid-cols-4 gap-2 text-center">
              {hiosAllApps.slice(0, 8).map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openHiOSApp(app.id)}
                  className="flex flex-col items-center gap-0.5 group"
                >
                  {renderHiOSIcon(app)}
                  <span className="text-[8.5px] text-slate-100 truncate w-full">{app.label}</span>
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="px-2.5 py-0.5 rounded-full bg-white/12 text-[8px] font-semibold text-cyan-200 inline-flex items-center gap-0.5"
                >
                  <ChevronUp className="w-2.5 h-2.5" /> Swipe up for Apps
                </button>
              </div>
              {/* HiOS Smart Dock */}
              <div className="rounded-2xl bg-black/50 border border-white/12 p-2 grid grid-cols-4 gap-2">
                {[
                  { id: 'phone' as const, bg: 'bg-emerald-600', icon: Phone },
                  { id: 'messages' as const, bg: 'bg-sky-600', icon: MessageCircle },
                  { id: 'chrome' as const, bg: 'bg-amber-600', icon: Globe },
                  { id: 'camera' as const, bg: 'bg-cyan-600', icon: Camera },
                ].map((d, i) => {
                  const Icon = d.icon;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => openHiOSApp(d.id)}
                      className="flex items-center justify-center"
                    >
                      <div className={`w-8 h-8 rounded-xl ${d.bg} flex items-center justify-center`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : isSocialOrStoreApp(activeApp) ? (
          <RealisticMobileAppView
            appId={activeApp}
            osStyle="hios"
            product={product}
            compact={compact}
            onGoHome={() => onAppChange('home')}
            onLaunchApp={(target) => openHiOSApp(target)}
          />
        ) : activeApp === 'camera' ? (
          <div className="flex-1 bg-black p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-cyan-400 font-bold">64MP RGBW Night AI</span>
              <span className="text-slate-400">Ring Flash Ready</span>
            </div>
            <div className="flex-1 my-2 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 border border-cyan-500/30 flex flex-col items-center justify-center text-center p-2">
              <Camera className="w-7 h-7 text-cyan-400 mb-1" />
              <div className="text-xs font-bold">Camon 20 Super Night</div>
              <div className="text-[9.5px] text-slate-400">RGBW Sensor · Crisp Portrait Mode</div>
            </div>
            <button
              type="button"
              onClick={() => onAppChange('home')}
              className="w-full py-1.5 rounded-full bg-cyan-600 text-xs font-semibold"
            >
              Back to HiOS Home
            </button>
          </div>
        ) : (
          <div className="flex-1 bg-[#090d18] p-3 overflow-y-auto no-scrollbar space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300">My Phone · {product.brand}</span>
              <button
                type="button"
                onClick={() => onAppChange('home')}
                className="text-[10px] text-slate-300 underline"
              >
                Close
              </button>
            </div>
            <div className="rounded-xl bg-white/6 border border-white/10 p-2.5 text-[10.5px] space-y-1">
              <div className="font-bold text-white">{product.name}</div>
              <div className="text-amber-300 font-semibold">{product.condition}</div>
              <div className="text-slate-300">{product.processor}</div>
              <div className="text-slate-300">{product.storage} · {product.ram}</div>
              <div className="text-cyan-300">{product.battery}</div>
            </div>
            {product.wearNotes && (
              <div className="rounded-xl bg-amber-950/35 border border-amber-500/30 p-2.5 text-[10px] space-y-1">
                <div className="font-bold text-amber-300">Used Inspection Notes</div>
                {product.wearNotes.map((w) => (
                  <div key={w} className="text-slate-200 flex items-start gap-1">
                    <Info className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* HiOS 13 App Drawer Overlay */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              className="absolute inset-0 z-30 bg-[#060a14]/94 backdrop-blur-2xl p-3 flex flex-col"
            >
              <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1.5 mb-3">
                <Search className="w-3.5 h-3.5 text-cyan-300" />
                <input
                  value={drawerQuery}
                  onChange={(e) => setDrawerQuery(e.target.value)}
                  placeholder="Search HiOS apps..."
                  className="flex-1 bg-transparent text-[10.5px] text-white outline-none"
                />
                <button type="button" onClick={() => setDrawerOpen(false)}>
                  <X className="w-3.5 h-3.5 text-slate-300" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar grid grid-cols-4 gap-2.5 content-start text-center">
                {hiosAllApps
                  .filter((a) => !drawerQuery.trim() || a.label.toLowerCase().includes(drawerQuery.toLowerCase()))
                  .map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => openHiOSApp(app.id)}
                      className="flex flex-col items-center gap-1"
                    >
                      {renderHiOSIcon(app)}
                      <span className="text-[8.5px] text-white truncate w-full">{app.label}</span>
                    </button>
                  ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* HiOS 13 Quick Panel & Notifications Overlay */}
        <AnimatePresence>
          {quickOpen && (
            <motion.div
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -60 }}
              className="absolute inset-0 z-30 bg-[#060a14]/94 backdrop-blur-2xl p-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-cyan-300">HiOS Control Panel</span>
                  <button type="button" onClick={() => setQuickOpen(false)}>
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
                        t.on ? 'bg-cyan-600 text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      <t.icon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
                <div className="p-2.5 rounded-2xl bg-white/8 flex items-center gap-2">
                  <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <input
                    type="range"
                    min={55}
                    max={105}
                    value={hiosBrightness}
                    onChange={(e) => setHiosBrightness(Number(e.target.value))}
                    className="w-full accent-cyan-400 h-1"
                  />
                </div>
                <div className="p-2.5 rounded-2xl bg-white/8 border border-white/10 text-[9.5px]">
                  <div className="font-bold text-cyan-300 flex items-center gap-1">
                    <Bell className="w-3 h-3" /> HiOS 13 Notifications
                  </div>
                  <p className="text-slate-300 mt-0.5">{product.name} verified & ready for inspection.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                className="w-12 h-1 rounded-full bg-white/40 mx-auto"
                aria-label="Close Quick Panel"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Android 3-Button Navigation Bar */}
      <div className="relative z-20 h-7 bg-black/75 border-t border-white/10 px-6 flex items-center justify-between text-slate-300 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (drawerOpen) setDrawerOpen(false);
            else if (quickOpen) setQuickOpen(false);
            else onAppChange('home');
          }}
          aria-label="Back"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setQuickOpen(false);
            onAppChange('home');
          }}
          aria-label="Home"
        >
          <Home className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => setDrawerOpen((v) => !v)} aria-label="Apps Drawer">
          <Square className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Realistic Windows 11 Laptop Desktop OS (Hike Notebook & Dell 10th Gen)
 * ========================================================================== */
export const WindowsLaptopOS: React.FC<DeviceOSProps> = (props) => {
  return <RealisticWindowsOS {...props} />;
};


/* ============================================================================
 * 4. Dedicated Automotive Cockpit & Used Scratch Inspection UI (Mercedes & Toyota)
 * ========================================================================== */
export const CarCockpitOS: React.FC<DeviceOSProps> = ({
  product,
  activeApp,
  onAppChange,
  overrideOverlay,
}) => {
  const isMercedes = product.id === 'used-mercedes' || product.brand.toLowerCase().includes('mercedes');
  const crafted = product.craftedUI;
  const cockpitBg = crafted?.homeScreenshotUrl || crafted?.lockscreenScreenshotUrl;
  const [engineOn, setEngineOn] = useState(true);
  const [driveMode, setDriveMode] = useState<'Eco' | 'Comfort' | 'Sport'>('Comfort');
  const [rpm, setRpm] = useState(850);
  const [cabinTemp, setCabinTemp] = useState(21);

  const handleRev = () => {
    if (!engineOn) setEngineOn(true);
    setRpm(driveMode === 'Sport' ? 5800 : 4200);
    setTimeout(() => setRpm(850), 900);
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-[#060911] text-white overflow-hidden select-none">
      {/* Subtle MBUX / Toyota Ambient Cockpit Glow or Uploaded Infotainment Screenshot */}
      <div
        className="absolute inset-0 pointer-events-none bg-cover bg-center"
        style={{
          backgroundImage: cockpitBg ? `url('${cockpitBg}')` : undefined,
          background: cockpitBg
            ? undefined
            : isMercedes
            ? 'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.24), #080d1a 55%, #03050a 100%)'
            : 'radial-gradient(circle at 50% 25%, rgba(16, 185, 129, 0.22), #081214 55%, #030608 100%)',
          filter: cockpitBg ? 'brightness(0.32)' : undefined,
        }}
      />

      {/* Cockpit Top Instrument Header */}
      <div className="relative z-20 px-3 pt-2 pb-1.5 border-b border-white/10 flex items-center justify-between text-[9.5px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Car className={`w-3.5 h-3.5 shrink-0 ${isMercedes ? 'text-sky-400' : 'text-emerald-400'}`} />
          <span className="font-bold truncate">
            {crafted?.osVersionLabel?.split('·')[0]?.trim() ||
              (isMercedes ? 'Mercedes MBUX' : `${product.brand} Cockpit`)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-300 tabular-nums shrink-0">
          <span>{product.mileageKm || product.storage}</span>
          <span className="text-sky-300">24°C</span>
        </div>
      </div>

      {/* Main Automotive Screen Stage */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col p-2.5 overflow-y-auto no-scrollbar">
        {overrideOverlay ? (
          overrideOverlay
        ) : activeApp === 'settings' ? (
          /* Used Vehicle Condition & Minor Scratches Inspection Map */
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-amber-300 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Used Exterior & Scratch Report</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 font-semibold">
                {product.condition}
              </span>
            </div>

            <div className="space-y-1.5">
              {(product.wearNotes ?? ['Minor clearcoat hairline scuffs documented']).map((note) => (
                <div
                  key={note}
                  className="p-2 rounded-xl bg-white/[0.05] border border-amber-400/25 text-[10px] text-slate-200 flex items-start gap-1.5"
                >
                  <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{note}</span>
                </div>
              ))}
            </div>

            <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-[10px] text-emerald-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Engine, Gearbox & Kampala Logbook Verified</span>
            </div>
          </div>
        ) : activeApp === 'camera' ? (
          <div className="flex-1 flex flex-col justify-between space-y-2">
            <div className="text-[10.5px] font-bold text-sky-300 flex items-center justify-between">
              <span>360° Surround Parking Assist</span>
              <span className="text-emerald-400">Clear</span>
            </div>
            <div className="flex-1 rounded-xl bg-[#0b1220] border border-sky-400/30 flex flex-col items-center justify-center p-3 text-center">
              <div className="w-16 h-24 rounded-2xl border-2 border-dashed border-sky-400/70 flex flex-col items-center justify-center">
                <Car className="w-6 h-6 text-sky-300" />
                <span className="text-[8px] text-sky-200 mt-1">360° View</span>
              </div>
              <div className="text-[9.5px] text-slate-300 mt-2">{product.cameraSpec}</div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 flex-1 flex flex-col justify-between">
            {/* Digital Cluster + Engine Ignition */}
            <div className="rounded-2xl bg-black/55 border border-white/15 p-2.5 flex items-center justify-between gap-2">
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400">Engine RPM</div>
                <div className="text-xl font-extrabold tabular-nums text-white leading-tight">
                  {engineOn ? rpm.toLocaleString() : '0'}{' '}
                  <span className="text-[10px] font-medium text-sky-300">RPM</span>
                </div>
                <div className="text-[9.5px] text-emerald-400 mt-0.5">
                  {engineOn ? `Running · ${driveMode} Mode` : 'Ignition Off'}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => setEngineOn((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-xl text-[9.5px] font-bold flex items-center gap-1 border transition-colors ${
                    engineOn
                      ? 'bg-rose-600/85 border-rose-400 text-white'
                      : 'bg-emerald-600/85 border-emerald-400 text-white'
                  }`}
                >
                  <Power className="w-3 h-3" />
                  <span>{engineOn ? 'Stop' : 'Start'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRev}
                  className="px-2.5 py-1 rounded-xl bg-sky-600/80 hover:bg-sky-500 text-[9.5px] font-bold text-white"
                >
                  Rev Engine
                </button>
              </div>
            </div>

            {/* Drive Mode Selector */}
            <div className="grid grid-cols-3 gap-1.5">
              {(['Eco', 'Comfort', 'Sport'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDriveMode(m)}
                  className={`py-1.5 rounded-xl text-[10px] font-bold border transition-colors ${
                    driveMode === m
                      ? isMercedes
                        ? 'bg-sky-600/40 border-sky-400 text-white'
                        : 'bg-emerald-600/40 border-emerald-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Climate & Quick Used Scratch Inspection Shortcut */}
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded-xl bg-white/[0.05] border border-white/10 p-2 flex items-center justify-between">
                <div className="flex items-center gap-1 text-[10px]">
                  <Thermometer className="w-3.5 h-3.5 text-sky-400" />
                  <span className="font-bold tabular-nums">{cabinTemp}°C</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCabinTemp((t) => Math.max(16, t - 1))}
                    className="w-5 h-5 rounded bg-white/10 text-xs font-bold"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setCabinTemp((t) => Math.min(28, t + 1))}
                    className="w-5 h-5 rounded bg-white/10 text-xs font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAppChange('settings')}
                className="rounded-xl bg-amber-500/15 border border-amber-400/35 p-2 text-left hover:bg-amber-500/25 transition-colors"
              >
                <div className="text-[9.5px] font-bold text-amber-300 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" />
                  <span>Scratch Log</span>
                </div>
                <div className="text-[8.5px] text-slate-300 truncate">Inspect minor wear</div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Infotainment Dock */}
      <div className="relative z-20 h-8 bg-black/80 border-t border-white/12 px-3 flex items-center justify-around text-[9.5px]">
        {[
          { id: 'home' as const, label: 'Cockpit', icon: Gauge },
          { id: 'camera' as const, label: '360° Cam', icon: Camera },
          { id: 'settings' as const, label: 'Condition', icon: ShieldAlert },
          { id: 'chrome' as const, label: 'Nav', icon: Navigation },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeApp === item.id;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onAppChange(item.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-colors ${
                active ? 'text-sky-300 bg-white/10 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. Category/Model Router Helper
 * ========================================================================== */
import { CraftedDeviceOS } from './CraftedDeviceOS';

export const ProductOSRouter: React.FC<DeviceOSProps & { renderSamsung: () => React.ReactNode }> = ({
  product,
  renderSamsung,
  ...rest
}) => {
  if (product.craftedUI) {
    if (product.craftedUI.osFamily === 'windows') {
      return <WindowsLaptopOS product={product} {...rest} />;
    }
    if (product.craftedUI.osFamily === 'car') {
      return <CarCockpitOS product={product} {...rest} />;
    }
    return <CraftedDeviceOS product={product} {...rest} />;
  }
  if (product.cameraLayout === 'iphone-11') {
    return <IPhoneIOSOS product={product} {...rest} />;
  }
  if (product.cameraLayout === 'tecno-camon20') {
    return <TecnoHiOS product={product} {...rest} />;
  }
  if (product.cameraLayout === 'laptop') {
    return <WindowsLaptopOS product={product} {...rest} />;
  }
  if (product.cameraLayout === 'car') {
    return <CarCockpitOS product={product} {...rest} />;
  }
  return <>{renderSamsung()}</>;
};
