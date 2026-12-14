import { getUserVehicles } from './userListingsStore';

export interface KeyMetric {
  label: string;
  value: string;
  sub?: string;
}

export interface SpecBadge {
  label: string;
  value: string;
  iconType: 'engine' | 'drivetrain' | 'transmission' | 'seats';
}

export interface KeyFeature {
  title: string;
  description: string;
  icon: string;
}

export interface VehicleColor {
  name: string;
  hex: string;
}

export interface SellerInfo {
  name: string;
  verified: boolean;
  tier: string;
  rating: number;
  reviewsCount: number;
  distance: string;
  location: string;
  phone: string;
  responseTime: string;
}

export interface VehicleReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface Vehicle {
  id: string;
  slug: string;
  title: string;
  brand: string;
  model: string;
  category: string;
  badge: 'Luxury' | 'Popular' | 'Best Seller' | 'New' | 'Featured';
  badgeColor: 'gold' | 'green' | 'yellow' | 'cyan';
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  price: string;
  priceRaw: number;
  isNegotiable: boolean;
  image: string;
  fullCardImage: string;
  isFreeDelivery: boolean;
  isVerifiedSeller: boolean;
  year?: string;
  trim?: string;
  fuel?: string;
  transmission?: string;
  mileage?: string;
  drivetrain?: string;
  seats?: string;
  description: string;
  overviewHeadline: string;
  overviewText: string;
  keyMetrics: {
    engineCapacity: string;
    maxPower: string;
    torque: string;
    acceleration: string;
  };
  specBadges: SpecBadge[];
  keyFeatures: KeyFeature[];
  specifications: Record<string, Record<string, string>>;
  gallery: string[];
  interiorExteriorViews: {
    interior: string;
    seat: string;
    rear: string;
    dashboard: string;
  };
  colors: VehicleColor[];
  seller: SellerInfo;
  aiPrompts: string[];
  aiAnswers: Record<string, string>;
  relatedVehicleIds: string[];
  reviews: VehicleReview[];
}

export const VEHICLES: Vehicle[] = [
  {
    id: 'veh-3',
    slug: 'toyota-land-cruiser-300',
    title: 'Toyota Land Cruiser 300',
    brand: 'Toyota',
    model: 'Land Cruiser 300',
    category: 'SUVs',
    badge: 'Featured',
    badgeColor: 'gold',
    rating: 4.8,
    reviewsCount: 124,
    inStock: true,
    price: 'UGX 450,000,000',
    priceRaw: 450000000,
    isNegotiable: true,
    image: '/assets/automotive/detail/stage_center_lc300.jpg',
    fullCardImage: '/assets/automotive/detail/stage_center_lc300.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2024',
    trim: 'V6 3.5L Twin Turbo | Premium',
    fuel: '3.5L V6 Twin-Turbo Petrol',
    transmission: '10-Speed Automatic',
    mileage: '0 km (Brand New)',
    drivetrain: '4WD All-Wheel Drive',
    seats: '7 Seats Leather Interior',
    description:
      'The Toyota Land Cruiser 300 combines luxury, power and unmatched reliability. Perfect for both city and off-road adventures.',
    overviewHeadline: 'Luxury Meets Power',
    overviewText:
      'The Toyota Land Cruiser 300 is built for those who demand more. With a powerful 3.5L twin-turbo engine, advanced safety systems and a luxurious interior, it delivers an unmatched driving experience on every terrain.',
    keyMetrics: {
      engineCapacity: '3.5L',
      maxPower: '409 HP',
      torque: '700 Nm',
      acceleration: '8.1s',
    },
    specBadges: [
      { label: 'Twin Turbo', value: '3.5L V6', iconType: 'engine' },
      { label: 'All Wheel Drive', value: '4WD', iconType: 'drivetrain' },
      { label: 'Automatic', value: '10-Speed', iconType: 'transmission' },
      { label: 'Leather Interior', value: '7 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Advanced Safety Sense',
        description: 'Pre-collision, lane departure, adaptive cruise',
        icon: 'shield',
      },
      {
        title: 'Premium Leather Interior',
        description: 'Heated & ventilated seats with memory setting',
        icon: 'seat',
      },
      {
        title: 'Multi-Terrain Select',
        description: 'Sand, Mud, Rock, Dirt & Normal modes',
        icon: 'compass',
      },
      {
        title: '12.3" Touchscreen Display',
        description: 'Apple CarPlay & Android Auto with HUD',
        icon: 'monitor',
      },
      {
        title: 'Panoramic Sunroof',
        description: 'More light, more freedom for all rows',
        icon: 'sun',
      },
      {
        title: 'Premium JBL Audio',
        description: '14 speakers, immersive acoustic sound',
        icon: 'volume',
      },
    ],
    specifications: {
      'Engine & Performance': {
        'Engine Type': '3.5L V6 Twin-Turbo DOHC 24-Valve Petrol',
        Displacement: '3,445 cc',
        'Max Power': '409 HP @ 5,200 rpm',
        'Max Torque': '700 Nm @ 2,000–3,600 rpm',
        Acceleration: '0 - 100 km/h in 8.1 seconds',
        'Top Speed': '210 km/h (electronically limited)',
        'Fuel Tank Capacity': '80 Litres Main + 30 Litres Sub-tank',
      },
      'Transmission & Drivetrain': {
        Transmission: 'Direct Shift 10-Speed Electronically Controlled Automatic',
        'Drive Type': 'Full-Time 4WD with Torsen Limited-Slip Differential',
        'Low Range': 'Electronic Transfer Case with 4L / 4H modes',
        Suspension: 'Adaptive Variable Suspension (AVS) with E-KDSS',
      },
      'Dimensions & Weight': {
        'Overall Length': '4,985 mm',
        'Overall Width': '1,980 mm',
        'Overall Height': '1,945 mm',
        Wheelbase: '2,850 mm',
        'Ground Clearance': '235 mm',
        'Curb Weight': '2,630 kg',
        'Towing Capacity': '3,500 kg braked',
      },
      'Comfort & Technology': {
        'Seating Capacity': '7 Passengers with 3-Row Power-folding',
        Infotainment: '12.3-inch Multimedia Screen with Navigation',
        Sound: 'JBL 14-Speaker Premium Synthesis System',
        Climate: '4-Zone Independent Automatic Climate Control',
        Convenience: 'Wireless Qi Charging, Cool Box in Console',
      },
    },
    gallery: [
      '/assets/automotive/detail/stage_center_lc300.jpg',
      '/assets/automotive/detail/angle_side.jpg',
      '/assets/automotive/detail/angle_front.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/seat_view.jpg',
      '/assets/automotive/detail/rear_view.jpg',
      '/assets/automotive/detail/dashboard_view.jpg',
      '/assets/automotive/detail/angle_wheel.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/detail/rear_view.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Prestige White Pearl', hex: '#f0f3f6' },
      { name: 'Attitude Black Metallic', hex: '#111215' },
      { name: 'Silver Metallic', hex: '#a8adb4' },
      { name: 'Dark Red Mica Metallic', hex: '#631015' },
      { name: 'Avant-Garde Bronze', hex: '#5e5143' },
    ],
    seller: {
      name: 'Kijani Motors Ltd',
      verified: true,
      tier: 'Premium Seller',
      rating: 4.7,
      reviewsCount: 320,
      distance: '2.4 km from you',
      location: 'Lugogo Bypass, Kampala, Uganda',
      phone: '+256 700 892 400',
      responseTime: 'Under 15 minutes',
    },
    aiPrompts: [
      'What are the fuel consumption rates?',
      'Compare with Prado',
      'Can I get a lower price?',
      'Show me financing options',
    ],
    aiAnswers: {
      'What are the fuel consumption rates?':
        'The Toyota Land Cruiser 300 3.5L Twin-Turbo averages 11.2 L/100 km on highways and 14.8 L/100 km in Kampala urban traffic. With its dual 80L + 30L fuel capacity, you achieve a total cruising range exceeding 850 km.',
      'Compare with Prado':
        'Compared to the Land Cruiser Prado (2.8L Diesel, 201 HP), the LC300 offers more than double the horsepower (409 HP vs 201 HP), 700 Nm torque, 10-speed transmission, heavier frame rigidity (TNGA-F), and superior interior noise isolation.',
      'Can I get a lower price?':
        'The listed price is UGX 450,000,000 (negotiable). Kijani Motors Ltd accepts verified cash offers with 3-5% room for negotiation, trade-in valuations, or duty-paid bonded warehouse releases.',
      'Show me financing options':
        'Financing is available via Stanbic and Centenary Bank on beho: 30% down payment (UGX 135,000,000), monthly installments starting from UGX 9,800,000 over 48 months with integrated warranty.',
    },
    relatedVehicleIds: ['veh-1', 'veh-6', 'veh-2', 'veh-5'],
    reviews: [
      {
        id: 'rev-1',
        author: 'Ronald Katende',
        rating: 5,
        date: '2 weeks ago',
        comment:
          'Absolute masterpiece. Delivered directly to Nakasero within 24 hours of inspection. The 10-speed transmission is silky smooth and the twin-turbo acceleration is breathtaking.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-2',
        author: 'Grace Akello',
        rating: 5,
        date: '1 month ago',
        comment:
          'Kijani Motors verified all URA customs documents and logbook transfer seamlessly. Best luxury SUV for both corporate presence in Kampala and safari excursions to Murchison.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-3',
        author: 'David Mukasa',
        rating: 4.5,
        date: '2 months ago',
        comment:
          'The interior finish in semi-aniline leather is world-class. Quiet cabin even at 140 km/h on the Entebbe Expressway.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'veh-1',
    slug: 'rolls-royce-cullinan-2024',
    title: 'Rolls-Royce Cullinan 2024',
    brand: 'Rolls-Royce',
    model: 'Cullinan',
    category: 'Luxury Cars',
    badge: 'Luxury',
    badgeColor: 'gold',
    rating: 4.9,
    reviewsCount: 23,
    inStock: true,
    price: 'UGX 1,200,000,000',
    priceRaw: 1200000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_1_rolls.jpg',
    fullCardImage: '/assets/automotive/full_card_1_rolls.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2024',
    trim: '6.75L Twin-Turbo V12 Black Badge | Bespoke',
    fuel: '6.75L Twin-Turbo V12',
    transmission: '8-Speed Satellite-Aided Automatic',
    mileage: '0 km (Brand New)',
    drivetrain: 'AWD All-Wheel Drive & 4-Wheel Steering',
    seats: '4 Individual Chauffeur Seats',
    description:
      'The pinnacle of effortless luxury and supreme presence. Handcrafted Goodwood interior with Starlight headliner and acoustic sanctuary glass.',
    overviewHeadline: 'The Pinnacle of Pure Luxury',
    overviewText:
      'Uncompromising luxury meets supreme all-terrain capability. Powered by Rolls-Royce’s revered 6.75-litre twin-turbocharged V12, the Cullinan glides over every road surface with the legendary "Magic Carpet Ride".',
    keyMetrics: {
      engineCapacity: '6.75L',
      maxPower: '592 HP',
      torque: '900 Nm',
      acceleration: '4.9s',
    },
    specBadges: [
      { label: 'Twin Turbo', value: '6.75L V12', iconType: 'engine' },
      { label: 'All Wheel Drive', value: 'AWD', iconType: 'drivetrain' },
      { label: 'Satellite Aided', value: '8-Speed', iconType: 'transmission' },
      { label: 'Bespoke Chauffeur', value: '4 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Magic Carpet Ride Suspension',
        description: 'Stereoscopic camera scan adjusts air damping in real-time',
        icon: 'compass',
      },
      {
        title: 'Shooting Star Headliner',
        description: '1,344 fiber-optic lights woven into black leather',
        icon: 'sun',
      },
      {
        title: 'Bespoke Audio System',
        description: '18-channel studio amplifier with 1300W acoustic resonance',
        icon: 'volume',
      },
      {
        title: 'Viewing Suite Tailgate',
        description: 'Deployable leather seats and cocktail table at rear',
        icon: 'seat',
      },
    ],
    specifications: {
      'Engine & Performance': {
        Engine: '6.75L Twin-Turbocharged 48-Valve V12',
        Power: '592 HP @ 5,000 rpm',
        Torque: '900 Nm @ 1,600 rpm',
        Acceleration: '0 - 100 km/h in 4.9 seconds',
        'Top Speed': '250 km/h (limited)',
      },
      Chassis: {
        Suspension: 'Self-levelling high-capacity air suspension',
        Steering: 'Four-wheel steering with active rear-wheel vectoring',
        Brakes: 'Carbon ceramic composite ventilated discs',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_1_rolls.jpg',
      '/assets/automotive/hero_rolls_royce_clean.jpg',
      '/assets/automotive/rolls_royce.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/seat_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_1_rolls.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Diamond Black', hex: '#0e0f12' },
      { name: 'Arctic White', hex: '#f7f7f7' },
      { name: 'Dark Emerald', hex: '#0c281e' },
      { name: 'Belladonna Purple', hex: '#2c1833' },
    ],
    seller: {
      name: 'Victoria Prime Supercars',
      verified: true,
      tier: 'Luxury Ambassador',
      rating: 4.9,
      reviewsCount: 88,
      distance: '1.8 km from you',
      location: 'Kololo Terrace, Kampala',
      phone: '+256 701 555 777',
      responseTime: 'Under 5 minutes',
    },
    aiPrompts: [
      'What are the bespoke interior options?',
      'Tell me about duty and registration',
      'Can I request private inspection in Kololo?',
      'Does it include diplomatic escort?',
    ],
    aiAnswers: {
      'What are the bespoke interior options?':
        'Includes Mandarin orange interior leather with contrast navy piping, open-pore Calamander Light wood veneer, and starlight shooting-star ceiling.',
      'Tell me about duty and registration':
        'Listed fully duty-paid with brand-new personalized luxury UBH registration plate and VIP concierge delivery.',
      'Can I request private inspection in Kololo?':
        'Yes, private viewing can be arranged with 2 hours notice at Victoria Prime Showroom in Kololo with dedicated security.',
      'Does it include diplomatic escort?':
        'beho VIP provides complimentary bonded flatbed delivery anywhere in Uganda with optional diplomatic escort documentation.',
    },
    relatedVehicleIds: ['veh-3', 'veh-6', 'veh-4'],
    reviews: [
      {
        id: 'rev-r1',
        author: 'Hon. Patrick T.',
        rating: 5,
        date: '3 weeks ago',
        comment: 'Unrivaled prestige. The quietest vehicle in East Africa.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'veh-2',
    slug: 'mercedes-benz-gle-350',
    title: 'Mercedes-Benz GLE 350',
    brand: 'Mercedes-Benz',
    model: 'GLE 350',
    category: 'SUVs',
    badge: 'Popular',
    badgeColor: 'green',
    rating: 4.7,
    reviewsCount: 56,
    inStock: true,
    price: 'UGX 420,000,000',
    priceRaw: 420000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_2_mercedes.jpg',
    fullCardImage: '/assets/automotive/full_card_2_mercedes.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2023',
    trim: '2.0L Turbo Hybrid 4MATIC | AMG Line',
    fuel: '2.0L Turbo Hybrid',
    transmission: '9G-Tronic AWD',
    mileage: '12,400 km',
    drivetrain: '4MATIC All-Wheel Drive',
    seats: '5 Seats Artico Leather',
    description:
      'Executive sophistication, cutting-edge MBUX augmented navigation, and confident all-weather performance.',
    overviewHeadline: 'Executive Presence & Digital Intelligence',
    overviewText:
      'The Mercedes-Benz GLE 350 AMG Line balances commanding SUV road stance with intelligent mild-hybrid efficiency and digital Cockpit dual screens.',
    keyMetrics: {
      engineCapacity: '2.0L',
      maxPower: '255 HP',
      torque: '400 Nm',
      acceleration: '7.1s',
    },
    specBadges: [
      { label: 'Mild-Hybrid', value: '2.0L Turbo', iconType: 'engine' },
      { label: '4MATIC', value: 'AWD', iconType: 'drivetrain' },
      { label: 'Automatic', value: '9G-Tronic', iconType: 'transmission' },
      { label: 'Artico Nappa', value: '5 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'MBUX Augmented Reality Navigation',
        description: 'Superimposes live video street directions on HUD',
        icon: 'monitor',
      },
      {
        title: 'Burmester Surround Sound',
        description: '13 high-performance speakers with 590W output',
        icon: 'volume',
      },
      {
        title: 'AIRMATIC Air Suspension',
        description: 'Adaptive damping with individual wheel ride-height control',
        icon: 'compass',
      },
    ],
    specifications: {
      Powertrain: {
        Engine: '2.0L Turbocharged Inline-4 with 48V Mild-Hybrid EQ Boost',
        Output: '255 HP @ 5,800 rpm',
        Torque: '400 Nm @ 1,800–4,000 rpm',
        Transmission: '9G-TRONIC 9-speed automatic',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_2_mercedes.jpg',
      '/assets/automotive/mercedes_gle.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/dashboard_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_2_mercedes.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Obsidian Black', hex: '#141416' },
      { name: 'Polar White', hex: '#ffffff' },
      { name: 'Selenite Grey', hex: '#636569' },
      { name: 'Brilliant Blue', hex: '#1c3e72' },
    ],
    seller: {
      name: 'Crown Star Automotive',
      verified: true,
      tier: 'Verified Dealership',
      rating: 4.8,
      reviewsCount: 154,
      distance: '3.1 km from you',
      location: 'Jinja Road, Kampala',
      phone: '+256 702 334 888',
      responseTime: 'Under 10 minutes',
    },
    aiPrompts: [
      'What are the fuel figures in town?',
      'How does the 4MATIC handle mud?',
      'Is scheduled service included?',
    ],
    aiAnswers: {
      'What are the fuel figures in town?':
        'Thanks to EQ Boost 48V hybrid regeneration, town consumption sits at 9.4 L/100 km and highway at 7.8 L/100 km.',
      'How does the 4MATIC handle mud?':
        '4MATIC automatically shifts torque between front and rear axles with off-road drive modes, easily managing rainy season trails.',
      'Is scheduled service included?':
        'Yes, includes 1-year free service at Crown Star Service Center in Kampala.',
    },
    relatedVehicleIds: ['veh-3', 'veh-6', 'veh-8'],
    reviews: [],
  },
  {
    id: 'veh-4',
    slug: 'porsche-911-carrera',
    title: 'Porsche 911 Carrera',
    brand: 'Porsche',
    model: '911 Carrera',
    category: 'Sports Cars',
    badge: 'New',
    badgeColor: 'cyan',
    rating: 4.8,
    reviewsCount: 47,
    inStock: true,
    price: 'UGX 750,000,000',
    priceRaw: 750000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_4_porsche.jpg',
    fullCardImage: '/assets/automotive/full_card_4_porsche.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2024',
    trim: '3.0L Twin-Turbo Boxer 6 | PDK',
    fuel: '3.0L Twin-Turbo Boxer 6',
    transmission: '8-Speed Porsche Doppelkupplung (PDK)',
    mileage: '1,500 km',
    drivetrain: 'Rear-Wheel Drive with Sport Chrono',
    seats: '2+2 Sports Seats Plus',
    description:
      'The benchmark sports car of the modern era. Incredible precision, rear-engine balance, and immediate boxer throttle response.',
    overviewHeadline: 'Timeless Precision & Pure Adrenaline',
    overviewText:
      'Instantly recognizable silhouette paired with modern aero dynamics and the legendary twin-turbo flat-six engine. Fitted with Sport Chrono package with launch control.',
    keyMetrics: {
      engineCapacity: '3.0L',
      maxPower: '385 HP',
      torque: '450 Nm',
      acceleration: '4.0s',
    },
    specBadges: [
      { label: 'Twin Turbo', value: '3.0L Boxer', iconType: 'engine' },
      { label: 'Rear Drive', value: 'RWD', iconType: 'drivetrain' },
      { label: 'Dual Clutch', value: '8-Speed PDK', iconType: 'transmission' },
      { label: 'Sport Plus', value: '2+2 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Sport Chrono Package',
        description: 'Mode switch on steering wheel and analog dash clock',
        icon: 'compass',
      },
      {
        title: 'Porsche Active Suspension (PASM)',
        description: 'Electronic damping system with 10mm lowered ride height',
        icon: 'shield',
      },
      {
        title: 'Sport Exhaust System',
        description: 'Dual silver stainless-steel tailpipes with active valves',
        icon: 'volume',
      },
    ],
    specifications: {
      Engine: {
        Type: 'Twin-Turbocharged Boxer 6 (Flat-6)',
        Power: '385 HP @ 6,500 rpm',
        Torque: '450 Nm @ 1,950–5,000 rpm',
        '0-100 km/h': '4.0s (with Sport Chrono)',
        'Top Speed': '293 km/h',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_4_porsche.jpg',
      '/assets/automotive/porsche_911.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/dashboard_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_4_porsche.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Guards Red', hex: '#d91d24' },
      { name: 'Carrara White Metallic', hex: '#f4f5f7' },
      { name: 'Jet Black Metallic', hex: '#111214' },
      { name: 'Racing Yellow', hex: '#f0c812' },
    ],
    seller: {
      name: 'Victoria Prime Supercars',
      verified: true,
      tier: 'Luxury Ambassador',
      rating: 4.9,
      reviewsCount: 88,
      distance: '1.8 km from you',
      location: 'Kololo Terrace, Kampala',
      phone: '+256 701 555 777',
      responseTime: 'Under 5 minutes',
    },
    aiPrompts: [
      'Can it clear Kampala speed bumps?',
      'Is front axle lift installed?',
      'How does PDK transmission work?',
    ],
    aiAnswers: {
      'Can it clear Kampala speed bumps?':
        'This model is equipped with the optional Hydraulic Front Axle Lift system, raising the front nose by 40mm at the push of a button to glide over bumps.',
      'Is front axle lift installed?':
        'Yes! Factory fitted with GPS-memory front axle lift that automatically raises at known bump locations.',
      'How does PDK transmission work?':
        'Dual-clutch PDK shifts gears in milliseconds without interrupting torque flow, providing lightning acceleration or smooth cruising.',
    },
    relatedVehicleIds: ['veh-1', 'veh-7', 'veh-6'],
    reviews: [],
  },
  {
    id: 'veh-5',
    slug: 'toyota-hilux-double-cabin',
    title: 'Toyota Hilux Double Cabin',
    brand: 'Toyota',
    model: 'Hilux Double Cabin',
    category: 'Pickup Trucks',
    badge: 'Popular',
    badgeColor: 'green',
    rating: 4.6,
    reviewsCount: 89,
    inStock: true,
    price: 'UGX 210,000,000',
    priceRaw: 210000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_5_hilux.jpg',
    fullCardImage: '/assets/automotive/full_card_5_hilux.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2023',
    trim: '2.8L D-4D Turbo Diesel 4WD | Adventure',
    fuel: '2.8L D-4D Turbo Diesel',
    transmission: 'Automatic 4WD',
    mileage: '18,500 km',
    drivetrain: 'Selectable 4WD with Rear Diff Lock',
    seats: '5 Seats Heavy-Duty Leather',
    description:
      'Legendary durability with modern refinement. The undisputed king of African terrain, construction logistics, and family adventures.',
    overviewHeadline: 'Unbreakable Strength & Versatility',
    overviewText:
      'Equipped with Toyota’s proven 2.8L turbo-diesel putting out 500 Nm torque. Ready for heavy payload, upcountry roads, and rough terrains.',
    keyMetrics: {
      engineCapacity: '2.8L',
      maxPower: '201 HP',
      torque: '500 Nm',
      acceleration: '10.0s',
    },
    specBadges: [
      { label: 'D-4D Turbo', value: '2.8L Diesel', iconType: 'engine' },
      { label: 'Selectable 4WD', value: '4x4', iconType: 'drivetrain' },
      { label: 'Heavy Duty', value: '6-Speed Auto', iconType: 'transmission' },
      { label: 'Double Cabin', value: '5 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Heavy Duty Rear Diff Lock',
        description: 'Guarantees traction across mud and steep inclines',
        icon: 'compass',
      },
      {
        title: '1-Tonne Payload Bed',
        description: 'Rhino-lined bed liner with integrated tie-down points',
        icon: 'shield',
      },
    ],
    specifications: {
      Engine: {
        Displacement: '2,755 cc 4-Cylinder Turbocharged',
        Power: '201 HP @ 3,400 rpm',
        Torque: '500 Nm @ 1,600–2,800 rpm',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_5_hilux.jpg',
      '/assets/automotive/toyota_hilux.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/seat_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_5_hilux.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Super White', hex: '#fbfbfb' },
      { name: 'Attitude Black', hex: '#111214' },
      { name: 'Oxide Bronze', hex: '#585145' },
    ],
    seller: {
      name: 'Kijani Motors Ltd',
      verified: true,
      tier: 'Premium Seller',
      rating: 4.7,
      reviewsCount: 320,
      distance: '2.4 km from you',
      location: 'Lugogo Bypass, Kampala',
      phone: '+256 700 892 400',
      responseTime: 'Under 15 minutes',
    },
    aiPrompts: [
      'What is the payload and towing capacity?',
      'Can it run on local diesel without issue?',
      'Is canopy installation available?',
    ],
    aiAnswers: {
      'What is the payload and towing capacity?':
        'Rated for 1,000 kg payload bed capacity and 3,500 kg braked towing capacity.',
      'Can it run on local diesel without issue?':
        'Yes, calibrated with dual fuel-water separator filters specifically optimized for East African diesel grades.',
      'Is canopy installation available?':
        'Yes, Kijani Motors provides aluminum or fiberglass canopy fitment upon request.',
    },
    relatedVehicleIds: ['veh-3', 'veh-9', 'veh-10'],
    reviews: [],
  },
  {
    id: 'veh-6',
    slug: 'range-rover-sport-2024',
    title: 'Range Rover Sport 2024',
    brand: 'Land Rover',
    model: 'Range Rover Sport',
    category: 'SUVs',
    badge: 'Luxury',
    badgeColor: 'gold',
    rating: 4.7,
    reviewsCount: 41,
    inStock: true,
    price: 'UGX 600,000,000',
    priceRaw: 600000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_6_range.jpg',
    fullCardImage: '/assets/automotive/full_card_6_range.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2024',
    trim: '3.0L Mild-Hybrid Turbo I6 | Dynamic SE',
    fuel: '3.0L Mild-Hybrid Turbo I6',
    transmission: '8-Speed Automatic AWD',
    mileage: '4,200 km',
    drivetrain: 'Intelligent All-Wheel Drive with Terrain Response 2',
    seats: '5 Seats Semi-Aniline Windsor Leather',
    description:
      'Visceral, dramatic, and uncompromising. Contemporary minimalism matched with peerless all-terrain mastery and Meridian 3D sound.',
    overviewHeadline: 'Sporting Luxury & Redefined Capability',
    overviewText:
      'Dynamic air suspension with switchable volume air springs delivers sublime poise on corners and serene ride comfort over rough Ugandan roads.',
    keyMetrics: {
      engineCapacity: '3.0L',
      maxPower: '395 HP',
      torque: '550 Nm',
      acceleration: '5.7s',
    },
    specBadges: [
      { label: 'Ingenium Turbo', value: '3.0L MHEV', iconType: 'engine' },
      { label: 'Terrain Response 2', value: 'iAWD', iconType: 'drivetrain' },
      { label: 'Automatic', value: '8-Speed ZF', iconType: 'transmission' },
      { label: 'Windsor Leather', value: '5 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Terrain Response 2',
        description: 'Auto-adapts engine and gearbox mapping to mud, grass, gravel',
        icon: 'compass',
      },
      {
        title: 'Meridian 3D Sound System',
        description: '19 speakers including headrest speakers with noise cancellation',
        icon: 'volume',
      },
    ],
    specifications: {
      Engine: {
        Type: '3.0L Turbocharged Mild-Hybrid Inline-6',
        Power: '395 HP @ 5,500 rpm',
        Torque: '550 Nm @ 2,000–5,000 rpm',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_6_range.jpg',
      '/assets/automotive/range_rover.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/seat_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_6_range.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Santorini Black', hex: '#111213' },
      { name: 'Fuji White', hex: '#f7f8fa' },
      { name: 'Firenze Red', hex: '#771317' },
      { name: 'Eiger Grey', hex: '#5b5e63' },
    ],
    seller: {
      name: 'Victoria Prime Supercars',
      verified: true,
      tier: 'Luxury Ambassador',
      rating: 4.9,
      reviewsCount: 88,
      distance: '1.8 km from you',
      location: 'Kololo Terrace, Kampala',
      phone: '+256 701 555 777',
      responseTime: 'Under 5 minutes',
    },
    aiPrompts: [
      'Compare Range Rover Sport vs LC300',
      'What wading depth can it handle?',
      'How does air suspension work in sports mode?',
    ],
    aiAnswers: {
      'Compare Range Rover Sport vs LC300':
        'Range Rover Sport offers more agile cornering and faster acceleration (5.7s vs 8.1s), while the LC300 offers 7 seats and maximum long-term remote bush durability.',
      'What wading depth can it handle?':
        'Wading depth is up to 900 mm with ultrasonic water sensors displaying water height on the touchscreen.',
      'How does air suspension work in sports mode?':
        'Lowers chassis by 20mm and stiffens damper rates to eliminate body roll in fast transitions.',
    },
    relatedVehicleIds: ['veh-3', 'veh-1', 'veh-2'],
    reviews: [],
  },
  {
    id: 'veh-7',
    slug: 'bmw-330i',
    title: 'BMW 330i',
    brand: 'BMW',
    model: '330i',
    category: 'Sedans',
    badge: 'Popular',
    badgeColor: 'yellow',
    rating: 4.5,
    reviewsCount: 32,
    inStock: true,
    price: 'UGX 320,000,000',
    priceRaw: 320000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_7_bmw.jpg',
    fullCardImage: '/assets/automotive/full_card_7_bmw.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2023',
    trim: '2.0L TwinPower Turbo | M Sport',
    fuel: '2.0L TwinPower Turbo',
    transmission: '8-Speed Sport Steptronic',
    mileage: '14,800 km',
    drivetrain: 'Rear-Wheel Drive (50:50 weight balance)',
    seats: '5 Seats Vernasca Leather',
    description:
      'The ultimate sports sedan. Razor-sharp handling, perfect 50:50 weight distribution, and curved digital display cockpit.',
    overviewHeadline: 'The Ultimate Driving Machine',
    overviewText:
      'Equipped with M Sport suspension, aerodynamic kit, variable sport steering, and BMW Live Cockpit Professional with iDrive 8.',
    keyMetrics: {
      engineCapacity: '2.0L',
      maxPower: '255 HP',
      torque: '400 Nm',
      acceleration: '5.6s',
    },
    specBadges: [
      { label: 'TwinPower', value: '2.0L Turbo', iconType: 'engine' },
      { label: 'Sports RWD', value: '50:50 Dist', iconType: 'drivetrain' },
      { label: 'Steptronic', value: '8-Speed', iconType: 'transmission' },
      { label: 'M Sport Interior', value: '5 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'BMW Curved Display',
        description: '12.3" instrument cluster seamlessly merged with 14.9" center display',
        icon: 'monitor',
      },
      {
        title: 'M Sport Brakes & Suspension',
        description: 'Blue painted calipers and stiffer anti-roll stabilization',
        icon: 'shield',
      },
    ],
    specifications: {
      Engine: {
        Type: '2.0L 4-Cylinder BMW TwinPower Turbo Petrol',
        Power: '255 HP @ 5,000–6,500 rpm',
        Torque: '400 Nm @ 1,550–4,400 rpm',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_7_bmw.jpg',
      '/assets/automotive/bmw_330i.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/dashboard_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_7_bmw.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Portimao Blue', hex: '#1e488f' },
      { name: 'Alpine White', hex: '#ffffff' },
      { name: 'Black Sapphire', hex: '#121316' },
    ],
    seller: {
      name: 'Crown Star Automotive',
      verified: true,
      tier: 'Verified Dealership',
      rating: 4.8,
      reviewsCount: 154,
      distance: '3.1 km from you',
      location: 'Jinja Road, Kampala',
      phone: '+256 702 334 888',
      responseTime: 'Under 10 minutes',
    },
    aiPrompts: [
      'What is the fuel economy on highway?',
      'Does it have wireless Apple CarPlay?',
    ],
    aiAnswers: {
      'What is the fuel economy on highway?':
        'Highways average 6.4 L/100 km, making it one of the most efficient executive sedans.',
      'Does it have wireless Apple CarPlay?':
        'Yes, full wireless Apple CarPlay and Android Auto with screen mirroring.',
    },
    relatedVehicleIds: ['veh-4', 'veh-2', 'veh-8'],
    reviews: [],
  },
  {
    id: 'veh-8',
    slug: 'audi-q7',
    title: 'Audi Q7 55 TFSI',
    brand: 'Audi',
    model: 'Q7',
    category: 'SUVs',
    badge: 'New',
    badgeColor: 'cyan',
    rating: 4.6,
    reviewsCount: 28,
    inStock: true,
    price: 'UGX 450,000,000',
    priceRaw: 450000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_8_audi.jpg',
    fullCardImage: '/assets/automotive/full_card_8_audi.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2023',
    trim: '3.0L TFSI Quattro | S-Line 7-Seater',
    fuel: '3.0L TFSI Quattro',
    transmission: 'Tiptronic 8-Speed',
    mileage: '8,900 km',
    drivetrain: 'Quattro Permanent All-Wheel Drive',
    seats: '7 Seats Valcona Leather',
    description:
      'Spacious 7-seater luxury SUV with permanent Quattro all-wheel drive, dual touchscreen MMI touch response, and Matrix LED lighting.',
    overviewHeadline: 'Intelligent Space & Quattro Traction',
    overviewText:
      'Seamless blend of technology and comfort. Features Audi virtual cockpit, acoustic double glazing, and power folding third row.',
    keyMetrics: {
      engineCapacity: '3.0L',
      maxPower: '335 HP',
      torque: '500 Nm',
      acceleration: '5.9s',
    },
    specBadges: [
      { label: 'TFSI V6 Turbo', value: '3.0L', iconType: 'engine' },
      { label: 'Quattro', value: 'AWD', iconType: 'drivetrain' },
      { label: 'Tiptronic', value: '8-Speed', iconType: 'transmission' },
      { label: 'Valcona Leather', value: '7 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Audi Virtual Cockpit Plus',
        description: '12.3-inch HD digital display with classic and dynamic views',
        icon: 'monitor',
      },
      {
        title: 'Matrix LED Headlights',
        description: 'Adapts illumination pattern to avoid blinding oncoming traffic',
        icon: 'sun',
      },
    ],
    specifications: {
      Engine: {
        Type: '3.0L Turbocharged V6 with 48V Mild-Hybrid',
        Power: '335 HP @ 5,200 rpm',
        Torque: '500 Nm @ 1,370–4,500 rpm',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_8_audi.jpg',
      '/assets/automotive/audi_q7.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/seat_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_8_audi.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Matador Red Metallic', hex: '#6d181f' },
      { name: 'Glacier White', hex: '#f7f8f9' },
      { name: 'Mythos Black', hex: '#111214' },
    ],
    seller: {
      name: 'Crown Star Automotive',
      verified: true,
      tier: 'Verified Dealership',
      rating: 4.8,
      reviewsCount: 154,
      distance: '3.1 km from you',
      location: 'Jinja Road, Kampala',
      phone: '+256 702 334 888',
      responseTime: 'Under 10 minutes',
    },
    aiPrompts: ['Compare Audi Q7 vs Land Cruiser 300', 'How comfortable is the 3rd row?'],
    aiAnswers: {
      'Compare Audi Q7 vs Land Cruiser 300':
        'The Q7 drives closer to a sports car with faster 0-100 (5.9s vs 8.1s), while the LC300 provides higher ground clearance and rugged heavy-duty ladder-frame chassis.',
      'How comfortable is the 3rd row?':
        'Comfortable for passengers up to 1.65m height or teenagers, equipped with power folding buttons from the boot.',
    },
    relatedVehicleIds: ['veh-3', 'veh-2', 'veh-6'],
    reviews: [],
  },
  {
    id: 'veh-9',
    slug: 'jeep-wrangler-rubicon',
    title: 'Jeep Wrangler Rubicon',
    brand: 'Jeep',
    model: 'Wrangler Rubicon',
    category: '4x4 / Off-Road',
    badge: 'Best Seller',
    badgeColor: 'yellow',
    rating: 4.8,
    reviewsCount: 64,
    inStock: true,
    price: 'UGX 350,000,000',
    priceRaw: 350000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_9_jeep.jpg',
    fullCardImage: '/assets/automotive/full_card_9_jeep.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2022',
    trim: '3.6L Pentastar V6 | Rock-Trac 4x4',
    fuel: '3.6L Pentastar V6',
    transmission: 'Automatic 4WD Rock-Trac',
    mileage: '15,600 km',
    drivetrain: 'Rock-Trac 4:1 Heavy Duty Part-Time 4WD',
    seats: '5 Seats Washable Interior',
    description:
      'The pure off-road icon. Removable roof and doors, front sway-bar disconnect, and Tru-Lok front and rear locking differentials.',
    overviewHeadline: 'Go Anywhere, Do Anything',
    overviewText:
      'Dana 44 heavy-duty axles with 33-inch all-terrain tires. Perfect for safari trails, Karamoja adventures, and open-air cruising.',
    keyMetrics: {
      engineCapacity: '3.6L',
      maxPower: '285 HP',
      torque: '353 Nm',
      acceleration: '7.5s',
    },
    specBadges: [
      { label: 'Pentastar V6', value: '3.6L', iconType: 'engine' },
      { label: 'Rock-Trac 4:1', value: '4x4', iconType: 'drivetrain' },
      { label: 'TorqueFlite', value: '8-Speed', iconType: 'transmission' },
      { label: 'Modular Roof', value: '5 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Tru-Lok Electronic Lockers',
        description: 'Locks front and rear axles for ultimate traction on boulders',
        icon: 'compass',
      },
      {
        title: 'Electronic Sway Bar Disconnect',
        description: 'Increases wheel articulation by up to 30%',
        icon: 'shield',
      },
    ],
    specifications: {
      Engine: {
        Type: '3.6L Pentastar V6 with Stop-Start',
        Power: '285 HP @ 6,400 rpm',
        Torque: '353 Nm @ 4,800 rpm',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_9_jeep.jpg',
      '/assets/automotive/jeep_rubicon.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/seat_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_9_jeep.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Firecracker Red', hex: '#c51e24' },
      { name: 'High Velocity Yellow', hex: '#f0d922' },
      { name: 'Hydro Blue', hex: '#1657a8' },
      { name: 'Black', hex: '#111213' },
    ],
    seller: {
      name: 'Kijani Motors Ltd',
      verified: true,
      tier: 'Premium Seller',
      rating: 4.7,
      reviewsCount: 320,
      distance: '2.4 km from you',
      location: 'Lugogo Bypass, Kampala',
      phone: '+256 700 892 400',
      responseTime: 'Under 15 minutes',
    },
    aiPrompts: ['Can the roof and doors be removed easily?', 'How does it perform on rocky terrain?'],
    aiAnswers: {
      'Can the roof and doors be removed easily?':
        'Yes, includes the Torx tool kit to remove all 4 doors and the 3-piece Freedom Top roof in under 15 minutes.',
      'How does it perform on rocky terrain?':
        'Rock-Trac 4:1 low gear crawl ratio allows you to climb over extreme boulders at 2 km/h with total wheel control.',
    },
    relatedVehicleIds: ['veh-3', 'veh-5', 'veh-6'],
    reviews: [],
  },
  {
    id: 'veh-10',
    slug: 'toyota-hiace',
    title: 'Toyota HiAce',
    brand: 'Toyota',
    model: 'HiAce Super Custom',
    category: 'Vans & Minibuses',
    badge: 'Popular',
    badgeColor: 'yellow',
    rating: 4.4,
    reviewsCount: 21,
    inStock: true,
    price: 'UGX 180,000,000',
    priceRaw: 180000000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_10_hiace.jpg',
    fullCardImage: '/assets/automotive/full_card_10_hiace.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2022',
    trim: '2.8L Turbo Diesel | 14-Seater Commuter',
    fuel: '2.8L Turbo Diesel',
    transmission: '6-Speed Automatic',
    mileage: '35,000 km',
    drivetrain: 'Rear-Wheel Drive Commercial Spec',
    seats: '14 Passengers Executive Seats',
    description:
      'High-capacity transport, tourism shuttles, and commercial logistics with bulletproof Toyota reliability and low running costs.',
    overviewHeadline: 'High-Capacity Reliability & Commercial Utility',
    overviewText:
      'Ideal for tour operators, executive shuttles, and transport businesses. Comfortable air conditioning vents for every row.',
    keyMetrics: {
      engineCapacity: '2.8L',
      maxPower: '174 HP',
      torque: '420 Nm',
      acceleration: '12.0s',
    },
    specBadges: [
      { label: 'Turbo Diesel', value: '2.8L', iconType: 'engine' },
      { label: 'Commercial RWD', value: 'RWD', iconType: 'drivetrain' },
      { label: 'Automatic', value: '6-Speed', iconType: 'transmission' },
      { label: 'Executive Bus', value: '14 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Roof-Mounted AC Vents',
        description: 'Individual airflow for all 14 passengers',
        icon: 'sun',
      },
      {
        title: 'Dual Sliding Doors',
        description: 'Effortless passenger boarding and luggage access',
        icon: 'shield',
      },
    ],
    specifications: {
      Engine: {
        Type: '2.8L 1GD-FTV 4-Cylinder Turbo Diesel',
        Power: '174 HP @ 3,400 rpm',
        Torque: '420 Nm @ 1,400–2,600 rpm',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_10_hiace.jpg',
      '/assets/automotive/toyota_hiace.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
      '/assets/automotive/detail/seat_view.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/detail/interior_cockpit.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_10_hiace.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Silver Metallic', hex: '#a8adb4' },
      { name: 'White', hex: '#ffffff' },
    ],
    seller: {
      name: 'Kijani Motors Ltd',
      verified: true,
      tier: 'Premium Seller',
      rating: 4.7,
      reviewsCount: 320,
      distance: '2.4 km from you',
      location: 'Lugogo Bypass, Kampala',
      phone: '+256 700 892 400',
      responseTime: 'Under 15 minutes',
    },
    aiPrompts: ['Is it suitable for upcountry tour operations?', 'What is the fuel consumption when loaded?'],
    aiAnswers: {
      'Is it suitable for upcountry tour operations?':
        'Yes, it is the standard choice for safari agencies across Uganda, featuring high roof clearance and durable suspension.',
      'What is the fuel consumption when loaded?':
        'Averages 9.8 L/100 km even with 14 passengers and luggage.',
    },
    relatedVehicleIds: ['veh-5', 'veh-3'],
    reviews: [],
  },
  {
    id: 'veh-11',
    slug: 'yamaha-h1s-v4',
    title: 'Yamaha H1S V4',
    brand: 'Yamaha',
    model: 'H1S V4 (YZF-R15 V4)',
    category: 'Motorcycles',
    badge: 'New',
    badgeColor: 'cyan',
    rating: 4.7,
    reviewsCount: 38,
    inStock: true,
    price: 'UGX 12,500,000',
    priceRaw: 12500000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_11_yamaha.jpg',
    fullCardImage: '/assets/automotive/full_card_11_yamaha.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2024',
    trim: '155cc Liquid-Cooled 4V VVA | Racing Edition',
    fuel: '155cc Liquid-Cooled 4V VVA',
    transmission: '6-Speed with Assist & Slipper Clutch',
    mileage: '200 km (Demo)',
    drivetrain: 'Chain Drive with Quick Shifter',
    seats: '2 Seats Split Racing Saddle',
    description:
      'Supersport DNA with Variable Valve Actuation (VVA), upside-down front forks, traction control system, and dual-channel ABS.',
    overviewHeadline: 'Born of MotoGP Heritage',
    overviewText:
      'Uncompromising aerodynamic fairing inspired by the flagship YZF-R1. Delivers thrilling top-end power and nimble urban traffic agility.',
    keyMetrics: {
      engineCapacity: '155cc',
      maxPower: '18.4 HP',
      torque: '14.2 Nm',
      acceleration: '11.5s',
    },
    specBadges: [
      { label: 'VVA Liquid-Cooled', value: '155cc', iconType: 'engine' },
      { label: 'Traction Control', value: 'Dual ABS', iconType: 'drivetrain' },
      { label: 'Quick Shifter', value: '6-Speed', iconType: 'transmission' },
      { label: 'Racing Saddle', value: '2 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: 'Variable Valve Actuation (VVA)',
        description: 'Switches camshaft profile at 7,400 rpm for exhilarating acceleration',
        icon: 'compass',
      },
      {
        title: 'Traction Control & Quick Shifter',
        description: 'Clutchless upshifts and electronic wheel-slip prevention',
        icon: 'shield',
      },
    ],
    specifications: {
      Engine: {
        Type: 'Liquid-Cooled 4-Stroke SOHC 4-Valve with VVA',
        Displacement: '155 cc',
        Power: '18.4 HP @ 10,000 rpm',
        Torque: '14.2 Nm @ 7,500 rpm',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_11_yamaha.jpg',
      '/assets/automotive/yamaha_r15.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/hd_car_11_yamaha.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_11_yamaha.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Racing Blue', hex: '#104fa8' },
      { name: 'Metallic Black', hex: '#111213' },
    ],
    seller: {
      name: 'SpeedMoto Uganda',
      verified: true,
      tier: 'Authorized Moto Dealer',
      rating: 4.8,
      reviewsCount: 92,
      distance: '1.2 km from you',
      location: 'Sixth Street Industrial Area, Kampala',
      phone: '+256 703 112 334',
      responseTime: 'Under 10 minutes',
    },
    aiPrompts: ['What is the top speed and fuel economy?', 'Is a free helmet included?'],
    aiAnswers: {
      'What is the top speed and fuel economy?':
        'Top speed is 145 km/h with an outstanding fuel economy of 45-50 km/litre.',
      'Is a free helmet included?':
        'Yes, includes a DOT-certified full-face helmet and 1-year warranty.',
    },
    relatedVehicleIds: ['veh-12', 'veh-4'],
    reviews: [],
  },
  {
    id: 'veh-12',
    slug: 'tvs-apache-160',
    title: 'TVS Apache 160',
    brand: 'TVS',
    model: 'Apache RTR 160 4V',
    category: 'Motorcycles',
    badge: 'Best Seller',
    badgeColor: 'yellow',
    rating: 4.3,
    reviewsCount: 16,
    inStock: true,
    price: 'UGX 7,800,000',
    priceRaw: 7800000,
    isNegotiable: true,
    image: '/assets/automotive/hd_car_12_tvs.jpg',
    fullCardImage: '/assets/automotive/full_card_12_tvs.jpg',
    isFreeDelivery: true,
    isVerifiedSeller: true,
    year: '2024',
    trim: '160cc 4V Oil-Cooled EFI | SmartXonnect',
    fuel: '160cc 4V Oil-Cooled EFI',
    transmission: '5-Speed Manual',
    mileage: '0 km (Brand New)',
    drivetrain: 'Rear Chain Drive with Single-Channel Super-Moto ABS',
    seats: '2 Seats Racing Seat',
    description:
      'Race-derived street performance with 3 riding modes (Urban, Rain, Sport), SmartXonnect Bluetooth telemetry, and LED claw headlamp.',
    overviewHeadline: 'Racing Throttle & Everyday Commuting',
    overviewText:
      'Oil-cooled combustion engine with Glide Through Technology (GTT) for effortless creeping in Kampala traffic jams without stalling.',
    keyMetrics: {
      engineCapacity: '160cc',
      maxPower: '17.5 HP',
      torque: '14.7 Nm',
      acceleration: '13.0s',
    },
    specBadges: [
      { label: 'Oil-Cooled 4V', value: '160cc', iconType: 'engine' },
      { label: 'Super-Moto ABS', value: 'Single ABS', iconType: 'drivetrain' },
      { label: 'Glide Tech', value: '5-Speed', iconType: 'transmission' },
      { label: 'Pillion Seat', value: '2 Seats', iconType: 'seats' },
    ],
    keyFeatures: [
      {
        title: '3 Riding Modes',
        description: 'Sport, Urban, and Rain modes adjust throttle map and ABS sensitivity',
        icon: 'compass',
      },
      {
        title: 'SmartXonnect Telemetry',
        description: 'Bluetooth navigation, call alerts, and lean-angle sensor',
        icon: 'monitor',
      },
    ],
    specifications: {
      Engine: {
        Type: 'SI, 4-Stroke, 4-Valve, Oil-Cooled EFI',
        Displacement: '159.7 cc',
        Power: '17.55 HP @ 9,250 rpm (Sport Mode)',
        Torque: '14.73 Nm @ 7,250 rpm',
      },
    },
    gallery: [
      '/assets/automotive/hd_car_12_tvs.jpg',
      '/assets/automotive/tvs_apache.jpg',
      '/assets/automotive/detail/interior_cockpit.jpg',
    ],
    interiorExteriorViews: {
      interior: '/assets/automotive/hd_car_12_tvs.jpg',
      seat: '/assets/automotive/detail/seat_view.jpg',
      rear: '/assets/automotive/hd_car_12_tvs.jpg',
      dashboard: '/assets/automotive/detail/dashboard_view.jpg',
    },
    colors: [
      { name: 'Racing Red', hex: '#cf1b24' },
      { name: 'Knight Black', hex: '#111213' },
      { name: 'Metallic Blue', hex: '#144ca0' },
    ],
    seller: {
      name: 'SpeedMoto Uganda',
      verified: true,
      tier: 'Authorized Moto Dealer',
      rating: 4.8,
      reviewsCount: 92,
      distance: '1.2 km from you',
      location: 'Sixth Street Industrial Area, Kampala',
      phone: '+256 703 112 334',
      responseTime: 'Under 10 minutes',
    },
    aiPrompts: ['What are the advantages of Glide Through Technology?', 'What is the fuel consumption?'],
    aiAnswers: {
      'What are the advantages of Glide Through Technology?':
        'GTT allows you to release the clutch without touching the throttle and glide through traffic jams at 7 km/h smoothly without engine knocking.',
      'What is the fuel consumption?':
        'Delivers 48-52 km/litre, making it extremely economical for daily Kampala commuting.',
    },
    relatedVehicleIds: ['veh-11', 'veh-7'],
    reviews: [],
  },
];

export function getAllVehicles(): Vehicle[] {
  return [...getUserVehicles(), ...VEHICLES];
}

export function getVehicleById(id: string): Vehicle | undefined {
  return getAllVehicles().find((v) => v.id === id || v.slug === id);
}

export function getVehicleBySlug(slug: string): Vehicle | undefined {
  return getAllVehicles().find((v) => v.slug === slug || v.id === slug);
}

export function getRelatedVehicles(currentVehicleId: string): Vehicle[] {
  const all = getAllVehicles();
  const current = getVehicleById(currentVehicleId);
  if (!current) return all.slice(0, 4);

  const related = current.relatedVehicleIds
    .map((id) => getVehicleById(id))
    .filter((v): v is Vehicle => v !== undefined);

  if (related.length < 4) {
    const others = all.filter(
      (v) => v.id !== currentVehicleId && !related.some((r) => r.id === v.id)
    );
    return [...related, ...others].slice(0, 4);
  }

  return related.slice(0, 4);
}
