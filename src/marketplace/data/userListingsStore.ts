import { useEffect, useState } from 'react';
import type { Vehicle } from './automotiveData';
import type { ElectronicProduct } from './electronicsData';
import type { RealEstateProperty } from './realEstateData';
import type { FashionProduct } from './fashionData';
import type { HomeLivingProduct } from './homeLivingData';
import type { ProductSector, SectorProductDetail } from './productDetailCatalog';
import type { MarketplaceDepartment, UnifiedMarketplaceItem } from './searchCatalog';

export type ListingDepartment = MarketplaceDepartment;

export interface UserListingInput {
  title: string;
  department: ListingDepartment;
  subCategory: string;
  brand: string;
  priceRaw: number;
  isNegotiable: boolean;
  condition: string;
  location: string;
  description: string;
  images: string[];
  sellerName: string;
  sellerPhone: string;
  sellerWhatsapp: string;
  // Sector-specific optional attributes
  year?: string;
  fuel?: string;
  transmission?: string;
  mileage?: string;
  warranty?: string;
  specs?: string;
  beds?: number;
  baths?: number;
  areaSqft?: string;
  listingType?: 'For Sale' | 'For Rent';
  material?: string;
  dimensions?: string;
  sizes?: string;
  capacity?: string;
}

export interface UserListing extends UserListingInput {
  id: string;
  price: string;
  createdAt: string;
}

const STORAGE_KEY = 'rukora_ug_user_listings_v1';
const UPDATE_EVENT = 'rukora:user-listings-updated';

export function formatUgxPrice(amount: number): string {
  const safe = Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
  return `UGX ${safe.toLocaleString('en-US')}`;
}

export function normalizeUgandaPhone(raw: string): string {
  const clean = (raw || '').trim();
  if (!clean) return '+256 700 892 400';
  return clean;
}

export function getWhatsAppHref(phone: string, productTitle?: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  const intl = digits.startsWith('0') ? `256${digits.slice(1)}` : digits || '256700892400';
  const msg = productTitle
    ? encodeURIComponent(`Hello, I saw "${productTitle}" on beho Marketplace Uganda and would like to inquire.`)
    : encodeURIComponent('Hello, I found your store on beho Marketplace Uganda.');
  return `https://wa.me/${intl}?text=${msg}`;
}

export function getUserListings(): UserListing[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addUserListing(input: UserListingInput): UserListing {
  const isAutomotive = input.department === 'Automotive';
  const prefix = isAutomotive ? 'veh-user' : 'user-prod';
  const id = `${prefix}-${Date.now()}`;
  const listing: UserListing = {
    ...input,
    id,
    price: formatUgxPrice(input.priceRaw),
    sellerPhone: normalizeUgandaPhone(input.sellerPhone),
    sellerWhatsapp: normalizeUgandaPhone(input.sellerWhatsapp || input.sellerPhone),
    createdAt: new Date().toISOString(),
  };

  const existing = getUserListings();
  const next = [listing, ...existing];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Keep in-memory fallback if storage quota is exceeded by very large images
    const trimmed = next.slice(0, 12).map((item, idx) =>
      idx > 2 ? { ...item, images: item.images.slice(0, 1) } : item
    );
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore secondary quota errors
    }
  }

  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
  return listing;
}

export function removeUserListing(id: string): void {
  const existing = getUserListings();
  const next = existing.filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
}

export function useUserListingsVersion(): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const handler = () => setVersion((v) => v + 1);
    window.addEventListener(UPDATE_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(UPDATE_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  return version;
}

export function getUserListingById(rawId: string): UserListing | undefined {
  const cleaned = rawId.startsWith('mkt-') ? rawId.slice(4) : rawId;
  return getUserListings().find((item) => item.id === cleaned);
}

// ============================================================================
// CONVERTERS INTO EACH MARKETPLACE SECTOR TYPE
// ============================================================================

export function userListingToVehicle(item: UserListing): Vehicle {
  const primaryImage = item.images[0] || '/assets/home_v2/new_cat_automotive.png';
  const gallery = item.images.length > 0 ? item.images : [primaryImage];
  return {
    id: item.id,
    slug: item.id,
    title: item.title,
    brand: item.brand || 'Verified Marque',
    model: item.title,
    category: item.subCategory || 'SUV',
    badge: 'New',
    badgeColor: 'gold',
    rating: 4.9,
    reviewsCount: 14,
    inStock: true,
    price: item.price,
    priceRaw: item.priceRaw,
    isNegotiable: item.isNegotiable,
    image: primaryImage,
    fullCardImage: primaryImage,
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: item.year || '2024',
    trim: item.condition || 'Verified Unit',
    fuel: item.fuel || 'Petrol / Hybrid',
    transmission: item.transmission || 'Automatic',
    mileage: item.mileage || '12,000 km',
    drivetrain: '4WD / AWD',
    seats: '5 Seats',
    description: item.description,
    overviewHeadline: `${item.brand || 'Verified'} · Ready for Inspection in ${item.location}`,
    overviewText: item.description,
    keyMetrics: {
      engineCapacity: item.specs?.split(',')[0]?.trim() || '3.0L Turbo',
      maxPower: item.year || '2024 Model',
      torque: item.transmission || 'Automatic',
      acceleration: item.mileage || 'Low Mileage',
    },
    specBadges: [
      { label: 'Year', value: item.year || '2024', iconType: 'engine' },
      { label: 'Fuel', value: item.fuel || 'Petrol', iconType: 'drivetrain' },
      { label: 'Gearbox', value: item.transmission || 'Auto', iconType: 'transmission' },
      { label: 'Condition', value: item.condition || 'Mint', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Direct Owner / Dealer Listing',
        description: `Posted directly on beho Uganda by ${item.sellerName} in ${item.location}.`,
        icon: 'shield',
      },
      {
        title: 'Verified Documentation',
        description: 'Ready for URA logbook inspection, mechanical check, and Stanbic Escrow closing.',
        icon: 'check',
      },
      {
        title: 'Immediate Viewing Available',
        description: `Schedule an in-person inspection or test drive in ${item.location}.`,
        icon: 'compass',
      },
    ],
    specifications: {
      'Vehicle Summary': {
        Make: item.brand || 'Verified',
        Model: item.title,
        Year: item.year || '2024',
        Condition: item.condition || 'Excellent',
        Fuel: item.fuel || 'Petrol',
        Transmission: item.transmission || 'Automatic',
        Mileage: item.mileage || 'Verified at viewing',
        Location: item.location,
      },
      'Seller & Protection': {
        Seller: item.sellerName,
        Phone: item.sellerPhone,
        WhatsApp: item.sellerWhatsapp,
        Protection: 'Stanbic Bank Escrow Eligible',
      },
    },
    gallery,
    interiorExteriorViews: {
      interior: gallery[1] || primaryImage,
      seat: gallery[2] || primaryImage,
      rear: gallery[3] || primaryImage,
      dashboard: primaryImage,
    },
    colors: [
      { name: 'Factory Finish', hex: '#1f2937' },
      { name: 'Pearl White', hex: '#f3f4f6' },
      { name: 'Obsidian Black', hex: '#111827' },
    ],
    seller: {
      name: item.sellerName,
      verified: true,
      tier: 'Verified beho Seller',
      rating: 4.9,
      reviewsCount: 18,
      distance: item.location,
      location: item.location,
      phone: item.sellerPhone,
      responseTime: 'Replies in ~5 mins',
    },
    aiPrompts: [
      `Is this ${item.title} still available for viewing?`,
      'Calculate Stanbic Escrow deposit for this vehicle',
      'What documents are ready for URA verification?',
    ],
    aiAnswers: {
      [`Is this ${item.title} still available for viewing?`]: `Yes, ${item.title} is listed live by ${item.sellerName} in ${item.location}. You can chat directly or call ${item.sellerPhone}.`,
    },
    relatedVehicleIds: ['veh-3', 'veh-1', 'veh-2', 'veh-4'],
    reviews: [],
  };
}

export function getUserVehicles(): Vehicle[] {
  return getUserListings()
    .filter((item) => item.department === 'Automotive')
    .map(userListingToVehicle);
}

export function getUserElectronicProducts(): ElectronicProduct[] {
  return getUserListings()
    .filter((item) => item.department === 'Electronics')
    .map((item) => ({
      id: item.id,
      title: item.title,
      category: item.subCategory || 'Smartphones',
      subCategory: `${item.brand || 'beho'} • ${item.subCategory || 'Electronics'}`,
      badge: 'New',
      badgeColor: 'gold',
      rating: 4.9,
      reviewsCount: 'New',
      price: item.price,
      priceRaw: item.priceRaw,
      originalPrice: formatUgxPrice(Math.round(item.priceRaw * 1.08)),
      image: item.images[0] || '/assets/home_v2/new_cat_electronics.png',
      isFreeDelivery: true,
      isVerifiedSeller: true,
      brand: item.brand || 'Verified',
      specs: item.specs || item.description,
      warranty: item.warranty || '12 Months Seller Warranty',
    }));
}

export function getUserRealEstateProperties(): RealEstateProperty[] {
  const validCategories = ['Houses', 'Apartments', 'Commercial', 'Land', 'Rentals', 'Projects'] as const;
  return getUserListings()
    .filter((item) => item.department === 'Real Estate')
    .map((item) => {
      const cat = validCategories.includes(item.subCategory as (typeof validCategories)[number])
        ? (item.subCategory as RealEstateProperty['category'])
        : 'Houses';
      return {
        id: item.id,
        title: item.title,
        category: cat,
        type: item.listingType || 'For Sale',
        location: item.location,
        address: item.location,
        price: item.price,
        priceRaw: item.priceRaw,
        beds: item.beds || 4,
        baths: item.baths || 3,
        sqft: item.areaSqft || '3,200 sq ft',
        rating: 4.9,
        reviewsCount: 12,
        image: item.images[0] || '/assets/home_v2/new_cat_realestate.png',
        featured: true,
        tag: 'New Listing',
        description: item.description,
        agent: {
          name: item.sellerName,
          phone: item.sellerPhone,
          verified: true,
          agency: item.brand || `${item.sellerName} Realty`,
          rating: 4.9,
        },
        amenities: ['Verified Land Title', 'Private Security', 'Direct Owner Access', item.condition || 'Ready to Move'],
      };
    });
}

export function getUserFashionProducts(): FashionProduct[] {
  const validGroups = ['Men', 'Women', 'Shoes', 'Bags', 'Kids', 'Traditional'] as const;
  return getUserListings()
    .filter((item) => item.department === 'Fashion & Apparel')
    .map((item) => {
      const grp = validGroups.includes(item.subCategory as (typeof validGroups)[number])
        ? (item.subCategory as FashionProduct['categoryGroup'])
        : 'Men';
      const primaryImage = item.images[0] || '/assets/home_v2/new_cat_fashion.png';
      return {
        id: item.id,
        name: item.title,
        category: `${grp} · ${item.brand || 'Atelier'}`,
        categoryGroup: grp,
        price: item.price,
        priceRaw: item.priceRaw,
        rating: 4.9,
        reviewsCount: 9,
        badge: 'New Drop',
        badgeColor: 'gold',
        photo: primaryImage,
        cardImage: primaryImage,
        colors: [
          { name: 'Signature', hex: '#1c1917' },
          { name: 'Ivory Gold', hex: '#d4af37' },
        ],
        sizes: item.sizes
          ? item.sizes.split(',').map((s) => s.trim()).filter(Boolean)
          : ['S', 'M', 'L', 'XL'],
        description: item.description,
        material: item.material || 'Premium Crafted Fabric',
        seller: {
          name: item.sellerName,
          verified: true,
          rating: 4.9,
          location: item.location,
        },
        features: ['Authentic Craftsmanship', 'Same-Day Kampala Courier', 'Stanbic Escrow Protected'],
      };
    });
}

export function getUserHomeLivingProducts(): HomeLivingProduct[] {
  return getUserListings()
    .filter((item) => item.department === 'Home & Living')
    .map((item) => {
      const primaryImage = item.images[0] || '/assets/home_v2/new_cat_homeliving.png';
      return {
        id: item.id,
        title: item.title,
        category: item.subCategory || 'Furniture',
        badge: 'New',
        badgeColor: 'gold',
        rating: 4.9,
        reviewsCount: 'New',
        price: item.price,
        priceRaw: item.priceRaw,
        originalPrice: formatUgxPrice(Math.round(item.priceRaw * 1.1)),
        fullCardImage: primaryImage,
        photo: primaryImage,
        isFreeDelivery: true,
        isVerifiedSeller: true,
        brand: item.brand || item.sellerName,
        description: item.description,
        dimensions: item.dimensions || 'Standard Showroom Dimensions',
        material: item.material || 'Solid Hardwood & Premium Finish',
        specs: item.specs || item.description,
      };
    });
}

export function userListingToSectorDetail(item: UserListing): SectorProductDetail {
  const sector: ProductSector =
    item.department === 'Automotive' ? 'Electronics' : (item.department as ProductSector);
  const primaryImage = item.images[0] || '/assets/home_v2/prod_centered_sofa.jpg';
  const gallery = item.images.length > 0 ? item.images : [primaryImage];

  const isRealEstate = sector === 'Real Estate';
  const isFashion = sector === 'Fashion & Apparel';
  const isGreen = sector === 'Green Energy';

  return {
    id: item.id,
    sector,
    sectorLabel: sector,
    title: item.title,
    subtitle: `${item.brand || item.sellerName} · ${item.subCategory || sector} · ${item.location}`,
    brand: item.brand || item.sellerName,
    category: item.subCategory || sector,
    badge: 'New Listing',
    price: item.price,
    priceRaw: item.priceRaw,
    isNegotiable: item.isNegotiable,
    availabilityLabel: item.condition || 'Available Now',
    rating: 4.9,
    reviewsCount: 'New',
    description: item.description,
    image: primaryImage,
    gallery,
    specBadges: isRealEstate
      ? [
          { label: 'Type', value: item.listingType || 'For Sale' },
          { label: 'Bedrooms', value: `${item.beds || 4} Beds` },
          { label: 'Area', value: item.areaSqft || '3,200 sqft' },
          { label: 'Location', value: item.location.split(',')[0] },
        ]
      : isGreen
      ? [
          { label: 'Capacity', value: item.capacity || '5kW' },
          { label: 'Warranty', value: item.warranty || '5 Years' },
          { label: 'Condition', value: item.condition || 'Brand New' },
          { label: 'Location', value: item.location.split(',')[0] },
        ]
      : [
          { label: 'Condition', value: item.condition || 'Brand New' },
          { label: 'Brand', value: item.brand || 'Verified' },
          { label: 'Location', value: item.location.split(',')[0] },
          { label: 'Delivery', value: 'Kampala & UG' },
        ],
    overviewHeadline: `${item.title} · Direct Verified Listing`,
    overviewText: item.description,
    keyMetrics: [
      { label: 'Condition', value: item.condition || 'Brand New' },
      { label: 'Category', value: item.subCategory || sector },
      { label: 'Location', value: item.location.split(',')[0] },
      { label: 'Escrow', value: 'Protected' },
    ],
    keyFeatures: [
      {
        title: 'Direct Seller Listing',
        description: `Published directly on beho Uganda by ${item.sellerName} (${item.location}).`,
      },
      {
        title: 'Inspect Before Release',
        description: 'Protected by Stanbic Bank Uganda Escrow until delivery verification.',
      },
      {
        title: 'Direct Phone & WhatsApp Support',
        description: `Reach ${item.sellerName} immediately on ${item.sellerPhone} or via in-app chat.`,
      },
    ],
    detailGalleryTitle: `${sector} Showcase Gallery`,
    detailGallery: [
      { label: 'Primary View', image: gallery[0] || primaryImage },
      { label: 'Detail Angle', image: gallery[1] || primaryImage },
      { label: 'Craft & Finish', image: gallery[2] || primaryImage },
      { label: 'Scale Preview', image: gallery[3] || primaryImage },
    ],
    specifications: {
      'Listing Overview': {
        Title: item.title,
        Department: sector,
        Category: item.subCategory || sector,
        Brand: item.brand || item.sellerName,
        Condition: item.condition || 'Brand New',
        Location: item.location,
        ...(item.specs ? { Specifications: item.specs } : {}),
        ...(item.material ? { Material: item.material } : {}),
        ...(item.dimensions ? { Dimensions: item.dimensions } : {}),
        ...(item.warranty ? { Warranty: item.warranty } : {}),
        ...(item.capacity ? { Capacity: item.capacity } : {}),
      },
      'Seller Details': {
        Seller: item.sellerName,
        Phone: item.sellerPhone,
        WhatsApp: item.sellerWhatsapp,
        Payment: 'Stanbic Escrow · MTN MoMo · Airtel Money',
      },
    },
    reviews: [],
    seller: {
      name: item.sellerName,
      tier: 'Verified beho Merchant',
      location: item.location,
      distance: 'Kampala · Uganda',
      phone: item.sellerPhone,
      rating: 4.9,
      reviewsCount: 16,
      responseTime: 'Replies in ~5 mins',
      verified: true,
    },
    aiPrompts: [
      `Tell me more about ${item.title}`,
      'Is Stanbic Escrow protection available for this listing?',
      'How quickly can this be delivered in Kampala?',
    ],
    aiIntroText: `Ask me anything about ${item.title}, delivery in Uganda, or negotiating with ${item.sellerName}.`,
    stageCtaLabel: 'Inspect 360° View',
    primaryCtaLabel: isRealEstate ? 'Book Viewing' : 'Buy Now',
    secondaryCtaLabel: 'Chat with Seller',
    customizerTitle: isRealEstate ? 'Schedule Inspection & Estimate' : 'Order Preferences',
    customizerSubtitle: 'Tailor delivery, viewing slot, or bundle notes',
    customizerCtaLabel: isRealEstate ? 'Plan Viewing' : 'Customize',
    colors: [
      { name: 'Original Edition', hex: '#1f2937' },
      { name: 'Warm Gold Accent', hex: '#d4af37' },
    ],
    optionsLabel: isFashion ? 'Available Sizes' : 'Fulfillment Option',
    options:
      isFashion && item.sizes
        ? item.sizes.split(',').map((s) => s.trim()).filter(Boolean)
        : ['Kampala Same-Day Courier', 'In-Person Showroom Pickup', 'Upcountry Express'],
    trustAssurances: ['Verified Seller', 'Stanbic Escrow', 'Uganda Delivery'],
    compareSummary: [
      { label: 'Sector', value: sector },
      { label: 'Condition', value: item.condition || 'Brand New' },
      { label: 'Location', value: item.location.split(',')[0] },
      { label: 'Negotiable', value: item.isNegotiable ? 'Yes' : 'Fixed' },
      { label: 'Escrow', value: 'Protected' },
    ],
  };
}

export function getUserSectorProductDetails(): SectorProductDetail[] {
  return getUserListings()
    .filter((item) => item.department !== 'Automotive')
    .map(userListingToSectorDetail);
}

export function getUserUnifiedMarketplaceItems(): UnifiedMarketplaceItem[] {
  return getUserListings().map((item) => ({
    id: item.department === 'Automotive' ? `mkt-${item.id}` : item.id,
    vehicleId: item.department === 'Automotive' ? item.id : undefined,
    title: item.title,
    category: `${item.department} · ${item.subCategory || 'Featured'}`,
    department: item.department,
    price: item.price,
    priceRaw: item.priceRaw,
    rating: 4.9,
    ratingStr: '4.9',
    reviewsCount: 1,
    reviewsCountStr: 'New',
    image: item.images[0] || '/assets/home_v2/prod_centered_sofa.jpg',
    is3d: true,
    description: item.description,
    badge: 'New',
    searchTokens: `${item.title} ${item.brand} ${item.department} ${item.subCategory} ${item.location} ${item.sellerName} ${item.description}`.toLowerCase(),
  }));
}
