import obsidianHeroPenthouseImg from '../../assets/images/obsidian_hero_penthouse_chandelier_1797161030655.jpg';
import obsidianHotelBedroomImg from '../../assets/images/obsidian_5star_hotel_bedroom_1797161030858.jpg';
import obsidianKitchenImg from '../../assets/images/obsidian_modern_kitchen_category_1797161032721.jpg';
import obsidianFurnitureChairImg from '../../assets/images/obsidian_elegant_furniture_chair_1797161032500.jpg';
import obsidianOfficeImg from '../../assets/images/obsidian_premium_office_showroom_1797161033213.jpg';
import obsidianZanzibarResortImg from '../../assets/images/obsidian_zanzibar_overwater_resort_1797161033974.jpg';

import luxuryHotelPenthouseImg from '../../assets/images/luxury_hotel_penthouse_suite_1797159858312.jpg';
import luxuryHotelLobbyImg from '../../assets/images/luxury_boutique_hotel_lobby_1797159860238.jpg';
import luxuryHorologyImg from '../../assets/images/luxury_horology_watches_vault_1797159860013.jpg';
import luxurySuperyachtImg from '../../assets/images/luxury_superyacht_marina_deck_1797159861727.jpg';
import luxuryVillaKololoImg from '../../assets/images/luxury_architectural_villa_kololo_1797159860513.jpg';
import luxuryPrivateJetImg from '../../assets/images/luxury_private_jet_cabin_1797159861999.jpg';

import modernHouseVillaImg from '../../assets/images/modern_house_villa_1792162088517.jpg';
import heroPenthouseImg from '../../assets/images/hero_penthouse_shopping_1792162063058.jpg';
import realEstateInteriorImg from '../../assets/images/detail_realestate_interior_1796729986360.jpg';
import realEstateSuiteImg from '../../assets/images/detail_realestate_suite_1796729986570.jpg';

import mercedesC300Img from '../../assets/images/product_mercedes_c300_1796463173656.jpg';
import toyotaHarrierImg from '../../assets/images/product_toyota_harrier_1796463172559.jpg';
import kololoSalonImg from '../../assets/images/uganda_kololo_car_showroom_1797152716059.jpg';

import dellGen10Img from '../../assets/images/product_dell_gen10_1796463172928.jpg';
import hikeNotebookImg from '../../assets/images/product_hike_notebook_1796463172162.jpg';
import s24UltraImg from '../../assets/images/samsung_s24_ultra_1792162088141.jpg';
import iphone11Img from '../../assets/images/product_iphone11_promax_1796463170762.jpg';

import sofaLuxuryImg from '../../assets/images/sofa_l_shaped_luxury_1792162104101.jpg';
import diningTableImg from '../../assets/images/modern_dining_table_1792162188273.jpg';
import homeLivingCraftImg from '../../assets/images/detail_homeliving_craft_1796729988593.jpg';

import fashionAtelierImg from '../../assets/images/detail_fashion_atelier_1796729987927.jpg';
import solarSystemImg from '../../assets/images/solar_power_system_1792162189083.jpg';
import greenEnergyDetailImg from '../../assets/images/detail_greenenergy_system_1796729988800.jpg';
import shopAvatarImg from '../../assets/images/shop_avatar_storefront_1796536643502.jpg';

import obsidianPopcornMachineImg from '../../assets/images/obsidian_popcorn_machine_showroom_1797188177176.jpg';
import obsidianRiceCookerImg from '../../assets/images/obsidian_rice_cooker_kitchen_1797188178461.jpg';
import obsidianWashingMachineImg from '../../assets/images/obsidian_bathroom_washing_machine_1797188178087.jpg';
import obsidianSparePartsImg from '../../assets/images/obsidian_spare_parts_showroom_1797188178173.jpg';
import obsidianClothesBoutiqueImg from '../../assets/images/obsidian_clothes_fashion_boutique_1797188179905.jpg';
import obsidianInteriorStudioImg from '../../assets/images/obsidian_interior_design_studio_1797188179947.jpg';

import carAlloyWrapImg from '../../assets/images/lux_acc_car_alloy_wrap_1796532787357.jpg';
import carBumperKitImg from '../../assets/images/lux_acc_car_bumper_kit_1796533843910.jpg';
import carTyresKitImg from '../../assets/images/lux_acc_car_tyres_kit_1796533844622.jpg';
import catToolsImg from '../../assets/images/cat_tools_1792162209258.jpg';
import catFoodImg from '../../assets/images/cat_food_1792162249427.jpg';
import catBeautyImg from '../../assets/images/cat_beauty_1792162247715.jpg';
import catSportsImg from '../../assets/images/cat_sports_1792162248219.jpg';
import catFashionImg from '../../assets/images/cat_fashion_1792162209444.jpg';
import nikeSneakerImg from '../../assets/images/nike_air_max_sneaker_1792162188936.jpg';
import slideCoutureImg from '../../assets/images/slide_couture_living_1796709447313.jpg';
import slideAutoImg from '../../assets/images/slide_luxury_automotive_1796709442447.jpg';
import entebbeCarBondImg from '../../assets/images/uganda_entebbe_road_car_bond_1797152717146.jpg';
import nakawaCarBondImg from '../../assets/images/uganda_nakawa_car_bond_1797152716374.jpg';
import tecnoCamon20Img from '../../assets/images/product_tecno_camon20_1796463172058.jpg';
import airpodsProImg from '../../assets/images/lux_acc_airpods_pro_1796532785593.jpg';
import ganChargerImg from '../../assets/images/lux_acc_gan_charger_1796532785118.jpg';
import electronicsMacroImg from '../../assets/images/detail_electronics_macro_1796729986640.jpg';
import slideFlagshipTechImg from '../../assets/images/slide_flagship_electronics_1796709444376.jpg';
import loungeChair3DImg from '../../assets/images/modern_lounge_chair_3d_1792162062861.jpg';
import doubleHeightLivingImg from '../../assets/images/estate_double_height_living_1797166915088.jpg';
import fineDiningSalonImg from '../../assets/images/hotel_fine_dining_salon_1797166910897.jpg';
import presidentialLivingImg from '../../assets/images/hotel_presidential_living_1797166911912.jpg';

import type { PrivateShowroomItem } from './showroomHubStore';
import { TWENTY_FOUR_HOURS_MS } from './showroomHubStore';

export type LuxuryShowroomCategory =
  | 'All'
  | 'Living Room'
  | 'Bedroom'
  | 'Kitchen'
  | 'Real Estate'
  | 'Hotels & Resorts'
  | 'Interior Design'
  | 'Bathroom'
  | 'Spare Parts'
  | 'Machinery'
  | 'Clothes'
  | 'Automotive'
  | 'Furniture'
  | 'Office Spaces'
  | 'Watches & Jewelry'
  | 'Yachts & Aviation'
  | 'Flagship Tech'
  | 'Beauty & Spa'
  | 'Sports & Gym'
  | 'Couture & Energy';

export type BadgeTone =
  | 'indigo'
  | 'blue'
  | 'emerald'
  | 'purple'
  | 'steel'
  | 'amber'
  | 'gold'
  | 'cyan'
  | 'rose'
  | 'teal';

export type CtaIconType =
  | 'cube'
  | 'play'
  | 'home'
  | 'cart'
  | 'briefcase'
  | 'plane'
  | 'car'
  | 'watch'
  | 'anchor'
  | 'laptop'
  | 'sparkles'
  | 'wrench'
  | 'factory'
  | 'bath'
  | 'shirt'
  | 'palette'
  | 'dumbbell'
  | 'utensils';

export interface TopCategoryTile {
  id: Exclude<LuxuryShowroomCategory, 'All'>;
  label: string;
  imageUrl: string;
  icon:
    | 'sofa'
    | 'bed'
    | 'kitchen'
    | 'home'
    | 'hotel'
    | 'interior'
    | 'bath'
    | 'parts'
    | 'machine'
    | 'clothes'
    | 'car'
    | 'furniture'
    | 'office'
    | 'watch'
    | 'yacht'
    | 'tech'
    | 'beauty'
    | 'sports';
  primary?: boolean;
}

export interface SubCategoryFilterOption {
  id: string;
  label: string;
  /** Keywords matched against subCategory, subCategories, title, subtitle, category */
  keywords?: string[];
  /** Optional target category filter when selected from 'All' or cross-category shortcuts */
  crossCategories?: Array<Exclude<LuxuryShowroomCategory, 'All'>>;
}

export const SUBCATEGORY_FILTERS_BY_CATEGORY: Record<
  LuxuryShowroomCategory,
  SubCategoryFilterOption[]
> = {
  All: [
    { id: 'all', label: 'All Spaces' },
    {
      id: 'interior-design',
      label: 'Interior Design',
      keywords: ['interior design', 'material studio', 'turnkey', 'architectural living'],
      crossCategories: ['Interior Design'],
    },
    {
      id: 'rice-cookers',
      label: 'Rice Cookers',
      keywords: ['rice cooker', 'induction', 'culinary'],
    },
    {
      id: 'popcorn-machines',
      label: 'Popcorn Machines',
      keywords: ['popcorn', 'cinema', 'concession'],
    },
    {
      id: 'washing-machines',
      label: 'Washing Machines',
      keywords: ['washing machine', 'washer', 'laundry', 'dryer'],
    },
    {
      id: 'spare-parts',
      label: 'Spare Parts',
      keywords: ['brake', 'turbo', 'alloy', 'bumper', 'tyre', 'suspension', 'spare'],
      crossCategories: ['Spare Parts'],
    },
    {
      id: 'machinery',
      label: 'Machinery',
      keywords: ['machine', 'machinery', 'power tool', 'generator', 'cnc', 'espresso'],
      crossCategories: ['Machinery'],
    },
    {
      id: 'clothes',
      label: 'Designer Clothes',
      keywords: ['clothes', 'boutique', 'tailor', 'suit', 'sneaker', 'couture', 'fashion'],
      crossCategories: ['Clothes'],
    },
    {
      id: 'spa-bathrooms',
      label: 'Spa Bathrooms',
      keywords: ['bathroom', 'spa', 'rainfall', 'vanity'],
      crossCategories: ['Bathroom'],
    },
    {
      id: '3d-cars',
      label: '3D Cars & Bonds',
      keywords: ['mercedes', 'harrier', 'car', 'suv', 'bond', 'salon'],
      crossCategories: ['Automotive'],
    },
    {
      id: '3d-laptops',
      label: '3D Laptops',
      keywords: ['laptop', 'dell', 'notebook', 'elitebook'],
    },
    {
      id: '3d-phones',
      label: '3D Smartphones',
      keywords: ['iphone', 'galaxy', 's24', 'tecno', 'camon', 'smartphone'],
    },
    {
      id: 'luxury-furniture',
      label: 'Sofas & Chairs',
      keywords: ['sofa', 'chair', 'dining', 'furniture'],
      crossCategories: ['Furniture'],
    },
  ],
  'Living Room': [
    { id: 'all', label: 'All Living & Home' },
    {
      id: 'interior-design',
      label: 'Interior Design',
      keywords: ['interior design', 'material studio', 'double-height', 'turnkey'],
      crossCategories: ['Interior Design'],
    },
    { id: 'sofas', label: 'L-Shaped Sofas', keywords: ['sofa', 'velvet', 'lounge'] },
    { id: 'penthouse', label: 'Penthouse Living', keywords: ['penthouse', 'chandelier', 'modern showroom'] },
    {
      id: 'chairs',
      label: 'Lounge Chairs',
      keywords: ['chair', 'sculptural', 'furniture'],
      crossCategories: ['Furniture'],
    },
    {
      id: 'dining',
      label: 'Dining Suites',
      keywords: ['dining', 'walnut'],
    },
  ],
  Bedroom: [
    { id: 'all', label: 'All Bedrooms' },
    {
      id: 'interior-design',
      label: 'Bedroom Interior Design',
      keywords: ['presidential', 'suite', 'interior design'],
      crossCategories: ['Interior Design'],
    },
    { id: 'master-suites', label: 'Master Suites', keywords: ['5-star', 'hotel', 'suite', 'bedroom'] },
    { id: 'resorts', label: 'Resort Villas', keywords: ['resort', 'zanzibar', 'overwater'] },
  ],
  Kitchen: [
    { id: 'all', label: 'All Kitchen' },
    { id: 'rice-cookers', label: 'Rice Cookers', keywords: ['rice cooker', 'induction'] },
    { id: 'chef-kitchens', label: 'Chef Kitchens', keywords: ['chef', 'obsidian', 'marble', 'island'] },
    { id: 'dining-kitchen', label: 'Dining & Islands', keywords: ['dining', 'walnut', 'espresso', 'oven'] },
    {
      id: 'kitchen-interior',
      label: 'Interior Design',
      keywords: ['interior design', 'fine dining'],
      crossCategories: ['Interior Design'],
    },
  ],
  Bathroom: [
    { id: 'all', label: 'All Bathroom' },
    { id: 'washing-machines', label: 'Washing Machines', keywords: ['washing machine', 'front-load', 'inverter'] },
    { id: 'laundry-towers', label: 'Washer-Dryer Towers', keywords: ['tower', 'heat-pump', 'dryer', 'laundry'] },
    { id: 'spa-suites', label: 'Obsidian Spa Suites', keywords: ['spa', 'rainfall', 'marble bathroom', 'vanity'] },
  ],
  'Interior Design': [
    { id: 'all', label: 'All Interior Design' },
    { id: 'material-studio', label: 'Material Studios', keywords: ['material studio', 'walnut', 'marble'] },
    { id: 'living-concepts', label: 'Living Concepts', keywords: ['double-height', 'living', 'penthouse'] },
    { id: 'hospitality', label: 'Dining & Hospitality', keywords: ['fine dining', 'hospitality', 'lounge'] },
    { id: 'turnkey', label: 'Presidential Turnkey', keywords: ['presidential', 'turnkey', 'residence'] },
  ],
  'Spare Parts': [
    { id: 'all', label: 'All Spare Parts' },
    { id: 'brakes-turbo', label: 'Brakes & Turbo', keywords: ['brake', 'ceramic', 'turbo', 'piston'] },
    { id: 'alloy-wheels', label: 'Alloy Wheels & Wraps', keywords: ['alloy', 'wheel', 'wrap', 'forged'] },
    { id: 'aero-bumpers', label: 'Aero Bumper Kits', keywords: ['bumper', 'grille', 'aero', 'body kit'] },
    { id: 'tyres-suspension', label: 'Tyres & Suspension', keywords: ['tyre', 'tire', 'coilover', 'suspension'] },
  ],
  Machinery: [
    { id: 'all', label: 'All Machinery' },
    { id: 'popcorn', label: 'Popcorn Machines', keywords: ['popcorn', 'cinema', 'kettle'] },
    { id: 'cafe-food', label: 'Café & Food Machines', keywords: ['barista', 'espresso', 'culinary', 'food'] },
    { id: 'power-tools', label: 'Power Tools & CNC', keywords: ['power tool', 'cnc', 'workshop', 'industrial'] },
    { id: 'generators-solar', label: 'Generators & Solar', keywords: ['generator', 'solar', 'hybrid', '30kva'] },
  ],
  Clothes: [
    { id: 'all', label: 'All Clothes' },
    { id: 'boutiques', label: 'Designer Boutiques', keywords: ['boutique', 'flagship', 'designer clothes'] },
    { id: 'bespoke-suits', label: 'Bespoke Suits', keywords: ['tailoring', 'tuxedo', 'suit', 'atelier'] },
    { id: 'sneakers', label: 'Sneakers & Streetwear', keywords: ['sneaker', 'streetwear', 'air max'] },
    { id: 'haute-couture', label: 'Eveningwear & Silk', keywords: ['couture', 'eveningwear', 'silk'] },
  ],
  Automotive: [
    { id: 'all', label: 'All Automotive' },
    { id: 'live-3d-cars', label: 'Live 3D Cars', keywords: ['mercedes', 'harrier', 'live 3d'] },
    { id: 'multi-car-salons', label: 'Flagship Salons', keywords: ['kololo', 'salon', 'supercar'] },
    { id: 'bonds', label: 'Car Bonds & Fleets', keywords: ['bond', 'diplomatic', 'entebbe'] },
    {
      id: 'auto-spare-parts',
      label: 'Spare Parts & Tuning',
      keywords: ['brake', 'alloy', 'bumper', 'tyre'],
      crossCategories: ['Spare Parts'],
    },
  ],
  'Real Estate': [
    { id: 'all', label: 'All Real Estate' },
    { id: 'mansions', label: 'Modern Mansions', keywords: ['mansion', 'entebbe', 'villa'] },
    { id: 'kololo-villas', label: 'Kololo Villas', keywords: ['kololo', 'architectural'] },
    {
      id: 'estate-interior',
      label: 'Interior Design',
      keywords: ['interior design', 'double-height', 'turnkey'],
      crossCategories: ['Interior Design'],
    },
  ],
  'Hotels & Resorts': [
    { id: 'all', label: 'All Hospitality' },
    { id: '5star-hotels', label: '5-Star Hotels', keywords: ['5-star', 'dubai', 'hotel'] },
    { id: 'island-resorts', label: 'Island Resorts', keywords: ['zanzibar', 'overwater', 'resort'] },
    {
      id: 'hotel-interiors',
      label: 'Hospitality Interiors',
      keywords: ['fine dining', 'presidential', 'hospitality'],
      crossCategories: ['Interior Design'],
    },
  ],
  Furniture: [
    { id: 'all', label: 'All Furniture' },
    { id: 'chairs', label: 'Sculptural Chairs', keywords: ['chair', 'velvet', 'sculptural'] },
    { id: 'sofas', label: 'Luxury Sofas', keywords: ['sofa', 'l-shaped'] },
    { id: 'dining', label: 'Dining Tables', keywords: ['dining', 'walnut'] },
    {
      id: 'furniture-interior',
      label: 'Interior Design',
      keywords: ['interior design', 'material studio'],
      crossCategories: ['Interior Design'],
    },
  ],
  'Office Spaces': [
    { id: 'all', label: 'All Offices' },
    { id: 'executive', label: 'Executive Suites', keywords: ['executive', 'office'] },
    { id: 'boardrooms', label: 'Boardrooms & Tech', keywords: ['boardroom', 'glass'] },
  ],
  'Watches & Jewelry': [
    { id: 'all', label: 'All Horology' },
    { id: 'swiss-watches', label: 'Swiss Tourbillons', keywords: ['watch', 'horology', 'vault'] },
  ],
  'Yachts & Aviation': [
    { id: 'all', label: 'All Yachts & Jets' },
    { id: 'superyachts', label: 'Superyachts', keywords: ['yacht', 'marina'] },
    { id: 'private-jets', label: 'Private Jets', keywords: ['jet', 'aviation', 'cabin'] },
  ],
  'Flagship Tech': [
    { id: 'all', label: 'All 3D Tech' },
    { id: 'laptops', label: '3D Laptops', keywords: ['dell', 'hike', 'notebook', 'laptop'] },
    { id: 'smartphones', label: '3D Smartphones', keywords: ['s24', 'iphone', 'tecno', 'camon'] },
    { id: 'accessories', label: 'Audio & GaN Power', keywords: ['airpods', 'audio', 'gan', 'charger'] },
  ],
  'Beauty & Spa': [
    { id: 'all', label: 'All Beauty & Spa' },
    { id: 'fragrance', label: 'Haute Parfumerie', keywords: ['parfum', 'fragrance', 'beauty'] },
    {
      id: 'spa-suites',
      label: 'Spa Bathrooms',
      keywords: ['spa', 'obsidian', 'rainfall'],
      crossCategories: ['Bathroom'],
    },
  ],
  'Sports & Gym': [
    { id: 'all', label: 'All Sports & Gym' },
    { id: 'private-gym', label: 'Private Gyms', keywords: ['gym', 'fitness', 'carbon'] },
    {
      id: 'sneakers',
      label: 'Pro Sneakers',
      keywords: ['sneaker', 'streetwear'],
      crossCategories: ['Clothes'],
    },
  ],
  'Couture & Energy': [
    { id: 'all', label: 'All Couture & Energy' },
    { id: 'bespoke', label: 'Couture Atelier', keywords: ['couture', 'atelier', 'maison'] },
    { id: 'solar', label: 'Solar & Power', keywords: ['solar', 'battery', 'energy'] },
  ],
};

export interface HeroSlideItem {
  id: string;
  headlineTop: string;
  headlineBottom: string;
  goldLine: string;
  tagline: string;
  ctaLabel: string;
  imageUrl: string;
  targetShowroomId: string;
}

export interface LuxurySpatialAngle {
  label: string;
  imageUrl: string;
  caption: string;
  panOffset: number;
}

export interface LuxuryForYouShowroom {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<LuxuryShowroomCategory, 'All'>;
  subCategory?: string;
  subCategories?: string[];
  badgeLabel: string;
  badgeTone: BadgeTone;
  badgeIcon: CtaIconType;
  ctaLabel: string;
  ctaIcon: CtaIconType;
  location: string;
  priceLabel: string;
  priceUnit?: string;
  dealTag?: string;
  imageUrl: string;
  gallery: LuxurySpatialAngle[];
  hostName: string;
  hostHandle: string;
  hostLocation: string;
  hostPhone: string;
  rating: number;
  openingHours?: string;
  spatialFormat: string;
  isLiveInteractive3D?: boolean;
  isLiveFeed?: boolean;
  isDeal?: boolean;
  linkedProductId?: string;
  editorialNote: string;
  specs: Array<{ label: string; value: string }>;
  highlights: string[];
  savesCount: number;
}

export const HERO_SHOWCASE_SLIDES: HeroSlideItem[] = [
  {
    id: 'slide-penthouse',
    headlineTop: 'Premium',
    headlineBottom: 'Showrooms',
    goldLine: 'in 3D Experience',
    tagline: 'Explore. Visualize. Buy.',
    ctaLabel: 'Start Exploring',
    imageUrl: obsidianHeroPenthouseImg,
    targetShowroomId: 'fy-luxury-modern-showroom',
  },
  {
    id: 'slide-mansion',
    headlineTop: 'Architectural',
    headlineBottom: 'Mansions',
    goldLine: 'in 360° Walkaround',
    tagline: 'Inspect. Tour. Own.',
    ctaLabel: 'Start Exploring',
    imageUrl: luxuryVillaKololoImg,
    targetShowroomId: 'fy-modern-mansion-entebbe',
  },
  {
    id: 'slide-hotel',
    headlineTop: 'Five-Star',
    headlineBottom: 'Hotel Suites',
    goldLine: 'in Spatial Preview',
    tagline: 'Preview. Select. Reserve.',
    ctaLabel: 'Start Exploring',
    imageUrl: luxuryHotelPenthouseImg,
    targetShowroomId: 'fy-5star-hotel-dubai',
  },
  {
    id: 'slide-auto',
    headlineTop: 'Luxury',
    headlineBottom: 'Motor Salons',
    goldLine: 'in Live 3D Studio',
    tagline: 'Rotate. Customize. Drive.',
    ctaLabel: 'Start Exploring',
    imageUrl: kololoSalonImg,
    targetShowroomId: 'fy-auto-mercedes-c300',
  },
  {
    id: 'slide-resort',
    headlineTop: 'Exotic',
    headlineBottom: 'Island Resorts',
    goldLine: 'in Virtual Reality',
    tagline: 'Escape. Experience. Book.',
    ctaLabel: 'Start Exploring',
    imageUrl: obsidianZanzibarResortImg,
    targetShowroomId: 'fy-exotic-resorts-zanzibar',
  },
];

export const TOP_CATEGORY_TILES: TopCategoryTile[] = [
  {
    id: 'Living Room',
    label: 'Living Room',
    imageUrl: obsidianHeroPenthouseImg,
    icon: 'sofa',
    primary: true,
  },
  {
    id: 'Bedroom',
    label: 'Bedroom',
    imageUrl: obsidianHotelBedroomImg,
    icon: 'bed',
    primary: true,
  },
  {
    id: 'Kitchen',
    label: 'Kitchen',
    imageUrl: obsidianKitchenImg,
    icon: 'kitchen',
    primary: true,
  },
  {
    id: 'Real Estate',
    label: 'Real Estate',
    imageUrl: modernHouseVillaImg,
    icon: 'home',
    primary: true,
  },
  {
    id: 'Hotels & Resorts',
    label: 'Hotels & Resorts',
    imageUrl: luxuryHotelPenthouseImg,
    icon: 'hotel',
    primary: true,
  },
  {
    id: 'Interior Design',
    label: 'Interior Design',
    imageUrl: obsidianInteriorStudioImg,
    icon: 'interior',
  },
  {
    id: 'Bathroom',
    label: 'Bathroom',
    imageUrl: obsidianWashingMachineImg,
    icon: 'bath',
  },
  {
    id: 'Spare Parts',
    label: 'Spare Parts',
    imageUrl: obsidianSparePartsImg,
    icon: 'parts',
  },
  {
    id: 'Machinery',
    label: 'Machinery',
    imageUrl: obsidianPopcornMachineImg,
    icon: 'machine',
  },
  {
    id: 'Clothes',
    label: 'Clothes',
    imageUrl: obsidianClothesBoutiqueImg,
    icon: 'clothes',
  },
  {
    id: 'Automotive',
    label: 'Automotive',
    imageUrl: mercedesC300Img,
    icon: 'car',
  },
  {
    id: 'Furniture',
    label: 'Furniture',
    imageUrl: obsidianFurnitureChairImg,
    icon: 'furniture',
  },
  {
    id: 'Office Spaces',
    label: 'Office Spaces',
    imageUrl: obsidianOfficeImg,
    icon: 'office',
  },
  {
    id: 'Watches & Jewelry',
    label: 'Watches',
    imageUrl: luxuryHorologyImg,
    icon: 'watch',
  },
  {
    id: 'Yachts & Aviation',
    label: 'Yachts & Jets',
    imageUrl: luxurySuperyachtImg,
    icon: 'yacht',
  },
  {
    id: 'Flagship Tech',
    label: '3D Tech',
    imageUrl: dellGen10Img,
    icon: 'tech',
  },
  {
    id: 'Beauty & Spa',
    label: 'Beauty & Spa',
    imageUrl: catBeautyImg,
    icon: 'beauty',
  },
  {
    id: 'Sports & Gym',
    label: 'Sports & Gym',
    imageUrl: catSportsImg,
    icon: 'sports',
  },
];

export const LUXURY_FOR_YOU_SHOWROOMS: LuxuryForYouShowroom[] = [
  // =========================================================================
  // TOP 6 SIGNATURE CARDS — 100% MATCH TO ARTIFACT MOCKUP
  // =========================================================================
  {
    id: 'fy-luxury-modern-showroom',
    title: 'Luxury Modern Showroom',
    subtitle: 'Premium Interior Design',
    category: 'Living Room',
    badgeLabel: '3D Showroom',
    badgeTone: 'indigo',
    badgeIcon: 'briefcase',
    ctaLabel: 'Explore in 3D',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 68,500,000',
    dealTag: 'Featured 3D Suite',
    imageUrl: obsidianHeroPenthouseImg,
    gallery: [
      {
        label: 'Main Salon',
        imageUrl: obsidianHeroPenthouseImg,
        caption: 'Double-height crystal chandelier penthouse living lounge overlooking twilight skyline',
        panOffset: 0,
      },
      {
        label: 'Skyline Lounge',
        imageUrl: luxuryHotelLobbyImg,
        caption: 'Bespoke walnut shelving, travertine walls & Italian bouclé seating',
        panOffset: -0.2,
      },
      {
        label: 'Chef Kitchen',
        imageUrl: obsidianKitchenImg,
        caption: 'Adjacent matte obsidian kitchen with warm recessed LED cabinetry',
        panOffset: 0.2,
      },
    ],
    hostName: 'Atelier Obsidian Interiors',
    hostHandle: '@obsidian_kla',
    hostLocation: 'Kololo Hill, Kampala',
    hostPhone: '+256 772 910 440',
    rating: 5.0,
    spatialFormat: '360° 3D Showroom',
    isLiveFeed: true,
    editorialNote:
      'Step inside Kampala’s flagship turnkey penthouse interior showroom—featuring hand-crafted dark walnut wall paneling, grand tiered crystal lighting, and custom charcoal velvet sectionals.',
    specs: [
      { label: 'Salon Span', value: '240 sqm' },
      { label: 'Lighting', value: 'Bespoke Crystal + Warm LED' },
      { label: 'Materials', value: 'Walnut & Italian Velvet' },
      { label: 'Delivery', value: 'Turnkey Design-Build' },
    ],
    highlights: [
      'Interactive 360° penthouse lounge & lighting mood preview',
      'Full custom furniture, drapery & chandelier curation included',
      'Private architectural consultation in Kampala',
    ],
    savesCount: 1840,
  },
  {
    id: 'fy-5star-hotel-dubai',
    title: '5 Star Hotel Showroom',
    subtitle: 'Luxury Stay Experience',
    category: 'Hotels & Resorts',
    badgeLabel: '360° Tour',
    badgeTone: 'blue',
    badgeIcon: 'sparkles',
    ctaLabel: 'Take a Tour',
    ctaIcon: 'play',
    location: 'Dubai, AE',
    priceLabel: 'UGX 4,950,000',
    priceUnit: '/ night',
    dealTag: '15% Early Suite Offer',
    imageUrl: obsidianHotelBedroomImg,
    gallery: [
      {
        label: 'Master Suite',
        imageUrl: obsidianHotelBedroomImg,
        caption: 'Vertically fluted camel leather headboard with warm vertical LED architectural accents',
        panOffset: 0,
      },
      {
        label: 'Executive Lounge',
        imageUrl: luxuryHotelLobbyImg,
        caption: 'Panoramic twilight city living salon & private cocktail bar',
        panOffset: 0.18,
      },
      {
        label: 'Infinity Terrace',
        imageUrl: luxuryHotelPenthouseImg,
        caption: 'Private golden-hour infinity pool pavilion',
        panOffset: -0.18,
      },
    ],
    hostName: 'Royal Marina Sky Hotel',
    hostHandle: '@royalmarina_ae',
    hostLocation: 'Downtown Skyline, Dubai',
    hostPhone: '+971 4 509 8820',
    rating: 5.0,
    spatialFormat: '360° Hotel Suite Tour',
    isLiveFeed: true,
    isDeal: true,
    editorialNote:
      'Tour your five-star skyline suite room-by-room before check-in—complete with acoustic floor-to-ceiling glazing, fluted leather wall architecture, and 24-hour butler service.',
    specs: [
      { label: 'Suite Size', value: '185 sqm King Suite' },
      { label: 'View', value: 'Panoramic City Skyline' },
      { label: 'Concierge', value: '24/7 Butler & Limo' },
      { label: 'Check-In', value: 'Private VIP Floor' },
    ],
    highlights: [
      'Exact room & floor skyline preview prior to booking',
      'Complimentary chauffeur airport transfer & spa access',
      'Flexible VIP cancellation & instant suite confirmation',
    ],
    savesCount: 2150,
  },
  {
    id: 'fy-modern-mansion-entebbe',
    title: 'Modern Mansion Showroom',
    subtitle: 'Dream Home Awaits',
    category: 'Real Estate',
    badgeLabel: 'Real Estate',
    badgeTone: 'emerald',
    badgeIcon: 'home',
    ctaLabel: 'View Property',
    ctaIcon: 'home',
    location: 'Entebbe, UG',
    priceLabel: 'UGX 4,950,000,000',
    imageUrl: luxuryVillaKololoImg,
    gallery: [
      {
        label: 'Twilight Estate',
        imageUrl: luxuryVillaKololoImg,
        caption: 'Cantilevered limestone & dark bronze lakeside mansion with mirror infinity pool',
        panOffset: 0,
      },
      {
        label: 'Living Pavilion',
        imageUrl: realEstateInteriorImg,
        caption: 'Double-height structural glass living pavilion',
        panOffset: -0.2,
      },
      {
        label: 'Master Bedroom',
        imageUrl: realEstateSuiteImg,
        caption: 'Elevated lakeview master suite with wraparound balcony',
        panOffset: 0.2,
      },
    ],
    hostName: 'Pearl Crest Private Realty',
    hostHandle: '@pearlcrest_ug',
    hostLocation: 'Entebbe Peninsula & Kololo',
    hostPhone: '+256 782 503 118',
    rating: 5.0,
    spatialFormat: '360° Estate Walkthrough',
    isLiveFeed: true,
    editorialNote:
      'An iconic waterfront modern mansion crafted in honed limestone, bronze louvers, and double-height glass—anchored by a full-length illuminated swimming pool overlooking Lake Victoria.',
    specs: [
      { label: 'Built Area', value: '940 sqm' },
      { label: 'Plot Size', value: '0.85 Acres Freehold' },
      { label: 'Bedrooms', value: '6 En-Suite + Cinema' },
      { label: 'Garage', value: '6-Car Climate Vault' },
    ],
    highlights: [
      'Verified Freehold Land Title with private peninsula access',
      'Interactive twilight & daylight architectural illumination view',
      'Smart KNX home automation & backup solar power',
    ],
    savesCount: 1960,
  },
  {
    id: 'fy-elegant-furniture-nairobi',
    title: 'Elegant Furniture Showroom',
    subtitle: 'Modern & Classy',
    category: 'Furniture',
    badgeLabel: 'Furniture',
    badgeTone: 'purple',
    badgeIcon: 'cube',
    ctaLabel: 'Shop Now',
    ctaIcon: 'cart',
    location: 'Nairobi, KE',
    priceLabel: 'UGX 6,800,000',
    dealTag: '20% Launch Offer',
    imageUrl: obsidianFurnitureChairImg,
    gallery: [
      {
        label: 'Accent Armchair',
        imageUrl: obsidianFurnitureChairImg,
        caption: 'Sculptural ivory bouclé armchair beside warm brushed-brass cylindrical floor lamp',
        panOffset: 0,
      },
      {
        label: 'Sectional Suite',
        imageUrl: sofaLuxuryImg,
        caption: 'Matching L-shaped designer living room sectional',
        panOffset: 0.15,
      },
      {
        label: 'Craftsmanship',
        imageUrl: homeLivingCraftImg,
        caption: 'Hand-finished timber joinery and tactile Belgian upholstery',
        panOffset: -0.15,
      },
    ],
    hostName: 'Casa Forma East Africa',
    hostHandle: '@casaforma_ea',
    hostLocation: 'Westlands, Nairobi & Kampala',
    hostPhone: '+254 712 440 890',
    rating: 4.9,
    spatialFormat: '3D Room Preview',
    isDeal: true,
    editorialNote:
      'Curated East African luxury furniture gallery showcasing sculptural bouclé lounge chairs, ambient architectural brass lighting, and custom solid hardwood statement pieces.',
    specs: [
      { label: 'Upholstery', value: 'Belgian Ivory Bouclé' },
      { label: 'Frame', value: 'Kiln-Dried Walnut' },
      { label: 'Lighting', value: 'Brushed Brass Column' },
      { label: 'Shipping', value: 'Nairobi & Kampala 48h' },
    ],
    highlights: [
      'Inspect fabric weave, lighting warmth & room proportions',
      'White-glove cross-border delivery across East Africa',
      '10-year structural solid timber frame warranty',
    ],
    savesCount: 1420,
  },
  {
    id: 'fy-premium-office-kampala',
    title: 'Premium Office Showroom',
    subtitle: 'Work in Style',
    category: 'Office Spaces',
    badgeLabel: 'Office Spaces',
    badgeTone: 'steel',
    badgeIcon: 'briefcase',
    ctaLabel: 'Explore Offices',
    ctaIcon: 'briefcase',
    location: 'Kampala, UG',
    priceLabel: 'UGX 18,500,000',
    priceUnit: '/ month',
    imageUrl: obsidianOfficeImg,
    gallery: [
      {
        label: 'Executive Boardroom',
        imageUrl: obsidianOfficeImg,
        caption: 'Acoustic obsidian stone & glass executive suite with linear ceiling lighting',
        panOffset: 0,
      },
      {
        label: 'Executive Lounge',
        imageUrl: luxuryHotelLobbyImg,
        caption: 'Private client reception & deal-closing lounge',
        panOffset: 0.2,
      },
    ],
    hostName: 'Nakasero Executive Suites',
    hostHandle: '@nakasero_offices',
    hostLocation: 'Nakasero Towers, Kampala',
    hostPhone: '+256 700 618 220',
    rating: 4.9,
    spatialFormat: '360° Workspace Tour',
    editorialNote:
      'Grade-A corporate headquarters & private boardroom floors designed with honed black marble acoustic partitions, ergonomic Herman Miller seating, and panoramic Kampala views.',
    specs: [
      { label: 'Floor Plate', value: '420 sqm Turnkey' },
      { label: 'Boardroom', value: '16-Seat Smart AV Suite' },
      { label: 'Fiber', value: 'Dual 10Gbps Redundant' },
      { label: 'Access', value: '24/7 Biometric + Valet' },
    ],
    highlights: [
      'Ready-to-occupy executive suites & private glass offices',
      'Integrated 4K video-conferencing & soundproof glass',
      'Flexible corporate lease & instant private floor tour',
    ],
    savesCount: 970,
  },
  {
    id: 'fy-exotic-resorts-zanzibar',
    title: 'Exotic Resorts Showroom',
    subtitle: 'Relax in Paradise',
    category: 'Hotels & Resorts',
    badgeLabel: 'Travel & Resorts',
    badgeTone: 'amber',
    badgeIcon: 'plane',
    ctaLabel: 'Book Now',
    ctaIcon: 'plane',
    location: 'Zanzibar, TZ',
    priceLabel: 'UGX 5,400,000',
    priceUnit: '/ night',
    dealTag: 'Complimentary Sunset Yacht',
    imageUrl: obsidianZanzibarResortImg,
    gallery: [
      {
        label: 'Overwater Villa',
        imageUrl: obsidianZanzibarResortImg,
        caption: 'Private thatched-roof overwater bungalow glowing above Indian Ocean waters',
        panOffset: 0,
      },
      {
        label: 'Infinity Pavilion',
        imageUrl: luxuryHotelPenthouseImg,
        caption: 'Sunset cliffside dining deck & oceanfront infinity pool',
        panOffset: -0.15,
      },
    ],
    hostName: 'Zanzibar Blue Sanctuary',
    hostHandle: '@zanzibar_sanctuary',
    hostLocation: 'Nungwi Reef, Zanzibar',
    hostPhone: '+255 777 402 910',
    rating: 5.0,
    spatialFormat: '360° Island Villa Tour',
    isDeal: true,
    editorialNote:
      'Walk the lantern-lit timber pier directly into your private overwater Indian Ocean villa—complete with plunge pool, glass lagoon steps, and bespoke sunset dining.',
    specs: [
      { label: 'Villa Deck', value: '260 sqm Overwater' },
      { label: 'Private Pool', value: 'Saltwater Plunge Deck' },
      { label: 'Transfers', value: 'Entebbe Direct Charter' },
      { label: 'Dining', value: 'Private Island Chef' },
    ],
    highlights: [
      'Direct private ladder into crystal-clear turquoise reef',
      'Full 360° twilight villa & sunset deck walkthrough',
      'VIP honeymoon & executive retreat packages available',
    ],
    savesCount: 2340,
  },

  // =========================================================================
  // SCROLLING DOWN: LIVE INTERACTIVE 3D APP SHOWROOMS (CARS, LAPTOPS, PHONES)
  // =========================================================================
  {
    id: 'fy-auto-mercedes-c300',
    title: 'Mercedes-Benz C300 AMG Line',
    subtitle: 'Live 3D Bond & Kololo Gallery',
    category: 'Automotive',
    badgeLabel: 'Live 3D Car',
    badgeTone: 'indigo',
    badgeIcon: 'car',
    ctaLabel: 'Explore in 3D',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 148,000,000',
    dealTag: 'Duty Paid · Verified',
    imageUrl: mercedesC300Img,
    gallery: [
      {
        label: '3D Car Studio',
        imageUrl: mercedesC300Img,
        caption: 'Interactive 3D exterior, rim & paint studio in Kololo Gallery',
        panOffset: 0,
      },
      {
        label: 'Kololo Salon',
        imageUrl: kololoSalonImg,
        caption: 'Shared luxury showroom floor with multi-car lineup',
        panOffset: 0.1,
      },
    ],
    hostName: 'Speke Motors Prestige',
    hostHandle: '@spekemotors_ug',
    hostLocation: 'Jinja Road · Lugogo Auto Plaza',
    hostPhone: '+256 752 418 900',
    rating: 4.9,
    spatialFormat: 'Live Interactive 3D Model',
    isLiveInteractive3D: true,
    isLiveFeed: true,
    linkedProductId: 'used-mercedes',
    editorialNote:
      'Rotate, inspect, and customize this Mercedes-Benz C300 AMG Line in live WebGL 3D across four authentic Kampala car bond and Kololo gallery environments.',
    specs: [
      { label: 'Engine', value: '2.0L Turbo · 9G-Tronic' },
      { label: 'Mileage', value: '34,200 km' },
      { label: 'Mode', value: 'Live 3D + Walkaround' },
      { label: 'Logbook', value: 'Uganda Duty Paid' },
    ],
    highlights: [
      'Real-time 3D paint, bumper, rim & tint configurator',
      'Live multi-car Kampala bond & Kololo Gallery floors',
      'Verified auction report & chassis audit',
    ],
    savesCount: 1640,
  },
  {
    id: 'fy-auto-toyota-harrier',
    title: 'Toyota Harrier Hybrid 2021',
    subtitle: 'Live 3D Ugandan Bond SUV',
    category: 'Automotive',
    badgeLabel: 'Live 3D Car',
    badgeTone: 'blue',
    badgeIcon: 'car',
    ctaLabel: 'Explore in 3D',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 112,000,000',
    dealTag: 'Bond Direct Price',
    imageUrl: toyotaHarrierImg,
    gallery: [
      {
        label: '3D SUV View',
        imageUrl: toyotaHarrierImg,
        caption: 'Interactive 3D SUV walkaround directly on Kampala car bond floor',
        panOffset: 0,
      },
    ],
    hostName: 'Kampala Auto Vault',
    hostHandle: '@kla_autovault',
    hostLocation: 'Nakawa & Ntinda Car Bond',
    hostPhone: '+256 701 644 310',
    rating: 4.8,
    spatialFormat: 'Live Interactive 3D Model',
    isLiveInteractive3D: true,
    isLiveFeed: true,
    isDeal: true,
    linkedProductId: 'used-toyota',
    editorialNote:
      'Uganda’s flagship executive hybrid SUV—ready for live 3D inspection with custom wheels, tyres, paint wraps, and four real Kampala bond environments.',
    specs: [
      { label: 'Drivetrain', value: '2.5L AWD Hybrid' },
      { label: 'Mileage', value: '41,800 km · 4.5B' },
      { label: 'Mode', value: 'Live 3D + Walkaround' },
      { label: 'Battery', value: '96% Cell Health' },
    ],
    highlights: [
      'Live 3D tyre, rim, aero & window tint preview',
      'Park inside Nakawa Bond, Jinja Rd, Kololo or Entebbe Rd',
      'Verified Japanese export & URA customs clearance',
    ],
    savesCount: 1380,
  },
  {
    id: 'fy-tech-dell-xps',
    title: 'Dell XPS 10th Gen Core i7',
    subtitle: 'Live 3D Desk & Windows 11',
    category: 'Flagship Tech',
    badgeLabel: '3D Showroom',
    badgeTone: 'indigo',
    badgeIcon: 'laptop',
    ctaLabel: 'Explore in 3D',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 1,680,000',
    dealTag: '12% Off · Warranty',
    imageUrl: dellGen10Img,
    gallery: [
      {
        label: '3D Laptop Desk',
        imageUrl: dellGen10Img,
        caption: 'Interactive 3D Dell XPS on authentic Kampala shop counter with live Windows 11',
        panOffset: 0,
      },
    ],
    hostName: 'OptiTech Mobile Store',
    hostHandle: '@optitech',
    hostLocation: 'Kampala Road, Kampala',
    hostPhone: '+256 700 412 890',
    rating: 4.8,
    spatialFormat: 'Live Interactive 3D Studio',
    isLiveInteractive3D: true,
    isLiveFeed: true,
    isDeal: true,
    linkedProductId: 'dell-gen10',
    editorialNote:
      'Inspect CNC aluminum rails, every USB-C/HDMI port, and a live Windows 11 screen in real-time 3D across four Kampala tech shop environments.',
    specs: [
      { label: 'Specs', value: '16GB RAM · 512GB NVMe' },
      { label: 'CPU', value: 'Intel Core i7 10th Gen' },
      { label: 'Mode', value: 'Live 3D + Live OS' },
      { label: 'Battery', value: '89% Verified Health' },
    ],
    highlights: [
      'Switch between 4 authentic Kampala laptop shop counters',
      'Live Windows 11 desktop simulator & fault overlay',
      'Same-day Kampala collection or courier',
    ],
    savesCount: 1120,
  },
  {
    id: 'fy-tech-s24-ultra',
    title: 'Galaxy S24 Ultra Titanium',
    subtitle: 'Live 3D & One UI 6.1 Test',
    category: 'Flagship Tech',
    badgeLabel: 'Flagship 3D',
    badgeTone: 'steel',
    badgeIcon: 'laptop',
    ctaLabel: 'Explore in 3D',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 3,900,000',
    imageUrl: s24UltraImg,
    gallery: [
      {
        label: '3D Phone View',
        imageUrl: s24UltraImg,
        caption: 'Live Grade-5 titanium hardware & interactive One UI 6.1 screen',
        panOffset: 0,
      },
    ],
    hostName: 'OptiTech Flagship Kampala',
    hostHandle: '@optitech_kla',
    hostLocation: 'Kampala Road · Plaza 14',
    hostPhone: '+256 772 890 124',
    rating: 4.9,
    spatialFormat: 'Live Interactive 3D Studio',
    isLiveInteractive3D: true,
    isLiveFeed: true,
    linkedProductId: 's24-ultra',
    editorialNote:
      'Rotate the titanium frame in 3D, fit cases and sapphire lens protectors live, and test the working on-device operating system.',
    specs: [
      { label: 'Storage', value: '512GB · 12GB RAM' },
      { label: 'Camera', value: '200MP Quad Optics' },
      { label: 'Mode', value: 'Live 3D + One UI' },
      { label: 'Battery', value: '100% Sealed Health' },
    ],
    highlights: [
      'Interactive case, carbon skin & 9H screen guard fitting',
      'Red-danger micro-scratch verification mode',
      '12-month OptiTech Kampala warranty',
    ],
    savesCount: 1050,
  },

  // =========================================================================
  // MORE LUXURY MULTI-INDUSTRY SHOWROOMS DOWN THE SCROLL
  // =========================================================================
  {
    id: 'fy-horology-geneva-vault',
    title: 'Swiss Watch & Vault Showroom',
    subtitle: 'Haute Horlogerie & Diamonds',
    category: 'Watches & Jewelry',
    badgeLabel: 'Watches & Vault',
    badgeTone: 'gold',
    badgeIcon: 'watch',
    ctaLabel: 'Inspect Vault',
    ctaIcon: 'watch',
    location: 'Geneva / Kololo',
    priceLabel: 'UGX 196,000,000',
    imageUrl: luxuryHorologyImg,
    gallery: [
      {
        label: 'Calibre Macro',
        imageUrl: luxuryHorologyImg,
        caption: 'Openworked 18k rose gold mechanical timepiece & diamond pavé cuff on Nero Marquina marble',
        panOffset: 0,
      },
    ],
    hostName: 'Maison Lumière Horology',
    hostHandle: '@maison_lumiere',
    hostLocation: 'Acacia Place, Private Vault 4',
    hostPhone: '+256 772 601 990',
    rating: 5.0,
    spatialFormat: 'Macro 360° Loupe View',
    editorialNote:
      'Private salon viewing of collector-grade skeletonized 18k rose gold timepieces and GIA-certified high jewelry under museum spotlighting.',
    specs: [
      { label: 'Case', value: '18k Rose Gold 41mm' },
      { label: 'Calibre', value: 'Openworked 72h Auto' },
      { label: 'Provenance', value: 'Full Box & GIA Cert' },
      { label: 'Handover', value: 'Armored Private Vault' },
    ],
    highlights: [
      'High-magnification movement & finishing inspection',
      'Private insured vault appointments in Kololo',
      'Independent master horologist certification',
    ],
    savesCount: 1790,
  },
  {
    id: 'fy-yacht-aura-42m',
    title: 'Aura 42m Superyacht Showroom',
    subtitle: 'Tri-Deck Marina Charter',
    category: 'Yachts & Aviation',
    badgeLabel: 'Superyachts',
    badgeTone: 'cyan',
    badgeIcon: 'anchor',
    ctaLabel: 'Board in 3D',
    ctaIcon: 'anchor',
    location: 'Entebbe / Monaco',
    priceLabel: 'UGX 34,500,000',
    priceUnit: '/ charter day',
    imageUrl: luxurySuperyachtImg,
    gallery: [
      {
        label: 'Teak Aft Deck',
        imageUrl: luxurySuperyachtImg,
        caption: 'Sleek 42m graphite-and-white motor yacht docked at golden hour',
        panOffset: 0,
      },
      {
        label: 'Lakefront Resort',
        imageUrl: luxuryHotelPenthouseImg,
        caption: 'Paired cliffside resort & private jetty transfers',
        panOffset: 0.15,
      },
    ],
    hostName: 'Meridian Marine & Charters',
    hostHandle: '@meridian_yachts',
    hostLocation: 'Entebbe Marina & Indian Ocean',
    hostPhone: '+256 752 994 210',
    rating: 5.0,
    spatialFormat: 'Tri-Deck 360° Tour',
    editorialNote:
      'Walk the Burmese teak aft salon, panoramic main lounge, and sun-deck beach club of this 42-meter superyacht with a full 7-member captain and chef crew.',
    specs: [
      { label: 'Length', value: '42.4 Meters' },
      { label: 'Guests', value: '12 Overnight · 24 Day' },
      { label: 'Range', value: '3,200 Nautical Miles' },
      { label: 'Crew', value: '7 Dedicated Crew' },
    ],
    highlights: [
      'Walkable tri-deck layout & stateroom preview',
      'Private chef galley & water-toy beach club',
      'Executive summits & private island charters',
    ],
    savesCount: 1510,
  },
  {
    id: 'fy-private-jet-cabin',
    title: 'Private Jet Cabin Showroom',
    subtitle: 'Executive Aviation Suite',
    category: 'Yachts & Aviation',
    badgeLabel: 'Private Aviation',
    badgeTone: 'amber',
    badgeIcon: 'plane',
    ctaLabel: 'Tour Cabin',
    ctaIcon: 'plane',
    location: 'Entebbe FBO, UG',
    priceLabel: 'UGX 52,000,000',
    priceUnit: '/ flight leg',
    imageUrl: luxuryPrivateJetImg,
    gallery: [
      {
        label: 'Club Cabin',
        imageUrl: luxuryPrivateJetImg,
        caption: 'Hand-stitched ivory Italian leather club seats & bookmatched satin walnut credenza',
        panOffset: 0,
      },
    ],
    hostName: 'Aether Executive Aviation',
    hostHandle: '@aether_aviation',
    hostLocation: 'Entebbe International FBO',
    hostPhone: '+256 772 880 512',
    rating: 5.0,
    spatialFormat: '360° Cabin Preview',
    editorialNote:
      'Inspect the four-zone long-range business jet interior before departure from Entebbe VIP Terminal—complete with full-flat leather seating and high-speed Ka-band Wi-Fi.',
    specs: [
      { label: 'Range', value: '7,700 nm Non-Stop' },
      { label: 'Passengers', value: '14 Guests · 4 Zones' },
      { label: 'Terminal', value: '15-Min VIP Boarding' },
      { label: 'Wi-Fi', value: 'Dual Ka-Band Satellite' },
    ],
    highlights: [
      'Direct non-stop Entebbe to Dubai, London or Johannesburg',
      'Bespoke onboard fine dining & tarmac SUV transfer',
      'Inspect seating layout & private rear stateroom',
    ],
    savesCount: 1290,
  },
  {
    id: 'fy-modern-kitchen-showroom',
    title: 'Obsidian Chef Kitchen Studio',
    subtitle: 'Architectural Culinary Design',
    category: 'Kitchen',
    badgeLabel: 'Kitchen 3D',
    badgeTone: 'steel',
    badgeIcon: 'cube',
    ctaLabel: 'Explore Kitchen',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 44,000,000',
    dealTag: 'Free 3D Home Fit',
    imageUrl: obsidianKitchenImg,
    gallery: [
      {
        label: 'Main Island',
        imageUrl: obsidianKitchenImg,
        caption: 'Matte graphite cabinetry, monolithic stone waterfall island & warm linear LEDs',
        panOffset: 0,
      },
      {
        label: 'Dining Hall',
        imageUrl: diningTableImg,
        caption: 'Adjacent solid walnut 10-seat architectural dining room',
        panOffset: 0.15,
      },
    ],
    hostName: 'Forma Cucina Kampala',
    hostHandle: '@formacucina_ug',
    hostLocation: 'Lugogo Design District, Kampala',
    hostPhone: '+256 701 512 440',
    rating: 4.9,
    spatialFormat: '3D Kitchen Configurator',
    isDeal: true,
    editorialNote:
      'German-engineered handleless matte obsidian cabinetry paired with honed basalt stone islands, concealed induction cooktops, and warm museum-grade under-cabinet lighting.',
    specs: [
      { label: 'Finish', value: 'Anti-Fingerprint Obsidian' },
      { label: 'Countertop', value: 'Honed Basalt Waterfall' },
      { label: 'Appliances', value: 'Integrated Miele / Bosch' },
      { label: 'Install', value: 'Custom 3D Site Fit' },
    ],
    highlights: [
      'Soft-close German hardware & concealed wine chiller',
      'Complimentary 3D laser measurement of your residence',
      '5-year installation & cabinetry warranty',
    ],
    savesCount: 890,
  },
  {
    id: 'fy-hotel-victoria-penthouse',
    title: 'Victoria Cliffside Resort',
    subtitle: 'Lakefront Infinity Pavilion',
    category: 'Hotels & Resorts',
    badgeLabel: '360° Resort',
    badgeTone: 'blue',
    badgeIcon: 'play',
    ctaLabel: 'Take a Tour',
    ctaIcon: 'play',
    location: 'Munyonyo, UG',
    priceLabel: 'UGX 4,850,000',
    priceUnit: '/ night',
    imageUrl: luxuryHotelPenthouseImg,
    gallery: [
      {
        label: 'Infinity Terrace',
        imageUrl: luxuryHotelPenthouseImg,
        caption: 'Cantilevered travertine infinity pool & warm timber pavilion overlooking Lake Victoria',
        panOffset: 0,
      },
      {
        label: 'Bedroom Suite',
        imageUrl: obsidianHotelBedroomImg,
        caption: 'Private panoramic king sanctuary',
        panOffset: 0.15,
      },
    ],
    hostName: 'Aurelia Lakefront Resorts',
    hostHandle: '@aurelia_resorts',
    hostLocation: 'Munyonyo Peninsula, Kampala',
    hostPhone: '+256 772 910 440',
    rating: 5.0,
    spatialFormat: '360° Suite Walkthrough',
    editorialNote:
      'Suspended above Lake Victoria at golden hour, this three-pavilion cliffside resort suite features an 18-meter heated infinity pool and private boat jetty.',
    specs: [
      { label: 'Area', value: '420 sqm Penthouse' },
      { label: 'Pool', value: '18m Heated Infinity' },
      { label: 'Pavilions', value: '3 Private En-Suite' },
      { label: 'Service', value: '24/7 Butler & Jetty' },
    ],
    highlights: [
      'Private sunrise timber dining terrace & wine cellar',
      'Direct private boat mooring on Lake Victoria',
      'Full 360° twilight suite walkthrough',
    ],
    savesCount: 1580,
  },
  {
    id: 'fy-tech-iphone11-promax',
    title: 'iPhone 11 Pro Max · 256GB',
    subtitle: 'Live 3D & iOS Inspection',
    category: 'Flagship Tech',
    badgeLabel: 'Flagship 3D',
    badgeTone: 'indigo',
    badgeIcon: 'laptop',
    ctaLabel: 'Explore in 3D',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 1,850,000',
    dealTag: 'Grade A · 91% Battery',
    imageUrl: iphone11Img,
    gallery: [
      {
        label: '3D Device',
        imageUrl: iphone11Img,
        caption: 'Interactive 360° matte green glass & triple-lens camera inspection',
        panOffset: 0,
      },
    ],
    hostName: 'OptiTech Flagship Kampala',
    hostHandle: '@optitech_kla',
    hostLocation: 'Kampala Road · Plaza 14',
    hostPhone: '+256 772 890 124',
    rating: 4.9,
    spatialFormat: 'Live Interactive 3D Studio',
    isLiveInteractive3D: true,
    isLiveFeed: true,
    isDeal: true,
    linkedProductId: 'iphone-11-pro-max',
    editorialNote:
      'Inspect every stainless-steel rail, triple-camera optic, and live iOS screen preview in 3D before booking same-day Kampala delivery.',
    specs: [
      { label: 'Storage', value: '256GB Unlocked' },
      { label: 'Battery', value: '91% Original Health' },
      { label: 'Mode', value: 'Live 3D + iOS Test' },
      { label: 'Warranty', value: '12 Months Kampala' },
    ],
    highlights: [
      'Real-time MagSafe case & privacy glass fitting',
      'Red-danger cosmetic verification overlay',
      'Verified IMEI & Face ID diagnostic report',
    ],
    savesCount: 840,
  },
  {
    id: 'fy-realestate-kololo-villa',
    title: 'Kololo Hill Modern Villa',
    subtitle: '5-Bed Contemporary Estate',
    category: 'Real Estate',
    badgeLabel: 'Real Estate',
    badgeTone: 'emerald',
    badgeIcon: 'home',
    ctaLabel: 'View Property',
    ctaIcon: 'home',
    location: 'Kololo, UG',
    priceLabel: 'UGX 2,450,000,000',
    imageUrl: modernHouseVillaImg,
    gallery: [
      {
        label: 'Villa Exterior',
        imageUrl: modernHouseVillaImg,
        caption: 'Contemporary illuminated two-story residence with landscaped garden',
        panOffset: 0,
      },
      {
        label: 'Penthouse Interior',
        imageUrl: heroPenthouseImg,
        caption: 'Expansive open-plan interior living salon',
        panOffset: 0.15,
      },
    ],
    hostName: 'Pearl Crest Realty',
    hostHandle: '@pearlcrest_ug',
    hostLocation: 'Acacia Avenue, Kololo',
    hostPhone: '+256 782 503 118',
    rating: 5.0,
    spatialFormat: '3D Floorplan Tour',
    editorialNote:
      'Turnkey 5-bedroom architectural residence in prime Kololo combining generous indoor-outdoor terraces, saltwater lap pool, and diplomatic neighborhood security.',
    specs: [
      { label: 'Area', value: '680 sqm Built' },
      { label: 'Rooms', value: '5 En-Suite Bedrooms' },
      { label: 'Title', value: 'Verified Freehold' },
      { label: 'Pool', value: 'Saltwater Lap Pool' },
    ],
    highlights: [
      'Architectural daylight & terrace orientation tour',
      'Italian designer kitchen & perimeter smart security',
      'Instant private viewing scheduling',
    ],
    savesCount: 920,
  },
  {
    id: 'fy-tech-hike-notebook',
    title: 'Hike Precision Pro 15',
    subtitle: 'Live 3D Aluminum Ultrabook',
    category: 'Flagship Tech',
    badgeLabel: '3D Showroom',
    badgeTone: 'blue',
    badgeIcon: 'laptop',
    ctaLabel: 'Explore in 3D',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 2,150,000',
    dealTag: 'Student & Pro Deal',
    imageUrl: hikeNotebookImg,
    gallery: [
      {
        label: '3D Desk View',
        imageUrl: hikeNotebookImg,
        caption: 'Live 3D aluminum ultrabook on Kampala retail shop desk',
        panOffset: 0,
      },
    ],
    hostName: 'OptiTech Mobile Store',
    hostHandle: '@optitech',
    hostLocation: 'Kampala Road, Kampala',
    hostPhone: '+256 700 412 890',
    rating: 4.8,
    spatialFormat: 'Live Interactive 3D Studio',
    isLiveInteractive3D: true,
    isLiveFeed: true,
    isDeal: true,
    linkedProductId: 'hike-notebook',
    editorialNote:
      'Creator-grade 1.4kg brushed aluminum ultrabook with live 3D port, hinge, keyboard skin, cooling stand, and Kampala shop desk inspection.',
    specs: [
      { label: 'Storage', value: '512GB NVMe · 16GB' },
      { label: 'Chassis', value: 'Anodized Aluminum' },
      { label: 'Mode', value: 'Live 3D + Desk View' },
      { label: 'Warranty', value: '12 Months Care' },
    ],
    highlights: [
      'Switch between 4 authentic Kampala laptop shop counters',
      'Interactive charger, USB hub & cooling stand preview',
      'Ready for immediate collection in Kampala',
    ],
    savesCount: 640,
  },
  {
    id: 'fy-couture-atelier',
    title: 'Maison Kigo Couture Salon',
    subtitle: 'Bespoke Tailoring Atelier',
    category: 'Couture & Energy',
    badgeLabel: 'Couture Salon',
    badgeTone: 'rose',
    badgeIcon: 'sparkles',
    ctaLabel: 'Enter Salon',
    ctaIcon: 'sparkles',
    location: 'Kololo, UG',
    priceLabel: 'UGX 3,450,000',
    priceUnit: '/ tailored suit',
    imageUrl: fashionAtelierImg,
    gallery: [
      {
        label: 'Tailoring Salon',
        imageUrl: fashionAtelierImg,
        caption: 'Curated Italian wool library & private VIP fitting suite',
        panOffset: 0,
      },
    ],
    hostName: 'Maison Kigo Bespoke',
    hostHandle: '@maison_kigo',
    hostLocation: 'Acacia Avenue, Kololo',
    hostPhone: '+256 782 441 908',
    rating: 4.9,
    spatialFormat: '360° Atelier Lookbook',
    editorialNote:
      'Private sartorial consultation combining Super 180s Biella suiting cloths with East African master tailoring and digital posture fitting.',
    specs: [
      { label: 'Cloth', value: 'Italian Super 180s' },
      { label: 'Canvas', value: 'Full Floating Canvas' },
      { label: 'Fittings', value: '3 Private Salon Visits' },
      { label: 'Turnaround', value: '21 Days Bespoke' },
    ],
    highlights: [
      'Macro fabric weave & lapel silhouette inspection',
      'Private VIP lounge appointments in Kololo',
      'Lifetime complimentary pressing & tailoring care',
    ],
    savesCount: 730,
  },
  {
    id: 'fy-energy-solaris-estate',
    title: 'Solaris 30kWh Estate Power',
    subtitle: 'Architectural Hybrid Solar',
    category: 'Couture & Energy',
    badgeLabel: 'Smart Energy',
    badgeTone: 'teal',
    badgeIcon: 'sparkles',
    ctaLabel: 'Explore System',
    ctaIcon: 'cube',
    location: 'Kampala, UG',
    priceLabel: 'UGX 42,500,000',
    dealTag: 'Zero-Blackout Kit',
    imageUrl: solarSystemImg,
    gallery: [
      {
        label: 'Roof Array',
        imageUrl: solarSystemImg,
        caption: 'All-black architectural monocrystalline panels for luxury villas & hotels',
        panOffset: 0,
      },
      {
        label: 'Lithium Vault',
        imageUrl: greenEnergyDetailImg,
        caption: 'Wall-mounted 30kWh LiFePO4 battery & 3-phase hybrid inverter',
        panOffset: 0.15,
      },
    ],
    hostName: 'Solaris Architectural Power',
    hostHandle: '@solaris_ug',
    hostLocation: 'Ntinda Tech Park, Kampala',
    hostPhone: '+256 700 940 225',
    rating: 4.9,
    spatialFormat: 'System Blueprint 3D',
    isDeal: true,
    editorialNote:
      'Silent, zero-blackout architectural solar independence engineered for luxury mansions and boutique resorts—running AC, pool pumps, and EV chargers seamlessly.',
    specs: [
      { label: 'Storage', value: '30 kWh LiFePO4' },
      { label: 'Inverter', value: '15 kW 3-Phase Hybrid' },
      { label: 'Switchover', value: '< 4 ms Seamless' },
      { label: 'Warranty', value: '15-Year Performance' },
    ],
    highlights: [
      'Flush all-black architectural roof array integration',
      'Smart mobile power monitoring & load balancing',
      'Full Kampala engineering & UMEME net-metering',
    ],
    savesCount: 685,
  },

  // =========================================================================
  // SPARE PARTS DEPARTMENT SHOWROOMS
  // =========================================================================
  {
    id: 'fy-parts-ceramic-brake-turbo',
    title: 'Carbon-Ceramic Brake & Turbo Vault',
    subtitle: 'Brembo Calipers, Forged Pistons & Twin-Scroll Turbos',
    category: 'Spare Parts',
    subCategory: 'Brakes & Turbo',
    subCategories: ['Brakes & Turbo', 'Spare Parts', 'Performance OEM'],
    badgeLabel: 'Spare Parts 3D',
    badgeTone: 'amber',
    badgeIcon: 'wrench',
    ctaLabel: 'Inspect Parts',
    ctaIcon: 'wrench',
    location: 'Lugogo Auto Hub, Kampala',
    priceLabel: 'UGX 4,850,000',
    dealTag: 'OEM Certified Kit',
    imageUrl: obsidianSparePartsImg,
    gallery: [
      {
        label: 'Rotor & Turbo',
        imageUrl: obsidianSparePartsImg,
        caption: 'Cross-drilled 390mm carbon-ceramic brake rotor, billet twin-scroll turbo & forged piston kit',
        panOffset: 0,
      },
      {
        label: 'Forged Alloys',
        imageUrl: carAlloyWrapImg,
        caption: 'Lightweight monoblock alloy wheels & satin obsidian vehicle wrap pairings',
        panOffset: -0.22,
      },
      {
        label: 'Aero Front Kits',
        imageUrl: carBumperKitImg,
        caption: 'Precision-molded OEM sport bumper & gloss carbon intake assemblies',
        panOffset: 0.22,
      },
      {
        label: 'Tyres & Grip',
        imageUrl: carTyresKitImg,
        caption: 'High-speed performance tyres & matched caliper clearance verification',
        panOffset: 0.12,
      },
    ],
    hostName: 'Apex Motorsport Spare Parts',
    hostHandle: '@apexparts_ug',
    hostLocation: 'Lugogo Bypass Auto Plaza, Kampala',
    hostPhone: '+256 700 842 110',
    rating: 4.9,
    spatialFormat: '360° OEM Parts Studio',
    isLiveFeed: true,
    isDeal: true,
    editorialNote:
      'Authentic OEM and motorsport-grade drivetrain, braking, and forced-induction spare parts staged under studio lighting for millimeter-accurate verification before dispatch.',
    specs: [
      { label: 'Fitment', value: 'Mercedes / Toyota / BMW' },
      { label: 'Grade', value: 'OEM & Forged Billet' },
      { label: 'Warranty', value: '24-Month Guarantee' },
      { label: 'Dispatch', value: 'Same-Day Kampala' },
    ],
    highlights: [
      'VIN-verified OEM part number matching before checkout',
      'Laser-balanced rotors, billet turbochargers & forged pistons',
      'Professional bay installation available in Kampala',
    ],
    savesCount: 912,
  },
  {
    id: 'fy-parts-forged-alloy-wrap',
    title: 'Forged Alloy Wheels & Wrap Studio',
    subtitle: '20"–22" Forged Rims & Metallic Film Kits',
    category: 'Spare Parts',
    subCategory: 'Alloy Wheels & Wraps',
    subCategories: ['Alloy Wheels & Wraps', 'Spare Parts'],
    badgeLabel: 'Wheels & Rims',
    badgeTone: 'steel',
    badgeIcon: 'wrench',
    ctaLabel: 'Explore Studio',
    ctaIcon: 'cube',
    location: 'Ntinda Tuning Bay, Kampala',
    priceLabel: 'UGX 6,200,000',
    dealTag: 'Set of 4 + Balancing',
    imageUrl: carAlloyWrapImg,
    gallery: [
      {
        label: 'Forged Rims',
        imageUrl: carAlloyWrapImg,
        caption: 'CNC-milled staggered forged alloy rims with brushed titanium lip & satin wrap film',
        panOffset: 0,
      },
      {
        label: 'Brake Pairing',
        imageUrl: obsidianSparePartsImg,
        caption: 'Big-brake caliper clearance check for 20-inch and 22-inch rim profiles',
        panOffset: -0.2,
      },
      {
        label: 'All-Terrain Tyres',
        imageUrl: carTyresKitImg,
        caption: 'Matched low-profile and all-terrain performance tyre bundles',
        panOffset: 0.2,
      },
    ],
    hostName: 'Kigo Forged Wheels & Parts',
    hostHandle: '@kigoforged_ug',
    hostLocation: 'Ntinda Industrial Crescent, Kampala',
    hostPhone: '+256 700 842 290',
    rating: 4.9,
    spatialFormat: '360° Fitment Gallery',
    isDeal: true,
    editorialNote:
      'Aerospace-grade 6061-T6 forged alloy wheels and self-healing satin PPF wraps curated for Mercedes-Benz, Land Cruiser, Range Rover, and Toyota Harrier builds.',
    specs: [
      { label: 'Material', value: '6061-T6 Forged Alloy' },
      { label: 'Sizes', value: '18" – 22" Staggered' },
      { label: 'Bolt Pattern', value: '5x112 / 5x114.3 / 5x150' },
      { label: 'Finish', value: 'Satin Gunmetal / Gold' },
    ],
    highlights: [
      'Includes computerized road-force wheel balancing',
      'Anti-theft titanium lug nut set included',
      'Custom offset consultation for SUVs & sedans',
    ],
    savesCount: 748,
  },
  {
    id: 'fy-parts-oem-aero-bumpers',
    title: 'OEM Aero Bumper & Grille Parts',
    subtitle: 'AMG, M-Sport & Land Cruiser Facelift Kits',
    category: 'Spare Parts',
    subCategory: 'Aero Bumper Kits',
    subCategories: ['Aero Bumper Kits', 'Spare Parts'],
    badgeLabel: 'Body & Aero',
    badgeTone: 'indigo',
    badgeIcon: 'wrench',
    ctaLabel: 'View Body Kits',
    ctaIcon: 'wrench',
    location: 'Industrial Area, Kampala',
    priceLabel: 'UGX 3,950,000',
    imageUrl: carBumperKitImg,
    gallery: [
      {
        label: 'Front Aero Kit',
        imageUrl: carBumperKitImg,
        caption: 'OEM-spec polypropylene front bumper, gloss grille & LED DRL air curtains',
        panOffset: 0,
      },
      {
        label: 'Drivetrain Vault',
        imageUrl: obsidianSparePartsImg,
        caption: 'Matching cooling intercoolers, brake ducts & undertray shields',
        panOffset: 0.2,
      },
      {
        label: 'Wheel Pairing',
        imageUrl: carAlloyWrapImg,
        caption: 'Complete exterior refresh with forged alloys and fender flares',
        panOffset: -0.2,
      },
    ],
    hostName: 'East Africa OEM Body Parts',
    hostHandle: '@eaoem_body',
    hostLocation: '7th Street Industrial Area, Kampala',
    hostPhone: '+256 700 842 415',
    rating: 4.8,
    spatialFormat: '360° Body Fitment',
    editorialNote:
      'Factory-tolerance front bumpers, Panamericana grilles, matrix LED headlamps, and diffuser assemblies engineered for seamless plug-and-play installation.',
    specs: [
      { label: 'Polymer', value: 'OEM Injection PP' },
      { label: 'Sensors', value: 'PDC & Radar Ready' },
      { label: 'Paint', value: 'Primer / Factory Match' },
      { label: 'Fitment', value: 'Direct Bolt-On' },
    ],
    highlights: [
      'Zero-gap OEM mounting tabs and radar sensor brackets',
      'Optional oven-baked factory color paint matching',
      'Nationwide insured courier delivery across East Africa',
    ],
    savesCount: 624,
  },
  {
    id: 'fy-parts-allterrain-tyres-suspension',
    title: 'All-Terrain Tyres & Suspension Parts',
    subtitle: 'Heavy-Duty Shock Absorbers, Control Arms & Tyres',
    category: 'Spare Parts',
    subCategory: 'Tyres & Suspension',
    subCategories: ['Tyres & Suspension', 'Spare Parts'],
    badgeLabel: 'Chassis Parts',
    badgeTone: 'teal',
    badgeIcon: 'wrench',
    ctaLabel: 'Explore Parts',
    ctaIcon: 'wrench',
    location: 'Nakawa Auto Centre, Kampala',
    priceLabel: 'UGX 2,900,000',
    dealTag: '4-Tyre Bundle',
    imageUrl: carTyresKitImg,
    gallery: [
      {
        label: 'Tyre Showcase',
        imageUrl: carTyresKitImg,
        caption: 'Reinforced silica-compound highway & all-terrain tyre sets engineered for East African roads',
        panOffset: 0,
      },
      {
        label: 'Braking & Rotor',
        imageUrl: obsidianSparePartsImg,
        caption: 'Heavy-duty ventilated brake discs, ceramic pads & wheel hub bearings',
        panOffset: -0.18,
      },
      {
        label: 'Rim Fitment',
        imageUrl: carAlloyWrapImg,
        caption: 'Direct wheel & tyre mounting with 3D laser alignment',
        panOffset: 0.2,
      },
    ],
    hostName: 'Savannah Chassis & Tyres',
    hostHandle: '@savannah_chassis',
    hostLocation: 'Nakawa Motor Plaza, Kampala',
    hostPhone: '+256 700 842 612',
    rating: 4.9,
    spatialFormat: '360° Chassis Showroom',
    isDeal: true,
    editorialNote:
      'Fresh-DOT premium tyres, nitrogen-charged coilover shocks, and forged suspension arms engineered for quiet highway poise and rugged upcountry durability.',
    specs: [
      { label: 'DOT Year', value: '2025–2026 Fresh Stock' },
      { label: 'Load Rating', value: 'XL Reinforced SUV' },
      { label: 'Alignment', value: 'Free 3D Laser Setup' },
      { label: 'Warranty', value: '50,000 km Road Cover' },
    ],
    highlights: [
      'Guaranteed fresh DOT manufacture date on every tyre',
      'Genuine KYB, Bilstein & OEM air-suspension struts',
      'Free valve replacement, nitrogen fill & rotation',
    ],
    savesCount: 589,
  },

  // =========================================================================
  // MACHINERY DEPARTMENT SHOWROOMS (POPCORN, CAFÉ, INDUSTRIAL, GENERATORS)
  // =========================================================================
  {
    id: 'fy-machine-gold-popcorn-pro',
    title: 'Gold Cinema Popcorn Machine Pro',
    subtitle: 'Commercial 16oz Stainless Kettle & Heated Showcase',
    category: 'Machinery',
    subCategory: 'Popcorn Machines',
    subCategories: ['Popcorn Machines', 'Machinery', 'Commercial Food'],
    badgeLabel: 'Machinery 3D',
    badgeTone: 'gold',
    badgeIcon: 'factory',
    ctaLabel: 'Explore Machine',
    ctaIcon: 'factory',
    location: 'Kampala Commercial Hub',
    priceLabel: 'UGX 3,450,000',
    dealTag: 'Cinema Pro Series',
    imageUrl: obsidianPopcornMachineImg,
    gallery: [
      {
        label: 'Front Showcase',
        imageUrl: obsidianPopcornMachineImg,
        caption: 'Matte obsidian & brushed champagne-gold glass commercial popcorn cabinet with illuminated deck',
        panOffset: 0,
      },
      {
        label: 'Food Production',
        imageUrl: catFoodImg,
        caption: 'High-output concession & catering production pairing for cinemas, malls & events',
        panOffset: -0.2,
      },
      {
        label: 'Workshop Build',
        imageUrl: catToolsImg,
        caption: 'Heavy-gauge stainless steel motor gear assembly & easy-clean heated warming tray',
        panOffset: 0.2,
      },
    ],
    hostName: 'beho Commercial Machinery',
    hostHandle: '@beho_machines',
    hostLocation: 'Nasser & Entebbe Rd Machinery Plaza, Kampala',
    hostPhone: '+256 700 918 200',
    rating: 5.0,
    spatialFormat: '360° Machine Studio',
    isLiveFeed: true,
    isDeal: true,
    editorialNote:
      'Flagship commercial cinema popcorn machine crafted with tempered clear glass, a rapid-heat 16oz non-stick stainless kettle, warm LED display lighting, and heavy-duty continuous-run stirrer motor.',
    specs: [
      { label: 'Kettle Size', value: '16 oz Stainless Pro' },
      { label: 'Output', value: '320 Servings / Hour' },
      { label: 'Power', value: '1,600W · 220–240V' },
      { label: 'Warranty', value: '2-Year Parts & Motor' },
    ],
    highlights: [
      'Heated bottom deck & kernel sifter drawer keep every batch crisp',
      'Independent switches for kettle heat, motorized stirrer & display lights',
      'Includes stainless scoop, measuring cups & spare heating element',
    ],
    savesCount: 1124,
  },
  {
    id: 'fy-machine-espresso-bakery-pro',
    title: 'Commercial Café & Food Machinery',
    subtitle: 'Dual-Boiler Espresso, Ice Cream & Bakery Systems',
    category: 'Machinery',
    subCategory: 'Café & Food Machines',
    subCategories: ['Café & Food Machines', 'Machinery'],
    badgeLabel: 'Commercial Pro',
    badgeTone: 'amber',
    badgeIcon: 'factory',
    ctaLabel: 'Inspect Machines',
    ctaIcon: 'factory',
    location: 'Nakasero Trade Centre, UG',
    priceLabel: 'UGX 14,800,000',
    imageUrl: catFoodImg,
    gallery: [
      {
        label: 'Hospitality Line',
        imageUrl: catFoodImg,
        caption: 'Commercial hospitality preparation machines for luxury cafés, hotels & bakeries',
        panOffset: 0,
      },
      {
        label: 'Concession Unit',
        imageUrl: obsidianPopcornMachineImg,
        caption: 'High-margin cinema & lounge popcorn and snack production equipment',
        panOffset: 0.22,
      },
      {
        label: 'Kitchen Layout',
        imageUrl: obsidianKitchenImg,
        caption: 'Architectural stainless counter integration for commercial food studios',
        panOffset: -0.2,
      },
    ],
    hostName: 'Equatorial Hospitality Machines',
    hostHandle: '@equatorial_machines',
    hostLocation: 'Nakasero Commercial Arcade, Kampala',
    hostPhone: '+256 700 918 340',
    rating: 4.9,
    spatialFormat: '360° Equipment Bay',
    editorialNote:
      'Turnkey commercial food and beverage machinery—from Italian dual-group espresso machines and convection ovens to soft-serve freezers and automated dough mixers.',
    specs: [
      { label: 'Grade', value: '304 Food-Grade Steel' },
      { label: 'Phase', value: 'Single / 3-Phase Ready' },
      { label: 'Training', value: 'On-Site Staff Setup' },
      { label: 'Service', value: 'Kampala Tech Support' },
    ],
    highlights: [
      'Full spare-parts inventory stocked locally in Kampala',
      'Commissioning, water filtration & barista training included',
      'Commercial leasing & business invoice support',
    ],
    savesCount: 732,
  },
  {
    id: 'fy-machine-industrial-power-tools',
    title: 'Industrial CNC & Power Tools Vault',
    subtitle: 'Brushless Workshop Machinery, Compressors & Welders',
    category: 'Machinery',
    subCategory: 'Power Tools & CNC',
    subCategories: ['Power Tools & CNC', 'Machinery'],
    badgeLabel: 'Industrial 3D',
    badgeTone: 'steel',
    badgeIcon: 'factory',
    ctaLabel: 'Explore Machinery',
    ctaIcon: 'wrench',
    location: '6th Street Industrial Area, UG',
    priceLabel: 'UGX 8,900,000',
    dealTag: 'Pro Contractor Kit',
    imageUrl: catToolsImg,
    gallery: [
      {
        label: 'Workshop Bay',
        imageUrl: catToolsImg,
        caption: 'Heavy-duty brushless rotary hammers, laser miter saws, MIG welders & silent air compressors',
        panOffset: 0,
      },
      {
        label: 'Energy Backup',
        imageUrl: greenEnergyDetailImg,
        caption: '3-phase industrial inverter & battery power pairing for uninterrupted workshop uptime',
        panOffset: 0.2,
      },
    ],
    hostName: 'Kampala Heavy Machinery House',
    hostHandle: '@kla_machinery',
    hostLocation: '6th Street Industrial Area, Kampala',
    hostPhone: '+256 700 918 515',
    rating: 4.9,
    spatialFormat: '360° Workshop Tour',
    isDeal: true,
    editorialNote:
      'Precision-engineered workshop machinery, CNC routers, hydraulic presses, and cordless brushless tool fleets built for construction firms and manufacturing studios.',
    specs: [
      { label: 'Motor', value: 'High-Torque Brushless' },
      { label: 'Duty Cycle', value: 'Continuous Industrial' },
      { label: 'Voltage', value: '240V / 415V 3-Phase' },
      { label: 'Warranty', value: '3-Year Commercial' },
    ],
    highlights: [
      'Live demonstration bay before purchase',
      'Certified calibration & spare carbon/brushless modules',
      'Bulk contractor fleet discounts available',
    ],
    savesCount: 648,
  },
  {
    id: 'fy-machine-hybrid-generator-pro',
    title: '30kVA Silent Hybrid Generator & Power',
    subtitle: 'Acoustic-Canopy Backup Machine + Solar Sync',
    category: 'Machinery',
    subCategory: 'Generators & Solar',
    subCategories: ['Generators & Solar', 'Machinery'],
    badgeLabel: 'Power Machine',
    badgeTone: 'emerald',
    badgeIcon: 'factory',
    ctaLabel: 'Inspect Power Unit',
    ctaIcon: 'cube',
    location: 'Ntinda Industrial Park, UG',
    priceLabel: 'UGX 38,500,000',
    imageUrl: greenEnergyDetailImg,
    gallery: [
      {
        label: 'Power Console',
        imageUrl: greenEnergyDetailImg,
        caption: 'Smart 3-phase hybrid industrial power controller & automated ATS switchover console',
        panOffset: 0,
      },
      {
        label: 'Solar Array Sync',
        imageUrl: solarSystemImg,
        caption: 'Fuel-saving rooftop solar integration cutting diesel consumption by up to 70%',
        panOffset: -0.2,
      },
    ],
    hostName: 'Titan Power Machinery UG',
    hostHandle: '@titanpower_ug',
    hostLocation: 'Ntinda Industrial Park, Kampala',
    hostPhone: '+256 700 918 890',
    rating: 5.0,
    spatialFormat: '360° Engineering Studio',
    editorialNote:
      'Ultra-quiet soundproofed 30kVA commercial generator paired with automatic transfer switching and solar hybrid storage for hotels, factories, and luxury estates.',
    specs: [
      { label: 'Output', value: '30 kVA Prime / 33 Standby' },
      { label: 'Noise', value: '62 dBA Acoustic Canopy' },
      { label: 'Switchover', value: 'Automatic ATS Panel' },
      { label: 'Warranty', value: '2,000 hrs / 2 Years' },
    ],
    highlights: [
      'Remote GSM start/stop & fuel-level phone telemetry',
      'Zero-flicker transfer for medical, hotel & factory loads',
      'Scheduled Kampala preventative maintenance plans',
    ],
    savesCount: 794,
  },

  // =========================================================================
  // EXPANDED KITCHEN DEPARTMENT (RICE COOKERS, ISLANDS & DINING)
  // =========================================================================
  {
    id: 'fy-kitchen-smart-rice-cooker',
    title: 'Smart Induction Rice Cooker Pro',
    subtitle: '3D IH Heating, Titanium Inner Pot & Fuzzy Logic AI',
    category: 'Kitchen',
    subCategory: 'Rice Cookers',
    subCategories: ['Rice Cookers', 'Kitchen', 'Smart Appliances'],
    badgeLabel: 'Kitchen Tech',
    badgeTone: 'gold',
    badgeIcon: 'utensils',
    ctaLabel: 'Explore Kitchen',
    ctaIcon: 'utensils',
    location: 'Acacia Culinary Studio, UG',
    priceLabel: 'UGX 780,000',
    dealTag: 'IH Titanium Series',
    imageUrl: obsidianRiceCookerImg,
    gallery: [
      {
        label: 'Rice Cooker Hero',
        imageUrl: obsidianRiceCookerImg,
        caption: 'Matte obsidian & brushed champagne-gold smart induction rice cooker with amber touch display',
        panOffset: 0,
      },
      {
        label: 'Kitchen Context',
        imageUrl: obsidianKitchenImg,
        caption: 'Seamless countertop styling on dark honed basalt and brass culinary islands',
        panOffset: -0.22,
      },
      {
        label: 'Dining Pairing',
        imageUrl: diningTableImg,
        caption: 'From smart pressure-steamed jasmine & basmati rice straight to architectural dining',
        panOffset: 0.2,
      },
    ],
    hostName: 'Acacia Culinary Appliances',
    hostHandle: '@acacia_culinary',
    hostLocation: 'Acacia Avenue Design Centre, Kampala',
    hostPhone: '+256 700 615 120',
    rating: 5.0,
    spatialFormat: '360° Appliance Studio',
    isLiveFeed: true,
    isDeal: true,
    editorialNote:
      'Precision 3D Induction Heating wraps the heavy 5-layer titanium-ceramic pot in uniform thermal energy—delivering restaurant-grade pilau, jasmine, sushi rice, slow-braised stews, and steam dishes at one touch.',
    specs: [
      { label: 'Capacity', value: '5.0 L (10 Cups)' },
      { label: 'Heating', value: '3D Induction (1,350W)' },
      { label: 'Inner Pot', value: '3mm Titanium Ceramic' },
      { label: 'Programs', value: '14 Smart AI Modes' },
    ],
    highlights: [
      '24-hour preset timer & moisture-locking keep-warm valve',
      'Detachable stainless steam lid for effortless cleaning',
      'Includes stainless steamer basket, paddle & 2-year warranty',
    ],
    savesCount: 1385,
  },
  {
    id: 'fy-kitchen-marble-island-espresso',
    title: 'Basalt Chef Island & Built-In Suite',
    subtitle: 'Induction Hob, Steam Oven & Matte Brass Hardware',
    category: 'Kitchen',
    subCategory: 'Chef Kitchens',
    subCategories: ['Chef Kitchens', 'Kitchen', 'Interior Design'],
    badgeLabel: 'Chef Kitchen',
    badgeTone: 'amber',
    badgeIcon: 'utensils',
    ctaLabel: 'Tour Kitchen',
    ctaIcon: 'cube',
    location: 'Kololo Design Quarter, UG',
    priceLabel: 'UGX 62,000,000',
    imageUrl: obsidianKitchenImg,
    gallery: [
      {
        label: 'Monolith Island',
        imageUrl: obsidianKitchenImg,
        caption: 'Book-matched obsidian marble island with recessed LED plinth & waterfall edge',
        panOffset: 0,
      },
      {
        label: 'Smart Appliances',
        imageUrl: obsidianRiceCookerImg,
        caption: 'Coordinated matte obsidian & gold countertop appliances for a unified aesthetic',
        panOffset: 0.18,
      },
      {
        label: 'Fine Dining View',
        imageUrl: fineDiningSalonImg,
        caption: 'Open-plan flow connecting chef prep island directly to formal dining salon',
        panOffset: -0.2,
      },
    ],
    hostName: 'Bespoke Kitchens Kololo',
    hostHandle: '@kololo_kitchens',
    hostLocation: 'Acacia & Kololo Hill, Kampala',
    hostPhone: '+256 700 615 410',
    rating: 4.9,
    spatialFormat: '360° Kitchen Architecture',
    editorialNote:
      'Custom German-engineered cabinetry with soft-close Blum hardware, integrated induction cooktops, concealed wine chillers, and monolithic sintered stone islands.',
    specs: [
      { label: 'Worktop', value: 'Nero Marquina Quartz' },
      { label: 'Hardware', value: 'Blum Austria Soft-Close' },
      { label: 'Appliances', value: 'Integrated Induction' },
      { label: 'Delivery', value: 'Custom 3D Measure' },
    ],
    highlights: [
      'Complimentary 3D architectural measurement in Kampala',
      'Fingerprint-resistant matte Fenix obsidian cabinetry',
      '10-year structural cabinetry & hinge warranty',
    ],
    savesCount: 940,
  },
  {
    id: 'fy-kitchen-walnut-dining-studio',
    title: 'Walnut Architectural Dining & Kitchen',
    subtitle: '10-Seat Live-Edge Dining Suite & Pantry Cabinetry',
    category: 'Kitchen',
    subCategory: 'Dining & Islands',
    subCategories: ['Dining & Islands', 'Kitchen', 'Furniture'],
    badgeLabel: 'Dining Suite',
    badgeTone: 'purple',
    badgeIcon: 'utensils',
    ctaLabel: 'Explore Suite',
    ctaIcon: 'cart',
    location: 'Bugolobi Design Loft, UG',
    priceLabel: 'UGX 18,400,000',
    dealTag: '10-Seat Custom Set',
    imageUrl: diningTableImg,
    gallery: [
      {
        label: 'Dining Table',
        imageUrl: diningTableImg,
        caption: 'Sculptural solid hardwood dining table paired with upholstered architectural chairs',
        panOffset: 0,
      },
      {
        label: 'Kitchen Backdrop',
        imageUrl: obsidianKitchenImg,
        caption: 'Seamless matte black & warm oak pantry transition behind the dining room',
        panOffset: -0.2,
      },
      {
        label: 'Hospitality Styling',
        imageUrl: fineDiningSalonImg,
        caption: 'Warm pendant lighting and metallic tableware showcase',
        panOffset: 0.2,
      },
    ],
    hostName: 'Bugolobi Timber & Stone',
    hostHandle: '@bugolobi_timber',
    hostLocation: 'Spring Road, Bugolobi, Kampala',
    hostPhone: '+256 700 615 788',
    rating: 4.9,
    spatialFormat: '360° Dining Studio',
    isDeal: true,
    editorialNote:
      'Hand-finished kiln-dried walnut dining suite engineered with sculptural pedestal legs and stain-resistant Italian bouclé dining chairs.',
    specs: [
      { label: 'Seating', value: '10 Adults Comfortably' },
      { label: 'Timber', value: 'Solid Kiln-Dried Walnut' },
      { label: 'Finish', value: 'Matte UV Oil Seal' },
      { label: 'Chairs', value: '10 Upholstered Included' },
    ],
    highlights: [
      'Custom table length available from 2.2m to 3.6m',
      'White-glove assembly inside your dining space',
      'Matching marble-top sideboard console available',
    ],
    savesCount: 815,
  },

  // =========================================================================
  // BATHROOM DEPARTMENT SHOWROOMS (WASHING MACHINES, SPA SUITES, LAUNDRY)
  // =========================================================================
  {
    id: 'fy-bath-smart-washing-machine',
    title: 'Smart Inverter 12kg Washing Machine',
    subtitle: 'AI Direct-Drive Front Load · Steam Sanitize & Gold Trim',
    category: 'Bathroom',
    subCategory: 'Washing Machines',
    subCategories: ['Washing Machines', 'Bathroom', 'Smart Appliances'],
    badgeLabel: 'Bathroom 3D',
    badgeTone: 'cyan',
    badgeIcon: 'bath',
    ctaLabel: 'Inspect Machine',
    ctaIcon: 'bath',
    location: 'Acacia Home Tech, Kampala',
    priceLabel: 'UGX 3,850,000',
    dealTag: 'AI Direct Drive',
    imageUrl: obsidianWashingMachineImg,
    gallery: [
      {
        label: 'Front Load Hero',
        imageUrl: obsidianWashingMachineImg,
        caption: 'Brushed dark titanium 12kg front-load washing machine with amber LED smart dial in marble spa bay',
        panOffset: 0,
      },
      {
        label: 'Spa Suite Context',
        imageUrl: realEstateSuiteImg,
        caption: 'Integrated architectural bathroom & concealed laundry utility cabinetry',
        panOffset: -0.22,
      },
      {
        label: 'Interior Finishes',
        imageUrl: obsidianInteriorStudioImg,
        caption: 'Coordinated Nero Marquina stone and brushed brass wet-room fixtures',
        panOffset: 0.2,
      },
    ],
    hostName: 'OptiHome Luxury Appliances',
    hostHandle: '@optihome_ug',
    hostLocation: 'Acacia Mall & Forest Mall, Kampala',
    hostPhone: '+256 700 724 100',
    rating: 5.0,
    spatialFormat: '360° Appliance & Spa View',
    isLiveFeed: true,
    isDeal: true,
    editorialNote:
      'Whisper-quiet 12kg AI Direct-Drive inverter front-load washing machine that senses fabric weight and softness automatically, finished in smoked dark titanium glass with allergen-killing steam care.',
    specs: [
      { label: 'Capacity', value: '12 kg Wash / 1,400 RPM' },
      { label: 'Motor', value: 'AI Direct-Drive Inverter' },
      { label: 'Hygiene', value: '99.9% Steam Sanitize' },
      { label: 'Warranty', value: '10-Year Motor Cover' },
    ],
    highlights: [
      '39-minute TurboWash full load with ultra-low water & power draw',
      'Wi-Fi cycle alerts, auto-detergent dosing & child lock',
      'Free Kampala plumbing hook-up & leveling installation',
    ],
    savesCount: 1290,
  },
  {
    id: 'fy-bath-obsidian-spa-suite',
    title: 'Matte Obsidian Spa Bathroom Suite',
    subtitle: 'Freestanding Stone Tub, Rainfall Shower & Smart Mirror',
    category: 'Bathroom',
    subCategory: 'Obsidian Spa Suites',
    subCategories: ['Obsidian Spa Suites', 'Bathroom', 'Interior Design'],
    badgeLabel: 'Spa Bathroom',
    badgeTone: 'teal',
    badgeIcon: 'bath',
    ctaLabel: 'Tour Spa Suite',
    ctaIcon: 'bath',
    location: 'Kololo Architecture Row, UG',
    priceLabel: 'UGX 28,500,000',
    imageUrl: realEstateSuiteImg,
    gallery: [
      {
        label: 'Master Spa',
        imageUrl: realEstateSuiteImg,
        caption: 'Architectural stone bathroom suite with floating vanity, warm cove LEDs & walk-in rainfall shower',
        panOffset: 0,
      },
      {
        label: 'Utility & Laundry',
        imageUrl: obsidianWashingMachineImg,
        caption: 'Matching dark titanium built-in front-load washing machine alcove',
        panOffset: 0.22,
      },
      {
        label: 'Material Palette',
        imageUrl: obsidianInteriorStudioImg,
        caption: 'Brushed champagne-gold mixers, fluted timber vanity & honed marble slabs',
        panOffset: -0.2,
      },
    ],
    hostName: 'Aquatica Luxury Bath Studio',
    hostHandle: '@aquatica_ug',
    hostLocation: 'Kololo Hill Drive, Kampala',
    hostPhone: '+256 700 724 340',
    rating: 4.9,
    spatialFormat: '360° Wet-Room Showcase',
    editorialNote:
      'Hotel-grade residential spa bathroom package including thermostatic brushed-gold rainfall mixers, cast-stone soaking tub, rimless smart WC, and anti-fog backlit mirror.',
    specs: [
      { label: 'Fixtures', value: 'PVD Brushed Gold Brass' },
      { label: 'Vanity', value: 'Floating Sintered Stone' },
      { label: 'Shower', value: 'Thermostatic Rainfall' },
      { label: 'Mirror', value: 'Anti-Fog Touch LED' },
    ],
    highlights: [
      'Complete turnkey bathroom hardware & stone specification',
      'Scratch-proof PVD gold coating resistant to hard water',
      '3D wet-room layout consultation included',
    ],
    savesCount: 874,
  },
  {
    id: 'fy-bath-washer-dryer-tower',
    title: 'AI Heat-Pump Washer-Dryer Tower',
    subtitle: '15kg Stacked Wash + Condenser Dry Smart Laundry Hub',
    category: 'Bathroom',
    subCategory: 'Washer-Dryer Towers',
    subCategories: ['Washer-Dryer Towers', 'Bathroom', 'Washing Machines'],
    badgeLabel: 'Laundry Tower',
    badgeTone: 'indigo',
    badgeIcon: 'bath',
    ctaLabel: 'Explore Tower',
    ctaIcon: 'cube',
    location: 'Muyenga Smart Homes, UG',
    priceLabel: 'UGX 7,600,000',
    dealTag: 'Wash + Dry Combo',
    imageUrl: obsidianWashingMachineImg,
    gallery: [
      {
        label: 'Obsidian Laundry',
        imageUrl: obsidianWashingMachineImg,
        caption: 'Dual-drum inverter wash and heat-pump gentle drying engineered for zero fabric shrinkage',
        panOffset: -0.1,
      },
      {
        label: 'Spa Integration',
        imageUrl: realEstateSuiteImg,
        caption: 'Compact single-footprint vertical integration inside modern apartments and villas',
        panOffset: 0.2,
      },
    ],
    hostName: 'OptiHome Luxury Appliances',
    hostHandle: '@optihome_ug',
    hostLocation: 'Acacia Mall & Muyenga, Kampala',
    hostPhone: '+256 700 724 100',
    rating: 4.9,
    spatialFormat: '360° Smart Laundry Studio',
    isDeal: true,
    editorialNote:
      'All-in-one vertical wash-and-dry luxury appliance with center touch control panel, low-temperature heat-pump drying for wool and silk, and whisper-quiet night mode.',
    specs: [
      { label: 'Capacity', value: '15 kg Wash / 10 kg Dry' },
      { label: 'Dryer Tech', value: 'Dual-Inverter Heat Pump' },
      { label: 'Energy', value: 'A+++ Ultra Efficient' },
      { label: 'Control', value: 'Unified Center Panel' },
    ],
    highlights: [
      'Auto-syncs dryer pre-heating 10 minutes before wash finishes',
      'No external exhaust duct required — installs anywhere',
      'Delivers ready-to-wear linen and suits in under 90 minutes',
    ],
    savesCount: 721,
  },

  // =========================================================================
  // CLOTHES & FASHION DEPARTMENT SHOWROOMS
  // =========================================================================
  {
    id: 'fy-clothes-obsidian-boutique',
    title: 'Obsidian Designer Clothes Boutique',
    subtitle: 'Curated Tailored Coats, Cashmere Knitwear & Luxury Menswear',
    category: 'Clothes',
    subCategory: 'Designer Boutiques',
    subCategories: ['Designer Boutiques', 'Clothes', 'Fashion'],
    badgeLabel: 'Clothes 3D',
    badgeTone: 'rose',
    badgeIcon: 'shirt',
    ctaLabel: 'Enter Boutique',
    ctaIcon: 'shirt',
    location: 'Acacia Luxury Wing, Kampala',
    priceLabel: 'UGX 1,450,000',
    dealTag: 'New Season Drop',
    imageUrl: obsidianClothesBoutiqueImg,
    gallery: [
      {
        label: 'Flagship Rail',
        imageUrl: obsidianClothesBoutiqueImg,
        caption: 'Brushed brass garment rails, illuminated obsidian wardrobes & tailored outerwear showcase',
        panOffset: 0,
      },
      {
        label: 'Atelier Salon',
        imageUrl: fashionAtelierImg,
        caption: 'Private fitting lounge & bespoke fabric consultation table',
        panOffset: -0.22,
      },
      {
        label: 'Runway Looks',
        imageUrl: catFashionImg,
        caption: 'Seasonal resortwear, structured blazers & statement leather accessories',
        panOffset: 0.22,
      },
    ],
    hostName: 'Noir & Gold Clothing House',
    hostHandle: '@noirgold_clothes',
    hostLocation: 'Acacia Mall Luxury Wing, Kampala',
    hostPhone: '+256 700 530 112',
    rating: 5.0,
    spatialFormat: '360° Fashion Boutique',
    isLiveFeed: true,
    isDeal: true,
    editorialNote:
      'Step inside Kampala’s flagship Midnight Obsidian designer clothes showroom featuring limited-run structured coats, Italian wool trousers, Egyptian cotton shirts, and evening silhouettes.',
    specs: [
      { label: 'Fabrics', value: 'Cashmere / Merino / Silk' },
      { label: 'Sizing', value: 'XS – XXL + Custom Hem' },
      { label: 'Styling', value: 'Private VIP Fitting' },
      { label: 'Delivery', value: '2-Hr Kampala Courier' },
    ],
    highlights: [
      'Complimentary in-house tailoring & sleeve/hem adjustments',
      'Authenticated luxury designer labels & small-batch capsules',
      'Private after-hours wardrobe styling appointments',
    ],
    savesCount: 1418,
  },
  {
    id: 'fy-clothes-bespoke-tailoring-suits',
    title: 'Bespoke Tailoring & Executive Suits',
    subtitle: 'Hand-Canvassed Super 150s Wool Suits & Tuxedos',
    category: 'Clothes',
    subCategory: 'Bespoke Suits',
    subCategories: ['Bespoke Suits', 'Clothes'],
    badgeLabel: 'Bespoke Suits',
    badgeTone: 'gold',
    badgeIcon: 'shirt',
    ctaLabel: 'Book Fitting',
    ctaIcon: 'shirt',
    location: 'Kololo Couture Lane, UG',
    priceLabel: 'UGX 2,950,000',
    imageUrl: fashionAtelierImg,
    gallery: [
      {
        label: 'Tailor Atelier',
        imageUrl: fashionAtelierImg,
        caption: 'Full-canvas bespoke suiting atelier with Italian Loro Piana & Scabal fabric books',
        panOffset: 0,
      },
      {
        label: 'Showroom Rack',
        imageUrl: obsidianClothesBoutiqueImg,
        caption: 'Finished midnight tuxedos, double-breasted blazers & silk pocket squares',
        panOffset: 0.2,
      },
      {
        label: 'Evening Styling',
        imageUrl: slideCoutureImg,
        caption: 'Black-tie ceremonial & executive boardroom styling previews',
        panOffset: -0.2,
      },
    ],
    hostName: 'Savile & Kololo Tailors',
    hostHandle: '@savilekololo',
    hostLocation: 'Acacia Rise, Kololo, Kampala',
    hostPhone: '+256 700 530 404',
    rating: 5.0,
    spatialFormat: '360° Bespoke Salon',
    editorialNote:
      'Precision 32-point hand measurement, full floating horsehair canvas construction, and hand-stitched lapel buttonholes crafted for CEOs, diplomats, and wedding grooms.',
    specs: [
      { label: 'Cloth', value: 'Super 150s Italian Wool' },
      { label: 'Canvas', value: 'Full Floating Hand-Sewn' },
      { label: 'Turnaround', value: '7 Days Express / 14 Std' },
      { label: 'Fittings', value: '2 Master Fittings' },
    ],
    highlights: [
      'Over 400 Italian and British wool, linen & velvet swatches',
      'Personalized monogram embroidery inside the jacket lining',
      'Lifetime complimentary seam & waist adjustments',
    ],
    savesCount: 1082,
  },
  {
    id: 'fy-clothes-limited-sneakers-vault',
    title: 'Limited Sneakers & Streetwear Vault',
    subtitle: 'Authenticated Collector Kicks, Hoodies & Luxury Athleisure',
    category: 'Clothes',
    subCategory: 'Sneakers & Streetwear',
    subCategories: ['Sneakers & Streetwear', 'Clothes', 'Sports & Gym'],
    badgeLabel: 'Sneaker Vault',
    badgeTone: 'purple',
    badgeIcon: 'shirt',
    ctaLabel: 'Explore Vault',
    ctaIcon: 'cart',
    location: 'Kampala Boulevard, UG',
    priceLabel: 'UGX 680,000',
    dealTag: '100% Authentic Boxed',
    imageUrl: nikeSneakerImg,
    gallery: [
      {
        label: 'Collector Kicks',
        imageUrl: nikeSneakerImg,
        caption: 'Authenticated limited-edition Air Max, retro runners & architectural luxury sneakers',
        panOffset: 0,
      },
      {
        label: 'Apparel Wall',
        imageUrl: obsidianClothesBoutiqueImg,
        caption: 'Heavyweight 480gsm hoodies, technical jackets & tailored cargo trousers',
        panOffset: 0.2,
      },
    ],
    hostName: 'SoleVault Kampala',
    hostHandle: '@solevault_ug',
    hostLocation: 'Kampala Boulevard Mall, Kampala',
    hostPhone: '+256 700 530 778',
    rating: 4.9,
    spatialFormat: '360° Collector Display',
    isDeal: true,
    editorialNote:
      'Multi-point authenticated sneaker and luxury streetwear vault carrying deadstock releases, heavyweight French-terry apparel, and protective display cases.',
    specs: [
      { label: 'Authenticity', value: 'NFC Tag Verified' },
      { label: 'Sizes', value: 'EU 37 – 47 In Stock' },
      { label: 'Condition', value: 'Deadstock Original Box' },
      { label: 'Exchange', value: '7-Day Easy Size Swap' },
    ],
    highlights: [
      'UV & stitch authentication certificate with every pair',
      'Hard-to-find collector colorways sourced directly',
      'Express same-day boda or VIP car delivery in Kampala',
    ],
    savesCount: 965,
  },
  {
    id: 'fy-clothes-haute-couture-gallery',
    title: 'Haute Couture Eveningwear & Silk Gallery',
    subtitle: 'Gala Gowns, Resort Linen & Hand-Beaded Silk Ensembles',
    category: 'Clothes',
    subCategory: 'Eveningwear & Silk',
    subCategories: ['Eveningwear & Silk', 'Clothes'],
    badgeLabel: 'Haute Couture',
    badgeTone: 'rose',
    badgeIcon: 'sparkles',
    ctaLabel: 'Explore Couture',
    ctaIcon: 'sparkles',
    location: 'Nakasero Fashion House, UG',
    priceLabel: 'UGX 2,400,000',
    imageUrl: slideCoutureImg,
    gallery: [
      {
        label: 'Couture Look',
        imageUrl: slideCoutureImg,
        caption: 'Architectural silk draping & sculptural eveningwear curated for red-carpet occasions',
        panOffset: 0,
      },
      {
        label: 'Boutique Gallery',
        imageUrl: obsidianClothesBoutiqueImg,
        caption: 'Champagne-lit dressing gallery with full-height tri-fold mirrors',
        panOffset: -0.2,
      },
      {
        label: 'Fabric Craft',
        imageUrl: catFashionImg,
        caption: 'Hand-selected mulberry silk, organza & embroidered lace editions',
        panOffset: 0.2,
      },
    ],
    hostName: 'Atelier Lumière Kampala',
    hostHandle: '@atelierlumiere_ug',
    hostLocation: 'Nakasero Hill Road, Kampala',
    hostPhone: '+256 700 530 920',
    rating: 5.0,
    spatialFormat: '360° Couture Gallery',
    editorialNote:
      'One-of-a-kind eveningwear, luxury silk resort pieces, and bespoke bridal couture crafted in limited numbered runs with private fitting consultations.',
    specs: [
      { label: 'Edition', value: 'Limited 1-of-5 Runs' },
      { label: 'Silk Grade', value: '22-Momme Mulberry' },
      { label: 'Fitting', value: 'Private Champagne Suite' },
      { label: 'Alterations', value: 'Complimentary Custom' },
    ],
    highlights: [
      'Exclusive event registration so no duplicate gown attends your gala',
      'Custom silhouette tailoring & matching clutch pairing',
      'International shipping & garment-bag preservation',
    ],
    savesCount: 842,
  },

  // =========================================================================
  // INTERIOR DESIGN DEPARTMENT SHOWROOMS
  // =========================================================================
  {
    id: 'fy-interior-architectural-studio',
    title: 'Architectural Interior Design Studio',
    subtitle: 'Turnkey Residence Design, Material Boards & 3D Lighting',
    category: 'Interior Design',
    subCategory: 'Material Studios',
    subCategories: ['Material Studios', 'Interior Design', 'Living Room'],
    badgeLabel: 'Interior Design',
    badgeTone: 'gold',
    badgeIcon: 'palette',
    ctaLabel: 'Explore Studio',
    ctaIcon: 'palette',
    location: 'Kololo Design District, UG',
    priceLabel: 'UGX 14,500,000',
    dealTag: 'Full 3D Blueprint',
    imageUrl: obsidianInteriorStudioImg,
    gallery: [
      {
        label: 'Material Studio',
        imageUrl: obsidianInteriorStudioImg,
        caption: 'Nero Marquina marble slabs, fluted walnut wall paneling, brass fixtures & custom chandelier studio',
        panOffset: 0,
      },
      {
        label: 'Double-Height Concept',
        imageUrl: doubleHeightLivingImg,
        caption: 'Completed double-height marble living room with floating gallery staircase',
        panOffset: -0.22,
      },
      {
        label: 'Hospitality Concept',
        imageUrl: fineDiningSalonImg,
        caption: 'Warm architectural cove lighting & sculptural fine-dining interior execution',
        panOffset: 0.22,
      },
      {
        label: 'Presidential Suite',
        imageUrl: presidentialLivingImg,
        caption: 'Bespoke furniture sourcing, acoustic wall panelling & automated drapes',
        panOffset: 0.1,
      },
    ],
    hostName: 'Studio Obsidian Interiors',
    hostHandle: '@studio_obsidian_ug',
    hostLocation: 'Kololo Design Quarter, Kampala',
    hostPhone: '+256 700 418 100',
    rating: 5.0,
    spatialFormat: '360° Interior Architecture',
    isLiveFeed: true,
    isDeal: true,
    editorialNote:
      'Award-winning interior architecture studio transforming Kampala villas, penthouses, and boutique hotels with Italian marble, custom joinery, circadian lighting, and photorealistic 3D walkthroughs before build.',
    specs: [
      { label: 'Deliverable', value: 'Full 3D + BoQ + Build' },
      { label: 'Materials', value: 'Italian Stone & Walnut' },
      { label: 'Lighting', value: 'Smart Lutron Scenes' },
      { label: 'Timeline', value: '6 – 14 Weeks Turnkey' },
    ],
    highlights: [
      'Walk through your future home in 3D before purchasing a single tile',
      'Direct factory sourcing from Milan, Istanbul & Dubai',
      'End-to-end site supervision with fixed-price transparency',
    ],
    savesCount: 1620,
  },
  {
    id: 'fy-interior-double-height-living',
    title: 'Double-Height Marble Living Design',
    subtitle: 'Bespoke Living Room Architecture, Staircase & Lighting',
    category: 'Interior Design',
    subCategory: 'Living Concepts',
    subCategories: ['Living Concepts', 'Interior Design', 'Living Room'],
    badgeLabel: 'Living Concept',
    badgeTone: 'indigo',
    badgeIcon: 'palette',
    ctaLabel: 'View Concept',
    ctaIcon: 'palette',
    location: 'Munyonyo Lakefront, UG',
    priceLabel: 'UGX 48,000,000',
    imageUrl: doubleHeightLivingImg,
    gallery: [
      {
        label: 'Grand Living',
        imageUrl: doubleHeightLivingImg,
        caption: '6-meter ceiling living space with floor-to-ceiling book-matched stone & warm brass accents',
        panOffset: 0,
      },
      {
        label: 'Material Board',
        imageUrl: obsidianInteriorStudioImg,
        caption: 'Curated travertine, smoked oak & bouclé upholstery pairing',
        panOffset: 0.2,
      },
      {
        label: 'Penthouse View',
        imageUrl: obsidianHeroPenthouseImg,
        caption: 'Evening chandelier lighting scene and acoustic sheer drapery',
        panOffset: -0.2,
      },
    ],
    hostName: 'Studio Obsidian Interiors',
    hostHandle: '@studio_obsidian_ug',
    hostLocation: 'Kololo & Munyonyo, Kampala',
    hostPhone: '+256 700 418 100',
    rating: 5.0,
    spatialFormat: '360° Living Concept',
    editorialNote:
      'Signature double-height residential living concept uniting structural glass balustrades, acoustic timber slats, recessed magnetic track lighting, and custom modular seating.',
    specs: [
      { label: 'Scope', value: 'Living + Dining + Foyer' },
      { label: 'Ceiling', value: 'Acoustic Gypsum + LED' },
      { label: 'Feature Wall', value: 'Book-Matched Marble' },
      { label: 'Automation', value: 'Motorized Curtain Rail' },
    ],
    highlights: [
      'Tailored specifically to your house floor plan & orientation',
      'Complete furniture, rug, chandelier & art curation included',
      '3D daylight and night lighting simulation prior to execution',
    ],
    savesCount: 1185,
  },
  {
    id: 'fy-interior-hospitality-dining',
    title: 'Fine Dining & Hospitality Interiors',
    subtitle: 'Restaurants, VIP Lounges & Boutique Hotel Concepts',
    category: 'Interior Design',
    subCategory: 'Dining & Hospitality',
    subCategories: ['Dining & Hospitality', 'Interior Design', 'Kitchen'],
    badgeLabel: 'Hospitality 3D',
    badgeTone: 'amber',
    badgeIcon: 'palette',
    ctaLabel: 'Tour Design',
    ctaIcon: 'palette',
    location: 'Nakasero Penthouse Row, UG',
    priceLabel: 'UGX 85,000,000',
    imageUrl: fineDiningSalonImg,
    gallery: [
      {
        label: 'Dining Salon',
        imageUrl: fineDiningSalonImg,
        caption: 'Sculptural brass lighting, velvet banquettes & warm acoustic oak paneling',
        panOffset: 0,
      },
      {
        label: 'Material Studio',
        imageUrl: obsidianInteriorStudioImg,
        caption: 'Commercial-grade stainproof fabrics, quartz bar counters & brass inlays',
        panOffset: -0.2,
      },
      {
        label: 'Chef Kitchen',
        imageUrl: obsidianKitchenImg,
        caption: 'Open show-kitchen stone counter integration for luxury hospitality venues',
        panOffset: 0.2,
      },
    ],
    hostName: 'Nile Atelier Architecture',
    hostHandle: '@nile_atelier',
    hostLocation: 'Nakasero Hill, Kampala',
    hostPhone: '+256 700 418 520',
    rating: 4.9,
    spatialFormat: '360° Commercial Concept',
    editorialNote:
      'High-impact commercial interior design for upscale restaurants, executive sky lounges, and boutique hotels—engineered for acoustics, guest flow, and Instagram-worthy atmosphere.',
    specs: [
      { label: 'Sector', value: 'Hotels, Dining & Lounges' },
      { label: 'Acoustics', value: 'NRC 0.85 Wall Panels' },
      { label: 'Lighting', value: 'Dimmable 2700K Warm' },
      { label: 'Delivery', value: 'Turnkey Fit-Out' },
    ],
    highlights: [
      'Full MEP, kitchen flow & bespoke bar counter engineering',
      'Commercial fire-retardant luxury textiles & stone',
      'Zero-surprise turnkey project management',
    ],
    savesCount: 904,
  },
  {
    id: 'fy-interior-presidential-turnkey',
    title: 'Presidential Residence Turnkey Design',
    subtitle: 'Full-Home Luxury Architecture, Bedrooms & Smart Lighting',
    category: 'Interior Design',
    subCategory: 'Presidential Turnkey',
    subCategories: ['Presidential Turnkey', 'Interior Design', 'Bedroom', 'Real Estate'],
    badgeLabel: 'Turnkey 3D',
    badgeTone: 'purple',
    badgeIcon: 'palette',
    ctaLabel: 'Explore Turnkey',
    ctaIcon: 'cube',
    location: 'Naguru Summit, Kampala',
    priceLabel: 'UGX 125,000,000',
    dealTag: 'Whole-Home Package',
    imageUrl: presidentialLivingImg,
    gallery: [
      {
        label: 'Presidential Salon',
        imageUrl: presidentialLivingImg,
        caption: 'Panoramic presidential lounge with custom stone fireplace & Italian designer furnishings',
        panOffset: 0,
      },
      {
        label: 'Master Bedroom',
        imageUrl: obsidianHotelBedroomImg,
        caption: 'Tufted leather headboard wall, brass sconces & custom walk-in dressing suite',
        panOffset: 0.2,
      },
      {
        label: 'Material Finishes',
        imageUrl: obsidianInteriorStudioImg,
        caption: 'Complete floor-to-ceiling millwork, lighting & marble procurement',
        panOffset: -0.2,
      },
    ],
    hostName: 'Nile Atelier Architecture',
    hostHandle: '@nile_atelier',
    hostLocation: 'Naguru & Kololo, Kampala',
    hostPhone: '+256 700 418 520',
    rating: 5.0,
    spatialFormat: '360° Whole-Home Studio',
    isDeal: true,
    editorialNote:
      'Move-in-ready presidential interior execution covering living rooms, master suites, bespoke kitchens, spa bathrooms, cinema room, and smart KNX home automation.',
    specs: [
      { label: 'Coverage', value: 'Full 4–6 Bed Residence' },
      { label: 'Smart Home', value: 'Voice, Shade & Climate' },
      { label: 'Millwork', value: 'Custom Walk-In Closets' },
      { label: 'Warranty', value: '5-Year Workmanship' },
    ],
    highlights: [
      'Single point of contact from blank concrete shell to key handover',
      'Bespoke walk-in wardrobes with glass display islands',
      'Private international furniture procurement & customs clearance',
    ],
    savesCount: 1340,
  },

  // =========================================================================
  // EXPANDED AUTOMOTIVE SHOWROOMS (MULTI-CAR SALONS & DIPLOMATIC BONDS)
  // =========================================================================
  {
    id: 'fy-auto-kololo-flagship-salon',
    title: 'Kololo Flagship Prestige Motor Salon',
    subtitle: 'Mercedes-Benz, Range Rover & Lexus Executive Fleet',
    category: 'Automotive',
    subCategory: 'Flagship Salons',
    subCategories: ['Flagship Salons', 'Automotive'],
    badgeLabel: 'Motor Salon',
    badgeTone: 'gold',
    badgeIcon: 'car',
    ctaLabel: 'Tour Salon',
    ctaIcon: 'car',
    location: 'Kololo Hill Drive, Kampala',
    priceLabel: 'UGX 245,000,000',
    dealTag: 'Zero-Duty Diplomatic Ready',
    imageUrl: kololoSalonImg,
    gallery: [
      {
        label: 'Flagship Floor',
        imageUrl: kololoSalonImg,
        caption: 'Climate-controlled Kololo marble auto showroom featuring inspected European & Japanese luxury vehicles',
        panOffset: 0,
      },
      {
        label: 'Supercar Row',
        imageUrl: slideAutoImg,
        caption: 'Curated AMG, Autobiography & executive V8 flagship arrivals',
        panOffset: -0.22,
      },
      {
        label: 'Mercedes C300',
        imageUrl: mercedesC300Img,
        caption: 'Individual vehicle paint-depth & chassis inspection bays',
        panOffset: 0.2,
      },
    ],
    hostName: 'Kololo Prestige Motors',
    hostHandle: '@kololoprestige',
    hostLocation: 'Kololo Hill Drive, Kampala',
    hostPhone: '+256 700 310 500',
    rating: 5.0,
    spatialFormat: '360° Prestige Motor Salon',
    isLiveFeed: true,
    isDeal: true,
    editorialNote:
      'Kampala’s premier indoor prestige auto gallery offering verified low-mileage Mercedes-Benz, Range Rover, Porsche, and Land Cruiser LC300 vehicles with full service history.',
    specs: [
      { label: 'Inventory', value: '38 Verified Luxury Cars' },
      { label: 'Inspection', value: '180-Point Diagnostics' },
      { label: 'Financing', value: 'Bank & Trade-In Ready' },
      { label: 'Registration', value: 'URA Cleared / Diplomatic' },
    ],
    highlights: [
      'Guaranteed authentic mileage with auction & dealer reports',
      'Private test-drive bookings across Kololo & Entebbe Expressway',
      '12-month powertrain warranty & ceramic coating included',
    ],
    savesCount: 1510,
  },
  {
    id: 'fy-auto-executive-supercar-gallery',
    title: 'Executive SUV & Supercar Collection',
    subtitle: 'Bespoke G-Wagon, Urus & Armored VIP Fleet',
    category: 'Automotive',
    subCategory: 'Flagship Salons',
    subCategories: ['Flagship Salons', 'Automotive'],
    badgeLabel: 'VIP Auto 3D',
    badgeTone: 'indigo',
    badgeIcon: 'car',
    ctaLabel: 'Explore Fleet',
    ctaIcon: 'car',
    location: 'Acacia Motor Wing, Kampala',
    priceLabel: 'UGX 490,000,000',
    imageUrl: slideAutoImg,
    gallery: [
      {
        label: 'VIP Gallery',
        imageUrl: slideAutoImg,
        caption: 'Mood-lit obsidian showcase of executive performance sedans and flagship V8 SUVs',
        panOffset: 0,
      },
      {
        label: 'Kololo Showroom',
        imageUrl: kololoSalonImg,
        caption: 'Private client handover lounge & detailing studio',
        panOffset: 0.2,
      },
      {
        label: 'Performance Parts',
        imageUrl: obsidianSparePartsImg,
        caption: 'Factory carbon-ceramic brake and forged wheel customization options',
        panOffset: -0.2,
      },
    ],
    hostName: 'beho Executive Auto',
    hostHandle: '@beho_auto',
    hostLocation: 'Acacia Avenue, Kampala',
    hostPhone: '+256 700 310 888',
    rating: 5.0,
    spatialFormat: '360° VIP Motor Gallery',
    editorialNote:
      'Bespoke sourcing and showroom display of ultra-luxury SUVs, armored executive convoys, and limited-spec sports coupes delivered turnkey to Kampala.',
    specs: [
      { label: 'Tier', value: 'Flagship V8 & Hybrid' },
      { label: 'Detailing', value: 'Full PPF + Ceramic' },
      { label: 'Sourcing', value: 'UK / Dubai / Japan VIP' },
      { label: 'Warranty', value: '2-Year Comprehensive' },
    ],
    highlights: [
      'Pre-shipment live video inspection & paint-meter report',
      'Seamless URA clearance & custom personalized plates',
      'Private chauffeur handover anywhere in Uganda',
    ],
    savesCount: 1295,
  },
  {
    id: 'fy-auto-entebbe-diplomatic-bond',
    title: 'Entebbe Road Diplomatic Car Bond',
    subtitle: 'Hybrid SUVs, Executive Sedans & Fresh Japan Imports',
    category: 'Automotive',
    subCategory: 'Car Bonds & Fleets',
    subCategories: ['Car Bonds & Fleets', 'Automotive'],
    badgeLabel: 'Verified Bond',
    badgeTone: 'emerald',
    badgeIcon: 'car',
    ctaLabel: 'Tour Car Bond',
    ctaIcon: 'car',
    location: 'Entebbe Highway, UG',
    priceLabel: 'UGX 92,000,000',
    dealTag: 'Direct Import Savings',
    imageUrl: entebbeCarBondImg,
    gallery: [
      {
        label: 'Entebbe Bond',
        imageUrl: entebbeCarBondImg,
        caption: 'Freshly landed Grade-4.5 Japanese & UK SUVs lined up for immediate inspection',
        panOffset: 0,
      },
      {
        label: 'Nakawa Annex',
        imageUrl: nakawaCarBondImg,
        caption: 'Corporate fleet & hybrid crossover bond annex with service bays',
        panOffset: -0.2,
      },
      {
        label: 'Harrier Hybrid',
        imageUrl: toyotaHarrierImg,
        caption: 'Flagship Toyota Harrier Hybrid & Prado TX-L arrivals',
        panOffset: 0.2,
      },
    ],
    hostName: 'Crown Highway Car Bond',
    hostHandle: '@crownbond_ug',
    hostLocation: 'Zana – Entebbe Road, Kampala',
    hostPhone: '+256 700 310 945',
    rating: 4.8,
    spatialFormat: '360° Bond Walkaround',
    isDeal: true,
    editorialNote:
      'Transparent bond pricing on JEVIC-inspected Toyota Harrier, Prado, RAV4 Hybrid, Subaru Forester, and Mercedes C-Class imports—with zero hidden clearing fees.',
    specs: [
      { label: 'Grade', value: 'Auction Grade 4.5+' },
      { label: 'Fleet Size', value: '120+ Ready Units' },
      { label: 'Clearing', value: 'URA & Logbook in 48h' },
      { label: 'Payment', value: 'Cash / Bank / Trade-In' },
    ],
    highlights: [
      'Original Japanese auction sheet verified on every vehicle',
      'Independent mechanic & OBD diagnostic scan welcomed',
      'Free initial oil service & full tank on collection',
    ],
    savesCount: 980,
  },

  // =========================================================================
  // REMAINING PRODUCTS: TECH 3D, LIVING SOFAS, FURNITURE, BEAUTY & SPORTS
  // =========================================================================
  {
    id: 'fy-tech-tecno-camon-20',
    title: 'Tecno Camon 20 Premier 5G',
    subtitle: 'Sensor-Shift OIS Camera & Live 3D Interactive Chassis',
    category: 'Flagship Tech',
    subCategory: '3D Smartphones',
    subCategories: ['3D Smartphones', 'Flagship Tech'],
    badgeLabel: 'Live 3D Phone',
    badgeTone: 'cyan',
    badgeIcon: 'cube',
    ctaLabel: 'Explore in 3D',
    ctaIcon: 'cube',
    location: 'Kampala Road Flagship',
    priceLabel: 'UGX 1,550,000',
    dealTag: '512GB · 5G Studio',
    imageUrl: tecnoCamon20Img,
    gallery: [
      {
        label: '3D Studio',
        imageUrl: tecnoCamon20Img,
        caption: 'Geometric vegan-leather backplate & 50MP RGBW Pro sensor-shift OIS camera island',
        panOffset: 0,
      },
    ],
    hostName: 'OptiTech Flagship Showroom',
    hostHandle: '@optitech_ug',
    hostLocation: 'Kampala Road Electronics Hub',
    hostPhone: '+256 700 412 890',
    rating: 4.9,
    spatialFormat: 'Live Interactive 3D WebGL',
    isLiveInteractive3D: true,
    isLiveFeed: true,
    isDeal: true,
    linkedProductId: 'tecno-camon-20',
    editorialNote:
      'Rotate, inspect condition markers, and test the live interactive OS screen of the Tecno Camon 20 Premier 5G in real-time 3D WebGL.',
    specs: [
      { label: 'Storage', value: '512 GB · 8+8 GB RAM' },
      { label: 'Camera', value: '50MP Sensor-Shift OIS' },
      { label: 'Display', value: '6.67" 120Hz AMOLED' },
      { label: 'Battery', value: '5,000 mAh · 45W Fast' },
    ],
    highlights: [
      'Real-time 360° interactive WebGL hardware inspection',
      'Working live OS simulator on the 3D display glass',
      'Verified battery health & Kampala warranty seal',
    ],
    savesCount: 892,
  },
  {
    id: 'fy-tech-audio-gan-accessories',
    title: 'Spatial Audio & GaN Power Studio',
    subtitle: 'AirPods Pro 2, ANC Headphones & 140W GaN Docks',
    category: 'Flagship Tech',
    subCategory: 'Audio & GaN Power',
    subCategories: ['Audio & GaN Power', 'Flagship Tech'],
    badgeLabel: 'Tech Studio',
    badgeTone: 'blue',
    badgeIcon: 'laptop',
    ctaLabel: 'Explore Audio',
    ctaIcon: 'laptop',
    location: 'Acacia Tech Gallery, UG',
    priceLabel: 'UGX 980,000',
    dealTag: 'Bundle & Save 15%',
    imageUrl: airpodsProImg,
    gallery: [
      {
        label: 'Spatial Audio',
        imageUrl: airpodsProImg,
        caption: 'Active noise-cancelling spatial earbuds & titanium acoustic studio showcase',
        panOffset: 0,
      },
      {
        label: '140W GaN Power',
        imageUrl: ganChargerImg,
        caption: 'Multi-port 140W GaN desktop charging hubs for laptops & flagship phones',
        panOffset: 0.2,
      },
      {
        label: 'Precision Tech',
        imageUrl: electronicsMacroImg,
        caption: 'CNC-machined Thunderbolt docks, SSD enclosures & braided magnetic cables',
        panOffset: -0.2,
      },
      {
        label: 'Flagship Lineup',
        imageUrl: slideFlagshipTechImg,
        caption: 'Complete desk ecosystem pairing for creators and executives',
        panOffset: 0.1,
      },
    ],
    hostName: 'OptiTech Flagship Showroom',
    hostHandle: '@optitech_ug',
    hostLocation: 'Kampala Road & Acacia, Kampala',
    hostPhone: '+256 700 412 890',
    rating: 5.0,
    spatialFormat: '360° Hardware Showcase',
    isDeal: true,
    editorialNote:
      'Authentic flagship spatial audio, 140W multi-device GaN desktop power bricks, and studio-grade USB-C accessories tested live before handover.',
    specs: [
      { label: 'Audio', value: 'Adaptive ANC + Spatial' },
      { label: 'Charging', value: '140W PD 3.1 GaN' },
      { label: 'Warranty', value: '12-Month Replacement' },
      { label: 'Authenticity', value: 'Serial Verified' },
    ],
    highlights: [
      'Live serial number verification at the counter',
      'Compatible with MacBook, Dell, HP, iPhone & Galaxy Ultra',
      'Same-day executive courier delivery across Kampala',
    ],
    savesCount: 834,
  },
  {
    id: 'fy-living-velvet-l-sofa',
    title: 'Italian Velvet L-Shaped Living Suite',
    subtitle: 'Modular Bouclé & Velvet Corner Sofa + Marble Table',
    category: 'Living Room',
    subCategory: 'L-Shaped Sofas',
    subCategories: ['L-Shaped Sofas', 'Living Room', 'Furniture'],
    badgeLabel: 'Living Room',
    badgeTone: 'purple',
    badgeIcon: 'cube',
    ctaLabel: 'Explore Suite',
    ctaIcon: 'cart',
    location: 'Bugolobi Living Gallery, UG',
    priceLabel: 'UGX 14,200,000',
    dealTag: 'Custom Fabric Colors',
    imageUrl: sofaLuxuryImg,
    gallery: [
      {
        label: 'L-Shaped Sofa',
        imageUrl: sofaLuxuryImg,
        caption: 'Deep-seat modular L-shaped corner sofa with brass plinth & feather-down cushions',
        panOffset: 0,
      },
      {
        label: 'Lounge Pairing',
        imageUrl: loungeChair3DImg,
        caption: 'Coordinated sculptural accent armchair & nested marble coffee tables',
        panOffset: 0.2,
      },
      {
        label: 'Craftsmanship',
        imageUrl: homeLivingCraftImg,
        caption: 'Kiln-dried hardwood framing and stain-repellent European performance upholstery',
        panOffset: -0.2,
      },
    ],
    hostName: 'Maison Living Kampala',
    hostHandle: '@maisonliving_ug',
    hostLocation: 'Bugolobi Village Mall, Kampala',
    hostPhone: '+256 700 612 310',
    rating: 4.9,
    spatialFormat: '360° Living Showroom',
    isDeal: true,
    editorialNote:
      'Architectural deep-seated L-shaped sectional sofa handcrafted with high-resilience pocket-spring cushions and water-repellent Italian velvet.',
    specs: [
      { label: 'Dimensions', value: '3.4m × 2.3m Modular' },
      { label: 'Frame', value: 'Kiln-Dried Beechwood' },
      { label: 'Fabric', value: 'Stain-Guard Velvet' },
      { label: 'Delivery', value: 'White-Glove Setup' },
    ],
    highlights: [
      'Choose left-hand or right-hand chaise layout',
      '28 designer fabric & leather swatches available',
      '5-year structural hardwood frame warranty',
    ],
    savesCount: 1094,
  },
  {
    id: 'fy-furniture-sculptural-lounge',
    title: 'Sculptural Lounge Chair Salon',
    subtitle: 'Curved Walnut, Saddle Leather & Brass Accent Chairs',
    category: 'Furniture',
    subCategory: 'Sculptural Chairs',
    subCategories: ['Sculptural Chairs', 'Furniture', 'Living Room'],
    badgeLabel: 'Furniture 3D',
    badgeTone: 'gold',
    badgeIcon: 'cube',
    ctaLabel: 'Shop Furniture',
    ctaIcon: 'cart',
    location: 'Kololo Living Studio, UG',
    priceLabel: 'UGX 4,650,000',
    imageUrl: loungeChair3DImg,
    gallery: [
      {
        label: 'Sculptural Chair',
        imageUrl: loungeChair3DImg,
        caption: 'Mid-century inspired curved walnut shell & cognac leather lounge chair with ottoman',
        panOffset: 0,
      },
      {
        label: 'Velvet Armchair',
        imageUrl: obsidianFurnitureChairImg,
        caption: 'Midnight obsidian sculptural armchair with brushed champagne-gold legs',
        panOffset: -0.2,
      },
      {
        label: 'Dining Companion',
        imageUrl: diningTableImg,
        caption: 'Coordinated dining and lounge sets for cohesive open-plan living',
        panOffset: 0.2,
      },
    ],
    hostName: 'Atelier Form Furniture',
    hostHandle: '@atelierform_ug',
    hostLocation: 'Acacia & Kololo, Kampala',
    hostPhone: '+256 700 612 770',
    rating: 4.9,
    spatialFormat: '360° Object Studio',
    editorialNote:
      'Gallery-grade accent chairs and bespoke reading loungers uniting bent-wood craftsmanship, full-grain leather, and hand-brushed brass frames.',
    specs: [
      { label: 'Shell', value: '7-Ply Molded Walnut' },
      { label: 'Leather', value: 'Full-Grain Aniline' },
      { label: 'Base', value: 'Swivel Brushed Brass' },
      { label: 'Stock', value: 'Ready in Kampala' },
    ],
    highlights: [
      'Ergonomic 15-degree recline engineered for effortless posture',
      'Matching footstool ottoman included in the studio edition',
      'Custom leather and bouclé upholstery orders fulfilled in 10 days',
    ],
    savesCount: 776,
  },
  {
    id: 'fy-beauty-obsidian-fragrance-spa',
    title: 'Haute Parfumerie & Beauty Atelier',
    subtitle: 'Niche Oud Fragrances, Luxury Skincare & Botanical Spa',
    category: 'Beauty & Spa',
    subCategory: 'Haute Parfumerie',
    subCategories: ['Haute Parfumerie', 'Beauty & Spa'],
    badgeLabel: 'Beauty & Spa',
    badgeTone: 'rose',
    badgeIcon: 'sparkles',
    ctaLabel: 'Explore Atelier',
    ctaIcon: 'sparkles',
    location: 'Acacia Luxury Gallery, UG',
    priceLabel: 'UGX 890,000',
    dealTag: 'Private Gift Wrapping',
    imageUrl: catBeautyImg,
    gallery: [
      {
        label: 'Fragrance Bar',
        imageUrl: catBeautyImg,
        caption: 'Illuminated crystal flacons, niche Extrait de Parfum & clinical luxury skincare ritual bar',
        panOffset: 0,
      },
      {
        label: 'Spa Sanctuary',
        imageUrl: realEstateSuiteImg,
        caption: 'Private facial consultation & botanical aromatherapy lounge',
        panOffset: 0.2,
      },
    ],
    hostName: 'Maison Velvet Parfumerie',
    hostHandle: '@maisonvelvet_ug',
    hostLocation: 'Acacia Avenue Luxury Gallery, Kampala',
    hostPhone: '+256 700 580 210',
    rating: 5.0,
    spatialFormat: '360° Fragrance Gallery',
    isDeal: true,
    editorialNote:
      'Curated niche perfumery and clinical skincare gallery housing rare amber-oud extraits, Swiss cellular serums, and bespoke gold-embossed gift coffrets.',
    specs: [
      { label: 'Concentration', value: 'Extrait de Parfum 30%' },
      { label: 'Authenticity', value: 'Batch-Code Verified' },
      { label: 'Gifting', value: 'Signature Wax-Seal Box' },
      { label: 'Consultation', value: 'Scent Profiling VIP' },
    ],
    highlights: [
      'Complimentary personalized bottle engraving on select flacons',
      '100% duty-paid authorized European & Middle Eastern houses',
      'Express luxury gift courier with handwritten note',
    ],
    savesCount: 912,
  },
  {
    id: 'fy-sports-private-gym-studio',
    title: 'Private Carbon Gym & Sports Studio',
    subtitle: 'Smart Cable Machines, Carbon Bikes & Recovery Tech',
    category: 'Sports & Gym',
    subCategory: 'Private Gyms',
    subCategories: ['Private Gyms', 'Sports & Gym'],
    badgeLabel: 'Sports & Gym',
    badgeTone: 'emerald',
    badgeIcon: 'dumbbell',
    ctaLabel: 'Tour Gym Studio',
    ctaIcon: 'dumbbell',
    location: 'Lugogo Athletic Quarter, UG',
    priceLabel: 'UGX 22,500,000',
    dealTag: 'Home Gym Turnkey',
    imageUrl: catSportsImg,
    gallery: [
      {
        label: 'Athletic Studio',
        imageUrl: catSportsImg,
        caption: 'Matte black commercial strength racks, smart treadmills & calibrated urethane free weights',
        panOffset: 0,
      },
      {
        label: 'Performance Footwear',
        imageUrl: nikeSneakerImg,
        caption: 'Pro running & cross-training footwear pairing',
        panOffset: 0.2,
      },
    ],
    hostName: 'Apex Athletic Showrooms',
    hostHandle: '@apexathletic_ug',
    hostLocation: 'Lugogo Bypass, Kampala',
    hostPhone: '+256 700 595 600',
    rating: 4.9,
    spatialFormat: '360° Home Gym Blueprint',
    isDeal: true,
    editorialNote:
      'Architectural home and boutique hotel gym equipment—combining whisper-quiet dual-pulley trainers, curved sprint mills, shock-absorbing rubber flooring, and cold-plunge recovery.',
    specs: [
      { label: 'Frame', value: '3mm Commercial Steel' },
      { label: 'Flooring', value: '20mm Acoustic Rubber' },
      { label: 'Smart Tech', value: 'HD Touchscreen + HR' },
      { label: 'Install', value: 'Full Turnkey Assembly' },
    ],
    highlights: [
      'Free 3D room layout for home villas & apartment gyms',
      'Commercial-grade bearings rated for 24/7 hotel use',
      '2-year mechanical warranty & on-site Kampala servicing',
    ],
    savesCount: 785,
  },
];

/**
 * Maps any user/seller-added showroom from the app (e.g. Mercedes Benz 2016)
 * into a Midnight Obsidian card so all app showrooms appear seamlessly down the scroll.
 */
export function mapAppShowroomToForYou(item: PrivateShowroomItem): LuxuryForYouShowroom {
  const catLower = item.category.toLowerCase();
  let mappedCat: Exclude<LuxuryShowroomCategory, 'All'> = 'Flagship Tech';
  let badgeLabel = '3D Showroom';
  let badgeTone: BadgeTone = 'indigo';
  let badgeIcon: CtaIconType = 'cube';
  let ctaLabel = 'Explore in 3D';
  let ctaIcon: CtaIconType = 'cube';

  if (catLower.includes('spare') || catLower.includes('part') || catLower.includes('tyre') || catLower.includes('brake')) {
    mappedCat = 'Spare Parts';
    badgeLabel = 'Spare Parts';
    badgeTone = 'amber';
    badgeIcon = 'wrench';
    ctaLabel = 'Inspect Parts';
    ctaIcon = 'wrench';
  } else if (catLower.includes('machin') || catLower.includes('popcorn') || catLower.includes('generator') || catLower.includes('tool')) {
    mappedCat = 'Machinery';
    badgeLabel = 'Machinery 3D';
    badgeTone = 'gold';
    badgeIcon = 'factory';
    ctaLabel = 'Explore Machine';
    ctaIcon = 'factory';
  } else if (catLower.includes('bath') || catLower.includes('wash') || catLower.includes('laundry')) {
    mappedCat = 'Bathroom';
    badgeLabel = 'Bathroom 3D';
    badgeTone = 'cyan';
    badgeIcon = 'bath';
    ctaLabel = 'Inspect Suite';
    ctaIcon = 'bath';
  } else if (catLower.includes('kitchen') || catLower.includes('rice') || catLower.includes('cook')) {
    mappedCat = 'Kitchen';
    badgeLabel = 'Kitchen 3D';
    badgeTone = 'gold';
    badgeIcon = 'utensils';
    ctaLabel = 'Explore Kitchen';
    ctaIcon = 'utensils';
  } else if (catLower.includes('cloth') || catLower.includes('fashion') || catLower.includes('suit') || catLower.includes('sneaker')) {
    mappedCat = 'Clothes';
    badgeLabel = 'Clothes 3D';
    badgeTone = 'rose';
    badgeIcon = 'shirt';
    ctaLabel = 'Enter Boutique';
    ctaIcon = 'shirt';
  } else if (catLower.includes('interior')) {
    mappedCat = 'Interior Design';
    badgeLabel = 'Interior Design';
    badgeTone = 'gold';
    badgeIcon = 'palette';
    ctaLabel = 'Explore Studio';
    ctaIcon = 'palette';
  } else if (catLower.includes('auto') || catLower.includes('car') || catLower.includes('suv')) {
    mappedCat = 'Automotive';
    badgeLabel = 'Live 3D Car';
    badgeTone = 'indigo';
    badgeIcon = 'car';
    ctaLabel = 'Explore in 3D';
    ctaIcon = 'cube';
  } else if (catLower.includes('real estate') || catLower.includes('villa') || catLower.includes('property')) {
    mappedCat = 'Real Estate';
    badgeLabel = 'Real Estate';
    badgeTone = 'emerald';
    badgeIcon = 'home';
    ctaLabel = 'View Property';
    ctaIcon = 'home';
  } else if (catLower.includes('hotel') || catLower.includes('resort')) {
    mappedCat = 'Hotels & Resorts';
    badgeLabel = '360° Tour';
    badgeTone = 'blue';
    badgeIcon = 'play';
    ctaLabel = 'Take a Tour';
    ctaIcon = 'play';
  } else if (catLower.includes('furniture')) {
    mappedCat = 'Furniture';
    badgeLabel = 'Furniture';
    badgeTone = 'purple';
    badgeIcon = 'cube';
    ctaLabel = 'Shop Now';
    ctaIcon = 'cart';
  } else if (catLower.includes('office')) {
    mappedCat = 'Office Spaces';
    badgeLabel = 'Office Spaces';
    badgeTone = 'steel';
    badgeIcon = 'briefcase';
    ctaLabel = 'Explore Offices';
    ctaIcon = 'briefcase';
  } else if (catLower.includes('beauty') || catLower.includes('spa') || catLower.includes('perfume')) {
    mappedCat = 'Beauty & Spa';
    badgeLabel = 'Beauty & Spa';
    badgeTone = 'rose';
    badgeIcon = 'sparkles';
    ctaLabel = 'Explore Atelier';
    ctaIcon = 'sparkles';
  } else if (catLower.includes('sport') || catLower.includes('gym') || catLower.includes('fitness')) {
    mappedCat = 'Sports & Gym';
    badgeLabel = 'Sports & Gym';
    badgeTone = 'emerald';
    badgeIcon = 'dumbbell';
    ctaLabel = 'Tour Studio';
    ctaIcon = 'dumbbell';
  }

  return {
    id: `fy-app-${item.id}`,
    title: item.title,
    subtitle: item.subtitle,
    category: mappedCat,
    badgeLabel,
    badgeTone,
    badgeIcon,
    ctaLabel,
    ctaIcon,
    location: item.seller.location || 'Kampala, UG',
    priceLabel: item.priceLabel,
    imageUrl: item.imageUrl,
    gallery: [
      {
        label: 'Showroom View',
        imageUrl: item.imageUrl,
        caption: item.subtitle,
        panOffset: 0,
      },
    ],
    hostName: item.seller.name,
    hostHandle: item.seller.handle,
    hostLocation: item.seller.location,
    hostPhone: item.seller.phone,
    rating: item.seller.rating || 4.9,
    spatialFormat: item.linkedProductId ? 'Live Interactive 3D Model' : '360° Verified Showroom',
    isLiveInteractive3D: Boolean(item.linkedProductId),
    isLiveFeed: true,
    linkedProductId: item.linkedProductId,
    editorialNote: `${item.title} — verified 3D showroom hosted by ${item.seller.name} in ${item.seller.location}.`,
    specs: [
      { label: 'Category', value: item.category },
      { label: 'Host', value: item.seller.name },
      { label: 'Location', value: item.seller.location },
      { label: 'Status', value: 'Verified Live' },
    ],
    highlights:
      item.inspectionHighlights && item.inspectionHighlights.length > 0
        ? item.inspectionHighlights
        : ['Verified interactive 3D showroom', 'Direct seller inspection & contact'],
    savesCount: 460 + (item.seller.reviewCount || 0),
  };
}

export function buildPrivateItemFromForYou(sr: LuxuryForYouShowroom): PrivateShowroomItem {
  const now = Date.now();
  return {
    id: `saved-fy-${sr.id}`,
    linkedProductId: sr.linkedProductId,
    title: sr.title,
    subtitle: sr.subtitle,
    category: sr.category,
    priceLabel: sr.priceUnit ? `${sr.priceLabel} ${sr.priceUnit}` : sr.priceLabel,
    imageUrl: sr.imageUrl,
    shareUrl: `https://beho.app/3d/${sr.id}`,
    addedAt: now,
    expiresAt: now + TWENTY_FOUR_HOURS_MS,
    timerPaused: true,
    pausedRemainingMs: TWENTY_FOUR_HOURS_MS,
    seller: {
      name: sr.hostName,
      handle: sr.hostHandle,
      location: sr.hostLocation,
      phone: sr.hostPhone,
      whatsappDigits: sr.hostPhone.replace(/\D/g, '') || '256700412890',
      rating: sr.rating,
      reviewCount: Math.max(48, Math.round(sr.savesCount / 6)),
      yearsOnRukora: 5,
      verified: true,
      avatar: shopAvatarImg,
    },
    inspectionHighlights: sr.highlights,
  };
}

export interface ShowroomWorkingHoursInfo {
  shortLabel: string;
  fullLabel: string;
  is24Hours: boolean;
}

export function getShowroomWorkingHours(item: LuxuryForYouShowroom): ShowroomWorkingHoursInfo {
  if (item.openingHours) {
    const is24 = item.openingHours.toLowerCase().includes('24');
    return {
      shortLabel: is24 ? 'Open 24/7' : item.openingHours,
      fullLabel: item.openingHours,
      is24Hours: is24,
    };
  }

  switch (item.category) {
    case 'Hotels & Resorts':
      return {
        shortLabel: 'Open 24/7',
        fullLabel: 'Open 24 Hours · 7 Days',
        is24Hours: true,
      };
    case 'Real Estate':
      return {
        shortLabel: '8AM–7PM',
        fullLabel: 'Open Daily · 8:00 AM – 7:00 PM',
        is24Hours: false,
      };
    case 'Automotive':
      return {
        shortLabel: '8AM–6:30PM',
        fullLabel: 'Mon–Sun · 8:00 AM – 6:30 PM',
        is24Hours: false,
      };
    case 'Flagship Tech':
      return {
        shortLabel: '8:30AM–8PM',
        fullLabel: 'Mon–Sat · 8:30 AM – 8:00 PM',
        is24Hours: false,
      };
    case 'Spare Parts':
    case 'Machinery':
      return {
        shortLabel: '8AM–6PM',
        fullLabel: 'Mon–Sat · 8:00 AM – 6:00 PM',
        is24Hours: false,
      };
    case 'Clothes':
    case 'Beauty & Spa':
    case 'Watches & Jewelry':
      return {
        shortLabel: '9:30AM–8:30PM',
        fullLabel: 'Open Daily · 9:30 AM – 8:30 PM',
        is24Hours: false,
      };
    case 'Sports & Gym':
      return {
        shortLabel: '6AM–10PM',
        fullLabel: 'Open Daily · 6:00 AM – 10:00 PM',
        is24Hours: false,
      };
    case 'Office Spaces':
    case 'Yachts & Aviation':
      return {
        shortLabel: '8AM–6PM',
        fullLabel: 'Mon–Sat · 8:00 AM – 6:00 PM',
        is24Hours: false,
      };
    case 'Kitchen':
    case 'Bathroom':
    case 'Interior Design':
    case 'Living Room':
    case 'Bedroom':
    case 'Furniture':
    case 'Couture & Energy':
    default:
      return {
        shortLabel: '9AM–7PM',
        fullLabel: 'Open Daily · 9:00 AM – 7:00 PM',
        is24Hours: false,
      };
  }
}
