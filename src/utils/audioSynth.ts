// Gentle Web Audio synth for built-in ambient tracks, timer chime, shutter & DTMF tones

let ctx: AudioContext | null = null;
let synthInterval: number | null = null;
let activeGain: GainNode | null = null;
let stepIdx = 0;
let masterVolume = 0.7;

export function setMasterVolume(level: number): void {
  masterVolume = Math.max(0, Math.min(1, level / 100));
  if (activeGain && ctx) {
    activeGain.gain.setTargetAtTime(0.08 * masterVolume, ctx.currentTime, 0.04);
  }
}

export function playHapticTick(): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(8);
    } catch {
      // ignore
    }
  }
}

export function playLockClick(): void {
  const ac = getCtx();
  if (!ac || masterVolume <= 0.01) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
  gain.gain.setValueAtTime(0.06 * masterVolume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  return ctx;
}

export function startAmbientSynth(freqs: number[]): void {
  stopAmbientSynth();
  const ac = getCtx();
  if (!ac || freqs.length === 0) return;

  activeGain = ac.createGain();
  activeGain.gain.setValueAtTime(0.08 * masterVolume, ac.currentTime);
  activeGain.connect(ac.destination);

  const playChordNote = () => {
    if (!ctx || !activeGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const env = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    const base = freqs[stepIdx % freqs.length];
    stepIdx += 1;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(base * 0.5, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 1.5);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.5, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(env);
    env.connect(activeGain);

    osc.start(now);
    sub.start(now);
    osc.stop(now + 1.6);
    sub.stop(now + 1.6);
  };

  playChordNote();
  synthInterval = window.setInterval(playChordNote, 1300);
}

export function stopAmbientSynth(): void {
  if (synthInterval !== null) {
    window.clearInterval(synthInterval);
    synthInterval = null;
  }
  if (activeGain && ctx) {
    try {
      activeGain.disconnect();
    } catch {
      // ignore
    }
    activeGain = null;
  }
}

export function playShutterSound(): void {
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(900, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

export function playTimerChime(): void {
  const ac = getCtx();
  if (!ac) return;
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const now = ac.currentTime + i * 0.16;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.52);
  });
}

export function playDialTone(digit: string): void {
  const ac = getCtx();
  if (!ac) return;
  const map: Record<string, number> = {
    '1': 697, '2': 740, '3': 784,
    '4': 831, '5': 880, '6': 932,
    '7': 988, '8': 1046, '9': 1108,
    '*': 659, '0': 622, '#': 587,
  };
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(map[digit] ?? 700, now);
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.11);
}
