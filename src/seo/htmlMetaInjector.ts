import type { SeoManifest, SeoPageMeta } from './catalogSeoExtractor';
import { DEFAULT_SOCIAL_IMAGE, SITE_ORIGIN } from '../utils/seoRouting';

export interface ServerSeoResolution {
  status: 200 | 404;
  meta: SeoPageMeta;
}

function normalizeServerPath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  const collapsed = rawPath.replace(/\/{2,}/g, '/');
  return collapsed.length > 1 && collapsed.endsWith('/')
    ? collapsed.slice(0, -1)
    : collapsed;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildNotFoundMeta(pathname: string): SeoPageMeta {
  const seg = pathname.slice(1).split('/')[0] || '';
  const entityLabel =
    seg === 'product'
      ? 'Product Not Found'
      : seg === 'vehicle'
      ? 'Vehicle Not Found'
      : seg === 'category'
      ? 'Category Not Found'
      : seg === 'showroom'
      ? 'Showroom Not Found'
      : seg === 'seller'
      ? 'Seller Not Found'
      : 'Page Not Found';

  return {
    path: pathname,
    canonical: '',
    title: `${entityLabel} (404) | BEHO Global`,
    description:
      'The requested BEHO Global page could not be found. Browse verified products, categories, and interactive 3D showrooms on BEHO Global.',
    ogType: 'website',
    robots: 'noindex, nofollow',
    image: DEFAULT_SOCIAL_IMAGE,
    entityType: 'home',
  };
}

export function isInternalPortalPath(rawPathname: string): boolean {
  const pathname = normalizeServerPath(rawPathname).toLowerCase();
  return (
    pathname === '/login' ||
    pathname.startsWith('/login/') ||
    pathname === '/signin' ||
    pathname === '/staff' ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/super-admin' ||
    pathname.startsWith('/super-admin/') ||
    pathname === '/technical' ||
    pathname.startsWith('/technical/') ||
    pathname === '/tech' ||
    pathname.startsWith('/tech/') ||
    pathname === '/quality' ||
    pathname.startsWith('/quality/') ||
    pathname === '/qa' ||
    pathname.startsWith('/qa/')
  );
}

function buildInternalPortalMeta(pathname: string): SeoPageMeta {
  const lower = pathname.toLowerCase();
  let title = 'Sign In — BEHO Global';
  let description = 'Sign in to access BEHO Global marketplace, 3D showrooms, and account tools.';
  if (
    lower === '/admin' ||
    lower.startsWith('/admin/') ||
    lower === '/super-admin' ||
    lower.startsWith('/super-admin/')
  ) {
    title = 'Executive Administration — BEHO Global';
    description = 'BEHO Global Super Admin governance portal.';
  } else if (
    lower === '/technical' ||
    lower.startsWith('/technical/') ||
    lower === '/tech' ||
    lower.startsWith('/tech/')
  ) {
    title = 'Technical Operations — BEHO Global';
    description = 'BEHO Global infrastructure, telemetry, and engineering console.';
  } else if (
    lower === '/quality' ||
    lower.startsWith('/quality/') ||
    lower === '/qa' ||
    lower.startsWith('/qa/')
  ) {
    title = 'Quality Assurance & Trust — BEHO Global';
    description = 'BEHO Global seller verification and catalog quality portal.';
  }
  return {
    path: pathname,
    canonical: '',
    title,
    description,
    ogType: 'website',
    robots: 'noindex, nofollow',
    image: DEFAULT_SOCIAL_IMAGE,
    entityType: 'home',
  };
}

/**
 * Resolves an incoming HTTP pathname against the build-time public SEO manifest.
 * Returns HTTP 200 with unique page metadata for verified public routes,
 * HTTP 200 + noindex metadata for internal authentication/management portals,
 * and HTTP 404 + noindex metadata for unknown paths or unknown identifiers.
 */
export function resolveServerSeoRoute(
  manifest: SeoManifest | null,
  rawPathname: string
): ServerSeoResolution {
  const pathname = normalizeServerPath(rawPathname);

  if (isInternalPortalPath(pathname)) {
    return { status: 200, meta: buildInternalPortalMeta(pathname) };
  }

  if (!manifest) {
    if (pathname === '/') {
      return {
        status: 200,
        meta: {
          path: '/',
          canonical: `${SITE_ORIGIN}/`,
          title: 'beho — The only app every business needs',
          description:
            'beho — The only app every business needs. Shop, explore 3D showrooms, and experience flagship brands in real time.',
          ogType: 'website',
          robots: 'index, follow',
          image: DEFAULT_SOCIAL_IMAGE,
          entityType: 'home',
        },
      };
    }
    return { status: 404, meta: buildNotFoundMeta(pathname) };
  }

  // Exact match
  const direct = manifest.routes[pathname];
  if (direct) {
    return { status: 200, meta: direct };
  }

  // Try decoded/encoded normalized form (e.g. /category/Real-Estate or /seller/Kijani-Motors-Ltd)
  const lowerSlugMatch =
    pathname.startsWith('/category/') || pathname.startsWith('/seller/')
      ? pathname.toLowerCase()
      : pathname;
  if (manifest.routes[lowerSlugMatch]) {
    return { status: 200, meta: manifest.routes[lowerSlugMatch] };
  }

  // Canonical alias match (e.g., /category/realestate -> /category/real-estate,
  // /product/mkt-elec-1 -> /product/elec-1, /showroom/fy-tech-s24-ultra -> /showroom/s24-ultra)
  const aliasTarget =
    manifest.aliases[pathname] || manifest.aliases[lowerSlugMatch];
  if (aliasTarget && manifest.routes[aliasTarget]) {
    return { status: 200, meta: manifest.routes[aliasTarget] };
  }

  return { status: 404, meta: buildNotFoundMeta(pathname) };
}

/**
 * Injects route-specific <title>, <meta name="description">, <meta name="robots">,
 * <link rel="canonical">, Open Graph, Twitter Card, and optional entity JSON-LD
 * into index.html before serving to browsers or search crawlers.
 */
export function injectSeoMetaIntoHtml(html: string, meta: SeoPageMeta): string {
  const safeTitle = escapeHtmlText(meta.title);
  const safeTitleAttr = escapeHtmlAttr(meta.title);
  const safeDescAttr = escapeHtmlAttr(meta.description);
  const safeRobots = escapeHtmlAttr(meta.robots);
  const safeOgType = escapeHtmlAttr(meta.ogType);

  let out = html;

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDescAttr}" />`
  );
  out = out.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${safeRobots}" />`
  );

  if (meta.canonical) {
    const safeCanonical = escapeHtmlAttr(meta.canonical);
    out = out.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    );
    out = out.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    );
  } else {
    // Remove canonical and og:url on 404 responses so crawlers never associate a 404 with '/'
    out = out.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '');
    out = out.replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, '');
  }

  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitleAttr}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDescAttr}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${safeOgType}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitleAttr}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDescAttr}" />`
  );

  if (meta.image) {
    const safeImageAttr = escapeHtmlAttr(meta.image);
    out = out.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${safeImageAttr}" />`
    );
    out = out.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${safeImageAttr}" />`
    );
  }

  if (meta.jsonLd) {
    const safeJsonLd = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
    out = out.replace(
      /<\/head>/i,
      `    <script type="application/ld+json" data-beho-route-ld="1">${safeJsonLd}</script>\n  </head>`
    );
  }

  return out;
}
