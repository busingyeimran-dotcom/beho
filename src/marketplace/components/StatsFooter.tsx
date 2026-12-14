import React from 'react';
import { BehoBrandLockup } from '../../components/BehoBrand';

export const StatsFooter: React.FC = () => {
  return (
    <footer className="w-full mt-6 mb-2 relative rounded-2xl border border-[#d4af37]/30 bg-gradient-to-r from-[#050608] via-[#0c0a07] to-[#050608] shadow-[0_14px_34px_rgba(0,0,0,0.45)] overflow-hidden select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f2cf72]/70 to-transparent"
      />
      <div className="relative z-10 px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <BehoBrandLockup
          iconSize={26}
          wordmarkHeight={19}
          showTagline={true}
          className="shrink-0"
        />

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-6 gap-y-2 text-center sm:text-right">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-extrabold text-[#f2cf72] tabular-nums font-['Outfit']">
              1M+
            </span>
            <span className="text-[11px] font-medium text-stone-300">Happy Customers</span>
          </div>
          <span className="hidden sm:inline-block w-px h-3.5 bg-[#d4af37]/30" aria-hidden="true" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-extrabold text-[#f2cf72] tabular-nums font-['Outfit']">
              50K+
            </span>
            <span className="text-[11px] font-medium text-stone-300">Verified Sellers</span>
          </div>
          <span className="hidden sm:inline-block w-px h-3.5 bg-[#d4af37]/30" aria-hidden="true" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-extrabold text-[#f2cf72] tabular-nums font-['Outfit']">
              100+
            </span>
            <span className="text-[11px] font-medium text-stone-300">Countries</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
