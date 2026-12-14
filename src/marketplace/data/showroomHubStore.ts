import s24UltraImg from '../../assets/images/samsung_s24_ultra_1792162088141.jpg';
import mercedesImg from '../../assets/images/product_mercedes_c300_1796463173656.jpg';
import iphoneImg from '../../assets/images/product_iphone11_promax_1796463170762.jpg';
import harrierImg from '../../assets/images/product_toyota_harrier_1796463172559.jpg';
import villaImg from '../../assets/images/modern_house_villa_1792162088517.jpg';
import dellImg from '../../assets/images/product_dell_gen10_1796463172928.jpg';
import shopAvatarImg from '../../assets/images/shop_avatar_storefront_1796536643502.jpg';
import imranAvatarImg from '../../assets/images/imran_avatar_1792162225536.jpg';
import {
  formatUgx,
  isCarProduct,
  isLaptopProduct,
  isMercedesProduct,
  normalizeShowroomProduct,
  PHONE_CATALOG,
  PhoneProduct,
  SELLER_INFO,
} from '../../data/catalog';

export const SHOWROOMS_UPDATED_EVENT = 'rukora-showrooms-updated';
export const OPTITECH_PRODUCTS_STORAGE_KEY = 'optispace_optitech_products_v2';
export const MARKETPLACE_USER_PRODUCTS_STORAGE_KEY = 'optispace_marketplace_user_products_v1';

/**
 * Quota-safe localStorage writer for PhoneProduct arrays.
 * If large base64 scan data causes QuotaExceededError, trims duplicate scan textures
 * while keeping imageUrl and IndexedDB glbStorageKey intact so added showrooms never vanish.
 */
export function saveProductListSafe(storageKey: string, products: PhoneProduct[]): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(products));
    return;
  } catch {
    // Fallback: trim redundant base64 fields while preserving imageUrl + glbStorageKey
  }
  try {
    const compact = products.map((p) => ({
      ...p,
      craftedUI: p.craftedUI
        ? {
            ...p.craftedUI,
            lockscreenScreenshotUrl: undefined,
            homeScreenshotUrl: undefined,
            settingsScreenshotUrl: undefined,
            appsScreenshotUrl: undefined,
          }
        : undefined,
      scanAssets: p.scanAssets
        ? {
            ...p.scanAssets,
            frontTextureUrl: undefined,
            backTextureUrl: undefined,
            sideTextureUrl: undefined,
            heroPhotoUrl:
              p.scanAssets.heroPhotoUrl && p.scanAssets.heroPhotoUrl.length < 180_000
                ? p.scanAssets.heroPhotoUrl
                : undefined,
          }
        : undefined,
    }));
    localStorage.setItem(storageKey, JSON.stringify(compact));
    return;
  } catch {
    // Final fallback: strip data-URI imageUrl too so the listing record always survives
  }
  try {
    const minimal = products.map((p) => ({
      ...p,
      imageUrl: p.imageUrl?.startsWith('data:') ? undefined : p.imageUrl,
      craftedUI: undefined,
      scanAssets: p.scanAssets
        ? {
            glbFileName: p.scanAssets.glbFileName,
            glbUrl: p.scanAssets.glbUrl,
            glbSizeKb: p.scanAssets.glbSizeKb,
            glbStorageKey: p.scanAssets.glbStorageKey,
            isImportedGlb: p.scanAssets.isImportedGlb,
          }
        : undefined,
    }));
    localStorage.setItem(storageKey, JSON.stringify(minimal));
  } catch {
    // Ignore unrecoverable storage block
  }
}

export function appendProductToAccountStorage(product: PhoneProduct, isOptiTechAccount: boolean): PhoneProduct {
  const storageKey = isOptiTechAccount
    ? OPTITECH_PRODUCTS_STORAGE_KEY
    : MARKETPLACE_USER_PRODUCTS_STORAGE_KEY;
  const normalized = normalizeShowroomProduct(product);
  try {
    const raw = localStorage.getItem(storageKey);
    const existing: PhoneProduct[] = raw ? JSON.parse(raw) : isOptiTechAccount ? [...PHONE_CATALOG] : [];
    const safeList = Array.isArray(existing) ? existing : [];
    const nextList = [normalized, ...safeList.filter((p) => p.id !== normalized.id)];
    saveProductListSafe(storageKey, nextList);
  } catch {
    saveProductListSafe(storageKey, [normalized]);
  }
  return normalized;
}

export interface ShowroomSellerContact {
  name: string;
  handle: string;
  location: string;
  phone: string;
  whatsappDigits: string; // E.164 without +, e.g. 256772890124
  rating: number;
  reviewCount: number;
  yearsOnRukora: number;
  verified: boolean;
  avatar: string;
}

export interface PrivateShowroomItem {
  id: string;
  linkedProductId?: string;
  title: string;
  subtitle: string;
  category: string;
  priceLabel: string;
  imageUrl: string;
  shareUrl: string;
  accessCode?: string;
  addedAt: number;
  expiresAt: number; // Unix ms; if <= now and not timerPaused, item belongs in Expired tab
  timerPaused?: boolean;
  pausedRemainingMs?: number;
  seller: ShowroomSellerContact;
  inspectionHighlights: string[];
}

export interface GeneratedShowroomCode {
  code: string;
  linkedProductId?: string;
  showroomTitle: string;
  category: string;
  priceLabel: string;
  imageUrl: string;
  createdAt: number;
  expiresAt: number; // 10-minute window
  seller: ShowroomSellerContact;
}

export interface ShowroomAccount {
  id: string;
  name: string;
  email: string;
  handle: string;
  provider: 'marketplace' | 'google' | 'apple' | 'email';
  avatar: string;
  isMarketplaceLinked?: boolean;
  createdShowroomsCount?: number;
}

export interface MarketplaceUserProfile {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  avatar: string;
}

export const SHOWROOM_HUB_STORAGE_KEY = 'rukora_3d_showroom_hub_v2';
const LEGACY_SHOWROOM_HUB_STORAGE_KEY = 'rukora_3d_showroom_hub_v1';
export const MARKETPLACE_PROFILE_KEY = 'rukora_ug_profile_v1';

export const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
export const TEN_MINUTES_MS = 10 * 60 * 1000;

export const DEFAULT_MARKETPLACE_USER: MarketplaceUserProfile = {
  fullName: 'Imran Kallisa',
  email: 'busingyeimran@gmail.com',
  phone: '+256 700 892 400',
  city: 'Kololo, Kampala',
  avatar: imranAvatarImg,
};

export function readMarketplaceProfile(): MarketplaceUserProfile {
  try {
    const raw = localStorage.getItem(MARKETPLACE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        fullName: parsed.fullName || DEFAULT_MARKETPLACE_USER.fullName,
        email: parsed.email || DEFAULT_MARKETPLACE_USER.email,
        phone: parsed.phone || DEFAULT_MARKETPLACE_USER.phone,
        city: parsed.city || DEFAULT_MARKETPLACE_USER.city,
        avatar: imranAvatarImg,
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return DEFAULT_MARKETPLACE_USER;
}

export const DEFAULT_ACTIVE_DELL_XPS_SHOWROOM: PrivateShowroomItem = {
  id: 'active-dell-xps-showroom',
  linkedProductId: 'dell-gen10',
  title: 'Laptop Dell XPS · 10th Gen Core i7',
  subtitle: '512GB NVMe SSD · 16GB RAM · Full 360° Chassis, Ports & Live Windows 11 OS',
  category: 'Laptops & Pro Gear',
  priceLabel: 'UGX 1,680,000',
  imageUrl: dellImg,
  shareUrl: 'https://beho.app/3d/laptop-dell-xps',
  addedAt: Date.now() - 4 * 60 * 1000,
  expiresAt: Date.now() + TWENTY_FOUR_HOURS_MS,
  timerPaused: true,
  pausedRemainingMs: TWENTY_FOUR_HOURS_MS,
  seller: {
    name: 'OptiTech Mobile Store',
    handle: '@optitech',
    location: 'Kampala Road, Kampala',
    phone: '+256 700 412 890',
    whatsappDigits: '256700412890',
    rating: 4.8,
    reviewCount: 418,
    yearsOnRukora: 5,
    verified: true,
    avatar: shopAvatarImg,
  },
  inspectionHighlights: [
    '360° Interactive Dell XPS 3D Hardware View',
    'Live Windows 11 Desktop & App Simulator',
    '89% Battery Health & Red-Danger Fault Scan',
  ],
};

export const DEFAULT_EXPIRED_DUMMY_SHOWROOM: PrivateShowroomItem = {
  id: 'expired-demo-s24-ultra',
  linkedProductId: 's24-ultra',
  title: 'Samsung Galaxy S24 Ultra 5G · Titanium Black',
  subtitle: '512GB · 12GB RAM · 360° Micro-Scratch & Live OS Inspection',
  category: 'Flagship Electronics',
  priceLabel: 'UGX 3,900,000',
  imageUrl: s24UltraImg,
  shareUrl: 'https://beho.app/3d/optitech-s24-ultra-private',
  addedAt: Date.now() - 32 * 60 * 60 * 1000,
  expiresAt: Date.now() - 8 * 60 * 60 * 1000,
  seller: {
    name: 'OptiTech Flagship Kampala',
    handle: '@optitech_kla',
    location: 'Kampala Road · Plaza 14, Suite 2B',
    phone: '+256 772 890 124',
    whatsappDigits: '256772890124',
    rating: 4.9,
    reviewCount: 418,
    yearsOnRukora: 5,
    verified: true,
    avatar: shopAvatarImg,
  },
  inspectionHighlights: [
    '360° High-Res Chassis Scan',
    'Interactive One UI 6.1 OS Test',
    'Verified 100% Battery & Fault Report',
  ],
};

export interface ShowroomTemplate {
  slug: string;
  linkedProductId: string;
  sampleCode: string;
  title: string;
  subtitle: string;
  category: string;
  priceLabel: string;
  imageUrl: string;
  seller: ShowroomSellerContact;
  inspectionHighlights: string[];
}

export const SHOWROOM_TEMPLATES: ShowroomTemplate[] = [
  {
    slug: 'laptop-dell-xps',
    linkedProductId: 'dell-gen10',
    sampleCode: 'DELL-XPS',
    title: 'Laptop Dell XPS · 10th Gen Core i7',
    subtitle: '512GB NVMe SSD · 16GB RAM · Windows 11 Live Desk Preview',
    category: 'Laptops & Pro Gear',
    priceLabel: 'UGX 1,680,000',
    imageUrl: dellImg,
    seller: {
      name: 'OptiTech Mobile Store',
      handle: '@optitech',
      location: 'Kampala Road, Kampala',
      phone: '+256 700 412 890',
      whatsappDigits: '256700412890',
      rating: 4.8,
      reviewCount: 418,
      yearsOnRukora: 5,
      verified: true,
      avatar: shopAvatarImg,
    },
    inspectionHighlights: [
      'Port-by-Port Side Rail Inspection',
      'Battery Cycle & Thermal Health',
      'Live Windows 11 Desktop Test',
    ],
  },
  {
    slug: 'mercedes-c300-amg',
    linkedProductId: 'used-mercedes',
    sampleCode: 'RUK-C300',
    title: 'Mercedes-Benz C300 AMG Line · 2022',
    subtitle: '34,200 km · 2.0L Turbo · Full 360° Walkaround & Cabin View',
    category: 'Luxury Automotive',
    priceLabel: 'UGX 148,000,000',
    imageUrl: mercedesImg,
    seller: {
      name: 'Speke Motors Prestige',
      handle: '@spekemotors_ug',
      location: 'Jinja Road · Lugogo Auto Plaza',
      phone: '+256 752 418 900',
      whatsappDigits: '256752418900',
      rating: 4.9,
      reviewCount: 286,
      yearsOnRukora: 6,
      verified: true,
      avatar: shopAvatarImg,
    },
    inspectionHighlights: [
      '360° Exterior Paint & Rim Audit',
      'Cockpit Cluster & Ambient Interior',
      'Verified Uganda Duty Paid Logbook',
    ],
  },
  {
    slug: 'iphone-11-pro-max',
    linkedProductId: 'iphone-11-pro-max',
    sampleCode: 'OPTI-24X',
    title: 'iPhone 11 Pro Max · Midnight Green',
    subtitle: '256GB · Grade A · Battery Health 91% · Live iOS Preview',
    category: 'Smartphones',
    priceLabel: 'UGX 1,850,000',
    imageUrl: iphoneImg,
    seller: {
      name: 'OptiTech Flagship Kampala',
      handle: '@optitech_kla',
      location: 'Kampala Road · Plaza 14, Suite 2B',
      phone: '+256 772 890 124',
      whatsappDigits: '256772890124',
      rating: 4.9,
      reviewCount: 418,
      yearsOnRukora: 5,
      verified: true,
      avatar: shopAvatarImg,
    },
    inspectionHighlights: [
      'TrueDepth & Triple-Lens Macro Scan',
      'Red-Danger Cosmetic Wear Overlay',
      '12-Month Kampala Warranty',
    ],
  },
  {
    slug: 'toyota-harrier-hybrid',
    linkedProductId: 'used-toyota',
    sampleCode: 'RUK-HARR',
    title: 'Toyota Harrier Hybrid Executive · 2021',
    subtitle: '41,800 km · AWD Hybrid · Panoramic Roof 3D Inspection',
    category: 'Automotive SUV',
    priceLabel: 'UGX 112,000,000',
    imageUrl: harrierImg,
    seller: {
      name: 'Kampala Auto Vault',
      handle: '@kla_autovault',
      location: 'Ntinda · Stretcher Road Bond 9',
      phone: '+256 701 644 310',
      whatsappDigits: '256701644310',
      rating: 4.8,
      reviewCount: 194,
      yearsOnRukora: 4,
      verified: true,
      avatar: shopAvatarImg,
    },
    inspectionHighlights: [
      'Hybrid Battery Diagnostic Scan',
      'Full 360° Underbody & Alloy Check',
      'Verified Auction Sheet 4.5B',
    ],
  },
  {
    slug: 'kololo-penthouse-villa',
    linkedProductId: 's24-ultra',
    sampleCode: 'VILLA-3D',
    title: 'Kololo Hill Residence · 5-Bed Architectural Villa',
    subtitle: '680 sqm · Infinity Pool · Private Spatial Tour',
    category: 'Luxury Real Estate',
    priceLabel: 'UGX 2,450,000,000',
    imageUrl: villaImg,
    seller: {
      name: 'Pearl Crest Realty',
      handle: '@pearlcrest_ug',
      location: 'Kololo · Acacia Avenue Suites',
      phone: '+256 782 503 118',
      whatsappDigits: '256782503118',
      rating: 5.0,
      reviewCount: 112,
      yearsOnRukora: 7,
      verified: true,
      avatar: shopAvatarImg,
    },
    inspectionHighlights: [
      'Architectural 3D Floorplan Walkthrough',
      'Daylight & Terrace Orientation View',
      'Verified Freehold Land Title',
    ],
  },
];

export interface ShowroomHubPersistedState {
  showrooms: PrivateShowroomItem[];
  generatedCodes: GeneratedShowroomCode[];
  accounts: ShowroomAccount[];
  activeAccountId: string | null;
}

export function loadShowroomHubState(): ShowroomHubPersistedState {
  try {
    const raw = localStorage.getItem(SHOWROOM_HUB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ShowroomHubPersistedState>;
      const rawShowrooms =
        Array.isArray(parsed.showrooms) && parsed.showrooms.length > 0
          ? parsed.showrooms
          : [DEFAULT_ACTIVE_DELL_XPS_SHOWROOM, DEFAULT_EXPIRED_DUMMY_SHOWROOM];
      const normalizedShowrooms = rawShowrooms.map((s) =>
        s.id === DEFAULT_EXPIRED_DUMMY_SHOWROOM.id
          ? s
          : {
              ...s,
              timerPaused: true,
              pausedRemainingMs: s.pausedRemainingMs ?? TWENTY_FOUR_HOURS_MS,
            }
      );
      return {
        showrooms: normalizedShowrooms,
        generatedCodes: Array.isArray(parsed.generatedCodes) ? parsed.generatedCodes : [],
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        activeAccountId: parsed.activeAccountId ?? null,
      };
    }

    // Migrate previously synced accounts from v1 while seeding the Active Dell XPS showroom card
    const legacyRaw = localStorage.getItem(LEGACY_SHOWROOM_HUB_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<ShowroomHubPersistedState>;
      const legacyShowrooms = Array.isArray(legacy.showrooms) ? legacy.showrooms : [];
      const hasDell = legacyShowrooms.some((s) => s.id === DEFAULT_ACTIVE_DELL_XPS_SHOWROOM.id);
      const hasExpired = legacyShowrooms.some((s) => s.id === DEFAULT_EXPIRED_DUMMY_SHOWROOM.id);
      return {
        showrooms: [
          ...(hasDell ? [] : [DEFAULT_ACTIVE_DELL_XPS_SHOWROOM]),
          ...legacyShowrooms,
          ...(hasExpired ? [] : [DEFAULT_EXPIRED_DUMMY_SHOWROOM]),
        ],
        generatedCodes: Array.isArray(legacy.generatedCodes) ? legacy.generatedCodes : [],
        accounts: Array.isArray(legacy.accounts) ? legacy.accounts : [],
        activeAccountId: legacy.activeAccountId ?? null,
      };
    }
  } catch {
    // Fallback to clean initial state
  }

  return {
    // Active tab starts with wired Laptop Dell XPS showroom; Expired tab starts with dummy showroom
    showrooms: [DEFAULT_ACTIVE_DELL_XPS_SHOWROOM, DEFAULT_EXPIRED_DUMMY_SHOWROOM],
    generatedCodes: [],
    accounts: [],
    activeAccountId: null,
  };
}

export function saveShowroomHubState(state: ShowroomHubPersistedState): void {
  try {
    localStorage.setItem(SHOWROOM_HUB_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resolveShowroomFromLink(rawUrl: string): PrivateShowroomItem {
  const trimmed = rawUrl.trim();
  const normalized = trimmed.toLowerCase();

  let matched = SHOWROOM_TEMPLATES.find(
    (t) =>
      normalized.includes(t.slug) ||
      normalized.includes(t.title.toLowerCase().split(' ')[0]) ||
      (t.slug.includes('mercedes') && (normalized.includes('benz') || normalized.includes('car'))) ||
      (t.slug.includes('iphone') && normalized.includes('iphone')) ||
      (t.slug.includes('harrier') && normalized.includes('toyota')) ||
      (t.slug.includes('villa') && (normalized.includes('villa') || normalized.includes('house'))) ||
      (t.slug.includes('dell') && (normalized.includes('dell') || normalized.includes('laptop')))
  );

  if (!matched) {
    // Deterministic pick based on URL string so any pasted seller link produces a rich 3D showroom card
    let hash = 0;
    for (let i = 0; i < normalized.length; i += 1) {
      hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
    }
    matched = SHOWROOM_TEMPLATES[hash % SHOWROOM_TEMPLATES.length];
  }

  const now = Date.now();
  const safeUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://beho.app/3d/${trimmed.replace(/^\/+/, '')}`;

  return {
    id: `sr-${now}-${Math.random().toString(36).slice(2, 6)}`,
    linkedProductId: matched.linkedProductId,
    title: matched.title,
    subtitle: matched.subtitle,
    category: matched.category,
    priceLabel: matched.priceLabel,
    imageUrl: matched.imageUrl,
    shareUrl: safeUrl,
    addedAt: now,
    expiresAt: now + TWENTY_FOUR_HOURS_MS,
    timerPaused: true,
    pausedRemainingMs: TWENTY_FOUR_HOURS_MS,
    seller: matched.seller,
    inspectionHighlights: matched.inspectionHighlights,
  };
}

export function generateAccessCodeString(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RK-${suffix.slice(0, 3)}${suffix.slice(3)}`;
}

export function formatCountdownHMS(remainingMs: number): string {
  const safe = Math.max(0, Math.floor(remainingMs / 1000));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCountdownMS(remainingMs: number): string {
  const safe = Math.max(0, Math.floor(remainingMs / 1000));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function buildWhatsAppRenewalUrl(item: PrivateShowroomItem): string {
  const message = `Hello ${item.seller.name}, my 24-hour beho 3D Showroom access for "${item.title}" has expired. Could you please share a new private inspection link or 10-minute showroom code?`;
  return `https://wa.me/${item.seller.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function notifyShowroomsUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SHOWROOMS_UPDATED_EVENT));
  }
}

export interface ShowroomOwnerMeta {
  name?: string;
  handle?: string;
  location?: string;
  phone?: string;
  avatar?: string;
}

export function buildConfirmedShowroomFromProduct(
  product: PhoneProduct,
  owner?: ShowroomOwnerMeta
): PrivateShowroomItem {
  const now = Date.now();
  const isCar = isCarProduct(product);
  const isLaptop = isLaptopProduct(product);
  const isMerc = isMercedesProduct(product);
  const sellerName = owner?.name || product.sellerName || SELLER_INFO.name;
  const isOpti = sellerName.toLowerCase().includes('optitech');
  const sellerPhone = owner?.phone || product.sellerPhone || SELLER_INFO.phone;
  const sellerDigits = sellerPhone.replace(/\D/g, '') || '256700412890';
  const sellerHandle =
    owner?.handle ||
    (isOpti
      ? '@optitech'
      : `@${sellerName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'seller'}`);

  const displayCategory = isCar
    ? 'Luxury Automotive'
    : isLaptop
    ? 'Laptops & Pro Gear'
    : product.category || 'Smartphones';

  const subtitle = isCar
    ? `${product.mileageKm || product.storage || 'Verified Mileage'} · ${product.ram || 'Auto'} · Kampala 360° Bond Walkaround`
    : isLaptop
    ? `${product.storage || '512GB SSD'} · ${product.ram || '16GB RAM'} · Live Shop Desk & OS Inspection`
    : `${product.storage || '256GB'} · ${product.ram || '8GB RAM'} · Full 360° Chassis & Live OS Inspection`;

  const fallbackImg = isCar
    ? isMerc
      ? mercedesImg
      : harrierImg
    : isLaptop
    ? dellImg
    : s24UltraImg;

  return {
    id: `confirmed-sr-${product.id}`,
    linkedProductId: product.id,
    title: product.name,
    subtitle,
    category: displayCategory,
    priceLabel: formatUgx(product.priceUgx),
    imageUrl:
      product.scanAssets?.heroPhotoUrl ||
      product.imageUrl ||
      product.scanAssets?.frontTextureUrl ||
      fallbackImg,
    shareUrl: `https://beho.app/3d/${product.id}`,
    addedAt: now,
    expiresAt: now + TWENTY_FOUR_HOURS_MS,
    timerPaused: true,
    pausedRemainingMs: TWENTY_FOUR_HOURS_MS,
    seller: {
      name: sellerName,
      handle: sellerHandle,
      location: owner?.location || product.sellerLocation || SELLER_INFO.address,
      phone: sellerPhone,
      whatsappDigits: sellerDigits,
      rating: product.rating ?? 4.9,
      reviewCount: isOpti ? 418 : 12,
      yearsOnRukora: isOpti ? 5 : 2,
      verified: true,
      avatar: owner?.avatar || shopAvatarImg,
    },
    inspectionHighlights: [
      product.processor || (isCar ? '360° Kampala Bond Walkaround' : '360° Hardware Inspection'),
      product.display || (isCar ? 'Verified Ugandan Logbook & Cabin' : 'Verified Display & Ports'),
      product.battery || 'Confirmed Active Showroom',
    ],
  };
}

export function upsertConfirmedShowroomFromProduct(
  product: PhoneProduct,
  owner?: ShowroomOwnerMeta
): PrivateShowroomItem {
  const state = loadShowroomHubState();
  const nextItem = buildConfirmedShowroomFromProduct(product, owner);
  const filtered = state.showrooms.filter(
    (sr) => sr.linkedProductId !== product.id && sr.id !== nextItem.id
  );
  const nextState: ShowroomHubPersistedState = {
    ...state,
    showrooms: [nextItem, ...filtered],
  };
  saveShowroomHubState(nextState);
  notifyShowroomsUpdated();
  return nextItem;
}

const SEEDED_CATALOG_IDS = new Set(PHONE_CATALOG.map((p) => p.id));

/**
 * Ensures any user/seller-added showroom items persisted in product storage
 * (including previously added items like Mercedes Benz 2016) are automatically
 * confirmed & visible as active showrooms of their owning account.
 */
export function syncProductsToConfirmedShowrooms(
  products: PhoneProduct[],
  defaultOwner?: ShowroomOwnerMeta
): void {
  const customAdded = products.filter((p) => !SEEDED_CATALOG_IDS.has(p.id));
  if (customAdded.length === 0) return;

  const state = loadShowroomHubState();
  let changed = false;
  const nextShowrooms = [...state.showrooms];

  for (const prod of customAdded) {
    const built = buildConfirmedShowroomFromProduct(prod, {
      name: prod.sellerName || defaultOwner?.name,
      handle: defaultOwner?.handle,
      location: prod.sellerLocation || defaultOwner?.location,
      phone: prod.sellerPhone || defaultOwner?.phone,
      avatar: defaultOwner?.avatar,
    });
    const existingIdx = nextShowrooms.findIndex(
      (sr) => sr.linkedProductId === prod.id || sr.id === built.id
    );
    if (existingIdx === -1) {
      nextShowrooms.unshift(built);
      changed = true;
    } else {
      const existing = nextShowrooms[existingIdx];
      if (
        existing.title !== built.title ||
        existing.category !== built.category ||
        existing.seller.name !== built.seller.name ||
        !existing.timerPaused
      ) {
        nextShowrooms[existingIdx] = {
          ...existing,
          ...built,
          addedAt: existing.addedAt || built.addedAt,
        };
        changed = true;
      }
    }
  }

  if (changed) {
    saveShowroomHubState({
      ...state,
      showrooms: nextShowrooms,
    });
    notifyShowroomsUpdated();
  }
}

