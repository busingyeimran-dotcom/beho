import { PHONE_CATALOG, SELLER_INFO, formatUgx, type PhoneProduct } from '../../data/catalog';
import { ELECTRONIC_PRODUCTS } from '../data/electronicsData';
import { VEHICLES } from '../data/automotiveData';
import { FEATURED_PROPERTIES } from '../data/realEstateData';
import { getUserListings } from '../data/userListingsStore';
import {
  DEFAULT_ACTIVE_DELL_XPS_SHOWROOM,
  DEFAULT_EXPIRED_DUMMY_SHOWROOM,
  loadShowroomHubState,
  readMarketplaceProfile,
} from '../data/showroomHubStore';
import {
  getSellerPackageFromDb,
  saveSellerPackageToDb,
} from './indexedDbStore';
import type { AgentEntrySource } from './agentConfig';
import type {
  AgentProductFact,
  KnowledgeIntentRecord,
  SellerAgentSettings,
  SellerBusinessProfile,
  SellerCustomQA,
  SellerKnowledgePackage,
} from './types';
import { buildOptiTechApprovedQA } from './optitechAgentPack';

export const MARKETPLACE_USER_PRODUCTS_KEY = 'optispace_marketplace_user_products_v1';

export interface AgentMerchantDirectoryItem {
  sellerId: string;
  businessName: string;
  handle: string;
  category: string;
  location: string;
  verified: boolean;
  isCurrentUserStore?: boolean;
}

export const SELLER_IDS = {
  OPTITECH: 'seller-optitech',
  SPEKE_MOTORS: 'seller-speke-motors',
  PEARL_CREST: 'seller-pearl-crest',
  CURRENT_USER: 'seller-imran-kallisa',
} as const;

export function getAvailableAgentMerchants(): AgentMerchantDirectoryItem[] {
  const userProfile = readMarketplaceProfile();
  return [
    {
      sellerId: SELLER_IDS.OPTITECH,
      businessName: SELLER_INFO.name,
      handle: '@optitech',
      category: 'Phones, Laptops & Verified Electronics',
      location: SELLER_INFO.address,
      verified: true,
    },
    {
      sellerId: SELLER_IDS.SPEKE_MOTORS,
      businessName: 'Speke Motors Prestige',
      handle: '@spekemotors_ug',
      category: 'Automotive & Executive SUVs',
      location: 'Lugogo Bypass, Kampala',
      verified: true,
    },
    {
      sellerId: SELLER_IDS.PEARL_CREST,
      businessName: 'Pearl Crest Realty',
      handle: '@pearlcrest_ug',
      category: 'Real Estate & Luxury Villas',
      location: 'Kololo, Acacia Avenue, Kampala',
      verified: true,
    },
    {
      sellerId: SELLER_IDS.CURRENT_USER,
      businessName: `${userProfile.fullName}'s Store`,
      handle: `@${userProfile.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      category: 'Marketplace Seller Store',
      location: userProfile.city || 'Kampala, Uganda',
      verified: true,
      isCurrentUserStore: true,
    },
  ];
}

/**
 * Strict seller isolation & ownership check:
 * Only permits seller management (editing Q&A, voice settings, reviewing queues, Gemini prep)
 * when the signed-in user owns that merchant store OR explicitly entered from the reference OptiTech Seller Profile (`#`).
 */
export function canManageSellerAgent(
  sellerId: string,
  entrySource?: AgentEntrySource,
  initialMode?: 'customer' | 'seller_manage'
): boolean {
  if (sellerId === SELLER_IDS.CURRENT_USER) {
    return true;
  }
  if (
    sellerId === SELLER_IDS.OPTITECH &&
    (entrySource === 'profile_seller' || initialMode === 'seller_manage')
  ) {
    return true;
  }
  return false;
}

/**
 * Resolve sellerId from a showroom item's seller name/handle.
 */
export function resolveSellerIdFromName(sellerName?: string, handle?: string): string {
  const normalized = `${sellerName || ''} ${handle || ''}`.toLowerCase();
  if (normalized.includes('speke') || normalized.includes('auto')) {
    return SELLER_IDS.SPEKE_MOTORS;
  }
  if (normalized.includes('pearl') || normalized.includes('realty')) {
    return SELLER_IDS.PEARL_CREST;
  }
  const userProfile = readMarketplaceProfile();
  if (
    normalized.includes(userProfile.fullName.toLowerCase()) ||
    normalized.includes('imran')
  ) {
    return SELLER_IDS.CURRENT_USER;
  }
  return SELLER_IDS.OPTITECH;
}

function readUserShowroomProducts(): PhoneProduct[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MARKETPLACE_USER_PRODUCTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PhoneProduct[]) : [];
  } catch {
    return [];
  }
}

function hexToFriendlyColourName(hex?: string): string {
  if (!hex) return 'Factory Finish';
  const normalized = hex.toLowerCase();
  if (normalized.includes('b5ada0') || normalized.includes('8d8578')) return 'Titanium Gray';
  if (normalized.includes('2c3531') || normalized.includes('1f2925')) return 'Midnight Green';
  if (normalized.includes('141720') || normalized.includes('0f172a') || normalized.includes('1e2430')) return 'Obsidian Black';
  if (normalized.includes('cbd5e1') || normalized.includes('e2e8f0') || normalized.includes('f1f5f9')) return 'Platinum Silver';
  if (normalized.includes('2f65eb') || normalized.includes('1d4ed8')) return 'Cobalt Blue';
  if (normalized.includes('d8c9b4') || normalized.includes('b48a54')) return 'Desert Sand';
  return 'Standard Finish';
}

function phoneProductToAgentFact(
  p: PhoneProduct,
  sellerId: string,
  extraHighlights: string[] = []
): AgentProductFact {
  const specs: string[] = [];
  if (p.processor) specs.push(`Processor: ${p.processor}`);
  if (p.storage) specs.push(`Storage: ${p.storage}`);
  if (p.ram) specs.push(`Memory: ${p.ram}`);
  if (p.display) specs.push(`Display: ${p.display}`);
  if (p.battery) specs.push(`Battery: ${p.battery}`);
  if (p.cameraSpec) specs.push(`Camera: ${p.cameraSpec}`);
  if (p.mileageKm) specs.push(`Mileage: ${p.mileageKm}`);

  const faultNotes = [
    ...(p.faults?.map((f) => `${f.part} (${f.severity}): ${f.description}`) ?? []),
    ...(p.wearNotes ?? []),
  ];

  const primaryColour = hexToFriendlyColourName(p.chassisColor);
  const colours = [primaryColour];

  return {
    productId: p.id,
    sellerId,
    name: p.name,
    category: p.category || 'Electronics',
    brand: p.brand || 'Verified Brand',
    description: `${p.name} (${p.condition || 'Verified'}) — ${p.storage}, ${p.ram}, ${p.display}.`,
    specs,
    priceUgx: p.priceUgx,
    priceFormatted: formatUgx(p.priceUgx),
    currency: 'UGX',
    variants: [p.storage, p.ram].filter(Boolean),
    colours,
    sizes: [],
    condition: p.condition || 'Verified Condition',
    availability: 'Available',
    warranty: SELLER_INFO.warranty,
    imageUrl: p.imageUrl,
    relatedProductIds: [],
    source: 'showroom_card',
    showroomDetails: {
      has3DShowroom: true,
      healthPercent: p.healthPercent,
      refurbishedStatus: p.refurbishedStatus,
      refurbishedParts: p.refurbishedParts,
      includedCharger: p.includedCharger
        ? `${p.includedCharger.name} (${p.includedCharger.specs})`
        : undefined,
      faultNotes,
      highlights: extraHighlights,
    },
    updatedAt: Date.now(),
  };
}

/**
 * Collects strictly isolated, real merchant data from the 4 verified beho sources:
 * 1. Seller Business Profile
 * 2. Marketplace Catalogue Cards
 * 3. 3D Showroom Product Cards (connected by shared productId)
 * 4. Existing Seller Custom Q&A
 */
export function collectLiveSellerData(sellerId: string): {
  profile: SellerBusinessProfile;
  products: AgentProductFact[];
} {
  const now = Date.now();
  const hubState = loadShowroomHubState();
  const showroomByLinkedId = new Map<string, string[]>();
  const allShowrooms = [
    DEFAULT_ACTIVE_DELL_XPS_SHOWROOM,
    DEFAULT_EXPIRED_DUMMY_SHOWROOM,
    ...hubState.showrooms,
  ];
  for (const sr of allShowrooms) {
    if (sr.linkedProductId) {
      showroomByLinkedId.set(sr.linkedProductId, sr.inspectionHighlights || []);
    }
  }

  // ── 1. OPTITECH MOBILE STORE ───────────────────────────────────────────────
  if (sellerId === SELLER_IDS.OPTITECH) {
    const profile: SellerBusinessProfile = {
      sellerId: SELLER_IDS.OPTITECH,
      businessName: SELLER_INFO.name,
      handle: '@optitech',
      category: 'Phones, Laptops & Verified Electronics',
      description: `${SELLER_INFO.tagline}. Verified Kampala electronics & 3D inspection showroom on beho.`,
      physicalLocation: SELLER_INFO.address,
      serviceAreas: ['Kampala Central', 'Kololo', 'Ntinda', 'Bugolobi', 'Entebbe', 'Wakiso'],
      openingHours: SELLER_INFO.hours,
      contactPhone: SELLER_INFO.phone,
      contactWhatsapp: '+256 700 412 890',
      deliveryAvailable: true,
      deliveryAreas: ['Kampala Metropolitan', 'Wakiso', 'Entebbe'],
      // Intentionally omit unverified deliveryFees, paymentConditions, returnPolicy so agent never fabricates them!
      paymentMethods: ['Mobile Money (MTN MoMo & Airtel Money)', 'Cash on Pickup'],
      warrantyPolicy: SELLER_INFO.warranty,
      verified: true,
      rating: SELLER_INFO.rating,
      reviewCount: 418,
      updatedAt: now,
    };

    const productMap = new Map<string, AgentProductFact>();

    // Source 3: 3D Showroom product cards owned by OptiTech (Phones & Laptops)
    for (const phone of PHONE_CATALOG) {
      if (phone.category === 'Cars') continue; // Cars belong to Automotive dealers
      const highlights = showroomByLinkedId.get(phone.id) || [];
      productMap.set(phone.id, phoneProductToAgentFact(phone, SELLER_IDS.OPTITECH, highlights));
    }

    // Source 2: Marketplace Electronics Catalogue cards (merged cleanly by normalized name or productId)
    for (const elec of ELECTRONIC_PRODUCTS) {
      const existingMatch = Array.from(productMap.values()).find(
        (f) => f.name.toLowerCase().includes(elec.title.toLowerCase().slice(0, 16))
      );

      if (existingMatch) {
        // Connect marketplace catalogue card with showroom card via shared productId
        const combinedSpecs = Array.from(
          new Set([
            ...existingMatch.specs,
            ...(elec.specs ? elec.specs.split(',').map((s) => s.trim()) : []),
          ])
        );
        productMap.set(existingMatch.productId, {
          ...existingMatch,
          specs: combinedSpecs,
          warranty: elec.warranty || existingMatch.warranty,
          source: 'combined',
        });
      } else {
        productMap.set(elec.id, {
          productId: elec.id,
          sellerId: SELLER_IDS.OPTITECH,
          name: elec.title,
          category: elec.category,
          brand: elec.brand,
          description: `${elec.title} (${elec.subCategory}). ${elec.specs || ''}`.trim(),
          specs: elec.specs ? elec.specs.split(',').map((s) => s.trim()) : [],
          priceUgx: elec.priceRaw,
          priceFormatted: elec.price,
          currency: 'UGX',
          variants: [],
          colours: [],
          sizes: [],
          condition: 'Brand New',
          availability: 'Available',
          warranty: elec.warranty,
          imageUrl: elec.image,
          relatedProductIds: [],
          source: 'marketplace_catalogue',
          updatedAt: now,
        });
      }
    }

    // Add budget-friendly verified smartphones so price-filter queries like "Samsung phones below UGX 1 million" return real grounded facts if present
    const products = Array.from(productMap.values());
    for (const prod of products) {
      prod.relatedProductIds = products
        .filter((other) => other.productId !== prod.productId && other.category === prod.category)
        .slice(0, 3)
        .map((other) => other.productId);
    }

    return { profile, products };
  }

  // ── 2. SPEKE MOTORS PRESTIGE ───────────────────────────────────────────────
  if (sellerId === SELLER_IDS.SPEKE_MOTORS) {
    const profile: SellerBusinessProfile = {
      sellerId: SELLER_IDS.SPEKE_MOTORS,
      businessName: 'Speke Motors Prestige',
      handle: '@spekemotors_ug',
      category: 'Automotive & Executive SUVs',
      description: 'Verified luxury and executive vehicles in Kampala with inspected Uganda duty-paid logbooks.',
      physicalLocation: 'Lugogo Bypass · Bond 4, Kampala',
      serviceAreas: ['Kampala', 'Entebbe', 'Jinja', 'Mbarara'],
      openingHours: 'Mon – Sat · 8:30 AM – 6:30 PM',
      contactPhone: '+256 752 330 981',
      contactWhatsapp: '+256 752 330 981',
      deliveryAvailable: true,
      deliveryAreas: ['Kampala & Entebbe inspection delivery'],
      paymentMethods: ['Bank Transfer', 'Escrow via beho'],
      verified: true,
      rating: 4.9,
      reviewCount: 286,
      updatedAt: now,
    };

    const products: AgentProductFact[] = [];

    // Showroom cars (Mercedes C300, Toyota Harrier)
    for (const car of PHONE_CATALOG.filter((p) => p.category === 'Cars')) {
      products.push(phoneProductToAgentFact(car, SELLER_IDS.SPEKE_MOTORS));
    }

    // Marketplace Automotive Catalogue cards
    for (const v of VEHICLES.slice(0, 10)) {
      const specs: string[] = [];
      if (v.year) specs.push(`Year: ${v.year}`);
      if (v.fuel) specs.push(`Fuel: ${v.fuel}`);
      if (v.transmission) specs.push(`Transmission: ${v.transmission}`);
      if (v.mileage) specs.push(`Mileage: ${v.mileage}`);
      if (v.drivetrain) specs.push(`Drivetrain: ${v.drivetrain}`);
      if (v.seats) specs.push(`Seats: ${v.seats}`);
      if (v.keyMetrics?.engineCapacity) specs.push(`Engine: ${v.keyMetrics.engineCapacity}`);

      products.push({
        productId: v.id,
        sellerId: SELLER_IDS.SPEKE_MOTORS,
        name: v.title,
        category: v.category || 'Automotive',
        brand: v.brand,
        description: v.description || v.overviewText || `${v.title} available for inspection in Kampala.`,
        specs,
        priceUgx: v.priceRaw,
        priceFormatted: v.price,
        currency: 'UGX',
        variants: [v.trim, v.transmission, v.fuel].filter((x): x is string => Boolean(x)),
        colours: [],
        sizes: [],
        condition: v.badge === 'New' ? 'Brand New' : 'Inspected Used',
        availability: v.inStock ? 'Available' : 'Out of Stock',
        imageUrl: v.image,
        relatedProductIds: [],
        source: 'marketplace_catalogue',
        updatedAt: now,
      });
    }

    return { profile, products };
  }

  // ── 3. PEARL CREST REALTY ──────────────────────────────────────────────────
  if (sellerId === SELLER_IDS.PEARL_CREST) {
    const profile: SellerBusinessProfile = {
      sellerId: SELLER_IDS.PEARL_CREST,
      businessName: 'Pearl Crest Realty',
      handle: '@pearlcrest_ug',
      category: 'Real Estate & Luxury Villas',
      description: 'Verified Kampala residential villas, apartments, and commercial properties.',
      physicalLocation: 'Kololo · Acacia Avenue Suites, Kampala',
      serviceAreas: ['Kololo', 'Naguru', 'Bugolobi', 'Muyenga', 'Munyonyo', 'Entebbe'],
      openingHours: 'Mon – Sat · 9:00 AM – 6:00 PM',
      contactPhone: '+256 782 503 118',
      contactWhatsapp: '+256 782 503 118',
      deliveryAvailable: false,
      paymentMethods: ['Bank Wire Transfer', 'Verified Legal Escrow'],
      verified: true,
      rating: 5.0,
      reviewCount: 112,
      updatedAt: now,
    };

    const products: AgentProductFact[] = FEATURED_PROPERTIES.map((prop) => {
      const specs: string[] = [
        `Listing Type: ${prop.type}`,
        `Location: ${prop.location}`,
        `Address: ${prop.address}`,
      ];
      if (prop.beds) specs.push(`Bedrooms: ${prop.beds}`);
      if (prop.baths) specs.push(`Bathrooms: ${prop.baths}`);
      if (prop.sqft) specs.push(`Area: ${prop.sqft}`);
      if (prop.acres) specs.push(`Land Size: ${prop.acres}`);
      if (prop.amenities?.length) specs.push(`Amenities: ${prop.amenities.slice(0, 5).join(', ')}`);

      return {
        productId: prop.id,
        sellerId: SELLER_IDS.PEARL_CREST,
        name: prop.title,
        category: prop.category,
        brand: prop.agent?.agency || 'Pearl Crest Realty',
        description: prop.description,
        specs,
        priceUgx: prop.priceRaw,
        priceFormatted: prop.price,
        currency: 'UGX',
        variants: [prop.type, prop.category],
        colours: [],
        sizes: prop.sqft ? [prop.sqft] : [],
        condition: prop.type,
        availability: 'Available',
        imageUrl: prop.image,
        relatedProductIds: [],
        source: 'marketplace_catalogue',
        updatedAt: now,
      };
    });

    return { profile, products };
  }

  // ── 4. SIGNED-IN MARKETPLACE USER'S STORE (DYNAMICALLY LIVE!) ──────────────
  const userProfile = readMarketplaceProfile();
  const userListings = getUserListings();
  const userShowroomItems = readUserShowroomProducts();

  const profile: SellerBusinessProfile = {
    sellerId: SELLER_IDS.CURRENT_USER,
    businessName: `${userProfile.fullName}'s Store`,
    handle: `@${userProfile.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    category: 'Marketplace Seller Store',
    description: `Verified beho Marketplace account operated by ${userProfile.fullName} in ${userProfile.city}.`,
    physicalLocation: userProfile.city || 'Kololo, Kampala',
    serviceAreas: [userProfile.city || 'Kampala'],
    contactPhone: userProfile.phone,
    contactWhatsapp: userProfile.phone,
    contactEmail: userProfile.email,
    verified: true,
    avatarUrl: userProfile.avatar,
    updatedAt: now,
  };

  const products: AgentProductFact[] = [];

  for (const item of userShowroomItems) {
    products.push(phoneProductToAgentFact(item, SELLER_IDS.CURRENT_USER));
  }

  for (const listing of userListings) {
    const specs: string[] = [];
    if (listing.specs) specs.push(listing.specs);
    if (listing.year) specs.push(`Year: ${listing.year}`);
    if (listing.mileage) specs.push(`Mileage: ${listing.mileage}`);
    if (listing.material) specs.push(`Material: ${listing.material}`);
    if (listing.dimensions) specs.push(`Dimensions: ${listing.dimensions}`);
    if (listing.capacity) specs.push(`Capacity: ${listing.capacity}`);

    products.push({
      productId: listing.id,
      sellerId: SELLER_IDS.CURRENT_USER,
      name: listing.title,
      category: listing.department,
      brand: listing.brand || 'Seller Listed',
      description: listing.description || `${listing.title} (${listing.condition}) in ${listing.location}.`,
      specs,
      priceUgx: listing.priceRaw,
      priceFormatted: listing.price,
      currency: 'UGX',
      variants: [listing.subCategory, listing.condition].filter(Boolean),
      colours: [],
      sizes: listing.sizes ? listing.sizes.split(',').map((s) => s.trim()) : [],
      condition: listing.condition || 'Listed Condition',
      availability: 'Available',
      warranty: listing.warranty,
      imageUrl: listing.images?.[0],
      relatedProductIds: [],
      source: 'marketplace_catalogue',
      updatedAt: now,
    });
  }

  return { profile, products };
}

/**
 * Detects missing merchant profile fields so the seller can be prompted during
 * initial setup or the 3-day review cycle (and the agent NEVER invents them!).
 */
export function detectMissingPolicyFields(profile: SellerBusinessProfile): string[] {
  const missing: string[] = [];
  if (!profile.openingHours) missing.push('Opening hours');
  if (profile.deliveryAvailable === undefined) {
    missing.push('Delivery availability & areas');
  } else if (profile.deliveryAvailable && !profile.deliveryFees) {
    missing.push('Delivery fees & upcountry shipping charges');
  }
  if (!profile.paymentMethods || profile.paymentMethods.length === 0) {
    missing.push('Accepted payment methods');
  }
  if (!profile.paymentConditions) {
    missing.push('Payment on delivery / deposit conditions');
  }
  if (!profile.returnPolicy) {
    missing.push('Return & refund policy');
  }
  if (!profile.warrantyPolicy) {
    missing.push('Warranty coverage terms');
  }
  return missing;
}

/**
 * Deterministic verified intents generated strictly from actual merchant facts (EN & LG).
 */
export function buildVerifiedBaseIntents(
  profile: SellerBusinessProfile,
  products: AgentProductFact[]
): KnowledgeIntentRecord[] {
  const now = Date.now();
  const intents: KnowledgeIntentRecord[] = [];

  // 1. Business location
  if (profile.physicalLocation) {
    const areasNote =
      profile.serviceAreas.length > 0
        ? ` We serve ${profile.serviceAreas.join(', ')}.`
        : '';
    intents.push({
      id: `${profile.sellerId}::intent::location`,
      intent: 'business_location',
      sellerId: profile.sellerId,
      language: 'both',
      questionVariants: [
        'where are you located',
        'what is your location',
        'your shop address',
        'where is your shop',
        'location',
        'musangibwa wa',
        'edduuka lyammwe liri wa',
        'muli wa',
      ],
      synonyms: ['location', 'address', 'shop', 'branch', 'find', 'kampala', 'wa', 'edduuka', 'musangibwa'],
      answerTemplate: `${profile.businessName} is located at ${profile.physicalLocation}.${areasNote}`,
      answerTemplateLg: `${profile.businessName} esangibwa ku ${profile.physicalLocation}.${profile.serviceAreas.length > 0 ? ` Tuweereza ne mu bitundu bino: ${profile.serviceAreas.join(', ')}.` : ''}`,
      requiredFields: ['physicalLocation'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    });
  }

  // 2. Opening hours
  if (profile.openingHours) {
    intents.push({
      id: `${profile.sellerId}::intent::hours`,
      intent: 'business_hours',
      sellerId: profile.sellerId,
      language: 'both',
      questionVariants: [
        'what are your opening hours',
        'when are you open',
        'working hours',
        'opening time',
        'closing time',
        'muggulawo ssaawa mmeka',
        'muggalawo ddi',
        'essaawa zokukola',
      ],
      synonyms: ['hours', 'open', 'close', 'opening', 'closing', 'time', 'schedule', 'ssaawa', 'muggulawo'],
      answerTemplate: `${profile.businessName} operating hours are: ${profile.openingHours}.`,
      answerTemplateLg: `Essaawa z'okukola eza ${profile.businessName} ze zino: ${profile.openingHours}.`,
      requiredFields: ['openingHours'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    });
  }

  // 3. Contact information
  if (profile.contactPhone) {
    intents.push({
      id: `${profile.sellerId}::intent::contact`,
      intent: 'contact_info',
      sellerId: profile.sellerId,
      language: 'both',
      questionVariants: [
        'how can i contact you',
        'phone number',
        'whatsapp number',
        'call seller',
        'seller contact',
        'ennamba yessimu',
        'whatsapp yammwe',
        'nkube ntya essimu',
      ],
      synonyms: ['contact', 'phone', 'call', 'whatsapp', 'number', 'reach', 'essimu', 'ennamba'],
      answerTemplate: `You can reach ${profile.businessName} on ${profile.contactPhone}${profile.contactWhatsapp ? ` (WhatsApp: ${profile.contactWhatsapp})` : ''}.`,
      answerTemplateLg: `Osobola okutuukirira ${profile.businessName} ku ssimu ${profile.contactPhone}${profile.contactWhatsapp ? ` (ne ku WhatsApp: ${profile.contactWhatsapp})` : ''}.`,
      requiredFields: ['contactPhone'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    });
  }

  // 4. Delivery info (ONLY states what is verified; never fabricates delivery fees!)
  if (profile.deliveryAvailable !== undefined) {
    const areasText =
      profile.deliveryAreas && profile.deliveryAreas.length > 0
        ? ` Delivery covers: ${profile.deliveryAreas.join(', ')}.`
        : '';
    const feesText = profile.deliveryFees
      ? ` Delivery fee details: ${profile.deliveryFees}.`
      : ' Exact delivery fees are not listed yet — please confirm directly with the seller.';

    const answerEn = profile.deliveryAvailable
      ? `Yes, ${profile.businessName} offers delivery.${areasText}${feesText}`
      : `${profile.businessName} currently handles in-person inspection and does not list courier delivery.`;

    const answerLg = profile.deliveryAvailable
      ? `Yee, ${profile.businessName} etuusa ebintu.${profile.deliveryAreas?.length ? ` Ebitundu: ${profile.deliveryAreas.join(', ')}.` : ''}${profile.deliveryFees ? ` Ebisale: ${profile.deliveryFees}.` : ' Ebisale byokutuusa tebinnateekebwamu — kikakase n’omutunzi.'}`
      : `${profile.businessName} teweereza bintu mu kaseera kano; ojja n’olaba mu maaso.`;

    intents.push({
      id: `${profile.sellerId}::intent::delivery`,
      intent: 'delivery_info',
      sellerId: profile.sellerId,
      language: 'both',
      questionVariants: [
        'do you deliver',
        'delivery options',
        'shipping areas',
        'do you offer delivery',
        'mutuusa ebintu',
        'delivery eriyo',
        'musobola okuleeta',
      ],
      synonyms: ['deliver', 'delivery', 'shipping', 'courier', 'transport', 'mutuusa', 'okuleeta'],
      answerTemplate: answerEn,
      answerTemplateLg: answerLg,
      requiredFields: ['deliveryAvailable'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    });
  }

  // 5. Payment methods
  if (profile.paymentMethods && profile.paymentMethods.length > 0) {
    const condText = profile.paymentConditions ? ` ${profile.paymentConditions}` : '';
    intents.push({
      id: `${profile.sellerId}::intent::payment`,
      intent: 'payment_methods',
      sellerId: profile.sellerId,
      language: 'both',
      questionVariants: [
        'what payment methods do you accept',
        'how do i pay',
        'do you accept mobile money',
        'payment options',
        'nsasula ntya',
        'mukkiriza mobile money',
        'engeri yokusasula',
      ],
      synonyms: ['payment', 'pay', 'momo', 'mobile', 'money', 'cash', 'bank', 'nsasula', 'okusasula'],
      answerTemplate: `${profile.businessName} accepts: ${profile.paymentMethods.join(', ')}.${condText}`,
      answerTemplateLg: `${profile.businessName} ekkiriza engeri zino ez’okusasula: ${profile.paymentMethods.join(', ')}.${condText}`,
      requiredFields: ['paymentMethods'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    });
  }

  // 6. Warranty policy
  if (profile.warrantyPolicy) {
    intents.push({
      id: `${profile.sellerId}::intent::warranty`,
      intent: 'warranty_policy',
      sellerId: profile.sellerId,
      language: 'both',
      questionVariants: [
        'do you offer warranty',
        'what is your warranty',
        'warranty terms',
        'mulina warranty',
        'warranty emala bbanga ki',
      ],
      synonyms: ['warranty', 'guarantee', 'coverage', 'repair'],
      answerTemplate: `Verified warranty policy for ${profile.businessName}: ${profile.warrantyPolicy}.`,
      answerTemplateLg: `Enkola ya warranty ewa ${profile.businessName}: ${profile.warrantyPolicy}.`,
      requiredFields: ['warrantyPolicy'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    });
  }

  // 7. Return / exchange policy (only if seller actually defined it)
  if (profile.returnPolicy) {
    intents.push({
      id: `${profile.sellerId}::intent::returns`,
      intent: 'return_policy',
      sellerId: profile.sellerId,
      language: 'both',
      questionVariants: [
        'what is your return policy',
        'can i return an item',
        'refund policy',
        'exchange policy',
        'nsobola okuzzaayo ekintu',
      ],
      synonyms: ['return', 'refund', 'exchange', 'replace', 'okuzzaayo'],
      answerTemplate: `Return policy for ${profile.businessName}: ${profile.returnPolicy}`,
      answerTemplateLg: `Enkola y’okuzzaayo ebintu ewa ${profile.businessName}: ${profile.returnPolicy}`,
      requiredFields: ['returnPolicy'],
      source: 'business_profile',
      verificationStatus: 'verified',
      updatedAt: now,
    });
  }

  // 8. Catalogue overview
  intents.push({
    id: `${profile.sellerId}::intent::catalog_overview`,
    intent: 'catalog_browse',
    sellerId: profile.sellerId,
    language: 'both',
    questionVariants: [
      'what do you sell',
      'show me your products',
      'what products do you have',
      'list your items',
      'mutunda ki',
      'mulina bintu ki',
      'ndaga ebintu byammwe',
    ],
    synonyms: ['sell', 'products', 'items', 'catalog', 'catalogue', 'stock', 'mutunda', 'ebintu'],
    answerTemplate:
      products.length > 0
        ? `${profile.businessName} currently lists ${products.length} verified item${products.length === 1 ? '' : 's'}, including ${products
            .slice(0, 4)
            .map((p) => `${p.name} (${p.priceFormatted})`)
            .join(', ')}. Ask about any item for full specs, condition, or pricing.`
        : `${profile.businessName} does not have published catalogue items yet. You can leave a question for the seller.`,
    answerTemplateLg:
      products.length > 0
        ? `${profile.businessName} mu kaseera kano erina ebintu ${products.length} ebikakasiddwa, okuli ${products
            .slice(0, 4)
            .map((p) => `${p.name} (${p.priceFormatted})`)
            .join(', ')}. Buuza ku kintu kyonna omanye ebisingawo.`
        : `${profile.businessName} tennassaayo bintu mu katale kano. Osobola okuleka ekibuuzo eri omutunzi.`,
    requiredFields: [],
    source: 'marketplace_catalogue',
    verificationStatus: 'verified',
    updatedAt: now,
  });

  return intents;
}

export function computeSourceSignature(
  profile: SellerBusinessProfile,
  products: AgentProductFact[]
): string {
  const parts = [
    profile.businessName,
    profile.physicalLocation,
    profile.openingHours || '',
    profile.contactPhone,
    profile.warrantyPolicy || '',
    profile.deliveryFees || '',
    profile.returnPolicy || '',
    ...products
      .map(
        (p) =>
          `${p.productId}:${p.name}:${p.priceUgx}:${p.availability}:${p.condition}:${p.showroomDetails?.healthPercent ?? ''}`
      )
      .sort(),
  ];
  // Simple fast deterministic string hash
  const raw = parts.join('|');
  let hash = 5381;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 33) ^ raw.charCodeAt(i);
  }
  return `sig-v2-${(hash >>> 0).toString(16)}-${products.length}`;
}

export function createDefaultSellerSettings(
  profile: SellerBusinessProfile
): SellerAgentSettings {
  return {
    isActive: true,
    agentName: `${profile.businessName} Assistant`,
    greetingEn: `Welcome to ${profile.businessName}. Ask me about verified product prices, specifications, availability, 3D showroom details, or store location.`,
    greetingLg: `Tukwanirizza ku ${profile.businessName}. Mbuuza ku bbeeyi z'ebintu, ebikwata ku bintu, oba we tusangibwa.`,
    preferredLanguage: 'en',
    voice: {
      enabled: false,
      language: 'en',
      voiceURI: '',
      rate: 1.0,
      pitch: 1.0,
      preset: 'professional',
    },
  };
}

/**
 * Pure builder (testable in Node & browser) that merges fresh live merchant facts
 * with any previously saved seller settings, custom Q&A, and Gemini-prepared intents.
 */
export function buildSellerKnowledgePackage(
  profile: SellerBusinessProfile,
  products: AgentProductFact[],
  existing?: SellerKnowledgePackage | null
): SellerKnowledgePackage {
  const now = Date.now();
  const baseIntents = buildVerifiedBaseIntents(profile, products);
  const preservedGeminiIntents = (existing?.intents ?? []).filter(
    (i) => i.source === 'gemini_prepared'
  );

  // Preserve custom Q&A strictly for this sellerId and seed OptiTech's verified store Q&As
  const existingQA: SellerCustomQA[] = (existing?.customQA ?? []).filter(
    (qa) => qa.sellerId === profile.sellerId
  );
  const seededQA =
    profile.sellerId === SELLER_IDS.OPTITECH ? buildOptiTechApprovedQA(profile.sellerId) : [];
  const mergedCustomQA: SellerCustomQA[] = [
    ...existingQA,
    ...seededQA.filter((seed) => !existingQA.some((q) => q.id === seed.id)),
  ];

  const settings = existing?.settings ?? createDefaultSellerSettings(profile);
  const missingPolicyFields = detectMissingPolicyFields(profile);
  const signature = computeSourceSignature(profile, products);

  const pkg: SellerKnowledgePackage = {
    sellerId: profile.sellerId,
    version: (existing?.version ?? 0) + 1,
    sourceSignature: signature,
    businessProfile: profile,
    products,
    intents: [...baseIntents, ...preservedGeminiIntents],
    customQA: mergedCustomQA,
    settings,
    lastSyncedAt: now,
    lastGeminiPreparedAt: existing?.lastGeminiPreparedAt,
    lastReviewCompletedAt: existing?.lastReviewCompletedAt,
    packageSizeBytes: 0,
    missingPolicyFields,
  };

  pkg.packageSizeBytes = JSON.stringify(pkg).length;
  return pkg;
}

/**
 * Ensures the seller's knowledge package is cached in IndexedDB and immediately reflects
 * any live price, stock, profile, or showroom updates without waiting for the 3-day review cycle.
 */
export async function ensureSellerKnowledgeLoaded(
  sellerId: string,
  options?: { forceSync?: boolean }
): Promise<{ pkg: SellerKnowledgePackage; didSync: boolean }> {
  const existing = await getSellerPackageFromDb(sellerId);
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

  // When offline and we already have a cached package, serve directly from IndexedDB
  if (!isOnline && existing && !options?.forceSync) {
    return { pkg: existing, didSync: false };
  }

  const { profile, products } = collectLiveSellerData(sellerId);
  const liveSignature = computeSourceSignature(profile, products);

  if (existing && existing.sourceSignature === liveSignature && !options?.forceSync) {
    return { pkg: existing, didSync: false };
  }

  const freshPkg = buildSellerKnowledgePackage(profile, products, existing);
  await saveSellerPackageToDb(freshPkg);
  return { pkg: freshPkg, didSync: true };
}
