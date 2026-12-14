import React from 'react';
import { Box, Cpu, Sparkles } from 'lucide-react';
import type { AgentProductFact } from '../agent/types';

interface AgentVisualProductDeckProps {
  products: AgentProductFact[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
  isDark?: boolean;
  onAskAboutProduct: (product: AgentProductFact) => void;
  onInspectProduct?: (product: AgentProductFact) => void;
}

/**
 * High-end visual product card showcase rendered directly inside the AI messenger stream
 * when the customer asks about the catalogue, recommendations, or affordable picks.
 */
export const AgentVisualProductDeck: React.FC<AgentVisualProductDeckProps> = ({
  products,
  title,
  subtitle,
  compact = false,
  isDark,
  onAskAboutProduct,
  onInspectProduct,
}) => {
  if (!products || products.length === 0) return null;

  const cardSurface =
    isDark === undefined
      ? 'bg-white border-slate-200/90 text-slate-900 dark:bg-[#0c1428] dark:border-sky-400/20 dark:text-slate-100'
      : isDark
      ? 'bg-[#0c1428] border-sky-400/20 text-slate-100'
      : 'bg-white border-slate-200/90 text-slate-900';

  const mutedText =
    isDark === undefined
      ? 'text-slate-500 dark:text-slate-400'
      : isDark
      ? 'text-slate-400'
      : 'text-slate-500';

  return (
    <div className="mt-2.5 w-full">
      {title && (
        <div className="mb-1.5 px-0.5 flex items-baseline justify-between gap-2">
          <div className="text-[11px] font-bold tracking-tight truncate">{title}</div>
          {subtitle && (
            <div className={`text-[10px] truncate ${mutedText}`}>{subtitle}</div>
          )}
        </div>
      )}

      <div
        className={`flex gap-2.5 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory ${
          compact ? '-mx-0.5 px-0.5' : ''
        }`}
      >
        {products.slice(0, 4).map((prod) => {
          const health = prod.showroomDetails?.healthPercent;
          const has3D = Boolean(prod.showroomDetails?.has3DShowroom);
          return (
            <div
              key={prod.productId}
              className={`snap-start shrink-0 rounded-2xl border overflow-hidden transition-transform ${cardSurface} ${
                compact ? 'w-[196px]' : 'w-[228px]'
              }`}
            >
              {/* Product Visual Frame */}
              <div className="relative h-24 w-full bg-gradient-to-br from-[#131f3e] via-[#0d162e] to-[#080d1d] overflow-hidden flex items-center justify-center">
                {prod.imageUrl ? (
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-sky-300/70 gap-1">
                    <Cpu className="w-6 h-6" />
                    <span className="text-[10px] font-medium">{prod.brand}</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[10px] text-white/95 font-medium">
                  <span className="truncate">{prod.condition}</span>
                  {has3D && (
                    <span className="inline-flex items-center gap-0.5 text-sky-300 font-semibold shrink-0">
                      <Box className="w-2.5 h-2.5" />
                      3D
                    </span>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-2.5 space-y-1.5">
                <div className="text-[12px] font-bold leading-snug line-clamp-1">
                  {prod.name}
                </div>
                <div className="flex items-center justify-between gap-1 text-[11.5px] font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                  <span>{prod.priceFormatted}</span>
                  {health !== undefined && (
                    <span className={`text-[10px] font-medium ${mutedText}`}>
                      {health}% Health
                    </span>
                  )}
                </div>

                {prod.specs[0] && (
                  <div className={`text-[10px] truncate ${mutedText}`}>
                    {prod.specs.slice(0, 2).join(' · ')}
                  </div>
                )}

                {/* Action Row */}
                <div className="pt-1 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onAskAboutProduct(prod)}
                    className="flex-1 h-8 px-2 rounded-xl bg-slate-900/6 hover:bg-slate-900/12 dark:bg-white/8 dark:hover:bg-white/14 text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 transition-colors active:scale-95"
                  >
                    <Sparkles className="w-3 h-3 text-blue-600 dark:text-sky-400 shrink-0" />
                    <span className="truncate">Ask Specs</span>
                  </button>

                  {onInspectProduct && (
                    <button
                      type="button"
                      onClick={() => onInspectProduct(prod)}
                      className="flex-1 h-8 px-2 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#0284c7] hover:brightness-110 text-white text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 transition-all active:scale-95"
                    >
                      {has3D && <Box className="w-3 h-3 shrink-0" />}
                      <span className="truncate">{has3D ? 'Inspect 3D' : 'View'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
