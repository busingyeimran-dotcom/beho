import React, { useEffect, useMemo, useRef, useState } from 'react';
import { behoServerFetch } from '../../components/BehoBrand';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCheck,
  ChevronRight,
  Copy,
  ImagePlus,
  MessageCircle,
  Mic,
  MicOff,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { getVehicleById, VEHICLES } from '../data/automotiveData';
import {
  getSectorProductDetailById,
  resolveAutomotiveVehicleId,
} from '../data/productDetailCatalog';
import { getUserListingById, getWhatsAppHref, normalizeUgandaPhone } from '../data/userListingsStore';

export interface MessengerMessage {
  id: string;
  sender: 'user' | 'seller';
  text: string;
  timestamp: string;
  imageUrl?: string;
  offerAmount?: string;
  status?: 'sent' | 'read';
}

export interface MessengerThread {
  id: string;
  productId: string;
  productTitle: string;
  productPrice: string;
  productImage: string;
  department: string;
  sellerName: string;
  sellerPhone: string;
  sellerWhatsapp: string;
  sellerLocation: string;
  sellerVerified: boolean;
  responseTime: string;
  unreadCount: number;
  lastUpdated: string;
  hasOffer?: boolean;
  messages: MessengerMessage[];
}

interface LuxuryMessengerPageProps {
  initialVehicleId?: string;
  initialSellerId?: string;
  onBack: () => void;
  onNavigateVehicle: (itemId: string) => void;
  onAddToCart: (item: any) => void;
  onThreadViewChange?: (inActiveChat: boolean) => void;
}

function buildProductContext(rawId?: string, fallbackSellerName?: string) {
  if (rawId) {
    const userItem = getUserListingById(rawId);
    if (userItem) {
      return {
        productId: userItem.id,
        productTitle: userItem.title,
        productPrice: userItem.price,
        productImage: userItem.images[0] || '/assets/home_v2/prod_centered_sofa.jpg',
        department: userItem.department,
        sellerName: userItem.sellerName,
        sellerPhone: normalizeUgandaPhone(userItem.sellerPhone),
        sellerWhatsapp: normalizeUgandaPhone(userItem.sellerWhatsapp || userItem.sellerPhone),
        sellerLocation: userItem.location,
        sellerVerified: true,
        responseTime: 'Typically replies in 5 mins',
      };
    }

    const resolvedVehicleId = resolveAutomotiveVehicleId(rawId);
    if (resolvedVehicleId) {
      const veh = getVehicleById(resolvedVehicleId);
      if (veh) {
        return {
          productId: veh.id,
          productTitle: veh.title,
          productPrice: veh.price,
          productImage: veh.image,
          department: 'Automotive',
          sellerName: veh.seller.name,
          sellerPhone: normalizeUgandaPhone(veh.seller.phone),
          sellerWhatsapp: normalizeUgandaPhone(veh.seller.phone),
          sellerLocation: veh.seller.location,
          sellerVerified: veh.seller.verified,
          responseTime: veh.seller.responseTime,
        };
      }
    }

    const sectorProduct = getSectorProductDetailById(rawId);
    if (sectorProduct) {
      return {
        productId: sectorProduct.id,
        productTitle: sectorProduct.title,
        productPrice: sectorProduct.price,
        productImage: sectorProduct.image,
        department: sectorProduct.sector,
        sellerName: sectorProduct.seller.name,
        sellerPhone: normalizeUgandaPhone(sectorProduct.seller.phone),
        sellerWhatsapp: normalizeUgandaPhone(sectorProduct.seller.phone),
        sellerLocation: sectorProduct.seller.location,
        sellerVerified: sectorProduct.seller.verified,
        responseTime: sectorProduct.seller.responseTime,
      };
    }
  }

  const fallbackVeh = VEHICLES[0];
  return {
    productId: fallbackVeh.id,
    productTitle: fallbackVeh.title,
    productPrice: fallbackVeh.price,
    productImage: fallbackVeh.image,
    department: 'Automotive',
    sellerName: fallbackSellerName || fallbackVeh.seller.name,
    sellerPhone: normalizeUgandaPhone(fallbackVeh.seller.phone),
    sellerWhatsapp: normalizeUgandaPhone(fallbackVeh.seller.phone),
    sellerLocation: fallbackVeh.seller.location,
    sellerVerified: true,
    responseTime: fallbackVeh.seller.responseTime,
  };
}

function createDefaultThreads(): MessengerThread[] {
  const veh1 = VEHICLES[0];
  const s24 = getSectorProductDetailById('prod-2');
  const villa = getSectorProductDetailById('prop-1');
  const sofa = getSectorProductDetailById('prod-1');
  const suit = getSectorProductDetailById('fash-1');

  const threads: MessengerThread[] = [
    {
      id: `thread-${veh1.id}`,
      productId: veh1.id,
      productTitle: veh1.title,
      productPrice: veh1.price,
      productImage: veh1.image,
      department: 'Automotive',
      sellerName: veh1.seller.name,
      sellerPhone: normalizeUgandaPhone(veh1.seller.phone),
      sellerWhatsapp: normalizeUgandaPhone(veh1.seller.phone),
      sellerLocation: veh1.seller.location,
      sellerVerified: true,
      responseTime: veh1.seller.responseTime,
      unreadCount: 1,
      lastUpdated: '10:18 AM',
      hasOffer: true,
      messages: [
        {
          id: 't1-m1',
          sender: 'seller',
          text: `Hello! The ${veh1.title} is available at our ${veh1.seller.location} showroom with full URA clearance and Stanbic Escrow protection. Would you like to book a viewing or discuss cash terms?`,
          timestamp: '10:18 AM',
        },
      ],
    },
  ];

  if (s24) {
    threads.push({
      id: `thread-${s24.id}`,
      productId: s24.id,
      productTitle: s24.title,
      productPrice: s24.price,
      productImage: s24.image,
      department: s24.sector,
      sellerName: s24.seller.name,
      sellerPhone: normalizeUgandaPhone(s24.seller.phone),
      sellerWhatsapp: normalizeUgandaPhone(s24.seller.phone),
      sellerLocation: s24.seller.location,
      sellerVerified: true,
      responseTime: s24.seller.responseTime,
      unreadCount: 2,
      lastUpdated: '09:42 AM',
      messages: [
        {
          id: 't2-m1',
          sender: 'user',
          text: 'Hello, does this come factory sealed with Uganda warranty?',
          timestamp: '09:38 AM',
          status: 'read',
        },
        {
          id: 't2-m2',
          sender: 'seller',
          text: `Yes! Brand new factory sealed with official warranty and same-day Kampala delivery from ${s24.seller.location}.`,
          timestamp: '09:42 AM',
        },
      ],
    });
  }

  if (villa) {
    threads.push({
      id: `thread-${villa.id}`,
      productId: villa.id,
      productTitle: villa.title,
      productPrice: villa.price,
      productImage: villa.image,
      department: villa.sector,
      sellerName: villa.seller.name,
      sellerPhone: normalizeUgandaPhone(villa.seller.phone),
      sellerWhatsapp: normalizeUgandaPhone(villa.seller.phone),
      sellerLocation: villa.seller.location,
      sellerVerified: true,
      responseTime: villa.seller.responseTime,
      unreadCount: 0,
      lastUpdated: 'Yesterday',
      hasOffer: true,
      messages: [
        {
          id: 't3-m1',
          sender: 'seller',
          text: `Private viewing slots for ${villa.title} are open this week. Ready land title and full architectural dossier available on site.`,
          timestamp: 'Yesterday',
        },
      ],
    });
  }

  if (sofa) {
    threads.push({
      id: `thread-${sofa.id}`,
      productId: sofa.id,
      productTitle: sofa.title,
      productPrice: sofa.price,
      productImage: sofa.image,
      department: sofa.sector,
      sellerName: sofa.seller.name,
      sellerPhone: normalizeUgandaPhone(sofa.seller.phone),
      sellerWhatsapp: normalizeUgandaPhone(sofa.seller.phone),
      sellerLocation: sofa.seller.location,
      sellerVerified: true,
      responseTime: sofa.seller.responseTime,
      unreadCount: 0,
      lastUpdated: 'Yesterday',
      messages: [
        {
          id: 't4-m1',
          sender: 'seller',
          text: `Hi there! We have ${sofa.title} in warm ivory linen and charcoal grey ready for white-glove assembly in Kampala.`,
          timestamp: 'Yesterday',
        },
      ],
    });
  }

  if (suit) {
    threads.push({
      id: `thread-${suit.id}`,
      productId: suit.id,
      productTitle: suit.title,
      productPrice: suit.price,
      productImage: suit.image,
      department: suit.sector,
      sellerName: suit.seller.name,
      sellerPhone: normalizeUgandaPhone(suit.seller.phone),
      sellerWhatsapp: normalizeUgandaPhone(suit.seller.phone),
      sellerLocation: suit.seller.location,
      sellerVerified: true,
      responseTime: suit.seller.responseTime,
      unreadCount: 0,
      lastUpdated: 'Mon',
      messages: [
        {
          id: 't5-m1',
          sender: 'seller',
          text: `Complimentary tailoring adjustments are included when you order ${suit.title}. Let us know your preferred size.`,
          timestamp: 'Mon',
        },
      ],
    });
  }

  return threads;
}

const QUICK_REPLIES = [
  'Is this still available?',
  'What is your best cash price?',
  'Can I inspect it today?',
  'Do you deliver within Kampala?',
];

export const LuxuryMessengerPage: React.FC<LuxuryMessengerPageProps> = ({
  initialVehicleId,
  initialSellerId,
  onBack,
  onNavigateVehicle,
  onAddToCart,
  onThreadViewChange,
}) => {
  const launchedFromProduct = Boolean(initialVehicleId);

  const [threads, setThreads] = useState<MessengerThread[]>(() => {
    const base = createDefaultThreads();
    if (!initialVehicleId) return base;

    const existing = base.find(
      (t) =>
        t.productId === initialVehicleId ||
        t.productId === initialVehicleId.replace(/^mkt-/, '')
    );
    if (existing) {
      return [
        { ...existing, unreadCount: 0 },
        ...base.filter((t) => t.id !== existing.id),
      ];
    }

    const ctx = buildProductContext(initialVehicleId, initialSellerId);
    const created: MessengerThread = {
      id: `thread-${ctx.productId}`,
      ...ctx,
      unreadCount: 0,
      lastUpdated: 'Just now',
      messages: [
        {
          id: `welcome-${Date.now()}`,
          sender: 'seller',
          text: `Hello! Thanks for reaching out about ${ctx.productTitle} (${ctx.productPrice}). I'm ${ctx.sellerName} in ${ctx.sellerLocation}. How can I help you today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };
    return [created, ...base];
  });

  // Mobile Android view state: 'inbox' when opened from bottom nav, 'chat' when opened from a product card
  const [activeThreadId, setActiveThreadId] = useState<string>(() => {
    if (initialVehicleId) {
      const cleaned = initialVehicleId.replace(/^mkt-/, '');
      return `thread-${cleaned}`;
    }
    return threads[0]?.id || '';
  });
  const [mobileScreen, setMobileScreen] = useState<'inbox' | 'chat'>(
    launchedFromProduct ? 'chat' : 'inbox'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [inboxFilter, setInboxFilter] = useState<'all' | 'unread' | 'offers'>('all');

  // Active Chat Composer State
  const [inputText, setInputText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);

  // Clean Native Sheets inside Chat
  const [isContactSheetOpen, setIsContactSheetOpen] = useState(false);
  const [isOfferSheetOpen, setIsOfferSheetOpen] = useState(false);
  const [offerDraft, setOfferDraft] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || threads[0],
    [threads, activeThreadId]
  );

  // Notify parent whether mobile is currently inside an active chat (so bottom tab bar hides neatly while typing)
  useEffect(() => {
    onThreadViewChange?.(mobileScreen === 'chat');
    return () => {
      onThreadViewChange?.(false);
    };
  }, [mobileScreen, onThreadViewChange]);

  // Sync if user navigates to messenger with a new product ID while mounted
  useEffect(() => {
    if (!initialVehicleId) return;
    const cleaned = initialVehicleId.replace(/^mkt-/, '');
    const targetId = `thread-${cleaned}`;

    setThreads((prev) => {
      const exists = prev.find((t) => t.id === targetId || t.productId === cleaned);
      if (exists) {
        return prev.map((t) => (t.id === exists.id ? { ...t, unreadCount: 0 } : t));
      }
      const ctx = buildProductContext(initialVehicleId, initialSellerId);
      const created: MessengerThread = {
        id: `thread-${ctx.productId}`,
        ...ctx,
        unreadCount: 0,
        lastUpdated: 'Just now',
        messages: [
          {
            id: `welcome-${Date.now()}`,
            sender: 'seller',
            text: `Hello! Thanks for reaching out about ${ctx.productTitle} (${ctx.productPrice}). I'm ${ctx.sellerName} in ${ctx.sellerLocation}. How can I help you today?`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      };
      return [created, ...prev];
    });
    setActiveThreadId(targetId);
    setMobileScreen('chat');
  }, [initialVehicleId, initialSellerId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, isSendingReply, mobileScreen]);

  const totalUnread = useMemo(
    () => threads.reduce((sum, t) => sum + t.unreadCount, 0),
    [threads]
  );

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (inboxFilter === 'unread' && t.unreadCount === 0) return false;
      if (inboxFilter === 'offers' && !t.hasOffer) return false;
      if (!q) return true;
      return (
        t.productTitle.toLowerCase().includes(q) ||
        t.sellerName.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q)
      );
    });
  }, [threads, searchQuery, inboxFilter]);

  const handleOpenThread = (thread: MessengerThread) => {
    setActiveThreadId(thread.id);
    setMobileScreen('chat');
    setThreads((prev) =>
      prev.map((t) => (t.id === thread.id ? { ...t, unreadCount: 0 } : t))
    );
  };

  const handleBackFromChat = () => {
    if (launchedFromProduct && mobileScreen === 'chat') {
      // Allow jumping cleanly to inbox on mobile back if user wants, or back to product
      setMobileScreen('inbox');
      return;
    }
    setMobileScreen('inbox');
  };

  const handleSendMessage = async (
    overrideText?: string,
    attachedImage?: string,
    offerAmount?: string
  ) => {
    if (!activeThread) return;
    const text = (overrideText ?? inputText).trim();
    if (!text && !attachedImage) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: MessengerMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: text || 'Sent a photo',
      imageUrl: attachedImage,
      offerAmount,
      timestamp: nowLabel,
      status: 'sent',
    };

    const currentThreadId = activeThread.id;
    const historyForApi = [...activeThread.messages, userMsg];

    setThreads((prev) =>
      prev.map((t) =>
        t.id === currentThreadId
          ? {
              ...t,
              lastUpdated: nowLabel,
              hasOffer: Boolean(t.hasOffer || offerAmount),
              messages: [...t.messages, userMsg],
            }
          : t
      )
    );
    setInputText('');
    setIsSendingReply(true);

    try {
      const response = await behoServerFetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi.map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            content: m.text,
          })),
          systemInstruction: `You are ${activeThread.sellerName} in ${activeThread.sellerLocation}, replying warmly and concisely like a real verified seller on beho Marketplace Uganda. The buyer is messaging about "${activeThread.productTitle}" listed at ${activeThread.productPrice} (${activeThread.department}). Keep replies crisp (2-3 sentences), helpful, and realistic for Uganda (mention Kampala delivery, inspection, or Stanbic Escrow when relevant).`,
        }),
      });
      const data = await response.json();
      const replyText =
        (response.ok && data.reply) ||
        `Thanks for your message about ${activeThread.productTitle}. It is available now at ${activeThread.sellerLocation}. You can also call or WhatsApp us on ${activeThread.sellerPhone}.`;

      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const sellerMsg: MessengerMessage = {
        id: `s-${Date.now() + 1}`,
        sender: 'seller',
        text: replyText,
        timestamp: replyTime,
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === currentThreadId
            ? {
                ...t,
                lastUpdated: replyTime,
                messages: [
                  ...t.messages.map((m) =>
                    m.id === userMsg.id ? { ...m, status: 'read' as const } : m
                  ),
                  sellerMsg,
                ],
              }
            : t
        )
      );
    } catch {
      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const fallbackMsg: MessengerMessage = {
        id: `s-${Date.now() + 1}`,
        sender: 'seller',
        text: `Thank you for messaging about ${activeThread.productTitle}. We've received your inquiry and can arrange viewing or delivery in Kampala. Reach us directly on ${activeThread.sellerPhone} anytime.`,
        timestamp: replyTime,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === currentThreadId
            ? { ...t, lastUpdated: replyTime, messages: [...t.messages, fallbackMsg] }
            : t
        )
      );
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleAttachPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (dataUrl) {
        handleSendMessage(`Sharing a photo regarding ${activeThread?.productTitle || 'this item'}`, dataUrl);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleVoiceToggle = () => {
    if (isVoiceRecording) {
      setIsVoiceRecording(false);
      return;
    }
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setInputText(`Hi, is ${activeThread?.productTitle} still available today?`);
      return;
    }
    setIsVoiceRecording(true);
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) setInputText(transcript);
      setIsVoiceRecording(false);
    };
    recognition.onerror = () => setIsVoiceRecording(false);
    recognition.onend = () => setIsVoiceRecording(false);
    recognition.start();
  };

  const handleCopyText = (label: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = offerDraft.trim();
    if (!cleaned || !activeThread) return;
    const formatted = cleaned.toUpperCase().startsWith('UGX')
      ? cleaned
      : `UGX ${cleaned}`;
    setIsOfferSheetOpen(false);
    setOfferDraft('');
    handleSendMessage(
      `I would like to make an offer of ${formatted} for ${activeThread.productTitle} via Stanbic Escrow.`,
      undefined,
      formatted
    );
  };

  return (
    <div className="fixed inset-0 lg:static lg:h-screen w-full bg-[#f8f6f1] dark:bg-[#070a11] text-stone-900 dark:text-[#f1f3f7] flex flex-col lg:flex-row font-['Plus_Jakarta_Sans',sans-serif] overflow-hidden z-30">
      {/* ===================================================================== */}
      {/* PANEL 1: OVERALL MESSENGER INBOX (Android full-screen OR Desktop left) */}
      {/* ===================================================================== */}
      <aside
        className={`${
          mobileScreen === 'inbox' ? 'flex' : 'hidden lg:flex'
        } flex-col w-full lg:w-[370px] xl:w-[400px] h-full bg-[#fcfaf5] dark:bg-[#090d16] lg:border-r border-stone-200/90 dark:border-white/[0.08] shrink-0 overflow-hidden pb-[62px] lg:pb-0`}
      >
        {/* Top Android Inbox Bar */}
        <header className="h-14 px-3.5 sm:px-4 border-b border-stone-200/90 dark:border-white/[0.08] flex items-center justify-between gap-2 shrink-0 bg-[#fcfaf5]/95 dark:bg-[#090d16]/95 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Marketplace"
              className="min-h-[42px] min-w-[42px] -ml-1 rounded-full hover:bg-stone-200/60 dark:hover:bg-white/10 flex items-center justify-center text-stone-700 dark:text-neutral-200 cursor-pointer active:scale-95 transition-transform shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0 text-left">
              <h1 className="text-lg font-extrabold text-stone-900 dark:text-white font-['Outfit'] leading-tight tracking-tight">
                Messages
              </h1>
              <p className="text-[11px] text-stone-500 dark:text-neutral-400 leading-tight">
                {totalUnread > 0 ? `${totalUnread} unread · ` : ''}
                {threads.length} conversations
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Escrow Chat</span>
          </span>
        </header>

        {/* Search & Filter Row */}
        <div className="px-3.5 pt-3 pb-2.5 space-y-2.5 border-b border-stone-200/70 dark:border-white/[0.06] shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or sellers..."
              className="w-full h-10 pl-10 pr-8 rounded-full bg-white dark:bg-[#121726] border border-stone-200/90 dark:border-white/10 text-xs sm:text-sm text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Interactive Filter Segmented Control */}
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All Chats' },
                { id: 'unread', label: `Unread (${totalUnread})` },
                { id: 'offers', label: 'Active Deals' },
              ] as const
            ).map((tab) => {
              const active = inboxFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInboxFilter(tab.id)}
                  className={`h-8 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-stone-900 dark:bg-amber-400 text-white dark:text-neutral-950 font-bold'
                      : 'bg-white dark:bg-white/[0.05] text-stone-600 dark:text-neutral-300 border border-stone-200/80 dark:border-white/10 hover:border-amber-500/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Native Scroll Conversation List */}
        <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-stone-200/70 dark:divide-white/[0.05]">
          {filteredThreads.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <MessageCircle className="w-10 h-10 mx-auto text-stone-300 dark:text-neutral-700 mb-2" />
              <p className="text-sm font-bold text-stone-700 dark:text-neutral-200">
                No matching conversations
              </p>
              <p className="text-xs text-stone-500 dark:text-neutral-400 mt-1">
                Tap &ldquo;Chat with Seller&rdquo; on any product to start a direct thread.
              </p>
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const isSelected = activeThread?.id === thread.id;
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => handleOpenThread(thread)}
                  className={`w-full px-3.5 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer active:bg-amber-50/70 dark:active:bg-white/[0.06] ${
                    isSelected
                      ? 'bg-amber-50/85 dark:bg-amber-400/[0.09]'
                      : 'hover:bg-stone-100/80 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  {/* Product Thumbnail Avatar */}
                  <div className="relative w-13 h-13 rounded-2xl overflow-hidden bg-stone-900 border border-stone-200/90 dark:border-white/15 shrink-0">
                    <img
                      src={thread.productImage}
                      alt={thread.productTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Conversation Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-sm font-bold text-stone-900 dark:text-white truncate font-['Outfit']">
                        {thread.productTitle}
                      </h2>
                      <span
                        className={`text-[10.5px] shrink-0 tabular-nums ${
                          thread.unreadCount > 0
                            ? 'text-amber-700 dark:text-amber-400 font-bold'
                            : 'text-stone-400 dark:text-neutral-500'
                        }`}
                      >
                        {thread.lastUpdated}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-amber-800 dark:text-amber-300/90 font-semibold mt-0.5 truncate">
                      <span className="truncate">{thread.productPrice}</span>
                      <span className="text-stone-400 dark:text-neutral-500">·</span>
                      <span className="text-stone-600 dark:text-neutral-400 font-medium truncate">
                        {thread.sellerName}
                      </span>
                      {thread.sellerVerified && (
                        <BadgeCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p
                        className={`text-xs truncate ${
                          thread.unreadCount > 0
                            ? 'text-stone-900 dark:text-white font-semibold'
                            : 'text-stone-500 dark:text-neutral-400'
                        }`}
                      >
                        {lastMsg?.sender === 'user' ? 'You: ' : ''}
                        {lastMsg?.text || 'Start conversation'}
                      </p>

                      {thread.unreadCount > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-amber-500 text-neutral-950 text-[10px] font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* PANEL 2: ACTIVE PRODUCT CONVERSATION (Android-Native Top & Bottom Bar) */}
      {/* ===================================================================== */}
      <section
        className={`${
          mobileScreen === 'chat' ? 'flex' : 'hidden lg:flex'
        } flex-1 flex-col h-full min-w-0 bg-[#f4f1ea] dark:bg-[#06080f] overflow-hidden relative`}
      >
        {activeThread ? (
          <>
            {/* REDESIGNED HIGH-END TOP BAR: Product Thumbnail + Product Name (Click -> Product Detail Page) */}
            <header className="h-[62px] px-2 sm:px-4 bg-[#fcfaf5]/96 dark:bg-[#0b0f19]/96 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08] flex items-center justify-between gap-2 shrink-0 z-20 shadow-[0_2px_12px_rgba(32,22,8,0.04)] dark:shadow-none">
              <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
                {/* Back to Inbox on mobile */}
                <button
                  type="button"
                  onClick={handleBackFromChat}
                  aria-label="Back to messages"
                  className="lg:hidden min-h-[44px] min-w-[44px] rounded-full hover:bg-stone-200/60 dark:hover:bg-white/10 flex items-center justify-center text-stone-700 dark:text-neutral-200 cursor-pointer active:scale-95 transition-transform shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {/* Product Icon + Product Name Lockup — Clicking goes directly to Product Detail Page */}
                <button
                  type="button"
                  onClick={() => onNavigateVehicle(activeThread.productId)}
                  title="Open product details"
                  className="group flex items-center gap-2.5 min-w-0 flex-1 py-1 px-1.5 rounded-2xl hover:bg-amber-50/80 dark:hover:bg-white/[0.05] transition-colors cursor-pointer text-left"
                >
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-500/45 dark:border-amber-400/35 bg-stone-900 shrink-0 shadow-xs">
                    <img
                      src={activeThread.productImage}
                      alt={activeThread.productTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <h2 className="text-sm font-extrabold text-stone-900 dark:text-white font-['Outfit'] truncate group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                        {activeThread.productTitle}
                      </h2>
                      <ChevronRight className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0 opacity-75 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-neutral-400 truncate flex items-center gap-1">
                      <span className="font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                        {activeThread.productPrice}
                      </span>
                      <span>·</span>
                      <span className="truncate">{activeThread.sellerName}</span>
                    </div>
                  </div>
                </button>
              </div>

              {/* Clean Right Utility Actions (Contact Phone/WhatsApp + Make Offer) */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsOfferSheetOpen(true)}
                  aria-label="Make an offer"
                  title="Make an offer"
                  className="min-h-[40px] px-2.5 sm:px-3 rounded-full bg-amber-50 dark:bg-amber-400/12 hover:bg-amber-100 dark:hover:bg-amber-400/20 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Offer</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsContactSheetOpen(true)}
                  aria-label="Seller phone and WhatsApp"
                  title="Call or WhatsApp Seller"
                  className="min-h-[42px] min-w-[42px] rounded-full bg-white dark:bg-white/[0.06] hover:bg-emerald-50 dark:hover:bg-emerald-500/15 border border-stone-200/90 dark:border-white/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  <Phone className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* NATIVE-SCROLL MESSAGE STREAM */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-3 sm:px-6 py-4 space-y-3">
              {/* Compact Escrow Assurance Notice */}
              <div className="max-w-md mx-auto text-center py-2 px-3.5 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/[0.07] text-[11px] text-stone-600 dark:text-neutral-400">
                Direct conversation about <strong className="text-stone-900 dark:text-white">{activeThread.productTitle}</strong>. Payments are safeguarded by Stanbic Bank Uganda Escrow.
              </div>

              {activeThread.messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-2xs ${
                        isUser
                          ? 'rounded-br-md bg-gradient-to-br from-[#e2ba46] via-[#d4a72c] to-[#b88b19] text-neutral-950 font-medium'
                          : 'rounded-bl-md bg-white dark:bg-[#131927] border border-stone-200/85 dark:border-white/[0.08] text-stone-800 dark:text-neutral-100'
                      }`}
                    >
                      {msg.offerAmount && (
                        <div className="mb-1.5 pb-1.5 border-b border-black/15 flex items-center justify-between gap-2 text-xs font-extrabold">
                          <span>Formal Offer</span>
                          <span className="tabular-nums">{msg.offerAmount}</span>
                        </div>
                      )}

                      {msg.imageUrl && (
                        <img
                          src={msg.imageUrl}
                          alt="Shared attachment"
                          referrerPolicy="no-referrer"
                          className="w-full max-w-[260px] rounded-xl mb-2 object-cover border border-black/10"
                        />
                      )}

                      <p className="whitespace-pre-wrap break-words">{msg.text}</p>

                      <div
                        className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${
                          isUser
                            ? 'text-neutral-900/70'
                            : 'text-stone-400 dark:text-neutral-500'
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {isUser &&
                          (msg.status === 'read' ? (
                            <CheckCheck className="w-3.5 h-3.5 text-neutral-950/80" />
                          ) : (
                            <Check className="w-3.5 h-3.5 text-neutral-950/70" />
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isSendingReply && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-md bg-white dark:bg-[#131927] border border-stone-200/85 dark:border-white/[0.08] px-4 py-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce [animation-delay:120ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce [animation-delay:240ms]" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* REDESIGNED HIGH-END ANDROID BOTTOM COMPOSER BAR */}
            <div className="shrink-0 bg-[#fcfaf5]/98 dark:bg-[#0b0f19]/98 backdrop-blur-md border-t border-stone-200/90 dark:border-white/[0.08] px-2.5 sm:px-4 pt-2 pb-2.5 pb-safe z-20">
              {/* Single-row horizontal quick-reply chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
                {QUICK_REPLIES.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSendMessage(prompt)}
                    className="shrink-0 h-7 px-3 rounded-full bg-white dark:bg-white/[0.06] hover:bg-amber-50 dark:hover:bg-amber-400/15 border border-stone-200/90 dark:border-white/10 text-[11px] font-medium text-stone-700 dark:text-neutral-200 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Elevated Rounded-Full Android Input Capsule */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2 max-w-4xl mx-auto"
              >
                <div className="flex-1 flex items-center gap-1 bg-white dark:bg-[#141a29] border border-stone-300/85 dark:border-white/12 focus-within:border-amber-500 dark:focus-within:border-amber-400 rounded-full pl-1.5 pr-1.5 py-1 shadow-xs transition-colors">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    aria-label="Attach image"
                    className="min-h-[38px] min-w-[38px] rounded-full hover:bg-stone-100 dark:hover:bg-white/10 flex items-center justify-center text-stone-500 dark:text-neutral-400 cursor-pointer shrink-0"
                  >
                    <ImagePlus className="w-4 h-4" />
                  </button>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAttachPhoto}
                    className="hidden"
                  />

                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Message about ${activeThread.productTitle}...`}
                    className="flex-1 min-w-0 bg-transparent text-sm text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-neutral-500 focus:outline-none px-1.5 py-1.5"
                  />

                  <button
                    type="button"
                    onClick={handleVoiceToggle}
                    aria-label="Voice input"
                    className={`min-h-[38px] min-w-[38px] rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
                      isVoiceRecording
                        ? 'bg-rose-500 text-white'
                        : 'hover:bg-stone-100 dark:hover:bg-white/10 text-stone-500 dark:text-neutral-400'
                    }`}
                  >
                    {isVoiceRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!inputText.trim() || isSendingReply}
                  aria-label="Send message"
                  className="w-11 h-11 rounded-full gold-gradient-btn disabled:opacity-50 flex items-center justify-center shrink-0 shadow-md active:scale-95 transition-transform cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <MessageCircle className="w-12 h-12 text-amber-500/60 mb-3" />
            <h2 className="text-base font-bold text-stone-900 dark:text-white font-['Outfit']">
              Select a conversation
            </h2>
            <p className="text-xs text-stone-500 dark:text-neutral-400 mt-1 max-w-xs">
              Pick any product conversation on the left to negotiate, inspect details, or contact the seller.
            </p>
          </div>
        )}
      </section>

      {/* QUICK CONTACT BOTTOM SHEET (PHONE & WHATSAPP) */}
      {isContactSheetOpen && activeThread && (
        <div
          onClick={() => setIsContactSheetOpen(false)}
          className="fixed inset-0 z-50 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0e1320] border-t sm:border border-stone-200 dark:border-white/12 p-5 pb-7 sm:pb-5 shadow-2xl text-left space-y-4"
          >
            <div className="w-10 h-1 rounded-full bg-stone-300 dark:bg-white/20 mx-auto sm:hidden" />

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-stone-900 dark:text-white font-['Outfit']">
                  Contact Seller
                </h3>
                <p className="text-xs text-stone-500 dark:text-neutral-400">
                  {activeThread.sellerName} · {activeThread.sellerLocation}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsContactSheetOpen(false)}
                className="w-9 h-9 rounded-full bg-stone-100 dark:bg-white/10 flex items-center justify-center text-stone-600 dark:text-neutral-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-[#faf8f3] dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/10 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
                    Direct Phone Number
                  </div>
                  <div className="text-base font-extrabold text-stone-900 dark:text-white tabular-nums mt-0.5">
                    {activeThread.sellerPhone}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyText('phone', activeThread.sellerPhone)}
                    className="h-9 px-3 rounded-xl bg-white dark:bg-white/10 border border-stone-200 dark:border-white/15 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedField === 'phone' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={`tel:${activeThread.sellerPhone.replace(/[^+0-9]/g, '')}`}
                    className="h-9 px-3.5 rounded-xl gold-gradient-btn text-xs font-extrabold flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/25 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    WhatsApp Number
                  </div>
                  <div className="text-base font-extrabold text-stone-900 dark:text-white tabular-nums mt-0.5">
                    {activeThread.sellerWhatsapp}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyText('wa', activeThread.sellerWhatsapp)}
                    className="h-9 px-3 rounded-xl bg-white dark:bg-white/10 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedField === 'wa' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={getWhatsAppHref(activeThread.sellerWhatsapp, activeThread.productTitle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAKE OFFER / RESERVE SHEET */}
      {isOfferSheetOpen && activeThread && (
        <div
          onClick={() => setIsOfferSheetOpen(false)}
          className="fixed inset-0 z-50 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSubmitOffer}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0e1320] border-t sm:border border-stone-200 dark:border-white/12 p-5 pb-7 sm:pb-5 shadow-2xl text-left space-y-4"
          >
            <div className="w-10 h-1 rounded-full bg-stone-300 dark:bg-white/20 mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-stone-900 dark:text-white font-['Outfit']">
                  Make an Offer
                </h3>
                <p className="text-xs text-stone-500 dark:text-neutral-400 truncate max-w-[260px]">
                  {activeThread.productTitle} · Listed at {activeThread.productPrice}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOfferSheetOpen(false)}
                className="w-9 h-9 rounded-full bg-stone-100 dark:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-stone-700 dark:text-neutral-300">
                Your Offer Amount (UGX)
              </span>
              <input
                type="text"
                value={offerDraft}
                onChange={(e) => setOfferDraft(e.target.value)}
                placeholder="e.g., 3,200,000"
                className="mt-1.5 w-full h-11 px-4 rounded-xl bg-[#faf8f3] dark:bg-[#141a29] border border-stone-200 dark:border-white/12 text-sm font-bold text-stone-900 dark:text-white focus:outline-none focus:border-amber-500 tabular-nums"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onAddToCart({
                    id: activeThread.productId,
                    title: activeThread.productTitle,
                    category: activeThread.department,
                    price: activeThread.productPrice,
                    priceRaw: 0,
                    rating: 4.9,
                    reviewsCount: 100,
                    image: activeThread.productImage,
                    is3d: true,
                    description: `${activeThread.productTitle} via ${activeThread.sellerName}`,
                  });
                  setIsOfferSheetOpen(false);
                }}
                className="h-11 rounded-xl bg-stone-100 dark:bg-white/10 text-stone-900 dark:text-white text-xs font-bold cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                type="submit"
                className="h-11 rounded-xl gold-gradient-btn text-xs font-extrabold cursor-pointer"
              >
                Send Offer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
