import { FEATURED_PRODUCTS, Product } from './mockData';
import { VEHICLES } from './automotiveData';
import { ELECTRONIC_PRODUCTS } from './electronicsData';
import { FEATURED_PROPERTIES } from './realEstateData';
import { FEATURED_FASHION_PRODUCTS } from './fashionData';
import { HOME_LIVING_PRODUCTS } from './homeLivingData';
import { getUserUnifiedMarketplaceItems } from './userListingsStore';

export type MarketplaceDepartment =
  | 'Automotive'
  | 'Electronics'
  | 'Real Estate'
  | 'Home & Living'
  | 'Fashion & Apparel'
  | 'Green Energy';

export interface UnifiedMarketplaceItem extends Product {
  ratingStr: string;
  reviewsCountStr: string;
  department: MarketplaceDepartment;
  searchTokens: string;
  vehicleId?: string;
}

export interface SearchableCategory {
  id: string;
  name: string;
  departmentTarget: string;
  keywords: string;
  image?: string;
}

export const SEARCHABLE_CATEGORIES: SearchableCategory[] = [
  {
    id: 'automotive',
    name: 'Automotive',
    departmentTarget: 'Automotive',
    keywords: 'cars vehicles suv toyota land cruiser mercedes benz bmw porsche range rover jeep audi sedan truck',
    image: '/assets/home_v2/new_cat_automotive.png',
  },
  {
    id: 'electronics',
    name: 'Electronics',
    departmentTarget: 'Electronics',
    keywords: 'phones smartphones iphone samsung galaxy laptop macbook tv qled audio headphones sony watch tech',
    image: '/assets/home_v2/new_cat_electronics.png',
  },
  {
    id: 'realestate',
    name: 'Real Estate',
    departmentTarget: 'Real Estate',
    keywords: 'houses villas apartments land plots rentals commercial property kololo kampala entebbe bugolobi munyonyo',
    image: '/assets/home_v2/new_cat_realestate.png',
  },
  {
    id: 'homeliving',
    name: 'Home & Living',
    departmentTarget: 'Home & Living',
    keywords: 'furniture sofa bed dining table chair kitchen cabinet lighting pendant decor interior living room',
    image: '/assets/home_v2/new_cat_homeliving.png',
  },
  {
    id: 'fashion',
    name: 'Fashion & Apparel',
    departmentTarget: 'Fashion & Apparel',
    keywords: 'fashion couture suit dress sneakers shoes nike bags accessories watches kids traditional wear',
    image: '/assets/home_v2/new_cat_fashion.png',
  },
  {
    id: 'beauty',
    name: 'Beauty & Personal Care',
    departmentTarget: 'Fashion & Apparel',
    keywords: 'beauty skincare perfume cosmetics fragrance grooming',
    image: '/assets/home_v2/new_cat_beauty.png',
  },
  {
    id: 'sports',
    name: 'Sports & Outdoors',
    departmentTarget: 'Fashion & Apparel',
    keywords: 'sports fitness gym outdoor gear sneakers bikes',
    image: '/assets/home_v2/new_cat_sports.png',
  },
  {
    id: 'food',
    name: 'Food & Beverages',
    departmentTarget: 'Home & Living',
    keywords: 'food beverages gourmet wine coffee organic uganda',
    image: '/assets/home_v2/new_cat_food.png',
  },
  {
    id: 'tools',
    name: 'Construction & Tools',
    departmentTarget: 'Home & Living',
    keywords: 'construction tools solar power green energy hardware building materials',
    image: '/assets/home_v2/new_cat_tools.png',
  },
];

let cachedStaticCatalog: UnifiedMarketplaceItem[] | null = null;

/**
 * Builds and caches the static marketplace index once, then prepends live user-posted listings.
 */
export function getUnifiedMarketplaceCatalog(): UnifiedMarketplaceItem[] {
  const userItems = getUserUnifiedMarketplaceItems();
  if (cachedStaticCatalog) return [...userItems, ...cachedStaticCatalog];

  const flagshipCards: UnifiedMarketplaceItem[] = [
    {
      ...FEATURED_PRODUCTS[0],
      id: 'prod-1',
      title: 'Luxury L-Shaped Sofa',
      category: 'Home & Living',
      department: 'Home & Living',
      price: 'UGX 3,500,000',
      priceRaw: 3500000,
      rating: 4.8,
      ratingStr: '4.8',
      reviewsCountStr: '243',
      image: '/assets/home_v2/prod_centered_sofa.jpg',
      searchTokens: 'luxury l-shaped sofa home living furniture sectional italian linen',
    },
    {
      ...FEATURED_PRODUCTS[1],
      id: 'prod-2',
      title: 'Samsung Galaxy S24 Ultra',
      category: 'Electronics',
      department: 'Electronics',
      price: 'UGX 2,200,000',
      priceRaw: 2200000,
      rating: 4.7,
      ratingStr: '4.7',
      reviewsCountStr: '892',
      image: '/assets/home_v2/prod_centered_s24.jpg',
      searchTokens: 'samsung galaxy s24 ultra smartphone phone electronics titanium camera',
    },
    {
      ...FEATURED_PRODUCTS[2],
      id: 'prod-3',
      title: 'Modern Dining Table Set',
      category: 'Home & Living',
      department: 'Home & Living',
      price: 'UGX 1,850,000',
      priceRaw: 1850000,
      rating: 4.6,
      ratingStr: '4.6',
      reviewsCountStr: '320',
      image: '/assets/home_v2/prod_centered_dining.jpg',
      searchTokens: 'modern dining table set chairs home living furniture wood',
    },
    {
      ...FEATURED_PRODUCTS[3],
      id: 'prod-4',
      title: 'Nike Air Max Sneakers',
      category: 'Fashion & Apparel',
      department: 'Fashion & Apparel',
      price: 'UGX 650,000',
      priceRaw: 650000,
      rating: 4.7,
      ratingStr: '4.7',
      reviewsCountStr: '421',
      image: '/assets/home_v2/prod_centered_airmax.jpg',
      searchTokens: 'nike air max sneakers shoes footwear fashion apparel sports',
    },
    {
      ...FEATURED_PRODUCTS[4],
      id: 'prod-5',
      title: 'Residential House Plan',
      category: 'Real Estate',
      department: 'Real Estate',
      price: 'UGX 5,000,000',
      priceRaw: 5000000,
      rating: 4.5,
      ratingStr: '4.5',
      reviewsCountStr: '210',
      image: '/assets/home_v2/prod_centered_houseplan.jpg',
      searchTokens: 'residential house plan villa architecture real estate blueprint construction',
    },
    {
      ...FEATURED_PRODUCTS[5],
      id: 'prod-6',
      title: 'Solar Power System',
      category: 'Green Energy',
      department: 'Green Energy',
      price: 'UGX 1,200,000',
      priceRaw: 1200000,
      rating: 4.6,
      ratingStr: '4.6',
      reviewsCountStr: '178',
      image: '/assets/home_v2/prod_centered_solar.jpg',
      searchTokens: 'solar power system inverter panels backup green energy construction tools',
    },
  ];

  const automotiveCards: UnifiedMarketplaceItem[] = VEHICLES.map((v) => ({
    id: `mkt-${v.id}`,
    vehicleId: v.id,
    title: v.title,
    category: `Automotive · ${v.category}`,
    department: 'Automotive',
    price: v.price,
    priceRaw: v.priceRaw,
    rating: v.rating,
    ratingStr: v.rating.toFixed(1),
    reviewsCount: v.reviewsCount,
    reviewsCountStr: String(v.reviewsCount),
    image: v.image,
    is3d: true,
    description: v.description || v.overviewText,
    badge: v.badge,
    colors: v.colors?.map((c) => c.hex),
    searchTokens: `${v.title} ${v.brand} ${v.model} ${v.category} ${v.year || ''} ${v.trim || ''} ${v.fuel || ''} automotive car vehicle suv kampala`.toLowerCase(),
  }));

  const electronicsCards: UnifiedMarketplaceItem[] = ELECTRONIC_PRODUCTS.map((e) => ({
    id: `mkt-${e.id}`,
    title: e.title,
    category: `Electronics · ${e.category}`,
    department: 'Electronics',
    price: e.price,
    priceRaw: e.priceRaw,
    rating: e.rating,
    ratingStr: e.rating.toFixed(1),
    reviewsCount: parseInt(e.reviewsCount.replace(/[^0-9]/g, ''), 10) || 120,
    reviewsCountStr: e.reviewsCount,
    image: e.image,
    is3d: true,
    description: e.specs || `${e.brand} ${e.title} with official warranty.`,
    badge: e.badge,
    searchTokens: `${e.title} ${e.brand} ${e.category} ${e.subCategory} ${e.specs || ''} electronics tech gadget`.toLowerCase(),
  }));

  const realEstateCards: UnifiedMarketplaceItem[] = FEATURED_PROPERTIES.map((p) => ({
    id: `mkt-${p.id}`,
    title: p.title,
    category: `Real Estate · ${p.category}`,
    department: 'Real Estate',
    price: p.price,
    priceRaw: p.priceRaw,
    rating: p.rating,
    ratingStr: p.rating.toFixed(1),
    reviewsCount: p.reviewsCount,
    reviewsCountStr: String(p.reviewsCount),
    image: p.image,
    is3d: true,
    description: p.description,
    badge: p.tag || p.type,
    searchTokens: `${p.title} ${p.category} ${p.type} ${p.location} ${p.address} ${p.description} real estate house villa apartment land plot`.toLowerCase(),
  }));

  const fashionCards: UnifiedMarketplaceItem[] = FEATURED_FASHION_PRODUCTS.map((f) => ({
    id: `mkt-${f.id}`,
    title: f.name,
    category: `Fashion · ${f.categoryGroup}`,
    department: 'Fashion & Apparel',
    price: f.price,
    priceRaw: f.priceRaw,
    rating: f.rating,
    ratingStr: f.rating.toFixed(1),
    reviewsCount: f.reviewsCount,
    reviewsCountStr: String(f.reviewsCount),
    image: f.photo,
    is3d: true,
    description: f.description,
    badge: f.badge,
    colors: f.colors?.map((c) => c.hex),
    searchTokens: `${f.name} ${f.category} ${f.categoryGroup} ${f.material} ${f.description} fashion apparel couture clothing`.toLowerCase(),
  }));

  const homeLivingCards: UnifiedMarketplaceItem[] = HOME_LIVING_PRODUCTS.map((h) => ({
    id: `mkt-${h.id}`,
    title: h.title,
    category: `Home & Living · ${h.category}`,
    department: 'Home & Living',
    price: h.price,
    priceRaw: h.priceRaw,
    rating: h.rating,
    ratingStr: h.rating.toFixed(1),
    reviewsCount: parseInt(h.reviewsCount.replace(/[^0-9]/g, ''), 10) || 200,
    reviewsCountStr: h.reviewsCount,
    image: h.photo,
    is3d: true,
    description: h.description,
    badge: h.badge,
    dimensions: h.dimensions,
    searchTokens: `${h.title} ${h.category} ${h.brand} ${h.material || ''} ${h.description} home living furniture interior`.toLowerCase(),
  }));

  const pools = [
    automotiveCards,
    electronicsCards,
    realEstateCards,
    fashionCards,
    homeLivingCards,
  ];
  const maxLen = Math.max(...pools.map((p) => p.length));
  const interleaved: UnifiedMarketplaceItem[] = [];
  for (let i = 0; i < maxLen; i += 1) {
    for (const pool of pools) {
      if (pool[i]) interleaved.push(pool[i]);
    }
  }

  cachedStaticCatalog = [...flagshipCards, ...interleaved];
  return [...userItems, ...cachedStaticCatalog];
}

export interface LocalSearchResult {
  categories: SearchableCategory[];
  products: UnifiedMarketplaceItem[];
}

export function searchMarketplaceLocally(rawQuery: string): LocalSearchResult {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return { categories: [], products: [] };
  }
  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  const catalog = getUnifiedMarketplaceCatalog();

  const categories = SEARCHABLE_CATEGORIES.filter((cat) => {
    const hay = `${cat.name} ${cat.keywords}`.toLowerCase();
    return hay.includes(q) || words.some((w) => hay.includes(w));
  });

  const scored = catalog
    .map((item) => {
      const titleLower = item.title.toLowerCase();
      const deptLower = item.department.toLowerCase();
      let score = 0;
      if (titleLower.includes(q)) score += 12;
      if (deptLower.includes(q)) score += 8;
      if (item.searchTokens.includes(q)) score += 6;
      for (const w of words) {
        if (titleLower.includes(w)) score += 5;
        else if (deptLower.includes(w)) score += 4;
        else if (item.searchTokens.includes(w)) score += 2;
      }
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.item.rating - a.item.rating)
    .map((entry) => entry.item);

  return {
    categories: categories.slice(0, 6),
    products: scored.slice(0, 24),
  };
}
