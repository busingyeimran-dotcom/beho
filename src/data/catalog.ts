import iphone11Img from '../assets/images/product_iphone11_promax_1796463170762.jpg';
import tecnoCamon20Img from '../assets/images/product_tecno_camon20_1796463172058.jpg';
import hikeNotebookImg from '../assets/images/product_hike_notebook_1796463172162.jpg';
import dellGen10Img from '../assets/images/product_dell_gen10_1796463172928.jpg';
import mercedesC300Img from '../assets/images/product_mercedes_c300_1796463173656.jpg';
import toyotaHarrierImg from '../assets/images/product_toyota_harrier_1796463172559.jpg';

export type ProductCategory = 'Phones' | 'Laptops' | 'Cars' | string;

export interface CraftedDetectedApp {
  name: string;
  matchedId:
    | 'gallery'
    | 'playstore'
    | 'google'
    | 'settings'
    | 'phone'
    | 'messages'
    | 'chrome'
    | 'camera'
    | 'calculator'
    | 'clock'
    | 'notes'
    | 'calendar'
    | 'custom';
  badgeColor: string;
  category?: string;
}

export interface CraftedDeviceUI {
  osFamily: 'oneui' | 'ios' | 'hios' | 'android' | 'windows' | 'car';
  osVersionLabel: string;
  modelCode?: string;
  lockscreenScreenshotUrl?: string;
  homeScreenshotUrl?: string;
  settingsScreenshotUrl?: string;
  appsScreenshotUrl?: string;
  detectedApps: CraftedDetectedApp[];
  dockAppNames: string[];
  settingsItems: Array<{ label: string; value: string }>;
  cameraIslandStyle?:
    | 'vertical-pill'
    | 's24-ultra'
    | 'iphone-square'
    | 'circular-ring'
    | 'bar-visor'
    | 'laptop'
    | 'car';
  cameraLensCount?: number;
  mileageKm?: string;
  engineSpec?: string;
  yearModel?: string;
  refinementSummary?: string[];
}

export interface Scan3DAssets {
  glbFileName?: string;
  glbUrl?: string;
  glbSizeKb?: number;
  glbStorageKey?: string;
  isImportedGlb?: boolean;
  meshCount?: number;
  frontTextureUrl?: string;
  backTextureUrl?: string;
  sideTextureUrl?: string;
  heroPhotoUrl?: string;
  refinementSteps?: string[];
  cornerAccuracies?: Record<string, number>;
  detectedScratchCount?: number;
}

export interface ProductFault {
  id: string;
  part: string;
  severity: 'Minor Cosmetic' | 'Wear Notice' | 'Advisory';
  description: string;
  position3D: [number, number, number];
}

export interface IncludedChargerInfo {
  name: string;
  specs: string;
  portType: 'usb-c' | 'lightning';
}

export interface PhoneProduct {
  id: string;
  name: string;
  brand: string;
  category?: ProductCategory;
  condition?: 'Brand New' | 'Used · Grade A' | 'Used · Fair/Good';
  healthPercent?: number;
  refurbishedStatus?: 'Brand New Sealed' | 'Refurbished' | 'Original Used (Unopened)';
  refurbishedParts?: string[];
  includedCharger?: IncludedChargerInfo;
  faults?: ProductFault[];
  imageUrl?: string;
  storage: string;
  ram: string;
  priceUgx: number;
  originalPriceUgx: number;
  discountPercent: number;
  chassisColor: string;
  backColor: string;
  accentColor: string;
  hasSPen: boolean;
  cameraLayout: 's24-ultra' | 'fold' | 'pro-triple' | 'iphone-11' | 'tecno-camon20' | 'laptop' | 'car';
  processor: string;
  display: string;
  battery: string;
  cameraSpec: string;
  viewerCount?: number;
  avgSessionMinutes?: number;
  wearNotes?: string[];
  mileageKm?: string;
  sellerName?: string;
  sellerLocation?: string;
  sellerPhone?: string;
  rating?: number;
  reviewsCount?: string;
  craftedUI?: CraftedDeviceUI;
  scanAssets?: Scan3DAssets;
}

export interface UserAccount {
  id: string;
  name: string;
  handle: string;
  email: string;
  role: 'seller' | 'buyer';
  storeName: string;
  location: string;
  planId: 'starter' | 'growth' | 'master-pro';
  trialDaysTotal?: number;
  trialEndsAt?: number;
  verified: boolean;
  avatarUrl?: string;
}

export interface ViewerProfile {
  id: string;
  name: string;
  handle: string;
  city: string;
  productId: string;
  productName: string;
  timeIn3DMin: number;
  timeInOSMin: number;
  timeInCustomizerMin: number;
  lastSeen: string;
  intent: 'High Intent' | 'Comparing' | 'Saved to Bag';
  actionNote: string;
}

export interface OptiSpacePlan {
  id: 'starter' | 'growth' | 'master-pro';
  name: string;
  monthlyUgx: number;
  annualMonthlyUgx: number;
  tagline: string;
  badge?: string;
  features: string[];
}

export interface AccessoryItem {
  id: string;
  category:
    | 'covers'
    | 'screen-guard'
    | 'lens-protector'
    | 'keyboard-skin'
    | 'cooling-stand'
    | 'front-bumper'
    | 'rear-bumper'
    | 'tyres'
    | 'car-aero';
  forProductCategory?: 'Phones' | 'Laptops' | 'Cars';
  name: string;
  shortName: string;
  priceUgx: number;
  colorHex: string;
  pattern: 'none' | 'carbon' | 'matte' | 'clear' | 'silicone' | 'lavender' | 'sand' | 'navy';
  visualStyle?: string;
  description: string;
}

export interface SellerAddonItem {
  id: string;
  kind: 'laptop-adapter' | 'phone-adapter' | 'airpods';
  name: string;
  shortName: string;
  sellerName: string;
  priceUgx: number;
  specs: string;
  includedWithDevice: false;
  notIncludedNote: string;
  accentHex: string;
  earbudStyle?: 'pro' | 'stem' | 'buds';
}

export interface ColorSwatch {
  id: string;
  label: string;
  hex: string;
  isNone?: boolean;
  pattern: AccessoryItem['pattern'];
  accessoryId: string;
}

// 7-day Growth Seller Trial anchored smoothly to current session + 7 days
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const PHONE_CATALOG: PhoneProduct[] = [
  {
    id: 's24-ultra',
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'Phones',
    condition: 'Brand New',
    healthPercent: 100,
    refurbishedStatus: 'Brand New Sealed',
    refurbishedParts: ['None — 100% Factory Sealed Original Parts'],
    includedCharger: {
      name: '45W Super Fast USB-C Adapter & Cable',
      specs: 'Included Free with Phone · USB-C PD 3.0',
      portType: 'usb-c',
    },
    faults: [],
    imageUrl: '/assets/aistudio/1796455620984_4a4f5cb4.jpg',
    storage: '256GB',
    ram: '12GB RAM',
    priceUgx: 4500000,
    originalPriceUgx: 5000000,
    discountPercent: 10,
    chassisColor: '#b5ada0',
    backColor: '#8d8578',
    accentColor: '#cfc5b4',
    hasSPen: true,
    cameraLayout: 's24-ultra',
    processor: 'Snapdragon 8 Gen 3 for Galaxy',
    display: '6.8" QHD+ Dynamic AMOLED 2X · 120Hz',
    battery: '5,000 mAh · 45W Super Fast',
    cameraSpec: '200MP Wide + 50MP 5x Periscope + 12MP UW + 10MP 3x',
    viewerCount: 1284,
    avgSessionMinutes: 15.2,
  },
  {
    id: 'iphone-11-pro-max',
    name: 'iPhone 11 Pro Max',
    brand: 'Apple',
    category: 'Phones',
    condition: 'Used · Grade A',
    healthPercent: 86,
    refurbishedStatus: 'Refurbished',
    refurbishedParts: [
      'OEM High-Capacity Battery Calibrated (86% Current Health)',
      'Front Display Oleophobic Layer Re-coated',
      'Earpiece & Bottom Speaker Mesh Ultrasonic Cleaned',
    ],
    includedCharger: {
      name: '20W USB-C to Lightning Fast Charger',
      specs: 'Included Free with Phone · Braided Cable',
      portType: 'lightning',
    },
    faults: [
      {
        id: 'ip11-rail',
        part: 'Lower-Left Stainless Rail',
        severity: 'Minor Cosmetic',
        description: 'Faint 4mm pocket-polish micro-scuff along lower-left steel bevel.',
        position3D: [-0.45, -0.74, 0.03],
      },
      {
        id: 'ip11-batt',
        part: 'Internal Li-Ion Battery Cell',
        severity: 'Wear Notice',
        description: 'Battery maximum capacity measured at 86% (supports peak performance).',
        position3D: [0.0, -0.08, -0.06],
      },
      {
        id: 'ip11-bezel',
        part: 'Upper-Right Display Edge',
        severity: 'Minor Cosmetic',
        description: 'Hairline surface mark invisible when OLED screen is lit.',
        position3D: [0.41, 0.62, 0.06],
      },
    ],
    imageUrl: iphone11Img,
    storage: '256GB',
    ram: '4GB RAM',
    priceUgx: 1850000,
    originalPriceUgx: 2150000,
    discountPercent: 14,
    chassisColor: '#4e5d52',
    backColor: '#3f4c43',
    accentColor: '#76917d',
    hasSPen: false,
    cameraLayout: 'iphone-11',
    processor: 'Apple A13 Bionic · 7nm+',
    display: '6.5" Super Retina XDR OLED',
    battery: '3,969 mAh · 86% Battery Health',
    cameraSpec: '12MP Wide + 12MP Telephoto 2x + 12MP Ultra Wide',
    viewerCount: 742,
    avgSessionMinutes: 12.8,
    wearNotes: ['86% original battery health', 'Clean stainless rails · No screen cracks'],
  },
  {
    id: 'tecno-camon-20',
    name: 'Tecno Camon 20 (Used)',
    brand: 'Tecno',
    category: 'Phones',
    condition: 'Used · Fair/Good',
    healthPercent: 78,
    refurbishedStatus: 'Refurbished',
    refurbishedParts: [
      'USB-C Charging Sub-Board Replaced (OptiTech Lab)',
      'Rear Camera Protective Lens Glass Replaced',
      'New Graphite Thermal Cooling Pad Installed',
    ],
    includedCharger: {
      name: '33W Tecno Flash Charge Adapter & USB-C',
      specs: 'Included Free with Phone · Original Wall Brick',
      portType: 'usb-c',
    },
    faults: [
      {
        id: 'tc20-screen',
        part: 'Upper-Left Display Glass',
        severity: 'Minor Cosmetic',
        description: 'Light 1.4cm hairline surface scratch on glass; touch digitizer 100% responsive.',
        position3D: [-0.24, 0.46, 0.065],
      },
      {
        id: 'tc20-corner',
        part: 'Lower-Right Corner Frame',
        severity: 'Minor Cosmetic',
        description: 'Visible paint rub and minor corner scuff from prior drop.',
        position3D: [0.44, -0.88, 0.02],
      },
      {
        id: 'tc20-port',
        part: 'Bottom USB-C Port Rim',
        severity: 'Advisory',
        description: 'Charging port rim shows plug wear; sub-board replaced and fast-charging verified.',
        position3D: [0.0, -0.97, 0.01],
      },
      {
        id: 'tc20-batt',
        part: 'Battery Pack (5,000 mAh)',
        severity: 'Wear Notice',
        description: 'Battery health rated at 78% (~7.5 hrs active screen-on time).',
        position3D: [0.0, -0.18, -0.06],
      },
    ],
    imageUrl: tecnoCamon20Img,
    storage: '256GB',
    ram: '8GB RAM',
    priceUgx: 620000,
    originalPriceUgx: 760000,
    discountPercent: 18,
    chassisColor: '#2a2f3a',
    backColor: '#1b1f27',
    accentColor: '#38bdf8',
    hasSPen: false,
    cameraLayout: 'tecno-camon20',
    processor: 'MediaTek Helio G85 · Octa-Core',
    display: '6.67" FHD+ AMOLED · In-Display FP',
    battery: '5,000 mAh · 33W Flash Charge',
    cameraSpec: '64MP RGBW Night Portrait + 2MP Depth + Ring Flash',
    viewerCount: 518,
    avgSessionMinutes: 10.6,
    wearNotes: ['Light corner frame wear from daily use', 'Original Predawn Black geometric leather back intact'],
  },
  {
    id: 'hike-notebook',
    name: 'Hike ProBook 14 Notebook',
    brand: 'Hike',
    category: 'Laptops',
    condition: 'Brand New',
    healthPercent: 100,
    refurbishedStatus: 'Brand New Sealed',
    refurbishedParts: ['None — 100% Factory Sealed Original Parts'],
    includedCharger: {
      name: '65W Compact USB-C Laptop Adapter',
      specs: 'Included with Laptop · 1.8m Braided Cord',
      portType: 'usb-c',
    },
    faults: [],
    imageUrl: hikeNotebookImg,
    storage: '512GB NVMe',
    ram: '16GB DDR5',
    priceUgx: 1950000,
    originalPriceUgx: 2250000,
    discountPercent: 13,
    chassisColor: '#c5ccd4',
    backColor: '#aeb6bf',
    accentColor: '#38bdf8',
    hasSPen: false,
    cameraLayout: 'laptop',
    processor: 'Intel Core i5 · 12th Gen Ultra-Thin',
    display: '14.0" 2.2K IPS Anti-Glare · 16:10',
    battery: '58 Wh · 9.5 hrs Office Use · 65W USB-C',
    cameraSpec: '1080p Privacy Webcam + Dual Stereo Mics',
    viewerCount: 416,
    avgSessionMinutes: 11.4,
  },
  {
    id: 'dell-gen10',
    name: 'Laptop Dell XPS (10th Gen)',
    brand: 'Dell',
    category: 'Laptops',
    condition: 'Used · Grade A',
    healthPercent: 89,
    refurbishedStatus: 'Refurbished',
    refurbishedParts: [
      'New 512GB Gen3 NVMe SSD Upgraded',
      'Fresh Arctic Thermal Paste & Cooling Fan Cleaned',
      'New 65W Dell Original USB-C Power Brick Included',
    ],
    includedCharger: {
      name: '65W Dell Original USB-C Power Adapter',
      specs: 'Included with Laptop · Grounded Brick & Cord',
      portType: 'usb-c',
    },
    faults: [
      {
        id: 'dell-palm',
        part: 'Right Palmrest Deck',
        severity: 'Minor Cosmetic',
        description: 'Subtle satin key & palmrest shine from corporate office typing.',
        position3D: [0.42, -0.28, 0.45],
      },
      {
        id: 'dell-batt',
        part: '68 Wh Internal Battery',
        severity: 'Wear Notice',
        description: '114 charge cycles recorded (89% original design capacity remaining).',
        position3D: [0.0, -0.34, 0.05],
      },
    ],
    imageUrl: dellGen10Img,
    storage: '512GB SSD',
    ram: '16GB RAM',
    priceUgx: 1680000,
    originalPriceUgx: 1980000,
    discountPercent: 15,
    chassisColor: '#565d68',
    backColor: '#393f48',
    accentColor: '#60a5fa',
    hasSPen: false,
    cameraLayout: 'laptop',
    processor: 'Intel Core i7-10610U (10th Gen vPro)',
    display: '14.0" FHD Anti-Glare Business Display',
    battery: '68 Wh · ExpressCharge · Cycle Count 114',
    cameraSpec: '720p IR Windows Hello + Dual Array Mic',
    viewerCount: 609,
    avgSessionMinutes: 13.1,
    wearNotes: ['Slight palmrest shine from corporate use', 'Clean lid & 100% tested ports'],
  },
  {
    id: 'used-mercedes',
    name: '2019 Mercedes-Benz C300 (Used)',
    brand: 'Mercedes-Benz',
    category: 'Cars',
    condition: 'Used · Fair/Good',
    healthPercent: 82,
    refurbishedStatus: 'Refurbished',
    refurbishedParts: [
      'Front Ceramic Brake Pads & Rotors Replaced',
      '9G-Tronic Transmission Fluid & Filter Serviced',
      'New 12V AGM Auxiliary Battery Installed',
    ],
    faults: [
      {
        id: 'mb-fender',
        part: 'Left Front Fender',
        severity: 'Minor Cosmetic',
        description: '6cm clearcoat surface scratch removable with 9H buffing.',
        position3D: [-0.88, -0.1, 0.72],
      },
      {
        id: 'mb-lip',
        part: 'Front Bumper Lower Lip',
        severity: 'Minor Cosmetic',
        description: 'Light parking curb scuff beneath lower splitter.',
        position3D: [0.0, -0.38, 1.18],
      },
    ],
    imageUrl: mercedesC300Img,
    storage: '68,400 km',
    ram: '2.0L Turbo AWD',
    priceUgx: 118000000,
    originalPriceUgx: 129000000,
    discountPercent: 9,
    chassisColor: '#5e646e',
    backColor: '#3d424a',
    accentColor: '#38bdf8',
    hasSPen: false,
    cameraLayout: 'car',
    processor: '2.0L M264 Twin-Scroll Turbo · 9G-Tronic',
    display: '10.25" MBUX Cockpit + 12.3" Digital Cluster',
    battery: '48V EQ Boost Mild-Hybrid Assist',
    cameraSpec: '360° Surround Parking Camera + Active Brake Assist',
    viewerCount: 932,
    avgSessionMinutes: 16.4,
    mileageKm: '68,400 km',
    wearNotes: [
      'Minor 6cm clearcoat scratch on left front fender',
      'Light curb scuff along lower front bumper lip',
      '18" AMG alloys clean · Engine & 9G-Tronic verified',
    ],
    scanAssets: {
      glbFileName: 'mercedes-c300-2019.glb',
      glbUrl: '/assets/models/mercedes-c300-2019.glb',
      glbSizeKb: 1108,
    },
  },
  {
    id: 'used-toyota',
    name: '2018 Toyota Harrier Premium (Used)',
    brand: 'Toyota',
    category: 'Cars',
    condition: 'Used · Fair/Good',
    healthPercent: 79,
    refurbishedStatus: 'Original Used (Unopened)',
    refurbishedParts: [
      'Engine Oil, Cabin Filter & Wipers Serviced — Factory Unopened Powertrain',
    ],
    faults: [
      {
        id: 'th-rear',
        part: 'Rear Bumper Corner',
        severity: 'Minor Cosmetic',
        description: 'Hairline paint scuff along right-rear bumper trim.',
        position3D: [0.76, -0.22, -1.12],
      },
      {
        id: 'th-door',
        part: 'Passenger Door Edge',
        severity: 'Minor Cosmetic',
        description: 'Faint parking door-edge touch mark on right side.',
        position3D: [0.92, -0.05, 0.08],
      },
    ],
    imageUrl: toyotaHarrierImg,
    storage: '84,200 km',
    ram: '2.0L Valvematic',
    priceUgx: 89500000,
    originalPriceUgx: 96000000,
    discountPercent: 7,
    chassisColor: '#98a0aa',
    backColor: '#6d747e',
    accentColor: '#34d399',
    hasSPen: false,
    cameraLayout: 'car',
    processor: '2.0L 3ZR-FAE Valvematic · Super CVT-i',
    display: '8" Toyota Multimedia Touch + Eco Hybrid Meter',
    battery: '12V Heavy Duty · Idle Stop-Start System',
    cameraSpec: 'Wide Rear Reverse Camera + Pre-Collision Radar',
    viewerCount: 814,
    avgSessionMinutes: 14.7,
    mileageKm: '84,200 km',
    wearNotes: [
      'Minor hairline scuff on rear bumper corner',
      'Faint door-edge parking mark on passenger side',
      'Original Pearl Metallic paint · Clean Kampala logbook',
    ],
    scanAssets: {
      glbFileName: 'toyota-harrier-2018.glb',
      glbUrl: '/assets/models/toyota-harrier-2018.glb',
      glbSizeKb: 973,
    },
  },
];

export const SELLER_INFO = {
  name: 'OptiTech Mobile Store',
  tagline: 'Phones, Laptops & Verified Used Autos',
  rating: 4.8,
  reviewCount: '12.5k reviews',
  address: 'Kampala Road, Kampala',
  distance: '~ 1.2 km away',
  trustLabel: 'Trusted Seller • 2+ Years',
  phone: '+256 700 412 890',
  hours: 'Mon – Sat · 8:30 AM – 8:00 PM',
  warranty: '12-Month Official Store Warranty & In-Store 3D Inspection',
};

export const SAVED_ACCOUNTS: UserAccount[] = [
  {
    id: 'acc-optitech',
    name: 'OptiTech Mobile Store',
    handle: '@optitech',
    email: 'optitech@beho.app',
    role: 'seller',
    storeName: 'OptiTech Mobile Store',
    location: 'Kampala Road, Kampala',
    planId: 'growth',
    trialDaysTotal: 7,
    trialEndsAt: Date.now() + SEVEN_DAYS_MS,
    verified: true,
  },
  {
    id: 'acc-buyer',
    name: 'Imran Busingye',
    handle: '@imran_b',
    email: 'busingyeimran@gmail.com',
    role: 'buyer',
    storeName: 'Personal Buyer Account',
    location: 'Kampala, Uganda',
    planId: 'starter',
    verified: true,
  },
];

export const INITIAL_VIEWER_PROFILES: ViewerProfile[] = [
  {
    id: 'v1',
    name: 'David Kato',
    handle: '@dkato_ug',
    city: 'Kampala',
    productId: 's24-ultra',
    productName: 'Samsung Galaxy S24 Ultra',
    timeIn3DMin: 4.6,
    timeInOSMin: 7.2,
    timeInCustomizerMin: 3.1,
    lastSeen: '2 mins ago',
    intent: 'Saved to Bag',
    actionNote: 'Tested 100x camera zoom & Premium Carbon Case',
  },
  {
    id: 'v2',
    name: 'Sarah Namukasa',
    handle: '@snamukasa',
    city: 'Entebbe',
    productId: 'iphone-11-pro-max',
    productName: 'iPhone 11 Pro Max',
    timeIn3DMin: 3.9,
    timeInOSMin: 6.1,
    timeInCustomizerMin: 2.2,
    lastSeen: '8 mins ago',
    intent: 'High Intent',
    actionNote: 'Checked 86% Battery Health in iOS Settings & Midnight Green rails',
  },
  {
    id: 'v3',
    name: 'Brian Ochieng',
    handle: '@bochieng',
    city: 'Jinja',
    productId: 'used-mercedes',
    productName: '2019 Mercedes-Benz C300 (Used)',
    timeIn3DMin: 6.4,
    timeInOSMin: 7.8,
    timeInCustomizerMin: 3.4,
    lastSeen: '17 mins ago',
    intent: 'High Intent',
    actionNote: 'Inspected front fender scratches & tested Sport Mode RPM in MBUX',
  },
  {
    id: 'v4',
    name: 'Amina Hassan',
    handle: '@amina_h',
    city: 'Kampala',
    productId: 'dell-gen10',
    productName: 'Dell Latitude 5410 (10th Gen)',
    timeIn3DMin: 3.2,
    timeInOSMin: 5.5,
    timeInCustomizerMin: 1.8,
    lastSeen: '34 mins ago',
    intent: 'Comparing',
    actionNote: 'Checked 10th Gen Core i7 specs inside Windows 11 desktop',
  },
];

export const OPTISPACE_PLANS: OptiSpacePlan[] = [
  {
    id: 'starter',
    name: 'Starter Showroom',
    monthlyUgx: 0,
    annualMonthlyUgx: 0,
    tagline: 'Launch your first interactive 3D flagship product',
    features: [
      '1 Active 3D Product Showroom',
      'Virtual One UI OS & Camera Preview',
      'Basic Daily Viewer Counter',
    ],
  },
  {
    id: 'growth',
    name: 'Growth Seller',
    monthlyUgx: 120000,
    annualMonthlyUgx: 88000,
    tagline: '7-Day Free Trial active · Multi-category 3D inventory',
    badge: '7-Day Free Trial · Save 27%',
    features: [
      'Up to 15 Interactive 3D Showrooms',
      'Phones + Laptops + Used Cars Access',
      'Live Viewer Profiles & Time-Spent Charts',
      'Direct Shareable Product Links',
    ],
  },
  {
    id: 'master-pro',
    name: 'Master Control Pro',
    monthlyUgx: 280000,
    annualMonthlyUgx: 199000,
    tagline: 'Unlimited multi-category 3D & AR showroom empire',
    badge: 'Best Value · Save 29%',
    features: [
      'Unlimited Products & Categories (Phones, Cars, Laptops)',
      'Real-Time Showroom Telemetry & Radar',
      'Custom Branded Links & Priority AR',
      'Dedicated Verified Seller Boost',
    ],
  },
];

export const ACCESSORIES: AccessoryItem[] = [
  {
    id: 'carbon-case',
    category: 'covers',
    forProductCategory: 'Phones',
    name: 'Premium Carbon Case',
    shortName: 'Carbon Armor',
    priceUgx: 80000,
    colorHex: '#1b1e28',
    pattern: 'carbon',
    description: 'Aerospace aramid weave with precision-machined camera bezel guard.',
  },
  {
    id: 'matte-black-case',
    category: 'covers',
    forProductCategory: 'Phones',
    name: 'Matte Stealth Case',
    shortName: 'Matte Black',
    priceUgx: 65000,
    colorHex: '#14161e',
    pattern: 'matte',
    description: 'Soft-touch polycarbonate shell with shock-absorbing corner air pockets.',
  },
  {
    id: 'crystal-clear-case',
    category: 'covers',
    forProductCategory: 'Phones',
    name: 'Crystal MagSafe Case',
    shortName: 'Crystal Clear',
    priceUgx: 55000,
    colorHex: '#cbd5e1',
    pattern: 'clear',
    description: 'Anti-yellowing optical clarity shell showcasing original finish.',
  },
  {
    id: 'cobalt-blue-case',
    category: 'covers',
    forProductCategory: 'Phones',
    name: 'Cobalt Silicone Case',
    shortName: 'Cobalt Blue',
    priceUgx: 60000,
    colorHex: '#2563eb',
    pattern: 'silicone',
    description: 'Liquid silicone exterior with microfiber lining for zero micro-scratches.',
  },
  {
    id: 'screen-9h-glass',
    category: 'screen-guard',
    forProductCategory: 'Phones',
    name: '9H Anti-Glare Glass',
    shortName: '9H Anti-Glare',
    priceUgx: 35000,
    colorHex: '#94a3b8',
    pattern: 'clear',
    visualStyle: 'glass-9h',
    description: 'Ultra-thin tempered glass preserving fingerprint speed.',
  },
  {
    id: 'screen-privacy',
    category: 'screen-guard',
    forProductCategory: 'Phones',
    name: 'Privacy Matte Shield',
    shortName: 'Privacy Guard',
    priceUgx: 45000,
    colorHex: '#334155',
    pattern: 'matte',
    visualStyle: 'privacy',
    description: '28-degree anti-spy optical filter for busy commutes.',
  },
  {
    id: 'screen-sapphire',
    category: 'screen-guard',
    forProductCategory: 'Phones',
    name: 'UV Sapphire Shield',
    shortName: 'UV Sapphire',
    priceUgx: 65000,
    colorHex: '#60a5fa',
    pattern: 'clear',
    visualStyle: 'sapphire',
    description: 'Edge-to-edge oleophobic coating with scratch resistance.',
  },
  {
    id: 'lens-titanium',
    category: 'lens-protector',
    forProductCategory: 'Phones',
    name: 'Titanium Lens Rings',
    shortName: 'Titanium Rings',
    priceUgx: 30000,
    colorHex: '#cbd5e1',
    pattern: 'matte',
    visualStyle: 'titanium',
    description: 'Individual anodized rings matching factory camera tolerances.',
  },
  {
    id: 'lens-sapphire-ar',
    category: 'lens-protector',
    forProductCategory: 'Phones',
    name: 'Sapphire AR Armor',
    shortName: 'Sapphire AR',
    priceUgx: 40000,
    colorHex: '#3b82f6',
    pattern: 'carbon',
    visualStyle: 'sapphire-ar',
    description: '99.8% light transmission glass with anti-reflective coating.',
  },
];

export const LAPTOP_ACCESSORIES: AccessoryItem[] = [
  {
    id: 'lap-shell-matte',
    category: 'covers',
    forProductCategory: 'Laptops',
    name: 'Obsidian Matte Hard Shell',
    shortName: 'Matte Shell',
    priceUgx: 110000,
    colorHex: '#1c1f26',
    pattern: 'matte',
    description: 'Snap-on anodized protective shell guarding lid & corners.',
  },
  {
    id: 'lap-shell-carbon',
    category: 'covers',
    forProductCategory: 'Laptops',
    name: '3K Carbon Lid Wrap',
    shortName: 'Carbon Skin',
    priceUgx: 85000,
    colorHex: '#262b36',
    pattern: 'carbon',
    description: 'Precision-cut woven carbon skin with zero adhesive residue.',
  },
  {
    id: 'lap-shell-cobalt',
    category: 'covers',
    forProductCategory: 'Laptops',
    name: 'Space Cobalt Hard Shell',
    shortName: 'Cobalt Shell',
    priceUgx: 115000,
    colorHex: '#1e3a6d',
    pattern: 'silicone',
    description: 'Satin cobalt polycarbonate armor with rubberized feet.',
  },
  {
    id: 'lap-shell-clear',
    category: 'covers',
    forProductCategory: 'Laptops',
    name: 'Frosted Clear Armor Shell',
    shortName: 'Clear Shell',
    priceUgx: 90000,
    colorHex: '#d4dce6',
    pattern: 'clear',
    description: 'Scratch-resistant crystal-frosted shell keeping factory finish visible.',
  },
  {
    id: 'lap-shell-sand',
    category: 'covers',
    forProductCategory: 'Laptops',
    name: 'Titanium Sand Hard Shell',
    shortName: 'Sand Shell',
    priceUgx: 110000,
    colorHex: '#8f8779',
    pattern: 'sand',
    description: 'Warm sand metallic snap-on lid & base protector.',
  },
  {
    id: 'laptop-privacy-filter',
    category: 'screen-guard',
    forProductCategory: 'Laptops',
    name: 'Magnetic Privacy Filter',
    shortName: '14" Privacy',
    priceUgx: 95000,
    colorHex: '#334155',
    pattern: 'matte',
    description: 'Anti-glare 14-inch magnetic privacy filter blocking side-angle views.',
  },
  {
    id: 'laptop-usb-hub',
    category: 'lens-protector',
    forProductCategory: 'Laptops',
    name: '7-in-1 4K USB-C Dock',
    shortName: 'USB-C Hub',
    priceUgx: 135000,
    colorHex: '#64748b',
    pattern: 'matte',
    description: 'HDMI 4K60, 100W PD Pass-through, Gigabit Ethernet & SD Reader.',
  },
  {
    id: 'laptop-keyboard-skin',
    category: 'keyboard-skin',
    forProductCategory: 'Laptops',
    name: 'Silicone Keyboard Skin',
    shortName: 'Key Skin',
    priceUgx: 42000,
    colorHex: '#38bdf8',
    pattern: 'silicone',
    description: '0.18mm spill-proof & dust-proof molded TPU keyboard cover.',
  },
  {
    id: 'laptop-cooling-stand',
    category: 'cooling-stand',
    forProductCategory: 'Laptops',
    name: 'Aluminum Cooling Riser Stand',
    shortName: 'Cooling Stand',
    priceUgx: 125000,
    colorHex: '#94a3b8',
    pattern: 'matte',
    description: 'Ergonomic 18° ventilated aluminum stand boosting airflow & typing posture.',
  },
];

export const LAPTOP_COLOR_SWATCHES: ColorSwatch[] = [
  { id: 'none', label: 'Factory Metal', hex: 'transparent', isNone: true, pattern: 'none', accessoryId: 'lap-shell-matte' },
  { id: 'black', label: 'Obsidian Matte', hex: '#1c1f26', pattern: 'matte', accessoryId: 'lap-shell-matte' },
  { id: 'blue', label: 'Space Cobalt', hex: '#1e3a6d', pattern: 'silicone', accessoryId: 'lap-shell-cobalt' },
  { id: 'carbon', label: 'Carbon Weave', hex: '#262b36', pattern: 'carbon', accessoryId: 'lap-shell-carbon' },
  { id: 'clear', label: 'Frosted Clear', hex: '#d4dce6', pattern: 'clear', accessoryId: 'lap-shell-clear' },
  { id: 'sand', label: 'Titanium Sand', hex: '#8f8779', pattern: 'sand', accessoryId: 'lap-shell-sand' },
];

export const SELLER_LAPTOP_ADAPTERS: SellerAddonItem[] = [
  {
    id: 'seller-lap-100w-gan',
    kind: 'laptop-adapter',
    name: '100W GaN Dual USB-C Fast Charger',
    shortName: '100W GaN Brick',
    sellerName: SELLER_INFO.name,
    priceUgx: 185000,
    specs: 'Charge Laptop + Phone Simultaneously · UK 3-Pin',
    includedWithDevice: false,
    notIncludedNote: 'Sold separately · Same Seller',
    accentHex: '#38bdf8',
  },
  {
    id: 'seller-lap-65w-spare',
    kind: 'laptop-adapter',
    name: '65W Slim Spare USB-C Adapter',
    shortName: '65W Spare Adapter',
    sellerName: SELLER_INFO.name,
    priceUgx: 125000,
    specs: 'Office / Travel Spare Brick + 2m Braided Cable',
    includedWithDevice: false,
    notIncludedNote: 'Sold separately · Same Seller',
    accentHex: '#94a3b8',
  },
  {
    id: 'seller-lap-90w-universal',
    kind: 'laptop-adapter',
    name: '90W Universal Multi-Tip Travel Brick',
    shortName: '90W Travel Kit',
    sellerName: SELLER_INFO.name,
    priceUgx: 155000,
    specs: 'USB-C PD + Dell/HP Barrel Tips + Surge Shield',
    includedWithDevice: false,
    notIncludedNote: 'Sold separately · Same Seller',
    accentHex: '#f59e0b',
  },
];

export const SELLER_PHONE_ADAPTERS: SellerAddonItem[] = [
  {
    id: 'seller-ph-45w-pd',
    kind: 'phone-adapter',
    name: '45W Super Fast USB-C Wall Brick',
    shortName: '45W Wall Brick',
    sellerName: SELLER_INFO.name,
    priceUgx: 95000,
    specs: 'PPS Super Fast 2.0 + 5A Braided Cable',
    includedWithDevice: false,
    notIncludedNote: 'Sold separately · Same Seller',
    accentHex: '#38bdf8',
  },
  {
    id: 'seller-ph-65w-gan',
    kind: 'phone-adapter',
    name: '65W GaN 3-Port Travel Charger',
    shortName: '65W 3-Port GaN',
    sellerName: SELLER_INFO.name,
    priceUgx: 145000,
    specs: '2× USB-C + 1× USB-A · Compact Travel Plug',
    includedWithDevice: false,
    notIncludedNote: 'Sold separately · Same Seller',
    accentHex: '#a78bfa',
  },
  {
    id: 'seller-ph-magsafe-pad',
    kind: 'phone-adapter',
    name: '15W Magnetic Wireless Charging Pad',
    shortName: '15W Wireless Pad',
    sellerName: SELLER_INFO.name,
    priceUgx: 115000,
    specs: 'Snap-On Qi2 Aluminum Pad · 1.5m Cable',
    includedWithDevice: false,
    notIncludedNote: 'Sold separately · Same Seller',
    accentHex: '#34d399',
  },
  {
    id: 'seller-ph-powerbank',
    kind: 'phone-adapter',
    name: '20,000mAh 65W PD Fast Powerbank',
    shortName: '20K Powerbank',
    sellerName: SELLER_INFO.name,
    priceUgx: 165000,
    specs: 'Digital Percentage Display · 4 Full Phone Charges',
    includedWithDevice: false,
    notIncludedNote: 'Sold separately · Same Seller',
    accentHex: '#f4c84a',
  },
];

export const SELLER_AUDIO_AIRPODS: SellerAddonItem[] = [
  {
    id: 'seller-airpods-pro2',
    kind: 'airpods',
    name: 'Apple AirPods Pro (2nd Gen · USB-C)',
    shortName: 'AirPods Pro 2',
    sellerName: SELLER_INFO.name,
    priceUgx: 890000,
    specs: 'Active Noise Cancellation · MagSafe Case · 30h Battery',
    includedWithDevice: false,
    notIncludedNote: 'Not included with phone · Sold separately',
    accentHex: '#f8fafc',
    earbudStyle: 'pro',
  },
  {
    id: 'seller-airpods-3',
    kind: 'airpods',
    name: 'Apple AirPods (3rd Gen · MagSafe)',
    shortName: 'AirPods 3rd Gen',
    sellerName: SELLER_INFO.name,
    priceUgx: 620000,
    specs: 'Spatial Audio · Sweat & Water Resistant · 30h Case',
    includedWithDevice: false,
    notIncludedNote: 'Not included with phone · Sold separately',
    accentHex: '#f1f5f9',
    earbudStyle: 'stem',
  },
  {
    id: 'seller-galaxy-buds2pro',
    kind: 'airpods',
    name: 'Samsung Galaxy Buds2 Pro (Graphite)',
    shortName: 'Galaxy Buds2 Pro',
    sellerName: SELLER_INFO.name,
    priceUgx: 540000,
    specs: '24-bit Hi-Fi Audio · Intelligent ANC · IPX7',
    includedWithDevice: false,
    notIncludedNote: 'Not included with phone · Sold separately',
    accentHex: '#334155',
    earbudStyle: 'buds',
  },
  {
    id: 'seller-tecno-sonic',
    kind: 'airpods',
    name: 'Tecno Sonic 1 True Wireless Earbuds',
    shortName: 'Tecno Sonic Buds',
    sellerName: SELLER_INFO.name,
    priceUgx: 145000,
    specs: '50h Total Playtime · Dual-Mic ENC · Bluetooth 5.3',
    includedWithDevice: false,
    notIncludedNote: 'Not included with phone · Sold separately',
    accentHex: '#cbd5e1',
    earbudStyle: 'stem',
  },
];

export const CAR_UPGRADES: AccessoryItem[] = [
  // Exterior Body Wraps
  {
    id: 'car-obsidian-wrap',
    category: 'covers',
    forProductCategory: 'Cars',
    name: 'Satin Obsidian Body Wrap',
    shortName: 'Obsidian Satin',
    priceUgx: 2400000,
    colorHex: '#1d222c',
    pattern: 'matte',
    description: 'Full exterior satin wrap concealing minor clearcoat scratches.',
  },
  {
    id: 'car-ceramic-cobalt',
    category: 'covers',
    forProductCategory: 'Cars',
    name: 'Midnight Cobalt Metallic Wrap',
    shortName: 'Cobalt Wrap',
    priceUgx: 2650000,
    colorHex: '#1e3a8a',
    pattern: 'silicone',
    description: 'Deep metallic blue vinyl wrap with self-healing top coat.',
  },
  {
    id: 'car-emerald-wrap',
    category: 'covers',
    forProductCategory: 'Cars',
    name: 'British Emerald Metallic Wrap',
    shortName: 'Emerald Wrap',
    priceUgx: 2700000,
    colorHex: '#065f46',
    pattern: 'matte',
    description: 'Rich racing emerald metallic body film with satin clearcoat.',
  },
  {
    id: 'car-glacier-white',
    category: 'covers',
    forProductCategory: 'Cars',
    name: 'Pearl Glacier White Wrap',
    shortName: 'Glacier Pearl',
    priceUgx: 2550000,
    colorHex: '#dce3ec',
    pattern: 'clear',
    description: 'Showroom glacier white pearl wrap with high-gloss ceramic top.',
  },

  // Front Bumpers & Guards
  {
    id: 'car-front-splitter',
    category: 'front-bumper',
    forProductCategory: 'Cars',
    name: 'Carbon Sport Front Bumper Lip',
    shortName: 'Front Splitter',
    priceUgx: 1650000,
    colorHex: '#181c24',
    pattern: 'carbon',
    visualStyle: 'sport-splitter',
    description: 'Sculpted carbon-fiber front chin splitter with side aero canards.',
  },
  {
    id: 'car-front-bullbar',
    category: 'front-bumper',
    forProductCategory: 'Cars',
    name: 'Chrome Front Bull Bar Bumper',
    shortName: 'Front Bull Bar',
    priceUgx: 1950000,
    colorHex: '#cbd5e1',
    pattern: 'clear',
    visualStyle: 'bullbar',
    description: 'Heavy-duty stainless front bumper guard bar with twin LED fog pods.',
  },

  // Rear Bumpers & Diffusers
  {
    id: 'car-rear-diffuser',
    category: 'rear-bumper',
    forProductCategory: 'Cars',
    name: 'Aero Rear Bumper Diffuser + Quad Tips',
    shortName: 'Rear Diffuser',
    priceUgx: 1850000,
    colorHex: '#181c24',
    pattern: 'carbon',
    visualStyle: 'sport-diffuser',
    description: '5-fin performance rear bumper diffuser with quad chrome exhaust tips.',
  },
  {
    id: 'car-rear-guard',
    category: 'rear-bumper',
    forProductCategory: 'Cars',
    name: 'Rear Steel Bumper Guard & Step',
    shortName: 'Rear Bumper Bar',
    priceUgx: 1450000,
    colorHex: '#94a3b8',
    pattern: 'matte',
    visualStyle: 'rear-guard',
    description: 'Reinforced brushed-steel rear bumper bar with anti-slip step pad.',
  },

  // Tyres (Performance, All-Terrain, Executive)
  {
    id: 'car-tyres-sport',
    category: 'tyres',
    forProductCategory: 'Cars',
    name: 'P-Zero Sport Performance Tyres (Set of 4)',
    shortName: 'Sport Red-Line',
    priceUgx: 3400000,
    colorHex: '#ef4444',
    pattern: 'matte',
    visualStyle: 'sport-pzero',
    description: 'Low-profile radial performance tyres with red track sidewall stripe.',
  },
  {
    id: 'car-tyres-offroad',
    category: 'tyres',
    forProductCategory: 'Cars',
    name: 'All-Terrain Off-Road Tyres (Set of 4)',
    shortName: 'All-Terrain A/T',
    priceUgx: 3850000,
    colorHex: '#334155',
    pattern: 'carbon',
    visualStyle: 'all-terrain',
    description: 'Wide chunky knobby shoulder-lug tyres built for rough roads & highways.',
  },
  {
    id: 'car-tyres-whitewall',
    category: 'tyres',
    forProductCategory: 'Cars',
    name: 'Executive Luxury Whitewall Tyres',
    shortName: 'Luxury Whitewall',
    priceUgx: 3150000,
    colorHex: '#f1f5f9',
    pattern: 'clear',
    visualStyle: 'luxury-whitewall',
    description: 'Quiet comfort-touring tyres with crisp executive whitewall ring.',
  },

  // Alloy Rims
  {
    id: 'car-alloy-pack',
    category: 'lens-protector',
    forProductCategory: 'Cars',
    name: 'Gunmetal Forged Alloy Rims',
    shortName: 'Gunmetal Rims',
    priceUgx: 3200000,
    colorHex: '#475569',
    pattern: 'carbon',
    visualStyle: 'gunmetal',
    description: '19-inch satin gunmetal forged rims with deep outer lips.',
  },
  {
    id: 'car-alloy-bronze',
    category: 'lens-protector',
    forProductCategory: 'Cars',
    name: 'Motorsport Bronze Forged Rims',
    shortName: 'Bronze Rims',
    priceUgx: 3550000,
    colorHex: '#b48a54',
    pattern: 'sand',
    visualStyle: 'bronze',
    description: 'Champagne-bronze lightweight alloys with gold brake calipers.',
  },
  {
    id: 'car-alloy-chrome',
    category: 'lens-protector',
    forProductCategory: 'Cars',
    name: 'Diamond-Cut Chrome Alloys',
    shortName: 'Chrome Rims',
    priceUgx: 3350000,
    colorHex: '#e2e8f0',
    pattern: 'clear',
    visualStyle: 'chrome',
    description: 'High-polish mirror chrome multi-spoke executive wheel set.',
  },

  // Protection, Tint & Exterior Aero
  {
    id: 'car-ppf-ceramic',
    category: 'screen-guard',
    forProductCategory: 'Cars',
    name: '9H Ceramic + Scratch Buff',
    shortName: '9H Scratch Buff',
    priceUgx: 950000,
    colorHex: '#94a3b8',
    pattern: 'clear',
    visualStyle: 'ceramic-buff',
    description: 'Multi-stage paint correction removing hairline scratches + ceramic seal.',
  },
  {
    id: 'car-window-tint',
    category: 'screen-guard',
    forProductCategory: 'Cars',
    name: 'VIP Ceramic Limo Window Tint',
    shortName: 'Limo Glass Tint',
    priceUgx: 680000,
    colorHex: '#0f172a',
    pattern: 'matte',
    visualStyle: 'limo-tint',
    description: '99% UV-blocking obsidian ceramic cabin glass privacy tint.',
  },
  {
    id: 'car-gt-spoiler',
    category: 'car-aero',
    forProductCategory: 'Cars',
    name: 'Carbon GT Rear Wing Spoiler',
    shortName: 'GT Wing Spoiler',
    priceUgx: 1350000,
    colorHex: '#1e2430',
    pattern: 'carbon',
    visualStyle: 'gt-wing',
    description: 'Aerodynamic carbon rear deck wing mounted on anodized struts.',
  },
  {
    id: 'car-roof-rack',
    category: 'car-aero',
    forProductCategory: 'Cars',
    name: 'Aluminum Aero Roof Crossbars',
    shortName: 'Roof Rack Bars',
    priceUgx: 920000,
    colorHex: '#94a3b8',
    pattern: 'matte',
    visualStyle: 'roof-rack',
    description: 'Low-drag brushed aluminum roof luggage crossbars & clamps.',
  },
];

export const CASE_COLOR_SWATCHES: ColorSwatch[] = [
  { id: 'none', label: 'Factory Original', hex: 'transparent', isNone: true, pattern: 'none', accessoryId: 'carbon-case' },
  { id: 'black', label: 'Matte Black', hex: '#141720', pattern: 'matte', accessoryId: 'matte-black-case' },
  { id: 'blue', label: 'Cobalt Blue', hex: '#2f65eb', pattern: 'silicone', accessoryId: 'cobalt-blue-case' },
  { id: 'clear', label: 'Crystal MagSafe', hex: '#cbd5e1', pattern: 'clear', accessoryId: 'crystal-clear-case' },
  { id: 'sand', label: 'Titanium Sand', hex: '#d8c9b4', pattern: 'sand', accessoryId: 'matte-black-case' },
  { id: 'carbon', label: 'Carbon Weave', hex: '#2b344d', pattern: 'carbon', accessoryId: 'carbon-case' },
];

export function formatUgx(amount: number): string {
  return `UGX ${amount.toLocaleString('en-US')}`;
}

const CAR_NAME_BRAND_REGEX =
  /\b(mercedes|benz|c200|c250|c300|e250|e350|s500|gle|glc|gla|cla|ml350|toyota|harrier|prado|land\s*cruiser|rav4|rav-4|vitz|fielder|wish|premio|hilux|camry|corolla|kluger|vanguard|alphard|noah|voxy|ist|spacio|probox|mark\s*x|bmw|x3|x5|x6|audi|q5|q7|lexus|rx350|lx570|subaru|forester|impreza|outback|legacy|nissan|x-trail|xtrail|dual[i]?s|juke|patrol|navara|honda|cr-?v|fit|civic|accord|mazda|cx-?5|demio|axela|atenza|range\s*rover|land\s*rover|discovery|evoque|volkswagen|golf|tiguan|touareg|passat|ford|ranger|jeep|wrangler|cherokee|porsche|cayenne|macan|mitsubishi|pajero|outlander|isuzu|d-max|kia|sportage|sorento|hyundai|tucson|santa\s*fe|volvo|xc60|xc90|suzuki|swift|escudo|chevrolet|sedan|suv|wagon|pickup|coupe|hatchback|4x4|awd|amg)\b/i;

const LAPTOP_NAME_BRAND_REGEX =
  /\b(laptop|macbook|thinkpad|dell\s*xps|xps\s*1[34567]|latitude|inspiron|precision|elitebook|probook|pavilion|spectre|envy|omen|zenbook|vivobook|rog|ideapad|legion|yoga|surface\s*laptop|surface\s*pro|chromebook|notebook|ultrabook|workstation)\b/i;

export function resolveShowroomProductCategory(
  product?: Partial<Pick<PhoneProduct, 'category' | 'cameraLayout' | 'name' | 'brand'>> | null,
  rawCategoryFallback?: string
): string {
  if (!product) {
    const raw = (rawCategoryFallback || '').toLowerCase();
    if (/car|auto|vehicle|suv|sedan|truck|motor|bond/.test(raw)) return 'Cars';
    if (/laptop|notebook|macbook|pro\s*gear|computer/.test(raw)) return 'Laptops';
    if (/phone|smartphone|mobile|electronics/.test(raw)) return 'Phones';
    return rawCategoryFallback?.trim() || 'Phones';
  }
  if (product.cameraLayout === 'car') return 'Cars';
  if (product.cameraLayout === 'laptop') return 'Laptops';

  const catLower = (product.category || rawCategoryFallback || '').toLowerCase();
  if (/car|auto|vehicle|suv|sedan|truck|motor|bond/.test(catLower)) return 'Cars';
  if (/laptop|notebook|macbook|pro\s*gear|computer/.test(catLower)) return 'Laptops';

  const text = `${product.brand || ''} ${product.name || ''}`.trim();
  if (text && CAR_NAME_BRAND_REGEX.test(text)) return 'Cars';
  if (text && LAPTOP_NAME_BRAND_REGEX.test(text)) return 'Laptops';

  if (/phone|smartphone|mobile|electronics/.test(catLower)) return 'Phones';
  return product.category?.trim() || rawCategoryFallback?.trim() || 'Phones';
}

export function isCarProduct(
  product?: Partial<Pick<PhoneProduct, 'category' | 'cameraLayout' | 'name' | 'brand'>> | null
): boolean {
  return resolveShowroomProductCategory(product) === 'Cars';
}

export function isLaptopProduct(
  product?: Partial<Pick<PhoneProduct, 'category' | 'cameraLayout' | 'name' | 'brand'>> | null
): boolean {
  return resolveShowroomProductCategory(product) === 'Laptops';
}

export function isMercedesProduct(
  product?: Partial<Pick<PhoneProduct, 'id' | 'name' | 'brand'>> | null
): boolean {
  if (!product) return false;
  if (product.id === 'used-mercedes') return true;
  const hay = `${product.brand || ''} ${product.name || ''}`.toLowerCase();
  return hay.includes('mercedes') || /\bbenz\b/.test(hay);
}

export function isSameSellerAccountName(candidateName?: string, targetName?: string): boolean {
  const a = (candidateName || '').trim().toLowerCase();
  const b = (targetName || '').trim().toLowerCase();
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.includes('optitech') && b.includes('optitech')) return true;
  const cleanA = a.replace(/'s\s+showroom$/i, '').replace(/\s+store$/i, '').trim();
  const cleanB = b.replace(/'s\s+showroom$/i, '').replace(/\s+store$/i, '').trim();
  if (cleanA && cleanB && cleanA === cleanB) return true;
  return false;
}

export function normalizeShowroomProduct(
  product: PhoneProduct,
  defaultSeller?: { name?: string; location?: string; phone?: string }
): PhoneProduct {
  const resolvedCat = resolveShowroomProductCategory(product);
  const isCar = resolvedCat === 'Cars';
  const isLaptop = resolvedCat === 'Laptops';
  const isMerc = isMercedesProduct(product);

  const nextCameraLayout: PhoneProduct['cameraLayout'] = isCar
    ? 'car'
    : isLaptop
    ? 'laptop'
    : product.cameraLayout;

  const hasAnyGlb = Boolean(product.scanAssets?.glbStorageKey || product.scanAssets?.glbUrl);
  const fallbackCarGlb = isMerc
    ? '/assets/models/mercedes-c300-2019.glb'
    : '/assets/models/toyota-harrier-2018.glb';
  const fallbackCarImg = isMerc ? mercedesC300Img : toyotaHarrierImg;
  const fallbackLaptopImg = dellGen10Img;

  const nextScanAssets = isCar
    ? {
        ...product.scanAssets,
        glbUrl: hasAnyGlb ? product.scanAssets?.glbUrl : fallbackCarGlb,
        glbFileName:
          product.scanAssets?.glbFileName ||
          (isMerc ? 'mercedes-c300-2019.glb' : 'toyota-harrier-2018.glb'),
        heroPhotoUrl: product.scanAssets?.heroPhotoUrl || product.imageUrl || fallbackCarImg,
      }
    : product.scanAssets;

  return {
    ...product,
    category: isCar ? 'Cars' : isLaptop ? 'Laptops' : product.category || 'Phones',
    cameraLayout: nextCameraLayout,
    imageUrl: product.imageUrl || (isCar ? fallbackCarImg : isLaptop ? fallbackLaptopImg : product.imageUrl),
    sellerName: product.sellerName || defaultSeller?.name || SELLER_INFO.name,
    sellerLocation: product.sellerLocation || defaultSeller?.location || SELLER_INFO.address,
    sellerPhone: product.sellerPhone || defaultSeller?.phone || SELLER_INFO.phone,
    craftedUI: product.craftedUI
      ? {
          ...product.craftedUI,
          osFamily: isCar ? 'car' : isLaptop ? 'windows' : product.craftedUI.osFamily,
        }
      : product.craftedUI,
    scanAssets: nextScanAssets,
  };
}

