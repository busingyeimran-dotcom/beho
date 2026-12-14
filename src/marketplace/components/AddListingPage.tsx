import React, { useMemo, useRef, useState } from 'react';
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  Car,
  Check,
  CheckCircle2,
  Eye,
  Laptop,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Shirt,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  addUserListing,
  formatUgxPrice,
  getUserListings,
  removeUserListing,
  useUserListingsVersion,
  type ListingDepartment,
  type UserListing,
} from '../data/userListingsStore';
import { UgandaFlagBadge } from './UgandaFlagBadge';

interface AddListingPageProps {
  onBack: () => void;
  onPublishedOpenItem: (listing: UserListing) => void;
  onNavigateCategory: (category: string) => void;
  onGoHome: () => void;
}

interface DepartmentConfig {
  id: ListingDepartment;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  subCategories: string[];
  titlePlaceholder: string;
  brandPlaceholder: string;
  pricePlaceholder: string;
  presets: Array<{ label: string; url: string }>;
}

const DEPARTMENT_CONFIGS: DepartmentConfig[] = [
  {
    id: 'Automotive',
    label: 'Automotive',
    shortLabel: 'Motors',
    icon: Car,
    subCategories: ['SUV', 'Luxury Sedan', 'Sports & Supercar', 'Pickup / 4x4', 'Motorcycle'],
    titlePlaceholder: 'e.g., 2024 Toyota Land Cruiser LC300 ZX',
    brandPlaceholder: 'e.g., Toyota, Mercedes-Benz, Porsche',
    pricePlaceholder: '450000000',
    presets: [
      { label: 'Luxury SUV', url: '/assets/automotive/card_landcruiser.jpg' },
      { label: 'Executive Sedan', url: '/assets/automotive/card_sclass.jpg' },
      { label: 'Range Rover', url: '/assets/automotive/card_rangerover.jpg' },
      { label: 'Sports Coupe', url: '/assets/automotive/card_porsche.jpg' },
    ],
  },
  {
    id: 'Electronics',
    label: 'Electronics',
    shortLabel: 'Tech',
    icon: Laptop,
    subCategories: ['Smartphones', 'Laptops', 'TVs & Home Audio', 'Tablets', 'Cameras & Drones', 'Gaming'],
    titlePlaceholder: 'e.g., iPhone 16 Pro Max 512GB Titanium',
    brandPlaceholder: 'e.g., Apple, Samsung, Sony',
    pricePlaceholder: '5200000',
    presets: [
      { label: 'Flagship Phone', url: '/assets/electronics/elec_iphone16.jpg' },
      { label: 'MacBook Pro', url: '/assets/electronics/elec_macbook.jpg' },
      { label: 'Galaxy Ultra', url: '/assets/home_v2/prod_centered_s24.jpg' },
      { label: 'Studio Audio', url: '/assets/electronics/elec_sony_xm5.jpg' },
    ],
  },
  {
    id: 'Real Estate',
    label: 'Real Estate',
    shortLabel: 'Property',
    icon: Building2,
    subCategories: ['Houses', 'Apartments', 'Commercial', 'Land', 'Rentals', 'Projects'],
    titlePlaceholder: 'e.g., 5-Bedroom Contemporary Villa in Kololo',
    brandPlaceholder: 'e.g., Pearl Crest Estates',
    pricePlaceholder: '1450000000',
    presets: [
      { label: 'Kololo Villa', url: '/assets/realestate/prop_kololo_villa.jpg' },
      { label: 'Penthouse Suite', url: '/assets/realestate/prop_bugolobi_apt.jpg' },
      { label: 'Lakeside Home', url: '/assets/realestate/prop_munyonyo.jpg' },
      { label: 'Modern Plan', url: '/assets/home_v2/prod_centered_houseplan.jpg' },
    ],
  },
  {
    id: 'Home & Living',
    label: 'Home & Living',
    shortLabel: 'Home',
    icon: Armchair,
    subCategories: ['Furniture', 'Lighting', 'Kitchen & Dining', 'Bedding & Bath', 'Home Décor', 'Storage'],
    titlePlaceholder: 'e.g., Italian Bouclé Modular L-Shaped Sofa',
    brandPlaceholder: 'e.g., Casa Milano Kampala',
    pricePlaceholder: '3500000',
    presets: [
      { label: 'L-Shaped Sofa', url: '/assets/home_v2/prod_centered_sofa.jpg' },
      { label: 'Dining Table', url: '/assets/home_v2/prod_centered_dining.jpg' },
      { label: 'Bedroom Suite', url: '/assets/homeliving/photo_2_bed.jpg' },
      { label: 'Luxury Lamp', url: '/assets/homeliving/photo_4_lamp.jpg' },
    ],
  },
  {
    id: 'Fashion & Apparel',
    label: 'Fashion & Apparel',
    shortLabel: 'Fashion',
    icon: Shirt,
    subCategories: ['Men', 'Women', 'Shoes', 'Bags', 'Kids', 'Traditional'],
    titlePlaceholder: 'e.g., Hand-Tailored Italian Wool 3-Piece Suit',
    brandPlaceholder: 'e.g., Savile Kampala Atelier',
    pricePlaceholder: '950000',
    presets: [
      { label: 'Bespoke Suit', url: '/assets/fashion/prod_1_suit.png' },
      { label: 'Evening Gown', url: '/assets/fashion/prod_2_dress.png' },
      { label: 'Sneakers', url: '/assets/home_v2/prod_centered_airmax.jpg' },
      { label: 'Leather Bag', url: '/assets/fashion/prod_4_bag.png' },
    ],
  },
  {
    id: 'Green Energy',
    label: 'Green Energy',
    shortLabel: 'Solar',
    icon: Sun,
    subCategories: ['Hybrid Solar Kits', 'Lithium Batteries', 'Solar Inverters', 'Commercial Solar'],
    titlePlaceholder: 'e.g., 5kW Hybrid Solar & 5.1kWh Lithium Backup',
    brandPlaceholder: 'e.g., SunGrid East Africa',
    pricePlaceholder: '6800000',
    presets: [
      { label: 'Solar Hybrid Kit', url: '/assets/home_v2/prod_centered_solar.jpg' },
      { label: 'Power System', url: '/assets/home_v2/new_cat_tools.png' },
    ],
  },
];

const UGANDA_LOCATIONS = [
  'Kololo, Kampala',
  'Bugolobi, Kampala',
  'Ntinda, Kampala',
  'Munyonyo, Kampala',
  'Naguru, Kampala',
  'Nakasero, Kampala',
  'Entebbe Road',
  'Jinja City',
  'Mbarara City',
];

const CONDITIONS = ['Brand New', 'Certified Pre-Owned', 'Mint Used', 'Bespoke / Made to Order'];

function readProfileDefaults(): { name: string; phone: string; city: string } {
  try {
    const raw = window.localStorage.getItem('rukora_ug_profile_v1');
    if (raw) {
      const p = JSON.parse(raw);
      return {
        name: p.fullName || 'Imran Kallisa',
        phone: p.phone || '+256 700 892 400',
        city: p.city || 'Kololo, Kampala',
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return {
    name: 'Imran Kallisa',
    phone: '+256 700 892 400',
    city: 'Kololo, Kampala',
  };
}

function compressUploadedImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxSide = 960;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export const AddListingPage: React.FC<AddListingPageProps> = ({
  onBack,
  onPublishedOpenItem,
  onNavigateCategory,
  onGoHome,
}) => {
  const defaults = useMemo(() => readProfileDefaults(), []);
  const listingsVersion = useUserListingsVersion();
  const myListings = useMemo(() => getUserListings(), [listingsVersion]);

  const [department, setDepartment] = useState<ListingDepartment>('Electronics');
  const activeConfig = useMemo(
    () => DEPARTMENT_CONFIGS.find((c) => c.id === department) || DEPARTMENT_CONFIGS[0],
    [department]
  );

  const [subCategory, setSubCategory] = useState<string>(activeConfig.subCategories[0]);
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [condition, setCondition] = useState('Brand New');
  const [location, setLocation] = useState(defaults.city);
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([activeConfig.presets[0].url]);

  // Sector-specific fields
  const [year, setYear] = useState('2024');
  const [fuel, setFuel] = useState('Petrol / Hybrid');
  const [transmission, setTransmission] = useState('Automatic');
  const [mileage, setMileage] = useState('8,500 km');
  const [warranty, setWarranty] = useState('12 Months Official Warranty');
  const [specs, setSpecs] = useState('');
  const [listingType, setListingType] = useState<'For Sale' | 'For Rent'>('For Sale');
  const [beds, setBeds] = useState('4');
  const [baths, setBaths] = useState('3');
  const [areaSqft, setAreaSqft] = useState('3,600 sq ft');
  const [material, setMaterial] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [sizes, setSizes] = useState('S, M, L, XL');
  const [capacity, setCapacity] = useState('5kW Hybrid + 5.1kWh LiFePO4');

  // Seller contact details
  const [sellerName, setSellerName] = useState(defaults.name);
  const [sellerPhone, setSellerPhone] = useState(defaults.phone);
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [sellerWhatsapp, setSellerWhatsapp] = useState(defaults.phone);

  // Submission & validation state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publishedListing, setPublishedListing] = useState<UserListing | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parsedPrice = useMemo(() => {
    const digits = priceInput.replace(/[^0-9]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }, [priceInput]);

  const handleSelectDepartment = (nextDept: ListingDepartment) => {
    setDepartment(nextDept);
    const nextCfg = DEPARTMENT_CONFIGS.find((c) => c.id === nextDept) || DEPARTMENT_CONFIGS[0];
    setSubCategory(nextCfg.subCategories[0]);
    // If current images are just default presets (not uploaded data URLs), swap cleanly to match sector
    setImages((prev) => {
      const hasCustomUpload = prev.some((img) => img.startsWith('data:'));
      if (hasCustomUpload) return prev;
      return [nextCfg.presets[0].url];
    });
    setErrorMsg(null);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    setErrorMsg(null);
    try {
      const selected = Array.from(files).slice(0, 4);
      const compressed = await Promise.all(selected.map((file) => compressUploadedImage(file)));
      setImages((prev) => {
        const onlyCustom = prev.filter((src) => src.startsWith('data:'));
        return [...onlyCustom, ...compressed].slice(0, 4);
      });
    } catch {
      setErrorMsg('Could not process one of the selected photos. Please try JPG or PNG.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleTogglePresetImage = (url: string) => {
    setImages((prev) => {
      if (prev.includes(url)) {
        const filtered = prev.filter((item) => item !== url);
        return filtered.length > 0 ? filtered : [activeConfig.presets[0].url];
      }
      return [...prev, url].slice(0, 4);
    });
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [activeConfig.presets[0].url];
    });
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please enter a product title before publishing.');
      return;
    }
    if (!parsedPrice || parsedPrice < 1000) {
      setErrorMsg('Please enter a valid price in UGX (e.g., 1,500,000).');
      return;
    }
    if (!sellerPhone.trim()) {
      setErrorMsg('Please enter a seller phone number so buyers can reach you.');
      return;
    }

    const finalDescription =
      description.trim() ||
      `${title.trim()} available now in ${location}. Listed by ${sellerName.trim() || defaults.name} with beho Uganda inspection and Stanbic Escrow protection.`;

    const created = addUserListing({
      title: title.trim(),
      department,
      subCategory,
      brand: brand.trim() || sellerName.trim() || 'Verified Seller',
      priceRaw: parsedPrice,
      isNegotiable,
      condition,
      location: location.trim() || 'Kampala, Uganda',
      description: finalDescription,
      images: images.length > 0 ? images : [activeConfig.presets[0].url],
      sellerName: sellerName.trim() || defaults.name,
      sellerPhone: sellerPhone.trim(),
      sellerWhatsapp: sameWhatsapp
        ? sellerPhone.trim()
        : sellerWhatsapp.trim() || sellerPhone.trim(),
      year,
      fuel,
      transmission,
      mileage,
      warranty,
      specs,
      listingType,
      beds: parseInt(beds, 10) || 4,
      baths: parseInt(baths, 10) || 3,
      areaSqft,
      material,
      dimensions,
      sizes,
      capacity,
    });

    setPublishedListing(created);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForAnother = () => {
    setPublishedListing(null);
    setTitle('');
    setBrand('');
    setPriceInput('');
    setDescription('');
    setSpecs('');
    setImages([activeConfig.presets[0].url]);
  };

  return (
    <div className="min-h-screen w-full bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-[#f1f3f7] pb-28 lg:pb-12 transition-colors duration-200">
      {/* Top Sticky App Bar */}
      <header className="sticky top-0 z-30 h-14 px-3 sm:px-6 bg-[#fcfaf5]/95 dark:bg-[#090c14]/96 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-full bg-white dark:bg-white/[0.06] hover:bg-amber-50 dark:hover:bg-white/[0.12] border border-stone-200/90 dark:border-white/10 text-stone-800 dark:text-white flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <span className="hidden sm:inline text-xs font-semibold">Back</span>
          </button>

          <div className="min-w-0 text-left">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm sm:text-base font-extrabold text-stone-900 dark:text-white font-['Outfit'] tracking-tight truncate">
                Post Item to beho
              </h1>
              <UgandaFlagBadge sizeClass="w-4 h-4" />
            </div>
            <p className="text-[10.5px] text-stone-500 dark:text-neutral-400 truncate">
              Instant publication to Home &amp; Category showroom
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            Stanbic Escrow Ready
          </span>
          {!publishedListing && (
            <button
              type="button"
              onClick={handlePublish}
              className="h-9 px-4 rounded-full gold-gradient-btn text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-transform"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-5">
        {/* PUBLISHED SUCCESS STATE */}
        {publishedListing ? (
          <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-[#0d111b] border border-amber-500/45 dark:border-amber-400/35 p-6 sm:p-8 shadow-[0_18px_46px_-18px_rgba(32,22,8,0.18)] text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Live on beho Marketplace Uganda
              </p>
              <h2 className="text-2xl font-black text-stone-900 dark:text-white font-['Outfit'] mt-1">
                {publishedListing.title}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-neutral-300 mt-1.5">
                Your listing is now live on the <strong>Home Page</strong> and in the{' '}
                <strong>{publishedListing.department}</strong> category.
              </p>
            </div>

            <div className="rounded-2xl bg-[#faf8f3] dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/10 p-3.5 flex items-center gap-3.5 text-left">
              <img
                src={publishedListing.images[0]}
                alt={publishedListing.title}
                referrerPolicy="no-referrer"
                className="w-20 h-16 rounded-xl object-cover shrink-0 bg-stone-900"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-stone-900 dark:text-white truncate">
                  {publishedListing.title}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-neutral-400 truncate mt-0.5">
                  {publishedListing.department} · {publishedListing.subCategory} · {publishedListing.location}
                </div>
                <div className="text-sm font-extrabold text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
                  {publishedListing.price}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onPublishedOpenItem(publishedListing)}
                className="h-11 px-4 rounded-xl gold-gradient-btn text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>View Product Detail Page</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  publishedListing.department === 'Green Energy'
                    ? onGoHome()
                    : onNavigateCategory(publishedListing.department)
                }
                className="h-11 px-4 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-950 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
              >
                <span>Open {publishedListing.department}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs">
              <button
                type="button"
                onClick={onGoHome}
                className="font-semibold text-stone-600 dark:text-neutral-300 hover:text-amber-700 dark:hover:text-amber-400 cursor-pointer"
              >
                See on Home Page
              </button>
              <span className="text-stone-300 dark:text-white/20">·</span>
              <button
                type="button"
                onClick={handleResetForAnother}
                className="font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
              >
                Post Another Item
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePublish} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN: FORM SECTIONS */}
            <div className="lg:col-span-8 space-y-4">
              {errorMsg && (
                <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-500/40 px-4 py-3 text-xs font-semibold text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2">
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMsg(null)}
                    className="p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* 1. SECTOR / CATEGORY PICKER */}
              <section className="rounded-2xl bg-white dark:bg-[#0c1019] border border-stone-200/90 dark:border-white/10 p-4 sm:p-5 text-left shadow-xs">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                      01. Select Marketplace Field
                    </h2>
                    <p className="text-[11px] text-stone-500 dark:text-neutral-400">
                      Choose where your item appears in beho categories &amp; Home feed
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DEPARTMENT_CONFIGS.map((cfg) => {
                    const Icon = cfg.icon;
                    const active = department === cfg.id;
                    return (
                      <button
                        key={cfg.id}
                        type="button"
                        onClick={() => handleSelectDepartment(cfg.id)}
                        className={`min-h-[52px] px-3 py-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
                          active
                            ? 'bg-amber-50 dark:bg-amber-400/15 border-amber-500 dark:border-amber-400 text-amber-950 dark:text-amber-200 shadow-xs'
                            : 'bg-[#faf8f3] dark:bg-white/[0.03] border-stone-200/90 dark:border-white/10 text-stone-700 dark:text-neutral-300 hover:border-amber-500/50'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-amber-400 text-neutral-950'
                              : 'bg-white dark:bg-white/[0.06] text-stone-600 dark:text-neutral-300'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold leading-tight truncate">
                          {cfg.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Subcategory Selector */}
                <div className="mt-3.5 pt-3 border-t border-stone-200/70 dark:border-white/[0.07]">
                  <label className="text-[11px] font-semibold text-stone-600 dark:text-neutral-300 block mb-2">
                    Sub-Category
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {activeConfig.subCategories.map((sub) => {
                      const active = subCategory === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setSubCategory(sub)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-stone-900 dark:bg-amber-400 text-white dark:text-neutral-950 border-stone-900 dark:border-amber-400'
                              : 'bg-[#faf8f3] dark:bg-white/[0.04] text-stone-700 dark:text-neutral-300 border-stone-200 dark:border-white/10 hover:border-amber-500/50'
                          }`}
                        >
                          {sub}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 2. PHOTOS & GALLERY */}
              <section className="rounded-2xl bg-white dark:bg-[#0c1019] border border-stone-200/90 dark:border-white/10 p-4 sm:p-5 text-left shadow-xs">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                      02. Product Photos
                    </h2>
                    <p className="text-[11px] text-stone-500 dark:text-neutral-400">
                      Upload up to 4 clear photos from your phone or choose studio showcase images
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-9 px-3.5 rounded-xl bg-amber-50 dark:bg-amber-400/15 border border-amber-500/45 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Processing...' : 'Upload'}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFilesSelected}
                    className="hidden"
                  />
                </div>

                {/* Selected Gallery Strip */}
                <div className="grid grid-cols-4 gap-2.5">
                  {images.map((src, idx) => (
                    <div
                      key={`${src.slice(0, 24)}-${idx}`}
                      className="relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 dark:border-white/15 bg-stone-900 group"
                    >
                      <img
                        src={src}
                        alt={`Upload ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-bold text-amber-300">
                          Cover
                        </span>
                      )}
                      {images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          aria-label="Remove photo"
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center cursor-pointer hover:bg-rose-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                  {images.length < 4 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-[4/3] rounded-xl border border-dashed border-stone-300 dark:border-white/20 hover:border-amber-500 bg-[#faf8f3] dark:bg-white/[0.02] flex flex-col items-center justify-center gap-1 text-stone-500 dark:text-neutral-400 hover:text-amber-700 dark:hover:text-amber-300 cursor-pointer transition-colors"
                    >
                      <Camera className="w-5 h-5" />
                      <span className="text-[10px] font-semibold">Add Photo</span>
                    </button>
                  )}
                </div>

                {/* Quick Studio Presets */}
                <div className="mt-3 pt-3 border-t border-stone-200/70 dark:border-white/[0.07]">
                  <span className="text-[10.5px] font-semibold text-stone-500 dark:text-neutral-400 block mb-2">
                    Or tap curated {department} studio visuals:
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                    {activeConfig.presets.map((preset) => {
                      const selected = images.includes(preset.url);
                      return (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => handleTogglePresetImage(preset.url)}
                          className={`shrink-0 flex items-center gap-2 pr-2.5 pl-1 py-1 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
                            selected
                              ? 'bg-amber-50 dark:bg-amber-400/15 border-amber-500 text-amber-900 dark:text-amber-200'
                              : 'bg-[#faf8f3] dark:bg-white/[0.03] border-stone-200 dark:border-white/10 text-stone-700 dark:text-neutral-300'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            referrerPolicy="no-referrer"
                            className="w-8 h-6 rounded-lg object-cover bg-stone-900"
                          />
                          <span>{preset.label}</span>
                          {selected && <Check className="w-3 h-3 text-amber-600 dark:text-amber-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 3. CORE DETAILS & PRICING */}
              <section className="rounded-2xl bg-white dark:bg-[#0c1019] border border-stone-200/90 dark:border-white/10 p-4 sm:p-5 text-left shadow-xs space-y-3.5">
                <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                  03. Item Details &amp; Pricing
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                      Product Title *
                    </span>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={activeConfig.titlePlaceholder}
                      className="mt-1 w-full h-11 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:border-amber-500"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                      Brand / Make / Agency
                    </span>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder={activeConfig.brandPlaceholder}
                      className="mt-1 w-full h-11 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:border-amber-500"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300 flex items-center justify-between">
                      <span>Price (UGX) *</span>
                      {parsedPrice > 0 && (
                        <span className="text-amber-700 dark:text-amber-400 font-bold tabular-nums">
                          {formatUgxPrice(parsedPrice)}
                        </span>
                      )}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder={activeConfig.pricePlaceholder}
                      className="mt-1 w-full h-11 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:border-amber-500 tabular-nums"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                      Condition
                    </span>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className="mt-1 w-full h-11 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
                    >
                      {CONDITIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                      Location in Uganda
                    </span>
                    <input
                      type="text"
                      list="uganda-locations-list"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Kololo, Kampala"
                      className="mt-1 w-full h-11 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                    <datalist id="uganda-locations-list">
                      {UGANDA_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc} />
                      ))}
                    </datalist>
                  </label>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                    Open to buyer negotiation
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsNegotiable((prev) => !prev)}
                    aria-pressed={isNegotiable}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center cursor-pointer ${
                      isNegotiable
                        ? 'bg-amber-500 justify-end'
                        : 'bg-stone-300 dark:bg-white/15 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                  </button>
                </div>

                {/* Dynamic Sector Specifications */}
                <div className="pt-3 border-t border-stone-200/70 dark:border-white/[0.07]">
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400 block mb-2.5">
                    {department} Specifications
                  </span>

                  {department === 'Automotive' && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Year</span>
                        <input
                          type="text"
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Fuel</span>
                        <input
                          type="text"
                          value={fuel}
                          onChange={(e) => setFuel(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Gearbox</span>
                        <input
                          type="text"
                          value={transmission}
                          onChange={(e) => setTransmission(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Mileage</span>
                        <input
                          type="text"
                          value={mileage}
                          onChange={(e) => setMileage(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                    </div>
                  )}

                  {department === 'Electronics' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
                          Key Specs (Processor, Storage, Display)
                        </span>
                        <input
                          type="text"
                          value={specs}
                          onChange={(e) => setSpecs(e.target.value)}
                          placeholder="e.g., 256GB, 12GB RAM, 120Hz OLED"
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Warranty</span>
                        <input
                          type="text"
                          value={warranty}
                          onChange={(e) => setWarranty(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                    </div>
                  )}

                  {department === 'Real Estate' && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Offer Type</span>
                        <select
                          value={listingType}
                          onChange={(e) => setListingType(e.target.value as 'For Sale' | 'For Rent')}
                          className="mt-1 w-full h-10 px-2.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        >
                          <option value="For Sale">For Sale</option>
                          <option value="For Rent">For Rent</option>
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Bedrooms</span>
                        <input
                          type="number"
                          value={beds}
                          onChange={(e) => setBeds(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Bathrooms</span>
                        <input
                          type="number"
                          value={baths}
                          onChange={(e) => setBaths(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Size / Plot</span>
                        <input
                          type="text"
                          value={areaSqft}
                          onChange={(e) => setAreaSqft(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                    </div>
                  )}

                  {department === 'Home & Living' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Material &amp; Finish</span>
                        <input
                          type="text"
                          value={material}
                          onChange={(e) => setMaterial(e.target.value)}
                          placeholder="e.g., Solid Mvule Wood & Italian Linen"
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Dimensions</span>
                        <input
                          type="text"
                          value={dimensions}
                          onChange={(e) => setDimensions(e.target.value)}
                          placeholder="e.g., 280cm × 175cm × 85cm"
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                    </div>
                  )}

                  {department === 'Fashion & Apparel' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Available Sizes</span>
                        <input
                          type="text"
                          value={sizes}
                          onChange={(e) => setSizes(e.target.value)}
                          placeholder="e.g., S, M, L, XL or EU 40-44"
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Fabric / Material</span>
                        <input
                          type="text"
                          value={material}
                          onChange={(e) => setMaterial(e.target.value)}
                          placeholder="e.g., 100% Virgin Wool / Calfskin"
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                    </div>
                  )}

                  {department === 'Green Energy' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">System Capacity</span>
                        <input
                          type="text"
                          value={capacity}
                          onChange={(e) => setCapacity(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">Warranty</span>
                        <input
                          type="text"
                          value={warranty}
                          onChange={(e) => setWarranty(e.target.value)}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-xs text-stone-900 dark:text-white"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Description */}
                <label className="block">
                  <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                    Description
                  </span>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Highlight key features, provenance, warranty, delivery options across Uganda..."
                    className="mt-1 w-full p-3.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:border-amber-500 resize-none"
                  />
                </label>
              </section>

              {/* 4. SELLER CONTACT & WHATSAPP */}
              <section className="rounded-2xl bg-white dark:bg-[#0c1019] border border-stone-200/90 dark:border-white/10 p-4 sm:p-5 text-left shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-stone-900 dark:text-white font-['Outfit']">
                    04. Seller Contact Details
                  </h2>
                  <span className="text-[11px] text-stone-500 dark:text-neutral-400 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    Shown on Contact Seller
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                      Seller / Store Name
                    </span>
                    <input
                      type="text"
                      value={sellerName}
                      onChange={(e) => setSellerName(e.target.value)}
                      className="mt-1 w-full h-11 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                      Direct Phone Number *
                    </span>
                    <input
                      type="tel"
                      value={sellerPhone}
                      onChange={(e) => {
                        setSellerPhone(e.target.value);
                        if (sameWhatsapp) setSellerWhatsapp(e.target.value);
                      }}
                      placeholder="+256 700 892 400"
                      className="mt-1 w-full h-11 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300 flex items-center justify-between">
                      <span>WhatsApp Number</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !sameWhatsapp;
                          setSameWhatsapp(next);
                          if (next) setSellerWhatsapp(sellerPhone);
                        }}
                        className="text-[10.5px] font-semibold text-amber-700 dark:text-amber-400 cursor-pointer"
                      >
                        {sameWhatsapp ? 'Using phone ✓' : 'Use same number'}
                      </button>
                    </span>
                    <input
                      type="tel"
                      disabled={sameWhatsapp}
                      value={sameWhatsapp ? sellerPhone : sellerWhatsapp}
                      onChange={(e) => setSellerWhatsapp(e.target.value)}
                      placeholder="+256 700 892 400"
                      className="mt-1 w-full h-11 px-3.5 rounded-xl bg-[#faf8f3] dark:bg-[#121724] border border-stone-200 dark:border-white/12 text-sm text-stone-900 dark:text-white disabled:opacity-65 focus:outline-none focus:border-amber-500"
                    />
                  </label>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN: LIVE PREVIEW & PUBLISH */}
            <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
              <div className="rounded-2xl bg-white dark:bg-[#0c1019] border border-stone-200/90 dark:border-white/10 p-4 text-left shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-stone-900 dark:text-white font-['Outfit']">
                    Live Marketplace Card Preview
                  </span>
                  <span className="text-[10.5px] font-semibold text-amber-700 dark:text-amber-400">
                    {department}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#faf8f3] dark:bg-[#111624] border border-stone-200/90 dark:border-white/10 p-2.5">
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-stone-900">
                    <img
                      src={images[0] || activeConfig.presets[0].url}
                      alt={title || 'Listing preview'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 text-[9.5px] font-bold text-amber-300">
                      3D · New
                    </span>
                  </div>

                  <div className="mt-2.5 px-0.5">
                    <div className="text-sm font-bold text-stone-900 dark:text-white truncate">
                      {title.trim() || activeConfig.titlePlaceholder.replace(/^e\.g\.,\s*/i, '')}
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-neutral-400 mt-0.5 truncate">
                      {department} · {subCategory} · {location}
                    </div>
                    <div className="flex items-baseline justify-between mt-2">
                      <span className="text-sm font-extrabold text-amber-700 dark:text-amber-400 tabular-nums">
                        {parsedPrice > 0 ? formatUgxPrice(parsedPrice) : 'UGX 0'}
                      </span>
                      <span className="text-[10.5px] text-stone-500 dark:text-neutral-400">
                        {isNegotiable ? 'Negotiable' : 'Fixed price'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 space-y-2 text-[11px] text-stone-600 dark:text-neutral-300">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Appears instantly on Home &amp; {department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Includes full detail page, Seller Profile &amp; Chat</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-4 w-full h-12 rounded-xl gold-gradient-btn text-sm font-extrabold flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publish to Marketplace</span>
                </button>
              </div>

              {/* Seller's Recently Posted Listings */}
              {myListings.length > 0 && (
                <div className="rounded-2xl bg-white dark:bg-[#0c1019] border border-stone-200/90 dark:border-white/10 p-4 text-left shadow-xs">
                  <h3 className="text-xs font-bold text-stone-900 dark:text-white font-['Outfit'] mb-2.5">
                    Your Live Listings ({myListings.length})
                  </h3>
                  <div className="space-y-2">
                    {myListings.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-[#faf8f3] dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/10"
                      >
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-11 h-9 rounded-lg object-cover shrink-0 bg-stone-900"
                        />
                        <button
                          type="button"
                          onClick={() => onPublishedOpenItem(item)}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="text-xs font-bold text-stone-900 dark:text-white truncate hover:text-amber-700 dark:hover:text-amber-400">
                            {item.title}
                          </div>
                          <div className="text-[10.5px] text-amber-700 dark:text-amber-400 font-semibold tabular-nums">
                            {item.price}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeUserListing(item.id)}
                          aria-label="Delete listing"
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </form>
        )}
      </main>
    </div>
  );
};
