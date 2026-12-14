import React from 'react';
import {
  ArrowRight,
  FolderOpen,
  Sparkles,
  X,
} from 'lucide-react';
import { BehoIcon } from '../../components/BehoBrand';
import type { Product } from '../data/mockData';
import type { SearchableCategory, UnifiedMarketplaceItem } from '../data/searchCatalog';
import { orderWithPinnedPremium } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';

export interface AiSearchResponseState {
  loading: boolean;
  error: string | null;
  aiSummary: string;
  matchedCategory: string;
  recommendedItems: UnifiedMarketplaceItem[];
  followUpSuggestions: string[];
}

interface MarketplaceSearchPanelProps {
  query: string;
  matchedCategories: SearchableCategory[];
  matchedProducts: UnifiedMarketplaceItem[];
  aiState: AiSearchResponseState;
  onAskAi: (q: string) => void;
  onFollowUpClick: (q: string) => void;
  onSelectCategory: (catName: string) => void;
  onSelectProduct?: (product: UnifiedMarketplaceItem) => void;
  onOpen3dViewer: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onClear: () => void;
}

export const MarketplaceSearchPanel: React.FC<MarketplaceSearchPanelProps> = ({
  query,
  matchedCategories,
  matchedProducts,
  aiState,
  onAskAi,
  onFollowUpClick,
  onSelectCategory,
  onSelectProduct,
  onOpen3dViewer,
  onAddToCart,
  onClear,
}) => {
  const trimmed = query.trim();
  if (!trimmed && !aiState.loading && !aiState.aiSummary) return null;

  // Combine AI-ranked items first, then local keyword matches (deduplicated)
  const combinedProducts: UnifiedMarketplaceItem[] = [];
  const seenIds = new Set<string>();
  for (const item of [...aiState.recommendedItems, ...matchedProducts]) {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      combinedProducts.push(item);
    }
  }

  return (
    <section
      aria-label="Marketplace Search Results"
      className="w-full my-2.5 rounded-2xl bg-white dark:bg-[#0c101a] border border-amber-500/40 dark:border-amber-400/30 shadow-[0_14px_36px_-12px_rgba(32,22,8,0.14)] dark:shadow-2xl p-3.5 sm:p-4 text-left"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-200/80 dark:border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs sm:text-sm font-bold text-stone-900 dark:text-white truncate font-['Outfit']">
            Results for &ldquo;{trimmed}&rdquo;
          </span>
          <span className="px-2 py-0.5 rounded-full bg-amber-100/90 dark:bg-amber-400/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold tabular-nums shrink-0">
            {combinedProducts.length} items
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAskAi(trimmed)}
            disabled={aiState.loading}
            className="h-7 px-3 rounded-full bg-[#09090b] hover:bg-[#17140d] border border-[#d4af37]/50 disabled:opacity-75 text-[#f2cf72] text-[10.5px] font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            {aiState.loading ? (
              <BehoIcon size={15} animatedGlow={true} />
            ) : (
              <Sparkles className="w-3 h-3" />
            )}
            <span>{aiState.loading ? 'AI Searching...' : 'AI Search'}</span>
          </button>

          <button
            type="button"
            onClick={onClear}
            aria-label="Close search results"
            className="h-7 px-2.5 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-white/10 dark:hover:bg-white/15 text-stone-700 dark:text-neutral-200 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* AI Search Insight Banner (when active or loading) */}
      {(aiState.loading || aiState.aiSummary || aiState.error) && (
        <div className="mt-3 rounded-xl bg-gradient-to-r from-[#0e0c09] via-[#15120c] to-[#0a0b0e] border border-[#d4af37]/35 p-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wider text-[#f2cf72]">
              <BehoIcon size={15} animatedGlow={aiState.loading} />
              <span>beho AI Search</span>
            </div>
            {aiState.matchedCategory && aiState.matchedCategory !== 'All' && !aiState.loading && (
              <button
                type="button"
                onClick={() => onSelectCategory(aiState.matchedCategory)}
                className="text-[10.5px] font-semibold text-[#f2cf72] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Open {aiState.matchedCategory}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {aiState.loading ? (
            <div className="flex items-center gap-3 py-1">
              <BehoIcon size={28} animatedGlow={true} className="shrink-0" />
              <p className="text-xs text-stone-200">
                Scanning beho showrooms, verified dealers, and 3D categories for &ldquo;{trimmed}&rdquo;...
              </p>
            </div>
          ) : aiState.error ? (
            <p className="text-xs text-rose-300">{aiState.error}</p>
          ) : (
            <>
              <p className="text-xs text-stone-200 leading-relaxed">
                {aiState.aiSummary}
              </p>
              {aiState.followUpSuggestions.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {aiState.followUpSuggestions.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => onFollowUpClick(chip)}
                      className="px-2.5 py-1 rounded-full bg-white dark:bg-white/10 hover:bg-amber-50 dark:hover:bg-white/15 border border-stone-200/90 dark:border-white/15 text-[10.5px] font-medium text-stone-700 dark:text-neutral-200 cursor-pointer transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Matching Categories Row */}
      {matchedCategories.length > 0 && (
        <div className="mt-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-neutral-400 mb-1.5 flex items-center gap-1">
            <FolderOpen className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            <span>Matching Categories</span>
          </div>
          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {matchedCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.departmentTarget)}
                className="shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#f8f5ee] hover:bg-amber-50 dark:bg-[#131826] dark:hover:bg-[#1a2236] border border-stone-200/90 dark:border-white/10 hover:border-amber-500/60 transition-colors cursor-pointer"
              >
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="w-6 h-6 rounded-lg object-cover shrink-0"
                  />
                )}
                <span className="text-xs font-bold text-stone-800 dark:text-white whitespace-nowrap">
                  {cat.name}
                </span>
                <ArrowRight className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Matching Products Grid */}
      {combinedProducts.length > 0 ? (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {orderWithPinnedPremium(
            combinedProducts.slice(0, 12),
            (item) => item.id,
            (item) => ({ isUserPosted: item.id.startsWith('user-prod-') }),
            2
          ).map(({ item: product, isPinnedPremium, meta }) => (
            <div
              key={product.id}
              onClick={() => (onSelectProduct ? onSelectProduct(product) : onOpen3dViewer(product))}
              className={`group rounded-2xl p-2 flex flex-col justify-between cursor-pointer transition-colors ${getCatalogueCardSurfaceClasses(
                isPinnedPremium
              )}`}
            >
              <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mkt-media-stage">
                <img
                  src={product.image}
                  alt={product.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover mkt-dark-card-img group-hover:scale-105 transition-transform duration-200"
                />
                <div className="absolute top-1.5 left-1.5">
                  {isPinnedPremium ? (
                    <PinnedPremiumCornerTag />
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-black/80 text-[8.5px] font-bold text-amber-300">
                      {product.department}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-[11px] font-bold text-stone-900 dark:text-white line-clamp-1">
                    {product.title}
                  </h4>
                  <div className="text-[9.5px] text-stone-500 dark:text-neutral-400 truncate">
                    {product.department}
                  </div>
                  <div
                    className={`text-[11px] font-bold mt-0.5 tabular-nums truncate ${
                      isPinnedPremium
                        ? 'text-rose-700 dark:text-rose-300'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {product.price}
                  </div>
                </div>

                <SellerCardTrustMeta meta={meta} isPinnedPremium={isPinnedPremium} compact />
              </div>
            </div>
          ))}
        </div>
      ) : (
        !aiState.loading && (
          <div className="mt-3 py-5 text-center rounded-xl bg-[#faf8f3] dark:bg-white/[0.03] border border-stone-200/70 dark:border-white/10">
            <p className="text-xs font-semibold text-stone-700 dark:text-neutral-200">
              No exact keyword matches found for &ldquo;{trimmed}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => onAskAi(trimmed)}
              className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#09090b] border border-[#d4af37]/50 text-[#f2cf72] text-xs font-bold cursor-pointer"
            >
              <BehoIcon size={15} />
              <span>Let beho AI Search Categories</span>
            </button>
          </div>
        )
      )}
    </section>
  );
};
