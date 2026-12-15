import { VEHICLES, type Vehicle } from './automotiveData';
import { LUXURY_FOR_YOU_SHOWROOMS } from './luxuryForYouCatalog';
import {
  getStaticSectorProductDetails,
  type SectorProductDetail,
} from './productDetailCatalog';
import {
  SHOWROOM_BRAND_PROFILES,
  type ShowroomBrandProfile,
} from './showroomBrandsCatalog';

/**
 * Canonical Public Seller & Business Registry (Phase 5A)
 *
 * Single deterministic source of truth for genuine public static sellers and showroom brands.
 *
 * Hard Guarantees:
 * 1. NEVER reads browser localStorage, user accounts, or user-submitted listings (user-prod-*, veh-user-*).
 * 2. NEVER exposes personal PII (e.g., DEFAULT_PROFILE, SAVED_ACCOUNTS acc-buyer, SELLER_IDS.CURRENT_USER).
 * 3. Resolves known catalog naming conflicts ONLY through explicit curated alias lists — never fuzzy substring matching.
 * 4. Preserves transparency on synthesized catalog hubs and shared placeholder phones so future SEO phases never fabricate metadata.
 */

export type PublicSellerSourceType = 'showroom-brand' | 'marketplace-seller';

export type PublicSellerSeoEligibility = 'tier1-indexable' | 'tier2-deferred';

export interface CanonicalPublicSeller {
  /** Immutable internal canonical ID */
  id: string;
  /** Globally unique lowercase ASCII URL slug (reserved for Phase 5B+ routing) */
  slug: string;
  sourceType: PublicSellerSourceType;
  seoEligibility: PublicSellerSeoEligibility;
  displayName: string;
  /** Exact normalized alias names explicitly mapped to this canonical seller */
  aliasNames: string[];
  /** Official handle when genuinely defined in static data (e.g. Showroom Brands) */
  handle?: string;
  primarySector: string;
  sectors: string[];
  tier: string;
  location: string;
  locations: string[];
  fullAddress?: string;
  /** Raw catalog phone (may be a shared placeholder for synthesized hubs; check hasUniquePhone before emitting in structured data) */
  phone: string;
  hasUniquePhone: boolean;
  verified: boolean;
  /** True only for synthesized brand-hub sellers in Electronics / Home & Living */
  isSynthesizedCatalogSeller: boolean;
  /** Genuine merchant description/story when present in static data (never fabricated) */
  description?: string;
  hasGenuineDescription: boolean;
  tagline?: string;
  dealsIn: string[];
  workingHoursShort?: string;
  workingHoursFull?: string;
  hasGenuineWorkingHours: boolean;
  foundedYear?: number;
  yearsExperience?: number;
  guarantees: string[];
  avatarImageUrl?: string;
  coverImageUrl?: string;
  rating: number;
  reviewsCount: number;
  /** True only when authentic per-seller reviews exist in static data (false for templated UI reviews) */
  hasGenuineReviews: boolean;
  responseTime: string;
  /** Static product IDs in productDetailCatalog.ts strictly owned by this seller */
  linkedProductIds: string[];
  /** Static vehicle IDs in automotiveData.ts strictly owned by this seller */
  linkedVehicleIds: string[];
  /** Static curated showroom IDs in luxuryForYouCatalog.ts explicitly hosted by this seller */
  linkedShowroomIds: string[];
  /** Underlying ShowroomBrandProfile ID when sourceType === 'showroom-brand' */
  showroomBrandId?: string;
}

/**
 * Shared placeholder phone numbers assigned across multiple distinct sellers in static
 * productDetailCatalog.ts builders. Tracked explicitly so downstream SEO layers do not
 * emit shared placeholders as unique business telephone numbers.
 */
const SHARED_PLACEHOLDER_PHONES = new Set<string>([
  '+256 700 412 890', // Shared across synthesized Electronics hubs & SELLER_INFO
  '+256 752 601 994', // Shared across synthesized Home & Living hubs
  '+256 772 518 330', // Shared across Fashion boutiques
]);

/**
 * Explicit, non-fuzzy alias consolidation table for known static catalog naming variations.
 * Keys are canonical display names; values are exact alternate strings representing the SAME entity.
 */
const SHOWROOM_BRAND_EXACT_ALIASES: Record<string, string[]> = {
  'OptiTech Flagship Studio': [
    'OptiTech Mobile Store',
    'OptiTech Flagship Kampala',
    'OptiTech Flagship Showroom',
  ],
};

const MARKETPLACE_SELLER_CONSOLIDATIONS: Record<
  string,
  {
    canonicalName: string;
    canonicalSlug: string;
    canonicalLocation?: string;
  }
> = {
  'sole street footwear kampala': {
    canonicalName: 'Sole Street Footwear',
    canonicalSlug: 'sole-street-footwear',
  },
  'sole street footwear': {
    canonicalName: 'Sole Street Footwear',
    canonicalSlug: 'sole-street-footwear',
  },
  'kijani motors ltd': {
    canonicalName: 'Kijani Motors Ltd',
    canonicalSlug: 'kijani-motors-ltd',
    canonicalLocation: 'Lugogo Bypass, Kampala',
  },
};

/**
 * Explicit private / personal / local-only identifiers that MUST NEVER enter the public registry.
 */
const PRIVATE_BLOCKED_IDENTIFIERS = new Set<string>([
  'imran kallisa',
  'imran busingye',
  'seller-imran-kallisa',
  'acc-buyer',
  'busingyeimran@gmail.com',
  'optitech@beho.app',
  'current_user',
]);

const EMAIL_PATTERN = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const VALID_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function normalizeSellerLookupKey(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function slugifySellerName(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function isPrivateOrBlockedSellerIdentifier(raw: string): boolean {
  const cleaned = raw.trim();
  if (!cleaned) return true;
  const normalized = normalizeSellerLookupKey(cleaned);
  if (PRIVATE_BLOCKED_IDENTIFIERS.has(normalized)) return true;
  if (normalized.startsWith('user-prod-') || normalized.startsWith('veh-user-')) return true;
  if (normalized.startsWith('acc-')) return true;
  if (EMAIL_PATTERN.test(cleaned)) return true;
  return false;
}

function isSynthesizedMarketplaceSellerName(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return lower.endsWith(' authorized hub uganda') || lower.endsWith(' showroom uganda');
}

function normalizePhoneCompare(phone: string): string {
  return phone.replace(/\s+/g, ' ').trim();
}

interface MarketplaceSellerAccumulator {
  canonicalName: string;
  canonicalSlug: string;
  preferredLocation?: string;
  aliasNames: Set<string>;
  sectors: Set<string>;
  locations: Set<string>;
  phones: Set<string>;
  tiers: Set<string>;
  ratings: number[];
  reviewsCounts: number[];
  responseTimes: Set<string>;
  verified: boolean;
  linkedProductIds: string[];
  linkedVehicleIds: string[];
}

function buildRegistryInternal(): {
  sellers: CanonicalPublicSeller[];
  byId: Map<string, CanonicalPublicSeller>;
  bySlug: Map<string, CanonicalPublicSeller>;
  byNormalizedAlias: Map<string, CanonicalPublicSeller>;
} {
  const sellers: CanonicalPublicSeller[] = [];
  const byId = new Map<string, CanonicalPublicSeller>();
  const bySlug = new Map<string, CanonicalPublicSeller>();
  const byNormalizedAlias = new Map<string, CanonicalPublicSeller>();

  const registerSeller = (entry: CanonicalPublicSeller) => {
    if (isPrivateOrBlockedSellerIdentifier(entry.id) || isPrivateOrBlockedSellerIdentifier(entry.displayName)) {
      throw new Error(`Blocked private identifier attempted to enter public seller registry: "${entry.displayName}"`);
    }
    if (!VALID_SLUG_PATTERN.test(entry.slug)) {
      throw new Error(`Invalid canonical seller slug "${entry.slug}" for "${entry.displayName}"`);
    }
    if (byId.has(entry.id)) {
      throw new Error(`Duplicate canonical seller ID detected: "${entry.id}"`);
    }
    if (bySlug.has(entry.slug)) {
      throw new Error(
        `Duplicate canonical seller slug "${entry.slug}" between "${bySlug.get(entry.slug)?.displayName}" and "${entry.displayName}"`
      );
    }

    const dedupedAliases = Array.from(
      new Set([entry.displayName, ...entry.aliasNames].map((n) => n.trim()).filter(Boolean))
    );
    for (const alias of dedupedAliases) {
      if (isPrivateOrBlockedSellerIdentifier(alias)) {
        throw new Error(`Blocked private alias "${alias}" on seller "${entry.displayName}"`);
      }
      const key = normalizeSellerLookupKey(alias);
      const existing = byNormalizedAlias.get(key);
      if (existing && existing.id !== entry.id) {
        throw new Error(
          `Seller alias collision for "${alias}" between "${existing.displayName}" and "${entry.displayName}"`
        );
      }
      byNormalizedAlias.set(key, entry);
    }

    entry.aliasNames = dedupedAliases;
    sellers.push(entry);
    byId.set(entry.id, entry);
    bySlug.set(entry.slug, entry);
  };

  // 1. Register all 12 Official Public Showroom Brands (Tier 1)
  for (const brand of SHOWROOM_BRAND_PROFILES) {
    const exactAliases = [brand.name, ...(SHOWROOM_BRAND_EXACT_ALIASES[brand.name] ?? [])];
    const aliasLookupSet = new Set(exactAliases.map(normalizeSellerLookupKey));

    // Match curated showrooms strictly by exact hostName in curated alias list (never by category)
    const linkedShowroomIds = LUXURY_FOR_YOU_SHOWROOMS.filter((sr) =>
      aliasLookupSet.has(normalizeSellerLookupKey(sr.hostName))
    ).map((sr) => sr.id);

    const canonicalSlug = slugifySellerName(brand.name);
    const normalizedPhone = normalizePhoneCompare(brand.phone);

    registerSeller({
      id: brand.id,
      slug: canonicalSlug,
      sourceType: 'showroom-brand',
      seoEligibility: 'tier1-indexable',
      displayName: brand.name,
      aliasNames: exactAliases,
      handle: brand.handle,
      primarySector: brand.primaryCategory,
      sectors: Array.from(new Set([brand.primaryCategory, ...brand.matchedCategories])),
      tier: 'Official Brand Showroom',
      location: brand.location,
      locations: [brand.location],
      fullAddress: brand.fullAddress,
      phone: normalizedPhone,
      hasUniquePhone: !SHARED_PLACEHOLDER_PHONES.has(normalizedPhone),
      verified: true,
      isSynthesizedCatalogSeller: false,
      description: brand.story,
      hasGenuineDescription: Boolean(brand.story && brand.story.trim().length > 0),
      tagline: brand.tagline,
      dealsIn: [...brand.dealsIn],
      workingHoursShort: brand.workingHoursShort,
      workingHoursFull: brand.workingHoursFull,
      hasGenuineWorkingHours: Boolean(brand.workingHoursFull && brand.workingHoursFull.trim().length > 0),
      foundedYear: brand.foundedYear,
      yearsExperience: brand.yearsExperience,
      guarantees: [...brand.guarantees],
      avatarImageUrl: brand.avatarImageUrl,
      coverImageUrl: brand.coverImageUrl,
      rating: brand.rating,
      reviewsCount: brand.reviewsCount,
      hasGenuineReviews: Array.isArray(brand.reviews) && brand.reviews.length > 0,
      responseTime: 'Under 15 minutes',
      linkedProductIds: [],
      linkedVehicleIds: [],
      linkedShowroomIds,
      showroomBrandId: brand.id,
    });
  }

  // 2. Collect Static Marketplace Sellers from genuine static products & vehicles ONLY
  const marketplaceMap = new Map<string, MarketplaceSellerAccumulator>();

  const ensureMarketplaceAcc = (rawName: string): MarketplaceSellerAccumulator | null => {
    if (isPrivateOrBlockedSellerIdentifier(rawName)) return null;
    const norm = normalizeSellerLookupKey(rawName);
    const consolidation = MARKETPLACE_SELLER_CONSOLIDATIONS[norm];
    const canonicalName = consolidation ? consolidation.canonicalName : rawName.trim();
    const canonicalSlug = consolidation
      ? consolidation.canonicalSlug
      : slugifySellerName(canonicalName);
    const mapKey = normalizeSellerLookupKey(canonicalName);

    let acc = marketplaceMap.get(mapKey);
    if (!acc) {
      acc = {
        canonicalName,
        canonicalSlug,
        preferredLocation: consolidation?.canonicalLocation,
        aliasNames: new Set<string>([canonicalName]),
        sectors: new Set<string>(),
        locations: new Set<string>(),
        phones: new Set<string>(),
        tiers: new Set<string>(),
        ratings: [],
        reviewsCounts: [],
        responseTimes: new Set<string>(),
        verified: false,
        linkedProductIds: [],
        linkedVehicleIds: [],
      };
      marketplaceMap.set(mapKey, acc);
    }
    acc.aliasNames.add(rawName.trim());
    return acc;
  };

  // 2A. Static Sector Products (never user-prod-*)
  const staticProducts: SectorProductDetail[] = getStaticSectorProductDetails();
  for (const prod of staticProducts) {
    if (prod.id.startsWith('user-prod-') || prod.id.startsWith('veh-user-')) continue;
    const acc = ensureMarketplaceAcc(prod.seller.name);
    if (!acc) continue;
    acc.sectors.add(prod.sector);
    if (prod.seller.location) acc.locations.add(prod.seller.location.trim());
    if (prod.seller.phone) acc.phones.add(normalizePhoneCompare(prod.seller.phone));
    if (prod.seller.tier) acc.tiers.add(prod.seller.tier.trim());
    if (typeof prod.seller.rating === 'number') acc.ratings.push(prod.seller.rating);
    if (typeof prod.seller.reviewsCount === 'number') acc.reviewsCounts.push(prod.seller.reviewsCount);
    if (prod.seller.responseTime) acc.responseTimes.add(prod.seller.responseTime.trim());
    if (prod.seller.verified) acc.verified = true;
    if (!acc.linkedProductIds.includes(prod.id)) {
      acc.linkedProductIds.push(prod.id);
    }
  }

  // 2B. Static Automotive Vehicles (never veh-user-*)
  const staticVehicles: Vehicle[] = VEHICLES;
  for (const veh of staticVehicles) {
    if (veh.id.startsWith('veh-user-')) continue;
    const acc = ensureMarketplaceAcc(veh.seller.name);
    if (!acc) continue;
    acc.sectors.add('Automotive');
    if (veh.seller.location) acc.locations.add(veh.seller.location.trim());
    if (veh.seller.phone) acc.phones.add(normalizePhoneCompare(veh.seller.phone));
    if (veh.seller.tier) acc.tiers.add(veh.seller.tier.trim());
    if (typeof veh.seller.rating === 'number') acc.ratings.push(veh.seller.rating);
    if (typeof veh.seller.reviewsCount === 'number') acc.reviewsCounts.push(veh.seller.reviewsCount);
    if (veh.seller.responseTime) acc.responseTimes.add(veh.seller.responseTime.trim());
    if (veh.seller.verified) acc.verified = true;
    if (!acc.linkedVehicleIds.includes(veh.id)) {
      acc.linkedVehicleIds.push(veh.id);
    }
  }

  // 3. Register collected Marketplace Sellers into the canonical registry
  for (const acc of marketplaceMap.values()) {
    const sectorsList = Array.from(acc.sectors);
    const locationsList = Array.from(acc.locations);
    const primaryLocation = acc.preferredLocation || locationsList[0] || 'Kampala, Uganda';
    const primaryPhone = Array.from(acc.phones)[0] || '';
    const primaryTier = Array.from(acc.tiers)[0] || 'Verified Marketplace Merchant';
    const primaryResponseTime = Array.from(acc.responseTimes)[0] || 'Under 15 minutes';

    const avgRating =
      acc.ratings.length > 0
        ? Math.round((acc.ratings.reduce((sum, r) => sum + r, 0) / acc.ratings.length) * 10) / 10
        : 4.8;
    const maxReviewsCount =
      acc.reviewsCounts.length > 0 ? Math.max(...acc.reviewsCounts) : 0;

    const synthesized = isSynthesizedMarketplaceSellerName(acc.canonicalName);
    const hasUniquePhone =
      Boolean(primaryPhone) && !SHARED_PLACEHOLDER_PHONES.has(primaryPhone);

    const aliasLookupSet = new Set(Array.from(acc.aliasNames).map(normalizeSellerLookupKey));
    const linkedShowroomIds = LUXURY_FOR_YOU_SHOWROOMS.filter((sr) =>
      aliasLookupSet.has(normalizeSellerLookupKey(sr.hostName))
    ).map((sr) => sr.id);

    registerSeller({
      id: `mkt-${acc.canonicalSlug}`,
      slug: acc.canonicalSlug,
      sourceType: 'marketplace-seller',
      seoEligibility: synthesized ? 'tier2-deferred' : 'tier1-indexable',
      displayName: acc.canonicalName,
      aliasNames: Array.from(acc.aliasNames),
      primarySector: sectorsList[0] || 'Marketplace',
      sectors: sectorsList,
      tier: primaryTier,
      location: primaryLocation,
      locations: locationsList.length > 0 ? locationsList : [primaryLocation],
      phone: primaryPhone,
      hasUniquePhone,
      verified: acc.verified,
      isSynthesizedCatalogSeller: synthesized,
      description: undefined,
      hasGenuineDescription: false,
      dealsIn: sectorsList,
      hasGenuineWorkingHours: false,
      guarantees: [],
      rating: avgRating,
      reviewsCount: maxReviewsCount,
      hasGenuineReviews: false,
      responseTime: primaryResponseTime,
      linkedProductIds: acc.linkedProductIds,
      linkedVehicleIds: acc.linkedVehicleIds,
      linkedShowroomIds,
    });
  }

  return { sellers, byId, bySlug, byNormalizedAlias };
}

let cachedRegistry: ReturnType<typeof buildRegistryInternal> | null = null;

function getRegistry() {
  if (!cachedRegistry) {
    cachedRegistry = buildRegistryInternal();
  }
  return cachedRegistry;
}

/**
 * Returns all canonical public static sellers (Tier 1 + Tier 2).
 * Never includes private accounts, PII, or localStorage user listings.
 */
export function getAllPublicSellers(): CanonicalPublicSeller[] {
  return getRegistry().sellers;
}

/**
 * Returns strictly Tier 1 non-synthesized public sellers eligible for SEO indexing.
 */
export function getSeoEligiblePublicSellers(): CanonicalPublicSeller[] {
  return getRegistry().sellers.filter((s) => s.seoEligibility === 'tier1-indexable');
}

export function resolvePublicSellerById(rawId: string): CanonicalPublicSeller | null {
  const cleaned = rawId.trim();
  if (!cleaned || isPrivateOrBlockedSellerIdentifier(cleaned)) return null;
  return getRegistry().byId.get(cleaned) ?? null;
}

export function resolvePublicSellerBySlug(rawSlug: string): CanonicalPublicSeller | null {
  const cleaned = rawSlug.trim().toLowerCase();
  if (!cleaned || isPrivateOrBlockedSellerIdentifier(cleaned)) return null;
  return getRegistry().bySlug.get(cleaned) ?? null;
}

/**
 * Strictly resolves a seller display name against canonical names and explicit curated aliases.
 * Returns null for unknown, user-local, or private names (never fuzzy substring matching).
 */
export function resolvePublicSellerByName(rawName: string): CanonicalPublicSeller | null {
  if (!rawName || isPrivateOrBlockedSellerIdentifier(rawName)) return null;
  const key = normalizeSellerLookupKey(rawName);
  return getRegistry().byNormalizedAlias.get(key) ?? null;
}

/**
 * Resolves the canonical ShowroomBrandProfile if the given seller matches one of the 12 public brands.
 */
export function resolveShowroomBrandForSeller(
  seller: CanonicalPublicSeller | null
): ShowroomBrandProfile | null {
  if (!seller?.showroomBrandId) return null;
  return SHOWROOM_BRAND_PROFILES.find((b) => b.id === seller.showroomBrandId) ?? null;
}

/**
 * Checks whether a listing (static or local user-created) accurately belongs to a target seller.
 *
 * - If the target resolves to a canonical public seller: matches strictly by canonical listing IDs
 *   (for static listings) or exact canonical alias match (for any local user listing explicitly tagged
 *   with that seller's exact name/alias).
 * - If the target is a local custom seller not in the public registry: matches strictly by exact
 *   normalized seller name ONLY (never falls back to unrelated sector listings).
 */
export function doesStaticListingMatchSeller(params: {
  listingId: string;
  listingType: 'product' | 'vehicle';
  listingSellerName: string;
  targetSellerName: string;
  resolvedTargetSeller?: CanonicalPublicSeller | null;
}): boolean {
  const { listingId, listingType, listingSellerName, targetSellerName } = params;
  const resolvedTarget =
    params.resolvedTargetSeller !== undefined
      ? params.resolvedTargetSeller
      : resolvePublicSellerByName(targetSellerName);

  const isLocalUserListing =
    listingId.startsWith('user-prod-') || listingId.startsWith('veh-user-');

  if (resolvedTarget) {
    if (!isLocalUserListing) {
      return listingType === 'vehicle'
        ? resolvedTarget.linkedVehicleIds.includes(listingId)
        : resolvedTarget.linkedProductIds.includes(listingId);
    }
    // For browser-local listings, require exact normalized match against target seller name only
    return (
      normalizeSellerLookupKey(listingSellerName) ===
      normalizeSellerLookupKey(targetSellerName)
    );
  }

  // Non-registry / custom local seller: exact normalized seller name match only
  const normListingSeller = normalizeSellerLookupKey(listingSellerName);
  const normTargetSeller = normalizeSellerLookupKey(targetSellerName);
  if (!normListingSeller || !normTargetSeller) return false;
  return normListingSeller === normTargetSeller;
}
