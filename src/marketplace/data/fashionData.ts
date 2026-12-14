export interface FashionProduct {
  id: string;
  name: string;
  category: string;
  categoryGroup: 'Men' | 'Women' | 'Shoes' | 'Bags' | 'Kids' | 'Traditional';
  price: string;
  priceRaw: number;
  rating: number;
  reviewsCount: number;
  badge?: string;
  badgeColor?: 'gold' | 'emerald';
  photo: string;
  cardImage: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  description: string;
  material: string;
  seller: {
    name: string;
    verified: boolean;
    rating: number;
    location: string;
  };
  features: string[];
}

export interface FashionCategory {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  groupKey: 'Men' | 'Women' | 'Shoes' | 'Bags' | 'Kids' | 'Traditional' | 'All';
  itemCount: number;
}

export const FASHION_CATEGORIES: FashionCategory[] = [
  {
    id: 'mens-fashion',
    name: "Men's Fashion",
    subtitle: 'Suits, shirts, jackets & more',
    image: '/assets/fashion/cat_1_mens.png',
    groupKey: 'Men',
    itemCount: 248,
  },
  {
    id: 'womens-fashion',
    name: "Women's Fashion",
    subtitle: 'Dresses, tops, skirts & more',
    image: '/assets/fashion/cat_2_womens.png',
    groupKey: 'Women',
    itemCount: 412,
  },
  {
    id: 'shoes',
    name: 'Shoes',
    subtitle: 'Sneakers, formal, casual & more',
    image: '/assets/fashion/cat_3_shoes.png',
    groupKey: 'Shoes',
    itemCount: 185,
  },
  {
    id: 'bags-accessories',
    name: 'Bags & Accessories',
    subtitle: 'Bags, belts, watches & more',
    image: '/assets/fashion/cat_4_bags.png',
    groupKey: 'Bags',
    itemCount: 164,
  },
  {
    id: 'kids-baby',
    name: 'Kids & Baby',
    subtitle: 'Comfort & style for little ones',
    image: '/assets/fashion/cat_5_kids.png',
    groupKey: 'Kids',
    itemCount: 129,
  },
  {
    id: 'traditional-wear',
    name: 'Traditional Wear',
    subtitle: 'Cultural & modern designs',
    image: '/assets/fashion/cat_6_traditional.png',
    groupKey: 'Traditional',
    itemCount: 95,
  },
];

export const FEATURED_FASHION_PRODUCTS: FashionProduct[] = [
  {
    id: 'fash-1',
    name: "Men's Slim Fit Suit",
    category: 'Luxury Collection',
    categoryGroup: 'Men',
    price: 'UGX 450,000',
    priceRaw: 450000,
    rating: 4.8,
    reviewsCount: 120,
    badge: 'Premium',
    badgeColor: 'gold',
    photo: '/assets/fashion/photo_1_suit.png',
    cardImage: '/assets/fashion/full_card_1_suit.png',
    colors: [
      { name: 'Dusty Rose Mauve', hex: '#b27a7c' },
      { name: 'Charcoal Grey', hex: '#484b52' },
      { name: 'Midnight Black', hex: '#18191c' },
    ],
    sizes: ['38R', '40R', '42R', '44R', '46L'],
    description:
      'Impeccably tailored two-piece slim fit suit constructed with super 140s wool blend. Features a structured lapel, double rear vents, and matching flat-front trousers.',
    material: '90% Fine Italian Wool, 10% Cashmere silk lining',
    seller: {
      name: 'Sartorial Kampala Atelier',
      verified: true,
      rating: 4.9,
      location: 'Acacia Mall, Kampala',
    },
    features: [
      'Tailored European modern slim cut',
      'Anti-wrinkle breathable premium fabric',
      'Dual jetted pockets & interior passport sleeve',
      'Complimentary custom hem adjustment',
    ],
  },
  {
    id: 'fash-2',
    name: 'Elegant Evening Dress',
    category: "Women's Collection",
    categoryGroup: 'Women',
    price: 'UGX 380,000',
    priceRaw: 380000,
    rating: 4.7,
    reviewsCount: 98,
    badge: 'Best Seller',
    badgeColor: 'gold',
    photo: '/assets/fashion/photo_2_dress.png',
    cardImage: '/assets/fashion/full_card_2_dress.png',
    colors: [
      { name: 'Aquamarine Teal', hex: '#7fb4b2' },
      { name: 'Deep Burgundy Velvet', hex: '#872b43' },
      { name: 'Midnight Navy', hex: '#242f49' },
    ],
    sizes: ['XS (UK 6)', 'S (UK 8)', 'M (UK 10)', 'L (UK 12)', 'XL (UK 14)'],
    description:
      'Breathtaking floor-length ruched satin gown designed to sculpt the silhouette. Features an asymmetrical neckline, side thigh slit, and fluid drape for gala evenings.',
    material: 'Heavyweight Stretch Silk Charmeuse',
    seller: {
      name: 'Victoria Island Couture',
      verified: true,
      rating: 4.8,
      location: 'Lugogo Mall, Kampala',
    },
    features: [
      'Sculpting boned bodice support',
      'Hidden side zip with hook-and-eye closure',
      'Wrinkle-resistant high-lustre finish',
      'Dry clean only',
    ],
  },
  {
    id: 'fash-3',
    name: 'Classic Sneakers',
    category: 'Footwear Collection',
    categoryGroup: 'Shoes',
    price: 'UGX 250,000',
    priceRaw: 250000,
    rating: 4.6,
    reviewsCount: 76,
    badge: 'Trending',
    badgeColor: 'gold',
    photo: '/assets/fashion/photo_3_sneakers.png',
    cardImage: '/assets/fashion/full_card_3_sneakers.png',
    colors: [
      { name: 'Desert Tan Beige', hex: '#cca378' },
      { name: 'Triple Pristine White', hex: '#fbfbfd' },
      { name: 'Mist Slate Grey', hex: '#a6abb4' },
    ],
    sizes: ['EU 40 (US 7.5)', 'EU 41 (US 8.5)', 'EU 42 (US 9)', 'EU 43 (US 10)', 'EU 44 (US 11)'],
    description:
      'Minimalist calfskin leather sneakers with cushioned ergonomic footbed and stitched cupsole. Perfect pairing with both formal tailored trousers and casual chinos.',
    material: 'Full-Grain Italian Calfskin Leather & Vulcanized Rubber',
    seller: {
      name: 'Sole Street Footwear',
      verified: true,
      rating: 4.7,
      location: 'Bugolobi Village, Kampala',
    },
    features: [
      'Ultra-soft leather collar with memory foam heel cup',
      'Removable antimicrobial leather insole',
      'Reinforced tonal waxed cotton laces',
      'Non-slip grip tread design',
    ],
  },
  {
    id: 'fash-4',
    name: 'Leather Handbag',
    category: 'Bags & Accessories',
    categoryGroup: 'Bags',
    price: 'UGX 320,000',
    priceRaw: 320000,
    rating: 4.9,
    reviewsCount: 64,
    badge: 'Premium',
    badgeColor: 'gold',
    photo: '/assets/fashion/photo_4_handbag.png',
    cardImage: '/assets/fashion/full_card_4_handbag.png',
    colors: [
      { name: 'Vanilla Cream', hex: '#f0ece3' },
      { name: 'Saddle Cognac Tan', hex: '#bf926b' },
      { name: 'Onyx Black', hex: '#111215' },
    ],
    sizes: ['Medium Tote (32cm x 24cm x 14cm)'],
    description:
      'Architectural top-handle structured handbag crafted from crossgrain saffiano leather with polished 18K gold-plated lock hardware and detachable shoulder strap.',
    material: '100% Saffiano Calf Leather with microfibre suede lining',
    seller: {
      name: 'Maison Royale Leather',
      verified: true,
      rating: 4.9,
      location: 'Kololo Heights, Kampala',
    },
    features: [
      'Twin rolled leather carry handles',
      '3 partitioned internal compartments with tablet sleeve',
      'Protective metal feet at base',
      'Includes signature dust cover bag',
    ],
  },
  {
    id: 'fash-5',
    name: 'Kids Tracksuit',
    category: 'Kids Collection',
    categoryGroup: 'Kids',
    price: 'UGX 120,000',
    priceRaw: 120000,
    rating: 4.8,
    reviewsCount: 42,
    badge: 'New',
    badgeColor: 'emerald',
    photo: '/assets/fashion/photo_5_kids_tracksuit.png',
    cardImage: '/assets/fashion/full_card_5_kids_tracksuit.png',
    colors: [
      { name: 'Sunset Peach Coral', hex: '#d87766' },
      { name: 'Heather Violet', hex: '#775782' },
      { name: 'Space Denim Blue', hex: '#37527a' },
    ],
    sizes: ['4-5 Years', '6-7 Years', '8-9 Years', '10-11 Years', '12-13 Years'],
    description:
      'Cozy fleece-lined hoodie and jogger matching set engineered for durability, active play, and everyday comfort. Reinforced knees and ribbed stay-put cuffs.',
    material: '80% Organic Brushed Cotton, 20% Poly-Fleece',
    seller: {
      name: 'Little Stars Boutique',
      verified: true,
      rating: 4.8,
      location: 'Kisementi, Kampala',
    },
    features: [
      'Double-stitched stress seams for active movement',
      'Deep kangaroo pouch pocket & elasticated drawstring waist',
      'Hypoallergenic, skin-friendly certified dyes',
      'Machine washable & colorfast guarantee',
    ],
  },
  {
    id: 'fash-6',
    name: 'Traditional Kaftan',
    category: 'Traditional Wear',
    categoryGroup: 'Traditional',
    price: 'UGX 280,000',
    priceRaw: 280000,
    rating: 4.7,
    reviewsCount: 58,
    badge: 'Popular',
    badgeColor: 'gold',
    photo: '/assets/fashion/photo_6_traditional_kaftan.png',
    cardImage: '/assets/fashion/full_card_6_traditional_kaftan.png',
    colors: [
      { name: 'Teal Lagoon', hex: '#346d7b' },
      { name: 'Royal Indigo Blue', hex: '#1c3461' },
      { name: 'Ivory Gold Thread', hex: '#efece6' },
    ],
    sizes: ['M (Chest 40")', 'L (Chest 42")', 'XL (Chest 44")', 'XXL (Chest 48")'],
    description:
      'Regal ceremonial African kaftan featuring intricate hand-embroidered neckline, chest placket, and sleeve filigree. Pairs with tailored matching trousers.',
    material: 'Heavyweight Royal Damask Cotton with Metallic Silk Threading',
    seller: {
      name: 'Heritage African Attire',
      verified: true,
      rating: 4.9,
      location: 'Garden City Mall, Kampala',
    },
    features: [
      'Intricate handmade geometric chest embroidery',
      'Breathable all-weather damask weave',
      'Mandarin collar with concealed press-stud closure',
      'Includes matching pocket square',
    ],
  },
];
