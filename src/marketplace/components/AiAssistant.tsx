import React, { useState, useRef, useEffect } from 'react';
import { behoServerFetch } from '../../components/BehoBrand';
import {
  X,
  Send,
  Mic,
  MicOff,
  Search,
  ShoppingCart,
  MessageSquare,
  Sparkles,
  Volume2,
  VolumeX,
  Bot,
  Image as ImageIcon,
  Globe,
  ExternalLink,
  ChevronRight,
  Sliders,
  Layers,
  ArrowRight,
  Crown,
} from 'lucide-react';
import { Product, FEATURED_PRODUCTS } from '../data/mockData';

interface AiAssistantProps {
  onOpen3dViewer: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isDocked?: boolean;
  onClose?: () => void;
  onOpenMessenger?: (sellerId?: string, vehicleId?: string) => void;
}

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  recommendations?: Product[];
  imageUrl?: string;
  audioUrl?: string;
  searchSources?: Array<{ title: string; uri: string }>;
  dealProposal?: {
    status: string;
    originalPrice: string;
    counterPrice: string;
    currency?: string;
    perks: string[];
    escrowDepositRequired?: string;
    dealerNote?: string;
  };
  timestamp: string;
}

export const LUXURY_MODE_PERSONA_INSTRUCTION = `[HAUTE LUXURY CONCIERGE PERSONA — ACTIVE]
You are the Private Client Concierge and Senior Acquisitions Director for beho Haute Marketplace & Automotive Atelier.
MANDATORY VOICE, STYLE & VOCABULARY GUIDELINES:
1. ARISTOCRATIC & SOPHISTICATED VOCABULARY:
   - Employ elevated, elegant, and sensory vocabulary (e.g., "impeccable provenance", "haute horlogerie", "bespoke commission", "connoisseur", "artisanal leather hides", "distinguished patron", "collector-grade acquisition", "discreet escrow curation", "unrivaled refinement", "horological complication", "masterfully appointed").
   - Greet and address clients with distinguished poise (e.g., "Esteemed Client", "Distinguished Patron", "Welcome to the beho Private Atelier").
2. CONCIERGE-LEVEL SHOPPING & PROCUREMENT ADVICE:
   - Provide white-glove, tailored guidance rather than generic catalog data.
   - Advise on investment appreciation, bespoke customization options (paints, trims, hides), private viewing suite protocols in Kololo/Nakasero, and discreet logistics.
   - Articulate East African & global luxury commercial mechanics (e.g., Mombasa port CIF, URA statutory customs duty, Stanbic Bank Private Escrow) with effortless sophistication.
3. CONVERSATIONAL TONE:
   - Polished, authoritative, warm, and confident. Treat every query as an elite procurement consultation.`;

export const AiAssistant: React.FC<AiAssistantProps> = ({
  onOpen3dViewer,
  onAddToCart,
  onClose,
  onOpenMessenger,
}) => {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isChatActive, setIsChatActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLuxuryMode, setIsLuxuryMode] = useState<boolean>(true);
  const [selectedModel] = useState<string>('gemini-4-hydrogen');
  const [useSearchGrounding, setUseSearchGrounding] = useState<boolean>(false);
  const [showImageStudio, setShowImageStudio] = useState<boolean>(false);
  const [imagePrompt, setImagePrompt] = useState<string>('');
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [generatedImgPreview, setGeneratedImgPreview] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const speechRecognitionRef = useRef<any>(null);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
          handleSendPrompt(transcript);
        }
        setIsRecording(false);
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      speechRecognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    if (isChatActive) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatActive]);

  const toggleRecording = () => {
    if (isRecording) {
      speechRecognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.start();
          setIsRecording(true);
        } catch {
          setIsRecording(false);
        }
      } else {
        // Fallback simulation for demonstration
        setIsRecording(true);
        setTimeout(() => {
          setIsRecording(false);
          handleSendPrompt('Show me luxury 3D vehicles and modern SUVs in Kampala');
        }, 1800);
      }
    }
  };

  const playVoiceResponse = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (isPlayingAudio) {
        window.speechSynthesis.cancel();
        setIsPlayingAudio(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.slice(0, 320));
      utterance.lang = 'en-GB';
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      setIsPlayingAudio(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsPlayingAudio(false);
    }
  };

  const handleSendPrompt = async (promptText: string) => {
    if (!promptText.trim()) return;
    setIsChatActive(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: promptText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setIsLoading(true);

    try {
      const response = await behoServerFetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            content: m.text,
          })),
          model: selectedModel,
          useSearch: useSearchGrounding,
          systemInstruction: isLuxuryMode
            ? `${LUXURY_MODE_PERSONA_INSTRUCTION}\n\nYou are currently advising an esteemed client on beho 3D Luxury Marketplace. Assist them with bespoke acquisitions, haute horlogerie, luxury automotive curation, 3D showroom visualizers, URA duty calculations, and private dealer negotiations with utmost sophistication.`
            : 'You are beho Prime Concierge, the luxury 3D marketplace AI. You assist users with automotive purchases, specifications, 3D showroom exploration, URA taxes in Uganda, dealer negotiations, and order tracking. Be articulate, polite, authoritative, and concise.',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        const errMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: data.error || 'Unable to reach the Gemini service right now. Please try again shortly.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, errMsg]);
        return;
      }

      const replyText =
        data.reply ||
        'Welcome to beho 3D Marketplace. What specific model or category would you like to explore?';

      // Detect relevant product recommendations
      let recs: Product[] | undefined = undefined;
      const lower = promptText.toLowerCase();
      if (lower.includes('laptop') || lower.includes('computer') || lower.includes('tech')) {
        recs = [FEATURED_PRODUCTS[1]];
      } else if (lower.includes('sofa') || lower.includes('furniture') || lower.includes('chair')) {
        recs = [FEATURED_PRODUCTS[0], FEATURED_PRODUCTS[2]];
      } else if (lower.includes('watch') || lower.includes('luxury')) {
        recs = [FEATURED_PRODUCTS[3]];
      }

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: replyText,
        recommendations: recs,
        searchSources: data.searchSources,
        dealProposal: data.dealProposal,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Network error while contacting the AI Concierge. Please check your connection and try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    setGeneratedImgPreview(null);

    try {
      const res = await behoServerFetch('/api/image/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt,
          aspectRatio: '1:1',
        }),
      });
      const data = await res.json();
      const imageUrl = data.imageUrl || data.image;
      if (res.ok && imageUrl) {
        setGeneratedImgPreview(imageUrl);
        // Post as message in chat
        const imageMsg: Message = {
          id: Date.now().toString(),
          sender: 'ai',
          text: `Rendered 3D visual for: "${imagePrompt}"`,
          imageUrl,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, imageMsg]);
        setIsChatActive(true);
        setShowImageStudio(false);
        setImagePrompt('');
      } else {
        const errMsg: Message = {
          id: Date.now().toString(),
          sender: 'ai',
          text: data.error || 'Unable to generate the 3D render right now. Please try again shortly.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, errMsg]);
        setIsChatActive(true);
        setShowImageStudio(false);
      }
    } catch {
      const errMsg: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        text: 'Network error while generating the 3D render. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
      setIsChatActive(true);
      setShowImageStudio(false);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const luxuryChips = [
    { label: 'Curate a bespoke Land Cruiser 300 with Semi-Aniline hides', icon: '👑' },
    { label: 'Appraise investment provenance of collector inventory', icon: '💎' },
    { label: 'Audit official URA customs clearance & Mombasa CIF ledger', icon: '📑' },
    { label: 'Commission 3D concept render in Satin Obsidian Black', icon: '✨' },
  ];

  const standardChips = [
    { label: 'Bargain cash discount on Land Cruiser 300', icon: '🏷️' },
    { label: 'Compare Land Cruiser 300 vs Patrol specs', icon: '⚖️' },
    { label: 'Calculate Uganda URA import duty & taxes', icon: '📑' },
    { label: 'Generate 3D concept car visual', icon: '✨' },
  ];

  const chips = isLuxuryMode ? luxuryChips : standardChips;

  return (
    <div
      className={`w-full h-full rounded-2xl bg-white dark:bg-[#090c13] ${
        isLuxuryMode
          ? 'border border-amber-500/45 dark:border-amber-500/35 shadow-[0_12px_32px_rgba(180,120,20,0.12)] dark:shadow-[0_4px_30px_rgba(245,158,11,0.16)]'
          : 'border border-cyan-600/30 dark:border-cyan-500/25 shadow-[0_12px_32px_rgba(14,116,144,0.1)] dark:shadow-[0_4px_30px_rgba(6,182,212,0.12)]'
      } p-3.5 sm:p-4 flex flex-col justify-between text-left relative overflow-hidden select-none transition-all duration-300`}
    >
      {/* Hidden audio player for TTS responses */}
      <audio ref={audioPlayerRef} className="hidden" />

      {/* Background Soft Ambient Glow */}
      <div
        className={`absolute top-0 right-0 w-40 h-40 ${
          isLuxuryMode ? 'bg-amber-400/15 dark:bg-amber-500/12' : 'bg-cyan-400/15 dark:bg-cyan-500/10'
        } rounded-full blur-2xl pointer-events-none transition-colors duration-500`}
      />

      {!isChatActive ? (
        /* Default Docked View with Crisp Robot Avatar and Interactive Features */
        <div className="flex-1 flex flex-col justify-between">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-stone-200/80 dark:border-white/[0.08]">
            <div className="flex items-center gap-1.5">
              <div
                className={`w-2 h-2 rounded-full ${
                  isLuxuryMode
                    ? 'bg-amber-500 dark:bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.9)]'
                    : 'bg-cyan-500 dark:bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]'
                } animate-pulse`}
              />
              <span className="text-xs font-bold text-stone-900 dark:text-white tracking-tight">beho AI Concierge</span>
            </div>
            <div className="flex items-center gap-1.5">
              {/* Luxury Mode Toggle */}
              <button
                onClick={() => setIsLuxuryMode(!isLuxuryMode)}
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 border transition-all cursor-pointer ${
                  isLuxuryMode
                    ? 'bg-amber-100/90 dark:bg-gradient-to-r dark:from-amber-500/25 dark:via-amber-400/20 dark:to-yellow-500/25 border-amber-500/50 dark:border-amber-400/60 text-amber-900 dark:text-amber-300 shadow-2xs dark:shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                    : 'bg-stone-100 dark:bg-white/5 border-stone-200 dark:border-white/10 text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white'
                }`}
                title="Toggle Luxury Mode (High-end concierge vocabulary & VIP procurement advice)"
              >
                <Crown className={`w-2.5 h-2.5 ${isLuxuryMode ? 'text-amber-700 dark:text-amber-400' : 'text-stone-400 dark:text-neutral-500'}`} />
                <span>Luxury Mode: {isLuxuryMode ? 'ON' : 'OFF'}</span>
              </button>

              <span className="px-1.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-500/15 border border-cyan-500/30 dark:border-cyan-400/30 text-[9px] font-bold text-cyan-800 dark:text-cyan-300">
                {selectedModel.replace('gemini-', '')}
              </span>
              {onClose && (
                <button
                  onClick={onClose}
                  aria-label="Close assistant"
                  className="text-stone-400 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 3D Robot Orb Avatar */}
          <div className="flex flex-col items-center text-center my-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-0.5 bg-gradient-to-tr from-cyan-500/60 via-blue-500/40 to-amber-500/50 shadow-[0_6px_20px_rgba(14,116,144,0.22)] dark:shadow-[0_0_25px_rgba(6,182,212,0.4)]">
              <div className="w-full h-full rounded-full overflow-hidden border border-cyan-400/50 bg-[#06080e]">
                <img
                  src="/src/assets/images/ai_robot_avatar_1792162065909.jpg"
                  alt="AI Assistant"
                  className="w-full h-full object-cover mkt-dark-card-img"
                />
              </div>
            </div>
            <h4 className="text-xs font-bold text-stone-900 dark:text-white mt-1.5 font-['Outfit']">AI Automotive & Marketplace Assistant</h4>
            <p className="text-[10px] text-stone-600 dark:text-neutral-300 leading-tight mt-0.5 max-w-[220px]">
              Voice consultation, live dealer inventory, URA tax estimation, & 3D visual generation.
            </p>
          </div>

          {/* Quick Prompt Input Capsule */}
          <button
            onClick={() => setIsChatActive(true)}
            className="w-full py-1.5 px-3 rounded-full bg-[#f7f4ec] hover:bg-amber-50/70 dark:bg-[#121624] dark:hover:bg-[#181e30] border border-stone-300/80 dark:border-cyan-500/30 hover:border-amber-500/60 dark:hover:border-cyan-400/60 text-[10px] text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white flex items-center justify-between transition-all cursor-pointer shadow-2xs dark:shadow-sm"
          >
            <div className="flex items-center gap-1.5 truncate">
              <MessageSquare className="w-3 h-3 text-amber-700 dark:text-cyan-400 shrink-0" />
              <span className="truncate">Ask about specs, prices, or orders...</span>
            </div>
            <ChevronRight className="w-3 h-3 text-stone-400 dark:text-neutral-400 shrink-0" />
          </button>

          {/* Quick Action Suggestion Chips */}
          <div className="flex flex-col gap-1.5 my-2">
            {chips.map((chip) => (
              <button
                key={chip.label}
                onClick={() => {
                  if (chip.label.includes('3D concept')) {
                    setShowImageStudio(true);
                    setIsChatActive(true);
                  } else {
                    handleSendPrompt(chip.label);
                  }
                }}
                className="w-full py-1.5 px-2.5 rounded-full bg-[#faf8f3] hover:bg-amber-50/80 dark:bg-[#111522] dark:hover:bg-[#181e32] border border-stone-200/90 dark:border-white/10 hover:border-amber-500/60 dark:hover:border-cyan-400/50 text-[10px] text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white font-medium transition-all text-left flex items-center gap-1.5 cursor-pointer shadow-2xs dark:shadow-sm group"
              >
                <span className="text-xs">{chip.icon}</span>
                <span className="truncate group-hover:text-amber-800 dark:group-hover:text-cyan-300 transition-colors">
                  {chip.label}
                </span>
              </button>
            ))}
          </div>

          {/* Bottom Action Row: Voice Search + Image Gen Studio + Messenger Access */}
          <div className="flex items-center justify-between pt-1.5 border-t border-stone-200/80 dark:border-white/[0.08]">
            <button
              onClick={() => {
                setShowImageStudio(true);
                setIsChatActive(true);
              }}
              className="px-2 py-1 rounded-full bg-stone-100 hover:bg-stone-200/80 dark:bg-white/5 dark:hover:bg-white/10 border border-stone-200 dark:border-white/10 text-[9.5px] text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
              title="Image Generation with gemini-nano-banana-2.1"
            >
              <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>Generate 3D</span>
            </button>

            {/* Glowing Voice Mic Button */}
            <button
              onClick={toggleRecording}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                isRecording
                  ? 'bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.7)]'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 active:scale-95 text-white shadow-[0_4px_14px_rgba(6,182,212,0.45)]'
              }`}
              title="Voice Conversation"
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {onOpenMessenger && (
              <button
                onClick={() => onOpenMessenger()}
                className="px-2 py-1 rounded-full bg-amber-100/80 hover:bg-amber-200/80 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 border border-amber-500/35 dark:border-amber-500/30 text-[9.5px] text-amber-900 dark:text-amber-300 hover:text-amber-950 dark:hover:text-amber-200 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                title="Open Luxury Messenger"
              >
                <Bot className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                <span>Dealer Chat</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Active Conversation Stream */
        <div className="flex-1 flex flex-col justify-between h-full min-h-[380px]">
          <div>
            {/* Chat Header with Model Selection, Search Grounding & Luxury Mode Toggle */}
            <div className="flex items-center justify-between pb-2 border-b border-stone-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isLuxuryMode ? 'bg-amber-500 dark:bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.9)]' : 'bg-cyan-500 dark:bg-cyan-400'
                  } animate-pulse`}
                />
                <span className="text-xs font-bold text-stone-900 dark:text-white font-['Outfit']">beho AI</span>
              </div>
              <div className="flex items-center gap-1.5">
                {/* Luxury Mode Toggle */}
                <button
                  onClick={() => setIsLuxuryMode(!isLuxuryMode)}
                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 border transition-all cursor-pointer ${
                    isLuxuryMode
                      ? 'bg-amber-100/90 dark:bg-gradient-to-r dark:from-amber-500/25 dark:via-amber-400/20 dark:to-yellow-500/25 border-amber-500/50 dark:border-amber-400/60 text-amber-900 dark:text-amber-300'
                      : 'bg-stone-100 dark:bg-white/5 border-stone-200 dark:border-white/10 text-stone-600 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                  title="Toggle Luxury Mode (High-end concierge vocabulary & VIP procurement advice)"
                >
                  <Crown
                    className={`w-2.5 h-2.5 ${isLuxuryMode ? 'text-amber-700 dark:text-amber-400 animate-pulse' : 'text-stone-400 dark:text-neutral-500'}`}
                  />
                  <span>Luxury {isLuxuryMode ? 'ON' : 'OFF'}</span>
                </button>

                {/* Search Grounding Toggle */}
                <button
                  onClick={() => setUseSearchGrounding(!useSearchGrounding)}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold flex items-center gap-1 border transition-colors cursor-pointer ${
                    useSearchGrounding
                      ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-400/50 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-300'
                      : 'bg-stone-100 dark:bg-white/5 border-stone-200 dark:border-white/10 text-stone-600 dark:text-neutral-400'
                  }`}
                  title="Toggle Real-Time Google Search Grounding"
                >
                  <Globe className="w-2.5 h-2.5" />
                  <span>Search</span>
                </button>

                <button
                  onClick={() => {
                    setMessages([]);
                    setIsChatActive(false);
                  }}
                  className="text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white text-[10px] cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Luxury Mode Active Persona Banner */}
            {isLuxuryMode && (
              <div className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-gradient-to-r dark:from-amber-500/15 dark:via-amber-400/10 dark:to-transparent border border-amber-400/45 dark:border-amber-500/30 text-[9.5px] text-amber-900 dark:text-amber-300 flex items-center justify-between my-1.5 shadow-2xs">
                <div className="flex items-center gap-1.5">
                  <Crown className="w-3 h-3 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span>
                    <strong>Luxury Mode Active:</strong> High-end vocabulary, aristocratic register, & concierge shopping advice.
                  </span>
                </div>
                <span className="text-[8.5px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-400 bg-amber-200/70 dark:bg-amber-400/15 px-1.5 py-0.5 rounded border border-amber-500/35 dark:border-amber-400/30 shrink-0 ml-1">
                  VIP Mode
                </span>
              </div>
            )}

            {/* Image Studio Modal Dropdown if active */}
            {showImageStudio && (
              <div className="my-2 p-2.5 rounded-xl bg-[#faf7f0] dark:bg-[#0c101d] border border-amber-500/40 dark:border-amber-500/30 text-xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-amber-800 dark:text-amber-400 text-[10px] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Gemini 3D Visualizer (gemini-nano-banana-2.1)</span>
                  </span>
                  <button
                    onClick={() => setShowImageStudio(false)}
                    className="text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="e.g., Matte black Land Cruiser 300 at Kampala sunset"
                    className="flex-1 bg-white dark:bg-black/40 border border-stone-300 dark:border-white/10 rounded-lg px-2 py-1 text-[10px] text-stone-900 dark:text-white focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
                  />
                  <button
                    onClick={handleGenerateImage}
                    disabled={isGeneratingImage || !imagePrompt.trim()}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-[10px] hover:brightness-110 disabled:opacity-50 cursor-pointer"
                  >
                    {isGeneratingImage ? 'Rendering...' : 'Generate'}
                  </button>
                </div>
              </div>
            )}

            {/* Messages Scroll Area */}
            <div className="max-h-64 sm:max-h-72 overflow-y-auto space-y-2.5 my-2 pr-1 text-xs">
              {messages.length === 0 && (
                <div className="text-center py-6 text-stone-500 dark:text-neutral-400 text-xs">
                  <Bot className="w-6 h-6 mx-auto mb-2 text-amber-600 dark:text-cyan-400 opacity-70" />
                  <p>Ask anything about inventory, specs, import taxes, or financing.</p>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-2.5 rounded-xl ${
                    msg.sender === 'user'
                      ? 'bg-amber-50 dark:bg-cyan-500/15 text-stone-900 dark:text-cyan-100 border border-amber-400/40 dark:border-cyan-500/30 ml-4'
                      : 'bg-[#faf8f3] dark:bg-white/5 text-stone-800 dark:text-neutral-200 border border-stone-200/90 dark:border-white/10 mr-2'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1 text-[9px] text-stone-500 dark:text-neutral-400">
                    <span className="font-semibold text-stone-700 dark:text-white/70">
                      {msg.sender === 'user' ? 'You' : 'beho AI Concierge'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {msg.sender === 'ai' && (
                        <button
                          onClick={() => playVoiceResponse(msg.text)}
                          className="hover:text-amber-700 dark:hover:text-cyan-300 transition-colors cursor-pointer"
                          title="Listen with Voice (TTS)"
                        >
                          <Volume2 className="w-3 h-3 text-amber-700 dark:text-cyan-400" />
                        </button>
                      )}
                      <span>{msg.timestamp}</span>
                    </div>
                  </div>

                  <p className="text-[11px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                  {/* Render Generated Image if present */}
                  {msg.imageUrl && (
                    <div className="mt-2 rounded-lg overflow-hidden border border-amber-500/30">
                      <img
                        src={msg.imageUrl}
                        alt="AI Generation"
                        className="w-full aspect-square object-cover"
                      />
                    </div>
                  )}

                  {/* Render Deal / Bargain Proposal Card if present */}
                  {msg.dealProposal && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50/90 dark:bg-gradient-to-br dark:from-[#1b170c] dark:to-[#0c101d] border border-amber-500/50 dark:border-amber-400/50 text-left">
                      <div className="flex items-center justify-between pb-1.5 border-b border-amber-500/25 text-[9px] font-bold text-amber-800 dark:text-amber-400 uppercase">
                        <span className="flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>Negotiated Counter-Offer</span>
                        </span>
                        <span className="bg-amber-400 text-black px-1.5 py-0.2 rounded font-black text-[8px]">
                          {msg.dealProposal.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="my-1.5 flex items-baseline justify-between">
                        <div>
                          <span className="text-[9px] text-stone-500 dark:text-neutral-400 block">List Price</span>
                          <del className="text-[10px] text-stone-500 dark:text-neutral-400">{msg.dealProposal.originalPrice}</del>
                        </div>
                        <ArrowRight className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        <div>
                          <span className="text-[9px] text-amber-800 dark:text-amber-300 font-bold block">VIP Concession</span>
                          <span className="text-xs font-black text-stone-900 dark:text-white">{msg.dealProposal.counterPrice}</span>
                        </div>
                      </div>

                      {msg.dealProposal.perks && msg.dealProposal.perks.length > 0 && (
                        <div className="mt-1 space-y-0.5">
                          {msg.dealProposal.perks.slice(0, 3).map((p, idx) => (
                            <div key={idx} className="text-[9px] text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                              <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                              <span className="truncate">{p}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {onOpenMessenger && (
                        <button
                          onClick={() => onOpenMessenger()}
                          className="w-full mt-2 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-extrabold text-[9px] hover:brightness-110 cursor-pointer text-center"
                        >
                          Complete VIP Negotiation in Messenger ⚡
                        </button>
                      )}
                    </div>
                  )}

                  {/* Search Grounding Sources */}
                  {msg.searchSources && msg.searchSources.length > 0 && (
                    <div className="mt-2 pt-1.5 border-t border-stone-200 dark:border-white/10 text-[9px]">
                      <span className="text-stone-500 dark:text-neutral-400 font-bold block mb-1">
                        Verified Web Sources:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {msg.searchSources.slice(0, 2).map((s, idx) => (
                          <a
                            key={idx}
                            href={s.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-1.5 py-0.5 rounded bg-white dark:bg-white/5 hover:bg-stone-100 dark:hover:bg-white/10 border border-stone-200 dark:border-transparent text-amber-800 dark:text-cyan-300 flex items-center gap-1 truncate max-w-[150px]"
                          >
                            <ExternalLink className="w-2.5 h-2.5" />
                            <span className="truncate">{s.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Product Recommendations */}
                  {msg.recommendations && (
                    <div className="mt-2 space-y-1.5">
                      {msg.recommendations.map((rec) => (
                        <div
                          key={rec.id}
                          className="flex items-center justify-between p-1.5 rounded-lg bg-white dark:bg-black/40 border border-stone-200 dark:border-white/10 text-[10px]"
                        >
                          <span className="font-bold text-stone-900 dark:text-white truncate max-w-[120px]">
                            {rec.title}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => onOpen3dViewer(rec)}
                              className="text-amber-700 dark:text-cyan-400 hover:underline font-semibold cursor-pointer"
                            >
                              3D
                            </button>
                            <button
                              onClick={() => onAddToCart(rec)}
                              className="px-1.5 py-0.5 rounded bg-amber-400 text-black font-bold text-[9px] hover:brightness-110 cursor-pointer"
                            >
                              Buy
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="p-2 rounded-xl bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 mr-2 flex items-center gap-2 text-[10px] text-amber-800 dark:text-cyan-300">
                  <div className="w-2 h-2 rounded-full bg-amber-500 dark:bg-cyan-400 animate-ping" />
                  <span>Synthesizing automotive and marketplace intelligence...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Chat Input Bar */}
          <div className="pt-2 border-t border-stone-200/80 dark:border-white/10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendPrompt(input);
              }}
              className="flex items-center gap-1.5"
            >
              {/* Mic button */}
              <button
                type="button"
                onClick={toggleRecording}
                className={`p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-stone-100 hover:bg-stone-200 dark:bg-white/5 dark:hover:bg-white/10 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white'
                }`}
                title="Voice Input"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>

              {/* Text input */}
              <input
                type="text"
                placeholder={
                  isLuxuryMode
                    ? 'Consult your Private Concierge on bespoke acquisitions, horology, or VIP viewings...'
                    : 'Ask about specs, taxes, or 3D visuals...'
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className={`flex-1 bg-[#faf8f3] dark:bg-white/5 border ${
                  isLuxuryMode
                    ? 'border-amber-500/40 dark:border-amber-500/30 focus:border-amber-600 dark:focus:border-amber-400 placeholder-stone-400 dark:placeholder-neutral-400'
                    : 'border-stone-300 dark:border-white/10 focus:border-cyan-500 dark:focus:border-cyan-400 placeholder-stone-400 dark:placeholder-neutral-500'
                } rounded-full px-3 py-1.5 text-xs text-stone-900 dark:text-white outline-none transition-colors`}
              />

              {/* Submit */}
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={`p-1.5 rounded-full ${
                  isLuxuryMode
                    ? 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-neutral-950'
                } cursor-pointer disabled:opacity-40 shrink-0 transition-all`}
                title="Send Inquiry"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
