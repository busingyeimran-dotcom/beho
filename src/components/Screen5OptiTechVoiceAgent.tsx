import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  CheckCircle2,
  Languages,
  LayoutGrid,
  MapPin,
  Mic,
  RotateCcw,
  Send,
  Square,
  UserRoundCheck,
  Volume2,
  VolumeX,
  Waves,
  WifiOff,
  Wifi,
} from 'lucide-react';
import type { PhoneProduct } from '../data/catalog';
import { SELLER_INFO } from '../data/catalog';
import shopAvatarImg from '../assets/images/shop_avatar_storefront_1796536643502.jpg';
import type { AgentLanguage } from '../marketplace/agent/agentConfig';
import {
  clearConversationContext,
  getConversationContext,
  getUnansweredForSeller,
  saveConversationContext,
  saveUnansweredQuestion,
} from '../marketplace/agent/indexedDbStore';
import {
  ensureSellerKnowledgeLoaded,
  SELLER_IDS,
} from '../marketplace/agent/knowledgeSources';
import { queryAutomatedAgent } from '../marketplace/agent/retrievalEngine';
import {
  inspectOfflineSpeechCapabilities,
  speakLocally,
  startOfflineVoiceInput,
  startVoiceActivityWatcher,
  stopLocalSpeech,
} from '../marketplace/agent/voiceAdapters';
import type {
  AgentMessage,
  AgentProductFact,
  ConversationContextState,
  SellerKnowledgePackage,
  UnansweredQuestionItem,
} from '../marketplace/agent/types';
import {
  OfflineVoiceOrbDock,
  type VoiceOrbPhase,
} from '../marketplace/components/OfflineVoiceOrbDock';
import { AgentVisualProductDeck } from '../marketplace/components/AgentVisualProductDeck';
import { AgentOfflineMapCard } from '../marketplace/components/AgentOfflineMapCard';

interface Screen5OptiTechVoiceAgentProps {
  product: PhoneProduct;
  onBackToSeller: () => void;
  onOpenFullAgent?: () => void;
  onSelectProduct?: (productId: string) => void;
  onOpenDirections?: () => void;
}

const WAVE_BARS = [0.32, 0.7, 0.5, 0.96, 0.62, 0.88, 0.44, 0.78, 0.54];

export const Screen5OptiTechVoiceAgent: React.FC<Screen5OptiTechVoiceAgentProps> = ({
  product,
  onBackToSeller,
  onOpenFullAgent,
  onSelectProduct,
  onOpenDirections,
}) => {
  const sellerId = SELLER_IDS.OPTITECH;
  const sessionKey = `${sellerId}::showroom-voice::${product.id}`;

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pkg, setPkg] = useState<SellerKnowledgePackage | null>(null);
  const [unanswered, setUnanswered] = useState<UnansweredQuestionItem[]>([]);
  const [language, setLanguage] = useState<AgentLanguage>('en');
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [autoSenseEnabled, setAutoSenseEnabled] = useState<boolean>(true);

  const [convContext, setConvContext] = useState<ConversationContextState>({
    sessionKey,
    sellerId,
    activeProductId: product.id,
    mentionedAttributes: [],
    recentProductIds: [product.id],
    language: 'en',
    updatedAt: Date.now(),
  });

  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [textInput, setTextInput] = useState('');
  const [interimText, setInterimText] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [speechPulse, setSpeechPulse] = useState(0);
  const [activeMicLabel, setActiveMicLabel] = useState<string | null>(null);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string | null>(null);

  // Hands-free ChatGPT-style Voice Mode & Auto-Sense state
  const [voiceModeOpen, setVoiceModeOpen] = useState(false);
  const [voicePhase, setVoicePhase] = useState<VoiceOrbPhase>('paused');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAutoSensing, setIsAutoSensing] = useState(false);
  const [voiceStatusNote, setVoiceStatusNote] = useState<string | null>(null);

  const stopMicRef = useRef<(() => void) | null>(null);
  const stopVadRef = useRef<(() => void) | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const voiceModeOpenRef = useRef<boolean>(false);
  const isVoiceMutedRef = useRef<boolean>(false);
  const autoSenseRef = useRef<boolean>(true);
  const languageRef = useRef<AgentLanguage>('en');
  const autoResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const thinkingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startListeningTurnRef = useRef<(overrideLang?: AgentLanguage) => void>(() => {});
  const startAutoSenseStandbyRef = useRef<() => void>(() => {});
  const speculativeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [speechCaps, setSpeechCaps] = useState(() => inspectOfflineSpeechCapabilities());

  useEffect(() => {
    autoSenseRef.current = autoSenseEnabled;
  }, [autoSenseEnabled]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const clearVoiceTimers = useCallback(() => {
    if (autoResumeTimerRef.current) {
      clearTimeout(autoResumeTimerRef.current);
      autoResumeTimerRef.current = null;
    }
    if (thinkingTimerRef.current) {
      clearTimeout(thinkingTimerRef.current);
      thinkingTimerRef.current = null;
    }
  }, []);

  const stopAllMicStreams = useCallback(() => {
    if (stopMicRef.current) {
      stopMicRef.current();
      stopMicRef.current = null;
    }
    if (stopVadRef.current) {
      stopVadRef.current();
      stopVadRef.current = null;
    }
    setIsListening(false);
    setIsAutoSensing(false);
    setMicLevel(0);
  }, []);

  // Refresh local voice list
  useEffect(() => {
    const refresh = () => setSpeechCaps(inspectOfflineSpeechCapabilities());
    refresh();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
      };
    }
  }, []);

  // Track real online / offline state
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);



  // Load OptiTech offline knowledge package & lock active showroom product context
  useEffect(() => {
    let cancelled = false;
    clearVoiceTimers();
    stopLocalSpeech();
    stopAllMicStreams();
    voiceModeOpenRef.current = false;
    setVoiceModeOpen(false);
    setVoicePhase('paused');

    (async () => {
      const { pkg: loaded } = await ensureSellerKnowledgeLoaded(sellerId);
      const queue = await getUnansweredForSeller(sellerId);
      const savedCtx = await getConversationContext(sessionKey);
      if (cancelled) return;

      const nextCtx: ConversationContextState = {
        sessionKey,
        sellerId,
        activeProductId: product.id,
        activeIntent: savedCtx?.activeIntent,
        mentionedAttributes: savedCtx?.mentionedAttributes || [],
        recentProductIds: Array.from(
          new Set([product.id, ...(savedCtx?.recentProductIds || [])])
        ).slice(0, 5),
        language: savedCtx?.language || 'en',
        updatedAt: Date.now(),
      };

      setPkg(loaded);
      setUnanswered(queue);
      setConvContext(nextCtx);
      setLanguage(nextCtx.language);

      const greeting =
        nextCtx.language === 'lg'
          ? `Oli otya! Nze OptiTech Offline AI. Tandika okwogera oba buuza kyonna ku ${product.name}, catalogue yaffe, bbeeyi, oba maapu y'edduuka lyaffe ku Kampala Road.`
          : `Hey! I'm OptiTech's offline AI concierge. Ask me anything about ${product.name}, say "show catalogue" for visual product cards, ask for our Kampala Road map, or switch to Luganda anytime.`;

      setMessages([
        {
          id: `opti-welcome-${product.id}`,
          role: 'agent',
          text: greeting,
          language: nextCtx.language,
          timestamp: Date.now(),
          verificationStatus: 'verified',
          sourceLabel: 'OptiTech Offline Concierge',
        },
      ]);

      // If microphone permission is already granted, silently arm hands-free Auto-Sense so user can just start talking!
      if (
        autoSenseRef.current &&
        typeof navigator !== 'undefined' &&
        navigator.permissions?.query
      ) {
        try {
          const perm = await navigator.permissions.query({ name: 'microphone' as PermissionName });
          if (!cancelled && perm.state === 'granted') {
            startAutoSenseStandbyRef.current();
          }
        } catch {
          // Permissions API not available for microphone in this browser — user can tap mic once to arm
        }
      }
    })();

    return () => {
      cancelled = true;
      clearVoiceTimers();
      voiceModeOpenRef.current = false;
      stopLocalSpeech();
      stopAllMicStreams();
    };
  }, [
    product.id,
    product.name,
    product.priceUgx,
    sellerId,
    sessionKey,
    clearVoiceTimers,
    stopAllMicStreams,
  ]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimText, voiceModeOpen]);

  const speakTextOffline = useCallback(
    (text: string, lang: AgentLanguage, resumeAfter = false, intent?: string) => {
      if (!pkg) return;
      clearVoiceTimers();
      const res = speakLocally(
        text,
        { ...pkg.settings.voice, enabled: true, language: lang },
        lang,
        {
          onVoiceMode: (_mode, label) => setActiveVoiceLabel(label),
          onStart: () => {
            setIsSpeaking(true);
            if (voiceModeOpenRef.current) {
              setVoicePhase('speaking');
            }
          },
          onBoundary: () => {
            setSpeechPulse((p) => p + 1);
          },
          onEnd: () => {
            setIsSpeaking(false);
            if (resumeAfter && voiceModeOpenRef.current && !isVoiceMutedRef.current) {
              autoResumeTimerRef.current = setTimeout(() => {
                if (!voiceModeOpenRef.current || isVoiceMutedRef.current) return;
                // Arm hands-free Auto-Sense if enabled so user can start speaking whenever ready without tapping!
                if (autoSenseRef.current) {
                  startAutoSenseStandbyRef.current();
                } else {
                  startListeningTurnRef.current();
                }
              }, 380);
            } else if (voiceModeOpenRef.current) {
              setVoicePhase('paused');
            }
          },
          onError: (msg) => {
            setIsSpeaking(false);
            if (voiceModeOpenRef.current) {
              setVoicePhase('paused');
            }
            setVoiceStatusNote(msg);
          },
        },
        {
          intent,
        }
      );
      if (!res.spoken) {
        if (res.reason) setVoiceStatusNote(res.reason);
        if (voiceModeOpenRef.current) {
          setVoicePhase('paused');
        }
      }
    },
    [pkg, clearVoiceTimers]
  );

  const handleAsk = useCallback(
    (rawPrompt: string, options?: { fromVoice?: boolean; detectedLang?: AgentLanguage }) => {
      if (!pkg) return;
      const trimmed = rawPrompt.trim();
      if (!trimmed) return;

      setVoiceStatusNote(null);

      const effectiveLang: AgentLanguage = options?.detectedLang || languageRef.current;

      // Keep active showroom product focused in context unless customer explicitly switches item
      const workingCtx: ConversationContextState = {
        ...convContext,
        activeProductId: convContext.activeProductId || product.id,
        language: effectiveLang,
      };

      // 100% local deterministic offline query — zero network, zero LLM
      const result = queryAutomatedAgent(pkg, trimmed, workingCtx, {
        isOffline: !isOnline,
        preferredLanguage: effectiveLang,
      });

      const resolvedLang = result.updatedContext.language;
      setConvContext(result.updatedContext);
      if (resolvedLang !== languageRef.current) {
        languageRef.current = resolvedLang;
        setLanguage(resolvedLang);
      }
      saveConversationContext(result.updatedContext).catch(() => {});

      const userMsg: AgentMessage = {
        id: `voice-u-${Date.now()}`,
        role: 'customer',
        text: result.repairedQuery || trimmed,
        language: resolvedLang,
        timestamp: Date.now(),
      };

      const isUnknown =
        result.matchStage === 'unknown' || result.verificationStatus === 'missing_information';

      const agentMsg: AgentMessage = {
        id: `voice-a-${Date.now() + 1}`,
        role: 'agent',
        text: result.answer,
        language: resolvedLang,
        timestamp: Date.now() + 1,
        matchedIntent: result.intent,
        confidence: result.confidence,
        verificationStatus: result.verificationStatus,
        sourceLabel: result.sourceLabel,
        matchedProducts: result.matchedProducts.length > 0 ? result.matchedProducts : undefined,
        richCard: result.richCard,
        clarificationOptions: result.clarificationOptions,
        canEscalateToSeller: isUnknown,
        latencyMs: result.latencyMs,
      };

      setMessages((prev) => [...prev, userMsg, agentMsg]);
      setTextInput('');

      const shouldSpeak = options?.fromVoice || voiceModeOpenRef.current || autoSpeak;
      if (shouldSpeak) {
        speakTextOffline(
          agentMsg.text,
          agentMsg.language,
          Boolean(options?.fromVoice || voiceModeOpenRef.current),
          agentMsg.matchedIntent
        );
      } else if (voiceModeOpenRef.current) {
        if (autoSenseRef.current && !isVoiceMutedRef.current) {
          startAutoSenseStandbyRef.current();
        } else {
          setVoicePhase('paused');
        }
      }
    },
    [
      pkg,
      convContext,
      product.id,
      language,
      isOnline,
      autoSpeak,
      speechCaps.ttsSupported,
      speakTextOffline,
    ]
  );

  const startAutoSenseStandby = useCallback(() => {
    clearVoiceTimers();
    stopAllMicStreams();
    if (!autoSenseRef.current) return;

    isVoiceMutedRef.current = false;
    setIsAutoSensing(true);
    if (voiceModeOpenRef.current) {
      setVoicePhase('autosense');
    }

    stopVadRef.current = startVoiceActivityWatcher({
      onAudioLevel: (lvl) => {
        setMicLevel(lvl);
      },
      onSpeechDetected: () => {
        stopVadRef.current = null;
        setIsAutoSensing(false);
        // Automatically open the big Voice Orb when user starts talking without tapping!
        voiceModeOpenRef.current = true;
        setVoiceModeOpen(true);
        startListeningTurnRef.current();
      },
      onError: () => {
        stopVadRef.current = null;
        setIsAutoSensing(false);
        if (voiceModeOpenRef.current) {
          setVoicePhase('paused');
        }
      },
    });
  }, [clearVoiceTimers, stopAllMicStreams]);

  const startListeningTurn = useCallback(
    (overrideLang?: AgentLanguage) => {
      clearVoiceTimers();
      stopLocalSpeech();
      stopAllMicStreams();
      setIsSpeaking(false);

      const activeLang: AgentLanguage = overrideLang || languageRef.current;

      isVoiceMutedRef.current = false;
      setVoiceStatusNote(null);
      setInterimText('');
      setIsListening(true);
      setVoicePhase('listening');

      let heardTranscript = false;

      stopMicRef.current = startOfflineVoiceInput(activeLang, {
        onModeActive: (_mode, label) => {
          setActiveMicLabel(label);
        },
        onDetectedLanguage: (detected) => {
          if (detected !== languageRef.current) {
            languageRef.current = detected;
            setLanguage(detected);
          }
        },
        onAudioLevel: (lvl) => {
          setMicLevel(lvl);
        },
        onInterimTranscript: (partial) => {
          setInterimText(partial);
        },
        onTranscript: (spoken, detectedLang) => {
          heardTranscript = true;
          stopMicRef.current = null;
          setIsListening(false);
          setInterimText('');
          setMicLevel(0);
          setVoicePhase('thinking');

          const resolvedSpokenLang = detectedLang || activeLang;
          if (resolvedSpokenLang !== languageRef.current) {
            languageRef.current = resolvedSpokenLang;
            setLanguage(resolvedSpokenLang);
          }

          handleAsk(spoken, { fromVoice: true, detectedLang: resolvedSpokenLang });
        },
        onUnavailable: (reason) => {
          stopMicRef.current = null;
          setIsListening(false);
          setInterimText('');
          setMicLevel(0);
          setVoicePhase('paused');
          setVoiceStatusNote(reason);
        },
        onEnd: () => {
          stopMicRef.current = null;
          setIsListening(false);
          setMicLevel(0);
          if (!heardTranscript && voiceModeOpenRef.current) {
            setInterimText('');
            if (autoSenseRef.current && !isVoiceMutedRef.current) {
              // Re-arm hands-free Auto-Sense so user can speak whenever ready without tapping!
              startAutoSenseStandbyRef.current();
            } else {
              setVoicePhase('paused');
            }
          }
        },
      });
    },
    [clearVoiceTimers, stopAllMicStreams, handleAsk]
  );

  const handleSwitchLanguage = useCallback(
    (nextLang: AgentLanguage) => {
      languageRef.current = nextLang;
      setLanguage(nextLang);
      setActiveVoiceLabel(null);
      if (isListening) {
        // Immediately restart the microphone on the new Luganda (Bantu) or Ugandan English engine!
        startListeningTurn(nextLang);
      }
    },
    [isListening, startListeningTurn]
  );

  useEffect(() => {
    startListeningTurnRef.current = startListeningTurn;
  }, [startListeningTurn]);

  useEffect(() => {
    startAutoSenseStandbyRef.current = startAutoSenseStandby;
  }, [startAutoSenseStandby]);

  const handleOpenVoiceMode = () => {
    voiceModeOpenRef.current = true;
    isVoiceMutedRef.current = false;
    setVoiceModeOpen(true);
    startListeningTurn();
  };

  const handleCloseVoiceMode = useCallback(() => {
    clearVoiceTimers();
    voiceModeOpenRef.current = false;
    isVoiceMutedRef.current = true;
    stopAllMicStreams();
    stopLocalSpeech();
    setIsSpeaking(false);
    setInterimText('');
    setVoicePhase('paused');
    setVoiceModeOpen(false);
  }, [clearVoiceTimers, stopAllMicStreams]);

  const handleVoiceOrbTap = () => {
    if (voicePhase === 'speaking' || voicePhase === 'autosense' || voicePhase === 'paused') {
      // Tap big circle to interrupt speaking OR jump straight into active listening
      startListeningTurn();
      return;
    }
    if (voicePhase === 'listening') {
      clearVoiceTimers();
      isVoiceMutedRef.current = true;
      stopAllMicStreams();
      setInterimText('');
      setVoicePhase('paused');
    }
  };

  const handleToggleVoiceMute = () => {
    if (voicePhase === 'paused') {
      startListeningTurn();
      return;
    }
    clearVoiceTimers();
    isVoiceMutedRef.current = true;
    stopAllMicStreams();
    stopLocalSpeech();
    setIsSpeaking(false);
    setInterimText('');
    setVoicePhase('paused');
  };

  const handleToggleAutoSense = () => {
    const next = !autoSenseEnabled;
    setAutoSenseEnabled(next);
    autoSenseRef.current = next;
    if (next) {
      if (!isListening && !isSpeaking) {
        startAutoSenseStandby();
      }
    } else {
      if (stopVadRef.current) {
        stopVadRef.current();
        stopVadRef.current = null;
      }
      setIsAutoSensing(false);
      if (voicePhase === 'autosense') {
        setVoicePhase('paused');
      }
    }
  };

  const handleQuickVisualInVoice = (prompt: string) => {
    stopAllMicStreams();
    stopLocalSpeech();
    setIsSpeaking(false);
    setInterimText('');
    handleAsk(prompt, { fromVoice: voiceModeOpenRef.current });
  };

  const handleAskProductCard = (prod: AgentProductFact) => {
    const q =
      language === 'lg'
        ? `Mbuulira ebikwata ku ${prod.name} ne bbeeyi yaayo`
        : `Tell me the specs, condition, and price of ${prod.name}`;
    handleQuickVisualInVoice(q);
  };

  const handleEscalateToOptiTech = async (agentMsgId: string) => {
    const idx = messages.findIndex((m) => m.id === agentMsgId);
    const questionText =
      idx > 0 && messages[idx - 1]?.role === 'customer'
        ? messages[idx - 1].text
        : `Inquiry about ${product.name}`;

    const now = Date.now();
    const record: UnansweredQuestionItem = {
      id: `opti-esc-${now}`,
      sellerId,
      productId: product.id,
      productName: product.name,
      question: questionText,
      language,
      askedCount: 1,
      createdAt: now,
      lastAskedAt: now,
      status: isOnline ? 'queued_for_seller' : 'pending_sync',
      escalationRequested: true,
    };

    await saveUnansweredQuestion(record);
    setUnanswered((prev) => [record, ...prev]);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === agentMsgId
          ? { ...m, escalatedQuestionId: record.id, canEscalateToSeller: false }
          : m
      )
    );
  };

  const handleReset = async () => {
    clearVoiceTimers();
    stopLocalSpeech();
    stopAllMicStreams();
    setIsSpeaking(false);
    setInterimText('');
    setVoiceStatusNote(null);
    if (voiceModeOpenRef.current) {
      setVoicePhase('paused');
    }
    await clearConversationContext(sessionKey);
    const freshCtx: ConversationContextState = {
      sessionKey,
      sellerId,
      activeProductId: product.id,
      mentionedAttributes: [],
      recentProductIds: [product.id],
      language,
      updatedAt: Date.now(),
    };
    setConvContext(freshCtx);
    setMessages([
      {
        id: `opti-reset-${Date.now()}`,
        role: 'agent',
        text:
          language === 'lg'
            ? `Tutandike bupya! Mbuuza kyonna ku ${product.name}, catalogue, oba maapu ya OptiTech.`
            : `Fresh chat ready. Say "hey", ask to see our catalogue or map, or speak in Luganda anytime.`,
        language,
        timestamp: Date.now(),
        verificationStatus: 'verified',
        sourceLabel: 'OptiTech Offline Concierge',
      },
    ]);
  };

  const quickVoicePrompts = useMemo(() => {
    if (language === 'lg') {
      return [
        { label: 'Catalogue', query: 'Ndaga catalogue', icon: 'catalog' as const },
        { label: 'Maapu', query: 'Ndaga maapu', icon: 'map' as const },
        { label: 'Batule?', query: 'Batule eri etya?', icon: null },
        { label: 'Sinna ssente', query: 'Sinna ssente zonna', icon: null },
        { label: 'English', query: 'Speak English', icon: null },
      ];
    }
    return [
      { label: 'Show Catalogue', query: 'Show catalogue', icon: 'catalog' as const },
      { label: 'Shop Map', query: 'Show shop map', icon: 'map' as const },
      { label: 'Speak Luganda', query: 'Speak Luganda', icon: null },
      { label: 'No money?', query: "What if I don't have money?", icon: null },
      { label: 'Battery & cycles?', query: 'Battery & cycles?', icon: null },
    ];
  }, [language]);

  const voiceStateLabel = isListening
    ? language === 'lg'
      ? 'Mpuliiriza...'
      : 'Listening...'
    : isSpeaking
    ? language === 'lg'
      ? 'OptiTech AI ayogera'
      : 'OptiTech AI speaking'
    : isAutoSensing
    ? language === 'lg'
      ? 'Auto-Sense · Yogera'
      : 'Auto-Sense · Speak anytime'
    : language === 'lg'
    ? 'Offline Concierge'
    : 'Offline Concierge';

  const orbModeCaption =
    activeVoiceLabel
      ? activeVoiceLabel
      : activeMicLabel
      ? activeMicLabel
      : language === 'lg'
      ? 'Luganda Accent · Offline AI'
      : 'Ugandan English · Offline AI';

  return (
    <div className="flex flex-col h-full text-slate-900 dark:text-white select-none overflow-hidden px-3.5 pt-1 pb-2 bg-gradient-to-b from-transparent via-transparent to-blue-50/40 dark:to-[#050918]/70">
      {/* Flagship Header aligned with Showroom Steps 1–4 */}
      <div className="flex items-center justify-between gap-2 pb-2 shrink-0 pr-10">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              handleCloseVoiceMode();
              onBackToSeller();
            }}
            aria-label="Back to Seller info"
            className="w-9 h-9 rounded-full bg-white/95 hover:bg-white dark:bg-[#101830] dark:hover:bg-[#192548] border border-slate-200/90 dark:border-white/12 flex items-center justify-center text-slate-800 dark:text-slate-100 shrink-0 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <img
              src={shopAvatarImg}
              alt={SELLER_INFO.name}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-blue-500/45 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h2 className="text-[13.5px] font-bold tracking-tight truncate font-['Outfit']">
                  OptiTech Voice AI
                </h2>
                <BadgeCheck className="w-3.5 h-3.5 text-[#2563eb] fill-[#2563eb] stroke-white shrink-0" />
              </div>
              <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 dark:text-slate-400 leading-none mt-0.5">
                {isOnline ? (
                  <Wifi className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                ) : (
                  <WifiOff className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                )}
                <span className="truncate">{voiceStateLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">5/5</span>
              </div>
            </div>
          </div>
        </div>

        {/* Auto-Sense, Luganda & Audio Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleToggleAutoSense}
            title={
              autoSenseEnabled
                ? 'Auto-Sense ON: senses when you start speaking'
                : 'Enable Auto-Sense hands-free voice detection'
            }
            aria-label={autoSenseEnabled ? 'Disable Auto-Sense' : 'Enable Auto-Sense'}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center active:scale-95 transition-colors ${
              isAutoSensing || autoSenseEnabled
                ? 'bg-blue-600/12 border-blue-500/35 text-blue-700 dark:bg-sky-500/15 dark:border-sky-400/35 dark:text-sky-300'
                : 'bg-white dark:bg-[#101830] border-slate-200/90 dark:border-white/12 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Waves className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => handleSwitchLanguage(language === 'en' ? 'lg' : 'en')}
            title="Switch Ugandan English / Luganda Accent"
            className="h-8 px-2 rounded-lg bg-white dark:bg-[#101830] border border-slate-200/90 dark:border-white/12 text-[10.5px] font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1 active:scale-95 transition-transform whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
            <span>{language === 'en' ? 'UG-EN' : 'LG'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (autoSpeak) {
                stopLocalSpeech();
                setIsSpeaking(false);
              }
              setAutoSpeak((prev) => !prev);
            }}
            aria-label={autoSpeak ? 'Mute automatic voice replies' : 'Enable automatic voice replies'}
            title={autoSpeak ? 'Voice replies on' : 'Voice replies muted'}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center active:scale-95 transition-colors ${
              autoSpeak
                ? 'bg-blue-600/12 border-blue-500/35 text-blue-700 dark:bg-sky-500/15 dark:border-sky-400/35 dark:text-sky-300'
                : 'bg-white dark:bg-[#101830] border-slate-200/90 dark:border-white/12 text-slate-500 dark:text-slate-400'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Sleek Active Device & Live Acoustic Strip */}
      <div
        className={`rounded-2xl bg-gradient-to-br from-white via-[#f4f8ff] to-[#ebf2ff] dark:from-[#101b3a] dark:via-[#0c142c] dark:to-[#070c1c] border border-slate-200/90 dark:border-sky-400/20 shrink-0 mb-2 transition-all ${
          voiceModeOpen ? 'px-3 py-2' : 'px-3 py-2.5'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {product.imageUrl && (
              <img
                src={product.imageUrl}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-xl object-cover bg-[#0b1328] ring-1 ring-slate-200/80 dark:ring-white/12 shrink-0"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-bold text-slate-900 dark:text-white truncate">
                {product.name}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums mt-0.5 truncate">
                UGX {product.priceUgx.toLocaleString('en-US')}
                {product.healthPercent !== undefined && (
                  <>
                    <span className="mx-1.5 opacity-50" aria-hidden="true">
                      ·
                    </span>
                    <span>{product.healthPercent}% Health</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Live Acoustic Waveform Bars */}
          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-[2.5px] h-9 px-2 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.05] shrink-0"
          >
            {WAVE_BARS.map((heightRatio, idx) => {
              const liveScale =
                isListening || isAutoSensing
                  ? Math.max(0.22, Math.min(1, 0.22 + micLevel * heightRatio * 1.25))
                  : isSpeaking
                  ? Math.max(0.28, heightRatio)
                  : 0.24;
              return (
                <span
                  key={idx}
                  style={{
                    transform: `scaleY(${liveScale})`,
                    transitionDelay: isListening || isAutoSensing ? '0ms' : `${idx * 24}ms`,
                  }}
                  className={`w-[2.5px] h-6 rounded-full origin-center transition-transform duration-100 ${
                    isListening
                      ? 'bg-sky-500'
                      : isAutoSensing
                      ? 'bg-blue-400/80 dark:bg-sky-400/75'
                      : isSpeaking
                      ? 'bg-blue-600 dark:bg-sky-400 animate-pulse'
                      : 'bg-slate-400/55 dark:bg-sky-300/35'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {!voiceModeOpen && (
          <div className="mt-2 pt-1.5 border-t border-slate-200/75 dark:border-white/10 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
            <span className="truncate">
              {isAutoSensing
                ? language === 'lg'
                  ? 'Auto-Sense ekola — tandika okwogera butereevu'
                  : 'Hands-free Auto-Sense active — just start talking'
                : activeMicLabel
                ? `${activeMicLabel} · ${language === 'lg' ? 'Luganda Ready' : 'Offline AI Ready'}`
                : language === 'lg'
                ? 'Offline AI + Luganda + Kaadi z’ebintu + Maapu'
                : 'Offline AI · Visual Catalogue · Offline Shop Map'}
            </span>
            {onOpenFullAgent && (
              <button
                type="button"
                onClick={() => {
                  handleCloseVoiceMode();
                  onOpenFullAgent();
                }}
                className="text-blue-600 dark:text-sky-300 font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                Full Agent
              </button>
            )}
          </div>
        )}
      </div>

      {/* Live Messenger Chat & Visual Showcase Stream (Always visible behind/above the Voice Orb!) */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-2.5 pr-0.5 pb-2">
        {messages.map((msg) => {
          const isCustomer = msg.role === 'customer';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed select-text ${
                  isCustomer
                    ? 'bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] text-white shadow-sm'
                    : 'bg-white/95 dark:bg-[#0f1830] border border-slate-200/90 dark:border-white/10 text-slate-900 dark:text-slate-100'
                }`}
              >
                <p>{msg.text}</p>

                {/* Clarification Chips */}
                {!isCustomer &&
                  msg.clarificationOptions &&
                  msg.clarificationOptions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.clarificationOptions.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleQuickVisualInVoice(opt.query)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900/6 dark:bg-white/10 text-[11px] font-semibold hover:bg-blue-600/15 transition-colors"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                {!isCustomer && msg.canEscalateToSeller && (
                  <button
                    type="button"
                    onClick={() => handleEscalateToOptiTech(msg.id)}
                    className="mt-2 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-[11px] font-semibold"
                  >
                    {isOnline
                      ? 'Send to OptiTech Seller'
                      : 'Save Offline for OptiTech Seller'}
                  </button>
                )}

                {!isCustomer && msg.escalatedQuestionId && (
                  <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isOnline
                        ? 'Queued for OptiTech Mobile Store'
                        : 'Saved offline — syncs when online'}
                    </span>
                  </div>
                )}
              </div>

              {/* Inline Rich Visual Interactive Offline Shop Map Card */}
              {!isCustomer && msg.richCard?.type === 'shop_map' && (
                <div className="w-full max-w-[96%]">
                  <AgentOfflineMapCard
                    mapData={msg.richCard}
                    compact
                    onOpenDirections={onOpenDirections}
                  />
                </div>
              )}

              {/* Inline Rich Visual Product Card Deck */}
              {!isCustomer && msg.matchedProducts && msg.matchedProducts.length > 0 && (
                <div className="w-full">
                  <AgentVisualProductDeck
                    products={msg.matchedProducts}
                    title={
                      msg.richCard?.type === 'product_showcase'
                        ? msg.richCard.title
                        : undefined
                    }
                    subtitle={
                      msg.richCard?.type === 'product_showcase'
                        ? msg.richCard.subtitle
                        : undefined
                    }
                    compact
                    onAskAboutProduct={handleAskProductCard}
                    onInspectProduct={
                      onSelectProduct
                        ? (prod) => {
                            handleCloseVoiceMode();
                            onSelectProduct(prod.productId);
                          }
                        : undefined
                    }
                  />
                </div>
              )}

              {!isCustomer && (
                <div className="mt-1 px-1 flex items-center gap-2.5 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{msg.sourceLabel || 'OptiTech Verified'}</span>
                  <button
                    type="button"
                    onClick={() =>
                      speakTextOffline(msg.text, msg.language, false, msg.matchedIntent)
                    }
                    className="inline-flex items-center gap-1 text-blue-600 dark:text-sky-300 font-semibold hover:underline"
                  >
                    <Volume2 className="w-3 h-3" />
                    {language === 'lg' ? 'Wuliriza' : 'Replay'}
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Real-time Spoken Transcript Bubble inside the Messenger Background */}
        {isListening && interimText && (
          <div className="flex flex-col items-end">
            <div className="max-w-[90%] rounded-2xl px-3.5 py-2 text-[12.5px] leading-relaxed bg-blue-600/85 dark:bg-sky-500/25 border border-blue-400/40 dark:border-sky-400/40 text-white dark:text-sky-100 backdrop-blur-sm">
              <p className="italic">“{interimText}”</p>
            </div>
            <span className="mt-0.5 px-1 text-[10px] text-slate-500 dark:text-sky-300/75">
              {language === 'lg' ? 'Oyogera kati...' : 'Speaking live...'}
            </span>
          </div>
        )}

        <div ref={feedEndRef} />
      </div>

      {/* Honest Voice Status Notice */}
      {voiceStatusNote && (
        <div className="mb-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/60 dark:border-amber-500/30 text-[11px] text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2 shrink-0">
          <span className="leading-snug">{voiceStatusNote}</span>
          <button
            type="button"
            onClick={() => setVoiceStatusNote(null)}
            className="font-semibold underline shrink-0"
          >
            OK
          </button>
        </div>
      )}

      {/* Bottom Dock: High-End ChatGPT-Style Voice Orb OR Standard Messenger Text Composer */}
      {voiceModeOpen ? (
        <OfflineVoiceOrbDock
          phase={voicePhase}
          micLevel={micLevel}
          speechPulse={speechPulse}
          language={language}
          autoSenseEnabled={autoSenseEnabled}
          modeCaption={orbModeCaption}
          agentName="OptiTech AI"
          compact
          onOrbTap={handleVoiceOrbTap}
          onToggleMute={handleToggleVoiceMute}
          onToggleAutoSense={handleToggleAutoSense}
          onChangeLanguage={handleSwitchLanguage}
          onQuickVisualAction={handleQuickVisualInVoice}
          onClose={handleCloseVoiceMode}
        />
      ) : (
        <>
          {/* Quick Visual & Conversational Action Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1.5 shrink-0">
            {quickVoicePrompts.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleAsk(item.query)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#101830] hover:bg-blue-50 dark:hover:bg-[#18264c] border border-slate-200/90 dark:border-white/12 text-[11px] font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors active:scale-95"
              >
                {item.icon === 'catalog' && (
                  <LayoutGrid className="w-3 h-3 text-blue-600 dark:text-sky-400" />
                )}
                {item.icon === 'map' && (
                  <MapPin className="w-3 h-3 text-blue-600 dark:text-sky-400" />
                )}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Thumb-Zone Voice Launch + Offline Text Dock */}
          <div className="pt-1 shrink-0 space-y-1.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk(textInput);
              }}
              className="flex items-center gap-2"
            >
              {/* Primary Circular Voice Mode Launcher (48px Thumb Target) */}
              <button
                type="button"
                onClick={handleOpenVoiceMode}
                aria-label="Open live offline voice chat"
                title="Start live hands-free voice chat"
                className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2563eb] via-[#3b82f6] to-[#0284c7] text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-md shadow-blue-600/35 hover:brightness-110"
              >
                <Mic className="w-5 h-5" />
              </button>

              {/* Compact Offline Text Input */}
              <div className="flex-1 h-12 rounded-2xl bg-white dark:bg-[#0e1529] border border-slate-200/90 dark:border-white/12 px-3 flex items-center gap-1.5">
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={
                    language === 'lg'
                      ? 'Yogera oba wandiika mu Luganda...'
                      : 'Say hey, ask for catalogue, map, or tap mic...'
                  }
                  className="flex-1 min-w-0 bg-transparent text-[12.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none select-text"
                />

                {isSpeaking ? (
                  <button
                    type="button"
                    onClick={() => {
                      stopLocalSpeech();
                      setIsSpeaking(false);
                    }}
                    aria-label="Stop voice audio"
                    className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0"
                  >
                    <Square className="w-3.5 h-3.5" />
                  </button>
                ) : textInput.trim() ? (
                  <button
                    type="submit"
                    aria-label="Send question"
                    className="w-8 h-8 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 flex items-center justify-center shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset voice conversation"
                    title="Reset conversation"
                    className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </form>

            {unanswered.filter((u) => u.status === 'pending_sync').length > 0 && (
              <div className="text-[10px] text-center text-slate-500 dark:text-slate-400">
                {unanswered.filter((u) => u.status === 'pending_sync').length} offline question(s) queued for OptiTech sync
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
