import React, { useMemo, useState } from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import type { Product } from '../data/mockData';
import {
  getUnifiedMarketplaceCatalog,
  type MarketplaceDepartment,
  type UnifiedMarketplaceItem,
} from '../data/searchCatalog';
import { useUserListingsVersion } from '../data/userListingsStore';
import { orderWithPinnedPremium, type SellerTrustMeta } from '../data/sellerTrustMeta';
import {
  getCatalogueCardSurfaceClasses,
  PinnedPremiumCornerTag,
  SellerCardTrustMeta,
} from './SellerCardTrustMeta';

interface FeaturedProductsProps {
  onSelectProduct?: (product: UnifiedMarketplaceItem) => void;
  onOpen3dViewer: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  wishlistIds: string[];
  onBecomeSeller: () => void;
  filterCategory?: string | null;
}

const DEPARTMENT_TABS: readonly ('All Fields' | MarketplaceDepartment)[] = [
  'All Fields',
  'Automotive',
  'Electronics',
  'Real Estate',
  'Home & Living',
  'Fashion & Apparel',
  'Green Energy',
];

type DepartmentTab = (typeof DEPARTMENT_TABS)[number];

interface ProductCardItemProps {
  product: UnifiedMarketplaceItem;
  isPinnedPremium: boolean;
  sellerMeta: SellerTrustMeta;
  isWishlisted: boolean;
  onSelectProduct?: (product: UnifiedMarketplaceItem) => void;
  onOpen3dViewer: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
}

const ProductCardItem = React.memo<ProductCardItemProps>(
  ({
    product,
    isPinnedPremium,
    sellerMeta,
    isWishlisted,
    onSelectProduct,
    onOpen3dViewer,
    onToggleWishlist,
  }) => {
    const handleOpen = () => {
      if (onSelectProduct) {
        onSelectProduct(product);
      } else {
        onOpen3dViewer(product);
      }
    };

    return (
      <div
        onClick={handleOpen}
        className={`mkt-card-cv group relative rounded-2xl p-2.5 flex flex-col justify-between transition-all duration-150 cursor-pointer text-left select-none ${getCatalogueCardSurfaceClasses(
          isPinnedPremium
        )}`}
      >
        <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mkt-media-stage flex items-center justify-center">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover mkt-dark-card-img group-hover:scale-105 transition-transform duration-200"
          />

          <div className="absolute top-1.5 left-1.5 z-10">
            {isPinnedPremium ? (
              <PinnedPremiumCornerTag />
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-black/78 border border-white/15 text-[9px] font-bold text-amber-300 tracking-wide">
                {product.department}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product);
            }}
            aria-label="Toggle wishlist"
            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/75 hover:bg-black/95 border border-white/20 flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-95"
            title="Wishlist"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-neutral-200 hover:text-white'
              }`}
            />
          </button>
        </div>

        <div className="mt-2 flex-1 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-stone-900 dark:text-white tracking-tight line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
              {product.title}
            </h4>
            <div className="text-[10px] text-stone-500 dark:text-neutral-400 mt-0.5 truncate">
              {product.category}
            </div>

            <div className="flex items-baseline justify-between gap-1 mt-1.5">
              <span
                className={`text-[11.5px] font-extrabold tabular-nums truncate ${
                  isPinnedPremium
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {product.price}
              </span>
              <div className="flex items-center gap-0.5 text-[9px] text-stone-500 dark:text-neutral-400 shrink-0 tabular-nums">
                <span className="text-amber-500 dark:text-amber-400">★</span>
                <span className="text-stone-900 dark:text-white font-semibold">
                  {product.ratingStr}
                </span>
                <span>({product.reviewsCountStr})</span>
              </div>
            </div>
          </div>

          {/* Seller Provenance Footer: Location Pin, Experience on beho, Verified Badge, Crystal Rank */}
          <SellerCardTrustMeta meta={sellerMeta} isPinnedPremium={isPinnedPremium} compact />
        </div>
      </div>
    );
  }
);

export const FeaturedProducts: React.FC<FeaturedProductsProps> = ({
  onSelectProduct,
  onOpen3dViewer,
  onToggleWishlist,
  wishlistIds,
  onBecomeSeller,
  filterCategory,
}) => {
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentTab>('All Fields');
  const listingsVersion = useUserListingsVersion();

  const allMarketplaceCards = useMemo(
    () => getUnifiedMarketplaceCatalog(),
    [listingsVersion]
  );

  const activeDepartment: DepartmentTab =
    filterCategory && DEPARTMENT_TABS.includes(filterCategory as DepartmentTab)
      ? (filterCategory as DepartmentTab)
      : selectedDepartment;

  // Pin exactly 2 Premium Seller listings first on Home (and 2 per selected field filter), followed by the rest
  const rankedProducts = useMemo(() => {
    const filtered =
      activeDepartment === 'All Fields'
        ? allMarketplaceCards
        : allMarketplaceCards.filter((item) => item.department === activeDepartment);

    return orderWithPinnedPremium(
      filtered,
      (item) => item.id,
      (item) => ({
        isUserPosted: item.id.startsWith('user-prod-'),
      }),
      2
    );
  }, [allMarketplaceCards, activeDepartment]);

  return (
    <section className="w-full my-4">
      {/* Header + Horizontally Scrollable Department Filter Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 mb-3 px-1">
        <div className="text-left">
          <div className="flex items-baseline gap-2">
            <h2 className="text-base sm:text-lg lg:text-xl font-bold text-stone-900 dark:text-white tracking-tight font-['Outfit']">
              Featured Marketplace Catalogue
            </h2>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
              · {rankedProducts.length} items
            </span>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5">
            2 pinned Premium listings lead every feed · Verified sellers across Uganda
          </p>
        </div>

        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {DEPARTMENT_TABS.map((tab) => {
            const isActive = activeDepartment === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedDepartment(tab)}
                className={`px-3 py-1 rounded-full text-[10.5px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  isActive
                    ? 'gold-gradient-btn border-amber-500 shadow-xs font-bold'
                    : 'bg-white dark:bg-[#0e121e] text-stone-700 dark:text-neutral-300 border-stone-200/90 dark:border-white/10 hover:border-amber-500/50 hover:text-amber-700 dark:hover:text-amber-300'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Multi-Field Product Cards Grid (content-visibility: auto keeps mobile cool) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 items-stretch">
        {rankedProducts.map(({ item: product, isPinnedPremium, meta }) => (
          <ProductCardItem
            key={product.id}
            product={product}
            isPinnedPremium={isPinnedPremium}
            sellerMeta={meta}
            isWishlisted={wishlistIds.includes(product.id)}
            onSelectProduct={onSelectProduct}
            onOpen3dViewer={onOpen3dViewer}
            onToggleWishlist={onToggleWishlist}
          />
        ))}

        {/* Merchant Callout Card */}
        <div
          onClick={onBecomeSeller}
          className="mkt-card-cv group relative rounded-2xl overflow-hidden border border-amber-600/35 dark:border-amber-500/30 hover:border-amber-500 dark:hover:border-amber-400 shadow-[0_10px_26px_rgba(32,22,8,0.14)] dark:shadow-md transition-colors duration-150 cursor-pointer bg-[#12100d] dark:bg-[#0c0f17] flex flex-col justify-between p-3.5 text-left select-none min-h-[220px]"
        >
          <div className="absolute inset-0 z-0">
            <img
              src="/assets/home_v2/business_card_bg.jpg"
              alt="Build Your Business With Us"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover brightness-[0.68] dark:brightness-[0.62] group-hover:scale-105 transition-transform duration-200"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col items-start">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              MERCHANTS &amp; CREATORS
            </span>
            <h3 className="text-sm font-bold text-white tracking-tight mt-1 leading-snug">
              Build Your <br />
              Business With Us
            </h3>
            <p className="text-[10px] text-neutral-200 mt-1 leading-snug">
              Join thousands of sellers and grow your brand on beho.
            </p>
          </div>

          <div className="relative z-10 mt-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBecomeSeller();
              }}
              className="w-full min-h-[36px] py-1.5 px-3 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-[10px] flex items-center justify-center gap-1.5 active:scale-95 transition-transform duration-150 cursor-pointer"
            >
              <span>Become a Seller</span>
              <ArrowRight className="w-3 h-3 text-neutral-950" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
