import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Database,
  Mic,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  AlertCircle,
  Check,
  X,
} from 'lucide-react';
import {
  deleteSellerPackageFromDb,
  saveSellerPackageToDb,
  saveUnansweredQuestion,
} from '../agent/indexedDbStore';
import { ensureSellerKnowledgeLoaded } from '../agent/knowledgeSources';
import {
  expandSellerQAVariantsWithGemini,
  prepareKnowledgeWithGemini,
} from '../agent/knowledgePrep';
import {
  buildPrioritizedReviewQueue,
  getThreeDayReviewStatus,
  type PrioritizedReviewTask,
} from '../agent/reviewScheduler';
import {
  inspectOfflineSpeechCapabilities,
  speakLocally,
  startOfflineVoiceInput,
  stopLocalSpeech,
  VOICE_PRESETS,
  type OfflineSpeechCapabilities,
} from '../agent/voiceAdapters';
import type {
  AgentVoiceSettings,
  KnowledgeIntentRecord,
  SellerCustomQA,
  SellerKnowledgePackage,
  UnansweredQuestionItem,
} from '../agent/types';

interface AutomatedAgentSellerPanelProps {
  pkg: SellerKnowledgePackage;
  unansweredItems: UnansweredQuestionItem[];
  isOnline: boolean;
  isDark: boolean;
  onPackageUpdated: (next: SellerKnowledgePackage) => void;
  onUnansweredUpdated: (next: UnansweredQuestionItem[]) => void;
}

type SellerSubTab = 'overview' | 'qa' | 'review' | 'voice';

export const AutomatedAgentSellerPanel: React.FC<AutomatedAgentSellerPanelProps> = ({
  pkg,
  unansweredItems,
  isOnline,
  isDark,
  onPackageUpdated,
  onUnansweredUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<SellerSubTab>('overview');
  const [syncing, setSyncing] = useState(false);
  const [preparingGemini, setPreparingGemini] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Settings form state
  const [agentName, setAgentName] = useState(pkg.settings.agentName);
  const [greetingEn, setGreetingEn] = useState(pkg.settings.greetingEn);
  const [greetingLg, setGreetingLg] = useState(pkg.settings.greetingLg);
  const [preferredLang, setPreferredLang] = useState(pkg.settings.preferredLanguage);

  // Custom Q&A composer
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newAnswerLg, setNewAnswerLg] = useState('');
  const [newProductId, setNewProductId] = useState('');
  const [expandingQA, setExpandingQA] = useState(false);

  // Review queue inline reply map
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>({});
  const [voiceListeningTaskId, setVoiceListeningTaskId] = useState<string | null>(null);

  // Speech capabilities
  const [speechCaps, setSpeechCaps] = useState<OfflineSpeechCapabilities>(() =>
    inspectOfflineSpeechCapabilities()
  );
  const [isSpeakingPreview, setIsSpeakingPreview] = useState(false);

  useEffect(() => {
    setAgentName(pkg.settings.agentName);
    setGreetingEn(pkg.settings.greetingEn);
    setGreetingLg(pkg.settings.greetingLg);
    setPreferredLang(pkg.settings.preferredLanguage);
  }, [pkg.sellerId, pkg.settings.agentName, pkg.settings.greetingEn, pkg.settings.greetingLg, pkg.settings.preferredLanguage]);

  useEffect(() => {
    const refreshVoices = () => setSpeechCaps(inspectOfflineSpeechCapabilities());
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
      };
    }
  }, []);

  const reviewStatus = useMemo(
    () => getThreeDayReviewStatus(pkg, unansweredItems),
    [pkg, unansweredItems]
  );
  const reviewQueue = useMemo(
    () => buildPrioritizedReviewQueue(pkg, unansweredItems),
    [pkg, unansweredItems]
  );

  const pendingDraftIntents = useMemo(
    () => pkg.intents.filter((i) => i.verificationStatus === 'auto_generated_awaiting_approval'),
    [pkg.intents]
  );

  const flash = (type: 'ok' | 'err', text: string) => {
    setStatusNotice({ type, text });
  };

  const persistPackage = async (next: SellerKnowledgePackage, message?: string) => {
    await saveSellerPackageToDb(next);
    onPackageUpdated(next);
    if (message) flash('ok', message);
  };

  const handleToggleActive = async () => {
    const next: SellerKnowledgePackage = {
      ...pkg,
      settings: {
        ...pkg.settings,
        isActive: !pkg.settings.isActive,
      },
    };
    await persistPackage(
      next,
      next.settings.isActive
        ? 'Automated Agent is now active for customers.'
        : 'Automated Agent paused.'
    );
  };

  const handleSaveIdentity = async () => {
    const next: SellerKnowledgePackage = {
      ...pkg,
      settings: {
        ...pkg.settings,
        agentName: agentName.trim() || `${pkg.businessProfile.businessName} Assistant`,
        greetingEn: greetingEn.trim() || pkg.settings.greetingEn,
        greetingLg: greetingLg.trim() || pkg.settings.greetingLg,
        preferredLanguage: preferredLang,
      },
    };
    await persistPackage(next, 'Agent profile & greetings saved locally.');
  };

  const handleLiveSync = async () => {
    setSyncing(true);
    try {
      const { pkg: refreshed } = await ensureSellerKnowledgeLoaded(pkg.sellerId, {
        forceSync: true,
      });
      onPackageUpdated(refreshed);
      flash(
        'ok',
        `Synchronized ${refreshed.products.length} verified product(s) & store profile into offline storage.`
      );
    } catch {
      flash('err', 'Could not refresh merchant data.');
    } finally {
      setSyncing(false);
    }
  };

  const handlePrepareWithGemini = async () => {
    if (!isOnline) {
      flash('err', 'Connect to the internet to run Gemini knowledge preparation.');
      return;
    }
    setPreparingGemini(true);
    try {
      const result = await prepareKnowledgeWithGemini(pkg);
      onPackageUpdated(result.updatedPackage);
      flash(
        'ok',
        `Prepared ${result.addedIntents.length} draft bilingual intent(s) awaiting your approval in Knowledge & Q&A.`
      );
      if (result.addedIntents.length > 0) {
        setActiveTab('qa');
      }
    } catch (err: any) {
      flash('err', err?.message || 'Gemini knowledge preparation failed.');
    } finally {
      setPreparingGemini(false);
    }
  };

  const handleAddCustomQA = async (withGeminiVariants: boolean) => {
    const q = newQuestion.trim();
    const a = newAnswer.trim();
    if (!q || !a) {
      flash('err', 'Please enter both the customer question and your verified answer.');
      return;
    }

    let variants: string[] = [q];
    let lgAnswer = newAnswerLg.trim();

    if (withGeminiVariants && isOnline) {
      setExpandingQA(true);
      try {
        const expanded = await expandSellerQAVariantsWithGemini(pkg.sellerId, q, a);
        variants = Array.from(new Set([q, ...expanded.questionVariants]));
        if (!lgAnswer && expanded.answerLg) lgAnswer = expanded.answerLg;
      } catch (err: any) {
        flash('err', err?.message || 'Saved without Gemini variants.');
      } finally {
        setExpandingQA(false);
      }
    }

    const now = Date.now();
    const entry: SellerCustomQA = {
      id: `qa-${now}`,
      sellerId: pkg.sellerId,
      productId: newProductId || undefined,
      question: q,
      questionVariants: variants,
      answer: a,
      answerLg: lgAnswer || undefined,
      language: lgAnswer ? 'both' : 'en',
      verificationStatus: 'seller_approved',
      createdAt: now,
      updatedAt: now,
    };

    const next: SellerKnowledgePackage = {
      ...pkg,
      version: pkg.version + 1,
      customQA: [entry, ...pkg.customQA],
      lastSyncedAt: now,
    };
    await persistPackage(next, 'Custom Q&A saved and immediately active offline.');
    setNewQuestion('');
    setNewAnswer('');
    setNewAnswerLg('');
    setNewProductId('');
  };

  const handleDeleteQA = async (qaId: string) => {
    const next: SellerKnowledgePackage = {
      ...pkg,
      version: pkg.version + 1,
      customQA: pkg.customQA.filter((q) => q.id !== qaId),
    };
    await persistPackage(next, 'Custom Q&A removed from offline knowledge pack.');
  };

  const handleApproveDraftIntent = async (intentRecord: KnowledgeIntentRecord) => {
    const next: SellerKnowledgePackage = {
      ...pkg,
      version: pkg.version + 1,
      intents: pkg.intents.map((i) =>
        i.id === intentRecord.id
          ? { ...i, verificationStatus: 'seller_approved', updatedAt: Date.now() }
          : i
      ),
    };
    await persistPackage(next, 'Draft intent approved and published to offline knowledge.');
  };

  const handleRejectDraftIntent = async (intentId: string) => {
    const next: SellerKnowledgePackage = {
      ...pkg,
      version: pkg.version + 1,
      intents: pkg.intents.filter((i) => i.id !== intentId),
    };
    await persistPackage(next, 'Draft intent discarded.');
  };

  const handleResolveReviewTask = async (task: PrioritizedReviewTask, skip = false) => {
    const now = Date.now();

    if (task.type === 'awaiting_approval_intent' && task.draftIntent) {
      if (skip) {
        await handleRejectDraftIntent(task.draftIntent.id);
      } else {
        await handleApproveDraftIntent(task.draftIntent);
      }
      return;
    }

    if (task.type === 'unanswered_question' && task.unansweredItem) {
      const reply = (draftReplies[task.id] || '').trim();
      if (!skip && !reply) {
        flash('err', 'Type a verified answer first, or tap Skip.');
        return;
      }

      const updatedItem: UnansweredQuestionItem = {
        ...task.unansweredItem,
        status: skip ? 'skipped' : 'answered',
        sellerAnswer: skip ? undefined : reply,
        answeredAt: now,
      };
      await saveUnansweredQuestion(updatedItem);
      onUnansweredUpdated(
        unansweredItems.map((u) => (u.id === updatedItem.id ? updatedItem : u))
      );

      if (!skip) {
        const newQa: SellerCustomQA = {
          id: `qa-review-${now}`,
          sellerId: pkg.sellerId,
          productId: task.unansweredItem.productId,
          question: task.unansweredItem.question,
          questionVariants: [task.unansweredItem.question],
          answer: reply,
          language: task.unansweredItem.language,
          verificationStatus: 'seller_approved',
          createdAt: now,
          updatedAt: now,
        };
        const nextPkg: SellerKnowledgePackage = {
          ...pkg,
          version: pkg.version + 1,
          customQA: [newQa, ...pkg.customQA],
          lastReviewCompletedAt: now,
          lastSyncedAt: now,
        };
        await persistPackage(nextPkg, 'Answer approved & added to offline merchant Q&A.');
      } else {
        flash('ok', 'Question skipped from active review queue.');
      }
      return;
    }

    if (task.type === 'missing_policy' && task.policyField) {
      if (skip) {
        const nextPkg: SellerKnowledgePackage = {
          ...pkg,
          missingPolicyFields: pkg.missingPolicyFields.filter((f) => f !== task.policyField),
        };
        await persistPackage(nextPkg, 'Policy reminder dismissed.');
        return;
      }
      const reply = (draftReplies[task.id] || '').trim();
      if (!reply) {
        flash('err', 'Please type your store policy answer before saving.');
        return;
      }
      const newQa: SellerCustomQA = {
        id: `qa-policy-${now}`,
        sellerId: pkg.sellerId,
        question: `What is your ${task.policyField.toLowerCase()}?`,
        questionVariants: [
          task.policyField.toLowerCase(),
          `what is your ${task.policyField.toLowerCase()}`,
          `tell me about ${task.policyField.toLowerCase()}`,
        ],
        answer: reply,
        language: 'en',
        verificationStatus: 'seller_approved',
        createdAt: now,
        updatedAt: now,
      };
      const nextPkg: SellerKnowledgePackage = {
        ...pkg,
        version: pkg.version + 1,
        customQA: [newQa, ...pkg.customQA],
        missingPolicyFields: pkg.missingPolicyFields.filter((f) => f !== task.policyField),
        lastReviewCompletedAt: now,
        lastSyncedAt: now,
      };
      await persistPackage(nextPkg, `Saved verified policy for "${task.policyField}".`);
    }
  };

  const handleVoiceDictateTask = (taskId: string) => {
    if (voiceListeningTaskId === taskId) {
      setVoiceListeningTaskId(null);
      return;
    }
    setVoiceListeningTaskId(taskId);
    startOfflineVoiceInput(preferredLang, {
      onTranscript: (text) => {
        setDraftReplies((prev) => ({
          ...prev,
          [taskId]: prev[taskId] ? `${prev[taskId]} ${text}` : text,
        }));
        setVoiceListeningTaskId(null);
      },
      onUnavailable: (reason) => {
        setVoiceListeningTaskId(null);
        flash('err', reason);
      },
      onEnd: () => setVoiceListeningTaskId(null),
    });
  };

  const handleUpdateVoice = async (patch: Partial<AgentVoiceSettings>) => {
    const next: SellerKnowledgePackage = {
      ...pkg,
      settings: {
        ...pkg.settings,
        voice: {
          ...pkg.settings.voice,
          ...patch,
        },
      },
    };
    await persistPackage(next);
  };

  const handlePreviewVoice = () => {
    const sample =
      pkg.settings.voice.language === 'lg'
        ? pkg.settings.greetingLg
        : pkg.settings.greetingEn;
    const result = speakLocally(sample, pkg.settings.voice, pkg.settings.voice.language, {
      onStart: () => setIsSpeakingPreview(true),
      onEnd: () => setIsSpeakingPreview(false),
      onError: (msg) => {
        setIsSpeakingPreview(false);
        flash('err', msg);
      },
    });
    if (!result.spoken && result.reason) {
      flash('err', result.reason);
    }
  };

  const handleClearLocalCache = async () => {
    await deleteSellerPackageFromDb(pkg.sellerId);
    const { pkg: clean } = await ensureSellerKnowledgeLoaded(pkg.sellerId, { forceSync: true });
    onPackageUpdated(clean);
    flash('ok', 'Local offline cache cleared and rebuilt from live verified store data.');
  };

  const cardSurface = isDark
    ? 'bg-[#0f1626] border-slate-800/80 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900';
  const inputSurface = isDark
    ? 'bg-[#090e1a] border-slate-700/80 text-slate-100 placeholder:text-slate-500'
    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400';
  const subtleText = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="space-y-4">
      {/* 3-Day Review Alert Banner */}
      {reviewStatus.isDue && (
        <div
          className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isDark
              ? 'bg-amber-950/30 border-amber-500/30 text-amber-200'
              : 'bg-amber-50 border-amber-300/80 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 mt-0.5 shrink-0 text-amber-500" />
            <div>
              <p className="text-sm font-semibold">
                3-Day Knowledge Improvement Check-In Ready ({reviewStatus.totalPendingTasks} item
                {reviewStatus.totalPendingTasks === 1 ? '' : 's'})
              </p>
              <p className={`text-xs mt-0.5 ${isDark ? 'text-amber-200/80' : 'text-amber-800'}`}>
                {reviewStatus.unansweredCount} unanswered customer question(s),{' '}
                {reviewStatus.awaitingApprovalCount} draft(s) awaiting approval, and{' '}
                {reviewStatus.missingPolicyCount} missing store detail(s).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('review')}
            className="px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-semibold shrink-0 transition-colors"
          >
            Open Review Queue
          </button>
        </div>
      )}

      {/* Status Toast */}
      {statusNotice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
            statusNotice.type === 'ok'
              ? isDark
                ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : isDark
              ? 'bg-rose-950/30 border-rose-500/30 text-rose-200'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <span className="flex items-center gap-2">
            {statusNotice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            {statusNotice.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="p-1 opacity-70 hover:opacity-100"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Clean Underline Sub-Navigation */}
      <div
        className={`flex items-center gap-1 overflow-x-auto border-b ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        {(
          [
            { id: 'overview', label: 'Overview & Sync' },
            {
              id: 'qa',
              label: `Knowledge & Q&A (${pkg.customQA.length + pendingDraftIntents.length})`,
            },
            {
              id: 'review',
              label: `3-Day Review (${reviewQueue.length})`,
            },
            { id: 'voice', label: 'Voice Settings' },
          ] as Array<{ id: SellerSubTab; label: string }>
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                active
                  ? isDark
                    ? 'border-sky-400 text-sky-300'
                    : 'border-slate-900 text-slate-900'
                  : isDark
                  ? 'border-transparent text-slate-400 hover:text-slate-200'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & SYNC */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${cardSurface}`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold">Seller Agent Configuration</h3>
                <p className={`text-xs mt-0.5 ${subtleText}`}>
                  Strictly isolated to {pkg.businessProfile.businessName} ({pkg.sellerId})
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleActive}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  pkg.settings.isActive
                    ? isDark
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : isDark
                    ? 'bg-slate-800 border-slate-700 text-slate-300'
                    : 'bg-slate-100 border-slate-300 text-slate-700'
                }`}
              >
                {pkg.settings.isActive ? 'Agent Active' : 'Agent Paused'}
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Assistant Display Name</label>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500/40 ${inputSurface}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Default Language</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['en', 'lg'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setPreferredLang(lang)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                        preferredLang === lang
                          ? isDark
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-slate-900 border-slate-900 text-white'
                          : inputSurface
                      }`}
                    >
                      {lang === 'en' ? 'English (Default)' : 'Luganda (Default)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">English Greeting</label>
                <textarea
                  rows={2}
                  value={greetingEn}
                  onChange={(e) => setGreetingEn(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500/40 ${inputSurface}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Luganda Greeting</label>
                <textarea
                  rows={2}
                  value={greetingLg}
                  onChange={(e) => setGreetingLg(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500/40 ${inputSurface}`}
                />
              </div>

              <button
                type="button"
                onClick={handleSaveIdentity}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  isDark
                    ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                Save Agent Settings
              </button>
            </div>
          </div>

          <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${cardSurface}`}>
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <Database className="w-4 h-4 text-sky-500" />
                Offline Knowledge Package
              </h3>
              <p className={`text-xs mt-1 ${subtleText}`}>
                Customer chats run 100% locally from IndexedDB — zero cloud AI cost per reply.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className={`rounded-xl border p-3 ${inputSurface}`}>
                <div className={`text-[11px] ${subtleText}`}>Synced Products</div>
                <div className="text-lg font-bold mt-0.5">{pkg.products.length}</div>
              </div>
              <div className={`rounded-xl border p-3 ${inputSurface}`}>
                <div className={`text-[11px] ${subtleText}`}>Verified Intents</div>
                <div className="text-lg font-bold mt-0.5">
                  {pkg.intents.filter((i) => i.verificationStatus !== 'auto_generated_awaiting_approval').length}
                </div>
              </div>
              <div className={`rounded-xl border p-3 ${inputSurface}`}>
                <div className={`text-[11px] ${subtleText}`}>Approved Q&As</div>
                <div className="text-lg font-bold mt-0.5">{pkg.customQA.length}</div>
              </div>
              <div className={`rounded-xl border p-3 ${inputSurface}`}>
                <div className={`text-[11px] ${subtleText}`}>Offline Footprint</div>
                <div className="text-lg font-bold mt-0.5">
                  {(pkg.packageSizeBytes / 1024).toFixed(1)} KB
                </div>
              </div>
            </div>

            <div className={`text-xs space-y-1 ${subtleText}`}>
              <p>
                Last synchronized:{' '}
                <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>
                  {new Date(pkg.lastSyncedAt).toLocaleString()}
                </strong>
              </p>
              <p>
                Next 3-day review check-in:{' '}
                <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>
                  {reviewStatus.isDue
                    ? 'Due now'
                    : `In ${reviewStatus.hoursRemaining} hour(s)`}
                </strong>
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleLiveSync}
                disabled={syncing}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold transition-colors ${
                  isDark
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900'
                }`}
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Syncing Live Store Data...' : 'Sync Catalogue, Showroom & Profile Now'}
              </button>

              <button
                type="button"
                onClick={handlePrepareWithGemini}
                disabled={preparingGemini || !isOnline}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 ${
                  isDark
                    ? 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200'
                    : 'bg-sky-600 hover:bg-sky-700 text-white'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                {preparingGemini
                  ? 'Preparing Bilingual Variants with Gemini...'
                  : 'Prepare & Enrich Offline Pack (Gemini Setup Only)'}
              </button>

              <p className={`text-[11px] leading-relaxed ${subtleText}`}>
                Gemini only runs here during setup to generate English & Luganda phrasing variants from your verified store facts. Auto-generated drafts require your approval before going live.
              </p>

              <button
                type="button"
                onClick={handleClearLocalCache}
                className={`w-full py-2 text-xs font-medium underline underline-offset-4 ${subtleText} hover:text-rose-500`}
              >
                Clear & Rebuild Local Offline Cache
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KNOWLEDGE & CUSTOM Q&A */}
      {activeTab === 'qa' && (
        <div className="space-y-4">
          {/* Unapproved Gemini Drafts Gate */}
          {pendingDraftIntents.length > 0 && (
            <div className={`rounded-2xl border p-5 space-y-3 ${cardSurface}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-amber-500">
                  Auto-Generated Drafts Awaiting Your Approval ({pendingDraftIntents.length})
                </h3>
                <span className={`text-[11px] ${subtleText}`}>Hidden from customers until approved</span>
              </div>
              <div className="space-y-2.5">
                {pendingDraftIntents.map((draft) => (
                  <div key={draft.id} className={`rounded-xl border p-3.5 space-y-2 ${inputSurface}`}>
                    <div className="text-xs font-semibold">
                      Variants: {draft.questionVariants.slice(0, 4).join(' · ')}
                    </div>
                    <p className="text-xs leading-relaxed">
                      <strong>EN:</strong> {draft.answerTemplate}
                    </p>
                    {draft.answerTemplateLg && (
                      <p className={`text-xs leading-relaxed ${subtleText}`}>
                        <strong>LG:</strong> {draft.answerTemplateLg}
                      </p>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleApproveDraftIntent(draft)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve & Publish Offline
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectDraftIntent(draft.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                          isDark ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-700'
                        }`}
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add Custom Q&A Form */}
          <div className={`rounded-2xl border p-5 space-y-3.5 ${cardSurface}`}>
            <div>
              <h3 className="text-base font-bold">Add Verified Seller Q&A</h3>
              <p className={`text-xs mt-0.5 ${subtleText}`}>
                Seller-approved Q&A takes highest priority during offline customer matching.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Customer Question</label>
                <input
                  type="text"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="e.g. Do you deliver to Entebbe?"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputSurface}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Link to Product (Optional)</label>
                <select
                  value={newProductId}
                  onChange={(e) => setNewProductId(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputSurface}`}
                >
                  <option value="">General Store Policy / All Products</option>
                  {pkg.products.map((p) => (
                    <option key={p.productId} value={p.productId}>
                      {p.name} ({p.priceFormatted})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Verified Answer (English)</label>
              <textarea
                rows={2}
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                placeholder="Write the exact verified fact your assistant should share..."
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputSurface}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Verified Answer in Luganda (Optional)
              </label>
              <textarea
                rows={2}
                value={newAnswerLg}
                onChange={(e) => setNewAnswerLg(e.target.value)}
                placeholder="Optional Luganda translation (or click Save + Generate EN/LG Variants)"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputSurface}`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleAddCustomQA(false)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold ${
                  isDark ? 'bg-sky-500 text-slate-950' : 'bg-slate-900 text-white'
                }`}
              >
                <Plus className="w-4 h-4" />
                Save & Approve Offline
              </button>
              <button
                type="button"
                disabled={!isOnline || expandingQA}
                onClick={() => handleAddCustomQA(true)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold disabled:opacity-50 ${
                  isDark
                    ? 'border-sky-400/40 text-sky-200 hover:bg-sky-500/15'
                    : 'border-sky-600 text-sky-700 hover:bg-sky-50'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                {expandingQA ? 'Generating Variants...' : 'Save + Generate EN/LG Variants'}
              </button>
            </div>
          </div>

          {/* Saved Custom Q&A List */}
          <div className={`rounded-2xl border p-5 space-y-3 ${cardSurface}`}>
            <h3 className="text-sm font-bold">
              Published Seller Q&As ({pkg.customQA.length})
            </h3>
            {pkg.customQA.length === 0 ? (
              <p className={`text-xs ${subtleText}`}>
                No custom Q&As added yet. Built-in verified facts from your store profile, catalogue, and 3D showroom are already active.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pkg.customQA.map((qa) => (
                  <div
                    key={qa.id}
                    className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${inputSurface}`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{qa.question}</span>
                      </div>
                      <p className="text-xs leading-relaxed">{qa.answer}</p>
                      {qa.answerLg && (
                        <p className={`text-xs ${subtleText}`}>
                          <strong>Luganda:</strong> {qa.answerLg}
                        </p>
                      )}
                      {qa.questionVariants.length > 1 && (
                        <p className={`text-[11px] ${subtleText}`}>
                          Matched phrasings: {qa.questionVariants.slice(0, 5).join(' · ')}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteQA(qa.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-500 shrink-0"
                      aria-label="Delete Q&A"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: THREE-DAY REVIEW QUEUE */}
      {activeTab === 'review' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${cardSurface}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold">3-Day Knowledge Improvement Queue</h3>
              <p className={`text-xs mt-0.5 ${subtleText}`}>
                Prioritized unanswered customer questions, unapproved drafts, and missing business policies.
                Product price & stock edits sync immediately without waiting 3 days.
              </p>
            </div>
            <div className={`text-xs font-medium ${subtleText}`}>
              {reviewStatus.isDue
                ? 'Review cycle active'
                : `Next reminder in ${reviewStatus.hoursRemaining}h`}
            </div>
          </div>

          {reviewQueue.length === 0 ? (
            <div className={`rounded-xl border p-6 text-center space-y-1.5 ${inputSurface}`}>
              <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
              <p className="text-sm font-semibold">All review items are up to date</p>
              <p className={`text-xs ${subtleText}`}>
                Unanswered customer questions and missing store policies will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviewQueue.map((task) => (
                <div key={task.id} className={`rounded-xl border p-4 space-y-3 ${inputSurface}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                        {task.type === 'unanswered_question'
                          ? 'Unanswered Customer Question'
                          : task.type === 'awaiting_approval_intent'
                          ? 'Draft Awaiting Approval'
                          : 'Missing Business Detail'}
                      </div>
                      <h4 className="text-sm font-bold mt-0.5">{task.title}</h4>
                      <p className={`text-xs mt-0.5 ${subtleText}`}>{task.subtitle}</p>
                    </div>
                  </div>

                  {task.type === 'awaiting_approval_intent' && task.draftIntent ? (
                    <div className="space-y-2 text-xs">
                      <p>
                        <strong>EN:</strong> {task.draftIntent.answerTemplate}
                      </p>
                      {task.draftIntent.answerTemplateLg && (
                        <p className={subtleText}>
                          <strong>LG:</strong> {task.draftIntent.answerTemplateLg}
                        </p>
                      )}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleResolveReviewTask(task, false)}
                          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Approve & Publish
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveReviewTask(task, true)}
                          className={`px-3.5 py-2 rounded-lg border text-xs font-semibold ${
                            isDark ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-700'
                          }`}
                        >
                          Discard
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-2">
                        <textarea
                          rows={2}
                          value={draftReplies[task.id] || ''}
                          onChange={(e) =>
                            setDraftReplies((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                          placeholder="Type your verified seller answer..."
                          className={`flex-1 rounded-xl border px-3 py-2 text-xs outline-none ${
                            isDark
                              ? 'bg-[#070b14] border-slate-700 text-slate-100'
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => handleVoiceDictateTask(task.id)}
                          title={
                            speechCaps.offlineAsrSupported
                              ? 'Dictate answer offline'
                              : speechCaps.offlineAsrReason
                          }
                          className={`p-2.5 rounded-xl border shrink-0 ${
                            voiceListeningTaskId === task.id
                              ? 'bg-rose-500 text-white border-rose-500'
                              : isDark
                              ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                              : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleResolveReviewTask(task, false)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                            isDark ? 'bg-sky-500 text-slate-950' : 'bg-slate-900 text-white'
                          }`}
                        >
                          Save & Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveReviewTask(task, true)}
                          className={`px-3.5 py-2 rounded-lg border text-xs font-semibold ${
                            isDark ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-700'
                          }`}
                        >
                          Skip
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: HONEST OFFLINE VOICE SETTINGS */}
      {activeTab === 'voice' && (
        <div className={`rounded-2xl border p-5 space-y-5 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-sky-500" />
                Offline On-Device Voice Settings
              </h3>
              <p className={`text-xs mt-0.5 ${subtleText}`}>
                Only verified local voices installed on this device (`localService = true`) are shown.
                Cloud TTS is never silently used as an offline voice.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleUpdateVoice({ enabled: !pkg.settings.voice.enabled })}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                pkg.settings.voice.enabled
                  ? isDark
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : inputSurface
              }`}
            >
              {pkg.settings.voice.enabled ? 'Auto-Read On' : 'Auto-Read Off'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Installed On-Device Voices ({speechCaps.allLocalVoices.length})
              </label>
              {speechCaps.allLocalVoices.length === 0 ? (
                <div className={`rounded-xl border p-3.5 text-xs leading-relaxed ${inputSurface}`}>
                  No verified offline local TTS voice packs were reported by this browser/OS.
                  Text conversation remains 100% offline. Install OS offline speech packs on Android, iOS, macOS, or Windows to enable spoken replies.
                </div>
              ) : (
                <select
                  value={pkg.settings.voice.voiceURI}
                  onChange={(e) => handleUpdateVoice({ voiceURI: e.target.value })}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputSurface}`}
                >
                  <option value="">System Default Local Voice</option>
                  {speechCaps.allLocalVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              )}
              {speechCaps.localLugandaVoices.length === 0 && (
                <p className={`text-[11px] mt-1.5 ${subtleText}`}>
                  Luganda offline voice pack status: Not installed on this browser/OS. Luganda text answers work fully offline; spoken Luganda requires a device-installed Luganda TTS engine.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Voice Tone Preset</label>
              <div className="grid grid-cols-3 gap-2">
                {(['friendly', 'calm', 'professional'] as const).map((presetKey) => {
                  const preset = VOICE_PRESETS[presetKey];
                  const active = pkg.settings.voice.preset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() =>
                        handleUpdateVoice({
                          preset: presetKey,
                          rate: preset.rate,
                          pitch: preset.pitch,
                        })
                      }
                      className={`py-2.5 px-2 rounded-xl border text-xs font-semibold transition-colors ${
                        active
                          ? isDark
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-slate-900 border-slate-900 text-white'
                          : inputSurface
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span>Speaking Speed</span>
                <span>{pkg.settings.voice.rate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.35}
                step={0.05}
                value={pkg.settings.voice.rate}
                onChange={(e) => handleUpdateVoice({ rate: Number(e.target.value) })}
                className="w-full accent-sky-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span>Voice Pitch</span>
                <span>{pkg.settings.voice.pitch.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.2}
                step={0.04}
                value={pkg.settings.voice.pitch}
                onChange={(e) => handleUpdateVoice({ pitch: Number(e.target.value) })}
                className="w-full accent-sky-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePreviewVoice}
              disabled={!speechCaps.localTtsSupported}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-50 ${
                isDark ? 'bg-sky-500 text-slate-950' : 'bg-slate-900 text-white'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              Preview Local Voice
            </button>
            {isSpeakingPreview && (
              <button
                type="button"
                onClick={() => {
                  stopLocalSpeech();
                  setIsSpeakingPreview(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                <Square className="w-3.5 h-3.5" />
                Stop Audio
              </button>
            )}
          </div>

          {/* Honest Offline Microphone / ASR Status */}
          <div className={`rounded-xl border p-3.5 text-xs space-y-1 ${inputSurface}`}>
            <div className="font-semibold flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-sky-500" />
              Voice Input (Speech-to-Text):{' '}
              <span>
                {speechCaps.offlineAsrSupported
                  ? 'On-Device Offline Ready'
                  : speechCaps.micSupported
                  ? 'Browser Mic Ready (Online) · Offline Text Active'
                  : 'Text Fallback Active'}
              </span>
            </div>
            <p className={subtleText}>{speechCaps.offlineAsrReason}</p>
          </div>
        </div>
      )}
    </div>
  );
};
