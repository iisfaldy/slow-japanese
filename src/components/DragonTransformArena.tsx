import React, { useEffect, useRef, useState } from 'react';
import { Flame, X } from 'lucide-react';
import type { MonsterSpriteKind } from '../data/riderRpgData';
import { drawMonsterSprite, type ActiveEnemyVisual } from '../utils/riderSprites';

export const DRAGON_TRANSFORM_DURATION_MS = 6000;

export type TransformDragonStyle =
  | 'slim'
  | 'chibi'
  | 'wyvern'
  | 'shadow'
  | 'blaze'
  | 'crimson'
  | 'sovereign3d';

export interface TransformDragonDef {
  id: number;
  key: string;
  name: string;
  jpName: string;
  skill: string;
  body: string;
  bodyDark: string;
  belly: string;
  bellyStripe?: string;
  wing: string;
  wingEdge: string;
  eye: string;
  horn: string;
  hornTip?: string;
  tailFlame?: string;
  burstCore: string;
  burstMid: string;
  burstOuter: string;
  spark: string;
  style: TransformDragonStyle;
}

export const TRANSFORM_DRAGONS: TransformDragonDef[] = [
  {
    id: 1,
    key: 'azure-cero',
    name: 'Azure Cero',
    jpName: '蒼零',
    skill: 'Cero Incarnation',
    body: '#3b82f6',
    bodyDark: '#1e3a8a',
    belly: '#93c5fd',
    wing: '#1e1b4b',
    wingEdge: '#60a5fa',
    eye: '#e0f2fe',
    horn: '#dbeafe',
    burstCore: '#ffffff',
    burstMid: '#38bdf8',
    burstOuter: '#10b981',
    spark: '#34d399',
    style: 'slim',
  },
  {
    id: 2,
    key: 'ember-drake',
    name: 'Ember Drake',
    jpName: '炎竜',
    skill: 'Solar Flare',
    body: '#ea580c',
    bodyDark: '#9a3412',
    belly: '#fed7aa',
    bellyStripe: '#c2410c',
    wing: '#fdba74',
    wingEdge: '#c2410c',
    eye: '#fef9c3',
    horn: '#fff7ed',
    burstCore: '#ffffff',
    burstMid: '#facc15',
    burstOuter: '#f97316',
    spark: '#fde047',
    style: 'chibi',
  },
  {
    id: 3,
    key: 'tempest-wyvern',
    name: 'Tempest Wyvern',
    jpName: '嵐翼',
    skill: 'Plasma Inferno',
    body: '#e2e8f0',
    bodyDark: '#64748b',
    belly: '#fb923c',
    bellyStripe: '#ea580c',
    wing: '#f97316',
    wingEdge: '#38bdf8',
    eye: '#0f172a',
    horn: '#f59e0b',
    hornTip: '#dc2626',
    tailFlame: '#0284c7',
    burstCore: '#fff7ed',
    burstMid: '#f43f5e',
    burstOuter: '#f97316',
    spark: '#38bdf8',
    style: 'wyvern',
  },
  {
    id: 4,
    key: 'obsidian-shadow',
    name: 'Obsidian Shadow',
    jpName: '黒影',
    skill: 'Void Eclipse',
    body: '#27272a',
    bodyDark: '#09090b',
    belly: '#be123c',
    bellyStripe: '#facc15',
    wing: '#7f1d1d',
    wingEdge: '#3b0764',
    eye: '#f43f5e',
    horn: '#52525b',
    hornTip: '#9f1239',
    burstCore: '#ffe4e6',
    burstMid: '#e11d48',
    burstOuter: '#581c87',
    spark: '#c084fc',
    style: 'shadow',
  },
  {
    id: 5,
    key: 'emerald-blaze',
    name: 'Emerald Blaze',
    jpName: '翠炎',
    skill: 'Emerald Fire',
    body: '#16a34a',
    bodyDark: '#14532d',
    belly: '#d6a46c',
    bellyStripe: '#92400e',
    wing: '#92400e',
    wingEdge: '#15803d',
    eye: '#fef08a',
    horn: '#b45309',
    hornTip: '#fde68a',
    burstCore: '#fef9c3',
    burstMid: '#f97316',
    burstOuter: '#10b981',
    spark: '#4ade80',
    style: 'blaze',
  },
  {
    id: 6,
    key: 'crimson-ignis',
    name: 'Crimson Ignis',
    jpName: '紅蓮',
    skill: 'Hellfire Surge',
    body: '#dc2626',
    bodyDark: '#7f1d1d',
    belly: '#f59e0b',
    bellyStripe: '#b45309',
    wing: '#b91c1c',
    wingEdge: '#450a0a',
    eye: '#fef08a',
    horn: '#ea580c',
    hornTip: '#fde047',
    burstCore: '#fef9c3',
    burstMid: '#ef4444',
    burstOuter: '#991b1b',
    spark: '#fb923c',
    style: 'crimson',
  },
  {
    id: 7,
    key: 'astral-sovereign',
    name: 'Astral Sovereign',
    jpName: '紫星帝',
    skill: 'Astral Hyper Cero',
    body: '#7c3aed',
    bodyDark: '#2e1065',
    belly: '#f5d0fe',
    bellyStripe: '#d946ef',
    wing: '#4c1d95',
    wingEdge: '#facc15',
    eye: '#fef08a',
    horn: '#facc15',
    hornTip: '#f0abfc',
    tailFlame: '#e879f9',
    burstCore: '#ffffff',
    burstMid: '#e879f9',
    burstOuter: '#6d28d9',
    spark: '#fde047',
    style: 'sovereign3d',
  },
];

export interface DragonTransformResult {
  enemies: { uid: string; hp: number; defeated: boolean }[];
  playerHp: number;
  totalDamageDealt: number;
  maxStackReached: number;
  activeDragonIndex: number;
}

interface DragonTransformArenaProps {
  enemies: ActiveEnemyVisual[];
  initialDragonIndex: number;
  playerHp: number;
  playerMaxHp: number;
  defenseMult: number; // aura + shield + pet damage reduction
  muted?: boolean;
  onSelectDragon: (index: number) => void;
  onFinish: (result: DragonTransformResult) => void;
}

type EnemyRole = 'melee' | 'ranged' | 'aerial' | 'boss';

interface ArenaEnemy {
  uid: string;
  species: ActiveEnemyVisual['species'];
  role: EnemyRole;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseY: number;
  hp: number;
  maxHp: number;
  defeated: boolean;
  scale: number;
  radius: number;
  hurtTimer: number;
  atkCooldown: number;
  lungeTimer: number;
  phase: number;
}

interface EnemyProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  core: string;
  dmg: number;
  life: number;
}

interface ArenaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface ArenaPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

function getEnemyRole(kind: MonsterSpriteKind, isBoss: boolean): EnemyRole {
  if (isBoss) return 'boss';
  if (
    kind === 'drone' ||
    kind === 'crow' ||
    kind === 'ghost' ||
    kind === 'jp_yurei' ||
    kind === 'big_fly' ||
    kind === 'dragonfly' ||
    kind === 'moth' ||
    kind === 'humanoid_ghost' ||
    kind === 'humanoid_elemental' ||
    kind === 'dragon'
  ) {
    return 'aerial';
  }
  if (
    kind === 'bot' ||
    kind === 'tentacle' ||
    kind === 'shroom' ||
    kind === 'spider' ||
    kind === 'another_rider' ||
    kind === 'shogun'
  ) {
    return 'ranged';
  }
  return 'melee';
}

function infernoDamageFromHeat(heat: number): number {
  const h = Math.max(0, Math.min(1000, heat));
  if (h <= 1) return 1;
  return Math.max(1, Math.min(1000, Math.round(1 + 999 * Math.pow(h / 1000, 2.05))));
}

function getStackTier(heat: number): { label: string; color: string } {
  if (heat >= 900) return { label: 'INFERNO!!', color: '#fef08a' };
  if (heat >= 650) return { label: 'BLAZING', color: '#fb7185' };
  if (heat >= 380) return { label: 'SEARED', color: '#fb923c' };
  if (heat >= 140) return { label: 'HOT', color: '#38bdf8' };
  return { label: 'WARM', color: '#94a3b8' };
}

function pointToSegmentDistSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return (px - cx) * (px - cx) + (py - cy) * (py - cy);
}

export const DragonTransformArena: React.FC<DragonTransformArenaProps> = ({
  enemies,
  initialDragonIndex,
  playerHp,
  playerMaxHp,
  defenseMult,
  muted = false,
  onSelectDragon,
  onFinish,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(
    Math.max(0, Math.min(TRANSFORM_DRAGONS.length - 1, initialDragonIndex))
  );
  const activeIdxRef = useRef(activeIdx);
  activeIdxRef.current = activeIdx;

  const [timeLeftMs, setTimeLeftMs] = useState(DRAGON_TRANSFORM_DURATION_MS);
  const [heatUi, setHeatUi] = useState(0);
  const [dmgPerTickUi, setDmgPerTickUi] = useState(1);
  const [hpUi, setHpUi] = useState(playerHp);
  const [totalDmgUi, setTotalDmgUi] = useState(0);

  const touchStateRef = useRef({ left: false, right: false, fly: false, fire: false });
  const finishedRef = useRef(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const onSelectRef = useRef(onSelectDragon);
  onSelectRef.current = onSelectDragon;

  const finishEarlyRef = useRef<(() => void) | null>(null);
  const switchDragonRef = useRef<((idx: number) => void) | null>(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const beamAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (muted && beamAudioRef.current) {
      beamAudioRef.current.pause();
    }
  }, [muted]);

  const handleSelectDragon = (idx: number) => {
    const clamped = Math.max(0, Math.min(TRANSFORM_DRAGONS.length - 1, idx));
    if (clamped !== activeIdxRef.current) {
      activeIdxRef.current = clamped;
      setActiveIdx(clamped);
      onSelectRef.current(clamped);
      switchDragonRef.current?.(clamped);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const beamAudio = new Audio('/assets/aistudio/audio-sengatan-laser-listrik__2__e0c73827.mp3');
    beamAudio.loop = true;
    beamAudio.volume = 0.78;
    beamAudio.preload = 'auto';
    beamAudioRef.current = beamAudio;
    let wasFiringBeam = false;
    const stopBeamAudio = () => {
      if (wasFiringBeam || !beamAudio.paused) {
        beamAudio.pause();
        beamAudio.currentTime = 0;
        wasFiringBeam = false;
      }
    };

    let W = window.innerWidth;
    let H = window.innerHeight;
    let groundY = H - 96;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      groundY = Math.max(240, H - 96);
    };
    resize();
    window.addEventListener('resize', resize);

    // Build live enemies matching current RPG wave!
    const livingInit = enemies.filter((e) => !e.defeated);
    const arenaEnemies: ArenaEnemy[] = enemies.map((e, i) => {
      const slotIdx = livingInit.indexOf(e);
      const count = Math.max(1, livingInit.length);
      const frac = count === 1 ? 0.74 : 0.56 + (slotIdx / (count - 1)) * 0.28;
      const role = getEnemyRole(e.species.kind, Boolean(e.species.isBoss));
      const scale = e.species.isBoss ? (e.species.kind === 'dragon' ? 2.4 : 2.1) : 1.55;
      const startX = Math.round(W * (e.defeated ? 0.8 : frac));
      const baseY =
        role === 'aerial' || (role === 'boss' && e.species.kind === 'dragon')
          ? Math.max(150, groundY - 120 - (i % 2) * 42)
          : groundY - Math.round(28 * scale);

      return {
        uid: e.uid,
        species: e.species,
        role,
        x: startX,
        y: baseY,
        vx: 0,
        vy: 0,
        baseY,
        hp: e.hp,
        maxHp: e.maxHp,
        defeated: e.defeated,
        scale,
        radius: e.species.isBoss ? 48 : 32,
        hurtTimer: 0,
        atkCooldown: 0.75 + i * 0.35 + Math.random() * 0.4,
        lungeTimer: 0,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const dragon = {
      x: Math.round(Math.max(90, W * 0.2)),
      y: groundY,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      wingPhase: 0,
      animTime: 0,
      charge: 0,
      firing: false,
      invuln: 0,
      shake: 0,
    };

    const keys: Record<string, boolean> = {};
    const mouse = { x: W * 0.74, y: groundY - 90, down: false };
    const projectiles: EnemyProjectile[] = [];
    const particles: ArenaParticle[] = [];
    const popups: ArenaPopup[] = [];
    const stars = Array.from({ length: 78 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      s: Math.random() > 0.75 ? 3 : 2,
      a: 0.25 + Math.random() * 0.65,
    }));

    let currentHp = playerHp;
    let heat = 0; // 0..1000 CoC Inferno Stack
    let maxStackReached = 0;
    let totalDamageDealt = 0;
    let missGraceTimer = 0;
    let dmgTickAcc = 0;
    let uiSyncAcc = 0;
    let elapsedMs = 0;
    let endDelayMs = -1;
    let rafId = 0;

    const spawnBurst = (cx: number, cy: number, c1: string, c2: string, n = 22) => {
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.25;
        const spd = 90 + Math.random() * 210;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          size: 4 + Math.random() * 4,
          color: i % 2 === 0 ? c1 : c2,
        });
      }
    };

    // Transform-in burst!
    const initD = TRANSFORM_DRAGONS[activeIdxRef.current];
    spawnBurst(dragon.x, dragon.y - 44, initD.burstMid, initD.burstOuter, 26);
    dragon.shake = 7;

    switchDragonRef.current = (idx: number) => {
      const nd = TRANSFORM_DRAGONS[idx];
      spawnBurst(dragon.x, dragon.y - 44, nd.burstMid, nd.burstOuter, 24);
      dragon.shake = 6;
      popups.push({
        x: dragon.x,
        y: dragon.y - 98,
        vy: -42,
        text: `${nd.name.toUpperCase()}!`,
        color: nd.burstMid,
        life: 0.75,
        maxLife: 0.75,
        big: true,
      });
    };

    const completeArena = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinishRef.current({
        enemies: arenaEnemies.map((e) => ({
          uid: e.uid,
          hp: Math.max(0, Math.round(e.hp)),
          defeated: e.defeated,
        })),
        playerHp: Math.max(0, Math.round(currentHp)),
        totalDamageDealt: Math.round(totalDamageDealt),
        maxStackReached: Math.round(maxStackReached),
        activeDragonIndex: activeIdxRef.current,
      });
    };
    finishEarlyRef.current = completeArena;

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
      }
      if (e.key >= '1' && e.key <= '7') {
        const idx = parseInt(e.key, 10) - 1;
        if (idx !== activeIdxRef.current) {
          activeIdxRef.current = idx;
          setActiveIdx(idx);
          onSelectRef.current(idx);
          switchDragonRef.current?.(idx);
        }
      }
      if (e.code === 'Escape') {
        completeArena();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) mouse.down = true;
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) mouse.down = false;
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
        mouse.down = true;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
      }
    };
    const onTouchEnd = () => {
      mouse.down = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawPlayerDragon = (d: TransformDragonDef) => {
      const bob = dragon.onGround
        ? Math.sin(dragon.animTime * 6) * 2
        : Math.sin(dragon.animTime * 11) * 3.5;
      const flap = Math.sin(dragon.wingPhase) * (dragon.onGround ? 12 : 28);
      const scale =
        d.style === 'sovereign3d'
          ? 1.24
          : d.style === 'wyvern'
          ? 1.12
          : d.style === 'crimson'
          ? 1.1
          : 1.04;
      const walk =
        Math.abs(dragon.vx) > 0.3 && dragon.onGround ? Math.sin(dragon.animTime * 18) * 7 : 0;

      ctx.save();
      ctx.translate(Math.round(dragon.x), Math.round(dragon.y + bob));
      ctx.scale(dragon.facing * scale, scale);

      if (dragon.invuln > 0 && Math.floor(dragon.animTime * 24) % 2 === 0) {
        ctx.globalAlpha = 0.52;
      }

      // Subtle glowing transformation aura under/behind dragon
      const glowR = (d.style === 'sovereign3d' ? 68 : 46) + (heat / 1000) * 28;
      const ag = ctx.createRadialGradient(0, -44, 8, 0, -44, glowR);
      ag.addColorStop(0, d.burstMid + (d.style === 'sovereign3d' ? '88' : '55'));
      if (d.style === 'sovereign3d') ag.addColorStop(0.55, d.burstOuter + '44');
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(0, -44, glowR, 0, Math.PI * 2);
      ctx.fill();

      if (d.style === 'sovereign3d') {
        // Rotating 3D Celestial Rune Halo behind shoulders
        ctx.save();
        ctx.translate(-8, -56);
        ctx.rotate(dragon.animTime * 1.4);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#f0abfc';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const ang = (Math.PI * 2 * i) / 8;
          ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#f0abfc';
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * 38, Math.sin(ang) * 38, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Volumetric 3D tail with golden-violet ridge spines & blazing plasma tip
        const tw = Math.sin(dragon.animTime * 7.5) * 6;
        const tailGrad = ctx.createLinearGradient(-82, -46, -18, -16);
        tailGrad.addColorStop(0, '#4c1d95');
        tailGrad.addColorStop(0.55, '#7c3aed');
        tailGrad.addColorStop(1, '#c084fc');
        ctx.fillStyle = tailGrad;
        ctx.beginPath();
        ctx.moveTo(-20, -28);
        ctx.quadraticCurveTo(-48, -18 + tw * 0.4, -76, -34 + tw * 0.8);
        ctx.lineTo(-70, -44 + tw * 0.8);
        ctx.quadraticCurveTo(-44, -30 + tw * 0.4, -18, -40);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#1e1b4b';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Blazing magenta-gold tail orb
        const tg = ctx.createRadialGradient(-78, -40 + tw, 1, -78, -40 + tw, 15);
        tg.addColorStop(0, '#ffffff');
        tg.addColorStop(0.45, '#e879f9');
        tg.addColorStop(1, 'rgba(109,40,217,0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(-78, -40 + tw, 15, 0, Math.PI * 2);
        ctx.fill();

        // Sculpted 3D Metallic Back Wing with glowing ribs
        ctx.save();
        ctx.translate(-12, -52);
        ctx.rotate(((flap * 0.9) * Math.PI) / 180);
        const wGrad = ctx.createLinearGradient(-64, -36, 0, 22);
        wGrad.addColorStop(0, '#f0abfc');
        wGrad.addColorStop(0.35, '#9333ea');
        wGrad.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-28, -36);
        ctx.lineTo(-68, -22);
        ctx.lineTo(-56, -2);
        ctx.lineTo(-60, 14);
        ctx.lineTo(-40, 12);
        ctx.lineTo(-28, 26);
        ctx.lineTo(-10, 14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1.4;
        for (const [rx, ry] of [[-62, -20], [-52, -2], [-54, 12], [-28, 22]]) {
          ctx.beginPath();
          ctx.moveTo(-2, -2);
          ctx.lineTo(rx, ry);
          ctx.stroke();
        }
        ctx.restore();

        // Rear leg shaded darker for depth
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.roundRect(-24 + walk, -20, 16, 20, 5);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-23 + walk, -4, 16, 4);

        // 3D-shaded Armored Torso
        const bodyGrad = ctx.createLinearGradient(-28, -68, 22, -14);
        bodyGrad.addColorStop(0, '#a855f7');
        bodyGrad.addColorStop(0.45, '#6d28d9');
        bodyGrad.addColorStop(1, '#2e1065');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.roundRect(-26, -66, 48, 52, 12);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Specular highlight & layered belly armor plates
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.ellipse(-8, -54, 10, 16, -0.25, 0, Math.PI * 2);
        ctx.fill();
        const bellyGrad = ctx.createLinearGradient(-8, -56, 20, -18);
        bellyGrad.addColorStop(0, '#fdf4ff');
        bellyGrad.addColorStop(0.6, '#f0abfc');
        bellyGrad.addColorStop(1, '#a21caf');
        ctx.fillStyle = bellyGrad;
        ctx.beginPath();
        ctx.roundRect(-6, -58, 24, 38, 8);
        ctx.fill();
        ctx.strokeStyle = '#d946ef';
        ctx.lineWidth = 1.8;
        for (const sy of [-49, -40, -31, -23]) {
          ctx.beginPath();
          ctx.moveTo(-4, sy);
          ctx.lineTo(17, sy);
          ctx.stroke();
        }

        // Golden dorsal spine crest
        ctx.fillStyle = '#facc15';
        for (const sy of [-58, -46, -34, -22]) {
          ctx.beginPath();
          ctx.moveTo(-25, sy);
          ctx.lineTo(-34, sy - 4);
          ctx.lineTo(-25, sy + 7);
          ctx.closePath();
          ctx.fill();
        }

        // Front leg with specular rim
        const legGrad = ctx.createLinearGradient(4 - walk, -20, 22 - walk, 0);
        legGrad.addColorStop(0, '#9333ea');
        legGrad.addColorStop(1, '#3b0764');
        ctx.fillStyle = legGrad;
        ctx.beginPath();
        ctx.roundRect(4 - walk, -20, 17, 20, 5);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(5 - walk, -4, 17, 4);

        // Forearm claw
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath();
        ctx.roundRect(14, -48, 17, 9, 4);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(26, -42, 6, 7);

        // 3D Sculpted Neck, Crowned Head & Glowing Snout
        const headGrad = ctx.createLinearGradient(-8, -92, 38, -62);
        headGrad.addColorStop(0, '#c084fc');
        headGrad.addColorStop(0.5, '#6d28d9');
        headGrad.addColorStop(1, '#2e1065');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.roundRect(-8, -88, 38, 28, 9);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Sculpted snout & metallic lower jaw
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.roundRect(16, -82, 24, 16, 6);
        ctx.fill();
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.roundRect(16, -68, 22, 6, 3);
        ctx.fill();
        // Specular brow ridge
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.fillRect(2, -85, 22, 3);

        // Swept golden royal horns with glowing tips
        for (const [hx, hy, tx, ty] of [
          [-6, -88, -24, -110],
          [6, -88, -6, -108],
        ]) {
          const hg = ctx.createLinearGradient(hx, hy, tx, ty);
          hg.addColorStop(0, '#b45309');
          hg.addColorStop(0.55, '#facc15');
          hg.addColorStop(1, '#f0abfc');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.moveTo(hx - 4, hy);
          ctx.lineTo(tx, ty);
          ctx.lineTo(hx + 6, hy);
          ctx.closePath();
          ctx.fill();
        }

        // Luminous golden-white sovereign eye
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#e879f9';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(18, -76, 5.5, 3.8, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(19, -78, 2, 4);

        ctx.restore();
        return;
      }

      // Wagging Tail
      const tailWag = Math.sin(dragon.animTime * 7.5) * 6;
      px(-56, -24 + tailWag * 0.4, 26, 11, '#09090b');
      px(-54, -22 + tailWag * 0.4, 24, 7, d.bodyDark);
      px(-70, -32 + tailWag * 0.7, 18, 10, '#09090b');
      px(-68, -30 + tailWag * 0.7, 16, 6, d.bodyDark);
      if (d.tailFlame) {
        // Tempest Wyvern blue tail flame!
        px(-78, -44 + tailWag, 14, 16, d.tailFlame);
        px(-74, -40 + tailWag, 8, 10, '#bae6fd');
        px(-72, -38 + tailWag, 4, 6, '#ffffff');
      } else if (d.style === 'crimson' || d.style === 'shadow') {
        px(-74, -40 + tailWag, 10, 12, d.belly);
      }

      // Back Wing (flapping smoothly!)
      ctx.save();
      ctx.translate(-12, -48);
      ctx.rotate((flap * Math.PI) / 180);
      px(-48, -28, 48, 14, '#09090b');
      px(-46, -26, 44, 11, d.wingEdge);
      px(-50, -14, 50, 24, d.wing);
      px(-40, 10, 34, 8, d.wing);
      px(-26, 18, 20, 6, d.bodyDark);
      ctx.restore();

      // Legs & Claws
      px(-22 + walk, -18, 16, 19, '#09090b');
      px(-20 + walk, -16, 12, 16, d.bodyDark);
      px(-22 + walk, -5, 18, 6, d.hornTip || d.horn);
      px(5 - walk, -18, 16, 19, '#09090b');
      px(7 - walk, -16, 12, 16, d.body);
      px(5 - walk, -5, 18, 6, d.hornTip || d.horn);

      // Torso (distinct silhouette per style!)
      if (d.style === 'chibi') {
        px(-28, -56, 52, 42, '#09090b');
        px(-26, -54, 48, 38, d.body);
        px(-12, -48, 26, 30, d.belly);
        if (d.bellyStripe) {
          for (const sy of [-42, -32, -22]) px(-12, sy, 26, 3, d.bellyStripe);
        }
      } else {
        px(-26, -64, 46, 50, '#09090b');
        px(-24, -62, 42, 46, d.body);
        px(-10, -56, 22, 36, d.belly);
        if (d.bellyStripe) {
          for (const sy of [-50, -40, -30]) px(-10, sy, 22, 3, d.bellyStripe);
        }
      }

      // Dorsal spines for Emerald Blaze & Crimson Ignis
      if (d.style === 'blaze' || d.style === 'crimson') {
        px(-28, -56, 6, 8, d.horn);
        px(-28, -42, 6, 8, d.horn);
        px(-28, -28, 6, 8, d.horn);
      }

      // Forearm & claw
      px(14, -46, 16, 10, '#09090b');
      px(14, -44, 14, 6, d.body);
      px(24, -40, 6, 8, d.hornTip || d.horn);

      // Neck & Head
      px(-6, -86, 38, 26, '#09090b');
      px(-4, -84, 34, 22, d.body);
      // Snout & Jaw
      px(18, -80, 20, 16, '#09090b');
      px(18, -78, 18, 12, d.body);
      px(16, -66, 20, 6, d.bodyDark);
      // Cute cheek blush for Tempest Wyvern
      if (d.style === 'wyvern') {
        px(12, -70, 5, 4, '#ef4444');
      }
      // Horns
      px(-10, -98, 10, 16, '#09090b');
      px(-8, -96, 6, 12, d.horn);
      if (d.hornTip) px(-8, -96, 6, 4, d.hornTip);
      px(3, -96, 8, 14, '#09090b');
      px(5, -94, 4, 10, d.horn);
      if (d.hornTip) px(5, -94, 4, 4, d.hornTip);

      // Glowing eye
      px(14, -80, 8, 6, d.eye);
      px(17, -79, 3, 4, '#020617');
      if (d.style === 'wyvern') {
        px(15, -79, 2, 2, '#ffffff');
      }

      ctx.restore();
    };

    const getMouthPos = () => ({
      x: dragon.x + dragon.facing * 38,
      y: dragon.y - 72,
    });

    const drawCeroBeam = (
      d: TransformDragonDef,
      mouth: { x: number; y: number },
      angle: number,
      heatRatio: number
    ) => {
      const isHyper = d.style === 'sovereign3d';
      const beamMult = isHyper ? 2.65 : 1;
      const length = Math.max(W, H) * 1.15;
      const pulse = Math.sin(dragon.animTime * (36 + heatRatio * 34)) * (5 + heatRatio * 5);
      const scaleW = (0.52 + heatRatio * 0.85) * beamMult;
      const outerW = (40 + pulse) * scaleW;
      const midW = (22 + pulse * 0.55) * scaleW;
      const coreW = (10 + pulse * 0.3) * scaleW;

      ctx.save();
      ctx.translate(mouth.x, mouth.y);
      ctx.rotate(angle);
      ctx.globalCompositeOperation = 'lighter';

      ctx.fillStyle = d.burstOuter;
      ctx.globalAlpha = 0.42 + heatRatio * 0.25;
      ctx.fillRect(0, -outerW / 2, length, outerW);

      ctx.fillStyle = d.burstMid;
      ctx.globalAlpha = 0.78 + heatRatio * 0.18;
      ctx.fillRect(0, -midW / 2, length, midW);

      ctx.fillStyle = d.burstCore;
      ctx.globalAlpha = 1;
      ctx.fillRect(0, -coreW / 2, length, coreW);

      // Extra swirling shockwave rings along the colossal Sovereign hyper beam
      if (isHyper) {
        const ringOffset = (dragon.animTime * 520) % 90;
        for (let rx = ringOffset; rx < length; rx += 90) {
          ctx.strokeStyle = rx % 180 < 90 ? '#fde047' : '#f0abfc';
          ctx.lineWidth = 3 + heatRatio * 2;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.ellipse(rx, 0, 14, outerW * 0.62, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Jagged high-voltage lightning crackling along the beam (wilder at high stack!)
      ctx.strokeStyle = heatRatio > 0.78 ? '#ffffff' : d.spark;
      ctx.lineWidth = (isHyper ? 3.5 : 2) + heatRatio * 2;
      ctx.beginPath();
      const segs = isHyper ? 28 : 22;
      for (let i = 0; i < segs; i++) {
        const bx = i * 32;
        const by = (Math.random() - 0.5) * outerW * (1.2 + heatRatio * 0.6);
        if (i === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.stroke();

      // Blazing muzzle orb
      ctx.fillStyle = d.burstOuter;
      ctx.beginPath();
      ctx.arc(0, 0, outerW * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = d.burstCore;
      ctx.beginPath();
      ctx.arc(0, 0, coreW * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const damagePlayer = (rawDmg: number, srcX: number, srcY: number) => {
      if (dragon.invuln > 0 || currentHp <= 0 || endDelayMs >= 0) return;
      const dmg = Math.max(1, Math.round(rawDmg * defenseMult));
      currentHp = Math.max(0, currentHp - dmg);
      dragon.invuln = 0.55;
      dragon.shake = Math.max(dragon.shake, 7);
      spawnBurst(dragon.x, dragon.y - 40, '#ef4444', '#fef08a', 10);
      popups.push({
        x: dragon.x,
        y: dragon.y - 88,
        vy: -56,
        text: `-${dmg}`,
        color: '#fb7185',
        life: 0.75,
        maxLife: 0.75,
      });
      // Slight knockback
      dragon.vx += dragon.x >= srcX ? 3 : -3;
      dragon.vy += dragon.y >= srcY ? 1.5 : -2;
      setHpUi(currentHp);
      if (currentHp <= 0) {
        endDelayMs = 450;
      }
    };

    let last = performance.now();
    const loop = (now: number) => {
      if (finishedRef.current) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const d = TRANSFORM_DRAGONS[activeIdxRef.current];

      elapsedMs += dt * 1000;
      dragon.animTime += dt;
      dragon.invuln = Math.max(0, dragon.invuln - dt);

      // Horizontal walk / fly everywhere
      const moveSpeed = 340;
      let move = 0;
      if (keys['KeyA'] || keys['ArrowLeft'] || touchStateRef.current.left) move -= 1;
      if (keys['KeyD'] || keys['ArrowRight'] || touchStateRef.current.right) move += 1;
      dragon.vx = move * moveSpeed;
      if (move !== 0) dragon.facing = move;

      // Jump / hold Space or W / ArrowUp / FLY button to soar anywhere!
      const holdingFly = Boolean(
        keys['Space'] || keys['KeyW'] || keys['ArrowUp'] || touchStateRef.current.fly
      );
      if (holdingFly) {
        if (dragon.onGround) {
          dragon.vy = -440;
          dragon.onGround = false;
        } else {
          dragon.vy -= 1420 * dt;
          if (dragon.vy < -390) dragon.vy = -390;
        }
        dragon.wingPhase += dt * 24;
      } else {
        dragon.wingPhase += dt * (dragon.onGround ? 5.5 : 11);
      }

      // Gravity & Arena bounds
      dragon.vy += 860 * dt;
      dragon.x += dragon.vx * dt;
      dragon.y += dragon.vy * dt;
      if (dragon.x < 54) dragon.x = 54;
      if (dragon.x > W - 54) dragon.x = W - 54;
      if (dragon.y < 118) {
        dragon.y = 118;
        dragon.vy = 0;
      }
      if (dragon.y >= groundY) {
        dragon.y = groundY;
        dragon.vy = 0;
        dragon.onGround = true;
      } else {
        dragon.onGround = false;
      }

      // Aim & Cero / Breath Beam Charge
      const wantsFire = mouse.down || touchStateRef.current.fire;
      if (wantsFire && endDelayMs < 0) {
        dragon.facing = mouse.x >= dragon.x ? 1 : -1;
        dragon.charge = Math.min(1, dragon.charge + dt * 5.2);
        dragon.firing = dragon.charge > 0.22;
      } else {
        dragon.charge = Math.max(0, dragon.charge - dt * 5);
        dragon.firing = false;
      }

      if (dragon.firing && !mutedRef.current) {
        if (!wasFiringBeam || beamAudio.paused) {
          wasFiringBeam = true;
          if (beamAudio.currentTime >= beamAudio.duration - 0.05) {
            beamAudio.currentTime = 0;
          }
          beamAudio.play().catch(() => {});
        }
      } else {
        stopBeamAudio();
      }

      const mouth = getMouthPos();
      const beamAngle = Math.atan2(mouse.y - mouth.y, mouse.x - mouth.x);
      const beamEndX = mouth.x + Math.cos(beamAngle) * (Math.max(W, H) * 1.15);
      const beamEndY = mouth.y + Math.sin(beamAngle) * (Math.max(W, H) * 1.15);

      // CoC Inferno Tower beam hit detection & stack ramp (1 -> 1000!)
      let hitAnyThisFrame = false;
      if (dragon.firing) {
        const hitPad = (24 + (heat / 1000) * 16) * (d.style === 'sovereign3d' ? 2.65 : 1);
        for (const e of arenaEnemies) {
          if (e.defeated) continue;
          const distSq = pointToSegmentDistSq(e.x, e.y, mouth.x, mouth.y, beamEndX, beamEndY);
          if (distSq <= (e.radius + hitPad) * (e.radius + hitPad)) {
            hitAnyThisFrame = true;
          }
        }

        if (hitAnyThisFrame) {
          missGraceTimer = 0;
          // Ramps 0 -> 1000 across ~4.0 seconds of continuous beam lock!
          heat = Math.min(1000, heat + dt * 255);
          if (heat > maxStackReached) maxStackReached = heat;
          dragon.shake = Math.max(dragon.shake, 3 + (heat / 1000) * 7);

          dmgTickAcc += dt;
          if (dmgTickAcc >= 0.1) {
            dmgTickAcc -= 0.1;
            const tickDmg = infernoDamageFromHeat(heat);
            for (const e of arenaEnemies) {
              if (e.defeated) continue;
              const distSq = pointToSegmentDistSq(e.x, e.y, mouth.x, mouth.y, beamEndX, beamEndY);
              if (distSq <= (e.radius + hitPad) * (e.radius + hitPad)) {
                e.hp = Math.max(0, e.hp - tickDmg);
                e.hurtTimer = 0.14;
                totalDamageDealt += tickDmg;
                popups.push({
                  x: e.x + (Math.random() - 0.5) * 28,
                  y: e.y - e.radius - 6,
                  vy: -48 - Math.random() * 24,
                  text: tickDmg >= 1000 ? '1000!!' : `${tickDmg}`,
                  color:
                    tickDmg >= 900
                      ? '#fef08a'
                      : tickDmg >= 450
                      ? '#fb7185'
                      : tickDmg >= 140
                      ? d.burstMid
                      : '#ffffff',
                  life: 0.52,
                  maxLife: 0.52,
                  big: tickDmg >= 350,
                });
                particles.push({
                  x: e.x + (Math.random() - 0.5) * 24,
                  y: e.y + (Math.random() - 0.5) * 24,
                  vx: Math.cos(beamAngle) * (80 + Math.random() * 140) + (Math.random() - 0.5) * 90,
                  vy: Math.sin(beamAngle) * (80 + Math.random() * 140) - 40,
                  life: 0.28,
                  maxLife: 0.28,
                  size: 4 + (heat / 1000) * 4,
                  color: Math.random() > 0.4 ? d.burstCore : d.burstMid,
                });

                if (e.hp <= 0) {
                  e.defeated = true;
                  spawnBurst(e.x, e.y, d.burstMid, '#ffffff', 28);
                  popups.push({
                    x: e.x,
                    y: e.y - 26,
                    vy: -62,
                    text: 'KO!',
                    color: '#ffd21e',
                    life: 0.9,
                    maxLife: 0.9,
                    big: true,
                  });
                }
              }
            }
          }
        } else {
          missGraceTimer += dt;
          if (missGraceTimer > 0.42) {
            heat = Math.max(0, heat - dt * 290);
          }
        }

        // Stream sparks from mouth
        for (let i = 0; i < 2; i++) {
          particles.push({
            x: mouth.x + Math.cos(beamAngle) * (Math.random() * 140),
            y: mouth.y + Math.sin(beamAngle) * (Math.random() * 140),
            vx: Math.cos(beamAngle) * (240 + Math.random() * 200) + (Math.random() - 0.5) * 50,
            vy: Math.sin(beamAngle) * (240 + Math.random() * 200) + (Math.random() - 0.5) * 50,
            life: 0.32,
            maxLife: 0.32,
            size: 3 + Math.random() * 4,
            color: i === 0 ? d.burstCore : d.burstMid,
          });
        }
      } else {
        missGraceTimer += dt;
        heat = Math.max(0, heat - dt * 320);
      }

      // Check all enemies defeated
      const aliveCount = arenaEnemies.filter((e) => !e.defeated).length;
      if (aliveCount === 0 && endDelayMs < 0) {
        endDelayMs = 600;
      }

      // Enemy AI attacking according to role!
      for (const e of arenaEnemies) {
        if (e.defeated) continue;
        e.hurtTimer = Math.max(0, e.hurtTimer - dt);
        e.lungeTimer = Math.max(0, e.lungeTimer - dt);
        e.atkCooldown -= dt;

        const dxToP = dragon.x - e.x;
        const dyToP = dragon.y - 44 - e.y;
        const distToP = Math.hypot(dxToP, dyToP) || 1;
        const dirX = dxToP / distToP;
        const dirY = dyToP / distToP;

        if (e.role === 'aerial') {
          // Hover & circle at altitude, firing aimed orbs
          e.y = e.baseY + Math.sin(dragon.animTime * 2.8 + e.phase) * 26;
          if (Math.abs(dxToP) > 220) e.x += Math.sign(dxToP) * 75 * dt;
          if (e.atkCooldown <= 0 && endDelayMs < 0) {
            e.atkCooldown = 1.45 + Math.random() * 0.65;
            e.lungeTimer = 0.25;
            const spd = 280;
            projectiles.push({
              x: e.x,
              y: e.y,
              vx: dirX * spd,
              vy: dirY * spd,
              r: 8,
              color: e.species.accentColor || '#a855f7',
              core: '#ffffff',
              dmg: Math.max(4, Math.round(e.species.atkBase * 0.7)),
              life: 3.0,
            });
          }
        } else if (e.role === 'ranged') {
          // Keep spacing & lob aimed elemental bolts
          if (Math.abs(dxToP) < 150) e.x -= Math.sign(dxToP || 1) * 65 * dt;
          else if (Math.abs(dxToP) > 360) e.x += Math.sign(dxToP) * 65 * dt;
          if (e.atkCooldown <= 0 && endDelayMs < 0) {
            e.atkCooldown = 1.55 + Math.random() * 0.6;
            e.lungeTimer = 0.25;
            const spd = 260;
            projectiles.push({
              x: e.x,
              y: e.y - 10,
              vx: dirX * spd,
              vy: dirY * spd,
              r: 9,
              color: e.species.primaryColor || '#ef4444',
              core: '#fef08a',
              dmg: Math.max(5, Math.round(e.species.atkBase * 0.75)),
              life: 3.0,
            });
          }
        } else if (e.role === 'boss') {
          // Boss hovers/marches + fires fierce 3-way fan spread!
          if (e.species.kind === 'dragon') {
            e.y = e.baseY + Math.sin(dragon.animTime * 2.1 + e.phase) * 28;
          }
          if (Math.abs(dxToP) > 250) e.x += Math.sign(dxToP) * 80 * dt;
          if (e.atkCooldown <= 0 && endDelayMs < 0) {
            e.atkCooldown = 1.25 + Math.random() * 0.45;
            e.lungeTimer = 0.32;
            const baseAng = Math.atan2(dyToP, dxToP);
            for (const spread of [-0.24, 0, 0.24]) {
              const ang = baseAng + spread;
              const spd = 290;
              projectiles.push({
                x: e.x,
                y: e.y - 6,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                r: 10,
                color: '#f97316',
                core: '#fef08a',
                dmg: Math.max(6, Math.round(e.species.atkBase * 0.75)),
                life: 3.2,
              });
            }
          }
        } else {
          // Melee charger: chases player dragon X, strikes close OR lobs a rock if player flies high!
          e.x += Math.sign(dxToP) * 112 * dt;
          e.y = groundY - Math.round(28 * e.scale) - Math.abs(Math.sin(dragon.animTime * 8 + e.phase)) * 6;
          if (distToP < 64 && endDelayMs < 0) {
            e.lungeTimer = 0.28;
            damagePlayer(Math.max(4, Math.round(e.species.atkBase * 0.68)), e.x, e.y);
            e.atkCooldown = 1.05;
          } else if (dragon.y < groundY - 95 && e.atkCooldown <= 0 && endDelayMs < 0) {
            e.atkCooldown = 1.8 + Math.random() * 0.5;
            const spd = 240;
            projectiles.push({
              x: e.x,
              y: e.y - 12,
              vx: dirX * spd,
              vy: dirY * spd,
              r: 7,
              color: '#f59e0b',
              core: '#ffffff',
              dmg: Math.max(4, Math.round(e.species.atkBase * 0.6)),
              life: 2.8,
            });
          }
        }
        e.x = Math.max(42, Math.min(W - 42, e.x));
      }

      // Update enemy projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.life -= dt;
        if (
          pr.life <= 0 ||
          pr.x < -40 ||
          pr.x > W + 40 ||
          pr.y < -40 ||
          pr.y > H + 40
        ) {
          projectiles.splice(i, 1);
          continue;
        }
        // Hit player dragon?
        const dSq = (pr.x - dragon.x) ** 2 + (pr.y - (dragon.y - 42)) ** 2;
        if (dSq <= (pr.r + 24) ** 2) {
          damagePlayer(pr.dmg, pr.x, pr.y);
          projectiles.splice(i, 1);
        }
      }

      // Update particles & popups
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.y += pop.vy * dt;
        pop.life -= dt;
        if (pop.life <= 0) popups.splice(i, 1);
      }

      dragon.shake *= 0.86;

      // ---------------------- RENDER ----------------------
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (dragon.shake > 0.3) {
        ctx.translate(
          (Math.random() - 0.5) * dragon.shake * 2,
          (Math.random() - 0.5) * dragon.shake * 2
        );
      }

      // Night arena sky
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#050814');
      grad.addColorStop(0.65, '#0f172a');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(-12, -12, W + 24, H + 24);

      // Stars
      for (const s of stars) {
        ctx.globalAlpha = s.a;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(Math.round(s.x * W), Math.round(s.y * H), s.s, s.s);
      }
      ctx.globalAlpha = 1;

      // Distant mountain silhouette
      ctx.fillStyle = '#0c1326';
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      for (let mx = 0; mx <= W + 120; mx += 120) {
        ctx.lineTo(mx, groundY - 40 - ((mx * 37) % 68));
      }
      ctx.lineTo(W, groundY);
      ctx.closePath();
      ctx.fill();

      // Stone arena floor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-12, groundY, W + 24, H - groundY + 24);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-12, groundY, W + 24, 6);
      for (let x = 0; x < W; x += 48) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, groundY + 20, 40, 4);
      }

      // Floor beam glow
      if (dragon.firing) {
        const fg = ctx.createRadialGradient(
          dragon.x + dragon.facing * 120,
          groundY,
          12,
          dragon.x + dragon.facing * 120,
          groundY,
          280
        );
        fg.addColorStop(0, d.burstMid + '66');
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(0, groundY - 50, W, H - groundY + 60);
      }

      // Draw enemies
      for (const e of arenaEnemies) {
        if (e.defeated) continue;
        // Ground shadow
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath();
        ctx.ellipse(Math.round(e.x), groundY + 4, e.radius * 0.85, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        drawMonsterSprite(ctx, e.x, e.y, e.species, dragon.animTime, {
          scale: e.scale,
          hurt: e.hurtTimer > 0,
          silhouette: e.hurtTimer > 0.08,
          lunge: e.lungeTimer > 0 ? 0.65 : 0,
        });

        // Mini HP bar above enemy
        const bw = e.species.isBoss ? 86 : 58;
        const bx = Math.round(e.x - bw / 2);
        const by = Math.round(e.y - e.radius - 18);
        ctx.fillStyle = '#09090b';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 8);
        ctx.fillStyle = '#27272a';
        ctx.fillRect(bx, by, bw, 6);
        const pct = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = pct > 0.4 ? '#4ade80' : '#f43f5e';
        ctx.fillRect(bx, by, Math.round(bw * pct), 6);
      }

      // Draw player dragon
      drawPlayerDragon(d);

      // Draw Cero beam or charge orb
      if (dragon.charge > 0.05) {
        if (dragon.firing) {
          drawCeroBeam(d, mouth, beamAngle, heat / 1000);
        } else {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = d.burstOuter;
          ctx.beginPath();
          ctx.arc(mouth.x, mouth.y, 18 * dragon.charge, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = d.burstCore;
          ctx.beginPath();
          ctx.arc(mouth.x, mouth.y, 8 * dragon.charge, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw enemy projectiles
      for (const pr of projectiles) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(Math.round(pr.x), Math.round(pr.y), pr.r * 1.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pr.core;
        ctx.beginPath();
        ctx.arc(Math.round(pr.x), Math.round(pr.y), pr.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Particles
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.size), Math.round(p.size));
      }
      ctx.globalAlpha = 1;

      // Floating damage numbers
      ctx.textAlign = 'center';
      for (const pop of popups) {
        ctx.globalAlpha = Math.max(0, Math.min(1, pop.life / pop.maxLife + 0.15));
        ctx.font = pop.big
          ? '900 18px "Silkscreen", monospace'
          : '800 13px "Silkscreen", monospace';
        ctx.fillStyle = '#09090b';
        ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // Throttled UI sync for crisp HUD counters
      uiSyncAcc += dt;
      if (uiSyncAcc >= 0.05) {
        uiSyncAcc = 0;
        setTimeLeftMs(Math.max(0, DRAGON_TRANSFORM_DURATION_MS - elapsedMs));
        setHeatUi(Math.round(heat));
        setDmgPerTickUi(infernoDamageFromHeat(heat));
        setTotalDmgUi(Math.round(totalDamageDealt));
      }

      if (endDelayMs >= 0) {
        endDelayMs -= dt * 1000;
        if (endDelayMs <= 0) {
          completeArena();
          return;
        }
      } else if (elapsedMs >= DRAGON_TRANSFORM_DURATION_MS) {
        completeArena();
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      stopBeamAudio();
      beamAudioRef.current = null;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [defenseMult, enemies, playerHp]);

  const activeDragon = TRANSFORM_DRAGONS[activeIdx];
  const tier = getStackTier(heatUi);
  const timeSec = (timeLeftMs / 1000).toFixed(1);
  const timePct = Math.max(0, Math.min(100, (timeLeftMs / DRAGON_TRANSFORM_DURATION_MS) * 100));
  const hpPct = Math.max(0, Math.min(100, (hpUi / Math.max(1, playerMaxHp)) * 100));
  const heatPct = Math.max(0, Math.min(100, (heatUi / 1000) * 100));

  return (
    <div className="fixed inset-0 z-50 bg-[#050814] select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block w-full h-full cursor-crosshair touch-none"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* TOP HUD: 7 Dragon Switcher Cards + Timer + Inferno Stack Meter */}
      <div className="fixed top-2.5 inset-x-0 flex flex-col items-center gap-2 px-2 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-2 rounded-2xl bg-[#0b1020]/85 border border-white/15 backdrop-blur-md max-w-[96vw]">
          {TRANSFORM_DRAGONS.map((dr, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={dr.key}
                type="button"
                onClick={() => handleSelectDragon(idx)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all ${
                  active
                    ? 'bg-white/15 text-white scale-[1.03]'
                    : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                }`}
                style={
                  active
                    ? {
                        borderColor: dr.burstMid,
                        boxShadow: `0 0 12px ${dr.burstMid}80`,
                      }
                    : undefined
                }
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{
                    backgroundColor: dr.burstMid,
                    boxShadow: `0 0 6px ${dr.burstOuter}`,
                  }}
                />
                <span className="font-mono text-[10px] opacity-75">[{dr.id}]</span>
                <span className="hidden sm:inline">{dr.name}</span>
                <span className="sm:hidden">{dr.jpName}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => finishEarlyRef.current?.()}
            aria-label="Exit Dragon Form"
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-rose-600/80 border border-white/15 text-white flex items-center justify-center ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status strip: Timer · Inferno Stack (1–1000) · HP */}
        <div className="flex flex-wrap items-center justify-center gap-3 px-3.5 py-1.5 rounded-2xl bg-[#0b1020]/85 border border-white/15 backdrop-blur-md text-[11px] font-mono text-white">
          <div className="flex items-center gap-2">
            <span className="text-[#FFD21E] font-extrabold">{timeSec}s</span>
            <div className="w-16 h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-[#FFD21E]"
                style={{ width: `${timePct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Flame className="w-3.5 h-3.5" style={{ color: tier.color }} />
            <span className="font-extrabold" style={{ color: tier.color }}>
              {tier.label}
            </span>
            <div className="w-24 sm:w-32 h-2.5 rounded-full bg-zinc-800 overflow-hidden border border-white/10">
              <div
                className="h-full transition-[width] duration-75"
                style={{
                  width: `${heatPct}%`,
                  background: `linear-gradient(90deg, ${activeDragon.burstOuter}, ${activeDragon.burstMid}, #fef08a)`,
                }}
              />
            </div>
            <span className="tabular-nums font-extrabold">
              {dmgPerTickUi}/hit
            </span>
            <span className="hidden md:inline text-zinc-400">
              ({totalDmgUi} total)
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-emerald-300 font-bold">HP</span>
            <div className="w-14 h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className={`h-full ${hpPct > 35 ? 'bg-emerald-400' : 'bg-rose-500'}`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
            <span className="tabular-nums text-[10px]">
              {hpUi}/{playerMaxHp}
            </span>
          </div>
        </div>
      </div>

      {/* BOTTOM: Touch buttons on mobile + Keyboard legend */}
      <div className="fixed bottom-3 inset-x-0 flex flex-col items-center gap-2 px-3 pointer-events-none">
        <div className="flex md:hidden w-full max-w-md items-center justify-between gap-2 pointer-events-auto">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={() => (touchStateRef.current.left = true)}
              onPointerUp={() => (touchStateRef.current.left = false)}
              onPointerLeave={() => (touchStateRef.current.left = false)}
              onPointerCancel={() => (touchStateRef.current.left = false)}
              className="w-12 h-12 rounded-2xl bg-white/15 active:bg-white/30 border border-white/25 text-white font-black text-lg"
            >
              ←
            </button>
            <button
              type="button"
              onPointerDown={() => (touchStateRef.current.right = true)}
              onPointerUp={() => (touchStateRef.current.right = false)}
              onPointerLeave={() => (touchStateRef.current.right = false)}
              onPointerCancel={() => (touchStateRef.current.right = false)}
              className="w-12 h-12 rounded-2xl bg-white/15 active:bg-white/30 border border-white/25 text-white font-black text-lg"
            >
              →
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={() => (touchStateRef.current.fly = true)}
              onPointerUp={() => (touchStateRef.current.fly = false)}
              onPointerLeave={() => (touchStateRef.current.fly = false)}
              onPointerCancel={() => (touchStateRef.current.fly = false)}
              className="px-4 h-12 rounded-2xl bg-sky-500/80 active:bg-sky-400 border border-sky-200 text-white font-extrabold text-xs"
            >
              FLY
            </button>
            <button
              type="button"
              onPointerDown={() => (touchStateRef.current.fire = true)}
              onPointerUp={() => (touchStateRef.current.fire = false)}
              onPointerLeave={() => (touchStateRef.current.fire = false)}
              onPointerCancel={() => (touchStateRef.current.fire = false)}
              className="px-4 h-12 rounded-2xl bg-rose-600/85 active:bg-rose-500 border border-[#FFD21E] text-[#FFD21E] font-extrabold text-xs"
            >
              CERO
            </button>
          </div>
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-[#0b1020]/85 border border-white/15 backdrop-blur-md text-[11px] font-mono text-zinc-300 text-center">
          <b className="text-white">[1–7]</b> Switch Dragon &nbsp;·&nbsp;
          <b className="text-white">[A/D / ←→]</b> Walk &nbsp;·&nbsp;
          <b className="text-white">[Space / W]</b> Hold to Fly &nbsp;·&nbsp;
          <b className="text-white">[Hold Click / Touch]</b> Stack Beam (1→1000 DMG!)
        </div>
      </div>
    </div>
  );
};
