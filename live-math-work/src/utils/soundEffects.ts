import { MusicTrackId } from '../types/game.ts';

let audioCtx: AudioContext | null = null;
let bgmTimer: number | null = null;
let bgmGainNode: GainNode | null = null;
let customAudioEl: HTMLAudioElement | null = null;
let currentBgmState: {
  enabled: boolean;
  track: MusicTrackId;
  volume: number;
  customUrl: string;
  ducked: boolean;
  unlocked: boolean;
} = {
  enabled: false,
  track: 'arcade',
  volume: 0.35,
  customUrl: '',
  ducked: false,
  unlocked: false,
};

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function unlockAudio() {
  getAudioContext();
}

export function playCorrectSound(volume = 0.75) {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.06);
    gain.gain.setValueAtTime(0.001, now + idx * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.18 * volume, now + idx * 0.06 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.06);
    osc.stop(now + idx * 0.06 + 0.34);
  });
}

export function playGiftSound(volume = 0.75) {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  const now = ctx.currentTime;
  const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.05);
    gain.gain.setValueAtTime(0.001, now + idx * 0.05);
    gain.gain.exponentialRampToValueAtTime(0.2 * volume, now + idx * 0.05 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.05);
    osc.stop(now + idx * 0.05 + 0.44);
  });
}

export function playTickSound(volume = 0.5) {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(980, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
  gain.gain.setValueAtTime(0.08 * volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

export function playTimeUpSound(volume = 0.65) {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  const now = ctx.currentTime;
  const notes = [440, 349.23];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.14);
    gain.gain.setValueAtTime(0.16 * volume, now + idx * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.14);
    osc.stop(now + idx * 0.14 + 0.28);
  });
}

export function playMatchWinFanfare(volume = 0.85) {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  const now = ctx.currentTime;
  const fanfare = [
    { freq: 523.25, delay: 0, dur: 0.18 },
    { freq: 659.25, delay: 0.12, dur: 0.18 },
    { freq: 783.99, delay: 0.24, dur: 0.2 },
    { freq: 1046.5, delay: 0.38, dur: 0.55 },
    { freq: 1318.5, delay: 0.44, dur: 0.55 },
  ];
  fanfare.forEach(({ freq, delay, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + delay);
    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.22 * volume, now + delay + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + dur + 0.02);
  });
}

// Polyphonic BGM Patterns
const TRACK_PATTERNS: Record<
  Exclude<MusicTrackId, 'custom'>,
  { bpmMs: number; melody: number[]; bass: number[]; wave: OscillatorType }
> = {
  arcade: {
    bpmMs: 220,
    wave: 'triangle',
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 783.99],
    bass: [130.81, 130.81, 196.0, 196.0, 174.61, 174.61, 196.0, 196.0],
  },
  lofi: {
    bpmMs: 360,
    wave: 'sine',
    melody: [392.0, 493.88, 587.33, 523.25, 440.0, 523.25, 659.25, 587.33],
    bass: [110.0, 110.0, 146.83, 146.83, 130.81, 130.81, 164.81, 164.81],
  },
  tension: {
    bpmMs: 185,
    wave: 'sawtooth',
    melody: [440, 440, 523.25, 493.88, 440, 587.33, 523.25, 659.25],
    bass: [110, 110, 110, 110, 130.81, 130.81, 146.83, 164.81],
  },
  party: {
    bpmMs: 195,
    wave: 'square',
    melody: [587.33, 739.99, 880, 739.99, 987.77, 880, 739.99, 1174.66],
    bass: [146.83, 146.83, 220, 220, 196, 196, 220, 220],
  },
  chill_piano: {
    bpmMs: 420,
    wave: 'triangle',
    melody: [523.25, 659.25, 783.99, 987.77, 880, 783.99, 659.25, 587.33],
    bass: [130.81, 130.81, 164.81, 164.81, 174.61, 174.61, 196.0, 196.0],
  },
};

function stopSynthBgm() {
  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

function stopCustomBgm() {
  if (customAudioEl) {
    customAudioEl.pause();
    customAudioEl.src = '';
    customAudioEl = null;
  }
}

export function syncBackgroundMusic(opts: {
  enabled: boolean;
  track: MusicTrackId;
  volume: number;
  customUrl: string;
  ducked: boolean;
  unlocked: boolean;
}) {
  const trackChanged =
    opts.track !== currentBgmState.track ||
    opts.customUrl !== currentBgmState.customUrl ||
    opts.enabled !== currentBgmState.enabled ||
    opts.unlocked !== currentBgmState.unlocked;

  currentBgmState = { ...opts };

  const effectiveVol = Math.max(
    0,
    Math.min(1, opts.volume * (opts.ducked ? 0.22 : 1))
  );

  if (bgmGainNode && audioCtx) {
    bgmGainNode.gain.setTargetAtTime(effectiveVol * 0.25, audioCtx.currentTime, 0.08);
  }
  if (customAudioEl) {
    customAudioEl.volume = effectiveVol;
  }

  if (!opts.enabled || !opts.unlocked) {
    stopSynthBgm();
    stopCustomBgm();
    return;
  }

  if (!trackChanged) return;

  stopSynthBgm();
  stopCustomBgm();

  if (opts.track === 'custom' && opts.customUrl) {
    try {
      const el = new Audio(opts.customUrl);
      el.loop = true;
      el.volume = effectiveVol;
      void el.play().catch(() => {
        // Autoplay may wait for gesture
      });
      customAudioEl = el;
    } catch {
      // ignore invalid audio url
    }
    return;
  }

  const patternKey = opts.track === 'custom' ? 'arcade' : opts.track;
  const pattern = TRACK_PATTERNS[patternKey];
  const ctx = getAudioContext();
  if (!ctx) return;

  if (!bgmGainNode) {
    bgmGainNode = ctx.createGain();
    bgmGainNode.connect(ctx.destination);
  }
  bgmGainNode.gain.setValueAtTime(effectiveVol * 0.25, ctx.currentTime);

  let step = 0;
  bgmTimer = window.setInterval(() => {
    if (!audioCtx || !bgmGainNode || !currentBgmState.enabled || !currentBgmState.unlocked) {
      return;
    }
    const now = audioCtx.currentTime;
    const melFreq = pattern.melody[step % pattern.melody.length];
    const bassFreq = pattern.bass[step % pattern.bass.length];

    // Melody voice
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    osc.type = pattern.wave;
    osc.frequency.setValueAtTime(melFreq, now);
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.32, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + pattern.bpmMs / 1000 * 0.85);
    osc.connect(noteGain);
    noteGain.connect(bgmGainNode);
    osc.start(now);
    osc.stop(now + pattern.bpmMs / 1000 * 0.9);

    // Warm sub bass on even beats
    if (step % 2 === 0) {
      const bassOsc = audioCtx.createOscillator();
      const bassGain = audioCtx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.42, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + (pattern.bpmMs / 1000) * 1.6);
      bassOsc.connect(bassGain);
      bassGain.connect(bgmGainNode);
      bassOsc.start(now);
      bassOsc.stop(now + (pattern.bpmMs / 1000) * 1.7);
    }

    step += 1;
  }, pattern.bpmMs);
}

export async function playBase64WavAudio(base64Audio: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
      audio.volume = 1;
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error('ไม่สามารถเล่นไฟล์เสียง WAV ได้'));
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch((err) => reject(err));
      }
    } catch (err) {
      reject(err);
    }
  });
}
