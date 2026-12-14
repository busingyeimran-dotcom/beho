import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  Camera,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Film,
  Flame,
  Folder,
  Globe,
  Heart,
  Home,
  Image as ImageIcon,
  Lock,
  Menu,
  MessageCircle,
  Mic,
  MoreHorizontal,
  MoreVertical,
  Music2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  Share2,
  Shield,
  ShoppingBag,
  SkipBack,
  SkipForward,
  Star,
  ThumbsUp,
  Tv,
  User,
  Users,
  Video,
} from 'lucide-react';
import { PhoneProduct } from '../data/catalog';

export type SocialOrStoreAppId =
  | 'playstore'
  | 'facebook'
  | 'whatsapp'
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'chrome'
  | 'spotify'
  | 'files';

interface RealisticMobileAppProps {
  appId: SocialOrStoreAppId;
  osStyle: 'oneui' | 'ios' | 'hios';
  product: PhoneProduct;
  compact?: boolean;
  onGoHome: () => void;
  onLaunchApp?: (app: SocialOrStoreAppId) => void;
}

interface StoreAppListing {
  id: string;
  name: string;
  dev: string;
  category: string;
  rating: string;
  reviews: string;
  size: string;
  downloads: string;
  tagline: string;
  bg: string;
  glyph: string;
  launchId?: SocialOrStoreAppId;
}

const STORE_LISTINGS: StoreAppListing[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp Messenger',
    dev: 'WhatsApp LLC',
    category: 'Communication',
    rating: '4.6',
    reviews: '194M',
    size: '54 MB',
    downloads: '5B+',
    tagline: 'Simple. Reliable. Private messaging and HD calls worldwide.',
    bg: 'from-[#25D366] to-[#128C7E]',
    glyph: 'WA',
    launchId: 'whatsapp',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    dev: 'Meta Platforms, Inc.',
    category: 'Social',
    rating: '4.4',
    reviews: '148M',
    size: '82 MB',
    downloads: '5B+',
    tagline: 'Connect with friends, Marketplace deals, Reels, and local communities.',
    bg: 'from-[#1877F2] to-[#0d5cc2]',
    glyph: 'f',
    launchId: 'facebook',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    dev: 'Instagram',
    category: 'Social',
    rating: '4.5',
    reviews: '162M',
    size: '68 MB',
    downloads: '5B+',
    tagline: 'Share Reels, Stories, and crisp high-res photos with friends.',
    bg: 'from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]',
    glyph: 'IG',
    launchId: 'instagram',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    dev: 'TikTok Pte. Ltd.',
    category: 'Entertainment',
    rating: '4.5',
    reviews: '65M',
    size: '112 MB',
    downloads: '1B+',
    tagline: 'Short-form videos tailored to your interests and creators.',
    bg: 'from-[#111111] to-[#262626]',
    glyph: '♪',
    launchId: 'tiktok',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    dev: 'Google LLC',
    category: 'Video Players',
    rating: '4.4',
    reviews: '158M',
    size: '48 MB',
    downloads: '10B+',
    tagline: 'Watch 4K HDR videos, Shorts, live streams, and music.',
    bg: 'from-[#FF0000] to-[#b91c1c]',
    glyph: '▶',
    launchId: 'youtube',
  },
  {
    id: 'spotify',
    name: 'Spotify: Music & Podcasts',
    dev: 'Spotify AB',
    category: 'Music & Audio',
    rating: '4.6',
    reviews: '34M',
    size: '41 MB',
    downloads: '1B+',
    tagline: 'Stream millions of songs, Afrobeats playlists, and podcasts.',
    bg: 'from-[#1DB954] to-[#15803d]',
    glyph: '♫',
    launchId: 'spotify',
  },
];

/* ============================================================================
 * 1. Google Play Store (Material You Android) & Apple App Store (iOS 17)
 * ========================================================================== */
const RealAppStoreView: React.FC<{
  osStyle: 'oneui' | 'ios' | 'hios';
  product: PhoneProduct;
  compact?: boolean;
  onLaunchApp?: (app: SocialOrStoreAppId) => void;
}> = ({ osStyle, product, compact, onLaunchApp }) => {
  const isIos = osStyle === 'ios';
  const [storeTab, setStoreTab] = useState<'for-you' | 'charts' | 'apps'>('for-you');
  const [searchText, setSearchText] = useState('');
  const [selectedApp, setSelectedApp] = useState<StoreAppListing | null>(null);
  const [installedMap, setInstalledMap] = useState<Record<string, 'installed' | 'installing' | 'none'>>({
    whatsapp: 'installed',
    facebook: 'installed',
    instagram: 'installed',
    youtube: 'installed',
    tiktok: 'none',
    spotify: 'none',
  });

  const handleInstall = (listing: StoreAppListing) => {
    const state = installedMap[listing.id] || 'none';
    if (state === 'installed') {
      if (listing.launchId && onLaunchApp) onLaunchApp(listing.launchId);
      return;
    }
    if (state === 'installing') return;
    setInstalledMap((prev) => ({ ...prev, [listing.id]: 'installing' }));
    window.setTimeout(() => {
      setInstalledMap((prev) => ({ ...prev, [listing.id]: 'installed' }));
    }, 950);
  };

  const filtered = STORE_LISTINGS.filter(
    (item) =>
      !searchText.trim() ||
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.category.toLowerCase().includes(searchText.toLowerCase())
  );

  /* ---------------- APPLE APP STORE (iOS 17) ---------------- */
  if (isIos) {
    return (
      <div className="flex-1 flex flex-col bg-[#000000] text-white min-h-0">
        {selectedApp ? (
          <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-3">
            <button
              type="button"
              onClick={() => setSelectedApp(null)}
              className="text-[#0A84FF] text-[11px] font-medium flex items-center gap-0.5"
            >
              <ChevronLeft className="w-4 h-4 -ml-1" />
              <span>App Store</span>
            </button>

            <div className="flex items-start gap-3">
              <div
                className={`w-16 h-16 rounded-[16px] bg-gradient-to-br ${selectedApp.bg} flex items-center justify-center text-white text-xl font-black shadow-lg shrink-0`}
              >
                {selectedApp.glyph}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-bold text-white leading-tight truncate">
                  {selectedApp.name}
                </div>
                <div className="text-[10.5px] text-neutral-400 truncate mt-0.5">{selectedApp.dev}</div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleInstall(selectedApp)}
                    className="px-4 py-1 rounded-full bg-[#0A84FF] hover:bg-[#3197ff] text-white text-[11px] font-bold uppercase tracking-wide"
                  >
                    {installedMap[selectedApp.id] === 'installed'
                      ? 'OPEN'
                      : installedMap[selectedApp.id] === 'installing'
                      ? 'GETTING...'
                      : 'GET'}
                  </button>
                  <Share2 className="w-4 h-4 text-[#0A84FF]" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 border-y border-white/10 py-2 text-center">
              <div>
                <div className="text-[9px] text-neutral-400 uppercase">{selectedApp.reviews} RATINGS</div>
                <div className="text-[13px] font-bold text-neutral-200">{selectedApp.rating} ★</div>
              </div>
              <div className="border-x border-white/10">
                <div className="text-[9px] text-neutral-400 uppercase">CATEGORY</div>
                <div className="text-[11px] font-semibold text-neutral-200 truncate px-1 mt-0.5">
                  {selectedApp.category}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-neutral-400 uppercase">SIZE</div>
                <div className="text-[12px] font-bold text-neutral-200 mt-0.5">{selectedApp.size}</div>
              </div>
            </div>

            <p className="text-[11px] text-neutral-300 leading-relaxed">{selectedApp.tagline}</p>

            {/* iOS App Store Preview Cards */}
            <div className="grid grid-cols-2 gap-2">
              <div className={`h-28 rounded-2xl bg-gradient-to-br ${selectedApp.bg} p-2.5 flex flex-col justify-end`}>
                <span className="text-[9.5px] font-bold text-white drop-shadow">Built for iOS 17</span>
              </div>
              <div className="h-28 rounded-2xl bg-[#1c1c1e] border border-white/10 p-2.5 flex flex-col justify-between">
                <span className="text-[9px] text-neutral-400">Optimized for</span>
                <span className="text-[10.5px] font-bold text-white leading-tight">{product.name}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto no-scrollbar px-3 pt-2 pb-2 space-y-3">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[9.5px] font-semibold uppercase tracking-wide text-neutral-400">
                  FRIDAY, DECEMBER 5
                </div>
                <div className="text-[20px] font-extrabold tracking-tight leading-none mt-0.5">
                  {storeTab === 'for-you' ? 'Today' : storeTab === 'charts' ? 'Top Charts' : 'Apps'}
                </div>
              </div>
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-[10px] font-bold">
                OS
              </div>
            </div>

            {/* iOS Search Input */}
            <div className="flex items-center gap-1.5 rounded-xl bg-[#1c1c1e] px-2.5 py-1.5 text-[10.5px] text-neutral-400">
              <Search className="w-3.5 h-3.5 shrink-0" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Games, Apps, Stories, and More"
                className="bg-transparent text-white placeholder:text-neutral-500 outline-none w-full text-[10.5px]"
              />
            </div>

            {/* Editorial App of the Day Hero Card */}
            {!searchText && storeTab === 'for-you' && (
              <button
                type="button"
                onClick={() => setSelectedApp(STORE_LISTINGS[1])}
                className="w-full rounded-[20px] overflow-hidden bg-gradient-to-br from-[#1877F2] via-[#1356b8] to-[#0b234d] p-3 text-left shadow-xl border border-white/10"
              >
                <div className="text-[9px] font-bold uppercase tracking-wider text-sky-200/90">
                  APP OF THE DAY
                </div>
                <div className="text-[15px] font-extrabold text-white mt-0.5 leading-tight">
                  Connect on Facebook
                </div>
                <div className="mt-2.5 pt-2 border-t border-white/15 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#1877F2] border border-white/25 flex items-center justify-center font-black text-base">
                      f
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-bold truncate">Facebook</div>
                      <div className="text-[9px] text-white/75 truncate">Reels, Marketplace & Friends</div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/20 text-[10px] font-bold shrink-0">
                    OPEN
                  </span>
                </div>
              </button>
            )}

            {/* Essential iOS Apps List */}
            <div className="space-y-2">
              <div className="text-[12px] font-bold text-white">Essential Apps for iPhone</div>
              {filtered.map((item) => {
                const st = installedMap[item.id] || 'none';
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-2.5 py-1.5 border-b border-white/[0.07]"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedApp(item)}
                      className={`w-11 h-11 rounded-[12px] bg-gradient-to-br ${item.bg} flex items-center justify-center text-white font-black text-sm shadow shrink-0`}
                    >
                      {item.glyph}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedApp(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="text-[11px] font-semibold text-white truncate">{item.name}</div>
                      <div className="text-[9.5px] text-neutral-400 truncate">
                        {item.category} · {item.rating} ★
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInstall(item)}
                      className="px-3 py-1 rounded-full bg-[#1c1c1e] hover:bg-[#2c2c2e] text-[#0A84FF] text-[10px] font-bold uppercase shrink-0"
                    >
                      {st === 'installed' ? 'OPEN' : st === 'installing' ? '...' : 'GET'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* iOS App Store Bottom Tab Bar */}
        <div className="shrink-0 h-10 bg-[#121214]/95 border-t border-white/10 grid grid-cols-3 text-[9px]">
          {[
            { id: 'for-you' as const, label: 'Today', icon: Flame },
            { id: 'charts' as const, label: 'Games', icon: Play },
            { id: 'apps' as const, label: 'Apps', icon: ShoppingBag },
          ].map((t) => {
            const Icon = t.icon;
            const active = storeTab === t.id && !selectedApp;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedApp(null);
                  setStoreTab(t.id);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 ${
                  active ? 'text-[#0A84FF]' : 'text-neutral-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ---------------- GOOGLE PLAY STORE (REAL MATERIAL YOU ANDROID UI) ---------------- */
  return (
    <div className="flex-1 flex flex-col bg-[#131314] text-[#e3e3e3] min-h-0">
      {selectedApp ? (
        <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSelectedApp(null)}
              className="p-1 -ml-1 rounded-full hover:bg-white/10"
            >
              <ChevronLeft className="w-4.5 h-4.5 text-white" />
            </button>
            <div className="flex items-center gap-2 text-neutral-300">
              <Search className="w-4 h-4" />
              <MoreVertical className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${selectedApp.bg} flex items-center justify-center text-white text-xl font-black shadow-lg shrink-0`}
            >
              {selectedApp.glyph}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold text-white leading-tight truncate">
                {selectedApp.name}
              </div>
              <div className="text-[10.5px] font-medium text-[#8ab4f8] truncate mt-0.5">
                {selectedApp.dev}
              </div>
              <div className="text-[9px] text-neutral-400 mt-0.5">Contains ads · In-app purchases</div>
            </div>
          </div>

          {/* Authentic Play Store 3-Column Metrics Strip */}
          <div className="grid grid-cols-3 text-center py-1.5 border-y border-white/10 text-[10px]">
            <div>
              <div className="font-semibold text-white flex items-center justify-center gap-0.5">
                <span>{selectedApp.rating}</span>
                <Star className="w-2.5 h-2.5 fill-white" />
              </div>
              <div className="text-[8.5px] text-neutral-400">{selectedApp.reviews} reviews</div>
            </div>
            <div className="border-x border-white/10">
              <div className="font-semibold text-white">{selectedApp.size}</div>
              <div className="text-[8.5px] text-neutral-400">Download size</div>
            </div>
            <div>
              <div className="font-semibold text-white">{selectedApp.downloads}</div>
              <div className="text-[8.5px] text-neutral-400">Downloads</div>
            </div>
          </div>

          {/* Full-width Material 3 Pill Install / Open Button */}
          <button
            type="button"
            onClick={() => handleInstall(selectedApp)}
            className={`w-full py-2 rounded-full text-[11.5px] font-semibold transition-all flex items-center justify-center gap-1.5 ${
              installedMap[selectedApp.id] === 'installed'
                ? 'bg-[#a8c7fa] text-[#062e6f]'
                : installedMap[selectedApp.id] === 'installing'
                ? 'bg-[#28292c] text-[#a8c7fa]'
                : 'bg-[#0b57d0] hover:bg-[#1b6ef3] text-white'
            }`}
          >
            {installedMap[selectedApp.id] === 'installed' ? (
              <span>Open</span>
            ) : installedMap[selectedApp.id] === 'installing' ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Installing...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Install</span>
              </>
            )}
          </button>

          {/* Play Store Screenshots Carousel */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <div className={`w-28 h-36 shrink-0 rounded-xl bg-gradient-to-br ${selectedApp.bg} p-2 flex flex-col justify-between`}>
              <span className="text-[8.5px] font-semibold bg-black/30 px-1.5 py-0.5 rounded w-fit">
                Editor&apos;s Choice
              </span>
              <span className="text-[10px] font-bold text-white leading-tight">{selectedApp.name}</span>
            </div>
            <div className="w-28 h-36 shrink-0 rounded-xl bg-[#1f2023] border border-white/10 p-2 flex flex-col justify-between">
              <span className="text-[8.5px] text-[#8ab4f8] font-medium">Verified Play Protect</span>
              <span className="text-[9.5px] text-neutral-300 leading-snug">{selectedApp.tagline}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Play Store Top Rounded Search Bar */}
          <div className="px-2.5 pt-2 pb-1.5 space-y-2 shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-8 rounded-full bg-[#242629] px-3 flex items-center gap-2 border border-white/[0.06]">
                <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search apps & games"
                  className="bg-transparent text-[10.5px] text-white placeholder:text-neutral-400 outline-none w-full"
                />
                <Mic className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              </div>
              <div className="w-7 h-7 rounded-full bg-[#1a73e8] flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                U
              </div>
            </div>

            {/* Play Store Horizontal Tabs */}
            <div className="flex items-center gap-4 border-b border-white/10 px-1 text-[10.5px] font-medium">
              {[
                { id: 'for-you' as const, label: 'For you' },
                { id: 'charts' as const, label: 'Top charts' },
                { id: 'apps' as const, label: 'Categories' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStoreTab(t.id)}
                  className={`pb-1.5 relative whitespace-nowrap transition-colors ${
                    storeTab === t.id ? 'text-[#a8c7fa] font-semibold' : 'text-neutral-400'
                  }`}
                >
                  {t.label}
                  {storeTab === t.id && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#a8c7fa]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Play Store Content */}
          <div className="flex-1 overflow-y-auto no-scrollbar px-2.5 py-2 space-y-3">
            {/* Suggested Apps Horizontal Strip */}
            {!searchText && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11.5px] font-semibold text-white">Recommended for you</span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </div>
                <div className="flex items-start gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {STORE_LISTINGS.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedApp(item)}
                      className="w-[68px] shrink-0 text-left group"
                    >
                      <div
                        className={`w-[64px] h-[64px] rounded-2xl bg-gradient-to-br ${item.bg} flex items-center justify-center text-white text-xl font-black shadow-md group-active:scale-95 transition-transform`}
                      >
                        {item.glyph}
                      </div>
                      <div className="text-[9.5px] text-neutral-100 mt-1 truncate font-medium">
                        {item.name}
                      </div>
                      <div className="text-[8.5px] text-neutral-400 flex items-center gap-0.5">
                        <span>{item.rating}</span>
                        <Star className="w-2 h-2 fill-neutral-400" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Top Free Apps List */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-semibold text-white">
                  {searchText ? 'Search results' : 'Top free apps'}
                </span>
                <span className="text-[9px] text-[#a8c7fa]">Play Protect ✓</span>
              </div>

              {filtered.map((item, idx) => {
                const st = installedMap[item.id] || 'none';
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-2.5 py-1.5 rounded-xl hover:bg-white/[0.04] px-1 transition-colors"
                  >
                    <span className="text-[10px] font-medium text-neutral-400 w-3 text-center tabular-nums">
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedApp(item)}
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.bg} flex items-center justify-center text-white font-black text-sm shadow shrink-0`}
                    >
                      {item.glyph}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedApp(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="text-[10.5px] font-medium text-white truncate">{item.name}</div>
                      <div className="text-[9px] text-neutral-400 truncate">
                        {item.category} · {item.rating} ★ · {item.size}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInstall(item)}
                      className={`px-2.5 py-1 rounded-full text-[9.5px] font-semibold shrink-0 transition-colors ${
                        st === 'installed'
                          ? 'bg-[#a8c7fa]/15 text-[#a8c7fa]'
                          : st === 'installing'
                          ? 'bg-white/10 text-neutral-300'
                          : 'bg-[#0b57d0] text-white'
                      }`}
                    >
                      {st === 'installed' ? 'Open' : st === 'installing' ? '...' : 'Install'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Play Store Bottom Material 3 Navigation */}
      <div className={`shrink-0 ${compact ? 'h-9' : 'h-11'} bg-[#1e1f21] border-t border-white/[0.07] grid grid-cols-4 text-[8.5px]`}>
        {[
          { label: 'Games', icon: Play, active: false },
          { label: 'Apps', icon: ShoppingBag, active: true },
          { label: 'Offers', icon: Flame, active: false },
          { label: 'Books', icon: Bookmark, active: false },
        ].map((nav) => {
          const Icon = nav.icon;
          return (
            <button
              key={nav.label}
              type="button"
              onClick={() => setSelectedApp(null)}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                nav.active ? 'text-[#a8c7fa] font-semibold' : 'text-neutral-400'
              }`}
            >
              <span
                className={`px-3 py-0.5 rounded-full ${
                  nav.active ? 'bg-[#004a77]' : 'bg-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </span>
              <span>{nav.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Realistic Facebook Mobile App
 * ========================================================================== */
const RealFacebookApp: React.FC<{ product: PhoneProduct }> = ({ product }) => {
  const [fbTab, setFbTab] = useState<'feed' | 'reels' | 'friends' | 'alerts'>('feed');
  const [composerText, setComposerText] = useState('');
  const [posts, setPosts] = useState([
    {
      id: 'fb1',
      author: 'OptiTech Uganda',
      verified: true,
      time: '12m · Kampala',
      avatarBg: 'from-blue-500 to-indigo-600',
      initials: 'OT',
      text: `Fresh stock just landed in our Kampala showroom! Come inspect the ${product.name} in full 3D and test the real OS before buying.`,
      cardGradient: 'from-[#182848] via-[#2b4a8a] to-[#0e172a]',
      cardTag: 'Verified Showroom Drop',
      likes: 142,
      comments: 28,
      liked: false,
    },
    {
      id: 'fb2',
      author: 'Kampala Tech Enthusiasts',
      verified: false,
      time: '2h',
      avatarBg: 'from-emerald-500 to-teal-700',
      initials: 'KT',
      text: `Testing camera zoom and battery endurance on ${product.brand} flagships today. Zero lag switching between Facebook, WhatsApp & YouTube!`,
      cardGradient: 'from-[#1f2937] via-[#0f766e] to-[#064e3b]',
      cardTag: 'Hands-on Review',
      likes: 89,
      comments: 14,
      liked: true,
    },
  ]);

  const handlePublish = () => {
    const trimmed = composerText.trim();
    if (!trimmed) return;
    setPosts((prev) => [
      {
        id: `fb-${Date.now()}`,
        author: 'You',
        verified: false,
        time: 'Just now',
        avatarBg: 'from-sky-500 to-blue-600',
        initials: 'ME',
        text: trimmed,
        cardGradient: 'from-[#1d4ed8] to-[#1e293b]',
        cardTag: `Posted from ${product.name}`,
        likes: 1,
        comments: 0,
        liked: true,
      },
      ...prev,
    ]);
    setComposerText('');
  };

  return (
    <div className="flex-1 flex flex-col bg-[#18191a] text-[#e4e6eb] min-h-0">
      {/* Authentic Facebook Header */}
      <div className="px-3 pt-2 pb-1.5 bg-[#242526] flex items-center justify-between shrink-0">
        <span className="text-[17px] font-black tracking-tight text-[#2e89ff]">facebook</span>
        <div className="flex items-center gap-1.5">
          <span className="w-7 h-7 rounded-full bg-[#3a3b3c] flex items-center justify-center">
            <Plus className="w-4 h-4 text-white" />
          </span>
          <span className="w-7 h-7 rounded-full bg-[#3a3b3c] flex items-center justify-center">
            <Search className="w-3.5 h-3.5 text-white" />
          </span>
          <span className="w-7 h-7 rounded-full bg-[#3a3b3c] flex items-center justify-center relative">
            <MessageCircle className="w-3.5 h-3.5 text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#e41e3f] text-[8px] font-bold flex items-center justify-center">
              3
            </span>
          </span>
        </div>
      </div>

      {/* Facebook Top Navigation Icons */}
      <div className="grid grid-cols-4 bg-[#242526] border-b border-white/10 shrink-0">
        {[
          { id: 'feed' as const, icon: Home },
          { id: 'reels' as const, icon: Video },
          { id: 'friends' as const, icon: Users },
          { id: 'alerts' as const, icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = fbTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFbTab(tab.id)}
              className={`py-2 flex items-center justify-center relative ${
                active ? 'text-[#2e89ff]' : 'text-neutral-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {active && <span className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-[#2e89ff]" />}
            </button>
          );
        })}
      </div>

      {/* Feed Scroll Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pb-2">
        {/* Status Composer */}
        <div className="bg-[#242526] px-2.5 py-2 flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#2e89ff] flex items-center justify-center text-[10px] font-bold shrink-0">
            ME
          </div>
          <input
            type="text"
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handlePublish()}
            placeholder="What's on your mind?"
            className="flex-1 h-7 rounded-full bg-[#3a3b3c] px-3 text-[10px] text-white placeholder:text-neutral-300 outline-none"
          />
          {composerText.trim() && (
            <button
              type="button"
              onClick={handlePublish}
              className="px-2.5 py-1 rounded-full bg-[#2e89ff] text-[9.5px] font-bold text-white"
            >
              Post
            </button>
          )}
        </div>

        {/* Stories Strip */}
        <div className="bg-[#242526] px-2.5 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { name: 'Create story', bg: 'from-[#2e89ff] to-[#1c2b4a]', create: true },
            { name: 'OptiTech', bg: 'from-indigo-600 to-sky-700', create: false },
            { name: 'David M.', bg: 'from-amber-500 to-rose-700', create: false },
            { name: 'Sarah K.', bg: 'from-emerald-500 to-teal-800', create: false },
          ].map((st) => (
            <div
              key={st.name}
              className={`w-[64px] h-[94px] shrink-0 rounded-xl bg-gradient-to-b ${st.bg} p-1.5 flex flex-col justify-between relative overflow-hidden border border-white/10`}
            >
              {st.create ? (
                <span className="w-5 h-5 rounded-full bg-[#2e89ff] border-2 border-[#242526] flex items-center justify-center">
                  <Plus className="w-3 h-3 text-white" />
                </span>
              ) : (
                <span className="w-5 h-5 rounded-full bg-black/50 border-2 border-[#2e89ff] flex items-center justify-center text-[8px] font-bold">
                  {st.name[0]}
                </span>
              )}
              <span className="text-[8.5px] font-semibold text-white leading-tight drop-shadow">
                {st.name}
              </span>
            </div>
          ))}
        </div>

        {/* Feed Posts */}
        {posts.map((post) => (
          <div key={post.id} className="bg-[#242526] pt-2.5 pb-1.5 space-y-2">
            <div className="px-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${post.avatarBg} flex items-center justify-center text-[10px] font-bold shrink-0`}
                >
                  {post.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-[10.5px] font-bold text-white flex items-center gap-1 truncate">
                    <span>{post.author}</span>
                    {post.verified && (
                      <span className="w-3 h-3 rounded-full bg-[#2e89ff] inline-flex items-center justify-center">
                        <Check className="w-2 h-2 text-white" />
                      </span>
                    )}
                  </div>
                  <div className="text-[8.5px] text-neutral-400">{post.time}</div>
                </div>
              </div>
              <MoreHorizontal className="w-4 h-4 text-neutral-400 shrink-0" />
            </div>

            <p className="px-2.5 text-[10.5px] text-[#e4e6eb] leading-snug">{post.text}</p>

            <div
              className={`mx-2.5 h-24 rounded-xl bg-gradient-to-br ${post.cardGradient} p-2.5 flex flex-col justify-between border border-white/10`}
            >
              <span className="text-[8.5px] font-semibold text-sky-200">{post.cardTag}</span>
              <span className="text-[11px] font-bold text-white">{product.name}</span>
            </div>

            <div className="px-2.5 flex items-center justify-between text-[9px] text-neutral-400">
              <span className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded-full bg-[#2e89ff] inline-flex items-center justify-center">
                  <ThumbsUp className="w-2 h-2 text-white fill-white" />
                </span>
                {post.likes}
              </span>
              <span>{post.comments} comments</span>
            </div>

            <div className="mx-2.5 pt-1 border-t border-white/10 grid grid-cols-3 text-[10px] font-semibold">
              <button
                type="button"
                onClick={() =>
                  setPosts((prev) =>
                    prev.map((p) =>
                      p.id === post.id
                        ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
                        : p
                    )
                  )
                }
                className={`py-1 rounded-lg flex items-center justify-center gap-1 hover:bg-white/5 ${
                  post.liked ? 'text-[#2e89ff]' : 'text-neutral-300'
                }`}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${post.liked ? 'fill-[#2e89ff]' : ''}`} />
                <span>Like</span>
              </button>
              <button
                type="button"
                className="py-1 rounded-lg flex items-center justify-center gap-1 text-neutral-300 hover:bg-white/5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Comment</span>
              </button>
              <button
                type="button"
                className="py-1 rounded-lg flex items-center justify-center gap-1 text-neutral-300 hover:bg-white/5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Realistic WhatsApp Messenger
 * ========================================================================== */
const RealWhatsAppApp: React.FC<{ product: PhoneProduct }> = ({ product }) => {
  const [chats, setChats] = useState([
    {
      id: 'wa1',
      name: 'OptiTech Showroom',
      avatar: 'OT',
      bg: 'from-emerald-500 to-teal-700',
      time: '09:40',
      unread: 2,
      messages: [
        { id: 'm1', me: false, text: `Hi! The ${product.name} (${product.storage}) is reserved for your live test.`, time: '09:38' },
        { id: 'm2', me: false, text: 'Let us know if you want the 15% accessory bundle included!', time: '09:40' },
      ],
    },
    {
      id: 'wa2',
      name: 'Sarah K.',
      avatar: 'SK',
      bg: 'from-pink-500 to-rose-600',
      time: '09:12',
      unread: 1,
      messages: [
        { id: 'm3', me: false, text: 'Did you check out the camera on that phone yet? Send sample shots!', time: '09:12' },
      ],
    },
    {
      id: 'wa3',
      name: 'Kampala Tech Group',
      avatar: 'KT',
      bg: 'from-sky-500 to-blue-700',
      time: 'Yesterday',
      unread: 0,
      messages: [
        { id: 'm4', me: false, text: 'David: Battery life on these units easily lasts all day.', time: 'Yesterday' },
      ],
    },
  ]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const activeChat = chats.find((c) => c.id === activeId) || null;

  const sendWa = () => {
    const trimmed = draft.trim();
    if (!trimmed || !activeId) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeId
          ? {
              ...c,
              unread: 0,
              time: '09:41',
              messages: [
                ...c.messages,
                { id: `me-${Date.now()}`, me: true, text: trimmed, time: '09:41' },
                { id: `re-${Date.now() + 1}`, me: false, text: 'Got it! Everything is ready for you.', time: '09:41' },
              ],
            }
          : c
      )
    );
    setDraft('');
  };

  if (activeChat) {
    return (
      <div className="flex-1 flex flex-col bg-[#0b141a] text-white min-h-0">
        <div className="px-2.5 py-2 bg-[#1f2c34] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button type="button" onClick={() => setActiveId(null)}>
              <ChevronLeft className="w-4.5 h-4.5 text-white" />
            </button>
            <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${activeChat.bg} flex items-center justify-center text-[9.5px] font-bold shrink-0`}>
              {activeChat.avatar}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold truncate">{activeChat.name}</div>
              <div className="text-[8.5px] text-emerald-400">online</div>
            </div>
          </div>
          <Video className="w-4 h-4 text-neutral-300" />
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-2.5 space-y-2">
          {activeChat.messages.map((m) => (
            <div key={m.id} className={`flex ${m.me ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[82%] rounded-xl px-2.5 py-1.5 text-[10px] leading-snug ${
                  m.me ? 'bg-[#005c4b] text-white rounded-tr-sm' : 'bg-[#202c33] text-neutral-100 rounded-tl-sm'
                }`}
              >
                <div>{m.text}</div>
                <div className="flex items-center justify-end gap-0.5 text-[8px] text-white/60 mt-0.5">
                  <span>{m.time}</span>
                  {m.me && <CheckCheck className="w-2.5 h-2.5 text-sky-400" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-2 bg-[#0b141a] flex items-center gap-1.5 shrink-0">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendWa()}
            placeholder="Message"
            className="flex-1 h-8 rounded-full bg-[#202c33] px-3 text-[10.5px] text-white placeholder:text-neutral-400 outline-none"
          />
          <button
            type="button"
            onClick={sendWa}
            className="w-8 h-8 rounded-full bg-[#00a884] flex items-center justify-center shrink-0"
          >
            <Send className="w-3.5 h-3.5 text-black" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0b141a] text-white min-h-0">
      <div className="px-3 pt-2.5 pb-2 flex items-center justify-between shrink-0">
        <span className="text-[16px] font-bold text-white tracking-tight">WhatsApp</span>
        <div className="flex items-center gap-3 text-neutral-200">
          <Camera className="w-4 h-4" />
          <Search className="w-4 h-4" />
          <MoreVertical className="w-4 h-4" />
        </div>
      </div>

      <div className="px-3 pb-2 flex items-center gap-1.5 text-[9.5px] shrink-0">
        <span className="px-2.5 py-0.5 rounded-full bg-[#005c4b] text-[#d9fdd3] font-semibold">All</span>
        <span className="px-2.5 py-0.5 rounded-full bg-[#202c33] text-neutral-300">Unread</span>
        <span className="px-2.5 py-0.5 rounded-full bg-[#202c33] text-neutral-300">Groups</span>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {chats.map((c) => {
          const last = c.messages[c.messages.length - 1];
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveId(c.id)}
              className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-white/[0.04] text-left transition-colors"
            >
              <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${c.bg} flex items-center justify-center text-xs font-bold shrink-0`}>
                {c.avatar}
              </div>
              <div className="min-w-0 flex-1 border-b border-white/[0.06] pb-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-white truncate">{c.name}</span>
                  <span className={`text-[8.5px] ${c.unread ? 'text-[#25D366] font-semibold' : 'text-neutral-400'}`}>
                    {c.time}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 mt-0.5">
                  <span className="text-[9.5px] text-neutral-400 truncate">{last?.text}</span>
                  {c.unread > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#25D366] text-black text-[8.5px] font-bold flex items-center justify-center shrink-0">
                      {c.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. Realistic Instagram Mobile App
 * ========================================================================== */
const RealInstagramApp: React.FC<{ product: PhoneProduct }> = ({ product }) => {
  const [liked, setLiked] = useState<Record<string, boolean>>({ ig1: true });
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  return (
    <div className="flex-1 flex flex-col bg-black text-white min-h-0">
      <div className="px-3 py-2 flex items-center justify-between border-b border-white/10 shrink-0">
        <span className="text-[15px] font-serif italic font-bold tracking-tight">Instagram</span>
        <div className="flex items-center gap-3">
          <Heart className="w-4 h-4" />
          <Send className="w-4 h-4" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-2">
        {/* Gradient Ring Stories */}
        <div className="px-2.5 py-2 flex items-center gap-2.5 overflow-x-auto no-scrollbar border-b border-white/10">
          {['Your story', 'optitech', 'kampala', 'techdaily'].map((name, i) => (
            <div key={name} className="flex flex-col items-center gap-1 shrink-0">
              <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]">
                <div className="w-full h-full rounded-full bg-neutral-900 border-2 border-black flex items-center justify-center text-[10px] font-bold">
                  {i === 0 ? '+' : name.slice(0, 2).toUpperCase()}
                </div>
              </div>
              <span className="text-[8.5px] text-neutral-300 truncate max-w-[52px]">{name}</span>
            </div>
          ))}
        </div>

        {/* Post Card */}
        <div className="pt-2 space-y-2">
          <div className="px-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-500 to-indigo-600 flex items-center justify-center text-[8px] font-bold">
                OT
              </span>
              <span className="text-[10.5px] font-semibold">optitech.showroom</span>
            </div>
            <MoreHorizontal className="w-4 h-4 text-neutral-400" />
          </div>

          <div
            onDoubleClick={() => setLiked((p) => ({ ...p, ig1: true }))}
            className="h-44 mx-0 bg-gradient-to-br from-[#1d2b64] via-[#41295a] to-[#0f172a] flex flex-col items-center justify-center p-4 text-center relative"
          >
            <span className="text-[10px] uppercase tracking-widest text-pink-300 font-semibold">
              Shot on {product.name}
            </span>
            <span className="text-[15px] font-extrabold text-white mt-1">{product.cameraSpec.split('+')[0]}</span>
            <span className="text-[9.5px] text-white/75 mt-1">Double-tap to like</span>
          </div>

          <div className="px-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setLiked((p) => ({ ...p, ig1: !p.ig1 }))}
              >
                <Heart className={`w-4.5 h-4.5 ${liked.ig1 ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
              </button>
              <MessageCircle className="w-4.5 h-4.5" />
              <Send className="w-4.5 h-4.5" />
            </div>
            <button type="button" onClick={() => setSaved((p) => ({ ...p, ig1: !p.ig1 }))}>
              <Bookmark className={`w-4.5 h-4.5 ${saved.ig1 ? 'fill-white text-white' : 'text-white'}`} />
            </button>
          </div>

          <div className="px-2.5 text-[10px] space-y-0.5">
            <div className="font-semibold">{liked.ig1 ? '1,285 likes' : '1,284 likes'}</div>
            <div>
              <span className="font-semibold">optitech.showroom </span>
              <span className="text-neutral-300">Unboxing {product.name} · Smooth 120Hz display & pro lenses.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="h-9 border-t border-white/10 grid grid-cols-5 items-center justify-items-center shrink-0 text-white">
        <Home className="w-4 h-4" />
        <Search className="w-4 h-4 text-neutral-400" />
        <Film className="w-4 h-4 text-neutral-400" />
        <ShoppingBag className="w-4 h-4 text-neutral-400" />
        <User className="w-4 h-4 text-neutral-400" />
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. Realistic YouTube Mobile App
 * ========================================================================== */
const RealYouTubeApp: React.FC<{ product: PhoneProduct }> = ({ product }) => {
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [subscribed, setSubscribed] = useState(false);

  const videos = [
    {
      title: `${product.name} Full Camera & Speed Test!`,
      channel: 'MKBHD · Tech',
      views: '2.4M views · 2 days ago',
      dur: '14:22',
      grad: 'from-rose-600 via-red-800 to-neutral-950',
    },
    {
      title: 'Kampala 4K HDR Drone Tour · Night Mode',
      channel: 'East Africa 4K',
      views: '418K views · 1 week ago',
      dur: '08:45',
      grad: 'from-amber-500 via-orange-700 to-slate-950',
    },
    {
      title: 'Top 10 Hidden Settings You Should Turn On',
      channel: 'OptiTech Tips',
      views: '129K views · 3 days ago',
      dur: '10:15',
      grad: 'from-sky-500 via-indigo-700 to-slate-950',
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#0f0f0f] text-white min-h-0">
      {/* YouTube Header */}
      <div className="px-3 py-2 flex items-center justify-between border-b border-white/10 shrink-0">
        <div className="flex items-center gap-1">
          <span className="w-5 h-3.5 rounded-[4px] bg-[#ff0000] flex items-center justify-center">
            <Play className="w-2.5 h-2.5 fill-white text-white ml-0.5" />
          </span>
          <span className="text-[13px] font-bold tracking-tight">YouTube</span>
        </div>
        <div className="flex items-center gap-2.5 text-neutral-200">
          <Tv className="w-3.5 h-3.5" />
          <Bell className="w-3.5 h-3.5" />
          <Search className="w-3.5 h-3.5" />
        </div>
      </div>

      {playingIdx !== null ? (
        <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
          <div className={`h-36 bg-gradient-to-br ${videos[playingIdx].grad} relative flex flex-col items-center justify-center p-3`}>
            <button
              type="button"
              onClick={() => setPlayingIdx(null)}
              className="absolute top-2 left-2 w-6 h-6 rounded-full bg-black/55 flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              className="w-10 h-10 rounded-full bg-black/60 flex items-center justify-center"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/25">
              <div className="w-2/5 h-full bg-[#ff0000]" />
            </div>
          </div>

          <div className="p-2.5 space-y-2">
            <div className="text-[12px] font-bold leading-snug">{videos[playingIdx].title}</div>
            <div className="text-[9.5px] text-neutral-400">{videos[playingIdx].views}</div>
            <div className="flex items-center justify-between py-1.5 border-y border-white/10">
              <span className="text-[10.5px] font-semibold">{videos[playingIdx].channel}</span>
              <button
                type="button"
                onClick={() => setSubscribed((v) => !v)}
                className={`px-3 py-1 rounded-full text-[9.5px] font-bold ${
                  subscribed ? 'bg-white/15 text-white' : 'bg-white text-black'
                }`}
              >
                {subscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto no-scrollbar pb-2">
          <div className="px-2.5 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[9.5px]">
            {['All', 'Tech', 'Music', 'Gaming', '4K HDR'].map((c, i) => (
              <span
                key={c}
                className={`px-2.5 py-1 rounded-lg shrink-0 font-medium ${
                  i === 0 ? 'bg-white text-black' : 'bg-white/10 text-white'
                }`}
              >
                {c}
              </span>
            ))}
          </div>

          <div className="space-y-3 mt-1">
            {videos.map((v, idx) => (
              <button
                key={v.title}
                type="button"
                onClick={() => {
                  setPlayingIdx(idx);
                  setIsPlaying(true);
                }}
                className="w-full text-left block"
              >
                <div className={`h-28 bg-gradient-to-br ${v.grad} relative flex items-center justify-center`}>
                  <span className="w-9 h-9 rounded-full bg-black/50 flex items-center justify-center">
                    <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                  </span>
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[8.5px] font-mono tabular-nums">
                    {v.dur}
                  </span>
                </div>
                <div className="px-2.5 pt-1.5 flex items-start gap-2">
                  <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-[9px] font-bold shrink-0">
                    {v.channel[0]}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold text-white leading-tight line-clamp-2">
                      {v.title}
                    </div>
                    <div className="text-[9px] text-neutral-400 mt-0.5">
                      {v.channel} · {v.views}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 6. Realistic TikTok Vertical Feed
 * ========================================================================== */
const RealTikTokApp: React.FC<{ product: PhoneProduct }> = ({ product }) => {
  const [idx, setIdx] = useState(0);
  const [liked, setLiked] = useState(true);
  const clips = [
    {
      handle: '@optitech.ug',
      caption: `Testing ${product.name} live in 3D! Smooth screen & crisp optics #kampala #tech`,
      likes: '48.2K',
      comments: '912',
      bg: 'from-[#1f0b2e] via-[#0f172a] to-[#082f49]',
    },
    {
      handle: '@kampala.gadgets',
      caption: 'Wait until you see the night zoom test on this camera #unboxing #review',
      likes: '19.4K',
      comments: '340',
      bg: 'from-[#064e3b] via-[#0f172a] to-[#1e1b4b]',
    },
  ];
  const cur = clips[idx % clips.length];

  return (
    <div
      onClick={() => setIdx((i) => i + 1)}
      className={`flex-1 flex flex-col justify-between bg-gradient-to-b ${cur.bg} text-white p-3 relative overflow-hidden cursor-pointer`}
    >
      <div className="flex items-center justify-center gap-4 text-[10.5px] font-semibold">
        <span className="text-white/60">Following</span>
        <span className="text-white border-b-2 border-white pb-0.5">For You</span>
      </div>

      <div className="my-auto text-center pointer-events-none">
        <div className="text-[11px] font-bold text-white/85">Tap for next Reel</div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-[11px] font-bold">{cur.handle}</div>
          <p className="text-[9.5px] text-white/90 leading-snug">{cur.caption}</p>
          <div className="text-[8.5px] text-white/75 flex items-center gap-1">
            <Music2 className="w-3 h-3" />
            <span className="truncate">Original Sound · {product.brand} Studio</span>
          </div>
        </div>

        <div
          className="flex flex-col items-center gap-2.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setLiked((v) => !v)}
            className="flex flex-col items-center"
          >
            <Heart className={`w-5 h-5 ${liked ? 'fill-[#fe2c55] text-[#fe2c55]' : 'text-white'}`} />
            <span className="text-[8.5px] mt-0.5">{cur.likes}</span>
          </button>
          <div className="flex flex-col items-center">
            <MessageCircle className="w-5 h-5" />
            <span className="text-[8.5px] mt-0.5">{cur.comments}</span>
          </div>
          <Share2 className="w-4.5 h-4.5" />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. Realistic Chrome (Android) & Safari (iOS)
 * ========================================================================== */
const RealBrowserApp: React.FC<{
  osStyle: 'oneui' | 'ios' | 'hios';
  product: PhoneProduct;
  onLaunchApp?: (app: SocialOrStoreAppId) => void;
}> = ({ osStyle, product, onLaunchApp }) => {
  const isSafari = osStyle === 'ios';
  const [urlInput, setUrlInput] = useState('optitech.ug/showroom');
  const [page, setPage] = useState<'newtab' | 'optitech' | 'search'>('newtab');

  return (
    <div className={`flex-1 flex flex-col ${isSafari ? 'bg-[#1c1c1e]' : 'bg-[#202124]'} text-white min-h-0`}>
      {!isSafari && (
        <div className="px-2.5 py-1.5 bg-[#202124] border-b border-white/10 flex items-center gap-1.5 shrink-0">
          <div className="flex-1 h-7 rounded-full bg-[#303134] px-2.5 flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setPage('optitech')}
              className="bg-transparent text-[10px] text-white outline-none w-full"
            />
          </div>
          <span className="w-5 h-5 rounded border border-white/50 text-[8.5px] font-bold flex items-center justify-center">
            3
          </span>
          <MoreVertical className="w-3.5 h-3.5 text-neutral-300" />
        </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-3">
        {page === 'newtab' ? (
          <>
            <div className="text-center pt-2">
              {isSafari ? (
                <div className="text-[14px] font-bold text-white">Favorites</div>
              ) : (
                <div className="text-[22px] font-bold tracking-tight">
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-[#EA4335]">o</span>
                  <span className="text-[#FBBC05]">o</span>
                  <span className="text-[#4285F4]">g</span>
                  <span className="text-[#34A853]">l</span>
                  <span className="text-[#EA4335]">e</span>
                </div>
              )}
            </div>

            {!isSafari && (
              <div className="h-8 rounded-full bg-[#303134] px-3 flex items-center gap-2 text-[10px] text-neutral-400">
                <Search className="w-3.5 h-3.5" />
                <span>Search or type URL</span>
              </div>
            )}

            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'OptiTech', glyph: 'OS', bg: 'bg-indigo-600', action: () => setPage('optitech') },
                { label: 'Facebook', glyph: 'f', bg: 'bg-[#1877F2]', action: () => onLaunchApp?.('facebook') },
                { label: 'YouTube', glyph: '▶', bg: 'bg-[#FF0000]', action: () => onLaunchApp?.('youtube') },
                { label: 'WhatsApp', glyph: 'WA', bg: 'bg-[#25D366]', action: () => onLaunchApp?.('whatsapp') },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={s.action}
                  className="flex flex-col items-center gap-1"
                >
                  <span className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center text-xs font-black text-white`}>
                    {s.glyph}
                  </span>
                  <span className="text-[8.5px] text-neutral-300 truncate w-full">{s.label}</span>
                </button>
              ))}
            </div>

            {isSafari && (
              <div className="rounded-2xl bg-[#2c2c2e] p-2.5 flex items-center gap-2.5 text-[10px]">
                <Shield className="w-4 h-4 text-[#0A84FF] shrink-0" />
                <span className="text-neutral-200 leading-snug">
                  Privacy Report · Safari prevented 24 trackers on {product.name}.
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setPage('newtab')}
              className="text-[10px] text-sky-400 font-semibold flex items-center gap-0.5"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Start Page</span>
            </button>
            <div className="rounded-2xl bg-white/[0.07] border border-white/10 p-3 space-y-1.5">
              <div className="text-[12px] font-bold text-white">{product.name} · Official Specs</div>
              <div className="text-[10px] text-neutral-300">{product.processor}</div>
              <div className="text-[10px] text-neutral-300">{product.display}</div>
              <div className="text-[10px] text-emerald-300 font-medium">{product.battery}</div>
            </div>
          </div>
        )}
      </div>

      {/* Authentic iOS Safari Bottom Address Bar */}
      {isSafari && (
        <div className="px-2.5 py-1.5 bg-[#242426] border-t border-white/10 space-y-1 shrink-0">
          <div className="h-7 rounded-xl bg-[#3a3a3c] px-2.5 flex items-center justify-between text-[10px]">
            <Lock className="w-3 h-3 text-neutral-300" />
            <span className="truncate mx-2 text-white">{urlInput}</span>
            <RefreshCw className="w-3 h-3 text-neutral-300" />
          </div>
          <div className="flex items-center justify-around text-[#0A84FF] pt-0.5">
            <ChevronLeft className="w-4 h-4" />
            <ChevronRight className="w-4 h-4 opacity-40" />
            <Share2 className="w-3.5 h-3.5" />
            <Bookmark className="w-3.5 h-3.5" />
            <Compass className="w-3.5 h-3.5" />
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 8. Realistic Spotify & My Files Utility
 * ========================================================================== */
const RealSpotifyApp: React.FC = () => {
  const [playing, setPlaying] = useState(true);
  const [trackIdx, setTrackIdx] = useState(0);
  const tracks = [
    { title: 'Kampala Nights', artist: 'Afrobeats Mix · Hi-Res' },
    { title: 'Titanium Horizon', artist: 'Showroom Acoustics' },
    { title: 'Midnight Cruise', artist: 'Lo-Fi Beats' },
  ];
  const cur = tracks[trackIdx % tracks.length];

  return (
    <div className="flex-1 flex flex-col justify-between bg-gradient-to-b from-[#1a472a] via-[#121212] to-[#0a0a0a] text-white p-3">
      <div className="flex items-center justify-between text-[10px] text-neutral-300">
        <span>PLAYING FROM PLAYLIST</span>
        <MoreHorizontal className="w-4 h-4" />
      </div>

      <div className="w-28 h-28 mx-auto rounded-xl bg-gradient-to-br from-[#1DB954] via-emerald-700 to-black shadow-2xl flex items-center justify-center">
        <Music2 className="w-12 h-12 text-white" />
      </div>

      <div className="space-y-2.5">
        <div>
          <div className="text-[13px] font-bold truncate">{cur.title}</div>
          <div className="text-[10px] text-neutral-400 truncate">{cur.artist}</div>
        </div>
        <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
          <div className="w-1/2 h-full bg-[#1DB954]" />
        </div>
        <div className="flex items-center justify-center gap-5">
          <button type="button" onClick={() => setTrackIdx((i) => (i + tracks.length - 1) % tracks.length)}>
            <SkipBack className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center"
          >
            {playing ? <Pause className="w-5 h-5 fill-black" /> : <Play className="w-5 h-5 fill-black ml-0.5" />}
          </button>
          <button type="button" onClick={() => setTrackIdx((i) => (i + 1) % tracks.length)}>
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

const RealFilesApp: React.FC<{ product: PhoneProduct }> = ({ product }) => (
  <div className="flex-1 flex flex-col bg-[#121316] text-white p-3 space-y-2.5 overflow-y-auto no-scrollbar">
    <div className="flex items-center justify-between">
      <span className="text-[13px] font-bold">My Files</span>
      <Search className="w-4 h-4 text-neutral-400" />
    </div>
    <div className="rounded-2xl bg-white/[0.06] p-2.5 space-y-1.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-semibold">Internal Storage</span>
        <span className="text-neutral-300 tabular-nums">{product.storage}</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
        <div className="w-[34%] h-full bg-sky-400 rounded-full" />
      </div>
      <div className="text-[9px] text-neutral-400">Clean storage · Verified original NAND</div>
    </div>
    <div className="grid grid-cols-2 gap-2 text-[10px]">
      {[
        { name: 'Images', count: '148 files', icon: ImageIcon, color: 'text-rose-400' },
        { name: 'Videos', count: '19 files', icon: Film, color: 'text-amber-400' },
        { name: 'Downloads', count: '24 files', icon: Download, color: 'text-sky-400' },
        { name: 'Documents', count: '12 files', icon: Folder, color: 'text-emerald-400' },
      ].map((f) => {
        const Icon = f.icon;
        return (
          <div key={f.name} className="rounded-xl bg-white/[0.05] border border-white/[0.08] p-2 flex items-center gap-2">
            <Icon className={`w-4 h-4 ${f.color} shrink-0`} />
            <div className="min-w-0">
              <div className="font-semibold truncate">{f.name}</div>
              <div className="text-[8.5px] text-neutral-400">{f.count}</div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

/* ============================================================================
 * Unified Router for Realistic Mobile Apps
 * ========================================================================== */
export const RealisticMobileAppView: React.FC<RealisticMobileAppProps> = ({
  appId,
  osStyle,
  product,
  compact,
  onLaunchApp,
}) => {
  switch (appId) {
    case 'playstore':
      return (
        <RealAppStoreView
          osStyle={osStyle}
          product={product}
          compact={compact}
          onLaunchApp={onLaunchApp}
        />
      );
    case 'facebook':
      return <RealFacebookApp product={product} />;
    case 'whatsapp':
      return <RealWhatsAppApp product={product} />;
    case 'instagram':
      return <RealInstagramApp product={product} />;
    case 'youtube':
      return <RealYouTubeApp product={product} />;
    case 'tiktok':
      return <RealTikTokApp product={product} />;
    case 'chrome':
      return <RealBrowserApp osStyle={osStyle} product={product} onLaunchApp={onLaunchApp} />;
    case 'spotify':
      return <RealSpotifyApp />;
    case 'files':
      return <RealFilesApp product={product} />;
    default:
      return null;
  }
};

/* ============================================================================
 * Shared Authentic App Brand Icons (Facebook, WhatsApp, Instagram, YouTube, TikTok, Spotify, Files)
 * ========================================================================== */
export const RealisticSocialIcon: React.FC<{
  id: 'facebook' | 'whatsapp' | 'instagram' | 'youtube' | 'tiktok' | 'spotify' | 'files';
  shapeClass?: string;
}> = ({ id, shapeClass = 'w-10 h-10 rounded-[32%]' }) => {
  const base = `${shapeClass} flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.38)] overflow-hidden relative transition-transform group-hover:scale-105 group-active:scale-95`;

  switch (id) {
    case 'facebook':
      return (
        <div className={`${base} bg-[#1877F2]`}>
          <span className="text-white font-black text-[18px] leading-none translate-y-[1px]">f</span>
        </div>
      );
    case 'whatsapp':
      return (
        <div className={`${base} bg-gradient-to-br from-[#25D366] to-[#128C7E]`}>
          <MessageCircle className="w-[56%] h-[56%] text-white fill-white" />
        </div>
      );
    case 'instagram':
      return (
        <div className={`${base} bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]`}>
          <div className="w-[56%] h-[56%] rounded-[28%] border-[2px] border-white flex items-center justify-center relative">
            <span className="w-[46%] h-[46%] rounded-full border-[2px] border-white" />
            <span className="absolute top-[14%] right-[14%] w-[14%] h-[14%] rounded-full bg-white" />
          </div>
        </div>
      );
    case 'youtube':
      return (
        <div className={`${base} bg-white`}>
          <div className="w-[68%] h-[48%] rounded-[5px] bg-[#FF0000] flex items-center justify-center">
            <Play className="w-[46%] h-[46%] text-white fill-white ml-0.5" />
          </div>
        </div>
      );
    case 'tiktok':
      return (
        <div className={`${base} bg-[#09090b]`}>
          <Music2 className="w-[54%] h-[54%] text-white drop-shadow-[-1.5px_-1px_0_#25F4EE]" />
        </div>
      );
    case 'spotify':
      return (
        <div className={`${base} bg-[#1DB954]`}>
          <Music2 className="w-[54%] h-[54%] text-black" />
        </div>
      );
    case 'files':
      return (
        <div className={`${base} bg-gradient-to-br from-[#f59e0b] to-[#d97706]`}>
          <Folder className="w-[54%] h-[54%] text-white fill-white/85" />
        </div>
      );
  }
};
