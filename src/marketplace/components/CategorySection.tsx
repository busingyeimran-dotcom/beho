import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { useScrollPeekHint } from '../hooks/useScrollPeekHint';

interface CategorySectionProps {
  selectedCategory: string | null;
  onSelectCategory: (categoryName: string) => void;
  onViewAllCategories: () => void;
}

interface MasterCategory {
  id: string;
  name: string;
  image?: string;
  isMore?: boolean;
}

const CATEGORIES: MasterCategory[] = [
  {
    id: 'electronics',
    name: 'Electronics',
    image: '/assets/home_v2/new_cat_electronics.png',
  },
  {
    id: 'fashion',
    name: 'Fashion & Apparel',
    image: '/assets/home_v2/new_cat_fashion.png',
  },
  {
    id: 'homeliving',
    name: 'Home & Living',
    image: '/assets/home_v2/new_cat_homeliving.png',
  },
  {
    id: 'beauty',
    name: 'Beauty & Personal Care',
    image: '/assets/home_v2/new_cat_beauty.png',
  },
  {
    id: 'sports',
    name: 'Sports & Outdoors',
    image: '/assets/home_v2/new_cat_sports.png',
  },
  {
    id: 'food',
    name: 'Food & Beverages',
    image: '/assets/home_v2/new_cat_food.png',
  },
  {
    id: 'tools',
    name: 'Construction & Tools',
    image: '/assets/home_v2/new_cat_tools.png',
  },
  {
    id: 'realestate',
    name: 'Real Estate',
    image: '/assets/home_v2/new_cat_realestate.png',
  },
  {
    id: 'automotive',
    name: 'Automotive',
    image: '/assets/home_v2/new_cat_automotive.png',
  },
  {
    id: 'more',
    name: 'More',
    isMore: true,
  },
];

export const CategorySection: React.FC<CategorySectionProps> = ({
  selectedCategory,
  onSelectCategory,
  onViewAllCategories,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Scroll-triggered to-and-fro peek revealing 2 more category cards to the right then returning left and stopping
  useScrollPeekHint(railRef, sectionRef, {
    panelsToPeek: 2,
    panelStepPx: 144,
    delayMs: 140,
  });

  const updateScroll = () => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScroll();
    const el = railRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      el.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const scrollByStep = (dir: 'left' | 'right') => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.6));
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} className="relative w-full my-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5 px-1">
        <div className="text-left">
          <h2 className="text-base sm:text-lg lg:text-xl font-bold text-stone-900 dark:text-white tracking-tight font-['Outfit']">
            Shop by Category
          </h2>
          <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
            Everything you need, in one place.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByStep('left')}
              disabled={!canScrollLeft}
              aria-label="Scroll categories left"
              className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                canScrollLeft
                  ? 'bg-white dark:bg-[#131826] border-amber-500/40 text-stone-800 dark:text-amber-300'
                  : 'bg-stone-100 dark:bg-white/[0.03] border-stone-200 dark:border-white/10 text-stone-400 dark:text-neutral-600 opacity-50 cursor-default'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep('right')}
              disabled={!canScrollRight}
              aria-label="Scroll categories right"
              className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                canScrollRight
                  ? 'bg-white dark:bg-[#131826] border-amber-500/40 text-stone-800 dark:text-amber-300'
                  : 'bg-stone-100 dark:bg-white/[0.03] border-stone-200 dark:border-white/10 text-stone-400 dark:text-neutral-600 opacity-50 cursor-default'
              }`}
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onViewAllCategories}
            className="flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 transition-colors group cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* Horizontally Scrollable Category Cards Strip (With Scroll-Triggered 2-Panel Peek Hint) */}
      <div
        ref={railRef}
        className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 no-scrollbar scroll-smooth"
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.name;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                if (cat.isMore) {
                  onViewAllCategories();
                } else {
                  onSelectCategory(cat.name);
                }
              }}
              className={`group relative rounded-2xl bg-white dark:bg-gradient-to-b dark:from-[#111522] dark:to-[#090c14] border p-2 flex flex-col items-center justify-between transition-transform duration-150 w-[112px] sm:w-[132px] lg:w-[144px] shrink-0 snap-start min-h-[115px] sm:min-h-[124px] cursor-pointer shadow-[0_6px_18px_rgba(32,22,8,0.06)] dark:shadow-md hover:scale-[1.02] active:scale-[0.98] select-none ${
                isSelected
                  ? 'border-amber-600 dark:border-amber-400 ring-2 ring-amber-500/40 dark:ring-amber-400/50 bg-amber-50/70 dark:bg-[#192030]'
                  : 'border-stone-200/90 dark:border-white/10 hover:border-amber-500/70 dark:hover:border-amber-400/50'
              }`}
            >
              <div className="w-full h-16 sm:h-20 flex items-center justify-center overflow-hidden rounded-xl relative mkt-media-stage">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover mkt-dark-card-img group-hover:scale-105 transition-transform duration-200"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform duration-150">
                    <LayoutGrid className="w-5 h-5 text-amber-400" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 dark:from-black/60 via-transparent to-transparent pointer-events-none" />
              </div>

              <span className="text-[10px] sm:text-[11px] font-bold text-stone-800 dark:text-neutral-200 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors tracking-tight text-center mt-2 truncate w-full px-0.5">
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
