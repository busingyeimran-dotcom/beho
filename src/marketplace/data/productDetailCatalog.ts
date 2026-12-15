import detailElectronicsMacro from '../../assets/images/detail_electronics_macro_1796729986640.jpg';
import detailRealEstateInterior from '../../assets/images/detail_realestate_interior_1796729986360.jpg';
import detailRealEstateSuite from '../../assets/images/detail_realestate_suite_1796729986570.jpg';
import detailFashionAtelier from '../../assets/images/detail_fashion_atelier_1796729987927.jpg';
import detailHomeLivingCraft from '../../assets/images/detail_homeliving_craft_1796729988593.jpg';
import detailGreenEnergySystem from '../../assets/images/detail_greenenergy_system_1796729988800.jpg';

import { ELECTRONIC_PRODUCTS, type ElectronicProduct } from './electronicsData';
import { FEATURED_PROPERTIES, type RealEstateProperty } from './realEstateData';
import { FEATURED_FASHION_PRODUCTS, type FashionProduct } from './fashionData';
import { HOME_LIVING_PRODUCTS, type HomeLivingProduct } from './homeLivingData';
import { FEATURED_PRODUCTS } from './mockData';
import { getAllVehicles } from './automotiveData';
import { getUserSectorProductDetails } from './userListingsStore';

export type ProductSector =
  | 'Electronics'
  | 'Real Estate'
  | 'Fashion & Apparel'
  | 'Home & Living'
  | 'Green Energy';

export interface ProductReviewItem {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface ProductDetailSeller {
  name: string;
  tier: string;
  location: string;
  distance: string;
  phone: string;
  rating: number;
  reviewsCount: number;
  responseTime: string;
  verified: boolean;
}

export interface SectorProductDetail {
  id: string;
  sector: ProductSector;
  sectorLabel: string;
  title: string;
  subtitle: string;
  brand: string;
  category: string;
  badge: string;
  price: string;
  originalPrice?: string;
  priceRaw: number;
  isNegotiable: boolean;
  availabilityLabel: string;
  rating: number;
  reviewsCount: string;
  description: string;
  image: string;
  gallery: string[];
  specBadges: Array<{ label: string; value: string }>;
  overviewHeadline: string;
  overviewText: string;
  keyMetrics: Array<{ label: string; value: string }>;
  keyFeatures: Array<{ title: string; description: string }>;
  detailGalleryTitle: string;
  detailGallery: Array<{ label: string; image: string }>;
  specifications: Record<string, Record<string, string>>;
  reviews: ProductReviewItem[];
  seller: ProductDetailSeller;
  aiPrompts: string[];
  aiIntroText: string;
  stageCtaLabel: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  customizerTitle: string;
  customizerSubtitle: string;
  customizerCtaLabel: string;
  colors?: Array<{ name: string; hex: string }>;
  optionsLabel: string;
  options: string[];
  trustAssurances: [string, string, string];
  compareSummary: Array<{ label: string; value: string }>;
}

/**
 * Checks if any clicked marketplace ID refers to an Automotive vehicle
 * so it routes directly to the existing AutomotiveDetailPage.
 */
export function resolveAutomotiveVehicleId(rawId: string): string | null {
  if (!rawId) return null;
  const cleaned = rawId.startsWith('mkt-') ? rawId.slice(4) : rawId;
  const match = getAllVehicles().find((v) => v.id === cleaned);
  return match ? match.id : null;
}

function normalizeProductId(rawId: string): string {
  return rawId.startsWith('mkt-') ? rawId.slice(4) : rawId;
}

function buildElectronicsDetail(p: ElectronicProduct): SectorProductDetail {
  const peerImages = ELECTRONIC_PRODUCTS.filter((item) => item.id !== p.id)
    .slice(0, 2)
    .map((item) => item.image);

  const specParts = (p.specs || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const primaryChip = specParts[0] || `${p.brand} Flagship Architecture`;
  const secondarySpec = specParts[1] || 'Official Factory Seal';
  const displayOrAudio = specParts[2] || 'Studio-Calibrated Output';
  const warrantyShort = p.warranty?.includes('2') || p.warranty?.includes('24') ? '24 Months' : '12 Months';

  const isPhoneOrTablet = p.category === 'Smartphones' || p.category === 'Tablets';
  const isLaptop = p.category === 'Laptops';

  const colors = [
    { name: 'Titanium Obsidian', hex: '#1f232b' },
    { name: 'Desert Champagne', hex: '#c8b496' },
    { name: 'Natural Silver', hex: '#d4d8df' },
  ];

  const optionsLabel = isPhoneOrTablet
    ? 'Storage Configuration'
    : isLaptop
    ? 'Memory & SSD Tier'
    : 'Edition & Protection';

  const options = isPhoneOrTablet
    ? ['256GB · Official UG', '512GB · Official UG', '1TB · Creator Pro']
    : isLaptop
    ? ['16GB / 512GB SSD', '24GB / 1TB SSD', '32GB / 1TB Pro']
    : ['Standard Factory Box', 'With 2-Yr beho Care+', 'Pro Bundle Kit'];

  return {
    id: p.id,
    sector: 'Electronics',
    sectorLabel: 'Electronics',
    title: p.title,
    subtitle: `${p.brand} | ${p.category} · Official Uganda Seal`,
    brand: p.brand,
    category: p.category,
    badge: p.badge,
    price: p.price,
    originalPrice: p.originalPrice,
    priceRaw: p.priceRaw,
    isNegotiable: p.priceRaw >= 2500000,
    availabilityLabel: 'In Stock · Same-Day Kampala Dispatch',
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    description: `${p.specs || `${p.brand} flagship engineering`} Backed by ${p.warranty || 'official manufacturer warranty'} and Stanbic Escrow buyer verification.`,
    image: p.image,
    gallery: [
      p.image,
      detailElectronicsMacro,
      '/assets/electronics/hero_electronics.jpg',
      '/assets/electronics/tech_deals_banner.jpg',
      peerImages[0] || p.image,
    ],
    specBadges: [
      { label: 'Brand', value: p.brand },
      { label: 'Category', value: p.category },
      { label: 'Warranty', value: warrantyShort },
      { label: 'Delivery', value: p.isFreeDelivery ? 'Free Express' : '24h Courier' },
    ],
    overviewHeadline: 'Precision Engineering Meets Everyday Velocity',
    overviewText: `Experience the ${p.title} engineered by ${p.brand} for creators, executives, and discerning enthusiasts across Uganda. Every unit ships factory-sealed with serial authenticity checks, regional power compatibility, and instant setup guidance.`,
    keyMetrics: [
      { label: 'Core Architecture', value: primaryChip.slice(0, 22) },
      { label: 'Official Coverage', value: warrantyShort },
      { label: 'Kampala Dispatch', value: 'Under 4 Hrs' },
      { label: 'Authenticity Grade', value: '100% Sealed' },
    ],
    keyFeatures: [
      {
        title: primaryChip,
        description: `Flagship ${p.brand} silicon and hardware calibration designed for sustained thermal stability and ultra-fast responsiveness.`,
      },
      {
        title: secondarySpec,
        description: 'Factory-verified hardware specification with zero grey-market modifications or carrier locks.',
      },
      {
        title: displayOrAudio,
        description: 'Reference-grade precision acoustics, colour accuracy, and ergonomics tuned for professional workflows.',
      },
      {
        title: p.warranty || 'Official Manufacturer Warranty',
        description: 'Direct Kampala service centre support plus beho 14-day replacement protection.',
      },
    ],
    detailGalleryTitle: 'Hardware & Craftsmanship Gallery',
    detailGallery: [
      { label: 'Studio Angle', image: p.image },
      { label: 'Macro Chassis Finish', image: detailElectronicsMacro },
      { label: 'Flagship Ecosystem', image: '/assets/electronics/hero_electronics.jpg' },
      { label: 'Accessory & Setup', image: '/assets/electronics/tech_deals_banner.jpg' },
    ],
    specifications: {
      'Hardware & Performance': {
        Manufacturer: p.brand,
        Category: p.category,
        'Core Specification': primaryChip,
        'Secondary Hardware': secondarySpec,
        'Highlight Capability': displayOrAudio,
      },
      'Authenticity & Uganda Support': {
        'Factory Warranty': p.warranty || '12 Months Official Warranty',
        'Box Contents': `${p.title}, Official Cable, Documentation, Serial Card`,
        'Power & Region': 'Uganda 240V / UK 3-Pin Ready',
        'Escrow Protection': 'Stanbic Bank Uganda Verified Checkout',
      },
    },
    reviews: [
      {
        id: `${p.id}-rev-1`,
        author: 'Ronald Ssemakula',
        rating: 5,
        date: '4 days ago',
        comment: `Verified the serial number right on delivery in Kololo. Factory sealed, genuinely fast dispatch, and the ${p.title} performs beyond expectations.`,
        verifiedPurchase: true,
      },
      {
        id: `${p.id}-rev-2`,
        author: 'Amina Nabirye',
        rating: 5,
        date: '2 weeks ago',
        comment: `Bought through beho Escrow with zero stress. Official ${p.brand} warranty card was stamped in the box.`,
        verifiedPurchase: true,
      },
    ],
    seller: {
      name: `${p.brand} Authorized Hub Uganda`,
      tier: 'Platinum Verified Tech Merchant',
      location: 'Acacia Place, Kololo · Kampala',
      distance: '2.1 km away',
      phone: '+256 700 412 890',
      rating: 4.9,
      reviewsCount: 648,
      responseTime: 'Replies in ~5 mins',
      verified: true,
    },
    aiPrompts: [
      `Compare ${p.title} with top rivals`,
      'Check official warranty & authenticity',
      'Ask for bundle or corporate discount',
      'Estimate same-day Kampala delivery',
    ],
    aiIntroText:
      'Ask me about technical benchmarks, genuine serial verification, trade-in deals, or express delivery.',
    stageCtaLabel: '360° Hardware Studio',
    primaryCtaLabel: 'Buy Now',
    secondaryCtaLabel: 'Chat with Tech Specialist',
    customizerTitle: 'Configure Hardware & Protection',
    customizerSubtitle: 'Pick finish, storage tier & beho Care+',
    customizerCtaLabel: 'Configure Spec',
    colors,
    optionsLabel,
    options,
    trustAssurances: ['Escrow Protected', '100% Genuine Seal', 'Official Warranty'],
    compareSummary: [
      { label: 'Brand', value: p.brand },
      { label: 'Category', value: p.category },
      { label: 'Highlight', value: primaryChip.slice(0, 28) },
      { label: 'Warranty', value: warrantyShort },
      { label: 'Delivery', value: p.isFreeDelivery ? 'Free Express' : 'Standard' },
    ],
  };
}

function buildRealEstateDetail(p: RealEstateProperty): SectorProductDetail {
  const isLand = p.category === 'Land';
  const isRent = p.type === 'For Rent';
  const areaVal = p.sqft || p.acres || 'Prime Plot';

  return {
    id: p.id,
    sector: 'Real Estate',
    sectorLabel: 'Real Estate',
    title: p.title,
    subtitle: `${p.location} | ${p.category} · ${p.type}`,
    brand: p.agent.agency,
    category: p.category,
    badge: p.tag || p.type,
    price: p.price,
    priceRaw: p.priceRaw,
    isNegotiable: !isRent,
    availabilityLabel: isRent ? 'Available for Immediate Move-In' : 'Verified Title Ready',
    rating: p.rating,
    reviewsCount: String(p.reviewsCount),
    description: p.description,
    image: p.image,
    gallery: [
      p.image,
      detailRealEstateInterior,
      detailRealEstateSuite,
      '/assets/realestate/banner_rooftop.jpg',
      '/assets/realestate/hero_villa.jpg',
    ],
    specBadges: [
      { label: p.beds ? 'Bedrooms' : 'Category', value: p.beds ? `${p.beds} Beds` : p.category },
      { label: p.baths ? 'Bathrooms' : 'Listing', value: p.baths ? `${p.baths} Baths` : p.type },
      { label: 'Floor / Land', value: areaVal },
      { label: 'Title', value: isRent ? 'Serviced Lease' : 'Freehold' },
    ],
    overviewHeadline: isLand
      ? 'Prime Titled Investment Corridor'
      : 'Architectural Living in Kampala’s Finest Enclave',
    overviewText: `${p.description} Situated at ${p.address}, this listing is fully inspected by beho property attorneys with clean Ministry of Lands verification and turnkey viewing support.`,
    keyMetrics: [
      { label: 'Measured Area', value: areaVal },
      { label: 'District', value: p.location.split(',')[0] },
      { label: 'Tenure Status', value: isRent ? 'Flexible Lease' : 'Clean Freehold' },
      { label: 'Agent Rating', value: `${p.agent.rating} / 5.0` },
    ],
    keyFeatures: p.amenities.slice(0, 5).map((amenity) => ({
      title: amenity,
      description: `Inspected and verified on-site at ${p.address} by ${p.agent.agency}.`,
    })),
    detailGalleryTitle: 'Interior & Architectural Gallery',
    detailGallery: [
      { label: 'Exterior Facade', image: p.image },
      { label: 'Living & Chef Kitchen', image: detailRealEstateInterior },
      { label: 'Master Suite & View', image: detailRealEstateSuite },
      { label: 'Skyline & Terrace', image: '/assets/realestate/banner_rooftop.jpg' },
    ],
    specifications: {
      'Property Profile': {
        'Listing Title': p.title,
        Category: p.category,
        'Transaction Type': p.type,
        Location: p.location,
        'Exact Address': p.address,
        'Measured Area': areaVal,
      },
      'Legal & Estate Verification': {
        'Title Verification': isRent ? 'Verified Landlord Agreement' : 'Ministry of Lands Registry Checked',
        'Lead Agency': p.agent.agency,
        'Assigned Advocate / Agent': p.agent.name,
        'Escrow Closing': 'Stanbic Uganda Property Escrow Available',
      },
    },
    reviews: [
      {
        id: `${p.id}-rev-1`,
        author: 'Dr. Kenneth Tumwine',
        rating: 5,
        date: '1 week ago',
        comment: `Toured ${p.title} with ${p.agent.name}. Transparent title documentation, punctual private viewing, and immaculate neighborhood security.`,
        verifiedPurchase: true,
      },
      {
        id: `${p.id}-rev-2`,
        author: 'Beatrice Namukasa',
        rating: 5,
        date: '3 weeks ago',
        comment: 'beho Real Estate made the valuation and land search seamless before we committed to deposit.',
        verifiedPurchase: true,
      },
    ],
    seller: {
      name: p.agent.agency,
      tier: 'Licensed Real Estate Partner',
      location: p.location,
      distance: 'Site tours daily',
      phone: p.agent.phone,
      rating: p.agent.rating,
      reviewsCount: p.reviewsCount * 4,
      responseTime: 'Replies in ~10 mins',
      verified: p.agent.verified,
    },
    aiPrompts: [
      `Estimate mortgage for ${p.title}`,
      'Verify title deed & neighborhood yield',
      'Schedule a private site tour',
      'Compare with other Kampala listings',
    ],
    aiIntroText:
      'Ask me about title verification, mortgage installments, rental yields, or scheduling a private viewing.',
    stageCtaLabel: '3D Virtual Walkthrough',
    primaryCtaLabel: isRent ? 'Reserve & Book Viewing' : 'Book Private Viewing',
    secondaryCtaLabel: 'Chat with Property Agent',
    customizerTitle: 'Mortgage & Site Tour Planner',
    customizerSubtitle: 'Estimate deposit plans & select viewing slot',
    customizerCtaLabel: 'Plan Financing',
    optionsLabel: 'Acquisition / Viewing Plan',
    options: isRent
      ? ['Monthly Serviced Lease', '6-Month Corporate Rate (-8%)', 'Annual Diplomatic Lease']
      : ['Cash + Stanbic Escrow', '20% Down · 10-Yr Mortgage', 'Developer Milestone Plan'],
    trustAssurances: ['Title Deed Checked', 'Licensed Agency', 'Escrow Closing'],
    compareSummary: [
      { label: 'Location', value: p.location },
      { label: 'Category', value: p.category },
      { label: 'Area', value: areaVal },
      { label: 'Rooms', value: p.beds ? `${p.beds} Bed / ${p.baths || 1} Bath` : 'Open Layout' },
      { label: 'Type', value: p.type },
    ],
  };
}

function buildFashionDetail(p: FashionProduct): SectorProductDetail {
  return {
    id: p.id,
    sector: 'Fashion & Apparel',
    sectorLabel: 'Fashion & Apparel',
    title: p.name,
    subtitle: `${p.category} | ${p.seller.name}`,
    brand: p.seller.name,
    category: p.categoryGroup,
    badge: p.badge || 'Couture',
    price: p.price,
    priceRaw: p.priceRaw,
    isNegotiable: false,
    availabilityLabel: 'In Stock · Ready for Express Dispatch',
    rating: p.rating,
    reviewsCount: String(p.reviewsCount),
    description: p.description,
    image: p.photo,
    gallery: [
      p.photo,
      detailFashionAtelier,
      p.cardImage,
      '/assets/fashion/hero_fashion_full.png',
    ],
    specBadges: [
      { label: 'Collection', value: p.categoryGroup },
      { label: 'Colors', value: `${p.colors.length} Shades` },
      { label: 'Sizes', value: `${p.sizes.length} Options` },
      { label: 'Returns', value: '7-Day Fit Swap' },
    ],
    overviewHeadline: 'Bespoke Tailoring & Timeless Silhouette',
    overviewText: `${p.description} Crafted from ${p.material} by ${p.seller.name} in ${p.seller.location}, finished with signature packaging and complimentary fit exchange across Kampala.`,
    keyMetrics: [
      { label: 'Primary Textile', value: p.material.split(',')[0].slice(0, 22) },
      { label: 'Color Palette', value: `${p.colors.length} Curated Tones` },
      { label: 'Atelier Rating', value: `${p.seller.rating} / 5.0` },
      { label: 'Kampala Dispatch', value: 'Within 24 Hrs' },
    ],
    keyFeatures: p.features.map((feat) => ({
      title: feat,
      description: `Verified luxury craftsmanship standard from ${p.seller.name}.`,
    })),
    detailGalleryTitle: 'Atelier Craft & Editorial Gallery',
    detailGallery: [
      { label: 'Runway Front View', image: p.photo },
      { label: 'Fabric & Hardware Macro', image: detailFashionAtelier },
      { label: 'Collection Lookbook', image: p.cardImage },
      { label: 'Seasonal Editorial', image: '/assets/fashion/hero_fashion_full.png' },
    ],
    specifications: {
      'Garment & Material': {
        Piece: p.name,
        Department: p.categoryGroup,
        Collection: p.category,
        'Fabric & Composition': p.material,
        'Available Sizes': p.sizes.join(', '),
      },
      'Atelier & Care': {
        'Design House': p.seller.name,
        'Boutique Address': p.seller.location,
        Packaging: 'Tamper-Evident Luxury Garment Box / Dust Bag',
        'Size Exchange': '7-Day Complimentary Kampala Size Swap',
      },
    },
    reviews: [
      {
        id: `${p.id}-rev-1`,
        author: 'Joanita Kiggundu',
        rating: 5,
        date: '5 days ago',
        comment: `The drape and stitching on the ${p.name} are extraordinary. Looked even richer in person than on screen and arrived in a protective garment bag.`,
        verifiedPurchase: true,
      },
      {
        id: `${p.id}-rev-2`,
        author: 'Trevor Ochieng',
        rating: 5,
        date: '2 weeks ago',
        comment: `True to size and top-tier material quality from ${p.seller.name}. Will definitely order again.`,
        verifiedPurchase: true,
      },
    ],
    seller: {
      name: p.seller.name,
      tier: 'Verified Luxury Atelier',
      location: p.seller.location,
      distance: '3.0 km away',
      phone: '+256 772 518 330',
      rating: p.seller.rating,
      reviewsCount: p.reviewsCount * 3,
      responseTime: 'Replies in ~8 mins',
      verified: p.seller.verified,
    },
    aiPrompts: [
      `Help me pick the right size for ${p.name}`,
      'Style pairing & occasion recommendations',
      'Check bespoke tailoring & hem adjustment',
      'Compare fabric quality with similar pieces',
    ],
    aiIntroText:
      'Ask me for size guidance, styling pairings, fabric care tips, or custom atelier fitting requests.',
    stageCtaLabel: 'Runway 360° Inspect',
    primaryCtaLabel: 'Add to Bag & Buy',
    secondaryCtaLabel: 'Chat with Atelier Stylist',
    customizerTitle: 'Customise Fit, Colour & Tailoring',
    customizerSubtitle: 'Choose shade, size & complimentary hem notes',
    customizerCtaLabel: 'Personalise Fit',
    colors: p.colors,
    optionsLabel: 'Select Size',
    options: p.sizes,
    trustAssurances: ['Authentic Couture', '7-Day Size Swap', 'Escrow Protected'],
    compareSummary: [
      { label: 'Atelier', value: p.seller.name },
      { label: 'Department', value: p.categoryGroup },
      { label: 'Material', value: p.material.slice(0, 28) },
      { label: 'Sizes', value: `${p.sizes.length} sizes` },
      { label: 'Colors', value: `${p.colors.length} tones` },
    ],
  };
}

function buildHomeLivingDetail(p: HomeLivingProduct): SectorProductDetail {
  const colors = [
    { name: 'Warm Sand Linen', hex: '#d7cfc2' },
    { name: 'American Walnut', hex: '#6c4f3a' },
    { name: 'Obsidian Slate', hex: '#282c34' },
  ];

  return {
    id: p.id,
    sector: 'Home & Living',
    sectorLabel: 'Home & Living',
    title: p.title,
    subtitle: `${p.brand} | ${p.category} · White-Glove Setup`,
    brand: p.brand,
    category: p.category,
    badge: p.badge,
    price: p.price,
    originalPrice: p.originalPrice,
    priceRaw: p.priceRaw,
    isNegotiable: p.priceRaw >= 1500000,
    availabilityLabel: 'In Stock · White-Glove Kampala Delivery',
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    description: p.description,
    image: p.photo,
    gallery: [
      p.photo,
      detailHomeLivingCraft,
      p.fullCardImage,
      '/assets/homeliving/hero_homeliving_full.jpg',
    ],
    specBadges: [
      { label: 'Category', value: p.category },
      { label: 'Brand', value: p.brand },
      { label: 'Assembly', value: 'Included' },
      { label: 'Warranty', value: '5-Yr Frame' },
    ],
    overviewHeadline: 'Tactile Luxury Designed for Modern Living',
    overviewText: `${p.description} Crafted by ${p.brand} using ${p.material || 'architectural-grade materials'}, delivered with in-room placement and inspection across Uganda.`,
    keyMetrics: [
      { label: 'Dimensions', value: (p.dimensions || 'Standard Fit').split(',')[0].slice(0, 22) },
      { label: 'Primary Craft', value: (p.material || 'Solid Hardwood').split('&')[0].trim().slice(0, 22) },
      { label: 'Structural Cover', value: '5 Years' },
      { label: 'Room Setup', value: 'White-Glove' },
    ],
    keyFeatures: [
      {
        title: 'Architectural Materiality',
        description: p.material || 'Kiln-dried solid hardwood paired with stain-resistant luxury textiles.',
      },
      {
        title: 'Precision Dimensions',
        description: p.dimensions || 'Proportioned for contemporary Ugandan living rooms, penthouses, and suites.',
      },
      {
        title: 'Turnkey Specification',
        description: p.specs || 'Arrives ready for immediate in-room installation with protective packaging.',
      },
      {
        title: 'White-Glove Placement & Inspection',
        description: 'Our Kampala logistics crew unboxes, assembles, and cleans up packaging upon delivery.',
      },
    ],
    detailGalleryTitle: 'Craftsmanship & Room Styling Gallery',
    detailGallery: [
      { label: 'Studio Product View', image: p.photo },
      { label: 'Material & Interior Craft', image: detailHomeLivingCraft },
      { label: 'Room Showcase', image: '/assets/homeliving/hero_homeliving_full.jpg' },
      { label: 'Full Spec Card', image: p.fullCardImage },
    ],
    specifications: {
      'Dimensions & Craft': {
        Collection: p.category,
        Maker: p.brand,
        Dimensions: p.dimensions || 'Standard Architectural Scale',
        Materials: p.material || 'Solid Timber & Premium Finish',
        'Included Setup': p.specs || 'Complete ready-to-place set',
      },
      'Delivery & Care': {
        'Kampala Delivery': p.isFreeDelivery ? 'Complimentary White-Glove Setup' : 'Scheduled Courier',
        'Structural Warranty': '5-Year Frame & Joinery Guarantee',
        'Return Window': '14-Day Inspection & Exchange Policy',
        Escrow: 'Stanbic Uganda Buyer Protection',
      },
    },
    reviews: [
      {
        id: `${p.id}-rev-1`,
        author: 'Grace & Paul Mukasa',
        rating: 5,
        date: '6 days ago',
        comment: `Transformed our living room in Bugolobi! The ${p.title} feels solid, refined, and the delivery team assembled everything neatly in under an hour.`,
        verifiedPurchase: true,
      },
      {
        id: `${p.id}-rev-2`,
        author: 'Lydia Atim',
        rating: 5,
        date: '3 weeks ago',
        comment: `Exact finish as pictured and superior craftsmanship from ${p.brand}. Worth every shilling.`,
        verifiedPurchase: true,
      },
    ],
    seller: {
      name: `${p.brand} Showroom Uganda`,
      tier: 'Verified Interior Partner',
      location: 'Lugogo Design District, Kampala',
      distance: '3.4 km away',
      phone: '+256 752 601 994',
      rating: 4.8,
      reviewsCount: 412,
      responseTime: 'Replies in ~7 mins',
      verified: true,
    },
    aiPrompts: [
      `Will ${p.title} fit a 4m × 5m room?`,
      'Ask about custom upholstery or wood finishes',
      'Check white-glove delivery & assembly time',
      'Suggest matching lighting & rugs',
    ],
    aiIntroText:
      'Ask me about room dimensions, custom upholstery tones, wood care, or white-glove delivery.',
    stageCtaLabel: '3D Room Preview',
    primaryCtaLabel: 'Buy Now',
    secondaryCtaLabel: 'Chat with Interior Team',
    customizerTitle: 'Customise Finish & Room Placement',
    customizerSubtitle: 'Pick finish palette, configuration & delivery date',
    customizerCtaLabel: 'Customise Finish',
    colors,
    optionsLabel: 'Finish & Delivery Package',
    options: ['Standard Showroom Finish', 'Stain-Guard Fabric Coat', 'White-Glove Assembly + Setup'],
    trustAssurances: ['White-Glove Setup', '5-Year Frame Cover', 'Escrow Protected'],
    compareSummary: [
      { label: 'Brand', value: p.brand },
      { label: 'Category', value: p.category },
      { label: 'Dimensions', value: (p.dimensions || 'Standard').slice(0, 26) },
      { label: 'Material', value: (p.material || 'Premium').slice(0, 26) },
      { label: 'Delivery', value: p.isFreeDelivery ? 'Free White-Glove' : 'Courier' },
    ],
  };
}

function buildFlagshipHomeDetails(): SectorProductDetail[] {
  const [p1, p2, p3, p4, p5, p6] = FEATURED_PRODUCTS;

  return [
    // prod-1: Luxury L-Shaped Sofa (Home & Living)
    {
      ...buildHomeLivingDetail({
        id: p1.id,
        title: p1.title,
        category: 'Furniture',
        badge: 'Best Seller',
        badgeColor: 'gold',
        rating: 4.8,
        reviewsCount: '243',
        price: p1.price,
        priceRaw: p1.priceRaw,
        originalPrice: 'UGX 4,100,000',
        fullCardImage: '/assets/home_v2/prod_centered_sofa.jpg',
        photo: '/assets/home_v2/prod_centered_sofa.jpg',
        isFreeDelivery: true,
        isVerifiedSeller: true,
        brand: 'Milano Living UG',
        description: p1.description,
        dimensions: p1.dimensions,
        material: 'Italian Linen Weave, Solid Kiln-Dried Hardwood & Brushed Aluminum Feet',
        specs: 'Left or right chaise reversible configuration with high-resilience pocket foam cores.',
      }),
      gallery: [
        '/assets/home_v2/prod_centered_sofa.jpg',
        detailHomeLivingCraft,
        '/assets/homeliving/photo_1_sofa.jpg',
        '/assets/homeliving/hero_homeliving_full.jpg',
      ],
    },

    // prod-2: Samsung Galaxy S24 Ultra (Electronics)
    {
      ...buildElectronicsDetail({
        id: p2.id,
        title: p2.title,
        category: 'Smartphones',
        subCategory: 'Samsung • Smartphones',
        badge: 'Bestseller',
        badgeColor: 'gold',
        rating: 4.7,
        reviewsCount: '892',
        price: p2.price,
        priceRaw: p2.priceRaw,
        originalPrice: 'UGX 2,650,000',
        image: '/assets/home_v2/prod_centered_s24.jpg',
        isFreeDelivery: true,
        isVerifiedSeller: true,
        brand: 'Samsung',
        specs: 'Snapdragon 8 Gen 3, Grade-2 Titanium Frame, Built-In S-Pen, 200MP Quad Telephoto Camera, Galaxy AI',
        warranty: '24 Months Samsung Official Uganda Warranty',
      }),
      gallery: [
        '/assets/home_v2/prod_centered_s24.jpg',
        detailElectronicsMacro,
        '/assets/electronics/elec_s24_ultra.jpg',
        '/assets/electronics/hero_electronics.jpg',
      ],
    },

    // prod-3: Modern Dining Table Set (Home & Living)
    {
      ...buildHomeLivingDetail({
        id: p3.id,
        title: p3.title,
        category: 'Dining',
        badge: 'Popular',
        badgeColor: 'gold',
        rating: 4.6,
        reviewsCount: '320',
        price: p3.price,
        priceRaw: p3.priceRaw,
        originalPrice: 'UGX 2,200,000',
        fullCardImage: '/assets/home_v2/prod_centered_dining.jpg',
        photo: '/assets/home_v2/prod_centered_dining.jpg',
        isFreeDelivery: true,
        isVerifiedSeller: true,
        brand: 'Nordic Timber Studio',
        description: p3.description,
        dimensions: p3.dimensions,
        material: 'Solid American Walnut & Hand-Rubbed Natural Matte Oil',
        specs: 'Includes 180cm sculptural dining table + 4 Scandinavian upholstered contour chairs.',
      }),
      gallery: [
        '/assets/home_v2/prod_centered_dining.jpg',
        detailHomeLivingCraft,
        '/assets/homeliving/photo_3_dining.jpg',
        '/assets/homeliving/hero_homeliving_full.jpg',
      ],
    },

    // prod-4: Nike Air Max Sneakers (Fashion & Apparel)
    {
      ...buildFashionDetail({
        id: p4.id,
        name: p4.title,
        category: 'Footwear Collection',
        categoryGroup: 'Shoes',
        price: p4.price,
        priceRaw: p4.priceRaw,
        rating: 4.7,
        reviewsCount: 421,
        badge: 'Trending',
        badgeColor: 'gold',
        photo: '/assets/home_v2/prod_centered_airmax.jpg',
        cardImage: '/assets/fashion/full_card_3_sneakers.png',
        colors: [
          { name: 'Triple Summit White', hex: '#f8f9fa' },
          { name: 'Obsidian Pitch Black', hex: '#14161a' },
          { name: 'Crimson Volt', hex: '#dc2626' },
        ],
        sizes: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45', 'EU 46'],
        description: p4.description,
        material: 'Engineered Breathable Mesh, Synthetic Suede Overlays & Visible Max Air Cushion Unit',
        seller: {
          name: 'Sole Street Footwear Kampala',
          verified: true,
          rating: 4.8,
          location: 'Acacia Mall, Kampala',
        },
        features: [
          'Visible 270-degree Max Air heel impact cushioning',
          'Engineered ventilated mesh upper for tropical comfort',
          'Waffle-pattern durable rubber traction outsole',
          'Authenticated box with serial tag & 7-day size swap',
        ],
      }),
      gallery: [
        '/assets/home_v2/prod_centered_airmax.jpg',
        detailFashionAtelier,
        '/assets/fashion/photo_3_sneakers.png',
        '/assets/fashion/hero_fashion_full.png',
      ],
    },

    // prod-5: Residential House Plan (Real Estate)
    {
      ...buildRealEstateDetail({
        id: p5.id,
        title: p5.title,
        category: 'Projects',
        type: 'For Sale',
        location: 'Kampala & East Africa Ready',
        address: 'beho Architectural BIM Studio, Kololo',
        price: p5.price,
        priceRaw: p5.priceRaw,
        beds: 4,
        baths: 5,
        sqft: '480 sqm Built Area',
        rating: 4.5,
        reviewsCount: 210,
        image: '/assets/home_v2/prod_centered_houseplan.jpg',
        featured: true,
        tag: 'Architectural BIM',
        description: p5.description,
        agent: {
          name: 'Arch. Samuel Ssebunya',
          phone: '+256 701 884 220',
          verified: true,
          agency: 'beho Architectural Studio',
          rating: 4.9,
        },
        amenities: [
          'Complete Structural & Architectural CAD / BIM Files',
          'KCCA & Municipal Submission Stamped Blueprints',
          'Bill of Quantities (BOQ) in UGX',
          '4-Bedroom Panoramic Villa with Infinity Pool',
          '3D Walkthrough Renderings & Electrical Layout',
        ],
      }),
      primaryCtaLabel: 'Purchase Blueprint Package',
      secondaryCtaLabel: 'Chat with Lead Architect',
      availabilityLabel: 'Instant Digital + Stamped Print Delivery',
      gallery: [
        '/assets/home_v2/prod_centered_houseplan.jpg',
        detailRealEstateInterior,
        detailRealEstateSuite,
        '/assets/realestate/hero_villa.jpg',
      ],
    },

    // prod-6: Solar Power System (Green Energy)
    {
      id: p6.id,
      sector: 'Green Energy',
      sectorLabel: 'Green Energy',
      title: p6.title,
      subtitle: '5kW Hybrid Tier-1 PV + LiFePO4 Backup · Turnkey UG Install',
      brand: 'SunGrid East Africa',
      category: 'Solar & Backup Power',
      badge: 'Eco Flagship',
      price: p6.price,
      originalPrice: 'UGX 1,550,000',
      priceRaw: p6.priceRaw,
      isNegotiable: true,
      availabilityLabel: 'In Stock · Certified Installation in 48 Hrs',
      rating: 4.6,
      reviewsCount: '178',
      description: p6.description,
      image: '/assets/home_v2/prod_centered_solar.jpg',
      gallery: [
        '/assets/home_v2/prod_centered_solar.jpg',
        detailGreenEnergySystem,
        detailRealEstateInterior,
      ],
      specBadges: [
        { label: 'Capacity', value: '5kW Hybrid' },
        { label: 'Panels', value: '6 × 550W' },
        { label: 'Battery', value: 'LiFePO4 5.1kWh' },
        { label: 'Warranty', value: '10-Yr Panel' },
      ],
      overviewHeadline: 'Uninterrupted Clean Power Built for Ugandan Homes',
      overviewText:
        'Eliminate UMEME outages and cut monthly electricity bills by up to 75%. Engineered with Tier-1 monocrystalline solar panels, a silent smart hybrid inverter with Wi-Fi app telemetry, and 6,000-cycle LiFePO4 lithium storage.',
      keyMetrics: [
        { label: 'Peak Output', value: '5.0 kW / 5kVA' },
        { label: 'Lithium Life', value: '6,000+ Cycles' },
        { label: 'Switchover Time', value: '< 10 ms UPS' },
        { label: 'Panel Warranty', value: '25-Yr Yield' },
      ],
      keyFeatures: [
        {
          title: '6 × 550W Tier-1 Monocrystalline Panels',
          description: 'High-efficiency PERC half-cut cells engineered to harvest maximum power even on overcast Kampala mornings.',
        },
        {
          title: 'Smart 5kVA Hybrid Inverter with App Telemetry',
          description: 'Seamless sub-10ms switchover keeps Wi-Fi routers, fridges, TVs, and home offices running without flicker.',
        },
        {
          title: 'Modular LiFePO4 Battery Wall',
          description: 'Safe lithium iron phosphate chemistry with built-in BMS and zero fumes or maintenance.',
        },
        {
          title: 'Certified Uganda Engineering & Commissioning',
          description: 'Includes roof mounting rails, surge arrestors, DC/AC breakers, and ERA-compliant earthing.',
        },
      ],
      detailGalleryTitle: 'Solar Array & Energy Wall Gallery',
      detailGallery: [
        { label: 'Complete System Kit', image: '/assets/home_v2/prod_centered_solar.jpg' },
        { label: 'Inverter & Battery Wall', image: detailGreenEnergySystem },
        { label: 'Modern Home Integration', image: detailRealEstateInterior },
        { label: 'Smart Energy Suite', image: detailRealEstateSuite },
      ],
      specifications: {
        'Solar & Inverter Architecture': {
          'System Rating': '5kW / 5kVA Hybrid Smart System',
          'PV Array': '6 × 550W Tier-1 Monocrystalline (3.3kWp expandable)',
          'Battery Chemistry': '5.12kWh 48V LiFePO4 Wall-Mount Pack',
          'Transfer Time': '< 10ms (Computer & Appliance Safe)',
          Monitoring: 'Wi-Fi / Mobile App Live Yield Dashboard',
        },
        'Installation & Warranty': {
          'Panel Performance Warranty': '25 Years Linear Output',
          'Inverter & Battery Warranty': '5 Years Direct Kampala Swap',
          'Installation Lead Time': '24 – 48 Hours Across Greater Kampala',
          Protection: 'Surge Protection, Earthing Kit & Stanbic Escrow',
        },
      },
      reviews: [
        {
          id: 'prod-6-rev-1',
          author: 'Eng. Patrick Okello',
          rating: 5,
          date: '1 week ago',
          comment: 'Powers our fridge, lighting, security cameras, and two laptops seamlessly through every outage in Kira. Zero noise and clean wall installation.',
          verifiedPurchase: true,
        },
        {
          id: 'prod-6-rev-2',
          author: 'Miriam Katusiime',
          rating: 5,
          date: '1 month ago',
          comment: 'Our monthly utility token spend dropped dramatically in the first 30 days. Installation engineers were super professional.',
          verifiedPurchase: true,
        },
      ],
      seller: {
        name: 'SunGrid East Africa Energy',
        tier: 'ERA-Certified Solar Partner',
        location: 'Industrial Area, 6th Street · Kampala',
        distance: '4.2 km away',
        phone: '+256 704 990 112',
        rating: 4.9,
        reviewsCount: 318,
        responseTime: 'Replies in ~6 mins',
        verified: true,
      },
      aiPrompts: [
        'What appliances can this 5kW solar system run?',
        'Calculate monthly UMEME savings in Kampala',
        'Ask about adding a second lithium battery',
        'Schedule a free roof site assessment',
      ],
      aiIntroText:
        'Ask me about appliance load sizing, battery runtime overnight, installation timelines, or system expansion.',
      stageCtaLabel: 'Inspect Energy System',
      primaryCtaLabel: 'Order & Book Install',
      secondaryCtaLabel: 'Chat with Solar Engineer',
      customizerTitle: 'Size Your Solar & Battery Pack',
      customizerSubtitle: 'Select inverter capacity, battery stack & installation',
      customizerCtaLabel: 'Size System',
      colors: [
        { name: 'Obsidian Matte Inverter', hex: '#181b22' },
        { name: 'Architectural Pearl', hex: '#ebeae6' },
      ],
      optionsLabel: 'Backup Capacity Package',
      options: ['5kW + 5.1kWh Battery (Essential Home)', '5kW + 10.2kWh Dual Stack (Full Villa)', '8kW Commercial Hybrid Upgrade'],
      trustAssurances: ['ERA Certified Crew', '10-Yr Panel Cover', 'Escrow Protected'],
      compareSummary: [
        { label: 'Capacity', value: '5kW Hybrid' },
        { label: 'Solar Panels', value: '6 × 550W Tier-1' },
        { label: 'Battery', value: 'LiFePO4 5.1kWh' },
        { label: 'Warranty', value: '5–25 Years' },
        { label: 'Install', value: '48h Turnkey UG' },
      ],
    },
  ];
}

let cachedStaticDetails: SectorProductDetail[] | null = null;

/**
 * Returns only genuine deterministic static sector products (never reads browser localStorage
 * user-submitted listings). Safe for public seller registries and build-time extractors.
 */
export function getStaticSectorProductDetails(): SectorProductDetail[] {
  if (!cachedStaticDetails) {
    cachedStaticDetails = [
      ...buildFlagshipHomeDetails(),
      ...ELECTRONIC_PRODUCTS.map(buildElectronicsDetail),
      ...FEATURED_PROPERTIES.map(buildRealEstateDetail),
      ...FEATURED_FASHION_PRODUCTS.map(buildFashionDetail),
      ...HOME_LIVING_PRODUCTS.map(buildHomeLivingDetail),
    ];
  }
  return cachedStaticDetails;
}

export function getAllSectorProductDetails(): SectorProductDetail[] {
  const userDetails = getUserSectorProductDetails();
  return [...userDetails, ...getStaticSectorProductDetails()];
}

export function getSectorProductDetailById(rawId: string): SectorProductDetail | undefined {
  const id = normalizeProductId(rawId);
  return getAllSectorProductDetails().find((item) => item.id === id);
}

export function getRelatedSectorProducts(product: SectorProductDetail, limit = 4): SectorProductDetail[] {
  const all = getAllSectorProductDetails();
  const sameSector = all.filter((item) => item.sector === product.sector && item.id !== product.id);
  if (sameSector.length >= limit) {
    return sameSector.slice(0, limit);
  }
  const fallback = all.filter((item) => item.id !== product.id && item.sector !== product.sector);
  return [...sameSector, ...fallback].slice(0, limit);
}
