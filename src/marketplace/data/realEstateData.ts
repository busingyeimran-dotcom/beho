export interface RealEstateProperty {
  id: string;
  title: string;
  category: 'Houses' | 'Apartments' | 'Commercial' | 'Land' | 'Rentals' | 'Projects';
  type: 'For Sale' | 'For Rent';
  location: string;
  address: string;
  price: string;
  priceRaw: number;
  beds?: number;
  baths?: number;
  sqft?: string;
  acres?: string;
  rating: number;
  reviewsCount: number;
  image: string;
  featured?: boolean;
  tag?: string;
  description: string;
  agent: {
    name: string;
    phone: string;
    verified: boolean;
    agency: string;
    rating: number;
  };
  amenities: string[];
}

export interface PropertyCategory {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  categoryKey: 'Houses' | 'Apartments' | 'Commercial' | 'Land' | 'Rentals' | 'Projects' | 'All';
  count: number;
}

export const REAL_ESTATE_CATEGORIES: PropertyCategory[] = [
  {
    id: 'houses',
    name: 'Houses',
    subtitle: 'Family homes & luxury villas',
    image: '/assets/realestate/cat_houses.jpg',
    categoryKey: 'Houses',
    count: 142,
  },
  {
    id: 'apartments',
    name: 'Apartments',
    subtitle: 'Modern living spaces',
    image: '/assets/realestate/cat_apartments.jpg',
    categoryKey: 'Apartments',
    count: 215,
  },
  {
    id: 'commercial',
    name: 'Commercial Property',
    subtitle: 'Offices, shops & business spaces',
    image: '/assets/realestate/cat_commercial.jpg',
    categoryKey: 'Commercial',
    count: 88,
  },
  {
    id: 'land',
    name: 'Land & Plots',
    subtitle: 'Build your dreams',
    image: '/assets/realestate/cat_land.jpg',
    categoryKey: 'Land',
    count: 94,
  },
  {
    id: 'rentals',
    name: 'Short Stay Rentals',
    subtitle: 'Holiday homes & furnished stays',
    image: '/assets/realestate/cat_shortstay.jpg',
    categoryKey: 'Rentals',
    count: 67,
  },
  {
    id: 'projects',
    name: 'Featured Projects',
    subtitle: 'New developments',
    image: '/assets/realestate/cat_projects.jpg',
    categoryKey: 'Projects',
    count: 31,
  },
];

export const FEATURED_PROPERTIES: RealEstateProperty[] = [
  {
    id: 'prop-1',
    title: 'Luxury Villa – Kololo',
    category: 'Houses',
    type: 'For Sale',
    location: 'Kololo, Kampala',
    address: 'Plot 14 Summit View Rd, Kololo, Kampala',
    price: 'UGX 2,800,000,000',
    priceRaw: 2800000000,
    beds: 5,
    baths: 5,
    sqft: '2,500 Sq.Ft',
    rating: 4.9,
    reviewsCount: 32,
    image: '/assets/realestate/hero_villa.jpg',
    featured: true,
    tag: 'For Sale',
    description:
      'Architectural masterpiece located in the prestigious hilltops of Kololo. Features private heated infinity pool, smart home climate automation, imported Italian marble floors, chef kitchen, and panoramic hill views.',
    agent: {
      name: 'David Kasirye',
      phone: '+256 701 445 890',
      verified: true,
      agency: 'beho Prime Estates',
      rating: 4.9,
    },
    amenities: [
      'Heated Infinity Pool',
      'Solar Backup Power System',
      '24/7 Monitored CCTV Security',
      'Smart Home Automation',
      'Triple Covered Garage',
      'Staff Quarters (2 rooms)',
    ],
  },
  {
    id: 'prop-2',
    title: '2 Bedroom Apartment',
    category: 'Apartments',
    type: 'For Sale',
    location: 'Kisaasi, Kampala',
    address: 'The Terraces, Kisaasi-Kyanja Link Rd',
    price: 'UGX 650,000,000',
    priceRaw: 650000000,
    beds: 2,
    baths: 2,
    sqft: '1,200 Sq.Ft',
    rating: 4.7,
    reviewsCount: 18,
    image: '/assets/realestate/cat_apartments.jpg',
    featured: true,
    tag: 'For Sale',
    description:
      'Contemporary condominium unit with expansive floor-to-ceiling balcony windows, open concept granite kitchen, high-speed fiber internet, rooftop residents gym and swimming pool.',
    agent: {
      name: 'Grace Nakabugo',
      phone: '+256 772 889 123',
      verified: true,
      agency: 'Kampala Urban Living',
      rating: 4.8,
    },
    amenities: [
      'Rooftop Residents Pool & Gym',
      'Standby Generator',
      'Borehole Water Backup',
      'Dual High-Speed Elevators',
      'Allocated Basement Parking',
      'Perimeter Electric Fence',
    ],
  },
  {
    id: 'prop-3',
    title: 'Commercial Space',
    category: 'Commercial',
    type: 'For Sale',
    location: 'Nakasero, Kampala',
    address: 'Tower Nine, Kyagwe Rd, Nakasero',
    price: 'UGX 1,200,000,000',
    priceRaw: 1200000000,
    sqft: '1,000 Sq.Ft',
    rating: 4.8,
    reviewsCount: 24,
    image: '/assets/realestate/cat_commercial.jpg',
    featured: true,
    tag: 'For Sale',
    description:
      'Grade-A corporate office suite in prime Nakasero financial district. Complete with acoustic ceiling tiles, VRF central air-conditioning, biometric access doors, and high return on investment.',
    agent: {
      name: 'Robert Mugisha',
      phone: '+256 755 332 990',
      verified: true,
      agency: 'beho Commercial Realty',
      rating: 4.9,
    },
    amenities: [
      'Fiber Optic Redundancy',
      '24/7 Concierge Lobby',
      'Underground Multi-level Parking',
      'Central Fire Suppression System',
      'High Rental Yield (11% p.a.)',
      'Cafeteria & Conference Facility',
    ],
  },
  {
    id: 'prop-4',
    title: 'Residential Land',
    category: 'Land',
    type: 'For Sale',
    location: 'Entebbe Road, Kampala',
    address: 'Akright City Corridor, Entebbe Express Link',
    price: 'UGX 450,000,000',
    priceRaw: 450000000,
    acres: '1 Acre',
    rating: 4.6,
    reviewsCount: 16,
    image: '/assets/realestate/cat_land.jpg',
    featured: true,
    tag: 'For Sale',
    description:
      'Gently sloping freehold titled residential plot nestled in an upscale gated estate. Connected to tarmac access, three-phase national grid power, and municipal piped water supply.',
    agent: {
      name: 'Moses Bwambale',
      phone: '+256 788 661 245',
      verified: true,
      agency: 'Lakeview Land Consultants',
      rating: 4.7,
    },
    amenities: [
      'Freehold Land Title Ready',
      'Graded Murram & Paved Access',
      'Water & Electricity on Site',
      'Surveyed & Beacons In Place',
      'Panoramic Valley Views',
      'Ready for Immediate Construction',
    ],
  },
  {
    id: 'prop-5',
    title: 'Furnished 1 Bedroom',
    category: 'Rentals',
    type: 'For Rent',
    location: 'Kololo, Kampala',
    address: 'Heights Penthouse Wing, Prince Charles Dr',
    price: 'UGX 1,800,000 / Month',
    priceRaw: 1800000,
    beds: 1,
    baths: 1,
    sqft: '800 Sq.Ft',
    rating: 4.5,
    reviewsCount: 12,
    image: '/assets/realestate/cat_shortstay.jpg',
    featured: true,
    tag: 'For Rent',
    description:
      'Fully serviced luxury waterfront suite curated for diplomats, business executives, and discerning tourists. Includes daily housekeeping, Netflix, king-size bed, and designer balcony.',
    agent: {
      name: 'Sarah Namutebi',
      phone: '+256 704 551 229',
      verified: true,
      agency: 'beho Luxury Stays',
      rating: 4.8,
    },
    amenities: [
      'Fully Furnished & Serviced',
      'Daily Housekeeping Included',
      'Unlimited High-Speed WiFi',
      'Full Kitchenette with Oven',
      'Lake View Sundeck Balcony',
      'Airport Shuttle Service Available',
    ],
  },
  {
    id: 'prop-6',
    title: 'Modern House – Munyonyo',
    category: 'Houses',
    type: 'For Sale',
    location: 'Munyonyo, Kampala',
    address: 'Gaba-Munyonyo Close, Near Commonwealth Resort',
    price: 'UGX 1,950,000,000',
    priceRaw: 1950000000,
    beds: 4,
    baths: 4,
    sqft: '2,000 Sq.Ft',
    rating: 4.8,
    reviewsCount: 20,
    image: '/assets/realestate/prop_munyonyo.jpg',
    featured: true,
    tag: 'For Sale',
    description:
      'Striking contemporary family residence minutes from Lake Victoria. Double-height living room ceilings, bespoke hardwood carpentry, swimming pool, and landscaped tropical gardens.',
    agent: {
      name: 'David Kasirye',
      phone: '+256 701 445 890',
      verified: true,
      agency: 'beho Prime Estates',
      rating: 4.9,
    },
    amenities: [
      'Private Swimming Pool',
      'Modern Architectural Finish',
      'Double Volume Living Space',
      'Automated Sliding Gate',
      'Solar Water Heating',
      'Close Proximity to Lake Victoria',
    ],
  },
];
