import React, { useState, useRef } from 'react';
import {
  Search, Wifi, Bluetooth, Volume2, BatteryCharging, Sun, Moon, Plane,
  Settings, FolderOpen, Camera, Globe, ShoppingBag, ChevronLeft, ChevronRight,
  RotateCw, Lock, Star, Plus, Minus, Square, X, HardDrive, FileText, Image,
  Download, Check, Play, ThumbsUp, MessageCircle, Share2, ShieldCheck,
  Monitor, Cpu, Power, Bell, Sparkles, Home, Layers, Grid, User, Sliders,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PhoneProduct } from '../data/catalog';
import { AndroidAppId } from './OneUIPhoneOS';
import { triggerDetentTick, triggerPageSwitchFeedback } from '../utils/tactileFeedback';

interface RealisticWindowsOSProps {
  product: PhoneProduct;
  activeApp: AndroidAppId;
  onAppChange: (app: AndroidAppId) => void;
  compact?: boolean;
  overrideOverlay?: React.ReactNode;
}

type EdgePage = 'newtab' | 'facebook' | 'youtube' | 'optitech';

interface StoreAppItem {
  id: string;
  name: string;
  publisher: string;
  rating: string;
  category: string;
  color: string;
  letter: string;
  launchApp?: AndroidAppId;
}

const MS_STORE_APPS: StoreAppItem[] = [
  { id: 'whatsapp', name: 'WhatsApp', publisher: 'WhatsApp Inc.', rating: '4.6', category: 'Social', color: '#25D366', letter: 'W', launchApp: 'whatsapp' },
  { id: 'facebook', name: 'Facebook', publisher: 'Meta Platforms, Inc.', rating: '4.4', category: 'Social', color: '#1877F2', letter: 'f', launchApp: 'facebook' },
  { id: 'spotify', name: 'Spotify Music', publisher: 'Spotify AB', rating: '4.7', category: 'Music', color: '#1DB954', letter: 'S', launchApp: 'spotify' },
  { id: 'vscode', name: 'Visual Studio Code', publisher: 'Microsoft Corporation', rating: '4.9', category: 'Developer', color: '#007ACC', letter: '</>' },
  { id: 'instagram', name: 'Instagram', publisher: 'Instagram', rating: '4.5', category: 'Photo & Video', color: '#E1306C', letter: 'IG', launchApp: 'instagram' },
  { id: 'netflix', name: 'Netflix', publisher: 'Netflix, Inc.', rating: '4.6', category: 'Entertainment', color: '#E50914', letter: 'N' },
];

// Authentic Windows 11 Edge SVG Icon
function EdgeLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <defs>
        <linearGradient id="edgeBlue" x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#35C1F1" />
          <stop offset="0.55" stopColor="#0078D4" />
          <stop offset="1" stopColor="#0C59A4" />
        </linearGradient>
        <linearGradient id="edgeTeal" x1="4" y1="16" x2="24" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#42E8B5" />
          <stop offset="1" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="12" fill="url(#edgeBlue)" />
      <path d="M5 17C5 10.5 10.5 6 17 6C21.5 6 25 9.2 25 13C25 16.5 22 18.5 18.5 18.5C15.5 18.5 14 16.8 14 14.8C14 13.5 14.9 12.4 16.2 12.1C13.8 11.4 10.5 13 10.5 16.5C10.5 20.5 14 23 18.5 23C21 23 23.2 22 24.5 20.4C22.4 23.8 18.5 26 14 26C8.5 26 5 22 5 17Z" fill="url(#edgeTeal)" />
      <circle cx="15" cy="15" r="3.4" fill="#0B1F3A" fillOpacity="0.35" />
    </svg>
  );
}

// Authentic Windows 11 Folder SVG Icon
function ExplorerLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <path d="M3 7.5C3 6.1 4.1 5 5.5 5H11.2L13.5 7.5H22.5C23.9 7.5 25 8.6 25 10V21C25 22.4 23.9 23.5 22.5 23.5H5.5C4.1 23.5 3 22.4 3 21V7.5Z" fill="#EAB308" />
      <rect x="3" y="9.5" width="22" height="14" rx="2.5" fill="#FACC15" />
      <rect x="9.5" y="19.5" width="9" height="2" rx="1" fill="#0284C7" />
    </svg>
  );
}

// Authentic Windows 11 Store SVG Icon
function StoreLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <path d="M9.5 8.5V6.8C9.5 5.3 10.7 4 12.3 4H15.7C17.3 4 18.5 5.3 18.5 6.8V8.5" stroke="#94A3B8" strokeWidth="2.1" strokeLinecap="round" />
      <rect x="4" y="8" width="20" height="16.5" rx="3" fill="#F1F5F9" />
      <rect x="9.5" y="12.2" width="3.8" height="3.8" rx="0.6" fill="#F25022" />
      <rect x="14.5" y="12.2" width="3.8" height="3.8" rx="0.6" fill="#7FBA00" />
      <rect x="9.5" y="17.2" width="3.8" height="3.8" rx="0.6" fill="#00A4EF" />
      <rect x="14.5" y="17.2" width="3.8" height="3.8" rx="0.6" fill="#FFB900" />
    </svg>
  );
}

export function RealisticWindowsOS({
  product,
  activeApp,
  onAppChange,
  compact = false,
  overrideOverlay,
}: RealisticWindowsOSProps) {
  const [isLocked, setIsLocked] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [startSearch, setStartSearch] = useState('');

  // Quick Settings states
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [nightLight, setNightLight] = useState(false);
  const [batterySaver, setBatterySaver] = useState(false);
  const [airplane, setAirplane] = useState(false);
  const [brightness, setBrightness] = useState(84);
  const [volume, setVolume] = useState(68);
  const [notifications, setNotifications] = useState([
    { id: '1', app: 'Windows Security', title: 'Device hardware verified', body: `${product.name} passed all 38 diagnostic checks.`, time: 'Just now' },
    { id: '2', app: 'Microsoft Store', title: 'Apps are up to date', body: 'Microsoft Edge, WhatsApp, and Photos are ready.', time: '14m ago' },
  ]);

  // Microsoft Edge state
  const [edgePage, setEdgePage] = useState<EdgePage>('newtab');
  const [edgeUrl, setEdgeUrl] = useState('https://www.bing.com/?cc=ug');
  const [edgeQuery, setEdgeQuery] = useState('');
  const [fbLikes, setFbLikes] = useState<Record<string, boolean>>({ p1: false, p2: true });
  const [ytSubscribed, setYtSubscribed] = useState(false);
  const [activeYtTitle, setActiveYtTitle] = useState(`${product.name} — Real-World 4K Speed & Battery Test`);

  // Microsoft Store state
  const [storeTab, setStoreTab] = useState<'home' | 'apps' | 'library'>('home');
  const [storeSearch, setStoreSearch] = useState('');
  const [storeStates, setStoreStates] = useState<Record<string, 'get' | 'installing' | 'open'>>({
    whatsapp: 'open',
    facebook: 'open',
    vscode: 'get',
    spotify: 'get',
    instagram: 'get',
    netflix: 'get',
  });

  // File Explorer state
  const [explorerSection, setExplorerSection] = useState<'This PC' | 'Desktop' | 'Downloads' | 'Documents'>('This PC');

  // Settings state
  const [settingsSection, setSettingsSection] = useState<'System' | 'Bluetooth' | 'Network' | 'Update'>('System');

  // Webcam state
  const [camFlash, setCamFlash] = useState(false);
  const [camShots, setCamShots] = useState(3);

  // Lock screen swipe drag
  const lockStartY = useRef<number | null>(null);
  const [lockDragY, setLockDragY] = useState(0);

  const closeAllPopups = () => {
    setStartMenuOpen(false);
    setQuickSettingsOpen(false);
    setNotifOpen(false);
  };

  const openEdgeTo = (page: EdgePage) => {
    closeAllPopups();
    setEdgePage(page);
    if (page === 'newtab') setEdgeUrl('edge://newtab');
    if (page === 'facebook') setEdgeUrl('https://www.facebook.com/');
    if (page === 'youtube') setEdgeUrl('https://www.youtube.com/');
    if (page === 'optitech') setEdgeUrl('https://optitech.ug/showroom/verified');
    onAppChange('chrome');
  };

  const openWindow = (app: AndroidAppId) => {
    closeAllPopups();
    triggerDetentTick();
    if (app === 'facebook') {
      openEdgeTo('facebook');
      return;
    }
    if (app === 'youtube') {
      openEdgeTo('youtube');
      return;
    }
    onAppChange(app);
  };

  const handleInstallStoreApp = (id: string) => {
    if (storeStates[id] === 'open') {
      const target = MS_STORE_APPS.find((a) => a.id === id);
      if (target?.launchApp) openWindow(target.launchApp);
      return;
    }
    setStoreStates((prev) => ({ ...prev, [id]: 'installing' }));
    setTimeout(() => {
      setStoreStates((prev) => ({ ...prev, [id]: 'open' }));
    }, 1100);
  };

  const isEdgeOpen = activeApp === 'chrome' || activeApp === 'facebook' || activeApp === 'youtube' || activeApp === 'whatsapp';
  const isStoreOpen = activeApp === 'playstore';
  const isExplorerOpen = activeApp === 'files' || activeApp === 'gallery';
  const isSettingsOpen = activeApp === 'settings';
  const isCameraOpen = activeApp === 'camera';
  const hasOpenWindow = isEdgeOpen || isStoreOpen || isExplorerOpen || isSettingsOpen || isCameraOpen;

  const filteredStoreApps = MS_STORE_APPS.filter(
    (a) => !storeSearch.trim() || a.name.toLowerCase().includes(storeSearch.toLowerCase()) || a.category.toLowerCase().includes(storeSearch.toLowerCase()),
  );

  // Determine active Edge tab label
  const activeTabTitle =
    edgePage === 'facebook' ? 'Facebook' :
    edgePage === 'youtube' ? 'YouTube' :
    edgePage === 'optitech' ? `OptiTech — ${product.name}` :
    'New tab';

  return (
    <div
      className="relative w-full h-full flex flex-col select-none overflow-hidden text-white font-sans"
      style={{
        background: 'radial-gradient(circle at 52% 46%, #1D68C4 0%, #0E3572 48%, #071631 100%)',
        filter: nightLight ? 'sepia(0.18) saturate(0.95)' : undefined,
      }}
      onClick={() => {
        if (startMenuOpen || quickSettingsOpen || notifOpen) closeAllPopups();
      }}
    >
      {/* Authentic Windows 11 Bloom Silk Ribbon Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[78%] h-[70%] rounded-[48%] opacity-80"
          style={{
            background: 'radial-gradient(ellipse at 40% 35%, #60A5FA 0%, #2563EB 45%, #1E3A8A 80%, transparent 100%)',
            filter: 'blur(26px)',
            transform: 'translate(-50%, -50%) rotate(-14deg)',
          }}
        />
        <div
          className="absolute left-[54%] top-[52%] -translate-x-1/2 -translate-y-1/2 w-[56%] h-[50%] rounded-[44%] opacity-75"
          style={{
            background: 'radial-gradient(ellipse at 60% 40%, #93C5FD 0%, #3B82F6 42%, #1D4ED8 82%, transparent 100%)',
            filter: 'blur(18px)',
            transform: 'translate(-50%, -50%) rotate(22deg)',
          }}
        />
      </div>

      {/* Brightness dimmer overlay */}
      <div
        className="absolute inset-0 bg-black pointer-events-none z-[1]"
        style={{ opacity: Math.max(0, (100 - brightness) * 0.0055) }}
      />

      {/* Desktop Canvas Area */}
      <div className="relative flex-1 min-h-0 z-10 p-2.5 overflow-hidden">
        {/* Desktop Shortcut Icons Grid (Left Column) */}
        <div className="grid grid-cols-1 gap-2 w-[66px]">
          {[
            { label: 'This PC', icon: <Monitor className="w-5 h-5 text-sky-300" />, action: () => openWindow('files') },
            { label: 'Microsoft Edge', icon: <EdgeLogo size={22} />, action: () => openEdgeTo('newtab') },
            { label: 'Microsoft Store', icon: <StoreLogo size={22} />, action: () => openWindow('playstore') },
            { label: 'File Explorer', icon: <ExplorerLogo size={22} />, action: () => openWindow('files') },
            { label: 'Facebook', icon: <span className="w-5 h-5 rounded-md bg-[#1877F2] text-white font-black text-[12px] flex items-center justify-center">f</span>, action: () => openEdgeTo('facebook') },
            { label: 'Settings', icon: <Settings className="w-5 h-5 text-slate-200" />, action: () => openWindow('settings') },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                item.action();
              }}
              className="flex flex-col items-center gap-0.5 p-1 rounded-md hover:bg-white/15 active:bg-white/25 transition-colors"
            >
              <div className="w-7 h-7 flex items-center justify-center drop-shadow">{item.icon}</div>
              <span className="text-[8.5px] font-medium text-white text-center leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] line-clamp-2">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Floating Hardware Spec Desktop Widget (Right side when desktop visible) */}
        {!hasOpenWindow && !compact && (
          <div className="absolute top-3 right-3 w-[190px] rounded-xl bg-slate-950/48 backdrop-blur-xl border border-white/15 p-3 shadow-2xl">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[8px] font-bold uppercase tracking-wider text-sky-300">Windows 11 Pro</span>
              <span className="text-[8px] font-semibold text-emerald-300">{product.condition}</span>
            </div>
            <p className="text-[11px] font-bold text-white leading-snug">{product.name}</p>
            <p className="text-[9px] text-white/70 mt-0.5">{product.processor}</p>
            <div className="grid grid-cols-2 gap-1.5 mt-2.5 pt-2 border-t border-white/10 text-[8.5px]">
              <div>
                <p className="text-white/50">RAM</p>
                <p className="font-semibold text-white">{product.ram}</p>
              </div>
              <div>
                <p className="text-white/50">Storage</p>
                <p className="font-semibold text-white">{product.storage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openEdgeTo('newtab');
              }}
              className="mt-2.5 w-full py-1.5 rounded-lg bg-[#0078D4] hover:bg-[#106EBE] text-[9.5px] font-semibold text-white transition-colors flex items-center justify-center gap-1.5"
            >
              <EdgeLogo size={13} /> Open Microsoft Edge
            </button>
          </div>
        )}

        {/* ==================== MICROSOFT EDGE REALISTIC WINDOW ==================== */}
        {isEdgeOpen && (
          <div
            className="absolute inset-1.5 rounded-xl bg-[#F3F4F6] text-slate-900 shadow-2xl border border-white/40 flex flex-col overflow-hidden z-20"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Edge Tab Bar */}
            <div className="flex items-center justify-between px-2 pt-1.5 bg-[#DEE5EE] border-b border-slate-300/80 shrink-0">
              <div className="flex items-center gap-1 min-w-0">
                <div className="w-5 h-5 flex items-center justify-center mr-0.5">
                  <EdgeLogo size={14} />
                </div>
                <button
                  type="button"
                  onClick={() => openEdgeTo('newtab')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-t-lg text-[9.5px] font-semibold max-w-[125px] truncate transition-colors ${
                    edgePage === 'newtab' ? 'bg-[#F9FAFB] text-slate-900 shadow-sm' : 'text-slate-600 hover:bg-white/50'
                  }`}
                >
                  <Globe className="w-2.5 h-2.5 text-[#0078D4] shrink-0" />
                  <span className="truncate">New tab</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEdgeTo('facebook')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-t-lg text-[9.5px] font-semibold max-w-[115px] truncate transition-colors ${
                    edgePage === 'facebook' ? 'bg-[#F9FAFB] text-slate-900 shadow-sm' : 'text-slate-600 hover:bg-white/50'
                  }`}
                >
                  <span className="w-3 h-3 rounded-sm bg-[#1877F2] text-white text-[8px] font-black flex items-center justify-center shrink-0">f</span>
                  <span className="truncate">Facebook</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEdgeTo('youtube')}
                  className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-t-lg text-[9.5px] font-semibold max-w-[110px] truncate transition-colors ${
                    edgePage === 'youtube' ? 'bg-[#F9FAFB] text-slate-900 shadow-sm' : 'text-slate-600 hover:bg-white/50'
                  }`}
                >
                  <Play className="w-2.5 h-2.5 text-red-600 fill-red-600 shrink-0" />
                  <span className="truncate">YouTube</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEdgeTo('optitech')}
                  className={`flex items-center gap-1 px-2 py-1 rounded-t-lg text-[9px] font-semibold transition-colors ${
                    edgePage === 'optitech' ? 'bg-[#F9FAFB] text-slate-900 shadow-sm' : 'text-slate-600 hover:bg-white/50'
                  }`}
                  title="OptiTech Diagnostics"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <div className="flex items-center gap-0.5 pb-1">
                <button type="button" onClick={() => onAppChange('home')} className="p-1 rounded hover:bg-slate-300/70 text-slate-700" aria-label="Minimize">
                  <Minus className="w-3 h-3" />
                </button>
                <button type="button" className="p-1 rounded hover:bg-slate-300/70 text-slate-700" aria-label="Maximize">
                  <Square className="w-2.5 h-2.5" />
                </button>
                <button type="button" onClick={() => onAppChange('home')} className="p-1 rounded hover:bg-red-500 hover:text-white text-slate-700 transition-colors" aria-label="Close">
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Edge Address & Navigation Bar */}
            <div className="flex items-center gap-1.5 px-2 py-1.5 bg-[#F9FAFB] border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-0.5 text-slate-500">
                <button type="button" onClick={() => openEdgeTo('newtab')} className="p-1 rounded hover:bg-slate-200">
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="p-1 rounded hover:bg-slate-200 opacity-50">
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => triggerDetentTick()} className="p-1 rounded hover:bg-slate-200">
                  <RotateCw className="w-3 h-3" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = edgeUrl.toLowerCase();
                  if (q.includes('face')) openEdgeTo('facebook');
                  else if (q.includes('you')) openEdgeTo('youtube');
                  else if (q.includes('opti') || q.includes('spec')) openEdgeTo('optitech');
                  else openEdgeTo('newtab');
                }}
                className="flex-1 flex items-center gap-1.5 bg-white border border-slate-300/90 focus-within:border-[#0078D4] rounded-full px-2.5 py-0.5 shadow-inner"
              >
                <Lock className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                <input
                  value={edgeUrl}
                  onChange={(e) => setEdgeUrl(e.target.value)}
                  className="flex-1 bg-transparent text-[10px] text-slate-800 outline-none min-w-0"
                  aria-label="Address bar"
                />
                <Star className="w-3 h-3 text-slate-400 shrink-0" />
              </form>
              <div className="w-5 h-5 rounded-full bg-[#0078D4] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                O
              </div>
            </div>

            {/* Edge Favorites Strip */}
            <div className="flex items-center gap-2 px-2.5 py-1 bg-[#F9FAFB] border-b border-slate-200 text-[9px] text-slate-600 overflow-x-auto no-scrollbar shrink-0">
              <button type="button" onClick={() => openEdgeTo('newtab')} className="hover:text-[#0078D4] font-medium shrink-0">Bing Start</button>
              <button type="button" onClick={() => openEdgeTo('facebook')} className="hover:text-[#1877F2] font-medium shrink-0">Facebook</button>
              <button type="button" onClick={() => openEdgeTo('youtube')} className="hover:text-red-600 font-medium shrink-0">YouTube</button>
              <button type="button" onClick={() => openEdgeTo('optitech')} className="hover:text-emerald-700 font-medium shrink-0">OptiTech Diagnostics</button>
              <button type="button" onClick={() => openWindow('playstore')} className="hover:text-[#0078D4] font-medium shrink-0">Microsoft Store</button>
            </div>

            {/* Edge Page Viewport */}
            <div className="flex-1 overflow-y-auto bg-white">
              {edgePage === 'newtab' && (
                <div
                  className="min-h-full p-4 flex flex-col items-center"
                  style={{
                    background: 'linear-gradient(180deg, #0F294A 0%, #1E4E8C 42%, #F1F5F9 42%, #F1F5F9 100%)',
                  }}
                >
                  <div className="w-full flex items-center justify-between text-white/90 text-[9px] mb-3">
                    <span className="font-bold tracking-tight flex items-center gap-1">
                      <EdgeLogo size={13} /> Microsoft Start
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm">Kampala 26°C · Sunny</span>
                  </div>

                  {/* Authentic Bing Search Bar */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const q = edgeQuery.toLowerCase();
                      if (q.includes('face')) openEdgeTo('facebook');
                      else if (q.includes('you')) openEdgeTo('youtube');
                      else openEdgeTo('optitech');
                    }}
                    className="w-full max-w-[340px] flex items-center gap-2 bg-white rounded-full px-3.5 py-2 shadow-lg"
                  >
                    <Search className="w-3.5 h-3.5 text-[#0078D4] shrink-0" />
                    <input
                      value={edgeQuery}
                      onChange={(e) => setEdgeQuery(e.target.value)}
                      placeholder="Search the web with Bing..."
                      className="flex-1 text-[10.5px] text-slate-800 outline-none bg-transparent"
                    />
                    <span className="text-[8.5px] font-bold text-[#0078D4] bg-sky-50 px-2 py-0.5 rounded-full">Search</span>
                  </form>

                  {/* Quick Link Tiles */}
                  <div className="grid grid-cols-5 gap-2.5 mt-4 w-full max-w-[340px]">
                    {[
                      { name: 'Facebook', badge: 'f', bg: '#1877F2', action: () => openEdgeTo('facebook') },
                      { name: 'YouTube', badge: '▶', bg: '#FF0000', action: () => openEdgeTo('youtube') },
                      { name: 'OptiTech', badge: 'OT', bg: '#0F172A', action: () => openEdgeTo('optitech') },
                      { name: 'MS Store', badge: 'MS', bg: '#0078D4', action: () => openWindow('playstore') },
                      { name: 'Files', badge: 'PC', bg: '#CA8A04', action: () => openWindow('files') },
                    ].map((tile) => (
                      <button
                        key={tile.name}
                        type="button"
                        onClick={tile.action}
                        className="flex flex-col items-center gap-1 group"
                      >
                        <div
                          className="w-9 h-9 rounded-xl text-white font-black text-[11px] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: tile.bg }}
                        >
                          {tile.badge}
                        </div>
                        <span className="text-[8.5px] font-semibold text-slate-700 truncate max-w-full">{tile.name}</span>
                      </button>
                    ))}
                  </div>

                  {/* MSN News Feed Cards */}
                  <div className="w-full max-w-[380px] grid grid-cols-2 gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => openEdgeTo('optitech')}
                      className="text-left p-2.5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-sky-400 transition-colors"
                    >
                      <span className="text-[8px] font-bold uppercase text-[#0078D4]">Hardware Bench</span>
                      <p className="text-[10px] font-bold text-slate-900 mt-0.5 leading-snug">
                        {product.name} Verified Grade & Battery Report
                      </p>
                      <p className="text-[8.5px] text-slate-500 mt-1">{product.ram} · {product.storage}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdgeTo('youtube')}
                      className="text-left p-2.5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-red-400 transition-colors"
                    >
                      <span className="text-[8px] font-bold uppercase text-red-600">Trending Video</span>
                      <p className="text-[10px] font-bold text-slate-900 mt-0.5 leading-snug">
                        4K Display & Speaker Test on Windows 11 Pro
                      </p>
                      <p className="text-[8.5px] text-slate-500 mt-1">Watch inside Edge</p>
                    </button>
                  </div>
                </div>
              )}

              {edgePage === 'facebook' && (
                <div className="min-h-full bg-[#F0F2F5]">
                  <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-3 py-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-black text-[#1877F2] tracking-tight">facebook</span>
                      <div className="bg-[#F0F2F5] rounded-full px-2.5 py-1 text-[9px] text-slate-500 flex items-center gap-1">
                        <Search className="w-2.5 h-2.5" /> Search Facebook
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500">
                      <Home className="w-3.5 h-3.5 text-[#1877F2]" />
                      <Play className="w-3.5 h-3.5" />
                      <Bell className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="max-w-[360px] mx-auto p-2.5 space-y-2.5">
                    <div className="bg-white rounded-xl p-2.5 shadow-sm border border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#1877F2] text-white text-[10px] font-bold flex items-center justify-center">OT</div>
                        <div className="flex-1 bg-[#F0F2F5] rounded-full px-3 py-1.5 text-[9.5px] text-slate-500">
                          What's on your mind? Testing {product.name}...
                        </div>
                      </div>
                    </div>
                    {[
                      {
                        id: 'p1',
                        author: 'OptiTech Electronics Kampala',
                        time: '12m · Public',
                        text: `Fresh unit inspected on desk: ${product.name} (${product.ram}, ${product.storage}). Crisp display, quiet fans, Windows 11 Pro activated.`,
                        likes: 142,
                      },
                      {
                        id: 'p2',
                        author: 'Uganda Tech Community',
                        time: '1h · Public',
                        text: 'Microsoft Edge on Windows 11 23H2 runs multiple tabs effortlessly with low RAM usage. Drop your daily laptop setup below!',
                        likes: 89,
                      },
                    ].map((post) => {
                      const liked = !!fbLikes[post.id];
                      return (
                        <div key={post.id} className="bg-white rounded-xl p-2.5 shadow-sm border border-slate-200/70">
                          <div className="flex items-center gap-2 mb-1.5">
                            <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-[9px] font-bold flex items-center justify-center">
                              {post.author.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-slate-900 leading-tight">{post.author}</p>
                              <p className="text-[8.5px] text-slate-500">{post.time}</p>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-800 leading-relaxed">{post.text}</p>
                          <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 text-[9.5px] font-semibold">
                            <button
                              type="button"
                              onClick={() => setFbLikes((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                              className={`flex items-center gap-1 px-2 py-1 rounded-md hover:bg-slate-100 ${liked ? 'text-[#1877F2]' : 'text-slate-600'}`}
                            >
                              <ThumbsUp className={`w-3 h-3 ${liked ? 'fill-[#1877F2]' : ''}`} />
                              Like ({post.likes + (liked ? 1 : 0)})
                            </button>
                            <span className="flex items-center gap-1 text-slate-500">
                              <MessageCircle className="w-3 h-3" /> Comment
                            </span>
                            <span className="flex items-center gap-1 text-slate-500">
                              <Share2 className="w-3 h-3" /> Share
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {edgePage === 'youtube' && (
                <div className="min-h-full bg-[#0F0F0F] text-white p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-4 rounded bg-red-600 flex items-center justify-center">
                        <Play className="w-2.5 h-2.5 fill-white text-white" />
                      </div>
                      <span className="text-[12px] font-black tracking-tight">YouTube</span>
                    </div>
                    <span className="text-[8.5px] text-white/60">4K 60fps Hardware Playback</span>
                  </div>
                  <div className="rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 via-indigo-950 to-black border border-white/10 p-4 flex flex-col justify-between h-[115px]">
                    <span className="self-start px-2 py-0.5 rounded bg-red-600 text-[8px] font-bold">NOW PLAYING · 4K HDR</span>
                    <div>
                      <p className="text-[11px] font-bold">{activeYtTitle}</p>
                      <div className="mt-1.5 h-1 rounded-full bg-white/20 overflow-hidden">
                        <div className="w-[46%] h-full bg-red-600" />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10.5px] font-bold">OptiTech Lab Reviews</p>
                      <p className="text-[8.5px] text-white/55">148K subscribers</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setYtSubscribed((s) => !s)}
                      className={`px-3 py-1 rounded-full text-[9.5px] font-bold transition-colors ${
                        ytSubscribed ? 'bg-white/15 text-white' : 'bg-white text-black'
                      }`}
                    >
                      {ytSubscribed ? 'Subscribed' : 'Subscribe'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      `${product.name} Thermal & Fan Acoustics`,
                      'Windows 11 Pro Productivity Tips',
                    ].map((title) => (
                      <button
                        key={title}
                        type="button"
                        onClick={() => setActiveYtTitle(title)}
                        className="text-left p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10"
                      >
                        <p className="text-[9.5px] font-semibold line-clamp-2">{title}</p>
                        <p className="text-[8px] text-white/50 mt-1">Click to switch video</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {edgePage === 'optitech' && (
                <div className="p-3.5 space-y-3 bg-slate-50 min-h-full">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[8.5px] font-bold uppercase text-emerald-700">Verified Hardware Certificate</span>
                      <h3 className="text-[13px] font-black text-slate-900">{product.name}</h3>
                    </div>
                    <ShieldCheck className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ['Processor', product.processor],
                      ['Memory', product.ram],
                      ['Storage', product.storage],
                      ['Display', product.display],
                      ['Battery', product.battery],
                      ['Grade', `${product.condition ?? 'Grade A'} · OptiTech Verified`],
                    ].map(([k, v]) => (
                      <div key={k} className="p-2 rounded-lg bg-white border border-slate-200">
                        <p className="text-[8px] font-bold uppercase text-slate-400">{k}</p>
                        <p className="text-[9.5px] font-bold text-slate-900 mt-0.5">{v}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== MICROSOFT STORE REALISTIC WINDOW ==================== */}
        {isStoreOpen && (
          <div
            className="absolute inset-1.5 rounded-xl bg-[#1F242D] text-white shadow-2xl border border-white/15 flex flex-col overflow-hidden z-20"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Titlebar */}
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#191D24] border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <StoreLogo size={14} />
                <span className="text-[10px] font-semibold">Microsoft Store</span>
              </div>
              <div className="flex-1 max-w-[200px] mx-3 flex items-center gap-1.5 bg-[#2B313C] rounded-md px-2 py-0.5 border border-white/10">
                <Search className="w-3 h-3 text-white/50" />
                <input
                  value={storeSearch}
                  onChange={(e) => setStoreSearch(e.target.value)}
                  placeholder="Search apps, games, movies..."
                  className="bg-transparent text-[9.5px] text-white outline-none w-full"
                />
              </div>
              <button type="button" onClick={() => onAppChange('home')} className="p-1 rounded hover:bg-red-500 text-white/80">
                <X className="w-3 h-3" />
              </button>
            </div>

            <div className="flex flex-1 min-h-0">
              {/* Left Nav Rail */}
              <div className="w-12 bg-[#191D24] border-r border-white/10 flex flex-col items-center py-2 gap-2 shrink-0">
                {[
                  { id: 'home' as const, icon: Home, label: 'Home' },
                  { id: 'apps' as const, icon: Grid, label: 'Apps' },
                  { id: 'library' as const, icon: Layers, label: 'Library' },
                ].map((nav) => {
                  const Icon = nav.icon;
                  const active = storeTab === nav.id;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => setStoreTab(nav.id)}
                      className={`w-9 py-1.5 rounded-lg flex flex-col items-center gap-0.5 transition-colors ${
                        active ? 'bg-white/12 text-sky-400' : 'text-white/60 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="text-[7.5px] font-medium">{nav.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Store Content */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                <div className="rounded-xl p-3 bg-gradient-to-r from-[#0078D4] via-[#2563EB] to-[#6366F1] flex items-center justify-between">
                  <div>
                    <span className="text-[8px] font-bold uppercase tracking-wider bg-black/25 px-1.5 py-0.5 rounded">Featured on Windows 11</span>
                    <p className="text-[12px] font-black mt-1">Essential Apps for {product.brand}</p>
                    <p className="text-[9px] text-white/85">WhatsApp, Facebook, Spotify & Developer Tools</p>
                  </div>
                  <Sparkles className="w-7 h-7 text-white/80 shrink-0" />
                </div>

                <div>
                  <p className="text-[10px] font-bold text-white/90 mb-2">
                    {storeTab === 'library' ? 'Installed on this PC' : 'Top Free Apps'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {filteredStoreApps
                      .filter((a) => storeTab !== 'library' || storeStates[a.id] === 'open')
                      .map((app) => {
                        const state = storeStates[app.id] || 'get';
                        return (
                          <div key={app.id} className="p-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className="w-7 h-7 rounded-lg text-white font-black text-[10px] flex items-center justify-center shrink-0"
                                style={{ backgroundColor: app.color }}
                              >
                                {app.letter}
                              </div>
                              <div className="min-w-0">
                                <p className="text-[9.5px] font-bold truncate">{app.name}</p>
                                <p className="text-[8px] text-white/55 truncate">{app.category} · ★ {app.rating}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleInstallStoreApp(app.id)}
                              className={`px-2 py-1 rounded text-[8.5px] font-bold shrink-0 transition-colors ${
                                state === 'open'
                                  ? 'bg-white/15 text-white hover:bg-white/25'
                                  : state === 'installing'
                                  ? 'bg-sky-500/30 text-sky-300'
                                  : 'bg-[#0078D4] hover:bg-[#106EBE] text-white'
                              }`}
                            >
                              {state === 'open' ? 'Open' : state === 'installing' ? 'Installing…' : 'Get'}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== FILE EXPLORER REALISTIC WINDOW ==================== */}
        {isExplorerOpen && (
          <div
            className="absolute inset-1.5 rounded-xl bg-[#1E1E1E] text-white shadow-2xl border border-white/15 flex flex-col overflow-hidden z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#181818] border-b border-white/10">
              <div className="flex items-center gap-2">
                <ExplorerLogo size={14} />
                <span className="text-[10px] font-semibold">File Explorer — {explorerSection}</span>
              </div>
              <button type="button" onClick={() => onAppChange('home')} className="p-1 rounded hover:bg-red-500 text-white/80">
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#252525] border-b border-white/10 text-[9px] text-white/70">
              <span className="px-2 py-0.5 rounded bg-white/10 text-white font-semibold">+ New</span>
              <span>This PC &gt; {explorerSection}</span>
            </div>
            <div className="flex flex-1 min-h-0">
              <div className="w-[105px] bg-[#1B1B1B] border-r border-white/10 p-1.5 space-y-0.5 shrink-0">
                {(['This PC', 'Desktop', 'Downloads', 'Documents'] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setExplorerSection(sec)}
                    className={`w-full text-left px-2 py-1 rounded text-[9.5px] font-medium flex items-center gap-1.5 ${
                      explorerSection === sec ? 'bg-white/12 text-white' : 'text-white/65 hover:bg-white/5'
                    }`}
                  >
                    <FolderOpen className="w-3 h-3 text-amber-400 shrink-0" />
                    <span className="truncate">{sec}</span>
                  </button>
                ))}
              </div>
              <div className="flex-1 p-3 overflow-y-auto space-y-3">
                <div>
                  <p className="text-[9px] font-bold uppercase text-white/50 mb-1.5">Devices and drives</p>
                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-3">
                    <HardDrive className="w-6 h-6 text-sky-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold">Windows (C:) — {product.storage}</p>
                      <div className="h-2 rounded-full bg-white/15 overflow-hidden mt-1">
                        <div className="w-[24%] h-full bg-[#0078D4]" />
                      </div>
                      <p className="text-[8.5px] text-white/60 mt-1">76% free · NVMe SSD Health 100%</p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase text-white/50 mb-1.5">Recent Files</p>
                  <div className="space-y-1">
                    {[
                      { name: `${product.name.replace(/\s+/g, '_')}_QC_Report.pdf`, size: '1.4 MB', icon: FileText },
                      { name: 'OptiTech_Warranty_Certificate.pdf', size: '640 KB', icon: FileText },
                      { name: 'Showroom_4K_Calibration_Test.png', size: '4.8 MB', icon: Image },
                    ].map((file) => {
                      const Icon = file.icon;
                      return (
                        <div key={file.name} className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white/5 text-[9.5px]">
                          <span className="flex items-center gap-2 truncate">
                            <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                            <span className="truncate">{file.name}</span>
                          </span>
                          <span className="text-[8.5px] text-white/45 shrink-0">{file.size}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== WINDOWS 11 SETTINGS WINDOW ==================== */}
        {isSettingsOpen && (
          <div
            className="absolute inset-1.5 rounded-xl bg-[#202020] text-white shadow-2xl border border-white/15 flex flex-col overflow-hidden z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#1B1B1B] border-b border-white/10">
              <div className="flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-[10px] font-semibold">Settings</span>
              </div>
              <button type="button" onClick={() => onAppChange('home')} className="p-1 rounded hover:bg-red-500 text-white/80">
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="flex flex-1 min-h-0">
              <div className="w-[115px] bg-[#1B1B1B] border-r border-white/10 p-2 space-y-1 shrink-0">
                <div className="flex items-center gap-2 p-1.5 mb-1">
                  <div className="w-6 h-6 rounded-full bg-[#0078D4] text-[9px] font-bold flex items-center justify-center">OT</div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold truncate">OptiTech</p>
                    <p className="text-[7.5px] text-white/50 truncate">Local Admin</p>
                  </div>
                </div>
                {(['System', 'Bluetooth', 'Network', 'Update'] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSettingsSection(sec)}
                    className={`w-full text-left px-2 py-1.5 rounded-md text-[9.5px] font-medium ${
                      settingsSection === sec ? 'bg-white/12 text-white border-l-2 border-sky-400' : 'text-white/65 hover:bg-white/5'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
              <div className="flex-1 p-3 overflow-y-auto space-y-2.5">
                <h3 className="text-[13px] font-bold">{settingsSection} &gt; About</h3>
                <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-3">
                  <Cpu className="w-7 h-7 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold truncate">{product.name}</p>
                    <p className="text-[8.5px] text-white/60">Windows 11 Pro · Version 23H2 · Activated</p>
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 border border-white/10 divide-y divide-white/10 text-[9.5px]">
                  {[
                    ['Processor', product.processor],
                    ['Installed RAM', product.ram],
                    ['Storage', product.storage],
                    ['Display', product.display],
                    ['Battery', product.battery],
                    ['Condition', `${product.condition ?? 'Verified'} · ${product.wearNotes?.[0] ?? 'Clean chassis'}`],
                  ].map(([k, v]) => (
                    <div key={k} className="px-2.5 py-1.5 flex items-center justify-between gap-2">
                      <span className="text-white/60 shrink-0">{k}</span>
                      <span className="font-semibold text-right truncate">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== WINDOWS CAMERA WINDOW ==================== */}
        {isCameraOpen && (
          <div
            className="absolute inset-1.5 rounded-xl bg-black text-white shadow-2xl border border-white/15 flex flex-col overflow-hidden z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#121212] border-b border-white/10">
              <div className="flex items-center gap-2">
                <Camera className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-[10px] font-semibold">Camera — {product.cameraSpec}</span>
              </div>
              <button type="button" onClick={() => onAppChange('home')} className="p-1 rounded hover:bg-red-500 text-white/80">
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="relative flex-1 bg-gradient-to-br from-slate-900 via-slate-800 to-black flex items-center justify-center">
              {camFlash && <div className="absolute inset-0 bg-white/80 z-20" />}
              <div className="w-40 h-28 rounded-xl border border-dashed border-sky-400/50 flex flex-col items-center justify-center gap-1.5">
                <Camera className="w-7 h-7 text-sky-300/80" />
                <span className="text-[9px] text-white/75 font-semibold">1080p FHD IR Webcam Ready</span>
                <span className="text-[8px] text-emerald-400">Windows Hello Face Active</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerDetentTick();
                  setCamFlash(true);
                  setCamShots((c) => c + 1);
                  setTimeout(() => setCamFlash(false), 180);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border-4 border-slate-400 hover:scale-105 active:scale-95 transition-transform"
                aria-label="Take photo"
              />
              <span className="absolute bottom-2.5 right-3 text-[8.5px] text-white/60">Camera Roll ({camShots})</span>
            </div>
          </div>
        )}

        {/* ==================== WINDOWS 11 START MENU POPUP ==================== */}
        <AnimatePresence>
          {startMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[270px] rounded-xl bg-[#1C212B]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-3 z-40"
            >
              <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1.5 border border-white/10 mb-3">
                <Search className="w-3 h-3 text-white/60" />
                <input
                  value={startSearch}
                  onChange={(e) => setStartSearch(e.target.value)}
                  placeholder="Search for apps, settings, and documents"
                  className="bg-transparent text-[9.5px] text-white outline-none w-full"
                />
              </div>
              <p className="text-[9px] font-bold text-white/70 mb-2">Pinned</p>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {[
                  { label: 'Edge', icon: <EdgeLogo size={20} />, action: () => openEdgeTo('newtab') },
                  { label: 'Store', icon: <StoreLogo size={20} />, action: () => openWindow('playstore') },
                  { label: 'Explorer', icon: <ExplorerLogo size={20} />, action: () => openWindow('files') },
                  { label: 'Settings', icon: <Settings className="w-5 h-5 text-sky-300" />, action: () => openWindow('settings') },
                  { label: 'Facebook', icon: <span className="w-5 h-5 rounded bg-[#1877F2] text-white font-black text-[11px] flex items-center justify-center">f</span>, action: () => openEdgeTo('facebook') },
                  { label: 'YouTube', icon: <span className="w-5 h-5 rounded bg-red-600 text-white flex items-center justify-center"><Play className="w-3 h-3 fill-white" /></span>, action: () => openEdgeTo('youtube') },
                  { label: 'Camera', icon: <Camera className="w-5 h-5 text-slate-200" />, action: () => openWindow('camera') },
                  { label: 'Specs', icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />, action: () => openEdgeTo('optitech') },
                ]
                  .filter((i) => !startSearch.trim() || i.label.toLowerCase().includes(startSearch.toLowerCase()))
                  .map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.action}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      {item.icon}
                      <span className="text-[8.5px] font-medium text-white/90">{item.label}</span>
                    </button>
                  ))}
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full bg-[#0078D4] text-[8.5px] font-bold flex items-center justify-center">
                    <User className="w-3 h-3" />
                  </div>
                  <span className="text-[9px] font-semibold">OptiTech Admin</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    closeAllPopups();
                    setIsLocked(true);
                  }}
                  className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/10 text-[8.5px] text-white/80"
                  title="Lock Windows 11"
                >
                  <Power className="w-3 h-3" /> Lock
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== WINDOWS 11 QUICK SETTINGS FLYOUT ==================== */}
        <AnimatePresence>
          {quickSettingsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-2 right-2 w-[225px] rounded-xl bg-[#1C212B]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-3 z-40 space-y-2.5"
            >
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'Wi-Fi', icon: Wifi, on: wifiOn, toggle: () => setWifiOn((v) => !v) },
                  { label: 'Bluetooth', icon: Bluetooth, on: btOn, toggle: () => setBtOn((v) => !v) },
                  { label: 'Airplane', icon: Plane, on: airplane, toggle: () => setAirplane((v) => !v) },
                  { label: 'Battery', icon: BatteryCharging, on: batterySaver, toggle: () => setBatterySaver((v) => !v) },
                  { label: 'Night light', icon: Moon, on: nightLight, toggle: () => setNightLight((v) => !v) },
                  { label: 'Settings', icon: Sliders, on: false, toggle: () => openWindow('settings') },
                ].map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.label}
                      type="button"
                      onClick={() => {
                        triggerDetentTick();
                        tile.toggle();
                      }}
                      className={`p-2 rounded-lg flex flex-col items-center gap-1 text-[8px] font-semibold transition-colors ${
                        tile.on ? 'bg-[#0078D4] text-white' : 'bg-white/8 text-white/80 hover:bg-white/15'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate max-w-full">{tile.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 text-[8.5px]">
                  <Sun className="w-3.5 h-3.5 text-white/70 shrink-0" />
                  <input
                    type="range"
                    min={30}
                    max={100}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-[#0078D4] h-1"
                  />
                </label>
                <label className="flex items-center gap-2 text-[8.5px]">
                  <Volume2 className="w-3.5 h-3.5 text-white/70 shrink-0" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="w-full accent-[#0078D4] h-1"
                  />
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== WINDOWS 11 NOTIFICATION CENTER ==================== */}
        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-2 right-2 w-[225px] rounded-xl bg-[#1C212B]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-3 z-40 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold">Notifications</span>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setNotifications([])}
                    className="text-[8.5px] text-sky-400 hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="text-[9px] text-white/50 py-4 text-center">No new notifications</p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="p-2 rounded-lg bg-white/7 border border-white/10">
                    <div className="flex items-center justify-between text-[8px] text-white/55">
                      <span className="font-semibold text-sky-300">{n.app}</span>
                      <span>{n.time}</span>
                    </div>
                    <p className="text-[9.5px] font-bold mt-0.5">{n.title}</p>
                    <p className="text-[8.5px] text-white/70 mt-0.5 leading-snug">{n.body}</p>
                  </div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================== WINDOWS 11 CENTERED TASKBAR ==================== */}
      <div
        className="relative z-30 h-9 bg-[#141923]/88 backdrop-blur-2xl border-t border-white/15 px-2.5 flex items-center justify-between shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Weather Widget */}
        <div className="hidden sm:flex items-center gap-1.5 text-[9px] text-white/80">
          <Sun className="w-3.5 h-3.5 text-amber-300" />
          <span>26°C</span>
        </div>

        {/* Center Pinned App Icons */}
        <div className="flex items-center gap-1 mx-auto">
          <button
            type="button"
            onClick={() => {
              triggerDetentTick();
              setQuickSettingsOpen(false);
              setNotifOpen(false);
              setStartMenuOpen((s) => !s);
            }}
            className={`p-1.5 rounded-md transition-colors ${startMenuOpen ? 'bg-white/18' : 'hover:bg-white/12'}`}
            aria-label="Start Menu"
          >
            <div className="grid grid-cols-2 gap-[1.5px] w-3.5 h-3.5">
              <span className="bg-[#38BDF8] rounded-[1px]" />
              <span className="bg-[#38BDF8] rounded-[1px]" />
              <span className="bg-[#0284C7] rounded-[1px]" />
              <span className="bg-[#0284C7] rounded-[1px]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => openEdgeTo('newtab')}
            className={`relative p-1.5 rounded-md transition-colors ${isEdgeOpen ? 'bg-white/15' : 'hover:bg-white/10'}`}
            title="Microsoft Edge"
          >
            <EdgeLogo size={16} />
            {isEdgeOpen && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-2.5 h-0.5 rounded-full bg-sky-400" />}
          </button>

          <button
            type="button"
            onClick={() => openWindow('files')}
            className={`relative p-1.5 rounded-md transition-colors ${isExplorerOpen ? 'bg-white/15' : 'hover:bg-white/10'}`}
            title="File Explorer"
          >
            <ExplorerLogo size={16} />
            {isExplorerOpen && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-2.5 h-0.5 rounded-full bg-sky-400" />}
          </button>

          <button
            type="button"
            onClick={() => openWindow('playstore')}
            className={`relative p-1.5 rounded-md transition-colors ${isStoreOpen ? 'bg-white/15' : 'hover:bg-white/10'}`}
            title="Microsoft Store"
          >
            <StoreLogo size={16} />
            {isStoreOpen && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-2.5 h-0.5 rounded-full bg-sky-400" />}
          </button>

          <button
            type="button"
            onClick={() => openWindow('settings')}
            className={`relative p-1.5 rounded-md transition-colors ${isSettingsOpen ? 'bg-white/15' : 'hover:bg-white/10'}`}
            title="Settings"
          >
            <Settings className="w-4 h-4 text-slate-200" />
            {isSettingsOpen && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-2.5 h-0.5 rounded-full bg-sky-400" />}
          </button>

          <button
            type="button"
            onClick={() => openWindow('camera')}
            className={`relative p-1.5 rounded-md transition-colors ${isCameraOpen ? 'bg-white/15' : 'hover:bg-white/10'}`}
            title="Webcam"
          >
            <Camera className="w-4 h-4 text-slate-200" />
            {isCameraOpen && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-2.5 h-0.5 rounded-full bg-sky-400" />}
          </button>
        </div>

        {/* Right System Tray */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              triggerDetentTick();
              setStartMenuOpen(false);
              setNotifOpen(false);
              setQuickSettingsOpen((q) => !q);
            }}
            className={`flex items-center gap-1.5 px-1.5 py-1 rounded-md transition-colors ${
              quickSettingsOpen ? 'bg-white/18' : 'hover:bg-white/10'
            }`}
            title="Quick Settings"
          >
            <Wifi className={`w-3 h-3 ${wifiOn && !airplane ? 'text-white' : 'text-white/35'}`} />
            <Volume2 className="w-3 h-3 text-white/90" />
            <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
          </button>
          <button
            type="button"
            onClick={() => {
              triggerDetentTick();
              setStartMenuOpen(false);
              setQuickSettingsOpen(false);
              setNotifOpen((n) => !n);
            }}
            className={`px-1.5 py-0.5 rounded-md text-right leading-tight transition-colors ${
              notifOpen ? 'bg-white/18' : 'hover:bg-white/10'
            }`}
            title="Notifications"
          >
            <p className="text-[8.5px] font-semibold">10:42 AM</p>
            <p className="text-[7px] text-white/60">12/05/2026</p>
          </button>
        </div>
      </div>

      {/* ==================== WINDOWS 11 LOCK SCREEN (OPTIONAL VIA LOCK) ==================== */}
      <AnimatePresence>
        {isLocked && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: lockDragY }}
            exit={{ opacity: 0, y: -90 }}
            transition={{ duration: 0.25 }}
            onPointerDown={(e) => {
              lockStartY.current = e.clientY;
            }}
            onPointerMove={(e) => {
              if (lockStartY.current !== null) {
                const dy = Math.min(0, e.clientY - lockStartY.current);
                setLockDragY(dy);
              }
            }}
            onPointerUp={() => {
              if (lockDragY < -30) {
                triggerPageSwitchFeedback();
                setIsLocked(false);
              }
              lockStartY.current = null;
              setLockDragY(0);
            }}
            onClick={() => {
              triggerPageSwitchFeedback();
              setIsLocked(false);
            }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-between py-8 px-6 cursor-pointer backdrop-blur-md"
            style={{
              background: 'radial-gradient(circle at 50% 42%, rgba(29,104,196,0.92), rgba(7,22,49,0.98))',
            }}
          >
            <div className="text-center">
              <p className="text-[44px] font-light tracking-tight leading-none">10:42</p>
              <p className="text-[12px] font-medium text-white/85 mt-1">Friday, December 5</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                <Check className="w-5 h-5 text-emerald-300" />
              </div>
              <p className="text-[10px] font-semibold text-white/85">Windows Hello Ready · Swipe up or click to sign in</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {overrideOverlay}
    </div>
  );
}
