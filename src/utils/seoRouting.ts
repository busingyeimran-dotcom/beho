export const SITE_ORIGIN = 'https://behoglobal.com';
export const DEFAULT_SOCIAL_IMAGE = `${SITE_ORIGIN}/assets/aistudio/Gemini_Generated_Image_kdrpr7kdrpr7kdrp__1__b2d2058d.jpeg`;

export const DEFAULT_HOME_META = {
  title: 'beho — The only app every business needs',
  description:
    'beho — The only app every business needs. Shop, explore 3D showrooms, and experience flagship brands in real time.',
  canonical: `${SITE_ORIGIN}/`,
  robots: 'index, follow',
  ogType: 'website' as const,
};

export interface PublicCategoryDefinition {
  slug: string;
  name: string;
  aliases: string[];
  title: string;
  description: string;
  hasDedicatedPage: boolean;
}

export const PUBLIC_CATEGORIES: PublicCategoryDefinition[] = [
  {
    slug: 'electronics',
    name: 'Electronics',
    aliases: ['electronics'],
    title: 'Electronics — Flagship Phones, Laptops & Audio | BEHO Global',
    description:
      'Shop verified flagship smartphones, executive laptops, studio audio, and smart electronics with interactive previews on BEHO Global.',
    hasDedicatedPage: true,
  },
  {
    slug: 'automotive',
    name: 'Automotive',
    aliases: ['automotive', 'vehicles', 'cars'],
    title: 'Luxury Automotive & Verified Vehicles | BEHO Global',
    description:
      'Explore verified luxury SUVs, executive sedans, sports cars, and commercial pickups from certified dealers on BEHO Global.',
    hasDedicatedPage: true,
  },
  {
    slug: 'real-estate',
    name: 'Real Estate',
    aliases: ['real-estate', 'realestate'],
    title: 'Luxury Real Estate & Architectural Properties | BEHO Global',
    description:
      'Discover architectural villas, penthouses, apartments, commercial properties, and prime land across Uganda and East Africa on BEHO Global.',
    hasDedicatedPage: true,
  },
  {
    slug: 'fashion',
    name: 'Fashion & Apparel',
    aliases: ['fashion', 'fashion-apparel'],
    title: 'Fashion & Luxury Apparel | BEHO Global',
    description:
      'Browse authentic designer fashion, tailored couture, footwear, and luxury accessories from verified boutiques on BEHO Global.',
    hasDedicatedPage: true,
  },
  {
    slug: 'home-living',
    name: 'Home & Living',
    aliases: ['home-living', 'home'],
    title: 'Home & Living — Bespoke Furniture & Interiors | BEHO Global',
    description:
      'Shop bespoke sofas, architectural dining sets, lighting, and interior living collections with 3D previews on BEHO Global.',
    hasDedicatedPage: true,
  },
  {
    slug: 'beauty',
    name: 'Beauty & Personal Care',
    aliases: ['beauty', 'beauty-personal-care'],
    title: 'Beauty & Personal Care | BEHO Global',
    description:
      'Discover curated skincare, fragrance, grooming, and luxury personal care collections from verified sellers on BEHO Global.',
    hasDedicatedPage: false,
  },
  {
    slug: 'sports',
    name: 'Sports & Outdoors',
    aliases: ['sports', 'sports-outdoors'],
    title: 'Sports & Outdoors | BEHO Global',
    description:
      'Explore performance fitness gear, outdoor equipment, and authentic athletic footwear on BEHO Global.',
    hasDedicatedPage: false,
  },
  {
    slug: 'food',
    name: 'Food & Beverages',
    aliases: ['food', 'food-beverages'],
    title: 'Food & Beverages | BEHO Global',
    description:
      'Browse artisanal foods, gourmet pantry selections, and specialty beverages from trusted merchants on BEHO Global.',
    hasDedicatedPage: false,
  },
  {
    slug: 'construction',
    name: 'Construction & Tools',
    aliases: ['construction', 'construction-tools'],
    title: 'Construction & Tools | BEHO Global',
    description:
      'Source industrial-grade power tools, hardware, and construction equipment from verified suppliers on BEHO Global.',
    hasDedicatedPage: false,
  },
];

export function resolveCategoryBySlug(rawSlug: string): PublicCategoryDefinition | null {
  const clean = decodeSafe(rawSlug).trim().toLowerCase();
  if (!clean) return null;
  return (
    PUBLIC_CATEGORIES.find(
      (cat) => cat.slug === clean || cat.aliases.includes(clean)
    ) ?? null
  );
}

export function resolveCategoryByName(rawName: string): PublicCategoryDefinition | null {
  const clean = rawName.trim().toLowerCase();
  if (!clean) return null;
  return (
    PUBLIC_CATEGORIES.find(
      (cat) =>
        cat.name.toLowerCase() === clean ||
        cat.slug === clean ||
        cat.aliases.includes(clean)
    ) ?? null
  );
}

export function normalizePublicProductId(rawId: string): string {
  const cleaned = decodeSafe(rawId).trim();
  return cleaned.startsWith('mkt-') ? cleaned.slice(4) : cleaned;
}

export function isUserLocalListingId(rawId: string): boolean {
  const clean = normalizePublicProductId(rawId);
  return clean.startsWith('user-prod-') || clean.startsWith('veh-user-');
}

/**
 * Genuine seeded interactive 3D studio showroom IDs from src/data/catalog.ts (PHONE_CATALOG).
 * Kept lightweight here so src/App.tsx can resolve /showroom/:id without eagerly importing
 * Three.js or catalog image assets on the homepage critical path.
 */
export const PUBLIC_INTERACTIVE_3D_SHOWROOM_IDS = new Set<string>([
  's24-ultra',
  'iphone-11-pro-max',
  'tecno-camon-20',
  'hike-notebook',
  'dell-gen10',
  'used-mercedes',
  'used-toyota',
]);

export const LIVE_3D_SHOWROOM_ALIASES: Record<string, string> = {
  'fy-auto-mercedes-c300': 'used-mercedes',
  'fy-auto-toyota-harrier': 'used-toyota',
  'fy-tech-dell-xps': 'dell-gen10',
  'fy-tech-s24-ultra': 's24-ultra',
  'fy-tech-iphone11-promax': 'iphone-11-pro-max',
  'fy-tech-hike-notebook': 'hike-notebook',
  'fy-tech-tecno-camon-20': 'tecno-camon-20',
};

export function resolveInteractive3DShowroomId(rawId: string): string | null {
  const clean = decodeSafe(rawId).trim();
  if (!clean) return null;
  if (PUBLIC_INTERACTIVE_3D_SHOWROOM_IDS.has(clean)) return clean;
  if (LIVE_3D_SHOWROOM_ALIASES[clean]) return LIVE_3D_SHOWROOM_ALIASES[clean];
  return null;
}

export type ParsedSeoRoute =
  | { kind: 'home' }
  | { kind: 'explore' }
  | { kind: 'showrooms' }
  | { kind: 'category'; slug: string; category: PublicCategoryDefinition; isAlias: boolean }
  | { kind: 'product'; id: string; rawId: string }
  | { kind: 'vehicle'; id: string }
  | { kind: 'showroom'; id: string }
  | { kind: 'seller'; slug: string }
  | { kind: 'login' }
  | { kind: 'admin' }
  | { kind: 'technical' }
  | { kind: 'quality' }
  | {
      kind: 'not-found';
      pathname: string;
      entityType: 'category' | 'product' | 'vehicle' | 'showroom' | 'seller' | 'page';
    };

export function decodeSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function normalizePathname(rawPathname: string): string {
  if (!rawPathname || rawPathname === '/') return '/';
  const collapsed = rawPathname.replace(/\/{2,}/g, '/');
  return collapsed.length > 1 && collapsed.endsWith('/')
    ? collapsed.slice(0, -1)
    : collapsed;
}

export function parsePublicPathname(rawPathname: string): ParsedSeoRoute {
  const pathname = normalizePathname(rawPathname);

  if (pathname === '/') {
    return { kind: 'home' };
  }
  if (pathname === '/explore') {
    return { kind: 'explore' };
  }
  if (pathname === '/showrooms') {
    return { kind: 'showrooms' };
  }
  const lowerPath = pathname.toLowerCase();
  if (
    lowerPath === '/login' ||
    lowerPath.startsWith('/login/') ||
    lowerPath === '/signin' ||
    lowerPath === '/staff'
  ) {
    return { kind: 'login' };
  }
  if (
    lowerPath === '/admin' ||
    lowerPath.startsWith('/admin/') ||
    lowerPath === '/super-admin' ||
    lowerPath.startsWith('/super-admin/')
  ) {
    return { kind: 'admin' };
  }
  if (
    lowerPath === '/technical' ||
    lowerPath.startsWith('/technical/') ||
    lowerPath === '/tech' ||
    lowerPath.startsWith('/tech/')
  ) {
    return { kind: 'technical' };
  }
  if (
    lowerPath === '/quality' ||
    lowerPath.startsWith('/quality/') ||
    lowerPath === '/qa' ||
    lowerPath.startsWith('/qa/')
  ) {
    return { kind: 'quality' };
  }

  const segments = pathname.slice(1).split('/');

  if (segments.length === 2 && segments[0] === 'category') {
    const slug = decodeSafe(segments[1]).trim().toLowerCase();
    const category = resolveCategoryBySlug(slug);
    if (!category) {
      return { kind: 'not-found', pathname, entityType: 'category' };
    }
    return {
      kind: 'category',
      slug: category.slug,
      category,
      isAlias: slug !== category.slug,
    };
  }

  if (segments.length === 2 && segments[0] === 'product') {
    const rawId = decodeSafe(segments[1]).trim();
    if (!rawId) {
      return { kind: 'not-found', pathname, entityType: 'product' };
    }
    return {
      kind: 'product',
      id: normalizePublicProductId(rawId),
      rawId,
    };
  }

  if (segments.length === 2 && segments[0] === 'vehicle') {
    const id = decodeSafe(segments[1]).trim();
    if (!id) {
      return { kind: 'not-found', pathname, entityType: 'vehicle' };
    }
    return { kind: 'vehicle', id };
  }

  if (segments.length === 2 && segments[0] === 'showroom') {
    const id = decodeSafe(segments[1]).trim();
    if (!id) {
      return { kind: 'not-found', pathname, entityType: 'showroom' };
    }
    return { kind: 'showroom', id };
  }

  if (segments.length === 2 && segments[0] === 'seller') {
    const slug = decodeSafe(segments[1]).trim().toLowerCase();
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return { kind: 'not-found', pathname, entityType: 'seller' };
    }
    return { kind: 'seller', slug };
  }

  return { kind: 'not-found', pathname, entityType: 'page' };
}

export const BEHO_ROUTE_CHANGE_EVENT = 'beho:route-change';

/**
 * Lightweight native History API navigator.
 * Keeps browser URL, Back/Forward stack, and cross-shell React state in sync
 * without adding any external router dependency.
 */
export function navigateToPath(
  targetPath: string,
  options?: { replace?: boolean; hash?: string; silent?: boolean }
): void {
  if (typeof window === 'undefined') return;
  const normalizedPath = normalizePathname(targetPath);
  const hashPart = options?.hash
    ? options.hash.startsWith('#')
      ? options.hash
      : `#${options.hash}`
    : '';
  const nextUrl = `${normalizedPath}${hashPart}`;
  const currentUrl = `${normalizePathname(window.location.pathname)}${window.location.hash || ''}`;

  if (currentUrl !== nextUrl) {
    if (options?.replace) {
      window.history.replaceState(null, '', nextUrl);
    } else {
      window.history.pushState(null, '', nextUrl);
    }
  }

  if (!options?.silent) {
    window.dispatchEvent(new Event(BEHO_ROUTE_CHANGE_EVENT));
  }
}

export interface ClientSeoMeta {
  title: string;
  description: string;
  canonical?: string;
  robots?: string;
  ogType?: 'website' | 'product' | 'profile';
  image?: string;
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string | null): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Updates document <title>, description, robots, canonical link, Open Graph,
 * and Twitter tags on every client-side route change so deep routes never
 * inherit the homepage canonical URL.
 */
export function applyClientSeoMeta(meta: ClientSeoMeta): void {
  if (typeof document === 'undefined') return;
  const title = meta.title || DEFAULT_HOME_META.title;
  const description = meta.description || DEFAULT_HOME_META.description;
  const robots = meta.robots || 'index, follow';
  const ogType = meta.ogType || 'website';
  const socialImage = meta.image || DEFAULT_SOCIAL_IMAGE;

  document.title = title;
  upsertMetaTag('meta[name="description"]', 'name', 'description', description);
  upsertMetaTag('meta[name="robots"]', 'name', 'robots', robots);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
  upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', socialImage);
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', socialImage);

  if (meta.canonical) {
    upsertCanonicalLink(meta.canonical);
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', meta.canonical);
  } else {
    upsertCanonicalLink(null);
    const ogUrl = document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.remove();
  }
}

export function isPrivateHash(hash: string): boolean {
  const clean = (hash || '').trim();
  return (
    clean === '#profile' ||
    clean === '#sell' ||
    clean === '#messenger' ||
    clean.startsWith('#chat/') ||
    clean.startsWith('#automated-agent')
  );
}
