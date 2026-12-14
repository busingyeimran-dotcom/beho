import React, { useState } from 'react';
import {
  ChevronLeft,
  Plus,
  Play,
  Check,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import {
  ACCESSORIES,
  CAR_UPGRADES,
  LAPTOP_ACCESSORIES,
  PhoneProduct,
  formatUgx,
} from '../data/catalog';
import { AndroidAppId, OneUIPhoneOS } from './OneUIPhoneOS';
import { ProductOSRouter } from './DeviceOSExperiences';

export type { AndroidAppId };

interface Screen2RealExperienceProps {
  product: PhoneProduct;
  onOpenFullPhone: (initialApp?: AndroidAppId) => void;
  onJumpToCustomize: () => void;
  onBackToScan: () => void;
}

export const Screen2RealExperience: React.FC<Screen2RealExperienceProps> = ({
  product,
  onOpenFullPhone,
  onJumpToCustomize,
  onBackToScan,
}) => {
  const [topTab, setTopTab] = useState<'experience' | 'camera' | 'accessories'>('experience');
  const [activeApp, setActiveApp] = useState<AndroidAppId>('home');

  const isCar = product.category === 'Cars' || product.cameraLayout === 'car';
  const isLaptop = product.category === 'Laptops' || product.cameraLayout === 'laptop';
  const isIphone = product.cameraLayout === 'iphone-11';
  const isTecno = product.cameraLayout === 'tecno-camon20';

  const handleTopTabClick = (tab: 'experience' | 'camera' | 'accessories') => {
    setTopTab(tab);
    if (tab === 'camera') setActiveApp(isCar ? 'settings' : 'camera');
    else if (tab === 'experience') setActiveApp('home');
  };

  const handleAppChange = (app: AndroidAppId) => {
    setActiveApp(app);
    if ((!isCar && app === 'camera') || (isCar && app === 'settings')) setTopTab('camera');
    else if (topTab !== 'experience') setTopTab('experience');
  };

  const gearList = isCar
    ? CAR_UPGRADES.slice(0, 3)
    : isLaptop
    ? LAPTOP_ACCESSORIES.slice(0, 3)
    : ACCESSORIES.slice(0, 3);

  const accessoriesOverlay =
    topTab === 'accessories' ? (
      <div className="flex-1 bg-slate-950/92 p-3 flex flex-col justify-between overflow-y-auto no-scrollbar">
        <div>
          <p className="text-xs font-bold text-sky-300">
            {isCar ? 'Vehicle Packages' : isLaptop ? 'Laptop Gear' : 'Compatible Gear'}
          </p>
          <p className="text-[10px] text-slate-400 mb-2">Matched for {product.name}</p>
          <div className="space-y-1.5">
            {gearList.map((acc) => (
              <div
                key={acc.id}
                className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2"
              >
                <span className="text-[10px] font-medium text-white truncate">{acc.name}</span>
                <span className="text-[10px] font-bold text-[#f4c84a] tabular-nums shrink-0">
                  {formatUgx(acc.priceUgx)}
                </span>
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={onJumpToCustomize}
          className="w-full py-2 mt-2 rounded-full bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 transition-colors"
        >
          {isCar ? 'Open Vehicle Studio' : 'Open Customizer'}
        </button>
      </div>
    ) : undefined;

  const tabs = isCar
    ? [
        { id: 'experience' as const, label: 'Cockpit OS' },
        { id: 'camera' as const, label: 'Condition' },
        { id: 'accessories' as const, label: 'Upgrades' },
      ]
    : isLaptop
    ? [
        { id: 'experience' as const, label: 'Windows 11' },
        { id: 'camera' as const, label: 'Webcam' },
        { id: 'accessories' as const, label: 'Laptop Gear' },
      ]
    : [
        { id: 'experience' as const, label: 'Phone Experience' },
        { id: 'camera' as const, label: 'Camera' },
        { id: 'accessories' as const, label: 'Accessories' },
      ];

  const cardHeadline = product.craftedUI
    ? `Try Real ${product.craftedUI.osVersionLabel.split('·')[0].trim()} UI`
    : isCar
    ? `Try Real ${product.brand} Cockpit`
    : isLaptop
    ? 'Try Real Windows 11 Desktop'
    : isIphone
    ? 'Try Real iOS 17 Experience'
    : isTecno
    ? 'Try Real HiOS 13 Experience'
    : 'Try Real Android Experience';

  const cardSubtitle = product.craftedUI
    ? `Crafted for ${product.name} · ${product.craftedUI.detectedApps.length} real apps & settings`
    : isCar
    ? 'Start engine, test Sport mode, inspect used scratches...'
    : isLaptop
    ? 'Check Intel specs, storage health, Edge & webcam...'
    : isIphone
    ? 'Navigate iPhone apps, 86% battery health & triple cam...'
    : isTecno
    ? 'Test 64MP Night Cam, Carlcare & condition report...'
    : 'Navigate apps, open settings, check storage, and more...';

  const ctaLabel = isCar ? 'Open Full Cockpit' : isLaptop ? 'Open Full Laptop' : 'Open Full Phone';

  const frameClass = isCar
    ? 'w-full max-w-[334px] h-[278px] rounded-[20px] p-[5px] bg-gradient-to-b from-slate-600 via-slate-800 to-slate-950 shadow-[0_24px_50px_rgba(0,0,0,0.82)] flex flex-col relative'
    : isLaptop
    ? 'w-full max-w-[336px] h-[272px] rounded-t-[16px] rounded-b-[6px] p-[5px] bg-gradient-to-b from-slate-500 via-slate-700 to-slate-900 shadow-[0_24px_50px_rgba(0,0,0,0.82)] flex flex-col relative'
    : isIphone
    ? 'w-[238px] h-full max-h-[390px] rounded-[28px] p-[5px] bg-gradient-to-b from-[#697c6e] via-[#3c4a40] to-[#263029] shadow-[0_24px_50px_rgba(0,0,0,0.78)] flex flex-col relative'
    : isTecno
    ? 'w-[238px] h-full max-h-[390px] rounded-[20px] p-[4.5px] bg-gradient-to-b from-[#334155] via-[#1e2430] to-[#0f172a] shadow-[0_24px_50px_rgba(0,0,0,0.78)] flex flex-col relative'
    : 'w-[238px] h-full max-h-[390px] rounded-[18px] p-[4.5px] bg-gradient-to-b from-[#d1c9bc] via-[#7c756a] to-[#4a453f] shadow-[0_24px_50px_rgba(0,0,0,0.78)] flex flex-col relative';

  return (
    <div className="flex flex-col h-full px-4 pt-1 pb-2.5 text-slate-900 dark:text-white select-none overflow-hidden">
      {/* Top Bar: < | + */}
      <div className="flex items-center justify-between mb-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (activeApp !== 'home' || topTab !== 'experience') {
              setActiveApp('home');
              setTopTab('experience');
            } else {
              onBackToScan();
            }
          }}
          title="Back"
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-slate-200/75 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onOpenFullPhone(activeApp)}
          title="Open expanded simulator"
          className="w-8 h-8 mr-9 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-slate-200/75 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* 3 Segmented Pill Tabs */}
      <div className="grid grid-cols-3 gap-2 mb-3 shrink-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => handleTopTabClick(t.id)}
            className={`py-2 px-2 rounded-full text-[11px] font-semibold transition-all whitespace-nowrap truncate ${
              topTab === t.id
                ? 'bg-gradient-to-r from-[#3b82f6] to-[#4f46e5] text-white shadow-[0_4px_16px_rgba(59,130,246,0.42)] dark:shadow-[0_4px_16px_rgba(59,130,246,0.5)]'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/90 shadow-xs dark:shadow-none dark:bg-[#12172b] dark:text-slate-200 dark:hover:bg-white/12 dark:border-white/15'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Center Device Stage */}
      <div className="flex-1 min-h-[245px] flex flex-col items-center justify-center relative my-1">
        <div
          className="absolute bottom-0 w-56 h-8 rounded-full pointer-events-none blur-md"
          style={{
            background: 'radial-gradient(ellipse, rgba(79,107,255,0.28) 0%, transparent 72%)',
          }}
        />

        <div
          className={frameClass}
          style={{
            transform: isCar || isLaptop ? 'perspective(900px) rotateX(2deg)' : 'perspective(900px) rotateY(-4deg)',
          }}
        >
          <div
            className={`flex-1 overflow-hidden relative flex flex-col bg-black border border-black ${
              isIphone ? 'rounded-[23px]' : isLaptop ? 'rounded-[11px]' : 'rounded-[14px]'
            }`}
          >
            <ProductOSRouter
              product={product}
              activeApp={activeApp}
              onAppChange={handleAppChange}
              compact
              overrideOverlay={accessoriesOverlay}
              renderSamsung={() => (
                <OneUIPhoneOS
                  product={product}
                  activeApp={activeApp}
                  onAppChange={handleAppChange}
                  compact
                  overrideOverlay={accessoriesOverlay}
                />
              )}
            />
          </div>
          {isLaptop && (
            <div className="h-2.5 -mx-3 mt-0.5 rounded-b-xl bg-gradient-to-b from-slate-400 to-slate-700 flex items-center justify-center">
              <span className="w-10 h-1 rounded-full bg-slate-900/60" />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Floating Info Card */}
      <div
        onClick={() => onOpenFullPhone(activeApp)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onOpenFullPhone(activeApp);
        }}
        className="rounded-2xl bg-white/95 dark:bg-[#0e1326]/95 border border-slate-200/90 dark:border-white/14 p-3 mb-2.5 shrink-0 cursor-pointer hover:border-indigo-300 dark:hover:border-white/25 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.14)] dark:shadow-none transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
            <Check className="w-3 h-3 text-white stroke-[3]" />
          </span>
          <span className="text-[13px] font-bold text-slate-900 dark:text-white truncate">{cardHeadline}</span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-1.5 pl-0.5 text-[11px] text-slate-600 dark:text-slate-300/85 leading-snug">
          <div className="flex items-start gap-1.5 min-w-0">
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
            <span className="line-clamp-2">{cardSubtitle}</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
        </div>
      </div>

      {/* Bottom Primary Pill CTA */}
      <button
        type="button"
        onClick={() => onOpenFullPhone(activeApp)}
        className="w-full py-3 rounded-full bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#1d4ed8] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-[14px] font-semibold text-white shadow-[0_6px_22px_rgba(37,99,235,0.38)] dark:shadow-[0_6px_22px_rgba(37,99,235,0.45)] whitespace-nowrap shrink-0"
      >
        <Play className="w-4 h-4 fill-white" />
        <span>{ctaLabel}</span>
      </button>
    </div>
  );
};
