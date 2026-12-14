import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  AudioLines,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Languages,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Square,
  UserRoundCheck,
  Volume2,
  Wifi,
  WifiOff,
  AlertTriangle,
  MessageSquare,
  X,
} from 'lucide-react';
import {
  DEFAULT_AGENT_SELLER_ID,
  resolveAgentDestination,
  type AgentLanguage,
  type AgentNavigationContext,
} from '../agent/agentConfig';
import {
  clearConversationContext,
  getConversationContext,
  getUnansweredForSeller,
  saveConversationContext,
  saveUnansweredQuestion,
  syncPendingEscalationsForSeller,
} from '../agent/indexedDbStore';
import {
  canManageSellerAgent,
  ensureSellerKnowledgeLoaded,
  getAvailableAgentMerchants,
} from '../agent/knowledgeSources';
import { buildStarterQuestions, queryAutomatedAgent } from '../agent/retrievalEngine';
import {
  inspectOfflineSpeechCapabilities,
  speakLocally,
  startOfflineVoiceInput,
  startVoiceActivityWatcher,
  stopLocalSpeech,
} from '../agent/voiceAdapters';
import type {
  AgentMessage,
  AgentMessageAttachment,
  AgentProductFact,
  ConversationContextState,
  SellerKnowledgePackage,
  UnansweredQuestionItem,
} from '../agent/types';
import { AutomatedAgentSellerPanel } from './AutomatedAgentSellerPanel';
import { OfflineVoiceOrbDock, type VoiceOrbPhase } from './OfflineVoiceOrbDock';
import { AgentVisualProductDeck } from './AgentVisualProductDeck';
import { AgentOfflineMapCard } from './AgentOfflineMapCard';

interface AutomatedAgentPageProps {
  context: AgentNavigationContext;
  isDark?: boolean;
  onBack: () => void;
  onStepPrev?: () => void;
  onStepNext?: () => void;
  onOpenProduct?: (productId: string, productName: string, has3DShowroom?: boolean) => void;
}

export const AutomatedAgentPage: React.FC<AutomatedAgentPageProps> = ({
  context,
  isDark = false,
  onBack,
  onStepPrev,
  onStepNext,
  onOpenProduct,
}) => {
  const destination = useMemo(() => resolveAgentDestination(context), [context]);
  const [bypassExternalNotice, setBypassExternalNotice] = useState(false);

  const merchants = useMemo(() => getAvailableAgentMerchants(), []);
  const [selectedSellerId, setSelectedSellerId] = useState<string>(
    context.sellerId || DEFAULT_AGENT_SELLER_ID
  );

  const canManage = useMemo(
    () => canManageSellerAgent(selectedSellerId, context.showroomContext, context.initialMode),
    [selectedSellerId, context.showroomContext, context.initialMode]
  );

  const [viewMode, setViewMode] = useState<'customer' | 'seller_manage'>(
    context.initialMode === 'seller_manage' && canManage ? 'seller_manage' : 'customer'
  );

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pkg, setPkg] = useState<SellerKnowledgePackage | null>(null);
  const [loadingPkg, setLoadingPkg] = useState(true);
  const [unansweredItems, setUnansweredItems] = useState<UnansweredQuestionItem[]>([]);
  const [language, setLanguage] = useState<AgentLanguage>(context.preferredLanguage || 'en');

  const [convContext, setConvContext] = useState<ConversationContextState>({
    sessionKey: `${selectedSellerId}::default`,
    sellerId: selectedSellerId,
    activeProductId: context.productId,
    mentionedAttributes: [],
    recentProductIds: context.productId ? [context.productId] : [],
    language: context.preferredLanguage || 'en',
    updatedAt: Date.now(),
  });

  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<AgentMessageAttachment[]>([]);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [speechPulse, setSpeechPulse] = useState(0);
  const [activeMicLabel, setActiveMicLabel] = useState<string | null>(null);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string | null>(null);
  const [voiceModeOpen, setVoiceModeOpen] = useState(false);
  const [voicePhase, setVoicePhase] = useState<VoiceOrbPhase>('paused');
  const [autoSenseEnabled, setAutoSenseEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);
  const [navArrowsMuted, setNavArrowsMuted] = useState(false);

  const stopListeningRef = useRef<(() => void) | null>(null);
  const stopVadRef = useRef<(() => void) | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const navMuteRestoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longTouchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const arrowLongTouchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const arrowLongTouchTriggeredRef = useRef<boolean>(false);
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

  const muteNavArrowsTemporarily = useCallback((restoreDelayMs = 850) => {
    setNavArrowsMuted(true);
    if (navMuteRestoreTimerRef.current) {
      clearTimeout(navMuteRestoreTimerRef.current);
    }
    navMuteRestoreTimerRef.current = setTimeout(() => {
      navMuteRestoreTimerRef.current = null;
      setNavArrowsMuted(false);
    }, restoreDelayMs);
  }, []);

  useEffect(() => {
    return () => {
      if (navMuteRestoreTimerRef.current) clearTimeout(navMuteRestoreTimerRef.current);
      if (longTouchTimerRef.current) clearTimeout(longTouchTimerRef.current);
      if (arrowLongTouchTimerRef.current) clearTimeout(arrowLongTouchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    autoSenseRef.current = autoSenseEnabled;
  }, [autoSenseEnabled]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const stopAllMicStreams = useCallback(() => {
    stopListeningRef.current?.();
    stopListeningRef.current = null;
    stopVadRef.current?.();
    stopVadRef.current = null;
    setIsListening(false);
    setMicLevel(0);
  }, []);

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

  // Sync incoming navigation context changes
  useEffect(() => {
    const targetSeller = context.sellerId || DEFAULT_AGENT_SELLER_ID;
    setSelectedSellerId(targetSeller);
    const manageable = canManageSellerAgent(
      targetSeller,
      context.showroomContext,
      context.initialMode
    );
    setViewMode(
      context.initialMode === 'seller_manage' && manageable ? 'seller_manage' : 'customer'
    );
    if (context.preferredLanguage) setLanguage(context.preferredLanguage);
  }, [context.sellerId, context.initialMode, context.showroomContext, context.preferredLanguage]);

  // Ensure non-owners can never stay in seller_manage view when switching stores
  useEffect(() => {
    if (!canManage && viewMode === 'seller_manage') {
      setViewMode('customer');
    }
  }, [canManage, viewMode]);

  // Real online/offline detection + automatic background sync of offline escalations
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      const syncedCount = await syncPendingEscalationsForSeller(selectedSellerId);
      if (syncedCount > 0) {
        const refreshedQueue = await getUnansweredForSeller(selectedSellerId);
        setUnansweredItems(refreshedQueue);
        setSyncBanner(
          `Reconnected — synced ${syncedCount} offline customer question${syncedCount === 1 ? '' : 's'} to the seller queue.`
        );
      }
      const { pkg: refreshed } = await ensureSellerKnowledgeLoaded(selectedSellerId);
      setPkg(refreshed);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [selectedSellerId]);



  // Load isolated merchant knowledge package & persisted context from IndexedDB
  useEffect(() => {
    let cancelled = false;
    setLoadingPkg(true);
    stopLocalSpeech();

    (async () => {
      const { pkg: loadedPkg } = await ensureSellerKnowledgeLoaded(selectedSellerId);
      const queue = await getUnansweredForSeller(selectedSellerId);
      const sessionKey = `${selectedSellerId}::customer`;
      const savedCtx = await getConversationContext(sessionKey);

      if (cancelled) return;

      const resolvedProductId =
        context.sellerId === selectedSellerId && context.productId
          ? context.productId
          : savedCtx?.activeProductId;

      const initialLang: AgentLanguage =
        context.preferredLanguage ||
        savedCtx?.language ||
        loadedPkg.settings.preferredLanguage ||
        'en';

      const nextCtx: ConversationContextState = {
        sessionKey,
        sellerId: selectedSellerId,
        activeProductId: resolvedProductId,
        activeIntent: savedCtx?.activeIntent,
        mentionedAttributes: savedCtx?.mentionedAttributes || [],
        recentProductIds: resolvedProductId
          ? Array.from(new Set([resolvedProductId, ...(savedCtx?.recentProductIds || [])]))
          : savedCtx?.recentProductIds || [],
        language: initialLang,
        updatedAt: Date.now(),
      };

      setPkg(loadedPkg);
      setUnansweredItems(queue);
      setLanguage(initialLang);
      setConvContext(nextCtx);

      const focusedProd = resolvedProductId
        ? loadedPkg.products.find((p) => p.productId === resolvedProductId)
        : undefined;

      const welcomeText =
        initialLang === 'lg' ? loadedPkg.settings.greetingLg : loadedPkg.settings.greetingEn;
      const focusLine = focusedProd
        ? initialLang === 'lg'
          ? ` Kati tutunuulira ${focusedProd.name} (${focusedProd.priceFormatted}).`
          : ` Currently focused on ${focusedProd.name} (${focusedProd.priceFormatted}).`
        : '';

      setMessages([
        {
          id: `welcome-${selectedSellerId}-${Date.now()}`,
          role: 'agent',
          text: `${welcomeText}${focusLine}`,
          language: initialLang,
          timestamp: Date.now(),
          verificationStatus: 'verified',
          sourceLabel: 'Verified Store Assistant (Offline Ready)',
          matchedProducts: focusedProd ? [focusedProd] : undefined,
        },
      ]);
      setLoadingPkg(false);
    })();

    return () => {
      cancelled = true;
      clearVoiceTimers();
      voiceModeOpenRef.current = false;
      stopLocalSpeech();
      stopAllMicStreams();
    };
  }, [selectedSellerId, context.productId, context.sellerId, context.preferredLanguage, clearVoiceTimers, stopAllMicStreams]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimText, voiceModeOpen]);

  const activeProduct: AgentProductFact | undefined = useMemo(() => {
    if (!pkg || !convContext.activeProductId) return undefined;
    return pkg.products.find((p) => p.productId === convContext.activeProductId);
  }, [pkg, convContext.activeProductId]);

  const starterQuestions = useMemo(() => {
    if (!pkg) return [];
    return buildStarterQuestions(pkg, language, convContext.activeProductId);
  }, [pkg, language, convContext.activeProductId]);

  const handleSendQuestion = useCallback(
    async (
      rawText: string,
      overrideProductId?: string,
      options?: { fromVoice?: boolean; detectedLang?: AgentLanguage }
    ) => {
      if (!pkg) return;
      const trimmed = rawText.trim();
      const attachmentsToSend = options?.fromVoice ? [] : pendingAttachments;
      if (!trimmed && attachmentsToSend.length === 0) return;

      setAttachMenuOpen(false);
      const effectiveQuery =
        trimmed ||
        (activeProduct
          ? languageRef.current === 'lg'
            ? `Nnyonnyola ebikwata ku ${activeProduct.name}`
            : `Tell me about ${activeProduct.name}`
          : languageRef.current === 'lg'
          ? 'Nkola ntya ku kifaananyi oba fayiro eno?'
          : 'Can you help me with this attached item?');

      if (!pkg.settings.isActive) {
        setMessages((prev) => [
          ...prev,
          {
            id: `u-${Date.now()}`,
            role: 'customer',
            text: trimmed || (attachmentsToSend.length === 1 ? `Attached ${attachmentsToSend[0].name}` : `Attached ${attachmentsToSend.length} files`),
            attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined,
            language,
            timestamp: Date.now(),
          },
          {
            id: `a-${Date.now() + 1}`,
            role: 'agent',
            text: `${pkg.businessProfile.businessName}'s automated assistant is currently paused by the seller. You can reach them directly at ${pkg.businessProfile.contactPhone}.`,
            language,
            timestamp: Date.now() + 1,
            verificationStatus: 'missing_information',
            sourceLabel: 'Agent Paused',
          },
        ]);
        setInputText('');
        if (!options?.fromVoice) setPendingAttachments([]);
        if (voiceModeOpenRef.current) setVoicePhase('paused');
        return;
      }

      const effectiveLang: AgentLanguage = options?.detectedLang || languageRef.current;

      const workingContext: ConversationContextState = overrideProductId
        ? { ...convContext, activeProductId: overrideProductId, language: effectiveLang }
        : { ...convContext, language: effectiveLang };

      // Strictly deterministic local offline retrieval — ZERO network calls, ZERO LLM calls!
      const result = queryAutomatedAgent(pkg, effectiveQuery, workingContext, {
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

      const customerMsg: AgentMessage = {
        id: `u-${Date.now()}`,
        role: 'customer',
        text: trimmed ? result.repairedQuery || trimmed : '',
        attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined,
        language: resolvedLang,
        timestamp: Date.now(),
      };

      const isUnknownOrMissing =
        result.matchStage === 'unknown' || result.verificationStatus === 'missing_information';

      const attachmentNote =
        attachmentsToSend.length > 0
          ? resolvedLang === 'lg'
            ? `Nfuna ekifaananyi oba fayiro yo (${attachmentsToSend.map((a) => a.name).join(', ')}).\n\n`
            : `Received your attachment (${attachmentsToSend.map((a) => a.name).join(', ')}).\n\n`
          : '';

      const agentMsg: AgentMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'agent',
        text: `${attachmentNote}${result.answer}`,
        language: resolvedLang,
        timestamp: Date.now() + 1,
        matchedIntent: result.intent,
        confidence: result.confidence,
        verificationStatus: result.verificationStatus,
        sourceLabel: result.sourceLabel,
        matchedProducts: result.matchedProducts.length > 0 ? result.matchedProducts : undefined,
        richCard: result.richCard,
        clarificationOptions: result.clarificationOptions,
        canEscalateToSeller: isUnknownOrMissing,
        latencyMs: result.latencyMs,
        isStaleWarning: result.isStaleWarning,
      };

      setMessages((prev) => [...prev, customerMsg, agentMsg]);
      setInputText('');
      if (!options?.fromVoice) setPendingAttachments([]);

      const inVoiceSession = Boolean(options?.fromVoice || voiceModeOpenRef.current);
      if (inVoiceSession || pkg.settings.voice.enabled) {
        clearVoiceTimers();
        const res = speakLocally(
          agentMsg.text,
          { ...pkg.settings.voice, enabled: true, language: agentMsg.language },
          agentMsg.language,
          {
            onVoiceMode: (_mode, label) => setActiveVoiceLabel(label),
            onStart: () => {
              setIsSpeaking(true);
              if (voiceModeOpenRef.current) setVoicePhase('speaking');
            },
            onBoundary: () => setSpeechPulse((p) => p + 1),
            onEnd: () => {
              setIsSpeaking(false);
              if (inVoiceSession && voiceModeOpenRef.current && !isVoiceMutedRef.current) {
                autoResumeTimerRef.current = setTimeout(() => {
                  if (!voiceModeOpenRef.current || isVoiceMutedRef.current) return;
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
              if (voiceModeOpenRef.current) setVoicePhase('paused');
              setVoiceNotice(msg);
            },
          },
          {
            intent: agentMsg.matchedIntent,
          }
        );
        if (!res.spoken) {
          if (res.reason) setVoiceNotice(res.reason);
          if (voiceModeOpenRef.current) setVoicePhase('paused');
        }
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
      isOnline,
      language,
      speechCaps.ttsSupported,
      clearVoiceTimers,
      pendingAttachments,
      activeProduct,
    ]
  );

  const handleFilesSelected = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;
    const next: AgentMessageAttachment[] = Array.from(files)
      .slice(0, 4)
      .map((file, idx) => {
        const isImg = file.type.startsWith('image/');
        const sizeKb = Math.max(1, Math.round(file.size / 1024));
        const sizeLabel =
          sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
        return {
          id: `att-${Date.now()}-${idx}`,
          name: file.name,
          kind: isImg ? 'image' : 'file',
          sizeLabel,
          previewUrl: isImg ? URL.createObjectURL(file) : undefined,
        };
      });
    setPendingAttachments((prev) => [...prev, ...next].slice(0, 4));
    setAttachMenuOpen(false);
  }, []);

  const handleAttachActiveProduct = useCallback(() => {
    if (!activeProduct) return;
    setPendingAttachments((prev) => [
      ...prev.filter((item) => item.id !== `prod-${activeProduct.productId}`),
      {
        id: `prod-${activeProduct.productId}`,
        name: `${activeProduct.name} · ${activeProduct.priceFormatted}`,
        kind: activeProduct.imageUrl ? 'image' : 'file',
        sizeLabel: 'Inspected Product',
        previewUrl: activeProduct.imageUrl,
      },
    ]);
    setAttachMenuOpen(false);
  }, [activeProduct]);

  const handleRemoveAttachment = useCallback((id: string) => {
    setPendingAttachments((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleEscalateQuestion = async (agentMessageId: string) => {
    if (!pkg) return;
    const msgIdx = messages.findIndex((m) => m.id === agentMessageId);
    const customerQuestionMsg =
      msgIdx > 0 && messages[msgIdx - 1]?.role === 'customer' ? messages[msgIdx - 1] : null;
    const questionText = customerQuestionMsg?.text || 'Customer inquiry requiring seller reply';

    const existingSame = unansweredItems.find(
      (u) =>
        u.sellerId === pkg.sellerId &&
        u.question.toLowerCase() === questionText.toLowerCase() &&
        (u.status === 'pending_sync' || u.status === 'queued_for_seller')
    );

    const now = Date.now();
    const record: UnansweredQuestionItem = existingSame
      ? {
          ...existingSame,
          askedCount: existingSame.askedCount + 1,
          lastAskedAt: now,
          escalationRequested: true,
          status: isOnline ? 'queued_for_seller' : 'pending_sync',
        }
      : {
          id: `esc-${now}`,
          sellerId: pkg.sellerId,
          productId: activeProduct?.productId,
          productName: activeProduct?.name,
          question: questionText,
          language,
          askedCount: 1,
          createdAt: now,
          lastAskedAt: now,
          status: isOnline ? 'queued_for_seller' : 'pending_sync',
          escalationRequested: true,
        };

    await saveUnansweredQuestion(record);
    const refreshed = await getUnansweredForSeller(pkg.sellerId);
    setUnansweredItems(refreshed);

    setMessages((prev) =>
      prev.map((m) =>
        m.id === agentMessageId
          ? { ...m, escalatedQuestionId: record.id, canEscalateToSeller: false }
          : m
      )
    );
  };

  const handleResetConversation = async () => {
    if (!pkg) return;
    stopLocalSpeech();
    setIsSpeaking(false);
    await clearConversationContext(convContext.sessionKey);
    const freshCtx: ConversationContextState = {
      sessionKey: convContext.sessionKey,
      sellerId: pkg.sellerId,
      mentionedAttributes: [],
      recentProductIds: [],
      language,
      updatedAt: Date.now(),
    };
    setConvContext(freshCtx);
    setMessages([
      {
        id: `reset-${Date.now()}`,
        role: 'agent',
        text: language === 'lg' ? pkg.settings.greetingLg : pkg.settings.greetingEn,
        language,
        timestamp: Date.now(),
        verificationStatus: 'verified',
        sourceLabel: 'Fresh Offline Conversation',
      },
    ]);
  };

  const startAutoSenseStandby = useCallback(() => {
    clearVoiceTimers();
    stopAllMicStreams();
    if (!autoSenseRef.current) return;

    isVoiceMutedRef.current = false;
    if (voiceModeOpenRef.current) {
      setVoicePhase('autosense');
    }

    stopVadRef.current = startVoiceActivityWatcher({
      onAudioLevel: (lvl) => setMicLevel(lvl),
      onSpeechDetected: () => {
        stopVadRef.current = null;
        voiceModeOpenRef.current = true;
        setVoiceModeOpen(true);
        startListeningTurnRef.current();
      },
      onError: () => {
        stopVadRef.current = null;
        if (voiceModeOpenRef.current) setVoicePhase('paused');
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
      setVoiceNotice(null);
      setInterimText('');
      setIsListening(true);
      setVoicePhase('listening');

      let heardTranscript = false;

      stopListeningRef.current = startOfflineVoiceInput(activeLang, {
        onModeActive: (_mode, label) => setActiveMicLabel(label),
        onDetectedLanguage: (detected) => {
          if (detected !== languageRef.current) {
            languageRef.current = detected;
            setLanguage(detected);
          }
        },
        onAudioLevel: (lvl) => setMicLevel(lvl),
        onInterimTranscript: (partial) => {
          setInterimText(partial);
        },
        onTranscript: (text, detectedLang) => {
          heardTranscript = true;
          stopListeningRef.current = null;
          setIsListening(false);
          setInterimText('');
          setMicLevel(0);
          setVoicePhase('thinking');

          const resolvedSpokenLang = detectedLang || activeLang;
          if (resolvedSpokenLang !== languageRef.current) {
            languageRef.current = resolvedSpokenLang;
            setLanguage(resolvedSpokenLang);
          }

          handleSendQuestion(text, undefined, {
            fromVoice: true,
            detectedLang: resolvedSpokenLang,
          });
        },
        onUnavailable: (reason) => {
          stopListeningRef.current = null;
          setIsListening(false);
          setInterimText('');
          setMicLevel(0);
          setVoicePhase('paused');
          setVoiceNotice(reason);
        },
        onEnd: () => {
          stopListeningRef.current = null;
          setIsListening(false);
          setMicLevel(0);
          if (!heardTranscript && voiceModeOpenRef.current) {
            setInterimText('');
            if (autoSenseRef.current && !isVoiceMutedRef.current) {
              startAutoSenseStandbyRef.current();
            } else {
              setVoicePhase('paused');
            }
          }
        },
      });
    },
    [clearVoiceTimers, stopAllMicStreams, handleSendQuestion]
  );

  const handleSwitchLanguage = useCallback(
    (nextLang: AgentLanguage) => {
      languageRef.current = nextLang;
      setLanguage(nextLang);
      setActiveVoiceLabel(null);
      if (isListening) {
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

  const handleOpenVoiceOrb = () => {
    voiceModeOpenRef.current = true;
    isVoiceMutedRef.current = false;
    setVoicePhase('paused');
    setVoiceModeOpen(true);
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
    if (next && voiceModeOpenRef.current && !isListening && !isSpeaking) {
      startAutoSenseStandby();
    } else if (!next && voicePhase === 'autosense') {
      stopAllMicStreams();
      setVoicePhase('paused');
    }
  };

  const handleSpeakMessage = (msg: AgentMessage) => {
    if (!pkg) return;
    setVoiceNotice(null);
    const res = speakLocally(
      msg.text,
      pkg.settings.voice,
      msg.language,
      {
        onVoiceMode: (_mode, label) => setActiveVoiceLabel(label),
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: (err) => {
          setIsSpeaking(false);
          setVoiceNotice(err);
        },
      },
      {
        intent: msg.matchedIntent,
      }
    );
    if (!res.spoken && res.reason) {
      setVoiceNotice(res.reason);
    }
  };

  const pageBg = isDark ? 'bg-[#090b10] text-slate-100' : 'bg-[#f7f5f0] text-slate-900';
  const panelBg = isDark
    ? 'bg-[#10131b] border-white/[0.08]'
    : 'bg-white border-stone-200/85 shadow-[0_1px_3px_rgba(15,23,42,0.03)]';
  const mutedText = isDark ? 'text-slate-400' : 'text-stone-500';

  // External destination handoff or invalid URL clean configuration notice
  if (!bypassExternalNotice && destination.mode !== 'internal') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-5 ${pageBg}`}>
        <div className={`max-w-lg w-full rounded-2xl border p-6 space-y-4 shadow-sm ${panelBg}`}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Automated Agent Destination</h1>
              <p className={`text-xs ${mutedText}`}>
                {destination.mode === 'external'
                  ? 'Configured external Automated Agent service'
                  : 'External destination needs configuration'}
              </p>
            </div>
          </div>

          {destination.mode === 'external' && destination.externalUrl ? (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed">
                Your marketplace is configured to open the Automated Business Agent at:
              </p>
              <div
                className={`rounded-xl border px-3 py-2 text-xs font-mono break-all ${
                  isDark ? 'bg-[#070b14] border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {destination.externalUrl}
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={destination.externalUrl}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
                >
                  Open External Automated Agent
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setBypassExternalNotice(true)}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-semibold ${
                    isDark ? 'border-slate-700 text-slate-200' : 'border-slate-300 text-slate-800'
                  }`}
                >
                  Use Built-In Offline Agent Instead
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{destination.reason || 'AUTOMATED_AGENT_URL is not configured properly.'}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setBypassExternalNotice(true)}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                >
                  Open Built-In Offline Automated Agent
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-semibold ${
                    isDark ? 'border-slate-700 text-slate-200' : 'border-slate-300 text-slate-800'
                  }`}
                >
                  Return to Marketplace
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const hasCornerNavArrows = Boolean(onStepPrev || onStepNext);

  const handleCornerArrowPointerDown = () => {
    arrowLongTouchTriggeredRef.current = false;
    if (arrowLongTouchTimerRef.current) clearTimeout(arrowLongTouchTimerRef.current);
    arrowLongTouchTimerRef.current = setTimeout(() => {
      arrowLongTouchTriggeredRef.current = true;
      setNavArrowsMuted(true);
    }, 280);
  };

  const handleCornerArrowPointerEnd = () => {
    if (arrowLongTouchTimerRef.current) {
      clearTimeout(arrowLongTouchTimerRef.current);
      arrowLongTouchTimerRef.current = null;
    }
    if (arrowLongTouchTriggeredRef.current) {
      muteNavArrowsTemporarily(480);
    }
  };

  const handleCornerArrowNavigate = (fn?: () => void) => {
    if (!fn) return;
    if (arrowLongTouchTriggeredRef.current) {
      arrowLongTouchTriggeredRef.current = false;
      return;
    }
    setNavArrowsMuted(true);
    stopAllMicStreams();
    stopLocalSpeech();
    setIsSpeaking(false);
    fn();
  };

  const cornerArrowClasses = navArrowsMuted
    ? 'bg-slate-200/70 dark:bg-neutral-800/55 border-slate-300/55 dark:border-white/[0.06] text-slate-400 dark:text-neutral-500 shadow-none opacity-45 grayscale'
    : 'bg-slate-100/95 hover:bg-slate-200/95 dark:bg-[#27282c]/90 dark:hover:bg-[#35373d] border-slate-300/85 dark:border-white/[0.15] text-slate-800 hover:text-slate-950 dark:text-neutral-100 dark:hover:text-white shadow-[0_3px_12px_rgba(15,23,42,0.1)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.45)] opacity-100 active:scale-95';

  return (
    <div
      className={`h-[100dvh] flex flex-col overflow-hidden ${pageBg}`}
      onWheel={() => muteNavArrowsTemporarily(850)}
      onTouchMove={() => muteNavArrowsTemporarily(850)}
      onPointerDownCapture={(e) => {
        pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
        if (longTouchTimerRef.current) clearTimeout(longTouchTimerRef.current);
        longTouchTimerRef.current = setTimeout(() => {
          setNavArrowsMuted(true);
        }, 260);
      }}
      onPointerMoveCapture={(e) => {
        const start = pointerDownPosRef.current;
        if (!start) return;
        if (Math.abs(e.clientX - start.x) > 8 || Math.abs(e.clientY - start.y) > 8) {
          muteNavArrowsTemporarily(850);
        }
      }}
      onPointerUpCapture={() => {
        pointerDownPosRef.current = null;
        if (longTouchTimerRef.current) {
          clearTimeout(longTouchTimerRef.current);
          longTouchTimerRef.current = null;
        }
        if (navArrowsMuted) {
          muteNavArrowsTemporarily(420);
        }
      }}
      onPointerCancelCapture={() => {
        pointerDownPosRef.current = null;
        if (longTouchTimerRef.current) {
          clearTimeout(longTouchTimerRef.current);
          longTouchTimerRef.current = null;
        }
        muteNavArrowsTemporarily(420);
      }}
    >
      {/* Flagship Editorial Header — Clean, Zero Scrollbar Sticks */}
      <header
        className={`shrink-0 z-30 border-b backdrop-blur-md ${
          isDark
            ? 'bg-[#090b10]/92 border-white/[0.07]'
            : 'bg-[#f7f5f0]/92 border-stone-200/80'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left: Back + Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                isDark
                  ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-slate-100'
                  : 'border-stone-200/90 bg-white hover:bg-stone-100 text-slate-900'
              }`}
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm sm:text-[15px] font-semibold tracking-tight truncate">
                  {pkg?.settings.agentName || 'Automated Business Agent'}
                </h1>
                {pkg?.businessProfile.verified && (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                )}
              </div>
              <div className={`text-[11px] flex items-center gap-1.5 truncate ${mutedText}`}>
                <span className="truncate">{pkg?.businessProfile.businessName}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  {isOnline ? (
                    <>
                      <Wifi className="w-3 h-3 text-emerald-500" />
                      <span>Online</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3 h-3 text-amber-500" />
                      <span>Offline</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Language Toggle, Owner Manage */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

            <button
              type="button"
              onClick={() => handleSwitchLanguage(language === 'en' ? 'lg' : 'en')}
              className={`h-9 px-3 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                isDark
                  ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.09] text-slate-200'
                  : 'border-stone-200/90 bg-white hover:bg-stone-100 text-slate-800'
              }`}
              title="Switch Ugandan English / Luganda Accent"
            >
              <Languages className="w-3.5 h-3.5 text-sky-500" />
              <span>{language === 'en' ? 'UG-EN' : 'LG'}</span>
            </button>

            {canManage && (
              <button
                type="button"
                onClick={() =>
                  setViewMode((prev) => (prev === 'customer' ? 'seller_manage' : 'customer'))
                }
                className={`h-9 px-3 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  viewMode === 'seller_manage'
                    ? isDark
                      ? 'bg-slate-100 text-slate-950'
                      : 'bg-slate-900 text-white'
                    : isDark
                    ? 'border border-white/10 bg-white/[0.04] text-slate-100 hover:bg-white/[0.09]'
                    : 'border border-stone-200/90 bg-white text-slate-900 hover:bg-stone-100'
                }`}
              >
                {viewMode === 'seller_manage' ? (
                  <>
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Chat</span>
                  </>
                ) : (
                  <>
                    <Settings2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Manage</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Clean Scrollbar-Free Store Switcher Bar */}
        <div
          className={`border-t ${
            isDark ? 'border-white/[0.05]' : 'border-stone-200/60'
          }`}
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar min-w-0 h-full">
              {merchants.map((m) => {
                const selected = m.sellerId === selectedSellerId;
                return (
                  <button
                    key={m.sellerId}
                    type="button"
                    onClick={() => setSelectedSellerId(m.sellerId)}
                    className={`h-full inline-flex items-center text-xs whitespace-nowrap border-b-2 transition-colors shrink-0 ${
                      selected
                        ? isDark
                          ? 'border-slate-100 text-slate-100 font-semibold'
                          : 'border-slate-900 text-slate-900 font-semibold'
                        : isDark
                        ? 'border-transparent text-slate-400 hover:text-slate-200 font-medium'
                        : 'border-transparent text-stone-500 hover:text-slate-900 font-medium'
                    }`}
                  >
                    {m.businessName}
                  </button>
                );
              })}
            </div>
            {pkg && (
              <div
                className={`hidden md:flex items-center gap-1 text-[11px] shrink-0 max-w-[260px] truncate ${mutedText}`}
              >
                <MapPin className="w-3 h-3 shrink-0 opacity-75" />
                <span className="truncate">{pkg.businessProfile.physicalLocation}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 min-h-0 max-w-4xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col gap-2.5 ${
          viewMode === 'seller_manage' ? 'overflow-y-auto no-scrollbar' : 'overflow-hidden'
        }`}
      >
        {syncBanner && (
          <div
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-medium flex items-center justify-between ${
              isDark
                ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <span>{syncBanner}</span>
            <button
              type="button"
              onClick={() => setSyncBanner(null)}
              className="text-xs underline ml-3 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {loadingPkg || !pkg ? (
          <div className={`flex-1 rounded-2xl border p-8 flex items-center justify-center text-sm ${panelBg}`}>
            Loading verified offline merchant knowledge...
          </div>
        ) : viewMode === 'seller_manage' && canManage ? (
          <AutomatedAgentSellerPanel
            pkg={pkg}
            unansweredItems={unansweredItems}
            isOnline={isOnline}
            isDark={isDark}
            onPackageUpdated={setPkg}
            onUnansweredUpdated={setUnansweredItems}
          />
        ) : (
          /* UNIFIED HIGH-END CONVERSATION CANVAS (Voice Circle Lives Directly Inside the Chat) */
          <div
            className={`flex-1 min-h-0 relative flex flex-col rounded-2xl sm:rounded-3xl border overflow-hidden ${panelBg}`}
          >
            {/* Compact Single-Line Active Product Context Strip */}
            {activeProduct && (
              <div
                className={`shrink-0 h-10 px-3 sm:px-4 border-b flex items-center justify-between gap-2.5 ${
                  isDark
                    ? 'bg-white/[0.02] border-white/[0.06]'
                    : 'bg-[#faf8f4] border-stone-200/75'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {activeProduct.imageUrl && (
                    <img
                      src={activeProduct.imageUrl}
                      alt={activeProduct.name}
                      className="w-5 h-5 rounded object-cover shrink-0 border border-black/10 dark:border-white/10"
                    />
                  )}
                  <span className="text-xs font-semibold truncate">{activeProduct.name}</span>
                  <span className={`text-[11px] shrink-0 tabular-nums ${mutedText}`}>
                    · {activeProduct.priceFormatted}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOpenProduct && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenProduct(
                          activeProduct.productId,
                          activeProduct.name,
                          activeProduct.showroomDetails?.has3DShowroom
                        )
                      }
                      className={`h-6 px-2.5 rounded-md text-[11px] font-semibold transition-colors ${
                        isDark
                          ? 'bg-white/[0.07] hover:bg-white/[0.12] text-slate-200'
                          : 'bg-stone-200/70 hover:bg-stone-300/70 text-slate-800'
                      }`}
                    >
                      {activeProduct.showroomDetails?.has3DShowroom ? '3D View' : 'View'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setConvContext((prev) => ({ ...prev, activeProductId: undefined }))
                    }
                    aria-label="Clear active product context"
                    title="Clear product context"
                    className={`w-6 h-6 rounded-md inline-flex items-center justify-center transition-colors ${
                      isDark
                        ? 'text-slate-400 hover:bg-white/[0.08] hover:text-slate-100'
                        : 'text-stone-400 hover:bg-stone-200/70 hover:text-slate-800'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Scrollable Message Thread (Zero Ugly Scrollbars, Generous Clearance for Bottom Bar) */}
            <div
              onScroll={() => muteNavArrowsTemporarily(850)}
              className={`flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 sm:px-7 pt-5 ${
                voiceModeOpen ? 'pb-48' : 'pb-32'
              }`}
            >
              <div className="max-w-2xl mx-auto space-y-5">
                {messages.map((msg) => {
                  const isCustomer = msg.role === 'customer';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] sm:max-w-[82%] text-[14px] leading-[1.65] ${
                          isCustomer
                            ? isDark
                              ? 'rounded-2xl rounded-br-sm px-4 py-2.5 bg-slate-100 text-slate-950 font-medium'
                              : 'rounded-2xl rounded-br-sm px-4 py-2.5 bg-slate-900 text-white'
                            : isDark
                            ? 'rounded-2xl rounded-bl-sm px-4 py-3 bg-white/[0.04] border border-white/[0.06] text-slate-100'
                            : 'rounded-2xl rounded-bl-sm px-4 py-3 bg-[#f7f5f0] border border-stone-200/75 text-slate-900'
                        }`}
                      >
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mb-2 flex flex-wrap gap-2">
                            {msg.attachments.map((att) =>
                              att.kind === 'image' && att.previewUrl ? (
                                <div
                                  key={att.id}
                                  className="relative overflow-hidden rounded-xl border border-black/10 dark:border-white/15 bg-black/5"
                                >
                                  <img
                                    src={att.previewUrl}
                                    alt={att.name}
                                    referrerPolicy="no-referrer"
                                    className="w-28 h-24 object-cover block"
                                  />
                                  <div className="px-2 py-1 text-[10px] truncate max-w-[112px] bg-black/55 text-white">
                                    {att.name}
                                  </div>
                                </div>
                              ) : (
                                <div
                                  key={att.id}
                                  className={`inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs border ${
                                    isCustomer
                                      ? isDark
                                        ? 'bg-slate-900/10 border-slate-900/15 text-slate-900'
                                        : 'bg-white/12 border-white/20 text-white'
                                      : 'bg-white/80 dark:bg-white/[0.06] border-stone-200 dark:border-white/10'
                                  }`}
                                >
                                  <FileText className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate max-w-[160px]">{att.name}</span>
                                  <span className="text-[10px] opacity-70 tabular-nums shrink-0">
                                    {att.sizeLabel}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        )}
                        {msg.text && <p className="whitespace-pre-line">{msg.text}</p>}

                        {/* Matched Verified Product Cards inside Reply */}
                        {!isCustomer && msg.matchedProducts && msg.matchedProducts.length > 0 && (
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
                            isDark={isDark}
                            onAskAboutProduct={(prod) =>
                              handleSendQuestion(
                                language === 'lg'
                                  ? `Mbuulira ebikwata ku ${prod.name}`
                                  : `Tell me specs and price of ${prod.name}`,
                                prod.productId
                              )
                            }
                            onInspectProduct={
                              onOpenProduct
                                ? (prod) =>
                                    onOpenProduct(
                                      prod.productId,
                                      prod.name,
                                      prod.showroomDetails?.has3DShowroom
                                    )
                                : undefined
                            }
                          />
                        )}

                        {/* Inline Interactive Offline Shop Map Card */}
                        {!isCustomer && msg.richCard?.type === 'shop_map' && (
                          <AgentOfflineMapCard
                            mapData={msg.richCard}
                            isDark={isDark}
                          />
                        )}

                        {/* Clarification Options when Ambiguous */}
                        {!isCustomer &&
                          msg.clarificationOptions &&
                          msg.clarificationOptions.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {msg.clarificationOptions.map((opt) => (
                                <button
                                  key={opt.label}
                                  type="button"
                                  onClick={() => handleSendQuestion(opt.query, opt.productId)}
                                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                                    isDark
                                      ? 'bg-white/[0.05] border-white/15 text-slate-100 hover:bg-white/[0.1]'
                                      : 'bg-white border-stone-300 text-slate-900 hover:bg-stone-100'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          )}

                        {/* 1-Tap Seller Escalation for Unknown Questions */}
                        {!isCustomer && msg.canEscalateToSeller && (
                          <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => handleEscalateQuestion(msg.id)}
                              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                                isDark
                                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                                  : 'bg-slate-900 text-white hover:bg-slate-800'
                              }`}
                            >
                              {isOnline
                                ? 'Send Question to Seller'
                                : 'Save Question for Seller (Syncs When Online)'}
                            </button>
                          </div>
                        )}

                        {!isCustomer && msg.escalatedQuestionId && (
                          <div className="mt-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {isOnline
                                ? `Saved to ${pkg.businessProfile.businessName}'s review queue for a verified reply.`
                                : 'Saved offline locally — will sync to the seller automatically when internet returns.'}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Subtle Source Line & Listen Control */}
                      {!isCustomer && (
                        <div className={`mt-1.5 px-1 flex items-center gap-3 text-[11px] ${mutedText}`}>
                          <span>{msg.sourceLabel || 'Verified Knowledge'}</span>
                          <button
                            type="button"
                            onClick={() => handleSpeakMessage(msg)}
                            className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white font-medium transition-colors"
                          >
                            <Volume2 className="w-3 h-3" />
                            Listen
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Live Spoken Transcript Bubble */}
                {isListening && interimText && (
                  <div className="flex flex-col items-end">
                    <div
                      className={`max-w-[88%] sm:max-w-[82%] rounded-2xl rounded-br-sm px-4 py-2.5 text-sm leading-relaxed border ${
                        isDark
                          ? 'bg-white/[0.08] border-white/15 text-slate-100'
                          : 'bg-slate-900/85 border-slate-700 text-white'
                      }`}
                    >
                      <p className="italic">“{interimText}”</p>
                    </div>
                    <span className={`mt-1 px-1 text-[11px] ${mutedText}`}>
                      {language === 'lg' ? 'Oyogera kati...' : 'Speaking live...'}
                    </span>
                  </div>
                )}

                {/* Subtle Inline Starter Prompts on Fresh Conversation (Zero Scrollbar Sticks) */}
                {messages.length <= 2 && starterQuestions.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {starterQuestions.slice(0, 4).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSendQuestion(q)}
                        className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                          isDark
                            ? 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white'
                            : 'bg-[#faf8f4] border-stone-200 text-stone-700 hover:bg-stone-100 hover:text-slate-900'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Bottom Floating Stage INSIDE the Chat Itself (Matches Exact Chat Surface — Zero Dark Blue Box!) */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 pt-10 pb-[max(0.75rem,env(safe-area-inset-bottom))] px-4 bg-gradient-to-t ${
                isDark
                  ? 'from-[#10131b] via-[#10131b]/95 to-transparent'
                  : 'from-white via-white/95 to-transparent'
              }`}
            >
              <div className="pointer-events-auto max-w-2xl mx-auto flex flex-col items-center gap-2">
                {voiceNotice && (
                  <div
                    className={`w-full rounded-xl border px-3.5 py-2 text-xs flex items-center justify-between gap-2 ${
                      isDark
                        ? 'bg-[#171b26] border-white/10 text-slate-300'
                        : 'bg-stone-100 border-stone-200 text-stone-700'
                    }`}
                  >
                    <span>{voiceNotice}</span>
                    <button
                      type="button"
                      onClick={() => setVoiceNotice(null)}
                      className="text-xs font-semibold underline shrink-0"
                    >
                      Close
                    </button>
                  </div>
                )}

                {voiceModeOpen ? (
                  <OfflineVoiceOrbDock
                    minimalVoiceFirst
                    phase={voicePhase}
                    micLevel={micLevel}
                    speechPulse={speechPulse}
                    language={language}
                    autoSenseEnabled={autoSenseEnabled}
                    modeCaption={
                      activeVoiceLabel
                        ? activeVoiceLabel
                        : activeMicLabel ||
                          (language === 'lg'
                            ? 'Luganda · Offline AI'
                            : 'Ugandan English · Offline AI')
                    }
                    agentName={pkg.settings.agentName || 'Store AI'}
                    isDark={isDark}
                    onOrbTap={handleVoiceOrbTap}
                    onToggleMute={handleToggleVoiceMute}
                    onToggleAutoSense={handleToggleAutoSense}
                    onChangeLanguage={handleSwitchLanguage}
                    onQuickVisualAction={(prompt) => {
                      stopAllMicStreams();
                      stopLocalSpeech();
                      setIsSpeaking(false);
                      handleSendQuestion(prompt, undefined, { fromVoice: true });
                    }}
                    onClose={handleCloseVoiceMode}
                  />
                ) : (
                  <div className={`w-full pb-0.5 ${hasCornerNavArrows ? 'px-12 sm:px-16' : ''}`}>
                    {/* Hidden real file inputs for + attachment */}
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleFilesSelected(e.target.files);
                        e.currentTarget.value = '';
                      }}
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleFilesSelected(e.target.files);
                        e.currentTarget.value = '';
                      }}
                    />

                    <div className="relative">
                      {/* Clean Upward Attachment Popover */}
                      {attachMenuOpen && (
                        <div
                          className={`absolute bottom-full left-0 mb-2 w-56 rounded-2xl border p-1.5 shadow-xl z-30 ${
                            isDark
                              ? 'bg-[#151926] border-white/12 text-slate-100'
                              : 'bg-white border-stone-200 text-slate-900'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => imageInputRef.current?.click()}
                            className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 transition-colors ${
                              isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-stone-100'
                            }`}
                          >
                            <ImageIcon className="w-4 h-4 text-sky-500 shrink-0" />
                            <span>Attach Photo or Screenshot</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 transition-colors ${
                              isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-stone-100'
                            }`}
                          >
                            <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                            <span>Attach Document or Receipt</span>
                          </button>
                          {activeProduct && (
                            <button
                              type="button"
                              onClick={handleAttachActiveProduct}
                              className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 transition-colors ${
                                isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-stone-100'
                              }`}
                            >
                              <Package className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span className="truncate">Attach {activeProduct.name}</span>
                            </button>
                          )}
                        </div>
                      )}

                      {/* High-End Message Chat Bar with + Attachment & Inline Voice Chat Circle Link */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSendQuestion(inputText);
                        }}
                        className={`rounded-[22px] border transition-colors ${
                          isDark
                            ? 'bg-[#161a24] border-white/[0.12] focus-within:border-white/[0.24] shadow-[0_12px_34px_-12px_rgba(0,0,0,0.75)]'
                            : 'bg-white border-stone-200/95 focus-within:border-stone-400 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.16)]'
                        }`}
                      >
                        {/* Queued Attachment Previews */}
                        {pendingAttachments.length > 0 && (
                          <div
                            className={`px-3 pt-2.5 pb-1.5 flex flex-wrap gap-2 border-b ${
                              isDark ? 'border-white/[0.07]' : 'border-stone-200/70'
                            }`}
                          >
                            {pendingAttachments.map((att) => (
                              <div
                                key={att.id}
                                className={`inline-flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl border text-xs ${
                                  isDark
                                    ? 'bg-white/[0.05] border-white/10 text-slate-200'
                                    : 'bg-stone-100 border-stone-200 text-slate-800'
                                }`}
                              >
                                {att.kind === 'image' && att.previewUrl ? (
                                  <img
                                    src={att.previewUrl}
                                    alt={att.name}
                                    referrerPolicy="no-referrer"
                                    className="w-6 h-6 rounded-md object-cover shrink-0"
                                  />
                                ) : (
                                  <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                                )}
                                <span className="max-w-[120px] truncate font-medium">
                                  {att.name}
                                </span>
                                <span className="text-[10px] opacity-60 tabular-nums shrink-0">
                                  {att.sizeLabel}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveAttachment(att.id)}
                                  aria-label={`Remove ${att.name}`}
                                  className="w-4 h-4 rounded-full inline-flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/15"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="p-1.5 flex items-center gap-1.5">
                          {/* Plus Attachment Button */}
                          <button
                            type="button"
                            onClick={() => setAttachMenuOpen((open) => !open)}
                            aria-label="Add attachment"
                            title="Attach photo, document, or product"
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-95 ${
                              attachMenuOpen
                                ? isDark
                                  ? 'bg-white text-slate-950 rotate-45'
                                  : 'bg-slate-900 text-white rotate-45'
                                : isDark
                                ? 'bg-white/[0.07] hover:bg-white/[0.13] text-slate-200'
                                : 'bg-stone-100 hover:bg-stone-200 text-slate-700'
                            }`}
                          >
                            <Plus className="w-4 h-4" strokeWidth={2.2} />
                          </button>

                          {/* Message Input */}
                          <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onFocus={() => setAttachMenuOpen(false)}
                            placeholder={
                              language === 'lg'
                                ? 'Wandiika obubaka oba ekibuuzo...'
                                : 'Message about price, specs, warranty, or delivery...'
                            }
                            className="flex-1 min-w-0 bg-transparent px-2 py-2.5 text-sm outline-none placeholder:text-stone-400 dark:placeholder:text-slate-500"
                          />

                          {isSpeaking && (
                            <button
                              type="button"
                              onClick={() => {
                                stopLocalSpeech();
                                setIsSpeaking(false);
                              }}
                              className="h-9 px-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                            >
                              <Square className="w-3 h-3 fill-current" />
                              <span>Stop</span>
                            </button>
                          )}

                          {messages.length > 1 && !inputText.trim() && pendingAttachments.length === 0 && (
                            <button
                              type="button"
                              onClick={handleResetConversation}
                              title="Reset conversation"
                              aria-label="Reset conversation"
                              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                isDark
                                  ? 'text-slate-400 hover:bg-white/[0.08] hover:text-slate-100'
                                  : 'text-stone-400 hover:bg-stone-100 hover:text-slate-800'
                              }`}
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}

                          {/* Voice Chat Circle Hyperlink Directly on the Message Bar */}
                          <button
                            type="button"
                            onClick={handleOpenVoiceOrb}
                            title="Open Voice Chat Circle"
                            aria-label="Open Voice Chat"
                            className={`h-10 px-3 rounded-full inline-flex items-center gap-1.5 shrink-0 transition-all active:scale-95 border whitespace-nowrap ${
                              isDark
                                ? 'bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-emerald-500/15 border-sky-400/35 text-sky-100 hover:border-sky-300/60 hover:brightness-110'
                                : 'bg-gradient-to-br from-sky-50 via-indigo-50 to-emerald-50 border-indigo-200 text-indigo-900 hover:border-indigo-300'
                            }`}
                          >
                            <span className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-500 via-indigo-500 to-emerald-500 flex items-center justify-center text-white shadow-xs shrink-0">
                              <AudioLines className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs font-semibold hidden sm:inline">Voice</span>
                          </button>

                          {/* High-Contrast Send Button */}
                          {(inputText.trim().length > 0 || pendingAttachments.length > 0) && (
                            <button
                              type="submit"
                              aria-label="Send message"
                              title="Send message"
                              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-95 ${
                                isDark
                                  ? 'bg-slate-100 hover:bg-white text-slate-950'
                                  : 'bg-slate-900 hover:bg-slate-800 text-white'
                              }`}
                            >
                              <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
                            </button>
                          )}
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Left & Right Bottom Page-Navigation Action Arrows (Radar-Style, No Radar Bar) */}
      {hasCornerNavArrows && (
        <>
          {onStepPrev && (
            <button
              type="button"
              onPointerDown={handleCornerArrowPointerDown}
              onPointerUp={handleCornerArrowPointerEnd}
              onPointerCancel={handleCornerArrowPointerEnd}
              onPointerLeave={handleCornerArrowPointerEnd}
              onClick={() => handleCornerArrowNavigate(onStepPrev)}
              aria-label="Previous inspection stage"
              title="Previous page"
              className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 sm:left-5 z-30 w-12 h-11 sm:w-14 sm:h-11 rounded-xl border flex items-center justify-center transition-all duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:focus-visible:ring-white/35 ${cornerArrowClasses}`}
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={2.4} />
            </button>
          )}

          {onStepNext && (
            <button
              type="button"
              onPointerDown={handleCornerArrowPointerDown}
              onPointerUp={handleCornerArrowPointerEnd}
              onPointerCancel={handleCornerArrowPointerEnd}
              onPointerLeave={handleCornerArrowPointerEnd}
              onClick={() => handleCornerArrowNavigate(onStepNext)}
              aria-label="Next inspection stage"
              title="Next page"
              className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 sm:right-5 z-30 w-12 h-11 sm:w-14 sm:h-11 rounded-xl border flex items-center justify-center transition-all duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:focus-visible:ring-white/35 ${cornerArrowClasses}`}
            >
              <ChevronRight className="w-6 h-6" strokeWidth={2.4} />
            </button>
          )}
        </>
      )}
    </div>
  );
};
