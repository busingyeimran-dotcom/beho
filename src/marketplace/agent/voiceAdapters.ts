import type { AgentLanguage } from './agentConfig';
import type { AgentVoiceSettings } from './types';
import {
  decodeSpokenLugandaAndUgandan,
  formatSpokenTranscriptForDisplay,
  pickAccentVoice,
  prepareSpeechForAccent,
} from './lugandaSpeechPipeline';

export interface LocalVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: true;
  isDefault: boolean;
}

export interface StudioVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

/**
 * Lists installed on-device & system voices sorted with Bantu/East African and Commonwealth
 * voices first so the user can inspect or pick the exact base voice that best matches their timbre.
 */
export function listAvailableVoicesForStudio(): StudioVoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const raw = window.speechSynthesis.getVoices() || [];
  const seen = new Set<string>();
  const deduped: StudioVoiceOption[] = [];

  for (const v of raw) {
    if (!v.voiceURI || seen.has(v.voiceURI)) continue;
    seen.add(v.voiceURI);
    deduped.push({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      localService: Boolean(v.localService),
    });
  }

  const scoreVoice = (v: StudioVoiceOption): number => {
    const lang = v.lang.toLowerCase();
    let score = v.localService ? 100 : 0;
    if (lang.startsWith('lg')) score += 60;
    else if (lang.startsWith('sw')) score += 55;
    else if (/^en-(ug|ke|tz|rw)/.test(lang)) score += 50;
    else if (/^en-(za|ng|gh|gb)/.test(lang)) score += 40;
    else if (/^en/.test(lang)) score += 25;
    return score;
  };

  return deduped.sort((a, b) => scoreVoice(b) - scoreVoice(a) || a.name.localeCompare(b.name));
}

export type VoiceRecognitionMode =
  | 'native_offline'
  | 'browser_ondevice'
  | 'browser_online'
  | 'unsupported';

export type VoicePlaybackMode = 'local_offline' | 'system_voice' | 'unsupported';

export interface OfflineSpeechCapabilities {
  localTtsSupported: boolean;
  ttsSupported: boolean;
  localEnglishVoices: LocalVoiceOption[];
  localLugandaVoices: LocalVoiceOption[];
  allLocalVoices: LocalVoiceOption[];
  offlineAsrSupported: boolean;
  micSupported: boolean;
  recognitionMode: VoiceRecognitionMode;
  offlineAsrReason: string;
}

export const VOICE_PRESETS: Record<
  AgentVoiceSettings['preset'],
  { label: string; rate: number; pitch: number }
> = {
  friendly: { label: 'Friendly', rate: 1.04, pitch: 1.08 },
  calm: { label: 'Calm', rate: 0.92, pitch: 0.96 },
  professional: { label: 'Professional', rate: 1.0, pitch: 1.0 },
};

let activeSpeechSessionId = 0;
let activeSpeechTimer: ReturnType<typeof setTimeout> | null = null;
let activeWatchdogTimer: ReturnType<typeof setTimeout> | null = null;

function getSpeechRecognitionCtor(): any {
  if (typeof window === 'undefined') return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
}

function supportsProcessLocally(ctor: any): boolean {
  if (!ctor) return false;
  try {
    if (typeof ctor.available === 'function') return true;
    if (typeof ctor.prototype === 'object' && 'processLocally' in ctor.prototype) return true;
  } catch {
    // Ignore prototype inspection errors
  }
  return false;
}

function getPreferredLangTag(language: AgentLanguage, forNativeBridge = false): string {
  if (language === 'lg') {
    // Native Android/iOS offline ASR bridges can use `lg-UG` directly.
    // Standard browser Web Speech API silently drops unsupported `lg-UG` back to `en-US`
    // (causing English autocorrect!). Using East African Bantu (`sw-KE`) gives pure 5-vowel
    // Bantu syllable transcription with ZERO English autocorrect!
    return forNativeBridge ? 'lg-UG' : 'sw-KE';
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    const low = navigator.language.toLowerCase();
    // Prefer East African or Commonwealth English for natural Ugandan English recognition
    if (low === 'en-ug' || low === 'en-ke' || low === 'en-gb') {
      return navigator.language;
    }
  }
  return 'en-KE';
}

function getFallbackLangChain(language: AgentLanguage): string[] {
  if (language === 'lg') {
    return ['sw-TZ', 'en-KE', 'en-GB'];
  }
  return ['en-GB', 'en-US'];
}

/**
 * Queries ONLY verified on-device voices (`voice.localService === true`).
 * Never exposes cloud/network speech voices as offline voices and never fabricates accents.
 */
export function getLocalOnlyVoices(): LocalVoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  try {
    const raw = window.speechSynthesis.getVoices() || [];
    return raw
      .filter((v) => v.localService === true)
      .map((v) => ({
        voiceURI: v.voiceURI,
        name: v.name,
        lang: v.lang,
        localService: true as const,
        isDefault: Boolean(v.default),
      }));
  } catch {
    return [];
  }
}

/**
 * Inspects real microphone & speech-to-text capabilities honestly:
 * 1. `native_offline`: Native offline Vosk/Whisper bridge injected by mobile shell.
 * 2. `browser_ondevice`: Modern W3C/Chromium on-device SpeechRecognition (`processLocally`).
 * 3. `browser_online`: Standard browser Web Speech API (works when online; never falsely labeled offline).
 * 4. `unsupported`: No SpeechRecognition API available in this browser.
 */
export function detectOfflineAsrAvailability(): {
  supported: boolean;
  micSupported: boolean;
  mode: VoiceRecognitionMode;
  reason: string;
} {
  if (typeof window === 'undefined') {
    return {
      supported: false,
      micSupported: false,
      mode: 'unsupported',
      reason: 'Speech recognition requires a browser or mobile device with microphone access.',
    };
  }

  const nativeBridge = (window as any).__RUKORA_OFFLINE_ASR__;
  if (nativeBridge && typeof nativeBridge.startOfflineRecognition === 'function') {
    return {
      supported: true,
      micSupported: true,
      mode: 'native_offline',
      reason: 'On-device offline speech recognition engine is installed and ready.',
    };
  }

  const SpeechRecCtor = getSpeechRecognitionCtor();
  if (SpeechRecCtor && supportsProcessLocally(SpeechRecCtor)) {
    return {
      supported: true,
      micSupported: true,
      mode: 'browser_ondevice',
      reason: 'Browser supports local on-device speech recognition.',
    };
  }

  if (SpeechRecCtor) {
    return {
      supported: false,
      micSupported: true,
      mode: 'browser_online',
      reason:
        'Browser microphone voice input is ready while online (answers still run 100% locally offline).',
    };
  }

  return {
    supported: false,
    micSupported: false,
    mode: 'unsupported',
    reason:
      'This browser does not support Web Speech Recognition. Please use Chrome, Edge, or Safari for voice input, or type your question offline.',
  };
}

export function inspectOfflineSpeechCapabilities(): OfflineSpeechCapabilities {
  const allLocalVoices = getLocalOnlyVoices();
  const localEnglishVoices = allLocalVoices.filter((v) =>
    v.lang.toLowerCase().startsWith('en')
  );
  const localLugandaVoices = allLocalVoices.filter((v) => {
    const l = v.lang.toLowerCase();
    return l.startsWith('lg') || l.includes('luganda') || l.includes('ganda');
  });

  const asr = detectOfflineAsrAvailability();
  const hasSynthesisApi = typeof window !== 'undefined' && 'speechSynthesis' in window;

  return {
    localTtsSupported: allLocalVoices.length > 0,
    ttsSupported: hasSynthesisApi,
    localEnglishVoices,
    localLugandaVoices,
    allLocalVoices,
    offlineAsrSupported: asr.supported,
    micSupported: asr.micSupported,
    recognitionMode: asr.mode,
    offlineAsrReason: asr.reason,
  };
}

function clearSpeechTimers(): void {
  if (activeSpeechTimer) {
    clearTimeout(activeSpeechTimer);
    activeSpeechTimer = null;
  }
  if (activeWatchdogTimer) {
    clearTimeout(activeWatchdogTimer);
    activeWatchdogTimer = null;
  }
}

export function stopLocalSpeech(): void {
  activeSpeechSessionId += 1;
  clearSpeechTimers();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

function splitSpeechChunks(
  text: string,
  language: AgentLanguage,
  isBantuOrNativeLuganda: boolean,
  maxLen = 175
): string[] {
  const cleaned = prepareSpeechForAccent(text, language, isBantuOrNativeLuganda);
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.match(/[^.!?]+[.!?]*/g) || [cleaned];
  const chunks: string[] = [];
  let buffer = '';

  for (const rawSentence of sentences) {
    const s = rawSentence.trim();
    if (!s) continue;
    if (!buffer) {
      buffer = s;
    } else if ((buffer + ' ' + s).length <= maxLen) {
      buffer = `${buffer} ${s}`;
    } else {
      chunks.push(buffer);
      buffer = s;
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

export interface LocalSpeechCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: () => void;
  onVoiceMode?: (mode: VoicePlaybackMode, label: string) => void;
  onError?: (msg: string) => void;
}

export interface SpeakLocallyOptions {
  intent?: string;
}

/**
 * Speaks text cleanly using on-device / system Web Speech API voices.
 */
export function speakLocally(
  text: string,
  settings: AgentVoiceSettings,
  language: AgentLanguage,
  callbacks?: LocalSpeechCallbacks,
  _options?: SpeakLocallyOptions
): { spoken: boolean; mode?: VoicePlaybackMode; reason?: string } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    const reason = 'Voice output is not supported in this browser.';
    callbacks?.onError?.(reason);
    return { spoken: false, mode: 'unsupported', reason };
  }

  const preferredVoiceURI = settings.voiceURI;
  const allVoices = window.speechSynthesis.getVoices() || [];
  const rawLocalVoices = allVoices.filter((v) => v.localService === true);
  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;

  const preferredIsInLocal =
    !preferredVoiceURI || rawLocalVoices.some((v) => v.voiceURI === preferredVoiceURI);

  let playbackMode: VoicePlaybackMode = 'local_offline';
  let accentChoice = pickAccentVoice(rawLocalVoices, language, preferredVoiceURI);

  if (rawLocalVoices.length > 0 && preferredIsInLocal) {
    accentChoice = pickAccentVoice(rawLocalVoices, language, preferredVoiceURI);
    playbackMode = 'local_offline';
  } else if (allVoices.length === 0) {
    accentChoice = pickAccentVoice([], language, undefined);
    playbackMode = 'system_voice';
  } else if (!isOffline) {
    accentChoice = pickAccentVoice(allVoices, language, preferredVoiceURI);
    playbackMode =
      preferredIsInLocal && rawLocalVoices.length > 0 ? 'local_offline' : 'system_voice';
  } else if (rawLocalVoices.length > 0) {
    accentChoice = pickAccentVoice(rawLocalVoices, language, undefined);
    playbackMode = 'local_offline';
  } else {
    const reason =
      'No offline on-device voice pack is installed in this browser/OS. Text responses still work 100% offline.';
    callbacks?.onError?.(reason);
    return { spoken: false, mode: 'unsupported', reason };
  }

  const chunks = splitSpeechChunks(text, language, accentChoice.isBantuOrNativeLuganda, 185);
  if (chunks.length === 0) {
    callbacks?.onEnd?.();
    return { spoken: false };
  }

  const chosen = accentChoice.voice;
  const playbackLabel =
    language === 'lg' ? 'Device Voice · Luganda' : 'Device Voice · Ugandan English';

  const targetRate = Math.min(1.25, Math.max(0.8, settings.rate || 1));
  const targetPitch = Math.min(1.25, Math.max(0.75, settings.pitch || 1));

  activeSpeechSessionId += 1;
  const sessionId = activeSpeechSessionId;
  clearSpeechTimers();

  const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }

  callbacks?.onVoiceMode?.(playbackMode, playbackLabel);

  const startSpeaking = () => {
    if (sessionId !== activeSpeechSessionId) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // Ignore
    }

    let startedNotified = false;
    let chunkIdx = 0;

    const speakNextChunk = () => {
      if (sessionId !== activeSpeechSessionId) return;
      clearSpeechTimers();

      if (chunkIdx >= chunks.length) {
        callbacks?.onEnd?.();
        return;
      }

      const chunkText = chunks[chunkIdx];
      chunkIdx += 1;

      const utterance = new SpeechSynthesisUtterance(chunkText);
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      } else {
        utterance.lang = language === 'lg' ? 'lg-UG' : 'en-GB';
      }
      utterance.rate = Number(targetRate.toFixed(2));
      utterance.pitch = Number(targetPitch.toFixed(2));

      utterance.onstart = () => {
        if (sessionId !== activeSpeechSessionId) return;
        if (!startedNotified) {
          startedNotified = true;
          callbacks?.onStart?.();
        }
        // Safety watchdog in case Chromium stalls an utterance without firing onend
        const estMs = Math.max(12000, chunkText.length * 140);
        activeWatchdogTimer = setTimeout(() => {
          if (sessionId !== activeSpeechSessionId) return;
          speakNextChunk();
        }, estMs);
      };

      utterance.onboundary = () => {
        if (sessionId !== activeSpeechSessionId) return;
        callbacks?.onBoundary?.();
      };

      utterance.onend = () => {
        if (sessionId !== activeSpeechSessionId) return;
        if (activeWatchdogTimer) {
          clearTimeout(activeWatchdogTimer);
          activeWatchdogTimer = null;
        }
        speakNextChunk();
      };

      utterance.onerror = (ev: any) => {
        if (sessionId !== activeSpeechSessionId) return;
        if (activeWatchdogTimer) {
          clearTimeout(activeWatchdogTimer);
          activeWatchdogTimer = null;
        }
        const errCode = String(ev?.error || '');
        if (errCode === 'interrupted' || errCode === 'canceled') {
          return;
        }
        callbacks?.onError?.('Local voice playback was interrupted.');
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        callbacks?.onError?.('Unable to start voice playback on this device.');
      }
    };

    speakNextChunk();
  };

  if (wasBusy) {
    activeSpeechTimer = setTimeout(startSpeaking, 8);
  } else {
    startSpeaking();
  }

  return { spoken: true, mode: playbackMode };
}

export interface VoiceInputCallbacks {
  onTranscript: (text: string, detectedLanguage?: AgentLanguage) => void;
  onInterimTranscript?: (text: string) => void;
  onDetectedLanguage?: (lang: AgentLanguage) => void;
  onAudioLevel?: (level: number) => void;
  onModeActive?: (mode: VoiceRecognitionMode, label: string) => void;
  onUnavailable: (reason: string) => void;
  onEnd?: () => void;
}

function mapMediaPermissionError(err: any): string {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Microphone permission was denied. Tap the lock/mic icon in your browser address bar to allow Microphone access, then try again.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No microphone was detected on this device. Connect a mic or type your question below.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Your microphone is currently in use by another app or tab. Close the other app and tap the mic again.';
  }
  return 'Could not access your microphone. Please check browser microphone permissions or type your question.';
}

function mapSpeechRecognitionError(errorCode: string, isOffline: boolean): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone access was blocked by the browser. Allow microphone permission in site settings and tap the mic again.';
    case 'audio-capture':
      return 'No audio was captured from your microphone. Check your system mic input and try again.';
    case 'no-speech':
      return 'No speech was heard. Tap the mic and speak clearly close to your microphone.';
    case 'network':
      return isOffline
        ? 'You are offline and this browser does not have an on-device offline speech pack installed. Type your question below — answers still work 100% offline.'
        : 'Browser speech recognition had a temporary network error. Please try again or type your question.';
    case 'language-not-supported':
      return 'Voice recognition pack for this language is not installed on your device. Switching to English voice or typing works immediately.';
    case 'aborted':
      return '';
    default:
      return `Microphone recognition error (${errorCode || 'unknown'}). Please try again or type your question.`;
  }
}

/**
 * Full resilient microphone & speech-to-text pipeline:
 * 1. Requests real microphone access (`getUserMedia`) and feeds live volume levels (`onAudioLevel`).
 * 2. Uses native offline ASR bridge if installed (`__RUKORA_OFFLINE_ASR__`).
 * 3. Uses modern on-device browser speech recognition (`processLocally: true` + `.available()` / `.install()`) when supported.
 * 4. When online in standard browsers (Chrome/Edge/Safari) without local packs, runs standard Web Speech Recognition
 *    with transparent labeling (`browser_online`) so the user's mic actually works while keeping the AI answer engine 100% offline.
 * 5. When truly offline without on-device ASR packs, cleanly reports the exact reason instead of silently failing.
 */
export function startOfflineVoiceInput(
  language: AgentLanguage,
  callbacks: VoiceInputCallbacks
): () => void {
  const status = detectOfflineAsrAvailability();
  if (!status.micSupported) {
    callbacks.onUnavailable(status.reason);
    callbacks.onEnd?.();
    return () => {};
  }

  let stopped = false;
  let mediaStream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let rafId: number | null = null;
  let activeRecognition: any = null;
  let nativeStop: (() => void) | null = null;
  let deliveredFinal = false;
  let lastVoiceActivityAt = 0;

  const cleanup = () => {
    if (stopped) return;
    stopped = true;

    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    callbacks.onAudioLevel?.(0);

    if (nativeStop) {
      try {
        nativeStop();
      } catch {
        // Ignore
      }
      nativeStop = null;
    }

    if (activeRecognition) {
      try {
        activeRecognition.onresult = null;
        activeRecognition.onerror = null;
        activeRecognition.onend = null;
        activeRecognition.stop();
      } catch {
        // Ignore
      }
      activeRecognition = null;
    }

    if (mediaStream) {
      try {
        mediaStream.getTracks().forEach((t) => t.stop());
      } catch {
        // Ignore
      }
      mediaStream = null;
    }

    if (audioCtx) {
      try {
        audioCtx.close();
      } catch {
        // Ignore
      }
      audioCtx = null;
    }
  };

  // Start real live microphone level meter so user gets immediate visual proof mic is hearing them
  const startMicMeter = async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      // Some older browsers still allow SpeechRecognition without getUserMedia
      return true;
    }
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      if (stopped) {
        mediaStream.getTracks().forEach((t) => t.stop());
        mediaStream = null;
        return false;
      }

      const AudioCtxCtor =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxCtor) {
        audioCtx = new AudioCtxCtor();
        const source = audioCtx.createMediaStreamSource(mediaStream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          if (stopped) return;
          analyser.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i++) {
            const norm = (data[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / data.length);
          const level = Math.min(1, rms * 4.2);
          if (level > 0.065) {
            lastVoiceActivityAt = Date.now();
          }
          callbacks.onAudioLevel?.(level);
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      }

      return true;
    } catch (err) {
      cleanup();
      callbacks.onUnavailable(mapMediaPermissionError(err));
      callbacks.onEnd?.();
      return false;
    }
  };

  (async () => {
    // 1. Native Offline Bridge (Capacitor / Android / iOS on-device ASR)
    const nativeBridge = (window as any).__RUKORA_OFFLINE_ASR__;
    if (nativeBridge && typeof nativeBridge.startOfflineRecognition === 'function') {
      const micOk = await startMicMeter();
      if (!micOk || stopped) return;
      callbacks.onModeActive?.('native_offline', 'On-Device Offline Mic');
      const stopFn = nativeBridge.startOfflineRecognition({
        lang: getPreferredLangTag(language, true),
        onInterim: (raw: string) => {
          const dec = decodeSpokenLugandaAndUgandan([raw], language);
          callbacks.onInterimTranscript?.(formatSpokenTranscriptForDisplay(dec.transcript));
        },
        onResult: (txt: string) => {
          deliveredFinal = true;
          const dec = decodeSpokenLugandaAndUgandan([txt], language);
          if (dec.detectedLanguage !== language) {
            callbacks.onDetectedLanguage?.(dec.detectedLanguage);
          }
          cleanup();
          callbacks.onTranscript(formatSpokenTranscriptForDisplay(dec.transcript), dec.detectedLanguage);
          callbacks.onEnd?.();
        },
        onError: (msg: string) => {
          cleanup();
          callbacks.onUnavailable(msg || 'Offline speech recognition failed.');
          callbacks.onEnd?.();
        },
        onEnd: () => {
          cleanup();
          callbacks.onEnd?.();
        },
      });
      nativeStop = typeof stopFn === 'function' ? stopFn : null;
      return;
    }

    // 2. Browser Web Speech API (On-Device `processLocally` first, then transparent online browser mic)
    const SpeechRecCtor = getSpeechRecognitionCtor();
    if (!SpeechRecCtor) {
      cleanup();
      callbacks.onUnavailable(status.reason);
      callbacks.onEnd?.();
      return;
    }

    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    const canTryLocal = supportsProcessLocally(SpeechRecCtor);
    let useLocalMode = false;
    let targetLang = getPreferredLangTag(language);

    if (canTryLocal) {
      try {
        if (typeof SpeechRecCtor.available === 'function') {
          const avail = await SpeechRecCtor.available({
            langs: [targetLang],
            processLocally: true,
          });
          if (avail === 'available') {
            useLocalMode = true;
          } else if ((avail === 'downloadable' || avail === 'downloading') && !isOffline && typeof SpeechRecCtor.install === 'function') {
            callbacks.onInterimTranscript?.('Installing on-device speech pack...');
            const installed = await SpeechRecCtor.install({ langs: [targetLang] });
            if (installed) useLocalMode = true;
          } else if (language === 'lg') {
            // If Luganda local pack isn't installed, check English local pack before giving up
            const enAvail = await SpeechRecCtor.available({
              langs: ['en-US'],
              processLocally: true,
            });
            if (enAvail === 'available') {
              useLocalMode = true;
              targetLang = 'en-US';
            }
          }
        } else {
          useLocalMode = true;
        }
      } catch {
        useLocalMode = false;
      }
    }

    // If truly offline and no local pack is installed, stop honestly instead of hitting a broken cloud error
    if (isOffline && !useLocalMode) {
      cleanup();
      callbacks.onUnavailable(
        'You are offline and this browser does not have an on-device speech pack installed. Type your question below — the OptiTech agent still answers 100% offline.'
      );
      callbacks.onEnd?.();
      return;
    }

    // Preflight real microphone permission & live audio level stream
    const micOk = await startMicMeter();
    if (!micOk || stopped) return;

    const fallbackQueue = getFallbackLangChain(language);

    const launchRecognition = (langToUse: string, localOnly: boolean, remainingFallbacks: string[]) => {
      if (stopped) return;
      try {
        const rec = new SpeechRecCtor();
        activeRecognition = rec;
        if (localOnly) {
          try {
            rec.processLocally = true;
          } catch {
            // Ignore read-only property on older implementations
          }
        }
        rec.lang = langToUse;
        rec.continuous = false;
        rec.interimResults = true;
        // Request up to 5 acoustic hypotheses so our Luganda/Ugandan English repair engine picks the best match!
        rec.maxAlternatives = 5;

        const isBantuAcoustic = /^sw|^lg/i.test(langToUse);
        const micTag =
          language === 'lg'
            ? localOnly
              ? 'Luganda Offline Mic'
              : isBantuAcoustic
              ? 'Luganda Bantu STT'
              : 'Luganda Smart Mic'
            : localOnly
            ? 'Ugandan EN Offline Mic'
            : 'Ugandan EN Mic';

        callbacks.onModeActive?.(
          localOnly ? 'browser_ondevice' : 'browser_online',
          micTag
        );

        let latestTranscript = '';
        let latestDetectedLang: AgentLanguage = language;
        let lastInterimChangeAt = 0;
        let fastCommitTimer: ReturnType<typeof setInterval> | null = null;

        const clearFastCommit = () => {
          if (fastCommitTimer) {
            clearInterval(fastCommitTimer);
            fastCommitTimer = null;
          }
        };

        const commitFinalNow = (textToCommit: string, langToCommit: AgentLanguage) => {
          if (deliveredFinal || stopped) return;
          deliveredFinal = true;
          clearFastCommit();
          latestTranscript = textToCommit;
          callbacks.onInterimTranscript?.('');
          cleanup();
          callbacks.onTranscript(textToCommit, langToCommit);
          callbacks.onEnd?.();
        };

        // Fast Adaptive Silence-Commit: cuts Chrome Web Speech's 2.5s post-speech hang down to ~0.75s
        // so spoken Luganda converts and responds almost instantaneously once the speaker finishes!
        fastCommitTimer = setInterval(() => {
          if (stopped || deliveredFinal) {
            clearFastCommit();
            return;
          }
          if (!latestTranscript.trim() || lastInterimChangeAt === 0) return;
          const now = Date.now();
          const quietSinceInterim = now - lastInterimChangeAt;
          const quietSinceVoice = lastVoiceActivityAt > 0 ? now - lastVoiceActivityAt : quietSinceInterim;
          if (quietSinceInterim >= 820 && quietSinceVoice >= 650) {
            commitFinalNow(latestTranscript.trim(), latestDetectedLang);
          }
        }, 140);

        const extractBestPiece = (resultList: any): { text: string; detectedLanguage: AgentLanguage } => {
          const alts: string[] = [];
          const count = Math.min(5, resultList?.length || 0);
          for (let j = 0; j < count; j++) {
            const t = String(resultList?.[j]?.transcript || '').trim();
            if (t) alts.push(t);
          }
          if (alts.length === 0) return { text: '', detectedLanguage: language };
          const decoded = decodeSpokenLugandaAndUgandan(alts, language);
          return {
            text: formatSpokenTranscriptForDisplay(decoded.transcript),
            detectedLanguage: decoded.detectedLanguage,
          };
        };

        rec.onresult = (event: any) => {
          if (stopped || deliveredFinal) return;
          let interim = '';
          let finalText = '';
          let detectedLang: AgentLanguage = language;
          for (let i = event.resultIndex || 0; i < event.results.length; i++) {
            const res = event.results[i];
            const piece = extractBestPiece(res);
            if (!piece.text) continue;
            if (piece.detectedLanguage === 'lg') {
              detectedLang = 'lg';
            }
            if (res.isFinal) {
              finalText = finalText ? `${finalText} ${piece.text}` : piece.text;
            } else {
              interim = interim ? `${interim} ${piece.text}` : piece.text;
            }
          }

          if (detectedLang !== latestDetectedLang) {
            latestDetectedLang = detectedLang;
            callbacks.onDetectedLanguage?.(detectedLang);
          }

          if (interim) {
            if (interim !== latestTranscript) {
              latestTranscript = interim;
              lastInterimChangeAt = Date.now();
            }
            callbacks.onInterimTranscript?.(interim);
          }

          if (finalText) {
            commitFinalNow(finalText, detectedLang);
          }
        };

        rec.onerror = (event: any) => {
          clearFastCommit();
          if (stopped) return;
          const code = String(event?.error || '');

          // Step down cleanly through East-African -> Commonwealth -> en-US if a specific lang pack isn't supported
          if (
            (code === 'language-not-supported' || (localOnly && code === 'service-not-allowed')) &&
            remainingFallbacks.length > 0 &&
            !isOffline
          ) {
            const [nextLang, ...rest] = remainingFallbacks;
            try {
              rec.stop();
            } catch {
              // Ignore
            }
            launchRecognition(nextLang, false, rest);
            return;
          }

          const friendly = mapSpeechRecognitionError(code, isOffline);
          cleanup();
          if (friendly) {
            callbacks.onUnavailable(friendly);
          }
          callbacks.onEnd?.();
        };

        rec.onend = () => {
          clearFastCommit();
          if (stopped) return;
          if (!deliveredFinal && latestTranscript.trim()) {
            commitFinalNow(latestTranscript.trim(), latestDetectedLang);
            return;
          }
          cleanup();
          callbacks.onEnd?.();
        };

        rec.start();
      } catch (err: any) {
        if (remainingFallbacks.length > 0 && !isOffline) {
          const [nextLang, ...rest] = remainingFallbacks;
          launchRecognition(nextLang, false, rest);
          return;
        }
        cleanup();
        callbacks.onUnavailable(
          err?.message || 'Could not start speech recognition. Please type your message instead.'
        );
        callbacks.onEnd?.();
      }
    };

    launchRecognition(targetLang, useLocalMode, fallbackQueue);
  })();

  return cleanup;
}

export interface VoiceActivityWatcherCallbacks {
  onReady?: () => void;
  onAudioLevel?: (level: number) => void;
  onSpeechDetected: () => void;
  onError?: (reason: string) => void;
}

/**
 * Hands-free Voice Activity Detector (100% local Web Audio API — zero network).
 * Listens quietly to microphone energy with adaptive ambient noise floor calibration
 * and fires `onSpeechDetected` automatically the moment the user starts speaking,
 * so the user does not need to tap a button before talking.
 */
export function startVoiceActivityWatcher(
  callbacks: VoiceActivityWatcherCallbacks
): () => void {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia
  ) {
    callbacks.onError?.('Microphone auto-sense is not supported in this browser.');
    return () => {};
  }

  let stopped = false;
  let mediaStream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let rafId: number | null = null;

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    callbacks.onAudioLevel?.(0);
    if (mediaStream) {
      try {
        mediaStream.getTracks().forEach((t) => t.stop());
      } catch {
        // Ignore
      }
      mediaStream = null;
    }
    if (audioCtx) {
      try {
        audioCtx.close();
      } catch {
        // Ignore
      }
      audioCtx = null;
    }
  };

  (async () => {
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (stopped) {
        mediaStream.getTracks().forEach((t) => t.stop());
        mediaStream = null;
        return;
      }

      const AudioCtxCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxCtor) {
        cleanup();
        callbacks.onError?.('Audio analysis is not supported in this browser.');
        return;
      }

      audioCtx = new AudioCtxCtor();
      const source = audioCtx.createMediaStreamSource(mediaStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      callbacks.onReady?.();

      let noiseFloor = 0.03;
      let framesCalibrated = 0;
      let speechSustainedFrames = 0;

      const tick = () => {
        if (stopped) return;
        analyser.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const norm = (data[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / data.length);
        const level = Math.min(1, rms * 4.5);
        callbacks.onAudioLevel?.(level);

        if (framesCalibrated < 18) {
          noiseFloor = noiseFloor * 0.85 + level * 0.15;
          framesCalibrated += 1;
        } else {
          const threshold = Math.max(0.11, Math.min(0.32, noiseFloor * 2.5 + 0.05));
          if (level > threshold) {
            speechSustainedFrames += 1;
            if (speechSustainedFrames >= 7) {
              // User clearly started speaking — release watcher and hand off to speech recognition
              cleanup();
              callbacks.onSpeechDetected();
              return;
            }
          } else {
            speechSustainedFrames = Math.max(0, speechSustainedFrames - 1);
            noiseFloor = noiseFloor * 0.985 + level * 0.015;
          }
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    } catch (err) {
      cleanup();
      callbacks.onError?.(mapMediaPermissionError(err));
    }
  })();

  return cleanup;
}

