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
      at(1.0, () => { sfxDragonRoar(0, 0.7); sfxBurningFire(0.05, 1.35, 1.0); sfxEarthSmash(0.04, 1.0); });
      at(1.85, () => { sfxSwordSlash(0, 0.62); sfxBurningFire(0.05, 1.0, 1.15); sfxExplosion(0.16, true); });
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

    case 'portal_dragon':
      // Panel 1: Incantation grimoire opens (1.80s)
      at(1.8, () => {
        sfxMysticChime(0, 587);
        sfxMysticChime(0.25, 880);
        sfxMysticChime(0.5, 1175);
        sfxWindGust(0.1, 0.9);
      });
      // Panel 2: Dimensional Portal widens (4.20s)
      at(4.2, () => {
        beep(115, 54, 1.4, 'sawtooth', 0.11, 0);
        sfxWindGust(0.1, 1.2);
        sfxElectricArc(0.2, 0.95, 0.85);
      });
      // Panel 3: Slow majestic Dragon emergence out of vortex (7.20s–11.80s)
      at(7.2, () => {
        beep(90, 42, 1.8, 'triangle', 0.13, 0);
        sfxElectricArc(0.15, 0.85, 0.95);
        sfxDragonRoar(0.45, 0.78);
      });
      at(9.3, () => {
        sfxWindGust(0, 1.1);
        sfxDragonRoar(0.2, 0.92);
        sfxElectricArc(0.35, 1.0, 1.15);
      });
      // Panel 4: Dramatic Zoom-In Dragon Eye stares into camera (11.80s–15.00s)
      at(11.8, () => {
        sfxMysticChime(0, 1568);
        beep(140, 44, 0.95, 'triangle', 0.15, 0);
      });
      at(13.1, () => {
        beep(85, 38, 1.1, 'sine', 0.12, 0);
        sfxMysticChime(0.2, 1175);
      });
      // Panel 5: Charging annihilation core skyward (15.00s–17.20s)
      at(15.0, () => {
        playMp3(DRAGON_ELECTRIC_BLAST_MP3, 0.96, 0.86, activeAudios);
        sfxElectricArc(0.15, 1.35, 1.2);
      });
      // Panel 6: Colossal Annihilation Beam blasts enemies (17.20s–20.00s)
      at(17.2, () => {
        sfxBeamBlast(0, 2.2, 0.9);
        sfxDragonRoar(0.08, 0.84);
        sfxExplosion(0.45, true);
        sfxEarthSmash(0.6, 0.88);
      });
      at(18.2, () => {
        sfxExplosion(0, true);
        sfxRockCrack(0.18);
      });
      break;

    case 'planetary_devastation':
      // Gravity singularity launches skyward
      at(1.2, () => {
        sfxMysticChime(0, 440);
        beep(120, 48, 1.2, 'sawtooth', 0.12, 0.1);
      });
      // 3D boulders ripping up and orbiting into sphere
      at(2.8, () => {
        playMp3(ROCK_QUAKE_MP3, 0.88, 0.95, activeAudios);
        sfxRockCrack(0.2);
        sfxEarthSmash(0.55, 0.85);
      });
      at(4.4, () => {
        sfxRockCrack(0);
        sfxWindGust(0.1, 1.1);
        sfxEarthSmash(0.4, 0.9);
      });
      // Cataclysmic planetary slam & explosion
      at(6.1, () => {
        sfxEarthSmash(0, 1.3);
        sfxExplosion(0.25, true);
        sfxLightningStrike(0.35, true);
      });
      break;

    case 'final_flash_3d':
      // 3D camera sweep charging twin golden spheres
      at(1.2, () => {
        playMp3(SUPER_SAIYAN_AURA_MP3, 0.85, 0.92, activeAudios);
        sfxElectricArc(0.25, 1.4, 1.05);
      });
      // Palms slam together firing Final Flash
      at(3.7, () => {
        sfxBeamBlast(0, 2.4, 1.05);
        sfxLightningStrike(0.12, true);
      });
      // Outer space cut-out planet-curving supernova
      at(5.5, () => {
        sfxBeamBlast(0, 2.2, 0.86);
        sfxExplosion(0.85, true);
      });
      break;

    case 'starburst_gate':
      // Hill of Swords reality gate opens
      at(1.2, () => {
        sfxMysticChime(0, 660);
        sfxMysticChime(0.25, 990);
        sfxWindGust(0.15, 0.95);
      });
      // 16-Hit Dual Blade Rush
      for (let h = 0; h < 12; h++) {
        at(3.4 + h * 0.24, () => sfxSwordSlash(0, 0.88 + (h % 4) * 0.14));
      }
      // Final X-Shatter finisher
      at(6.6, () => {
        sfxSwordSlash(0, 1.35);
        sfxSwordSlash(0.08, 0.78);
        sfxExplosion(0.22, true);
      });
      break;

    case 'getsuga_tensho':
      at(1.0, () => { sfxMysticChime(0, 988); sfxWindGust(0.08, 0.85); });
      at(2.5, () => { sfxSwordSlash(0, 0.72); sfxBeamBlast(0.1, 1.8, 0.75); sfxExplosion(0.85, true); });
      break;

    case 'ishida_arrow':
      at(1.0, () => { sfxMysticChime(0, 1175); sfxElectricArc(0.12, 0.7, 0.85); });
      for (let i = 0; i < 10; i++) {
        at(2.5 + i * 0.3, () => {
          sfxSwordSlash(0, 1.5 + (i % 3) * 0.18);
          beep(1650 - (i % 3) * 180, 420, 0.14, 'triangle', 0.06);
        });
      }
      at(5.6, () => sfxExplosion(0, true));
      break;

    case 'shinji_bankai':
      at(1.0, () => {
        sfxMysticChime(0, 523);
        sfxMysticChime(0.35, 659);
        beep(140, 48, 1.25, 'triangle', 0.12, 0.15);
      });
      for (let i = 0; i < 7; i++) {
        at(2.45 + i * 0.48, () => {
          sfxSwordSlash(0, 0.9 + (i % 3) * 0.2);
          sfxElectricArc(0.04, 0.24, 0.75);
        });
      }
      at(5.6, () => { sfxExplosion(0, true); sfxEarthSmash(0.12, 0.85); });
      break;

    case 'ora_barrage':
      at(0.95, () => {
        playMp3(SUPER_SAIYAN_AURA_MP3, 0.65, 1.05, activeAudios);
        sfxMysticChime(0, 880);
      });
      for (let i = 0; i < 14; i++) {
        at(2.25 + i * 0.18, () => {
          sfxRockCrack(0);
          beep(240 + (i % 4) * 45, 70, 0.08, 'triangle', 0.09);
        });
      }
      at(4.95, () => { sfxEarthSmash(0, 1.2); sfxExplosion(0.05, true); });
      break;

    case 'subzero_fatality':
      at(0.95, () => { beep(120, 40, 0.65, 'sawtooth', 0.14); sfxMysticChime(0.1, 311); });
      at(1.9, () => { sfxWaterSplash(0, 0.45); beep(1950, 980, 0.38, 'sine', 0.07); });
      at(3.9, () => { sfxRockCrack(0); sfxEarthSmash(0.04, 1.2); sfxExplosion(0.1, true); });
      break;

    case 'united_states_smash':
      at(1.0, () => { sfxMysticChime(0, 784); sfxWindGust(0.1, 0.9); });
      at(2.3, () => { sfxWindGust(0, 1.6); sfxElectricArc(0.2, 1.1, 1.05); });
      at(4.0, () => { sfxEarthSmash(0, 1.35); sfxExplosion(0.06, true); sfxLightningStrike(0.15, true); });
      break;

    case 'unlimited_void_3d':
      at(1.0, () => { sfxMysticChime(0, 1318); sfxMysticChime(0.22, 1760); });
      at(2.2, () => { beep(95, 220, 2.2, 'sine', 0.12); sfxWindGust(0.1, 1.4); });
      at(5.0, () => { beep(140, 34, 1.1, 'triangle', 0.16); sfxExplosion(0.1, true); });
      break;

    case 'thunder_god_flash':
      at(1.0, () => {
        sfxSwordSlash(0, 1.3);
        sfxSwordSlash(0.35, 1.45);
        sfxElectricArc(0.5, 0.7, 0.9);
      });
      for (let i = 0; i < 4; i++) {
        at(2.0 + i * 0.42, () => sfxLightningStrike(0, i === 3));
      }
      at(3.9, () => { sfxWindGust(0, 1.0); sfxExplosion(0.1, true); });
      break;

    case 'excalibur_caliburn':
      at(1.0, () => { sfxMysticChime(0, 880); sfxMysticChime(0.25, 1318); });
      at(2.4, () => { sfxBeamBlast(0, 2.6, 1.08); sfxExplosion(0.9, true); });
      break;

    case 'matrix_bullet_time':
      at(1.0, () => { beep(420, 110, 0.95, 'sine', 0.11); sfxWindGust(0.1, 1.1); });
      for (let i = 0; i < 5; i++) {
        at(1.8 + i * 0.35, () => beep(180 + i * 35, 65, 0.18, 'triangle', 0.08));
      }
      at(3.8, () => { sfxEarthSmash(0, 1.1); sfxExplosion(0.08, true); });
      break;

    case 'five_dragon_wing_slash':
      at(1.0, () => sfxDragonRoar(0, 1.08));
      for (let d = 0; d < 5; d++) {
        at(1.3 + d * 0.55, () => {
          sfxSwordSlash(0, 1.0 + d * 0.08);
          sfxWindGust(0.06, 0.45);
          if (d === 2 || d === 4) sfxDragonRoar(0.08, 0.95 + d * 0.05);
        });
      }
      at(4.65, () => sfxExplosion(0, true));
      break;

    case 'cero_espada':
      at(0.95, () => { beep(220, 920, 1.4, 'sawtooth', 0.09); sfxMysticChime(0.2, 660); });
      at(2.7, () => { sfxBeamBlast(0, 2.4, 0.92); sfxExplosion(0.5, true); });
      break;

    case 'kage_bunshin_barrage':
      at(0.9, () => sfxWindGust(0, 0.55));
      for (let c = 0; c < 8; c++) {
        at(1.15 + c * 0.42, () => {
          sfxSwordSlash(0, 1.1 + (c % 3) * 0.12);
          beep(190 + c * 22, 85, 0.09, 'triangle', 0.08);
        });
      }
      at(4.95, () => { sfxEarthSmash(0, 1.3); sfxExplosion(0.08, true); });
      break;

    case 'byakugan_twister':
      at(1.0, () => { sfxMysticChime(0, 988); sfxWindGust(0.15, 2.8); });
      for (let i = 0; i < 6; i++) {
        at(1.5 + i * 0.48, () => beep(320 + i * 45, 720, 0.18, 'sine', 0.06));
      }
      at(5.1, () => sfxExplosion(0, true));
      break;

    case 'compass_demon_fist':
      at(0.95, () => sfxMysticChime(0, 523));
      for (let i = 0; i < 9; i++) {
        at(1.35 + i * 0.36, () => {
          beep(170 + (i % 3) * 40, 62, 0.1, 'sawtooth', 0.1);
          sfxWindGust(0.04, 0.25);
        });
      }
      at(5.1, () => { sfxEarthSmash(0, 1.25); sfxExplosion(0.06, true); });
      break;

    case 'spirit_bomb_galaxy':
      at(0.9, () => { sfxMysticChime(0, 740); sfxWindGust(0.2, 2.4); });
      at(3.6, () => { beep(240, 58, 1.2, 'sawtooth', 0.13); });
      at(5.2, () => { sfxEarthSmash(0, 1.4); sfxExplosion(0.05, true); });
      break;

    case 'king_crimson_erase':
      at(1.1, () => { beep(140, 42, 0.75, 'sawtooth', 0.16); });
      at(2.1, () => { sfxWindGust(0, 1.2); beep(880, 220, 0.5, 'sine', 0.07); });
      at(4.15, () => { sfxSwordSlash(0, 0.85); sfxExplosion(0.08, true); });
      break;

    case 'gum_gum_bajrang':
      at(1.0, () => { sfxWindGust(0, 1.4); sfxElectricArc(0.2, 0.9, 1.0); });
      at(2.4, () => { beep(110, 38, 1.6, 'sawtooth', 0.12); sfxLightningStrike(0.4, false); });
      at(4.55, () => { sfxEarthSmash(0, 1.5); sfxExplosion(0.04, true); sfxLightningStrike(0.12, true); });
      break;

    case 'orbital_icbm_swarm':
      for (let m = 0; m < 10; m++) {
        at(1.05 + m * 0.25, () => {
          beep(980, 260, 0.22, 'sine', 0.05);
          sfxBurningFire(0.18, 0.35, 0.75);
        });
      }
      at(4.2, () => { sfxBeamBlast(0, 1.9, 1.15); sfxExplosion(0.4, true); });
      break;

    case 'shadow_monarch_arise':
      at(1.0, () => { beep(90, 42, 1.3, 'sawtooth', 0.14); sfxMysticChime(0.2, 392); });
      at(2.5, () => { sfxDragonRoar(0, 0.82); sfxElectricArc(0.15, 0.9, 0.95); });
      at(4.7, () => { sfxExplosion(0, true); sfxSwordSlash(0.1, 1.1); });
      break;

    case 'atomic_purple_flare':
      at(1.0, () => sfxMysticChime(0, 1046));
      at(2.0, () => { beep(180, 740, 1.1, 'sine', 0.09); sfxMysticChime(0.3, 1318); });
      at(3.25, () => { sfxBeamBlast(0, 2.5, 0.95); sfxExplosion(0.2, true); });
      break;

    case 'celestial_meteor_sword':
      at(1.0, () => { sfxMysticChime(0, 880); sfxMeteorFall(0.3); });
      at(2.5, () => sfxWindGust(0, 1.5));
      at(4.2, () => { sfxEarthSmash(0, 1.4); sfxSwordSlash(0.05, 0.78); sfxExplosion(0.1, true); });
      break;

    case 'chain_judgement_gate':
      at(1.0, () => sfxMysticChime(0, 988));
      for (let i = 0; i < 6; i++) {
        at(1.4 + i * 0.42, () => {
          sfxSwordSlash(0, 1.25 + (i % 2) * 0.15);
          beep(1240, 620, 0.1, 'triangle', 0.07);
        });
      }
      at(4.55, () => sfxExplosion(0, true));
      break;

    case 'sonic_boom_overdrive':
      at(1.0, () => { sfxWindGust(0, 2.8); sfxElectricArc(0.2, 1.4, 0.95); });
      for (let i = 0; i < 5; i++) {
        at(1.6 + i * 0.48, () => beep(280 + i * 95, 760 + i * 120, 0.16, 'sawtooth', 0.06));
      }
      at(5.05, () => { sfxLightningStrike(0, true); sfxExplosion(0.04, true); });
      break;

    case 'crimson_flare_eclipse':
      at(1.0, () => { sfxBurningFire(0, 2.8, 1.15); sfxDragonRoar(0.3, 0.95); });
      for (let i = 0; i < 6; i++) {
        at(1.5 + i * 0.46, () => sfxSwordSlash(0, 1.15 + (i % 3) * 0.1));
      }
      at(4.75, () => { sfxExplosion(0, true); sfxBurningFire(0.1, 1.0, 1.2); });
      break;

    case 'pdragon_solar_wyvern':
      at(1.5, () => { sfxMysticChime(0, 784); sfxBurningFire(0.25, 1.8, 0.9); });
      at(3.6, () => sfxWindGust(0, 1.6));
      at(5.8, () => sfxDragonRoar(0, 1.05));
      at(8.9, () => sfxMysticChime(0, 1175));
      at(11.1, () => { sfxBeamBlast(0, 2.3, 1.1); sfxBurningFire(0, 2.2, 1.2); sfxExplosion(0.55, true); });
      break;

    case 'pdragon_abyss_leviathan':
      at(1.5, () => { sfxMysticChime(0, 523); sfxWaterSplash(0.2, 1.6); });
      at(3.5, () => sfxWaterSplash(0, 2.0));
      at(5.8, () => sfxDragonRoar(0, 0.88));
      at(8.9, () => sfxMysticChime(0, 988));
      at(11.1, () => { sfxBeamBlast(0, 2.1, 0.95); sfxWaterSplash(0.1, 1.9); sfxExplosion(0.65, true); });
      break;

    case 'pdragon_storm_sovereign':
      at(1.5, () => { sfxMysticChime(0, 880); sfxElectricArc(0.2, 1.4, 1.0); });
      at(3.5, () => sfxElectricArc(0, 1.5, 1.1));
      at(5.7, () => sfxDragonRoar(0, 1.12));
      at(6.5, () => sfxDragonRoar(0, 0.95));
      at(7.3, () => sfxDragonRoar(0, 1.22));
      at(8.9, () => sfxElectricArc(0, 1.2, 1.2));
      at(11.1, () => { sfxLightningStrike(0, true); sfxBeamBlast(0.1, 2.0, 1.1); sfxExplosion(0.6, true); });
      break;

    case 'pdragon_emerald_tempest':
      at(1.5, () => { sfxMysticChime(0, 659); sfxWindGust(0.2, 2.0); });
      at(3.6, () => sfxWindGust(0, 2.2));
      at(5.8, () => sfxDragonRoar(0, 1.15));
      at(8.9, () => sfxMysticChime(0, 1318));
      for (let i = 0; i < 6; i++) {
        at(11.1 + i * 0.28, () => sfxSwordSlash(0, 1.18 + (i % 3) * 0.12));
      }
      at(12.8, () => { sfxWindGust(0, 1.5); sfxExplosion(0.12, true); });
      break;

    case 'pdragon_titan_behemoth':
      at(1.5, () => { sfxEarthSmash(0, 1.0); playMp3(ROCK_QUAKE_MP3, 0.65, 0.95); });
      at(3.5, () => sfxEarthSmash(0, 1.15));
      at(5.9, () => sfxDragonRoar(0, 0.76));
      at(8.9, () => beep(120, 52, 0.9, 'sawtooth', 0.12));
      at(11.1, () => { sfxEarthSmash(0, 1.55); sfxBurningFire(0.1, 1.4, 0.85); sfxExplosion(0.45, true); });
      break;

    case 'pdragon_glacier_seraph':
      at(1.5, () => { sfxMysticChime(0, 1175); sfxWindGust(0.2, 1.6); });
      at(3.5, () => sfxMysticChime(0, 1568));
      at(5.8, () => sfxDragonRoar(0, 1.18));
      at(8.9, () => sfxMysticChime(0, 1760));
      at(11.2, () => { sfxSwordSlash(0, 0.92); sfxExplosion(0.35, true); sfxMysticChime(0.4, 2093); });
      break;

    case 'pdragon_void_specter':
      at(1.5, () => { beep(120, 42, 1.6, 'sawtooth', 0.14); sfxMysticChime(0.2, 392); });
      at(3.5, () => beep(180, 46, 1.4, 'sawtooth', 0.12));
      at(5.8, () => sfxDragonRoar(0, 0.72));
      at(8.9, () => sfxElectricArc(0, 1.2, 0.85));
      at(11.1, () => { sfxBeamBlast(0, 2.2, 0.78); sfxExplosion(0.5, true); });
      break;

    case 'pdragon_mecha_nova':
      at(1.5, () => { beep(440, 1320, 0.35, 'square', 0.07); sfxElectricArc(0.2, 1.2, 1.1); });
      at(3.5, () => beep(880, 1760, 0.25, 'sine', 0.07));
      at(5.8, () => sfxDragonRoar(0, 1.05));
      for (let i = 0; i < 4; i++) {
        at(8.9 + i * 0.25, () => beep(1400, 900, 0.08, 'square', 0.06));
      }
      at(11.1, () => { sfxBeamBlast(0, 2.4, 1.15); sfxLightningStrike(0.15, true); sfxExplosion(0.5, true); });
      break;

    case 'pdragon_sakura_ryujin':
      at(1.5, () => { sfxMysticChime(0, 1046); sfxWindGust(0.2, 1.8); });
      at(3.5, () => sfxMysticChime(0, 1318));
      at(5.8, () => sfxDragonRoar(0, 1.08));
      at(8.9, () => sfxMysticChime(0, 1568));
      for (let i = 0; i < 5; i++) {
        at(11.1 + i * 0.32, () => { sfxSwordSlash(0, 1.12); sfxMysticChime(0.05, 880 + i * 88); });
      }
      at(12.8, () => { sfxWindGust(0, 1.5); sfxExplosion(0.1, true); });
      break;

    case 'pdragon_chromatic_omega':
      at(1.5, () => { sfxMysticChime(0, 1318); sfxElectricArc(0.2, 1.4, 1.05); });
      at(3.5, () => sfxMysticChime(0, 1568));
      at(5.8, () => sfxDragonRoar(0, 1.12));
      at(8.9, () => sfxMysticChime(0, 1976));
      for (let i = 0; i < 7; i++) {
        at(11.0 + i * 0.2, () => { sfxMysticChime(0, 660 + i * 110); sfxSwordSlash(0.04, 1.2); });
      }
      at(12.5, () => { sfxBeamBlast(0, 2.0, 1.05); sfxLightningStrike(0.1, true); sfxExplosion(0.3, true); });
      break;

    case 'zolda_artillery_3d':
      // Act I: heavy mech summon stomp & servo hum
      at(0.2, () => { beep(95, 55, 1.2, 'sawtooth', 0.14); sfxEarthSmash(0.35, 1.15); });
      at(1.1, () => sfxEarthSmash(0, 1.3));
      // Act II: Weapon bay latches + 6 rapid tactical lock-on beeps!
      at(1.85, () => { beep(240, 480, 0.25, 'square', 0.08); });
      for (let i = 0; i < 6; i++) {
        at(2.0 + i * 0.22, () => beep(1280 + i * 95, 1640 + i * 60, 0.09, 'square', 0.07));
      }
      // Act III: Non-stop gatling bursts + missile launches + staggered explosions + railgun snaps!
      for (let g = 0; g < 16; g++) {
        at(3.55 + g * 0.2, () => beep(180, 90, 0.06, 'sawtooth', 0.06));
      }
      for (let m = 0; m < 10; m++) {
        at(3.6 + m * 0.32, () => sfxWindGust(0, 0.35));
        at(4.15 + m * 0.3, () => sfxExplosion(0, m % 2 === 0));
      }
      for (let r = 0; r < 5; r++) {
        at(3.75 + r * 0.65, () => sfxBeamBlast(0, 0.32, 1.35));
      }
      // Act IV: Simultaneous Omega Buster + Twin Railguns + final mega detonation!
      at(7.2, () => { sfxBeamBlast(0, 2.7, 0.92); sfxElectricArc(0.1, 2.2, 1.25); });
      at(7.55, () => sfxExplosion(0, true));
      at(8.15, () => sfxExplosion(0, true));
      at(8.95, () => { sfxEarthSmash(0, 1.6); sfxExplosion(0.1, true); });
      break;

    case 'tsukuyomi_crimson_eye':
    case 'kaleido_mangekyo_vortex':
    case 'mirror_genjutsu_labyrinth':
    case 'nightmare_clock_illusion':
      at(0.6, () => { sfxMysticChime(0, 740); beep(180, 75, 1.4, 'sawtooth', 0.1); });
      for (let i = 0; i < 6; i++) {
        at(1.8 + i * 0.55, () => sfxMysticChime(0, 620 - i * 45));
      }
      at(4.5, () => sfxElectricArc(0, 1.2, 1.1));
      at(5.8, () => { sfxSwordSlash(0, 1.5); sfxExplosion(0.08, true); });
      break;

    case 'amaterasu_black_flames':
    case 'eclipse_zero_fang':
      at(0.9, () => sfxMysticChime(0, 520));
      at(2.4, () => sfxBurningFire(0, 2.8, 1.25));
      at(5.0, () => { sfxEarthSmash(0, 1.3); sfxExplosion(0.1, true); });
      break;

    case 'noir_ink_eclipse':
    case 'shadow_puppet_dominion':
    case 'silent_crow_dispersion':
    case 'abyss_monochrome_void':
      at(1.2, () => sfxWindGust(0, 1.5));
      at(3.4, () => sfxSwordSlash(0, 1.4));
      at(4.7, () => { sfxSwordSlash(0, 1.8); sfxExplosion(0.12, true); });
      break;

    case 'zolda_giga_cannon_mk2':
    case 'orbital_mecha_drop':
      for (let g = 0; g < 12; g++) {
        at(3.1 + g * 0.22, () => beep(175, 85, 0.06, 'sawtooth', 0.07));
      }
      at(3.4, () => sfxBeamBlast(0, 2.5, 0.95));
      at(5.8, () => sfxExplosion(0, true));
      break;

    case 'dimension_rift_collapse':
    case 'astral_portal_armada':
      for (let p = 0; p < 5; p++) {
        at(1.4 + p * 0.45, () => sfxMysticChime(0, 820 + p * 120));
        at(3.2 + p * 0.4, () => sfxBeamBlast(0, 0.45, 1.25));
      }
      at(6.0, () => sfxExplosion(0, true));
      break;

    case 'gaia_world_tree_wrath':
    case 'volcanic_gaia_eruption':
      at(1.2, () => sfxRockCrack(0));
      at(2.9, () => sfxBurningFire(0, 2.2, 1.1));
      at(5.2, () => { sfxEarthSmash(0, 1.6); sfxExplosion(0.1, true); });
      break;

    case 'colossal_titan_palm':
    case 'colossal_meteor_stomp':
      at(1.4, () => sfxWindGust(0, 2.0));
      at(4.4, () => { sfxEarthSmash(0, 1.9); sfxExplosion(0.06, true); });
      break;

    case 'dragon3d_crimson_bahamut':
    case 'dragon3d_frost_sovereign':
      at(1.1, () => sfxDragonRoar(0, 0.95));
      at(3.4, () => sfxBeamBlast(0, 2.8, 0.92));
      at(6.2, () => sfxExplosion(0, true));
      break;

    case 'blackhole_singularity':
    case 'cosmic_big_bang':
      at(1.1, () => { beep(120, 42, 1.8, 'sawtooth', 0.12); sfxMysticChime(0.2, 660); });
      at(3.4, () => { sfxElectricArc(0, 1.6, 1.05); });
      at(5.2, () => { sfxBeamBlast(0, 2.2, 0.85); sfxExplosion(0.15, true); });
      break;

    case 'chrono_timestop':
    case 'mirror_dimension_shatter':
    case 'prism_refraction_burst':
      for (let i = 0; i < 8; i++) {
        at(1.3 + i * 0.42, () => sfxMysticChime(0, 880 + i * 110));
      }
      at(5.6, () => { sfxSwordSlash(0, 1.5); sfxExplosion(0.12, true); });
      break;

    case 'supernova_flare':
    case 'asura_hundred_arms':
    case 'phoenix_rebirth_dive':
      at(1.2, () => { sfxDragonRoar(0, 0.9); sfxBurningFire(0.15, 2.4, 1.25); });
      for (let i = 0; i < 8; i++) {
        at(2.4 + i * 0.28, () => sfxSwordSlash(0, 1.1 + (i % 3) * 0.15));
      }
      at(5.3, () => { sfxExplosion(0, true); sfxBurningFire(0.05, 1.2, 1.15); });
      break;

    case 'leviathan_maelstrom':
    case 'absolute_zero_coffin':
      at(1.2, () => { sfxWaterSplash(0, 1.1); sfxDragonRoar(0.3, 0.95); });
      at(3.5, () => sfxWindGust(0, 1.6));
      at(5.6, () => { sfxRockCrack(0); sfxExplosion(0.1, true); });
      break;

    case 'tectonic_cataclysm':
      at(1.4, () => sfxRockCrack(0));
      at(3.2, () => sfxEarthSmash(0, 1.2));
      at(5.2, () => { sfxEarthSmash(0, 1.5); sfxExplosion(0.1, true); });
      break;

    case 'cyber_orbital_barrage':
    case 'thunder_qilin_descent':
    case 'mach_golden_afterimage':
      for (let i = 0; i < 6; i++) {
        at(1.4 + i * 0.45, () => { beep(1200 + i * 120, 480, 0.1, 'square', 0.06); sfxElectricArc(0.04, 0.45, 1.1); });
      }
      at(4.8, () => { sfxBeamBlast(0, 2.0, 0.95); sfxLightningStrike(0.1, true); sfxExplosion(0.25, true); });
      break;

    case 'valkyrie_tempest_dive':
    case 'sakura_blossom_storm':
    case 'shuriken_hurricane':
    case 'bloodmoon_crimson_rain':
    case 'void_chains_execution':
    case 'necro_soul_harvest':
      at(1.2, () => sfxWindGust(0, 1.2));
      for (let i = 0; i < 7; i++) {
        at(2.1 + i * 0.42, () => sfxSwordSlash(0, 0.95 + (i % 4) * 0.14));
      }
      at(5.3, () => { sfxSwordSlash(0, 1.55); sfxExplosion(0.14, true); });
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
