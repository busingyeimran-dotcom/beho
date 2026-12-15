import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  BadgeCheck,
  Bot,
  Box,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  Hash,
  KeyRound,
  LayoutGrid,
  Link2,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Star,
  Timer,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { OptiSpaceLogo } from '../../components/OptiSpaceLogo';
import { BehoBrandLockup } from '../../components/BehoBrand';
import { ShowroomLinkCard } from '../../components/ShowroomLinkCard';
import {
  appendProductToAccountStorage,
  buildWhatsAppRenewalUrl,
  formatCountdownMS,
  generateAccessCodeString,
  loadShowroomHubState,
  MARKETPLACE_USER_PRODUCTS_STORAGE_KEY,
  notifyShowroomsUpdated,
  OPTITECH_PRODUCTS_STORAGE_KEY,
  readMarketplaceProfile,
  resolveShowroomFromLink,
  saveShowroomHubState,
  SHOWROOM_TEMPLATES,
  SHOWROOMS_UPDATED_EVENT,
  syncProductsToConfirmedShowrooms,
  TEN_MINUTES_MS,
  TWENTY_FOUR_HOURS_MS,
  type GeneratedShowroomCode,
  type PrivateShowroomItem,
  type ShowroomAccount,
} from '../data/showroomHubStore';
import {
  isCarProduct,
  isMercedesProduct,
  normalizeShowroomProduct,
  type PhoneProduct,
  SELLER_INFO,
} from '../../data/catalog';
import {
  ShowroomAuthModal,
  type AuthModalMode,
} from './ShowroomAuthModal';
import {
  ForYouLuxuryShowroomsPage,
  type ObsidianFeedSubTab,
} from './ForYouLuxuryShowroomsPage';
import {
  buildPrivateItemFromForYou,
  type LuxuryForYouShowroom,
} from '../data/luxuryForYouCatalog';
import shopAvatarImg from '../../assets/images/shop_avatar_storefront_1796536643502.jpg';
import type { AgentNavigationContext } from '../agent/agentConfig';
import { resolveSellerIdFromName } from '../agent/knowledgeSources';

interface ShowroomHubPageProps {
  onBack: () => void;
  onOpenReferenceShowroom?: () => void;
  onOpenShowroomProduct?: (productId?: string) => void;
  onOpenReferenceSellerProfile?: () => void;
  onOpenAutomatedAgent?: (context: AgentNavigationContext) => void;
  onOpenChat?: (sellerName: string, productId?: string) => void;
  activeShowroomId?: string | null;
  onSelectPublicShowroom?: (showroomId: string | null) => void;
  onOpenPublicSeller?: (slug: string) => void;
}

export const ShowroomHubPage: React.FC<ShowroomHubPageProps> = ({
  onBack,
  onOpenReferenceShowroom,
  onOpenShowroomProduct,
  onOpenReferenceSellerProfile,
  onOpenAutomatedAgent,
  onOpenChat,
  activeShowroomId,
  onSelectPublicShowroom,
  onOpenPublicSeller,
}) => {
  const marketplaceUser = useMemo(() => readMarketplaceProfile(), []);

  const [hubState, setHubState] = useState(() => loadShowroomHubState());
  const [now, setNow] = useState(() => Date.now());
  const [feedTab, setFeedTab] = useState<'following' | ObsidianFeedSubTab>('for-you');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [isIphoneTheme, setIsIphoneTheme] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('optispace_showroom_iphone_theme') === '1';
    } catch {
      return false;
    }
  });
  const [vaultTab, setVaultTab] = useState<'active' | 'expired'>('active');
  const [isAtMenuOpen, setIsAtMenuOpen] = useState(false);
  const isObsidianFeed = feedTab !== 'following';

  const handleToggleIphoneTheme = () => {
    setIsIphoneTheme((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('optispace_showroom_iphone_theme', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      showToast(
        next ? 'iPhone Dark Titanium theme active' : 'Midnight Obsidian theme restored'
      );
      return next;
    });
  };

  // Modals
  const [isAddLinkOpen, setIsAddLinkOpen] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [linkError, setLinkError] = useState('');

  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [codeModalTab, setCodeModalTab] = useState<'enter' | 'generate'>('enter');
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [selectedTemplateSlug, setSelectedTemplateSlug] = useState(
    SHOWROOM_TEMPLATES[0].slug
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    mode: AuthModalMode;
  }>({ open: false, mode: 'login' });

  const [isCreateShowroomOpen, setIsCreateShowroomOpen] = useState(false);
  const [newShowroomTitle, setNewShowroomTitle] = useState('');
  const [newShowroomCategory, setNewShowroomCategory] = useState('Luxury Automotive');
  const [newShowroomPrice, setNewShowroomPrice] = useState('');
  const [createdBanner, setCreatedBanner] = useState<{
    title: string;
    shareUrl: string;
    code: string;
    expiresAt: number;
  } | null>(null);

  const [selectedExpiredItem, setSelectedExpiredItem] =
    useState<PrivateShowroomItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hide vertical navigation scrollbars across the Showroom Hub experience while keeping scrolling smooth
  useEffect(() => {
    document.documentElement.classList.add('showroom-no-scrollbar');
    document.body.classList.add('showroom-no-scrollbar');
    return () => {
      document.documentElement.classList.remove('showroom-no-scrollbar');
      document.body.classList.remove('showroom-no-scrollbar');
    };
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    saveShowroomHubState(hubState);
  }, [hubState]);

  // Ensure any products already added via OptiTech / User Master Control Room are confirmed & live in Hub
  useEffect(() => {
    const syncFromProductStorage = () => {
      try {
        const optiRaw = localStorage.getItem(OPTITECH_PRODUCTS_STORAGE_KEY);
        if (optiRaw) {
          const parsed = JSON.parse(optiRaw);
          if (Array.isArray(parsed)) {
            syncProductsToConfirmedShowrooms(parsed, {
              name: SELLER_INFO.name,
              handle: '@optitech',
              location: SELLER_INFO.address,
              phone: SELLER_INFO.phone,
            });
          }
        }
        const mpRaw = localStorage.getItem(MARKETPLACE_USER_PRODUCTS_STORAGE_KEY);
        if (mpRaw) {
          const parsed = JSON.parse(mpRaw);
          if (Array.isArray(parsed)) {
            syncProductsToConfirmedShowrooms(parsed, {
              name: `${marketplaceUser.fullName}'s Showroom`,
              location: marketplaceUser.city || 'Kampala, Uganda',
              phone: marketplaceUser.phone || '+256 700 892 400',
            });
          }
        }
      } catch {
        // ignore storage parse issues
      }
      setHubState(loadShowroomHubState());
    };

    syncFromProductStorage();
    window.addEventListener(SHOWROOMS_UPDATED_EVENT, syncFromProductStorage);
    window.addEventListener('storage', syncFromProductStorage);
    return () => {
      window.removeEventListener(SHOWROOMS_UPDATED_EVENT, syncFromProductStorage);
      window.removeEventListener('storage', syncFromProductStorage);
    };
  }, [marketplaceUser.city, marketplaceUser.fullName, marketplaceUser.phone]);

  // 1-second ticker for live 24-hour showroom countdowns & 10-minute access codes
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleCopyText = (text: string, key: string) => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard may be blocked in some contexts; still show feedback
    }
    setCopiedKey(key);
    showToast('Copied to clipboard');
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1800);
  };

  // Partition showrooms live by 24h expiry timestamp (paused active items stay in Active)
  const activeShowrooms = useMemo(
    () =>
      hubState.showrooms
        .filter((s) => s.timerPaused || s.expiresAt > now)
        .sort((a, b) => b.addedAt - a.addedAt),
    [hubState.showrooms, now]
  );

  const expiredShowrooms = useMemo(
    () =>
      hubState.showrooms
        .filter((s) => !s.timerPaused && s.expiresAt <= now)
        .sort((a, b) => b.expiresAt - a.expiresAt),
    [hubState.showrooms, now]
  );

  const activeAccount = useMemo(
    () =>
      hubState.accounts.find((a) => a.id === hubState.activeAccountId) || null,
    [hubState.accounts, hubState.activeAccountId]
  );

  const validGeneratedCodes = useMemo(
    () => hubState.generatedCodes.filter((c) => c.expiresAt > now),
    [hubState.generatedCodes, now]
  );

  const savedFollowingIds = useMemo(() => {
    const ids = new Set<string>();
    hubState.showrooms.forEach((sr) => {
      ids.add(sr.id);
      if (sr.linkedProductId) ids.add(sr.linkedProductId);
    });
    return ids;
  }, [hubState.showrooms]);

  const handleSaveForYouToFollowing = (item: LuxuryForYouShowroom) => {
    const savedId = `saved-fy-${item.id}`;
    const alreadyExists = hubState.showrooms.some(
      (sr) =>
        sr.id === savedId ||
        (item.linkedProductId && sr.linkedProductId === item.linkedProductId)
    );
    if (alreadyExists) {
      showToast(`"${item.title}" is already in Following`);
      return;
    }
    const privateEntry = buildPrivateItemFromForYou(item);
    setHubState((prev) => ({
      ...prev,
      showrooms: [privateEntry, ...prev.showrooms],
    }));
    showToast(`Saved "${item.title}" to Following`);
  };

  // Account Handlers
  const handleSelectAccount = (account: ShowroomAccount) => {
    setHubState((prev) => {
      const exists = prev.accounts.some((a) => a.id === account.id);
      const nextAccounts = exists
        ? prev.accounts.map((a) => (a.id === account.id ? account : a))
        : [account, ...prev.accounts];
      return {
        ...prev,
        accounts: nextAccounts,
        activeAccountId: account.id,
      };
    });
    showToast(`Signed in as ${account.name}`);
  };

  const handleQuickContinueMarketplace = () => {
    const handleBase = marketplaceUser.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    handleSelectAccount({
      id: 'acct-marketplace-primary',
      name: marketplaceUser.fullName,
      email: marketplaceUser.email,
      handle: `@${handleBase || 'beho_member'}`,
      provider: 'marketplace',
      avatar: marketplaceUser.avatar,
      isMarketplaceLinked: true,
    });
  };

  const handleSignOut = () => {
    setHubState((prev) => ({
      ...prev,
      activeAccountId: null,
    }));
    showToast('Signed out of 3D Showroom');
  };

  const handleTriggerCreateShowroom = () => {
    if (!activeAccount) {
      setAuthModalState({ open: true, mode: 'login' });
      return;
    }
    setCreatedBanner(null);
    setNewShowroomTitle('');
    setNewShowroomPrice('');
    setIsCreateShowroomOpen(true);
  };

  // Add Showroom via Link
  const handleSubmitLink = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = linkInput.trim();
    if (!cleaned || cleaned.length < 4) {
      setLinkError('Paste a valid seller showroom link (e.g. https://beho.app/3d/mercedes-c300).');
      return;
    }

    const newItem = resolveShowroomFromLink(cleaned);
    setHubState((prev) => ({
      ...prev,
      showrooms: [newItem, ...prev.showrooms],
    }));
    setLinkInput('');
    setLinkError('');
    setIsAddLinkOpen(false);
    setVaultTab('active');
    showToast(`Linked "${newItem.title}" — 24h inspection active`);
  };

  // Generate 10-Minute Showroom Code
  const handleGenerateCode = () => {
    const template =
      SHOWROOM_TEMPLATES.find((t) => t.slug === selectedTemplateSlug) ||
      SHOWROOM_TEMPLATES[0];
    const generatedAt = Date.now();
    const newCode: GeneratedShowroomCode = {
      code: generateAccessCodeString(),
      linkedProductId: template.linkedProductId,
      showroomTitle: template.title,
      category: template.category,
      priceLabel: template.priceLabel,
      imageUrl: template.imageUrl,
      createdAt: generatedAt,
      expiresAt: generatedAt + TEN_MINUTES_MS,
      seller: template.seller,
    };

    setHubState((prev) => ({
      ...prev,
      generatedCodes: [newCode, ...prev.generatedCodes.slice(0, 5)],
    }));
    showToast(`Generated 10-minute code ${newCode.code}`);
  };

  // Enter Showroom Code to unlock an existing showroom into Active (24h)
  const activateByCode = (rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized || normalized.length < 4) {
      setCodeError('Enter a valid showroom access code.');
      return;
    }

    // 1. Check user-generated 10-minute codes
    const matchedGenerated = hubState.generatedCodes.find(
      (c) => c.code.toUpperCase() === normalized
    );
    if (matchedGenerated) {
      if (matchedGenerated.expiresAt <= Date.now()) {
        setCodeError('This 10-minute showroom code has expired. Generate or request a new code.');
        return;
      }
      const current = Date.now();
      const item: PrivateShowroomItem = {
        id: `sr-code-${current}-${Math.random().toString(36).slice(2, 5)}`,
        linkedProductId: matchedGenerated.linkedProductId || 'dell-gen10',
        title: matchedGenerated.showroomTitle,
        subtitle: `Unlocked via 10-Min Code ${matchedGenerated.code} · Private 360° Inspection`,
        category: matchedGenerated.category,
        priceLabel: matchedGenerated.priceLabel,
        imageUrl: matchedGenerated.imageUrl,
        shareUrl: `https://beho.app/3d/code/${matchedGenerated.code.toLowerCase()}`,
        accessCode: matchedGenerated.code,
        addedAt: current,
        expiresAt: current + TWENTY_FOUR_HOURS_MS,
        timerPaused: true,
        pausedRemainingMs: TWENTY_FOUR_HOURS_MS,
        seller: matchedGenerated.seller,
        inspectionHighlights: [
          'Verified 10-Min Code Session',
          'Full 24-Hour Private Access',
          'Direct Seller Renewal Linked',
        ],
      };

      setHubState((prev) => ({
        ...prev,
        showrooms: [item, ...prev.showrooms],
      }));
      setCodeInput('');
      setCodeError('');
      setIsCodeModalOpen(false);
      setVaultTab('active');
      showToast(`Showroom unlocked for 24h inspection`);
      return;
    }

    // 2. Check built-in seller demo codes (or any RK- prefixed code)
    const matchedTemplate =
      SHOWROOM_TEMPLATES.find((t) => t.sampleCode.toUpperCase() === normalized) ||
      (normalized.startsWith('RK-') ? SHOWROOM_TEMPLATES[0] : null);

    if (!matchedTemplate) {
      setCodeError(
        'Code not recognized. Try a generated 10-minute code or seller code like RUK-C300.'
      );
      return;
    }

    const current = Date.now();
    const item: PrivateShowroomItem = {
      id: `sr-code-${current}-${Math.random().toString(36).slice(2, 5)}`,
      linkedProductId: matchedTemplate.linkedProductId,
      title: matchedTemplate.title,
      subtitle: matchedTemplate.subtitle,
      category: matchedTemplate.category,
      priceLabel: matchedTemplate.priceLabel,
      imageUrl: matchedTemplate.imageUrl,
      shareUrl: `https://beho.app/3d/${matchedTemplate.slug}`,
      accessCode: normalized,
      addedAt: current,
      expiresAt: current + TWENTY_FOUR_HOURS_MS,
      timerPaused: true,
      pausedRemainingMs: TWENTY_FOUR_HOURS_MS,
      seller: matchedTemplate.seller,
      inspectionHighlights: matchedTemplate.inspectionHighlights,
    };

    setHubState((prev) => ({
      ...prev,
      showrooms: [item, ...prev.showrooms],
    }));
    setCodeInput('');
    setCodeError('');
    setIsCodeModalOpen(false);
    setVaultTab('active');
    showToast(`Unlocked "${item.title}" for 24h inspection`);
  };

  const handleSubmitCodeForm = (e: React.FormEvent) => {
    e.preventDefault();
    activateByCode(codeInput);
  };

  // Create Seller Private Showroom (auto-confirmed & immediately active for the owning account)
  const handleCreatePrivateShowroom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newShowroomTitle.trim();
    if (cleanTitle.length < 3) return;

    const current = Date.now();
    const code = generateAccessCodeString();
    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 28);
    const uniqueProductId = `custom-sr-${slug || 'showroom'}-${current.toString().slice(-5)}`;
    const shareUrl = `https://beho.app/3d/${slug || 'private-showroom'}`;

    const inferredIsCar = isCarProduct({ category: newShowroomCategory, name: cleanTitle });
    const inferredIsMerc = isMercedesProduct({ name: cleanTitle });
    const templateMatch =
      (inferredIsMerc && SHOWROOM_TEMPLATES.find((t) => t.slug.includes('mercedes'))) ||
      (inferredIsCar && SHOWROOM_TEMPLATES.find((t) => t.category.toLowerCase().includes('auto'))) ||
      SHOWROOM_TEMPLATES.find((t) =>
        t.category.toLowerCase().includes(newShowroomCategory.toLowerCase().split(' ')[0])
      ) ||
      SHOWROOM_TEMPLATES[0];

    const ownerName = activeAccount?.name || SELLER_INFO.name;
    const isOptiTechAccount = ownerName.toLowerCase().includes('optitech');
    const sellerContact = {
      name: isOptiTechAccount ? SELLER_INFO.name : ownerName,
      handle: isOptiTechAccount ? '@optitech' : activeAccount?.handle || '@beho_seller',
      location: isOptiTechAccount
        ? SELLER_INFO.address
        : marketplaceUser.city || 'Kampala, Uganda',
      phone: isOptiTechAccount ? SELLER_INFO.phone : marketplaceUser.phone || '+256 700 892 400',
      whatsappDigits: (
        isOptiTechAccount ? SELLER_INFO.phone : marketplaceUser.phone || '256700892400'
      ).replace(/\D/g, ''),
      rating: 4.9,
      reviewCount: isOptiTechAccount ? 418 : 1,
      yearsOnRukora: isOptiTechAccount ? 5 : 2,
      verified: true,
      avatar: activeAccount?.avatar || shopAvatarImg,
    };

    const parsedNumericPrice =
      parseInt(newShowroomPrice.replace(/[^0-9]/g, ''), 10) ||
      (inferredIsCar ? 98000000 : 4500000);
    const formattedPriceLabel =
      newShowroomPrice.trim() || `UGX ${parsedNumericPrice.toLocaleString('en-US')}`;

    const createdProduct: PhoneProduct = normalizeShowroomProduct(
      {
        id: uniqueProductId,
        name: cleanTitle,
        brand: inferredIsMerc
          ? 'Mercedes-Benz'
          : cleanTitle.split(' ').find((w) => w.length > 2 && !/^\d{4}$/.test(w)) || 'OptiTech',
        category: inferredIsCar ? 'Cars' : newShowroomCategory,
        condition: inferredIsCar ? 'Used · Grade A' : 'Brand New',
        healthPercent: 95,
        refurbishedStatus: inferredIsCar ? 'Original Used (Unopened)' : 'Brand New Sealed',
        imageUrl: templateMatch.imageUrl,
        storage: inferredIsCar ? '58,000 km' : '512GB SSD',
        ram: inferredIsCar ? '2.0L Turbo · Auto' : '16GB RAM',
        priceUgx: parsedNumericPrice,
        originalPriceUgx: Math.round(parsedNumericPrice * 1.09),
        discountPercent: 8,
        chassisColor: inferredIsMerc ? '#5e646e' : '#334155',
        backColor: '#1f2937',
        accentColor: '#38bdf8',
        hasSPen: false,
        cameraLayout: inferredIsCar ? 'car' : 'laptop',
        processor: inferredIsCar ? '2.0L Turbo · Automatic' : 'Flagship Processor',
        display: inferredIsCar ? 'Luxury Cockpit · Leather Interior' : 'High-Resolution Display',
        battery: inferredIsCar ? 'Petrol · Kampala Duty Paid' : 'All-Day Power',
        cameraSpec: inferredIsCar ? '360° Park Assist & LED Headlamps' : 'Verified Optics',
        mileageKm: inferredIsCar ? '58,000 km' : undefined,
        sellerName: sellerContact.name,
        sellerLocation: sellerContact.location,
        sellerPhone: sellerContact.phone,
        rating: sellerContact.rating,
        reviewsCount: String(sellerContact.reviewCount),
        scanAssets: {
          glbUrl: inferredIsCar
            ? inferredIsMerc
              ? '/assets/models/mercedes-c300-2019.glb'
              : '/assets/models/toyota-harrier-2018.glb'
            : undefined,
          glbFileName: inferredIsCar
            ? inferredIsMerc
              ? 'mercedes-c300-2019.glb'
              : 'toyota-harrier-2018.glb'
            : undefined,
          heroPhotoUrl: templateMatch.imageUrl,
        },
      },
      {
        name: sellerContact.name,
        location: sellerContact.location,
        phone: sellerContact.phone,
      }
    );

    appendProductToAccountStorage(createdProduct, isOptiTechAccount);

    const confirmedShowroom: PrivateShowroomItem = {
      id: `confirmed-sr-${uniqueProductId}`,
      linkedProductId: uniqueProductId,
      title: cleanTitle,
      subtitle: inferredIsCar
        ? `${createdProduct.mileageKm || '58,000 km'} · ${createdProduct.ram} · Kampala 360° Bond Walkaround`
        : templateMatch.subtitle,
      category: inferredIsCar ? 'Luxury Automotive' : newShowroomCategory,
      priceLabel: formattedPriceLabel,
      imageUrl: templateMatch.imageUrl,
      shareUrl,
      addedAt: current,
      expiresAt: current + TWENTY_FOUR_HOURS_MS,
      timerPaused: true,
      pausedRemainingMs: TWENTY_FOUR_HOURS_MS,
      seller: sellerContact,
      inspectionHighlights: templateMatch.inspectionHighlights,
    };

    const generatedCode: GeneratedShowroomCode = {
      code,
      linkedProductId: uniqueProductId,
      showroomTitle: cleanTitle,
      category: confirmedShowroom.category,
      priceLabel: formattedPriceLabel,
      imageUrl: templateMatch.imageUrl,
      createdAt: current,
      expiresAt: current + TEN_MINUTES_MS,
      seller: sellerContact,
    };

    setHubState((prev) => ({
      ...prev,
      showrooms: [confirmedShowroom, ...prev.showrooms.filter((s) => s.linkedProductId !== uniqueProductId)],
      generatedCodes: [generatedCode, ...prev.generatedCodes],
    }));
    notifyShowroomsUpdated();

    setCreatedBanner({
      title: cleanTitle,
      shareUrl,
      code,
      expiresAt: generatedCode.expiresAt,
    });
    setVaultTab('active');
    showToast(`Confirmed & live: "${cleanTitle}" added to ${sellerContact.name}`);
  };

  return (
    <div
      className={`min-h-screen w-full text-white flex flex-col relative overflow-x-hidden transition-colors duration-300 ${
        isIphoneTheme
          ? 'showroom-iphone-theme bg-[#1d1d22]'
          : isObsidianFeed
          ? 'bg-[#06070a]'
          : 'bg-[#040816]'
      }`}
    >
      {/* Atmospheric Depth Backdrop (Frosted Blurred Dark-Grey Mist on iPhone Theme | Obsidian Gold | Midnight Vault) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300"
        aria-hidden="true"
        style={{
          background: isIphoneTheme
            ? 'radial-gradient(ellipse 88% 48% at 22% 4%, rgba(165, 165, 178, 0.24) 0%, rgba(74, 74, 84, 0.14) 48%, rgba(28, 28, 33, 0) 78%), radial-gradient(ellipse 74% 52% at 84% 38%, rgba(132, 132, 146, 0.18) 0%, rgba(56, 56, 64, 0.1) 52%, rgba(28, 28, 33, 0) 80%)'
            : isObsidianFeed
            ? 'radial-gradient(ellipse 68% 28% at 44% -4%, rgba(242, 207, 114, 0.11) 0%, rgba(16, 17, 22, 0.22) 42%, rgba(6, 7, 10, 0) 76%)'
            : 'radial-gradient(ellipse 85% 48% at 50% -8%, rgba(37, 99, 235, 0.28) 0%, rgba(15, 28, 68, 0.24) 42%, rgba(4, 8, 22, 0) 78%), radial-gradient(ellipse 60% 45% at 100% 30%, rgba(56, 189, 248, 0.11) 0%, rgba(4, 8, 22, 0) 70%)',
        }}
      />

      {/* Sticky Top App Bar */}
      <header
        className={`sticky top-0 z-30 h-14 px-3 sm:px-6 backdrop-blur-2xl border-b flex items-center justify-between gap-3 transition-colors ${
          isIphoneTheme
            ? 'bg-[#28282e]/64 border-white/[0.12]'
            : isObsidianFeed
            ? 'bg-[#06070a]/95 border-white/[0.06]'
            : 'bg-[#050a1c]/90 border-white/[0.08]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Marketplace"
            className="min-h-[44px] min-w-[44px] -ml-1.5 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/[0.07] active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <BehoBrandLockup layout="horizontal" size="sm" />
            <span className="text-[11px] font-semibold text-[#f2cf72]/90 tracking-wide whitespace-nowrap hidden xs:inline sm:inline">
              · 3D Showroom
            </span>
          </div>
        </div>

        {/* Right Controls: # Reference Seller Profile + @ Reference Showroom + Add Link (+) + Account */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenReferenceSellerProfile && (
            <button
              type="button"
              onClick={onOpenReferenceSellerProfile}
              aria-label="Open Reference Seller Profile"
              title="Reference Seller Profile"
              className="min-h-[40px] min-w-[40px] w-10 h-10 rounded-xl bg-[#0e1b40] hover:bg-[#172a61] border border-indigo-400/35 text-indigo-300 hover:text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer shadow-[0_4px_16px_rgba(79,70,229,0.22)]"
            >
              <Hash className="w-[18px] h-[18px] stroke-[2.2]" />
            </button>
          )}

          {(onOpenReferenceShowroom || onOpenAutomatedAgent) && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsAtMenuOpen((prev) => !prev)}
                aria-label="Showroom actions and Automated Agent menu"
                aria-expanded={isAtMenuOpen}
                title="Showroom Menu (@)"
                className="min-h-[40px] min-w-[40px] w-10 h-10 rounded-xl bg-[#0e1b40] hover:bg-[#172a61] border border-sky-400/35 text-sky-300 hover:text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer shadow-[0_4px_16px_rgba(37,99,235,0.22)]"
              >
                <AtSign className="w-[18px] h-[18px] stroke-[2.2]" />
              </button>

              {isAtMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsAtMenuOpen(false)}
                  />
                  <div
                    role="menu"
                    className="absolute right-0 top-12 z-50 w-60 rounded-2xl bg-[#0b1533] border border-sky-400/25 shadow-[0_18px_48px_rgba(2,6,23,0.75)] p-1.5 space-y-1"
                  >
                    {onOpenAutomatedAgent && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsAtMenuOpen(false);
                          const primaryItem = activeShowrooms[0] || hubState.showrooms[0];
                          onOpenAutomatedAgent({
                            sellerId: primaryItem
                              ? resolveSellerIdFromName(
                                  primaryItem.seller.name,
                                  primaryItem.seller.handle
                                )
                              : 'seller-optitech',
                            sellerName: primaryItem?.seller.name || 'OptiTech Mobile Store',
                            productId: primaryItem?.linkedProductId || 'dell-gen10',
                            productName: primaryItem?.title,
                            productCategory: primaryItem?.category,
                            showroomContext: 'showroom_hub',
                            initialMode: 'customer',
                          });
                        }}
                        className="w-full px-3 py-2.5 rounded-xl bg-sky-500/12 hover:bg-sky-500/22 text-left flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white leading-tight">
                            Automated Agent
                          </div>
                          <div className="text-[10px] text-sky-200/75 truncate">
                            Offline product &amp; store assistant
                          </div>
                        </div>
                      </button>
                    )}

                    {onOpenReferenceShowroom && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsAtMenuOpen(false);
                          onOpenReferenceShowroom();
                        }}
                        className="w-full px-3 py-2.5 rounded-xl hover:bg-white/[0.07] text-left flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                          <Box className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-100 leading-tight">
                            Reference 3D Showroom
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            Open interactive 3D studio
                          </div>
                        </div>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setLinkError('');
              setIsAddLinkOpen(true);
            }}
            aria-label="Add showroom link"
            title="Add showroom link"
            className="min-h-[40px] min-w-[40px] w-10 h-10 rounded-xl bg-gradient-to-br from-[#4f46e5] to-[#2563eb] hover:brightness-110 text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer shadow-[0_6px_18px_rgba(37,99,235,0.38)]"
          >
            <Plus className="w-5 h-5 stroke-[2.4]" />
          </button>

          <button
            type="button"
            onClick={() =>
              setAuthModalState({
                open: true,
                mode: activeAccount ? 'switch' : 'login',
              })
            }
            aria-label={activeAccount ? 'Switch account' : 'Sign in to 3D Showroom'}
            title={activeAccount ? `Signed in as ${activeAccount.name}` : 'Sign in'}
            className="min-h-[40px] min-w-[40px] h-10 px-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/12 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
          >
            {activeAccount ? (
              <img
                src={activeAccount.avatar}
                alt={activeAccount.name}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover ring-1 ring-sky-400/70"
              />
            ) : (
              <Users className="w-4 h-4 text-sky-200" />
            )}
          </button>
        </div>
      </header>

      {/* Midnight Obsidian Action Switcher Bar: Following | 🔥 For You | Explore | Live | Deals | Grid */}
      <nav
        role="tablist"
        aria-label="Showroom feed switcher"
        className={`sticky top-14 z-20 backdrop-blur-md transition-colors ${
          isObsidianFeed
            ? 'bg-[#06070a]/94 border-b border-white/[0.04]'
            : 'bg-[#050a1c]/88 border-b border-white/[0.07]'
        }`}
      >
        <div className="max-w-[1160px] mx-auto px-3 sm:px-6 h-[54px] flex items-center justify-between gap-1 sm:gap-2">
          <div className="flex items-center justify-between sm:justify-start flex-1 gap-1 sm:gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-1">
            {(
              [
                { id: 'following', label: 'Following', hasFlame: false },
                { id: 'for-you', label: 'For You', hasFlame: true },
                { id: 'explore', label: 'Explore', hasFlame: false },
                { id: 'live', label: 'Live', hasFlame: false },
                { id: 'deals', label: 'Deals', hasFlame: false },
              ] as const
            ).map((tab) => {
              const isActive = feedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFeedTab(tab.id)}
                  className={`relative shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'px-3.5 sm:px-4 h-[38px] bg-gradient-to-b from-[#1e1a12] via-[#12110e] to-[#1a150b] border border-[#f2cf72]/85 text-white font-bold text-[14.5px] sm:text-[15.5px] shadow-[0_0_22px_rgba(242,207,114,0.34),inset_0_0_12px_rgba(242,207,114,0.16)]'
                      : 'px-2 sm:px-2.5 h-[36px] text-[#b9bfd0] hover:text-white font-medium text-[14px] sm:text-[15px]'
                  }`}
                >
                  {tab.hasFlame && (
                    <Flame
                      className={`w-[15px] h-[15px] shrink-0 ${
                        isActive
                          ? 'text-white fill-white drop-shadow-[0_0_6px_rgba(242,207,114,0.7)]'
                          : 'text-[#b9bfd0]'
                      }`}
                    />
                  )}
                  <span className="tracking-[-0.01em]">{tab.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-[1px] left-1/2 -translate-x-1/2 h-[2.5px] w-[62%] rounded-full bg-[#f7d97e] shadow-[0_0_10px_#f7d97e]"
                    />
                  )}
                </button>
              );
            })}

            {/* End-of-Bar Action Button: iPhone Dark Titanium Monochrome Theme Toggle */}
            <button
              type="button"
              aria-pressed={isIphoneTheme}
              onClick={handleToggleIphoneTheme}
              title={
                isIphoneTheme
                  ? 'Switch back to Midnight Obsidian theme'
                  : 'Enable iPhone Dark Titanium colorless theme'
              }
              className={`relative shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-full transition-all duration-200 cursor-pointer active:scale-95 ${
                isIphoneTheme
                  ? 'px-3.5 sm:px-4 h-[36px] bg-gradient-to-b from-[#3a3a40] via-[#26262a] to-[#1b1b1e] border border-white/55 text-white font-semibold text-[13.5px] sm:text-[14.5px] shadow-[0_0_18px_rgba(255,255,255,0.2),inset_0_1px_0_rgba(255,255,255,0.35)]'
                  : 'px-3 sm:px-3.5 h-[34px] bg-white/[0.04] hover:bg-white/[0.09] border border-white/14 hover:border-white/30 text-[#c5cad6] hover:text-white font-medium text-[13px] sm:text-[14px]'
              }`}
            >
              <Smartphone
                className={`w-[14px] h-[14px] shrink-0 ${
                  isIphoneTheme ? 'text-white' : 'text-[#b9bfd0]'
                }`}
              />
              <span className="tracking-[-0.01em]">iPhone Theme</span>
              {isIphoneTheme && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[1px] left-1/2 -translate-x-1/2 h-[2px] w-[58%] rounded-full bg-white/90 shadow-[0_0_8px_rgba(255,255,255,0.75)]"
                />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (feedTab === 'following') {
                setFeedTab('for-you');
                setShowAllCategories(true);
              } else {
                setShowAllCategories((prev) => !prev);
              }
            }}
            aria-label={showAllCategories ? 'Show compact categories' : 'Show all showroom categories'}
            title={showAllCategories ? 'Compact categories' : 'All categories'}
            className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              showAllCategories && isObsidianFeed
                ? 'bg-[#f2cf72]/15 text-[#f2cf72] border border-[#f2cf72]/50 shadow-[0_0_12px_rgba(242,207,114,0.25)]'
                : 'text-[#c3c8d4] hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <LayoutGrid className="w-[19px] h-[19px]" />
          </button>
        </div>
      </nav>

      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div className="fixed top-[116px] left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#102152]/95 border border-sky-400/45 text-xs font-semibold text-white shadow-[0_12px_36px_rgba(0,0,0,0.6)] backdrop-blur-md whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* Main Content Area: Midnight Obsidian Showcase (For You / Explore / Live / Deals) OR Following Private Vault */}
      {isObsidianFeed ? (
        <main className="relative z-10 flex-1 w-full">
          <ForYouLuxuryShowroomsPage
            activeSubTab={feedTab}
            showAllCategories={showAllCategories}
            onToggleShowAllCategories={() => setShowAllCategories((prev) => !prev)}
            appShowrooms={hubState.showrooms}
            savedShowroomIds={savedFollowingIds}
            onOpenLive3D={(productId) => {
              if (onOpenShowroomProduct) {
                onOpenShowroomProduct(productId);
              } else if (onOpenReferenceShowroom) {
                onOpenReferenceShowroom();
              } else {
                showToast('Opening 3D Showroom');
              }
            }}
            onSaveToFollowing={handleSaveForYouToFollowing}
            onOpenChat={onOpenChat}
            onOpenReferenceShowroom={onOpenReferenceShowroom}
            activeShowroomId={activeShowroomId}
            onSelectPublicShowroom={onSelectPublicShowroom}
            onOpenPublicSeller={onOpenPublicSeller}
          />
        </main>
      ) : (
        <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24 space-y-6">
        {/* 1. Account Sync & Create Showroom Hero Panel */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0c183b] via-[#09122d] to-[#060c20] border border-white/[0.1] p-5 sm:p-6 shadow-[0_20px_50px_-24px_rgba(15,23,66,0.9)]">
          {activeAccount ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={activeAccount.avatar}
                  alt={activeAccount.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-sky-400/60 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-base sm:text-lg font-bold text-white truncate font-['Outfit']">
                      {activeAccount.name}
                    </h2>
                    <BadgeCheck className="w-4 h-4 text-sky-400 shrink-0" />
                  </div>
                  <div className="text-xs text-slate-300/80 flex items-center gap-1.5 flex-wrap">
                    <span className="truncate">{activeAccount.email}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-300 font-medium">Synced to 3D Showroom</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleTriggerCreateShowroom}
                  className="flex-1 sm:flex-initial min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(37,99,235,0.35)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Showroom</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAuthModalState({ open: true, mode: 'switch' })}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs sm:text-sm font-semibold text-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-sky-300" />
                  <span>Switch Account</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2 max-w-xl">
                <div className="text-xs font-medium text-sky-300/90 flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Private Seller Inspection Vault · 24-Hour Access Control</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-['Outfit'] text-balance">
                  Continue as {marketplaceUser.fullName} to 3D Showroom
                </h2>
                <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed">
                  Expand your business inspection beyond limits — sync your Marketplace profile to host private 3D showrooms, issue 10-minute access codes, and inspect verified listings.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleQuickContinueMarketplace}
                  className="min-h-[48px] px-4 py-2 rounded-2xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white flex items-center justify-center gap-2.5 shadow-[0_10px_28px_rgba(37,99,235,0.4)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <img
                    src={marketplaceUser.avatar}
                    alt={marketplaceUser.fullName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover ring-1 ring-white/70 shrink-0"
                  />
                  <span>Continue as {marketplaceUser.fullName.split(' ')[0]}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setAuthModalState({ open: true, mode: 'login' })}
                  className="min-h-[48px] px-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs sm:text-sm font-semibold text-slate-100 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserCheck className="w-4 h-4 text-sky-300 shrink-0" />
                  <span>Sign in / Create Showroom</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 2. Primary Showroom Control Actions (Add Link + 10-Min Showroom Code) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => {
              setLinkError('');
              setIsAddLinkOpen(true);
            }}
            className="group text-left p-4 sm:p-5 rounded-2xl bg-[#0a1433]/90 hover:bg-[#0e1b45] border border-white/[0.1] hover:border-sky-400/40 transition-all cursor-pointer flex items-center justify-between gap-4 active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#162a66] border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0 group-hover:scale-105 transition-transform">
                <Plus className="w-5 h-5 stroke-[2.4]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-[15px] font-bold text-white">
                  Add Showroom Link
                </div>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                  Paste a seller&apos;s private link for 24-hour 3D inspection access.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-300 shrink-0 transition-colors" />
          </button>

          <button
            type="button"
            onClick={() => {
              setCodeError('');
              setCodeModalTab('enter');
              setIsCodeModalOpen(true);
            }}
            className="group text-left p-4 sm:p-5 rounded-2xl bg-[#0a1433]/90 hover:bg-[#0e1b45] border border-white/[0.1] hover:border-sky-400/40 transition-all cursor-pointer flex items-center justify-between gap-4 active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#162a66] border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0 group-hover:scale-105 transition-transform">
                <KeyRound className="w-5 h-5 stroke-[2.1]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-[15px] font-bold text-white">
                  Showroom Code
                </div>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                  Enter or generate a 10-minute code to activate an existing showroom.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-300 shrink-0 transition-colors" />
          </button>
        </section>

        {/* Live 10-Min Generated Code Strip (only appears if user has active generated codes) */}
        {validGeneratedCodes.length > 0 && (
          <section className="rounded-2xl bg-[#091330] border border-sky-400/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Timer className="w-5 h-5 text-sky-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs text-slate-300">
                  Latest 10-Minute Showroom Code ·{' '}
                  <span className="font-mono font-bold text-sky-300 tabular-nums">
                    {formatCountdownMS(validGeneratedCodes[0].expiresAt - now)} left
                  </span>
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {validGeneratedCodes[0].code} — {validGeneratedCodes[0].showroomTitle}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleCopyText(validGeneratedCodes[0].code, 'strip-code')
                }
                className="min-h-[40px] px-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              >
                {copiedKey === 'strip-code' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-sky-300" />
                )}
                <span>Copy</span>
              </button>
              <button
                type="button"
                onClick={() => activateByCode(validGeneratedCodes[0].code)}
                className="min-h-[40px] px-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs font-bold text-slate-950 cursor-pointer whitespace-nowrap"
              >
                Activate Now
              </button>
            </div>
          </section>
        )}

        {/* 3. Active & Expired Private Showrooms Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
            <div>
              <h3 className="text-lg font-bold text-white font-['Outfit']">
                Your Private Showrooms
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Seller-shared 3D showrooms stay active for 24 hours before expiring.
              </p>
            </div>

            {/* Segmented Tab Control: Active | Expired */}
            <div
              role="tablist"
              aria-label="Showroom status filter"
              className="grid grid-cols-2 sm:inline-flex gap-1 p-1 rounded-xl bg-[#09122b] border border-white/[0.09]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={vaultTab === 'active'}
                onClick={() => setVaultTab('active')}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  vaultTab === 'active'
                    ? 'bg-gradient-to-r from-[#264296] to-[#1e40af] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Active</span>
                <span className="tabular-nums text-[11px] opacity-85">
                  ({activeShowrooms.length})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={vaultTab === 'expired'}
                onClick={() => setVaultTab('expired')}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  vaultTab === 'expired'
                    ? 'bg-gradient-to-r from-[#264296] to-[#1e40af] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Expired</span>
                <span className="tabular-nums text-[11px] opacity-85">
                  ({expiredShowrooms.length})
                </span>
              </button>
            </div>
          </div>

          {/* TAB 1: ACTIVE SHOWROOMS (BLANK BY DEFAULT) */}
          {vaultTab === 'active' && (
            <div>
              {activeShowrooms.length === 0 ? (
                <div className="rounded-3xl bg-gradient-to-b from-[#09122c]/95 to-[#060c1f]/95 border border-white/[0.09] px-6 py-12 sm:py-14 text-center flex flex-col items-center">
                  {/* Minimal Architectural 3D Wireframe Cube Emblem */}
                  <div className="w-16 h-16 rounded-2xl bg-[#0f1d47] border border-sky-400/25 flex items-center justify-center mb-5 shadow-[0_14px_34px_rgba(37,99,235,0.22)]">
                    <svg
                      viewBox="0 0 48 48"
                      className="w-9 h-9 text-sky-300"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M24 6L40 15V33L24 42L8 33V15L24 6Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M24 24L40 15M24 24L8 15M24 24V42"
                        stroke="currentColor"
                        strokeOpacity="0.6"
                        strokeWidth="1.6"
                      />
                      <circle cx="24" cy="24" r="3" fill="#38bdf8" />
                    </svg>
                  </div>

                  <h4 className="text-lg sm:text-xl font-bold text-white font-['Outfit'] text-balance">
                    Showrooms are private
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300/80 max-w-md mt-2 leading-relaxed">
                    When a seller shares a private 3D showroom link or 10-minute access code with you, you will be able to access and inspect it from here for 24 hours.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setLinkError('');
                        setIsAddLinkOpen(true);
                      }}
                      className="min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] text-xs sm:text-sm font-bold text-white flex items-center gap-2 shadow-[0_10px_26px_rgba(37,99,235,0.38)] transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.4]" />
                      <span>Add Showroom Link</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCodeError('');
                        setCodeModalTab('enter');
                        setIsCodeModalOpen(true);
                      }}
                      className="min-h-[46px] px-5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/12 text-xs sm:text-sm font-semibold text-slate-100 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4 text-sky-300" />
                      <span>Enter 10-Min Code</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeShowrooms.map((item) => (
                    <ShowroomLinkCard
                      key={item.id}
                      item={item}
                      now={now}
                      copied={copiedKey === item.id}
                      onInspect={(sr) => {
                        if (onOpenShowroomProduct) {
                          onOpenShowroomProduct(sr.linkedProductId || 'dell-gen10');
                        } else if (onOpenReferenceShowroom) {
                          onOpenReferenceShowroom();
                        } else {
                          showToast(`Opening 3D view for ${sr.title}`);
                        }
                      }}
                      onCopyLink={(sr) => handleCopyText(sr.shareUrl, sr.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EXPIRED SHOWROOMS (CONTAINS DUMMY SHOWROOM BY DEFAULT) */}
          {vaultTab === 'expired' && (
            <div className="space-y-5">
              {expiredShowrooms.length === 0 ? (
                <div className="rounded-3xl bg-[#09122c]/80 border border-white/[0.08] px-6 py-10 text-center">
                  <p className="text-sm text-slate-300 font-medium">
                    No expired showrooms yet.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {expiredShowrooms.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedExpiredItem(item)}
                      className="group text-left rounded-2xl bg-[#0a1021]/90 hover:bg-[#0e162e] border border-white/[0.08] hover:border-white/20 overflow-hidden transition-all cursor-pointer flex flex-col"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover grayscale opacity-55 group-hover:opacity-70 transition-opacity"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080d1c] via-[#080d1c]/45 to-transparent" />

                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="px-3.5 py-2 rounded-xl bg-[#050814]/85 border border-white/15 backdrop-blur-md flex items-center gap-2 text-xs font-semibold text-slate-200">
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Expired · Tap Seller to Renew</span>
                          </div>
                        </div>

                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{item.category}</span>
                          <span className="tabular-nums">24h window ended</span>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 space-y-2.5 flex-1 flex flex-col justify-between opacity-80 group-hover:opacity-100 transition-opacity">
                        <div>
                          <h4 className="text-base font-bold text-slate-200 leading-snug font-['Outfit']">
                            {item.title}
                          </h4>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                            {item.subtitle}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0 text-slate-300">
                            <img
                              src={item.seller.avatar}
                              alt={item.seller.name}
                              referrerPolicy="no-referrer"
                              className="w-6 h-6 rounded-full object-cover grayscale shrink-0"
                            />
                            <span className="font-semibold truncate">
                              {item.seller.name}
                            </span>
                          </div>
                          <span className="text-sky-300 font-semibold flex items-center gap-1 shrink-0">
                            <span>Renew</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Explicit Renewal Notice Beneath Expired Showrooms */}
              <div className="rounded-2xl bg-[#081026] border border-white/[0.08] px-4 py-3.5 flex items-start gap-3 text-xs text-slate-300/85">
                <MessageCircle className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  You can renew expired showrooms by contacting the seller directly for a new private inspection link or 10-minute access code.
                </p>
              </div>
            </div>
          )}
        </section>
      </main>
      )}

      {/* ================================================================== */}
      {/* MODAL 1: ADD SHOWROOM LINK (+)                                     */}
      {/* ================================================================== */}
      {isAddLinkOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#02040c]/80 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add Showroom Link"
        >
          <div
            className="absolute inset-0"
            onClick={() => setIsAddLinkOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-gradient-to-b from-[#0b1535] to-[#060b1d] border border-white/12 p-6 text-white shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#152861] border border-sky-400/30 flex items-center justify-center text-sky-300">
                  <Link2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-['Outfit']">
                    Add Private Showroom Link
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Paste a seller&apos;s shared beho 3D URL
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddLinkOpen(false)}
                aria-label="Close modal"
                className="min-h-[40px] min-w-[40px] -mr-2 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitLink} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Showroom Link
                </label>
                <input
                  type="text"
                  value={linkInput}
                  onChange={(e) => {
                    setLinkInput(e.target.value);
                    setLinkError('');
                  }}
                  placeholder="https://beho.app/3d/mercedes-c300-amg"
                  autoFocus
                  className="w-full h-12 px-4 rounded-xl bg-white/[0.06] border border-white/14 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                />
                {linkError && (
                  <p className="text-xs text-rose-300">{linkError}</p>
                )}
              </div>

              {/* Quick Sample Links for Easy Testing */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 block">
                  Quick-fill a seller link to test:
                </span>
                <div className="flex flex-wrap gap-2">
                  {SHOWROOM_TEMPLATES.slice(0, 3).map((tpl) => (
                    <button
                      key={tpl.slug}
                      type="button"
                      onClick={() => {
                        setLinkInput(`https://beho.app/3d/${tpl.slug}`);
                        setLinkError('');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 text-[11px] font-medium text-sky-200 transition-colors cursor-pointer"
                    >
                      {tpl.title.split('·')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white shadow-[0_10px_28px_rgba(37,99,235,0.4)] transition-all cursor-pointer"
              >
                Link &amp; Activate Showroom
              </button>
            </form>

            {/* Explicit 24-Hour Access Notice Beneath the Popup Form */}
            <div className="pt-3 border-t border-white/[0.08] flex items-start gap-2.5 text-xs text-slate-300/85">
              <Clock className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Showrooms added will allow 24-hour private inspection access and automatically disappear into the Expired tab once the 24-hour countdown finishes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL 2: ADD / GENERATE 10-MINUTE SHOWROOM CODE                    */}
      {/* ================================================================== */}
      {isCodeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#02040c]/80 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Showroom Access Code"
        >
          <div
            className="absolute inset-0"
            onClick={() => setIsCodeModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-gradient-to-b from-[#0b1535] to-[#060b1d] border border-white/12 p-6 text-white shadow-2xl space-y-5 max-h-[90dvh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#152861] border border-sky-400/30 flex items-center justify-center text-sky-300">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-['Outfit']">
                    10-Minute Showroom Code
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Log into or generate temporary showroom access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCodeModalOpen(false)}
                aria-label="Close code modal"
                className="min-h-[40px] min-w-[40px] -mr-2 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Tabs: Enter Code | Generate Code */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setCodeModalTab('enter');
                  setCodeError('');
                }}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  codeModalTab === 'enter'
                    ? 'bg-[#1a2f6e] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Enter Code
              </button>
              <button
                type="button"
                onClick={() => {
                  setCodeModalTab('generate');
                  setCodeError('');
                }}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  codeModalTab === 'generate'
                    ? 'bg-[#1a2f6e] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Generate Code
              </button>
            </div>

            {codeModalTab === 'enter' ? (
              <form onSubmit={handleSubmitCodeForm} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Showroom Access Code
                  </label>
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(e.target.value.toUpperCase());
                      setCodeError('');
                    }}
                    placeholder="e.g. RUK-C300 or RK-7X92M4"
                    autoFocus
                    className="w-full h-12 px-4 rounded-xl bg-white/[0.06] border border-white/14 font-mono text-sm tracking-widest uppercase text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  {codeError && (
                    <p className="text-xs text-rose-300">{codeError}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span>Sample seller codes:</span>
                  {SHOWROOM_TEMPLATES.slice(0, 3).map((tpl) => (
                    <button
                      key={tpl.sampleCode}
                      type="button"
                      onClick={() => {
                        setCodeInput(tpl.sampleCode);
                        setCodeError('');
                      }}
                      className="px-2 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] font-mono text-sky-200 cursor-pointer"
                    >
                      {tpl.sampleCode}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white shadow-[0_10px_28px_rgba(37,99,235,0.4)] transition-all cursor-pointer"
                >
                  Unlock Showroom for Inspection
                </button>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Codes must be used within their 10-minute validity window. Once logged in, the showroom stays active in your Active tab for 24 hours.
                </p>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Select Existing Showroom
                  </label>
                  <select
                    value={selectedTemplateSlug}
                    onChange={(e) => setSelectedTemplateSlug(e.target.value)}
                    className="w-full h-12 px-3.5 rounded-xl bg-[#0d183b] border border-white/14 text-sm text-white focus:outline-none focus:border-sky-400"
                  >
                    {SHOWROOM_TEMPLATES.map((tpl) => (
                      <option key={tpl.slug} value={tpl.slug}>
                        {tpl.title}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateCode}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white shadow-[0_10px_28px_rgba(37,99,235,0.4)] transition-all cursor-pointer"
                >
                  Generate 10-Minute Access Code
                </button>

                {hubState.generatedCodes.length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
                    <div className="text-xs font-semibold text-slate-300">
                      Recent Generated Codes
                    </div>
                    {hubState.generatedCodes.slice(0, 3).map((gc) => {
                      const rem = gc.expiresAt - now;
                      const isExpiredCode = rem <= 0;
                      return (
                        <div
                          key={`${gc.code}-${gc.createdAt}`}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                            isExpiredCode
                              ? 'bg-white/[0.02] border-white/[0.06] opacity-55'
                              : 'bg-[#0f1d47] border-sky-400/30'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-bold tracking-wider text-white">
                                {gc.code}
                              </span>
                              <span
                                className={`text-[11px] font-mono tabular-nums ${
                                  isExpiredCode ? 'text-rose-300' : 'text-sky-300'
                                }`}
                              >
                                {isExpiredCode ? 'Expired' : formatCountdownMS(rem)}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">
                              {gc.showroomTitle}
                            </div>
                          </div>

                          {!isExpiredCode && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopyText(gc.code, gc.code)}
                                className="min-h-[36px] min-w-[36px] rounded-lg bg-white/[0.08] hover:bg-white/[0.15] flex items-center justify-center text-white cursor-pointer"
                                title="Copy code"
                              >
                                {copiedKey === gc.code ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => activateByCode(gc.code)}
                                className="min-h-[36px] px-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-[11px] font-bold text-slate-950 cursor-pointer"
                              >
                                Use
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Each generated code stays valid for exactly 10 minutes so buyers can log into an existing showroom and make it active for 24-hour inspection.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL 3: EXPIRED SHOWROOM — SELLER DETAILS & WHATSAPP RENEWAL      */}
      {/* ================================================================== */}
      {selectedExpiredItem && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#02040c]/82 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Seller Renewal Contact"
        >
          <div
            className="absolute inset-0"
            onClick={() => setSelectedExpiredItem(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-gradient-to-b from-[#0b1535] to-[#060b1d] border border-white/12 p-6 text-white shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-400">
                  Expired Showroom · Seller Renewal
                </div>
                <h3 className="text-lg font-bold text-white font-['Outfit'] mt-0.5">
                  {selectedExpiredItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExpiredItem(null)}
                aria-label="Close seller renewal modal"
                className="min-h-[40px] min-w-[40px] -mr-2 -mt-1 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Seller Identity Card */}
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={selectedExpiredItem.seller.avatar}
                  alt={selectedExpiredItem.seller.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-sky-400/50 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white truncate">
                      {selectedExpiredItem.seller.name}
                    </span>
                    {selectedExpiredItem.seller.verified && (
                      <BadgeCheck className="w-4 h-4 text-sky-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-slate-300/80 flex items-center gap-1.5 mt-0.5">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                    <span className="font-semibold text-white tabular-nums">
                      {selectedExpiredItem.seller.rating.toFixed(1)}
                    </span>
                    <span>({selectedExpiredItem.seller.reviewCount})</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedExpiredItem.seller.yearsOnRukora} yrs on Rukora</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-2.5 border-t border-white/[0.08] text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>{selectedExpiredItem.seller.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span className="tabular-nums">{selectedExpiredItem.seller.phone}</span>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Renewal Link & Secondary Contact */}
            <div className="space-y-2.5">
              <a
                href={buildWhatsAppRenewalUrl(selectedExpiredItem)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 px-4 rounded-xl bg-[#16a34a] hover:bg-[#15803d] active:scale-[0.99] text-sm font-bold text-white flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(22,163,74,0.35)] transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Request Renewal on WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-85" />
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      selectedExpiredItem.seller.phone,
                      'seller-wa-phone'
                    )
                  }
                  className="min-h-[44px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'seller-wa-phone' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-sky-300" />
                  )}
                  <span>Copy Number</span>
                </button>

                {onOpenChat ? (
                  <button
                    type="button"
                    onClick={() => {
                      const sellerName = selectedExpiredItem.seller.name;
                      setSelectedExpiredItem(null);
                      onOpenChat(sellerName);
                    }}
                    className="min-h-[44px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-sky-300" />
                    <span>beho Chat</span>
                  </button>
                ) : (
                  <a
                    href={`tel:${selectedExpiredItem.seller.phone.replace(/\s+/g, '')}`}
                    className="min-h-[44px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-sky-300" />
                    <span>Call Seller</span>
                  </a>
                )}
              </div>
            </div>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Contact the seller to receive a fresh 24-hour showroom link or 10-minute access code.
            </p>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL 4: CREATE PRIVATE 3D SHOWROOM (SIGNED-IN SELLERS)            */}
      {/* ================================================================== */}
      {isCreateShowroomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#02040c]/82 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create Private 3D Showroom"
        >
          <div
            className="absolute inset-0"
            onClick={() => setIsCreateShowroomOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-gradient-to-b from-[#0b1535] to-[#060b1d] border border-white/12 p-6 text-white shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#152861] border border-sky-400/30 flex items-center justify-center text-sky-300">
                  <Box className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-['Outfit']">
                    Create Private 3D Showroom
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Host a 24-hour link &amp; 10-minute code for your buyers
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateShowroomOpen(false)}
                aria-label="Close create showroom modal"
                className="min-h-[40px] min-w-[40px] -mr-2 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createdBanner ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#0e1d4a] border border-sky-400/35 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Private 3D Showroom Ready</span>
                  </div>
                  <div className="text-sm font-bold text-white">
                    {createdBanner.title}
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#060d24] border border-white/10 flex items-center justify-between gap-2">
                      <span className="truncate text-sky-200 font-mono">
                        {createdBanner.shareUrl}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(createdBanner.shareUrl, 'created-url')
                        }
                        className="text-sky-300 hover:text-white shrink-0 px-2 py-1 cursor-pointer"
                      >
                        {copiedKey === 'created-url' ? 'Copied' : 'Copy'}
                      </button>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#060d24] border border-white/10 flex items-center justify-between gap-2">
                      <span className="text-white font-mono font-bold tracking-wider">
                        Code: {createdBanner.code}
                      </span>
                      <span className="text-sky-300 font-mono tabular-nums">
                        {formatCountdownMS(createdBanner.expiresAt - now)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const codeToUse = createdBanner.code;
                      setIsCreateShowroomOpen(false);
                      activateByCode(codeToUse);
                    }}
                    className="flex-1 h-12 rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#2563eb] text-sm font-bold text-white cursor-pointer"
                  >
                    Open in Active Tab
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreateShowroomOpen(false)}
                    className="h-12 px-4 rounded-xl bg-white/[0.06] text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreatePrivateShowroom} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Product or Asset Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newShowroomTitle}
                    onChange={(e) => setNewShowroomTitle(e.target.value)}
                    placeholder="e.g. 2023 Land Cruiser Prado TX-L"
                    className="w-full h-12 px-4 rounded-xl bg-white/[0.06] border border-white/14 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300 block">
                      Sector
                    </label>
                    <select
                      value={newShowroomCategory}
                      onChange={(e) => setNewShowroomCategory(e.target.value)}
                      className="w-full h-12 px-3 rounded-xl bg-[#0d183b] border border-white/14 text-xs text-white focus:outline-none focus:border-sky-400"
                    >
                      <option value="Luxury Automotive">Automotive</option>
                      <option value="Flagship Electronics">Electronics</option>
                      <option value="Luxury Real Estate">Real Estate</option>
                      <option value="Home & Living">Home &amp; Living</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300 block">
                      Price (UGX)
                    </label>
                    <input
                      type="text"
                      value={newShowroomPrice}
                      onChange={(e) => setNewShowroomPrice(e.target.value)}
                      placeholder="UGX 185,000,000"
                      className="w-full h-12 px-3.5 rounded-xl bg-white/[0.06] border border-white/14 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white shadow-[0_10px_28px_rgba(37,99,235,0.4)] transition-all cursor-pointer"
                >
                  Create Showroom &amp; Generate 10-Min Code
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL 5: TIKTOK-STYLE AUTH & SWITCH ACCOUNT MODAL                  */}
      {/* ================================================================== */}
      <ShowroomAuthModal
        isOpen={authModalState.open}
        initialMode={authModalState.mode}
        marketplaceUser={marketplaceUser}
        accounts={hubState.accounts}
        activeAccount={activeAccount}
        onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
        onSelectAccount={handleSelectAccount}
        onSignOut={handleSignOut}
      />
    </div>
  );
};
