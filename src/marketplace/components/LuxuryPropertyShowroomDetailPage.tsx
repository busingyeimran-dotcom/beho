import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BedDouble,
  Box,
  Building2,
  Calendar,
  Car,
  Check,
  ChevronRight,
  Crown,
  Download,
  Dumbbell,
  Film,
  Flower2,
  Glasses,
  Headphones,
  Heart,
  Home,
  Loader2,
  MapPin,
  Palmtree,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  Video,
  Waves,
  Wifi,
  X,
} from 'lucide-react';
import type { LuxuryForYouShowroom } from '../data/luxuryForYouCatalog';
import { LuxuryProperty3DExplorerPage } from './LuxuryProperty3DExplorerPage';
import { ShowroomSellerProfileModal } from './ShowroomSellerProfileModal';
import {
  downloadShowroomMediaBundle,
  type MediaDownloadProgress,
} from '../../utils/watermarkedMediaDownloader';

// Bespoke Midnight Obsidian & Champagne Gold photography per field
import hotelFineDiningImg from '../../assets/images/hotel_fine_dining_salon_1797166910897.jpg';
import hotelPresidentialImg from '../../assets/images/hotel_presidential_living_1797166911912.jpg';
import obsidianHotelBedroomImg from '../../assets/images/obsidian_5star_hotel_bedroom_1797161030858.jpg';
import luxuryHotelLobbyImg from '../../assets/images/luxury_boutique_hotel_lobby_1797159860238.jpg';
import luxuryHotelPenthouseImg from '../../assets/images/luxury_hotel_penthouse_suite_1797159858312.jpg';
import obsidianHeroPenthouseImg from '../../assets/images/obsidian_hero_penthouse_chandelier_1797161030655.jpg';

import resortBeachVillaImg from '../../assets/images/resort_private_beach_villa_1797166913239.jpg';
import resortLagoonSpaImg from '../../assets/images/resort_lagoon_spa_dining_1797166914050.jpg';
import obsidianZanzibarResortImg from '../../assets/images/obsidian_zanzibar_overwater_resort_1797161033974.jpg';
import luxurySuperyachtImg from '../../assets/images/luxury_superyacht_marina_deck_1797159861727.jpg';

import estateDoubleLivingImg from '../../assets/images/estate_double_height_living_1797166915088.jpg';
import estatePoolCourtyardImg from '../../assets/images/estate_pool_courtyard_cinema_1797166914587.jpg';
import luxuryVillaKololoImg from '../../assets/images/luxury_architectural_villa_kololo_1797159860513.jpg';
import modernHouseVillaImg from '../../assets/images/modern_house_villa_1792162088517.jpg';
import realEstateInteriorImg from '../../assets/images/detail_realestate_interior_1796729986360.jpg';
import realEstateSuiteImg from '../../assets/images/detail_realestate_suite_1796729986570.jpg';
import obsidianKitchenImg from '../../assets/images/obsidian_modern_kitchen_category_1797161032721.jpg';
import obsidianFurnitureChairImg from '../../assets/images/obsidian_elegant_furniture_chair_1797161032500.jpg';

export type PropertyDetailDomain = 'hotel' | 'resort' | 'realestate';

export function resolvePropertyDetailDomain(
  item: LuxuryForYouShowroom
): PropertyDetailDomain | null {
  const combined = `${item.title} ${item.subtitle} ${item.badgeLabel} ${item.category}`.toLowerCase();

  if (
    item.category === 'Real Estate' ||
    combined.includes('mansion') ||
    combined.includes('real estate') ||
    (combined.includes('villa') && !combined.includes('resort') && !combined.includes('island')) ||
    combined.includes('property')
  ) {
    return 'realestate';
  }

  if (
    combined.includes('resort') ||
    combined.includes('island') ||
    combined.includes('zanzibar') ||
    combined.includes('sanctuary') ||
    combined.includes('paradise')
  ) {
    return 'resort';
  }

  if (
    item.category === 'Hotels & Resorts' ||
    item.category === 'Bedroom' ||
    combined.includes('hotel') ||
    combined.includes('stay experience')
  ) {
    return 'hotel';
  }

  return null;
}

export interface DomainAmenity {
  label: string;
  icon:
    | 'bed'
    | 'dining'
    | 'spa'
    | 'pool'
    | 'fitness'
    | 'wifi'
    | 'palm'
    | 'yacht'
    | 'home'
    | 'cinema'
    | 'shield'
    | 'car';
}

export interface DomainPackage {
  id: string;
  title: string;
  subtitle: string;
  price: string;
  unit?: string;
  imageUrl: string;
  ctaLabel: string;
  popular?: boolean;
  includes: string;
}

export interface DomainGalleryPhoto {
  label: string;
  imageUrl: string;
  caption: string;
}

export interface DomainProfile {
  headerSubtitle: string;
  reviewsBadge: string;
  locationClassification: string;
  collectionName: string;
  collectionTagline: string;
  editorialQuote: string;
  editorialExtended: string;
  amenities: DomainAmenity[];
  packagesHeading: string;
  packages: DomainPackage[];
  gallery: DomainGalleryPhoto[];
  bottomCtaLabel: string;
  bookingModalTitle: string;
  bookingUnitLabel: string;
}

function buildDomainProfile(
  domain: PropertyDetailDomain,
  item: LuxuryForYouShowroom
): DomainProfile {
  if (domain === 'hotel') {
    return {
      headerSubtitle: item.subtitle || 'Luxury Stay Experience',
      reviewsBadge: `${item.rating.toFixed(1)} (12k+ reviews)`,
      locationClassification: '5 Star Luxury Hotel',
      collectionName: item.hostName || 'Global Luxury Hotels',
      collectionTagline: 'Premium Collection',
      editorialQuote:
        'Experience world-class luxury, comfort and elegance at our 5-star hotel. Enjoy spacious rooms, fine dining, and breathtaking views.',
      editorialExtended:
        'Designed for discerning international travelers, every suite pairs warm fluted walnut architecture, acoustic skyline glazing, bespoke Italian bedding, and 24-hour dedicated butler service.',
      amenities: [
        { label: 'Luxury Rooms', icon: 'bed' },
        { label: 'Fine Dining', icon: 'dining' },
        { label: 'Spa & Wellness', icon: 'spa' },
        { label: 'Infinity Pool', icon: 'pool' },
        { label: 'Fitness Center', icon: 'fitness' },
        { label: 'Free WiFi', icon: 'wifi' },
      ],
      packagesHeading: 'Premium Packages',
      packages: [
        {
          id: 'pkg-hotel-deluxe',
          title: 'Deluxe Room',
          subtitle: 'Elegant comfort',
          price: 'UGX 850,000',
          unit: '/night',
          imageUrl: obsidianHotelBedroomImg,
          ctaLabel: 'Book Now',
          includes: 'King skyline suite, gourmet breakfast & rooftop pool access',
        },
        {
          id: 'pkg-hotel-executive',
          title: 'Executive Suite',
          subtitle: 'Extra luxury',
          price: 'UGX 1,500,000',
          unit: '/night',
          imageUrl: hotelPresidentialImg,
          ctaLabel: 'Book Now',
          popular: true,
          includes: 'Panoramic lounge, club dining, chauffeur transfer & spa credit',
        },
        {
          id: 'pkg-hotel-presidential',
          title: 'Presidential Suite',
          subtitle: 'Ultimate luxury',
          price: 'UGX 3,000,000',
          unit: '/night',
          imageUrl: obsidianHeroPenthouseImg,
          ctaLabel: 'Book Now',
          includes: 'Private penthouse floor, 24h butler, private chef & VIP lounge',
        },
      ],
      gallery: [
        {
          label: 'Master Suite',
          imageUrl: item.imageUrl || obsidianHotelBedroomImg,
          caption: 'Signature five-star skyline king bedroom with warm ambient cove lighting',
        },
        {
          label: 'Fine Dining',
          imageUrl: hotelFineDiningImg,
          caption: 'Tiered crystal chandelier fine dining hall and marble cocktail lounge',
        },
        {
          label: 'Presidential Lounge',
          imageUrl: hotelPresidentialImg,
          caption: 'Twilight panoramic executive living salon overlooking the city skyline',
        },
        {
          label: 'Infinity Pool',
          imageUrl: luxuryHotelPenthouseImg,
          caption: 'Heated twilight rooftop infinity pool and private terrace cabanas',
        },
        {
          label: 'Grand Lobby',
          imageUrl: luxuryHotelLobbyImg,
          caption: 'Architectural dark marble arrival atrium and champagne concierge bar',
        },
        {
          label: 'Penthouse Salon',
          imageUrl: obsidianHeroPenthouseImg,
          caption: 'Double-height crystal chandelier reception salon for private hosting',
        },
        {
          label: 'Twilight Terrace',
          imageUrl: estatePoolCourtyardImg,
          caption: 'Evening firepit lounge and illuminated poolside veranda',
        },
        {
          label: 'Private Suite',
          imageUrl: obsidianFurnitureChairImg,
          caption: 'Quiet reading alcove dressed in Belgian bouclé and brushed brass',
        },
      ],
      bottomCtaLabel: 'Book Now',
      bookingModalTitle: 'Reserve Your Five-Star Stay',
      bookingUnitLabel: 'Nights',
    };
  }

  if (domain === 'resort') {
    return {
      headerSubtitle: item.subtitle || 'Private Island Sanctuary',
      reviewsBadge: `${item.rating.toFixed(1)} (8.4k+ reviews)`,
      locationClassification: '5 Star Private Island Resort',
      collectionName: item.hostName || 'Indian Ocean Sanctuaries',
      collectionTagline: 'Exotic Island Collection',
      editorialQuote:
        'Escape to secluded turquoise lagoons, private overwater pavilions, and candlelit reef dining crafted for unforgettable serene retreats.',
      editorialExtended:
        'Surrounded by warm coral waters and golden twilight horizons, each sanctuary villa offers a private infinity plunge pool, direct ocean access, holistic lagoon spa rituals, and bespoke private yacht charters.',
      amenities: [
        { label: 'Ocean Villas', icon: 'palm' },
        { label: 'Reef Dining', icon: 'dining' },
        { label: 'Lagoon Spa', icon: 'spa' },
        { label: 'Infinity Pool', icon: 'pool' },
        { label: 'Private Yacht', icon: 'yacht' },
        { label: 'Fiber WiFi', icon: 'wifi' },
      ],
      packagesHeading: 'Island Sanctuary Packages',
      packages: [
        {
          id: 'pkg-resort-beach',
          title: 'Beach Villa',
          subtitle: 'Oceanfront serenity',
          price: 'UGX 1,850,000',
          unit: '/night',
          imageUrl: resortBeachVillaImg,
          ctaLabel: 'Book Now',
          includes: 'Direct white-sand beach deck, plunge pool & sunrise breakfast',
        },
        {
          id: 'pkg-resort-overwater',
          title: 'Overwater Villa',
          subtitle: 'Private lagoon deck',
          price: 'UGX 3,400,000',
          unit: '/night',
          imageUrl: obsidianZanzibarResortImg,
          ctaLabel: 'Book Now',
          popular: true,
          includes: 'Glass reef steps, sunset dhow cruise & couples lagoon spa ritual',
        },
        {
          id: 'pkg-resort-royal',
          title: 'Royal Sanctuary',
          subtitle: 'Private chef & yacht',
          price: 'UGX 5,400,000',
          unit: '/night',
          imageUrl: resortLagoonSpaImg,
          ctaLabel: 'Book Now',
          includes: '3-pavilion peninsula villa, private chef, yacht charter & VIP transfer',
        },
      ],
      gallery: [
        {
          label: 'Overwater Villa',
          imageUrl: item.imageUrl || obsidianZanzibarResortImg,
          caption: 'Lantern-lit timber walkway to your private overwater sanctuary villa',
        },
        {
          label: 'Beachfront Deck',
          imageUrl: resortBeachVillaImg,
          caption: 'Private white-sand infinity plunge terrace overlooking calm reef waters',
        },
        {
          label: 'Lagoon Spa & Dining',
          imageUrl: resortLagoonSpaImg,
          caption: 'Candlelit overwater fine dining pavilion and oceanfront massage canopy',
        },
        {
          label: 'Cliffside Pool',
          imageUrl: luxuryHotelPenthouseImg,
          caption: 'Golden-hour cliffside infinity terrace suspended above the shoreline',
        },
        {
          label: 'Private Yacht',
          imageUrl: luxurySuperyachtImg,
          caption: 'Complimentary sunset reef charter aboard our resident luxury motor yacht',
        },
        {
          label: 'Master Sanctuary',
          imageUrl: obsidianHotelBedroomImg,
          caption: 'Bespoke king bedroom sanctuary cooled by ocean breezes and acoustic glass',
        },
        {
          label: 'Twilight Firepit',
          imageUrl: estatePoolCourtyardImg,
          caption: 'Sunken starlight lounge beside the illuminated turquoise lagoon pool',
        },
        {
          label: 'Evening Dining',
          imageUrl: hotelFineDiningImg,
          caption: 'Tasting menu lounge featuring fresh catch and curated vintage cellars',
        },
      ],
      bottomCtaLabel: 'Reserve Stay',
      bookingModalTitle: 'Reserve Your Island Sanctuary',
      bookingUnitLabel: 'Nights',
    };
  }

  // Real Estate domain
  return {
    headerSubtitle: item.subtitle || 'Architectural Private Estate',
    reviewsBadge: `${item.rating.toFixed(1)} (4.9k+ tours)`,
    locationClassification: 'Freehold Luxury Mansion',
    collectionName: item.hostName || 'Pearl Crest Private Realty',
    collectionTagline: 'Signature Estate Portfolio',
    editorialQuote:
      'Discover timeless architectural mastery crafted in honed limestone, bronze glass, and seamless indoor-outdoor living overlooking serene waters.',
    editorialExtended:
      'Engineered with double-height bookmatched marble reception halls, a German obsidian chef kitchen, private cinema, smart KNX automation, solar backup, and a verified freehold title ready for immediate handover.',
    amenities: [
      { label: '6 En-Suite Beds', icon: 'bed' },
      { label: 'Chef Kitchen', icon: 'dining' },
      { label: 'Private Spa', icon: 'spa' },
      { label: 'Infinity Pool', icon: 'pool' },
      { label: 'Home Cinema', icon: 'cinema' },
      { label: '6-Car Vault', icon: 'car' },
    ],
    packagesHeading: 'Ownership & Residence Options',
    packages: [
      {
        id: 'pkg-estate-wing',
        title: 'Garden Residence',
        subtitle: 'Turnkey villa finish',
        price: 'UGX 1,950,000,000',
        imageUrl: modernHouseVillaImg,
        ctaLabel: 'Inquire',
        includes: '5-bedroom turnkey contemporary villa with private landscaped courtyard',
      },
      {
        id: 'pkg-estate-mansion',
        title: 'Signature Mansion',
        subtitle: 'Full freehold estate',
        price: item.priceLabel || 'UGX 4,950,000,000',
        imageUrl: luxuryVillaKololoImg,
        ctaLabel: 'Book Tour',
        popular: true,
        includes: '0.85-acre freehold waterfront mansion, mirror infinity pool & smart home',
      },
      {
        id: 'pkg-estate-furnished',
        title: 'Bespoke Turnkey',
        subtitle: 'Fully curated interior',
        price: 'UGX 5,850,000,000',
        imageUrl: estateDoubleLivingImg,
        ctaLabel: 'Private Offer',
        includes: 'Full estate with custom Italian furnishings, art curation & solar vault',
      },
    ],
    gallery: [
      {
        label: 'Twilight Facade',
        imageUrl: item.imageUrl || luxuryVillaKololoImg,
        caption: 'Cantilevered architectural limestone mansion illuminated above mirror infinity pool',
      },
      {
        label: 'Grand Living Hall',
        imageUrl: estateDoubleLivingImg,
        caption: 'Double-height bookmatched marble fireplace hall with floating oak staircase',
      },
      {
        label: 'Pool Courtyard',
        imageUrl: estatePoolCourtyardImg,
        caption: 'Sunken twilight firepit lounge and glass terrace overlooking the horizon',
      },
      {
        label: 'Chef Kitchen',
        imageUrl: obsidianKitchenImg,
        caption: 'Matte obsidian handleless kitchen with monolithic stone waterfall island',
      },
      {
        label: 'Master Suite',
        imageUrl: realEstateSuiteImg,
        caption: 'Elevated panoramic master suite with private wraparound terrace',
      },
      {
        label: 'Interior Pavilion',
        imageUrl: realEstateInteriorImg,
        caption: 'Expansive structural glass entertainment pavilion opening to gardens',
      },
      {
        label: 'Villa Exterior',
        imageUrl: modernHouseVillaImg,
        caption: 'Private gated drive, manicured gardens and architectural twilight facade',
      },
      {
        label: 'Penthouse Lounge',
        imageUrl: obsidianHeroPenthouseImg,
        caption: 'Upper-level private hospitality lounge with custom crystal lighting',
      },
    ],
    bottomCtaLabel: 'Book Viewing',
    bookingModalTitle: 'Schedule Private Estate Viewing',
    bookingUnitLabel: 'Attendees',
  };
}

const renderAmenityIcon = (icon: DomainAmenity['icon']) => {
  const cls = 'w-5 h-5 sm:w-[22px] sm:h-[22px] text-[#e8c067] stroke-[1.85]';
  switch (icon) {
    case 'bed':
      return <BedDouble className={cls} />;
    case 'dining':
      return <Utensils className={cls} />;
    case 'spa':
      return <Flower2 className={cls} />;
    case 'pool':
      return <Waves className={cls} />;
    case 'fitness':
      return <Dumbbell className={cls} />;
    case 'wifi':
      return <Wifi className={cls} />;
    case 'palm':
      return <Palmtree className={cls} />;
    case 'yacht':
      return <Sparkles className={cls} />;
    case 'cinema':
      return <Film className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'car':
      return <Car className={cls} />;
    case 'home':
    default:
      return <Home className={cls} />;
  }
};

interface LuxuryPropertyShowroomDetailPageProps {
  item: LuxuryForYouShowroom;
  domain: PropertyDetailDomain;
  isSaved: boolean;
  onClose: () => void;
  onSaveToFollowing: (item: LuxuryForYouShowroom) => void;
  onOpenChat?: (sellerName: string, productId?: string) => void;
}

export const LuxuryPropertyShowroomDetailPage: React.FC<
  LuxuryPropertyShowroomDetailPageProps
> = ({ item, domain, isSaved, onClose, onSaveToFollowing, onOpenChat }) => {
  const profile = useMemo(() => buildDomainProfile(domain, item), [domain, item]);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [prevPhotoIdx, setPrevPhotoIdx] = useState<number | null>(null);
  const [clipNonce, setClipNonce] = useState(0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isDraggingStage, setIsDraggingStage] = useState(false);
  const [is360StudioOpen, setIs360StudioOpen] = useState(false);
  const [isVrMode, setIsVrMode] = useState(false);
  const [isPlayingTour, setIsPlayingTour] = useState(true);
  const [isReadMoreOpen, setIsReadMoreOpen] = useState(false);

  const [selectedPackage, setSelectedPackage] = useState<DomainPackage>(
    profile.packages[1] || profile.packages[0]
  );
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState(() => {
    const d = new Date(Date.now() + 86400000 * 3);
    return d.toISOString().split('T')[0];
  });
  const [bookingCount, setBookingCount] = useState(2);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isSellerProfileOpen, setIsSellerProfileOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [mediaDownloadBusy, setMediaDownloadBusy] = useState(false);
  const [mediaDownloadProgress, setMediaDownloadProgress] = useState<MediaDownloadProgress | null>(null);

  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const resumeAfterDragTimerRef = useRef<number | null>(null);
  const crossfadeClearTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    pointerDown: boolean;
    dragging: boolean;
    startX: number;
    startY: number;
    basePanX: number;
    basePanY: number;
  }>({
    pointerDown: false,
    dragging: false,
    startX: 0,
    startY: 0,
    basePanX: 0,
    basePanY: 0,
  });

  const CLIP_DURATION_MS = 6800;

  const transitionToPhoto = (nextIdx: number) => {
    setActivePhotoIdx((current) => {
      if (current === nextIdx) {
        setClipNonce((n) => n + 1);
        return current;
      }
      setPrevPhotoIdx(current);
      if (crossfadeClearTimerRef.current !== null) {
        window.clearTimeout(crossfadeClearTimerRef.current);
      }
      crossfadeClearTimerRef.current = window.setTimeout(() => {
        setPrevPhotoIdx(null);
      }, 1050);
      setClipNonce((n) => n + 1);
      return nextIdx;
    });
    setPanX(0);
    setPanY(0);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Lock background scroll while full detail page is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => {
      if (resumeAfterDragTimerRef.current !== null) {
        window.clearTimeout(resumeAfterDragTimerRef.current);
      }
      if (crossfadeClearTimerRef.current !== null) {
        window.clearTimeout(crossfadeClearTimerRef.current);
      }
    };
  }, []);

  // ESC closes fullscreen 3D studio first, then booking modal, then page
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (is360StudioOpen) setIs360StudioOpen(false);
        else if (isBookingOpen) setIsBookingOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [is360StudioOpen, isBookingOpen, onClose]);

  // Continuous cinematic room-to-room reel: advances periodically to the next animated space
  useEffect(() => {
    if (!isPlayingTour || isDraggingStage || is360StudioOpen || isBookingOpen) return;
    const slideTimer = window.setTimeout(() => {
      const nextIdx = (activePhotoIdx + 1) % profile.gallery.length;
      transitionToPhoto(nextIdx);
    }, CLIP_DURATION_MS);
    return () => {
      window.clearTimeout(slideTimer);
    };
  }, [
    isPlayingTour,
    isDraggingStage,
    is360StudioOpen,
    isBookingOpen,
    activePhotoIdx,
    clipNonce,
    profile.gallery.length,
  ]);

  // Gently keep active thumbnail centered inside the horizontal strip without scrolling the page vertically
  useEffect(() => {
    const strip = thumbStripRef.current;
    if (!strip) return;
    const activeBtn = strip.children[activePhotoIdx] as HTMLElement | undefined;
    if (!activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft - strip.clientWidth / 2 + activeBtn.clientWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activePhotoIdx]);

  const handlePanStart = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      pointerDown: true,
      dragging: false,
      startX: e.clientX,
      startY: e.clientY,
      basePanX: panX,
      basePanY: panY,
    };
  };

  const handlePanMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.pointerDown) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    // Only pause camera motion when the user intentionally drags the view horizontally
    // (never interrupt camera motion when scrolling down the page!)
    if (!dragRef.current.dragging) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        dragRef.current.pointerDown = false;
        return;
      }
      dragRef.current.dragging = true;
      if (resumeAfterDragTimerRef.current !== null) {
        window.clearTimeout(resumeAfterDragTimerRef.current);
        resumeAfterDragTimerRef.current = null;
      }
      setIsDraggingStage(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }

    setPanX(Math.max(-34, Math.min(34, dragRef.current.basePanX + dx * 0.2)));
    setPanY(Math.max(-18, Math.min(18, dragRef.current.basePanY + dy * 0.14)));
  };

  const handlePanEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasDragging = dragRef.current.dragging;
    dragRef.current.pointerDown = false;
    dragRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (wasDragging) {
      resumeAfterDragTimerRef.current = window.setTimeout(() => {
        setPanX(0);
        setPanY(0);
        setIsDraggingStage(false);
      }, 1600);
    }
  };

  const handleDownloadPropertyMedia = async () => {
    if (mediaDownloadBusy) return;
    setMediaDownloadBusy(true);
    setMediaDownloadProgress({
      phase: 'photos',
      percent: 5,
      detail: 'Preparing watermarked photos…',
    });

    try {
      const photosToExport = profile.gallery.map((photo) => ({
        url: photo.imageUrl,
        label: photo.label,
      }));

      const res = await downloadShowroomMediaBundle({
        photos: photosToExport,
        videoDurationMs: 6400,
        meta: {
          sellerName: profile.collectionName,
          sellerHandle: profile.collectionTagline,
          sellerAbout: `${profile.locationClassification} · ${profile.editorialQuote}`,
          sellerLocation: item.location,
          sellerRating: item.rating.toFixed(1),
          verified: true,
          productTitle: item.title,
          productPrice: `${selectedPackage.price}${selectedPackage.unit || ''}`,
          sourceLabel: 'beho LUXURY SHOWROOM',
        },
        onProgress: (prog) => setMediaDownloadProgress(prog),
      });

      showToast(
        res.videoSaved
          ? `Saved ${res.photosSaved} watermarked photos + 1 motion video`
          : `Saved ${res.photosSaved} watermarked photos`
      );
      window.setTimeout(() => setMediaDownloadProgress(null), 4000);
    } catch {
      showToast('Download interrupted — tap to try again');
      setMediaDownloadProgress(null);
    } finally {
      setMediaDownloadBusy(false);
    }
  };

  const handleShare = async () => {
    const shareText = `${item.title} — ${item.location} (${selectedPackage.price}${selectedPackage.unit || ''})`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
      showToast('Showroom link copied to clipboard');
    } catch {
      showToast('Showroom details ready to share');
    }
  };

  const activePhoto = profile.gallery[activePhotoIdx] || profile.gallery[0];
  const isMotionActive = isPlayingTour && !isDraggingStage && !is360StudioOpen;

  const HeaderDomainIcon =
    domain === 'hotel' ? Building2 : domain === 'resort' ? Palmtree : Home;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 bg-[#050608] text-white overflow-y-auto no-scrollbar showroom-no-scrollbar font-['Plus_Jakarta_Sans']"
    >
      {/* Subtle Warm Obsidian Gold Ambient Depth */}
      <div
        className="showroom-ambient-aura pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 75% 32% at 50% -6%, rgba(232, 192, 103, 0.11) 0%, rgba(12, 11, 9, 0.24) 45%, rgba(5, 6, 8, 0) 78%)',
        }}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full bg-[#14120d]/95 border border-[#f2cf72]/60 text-xs font-semibold text-[#fdf3d1] shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      {/* Main Centered Mobile/Desktop Luxury Column */}
      <div className="relative z-10 max-w-[680px] mx-auto min-h-screen flex flex-col pb-[96px]">
        {/* ================================================================= */}
        {/* 1. TOP OBSIDIAN & GOLD HEADER BAR                                 */}
        {/* ================================================================= */}
        <header className="sticky top-0 z-30 bg-[#050608]/94 backdrop-blur-md border-b border-white/[0.06] px-3.5 sm:px-5 py-3 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to 3D Showroom"
              className="w-9 h-9 -ml-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] flex items-center justify-center text-stone-200 hover:text-white active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsSellerProfileOpen(true)}
              title={`View ${item.hostName} details, WhatsApp & live map`}
              className="flex items-center gap-2.5 min-w-0 text-left rounded-xl px-1.5 py-1 -mx-1 hover:bg-white/[0.06] active:scale-[0.99] transition-all cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#16120a] border border-[#e8c067]/35 group-hover:border-[#f2cf72]/70 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(232,192,103,0.16)] transition-colors">
                <HeaderDomainIcon className="w-5 h-5 text-[#e8c067] stroke-[1.9]" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-[16px] sm:text-[19px] font-bold leading-[1.12] tracking-[-0.02em] text-white group-hover:text-[#f2cf72] transition-colors truncate">
                    {item.title}
                  </h1>
                  <BadgeCheck className="w-3.5 h-3.5 text-[#f2cf72] shrink-0" />
                  <ChevronRight className="w-3.5 h-3.5 text-[#f2cf72]/75 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
                <p className="text-[11px] sm:text-[12.5px] text-stone-300/90 leading-tight truncate mt-0.5">
                  <span className="text-[#f2cf72] font-semibold">{item.hostName}</span> · {profile.headerSubtitle}
                </p>
              </div>
            </button>
          </div>

          <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#12100c] border border-[#e8c067]/50 text-[11px] sm:text-[12px] font-semibold text-white shadow-[0_0_14px_rgba(232,192,103,0.16)] whitespace-nowrap">
            <Star className="w-3.5 h-3.5 text-[#f2cf72] fill-[#f2cf72] shrink-0" />
            <span>{profile.reviewsBadge}</span>
          </div>
        </header>

        {/* ================================================================= */}
        {/* 2. FULL-BLEED CINEMATIC ANIMATED CAMERA MOTION HERO STAGE         */}
        {/* ================================================================= */}
        <section className="relative w-full overflow-hidden bg-[#08090d]">
          <div
            onPointerDown={handlePanStart}
            onPointerMove={handlePanMove}
            onPointerUp={handlePanEnd}
            onPointerCancel={handlePanEnd}
            className="relative w-full aspect-[16/10.5] sm:aspect-[16/9.5] overflow-hidden select-none cursor-grab active:cursor-grabbing touch-pan-y"
          >
            {isVrMode ? (
              <div className="absolute inset-0 grid grid-cols-2 gap-[2px] bg-black">
                {[0, 1].map((eye) => (
                  <div key={eye} className="relative overflow-hidden">
                    <div
                      className="w-full h-full transition-transform duration-500 ease-out"
                      style={{
                        transform: `translate3d(${panX * 0.24 + (eye === 0 ? -1.1 : 1.1)}%, ${panY * 0.16}%, 0)`,
                      }}
                    >
                      <img
                        key={`vr-${eye}-${activePhotoIdx}-${clipNonce}`}
                        src={activePhoto.imageUrl}
                        alt={activePhoto.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover pointer-events-none will-change-transform"
                        style={{
                          animation: `luxury-cam-motion-${activePhotoIdx % 8} 9.5s ease-in-out infinite alternate`,
                          animationPlayState: isMotionActive ? 'running' : 'paused',
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/75 border border-[#f2cf72]/60 text-[10.5px] font-bold text-[#f2cf72] tracking-wide">
                  VR Stereoscopic Horizon Active · Drag to Look
                </div>
              </div>
            ) : (
              <div
                className="absolute inset-0 transition-transform duration-500 ease-out"
                style={{
                  transform: `translate3d(${panX * 0.22}%, ${panY * 0.16}%, 0)`,
                }}
              >
                {profile.gallery.map((photo, idx) => {
                  const isCurrent = idx === activePhotoIdx;
                  const isOutgoing = idx === prevPhotoIdx;
                  const shouldAnimate = isCurrent || isOutgoing;

                  return (
                    <div
                      key={`${photo.label}-${idx}`}
                      className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-in-out ${
                        isCurrent
                          ? 'opacity-100 z-[2]'
                          : isOutgoing
                          ? 'opacity-0 z-[1]'
                          : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover pointer-events-none will-change-transform"
                        style={
                          shouldAnimate
                            ? {
                                animation: `luxury-cam-motion-${idx % 8} 9.5s ease-in-out infinite alternate`,
                                animationPlayState: isMotionActive ? 'running' : 'paused',
                              }
                            : { transform: 'scale(1.13)' }
                        }
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Subtle bottom-only edge gradient for crisp badge legibility without dimming the room */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-[3]"
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(to top, rgba(5,6,8,0.82) 0%, rgba(5,6,8,0.28) 55%, rgba(5,6,8,0) 100%)',
              }}
            />

            {/* Subtle Top-Left Current Space Name Pill */}
            <div className="pointer-events-none absolute top-3 left-3.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/52 border border-white/15 text-[10.5px] font-semibold text-white/95 backdrop-blur-sm">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isMotionActive ? 'bg-[#f2cf72] animate-pulse' : 'bg-white/45'
                }`}
              />
              <span>{activePhoto.label}</span>
            </div>

            {/* Bottom-Left: "Virtual Tour" + Circular 360° Emblem (Exact Artifact Match) */}
            <button
              type="button"
              onClick={() => setIs360StudioOpen(true)}
              aria-label="Open full 360 degree virtual tour"
              className="absolute left-3.5 bottom-3 z-20 flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
            >
              <span className="text-[10.5px] font-medium text-white/95 tracking-wide mb-1 [text-shadow:0_1px_8px_rgba(0,0,0,0.95)]">
                Virtual Tour
              </span>
              <span className="w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-full bg-black/50 group-hover:bg-black/75 border border-white/55 group-hover:border-[#f2cf72] backdrop-blur-[3px] flex flex-col items-center justify-center text-white shadow-[0_6px_22px_rgba(0,0,0,0.65)] transition-colors">
                <span className="text-[14px] sm:text-[15.5px] font-bold leading-none tracking-tight">
                  360°
                </span>
                <svg
                  viewBox="0 0 40 14"
                  className="w-8 h-3 mt-0.5 text-white"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M7 3C3.5 4.4 2 6.2 2 7.8C2 10.4 10 12.2 20 12.2C30 12.2 38 10.4 38 7.8C38 6.2 36.5 4.4 33 3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M17.5 9.6L21.5 12.2L17.5 14"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>

            {/* Bottom-Right: Gallery Index Pill (e.g. 1 / 8) */}
            <div className="absolute right-3.5 bottom-3.5 z-20 px-3 py-1 rounded-full bg-black/68 border border-white/20 backdrop-blur-sm text-[12px] font-semibold text-white font-['JetBrains_Mono'] tabular-nums">
              {activePhotoIdx + 1} / {profile.gallery.length}
            </div>

            {/* Ultra-Thin Animated Reel Progress Hairline Along Bottom Edge */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] z-20 bg-white/10 overflow-hidden"
              aria-hidden="true"
            >
              <div
                key={`clip-bar-${activePhotoIdx}-${clipNonce}`}
                className="h-full w-full origin-left bg-gradient-to-r from-[#d8a43b] via-[#f2cf72] to-[#fff0c2]"
                style={{
                  animation: isMotionActive
                    ? `luxury-clip-progress ${CLIP_DURATION_MS}ms linear forwards`
                    : 'none',
                  transform: isMotionActive ? undefined : 'scaleX(0)',
                }}
              />
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. HORIZONTAL 8-PHOTO THUMBNAIL GALLERY STRIP (EXACT SAME LOOK)   */}
        {/*    Each click switches to that room's animated camera motion      */}
        {/* ================================================================= */}
        <div className="px-3.5 sm:px-5 pt-3">
          <div
            ref={thumbStripRef}
            className="flex flex-nowrap overflow-x-auto gap-2 pb-1 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {profile.gallery.map((photo, idx) => {
              const isActive = idx === activePhotoIdx;
              return (
                <button
                  key={`${photo.label}-${idx}`}
                  type="button"
                  onClick={() => {
                    transitionToPhoto(idx);
                    setIsPlayingTour(true);
                  }}
                  aria-label={`Focus camera tour on ${photo.label}`}
                  className={`relative w-[calc((100%-32px)/5)] min-w-[64px] aspect-[4/3.1] rounded-[11px] overflow-hidden shrink-0 border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'border-[#f2cf72] ring-1 ring-[#f2cf72]/70 shadow-[0_0_16px_rgba(242,207,114,0.45)]'
                      : 'border-white/15 opacity-80 hover:opacity-100 hover:border-[#f2cf72]/50'
                  }`}
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>

          {/* Download Watermarked Room Photos + Camera Motion Tour Video Button */}
          <button
            type="button"
            disabled={mediaDownloadBusy}
            onClick={() => void handleDownloadPropertyMedia()}
            className="mt-2.5 w-full min-h-[46px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#14110b] via-[#1c170d] to-[#12100b] hover:from-[#1d180e] hover:to-[#18140c] border border-[#f2cf72]/45 hover:border-[#f7d97e] text-white flex items-center justify-between gap-2.5 shadow-[0_8px_22px_rgba(0,0,0,0.5)] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-90"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-[#f2cf72]/15 border border-[#f2cf72]/45 flex items-center justify-center shrink-0 text-[#f6d97e]">
                {mediaDownloadBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : mediaDownloadProgress?.phase === 'done' ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
              </span>
              <div className="min-w-0 text-left">
                <div className="text-[12px] font-bold text-white leading-tight truncate">
                  {mediaDownloadBusy && mediaDownloadProgress
                    ? mediaDownloadProgress.detail
                    : mediaDownloadProgress?.phase === 'done'
                    ? mediaDownloadProgress.detail
                    : 'Download Photos & Motion Tour Video'}
                </div>
                <div className="text-[10px] text-[#f2cf72]/85 leading-tight truncate mt-0.5">
                  Saves to phone memory · Includes {profile.collectionName} watermark
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f2cf72]/15 border border-[#f2cf72]/35 text-[10px] font-bold text-[#f6d97e] shrink-0 whitespace-nowrap">
              <Video className="w-3.5 h-3.5" />
              <span>{mediaDownloadBusy ? `${mediaDownloadProgress?.percent ?? 0}%` : 'Save All'}</span>
            </span>
          </button>
        </div>

        {/* ================================================================= */}
        {/* 4. FULL-WIDTH DEDICATED "Continue to Explore in 3D" LINE          */}
        {/*    + Secondary "VR View" & "Play Tour" Pill Row                   */}
        {/* ================================================================= */}
        <section className="px-3.5 sm:px-5 pt-3.5 space-y-2.5">
          {/* Dedicated Edge-to-Edge Full-Width 3D Explorer Bar */}
          <button
            type="button"
            onClick={() => setIs360StudioOpen(true)}
            className="w-full min-h-[48px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#18140c] via-[#211b0f] to-[#18140c] hover:from-[#221c10] hover:via-[#2c2413] hover:to-[#221c10] border border-[#f2cf72]/70 hover:border-[#f7d97e] shadow-[0_0_24px_rgba(242,207,114,0.22),inset_0_0_14px_rgba(242,207,114,0.09)] flex items-center justify-between gap-3 text-white active:scale-[0.99] transition-all cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#f2cf72]/15 border border-[#f2cf72]/45 flex items-center justify-center text-[#f2cf72] shrink-0">
                <Box className="w-4 h-4 stroke-[2.1]" />
              </span>
              <span className="text-[14.5px] sm:text-[15.5px] font-bold tracking-[-0.01em] text-white">
                Continue to Explore in 3D
              </span>
            </span>
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-[#f2cf72] shrink-0" />
          </button>

          {/* Secondary VR View & Play Tour Row */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setIsVrMode((v) => !v);
                showToast(
                  !isVrMode ? 'VR stereoscopic view enabled' : 'Standard 360° view restored'
                );
              }}
              className={`min-h-[42px] px-4 py-2 rounded-full border flex items-center justify-center gap-2 text-[13px] sm:text-[13.5px] font-semibold transition-all cursor-pointer active:scale-[0.98] ${
                isVrMode
                  ? 'bg-[#211b0f] border-[#f2cf72] text-[#f2cf72] shadow-[0_0_16px_rgba(242,207,114,0.28)]'
                  : 'bg-[#0e1015] hover:bg-[#151821] border-white/22 text-white'
              }`}
            >
              <Glasses className="w-4 h-4 shrink-0" />
              <span>VR View</span>
              <ChevronRight className="w-3.5 h-3.5 text-white/75 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setIsPlayingTour((p) => !p)}
              className={`min-h-[42px] px-4 py-2 rounded-full border flex items-center justify-center gap-2 text-[13px] sm:text-[13.5px] font-semibold transition-all cursor-pointer active:scale-[0.98] ${
                isPlayingTour
                  ? 'bg-[#211b0f] border-[#f2cf72] text-[#f2cf72] shadow-[0_0_16px_rgba(242,207,114,0.28)]'
                  : 'bg-[#0e1015] hover:bg-[#151821] border-white/22 text-white'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                {isPlayingTour ? (
                  <Pause className="w-3 h-3 fill-current" />
                ) : (
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                )}
              </span>
              <span>{isPlayingTour ? 'Pause Tour' : 'Play Tour'}</span>
              <ChevronRight className="w-3.5 h-3.5 text-white/75 shrink-0" />
            </button>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 5. LOCATION & COLLECTION + CLASSIC ITALIC EDITORIAL CARD          */}
        {/* ================================================================= */}
        <section className="px-3.5 sm:px-5 pt-4">
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 sm:gap-4 items-stretch">
            {/* Left Column: Location & Brand Collection */}
            <div className="flex flex-col justify-center pr-2 sm:pr-3 border-r border-[#e8c067]/25 space-y-3.5">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-[#e8c067] fill-[#e8c067]/20 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[13px] sm:text-[14.5px] font-bold text-white leading-snug">
                    {item.location}
                  </div>
                  <div className="text-[11px] sm:text-[12px] text-stone-400 leading-snug mt-0.5">
                    {profile.locationClassification}
                  </div>
                </div>
              </div>

              <div className="h-px bg-white/[0.08]" />

              <div className="flex items-start gap-2.5">
                <HeaderDomainIcon className="w-5 h-5 text-[#e8c067] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[13px] sm:text-[14.5px] font-bold text-white leading-snug">
                    {profile.collectionName}
                  </div>
                  <div className="text-[11px] sm:text-[12px] text-stone-400 leading-snug mt-0.5">
                    {profile.collectionTagline}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Classic Editorial Card */}
            <div className="rounded-[16px] bg-[#0b0c10] border border-[#e8c067]/22 p-3 sm:p-4 flex flex-col justify-between shadow-[inset_0_0_24px_rgba(232,192,103,0.04)]">
              <p className="text-[12px] sm:text-[13.5px] italic leading-[1.48] text-stone-200/95">
                {profile.editorialQuote}
              </p>

              {isReadMoreOpen && (
                <div className="mt-2.5 pt-2.5 border-t border-white/[0.08] space-y-2">
                  <p className="text-[11.5px] sm:text-[12.5px] leading-relaxed text-stone-300">
                    {profile.editorialExtended}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    {item.specs.slice(0, 4).map((sp) => (
                      <div
                        key={sp.label}
                        className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-2 py-1"
                      >
                        <div className="text-[9.5px] text-stone-400">{sp.label}</div>
                        <div className="text-[10.5px] font-semibold text-[#f2cf72] truncate">
                          {sp.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsReadMoreOpen((prev) => !prev)}
                className="mt-2.5 inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-semibold text-[#e8c067] hover:text-[#f7d97e] transition-colors cursor-pointer self-start"
              >
                <span>{isReadMoreOpen ? 'Show Less' : 'Read More'}</span>
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform ${
                    isReadMoreOpen ? 'rotate-90' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 6. SIX CIRCULAR CHAMPAGNE-GOLD AMENITIES / FEATURES STRIP         */}
        {/* ================================================================= */}
        <section className="px-3.5 sm:px-5 pt-5" aria-label="Luxury features and amenities">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
            {profile.amenities.map((am) => (
              <div key={am.label} className="flex flex-col items-center text-center">
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-b from-[#1e180d] to-[#0b0a08] border border-[#e8c067]/38 flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.7),inset_0_1px_10px_rgba(232,192,103,0.12)]">
                  {renderAmenityIcon(am.icon)}
                </div>
                <span className="mt-1.5 text-[10px] sm:text-[11.5px] font-medium leading-[1.18] text-stone-200/95">
                  {am.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================= */}
        {/* 7. GOLD-BORDERED PREMIUM PACKAGES / RESIDENCE TIERS CONTAINER     */}
        {/* ================================================================= */}
        <section className="px-3.5 sm:px-5 pt-5" aria-label={profile.packagesHeading}>
          <div className="rounded-[20px] bg-gradient-to-b from-[#0f0d0a] via-[#0a0a0d] to-[#08090c] border border-[#e8c067]/35 p-3 sm:p-4 shadow-[0_18px_46px_rgba(0,0,0,0.85)]">
            <div className="flex items-center gap-2 mb-3.5">
              <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-[#f2cf72] fill-[#f2cf72]/35 shrink-0" />
              <h2 className="text-[15px] sm:text-[17px] font-bold tracking-tight text-white">
                {profile.packagesHeading}
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 items-stretch">
              {profile.packages.map((pkg) => {
                const isSelected = selectedPackage.id === pkg.id;
                return (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPackage(pkg)}
                    className={`relative rounded-[14px] bg-[#0c0d11] border p-1.5 sm:p-2 flex flex-col justify-between transition-all cursor-pointer ${
                      pkg.popular || isSelected
                        ? 'border-[#e8c067]/65 shadow-[0_0_20px_rgba(232,192,103,0.18)]'
                        : 'border-white/[0.12] hover:border-[#e8c067]/45'
                    }`}
                  >
                    {pkg.popular && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 px-2 sm:px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#f6d97e] to-[#dfaf44] text-[#0c0d11] text-[8.5px] sm:text-[10px] font-bold whitespace-nowrap shadow-[0_4px_12px_rgba(242,207,114,0.38)]">
                        Most Popular
                      </span>
                    )}

                    <div>
                      <div className="relative w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-[#14161e]">
                        <img
                          src={pkg.imageUrl}
                          alt={pkg.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="mt-2 px-0.5 text-left">
                        <h3 className="text-[11px] sm:text-[13.5px] font-bold text-white leading-tight line-clamp-1">
                          {pkg.title}
                        </h3>
                        <p className="text-[9.5px] sm:text-[11px] text-stone-400 leading-tight mt-0.5 line-clamp-1">
                          {pkg.subtitle}
                        </p>
                        <div className="mt-1.5 text-[10px] sm:text-[12px] font-bold text-[#f2cf72] leading-tight font-['JetBrains_Mono'] tabular-nums">
                          <span>{pkg.price}</span>
                          {pkg.unit && (
                            <span className="text-[8.5px] sm:text-[10px] font-normal text-stone-300 ml-0.5">
                              {pkg.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPackage(pkg);
                        setBookingSuccess(false);
                        setIsBookingOpen(true);
                      }}
                      className="mt-2.5 w-full min-h-[28px] sm:min-h-[32px] px-2 py-1 rounded-full bg-gradient-to-r from-[#f4d476] via-[#e4b954] to-[#d6a43c] hover:brightness-105 active:scale-[0.97] text-[#0b0c10] text-[10px] sm:text-[11.5px] font-bold inline-flex items-center justify-center gap-0.5 transition-all cursor-pointer whitespace-nowrap"
                    >
                      <span>{pkg.ctaLabel}</span>
                      <ChevronRight className="w-3 h-3 stroke-[2.6]" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* =================================================================== */}
      {/* 8. STICKY BOTTOM OBSIDIAN & GOLD ACTION BAR (EXACT ARTIFACT MATCH)  */}
      {/* =================================================================== */}
      <footer className="fixed bottom-0 inset-x-0 z-40 bg-[#07080b]/96 backdrop-blur-md border-t border-[#e8c067]/25">
        <div className="max-w-[680px] mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-5 sm:gap-7">
            <button
              type="button"
              onClick={() => {
                onSaveToFollowing(item);
                showToast(
                  isSaved ? 'Already saved in Following' : 'Saved to your Following showrooms'
                );
              }}
              className="flex flex-col items-center justify-center gap-0.5 text-stone-200 hover:text-[#f2cf72] transition-colors cursor-pointer active:scale-95"
            >
              <Heart
                className={`w-5 h-5 ${
                  isSaved ? 'fill-[#f2cf72] text-[#f2cf72]' : 'text-white'
                }`}
              />
              <span className="text-[11px] font-medium">{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex flex-col items-center justify-center gap-0.5 text-stone-200 hover:text-[#f2cf72] transition-colors cursor-pointer active:scale-95"
            >
              <Share2 className="w-5 h-5 text-white" />
              <span className="text-[11px] font-medium">Share</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setBookingSuccess(false);
              setIsBookingOpen(true);
            }}
            className="flex-1 max-w-[260px] min-h-[48px] px-6 py-2.5 rounded-full bg-gradient-to-r from-[#f6d97e] via-[#eac15d] to-[#daa842] hover:brightness-105 active:scale-[0.98] text-[#0c0d11] text-[15px] sm:text-[16px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(242,207,114,0.34)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            <span>{profile.bottomCtaLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenChat) {
                onClose();
                onOpenChat(item.hostName, item.linkedProductId);
              } else {
                showToast(`Concierge available at ${item.hostPhone}`);
              }
            }}
            className="flex flex-col items-center justify-center gap-0.5 text-stone-200 hover:text-[#f2cf72] transition-colors cursor-pointer active:scale-95"
          >
            <Headphones className="w-5 h-5 text-white" />
            <span className="text-[11px] font-medium">Support</span>
          </button>
        </div>
      </footer>

      {/* =================================================================== */}
      {/* 9. INTERACTIVE 3D ROOM EXPLORER PAGE (CONTINUE TO EXPLORE IN 3D)    */}
      {/* =================================================================== */}
      {is360StudioOpen && (
        <LuxuryProperty3DExplorerPage
          item={item}
          domain={domain}
          profile={profile}
          initialPhotoIdx={activePhotoIdx}
          onBack={() => setIs360StudioOpen(false)}
          onSelectPackageForBooking={(pkg) => {
            setSelectedPackage(pkg);
            setBookingSuccess(false);
            setIsBookingOpen(true);
          }}
          onOpenChat={onOpenChat}
        />
      )}

      {/* =================================================================== */}
      {/* 10. RESERVATION / PRIVATE VIEWING MODAL                             */}
      {/* =================================================================== */}
      {isBookingOpen && (
        <div
          className="fixed inset-0 z-[65] bg-black/82 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-6"
          onClick={() => setIsBookingOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[24px] bg-[#0b0c10] border border-[#e8c067]/40 p-5 space-y-4 shadow-[0_28px_80px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white">{profile.bookingModalTitle}</h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  {item.title} · {item.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBookingOpen(false)}
                aria-label="Close booking dialog"
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-stone-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="rounded-2xl bg-[#13110b] border border-[#f2cf72]/45 p-5 text-center space-y-2.5">
                <div className="w-11 h-11 rounded-full bg-[#f2cf72]/20 border border-[#f2cf72] text-[#f2cf72] flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5" />
                </div>
                <div className="text-base font-bold text-white">Request Confirmed</div>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Your {selectedPackage.title} reservation for{' '}
                  <span className="text-[#f2cf72] font-semibold">{bookingDate}</span> has been
                  logged with <span className="text-white font-semibold">{item.hostName}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setIsBookingOpen(false)}
                  className="mt-2 w-full min-h-[42px] rounded-full bg-[#f2cf72] text-[#0b0c10] text-xs font-bold cursor-pointer"
                >
                  Return to Showroom
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-stone-400">Selected Tier</div>
                  <div className="grid grid-cols-1 gap-2">
                    {profile.packages.map((pkg) => {
                      const active = pkg.id === selectedPackage.id;
                      return (
                        <button
                          key={`pick-${pkg.id}`}
                          type="button"
                          onClick={() => setSelectedPackage(pkg)}
                          className={`w-full rounded-xl p-2.5 border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#17130b] border-[#f2cf72] text-white'
                              : 'bg-white/[0.02] border-white/[0.1] text-stone-300 hover:border-white/25'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white">{pkg.title}</div>
                            <div className="text-[10.5px] text-stone-400 truncate">
                              {pkg.includes}
                            </div>
                          </div>
                          <div className="text-xs font-bold text-[#f2cf72] font-['JetBrains_Mono'] whitespace-nowrap shrink-0">
                            {pkg.price}
                            {pkg.unit || ''}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-stone-400">
                      Preferred Date
                    </span>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#12141b] border border-white/15 text-xs text-white focus:border-[#f2cf72] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-stone-400">
                      {profile.bookingUnitLabel}
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={14}
                      value={bookingCount}
                      onChange={(e) =>
                        setBookingCount(Math.max(1, Math.min(14, Number(e.target.value) || 1)))
                      }
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#12141b] border border-white/15 text-xs text-white focus:border-[#f2cf72] focus:outline-none"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => setBookingSuccess(true)}
                  className="w-full min-h-[46px] rounded-full bg-gradient-to-r from-[#f6d97e] via-[#eac15d] to-[#daa842] hover:brightness-105 text-[#0c0d11] text-sm font-bold cursor-pointer shadow-[0_8px_24px_rgba(242,207,114,0.3)]"
                >
                  Confirm {selectedPackage.title}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Customized Seller Profile Page (WhatsApp, Live Map, Hours & Contact) */}
      {isSellerProfileOpen && (
        <ShowroomSellerProfileModal
          item={item}
          isFollowing={isSaved}
          onToggleFollow={() => onSaveToFollowing(item)}
          onOpenChat={
            onOpenChat
              ? () => onOpenChat(item.hostName, item.linkedProductId)
              : undefined
          }
          onClose={() => setIsSellerProfileOpen(false)}
        />
      )}
    </div>
  );
};
