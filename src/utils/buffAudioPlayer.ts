// YouTube IFrame API audio snippet player for Wayang Power-Up Buff!
// Strictly plays https://www.youtube.com/watch?v=Jb71qQcx3Ds from 00:04.90 to 00:09.30
// with smooth volume fade-out finishing strictly before 00:11.00.

const BUFF_VIDEO_ID = 'Jb71qQcx3Ds';
const START_SEC = 4.9;
const FADE_START_SEC = 8.35;
const END_SEC = 9.3;
const HARD_STOP_SEC = 10.6;
const CONTAINER_ID = 'nf-wayang-buff-yt-player';

interface YtPlayerLike {
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo?: () => void;
  setVolume: (vol: number) => void;
  mute?: () => void;
  unMute?: () => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
}

interface YtApiLike {
  Player: new (
    elId: string,
    opts: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YtPlayerLike }) => void;
        onStateChange?: (e: { data: number; target: YtPlayerLike }) => void;
        onError?: () => void;
      };
    }
  ) => YtPlayerLike;
  PlayerState?: {
    PLAYING: number;
    PAUSED: number;
    ENDED: number;
  };
}

interface YtWindowLike {
  YT?: YtApiLike;
  onYouTubeIframeAPIReady?: () => void;
}

function getYtWindow(): YtWindowLike {
  return window as unknown as YtWindowLike;
}

let ytPlayer: YtPlayerLike | null = null;
let ytReady = false;
let ytLoading = false;
let ytErrored = false;
let pendingPlay = false;
let monitorTimer: number | null = null;
let fallbackTimeout: number | null = null;
let fallbackNodes: { osc1?: OscillatorNode; osc2?: OscillatorNode; gain?: GainNode; ctx?: AudioContext } | null = null;
let clipWallStart = 0;

function clearTimers() {
  if (monitorTimer !== null) {
    window.clearInterval(monitorTimer);
    monitorTimer = null;
  }
  if (fallbackTimeout !== null) {
    window.clearTimeout(fallbackTimeout);
    fallbackTimeout = null;
  }
}

function stopFallbackSynth() {
  if (!fallbackNodes) return;
  try {
    const { gain, osc1, osc2, ctx } = fallbackNodes;
    if (gain && ctx && ctx.state !== 'closed') {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    }
    window.setTimeout(() => {
      try { osc1?.stop(); } catch { /* ignore */ }
      try { osc2?.stop(); } catch { /* ignore */ }
      try { void ctx?.close(); } catch { /* ignore */ }
    }, 240);
  } catch {
    // ignore cleanup errors
  }
  fallbackNodes = null;
}

function playFallbackKiSynth() {
  stopFallbackSynth();
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.25);
    gain.gain.setValueAtTime(0.14, now + 3.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 4.35);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(520, now + 4.3);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(72, now);
    osc1.frequency.exponentialRampToValueAtTime(196, now + 0.55);
    osc1.frequency.linearRampToValueAtTime(235, now + 3.2);
    osc1.frequency.exponentialRampToValueAtTime(110, now + 4.3);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(144, now);
    osc2.frequency.exponentialRampToValueAtTime(392, now + 0.55);
    osc2.frequency.linearRampToValueAtTime(466, now + 3.2);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 4.45);
    osc2.stop(now + 4.45);
    fallbackNodes = { osc1, osc2, gain, ctx };
  } catch {
    // ignore Web Audio failures
  }
}

function startClipMonitor() {
  clearTimers();
  clipWallStart = performance.now();

  monitorTimer = window.setInterval(() => {
    if (!ytPlayer || !ytReady) return;
    const elapsedWall = (performance.now() - clipWallStart) / 1000;
    let cur = START_SEC + elapsedWall;
    try {
      const ytTime = ytPlayer.getCurrentTime();
      if (Number.isFinite(ytTime) && ytTime > 0.1) cur = ytTime;
    } catch {
      // fall back to wall clock
    }

    if (cur >= HARD_STOP_SEC || elapsedWall >= 5.6) {
      stopBuffPowerupAudio();
      return;
    }

    if (cur >= END_SEC) {
      // Smoothly ramp out to 0 strictly before 11.00s and pause cleanly!
      try {
        ytPlayer.setVolume(0);
        ytPlayer.pauseVideo();
      } catch {
        // ignore
      }
      clearTimers();
      return;
    }

    if (cur >= FADE_START_SEC) {
      const ratio = Math.max(0, Math.min(1, 1 - (cur - FADE_START_SEC) / (END_SEC - FADE_START_SEC)));
      try {
        ytPlayer.setVolume(Math.round(ratio * ratio * 100));
      } catch {
        // ignore
      }
    }
  }, 40);
}

function triggerYtClipNow() {
  if (!ytPlayer || !ytReady) return;
  try {
    ytPlayer.unMute?.();
    ytPlayer.setVolume(100);
    ytPlayer.seekTo(START_SEC, true);
    ytPlayer.playVideo();
    startClipMonitor();
  } catch {
    playFallbackKiSynth();
  }
}

function ensureContainer(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  let el = document.getElementById(CONTAINER_ID);
  if (!el) {
    el = document.createElement('div');
    el.id = CONTAINER_ID;
    el.style.position = 'fixed';
    el.style.bottom = '0';
    el.style.right = '0';
    el.style.width = '1px';
    el.style.height = '1px';
    el.style.opacity = '0.001';
    el.style.pointerEvents = 'none';
    el.style.overflow = 'hidden';
    el.style.zIndex = '-1';
    document.body.appendChild(el);
  }
  return el;
}

function initYouTubePlayer() {
  if (typeof window === 'undefined' || ytPlayer) return;
  const ytWin = getYtWindow();
  if (!ytWin.YT?.Player) return;
  if (!ensureContainer()) return;

  try {
    ytPlayer = new ytWin.YT.Player(CONTAINER_ID, {
      height: '1',
      width: '1',
      videoId: BUFF_VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        start: Math.floor(START_SEC),
        end: Math.ceil(HARD_STOP_SEC),
      },
      events: {
        onReady: (e) => {
          ytPlayer = e.target;
          ytReady = true;
          if (pendingPlay) {
            pendingPlay = false;
            triggerYtClipNow();
          }
        },
        onStateChange: (e) => {
          const playing = getYtWindow().YT?.PlayerState?.PLAYING ?? 1;
          if (e.data === playing) {
            stopFallbackSynth();
            if (fallbackTimeout !== null) {
              window.clearTimeout(fallbackTimeout);
              fallbackTimeout = null;
            }
          }
        },
        onError: () => {
          ytErrored = true;
          if (pendingPlay) {
            pendingPlay = false;
            playFallbackKiSynth();
          }
        },
      },
    });
  } catch {
    ytErrored = true;
  }
}

export function preloadBuffPowerupAudio(): void {
  if (typeof window === 'undefined' || ytReady || ytErrored) return;
  const ytWin = getYtWindow();
  if (ytWin.YT?.Player) {
    initYouTubePlayer();
    return;
  }
  if (ytLoading) return;
  ytLoading = true;

  const prev = ytWin.onYouTubeIframeAPIReady;
  ytWin.onYouTubeIframeAPIReady = () => {
    try { prev?.(); } catch { /* ignore */ }
    initYouTubePlayer();
  };

  if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    tag.onerror = () => {
      ytErrored = true;
    };
    document.head.appendChild(tag);
  }
}

export function playBuffPowerupAudio(muted: boolean): void {
  if (muted || typeof window === 'undefined') return;
  clearTimers();
  stopFallbackSynth();

  if (ytReady && ytPlayer && !ytErrored) {
    triggerYtClipNow();
    // Gentle safety fallback if iframe refuses autoplay after 1.1s
    fallbackTimeout = window.setTimeout(() => {
      const state = (() => {
        try { return ytPlayer?.getPlayerState(); } catch { return -1; }
      })();
      if (state !== 1) playFallbackKiSynth();
    }, 1100);
    return;
  }

  pendingPlay = true;
  preloadBuffPowerupAudio();
  // Start responsive Ki audio fallback immediately if API is still downloading/blocked
  fallbackTimeout = window.setTimeout(() => {
    if (!ytReady) playFallbackKiSynth();
  }, 550);
}

export function stopBuffPowerupAudio(): void {
  pendingPlay = false;
  clearTimers();
  stopFallbackSynth();
  if (ytPlayer && ytReady) {
    try {
      ytPlayer.setVolume(0);
      ytPlayer.pauseVideo();
    } catch {
      // ignore
    }
  }
}
