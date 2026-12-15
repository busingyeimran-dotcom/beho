import { PHONE_CATALOG } from '../data/catalog';
import { getAllVehicles } from '../marketplace/data/automotiveData';
import { LUXURY_FOR_YOU_SHOWROOMS } from '../marketplace/data/luxuryForYouCatalog';
import { getStaticSectorProductDetails } from '../marketplace/data/productDetailCatalog';
import { getAllPublicSellers } from '../marketplace/data/sellerRegistry';
import {
  DEFAULT_HOME_META,
  DEFAULT_SOCIAL_IMAGE,
  PUBLIC_CATEGORIES,
  SITE_ORIGIN,
} from '../utils/seoRouting';
import { buildSellerSeoPageMeta } from './sellerSeoMeta';

export interface SeoPageMeta {
  path: string;
  canonical: string;
  title: string;
  description: string;
  ogType: 'website' | 'product' | 'profile';
  robots: string;
  image: string;
  entityType: 'home' | 'explore' | 'showrooms' | 'category' | 'product' | 'vehicle' | 'showroom' | 'seller';
  jsonLd?: Record<string, unknown>;
}

export interface SeoManifest {
  generatedAt: string;
  routes: Record<string, SeoPageMeta>;
  aliases: Record<string, string>;
}

function truncateDescription(text: string, maxLen = 158): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Extracts SEO metadata strictly from genuine, deterministic public static catalogs.
 * Never reads browser localStorage, user-private listings, private showroom codes,
 * accounts, chats, or transactional views.
 */
export function buildPublicSeoManifest(): SeoManifest {
  const routes: Record<string, SeoPageMeta> = {};
  const aliases: Record<string, string> = {};

  // 1. Homepage
  routes['/'] = {
    path: '/',
    canonical: `${SITE_ORIGIN}/`,
    title: DEFAULT_HOME_META.title,
    description: DEFAULT_HOME_META.description,
    ogType: 'website',
    robots: 'index, follow',
    image: DEFAULT_SOCIAL_IMAGE,
    entityType: 'home',
  };

  // 2. Public Explore
  routes['/explore'] = {
    path: '/explore',
    canonical: `${SITE_ORIGIN}/explore`,
    title: 'Explore Marketplace — Trending Products & Luxury Collections | BEHO Global',
    description:
      'Explore trending verified electronics, luxury automotive, real estate, bespoke interiors, and flagship brands on BEHO Global.',
    ogType: 'website',
    robots: 'index, follow',
    image: DEFAULT_SOCIAL_IMAGE,
    entityType: 'explore',
  };

  // 3. Public 3D Showroom Hub
  routes['/showrooms'] = {
    path: '/showrooms',
    canonical: `${SITE_ORIGIN}/showrooms`,
    title: '3D Showrooms — Immersive Virtual Inspection & Luxury Spaces | BEHO Global',
    description:
      'Step inside interactive 3D showrooms for flagship smartphones, laptops, vehicles, luxury real estate, hotels, and curated interiors on BEHO Global.',
    ogType: 'website',
    robots: 'index, follow',
    image: DEFAULT_SOCIAL_IMAGE,
    entityType: 'showrooms',
  };

  // 4. Genuine Public Categories
  for (const cat of PUBLIC_CATEGORIES) {
    const canonicalPath = `/category/${cat.slug}`;
    routes[canonicalPath] = {
      path: canonicalPath,
      canonical: `${SITE_ORIGIN}${canonicalPath}`,
      title: cat.title,
      description: cat.description,
      ogType: 'website',
      robots: 'index, follow',
      image: DEFAULT_SOCIAL_IMAGE,
      entityType: 'category',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: cat.name,
        description: cat.description,
        url: `${SITE_ORIGIN}${canonicalPath}`,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      },
    };
    for (const alias of cat.aliases) {
      if (alias !== cat.slug) {
        aliases[`/category/${alias}`] = canonicalPath;
      }
    }
  }

  // 5. Genuine Public Static Products
  const staticProducts = getStaticSectorProductDetails();
  for (const prod of staticProducts) {
    if (prod.id.startsWith('user-prod-') || prod.id.startsWith('veh-user-')) continue;
    const canonicalPath = `/product/${encodeURIComponent(prod.id)}`;
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
    const title = `${prod.title} — ${prod.sector} | BEHO Global`;
    const description = truncateDescription(
      `${prod.title} (${prod.price}) by ${prod.brand} in ${prod.sector}. ${prod.description || prod.subtitle}`
    );
    routes[canonicalPath] = {
      path: canonicalPath,
      canonical: canonicalUrl,
      title,
      description,
      ogType: 'product',
      robots: 'index, follow',
      image: DEFAULT_SOCIAL_IMAGE,
      entityType: 'product',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: prod.title,
        description,
        sku: prod.id,
        category: prod.sector,
        brand: { '@type': 'Brand', name: prod.brand },
        url: canonicalUrl,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'UGX',
          price: prod.priceRaw,
          availability: 'https://schema.org/InStock',
          url: canonicalUrl,
        },
      },
    };
    // Alias for mkt- prefixed IDs
    aliases[`/product/${encodeURIComponent(`mkt-${prod.id}`)}`] = canonicalPath;
  }

  // 6. Genuine Public Static Vehicles
  const staticVehicles = getAllVehicles();
  for (const veh of staticVehicles) {
    if (veh.id.startsWith('veh-user-')) continue;
    const canonicalPath = `/vehicle/${encodeURIComponent(veh.id)}`;
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
    const title = `${veh.title} — ${veh.category} | BEHO Global`;
    const description = truncateDescription(
      `${veh.title} (${veh.price}) · ${veh.category} from ${veh.seller.name}. ${veh.description}`
    );
    routes[canonicalPath] = {
      path: canonicalPath,
      canonical: canonicalUrl,
      title,
      description,
      ogType: 'product',
      robots: 'index, follow',
      image: DEFAULT_SOCIAL_IMAGE,
      entityType: 'vehicle',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Vehicle',
        name: veh.title,
        description,
        brand: { '@type': 'Brand', name: veh.brand },
        model: veh.model,
        url: canonicalUrl,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'UGX',
          price: veh.priceRaw,
          availability: veh.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          url: canonicalUrl,
        },
      },
    };
  }

  // 7A. Genuine Public Interactive 3D Studio Showrooms (PHONE_CATALOG)
  const interactiveShowroomIds = new Set<string>();
  for (const item of PHONE_CATALOG) {
    interactiveShowroomIds.add(item.id);
    const canonicalPath = `/showroom/${encodeURIComponent(item.id)}`;
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
    const formattedPrice = `UGX ${Math.round(item.priceUgx).toLocaleString('en-US')}`;
    const title = `${item.name} — Interactive 3D Showroom | BEHO Global`;
    const description = truncateDescription(
      `Inspect ${item.name} (${formattedPrice}) in interactive 3D on BEHO Global. ${item.processor}, ${item.display}, ${item.storage}.`
    );
    routes[canonicalPath] = {
      path: canonicalPath,
      canonical: canonicalUrl,
      title,
      description,
      ogType: 'product',
      robots: 'index, follow',
      image: DEFAULT_SOCIAL_IMAGE,
      entityType: 'showroom',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: `${item.name} 3D Showroom`,
        description,
        sku: item.id,
        category: item.category || '3D Showroom',
        brand: { '@type': 'Brand', name: item.brand },
        url: canonicalUrl,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'UGX',
          price: item.priceUgx,
          availability: 'https://schema.org/InStock',
          url: canonicalUrl,
        },
      },
    };
  }

  // 7B. Genuine Public Curated Showrooms (LUXURY_FOR_YOU_SHOWROOMS)
  for (const sr of LUXURY_FOR_YOU_SHOWROOMS) {
    const rawPath = `/showroom/${encodeURIComponent(sr.id)}`;
    if (sr.isLiveInteractive3D && sr.linkedProductId && interactiveShowroomIds.has(sr.linkedProductId)) {
      // Canonicalize live-3D cards directly to their primary interactive 3D showroom URL
      aliases[rawPath] = `/showroom/${encodeURIComponent(sr.linkedProductId)}`;
      continue;
    }
    const canonicalUrl = `${SITE_ORIGIN}${rawPath}`;
    const title = `${sr.title} — ${sr.category} 3D Showroom | BEHO Global`;
    const description = truncateDescription(
      `${sr.title} (${sr.priceLabel}) · ${sr.category} in ${sr.location}. ${sr.subtitle}`
    );
    routes[rawPath] = {
      path: rawPath,
      canonical: canonicalUrl,
      title,
      description,
      ogType: 'website',
      robots: 'index, follow',
      image: DEFAULT_SOCIAL_IMAGE,
      entityType: 'showroom',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: sr.title,
        description,
        url: canonicalUrl,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      },
    };
  }

  // 8. Canonical Public Sellers (Phase 5C)
  // - Tier 1 (29 eligible businesses): index, follow + canonical URL + genuine Business JSON-LD
  // - Tier 2 (12 deferred synthesized hubs): HTTP 200 storefront with noindex, follow + no canonical + no JSON-LD
  // - Private accounts, PII, localStorage sellers, and unknown slugs are NEVER registered (always HTTP 404).
  const canonicalSellers = getAllPublicSellers();
  for (const seller of canonicalSellers) {
    const sellerMeta = buildSellerSeoPageMeta(seller);
    routes[sellerMeta.path] = sellerMeta;
  }

  return {
    generatedAt: new Date().toISOString(),
    routes,
    aliases,
  };
}
