export type SellerCrystalRank = 'Diamond' | 'Platinum' | 'Gold' | 'Sapphire';

export interface SellerTrustMeta {
  location: string;
  yearsOnRukora: number;
  verified: boolean;
  rank: SellerCrystalRank;
  isPremiumTier: boolean;
  sellerName?: string;
}

const UGANDA_LOCATIONS = [
  'Kololo, Kampala',
  'Kampala Central',
  'Bugolobi, Kampala',
  'Muyenga, Kampala',
  'Entebbe',
  'Munyonyo, Kampala',
  'Naguru, Kampala',
  'Ntinda, Kampala',
  'Nakasero, Kampala',
  'Kira, Wakiso',
  'Lubowa, Entebbe Rd',
  'Acacia Ave, Kampala',
] as const;

const RANKS_STANDARD: readonly SellerCrystalRank[] = ['Platinum', 'Gold', 'Sapphire'];

/**
 * Curated default premium pinned IDs per department and Home so the flagship 2 listings
 * lead immediately with authentic Ugandan locations and top crystal tiers.
 */
const PRIORITY_PREMIUM_IDS = new Set<string>([
  // Home Flagships
  'prod-1',
  'prod-2',
  // Automotive
  'veh-1',
  'veh-2',
  'mkt-veh-1',
  'mkt-veh-2',
  // Real Estate
  'prop-1',
  'prop-2',
  'mkt-prop-1',
  'mkt-prop-2',
  // Electronics
  'elec-1',
  'elec-2',
  'mkt-elec-1',
  'mkt-elec-2',
  // Fashion
  'fash-1',
  'fash-2',
  'mkt-fash-1',
  'mkt-fash-2',
  // Home & Living
  'home-1',
  'home-2',
  'mkt-home-1',
  'mkt-home-2',
]);

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/**
 * Normalizes a location label cleanly so cards stay compact and crisp.
 */
function cleanLocation(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Strip trailing ", Uganda" for compact card layout
  return trimmed.replace(/,\s*Uganda$/i, '');
}

export function getSellerTrustMeta(
  id: string,
  overrides?: { location?: string; sellerName?: string; isUserPosted?: boolean }
): SellerTrustMeta {
  const normalizedId = id.replace(/^mkt-/, '');
  const h = hashString(normalizedId);
  const isPriority = PRIORITY_PREMIUM_IDS.has(id) || PRIORITY_PREMIUM_IDS.has(normalizedId);
  const isUserPosted = Boolean(overrides?.isUserPosted || id.startsWith('user-prod-'));

  const location =
    cleanLocation(overrides?.location) || UGANDA_LOCATIONS[h % UGANDA_LOCATIONS.length];

  if (isPriority) {
    return {
      location,
      yearsOnRukora: 5 + (h % 4), // 5–8 yrs on Rukora
      verified: true,
      rank: h % 2 === 0 ? 'Diamond' : 'Platinum',
      isPremiumTier: true,
      sellerName: overrides?.sellerName,
    };
  }

  if (isUserPosted) {
    return {
      location,
      yearsOnRukora: 3,
      verified: true,
      rank: 'Gold',
      isPremiumTier: false,
      sellerName: overrides?.sellerName,
    };
  }

  const years = 2 + (h % 6); // 2–7 yrs
  const rank: SellerCrystalRank =
    years >= 6 ? 'Platinum' : years >= 4 ? 'Gold' : RANKS_STANDARD[h % RANKS_STANDARD.length];

  return {
    location,
    yearsOnRukora: years,
    verified: true,
    rank,
    isPremiumTier: false,
    sellerName: overrides?.sellerName,
  };
}

export interface RankedCatalogueEntry<T> {
  item: T;
  isPinnedPremium: boolean;
  meta: SellerTrustMeta;
}

/**
 * Orders any catalogue list so that exactly `maxPinned` (default 2) Premium Seller listings
 * appear first with the translucent pink-glass premium panel, followed by the rest of the catalogue.
 */
export function orderWithPinnedPremium<T>(
  items: T[],
  getId: (item: T) => string,
  getOverrides?: (item: T) => { location?: string; sellerName?: string; isUserPosted?: boolean },
  maxPinned = 2
): RankedCatalogueEntry<T>[] {
  if (items.length === 0) return [];

  const enriched = items.map((item) => {
    const id = getId(item);
    const meta = getSellerTrustMeta(id, getOverrides ? getOverrides(item) : undefined);
    return { item, id, meta };
  });

  // Pick up to `maxPinned` priority premium items first; if fewer than maxPinned exist in a filtered view,
  // elevate top items cleanly so each view consistently showcases 2 pinned premium cards when >= 2 items exist.
  const pinnedIndices = new Set<number>();

  enriched.forEach((entry, idx) => {
    if (pinnedIndices.size < maxPinned && entry.meta.isPremiumTier) {
      pinnedIndices.add(idx);
    }
  });

  if (pinnedIndices.size < maxPinned) {
    for (let i = 0; i < enriched.length && pinnedIndices.size < maxPinned; i += 1) {
      if (!pinnedIndices.has(i)) {
        pinnedIndices.add(i);
      }
    }
  }

  const pinned: RankedCatalogueEntry<T>[] = [];
  const regular: RankedCatalogueEntry<T>[] = [];

  enriched.forEach((entry, idx) => {
    if (pinnedIndices.has(idx)) {
      const upgradedRank: SellerCrystalRank =
        entry.meta.rank === 'Diamond' || entry.meta.rank === 'Platinum'
          ? entry.meta.rank
          : pinned.length === 0
          ? 'Diamond'
          : 'Platinum';
      pinned.push({
        item: entry.item,
        isPinnedPremium: true,
        meta: {
          ...entry.meta,
          isPremiumTier: true,
          verified: true,
          rank: upgradedRank,
          yearsOnRukora: Math.max(entry.meta.yearsOnRukora, 5),
        },
      });
    } else {
      regular.push({
        item: entry.item,
        isPinnedPremium: false,
        meta: {
          ...entry.meta,
          isPremiumTier: false,
        },
      });
    }
  });

  return [...pinned, ...regular];
}
