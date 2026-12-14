import obsidianHeroPenthouseImg from '../../assets/images/obsidian_hero_penthouse_chandelier_1797161030655.jpg';
import obsidianHotelBedroomImg from '../../assets/images/obsidian_5star_hotel_bedroom_1797161030858.jpg';
import obsidianKitchenImg from '../../assets/images/obsidian_modern_kitchen_category_1797161032721.jpg';
import obsidianFurnitureChairImg from '../../assets/images/obsidian_elegant_furniture_chair_1797161032500.jpg';
import obsidianOfficeImg from '../../assets/images/obsidian_premium_office_showroom_1797161033213.jpg';
import obsidianZanzibarResortImg from '../../assets/images/obsidian_zanzibar_overwater_resort_1797161033974.jpg';

import luxuryHorologyImg from '../../assets/images/luxury_horology_watches_vault_1797159860013.jpg';
import luxuryVillaKololoImg from '../../assets/images/luxury_architectural_villa_kololo_1797159860513.jpg';
import mercedesC300Img from '../../assets/images/product_mercedes_c300_1796463173656.jpg';
import kololoSalonImg from '../../assets/images/uganda_kololo_car_showroom_1797152716059.jpg';
import dellGen10Img from '../../assets/images/product_dell_gen10_1796463172928.jpg';
import slideFlagshipTechImg from '../../assets/images/slide_flagship_electronics_1796709444376.jpg';
import shopAvatarImg from '../../assets/images/shop_avatar_storefront_1796536643502.jpg';

import obsidianPopcornMachineImg from '../../assets/images/obsidian_popcorn_machine_showroom_1797188177176.jpg';
import obsidianRiceCookerImg from '../../assets/images/obsidian_rice_cooker_kitchen_1797188178461.jpg';
import obsidianWashingMachineImg from '../../assets/images/obsidian_bathroom_washing_machine_1797188178087.jpg';
import obsidianSparePartsImg from '../../assets/images/obsidian_spare_parts_showroom_1797188178173.jpg';
import obsidianClothesBoutiqueImg from '../../assets/images/obsidian_clothes_fashion_boutique_1797188179905.jpg';
import obsidianInteriorStudioImg from '../../assets/images/obsidian_interior_design_studio_1797188179947.jpg';
import fashionAtelierImg from '../../assets/images/detail_fashion_atelier_1796729987927.jpg';
import catSportsImg from '../../assets/images/cat_sports_1792162248219.jpg';
import nikeSneakerImg from '../../assets/images/nike_air_max_sneaker_1792162188936.jpg';
import doubleHeightLivingImg from '../../assets/images/estate_double_height_living_1797166915088.jpg';
import carAlloyWrapImg from '../../assets/images/lux_acc_car_alloy_wrap_1796532787357.jpg';
import catToolsImg from '../../assets/images/cat_tools_1792162209258.jpg';

import type { LuxuryShowroomCategory } from './luxuryForYouCatalog';

export type BrandFilterGroup =
  | 'All'
  | 'Tech & Auto'
  | 'Home & Interiors'
  | 'Hospitality & Estates'
  | 'Machinery & Parts'
  | 'Fashion & Lifestyle';

export interface BrandReviewItem {
  id: string;
  author: string;
  location: string;
  rating: number;
  dateLabel: string;
  verifiedItem: string;
  comment: string;
}

export interface ShowroomBrandProfile {
  id: string;
  name: string;
  handle: string;
  tagline: string;
  filterGroup: Exclude<BrandFilterGroup, 'All'>;
  primaryCategory: Exclude<LuxuryShowroomCategory, 'All'>;
  matchedCategories: Array<Exclude<LuxuryShowroomCategory, 'All'>>;
  dealsIn: string[];
  yearsExperience: number;
  foundedYear: number;
  clientsServedLabel: string;
  rating: number;
  reviewsCount: number;
  followersCount: number;
  location: string;
  fullAddress: string;
  phone: string;
  workingHoursShort: string;
  workingHoursFull: string;
  coverImageUrl: string;
  avatarImageUrl: string;
  story: string;
  guarantees: string[];
  reviews: BrandReviewItem[];
}

export const SHOWROOM_BRAND_PROFILES: ShowroomBrandProfile[] = [
  {
    id: 'brand-optitech-flagship',
    name: 'OptiTech Flagship Studio',
    handle: '@optitech',
    tagline: 'Authorized Flagship Electronics, Workstations & 3D Verified Devices',
    filterGroup: 'Tech & Auto',
    primaryCategory: 'Flagship Tech',
    matchedCategories: ['Flagship Tech', 'Office Spaces'],
    dealsIn: ['Flagship Laptops', 'Smartphones', 'Pro Workstations', 'GaN Accessories'],
    yearsExperience: 9,
    foundedYear: 2017,
    clientsServedLabel: '6,400+ verified buyers',
    rating: 4.9,
    reviewsCount: 428,
    followersCount: 14820,
    location: 'Kampala Road',
    fullAddress: 'Kampala Boulevard, Level 2, Shop 14, Kampala Road',
    phone: '+256 701 482 910',
    workingHoursShort: 'Open 8AM–8PM',
    workingHoursFull: 'Mon – Sat: 8:00 AM – 8:00 PM · Sun: 10:00 AM – 6:00 PM',
    coverImageUrl: slideFlagshipTechImg,
    avatarImageUrl: shopAvatarImg,
    story:
      'Founded in 2017 on Kampala Road, OptiTech pioneered hands-on diagnostic verification for executive laptops and flagship smartphones. Every device passes a 42-point hardware and battery health audit with a sealed 12-month store warranty.',
    guarantees: [
      '12-Month Official Store Warranty & Serial Verification',
      'Live In-Showroom Hardware Benchmark & Trade-In Valuation',
      'Same-Day Insured Delivery Across Greater Kampala',
    ],
    reviews: [
      {
        id: 'rev-ot-1',
        author: 'Ronald K.',
        location: 'Kololo, Kampala',
        rating: 5,
        dateLabel: '2 weeks ago',
        verifiedItem: 'Dell Latitude 7410 Pro',
        comment:
          'Inspected the exact unit in 3D before visiting Kampala Boulevard. Battery health and keyboard condition matched 100%.',
      },
      {
        id: 'rev-ot-2',
        author: 'Amina N.',
        location: 'Ntinda, Kampala',
        rating: 5,
        dateLabel: '1 month ago',
        verifiedItem: 'Samsung Galaxy S24 Ultra',
        comment:
          'Sealed titanium unit with instant warranty registration and smooth WhatsApp follow-up from their desk.',
      },
    ],
  },
  {
    id: 'brand-kololo-auto-lounge',
    name: 'Kololo Auto Lounge',
    handle: '@kololoautolounge',
    tagline: 'Executive Imports, Certified SUVs & Bespoke Luxury Motor Gallery',
    filterGroup: 'Tech & Auto',
    primaryCategory: 'Automotive',
    matchedCategories: ['Automotive'],
    dealsIn: ['Mercedes-Benz & BMW', 'Toyota Harrier & Prado', 'Certified Direct Imports'],
    yearsExperience: 11,
    foundedYear: 2015,
    clientsServedLabel: '1,950+ vehicles delivered',
    rating: 4.9,
    reviewsCount: 312,
    followersCount: 9640,
    location: 'Kololo Hill',
    fullAddress: 'Plot 24 Upper Kololo Terrace, Kololo, Kampala',
    phone: '+256 772 618 440',
    workingHoursShort: 'Open 8AM–7PM',
    workingHoursFull: 'Mon – Sat: 8:00 AM – 7:00 PM · Sun: Private Appointment',
    coverImageUrl: kololoSalonImg,
    avatarImageUrl: mercedesC300Img,
    story:
      'Kololo Auto Lounge curates low-mileage luxury sedans and executive SUVs sourced directly from Japan and the UK. Every vehicle is backed by verified customs paperwork, authentic mileage certificates, and an escorted test-drive lounge.',
    guarantees: [
      '140-Point Mechanical & Chassis Diagnostic Report',
      'Original URA Customs & Verified Logbook Transfer',
      'Private Escorted Test Drive & Flexible Trade-In Options',
    ],
    reviews: [
      {
        id: 'rev-ka-1',
        author: 'Dr. Emmanuel M.',
        location: 'Naguru, Kampala',
        rating: 5,
        dateLabel: '3 weeks ago',
        verifiedItem: 'Mercedes-Benz C300 AMG Line',
        comment:
          'Cleanest showroom floor in Kampala. Full auction sheet and URA clearance were ready on my first visit.',
      },
    ],
  },
  {
    id: 'brand-aura-interiors',
    name: 'Aura Interiors & Architecture',
    handle: '@aurainteriors',
    tagline: 'Turnkey Interior Design Studio, Bespoke Furniture & Architectural Living',
    filterGroup: 'Home & Interiors',
    primaryCategory: 'Interior Design',
    matchedCategories: ['Interior Design', 'Living Room', 'Furniture', 'Bedroom'],
    dealsIn: ['Turnkey Interior Design', 'Custom Living Suites', 'Architectural Lighting'],
    yearsExperience: 12,
    foundedYear: 2014,
    clientsServedLabel: '380+ luxury residences styled',
    rating: 5.0,
    reviewsCount: 246,
    followersCount: 11250,
    location: 'Acacia Avenue',
    fullAddress: 'Plot 19 Acacia Avenue, Kisementi, Kampala',
    phone: '+256 752 890 314',
    workingHoursShort: 'Open 9AM–7PM',
    workingHoursFull: 'Mon – Sat: 9:00 AM – 7:00 PM · Sun: 12:00 PM – 5:00 PM',
    coverImageUrl: obsidianInteriorStudioImg,
    avatarImageUrl: obsidianFurnitureChairImg,
    story:
      'With 12 years transforming residences across Kololo, Muyenga, and Entebbe, Aura Interiors pairs Italian marble finishes, warm hardwood joinery, and spatial 3D visualization so homeowners see every room before installation.',
    guarantees: [
      '3D Spatial Floorplan Preview Before Fabrication',
      'Hand-Selected Travertine, Walnut & Velvet Finishes',
      'White-Glove Delivery & On-Site Stylist Installation',
    ],
    reviews: [
      {
        id: 'rev-ai-1',
        author: 'Sarah & David T.',
        location: 'Muyenga, Kampala',
        rating: 5,
        dateLabel: '1 month ago',
        verifiedItem: 'Double-Height Living Suite',
        comment:
          'Their Acacia material studio made choosing stone and lighting effortless. Delivered ahead of schedule.',
      },
    ],
  },
  {
    id: 'brand-kampala-culinary',
    name: 'Kampala Culinary Studio',
    handle: '@kculinarystudio',
    tagline: 'Smart Kitchen Systems, Rice Cookers & Architectural Culinary Suites',
    filterGroup: 'Home & Interiors',
    primaryCategory: 'Kitchen',
    matchedCategories: ['Kitchen'],
    dealsIn: ['Smart Rice Cookers', 'Induction Islands', 'Built-In Ovens & Hoods'],
    yearsExperience: 8,
    foundedYear: 2018,
    clientsServedLabel: '3,100+ kitchens equipped',
    rating: 4.8,
    reviewsCount: 194,
    followersCount: 7430,
    location: 'Lugogo Mall',
    fullAddress: 'Lugogo House Wing B, Showfloor 04, Kampala',
    phone: '+256 704 221 980',
    workingHoursShort: 'Open 9AM–8PM',
    workingHoursFull: 'Mon – Sun: 9:00 AM – 8:00 PM',
    coverImageUrl: obsidianKitchenImg,
    avatarImageUrl: obsidianRiceCookerImg,
    story:
      'Kampala Culinary Studio blends European built-in kitchen craftsmanship with precision countertop appliances—from digital fuzzy-logic rice cookers to marble island cooktops—backed by local spare parts and technician installation.',
    guarantees: [
      '2-Year Appliance & Heating Element Warranty',
      'Live Culinary Demo Counter Inside Lugogo Showroom',
      'Certified Technician Fit-Out & Gas/Electrical Safety Check',
    ],
    reviews: [
      {
        id: 'rev-kc-1',
        author: 'Grace B.',
        location: 'Bugolobi, Kampala',
        rating: 5,
        dateLabel: '10 days ago',
        verifiedItem: 'Smart Digital Rice Cooker Pro',
        comment:
          'Tested the steam valve and non-stick ceramic pot right in the showroom. Worth every shilling.',
      },
    ],
  },
  {
    id: 'brand-serena-hospitality',
    name: 'Serena & Horizon Resorts',
    handle: '@horizonresorts',
    tagline: 'Five-Star Hotel Suites, Lakefront Resorts & Curated Executive Stays',
    filterGroup: 'Hospitality & Estates',
    primaryCategory: 'Hotels & Resorts',
    matchedCategories: ['Hotels & Resorts'],
    dealsIn: ['Presidential Suites', 'Overwater & Beach Resorts', 'Executive Conference Stays'],
    yearsExperience: 18,
    foundedYear: 2008,
    clientsServedLabel: '42,000+ luxury nights hosted',
    rating: 5.0,
    reviewsCount: 684,
    followersCount: 22140,
    location: 'Nakasero & Entebbe',
    fullAddress: 'Kintu Road, Nakasero Hill, Kampala',
    phone: '+256 776 900 500',
    workingHoursShort: 'Open 24/7',
    workingHoursFull: 'Open 24 Hours · 7 Days Concierge & Instant Suite Check-In',
    coverImageUrl: obsidianZanzibarResortImg,
    avatarImageUrl: obsidianHotelBedroomImg,
    story:
      'For 18 years, Serena & Horizon Resorts has set East Africa’s benchmark in private hospitality—connecting Kampala’s diplomatic suites, Entebbe lakeside escapes, and Zanzibar overwater villas under one 24/7 concierge desk.',
    guarantees: [
      'Instant Verified Suite Confirmation & Best-Rate Direct Desk',
      '24/7 Chauffeur Airport Transfer & Private Butler Service',
      '360° True-to-Suite Walkthroughs Before You Reserve',
    ],
    reviews: [
      {
        id: 'rev-sh-1',
        author: 'Kenneth O.',
        location: 'Nairobi / Kampala',
        rating: 5,
        dateLabel: '2 weeks ago',
        verifiedItem: 'Executive Penthouse Suite',
        comment:
          'The suite matched the 3D tour down to the chandelier lighting and terrace view. Seamless WhatsApp check-in.',
      },
    ],
  },
  {
    id: 'brand-apex-machinery',
    name: 'Apex Commercial Machinery',
    handle: '@apexmachinery',
    tagline: 'Heavy-Duty Popcorn Machines, Commercial Kitchen & Industrial Equipment',
    filterGroup: 'Machinery & Parts',
    primaryCategory: 'Machinery',
    matchedCategories: ['Machinery'],
    dealsIn: ['Commercial Popcorn Machines', 'Juice & Ice Cream Makers', 'Industrial Generators'],
    yearsExperience: 14,
    foundedYear: 2012,
    clientsServedLabel: '2,800+ businesses equipped',
    rating: 4.8,
    reviewsCount: 219,
    followersCount: 6390,
    location: 'Industrial Area',
    fullAddress: 'Plot 52, 6th Street Industrial Area, Kampala',
    phone: '+256 702 334 510',
    workingHoursShort: 'Open 8AM–6PM',
    workingHoursFull: 'Mon – Sat: 8:00 AM – 6:00 PM · Sun: Closed',
    coverImageUrl: obsidianPopcornMachineImg,
    avatarImageUrl: catToolsImg,
    story:
      'Apex Commercial Machinery has outfitted cinemas, cafes, bakeries, and agro-processors across Uganda for 14 years. Every commercial machine is live-tested with power calibration and backed by in-house spare components.',
    guarantees: [
      'Live Machine Commissioning & Operator Training Included',
      '18-Month Commercial Motor & Heating Warranty',
      'Stocked Genuine Spare Parts & On-Site Technician Support',
    ],
    reviews: [
      {
        id: 'rev-am-1',
        author: 'Josephine W.',
        location: 'Jinja Road, Kampala',
        rating: 5,
        dateLabel: '3 weeks ago',
        verifiedItem: 'Cinema Pro Popcorn Machine 16oz',
        comment:
          'They ran a full kettle demo before dispatch and trained my staff in 20 minutes. Running non-stop since.',
      },
    ],
  },
  {
    id: 'brand-europarts-precision',
    name: 'EuroParts OEM Precision',
    handle: '@europartsug',
    tagline: 'Genuine Automotive Spare Parts, Performance Brakes & Alloy Wheel Kits',
    filterGroup: 'Machinery & Parts',
    primaryCategory: 'Spare Parts',
    matchedCategories: ['Spare Parts'],
    dealsIn: ['OEM Brake & Suspension Kits', 'German & Japanese Filters', 'Forged Alloy Wheels'],
    yearsExperience: 13,
    foundedYear: 2013,
    clientsServedLabel: '9,200+ workshops supplied',
    rating: 4.9,
    reviewsCount: 356,
    followersCount: 10410,
    location: 'Nakawa Hub',
    fullAddress: 'Nakawa Auto Plaza, Block C, Kampala',
    phone: '+256 774 512 889',
    workingHoursShort: 'Open 8AM–6:30PM',
    workingHoursFull: 'Mon – Sat: 8:00 AM – 6:30 PM · Sun: 10:00 AM – 2:00 PM',
    coverImageUrl: obsidianSparePartsImg,
    avatarImageUrl: carAlloyWrapImg,
    story:
      'Specializing in VIN-matched genuine OEM parts for Mercedes, Toyota, BMW, and Range Rover models, EuroParts eliminates counterfeit risk with barcode-verified German and Japanese factory imports.',
    guarantees: [
      'VIN / Chassis Number Exact Fitment Verification',
      '100% Genuine Sealed OEM Part Authenticity Promise',
      'Express Boda & Upcountry Courier Dispatch Within 2 Hours',
    ],
    reviews: [
      {
        id: 'rev-ep-1',
        author: 'Ivan S.',
        location: 'Ntinda, Kampala',
        rating: 5,
        dateLabel: '1 week ago',
        verifiedItem: 'Brembo Performance Brake & Rotor Kit',
        comment:
          'Sent my chassis number on WhatsApp and they confirmed exact caliper fitment in 5 minutes. Zero guesswork.',
      },
    ],
  },
  {
    id: 'brand-maison-lumiere',
    name: 'Maison Lumière Couture',
    handle: '@maisonlumiere',
    tagline: 'Luxury Ready-to-Wear, Bespoke Tailoring & Private Styling Lounge',
    filterGroup: 'Fashion & Lifestyle',
    primaryCategory: 'Clothes',
    matchedCategories: ['Clothes', 'Beauty & Spa'],
    dealsIn: ['Bespoke Tuxedos & Suits', 'Evening Couture', 'Designer Footwear & Leather'],
    yearsExperience: 10,
    foundedYear: 2016,
    clientsServedLabel: '4,100+ bespoke fittings',
    rating: 4.9,
    reviewsCount: 278,
    followersCount: 8910,
    location: 'Kololo Terrace',
    fullAddress: 'Plot 11 Acacia Place, Kololo, Kampala',
    phone: '+256 706 774 210',
    workingHoursShort: 'Open 10AM–8PM',
    workingHoursFull: 'Mon – Sun: 10:00 AM – 8:00 PM',
    coverImageUrl: obsidianClothesBoutiqueImg,
    avatarImageUrl: fashionAtelierImg,
    story:
      'Maison Lumière unites Italian wool tailoring, contemporary East African elegance, and private dressing suites. Clients explore silhouettes in 3D before booking in-boutique measurements or concierge delivery.',
    guarantees: [
      'Complimentary Master Tailor Hemming & Fit Adjustment',
      '100% Authentic Luxury Fabrics & Silk Linings',
      'Private VIP Styling Lounge by Appointment',
    ],
    reviews: [
      {
        id: 'rev-ml-1',
        author: 'Patricia A.',
        location: 'Kololo, Kampala',
        rating: 5,
        dateLabel: '2 weeks ago',
        verifiedItem: 'Obsidian Silk Evening Collection',
        comment:
          'Stunning tailoring and attentive stylists. The drape looked even better in person than in the 3D gallery.',
      },
    ],
  },
  {
    id: 'brand-vela-bath-spa',
    name: 'Vela Bath & Smart Laundry',
    handle: '@velabathspa',
    tagline: 'Smart Front-Load Washing Machines, Jacuzzi Suites & European Bathware',
    filterGroup: 'Home & Interiors',
    primaryCategory: 'Bathroom',
    matchedCategories: ['Bathroom'],
    dealsIn: ['Smart Washing Machines', 'Freestanding Tubs', 'Thermostatic Rain Showers'],
    yearsExperience: 7,
    foundedYear: 2019,
    clientsServedLabel: '1,840+ bath suites fitted',
    rating: 4.8,
    reviewsCount: 162,
    followersCount: 5720,
    location: 'Ntinda Complex',
    fullAddress: 'Ntinda Capital Shoppers Annex, Unit 9, Kampala',
    phone: '+256 751 402 619',
    workingHoursShort: 'Open 9AM–7PM',
    workingHoursFull: 'Mon – Sat: 9:00 AM – 7:00 PM · Sun: 11:00 AM – 4:00 PM',
    coverImageUrl: obsidianWashingMachineImg,
    avatarImageUrl: obsidianOfficeImg,
    story:
      'Vela transforms home laundry rooms and spa bathrooms with energy-efficient inverter washer-dryers, stone soaking tubs, and brushed brass sanitaryware—delivered with certified plumbing setup.',
    guarantees: [
      '10-Year Direct-Drive Inverter Motor Warranty',
      'Free Plumbing & Drainage Hookup in Kampala',
      'Water-Saving Smart Sensor Diagnostics',
    ],
    reviews: [
      {
        id: 'rev-vb-1',
        author: 'Brenda K.',
        location: 'Kira, Wakiso',
        rating: 5,
        dateLabel: '3 weeks ago',
        verifiedItem: 'AI Steam Inverter Washer-Dryer 12kg',
        comment:
          'Whisper-quiet spin cycle and their technician installed and leveled it the same afternoon.',
      },
    ],
  },
  {
    id: 'brand-crown-horizon-estates',
    name: 'Crown Horizon Estates',
    handle: '@crownhorizon',
    tagline: 'Architectural Villas, Lakeview Penthouses & Verified Title Properties',
    filterGroup: 'Hospitality & Estates',
    primaryCategory: 'Real Estate',
    matchedCategories: ['Real Estate', 'Office Spaces'],
    dealsIn: ['Kololo & Naguru Villas', 'Penthouse Residences', 'Grade-A Office Suites'],
    yearsExperience: 15,
    foundedYear: 2011,
    clientsServedLabel: '620+ prime titles closed',
    rating: 5.0,
    reviewsCount: 289,
    followersCount: 16520,
    location: 'Naguru & Munyonyo',
    fullAddress: 'Plot 8 Summit View Road, Naguru, Kampala',
    phone: '+256 772 910 304',
    workingHoursShort: 'Open 8AM–7PM',
    workingHoursFull: 'Mon – Sat: 8:00 AM – 7:00 PM · Sun: Private Site Tours',
    coverImageUrl: luxuryVillaKololoImg,
    avatarImageUrl: doubleHeightLivingImg,
    story:
      'Crown Horizon Estates has represented Uganda’s premier residential estates and commercial developments for 15 years, offering full legal due diligence, private helicopter or chauffeur viewings, and immersive 3D home tours.',
    guarantees: [
      'Verified Freehold / Mailo Title Search Included',
      'Private On-Site Viewing with Senior Property Advisor',
      'Transparent Escrow & Structured Milestone Payment Plans',
    ],
    reviews: [
      {
        id: 'rev-ch-1',
        author: 'Eng. Samuel L.',
        location: 'Munyonyo, Kampala',
        rating: 5,
        dateLabel: '1 month ago',
        verifiedItem: 'Kololo Architectural Villa',
        comment:
          'Being able to walk through the double-height living area in 3D before flying in from London saved weeks.',
      },
    ],
  },
  {
    id: 'brand-chronos-vault',
    name: 'Chronos Vault Horology',
    handle: '@chronosvault',
    tagline: 'Certified Swiss Timepieces, Heritage Chronographs & Private Vault Viewing',
    filterGroup: 'Fashion & Lifestyle',
    primaryCategory: 'Watches & Jewelry',
    matchedCategories: ['Watches & Jewelry', 'Yachts & Aviation'],
    dealsIn: ['Swiss Automatic Watches', 'Certified Pre-Owned Vault', 'Bespoke Straps & Servicing'],
    yearsExperience: 16,
    foundedYear: 2010,
    clientsServedLabel: '1,420+ collector pieces placed',
    rating: 5.0,
    reviewsCount: 185,
    followersCount: 13180,
    location: 'Kampala Boulevard',
    fullAddress: 'Kampala Boulevard Penthouse Gallery, Suite 402',
    phone: '+256 700 845 991',
    workingHoursShort: 'Open 10AM–7PM',
    workingHoursFull: 'Mon – Sat: 10:00 AM – 7:00 PM · Private Vault by Request',
    coverImageUrl: luxuryHorologyImg,
    avatarImageUrl: obsidianHeroPenthouseImg,
    story:
      'Chronos Vault is Kampala’s dedicated horology salon for collectors and first-time buyers alike. Every timepiece undergoes Swiss watchmaker movement authentication and comes with original box, papers, and 24-month mechanical coverage.',
    guarantees: [
      'Master Watchmaker Movement & Serial Certification',
      '24-Month Mechanical Accuracy & Waterproof Guarantee',
      'Discreet Armored Courier or Private Salon Handover',
    ],
    reviews: [
      {
        id: 'rev-cv-1',
        author: 'Denis R.',
        location: 'Nakasero, Kampala',
        rating: 5,
        dateLabel: '2 months ago',
        verifiedItem: 'Heritage Tourbillon Automatic',
        comment:
          'Unmatched authenticity standards. They demonstrated the movement amplitude right in front of me.',
      },
    ],
  },
  {
    id: 'brand-kinetic-sport',
    name: 'Kinetic Sport & Wellness',
    handle: '@kineticsport',
    tagline: 'Executive Home Gyms, Authentic Sneakers & Recovery Tech Showrooms',
    filterGroup: 'Fashion & Lifestyle',
    primaryCategory: 'Sports & Gym',
    matchedCategories: ['Sports & Gym'],
    dealsIn: ['Smart Treadmills & Racks', 'Authentic Performance Sneakers', 'Home Recovery Tech'],
    yearsExperience: 6,
    foundedYear: 2020,
    clientsServedLabel: '2,350+ athletes & gyms equipped',
    rating: 4.8,
    reviewsCount: 147,
    followersCount: 4980,
    location: 'Bugolobi Village',
    fullAddress: 'Village Mall, Ground Floor Atrium, Bugolobi, Kampala',
    phone: '+256 759 114 820',
    workingHoursShort: 'Open 9AM–8PM',
    workingHoursFull: 'Mon – Sun: 9:00 AM – 8:00 PM',
    coverImageUrl: catSportsImg,
    avatarImageUrl: nikeSneakerImg,
    story:
      'Kinetic Sport outfits private home gyms, boutique wellness studios, and runners across Kampala with commercial-grade cardio equipment and 100% authentic performance footwear.',
    guarantees: [
      'In-Home Gym Floor Assembly & Calibration',
      'Verified Original Footwear Box & SKU Guarantee',
      '12-Month Commercial Frame & Motor Service Cover',
    ],
    reviews: [
      {
        id: 'rev-ks-1',
        author: 'Allan M.',
        location: 'Bugolobi, Kampala',
        rating: 5,
        dateLabel: '12 days ago',
        verifiedItem: 'Pro Carbon Running & Home Rack Bundle',
        comment:
          'Zero fakes, super knowledgeable team, and they assembled my home power rack cleanly in under an hour.',
      },
    ],
  },
];

export const BRAND_FILTER_GROUPS: BrandFilterGroup[] = [
  'All',
  'Tech & Auto',
  'Home & Interiors',
  'Hospitality & Estates',
  'Machinery & Parts',
  'Fashion & Lifestyle',
];

export function formatFollowerCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return count.toLocaleString();
}
