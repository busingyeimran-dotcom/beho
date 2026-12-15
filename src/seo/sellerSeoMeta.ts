import type { CanonicalPublicSeller } from '../marketplace/data/sellerRegistry';
import { DEFAULT_SOCIAL_IMAGE, SITE_ORIGIN } from '../utils/seoRouting';
import type { SeoPageMeta } from './catalogSeoExtractor';

export type BusinessSchemaType =
  | 'AutoDealer'
  | 'RealEstateAgent'
  | 'Store'
  | 'LocalBusiness'
  | 'Organization';

function truncateText(text: string, maxLen = 158): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Resolves an accurate Schema.org business @type strictly from the seller's genuine
 * catalog sector/category — never guesses or exaggerates business scope.
 */
export function resolveSellerSchemaType(seller: CanonicalPublicSeller): BusinessSchemaType {
  const sectorLower = seller.primarySector.toLowerCase();
  const nameLower = seller.displayName.toLowerCase();

  if (
    sectorLower.includes('automotive') ||
    sectorLower.includes('vehicle') ||
    sectorLower.includes('luxury car') ||
    nameLower.includes('auto') ||
    nameLower.includes('motor') ||
    nameLower.includes('supercar')
  ) {
    return 'AutoDealer';
  }

  if (
    sectorLower.includes('real estate') &&
    !nameLower.includes('architectural studio')
  ) {
    return 'RealEstateAgent';
  }

  if (nameLower.includes('architectural studio')) {
    return 'Organization';
  }

  if (
    sectorLower.includes('fashion') ||
    sectorLower.includes('clothes') ||
    sectorLower.includes('flagship tech') ||
    sectorLower.includes('electronics') ||
    sectorLower.includes('horology') ||
    sectorLower.includes('watches') ||
    sectorLower.includes('spare parts') ||
    sectorLower.includes('sport') ||
    sectorLower.includes('bathroom')
  ) {
    return 'Store';
  }

  return 'LocalBusiness';
}

/**
 * Converts a genuine local static asset path (e.g. "/src/assets/images/...") or HTTPS URL
 * into a canonical absolute HTTPS URL on behoglobal.com. Returns null when no genuine image exists.
 */
export function resolveAbsoluteSellerImageUrl(rawImage?: string): string | null {
  if (!rawImage || typeof rawImage !== 'string') return null;
  const trimmed = rawImage.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${SITE_ORIGIN}${trimmed}`;
  if (trimmed.startsWith('src/assets/')) return `${SITE_ORIGIN}/${trimmed}`;
  return null;
}

/**
 * Builds an authentic, non-fabricated meta description using only real static fields.
 */
export function buildSellerMetaDescription(seller: CanonicalPublicSeller): string {
  if (seller.hasGenuineDescription && seller.description) {
    return truncateText(`${seller.displayName} (${seller.location}): ${seller.description}`);
  }

  const totalListings = seller.linkedProductIds.length + seller.linkedVehicleIds.length;
  const listingPhrase =
    totalListings > 0
      ? `Browse ${totalListings} verified ${seller.primarySector.toLowerCase()} ${
          totalListings === 1 ? 'listing' : 'listings'
        }`
      : `Explore verified ${seller.primarySector.toLowerCase()} offerings`;

  return truncateText(
    `${seller.displayName} in ${seller.location}. ${listingPhrase} from this ${seller.tier.toLowerCase()} on BEHO Global.`
  );
}

/**
 * Builds a unique page title for a canonical public seller.
 */
export function buildSellerPageTitle(seller: CanonicalPublicSeller): string {
  if (seller.seoEligibility === 'tier2-deferred') {
    return `${seller.displayName} | BEHO Global`;
  }
  if (seller.sourceType === 'showroom-brand') {
    return `${seller.displayName} — Official Brand Showroom | BEHO Global`;
  }
  return `${seller.displayName} — ${seller.primarySector} Seller | BEHO Global`;
}

/**
 * Builds Schema.org Business JSON-LD strictly from genuine verified seller fields.
 *
 * Strictly OMITS:
 * - AggregateRating & Review (never publishes templated or placeholder reviews)
 * - Shared placeholder phone numbers (only emits telephone when hasUniquePhone === true)
 * - Fabricated street addresses, opening hours, logos, or social profiles
 */
export function buildSellerJsonLd(
  seller: CanonicalPublicSeller,
  canonicalUrl: string,
  genuineImageUrl: string | null,
  description: string
): Record<string, unknown> {
  const schemaType = resolveSellerSchemaType(seller);
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    '@id': `${canonicalUrl}#business`,
    name: seller.displayName,
    url: canonicalUrl,
    description,
  };

  if (genuineImageUrl) {
    jsonLd.image = genuineImageUrl;
  }

  // Only emit telephone when genuinely merchant-specific (never shared placeholder phones)
  if (seller.hasUniquePhone && seller.phone) {
    jsonLd.telephone = seller.phone;
  }

  // Build PostalAddress only from genuine location / street address data
  const cleanLocation = seller.location?.trim();
  if (seller.fullAddress || (cleanLocation && !cleanLocation.toLowerCase().includes('east africa ready'))) {
    const address: Record<string, string> = {
      '@type': 'PostalAddress',
      addressCountry: 'UG',
    };
    if (seller.fullAddress) {
      address.streetAddress = seller.fullAddress;
    }
    if (cleanLocation) {
      address.addressLocality = cleanLocation;
    }
    jsonLd.address = address;
  }

  // Only emit foundingDate when genuinely defined in static catalog
  if (typeof seller.foundedYear === 'number' && seller.foundedYear > 1900) {
    jsonLd.foundingDate = String(seller.foundedYear);
  }

  // Only emit openingHours when genuinely defined per business (Showroom Brands)
  if (seller.hasGenuineWorkingHours && seller.workingHoursFull) {
    jsonLd.openingHours = seller.workingHoursFull;
  }

  if (seller.dealsIn && seller.dealsIn.length > 0) {
    jsonLd.knowsAbout = seller.dealsIn;
  }

  return jsonLd;
}

/**
 * Produces complete server-side & client-side SEO metadata for a canonical public seller.
 *
 * - Tier 1 (`tier1-indexable`): index, follow + production canonical + valid Business JSON-LD.
 * - Tier 2 (`tier2-deferred`): noindex, follow + NO canonical + NO JSON-LD (accessible storefront,
 *   strictly excluded from search indexing).
 */
export function buildSellerSeoPageMeta(seller: CanonicalPublicSeller): SeoPageMeta {
  const path = `/seller/${encodeURIComponent(seller.slug)}`;
  const canonicalUrl = `${SITE_ORIGIN}${path}`;
  const title = buildSellerPageTitle(seller);
  const description = buildSellerMetaDescription(seller);
  const genuineImage =
    resolveAbsoluteSellerImageUrl(seller.coverImageUrl) ||
    resolveAbsoluteSellerImageUrl(seller.avatarImageUrl);
  const socialImage = genuineImage || DEFAULT_SOCIAL_IMAGE;

  if (seller.seoEligibility !== 'tier1-indexable') {
    return {
      path,
      canonical: '',
      title,
      description,
      ogType: 'profile',
      robots: 'noindex, follow',
      image: socialImage,
      entityType: 'seller',
    };
  }

  return {
    path,
    canonical: canonicalUrl,
    title,
    description,
    ogType: 'profile',
    robots: 'index, follow',
    image: socialImage,
    entityType: 'seller',
    jsonLd: buildSellerJsonLd(seller, canonicalUrl, genuineImage, description),
  };
}
