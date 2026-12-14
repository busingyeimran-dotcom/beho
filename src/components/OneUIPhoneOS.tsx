import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  Bluetooth,
  Calculator as CalcIcon,
  Camera,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Cloud,
  Delete,
  FileText,
  Flashlight,
  Globe,
  Heart,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Mic,
  MicOff,
  Moon,
  Phone,
  PhoneCall,
  PhoneOff,
  Play,
  RotateCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Signal,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PhoneProduct } from '../data/catalog';
import {
  RealisticMobileAppView,
  RealisticSocialIcon,
  SocialOrStoreAppId,
} from './RealisticMobileApps';
import { triggerDetentTick, triggerPageSwitchFeedback } from '../utils/tactileFeedback';

export const S24_WALLPAPER_URL =
  '/assets/aistudio/samsung_s24_ultra_wallpaper_pattern_no_264_b_by_rix_wn_dic289z-fullview_3e8050ca.jpg';

export type AndroidAppId =
  | 'home'
  | 'gallery'
  | 'playstore'
  | 'google'
  | 'settings'
  | 'phone'
  | 'messages'
  | 'chrome'
  | 'camera'
  | 'calculator'
  | 'clock'
  | 'notes'
  | 'calendar'
  | 'facebook'
  | 'whatsapp'
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'spotify'
  | 'files';

interface OneUIPhoneOSProps {
  product: PhoneProduct;
  activeApp: AndroidAppId;
  onAppChange: (app: AndroidAppId) => void;
  compact?: boolean;
  overrideOverlay?: React.ReactNode;
}

interface GalleryPhoto {
  id: string;
  title: string;
  meta: string;
  date: string;
  gradient: string;
  scene: 'skyline' | 'sunset' | 'macro' | 'night' | 'capture';
  zoomLabel?: string;
  liked: boolean;
}

interface ChatThread {
  id: string;
  sender: string;
  avatarBg: string;
  time: string;
  unread: boolean;
  messages: Array<{ id: string; fromMe: boolean; text: string; time: string }>;
}

const INITIAL_PHOTOS: GalleryPhoto[] = [
  {
    id: 'p1',
    title: 'Kampala Skyline · 200MP',
    meta: '200MP · 23mm · f/1.7 · ISO 80 · 1/640s',
    date: 'Today · 09:12',
    gradient: 'from-sky-500 via-blue-700 to-slate-950',
    scene: 'skyline',
    liked: true,
  },
  {
    id: 'p2',
    title: 'Lake Victoria · 5x Periscope',
    meta: '50MP · 115mm · f/3.4 · ISO 100 · 1/320s',
    date: 'Yesterday · 18:14',
    gradient: 'from-amber-400 via-orange-600 to-indigo-950',
    scene: 'sunset',
    liked: true,
  },
  {
    id: 'p3',
    title: 'Nightography · Acacia Ave',
    meta: '12MP · 23mm · f/1.7 · ISO 800 · 1/15s',
    date: 'Dec 3 · 21:40',
    gradient: 'from-violet-600 via-indigo-900 to-black',
    scene: 'night',
    liked: false,
  },
  {
    id: 'p4',
    title: 'Studio Titanium · Macro',
    meta: '12MP · 13mm · f/2.2 · ISO 125 · 1/120s',
    date: 'Dec 2 · 14:05',
    gradient: 'from-emerald-400 via-teal-700 to-slate-950',
    scene: 'macro',
    liked: false,
  },
];

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 't1',
    sender: 'OptiTech Mobile Store',
    avatarBg: 'from-blue-500 to-indigo-600',
    time: '09:38',
    unread: true,
    messages: [
      {
        id: 'm1',
        fromMe: false,
        text: 'Hello! Your Samsung Galaxy S24 Ultra Titanium Gray 256GB is ready for inspection on Kampala Road.',
        time: '09:36',
      },
      {
        id: 'm2',
        fromMe: false,
        text: 'Includes 12-month warranty + S Pen verification.',
        time: '09:38',
      },
    ],
  },
  {
    id: 't2',
    sender: 'MTN Uganda 5G',
    avatarBg: 'from-amber-400 to-yellow-600',
    time: '08:15',
    unread: false,
    messages: [
      {
        id: 'm3',
        fromMe: false,
        text: 'Welcome to MTN 5G Ultra! Your Galaxy S24 Ultra is connected at 1.4 Gbps.',
        time: '08:15',
      },
    ],
  },
  {
    id: 't3',
    sender: 'Samsung Account',
    avatarBg: 'from-cyan-500 to-blue-700',
    time: 'Yesterday',
    unread: false,
    messages: [
      {
        id: 'm4',
        fromMe: false,
        text: 'One UI 6.1 Galaxy AI features are active on this device.',
        time: 'Yesterday',
      },
    ],
  },
];

const PLAY_STORE_APPS = [
  { id: 'expert-raw', name: 'Expert RAW', dev: 'Samsung Electronics', rating: '4.8', size: '68 MB', color: 'from-amber-500 to-orange-700' },
  { id: 'good-lock', name: 'Good Lock', dev: 'Good Lock Labs', rating: '4.9', size: '14 MB', color: 'from-pink-500 to-rose-600' },
  { id: 'whatsapp', name: 'WhatsApp Messenger', dev: 'WhatsApp LLC', rating: '4.6', size: '54 MB', color: 'from-emerald-500 to-green-700' },
  { id: 'spotify', name: 'Spotify: Music & Podcasts', dev: 'Spotify AB', rating: '4.5', size: '42 MB', color: 'from-green-500 to-emerald-800' },
];

// Authentic Samsung One UI Squircle App Icons
const OneUIIcon: React.FC<{ id: AndroidAppId; sizeClass?: string }> = ({ id, sizeClass = 'w-10 h-10' }) => {
  const base = `${sizeClass} rounded-[32%] flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.38)] transition-transform group-hover:scale-105 group-active:scale-95 overflow-hidden relative`;

  switch (id) {
    case 'gallery':
      return (
        <div className={`${base} bg-gradient-to-br from-[#ff477e] via-[#ef2d56] to-[#d81159]`}>
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%] fill-white">
            <circle cx="12" cy="6.2" r="2.3" />
            <circle cx="17" cy="9.1" r="2.3" />
            <circle cx="17" cy="14.9" r="2.3" />
            <circle cx="12" cy="17.8" r="2.3" />
            <circle cx="7" cy="14.9" r="2.3" />
            <circle cx="7" cy="9.1" r="2.3" />
          </svg>
        </div>
      );
    case 'playstore':
      return (
        <div className={`${base} bg-white`}>
          <svg viewBox="0 0 24 24" className="w-[58%] h-[58%]">
            <polygon points="4,3 14.5,12 4,21" fill="#34A853" />
            <polygon points="4,3 18.8,10.1 14.5,12" fill="#4285F4" />
            <polygon points="4,21 14.5,12 18.8,13.9" fill="#EA4335" />
            <polygon points="14.5,12 18.8,10.1 21,12 18.8,13.9" fill="#FBBC05" />
          </svg>
        </div>
      );
    case 'google':
      return (
        <div className={`${base} bg-white/25 backdrop-blur-md border border-white/35`}>
          <div className="grid grid-cols-3 gap-[2.5px] p-1">
            <span className="w-1.5 h-1.5 rounded-[2px] bg-[#4285F4]" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-[#EA4335]" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-[#FBBC05]" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-[#34A853]" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-sky-400" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-white" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-rose-400" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-indigo-400" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-amber-300" />
          </div>
        </div>
      );
    case 'settings':
      return (
        <div className={`${base} bg-gradient-to-br from-[#64748b] to-[#334155]`}>
          <Settings className="w-[56%] h-[56%] text-white" />
        </div>
      );
    case 'phone':
      return (
        <div className={`${base} bg-gradient-to-br from-[#34d399] via-[#10b981] to-[#059669]`}>
          <Phone className="w-[52%] h-[52%] text-white fill-white" />
        </div>
      );
    case 'messages':
      return (
        <div className={`${base} bg-gradient-to-br from-[#38bdf8] via-[#2563eb] to-[#1d4ed8]`}>
          <div className="w-[58%] h-[48%] rounded-full bg-white flex items-center justify-center gap-[2.5px]">
            <span className="w-1 h-1 rounded-full bg-[#2563eb]" />
            <span className="w-1 h-1 rounded-full bg-[#2563eb]" />
            <span className="w-1 h-1 rounded-full bg-[#2563eb]" />
          </div>
        </div>
      );
    case 'chrome':
      return (
        <div className={`${base} bg-white`}>
          <svg viewBox="0 0 24 24" className="w-[66%] h-[66%]">
            <circle cx="12" cy="12" r="10" fill="#EA4335" />
            <path d="M12 7h9.2A10 10 0 0 1 12 22V12z" fill="#FBBC05" />
            <path d="M3.3 7l4.3 7.5A10 10 0 0 0 12 22l4.4-7.6L12 7z" fill="#34A853" />
            <circle cx="12" cy="12" r="4.8" fill="#ffffff" />
            <circle cx="12" cy="12" r="3.6" fill="#4285F4" />
          </svg>
        </div>
      );
    case 'camera':
      return (
        <div className={`${base} bg-gradient-to-br from-[#f43f5e] via-[#e11d48] to-[#be123c]`}>
          <div className="w-[58%] h-[46%] rounded-[6px] border-2 border-white flex items-center justify-center relative">
            <div className="w-[46%] aspect-square rounded-full border-2 border-white" />
            <span className="absolute -top-1 w-[36%] h-1 rounded-t bg-white" />
          </div>
        </div>
      );
    case 'calculator':
      return (
        <div className={`${base} bg-gradient-to-br from-[#4ade80] to-[#16a34a]`}>
          <CalcIcon className="w-[54%] h-[54%] text-white" />
        </div>
      );
    case 'clock':
      return (
        <div className={`${base} bg-gradient-to-br from-[#60a5fa] to-[#2563eb]`}>
          <Clock className="w-[56%] h-[56%] text-white" />
        </div>
      );
    case 'notes':
      return (
        <div className={`${base} bg-gradient-to-br from-[#fb923c] to-[#ea580c]`}>
          <FileText className="w-[54%] h-[54%] text-white" />
        </div>
      );
    case 'calendar':
      return (
        <div className={`${base} bg-white text-slate-900 flex-col`}>
          <span className="w-full h-[26%] bg-[#10b981]" />
          <span className="flex-1 flex items-center justify-center font-extrabold text-[11px] leading-none">5</span>
        </div>
      );
    case 'facebook':
    case 'whatsapp':
    case 'instagram':
    case 'youtube':
    case 'tiktok':
    case 'spotify':
    case 'files':
      return <RealisticSocialIcon id={id} shapeClass={`${sizeClass} rounded-[32%]`} />;
    default:
      return null;
  }
};

export const OneUIPhoneOS: React.FC<OneUIPhoneOSProps> = ({
  product,
  activeApp,
  onAppChange,
  compact = false,
  overrideOverlay,
}) => {
  // OS shell states — phones start on Lock Screen when viewing Home
  const [isLocked, setIsLocked] = useState(activeApp === 'home');
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [recentAppsOpen, setRecentAppsOpen] = useState(false);
  const [appDrawerOpen, setAppDrawerOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState('');
  const [googleFolderOpen, setGoogleFolderOpen] = useState(false);
  const [homePage, setHomePage] = useState<0 | 1>(0);
  const [openHistory, setOpenHistory] = useState<AndroidAppId[]>(['facebook', 'playstore', 'camera', 'settings']);
  const [oneUiNotifications, setOneUiNotifications] = useState([
    { id: 'n1', app: 'WhatsApp', accent: 'bg-[#25D366]', title: 'OptiTech Showroom', body: `${product.name} passed 100% display & battery diagnostics.`, time: 'now', launch: 'whatsapp' as AndroidAppId },
    { id: 'n2', app: 'Facebook', accent: 'bg-[#1877F2]', title: 'Tech Deals Uganda', body: 'New post: Camera comparison on Galaxy flagship series', time: '4m', launch: 'facebook' as AndroidAppId },
    { id: 'n3', app: 'Google Play Store', accent: 'bg-sky-500', title: 'Apps ready', body: 'WhatsApp, Facebook, Instagram, YouTube & TikTok installed.', time: '12m', launch: 'playstore' as AndroidAppId },
  ]);

  // Interactive gesture drag refs (Lock Screen swipe-up, Home swipe-up/down, Shade swipe-up, Drawer swipe-down)
  const lockStartY = useRef<number | null>(null);
  const [lockDragY, setLockDragY] = useState(0);
  const homeGestureStart = useRef<{ x: number; y: number } | null>(null);
  const panelStartY = useRef<number | null>(null);

  useEffect(() => {
    if (activeApp !== 'home') {
      setIsLocked(false);
    }
  }, [activeApp]);

  const unlockPhone = () => {
    triggerPageSwitchFeedback();
    setIsLocked(false);
    setLockDragY(0);
  };

  // Live synced system settings
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [data5gOn, setData5gOn] = useState(true);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [brightness, setBrightness] = useState(96);
  const [refreshRate, setRefreshRate] = useState<'Adaptive 120Hz' | 'Standard 60Hz'>('Adaptive 120Hz');
  const [resolution, setResolution] = useState<'QHD+' | 'FHD+'>('QHD+');
  const [settingsSubPage, setSettingsSubPage] = useState<
    null | 'connections' | 'display' | 'wallpaper' | 'battery' | 'about'
  >(null);
  const [deviceOptimized, setDeviceOptimized] = useState(false);

  // Camera & Gallery
  const [camMode, setCamMode] = useState<'PORTRAIT' | 'PHOTO' | 'VIDEO' | 'PRO'>('PHOTO');
  const [zoomLevel, setZoomLevel] = useState<'0.6x' | '1x' | '3x' | '5x' | '10x' | '100x'>('1x');
  const [mpMode, setMpMode] = useState<'12M' | '50M' | '200M'>('200M');
  const [flashMode, setFlashMode] = useState<'Off' | 'Auto' | 'On'>('Auto');
  const [shutterFlash, setShutterFlash] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [photos, setPhotos] = useState<GalleryPhoto[]>(INITIAL_PHOTOS);
  const [galleryTab, setGalleryTab] = useState<'Pictures' | 'Albums' | 'Stories'>('Pictures');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);

  // Phone Dialer
  const [phoneTab, setPhoneTab] = useState<'Keypad' | 'Recents' | 'Contacts'>('Keypad');
  const [dialNumber, setDialNumber] = useState('+256 700 412 890');
  const [activeCall, setActiveCall] = useState<{ name: string; number: string; sec: number } | null>(null);
  const [callMuted, setCallMuted] = useState(false);
  const [callSpeaker, setCallSpeaker] = useState(false);

  // Messages
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [msgDraft, setMsgDraft] = useState('');

  // Browser / Search / Play Store
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBrowserSite, setActiveBrowserSite] = useState<'discover' | 'optispace' | 'gsmarena' | 'weather'>('discover');
  const [installedApps, setInstalledApps] = useState<Record<string, boolean>>({
    'expert-raw': true,
    'good-lock': false,
    whatsapp: true,
    spotify: false,
  });

  // Calculator
  const [calcExpr, setCalcExpr] = useState('4500000×0.9');
  const [calcResult, setCalcResult] = useState('4,050,000');

  // Clock
  const [clockTab, setClockTab] = useState<'Alarm' | 'Stopwatch'>('Stopwatch');
  const [alarms, setAlarms] = useState([
    { id: 'a1', time: '06:30', label: 'Morning Routine', on: true },
    { id: 'a2', time: '09:41', label: 'beho Demo', on: true },
  ]);
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);

  // Notes & Calendar
  const [noteText, setNoteText] = useState(
    `${product.name}\n• 200MP Quad Telephoto Camera\n• ${product.storage} | ${product.ram}\n• Titanium Grade 5 Frame + Built-in S Pen`
  );
  const [selectedCalDay, setSelectedCalDay] = useState(5);

  useEffect(() => {
    if (activeApp !== 'home') {
      setOpenHistory((prev) => [activeApp, ...prev.filter((x) => x !== activeApp)].slice(0, 6));
    }
  }, [activeApp]);

  useEffect(() => {
    if (!activeCall) return;
    const id = window.setInterval(() => {
      setActiveCall((c) => (c ? { ...c, sec: c.sec + 1 } : null));
    }, 1000);
    return () => clearInterval(id);
  }, [activeCall]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setRecSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isRecording]);

  useEffect(() => {
    if (!swRunning) return;
    const id = window.setInterval(() => {
      setSwMs((m) => m + 100);
    }, 100);
    return () => clearInterval(id);
  }, [swRunning]);

  const launchApp = (app: AndroidAppId) => {
    setIsLocked(false);
    setQuickSettingsOpen(false);
    setRecentAppsOpen(false);
    setAppDrawerOpen(false);
    setGoogleFolderOpen(false);
    if (app !== 'settings') setSettingsSubPage(null);
    if (app !== 'gallery') setSelectedPhotoId(null);
    if (app !== 'messages') setSelectedThreadId(null);
    onAppChange(app);
  };

  // Bottom 3-button Samsung Navigation Actions
  const handleRecentsBtn = () => {
    if (isLocked) return;
    setQuickSettingsOpen(false);
    setGoogleFolderOpen(false);
    setAppDrawerOpen(false);
    setRecentAppsOpen((v) => !v);
  };

  const handleHomeBtn = () => {
    if (isLocked) {
      setIsLocked(false);
      return;
    }
    setQuickSettingsOpen(false);
    setRecentAppsOpen(false);
    setGoogleFolderOpen(false);
    setAppDrawerOpen(false);
    setHomePage(0);
    onAppChange('home');
  };

  const handleBackBtn = () => {
    if (isLocked) {
      setIsLocked(false);
      return;
    }
    if (quickSettingsOpen) {
      setQuickSettingsOpen(false);
      return;
    }
    if (recentAppsOpen) {
      setRecentAppsOpen(false);
      return;
    }
    if (googleFolderOpen) {
      setGoogleFolderOpen(false);
      return;
    }
    if (appDrawerOpen) {
      setAppDrawerOpen(false);
      return;
    }
    if (activeApp === 'gallery' && selectedPhotoId) {
      setSelectedPhotoId(null);
      return;
    }
    if (activeApp === 'messages' && selectedThreadId) {
      setSelectedThreadId(null);
      return;
    }
    if (activeApp === 'settings' && settingsSubPage) {
      setSettingsSubPage(null);
      return;
    }
    if (activeApp === 'phone' && activeCall) {
      setActiveCall(null);
      return;
    }
    if (activeApp !== 'home') {
      onAppChange('home');
    }
  };

  const handleShutter = () => {
    if (camMode === 'VIDEO') {
      if (isRecording) {
        setIsRecording(false);
        setRecSeconds(0);
      } else {
        setIsRecording(true);
      }
      return;
    }
    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 160);
    const id = `cap-${Date.now()}`;
    const newPhoto: GalleryPhoto = {
      id,
      title: `${camMode === 'PORTRAIT' ? 'Portrait' : mpMode} · ${zoomLevel} Shot`,
      meta: `${mpMode === '200M' ? '200MP' : mpMode === '50M' ? '50MP' : '12MP'} · ${zoomLevel} · f/1.7 · ISO 125`,
      date: 'Just now · 09:41',
      gradient:
        zoomLevel === '100x' || zoomLevel === '10x'
          ? 'from-indigo-500 via-cyan-600 to-slate-950'
          : 'from-sky-400 via-blue-600 to-slate-950',
      scene: 'capture',
      zoomLabel: zoomLevel,
      liked: false,
    };
    setPhotos((prev) => [newPhoto, ...prev]);
  };

  const handleCalcPress = (key: string) => {
    if (key === 'C') {
      setCalcExpr('');
      setCalcResult('0');
      return;
    }
    if (key === 'DEL') {
      const next = calcExpr.slice(0, -1);
      setCalcExpr(next);
      return;
    }
    if (key === '=') {
      try {
        const sanitized = calcExpr.replace(/×/g, '*').replace(/÷/g, '/').replace(/%/g, '/100');
        if (!/^[0-9+\-*/().\s]+$/.test(sanitized)) return;
        const val = Function(`"use strict"; return (${sanitized})`)();
        if (typeof val === 'number' && Number.isFinite(val)) {
          const formatted = Number.isInteger(val)
            ? val.toLocaleString()
            : Number(val.toFixed(4)).toLocaleString();
          setCalcResult(formatted);
        }
      } catch {
        setCalcResult('Error');
      }
      return;
    }
    setCalcExpr((prev) => (prev.length < 18 ? prev + key : prev));
  };

  const sendMessage = () => {
    const trimmed = msgDraft.trim();
    if (!trimmed || !selectedThreadId) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === selectedThreadId
          ? {
              ...t,
              unread: false,
              time: '09:41',
              messages: [
                ...t.messages,
                { id: `u-${Date.now()}`, fromMe: true, text: trimmed, time: '09:41' },
                {
                  id: `r-${Date.now() + 1}`,
                  fromMe: false,
                  text: `Thanks! Received your note regarding ${product.name}.`,
                  time: '09:41',
                },
              ],
            }
          : t
      )
    );
    setMsgDraft('');
  };

  const zoomScale =
    zoomLevel === '0.6x'
      ? 0.85
      : zoomLevel === '1x'
      ? 1
      : zoomLevel === '3x'
      ? 1.25
      : zoomLevel === '5x'
      ? 1.5
      : zoomLevel === '10x'
      ? 1.8
      : 2.25;

  const currentPhoto = photos.find((p) => p.id === selectedPhotoId) ?? null;
  const currentThread = threads.find((t) => t.id === selectedThreadId) ?? null;

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const iconSize = compact ? 'w-9 h-9' : 'w-12 h-12';
  const labelClass = compact ? 'text-[8.5px]' : 'text-[11px]';

  return (
    <div
      className="flex-1 flex flex-col relative overflow-hidden bg-black text-white select-none"
      style={{ filter: `brightness(${brightness}%)` }}
    >
      {/* Side Power/Lock quick button on upper right bezel edge */}
      <button
        type="button"
        onClick={() => {
          setQuickSettingsOpen(false);
          setRecentAppsOpen(false);
          setIsLocked((v) => !v);
        }}
        title={isLocked ? 'Wake / Unlock screen' : 'Lock screen (One UI Lock Screen)'}
        className="absolute right-1 top-14 z-40 px-1.5 py-1 rounded-l-md bg-black/55 hover:bg-black/80 border border-r-0 border-white/20 text-[8px] text-white/80 flex items-center gap-0.5 backdrop-blur-sm transition-colors"
      >
        <Lock className="w-2.5 h-2.5" />
      </button>

      {/* Authentic S24 Ultra Wallpaper Layer */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-300"
        style={{
          backgroundImage: `url('${S24_WALLPAPER_URL}')`,
          transform: appDrawerOpen || recentAppsOpen ? 'scale(1.06)' : 'scale(1)',
        }}
      />
      {(appDrawerOpen || recentAppsOpen) && (
        <div className="absolute inset-0 bg-black/55 backdrop-blur-md z-10 pointer-events-none" />
      )}

      {/* Samsung One UI Status Bar (tap to pull Quick Settings Shade) */}
      <button
        type="button"
        onClick={() => !isLocked && setQuickSettingsOpen((v) => !v)}
        className={`relative z-30 w-full flex items-center justify-between ${
          compact ? 'px-3.5 pt-2 pb-1 text-[9px]' : 'px-5 pt-2.5 pb-1.5 text-[11px]'
        } font-semibold text-white/95 hover:bg-white/5 transition-colors shrink-0`}
        title="Tap for Samsung Quick Settings"
      >
        <div className="flex items-center gap-1.5">
          <span className="tabular-nums">09:41</span>
          <MessageSquare className={compact ? 'w-2.5 h-2.5 text-sky-300' : 'w-3 h-3 text-sky-300'} />
        </div>
        <span
          className={`${
            compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'
          } rounded-full bg-black border border-slate-700 shadow-inner`}
        />
        <div className="flex items-center gap-1">
          {data5gOn && <span className={compact ? 'text-[7.5px]' : 'text-[9.5px]'}>5G</span>}
          <Signal className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
          {wifiOn && <Wifi className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />}
          <span className={compact ? 'text-[8px]' : 'text-[10px]'}>94%</span>
          <BatteryCharging className={compact ? 'w-3 h-3 text-emerald-300' : 'w-3.5 h-3.5 text-emerald-300'} />
        </div>
      </button>

      {/* Main Content Area */}
      <div className="relative z-20 flex-1 min-h-0 flex flex-col overflow-hidden">
        {overrideOverlay ? (
          overrideOverlay
        ) : isLocked ? (
          /* ---------------- SAMSUNG ONE UI 6.1 LOCK SCREEN (SWIPE UP TO UNLOCK) ---------------- */
          <motion.div
            key="oneui-lockscreen"
            initial={{ opacity: 0.92 }}
            animate={{
              y: lockDragY,
              opacity: Math.max(0.25, 1 + lockDragY / 220),
              scale: Math.max(0.95, 1 + lockDragY / 1400),
            }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            onPointerDown={(e) => {
              lockStartY.current = e.clientY;
            }}
            onPointerMove={(e) => {
              if (lockStartY.current === null) return;
              const dy = Math.min(0, e.clientY - lockStartY.current);
              setLockDragY(dy);
            }}
            onPointerUp={() => {
              if (lockDragY < -30) {
                unlockPhone();
              } else {
                setLockDragY(0);
              }
              lockStartY.current = null;
            }}
            onPointerCancel={() => {
              lockStartY.current = null;
              setLockDragY(0);
            }}
            className="flex-1 flex flex-col justify-between items-center text-center px-3.5 py-2 bg-gradient-to-b from-black/40 via-transparent to-black/65 touch-none cursor-grab active:cursor-grabbing"
          >
            <div className="flex flex-col items-center mt-1 w-full">
              <Lock className={compact ? 'w-3 h-3 text-white/90 mb-1' : 'w-4 h-4 text-white/90 mb-1.5'} />
              <div
                className={`${
                  compact ? 'text-[42px]' : 'text-[64px]'
                } font-light leading-none tracking-tight text-white tabular-nums drop-shadow-[0_4px_14px_rgba(0,0,0,0.6)]`}
              >
                09:41
              </div>
              <div className={`${compact ? 'text-[10px]' : 'text-sm'} text-white/95 font-medium mt-1`}>
                Fri, Dec 5
              </div>

              {/* Lock Screen Widgets Row */}
              <div className={`grid grid-cols-2 gap-1.5 w-full ${compact ? 'mt-2.5' : 'mt-4 max-w-[300px]'}`}>
                <div className="rounded-2xl bg-slate-950/50 backdrop-blur-md border border-white/20 px-2.5 py-1.5 flex items-center gap-1.5 text-left">
                  <Sun className={`${compact ? 'w-3.5 h-3.5' : 'w-5 h-5'} text-amber-300 fill-amber-300 shrink-0`} />
                  <div className="min-w-0">
                    <div className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-white leading-tight`}>
                      24°C
                    </div>
                    <div className={`${compact ? 'text-[7.5px]' : 'text-[10px]'} text-white/80 truncate`}>
                      Kampala
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-950/50 backdrop-blur-md border border-white/20 px-2.5 py-1.5 flex items-center gap-1.5 text-left">
                  <div
                    className={`${
                      compact ? 'w-4 h-4 text-[7px]' : 'w-6 h-6 text-[9px]'
                    } rounded-full border-2 border-sky-400 flex items-center justify-center font-bold text-white shrink-0`}
                  >
                    94
                  </div>
                  <div className="min-w-0">
                    <div className={`${compact ? 'text-[9.5px]' : 'text-xs'} font-bold text-white truncate`}>
                      {product.name.split(' ').slice(0, 2).join(' ')}
                    </div>
                    <div className={`${compact ? 'text-[7.5px]' : 'text-[10px]'} text-sky-200 truncate`}>
                      One UI 6.1
                    </div>
                  </div>
                </div>
              </div>

              {/* Lock Screen Notifications Stack */}
              <div className={`w-full space-y-1.5 ${compact ? 'mt-2' : 'mt-3 max-w-[300px]'}`}>
                {oneUiNotifications.slice(0, 2).map((notif) => (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      unlockPhone();
                      launchApp(notif.launch);
                    }}
                    className={`w-full ${
                      compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                    } rounded-2xl bg-slate-950/60 backdrop-blur-md border border-white/15 flex items-center gap-2 text-left hover:bg-slate-900/75 transition-colors`}
                  >
                    <span className={`w-2 h-2 rounded-full ${notif.accent} shrink-0`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`${compact ? 'text-[8.5px]' : 'text-[10.5px]'} font-semibold text-white truncate`}>
                          {notif.app}
                        </span>
                        <span className="text-[7.5px] text-white/50 shrink-0">{notif.time}</span>
                      </div>
                      <div className={`${compact ? 'text-[7.5px]' : 'text-[9.5px]'} text-slate-300 truncate`}>
                        {notif.body}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Lock Screen Ultrasonic Fingerprint + Swipe Up to Unlock */}
            <div className="w-full flex items-end justify-between px-1 pb-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  unlockPhone();
                  launchApp('phone');
                }}
                className={`${
                  compact ? 'w-7 h-7' : 'w-10 h-10'
                } rounded-full bg-slate-950/55 border border-white/25 flex items-center justify-center hover:bg-white/20 transition-colors`}
                title="Open Phone"
              >
                <Phone className={compact ? 'w-3 h-3 text-white' : 'w-4 h-4 text-white'} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  unlockPhone();
                }}
                className="flex flex-col items-center gap-1 group"
                title="Swipe up or tap fingerprint to unlock"
              >
                <div
                  className={`${
                    compact ? 'w-9 h-9' : 'w-12 h-12'
                  } rounded-full bg-slate-950/50 border border-white/35 flex items-center justify-center group-hover:border-sky-300 group-hover:scale-105 transition-all`}
                >
                  <svg viewBox="0 0 24 24" className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} stroke-white fill-none`} strokeWidth="1.6">
                    <path d="M12 11a1 1 0 0 0-1 1v3" strokeLinecap="round" />
                    <path d="M8.5 14a3.5 3.5 0 0 1 7 0v1.5" strokeLinecap="round" />
                    <path d="M6 13.5a6 6 0 0 1 12 0v2" strokeLinecap="round" />
                    <path d="M4.5 10.5a8.5 8.5 0 0 1 15 0" strokeLinecap="round" />
                  </svg>
                </div>
                <span className={`${compact ? 'text-[7.5px]' : 'text-[10px]'} text-white/90 font-semibold flex items-center gap-0.5`}>
                  <ChevronUp className="w-3 h-3" /> Swipe up to unlock
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  unlockPhone();
                  launchApp('camera');
                }}
                className={`${
                  compact ? 'w-7 h-7' : 'w-10 h-10'
                } rounded-full bg-slate-950/55 border border-white/25 flex items-center justify-center hover:bg-white/20 transition-colors`}
                title="Open Camera"
              >
                <Camera className={compact ? 'w-3 h-3 text-white' : 'w-4 h-4 text-white'} />
              </button>
            </div>
          </motion.div>
        ) : activeApp === 'home' ? (
          /* ---------------- SAMSUNG ONE UI 6.1 HOME LAUNCHER (SWIPE UP = APPS, SWIPE DOWN = QUICK PANEL) ---------------- */
          <motion.div
            key="oneui-home"
            initial={{ opacity: 0, scale: 0.91 }}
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
              if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 34) {
                if (dy < -34) {
                  triggerDetentTick();
                  setAppDrawerOpen(true);
                } else if (dy > 34) {
                  triggerDetentTick();
                  setQuickSettingsOpen(true);
                }
              } else if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
                triggerDetentTick();
                setHomePage(dx < 0 ? 1 : 0);
              }
            }}
            className={`flex-1 flex flex-col justify-between touch-pan-x ${compact ? 'px-3 pt-1.5 pb-1.5' : 'px-5 pt-4 pb-3'}`}
          >
            {homePage === 0 ? (
              <>
                {/* One UI Clock + Weather Widget */}
                <div className="flex items-start justify-between">
                  <div>
                    <div
                      className={`${
                        compact ? 'text-[31px]' : 'text-[46px]'
                      } font-light leading-none tracking-tight text-white tabular-nums drop-shadow`}
                    >
                      09:41
                    </div>
                    <div className={`${compact ? 'text-[9.5px]' : 'text-xs'} text-white/90 mt-0.5 font-medium`}>
                      Fri, Dec 5
                    </div>
                  </div>
                  <div className="text-right pt-1">
                    <div className="flex items-center justify-end gap-1">
                      <Sun className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} text-amber-300 fill-amber-300`} />
                      <Cloud className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-white -ml-2 mt-1 fill-white/95`} />
                      <span className={`${compact ? 'text-[13px]' : 'text-lg'} font-semibold text-white tabular-nums`}>
                        24°C
                      </span>
                    </div>
                    <div className={`inline-flex items-center gap-0.5 ${compact ? 'text-[9px]' : 'text-[11px]'} text-sky-100`}>
                      <MapPin className="w-2.5 h-2.5" />
                      <span>Kampala</span>
                    </div>
                  </div>
                </div>

                {/* Google Search Bar Widget */}
                <div className={compact ? 'my-1' : 'my-2'}>
                  <div
                    className={`bg-white/95 backdrop-blur-md rounded-full ${
                      compact ? 'px-2.5 py-1' : 'px-3.5 py-2'
                    } flex items-center justify-between shadow-lg`}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <svg viewBox="0 0 24 24" className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0`}>
                        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.8c2.2-2.1 3.6-5.1 3.6-8.8z" />
                        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.8-3c-1.1.7-2.5 1.2-4.2 1.2-3.2 0-6-2.2-7-5.1H1.1v3.1C3.1 21.3 7.2 24 12 24z" />
                        <path fill="#FBBC05" d="M5 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2V6.7H1.1C.4 8.3 0 10.1 0 12s.4 3.7 1.1 5.3l3.9-3.1z" />
                        <path fill="#EA4335" d="M12 4.7c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.1 15.2 0 12 0 7.2 0 3.1 2.7 1.1 6.7l3.9 3.1c1-2.9 3.8-5.1 7-5.1z" />
                      </svg>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') launchApp('chrome');
                        }}
                        placeholder={compact ? 'Search...' : 'Search Google or type URL'}
                        className={`w-full bg-transparent ${compact ? 'text-[9.5px]' : 'text-xs'} text-slate-800 placeholder:text-slate-400 focus:outline-none`}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => launchApp('chrome')} title="Voice Search">
                        <Mic className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-blue-600`} />
                      </button>
                      <button type="button" onClick={() => launchApp('camera')} title="Google Lens">
                        <Camera className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-slate-700`} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Home Screen App Grid (Page 1 — Realistic Everyday Apps) */}
                <div className={`grid grid-cols-4 ${compact ? 'gap-x-1.5 gap-y-2' : 'gap-x-3 gap-y-3.5'} text-center`}>
                  {[
                    { id: 'playstore' as const, label: 'Play Store' },
                    { id: 'facebook' as const, label: 'Facebook' },
                    { id: 'whatsapp' as const, label: 'WhatsApp' },
                    { id: 'instagram' as const, label: 'Instagram' },
                    { id: 'youtube' as const, label: 'YouTube' },
                    { id: 'gallery' as const, label: 'Gallery' },
                    { id: 'google' as const, label: 'Google' },
                    { id: 'settings' as const, label: 'Settings' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.id === 'google') setGoogleFolderOpen(true);
                        else launchApp(item.id);
                      }}
                      className="flex flex-col items-center gap-1 group"
                    >
                      <OneUIIcon id={item.id} sizeClass={iconSize} />
                      <span className={`${labelClass} text-white font-medium drop-shadow truncate w-full`}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              /* Home Screen Page 2: Samsung Galaxy AI + More Apps */
              <div className="flex-1 flex flex-col justify-between py-1">
                <div className="rounded-2xl bg-slate-950/60 backdrop-blur-md border border-white/15 p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-sky-300 flex items-center gap-1`}>
                      <Sparkles className="w-3.5 h-3.5" />
                      Galaxy AI · Device Care
                    </span>
                    <span className="text-[9px] text-emerald-300 font-semibold">Great · 100%</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[9.5px]">
                    <div className="p-2 rounded-xl bg-white/5">
                      <div className="text-slate-400">Storage</div>
                      <div className="font-bold text-white">{product.storage}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-white/5">
                      <div className="text-slate-400">Memory</div>
                      <div className="font-bold text-white">{product.ram}</div>
                    </div>
                  </div>
                </div>

                <div className={`grid grid-cols-4 ${compact ? 'gap-1.5' : 'gap-3'} text-center my-auto`}>
                  {[
                    { id: 'tiktok' as const, label: 'TikTok' },
                    { id: 'spotify' as const, label: 'Spotify' },
                    { id: 'files' as const, label: 'My Files' },
                    { id: 'calculator' as const, label: 'Calculator' },
                    { id: 'notes' as const, label: 'Notes' },
                    { id: 'calendar' as const, label: 'Calendar' },
                    { id: 'clock' as const, label: 'Clock' },
                    { id: 'camera' as const, label: 'Camera' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => launchApp(item.id)}
                      className="flex flex-col items-center gap-1 group"
                    >
                      <OneUIIcon id={item.id} sizeClass={iconSize} />
                      <span className={`${labelClass} text-white font-medium truncate w-full`}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Home Screen Page Switcher Dots + Swipe-Up Apps Drawer Handle */}
            <div className="flex items-center justify-center gap-2 py-0.5">
              <button
                type="button"
                onClick={() => setHomePage(0)}
                aria-label="Home page 1"
                className={`h-1.5 rounded-full transition-all ${homePage === 0 ? 'w-3 bg-white' : 'w-1.5 bg-white/45'}`}
              />
              <button
                type="button"
                onClick={() => setHomePage(1)}
                aria-label="Home page 2"
                className={`h-1.5 rounded-full transition-all ${homePage === 1 ? 'w-3 bg-white' : 'w-1.5 bg-white/45'}`}
              />
              <button
                type="button"
                onClick={() => {
                  triggerDetentTick();
                  setAppDrawerOpen(true);
                }}
                className="ml-1 px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-[8px] font-semibold text-white/95 inline-flex items-center gap-0.5"
                title="Swipe up for All Apps"
              >
                <ChevronUp className="w-2.5 h-2.5" /> Apps
              </button>
            </div>

            {/* Persistent One UI Home Dock: Phone, Messages, Chrome, Camera */}
            <div className={`grid grid-cols-4 ${compact ? 'gap-1.5' : 'gap-3'} pt-0.5`}>
              {(['phone', 'messages', 'chrome', 'camera'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => launchApp(id)}
                  className="flex justify-center group"
                  title={id.charAt(0).toUpperCase() + id.slice(1)}
                >
                  <OneUIIcon id={id} sizeClass={iconSize} />
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          /* ---------------- WORKING ONE UI 6.1 APPS ---------------- */
          <div className="flex-1 min-h-0 flex flex-col bg-[#08090c] text-white overflow-hidden">
            {/* 1. SAMSUNG CAMERA (ONE UI 6.1) */}
            {activeApp === 'camera' && (
              <div className="flex-1 flex flex-col justify-between bg-black p-2.5">
                {/* Camera Top Toolbar */}
                <div className="flex items-center justify-between text-[10px] text-white/90 px-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setFlashMode((f) => (f === 'Auto' ? 'On' : f === 'On' ? 'Off' : 'Auto'))}
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/10"
                  >
                    <Zap className={`w-3 h-3 ${flashMode === 'On' ? 'text-amber-300 fill-amber-300' : ''}`} />
                    <span>{flashMode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMpMode((m) => (m === '200M' ? '50M' : m === '50M' ? '12M' : '200M'))}
                    className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 font-bold"
                  >
                    {mpMode}
                  </button>
                  {isRecording ? (
                    <span className="px-2 py-0.5 rounded-full bg-red-600 text-white font-bold tabular-nums animate-pulse">
                      REC {formatTimer(recSeconds)}
                    </span>
                  ) : (
                    <span className="text-[9px] text-slate-400 font-mono-tech">3:4</span>
                  )}
                </div>

                {/* Live Simulated Viewfinder with True Optical Zoom Scaling */}
                <div className="flex-1 my-1.5 rounded-2xl relative overflow-hidden border border-white/15 bg-gradient-to-b from-[#0f294a] via-[#1c4b7a] to-[#0a1324] flex items-center justify-center">
                  {/* Simulated Cityscape / Horizon Subject scaling smoothly with zoomLevel */}
                  <div
                    className="w-full h-full relative transition-transform duration-300 ease-out flex items-end justify-center"
                    style={{ transform: `scale(${zoomScale})` }}
                  >
                    <div className="absolute top-5 right-7 w-9 h-9 rounded-full bg-amber-300/90 blur-[1px] shadow-[0_0_25px_rgba(251,191,36,0.8)]" />
                    <div className="w-full h-1/2 bg-gradient-to-t from-slate-950 via-slate-900/90 to-transparent flex items-end justify-around px-3">
                      <div className="w-5 h-16 bg-slate-800/95 rounded-t-sm" />
                      <div className="w-7 h-24 bg-slate-900/95 rounded-t-sm border-t border-sky-400/40" />
                      <div className="w-6 h-20 bg-slate-800/95 rounded-t-sm" />
                      <div className="w-8 h-28 bg-slate-950 rounded-t-sm border-t border-amber-300/40" />
                      <div className="w-5 h-14 bg-slate-800/95 rounded-t-sm" />
                    </div>
                  </div>

                  {/* Camera Focus Reticle */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-16 h-16 border border-amber-300/75 rounded-lg flex items-center justify-center">
                      <span className="text-[9px] font-mono-tech text-amber-200">{zoomLevel}</span>
                    </div>
                  </div>

                  {/* Space Zoom Radar Box on 10x / 100x */}
                  {(zoomLevel === '10x' || zoomLevel === '100x') && (
                    <div className="absolute top-2 left-2 px-1.5 py-1 rounded bg-black/65 border border-amber-400/50 text-[8px] font-mono-tech text-amber-300">
                      SPACE ZOOM · LOCK ON
                    </div>
                  )}

                  {shutterFlash && <div className="absolute inset-0 bg-white z-20" />}
                </div>

                {/* Zoom Selector Pills (0.6x to 100x) */}
                <div className="flex items-center justify-center gap-1 my-1 shrink-0">
                  {(['0.6x', '1x', '3x', '5x', '10x', '100x'] as const).map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setZoomLevel(z)}
                      className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-bold transition-colors ${
                        zoomLevel === z ? 'bg-amber-400 text-black' : 'bg-white/12 text-white hover:bg-white/20'
                      }`}
                    >
                      {z}
                    </button>
                  ))}
                </div>

                {/* Camera Mode Carousel */}
                <div className="flex items-center justify-center gap-3 text-[9px] font-bold tracking-wider mb-1.5 shrink-0">
                  {(['PORTRAIT', 'PHOTO', 'VIDEO', 'PRO'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setCamMode(m);
                        setIsRecording(false);
                      }}
                      className={camMode === m ? 'text-amber-400' : 'text-slate-400 hover:text-white'}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {/* Bottom Controls: Gallery Thumbnail + Shutter + Switch */}
                <div className="flex items-center justify-around px-3 pb-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => launchApp('gallery')}
                    className={`w-8 h-8 rounded-full border border-white/35 bg-gradient-to-br ${
                      photos[0]?.gradient ?? 'from-sky-500 to-slate-900'
                    }`}
                    title="Open Gallery"
                  />
                  <button
                    type="button"
                    onClick={handleShutter}
                    className="w-11 h-11 rounded-full border-2 border-white flex items-center justify-center"
                    title={camMode === 'VIDEO' ? 'Record Video' : 'Take Photo'}
                  >
                    <span
                      className={`transition-all ${
                        camMode === 'VIDEO'
                          ? isRecording
                            ? 'w-4 h-4 rounded-sm bg-red-500'
                            : 'w-8 h-8 rounded-full bg-red-500'
                          : 'w-8 h-8 rounded-full bg-white active:scale-90'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => (z === '1x' ? '3x' : '1x'))}
                    className="w-8 h-8 rounded-full bg-white/12 flex items-center justify-center text-white"
                    title="Switch lens"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 2. SAMSUNG GALLERY */}
            {activeApp === 'gallery' && (
              <div className="flex-1 flex flex-col min-h-0 p-3">
                {currentPhoto ? (
                  <div className="flex-1 flex flex-col justify-between min-h-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedPhotoId(null)}
                        className="text-xs text-slate-300 flex items-center gap-1"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Gallery</span>
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) =>
                              prev.map((p) => (p.id === currentPhoto.id ? { ...p, liked: !p.liked } : p))
                            )
                          }
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              currentPhoto.liked ? 'text-rose-500 fill-rose-500' : 'text-slate-300'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPhotos((prev) => prev.filter((p) => p.id !== currentPhoto.id));
                            setSelectedPhotoId(null);
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-slate-300 hover:text-rose-400" />
                        </button>
                      </div>
                    </div>
                    <div
                      className={`flex-1 rounded-2xl bg-gradient-to-br ${currentPhoto.gradient} p-3 flex flex-col justify-end border border-white/15`}
                    >
                      <div className="text-xs font-bold text-white">{currentPhoto.title}</div>
                      <div className="text-[10px] text-white/80 font-mono-tech mt-0.5">{currentPhoto.meta}</div>
                      <div className="text-[9px] text-white/60 mt-0.5">{currentPhoto.date}</div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold">Gallery</span>
                      <span className="text-[10px] text-slate-400">{photos.length} items</span>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
                      {galleryTab === 'Pictures' ? (
                        <div className="grid grid-cols-2 gap-1.5">
                          {photos.map((photo) => (
                            <button
                              key={photo.id}
                              type="button"
                              onClick={() => setSelectedPhotoId(photo.id)}
                              className={`h-24 rounded-xl bg-gradient-to-br ${photo.gradient} p-2 flex flex-col justify-between text-left border border-white/10 hover:brightness-110 transition-all`}
                            >
                              <div className="flex justify-end">
                                {photo.liked && <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />}
                              </div>
                              <div>
                                <div className="text-[9.5px] font-bold text-white truncate">{photo.title}</div>
                                <div className="text-[8px] text-white/75 truncate">{photo.date}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {['Camera (200MP)', 'Screenshots', 'beho Exports'].map((alb) => (
                            <button
                              key={alb}
                              type="button"
                              onClick={() => setGalleryTab('Pictures')}
                              className="w-full p-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between"
                            >
                              <span className="text-xs font-medium">{alb}</span>
                              <ChevronRight className="w-4 h-4 text-slate-400" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-1 pt-2 border-t border-white/10 text-[10px] font-semibold">
                      {(['Pictures', 'Albums', 'Stories'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setGalleryTab(t)}
                          className={`py-1 rounded-full ${
                            galleryTab === t ? 'bg-white/15 text-white' : 'text-slate-400'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 3. SAMSUNG PHONE DIALER */}
            {activeApp === 'phone' && (
              <div className="flex-1 flex flex-col justify-between min-h-0 p-3">
                {activeCall ? (
                  <div className="flex-1 flex flex-col items-center justify-between py-4 bg-gradient-to-b from-slate-900 to-black rounded-2xl p-3">
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center mx-auto mb-2">
                        <PhoneCall className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div className="text-sm font-bold text-white">{activeCall.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{activeCall.number}</div>
                      <div className="text-xs text-emerald-400 font-mono-tech mt-2">
                        {activeCall.sec < 2 ? 'Dialing...' : formatTimer(activeCall.sec)}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setCallMuted((v) => !v)}
                        className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 ${
                          callMuted ? 'bg-white text-black' : 'bg-white/10 text-white'
                        }`}
                      >
                        {callMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        <span>Mute</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCallSpeaker((v) => !v)}
                        className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 ${
                          callSpeaker ? 'bg-white text-black' : 'bg-white/10 text-white'
                        }`}
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Speaker</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveCall(null)}
                        className="p-2.5 rounded-2xl bg-rose-600 text-white flex flex-col items-center gap-1"
                      >
                        <PhoneOff className="w-4 h-4" />
                        <span>End</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 min-h-0 flex flex-col justify-between overflow-y-auto no-scrollbar">
                      {phoneTab === 'Keypad' && (
                        <div className="flex-1 flex flex-col justify-end">
                          <div className="flex items-center justify-between px-2 py-1.5 mb-1.5 bg-white/5 rounded-xl">
                            <span className="text-sm font-mono-tech text-white truncate">{dialNumber || ' '}</span>
                            <button
                              type="button"
                              onClick={() => setDialNumber((n) => n.slice(0, -1))}
                              className="text-slate-400 hover:text-white p-1"
                            >
                              <Delete className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 mb-2">
                            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => setDialNumber((p) => (p.length < 16 ? p + k : p))}
                                className="py-1.5 rounded-full bg-white/8 hover:bg-white/18 text-xs font-semibold"
                              >
                                {k}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveCall({
                                name: dialNumber.includes('700') ? 'OptiTech Mobile Store' : 'Kampala Contact',
                                number: dialNumber || '+256 700 412 890',
                                sec: 0,
                              })
                            }
                            className="w-11 h-11 mx-auto rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center shadow-lg"
                          >
                            <Phone className="w-5 h-5 text-white fill-white" />
                          </button>
                        </div>
                      )}
                      {phoneTab !== 'Keypad' && (
                        <div className="space-y-1.5">
                          {[
                            { name: 'OptiTech Mobile Store', number: '+256 700 412 890', sub: 'Kampala Rd · Verified' },
                            { name: 'Samsung Care UG', number: '+256 800 222 733', sub: 'Official Support' },
                            { name: 'Courier Express', number: '+256 772 550 119', sub: 'Delivery Rider' },
                          ].map((c) => (
                            <button
                              key={c.number}
                              type="button"
                              onClick={() => setActiveCall({ name: c.name, number: c.number, sec: 0 })}
                              className="w-full p-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-left hover:bg-white/10"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-semibold truncate">{c.name}</div>
                                <div className="text-[10px] text-slate-400 truncate">{c.sub}</div>
                              </div>
                              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-1 pt-2 border-t border-white/10 text-[10px] font-semibold mt-1">
                      {(['Keypad', 'Recents', 'Contacts'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setPhoneTab(t)}
                          className={`py-1 rounded-full ${
                            phoneTab === t ? 'text-emerald-400 bg-emerald-500/15' : 'text-slate-400'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 4. SAMSUNG MESSAGES */}
            {activeApp === 'messages' && (
              <div className="flex-1 flex flex-col min-h-0 p-3">
                {currentThread ? (
                  <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                      <button type="button" onClick={() => setSelectedThreadId(null)}>
                        <ChevronLeft className="w-4 h-4 text-slate-300" />
                      </button>
                      <span className="text-xs font-bold truncate">{currentThread.sender}</span>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-2 space-y-2">
                      {currentThread.messages.map((m) => (
                        <div key={m.id} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[82%] px-2.5 py-1.5 rounded-2xl text-[10.5px] leading-snug ${
                              m.fromMe
                                ? 'bg-blue-600 text-white rounded-br-sm'
                                : 'bg-white/10 text-slate-100 rounded-bl-sm'
                            }`}
                          >
                            <div>{m.text}</div>
                            <div className="text-[8px] opacity-60 mt-0.5 text-right">{m.time}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5 pt-1.5 border-t border-white/10">
                      <input
                        type="text"
                        value={msgDraft}
                        onChange={(e) => setMsgDraft(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Text message..."
                        className="flex-1 bg-white/10 rounded-full px-3 py-1.5 text-[11px] text-white placeholder:text-slate-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={sendMessage}
                        className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center"
                      >
                        <Send className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-1.5">
                    <div className="text-sm font-bold mb-2">Messages</div>
                    {threads.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedThreadId(t.id);
                          setThreads((prev) => prev.map((x) => (x.id === t.id ? { ...x, unread: false } : x)));
                        }}
                        className="w-full p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-2.5 text-left"
                      >
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${t.avatarBg} shrink-0`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold truncate">{t.sender}</span>
                            <span className="text-[9px] text-slate-400">{t.time}</span>
                          </div>
                          <div className="text-[10px] text-slate-300 truncate">
                            {t.messages[t.messages.length - 1]?.text}
                          </div>
                        </div>
                        {t.unread && <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. SAMSUNG ONE UI 6.1 SETTINGS */}
            {activeApp === 'settings' && (
              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-3 space-y-2">
                {settingsSubPage ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setSettingsSubPage(null)}
                      className="flex items-center gap-1 text-xs font-bold text-sky-400 mb-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span className="capitalize">{settingsSubPage}</span>
                    </button>

                    {settingsSubPage === 'connections' && (
                      <div className="space-y-1.5 text-xs">
                        {[
                          { label: 'Wi-Fi (beho 6E)', on: wifiOn, toggle: () => setWifiOn((v) => !v) },
                          { label: 'Bluetooth (Galaxy Buds3 Pro)', on: btOn, toggle: () => setBtOn((v) => !v) },
                          { label: 'Mobile Networks (5G)', on: data5gOn, toggle: () => setData5gOn((v) => !v) },
                        ].map((row) => (
                          <button
                            key={row.label}
                            type="button"
                            onClick={row.toggle}
                            className="w-full p-2.5 rounded-2xl bg-[#16181f] border border-white/10 flex items-center justify-between"
                          >
                            <span>{row.label}</span>
                            <span
                              className={`w-8 h-4 rounded-full p-0.5 transition-colors flex ${
                                row.on ? 'bg-blue-500 justify-end' : 'bg-slate-700 justify-start'
                              }`}
                            >
                              <span className="w-3 h-3 rounded-full bg-white" />
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {settingsSubPage === 'display' && (
                      <div className="space-y-2 text-xs">
                        <div className="p-2.5 rounded-2xl bg-[#16181f] border border-white/10">
                          <div className="text-[10px] text-slate-400 mb-1.5">Motion smoothness</div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(['Adaptive 120Hz', 'Standard 60Hz'] as const).map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => setRefreshRate(r)}
                                className={`py-1.5 px-2 rounded-xl text-[10px] font-semibold ${
                                  refreshRate === r ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-300'
                                }`}
                              >
                                {r}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-2xl bg-[#16181f] border border-white/10">
                          <div className="text-[10px] text-slate-400 mb-1.5">Screen resolution</div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(['QHD+', 'FHD+'] as const).map((res) => (
                              <button
                                key={res}
                                type="button"
                                onClick={() => setResolution(res)}
                                className={`py-1.5 px-2 rounded-xl text-[10px] font-semibold ${
                                  resolution === res ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-300'
                                }`}
                              >
                                {res}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {settingsSubPage === 'wallpaper' && (
                      <div className="grid grid-cols-2 gap-2">
                        {(['Lock screen', 'Home screen'] as const).map((screen) => (
                          <div key={screen} className="rounded-2xl overflow-hidden border border-white/20 bg-black">
                            <div
                              className="h-36 bg-cover bg-center flex items-center justify-center text-[10px] font-bold drop-shadow"
                              style={{ backgroundImage: `url('${S24_WALLPAPER_URL}')` }}
                            >
                              {screen === 'Lock screen' ? '09:41' : 'One UI'}
                            </div>
                            <div className="p-1.5 text-center text-[10px] text-slate-200">{screen}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {settingsSubPage === 'battery' && (
                      <div className="space-y-2 text-xs">
                        <div className="p-3 rounded-2xl bg-[#16181f] border border-white/10 text-center">
                          <div className="text-lg font-bold text-emerald-400">
                            {deviceOptimized ? '100% · Optimized' : '94% · Great'}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{product.battery}</div>
                          <button
                            type="button"
                            onClick={() => setDeviceOptimized(true)}
                            className="mt-2 px-3 py-1 rounded-full bg-blue-600 text-[10px] font-semibold"
                          >
                            {deviceOptimized ? 'Optimized!' : 'Optimize now'}
                          </button>
                        </div>
                        <div className="p-2.5 rounded-2xl bg-[#16181f] border border-white/10 flex justify-between">
                          <span className="text-slate-300">Storage</span>
                          <span className="text-sky-300 font-semibold">{product.storage} · 84% free</span>
                        </div>
                        <div className="p-2.5 rounded-2xl bg-[#16181f] border border-white/10 flex justify-between">
                          <span className="text-slate-300">Memory</span>
                          <span className="text-emerald-300 font-semibold">{product.ram}</span>
                        </div>
                      </div>
                    )}

                    {settingsSubPage === 'about' && (
                      <div className="space-y-1.5 text-[11px]">
                        {[
                          ['Product name', product.name],
                          ['Model name', product.id === 's24-ultra' ? 'SM-S928B/DS' : 'Flagship Edition'],
                          ['One UI version', '6.1 (Galaxy AI)'],
                          ['Android version', '14'],
                          ['Processor', product.processor],
                          ['Display', product.display],
                          ['Camera', product.cameraSpec],
                        ].map(([k, v]) => (
                          <div key={k} className="p-2 rounded-xl bg-[#16181f] border border-white/10">
                            <div className="text-[9px] text-slate-400">{k}</div>
                            <div className="text-white font-medium mt-0.5">{v}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="text-sm font-bold px-1 mb-1">Settings</div>
                    <div className="p-2.5 rounded-2xl bg-[#16181f] border border-white/10 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xs font-bold">
                        OS
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">beho Verified</div>
                        <div className="text-[9.5px] text-slate-400 truncate">{product.name}</div>
                      </div>
                    </div>

                    {[
                      { id: 'connections' as const, title: 'Connections', sub: 'Wi-Fi · Bluetooth · 5G', icon: Wifi, color: 'bg-blue-500' },
                      { id: 'display' as const, title: 'Display', sub: `${refreshRate} · ${resolution}`, icon: Sun, color: 'bg-emerald-500' },
                      { id: 'wallpaper' as const, title: 'Wallpaper and style', sub: 'S24 Ultra Active Theme', icon: Sparkles, color: 'bg-pink-500' },
                      { id: 'battery' as const, title: 'Device care', sub: `${product.storage} · ${product.ram}`, icon: ShieldCheck, color: 'bg-teal-500' },
                      { id: 'about' as const, title: 'About phone', sub: 'One UI 6.1 · Android 14', icon: Smartphone, color: 'bg-slate-600' },
                    ].map((row) => (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => setSettingsSubPage(row.id)}
                        className="w-full p-2.5 rounded-2xl bg-[#16181f] hover:bg-[#1e212b] border border-white/8 flex items-center gap-2.5 text-left"
                      >
                        <div className={`w-7 h-7 rounded-full ${row.color} flex items-center justify-center shrink-0`}>
                          <row.icon className="w-3.5 h-3.5 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold truncate">{row.title}</div>
                          <div className="text-[9.5px] text-slate-400 truncate">{row.sub}</div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}

            {/* 6 & 7. REALISTIC GOOGLE PLAY STORE, CHROME, FACEBOOK, WHATSAPP, INSTAGRAM, YOUTUBE, TIKTOK, SPOTIFY, FILES */}
            {(activeApp === 'chrome' ||
              activeApp === 'google' ||
              activeApp === 'playstore' ||
              activeApp === 'facebook' ||
              activeApp === 'whatsapp' ||
              activeApp === 'instagram' ||
              activeApp === 'youtube' ||
              activeApp === 'tiktok' ||
              activeApp === 'spotify' ||
              activeApp === 'files') && (
              <RealisticMobileAppView
                appId={(activeApp === 'google' ? 'chrome' : activeApp) as SocialOrStoreAppId}
                osStyle="oneui"
                product={product}
                compact={compact}
                onGoHome={() => onAppChange('home')}
                onLaunchApp={(target) => launchApp(target)}
              />
            )}

            {/* 8. SAMSUNG CALCULATOR */}
            {activeApp === 'calculator' && (
              <div className="flex-1 flex flex-col justify-between p-3">
                <div className="text-right py-2 px-1">
                  <div className="text-xs text-slate-400 font-mono-tech min-h-[16px] truncate">{calcExpr || '0'}</div>
                  <div className="text-2xl font-bold text-white font-mono-tech truncate mt-0.5">{calcResult}</div>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', 'DEL', '='].map(
                    (k) => {
                      const isOp = ['÷', '×', '-', '+'].includes(k);
                      const isEq = k === '=';
                      const isClear = k === 'C';
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => handleCalcPress(k)}
                          className={`py-2 rounded-full text-xs font-bold transition-transform active:scale-95 ${
                            isEq
                              ? 'bg-emerald-500 text-white'
                              : isClear
                              ? 'bg-white/12 text-rose-400'
                              : isOp
                              ? 'bg-white/12 text-emerald-400'
                              : 'bg-white/8 text-white hover:bg-white/15'
                          }`}
                        >
                          {k}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            {/* 9. SAMSUNG CLOCK */}
            {activeApp === 'clock' && (
              <div className="flex-1 flex flex-col justify-between p-3">
                <div className="grid grid-cols-2 gap-1 text-[10px] font-semibold mb-2">
                  {(['Stopwatch', 'Alarm'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setClockTab(tab)}
                      className={`py-1 rounded-full ${clockTab === tab ? 'bg-blue-600 text-white' : 'bg-white/10 text-slate-300'}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                {clockTab === 'Stopwatch' ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <div className="text-2xl font-mono-tech font-bold tabular-nums">
                      {String(Math.floor(swMs / 60000)).padStart(2, '0')}:
                      {String(Math.floor((swMs % 60000) / 1000)).padStart(2, '0')}.
                      {String(Math.floor((swMs % 1000) / 100))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSwRunning(false);
                          setSwMs(0);
                        }}
                        className="px-3 py-1.5 rounded-full bg-white/12 text-xs font-semibold"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setSwRunning((r) => !r)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                          swRunning ? 'bg-rose-600' : 'bg-blue-600'
                        }`}
                      >
                        {swRunning ? 'Stop' : 'Start'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 space-y-2">
                    {alarms.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setAlarms((prev) => prev.map((x) => (x.id === a.id ? { ...x, on: !x.on } : x)))
                        }
                        className="w-full p-2.5 rounded-2xl bg-white/6 border border-white/10 flex items-center justify-between text-left"
                      >
                        <div>
                          <div className="text-base font-bold tabular-nums">{a.time}</div>
                          <div className="text-[9.5px] text-slate-400">{a.label}</div>
                        </div>
                        <span
                          className={`w-8 h-4 rounded-full p-0.5 flex ${
                            a.on ? 'bg-blue-500 justify-end' : 'bg-slate-700 justify-start'
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full bg-white" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 10. SAMSUNG NOTES */}
            {activeApp === 'notes' && (
              <div className="flex-1 flex flex-col p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-300">Samsung Notes · S Pen</span>
                  <span className="text-[9px] text-slate-400">Saved</span>
                </div>
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="flex-1 w-full rounded-2xl bg-[#16181f] border border-white/10 p-2.5 text-[11px] text-slate-100 leading-relaxed focus:outline-none resize-none"
                />
              </div>
            )}

            {/* 11. SAMSUNG CALENDAR */}
            {activeApp === 'calendar' && (
              <div className="flex-1 flex flex-col justify-between p-3">
                <div>
                  <div className="text-xs font-bold mb-2">December 2026</div>
                  <div className="grid grid-cols-7 gap-1 text-center text-[9px] text-slate-400 mb-1">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                      <span key={i}>{d}</span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
                    {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedCalDay(day)}
                        className={`py-1 rounded-full ${
                          selectedCalDay === day
                            ? 'bg-emerald-500 text-white font-bold'
                            : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-[10px]">
                  Dec {selectedCalDay}: {selectedCalDay === 5 ? 'beho S24 Ultra Inspection' : 'No events scheduled'}
                </div>
              </div>
            )}
          </div>
        )}

        {/* GOOGLE FOLDER POPUP */}
        {googleFolderOpen && (
          <div className="absolute inset-0 z-30 bg-black/65 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-[230px] rounded-3xl bg-slate-900/95 border border-white/20 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-white">Google</span>
                <button type="button" onClick={() => setGoogleFolderOpen(false)}>
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { id: 'chrome' as const, label: 'Chrome', icon: Globe, color: 'bg-blue-600' },
                  { id: 'playstore' as const, label: 'Play Store', icon: Play, color: 'bg-emerald-600' },
                  { id: 'messages' as const, label: 'Gmail', icon: Mail, color: 'bg-rose-600' },
                ].map((g) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => launchApp(g.id)}
                    className="flex flex-col items-center gap-1"
                  >
                    <div className={`w-10 h-10 rounded-2xl ${g.color} flex items-center justify-center`}>
                      <g.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-[9.5px] text-white">{g.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SAMSUNG ONE UI 6.1 APP DRAWER (SWIPE UP FROM HOME, SWIPE DOWN TO CLOSE) */}
        <AnimatePresence>
          {appDrawerOpen && (
            <motion.div
              initial={{ opacity: 0, y: 70 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 70 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onPointerDown={(e) => {
                panelStartY.current = e.clientY;
              }}
              onPointerUp={(e) => {
                if (panelStartY.current !== null && e.clientY - panelStartY.current > 42) {
                  triggerDetentTick();
                  setAppDrawerOpen(false);
                }
                panelStartY.current = null;
              }}
              className="absolute inset-0 z-30 bg-slate-950/88 backdrop-blur-2xl p-3 flex flex-col"
            >
              {/* One UI Finder Search Pill */}
              <div className="flex items-center gap-2 bg-white/12 border border-white/15 rounded-full px-3 py-1.5 mb-3 shrink-0">
                <Search className="w-3.5 h-3.5 text-white/60 shrink-0" />
                <input
                  type="text"
                  value={drawerSearch}
                  onChange={(e) => setDrawerSearch(e.target.value)}
                  placeholder="Search apps"
                  className="flex-1 bg-transparent text-[11px] text-white placeholder:text-white/50 outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setDrawerSearch('');
                    setAppDrawerOpen(false);
                  }}
                  aria-label="Close app drawer"
                >
                  <X className="w-3.5 h-3.5 text-slate-300" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar">
                <div className="grid grid-cols-4 gap-x-2 gap-y-3 text-center pb-3">
                  {(
                    [
                      { id: 'facebook', label: 'Facebook' },
                      { id: 'whatsapp', label: 'WhatsApp' },
                      { id: 'instagram', label: 'Instagram' },
                      { id: 'youtube', label: 'YouTube' },
                      { id: 'tiktok', label: 'TikTok' },
                      { id: 'spotify', label: 'Spotify' },
                      { id: 'playstore', label: 'Play Store' },
                      { id: 'chrome', label: 'Chrome' },
                      { id: 'gallery', label: 'Gallery' },
                      { id: 'camera', label: 'Camera' },
                      { id: 'phone', label: 'Phone' },
                      { id: 'messages', label: 'Messages' },
                      { id: 'files', label: 'My Files' },
                      { id: 'settings', label: 'Settings' },
                      { id: 'calculator', label: 'Calculator' },
                      { id: 'clock', label: 'Clock' },
                      { id: 'notes', label: 'Notes' },
                      { id: 'calendar', label: 'Calendar' },
                    ] as Array<{ id: AndroidAppId; label: string }>
                  )
                    .filter((item) => !drawerSearch.trim() || item.label.toLowerCase().includes(drawerSearch.toLowerCase()))
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setDrawerSearch('');
                          launchApp(item.id);
                        }}
                        className="flex flex-col items-center gap-1 group"
                      >
                        <OneUIIcon id={item.id} sizeClass={compact ? 'w-9 h-9' : 'w-11 h-11'} />
                        <span className="text-[9px] text-white/95 font-medium truncate w-full">{item.label}</span>
                      </button>
                    ))}
                </div>
              </div>
              <div className="pt-1 flex justify-center shrink-0">
                <button
                  type="button"
                  onClick={() => setAppDrawerOpen(false)}
                  className="text-[8.5px] text-white/50 hover:text-white/80"
                >
                  Swipe down to return to Home
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ONE UI 6.1 QUICK PANEL & NOTIFICATION SHADE (SWIPE DOWN FROM TOP, SWIPE UP TO CLOSE) */}
        <AnimatePresence>
          {quickSettingsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -70 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -70 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onPointerDown={(e) => {
                panelStartY.current = e.clientY;
              }}
              onPointerUp={(e) => {
                if (panelStartY.current !== null && e.clientY - panelStartY.current < -38) {
                  triggerDetentTick();
                  setQuickSettingsOpen(false);
                }
                panelStartY.current = null;
              }}
              className="absolute inset-0 z-30 bg-[#0B0E14]/94 backdrop-blur-2xl p-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5 overflow-y-auto no-scrollbar">
                {/* One UI 6.1 Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[12px] font-bold text-white leading-tight">09:41 · Fri, Dec 5</div>
                    <div className="text-[8.5px] text-white/55">One UI 6.1 Quick Panel</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setQuickSettingsOpen(false);
                        setIsLocked(true);
                      }}
                      title="Lock screen"
                      className="p-1.5 rounded-full bg-white/10 hover:bg-white/20"
                    >
                      <Lock className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => launchApp('settings')}
                      title="Open Settings"
                      className="p-1.5 rounded-full bg-white/10 hover:bg-white/20"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Authentic One UI 6.1 Top Dual Large Pills: Wi-Fi & Bluetooth */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick();
                      setWifiOn((v) => !v);
                    }}
                    className={`px-3 py-2.5 rounded-2xl flex items-center gap-2 text-left transition-colors ${
                      wifiOn ? 'bg-[#3B82F6] text-white' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    <Wifi className="w-4 h-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold leading-tight">Wi-Fi</div>
                      <div className="text-[8px] opacity-80 truncate">{wifiOn ? 'OptiTech 5G' : 'Off'}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerDetentTick();
                      setBtOn((v) => !v);
                    }}
                    className={`px-3 py-2.5 rounded-2xl flex items-center gap-2 text-left transition-colors ${
                      btOn ? 'bg-[#3B82F6] text-white' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    <Bluetooth className="w-4 h-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold leading-tight">Bluetooth</div>
                      <div className="text-[8px] opacity-80 truncate">{btOn ? 'Galaxy Buds' : 'Off'}</div>
                    </div>
                  </button>
                </div>

                {/* One UI 6.1 Circular Quick Toggles Card */}
                <div className="p-2.5 rounded-2xl bg-white/7 border border-white/10 grid grid-cols-4 gap-2 text-[8.5px]">
                  {[
                    { label: '5G Data', on: data5gOn, icon: Signal, toggle: () => setData5gOn((v) => !v) },
                    { label: 'Torch', on: flashlightOn, icon: Flashlight, toggle: () => setFlashlightOn((v) => !v) },
                    { label: 'Dark mode', on: darkMode, icon: Moon, toggle: () => setDarkMode((v) => !v) },
                    { label: '120Hz', on: refreshRate === 'Adaptive 120Hz', icon: SlidersHorizontal, toggle: () => setRefreshRate((r) => (r === 'Adaptive 120Hz' ? 'Standard 60Hz' : 'Adaptive 120Hz')) },
                  ].map((tile) => (
                    <button
                      key={tile.label}
                      type="button"
                      onClick={() => {
                        triggerDetentTick();
                        tile.toggle();
                      }}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                          tile.on ? 'bg-[#3B82F6] text-white' : 'bg-white/12 text-slate-300'
                        }`}
                      >
                        <tile.icon className="w-4 h-4" />
                      </span>
                      <span className="truncate w-full text-center text-white/85">{tile.label}</span>
                    </button>
                  ))}
                </div>

                {/* One UI Brightness Slider */}
                <div className="px-3 py-2.5 rounded-2xl bg-white/7 border border-white/10 flex items-center gap-2.5">
                  <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <input
                    type="range"
                    min={55}
                    max={105}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    aria-label="Screen brightness"
                    className="w-full accent-[#3B82F6] h-1"
                  />
                </div>

                {/* Notification Center List */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[9.5px] font-bold text-white/70">Notifications</span>
                    {oneUiNotifications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setOneUiNotifications([])}
                        className="text-[9px] text-sky-400 font-semibold hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {oneUiNotifications.length === 0 ? (
                    <div className="p-3 rounded-2xl bg-white/5 text-center text-[9.5px] text-white/45">
                      No notifications
                    </div>
                  ) : (
                    oneUiNotifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => launchApp(n.launch)}
                        className="w-full text-left p-2.5 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 transition-colors"
                      >
                        <div className="flex items-center justify-between text-[8.5px]">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${n.accent}`} />
                            {n.app}
                          </span>
                          <span className="text-white/45">{n.time}</span>
                        </div>
                        <div className="text-[9.5px] font-semibold text-white/95 mt-0.5 truncate">{n.title}</div>
                        <div className="text-[8.5px] text-slate-300 truncate">{n.body}</div>
                      </button>
                    ))
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setQuickSettingsOpen(false)}
                className="w-12 h-1 rounded-full bg-white/45 mx-auto mt-2 shrink-0"
                aria-label="Close Quick Settings"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* SAMSUNG RECENT APPS SWITCHER (triggered by bottom ||| button) */}
        {recentAppsOpen && (
          <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-md p-3 flex flex-col justify-between">
            <div className="text-[11px] font-semibold text-white/90 text-center">Recent apps</div>
            {openHistory.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                No recently used apps
              </div>
            ) : (
              <div className="flex-1 flex items-center gap-2.5 overflow-x-auto no-scrollbar px-2 py-2">
                {openHistory.map((appId) => (
                  <div
                    key={appId}
                    className="w-28 h-40 shrink-0 rounded-2xl bg-slate-900 border border-white/20 flex flex-col overflow-hidden shadow-xl"
                  >
                    <div className="px-2 py-1.5 bg-white/5 flex items-center justify-between">
                      <span className="text-[9.5px] font-semibold capitalize truncate">{appId}</span>
                      <button
                        type="button"
                        onClick={() => setOpenHistory((prev) => prev.filter((x) => x !== appId))}
                        className="text-slate-400 hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => launchApp(appId)}
                      className="flex-1 flex flex-col items-center justify-center gap-1.5 hover:bg-white/5"
                    >
                      <OneUIIcon id={appId} sizeClass="w-9 h-9" />
                      <span className="text-[9px] text-slate-300">Tap to open</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setOpenHistory([]);
                setRecentAppsOpen(false);
                onAppChange('home');
              }}
              className="mx-auto px-4 py-1 rounded-full bg-white/18 hover:bg-white/25 text-[10px] font-semibold text-white"
            >
              Close all
            </button>
          </div>
        )}
      </div>

      {/* ---------------- PERSISTENT SAMSUNG 3-BUTTON NAVIGATION BAR ---------------- */}
      <div
        className={`relative z-30 flex items-center justify-around ${
          compact ? 'py-1.5 px-4' : 'py-2.5 px-8'
        } bg-black/55 backdrop-blur-md border-t border-white/10 shrink-0`}
      >
        {/* Recents ||| */}
        <button
          type="button"
          onClick={handleRecentsBtn}
          title="Recents"
          aria-label="Recent apps"
          className="px-3 py-1 rounded-full hover:bg-white/12 active:scale-90 transition-all flex items-center justify-center"
        >
          <span className="flex items-center gap-[2.5px]">
            <span className={`${compact ? 'w-[1.5px] h-2.5' : 'w-[2px] h-3.5'} rounded-full bg-white/90`} />
            <span className={`${compact ? 'w-[1.5px] h-2.5' : 'w-[2px] h-3.5'} rounded-full bg-white/90`} />
            <span className={`${compact ? 'w-[1.5px] h-2.5' : 'w-[2px] h-3.5'} rounded-full bg-white/90`} />
          </span>
        </button>

        {/* Home Rounded Square */}
        <button
          type="button"
          onClick={handleHomeBtn}
          title="Home"
          aria-label="Home"
          className="px-4 py-1 rounded-full hover:bg-white/12 active:scale-90 transition-all flex items-center justify-center"
        >
          <span
            className={`${
              compact ? 'w-3 h-3 rounded-[4px]' : 'w-3.5 h-3.5 rounded-[5px]'
            } border-[1.7px] border-white/95`}
          />
        </button>

        {/* Back < */}
        <button
          type="button"
          onClick={handleBackBtn}
          title="Back"
          aria-label="Back"
          className="px-3 py-1 rounded-full hover:bg-white/12 active:scale-90 transition-all flex items-center justify-center"
        >
          <ChevronLeft className={compact ? 'w-3.5 h-3.5 text-white/95' : 'w-4 h-4 text-white/95'} />
        </button>
      </div>
    </div>
  );
};
