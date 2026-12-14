// Tactile haptics (Vibration API) + crisp iPhone-style Taptic micro-sound (Web Audio API)

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function safeVibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore platforms that block vibration
    }
  }
}

/**
 * Subtle Taptic-engine micro-click when sliding across inspection stages or reaching swipe threshold.
 */
export function triggerDetentTick(stepIndex = 0) {
  safeVibrate(8);

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    const baseFreq = 165 + Math.max(0, Math.min(3, stepIndex)) * 22;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq * 1.45, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.018);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, now);
    filter.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.0025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.026);
  } catch {
    // Ignore audio context edge errors
  }
}

/**
 * Tactile phone vibration + crisp mechanical page-switch sound when advancing or rewinding inspection pages.
 */
export function triggerPageSwitchFeedback(direction = 1, targetIndex = 1) {
  // Subtle physical double-pulse vibration on mobile devices
  safeVibrate(direction >= 0 ? [12, 18, 8] : [10, 16, 6]);

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // Layer 1: Crisp low-mid Taptic thump (feels like iPhone Taptic click)
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    const startFreq = direction >= 0 ? 150 + targetIndex * 18 : 210 + targetIndex * 12;
    const endFreq = direction >= 0 ? startFreq * 1.38 : startFreq * 0.68;

    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(startFreq, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.036);

    thumpGain.gain.setValueAtTime(0.0001, now);
    thumpGain.gain.linearRampToValueAtTime(0.085, now + 0.004);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.044);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);

    thumpOsc.start(now);
    thumpOsc.stop(now + 0.05);

    // Layer 2: Soft brushed metallic click transient
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(direction >= 0 ? 1280 : 980, now);
    clickOsc.frequency.exponentialRampToValueAtTime(420, now + 0.014);

    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.linearRampToValueAtTime(0.03, now + 0.0015);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);

    clickOsc.start(now);
    clickOsc.stop(now + 0.02);
  } catch {
    // Ignore audio context edge errors
  }
}
