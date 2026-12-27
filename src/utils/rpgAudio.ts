// Audio engine for Flash Rider RPG
// Uses user-provided MP3 clips for Overdrive activation & Blue-Eyes Dragon blasts,
// realistic crackling burning-fire Web Audio synthesis for fire moves,
// and pure electric/thunder Web Audio synthesis for non-slash lightning moves.

import type { UltimateKind } from '../data/riderRpgData';

const OVERDRIVE_INTRO_MP3 =
  '/assets/aistudio/audio-victory-glorious-notification-voice-positive-vibe-_b751678f.mp3';
const DRAGON_ELECTRIC_BLAST_MP3 =
  '/assets/aistudio/audio-suara-listrik-naga-nyembur-sperma-cumshot_651a3f24.mp3';
const VICTORY_DRAGON_MP3 =
  '/assets/aistudio/audio-suara-musik-kemenangan-disertai-auman-naga_b6a0f8f1.mp3';
const ROCK_QUAKE_MP3 =
  '/assets/aistudio/audio-ledakan-keras-disertai-gempa-bumi-dan-batu-berjatu__1__2a2613ad.mp3';
const SUPER_SAIYAN_AURA_MP3 =
  '/assets/aistudio/audio-super-seiyan-aura__1__87bc2483.mp3';

let audioCtx: AudioContext | null = null;
let whiteNoiseBuffer: AudioBuffer | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (whiteNoiseBuffer && whiteNoiseBuffer.sampleRate === ctx.sampleRate) {
    return whiteNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 2.0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  whiteNoiseBuffer = buf;
  return buf;
}

function playMp3(
  url: string,
  volume = 0.85,
  playbackRate = 1.0,
  bucket?: HTMLAudioElement[]
): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  try {
    const audio = new Audio(url);
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.playbackRate = playbackRate;
    audio.preload = 'auto';
    if (bucket) bucket.push(audio);
    void audio.play().catch(() => undefined);
    return audio;
  } catch {
    return null;
  }
}

function beep(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'square',
  gainPeak = 0.08,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(24, freqStart), now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function noiseBurst(
  duration: number,
  filterType: BiquadFilterType,
  freqStart: number,
  freqEnd: number,
  q = 1.2,
  gainPeak = 0.12,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.Q.setValueAtTime(q, now);
  filter.frequency.setValueAtTime(Math.max(30, freqStart), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.03, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.04);
}

// ---------- Individual Action / Element SFX ----------

function sfxDragonRoar(delay = 0, pitch = 1) {
  beep(155 * pitch, 82 * pitch, 0.72, 'sawtooth', 0.095, delay);
  beep(232 * pitch, 118 * pitch, 0.68, 'sawtooth', 0.065, delay + 0.02);
  beep(78 * pitch, 48 * pitch, 0.8, 'triangle', 0.12, delay);
  noiseBurst(0.75, 'bandpass', 620 * pitch, 240 * pitch, 2.2, 0.14, delay);
  noiseBurst(0.42, 'lowpass', 1100 * pitch, 260 * pitch, 1.0, 0.09, delay + 0.08);
}

function sfxBeamBlast(delay = 0, duration = 1.25, pitch = 1) {
  beep(280 * pitch, 1320 * pitch, 0.34, 'sawtooth', 0.055, delay);
  beep(95 * pitch, 60 * pitch, duration, 'sawtooth', 0.11, delay + 0.28);
  beep(190 * pitch, 140 * pitch, duration, 'square', 0.055, delay + 0.28);
  beep(780 * pitch, 420 * pitch, duration * 0.9, 'triangle', 0.045, delay + 0.3);
  noiseBurst(duration, 'bandpass', 1400 * pitch, 650 * pitch, 1.3, 0.13, delay + 0.28);
  noiseBurst(0.45, 'lowpass', 520, 90, 0.8, 0.14, delay + 0.28);
}

function sfxMeteorFall(delay = 0) {
  beep(1180, 140, 0.42, 'sine', 0.06, delay);
  noiseBurst(0.4, 'bandpass', 2200, 320, 2.5, 0.075, delay);
  beep(110, 32, 0.45, 'triangle', 0.14, delay + 0.38);
  sfxBurningFire(delay + 0.36, 0.55, 0.9);
}

/**
 * Realistic burning / crackling fire sound effect — like flames engulfing & burning material.
 * Combines warm roaring low-mid flame rumble, billowing mid-band air rush, and organic ember crackles/pops.
 */
function sfxBurningFire(delay = 0, duration = 0.85, intensity = 1.0) {
  const ctx = getCtx();
  if (!ctx) return;

  // 1) Low roaring flame body (flickering furnace/bonfire rumble)
  noiseBurst(duration, 'lowpass', 360, 190, 0.9, 0.18 * intensity, delay);
  noiseBurst(duration, 'bandpass', 620, 340, 0.85, 0.14 * intensity, delay + 0.02);

  // 2) Billowing air/combustion flicker waves
  const waveCount = Math.max(2, Math.floor(duration / 0.28));
  for (let i = 0; i < waveCount; i++) {
    const t = delay + i * 0.26;
    const len = Math.min(0.42, duration - i * 0.24);
    if (len > 0.05) {
      const fA = 480 + (i % 2) * 320;
      const fB = 260 + ((i + 1) % 2) * 280;
      noiseBurst(len, 'bandpass', fA, fB, 1.3, 0.11 * intensity, t);
    }
  }

  // 3) High-frequency crackling ember snaps & pops (burning wood / sizzling material)
  const crackles = Math.max(6, Math.floor(duration * 18));
  for (let c = 0; c < crackles; c++) {
    const ct = delay + Math.random() * duration;
    const freq = 2200 + Math.random() * 2800;
    const popGain = (0.045 + Math.random() * 0.085) * intensity;
    const popDur = 0.014 + Math.random() * 0.028;
    noiseBurst(popDur, 'highpass', freq, freq * 0.65, 2.2, popGain, ct);
    if (c % 3 === 0) {
      // Crisp tiny sizzling ember pop
      beep(1400 + Math.random() * 900, 380, 0.022, 'triangle', 0.03 * intensity, ct);
    }
  }
}

function sfxWindGust(delay = 0, duration = 0.85) {
  noiseBurst(duration, 'bandpass', 320, 1450, 2.8, 0.13, delay);
  noiseBurst(duration * 0.8, 'bandpass', 1200, 420, 2.4, 0.1, delay + duration * 0.3);
  beep(280, 560, duration * 0.6, 'sine', 0.035, delay);
}

function sfxWaterSplash(delay = 0, duration = 0.55) {
  beep(240, 620, 0.15, 'sine', 0.06, delay);
  beep(360, 780, 0.14, 'sine', 0.055, delay + 0.1);
  beep(520, 260, 0.22, 'triangle', 0.06, delay + 0.2);
  noiseBurst(duration, 'bandpass', 700, 2100, 1.8, 0.11, delay);
}

function sfxAcidBubble(delay = 0) {
  for (let i = 0; i < 6; i++) {
    const f = 260 + ((i * 113) % 420);
    beep(f, f * 1.65, 0.08, 'sine', 0.055, delay + i * 0.09);
  }
  noiseBurst(0.65, 'bandpass', 1400, 600, 2.2, 0.09, delay);
}

function sfxSwordSlash(delay = 0, pitch = 1) {
  noiseBurst(0.14, 'highpass', 2400 * pitch, 900 * pitch, 1.4, 0.11, delay);
  beep(1250 * pitch, 240 * pitch, 0.11, 'sawtooth', 0.065, delay);
  beep(2200 * pitch, 820 * pitch, 0.08, 'square', 0.03, delay + 0.01);
}

/**
 * Pure high-voltage electric arc / buzz / zap sound (NO sword slash sounds).
 */
function sfxElectricArc(delay = 0, duration = 0.42, intensity = 1.0) {
  const ctx = getCtx();
  if (!ctx) return;

  // High-frequency buzzing electric plasma hum (modulated alternating sawtooth/square)
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  const now = ctx.currentTime + delay;
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(118, now);
  osc.frequency.linearRampToValueAtTime(148, now + duration * 0.5);
  osc.frequency.linearRampToValueAtTime(86, now + duration);

  lfo.type = 'square';
  lfo.frequency.setValueAtTime(34, now);
  lfoGain.gain.setValueAtTime(55, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1850, now);
  filter.Q.setValueAtTime(2.4, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11 * intensity, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  lfo.start(now);
  osc.stop(now + duration + 0.03);
  lfo.stop(now + duration + 0.03);

  // Sharp electrical spark crackles
  const sparks = Math.max(4, Math.floor(duration * 14));
  for (let i = 0; i < sparks; i++) {
    const st = delay + (i / sparks) * duration * 0.9;
    noiseBurst(0.025, 'highpass', 3200 + Math.random() * 2000, 1400, 1.8, 0.1 * intensity, st);
    if (i % 2 === 0) {
      beep(2100 + Math.random() * 800, 460, 0.038, 'square', 0.045 * intensity, st);
    }
  }
}

function sfxLightningStrike(delay = 0, big = true) {
  // Sharp electric snap crackle + high-voltage buzz + rolling thunderclap
  noiseBurst(0.09, 'highpass', 3000, 1300, 1.4, big ? 0.17 : 0.11, delay);
  beep(1720, 210, 0.12, 'square', big ? 0.09 : 0.065, delay);
  beep(1020, 95, 0.16, 'sawtooth', big ? 0.075 : 0.055, delay + 0.025);
  sfxElectricArc(delay + 0.02, big ? 0.42 : 0.24, big ? 0.95 : 0.65);
  if (big) {
    noiseBurst(0.68, 'lowpass', 480, 75, 0.7, 0.16, delay + 0.05);
    beep(92, 34, 0.56, 'triangle', 0.14, delay + 0.05);
  }
}

function sfxEarthSmash(delay = 0, scale = 1) {
  beep(115, 28, 0.52 * scale, 'triangle', 0.18, delay);
  beep(74, 24, 0.65 * scale, 'sawtooth', 0.095, delay);
  noiseBurst(0.55 * scale, 'lowpass', 580, 85, 0.85, 0.18, delay);
  noiseBurst(0.32 * scale, 'bandpass', 1400, 420, 1.5, 0.09, delay + 0.05);
}

function sfxRockCrack(delay = 0) {
  noiseBurst(0.22, 'bandpass', 950, 260, 1.4, 0.13, delay);
  beep(160, 48, 0.24, 'triangle', 0.13, delay);
}

function sfxMysticChime(delay = 0, freq = 587) {
  beep(freq, freq * 1.005, 0.6, 'sine', 0.075, delay);
  beep(freq * 1.5, freq * 1.505, 0.52, 'triangle', 0.04, delay + 0.02);
  beep(freq * 2, freq * 1.99, 0.4, 'sine', 0.03, delay + 0.05);
}

function sfxExplosion(delay = 0, heavy = true) {
  beep(heavy ? 120 : 180, 30, heavy ? 0.65 : 0.35, 'triangle', heavy ? 0.18 : 0.11, delay);
  noiseBurst(heavy ? 0.72 : 0.36, 'lowpass', heavy ? 860 : 1100, 80, 0.7, heavy ? 0.18 : 0.11, delay);
}

/**
 * Plays the user-chosen glorious notification chime MP3 at Overdrive start +
 * technique-specific synced SFX timeline over the 4-second cutscene.
 * Returns a cleanup function that cancels queued timers & stops active audio clips.
 */
export function playOverdriveAudio(kind: UltimateKind, muted = false): () => void {
  if (muted) return () => undefined;

  const timers: number[] = [];
  const activeAudios: HTMLAudioElement[] = [];
  const at = (sec: number, fn: () => void) => {
    const id = window.setTimeout(fn, Math.max(0, Math.round(sec * 1000)));
    timers.push(id);
  };

  // Act 1 (0.00s): User's uploaded MP3 replaces the previous synthesized Henshin fanfare!
  playMp3(OVERDRIVE_INTRO_MP3, 0.85, 1.0, activeAudios);

  // Acts 2-4 (1.00 - 4.00s): Unique synced SFX per Overdrive
  switch (kind) {
    // --- Blue-Eyes White Dragon & 3-Headed Ultimate Dragon (User's uploaded MP3!) ---
    case 'white_dragon':
      at(1.0, () => {
        playMp3(DRAGON_ELECTRIC_BLAST_MP3, 0.95, 1.0, activeAudios);
      });
      break;
    case 'ultimate_dragon':
      at(0.95, () => {
        playMp3(DRAGON_ELECTRIC_BLAST_MP3, 1.0, 0.95, activeAudios);
      });
      at(1.18, () => {
        // Subtle second layered burst for the colossal 3-headed Ultimate Dragon
        playMp3(DRAGON_ELECTRIC_BLAST_MP3, 0.55, 1.06, activeAudios);
      });
      break;

    // --- Kamen Rider Ryuki Final Vent (Fire + Dragon Roar; visuals NEVER changed!) ---
    case 'ryuki_vent':
      at(1.0, () => sfxDragonRoar(0, 0.92));
      at(1.18, () => sfxBurningFire(0, 2.05, 1.2));
      at(3.04, () => {
        sfxExplosion(0, true);
        sfxBurningFire(0.05, 0.85, 1.15);
      });
      break;

    // --- Fire Element Overdrives (realistic crackling burning fire!) ---
    case 'inferno_palm':
      at(1.02, () => sfxBurningFire(0, 1.55, 1.2));
      at(2.15, () => sfxBurningFire(0, 1.35, 1.15));
      at(3.08, () => { sfxExplosion(0, true); sfxBurningFire(0.04, 0.8, 1.1); });
      break;
    case 'flame_breath':
      at(1.05, () => sfxDragonRoar(0, 1.05));
      at(1.22, () => sfxBurningFire(0, 1.85, 1.25));
      at(2.9, () => { sfxExplosion(0, true); sfxBurningFire(0.04, 0.8, 1.1); });
      break;
    case 'magma_punch':
      at(1.02, () => sfxBurningFire(0, 0.95, 1.1));
      at(1.9, () => { sfxEarthSmash(0, 1.15); sfxBurningFire(0.04, 1.3, 1.25); });
      break;
    case 'sun':
      at(1.05, () => sfxMysticChime(0, 523));
      at(1.75, () => sfxBurningFire(0, 1.75, 1.25));
      at(2.02, () => sfxBeamBlast(0, 1.25, 0.85));
      at(3.2, () => sfxBurningFire(0, 0.75, 1.15));
      break;
    case 'meteor':
      for (let i = 0; i < 6; i++) {
        at(1.08 + i * 0.28, () => sfxMeteorFall(0));
      }
      at(3.08, () => { sfxExplosion(0, true); sfxBurningFire(0.03, 0.85, 1.2); });
      break;

    // --- Beam / Wave ---
    case 'kamehame':
      at(1.05, () => beep(220, 760, 0.95, 'sine', 0.08));
      at(1.55, () => beep(320, 980, 0.48, 'triangle', 0.07));
      at(2.02, () => sfxBeamBlast(0, 1.65, 1.0));
      at(3.35, () => sfxExplosion(0, true));
      break;

    // --- Wind / Water / Ice / Acid ---
    case 'cyclone':
      at(1.0, () => sfxWindGust(0, 1.2));
      at(1.9, () => sfxWindGust(0, 1.4));
      at(3.05, () => sfxExplosion(0, false));
      break;
    case 'quirk':
      at(1.02, () => sfxElectricArc(0, 0.85, 0.95));
      at(2.58, () => { sfxWindGust(0, 0.7); sfxExplosion(0, true); });
      break;
    case 'ice':
      at(1.05, () => sfxWaterSplash(0, 0.75));
      at(1.5, () => sfxDragonRoar(0, 1.35));
      at(2.26, () => { sfxSwordSlash(0, 1.6); sfxSwordSlash(0.1, 1.85); sfxMysticChime(0.15, 1046); });
      at(3.32, () => sfxExplosion(0, false));
      break;
    case 'acid_cloud':
      at(1.05, () => sfxWindGust(0, 0.9));
      at(1.4, () => sfxAcidBubble(0));
      at(2.2, () => sfxAcidBubble(0));
      at(3.1, () => sfxExplosion(0, false));
      break;

    // --- Slash-type Moves (KEEP sword slashes, including flash_breath, flash_bisect, susanoo!) ---
    case 'flash_breath':
      at(1.05, () => sfxMysticChime(0, 880));
      for (let i = 0; i < 6; i++) {
        at(1.84 + i * 0.19, () => sfxSwordSlash(0, 1.15 + i * 0.08));
      }
      at(3.16, () => { sfxLightningStrike(0, true); sfxSwordSlash(0, 1.5); });
      break;
    case 'flash_bisect':
      at(1.05, () => sfxMysticChime(0, 1174));
      at(1.75, () => { sfxSwordSlash(0, 1.65); sfxLightningStrike(0.02, false); });
      at(2.38, () => { sfxSwordSlash(0, 1.0); sfxLightningStrike(0.03, true); });
      at(2.9, () => sfxExplosion(0, false));
      break;
    case 'blade_storm':
      for (let i = 0; i < 8; i++) {
        at(1.15 + i * 0.18, () => sfxSwordSlash(0, 1.0 + (i % 3) * 0.25));
      }
      at(3.0, () => sfxExplosion(0, false));
      break;
    case 'shrine':
      at(1.02, () => { sfxMysticChime(0, 196); sfxEarthSmash(0.05, 0.8); });
      for (let i = 0; i < 12; i++) {
        at(1.42 + i * 0.13, () => sfxSwordSlash(0, 0.85 + (i % 4) * 0.22));
      }
      at(3.22, () => sfxExplosion(0, true));
      break;
    case 'moon':
      at(1.05, () => sfxMysticChime(0, 659));
      at(1.3, () => sfxSwordSlash(0, 0.85));
      at(1.85, () => sfxSwordSlash(0, 0.98));
      at(2.4, () => sfxSwordSlash(0, 1.12));
      at(3.05, () => sfxExplosion(0, false));
      break;
    case 'susanoo':
      at(1.0, () => { sfxDragonRoar(0, 0.7); sfxEarthSmash(0.04, 1.0); });
      at(2.25, () => { sfxSwordSlash(0, 0.65); sfxExplosion(0.12, true); });
      break;

    // --- Energy / Chakra / Domain ---
    case 'twin_rasengan':
      at(1.0, () => { sfxWindGust(0, 0.9); beep(320, 660, 0.8, 'triangle', 0.055); });
      at(2.0, () => { sfxWindGust(0, 0.8); sfxExplosion(0.1, true); });
      break;
    case 'genjutsu':
      at(1.05, () => sfxMysticChime(0, 392));
      at(1.65, () => sfxMysticChime(0, 466));
      at(2.35, () => { sfxMysticChime(0, 523); sfxSwordSlash(0.15, 0.75); });
      at(3.1, () => sfxExplosion(0, false));
      break;
    case 'hollow_purple':
      at(1.05, () => beep(320, 520, 0.7, 'sine', 0.065));
      at(1.45, () => beep(180, 380, 0.7, 'sawtooth', 0.05));
      at(2.05, () => { sfxExplosion(0, true); sfxBeamBlast(0.05, 1.35, 0.72); });
      break;
    case 'darkness':
      at(1.05, () => { beep(120, 52, 1.6, 'sawtooth', 0.08); sfxWindGust(0, 1.1); });
      at(3.15, () => sfxExplosion(0, true));
      break;

    // --- Non-Slash LIGHTNING (PETIR) Overdrives: PURE electric/thunder SFX! ---
    case 'thunder_breath':
      at(1.02, () => sfxElectricArc(0, 0.8, 1.0));
      at(2.05, () => { sfxLightningStrike(0, true); sfxElectricArc(0.08, 0.55, 1.1); });
      at(2.75, () => sfxLightningStrike(0, false));
      break;
    case 'chidori':
      // Super Saiyan aura surge MP3 blended cleanly with crackling electric arcs!
      at(0.95, () => {
        playMp3(SUPER_SAIYAN_AURA_MP3, 0.92, 1.0, activeAudios);
      });
      at(1.12, () => sfxElectricArc(0, 0.95, 0.72));
      at(2.12, () => {
        sfxLightningStrike(0, true);
        sfxElectricArc(0.05, 0.65, 0.95);
      });
      break;
    case 'lightning_barrage':
      at(1.0, () => { sfxWindGust(0, 0.85); sfxElectricArc(0.05, 0.6, 0.9); });
      for (let i = 0; i < 7; i++) {
        at(1.25 + i * 0.28, () => sfxLightningStrike(0, i === 6 || i % 2 === 0));
      }
      at(3.25, () => sfxExplosion(0, true));
      break;
    case 'rai_summon':
      at(1.02, () => { sfxEarthSmash(0, 0.7); sfxMysticChime(0.05, 220); });
      at(1.38, () => sfxEarthSmash(0, 0.7));
      at(1.75, () => sfxElectricArc(0, 0.55, 1.0));
      at(2.18, () => { sfxLightningStrike(0, true); sfxElectricArc(0.05, 1.2, 1.25); });
      at(3.32, () => sfxExplosion(0, true));
      break;
    case 'thunder_pillar':
      for (let i = 0; i < 5; i++) {
        at(1.22 + i * 0.36, () => { sfxLightningStrike(0, true); sfxElectricArc(0.04, 0.36, 1.0); });
      }
      at(3.25, () => sfxExplosion(0, true));
      break;
    case 'volt_chariot':
      // Pure electric arc zips across every zigzag bounce (no sword slash!)
      for (let i = 0; i < 4; i++) {
        at(1.18 + i * 0.28, () => { sfxLightningStrike(0, false); sfxElectricArc(0.02, 0.24, 1.05); });
      }
      at(2.65, () => { sfxLightningStrike(0, true); sfxEarthSmash(0.04, 1.05); });
      break;
    case 'exclusive':
      // EX: N-Bolt Overdrive is lightning element (pure electric!)
      at(1.0, () => sfxElectricArc(0, 0.9, 1.05));
      at(2.02, () => { sfxLightningStrike(0, true); sfxElectricArc(0.04, 0.7, 1.15); });
      at(3.12, () => sfxLightningStrike(0, true));
      break;

    // --- EARTH (TANAH) Overdrives (blended & tempo-synced with rock/quake MP3!) ---
    case 'twin_palm_crush':
      at(1.05, () => sfxEarthSmash(0, 0.55));
      at(1.65, () => sfxWindGust(0, 0.48));
      // Exact clap collision at u = 0.50 (t = 2.50s)
      at(2.38, () => {
        playMp3(ROCK_QUAKE_MP3, 0.88, 1.08, activeAudios);
      });
      at(2.48, () => {
        sfxEarthSmash(0, 1.15);
        sfxRockCrack(0.22);
      });
      break;
    case 'earth_smash':
      at(1.05, () => sfxWindGust(0, 0.45));
      // Exact floor slam at u = 0.28 (t = 1.84s)
      at(1.72, () => {
        playMp3(ROCK_QUAKE_MP3, 0.92, 1.0, activeAudios);
      });
      at(1.84, () => {
        sfxEarthSmash(0, 1.1);
        sfxRockCrack(0.22);
        sfxRockCrack(0.45);
      });
      break;
    case 'golem_charge':
      at(1.0, () => { sfxEarthSmash(0, 0.65); sfxDragonRoar(0.08, 0.62); });
      at(1.9, () => sfxEarthSmash(0, 0.5));
      at(2.32, () => sfxEarthSmash(0, 0.55));
      // Exact Golem fist collision at u = 0.62 (t = 2.86s)
      at(2.74, () => {
        playMp3(ROCK_QUAKE_MP3, 0.9, 1.15, activeAudios);
      });
      at(2.85, () => sfxEarthSmash(0, 1.15));
      break;
    case 'boulder_rain':
      // First rock boom as vertical boulders begin slamming (t ~ 1.48s) + tempo-synced cracks!
      at(1.36, () => {
        playMp3(ROCK_QUAKE_MP3, 0.78, 0.92, activeAudios);
      });
      for (let i = 0; i < 6; i++) {
        at(1.48 + i * 0.28, () => {
          beep(320, 95, 0.18, 'sine', 0.04);
          sfxRockCrack(0.14);
        });
      }
      at(2.62, () => {
        playMp3(ROCK_QUAKE_MP3, 0.68, 1.12, activeAudios);
        sfxEarthSmash(0.08, 1.0);
      });
      break;
    case 'earth_spikes':
      at(1.08, () => sfxEarthSmash(0, 0.6));
      // Trigger quake MP3 synced right to spike eruption (u = 0.20 -> t = 1.60s)
      at(1.5, () => {
        playMp3(ROCK_QUAKE_MP3, 0.85, 1.02, activeAudios);
      });
      for (let i = 0; i < 4; i++) {
        at(1.62 + i * 0.28, () => {
          sfxRockCrack(0);
          sfxEarthSmash(0, 0.45);
        });
      }
      break;
    case 'rock_orbit_barrage':
      // Rising gravel hum as boulders spin overhead (1.0 - 2.25s)
      at(1.02, () => { sfxWindGust(0, 1.15); sfxRockCrack(0.2); sfxRockCrack(0.58); sfxRockCrack(0.92); });
      // Exact barrage impact burst starting u = 0.44 (t = 2.32s)
      at(2.2, () => {
        playMp3(ROCK_QUAKE_MP3, 0.94, 1.05, activeAudios);
      });
      for (let i = 0; i < 6; i++) {
        at(2.32 + i * 0.18, () => {
          sfxRockCrack(0);
          sfxEarthSmash(0.02, 0.45);
        });
      }
      break;

    case 'dragon_rider_slash':
      at(1.0, () => { sfxDragonRoar(0, 0.9); sfxWindGust(0.08, 1.3); });
      at(2.15, () => { sfxWindGust(0, 0.9); sfxSwordSlash(0.18, 0.78); sfxSwordSlash(0.28, 1.08); });
      at(2.65, () => { sfxExplosion(0, true); sfxDragonRoar(0.08, 1.12); });
      break;

    case 'tsunami':
      at(1.0, () => { sfxWaterSplash(0, 1.2); noiseBurst(1.6, 'lowpass', 420, 180, 0.85, 0.18, 0); });
      at(2.05, () => { sfxWaterSplash(0, 1.1); noiseBurst(1.4, 'bandpass', 680, 260, 1.2, 0.2, 0); });
      at(2.95, () => { sfxExplosion(0, true); sfxWaterSplash(0.08, 0.85); });
      break;

    case 'great_wind_chop':
      at(1.0, () => sfxWindGust(0, 1.15));
      at(2.15, () => { sfxWindGust(0, 0.9); sfxSwordSlash(0.05, 0.72); sfxSwordSlash(0.14, 1.15); });
      at(2.65, () => { sfxExplosion(0, false); sfxWindGust(0.05, 0.75); });
      break;

    case 'hellfire_ash':
      at(1.0, () => sfxBurningFire(0, 1.8, 1.25));
      at(2.25, () => { sfxExplosion(0, true); sfxBurningFire(0.05, 1.45, 1.3); });
      break;

    case 'glacier_dragon_slash':
      at(1.0, () => { sfxDragonRoar(0, 1.32); sfxWindGust(0.12, 1.0); });
      at(1.92, () => { sfxWaterSplash(0, 0.65); sfxMysticChime(0.05, 1175); sfxMysticChime(0.22, 1568); });
      // Crisp 1x blue slash + crystalline shatter (u ~ 0.62 -> t = 2.86s)
      at(2.86, () => { sfxSwordSlash(0, 1.65); sfxMysticChime(0.06, 1760); noiseBurst(0.45, 'highpass', 2600, 900, 1.5, 0.14, 0.08); });
      break;

    case 'kirin':
      at(1.0, () => {
        playMp3(SUPER_SAIYAN_AURA_MP3, 0.62, 0.92, activeAudios);
        sfxDragonRoar(0.08, 1.18);
        sfxElectricArc(0.04, 1.2, 0.9);
      });
      // Colossal Kirin dive bolt impact (u = 0.56 -> t = 2.68s)
      at(2.68, () => {
        sfxLightningStrike(0, true);
        sfxExplosion(0.04, true);
        sfxElectricArc(0.08, 0.95, 1.25);
      });
      break;

    default:
      at(1.0, () => sfxElectricArc(0, 0.8, 0.95));
      at(2.2, () => sfxLightningStrike(0, true));
      break;
  }

  return () => {
    for (const id of timers) {
      window.clearTimeout(id);
    }
    for (const a of activeAudios) {
      try {
        a.pause();
        a.currentTime = 0;
      } catch {
        // ignore cleanup error
      }
    }
  };
}

export type RpgSfx =
  | 'select'
  | 'slash'
  | 'dualSlash'
  | 'fire'
  | 'water'
  | 'river'
  | 'wood'
  | 'wind'
  | 'earth'
  | 'lightning'
  | 'beam'
  | 'meteor'
  | 'roar'
  | 'crit'
  | 'hurt'
  | 'guard'
  | 'victory'
  | 'defeat'
  | 'henshin';

export function playRpgSfx(kind: RpgSfx, muted = false): void {
  if (muted) return;
  switch (kind) {
    case 'select':
      beep(620, 760, 0.05, 'square', 0.045);
      break;
    case 'slash':
      sfxSwordSlash(0, 1.0);
      break;
    case 'dualSlash':
      sfxSwordSlash(0, 1.05);
      sfxSwordSlash(0.09, 1.25);
      break;
    case 'fire':
      sfxBurningFire(0, 0.72, 1.05);
      break;
    case 'water':
      sfxWaterSplash(0, 0.45);
      break;
    case 'river':
      sfxWaterSplash(0, 0.35);
      beep(420, 820, 0.14, 'triangle', 0.055, 0.12);
      break;
    case 'wood':
      beep(190, 290, 0.14, 'square', 0.055);
      beep(280, 420, 0.16, 'triangle', 0.06, 0.08);
      noiseBurst(0.18, 'bandpass', 600, 1200, 2.0, 0.06, 0);
      break;
    case 'wind':
      sfxWindGust(0, 0.45);
      break;
    case 'earth':
      playMp3(ROCK_QUAKE_MP3, 0.45, 1.18);
      sfxEarthSmash(0, 0.62);
      break;
    case 'lightning':
      sfxLightningStrike(0, true);
      break;
    case 'beam':
      sfxBeamBlast(0, 0.9, 1.0);
      break;
    case 'meteor':
      sfxMeteorFall(0);
      break;
    case 'roar':
      sfxDragonRoar(0, 1.0);
      break;
    case 'crit':
      beep(784, 1175, 0.08, 'square', 0.06);
      beep(1046, 1568, 0.12, 'square', 0.06, 0.06);
      break;
    case 'hurt':
      beep(200, 72, 0.2, 'sawtooth', 0.09);
      noiseBurst(0.12, 'lowpass', 600, 180, 1.0, 0.09, 0);
      break;
    case 'guard':
      beep(330, 440, 0.1, 'triangle', 0.06);
      beep(440, 587, 0.12, 'triangle', 0.05, 0.06);
      break;
    case 'henshin':
      playMp3(OVERDRIVE_INTRO_MP3, 0.85, 1.0);
      break;
    case 'victory':
      playMp3(VICTORY_DRAGON_MP3, 0.92, 1.0);
      break;
    case 'defeat':
      [392, 349, 311, 261].forEach((n, i) => {
        beep(n, n * 0.92, 0.22, 'sawtooth', 0.055, i * 0.15);
      });
      break;
  }
}
