import React, { useMemo, useState } from 'react';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Check,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  Star,
  Store,
} from 'lucide-react';
import {
  BRAND_FILTER_GROUPS,
  SHOWROOM_BRAND_PROFILES,
  formatFollowerCount,
  type BrandFilterGroup,
  type ShowroomBrandProfile,
} from '../data/showroomBrandsCatalog';
import type {
  LuxuryForYouShowroom,
  LuxuryShowroomCategory,
} from '../data/luxuryForYouCatalog';
import { resolvePublicSellerById } from '../data/sellerRegistry';

interface ExploreShopBrandsSectionProps {
  allShowrooms: LuxuryForYouShowroom[];
  searchQuery: string;
  selectedCategory: LuxuryShowroomCategory;
  followedBrandIds: Set<string>;
  onToggleFollowBrand: (brand: ShowroomBrandProfile) => void;
  onSelectBrand: (brand: ShowroomBrandProfile) => void;
  onOpenPublicSeller?: (slug: string) => void;
}

export const ExploreShopBrandsSection: React.FC<ExploreShopBrandsSectionProps> = ({
  allShowrooms,
  searchQuery,
  selectedCategory,
  followedBrandIds,
  onToggleFollowBrand,
  onSelectBrand,
  onOpenPublicSeller,
}) => {
  const [brandGroup, setBrandGroup] = useState<BrandFilterGroup>('All');
  const [showAllBrands, setShowAllBrands] = useState(false);

  const filteredBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SHOWROOM_BRAND_PROFILES.filter((brand) => {
      if (brandGroup !== 'All' && brand.filterGroup !== brandGroup) {
        return false;
      }
      if (
        selectedCategory !== 'All' &&
        brand.primaryCategory !== selectedCategory &&
        !brand.matchedCategories.includes(selectedCategory)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        brand.name.toLowerCase().includes(q) ||
        brand.handle.toLowerCase().includes(q) ||
        brand.tagline.toLowerCase().includes(q) ||
        brand.location.toLowerCase().includes(q) ||
        brand.primaryCategory.toLowerCase().includes(q) ||
        brand.dealsIn.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [brandGroup, selectedCategory, searchQuery]);

  const showroomCountByBrand = useMemo(() => {
    const map: Record<string, number> = {};
    for (const brand of SHOWROOM_BRAND_PROFILES) {
      map[brand.id] = allShowrooms.filter((sr) =>
        brand.matchedCategories.includes(sr.category)
      ).length;
    }
    return map;
  }, [allShowrooms]);

  const visibleBrands = showAllBrands ? filteredBrands : filteredBrands.slice(0, 6);

  return (
    <section className="space-y-4" aria-label="Featured showroom shop brands">
      {/* Clean Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Store className="w-[18px] h-[18px] text-[#f2cf72] shrink-0" />
            <h3 className="text-[16px] sm:text-[18px] font-bold text-white tracking-tight">
              Verified Shop Brands
            </h3>
          </div>
          <p className="text-[12px] text-stone-400">
            Explore established showrooms, what they deal in, years of experience, and follow your favorites.
          </p>
        </div>

        <div className="flex items-center gap-3 text-[12px] text-stone-400 tabular-nums">
          <span>
            <strong className="text-white">{filteredBrands.length}</strong>{' '}
            {filteredBrands.length === 1 ? 'brand' : 'brands'}
          </span>
          {followedBrandIds.size > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#f2cf72] font-semibold">
                {followedBrandIds.size} following
              </span>
            </>
          )}
        </div>
      </div>

      {/* Horizontal Department Filter Bar (Interactive Buttons, Single-Line) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {BRAND_FILTER_GROUPS.map((group) => {
          const active = brandGroup === group;
          return (
            <button
              key={group}
              type="button"
              onClick={() => {
                setBrandGroup(group);
                setShowAllBrands(false);
              }}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-[12px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                active
                  ? 'bg-[#f2cf72] border-[#f2cf72] text-[#0b0c10] shadow-[0_6px_18px_rgba(242,207,114,0.22)]'
                  : 'bg-[#0e1016] border-white/[0.1] text-stone-300 hover:text-white hover:border-white/[0.22]'
              }`}
            >
              {group}
            </button>
          );
        })}
      </div>

      {/* High-End Brand Cards Grid */}
      {visibleBrands.length === 0 ? (
        <div className="rounded-2xl bg-[#0c0e14] border border-white/[0.09] p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-white">No shop brands match this filter</p>
          <p className="text-xs text-stone-400">
            Try switching to All Brands or clearing your search query.
          </p>
          {brandGroup !== 'All' && (
            <button
              type="button"
              onClick={() => setBrandGroup('All')}
              className="mt-1 min-h-[38px] px-4 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-xs font-semibold text-[#f2cf72] cursor-pointer"
            >
              Show All Brands
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {visibleBrands.map((brand) => {
            const isFollowing = followedBrandIds.has(brand.id);
            const displayFollowers = brand.followersCount + (isFollowing ? 1 : 0);
            const liveShowroomsCount = showroomCountByBrand[brand.id] || 0;

            return (
              <article
                key={brand.id}
                onClick={() => onSelectBrand(brand)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBrand(brand);
                  }
                }}
                aria-label={`Open ${brand.name} shop profile`}
                className="group relative flex flex-col rounded-[20px] bg-[#0b0d13] border border-white/[0.09] hover:border-[#f2cf72]/45 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.85)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2cf72]"
              >
                {/* 1. Architectural Showroom Cover Image */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#12151f]">
                  <img
                    src={brand.coverImageUrl}
                    alt={`${brand.name} showroom floor`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  {/* Measured Bottom Contrast Scrim */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0b0d13] via-black/30 to-black/15"
                    aria-hidden="true"
                  />

                  {/* Top-Right Experience & Rating Unboxed Text Overlay on Scrim */}
                  <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-white/95 drop-shadow">
                    <span className="inline-flex items-center gap-1 tracking-tight">
                      <Award className="w-3.5 h-3.5 text-[#f2cf72] shrink-0" />
                      <span className="tabular-nums">{brand.yearsExperience} yrs experience</span>
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[#f2cf72] fill-[#f2cf72] shrink-0" />
                      <span>{brand.rating.toFixed(1)}</span>
                    </span>
                  </div>
                </div>

                {/* 2. Overlapping Circular Brand Portrait + Follow Action Row */}
                <div className="px-4 -mt-7 relative z-10 flex items-end justify-between gap-2">
                  <div className="relative w-14 h-14 rounded-full p-[2px] bg-gradient-to-b from-[#f6d97e] via-[#d7a847] to-[#6e5017] shadow-[0_8px_22px_rgba(0,0,0,0.7)] shrink-0">
                    <img
                      src={brand.avatarImageUrl}
                      alt={`${brand.name} logo`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover bg-[#11131a]"
                    />
                    <span
                      title="Verified Physical Showroom"
                      className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#2563eb] border-2 border-[#0b0d13] flex items-center justify-center"
                    >
                      <BadgeCheck className="w-3 h-3 text-white" />
                    </span>
                  </div>

                  {/* Direct Follow / Following Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFollowBrand(brand);
                    }}
                    aria-pressed={isFollowing}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-[12px] font-bold inline-flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer border ${
                      isFollowing
                        ? 'bg-[#f2cf72]/15 border-[#f2cf72]/55 text-[#f6d97e] hover:bg-[#f2cf72]/25'
                        : 'bg-[#f2cf72] border-[#f2cf72] text-[#0b0c10] hover:brightness-105 shadow-[0_6px_18px_rgba(242,207,114,0.22)]'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>
                </div>

                {/* 3. Brand Identity, What They Deal In, Experience & Location */}
                <div className="p-4 pt-3 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-[15.5px] font-bold text-white group-hover:text-[#f2cf72] transition-colors truncate">
                          {brand.name}
                        </h4>
                      </div>
                      {/* Clean Unboxed Metadata Row */}
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] text-stone-400 mt-0.5 tabular-nums">
                        <span className="text-[#f2cf72]/90 font-medium">{brand.handle}</span>
                        <span aria-hidden="true">·</span>
                        <span>Est. {brand.foundedYear}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatFollowerCount(displayFollowers)} followers</span>
                      </div>
                    </div>

                    {/* What They Deal In (Clear Editorial Line) */}
                    <div className="space-y-1 pt-0.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-400">
                        <Briefcase className="w-3.5 h-3.5 text-[#f2cf72]/85 shrink-0" />
                        <span>Deals in</span>
                      </div>
                      <p className="text-[12.5px] text-stone-200 leading-snug line-clamp-2">
                        {brand.dealsIn.join(' · ')}
                      </p>
                    </div>

                    {/* Experience & Clients Served Proof */}
                    <p className="text-[11.5px] text-stone-400 leading-relaxed line-clamp-2">
                      {brand.clientsServedLabel} · {brand.tagline}
                    </p>
                  </div>

                  {/* Clean Hairline Footer: Working Hours, Location & Profile Link */}
                  <div className="pt-2.5 border-t border-white/[0.07] flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2 text-stone-400 min-w-0 truncate">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold shrink-0">
                        <Clock className="w-3 h-3" />
                        {brand.workingHoursShort}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-[#f2cf72]/80 shrink-0" />
                        <span className="truncate">{brand.location}</span>
                      </span>
                    </div>

                    {(() => {
                      const canonicalBrand = resolvePublicSellerById(brand.id);
                      if (!canonicalBrand) {
                        return (
                          <span className="inline-flex items-center gap-0.5 font-semibold text-[#f2cf72] whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform">
                            <span>{liveShowroomsCount > 0 ? `${liveShowroomsCount} spaces` : 'Profile'}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        );
                      }
                      return (
                        <a
                          href={`/seller/${encodeURIComponent(canonicalBrand.slug)}`}
                          onClick={(e) => {
                            if (onOpenPublicSeller) {
                              e.preventDefault();
                              e.stopPropagation();
                              onOpenPublicSeller(canonicalBrand.slug);
                            }
                          }}
                          className="inline-flex items-center gap-0.5 font-semibold text-[#f2cf72] whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform"
                        >
                          <span>{liveShowroomsCount > 0 ? `${liveShowroomsCount} spaces` : 'Profile'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </a>
                      );
                    })()}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Expand / Collapse All Brands Toggle */}
      {filteredBrands.length > 6 && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowAllBrands((v) => !v)}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-[#0f1118] hover:bg-[#161923] border border-white/[0.12] hover:border-[#f2cf72]/45 text-[12.5px] font-semibold text-[#f6d97e] transition-all cursor-pointer"
          >
            {showAllBrands
              ? 'Show Fewer Brands'
              : `Explore All ${filteredBrands.length} Verified Shop Brands`}
          </button>
        </div>
      )}
    </section>
  );
};
