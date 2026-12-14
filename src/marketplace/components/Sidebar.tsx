import React from 'react';
import {
  Home,
  Store,
  Box,
  BookOpen,
  Bot,
  Briefcase,
  Laptop,
  Shirt,
  Armchair,
  Sparkles,
  Bike,
  Wine,
  Hammer,
  Building2,
  Car,
  LayoutGrid,
  ArrowRight,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  onOpenStoreModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  selectedCategory,
  setSelectedCategory,
  onOpenStoreModal,
}) => {
  const topNavItems = [
    { id: 'Home', label: 'Home', icon: Home },
    { id: 'Marketplace', label: 'Marketplace', icon: Store },
    { id: '3D Showroom', label: '3D Showroom', icon: Box },
    { id: 'Catalogues', label: 'Catalogues', icon: BookOpen },
    { id: 'AI Agents', label: 'AI Agents', icon: Bot },
    { id: 'For Sellers', label: 'For Sellers', icon: Briefcase },
  ];

  const categoryItems = [
    { id: 'Electronics', label: 'Electronics', icon: Laptop },
    { id: 'Fashion & Apparel', label: 'Fashion & Apparel', icon: Shirt },
    { id: 'Home & Living', label: 'Home & Living', icon: Armchair },
    { id: 'Beauty & Personal Care', label: 'Beauty & Personal Care', icon: Sparkles },
    { id: 'Sports & Outdoors', label: 'Sports & Outdoors', icon: Bike },
    { id: 'Food & Beverages', label: 'Food & Beverages', icon: Wine },
    { id: 'Construction & Tools', label: 'Construction & Tools', icon: Hammer },
    { id: 'Real Estate', label: 'Real Estate', icon: Building2 },
    { id: 'Automotive', label: 'Automotive', icon: Car },
    { id: 'More', label: 'More', icon: LayoutGrid },
  ];

  return (
    <aside className="w-52 shrink-0 flex flex-col justify-between py-3 px-2.5 bg-[#f4f0e8] dark:bg-[#090c13] border-r border-stone-200/90 dark:border-white/[0.07] min-h-[calc(100vh-62px)] select-none">
      <div>
        {/* Top Nav List */}
        <div className="flex flex-col gap-1">
          {topNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSelectedCategory(null);
                }}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-amber-100/90 dark:bg-[#231b0e] text-amber-900 dark:text-amber-400 border border-amber-500/45 dark:border-amber-500/40 shadow-xs dark:shadow-[0_0_15px_rgba(234,179,8,0.15)] font-semibold'
                    : 'text-stone-600 dark:text-neutral-400 hover:text-stone-950 dark:hover:text-white hover:bg-white/75 dark:hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-neutral-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Categories Section Header */}
        <div className="pt-3 mt-2 border-t border-stone-200/90 dark:border-white/[0.06]">
          <span className="block px-3 mb-1.5 text-[9px] font-bold tracking-widest text-stone-500 dark:text-neutral-400 uppercase">
            CATEGORIES
          </span>

          {/* Categories List */}
          <div className="flex flex-col gap-0.5">
            {categoryItems.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(isSelected ? null : cat.id);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-normal transition-colors text-left cursor-pointer ${
                    isSelected
                      ? 'text-amber-900 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-500/10 font-semibold'
                      : 'text-stone-600 dark:text-neutral-400 hover:text-stone-950 dark:hover:text-neutral-200 hover:bg-white/70 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-neutral-400'}`} />
                  <span className="truncate">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom CTA Card: Create Your 3D Store */}
      <div className="pt-3">
        <div
          onClick={onOpenStoreModal}
          className="relative overflow-hidden rounded-2xl border border-amber-500/40 dark:border-amber-500/30 hover:border-amber-600 dark:hover:border-amber-400 shadow-md dark:shadow-lg hover:shadow-[0_10px_24px_rgba(180,120,20,0.16)] dark:hover:shadow-[0_0_20px_rgba(234,179,8,0.25)] transition-all cursor-pointer bg-gradient-to-b from-[#fffdf7] via-[#f9f3e3] to-[#f3ead4] dark:from-[#16130b] dark:via-[#0d0f17] dark:to-[#080a10] p-3 text-center select-none group flex flex-col items-center justify-between"
        >
          {/* Glowing 3D Cube Graphic */}
          <div className="w-full h-16 relative flex items-center justify-center rounded-xl mkt-media-stage p-1 dark:bg-transparent dark:border-0 dark:shadow-none">
            <img
              src="/assets/home_v2/sidebar_store_cube.png"
              alt="3D Store Cube"
              className="h-full object-contain drop-shadow-[0_4px_12px_rgba(234,179,8,0.4)] group-hover:scale-105 transition-transform"
            />
          </div>

          {/* Card Text */}
          <div className="mt-2">
            <h4 className="text-xs font-bold text-stone-900 dark:text-white group-hover:text-amber-800 dark:group-hover:text-amber-300 transition-colors">
              Create Your 3D Store
            </h4>
            <p className="text-[9.5px] text-stone-600 dark:text-neutral-300 mt-0.5 leading-snug">
              Showcase your products in 3D and reach the world.
            </p>
          </div>

          {/* Clear Interactive Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenStoreModal?.();
            }}
            className="w-full mt-2 py-1 px-3 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-[10px] flex items-center justify-center gap-1 shadow-[0_0_10px_rgba(234,179,8,0.3)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3 h-3 text-neutral-950" />
          </button>
        </div>
      </div>
    </aside>
  );
};
