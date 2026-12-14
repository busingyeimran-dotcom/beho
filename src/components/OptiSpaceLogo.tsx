import React from 'react';
import { Wifi, BatteryFull, Signal } from 'lucide-react';
import { BehoIcon } from './BehoBrand';

export function OptiSpaceLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return <BehoIcon className={className} />;
}

export function PhoneStatusBar() {
  return (
    <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-semibold text-white select-none shrink-0 relative z-20">
      <span className="tabular-nums tracking-tight w-10">9:41</span>
      {/* Dynamic Island Pill */}
      <div className="w-[74px] h-[20px] bg-black rounded-full border border-white/10 shadow-inner flex items-center justify-end pr-2">
        <span className="w-2 h-2 rounded-full bg-[#111936] border border-indigo-400/30" />
      </div>
      <div className="flex items-center gap-1.5 w-12 justify-end text-white/90">
        <Signal className="w-3 h-3" />
        <Wifi className="w-3 h-3" />
        <BatteryFull className="w-3.5 h-3.5 fill-white/90" />
      </div>
    </div>
  );
}

interface PhoneBezelProps {
  children: React.ReactNode;
  isActive?: boolean;
  onFocus?: () => void;
  className?: string;
}

export function PhoneBezel({ children, isActive = false, onFocus, className = '' }: PhoneBezelProps) {
  return (
    <div
      onClick={onFocus}
      className={`relative rounded-[42px] p-[9px] phone-chassis transition-transform duration-300 ${
        isActive ? 'phone-chassis-active' : ''
      } ${className}`}
    >
      {/* Side Hardware Buttons */}
      <div className="hidden sm:block absolute -left-[2.5px] top-[92px] w-[2.5px] h-7 bg-slate-500/70 rounded-l-sm" />
      <div className="hidden sm:block absolute -left-[2.5px] top-[132px] w-[2.5px] h-11 bg-slate-500/70 rounded-l-sm" />
      <div className="hidden sm:block absolute -left-[2.5px] top-[184px] w-[2.5px] h-11 bg-slate-500/70 rounded-l-sm" />
      <div className="hidden sm:block absolute -right-[2.5px] top-[148px] w-[2.5px] h-14 bg-slate-500/70 rounded-r-sm" />

      {/* Inner Screen Glass */}
      <div className="relative w-full h-full rounded-[34px] overflow-hidden phone-screen-glass flex flex-col">
        <PhoneStatusBar />
        <div className="flex-1 min-h-0 flex flex-col relative">{children}</div>
        {/* Home Indicator */}
        <div className="h-3.5 flex items-center justify-center shrink-0 bg-transparent pointer-events-none">
          <div className="w-24 h-1 rounded-full bg-white/30" />
        </div>
      </div>
    </div>
  );
}
