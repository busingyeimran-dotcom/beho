export interface Product {
  id: string;
  title: string;
  category: string;
  price: string;
  priceRaw: number;
  rating: number;
  reviewsCount: number;
  image: string;
  is3d: boolean;
  description: string;
  badge?: string;
  dimensions?: string;
  colors?: string[];
}

export interface CategoryItem {
  id: string;
  name: string;
  iconName: string;
  image: string;
  itemsCount: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'electronics',
    name: 'Electronics',
    iconName: 'Laptop',
    image: '/src/assets/images/cat_electronics_1792162208157.jpg',
    itemsCount: '1.2k+ products',
  },
  {
    id: 'fashion',
    name: 'Fashion & Apparel',
    iconName: 'Shirt',
    image: '/src/assets/images/cat_fashion_1792162209444.jpg',
    itemsCount: '3.4k+ products',
  },
  {
    id: 'home',
    name: 'Home & Living',
    iconName: 'Armchair',
    image: '/src/assets/images/sofa_l_shaped_luxury_1792162104101.jpg',
    itemsCount: '850+ products',
  },
  {
    id: 'beauty',
    name: 'Beauty & Personal Care',
    iconName: 'Sparkles',
    image: '/src/assets/images/cat_beauty_1792162247715.jpg',
    itemsCount: '640+ products',
  },
  {
    id: 'sports',
    name: 'Sports & Outdoors',
    iconName: 'Bike',
    image: '/src/assets/images/cat_sports_1792162248219.jpg',
    itemsCount: '490+ products',
  },
  {
    id: 'food',
    name: 'Food & Beverages',
    iconName: 'Wine',
    image: '/src/assets/images/cat_food_1792162249427.jpg',
    itemsCount: '920+ products',
  },
  {
    id: 'construction',
    name: 'Construction & Tools',
    iconName: 'Hammer',
    image: '/src/assets/images/cat_tools_1792162209258.jpg',
    itemsCount: '310+ products',
  },
  {
    id: 'realestate',
    name: 'Real Estate',
    iconName: 'Building2',
    image: '/src/assets/images/modern_house_villa_1792162088517.jpg',
    itemsCount: '150+ listings',
  },
  {
    id: 'automotive',
    name: 'Automotive',
    iconName: 'Car',
    image: '/src/assets/images/cat_car_1792162209368.jpg',
    itemsCount: '280+ vehicles',
  },
  {
    id: 'more',
    name: 'More',
    iconName: 'LayoutGrid',
    image: '',
    itemsCount: 'Explore all',
  },
];

export const FEATURED_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    title: 'Luxury L-Shaped Sofa',
    category: 'Home & Living',
    price: 'UGX 3,500,000',
    priceRaw: 3500000,
    rating: 4.9,
    reviewsCount: 243,
    image: '/src/assets/images/sofa_l_shaped_luxury_1792162104101.jpg',
    is3d: true,
    description: 'Bespoke modular Italian linen sectional sofa with high-density ergonomic cushioning and brushed aluminium feet.',
    dimensions: '280cm x 175cm x 85cm',
    colors: ['#c4c0b8', '#383b40', '#635443'],
  },
  {
    id: 'prod-2',
    title: 'Samsung Galaxy S24 Ultra',
    category: 'Electronics',
    price: 'UGX 2,200,000',
    priceRaw: 2200000,
    rating: 4.7,
    reviewsCount: 892,
    image: '/src/assets/images/samsung_s24_ultra_1792162088141.jpg',
    is3d: true,
    description: 'Next-generation flagship smartphone with titanium chassis, integrated S-Pen stylus, and Galaxy AI photo editing.',
    dimensions: '162.3 x 79.0 x 8.6 mm',
    colors: ['#4b4d52', '#dcd8ce', '#555e69'],
  },
  {
    id: 'prod-3',
    title: 'Modern Dining Table Set',
    category: 'Home & Living',
    price: 'UGX 1,850,000',
    priceRaw: 1850000,
    rating: 4.6,
    reviewsCount: 120,
    image: '/src/assets/images/modern_dining_table_1792162188273.jpg',
    is3d: true,
    description: 'Solid American walnut dining table accompanied by 4 upholstered Scandinavian contour chairs with natural oil finish.',
    dimensions: '180cm x 90cm x 76cm',
    colors: ['#4a2f1c', '#75543d', '#e2d7c5'],
  },
  {
    id: 'prod-4',
    title: 'Nike Air Max Sneakers',
    category: 'Fashion & Apparel',
    price: 'UGX 650,000',
    priceRaw: 650000,
    rating: 4.7,
    reviewsCount: 421,
    image: '/src/assets/images/nike_air_max_sneaker_1792162188936.jpg',
    is3d: true,
    description: 'Iconic street athletic performance footwear with visible Air Max heel air sole and breathable mesh upper structure.',
    dimensions: 'Sizes 39 - 46 EU',
    colors: ['#ffffff', '#000000', '#dc2626'],
  },
  {
    id: 'prod-5',
    title: 'Residential House Plan',
    category: 'Real Estate',
    price: 'UGX 5,000,000',
    priceRaw: 5000000,
    rating: 4.9,
    reviewsCount: 210,
    image: '/src/assets/images/modern_house_villa_1792162088517.jpg',
    is3d: true,
    description: 'Full architectural BIM package: 4-bedroom panoramic hillside villa with infinity pool, structural engineering blueprints, and 3D walkthrough files.',
    dimensions: '480 sqm built area',
    colors: ['#d1c7bd', '#2c3038'],
  },
  {
    id: 'prod-6',
    title: 'Solar Power System',
    category: 'Green Energy',
    price: 'UGX 1,200,000',
    priceRaw: 1200000,
    rating: 4.6,
    reviewsCount: 178,
    image: '/src/assets/images/solar_power_system_1792162189083.jpg',
    is3d: true,
    description: '5kW Tier-1 Monocrystalline rooftop PV system with hybrid smart inverter, lithium LiFePO4 battery storage, and cloud monitoring.',
    dimensions: '6 x 550W panels + 5kVA inverter',
    colors: ['#1e293b', '#3b82f6'],
  },
];

export const HERO_PRODUCT: Product = {
  id: 'hero-chair',
  title: 'Modern Lounge Chair',
  category: 'Furniture & Living',
  price: 'UGX 1,850,000',
  priceRaw: 1850000,
  rating: 4.9,
  reviewsCount: 124,
  image: '/src/assets/images/modern_lounge_chair_3d_1792162062861.jpg',
  is3d: true,
  description: 'Sculptural lounge chair hand-crafted in supple full-grain saddle leather with powder-coated architectural steel framing. Full 360-degree rotation support.',
  dimensions: '82cm x 88cm x 78cm',
  colors: ['#c97d41', '#262422', '#e5dfd5'],
};
