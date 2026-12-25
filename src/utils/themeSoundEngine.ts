let sharedAudioCtx: AudioContext | null = null;
let isMutedFlag = false;

function getAudioContext(): AudioContext | null {
  if (isMutedFlag || typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function setThemeSoundMuted(muted: boolean): void {
  isMutedFlag = muted;
}

export function getThemeSoundMuted(): boolean {
  return isMutedFlag;
}

const PIANO_SCALE_HZ = [
  261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 369.99, 392.0, 415.3, 440.0, 466.16, 493.88,
  523.25, 587.33, 659.25,
];

// Traditional Japanese Hirajoshi pentatonic scale for Naruto theme
const SHINOBI_SCALE_HZ = [293.66, 329.63, 349.23, 440.0, 466.16, 587.33, 659.25, 698.46, 880.0];

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function playPianoNote(ctx: AudioContext, index: number): void {
  const now = ctx.currentTime;
  const freq = PIANO_SCALE_HZ[index % PIANO_SCALE_HZ.length];
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, now);
  master.gain.exponentialRampToValueAtTime(0.24, now + 0.014);
  master.gain.exponentialRampToValueAtTime(0.08, now + 0.28);
  master.gain.exponentialRampToValueAtTime(0.0008, now + 1.05);
  master.connect(ctx.destination);

  [1, 2, 3].forEach((harmonic, hIdx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = hIdx === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq * harmonic, now);
    g.gain.setValueAtTime(hIdx === 0 ? 0.72 : hIdx === 1 ? 0.24 : 0.1, now);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 1.08);
  });
}

function playJarvisTelemetry(ctx: AudioContext, index: number): void {
  const now = ctx.currentTime;
  const base = 780 + (index % 6) * 85;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(base, now);
  osc.frequency.setValueAtTime(base * 1.48, now + 0.05);
  osc.frequency.exponentialRampToValueAtTime(base * 1.12, now + 0.19);
  g.gain.setValueAtTime(0.14, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

function playDoomsdayIncursion(ctx: AudioContext, index: number): void {
  const now = ctx.currentTime;
  const sub = ctx.createOscillator();
  const chime = ctx.createOscillator();
  const gSub = ctx.createGain();
  const gChime = ctx.createGain();

  sub.type = 'sawtooth';
  sub.frequency.setValueAtTime(110 + (index % 4) * 14, now);
  sub.frequency.exponentialRampToValueAtTime(48, now + 0.36);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(480, now);

  gSub.gain.setValueAtTime(0.22, now);
  gSub.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
  sub.connect(filter);
  filter.connect(gSub);
  gSub.connect(ctx.destination);

  chime.type = 'triangle';
  chime.frequency.setValueAtTime(440 + (index % 5) * 65, now);
  gChime.gain.setValueAtTime(0.11, now);
  gChime.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
  chime.connect(gChime);
  gChime.connect(ctx.destination);

  sub.start(now);
  chime.start(now);
  sub.stop(now + 0.42);
  chime.stop(now + 0.34);
}

function playNarutoJutsu(ctx: AudioContext, index: number): void {
  const now = ctx.currentTime;
  const freq = SHINOBI_SCALE_HZ[index % SHINOBI_SCALE_HZ.length];

  // Crisp kunai/chakra swoosh + koto pluck
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.08);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2400, now);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.12, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
  noise.connect(bp);
  bp.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now + 0.02);
  g.gain.setValueAtTime(0.2, now + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now + 0.02);
  osc.stop(now + 0.45);
}

function playFreeFireEvoShot(ctx: AudioContext, index: number): void {
  const now = ctx.currentTime;
  // Punchy Evo rifle burst + reload chime
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.12);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1900, now);
  lp.frequency.exponentialRampToValueAtTime(320, now + 0.11);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.28, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  noise.connect(lp);
  lp.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);

  const kick = ctx.createOscillator();
  const kGain = ctx.createGain();
  kick.type = 'triangle';
  kick.frequency.setValueAtTime(170 + (index % 4) * 20, now);
  kick.frequency.exponentialRampToValueAtTime(48, now + 0.14);
  kGain.gain.setValueAtTime(0.26, now);
  kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  kick.connect(kGain);
  kGain.connect(ctx.destination);
  kick.start(now);
  kick.stop(now + 0.16);
}

function playChristmasBellSound(ctx: AudioContext, index: number): void {
  const now = ctx.currentTime;
  const festiveNotes = [1046.5, 1174.66, 1318.51, 1396.91, 1567.98, 1760.0, 1975.53, 2093.0];
  const root = festiveNotes[index % festiveNotes.length];
  const fifth = root * 1.498;

  [
    { freq: root, delay: 0, dur: 0.42 },
    { freq: fifth, delay: 0.06, dur: 0.48 },
  ].forEach(({ freq, delay, dur }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + delay);
    g.gain.setValueAtTime(0.001, now + delay);
    g.gain.exponentialRampToValueAtTime(0.18, now + delay + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + dur + 0.02);
  });
}

function playGtaViceSynth(ctx: AudioContext, index: number): void {
  const now = ctx.currentTime;
  const roots = [110.0, 123.47, 130.81, 146.83, 164.81, 196.0];
  const root = roots[index % roots.length];

  // Warm 80s analog Vice City pad chord (root + fifth + major/minor 9th)
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2400, now);
  lp.frequency.exponentialRampToValueAtTime(480, now + 0.45);
  lp.connect(ctx.destination);

  [1, 1.498, 2.245].forEach((ratio, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(root * ratio * (idx === 0 ? 2 : 1), now);
    osc.detune.setValueAtTime(idx === 1 ? -7 : idx === 2 ? 7 : 0, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.09 : 0.065, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);
    osc.connect(g);
    g.connect(lp);
    osc.start(now);
    osc.stop(now + 0.5);
  });

  // Synthwave sub kick pulse
  const sub = ctx.createOscillator();
  const subG = ctx.createGain();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(140, now);
  sub.frequency.exponentialRampToValueAtTime(46, now + 0.16);
  subG.gain.setValueAtTime(0.2, now);
  subG.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  sub.connect(subG);
  subG.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.2);
}

function playNewYearFireworkChime(ctx: AudioContext, index: number): void {
  const now = ctx.currentTime;

  // Soft golden rocket pop / sparkle burst
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.22);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1400 + (index % 5) * 260, now);
  bp.frequency.exponentialRampToValueAtTime(4200, now + 0.14);
  bp.Q.setValueAtTime(1.4, now);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.001, now);
  nGain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
  nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);
  noise.connect(bp);
  bp.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);

  // Shimmering champagne bell arpeggio (major 9th)
  const roots = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77];
  const root = roots[index % roots.length];
  [1, 1.25, 1.5, 2].forEach((ratio, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const start = now + idx * 0.045;
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(root * ratio, start);
    g.gain.setValueAtTime(0.001, start);
    g.gain.exponentialRampToValueAtTime(0.11 - idx * 0.015, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, start + 0.65);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.68);
  });
}

export function playThemeInteractionSound(themeId: string, nodeIndex: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (themeId) {
      case 'piano-studio':
        playPianoNote(ctx, nodeIndex);
        return;
      case 'jarvis-hud':
        playJarvisTelemetry(ctx, nodeIndex);
        return;
      case 'marvel-doomsday':
        playDoomsdayIncursion(ctx, nodeIndex);
        return;
      case 'anime-naruto':
        playNarutoJutsu(ctx, nodeIndex);
        return;
      case 'free-fire-evo':
        playFreeFireEvoShot(ctx, nodeIndex);
        return;
      case 'gta-vi':
        playGtaViceSynth(ctx, nodeIndex);
        return;
      case 'santa-christmas':
        playChristmasBellSound(ctx, nodeIndex);
        return;
      case 'new-year':
        playNewYearFireworkChime(ctx, nodeIndex);
        return;
      default:
        playPianoNote(ctx, nodeIndex);
    }
  } catch {
    // Ignore audio driver failures safely
  }
}
