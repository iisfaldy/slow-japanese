import type {
  MonsterSpecies,
  RiderAura,
  RiderPet,
  RiderShield,
  RiderSkill,
  RiderSkin,
  RiderWeapon,
  UltimateKind,
} from '../data/riderRpgData';
import { drawMonsterSprite, drawPetSprite, drawRiderSprite } from './riderSprites';
import {
  drawHdPixelDragon,
  drawPixelLightningHD,
  drawRunicPortal,
  HD_CH,
  HD_CW,
  HD_GROUND_Y,
  type DragonThemePalette,
} from './portalDragonRenderer';

export const CUSTOM_OVERDRIVE_DARK_20_DURATION_MS = 8200;

export const CUSTOM_OVERDRIVE_DARK_20_KINDS = [
  'tsukuyomi_crimson_eye',
  'amaterasu_black_flames',
  'noir_ink_eclipse',
  'mirror_genjutsu_labyrinth',
  'shadow_puppet_dominion',
  'kaleido_mangekyo_vortex',
  'silent_crow_dispersion',
  'abyss_monochrome_void',
  'nightmare_clock_illusion',
  'eclipse_zero_fang',
  'zolda_giga_cannon_mk2',
  'dimension_rift_collapse',
  'gaia_world_tree_wrath',
  'colossal_titan_palm',
  'colossal_meteor_stomp',
  'dragon3d_crimson_bahamut',
  'dragon3d_frost_sovereign',
  'orbital_mecha_drop',
  'volcanic_gaia_eruption',
  'astral_portal_armada',
  'hands_of_nightmare',
  'chain_of_prison_realm',
  'water_refresh_jutsu',
] as const;

export type CustomOverdriveDark20Kind = (typeof CUSTOM_OVERDRIVE_DARK_20_KINDS)[number];

const DARK20_SET = new Set<string>(CUSTOM_OVERDRIVE_DARK_20_KINDS);

export function isCustomOverdriveDark20Kind(kind: UltimateKind): kind is CustomOverdriveDark20Kind {
  return DARK20_SET.has(kind);
}

interface RenderParamsDark20 {
  kind: CustomOverdriveDark20Kind;
  ctx: CanvasRenderingContext2D;
  t: number;
  skin: RiderSkin;
  weapon: RiderWeapon;
  shield: RiderShield | null;
  pet: RiderPet | null;
  aura: RiderAura;
  skill: RiderSkill;
  enemy: MonsterSpecies;
  eyeSwordMode: 0 | 1 | 2;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInQuad(t: number): number {
  const c = clamp01(t);
  return c * c;
}

function drawScaledRider(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  t: number,
  opts: {
    scale?: number;
    hurt?: boolean;
    guard?: boolean;
    lunge?: number;
    lungeTargetX?: number;
    defeated?: boolean;
    deathProgress?: number;
    aura?: RiderAura | null;
    shield?: RiderShield | null;
    eyeSwordMode?: 0 | 1 | 2;
  } = {}
) {
  const { scale = 1, ...rest } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawRiderSprite(ctx, 0, 0, skin, weapon, t, {
    ...rest,
    lungeTargetX: rest.lungeTargetX ?? 48,
  });
  ctx.restore();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  top: string,
  mid: string,
  bot: string,
  ground: string,
  lineCol: string
) {
  const g = ctx.createLinearGradient(0, 0, 0, HD_CH);
  g.addColorStop(0, top);
  g.addColorStop(0.62, mid);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, HD_CW, HD_CH);

  ctx.fillStyle = ground;
  ctx.fillRect(0, HD_GROUND_Y, HD_CW, HD_CH - HD_GROUND_Y);
  ctx.fillStyle = lineCol;
  ctx.fillRect(0, HD_GROUND_Y, HD_CW, 3);
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 12; i++) {
    ctx.fillRect(0, HD_GROUND_Y + 8 + i * 7, HD_CW, 1);
  }
  ctx.globalAlpha = 1;
}

function drawSharinganEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  angle: number,
  alpha: number,
  variant: 'tomoe' | 'mangekyo' | 'bleed' = 'tomoe'
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);

  // Outer glow
  const glow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.45);
  glow.addColorStop(0, 'rgba(220,38,38,0.55)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Sclera / Dark Rim
  ctx.fillStyle = '#09090B';
  ctx.beginPath();
  ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
  ctx.fill();

  // Crimson Iris
  const iris = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
  iris.addColorStop(0, '#EF4444');
  iris.addColorStop(0.68, '#B91C1C');
  iris.addColorStop(1, '#450A0A');
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(angle);

  if (variant === 'mangekyo') {
    // 3 curved black pinwheel blades
    ctx.fillStyle = '#09090B';
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(r * 0.52, -r * 0.18, r * 0.88, -r * 0.34);
      ctx.quadraticCurveTo(r * 0.45, r * 0.48, 0, r * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Inner orbital ring
    ctx.strokeStyle = '#09090B';
    ctx.lineWidth = Math.max(2, r * 0.055);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
    ctx.stroke();

    // 3 spinning tomoe commas
    ctx.fillStyle = '#09090B';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const tx = Math.cos(a) * r * 0.58;
      const ty = Math.sin(a) * r * 0.58;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(a + Math.PI * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.08, -r * 0.08);
      ctx.quadraticCurveTo(r * 0.24, r * 0.02, r * 0.18, r * 0.18);
      ctx.quadraticCurveTo(r * 0.06, r * 0.1, 0, r * 0.12);
      ctx.fill();
      ctx.restore();
    }

    // Center pupil
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Sharp white specular glint
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.3, r * 0.16, r * 0.08, -0.5, 0, Math.PI * 2);
  ctx.fill();

  if (variant === 'bleed') {
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(-r * 0.12, r * 0.88, r * 0.14, r * 0.72);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-r * 0.08, r * 0.92, r * 0.06, r * 0.6);
  }

  ctx.restore();
}

function drawSpeedLines(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  count: number,
  t: number,
  alpha = 0.55
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + t * 0.5;
    const inner = 70 + ((i * 37) % 90);
    const outer = 460;
    ctx.lineWidth = (i % 4 === 0 ? 3.5 : 1.5);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlash(ctx: CanvasRenderingContext2D, color: string, alpha: number) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, HD_CW, HD_CH);
  ctx.restore();
}

function drawBanner(ctx: CanvasRenderingContext2D, skill: RiderSkill, t: number, color: string, accent: string) {
  if (t < 0.05 || t > 1.75) return;
  const p = t < 0.35 ? easeOutCubic((t - 0.05) / 0.3) : t > 1.45 ? 1 - (t - 1.45) / 0.3 : 1;
  ctx.save();
  ctx.globalAlpha = clamp01(p);
  const bx = lerp(-280, 26, p);
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.fillRect(bx, 18, 300, 52);
  ctx.fillStyle = color;
  ctx.fillRect(bx, 18, 6, 52);
  ctx.fillStyle = accent;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(skill.kanji, bx + 16, 42);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(skill.name.toUpperCase(), bx + 16, 61);
  ctx.restore();
}

function drawHeavyMech(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  primary: string,
  dark: string,
  accent: string,
  glow: string,
  t: number,
  fireProgress: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Rear missile pods
  ctx.fillStyle = dark;
  ctx.fillRect(-52, -74, 24, 34);
  ctx.fillRect(28, -74, 24, 34);
  ctx.fillStyle = primary;
  ctx.fillRect(-49, -71, 18, 28);
  ctx.fillRect(31, -71, 18, 28);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      ctx.fillStyle = fireProgress > 0 ? glow : accent;
      ctx.fillRect(-46 + c * 8, -66 + r * 10, 5, 5);
      ctx.fillRect(34 + c * 8, -66 + r * 10, 5, 5);
    }
  }

  // Legs
  ctx.fillStyle = dark;
  ctx.fillRect(-30, 12, 22, 46);
  ctx.fillRect(8, 12, 22, 46);
  ctx.fillStyle = primary;
  ctx.fillRect(-27, 15, 16, 38);
  ctx.fillRect(11, 15, 16, 38);
  ctx.fillStyle = accent;
  ctx.fillRect(-32, 48, 26, 10);
  ctx.fillRect(6, 48, 26, 10);

  // Torso armor block
  ctx.fillStyle = dark;
  ctx.fillRect(-36, -48, 72, 64);
  ctx.fillStyle = primary;
  ctx.fillRect(-32, -44, 64, 54);
  ctx.fillStyle = accent;
  ctx.fillRect(-28, -40, 56, 8);

  // Chest hyper cannon core
  const corePulse = 0.7 + Math.sin(t * 28) * 0.3;
  ctx.fillStyle = '#09090B';
  ctx.beginPath();
  ctx.arc(0, -14, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fireProgress > 0 ? '#FFFFFF' : glow;
  ctx.globalAlpha = fireProgress > 0 ? 1 : corePulse;
  ctx.beginPath();
  ctx.arc(0, -14, 10 + fireProgress * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Head visor
  ctx.fillStyle = dark;
  ctx.fillRect(-16, -70, 32, 24);
  ctx.fillStyle = primary;
  ctx.fillRect(-13, -67, 26, 18);
  ctx.fillStyle = glow;
  ctx.fillRect(-9, -60, 18, 6);

  // Twin Gatling Arms
  ctx.fillStyle = dark;
  ctx.fillRect(-58, -32, 24, 30);
  ctx.fillRect(34, -32, 34, 24);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(62, -29, 32, 5);
  ctx.fillRect(62, -21, 32, 5);
  ctx.fillRect(62, -13, 32, 5);
  if (fireProgress > 0) {
    ctx.fillStyle = glow;
    ctx.fillRect(92, -31 + Math.sin(t * 60) * 3, 24, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(94, -26, 14, 12);
  }

  ctx.restore();
}

function drawCinematicBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  outerCol: string,
  midCol: string,
  coreCol: string,
  t: number
) {
  ctx.save();
  ctx.lineCap = 'round';
  const pulse = 1 + Math.sin(t * 48) * 0.14;
  ctx.strokeStyle = outerCol;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = width * 1.48 * pulse;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = midCol;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = width * pulse;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = coreCol;
  ctx.globalAlpha = 1;
  ctx.lineWidth = width * 0.44 * pulse;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

const CRIMSON_BAHAMUT_PALETTE: DragonThemePalette = {
  id: 'crimson_bahamut_3d',
  skyTop: '#1A0204',
  skyMid: '#450A0A',
  skyBot: '#991B1B',
  skyFloor: '#140303',
  ditherCol: '#7F1D1D',
  moonAuraInner: 'rgba(251,146,60,0.4)',
  moonAuraOuter: 'rgba(185,28,28,0.28)',
  moonBands: ['#FEF08A', '#FB923C', '#DC2626', '#7F1D1D'],
  cloudCols: ['#2B0505', '#450A0A', '#7F1D1D'],
  riftInner: 'rgba(253,224,71,0.4)',
  riftOuter: 'rgba(220,38,38,0.28)',
  meteorA: '#F97316',
  meteorB: '#FEF08A',
  farPeak: '#2B0505',
  midCrag: '#1C0303',
  lavaCol: '#EA580C',
  lavaHi: '#FEF08A',
  groundBase: '#120202',
  groundTop: '#7F1D1D',
  groundMid: '#450A0A',
  groundFacetA: '#300606',
  groundFacetB: '#220404',
  groundCrack: '#F97316',
  scaleHi: '#EF4444',
  scaleMid: '#B91C1C',
  scaleBase: '#7F1D1D',
  scaleDark: '#450A0A',
  scaleSpec: '#FDE047',
  outline: '#1A0202',
  bellyHi: '#FEF08A',
  bellyMain: '#F59E0B',
  bellyDark: '#B45309',
  bellySpec: '#FFFFFF',
  hornDark: '#78350F',
  hornMain: '#FDE047',
  hornHi: '#FFFFFF',
  wingMemDarkBack: '#450A0A',
  wingMemMidBack: '#7F1D1D',
  wingMemHiBack: '#991B1B',
  wingMemDark: '#7F1D1D',
  wingMemMid: '#DC2626',
  wingMemHi: '#F97316',
  wingVeinBack: '#F59E0B',
  wingVein: '#FEF08A',
  wingBoneBack: '#450A0A',
  wingBone: '#7F1D1D',
  wingBoneHi: '#FDE047',
  eyeOuter: '#450A0A',
  eyeMid: '#F59E0B',
  eyeCore: '#FEF08A',
  eyePupil: '#09090B',
  eyePupilRim: '#B45309',
  eyeSpec: '#FFFFFF',
  magicMain: '#DC2626',
  magicHi: '#FEF08A',
  magicDark: '#450A0A',
  magicGlow: 'rgba(239,68,68,0.6)',
  bookCover: '#7F1D1D',
  bookCoverDark: '#450A0A',
  bookTrim: '#FDE047',
  bookRuneA: '#FB923C',
  bookRuneB: '#DC2626',
  kanji: '紅竜',
  beamOuter: '#B91C1C',
  beamMid: '#F97316',
  beamCore: '#FFFFFF',
};

const FROST_SOVEREIGN_PALETTE: DragonThemePalette = {
  id: 'frost_sovereign_3d',
  skyTop: '#020B1C',
  skyMid: '#0C4A6E',
  skyBot: '#0284C7',
  skyFloor: '#020B1C',
  ditherCol: '#0369A1',
  moonAuraInner: 'rgba(186,230,253,0.45)',
  moonAuraOuter: 'rgba(2,132,199,0.28)',
  moonBands: ['#FFFFFF', '#BAE6FD', '#38BDF8', '#0284C7'],
  cloudCols: ['#082F49', '#0C4A6E', '#0369A1'],
  riftInner: 'rgba(224,242,254,0.45)',
  riftOuter: 'rgba(14,165,233,0.3)',
  meteorA: '#38BDF8',
  meteorB: '#E0F2FE',
  farPeak: '#082F49',
  midCrag: '#051E33',
  lavaCol: '#0EA5E9',
  lavaHi: '#E0F2FE',
  groundBase: '#021024',
  groundTop: '#0284C7',
  groundMid: '#0C4A6E',
  groundFacetA: '#082F49',
  groundFacetB: '#041C30',
  groundCrack: '#7DD3FC',
  scaleHi: '#7DD3FC',
  scaleMid: '#0EA5E9',
  scaleBase: '#0369A1',
  scaleDark: '#0C4A6E',
  scaleSpec: '#FFFFFF',
  outline: '#020617',
  bellyHi: '#FFFFFF',
  bellyMain: '#BAE6FD',
  bellyDark: '#38BDF8',
  bellySpec: '#FFFFFF',
  hornDark: '#0C4A6E',
  hornMain: '#E0F2FE',
  hornHi: '#FFFFFF',
  wingMemDarkBack: '#082F49',
  wingMemMidBack: '#0369A1',
  wingMemHiBack: '#0284C7',
  wingMemDark: '#0369A1',
  wingMemMid: '#38BDF8',
  wingMemHi: '#BAE6FD',
  wingVeinBack: '#7DD3FC',
  wingVein: '#FFFFFF',
  wingBoneBack: '#082F49',
  wingBone: '#0369A1',
  wingBoneHi: '#FFFFFF',
  eyeOuter: '#082F49',
  eyeMid: '#22D3EE',
  eyeCore: '#FFFFFF',
  eyePupil: '#020617',
  eyePupilRim: '#0284C7',
  eyeSpec: '#FFFFFF',
  magicMain: '#0EA5E9',
  magicHi: '#E0F2FE',
  magicDark: '#082F49',
  magicGlow: 'rgba(56,189,248,0.62)',
  bookCover: '#0369A1',
  bookCoverDark: '#082F49',
  bookTrim: '#E0F2FE',
  bookRuneA: '#38BDF8',
  bookRuneB: '#0EA5E9',
  kanji: '氷竜',
  beamOuter: '#0284C7',
  beamMid: '#67E8F9',
  beamCore: '#FFFFFF',
};

export function renderCustomOverdriveDark20({
  kind,
  ctx,
  t,
  skin,
  weapon,
  shield,
  pet,
  aura,
  skill,
  enemy,
  eyeSwordMode,
}: RenderParamsDark20): void {
  const duration = CUSTOM_OVERDRIVE_DARK_20_DURATION_MS / 1000;
  const p = clamp01(t / duration);
  const shakeAmt =
    p > 0.62 && p < 0.88 ? Math.sin(t * 72) * 7 : p > 0.36 && p < 0.52 ? Math.sin(t * 50) * 3 : 0;

  ctx.save();
  ctx.translate(shakeAmt, shakeAmt * 0.45);

  const riderX = 128;
  const riderY = HD_GROUND_Y - 12;
  const enemyX = 485;
  const enemyY = HD_GROUND_Y - 12;
  const enemyHit = p > 0.48 && p < 0.92;
  const enemyDefeated = p > 0.78;
  const deathProg = clamp01((p - 0.78) / 0.18);

  // Subtle helper to render standard actor pair
  const drawActors = (
    rX = riderX,
    rY = riderY,
    eX = enemyX,
    eY = enemyY,
    rScale = 1.65,
    eScale = 1.95
  ) => {
    if (pet) {
      drawPetSprite(ctx, rX - 58, rY - 26 + Math.sin(t * 6) * 4, pet, t, 1.35);
    }
    drawScaledRider(ctx, rX, rY, skin, weapon, t, {
      scale: rScale,
      aura,
      shield,
      eyeSwordMode,
      lunge: p > 0.35 && p < 0.7 ? Math.sin(((p - 0.35) / 0.35) * Math.PI) : 0,
    });
    if (!enemyDefeated || deathProg < 1) {
      ctx.save();
      if (enemyDefeated) {
        ctx.globalAlpha = Math.max(0, 1 - deathProg);
        ctx.translate(0, deathProg * 28);
      }
      drawMonsterSprite(ctx, eX, eY, enemy, t, {
        scale: eScale,
        hurt: enemyHit && Math.floor(t * 16) % 2 === 0,
      });
      ctx.restore();
    }
  };

  switch (kind) {
    // 1. TSUKUYOMI CRIMSON EYE (Monochrome + Giant Red Moon + Sharingan)
    case 'tsukuyomi_crimson_eye': {
      drawBackdrop(ctx, '#09090B', '#27272A', '#18181B', '#09090B', '#DC2626');
      // Giant Crimson Moon
      const moonR = lerp(55, 118, easeOutCubic(p * 1.4));
      const moonG = ctx.createRadialGradient(320, 118, moonR * 0.2, 320, 118, moonR * 1.5);
      moonG.addColorStop(0, '#DC2626');
      moonG.addColorStop(0.7, '#7F1D1D');
      moonG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = moonG;
      ctx.beginPath();
      ctx.arc(320, 118, moonR * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.arc(320, 118, moonR, 0, Math.PI * 2);
      ctx.fill();
      // Spinning Sharingan inside Moon
      drawSharinganEye(ctx, 320, 118, moonR * 0.62, t * 2.8, clamp01(p * 3), 'tomoe');

      // Silhouette crosses in monochrome
      ctx.fillStyle = '#000000';
      for (let i = 0; i < 4; i++) {
        const cx = 60 + i * 175;
        ctx.fillRect(cx - 5, 155, 10, HD_GROUND_Y - 150);
        ctx.fillRect(cx - 26, 178, 52, 8);
      }
      drawActors();
      // Cross slashes during climax
      if (p > 0.42 && p < 0.85) {
        drawSpeedLines(ctx, enemyX, enemyY - 40, '#FFFFFF', 26, t, 0.55);
        for (let i = 0; i < 6; i++) {
          const ang = -0.8 + i * 0.34;
          const sl = easeOutCubic((p - 0.42 - i * 0.04) * 5);
          if (sl <= 0) continue;
          ctx.save();
          ctx.translate(enemyX, enemyY - 40);
          ctx.rotate(ang);
          ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#EF4444';
          ctx.fillRect(-160 * sl, -5, 320 * sl, 10 * (1 - sl * 0.5));
          ctx.restore();
        }
      }
      if (p > 0.72 && p < 0.78) drawFlash(ctx, '#FFFFFF', 0.88);
      break;
    }

    // 2. AMATERASU BLACK FLAMES (Bleeding eye -> inextinguishable black flames)
    case 'amaterasu_black_flames': {
      drawBackdrop(ctx, '#09090B', '#18181B', '#27272A', '#000000', '#EF4444');
      if (p < 0.34) {
        drawSharinganEye(ctx, 320, 155, 92, t * 2.2, clamp01(Math.sin((p / 0.34) * Math.PI) * 1.4), 'bleed');
      }
      drawActors();
      if (p > 0.3) {
        const fp = easeOutCubic((p - 0.3) / 0.4);
        // Pitch-black flames with bright white-crimson edges
        for (let i = 0; i < 24; i++) {
          const fx = enemyX - 110 + (i * 9.5);
          const fh = (55 + (i % 5) * 28 + Math.sin(t * 20 + i) * 18) * fp;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(fx - 13, HD_GROUND_Y);
          ctx.quadraticCurveTo(fx + Math.sin(t * 16 + i) * 12, HD_GROUND_Y - fh * 1.15, fx + 13, HD_GROUND_Y);
          ctx.fill();
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.moveTo(fx - 9, HD_GROUND_Y);
          ctx.quadraticCurveTo(fx + Math.sin(t * 16 + i) * 9, HD_GROUND_Y - fh, fx + 9, HD_GROUND_Y);
          ctx.fill();
        }
        drawSharinganEye(ctx, 320, 82, 34, t * 4, 0.45, 'mangekyo');
      }
      if (p > 0.74 && p < 0.8) drawFlash(ctx, '#DC2626', 0.65);
      break;
    }

    // 3. NOIR INK ECLIPSE (Pure B&W manga sumi-e ink wave & cleave)
    case 'noir_ink_eclipse': {
      const inverted = p > 0.56 && p < 0.72;
      drawBackdrop(
        ctx,
        inverted ? '#F4F4F5' : '#09090B',
        inverted ? '#E4E4E7' : '#18181B',
        inverted ? '#D4D4D8' : '#27272A',
        inverted ? '#09090B' : '#000000',
        inverted ? '#000000' : '#FFFFFF'
      );
      // Giant B&W eclipse ring
      ctx.strokeStyle = inverted ? '#09090B' : '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(320, 128, 72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = inverted ? '#FFFFFF' : '#000000';
      ctx.beginPath();
      ctx.arc(320, 128, 66, 0, Math.PI * 2);
      ctx.fill();
      drawActors();
      // Sweeping brush ink wave
      if (p > 0.34) {
        const wx = lerp(-120, HD_CW + 140, (p - 0.34) / 0.5);
        ctx.save();
        ctx.fillStyle = inverted ? '#000000' : '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(wx - 90, 0);
        ctx.lineTo(wx + 60, 0);
        ctx.lineTo(wx - 20, HD_CH);
        ctx.lineTo(wx - 160, HD_CH);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = inverted ? '#FFFFFF' : '#000000';
        ctx.beginPath();
        ctx.moveTo(wx - 60, 0);
        ctx.lineTo(wx + 22, 0);
        ctx.lineTo(wx - 52, HD_CH);
        ctx.lineTo(wx - 125, HD_CH);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (p > 0.54 && p < 0.58) drawFlash(ctx, '#FFFFFF', 0.92);
      break;
    }

    // 4. MIRROR GENJUTSU LABYRINTH (Floating eye-mirrors trap & shatter)
    case 'mirror_genjutsu_labyrinth': {
      drawBackdrop(ctx, '#09090B', '#18181B', '#27272A', '#09090B', '#DC2626');
      drawActors();
      const shards = 8;
      for (let i = 0; i < shards; i++) {
        const ang = (i / shards) * Math.PI * 2 + t * 0.9;
        const rad = p < 0.65 ? lerp(175, 72, clamp01(p * 1.4)) : lerp(72, 320, (p - 0.65) * 4);
        const mx = enemyX + Math.cos(ang) * rad;
        const my = enemyY - 48 + Math.sin(ang) * (rad * 0.52);
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(ang);
        ctx.fillStyle = '#E4E4E7';
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, 28);
        ctx.lineTo(-18, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawSharinganEye(ctx, 0, 0, 10, t * 5, 0.95, 'tomoe');
        ctx.restore();
      }
      if (p > 0.63 && p < 0.7) drawFlash(ctx, '#FFFFFF', 0.8);
      break;
    }

    // 5. SHADOW PUPPET DOMINION (Dark chains bind + giant X-guillotine)
    case 'shadow_puppet_dominion': {
      drawBackdrop(ctx, '#000000', '#18181B', '#09090B', '#000000', '#E4E4E7');
      drawActors();
      if (p > 0.22) {
        const cp = easeOutCubic((p - 0.22) / 0.28);
        const anchors = [
          [0, 30],
          [HD_CW, 30],
          [60, HD_GROUND_Y],
          [HD_CW - 40, HD_GROUND_Y],
        ];
        ctx.strokeStyle = '#E4E4E7';
        ctx.lineWidth = 5;
        for (const [ax, ay] of anchors) {
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(lerp(ax, enemyX, cp), lerp(ay, enemyY - 42, cp));
          ctx.stroke();
        }
      }
      if (p > 0.54) {
        const xp = easeOutCubic((p - 0.54) / 0.2);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 18 * (1 - xp * 0.4);
        ctx.beginPath();
        ctx.moveTo(enemyX - 150 * xp, enemyY - 170 * xp);
        ctx.lineTo(enemyX + 150 * xp, enemyY + 90 * xp);
        ctx.moveTo(enemyX + 150 * xp, enemyY - 170 * xp);
        ctx.lineTo(enemyX - 150 * xp, enemyY + 90 * xp);
        ctx.stroke();
      }
      if (p > 0.54 && p < 0.59) drawFlash(ctx, '#FFFFFF', 0.86);
      break;
    }

    // 6. KALEIDO MANGEKYO VORTEX
    case 'kaleido_mangekyo_vortex': {
      drawBackdrop(ctx, '#09090B', '#450A0A', '#09090B', '#000000', '#EF4444');
      // Warping spiral rings
      ctx.save();
      ctx.translate(320, 145);
      for (let i = 0; i < 9; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#DC2626' : '#09090B';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.arc(0, 0, ((i * 42 + t * 140) % 360) + 18, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawSharinganEye(ctx, 320, 145, lerp(40, 145, easeOutCubic(p)), t * 4.5, 0.82, 'mangekyo');
      drawActors();
      if (p > 0.65 && p < 0.72) drawFlash(ctx, '#EF4444', 0.65);
      break;
    }

    // 7. SILENT CROW DISPERSION
    case 'silent_crow_dispersion': {
      drawBackdrop(ctx, '#09090B', '#18181B', '#27272A', '#09090B', '#FFFFFF');
      ctx.fillStyle = '#F4F4F5';
      ctx.beginPath();
      ctx.arc(465, 92, 68, 0, Math.PI * 2);
      ctx.fill();
      drawActors();
      // Flapping phantom crows swarming
      const count = 42;
      ctx.fillStyle = '#000000';
      for (let i = 0; i < count; i++) {
        const cx = ((i * 71 + t * (260 + (i % 5) * 40)) % (HD_CW + 120)) - 60;
        const cy = 35 + ((i * 53) % 240) + Math.sin(t * 9 + i) * 18;
        const wing = Math.sin(t * 24 + i * 2) * 10;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cx - 12, cy - 12 + wing, cx - 22, cy + wing);
        ctx.lineTo(cx - 8, cy + 5);
        ctx.lineTo(cx + 8, cy + 5);
        ctx.lineTo(cx + 22, cy + wing);
        ctx.quadraticCurveTo(cx + 12, cy - 12 + wing, cx, cy);
        ctx.fill();
      }
      if (p > 0.66) {
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 210);
        ctx.lineTo(HD_CW, 120);
        ctx.stroke();
      }
      if (p > 0.68 && p < 0.72) drawFlash(ctx, '#FFFFFF', 0.85);
      break;
    }

    // 8. ABYSS MONOCHROME VOID (Zero-color stillness -> razor white cut)
    case 'abyss_monochrome_void': {
      const darkPhase = p < 0.58;
      drawBackdrop(
        ctx,
        darkPhase ? '#000000' : '#FFFFFF',
        darkPhase ? '#09090B' : '#E4E4E7',
        darkPhase ? '#18181B' : '#F4F4F5',
        darkPhase ? '#000000' : '#09090B',
        darkPhase ? '#FFFFFF' : '#000000'
      );
      drawActors();
      if (p > 0.56) {
        const sp = easeOutCubic((p - 0.56) / 0.14);
        ctx.save();
        ctx.strokeStyle = darkPhase ? '#FFFFFF' : '#000000';
        ctx.lineWidth = lerp(2, 34, 1 - sp) + 4;
        ctx.beginPath();
        ctx.moveTo(0, 270);
        ctx.lineTo(HD_CW, 65);
        ctx.stroke();
        ctx.restore();
      }
      if (p > 0.57 && p < 0.63) drawFlash(ctx, '#FFFFFF', 0.96);
      break;
    }

    // 9. NIGHTMARE CLOCK ILLUSION
    case 'nightmare_clock_illusion': {
      drawBackdrop(ctx, '#09090B', '#18181B', '#27272A', '#000000', '#B91C1C');
      ctx.save();
      ctx.translate(320, 145);
      ctx.strokeStyle = '#E4E4E7';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 118, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 96, Math.sin(a) * 96);
        ctx.lineTo(Math.cos(a) * 116, Math.sin(a) * 116);
        ctx.stroke();
      }
      // Hands spinning backwards fast
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-t * 8) * 90, Math.sin(-t * 8) * 90);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-t * 2.4) * 58, Math.sin(-t * 2.4) * 58);
      ctx.stroke();
      ctx.restore();
      drawActors();
      if (p > 0.5) {
        drawPixelLightningHD(ctx, 320, 145, enemyX, enemyY - 40, t * 22, '#DC2626', 6, 30);
      }
      if (p > 0.68 && p < 0.74) drawFlash(ctx, '#FFFFFF', 0.8);
      break;
    }

    // 10. ECLIPSE ZERO FANG (Shadow jaws bite shut under silver crescent moon)
    case 'eclipse_zero_fang': {
      drawBackdrop(ctx, '#000000', '#18181B', '#27272A', '#000000', '#E4E4E7');
      ctx.fillStyle = '#F4F4F5';
      ctx.beginPath();
      ctx.arc(320, 96, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090B';
      ctx.beginPath();
      ctx.arc(338, 86, 50, 0, Math.PI * 2);
      ctx.fill();
      drawActors();
      if (p > 0.32) {
        const jawClose = easeInQuad(clamp01((p - 0.32) / 0.3));
        const gap = lerp(130, 0, jawClose);
        ctx.fillStyle = '#09090B';
        ctx.strokeStyle = '#F4F4F5';
        ctx.lineWidth = 4;
        // Upper fangs
        ctx.beginPath();
        ctx.moveTo(enemyX - 115, enemyY - 50 - gap);
        for (let i = 0; i < 6; i++) {
          ctx.lineTo(enemyX - 95 + i * 38, enemyY - 12 - gap);
          ctx.lineTo(enemyX - 76 + i * 38, enemyY - 50 - gap);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Lower fangs
        ctx.beginPath();
        ctx.moveTo(enemyX - 115, enemyY - 10 + gap);
        for (let i = 0; i < 6; i++) {
          ctx.lineTo(enemyX - 95 + i * 38, enemyY - 48 + gap);
          ctx.lineTo(enemyX - 76 + i * 38, enemyY - 10 + gap);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (p > 0.62 && p < 0.68) drawFlash(ctx, '#FFFFFF', 0.9);
      break;
    }

    // 11. ZOLDA GIGA CANNON MK.II (Emerald war mech + missile pods + chest beam)
    case 'zolda_giga_cannon_mk2': {
      drawBackdrop(ctx, '#021C13', '#064E3B', '#065F46', '#022C22', '#10B981');
      const mechX = lerp(-120, 200, easeOutCubic(clamp01(p * 2.4)));
      const fireP = p > 0.42 && p < 0.88 ? 1 : 0;
      drawHeavyMech(ctx, mechX, HD_GROUND_Y - 56, 1.38, '#059669', '#022C22', '#FACC15', '#4ADE80', t, fireP);
      drawActors(riderX - 42, riderY, enemyX + 18, enemyY, 1.45, 1.9);
      if (fireP > 0) {
        drawCinematicBeam(ctx, mechX + 22, HD_GROUND_Y - 76, enemyX + 45, enemyY - 36, 48, '#047857', '#4ADE80', '#FFFFFF', t);
        for (let m = 0; m < 6; m++) {
          const mp = clamp01((p - 0.36 - m * 0.05) * 3.5);
          if (mp > 0 && mp < 1) {
            const mx = lerp(mechX - 30, enemyX, mp);
            const my = lerp(HD_GROUND_Y - 140, enemyY - 35, mp) - Math.sin(mp * Math.PI) * (50 + m * 14);
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(mx - 6, my - 3, 14, 6);
          }
        }
      }
      if (p > 0.78 && p < 0.84) drawFlash(ctx, '#FEF08A', 0.75);
      break;
    }

    // 12. DIMENSION RIFT COLLAPSE (4 portals firing converging spears)
    case 'dimension_rift_collapse': {
      drawBackdrop(ctx, '#09021C', '#3B0764', '#581C87', '#0F0224', '#22D3EE');
      drawActors();
      const portals: [number, number][] = [
        [150, 75],
        [490, 62],
        [120, 210],
        [560, 200],
      ];
      portals.forEach(([px, py], i) => {
        drawRunicPortal(ctx, px, py, 34, 48, t + i, clamp01((p - 0.12) * 3));
        if (p > 0.42) {
          drawCinematicBeam(ctx, px, py, enemyX, enemyY - 40, 14, '#7E22CE', '#22D3EE', '#FFFFFF', t + i);
        }
      });
      if (p > 0.72 && p < 0.78) drawFlash(ctx, '#22D3EE', 0.78);
      break;
    }

    // 13. GAIA WORLD TREE WRATH (Giant tree, binding roots, golden sunbeam)
    case 'gaia_world_tree_wrath': {
      drawBackdrop(ctx, '#052E16', '#14532D', '#166534', '#052E16', '#4ADE80');
      // Towering World Tree silhouette
      const grow = easeOutCubic(clamp01(p * 2.2));
      ctx.fillStyle = '#064E3B';
      ctx.fillRect(295, HD_GROUND_Y - 210 * grow, 50, 210 * grow);
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(320, HD_GROUND_Y - 210 * grow, 130 * grow, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(320, HD_GROUND_Y - 220 * grow, 85 * grow, 0, Math.PI * 2);
      ctx.fill();
      drawActors();
      if (p > 0.36) {
        drawCinematicBeam(ctx, enemyX, -20, enemyX, HD_GROUND_Y, 64, '#15803D', '#FACC15', '#FFFFFF', t);
      }
      if (p > 0.7 && p < 0.75) drawFlash(ctx, '#FEF08A', 0.72);
      break;
    }

    // 14. COLOSSAL TITAN PALM (Giant golden hand slams down from clouds)
    case 'colossal_titan_palm': {
      drawBackdrop(ctx, '#1C1917', '#78350F', '#B45309', '#292524', '#FACC15');
      drawActors();
      const handY = p < 0.56 ? lerp(-160, enemyY - 72, easeInQuad(clamp01((p - 0.16) / 0.4))) : enemyY - 72 + Math.sin(t * 45) * 4;
      ctx.save();
      ctx.translate(enemyX, handY);
      // Glowing palm aura
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 4;
      // Palm body
      ctx.beginPath();
      ctx.roundRect(-64, -40, 128, 72, 18);
      ctx.fill();
      ctx.stroke();
      // 5 colossal golden fingers
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.roundRect(-58 + i * 31, -96, 24, 62, 10);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.roundRect(-92, -16, 36, 24, 10);
      ctx.fill();
      ctx.stroke();
      // Sacred glyph inside palm
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -4, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (p > 0.55 && p < 0.62) drawFlash(ctx, '#FEF08A', 0.85);
      break;
    }

    // 15. COLOSSAL METEOR STOMP (Gigantic armored Titan boot slams from orbit)
    case 'colossal_meteor_stomp': {
      drawBackdrop(ctx, '#0F172A', '#431407', '#7C2D12', '#1C1917', '#F97316');
      drawActors();
      const bootY = p < 0.55 ? lerp(-240, enemyY - 50, easeInQuad(clamp01((p - 0.16) / 0.39))) : enemyY - 50;
      if (p < 0.62) {
        ctx.fillStyle = 'rgba(249,115,22,0.45)';
        ctx.fillRect(enemyX - 88, 0, 176, bootY);
      }
      ctx.save();
      ctx.translate(enemyX, bootY);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 4;
      // Shin guard
      ctx.fillRect(-52, -170, 104, 130);
      ctx.strokeRect(-52, -170, 104, 130);
      // Heavy armored boot foot
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.roundRect(-92, -45, 184, 72, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F97316';
      ctx.fillRect(-84, 10, 168, 16);
      ctx.restore();
      if (p > 0.54 && p < 0.6) drawFlash(ctx, '#F97316', 0.82);
      break;
    }

    // 16. 3D CRIMSON BAHAMUT (Reuses articulated HD 3D-perspective dragon!)
    case 'dragon3d_crimson_bahamut': {
      drawBackdrop(ctx, '#1A0204', '#450A0A', '#7F1D1D', '#120202', '#F97316');
      drawRunicPortal(ctx, 165, 145, 62, 95, t, clamp01(p * 3), CRIMSON_BAHAMUT_PALETTE);
      const dx = lerp(75, 250, easeOutCubic(clamp01(p * 1.8)));
      drawHdPixelDragon(
        ctx,
        {
          x: dx,
          y: 155 + Math.sin(t * 4) * 8,
          scale: lerp(0.45, 0.92, easeOutCubic(clamp01(p * 1.9))),
          bodyLean: -0.05,
          neckCurve: 0.35 + Math.sin(t * 3) * 0.1,
          headAngle: 0.12,
          jawOpen: p > 0.38 ? 0.95 : 0.25,
          wingSpread: 1.0,
          wingFlap: Math.sin(t * 6),
          tailCoil: 0.6,
          glowIntensity: 1,
        },
        t,
        CRIMSON_BAHAMUT_PALETTE
      );
      drawActors(riderX - 38, riderY, enemyX + 22, enemyY, 1.4, 1.95);
      if (p > 0.42 && p < 0.9) {
        drawCinematicBeam(ctx, dx + 85, 142, enemyX + 35, enemyY - 36, 42, '#991B1B', '#F97316', '#FFFFFF', t);
      }
      if (p > 0.78 && p < 0.84) drawFlash(ctx, '#FEF08A', 0.78);
      break;
    }

    // 17. 3D FROST SOVEREIGN (Reuses articulated HD 3D-perspective dragon!)
    case 'dragon3d_frost_sovereign': {
      drawBackdrop(ctx, '#020B1C', '#0C4A6E', '#0284C7', '#021024', '#7DD3FC');
      drawRunicPortal(ctx, 165, 140, 62, 95, t, clamp01(p * 3), FROST_SOVEREIGN_PALETTE);
      const dx = lerp(75, 250, easeOutCubic(clamp01(p * 1.8)));
      drawHdPixelDragon(
        ctx,
        {
          x: dx,
          y: 148 + Math.sin(t * 4) * 8,
          scale: lerp(0.45, 0.9, easeOutCubic(clamp01(p * 1.9))),
          bodyLean: -0.02,
          neckCurve: 0.4,
          headAngle: 0.14,
          jawOpen: p > 0.38 ? 0.9 : 0.2,
          wingSpread: 1.0,
          wingFlap: Math.sin(t * 5.2),
          tailCoil: 0.65,
          glowIntensity: 1,
        },
        t,
        FROST_SOVEREIGN_PALETTE
      );
      drawActors(riderX - 38, riderY, enemyX + 22, enemyY, 1.4, 1.95);
      if (p > 0.42 && p < 0.9) {
        drawCinematicBeam(ctx, dx + 85, 136, enemyX + 35, enemyY - 36, 40, '#0284C7', '#67E8F9', '#FFFFFF', t);
      }
      if (p > 0.76 && p < 0.82) drawFlash(ctx, '#E0F2FE', 0.8);
      break;
    }

    // 18. ORBITAL MECHA DROP (Gold & steel mech rockets down spraying gatlings)
    case 'orbital_mecha_drop': {
      drawBackdrop(ctx, '#020617', '#1E293B', '#334155', '#0F172A', '#FACC15');
      const mechY = p < 0.34 ? lerp(-160, HD_GROUND_Y - 56, easeOutCubic(p / 0.34)) : HD_GROUND_Y - 56;
      drawHeavyMech(ctx, 210, mechY, 1.32, '#EAB308', '#0F172A', '#38BDF8', '#22D3EE', t, p > 0.38 ? 1 : 0);
      drawActors(riderX - 42, riderY, enemyX + 16, enemyY, 1.42, 1.9);
      if (p > 0.38 && p < 0.88) {
        drawCinematicBeam(ctx, 290, mechY - 22, enemyX, enemyY - 40, 22, '#0284C7', '#38BDF8', '#FFFFFF', t);
        drawPixelLightningHD(ctx, 290, mechY - 22, enemyX, enemyY - 40, t * 24, '#FACC15', 5, 24);
      }
      if (p > 0.32 && p < 0.38) drawFlash(ctx, '#FACC15', 0.6);
      break;
    }

    // 19. VOLCANIC GAIA ERUPTION (7 roaring magma geysers)
    case 'volcanic_gaia_eruption': {
      drawBackdrop(ctx, '#1C0302', '#431407', '#7C2D12', '#1C1917', '#FB923C');
      drawActors();
      if (p > 0.25) {
        for (let i = 0; i < 7; i++) {
          const gx = 320 + i * 44;
          const gp = easeOutCubic(clamp01((p - 0.25 - i * 0.05) * 4));
          const gh = (160 + (i % 3) * 65 + Math.sin(t * 25 + i) * 18) * gp;
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(gx - 18, HD_GROUND_Y - gh, 36, gh);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(gx - 9, HD_GROUND_Y - gh, 18, gh);
        }
      }
      if (p > 0.64 && p < 0.7) drawFlash(ctx, '#FB923C', 0.78);
      break;
    }

    // 20. ASTRAL PORTAL ARMADA (20 warp gates encircling the arena except rider's spot!)
    case 'astral_portal_armada': {
      drawBackdrop(ctx, '#020617', '#1E3A8A', '#312E81', '#020617', '#38BDF8');
      drawActors();
      const portalSpots: [number, number, number][] = [
        [68, 44, 22], [134, 34, 24], [202, 42, 22], [272, 32, 25], [340, 44, 23],
        [412, 34, 24], [482, 42, 22], [552, 36, 25], [608, 62, 21], [54, 108, 22],
        [182, 92, 23], [250, 82, 24], [318, 94, 24], [386, 82, 23], [456, 92, 22],
        [528, 86, 24], [596, 118, 22], [228, 146, 21], [304, 142, 22], [592, 182, 20],
      ];
      portalSpots.forEach(([px, py, pr], i) => {
        const openAt = 0.06 + i * 0.018;
        const gateAlpha = clamp01((p - openAt) * 4.5);
        if (gateAlpha <= 0.01) return;
        drawRunicPortal(ctx, px, py, pr * 0.88, pr * 1.25, t + i * 0.45, gateAlpha);
        if (p > 0.34 + i * 0.016) {
          drawCinematicBeam(
            ctx,
            px,
            py,
            enemyX + ((i % 3) - 1) * 14,
            enemyY - 36 + ((i % 4) - 1.5) * 10,
            7 + (i % 3) * 2.5,
            '#1D4ED8',
            i % 3 === 0 ? '#E879F9' : '#38BDF8',
            '#FFFFFF',
            t + i * 0.7
          );
        }
      });
      if (p > 0.74 && p < 0.82) drawFlash(ctx, '#F0ABFC', 0.72);
      break;
    }

    // 21. HANDS OF NIGHTMARE (9 circling portals, 3D-shaded purple spectral hands, tactical grid floor, dark-purple speed-line sky!)
    case 'hands_of_nightmare': {
      // Rich dark-purple / black / soft-purple sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
      sky.addColorStop(0, '#090114');
      sky.addColorStop(0.45, '#1E0836');
      sky.addColorStop(0.75, '#3B1166');
      sky.addColorStop(1, '#120321');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, HD_CW, HD_CH);

      // Perspective square tactical grid floor underneath
      ctx.save();
      ctx.fillStyle = '#0D021A';
      ctx.fillRect(0, HD_GROUND_Y, HD_CW, HD_CH - HD_GROUND_Y);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.38)';
      ctx.lineWidth = 1.4;
      for (let row = 0; row <= 6; row++) {
        const gy = HD_GROUND_Y + Math.pow(row / 6, 1.35) * (HD_CH - HD_GROUND_Y);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(HD_CW, gy);
        ctx.stroke();
      }
      for (let col = -9; col <= 9; col++) {
        ctx.beginPath();
        ctx.moveTo(HD_CW / 2 + col * 24, HD_GROUND_Y);
        ctx.lineTo(HD_CW / 2 + col * 72, HD_CH);
        ctx.stroke();
      }
      ctx.restore();

      // High-speed diagonal anime speed-line streaks across sky
      ctx.save();
      for (let s = 0; s < 26; s++) {
        const sy = (s * 17 + (t * 240) % 240) % HD_GROUND_Y;
        const sx = ((s * 97 - t * 620) % (HD_CW + 180) + (HD_CW + 180)) % (HD_CW + 180) - 90;
        const len = 60 + (s % 4) * 35;
        ctx.strokeStyle = s % 3 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(192,132,252,0.24)';
        ctx.lineWidth = s % 4 === 0 ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + len, sy - 6);
        ctx.stroke();
      }
      ctx.restore();

      // Draw Rider & Enemy
      const cx = enemyX + 10;
      const cy = enemyY - 38;
      drawActors(riderX - 24, riderY, enemyX + 10, enemyY, 1.38, 1.95);

      // 9 circling dimensional portals unleashing 3D-shaded purple/white spectral hands one by one!
      const drawNightmareHand = (
        ox: number,
        oy: number,
        tx: number,
        ty: number,
        prog: number
      ) => {
        if (prog <= 0.02) return;
        const ang = Math.atan2(ty - oy, tx - ox);
        const reach = Math.hypot(tx - ox, ty - oy) * easeOutCubic(Math.min(1, prog));
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);

        // Glowing white radial energy burst at portal mouth
        const burstGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
        burstGrad.addColorStop(0, 'rgba(255,255,255,0.9)');
        burstGrad.addColorStop(0.5, 'rgba(168,85,247,0.55)');
        burstGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = burstGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.fill();

        // 3D-shaded muscular spectral forearm + palm silhouette
        const armGrad = ctx.createLinearGradient(0, -14, 0, 14);
        armGrad.addColorStop(0, '#FFFFFF');
        armGrad.addColorStop(0.28, '#C084FC');
        armGrad.addColorStop(0.68, '#6B21A8');
        armGrad.addColorStop(1, '#1E0836');
        ctx.shadowColor = '#E9D5FF';
        ctx.shadowBlur = 12;
        ctx.fillStyle = armGrad;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.2;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.quadraticCurveTo(reach * 0.45, -14, Math.max(8, reach - 20), -11);
        ctx.lineTo(reach - 10, -19);
        ctx.lineTo(reach + 10, -14);
        ctx.lineTo(reach - 2, -6);
        ctx.lineTo(reach + 14, -2);
        ctx.lineTo(reach, 4);
        ctx.lineTo(reach + 11, 10);
        ctx.lineTo(reach - 4, 11);
        ctx.lineTo(reach - 12, 18);
        ctx.lineTo(Math.max(8, reach - 20), 11);
        ctx.quadraticCurveTo(reach * 0.45, 13, 0, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp dark shadow contour veins inside arm for 3D muscle volume
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(30, 8, 54, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 2);
        ctx.quadraticCurveTo(reach * 0.5, 6, Math.max(10, reach - 24), 3);
        ctx.stroke();

        ctx.restore();
      };

      const totalHands = 9;
      for (let i = 0; i < totalHands; i++) {
        const theta = -Math.PI * 0.96 + (i / (totalHands - 1)) * Math.PI * 1.56;
        const radX = 112 + (i % 2) * 14;
        const radY = 92 + (i % 3) * 10;
        const px = Math.min(HD_CW - 34, Math.max(34, cx + Math.cos(theta) * radX));
        const py = Math.min(HD_GROUND_Y - 14, Math.max(30, cy + Math.sin(theta) * radY));
        const openAlpha = clamp01((p - 0.08 - i * 0.035) * 4.5);
        drawRunicPortal(ctx, px, py, 21, 31, t + i * 0.65, openAlpha);
        const attackProg = (p - 0.28 - i * 0.055) * 4.2;
        if (attackProg > 0) {
          drawNightmareHand(px, py, cx, cy, Math.min(1.06, attackProg));
        }
      }

      if (p > 0.76 && p < 0.84) drawFlash(ctx, '#E9D5FF', 0.8);
      break;
    }

    // 22. CHAIN OF PRISON REALM (Spinning arcane hexagram + triple tomoe circle with heavy 3D metallic chains shackling the foe!)
    case 'chain_of_prison_realm': {
      drawBackdrop(ctx, '#090414', '#1E1B4B', '#3B0764', '#090414', '#C084FC');
      const cx = enemyX + 6;
      const cy = enemyY - 40;

      // Ground perspective seal circle beneath target
      ctx.save();
      ctx.translate(cx, HD_GROUND_Y + 4);
      ctx.scale(1, 0.26);
      ctx.rotate(-t * 1.4);
      const sealAlpha = clamp01(p * 3.5);
      ctx.globalAlpha = sealAlpha * 0.88;
      ctx.strokeStyle = '#E9D5FF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 128, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 108, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      drawActors(riderX - 24, riderY, enemyX + 6, enemyY, 1.38, 1.95);

      // Vertical spinning magic circle framing the target (hexagram + runes + central tomoe!)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = clamp01((p - 0.06) * 3.5);
      const r = lerp(142, 92, easeOutCubic(clamp01((p - 0.1) * 1.6)));
      ctx.shadowColor = '#C084FC';
      ctx.shadowBlur = 16;

      // Outer double ring
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#E9D5FF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
      ctx.stroke();

      // Spinning hexagram (two interlocked triangles)
      ctx.save();
      ctx.rotate(t * 1.15);
      ctx.strokeStyle = '#F5F3FF';
      ctx.lineWidth = 2.6;
      for (let tri = 0; tri < 2; tri++) {
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI * 2) / 3 + (tri * Math.PI) / 3;
          const vx = Math.cos(a) * r * 0.84;
          const vy = Math.sin(a) * r * 0.84;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // Triple glowing white tomoe swirl at center
      ctx.fillStyle = '#FFFFFF';
      for (let m = 0; m < 3; m++) {
        ctx.save();
        ctx.rotate((m * Math.PI * 2) / 3 - t * 2.2);
        ctx.beginPath();
        ctx.arc(r * 0.2, 0, r * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(r * 0.14, r * 0.1, r * 0.16, 0, Math.PI * 0.9);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Heavy 3D metallic chains snapping inward from all 6 hexagram vertices!
      const chainSnap = easeOutCubic(clamp01((p - 0.28) * 2.8));
      if (chainSnap > 0.02) {
        const drawChain = (x1: number, y1: number, x2: number, y2: number) => {
          const links = 7;
          const ang = Math.atan2(y2 - y1, x2 - x1);
          for (let li = 0; li <= links; li++) {
            const f = (li / links) * chainSnap;
            const lx = lerp(x1, x2, f);
            const ly = lerp(y1, y2, f);
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(ang);
            ctx.fillStyle = li % 2 === 0 ? '#E2E8F0' : '#475569';
            ctx.strokeStyle = '#09090B';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 0, 8, li % 2 === 0 ? 4.5 : 3.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        };
        for (let ci = 0; ci < 6; ci++) {
          const a = (ci * Math.PI * 2) / 6 + 0.35;
          drawChain(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * 10, Math.sin(a) * 10);
        }
      }

      ctx.restore();
      if (p > 0.68 && p < 0.76) drawFlash(ctx, '#E9D5FF', 0.76);
      break;
    }

    // 23. WATER REFRESH (Ninja Saga inspired healing sphere with waves, glowing bubbles & star sparkles!)
    case 'water_refresh_jutsu': {
      drawBackdrop(ctx, '#082F49', '#0369A1', '#0C4A6E', '#042F2E', '#7DD3FC');
      drawActors(riderX, riderY, enemyX + 18, enemyY, 1.48, 1.85);

      const cx = riderX;
      const cy = riderY - 40;
      const sphereR = lerp(24, 72, easeOutCubic(clamp01(p * 2.4)));
      const alpha = p < 0.85 ? 1 : clamp01((1 - p) * 6.5);

      ctx.save();
      ctx.globalAlpha = alpha;
      // Glowing outer water sphere
      const wg = ctx.createRadialGradient(cx - 18, cy - 22, 8, cx, cy, sphereR);
      wg.addColorStop(0, 'rgba(224,242,254,0.72)');
      wg.addColorStop(0.55, 'rgba(56,189,248,0.42)');
      wg.addColorStop(0.85, 'rgba(2,132,199,0.58)');
      wg.addColorStop(1, 'rgba(255,255,255,0.92)');
      ctx.fillStyle = wg;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rising swirling water wave ribbon at base
      ctx.fillStyle = 'rgba(186,230,253,0.78)';
      ctx.beginPath();
      ctx.moveTo(cx - sphereR * 1.15, cy + 30);
      ctx.quadraticCurveTo(cx - 20, cy + 4 + Math.sin(t * 7) * 10, cx + 10, cy + 24);
      ctx.quadraticCurveTo(cx + 42, cy + 42 + Math.cos(t * 7) * 8, cx + sphereR * 1.15, cy + 12);
      ctx.lineTo(cx + sphereR * 0.9, cy + 48);
      ctx.lineTo(cx - sphereR * 0.9, cy + 48);
      ctx.closePath();
      ctx.fill();

      // Floating specular water bubbles & 4-point sparkles
      for (let i = 0; i < 8; i++) {
        const ang = t * 1.9 + (i * Math.PI * 2) / 8;
        const bx = cx + Math.cos(ang) * (sphereR * 0.72);
        const by = cy + Math.sin(ang * 1.2) * (sphereR * 0.56);
        const br = i % 2 === 0 ? 9 : 6;
        ctx.fillStyle = 'rgba(56,189,248,0.85)';
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let k = 0; k < 4; k++) {
        const sx = cx + Math.cos(t * 2.5 + k * 1.6) * 44;
        const sy = cy + Math.sin(t * 2.1 + k * 1.9) * 42;
        const sr = 8 + Math.sin(t * 10 + k) * 3;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr * 1.5);
        ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
        ctx.lineTo(sx + sr * 1.5, sy);
        ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
        ctx.lineTo(sx, sy + sr * 1.5);
        ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
        ctx.lineTo(sx - sr * 1.5, sy);
        ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (p > 0.52 && p < 0.6) drawFlash(ctx, '#E0F2FE', 0.62);
      break;
    }
  }

  // Subtle dark cinematic letterbox bars for every overdrive
  ctx.fillStyle = 'rgba(0,0,0,0.86)';
  ctx.fillRect(0, 0, HD_CW, 10);
  ctx.fillRect(0, HD_CH - 10, HD_CW, 10);

  drawBanner(ctx, skill, t, skill.color, skill.accent || '#FFFFFF');

  ctx.restore();
}
