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
import { drawPixelLightningHD, HD_CH, HD_CW } from './portalDragonRenderer';

export const CUSTOM_OVERDRIVE_20_DURATION_MS = 8200;

export const CUSTOM_OVERDRIVE_20_KINDS = [
  'blackhole_singularity',
  'chrono_timestop',
  'supernova_flare',
  'leviathan_maelstrom',
  'asura_hundred_arms',
  'tectonic_cataclysm',
  'mirror_dimension_shatter',
  'cyber_orbital_barrage',
  'valkyrie_tempest_dive',
  'bloodmoon_crimson_rain',
  'prism_refraction_burst',
  'thunder_qilin_descent',
  'sakura_blossom_storm',
  'void_chains_execution',
  'phoenix_rebirth_dive',
  'shuriken_hurricane',
  'absolute_zero_coffin',
  'mach_golden_afterimage',
  'necro_soul_harvest',
  'cosmic_big_bang',
] as const;

export type CustomOverdrive20Kind = (typeof CUSTOM_OVERDRIVE_20_KINDS)[number];

const KIND_SET = new Set<string>(CUSTOM_OVERDRIVE_20_KINDS);

export function isCustomOverdrive20Kind(kind: UltimateKind): kind is CustomOverdrive20Kind {
  return KIND_SET.has(kind);
}

interface RenderParams20 {
  kind: CustomOverdrive20Kind;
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

function easeInOutQuad(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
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

function drawSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  topCol: string,
  midCol: string,
  botCol: string,
  groundCol: string,
  accentCol: string,
  t: number
) {
  const g = ctx.createLinearGradient(0, 0, 0, HD_CH);
  g.addColorStop(0, topCol);
  g.addColorStop(0.58, midCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, HD_CW, HD_CH);

  // Subtle horizon glow + twinkling stars / embers
  for (let i = 0; i < 28; i++) {
    const sx = ((i * 89 + Math.floor(t * 24) * (i % 3 + 1)) % (HD_CW - 16)) + 8;
    const sy = 38 + ((i * 41) % 190);
    const sz = i % 5 === 0 ? 3 : 2;
    ctx.fillStyle = i % 3 === 0 ? accentCol : 'rgba(255,255,255,0.55)';
    ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
  }

  // Horizon line & ground floor
  ctx.fillStyle = groundCol;
  ctx.fillRect(0, 272, HD_CW, HD_CH - 272);
  ctx.fillStyle = accentCol;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 272, HD_CW, 3);
  ctx.globalAlpha = 1;
}

function drawCinematicBarsAndTitle(
  ctx: CanvasRenderingContext2D,
  kanji: string,
  subtitle: string,
  color: string,
  u: number
) {
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, HD_CW, 32);
  ctx.fillRect(0, HD_CH - 32, HD_CW, 32);

  const alpha = u < 0.14 ? u / 0.14 : u > 0.88 ? (1 - u) / 0.12 : 1;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 30px "Noto Sans JP", sans-serif';
  ctx.fillStyle = '#09090B';
  ctx.fillText(kanji, HD_CW / 2 + 2, 68 + 2);
  ctx.fillStyle = color;
  ctx.fillText(kanji, HD_CW / 2, 68);
  ctx.font = 'bold 12px "Silkscreen", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(subtitle.toUpperCase(), HD_CW / 2, 95);
  ctx.restore();
}

function drawEnergyShockwave(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
  lw = 4
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSeveredHalves(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  enemy: MonsterSpecies,
  t: number,
  sep: number,
  scale: number,
  seamCol: string,
  charred = false
) {
  const s = easeOutCubic(sep);
  const dx = s * 34;
  const dy = s * 18;
  const drawHalf = (top: boolean) => {
    ctx.save();
    ctx.translate(cx + (top ? dx : -dx * 0.6), cy + (top ? -dy : dy * 0.4));
    ctx.rotate(top ? s * 0.25 : -s * 0.14);
    ctx.beginPath();
    if (top) {
      ctx.moveTo(-140, -140);
      ctx.lineTo(140, -140);
      ctx.lineTo(140, -12);
      ctx.lineTo(-140, 22);
    } else {
      ctx.moveTo(-140, 22);
      ctx.lineTo(140, -12);
      ctx.lineTo(140, 140);
      ctx.lineTo(-140, 140);
    }
    ctx.closePath();
    ctx.clip();
    drawMonsterSprite(ctx, 0, 0, enemy, t, { scale, hurt: s < 0.5 });
    if (charred) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgba(12,10,14,${Math.min(0.85, 0.3 + s * 0.65)})`;
      ctx.fillRect(-100, -100, 200, 200);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  };
  drawHalf(false);
  drawHalf(true);
  if (s > 0.02 && s < 0.9) {
    ctx.save();
    ctx.strokeStyle = seamCol;
    ctx.lineWidth = Math.max(2, 6 * (1 - s));
    ctx.beginPath();
    ctx.moveTo(cx - 75, cy + 16);
    ctx.lineTo(cx + 75, cy - 16);
    ctx.stroke();
    ctx.restore();
  }
}

export function renderCustomOverdrive20({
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
}: RenderParams20): void {
  const durSec = CUSTOM_OVERDRIVE_20_DURATION_MS / 1000;
  const u = clamp01(t / durSec);
  const baseEnemyScale = enemy.isBoss ? (enemy.kind === 'dragon' ? 2.45 : 2.15) : 1.9;
  const baseRiderScale = 1.95;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Dynamic camera impact shake during climax
  const impactShake =
    u > 0.56 && u < 0.9
      ? Math.sin(t * 78) * Math.max(0, 7 * (1 - Math.abs(u - 0.72) * 3))
      : 0;
  ctx.translate(impactShake, impactShake * 0.6);

  const rx = 148;
  const ry = 212;
  const ex = 486;
  const ey = 218;

  // =========================================================================
  // 1. BLACKHOLE SINGULARITY
  // =========================================================================
  if (kind === 'blackhole_singularity') {
    drawSkyBackdrop(ctx, '#05010E', '#1E0836', '#090218', '#140826', '#A855F7', t);
    const bhX = ex;
    const bhY = 178;
    const pull = u < 0.6 ? easeInOutQuad(u / 0.6) : 1;
    const explode = u >= 0.62 ? (u - 0.62) / 0.38 : 0;

    // Accretion vortex rings
    for (let r = 0; r < 6; r++) {
      const ang = t * (4 + r * 0.9);
      ctx.save();
      ctx.translate(bhX, bhY);
      ctx.rotate(ang);
      ctx.strokeStyle = r % 2 === 0 ? '#A855F7' : '#F472B6';
      ctx.lineWidth = 3;
      ctx.globalAlpha = u < 0.75 ? 0.75 : Math.max(0, (1 - explode) * 0.9);
      ctx.beginPath();
      ctx.ellipse(0, 0, 26 + r * 16 - pull * 6, 10 + r * 6, 0, 0, Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    }

    // Event horizon black core
    const coreRad = explode > 0.25 ? lerp(34, 4, (explode - 0.25) / 0.75) : 14 + pull * 22;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(bhX, bhY, Math.max(2, coreRad), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E879F9';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Pulled rocks & particles spiraling inward
    for (let p = 0; p < 18; p++) {
      const pa = t * 5 + p * 0.7;
      const dist = (1 - ((u * 2.2 + p * 0.1) % 1)) * 145 * (1 - explode * 0.5);
      ctx.fillStyle = p % 2 === 0 ? '#C084FC' : '#F8FAFC';
      ctx.fillRect(Math.round(bhX + Math.cos(pa) * dist), Math.round(bhY + Math.sin(pa) * dist * 0.7), 4, 4);
    }

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: u < 0.4 ? 0.3 : 0.8 });
    if (pet) drawPetSprite(ctx, rx - 58, ry + 38, pet, t, 1.5);

    const foeY = lerp(ey, bhY, pull * 0.75);
    const foeScale = baseEnemyScale * Math.max(0.2, 1 - pull * 0.48);
    if (explode < 0.45) {
      drawMonsterSprite(ctx, ex + (explode > 0 ? Math.sin(t * 90) * 5 : 0), foeY, enemy, t, {
        scale: foeScale,
        hurt: u > 0.32,
        silhouette: explode > 0.18,
      });
    }
    if (explode > 0) {
      drawEnergyShockwave(ctx, bhX, bhY, 16 + explode * 260, 14 + explode * 180, '#F5D0FE', 1 - explode, 6);
      drawEnergyShockwave(ctx, bhX, bhY, 8 + explode * 190, 8 + explode * 140, '#FFFFFF', 1 - explode, 4);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, skill.accent, u);
  }

  // =========================================================================
  // 2. CHRONO TIME-STOP BLITZ
  // =========================================================================
  else if (kind === 'chrono_timestop') {
    const frozen = u > 0.18 && u < 0.74;
    drawSkyBackdrop(
      ctx,
      frozen ? '#0F172A' : '#1E1B4B',
      frozen ? '#334155' : '#4338CA',
      frozen ? '#1E293B' : '#1E1B4B',
      frozen ? '#0F172A' : '#312E81',
      '#FACC15',
      frozen ? 1.2 : t
    );

    // Giant Clock Face backdrop behind enemy
    ctx.save();
    ctx.translate(ex, 175);
    ctx.globalAlpha = u < 0.85 ? 0.55 : (1 - u) * 3.5;
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.stroke();
    for (let h = 0; h < 12; h++) {
      const a = (Math.PI * 2 * h) / 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 94, Math.sin(a) * 94);
      ctx.lineTo(Math.cos(a) * 108, Math.sin(a) * 108);
      ctx.stroke();
    }
    // Clock hands ticking fast then stopping
    const handAng = frozen ? 1.85 : t * 8;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(handAng) * 78, Math.sin(handAng) * 78);
    ctx.stroke();
    ctx.restore();

    // Freeze time monochrome ghost of enemy, then shatter!
    drawMonsterSprite(ctx, ex, ey, enemy, frozen ? 0.2 : t, {
      scale: baseEnemyScale,
      hurt: u >= 0.74,
      silhouette: u > 0.72 && u < 0.78,
    });

    // 12 golden blades materializing around the frozen foe and plunging inward!
    const bladesShown = Math.min(12, Math.floor(Math.max(0, u - 0.16) * 26));
    for (let b = 0; b < bladesShown; b++) {
      const a = (Math.PI * 2 * b) / 12;
      const rush = u > 0.72 ? clamp01((u - 0.72) / 0.14) : 0;
      const dist = lerp(112, 12, rush);
      const bx = ex + Math.cos(a) * dist;
      const by = 185 + Math.sin(a) * dist * 0.8;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(a + Math.PI);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-16, -2, 24, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-10, -1, 18, 2);
      ctx.restore();
    }

    drawScaledRider(ctx, lerp(rx, rx + 50, clamp01(u * 2)), ry, skin, weapon, frozen ? 0.5 : t, {
      scale: baseRiderScale,
      aura,
      shield,
      eyeSwordMode,
      lunge: u > 0.72 ? 1.0 : 0.2,
    });
    if (u > 0.74) {
      const ep = (u - 0.74) / 0.26;
      drawEnergyShockwave(ctx, ex, 195, 20 + ep * 210, 20 + ep * 160, '#FEF08A', 1 - ep, 5);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, skill.accent, u);
  }

  // =========================================================================
  // 3. SUPERNOVA SOLAR CORE
  // =========================================================================
  else if (kind === 'supernova_flare') {
    drawSkyBackdrop(ctx, '#1A0401', '#7C2D12', '#B45309', '#2A0802', '#FACC15', t);
    const sx = 320;
    const sy = 152;
    const chargeP = clamp01(u / 0.55);
    const burstP = u >= 0.55 ? (u - 0.55) / 0.45 : 0;

    // Collapsing solar sphere erupting
    const sunR = u < 0.55 ? lerp(18, 66, chargeP) : lerp(66, 240, easeOutCubic(burstP));
    ctx.save();
    ctx.globalAlpha = u < 0.85 ? 0.88 : (1 - u) * 5;
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(sx, sy, sunR + 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(sx, sy, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx, sy, sunR * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Solar prominence flares
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 + t * 2.4;
      ctx.strokeStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(ang) * (sunR * 0.7), sy + Math.sin(ang) * (sunR * 0.7));
      ctx.lineTo(sx + Math.cos(ang) * (sunR + 55), sy + Math.sin(ang) * (sunR + 55));
      ctx.stroke();
    }

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.7 });
    drawMonsterSprite(ctx, ex + burstP * 38, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.52,
      silhouette: u > 0.56 && u < 0.78,
    });
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FEF08A', u);
  }

  // =========================================================================
  // 4. LEVIATHAN MAELSTROM
  // =========================================================================
  else if (kind === 'leviathan_maelstrom') {
    drawSkyBackdrop(ctx, '#020B1C', '#075985', '#0E7490', '#031E30', '#38BDF8', t);
    const vx = ex;
    const vy = 250;
    const swirl = clamp01(u / 0.75);

    // Towering multi-layer tidal whirlpool around the enemy
    for (let l = 0; l < 8; l++) {
      const yRing = vy - l * 22 * swirl;
      const wRing = 26 + l * 14 + Math.sin(t * 14 + l) * 8;
      ctx.strokeStyle = l % 2 === 0 ? '#38BDF8' : '#E0F2FE';
      ctx.lineWidth = 6;
      ctx.globalAlpha = u > 0.85 ? (1 - u) * 6 : 0.82;
      ctx.beginPath();
      ctx.ellipse(vx, yRing, wRing, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Coiling sea serpent silhouette rising through the whirlpool
    for (let s = 0; s < 14; s++) {
      const st = (s / 14) + t * 0.45;
      const sx = vx + Math.cos(st * Math.PI * 3) * (42 + (14 - s) * 2);
      const sy = 256 - s * 13 * swirl;
      ctx.fillStyle = s % 2 === 0 ? '#0284C7' : '#67E8F9';
      ctx.beginPath();
      ctx.arc(sx, sy, 10 - s * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.4 });
    drawMonsterSprite(ctx, ex, ey - Math.sin(t * 16) * 8 * swirl, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.3,
      silhouette: u > 0.72 && u < 0.8,
    });
    if (u > 0.74) {
      const ep = (u - 0.74) / 0.26;
      drawEnergyShockwave(ctx, ex, 195, 22 + ep * 210, 14 + ep * 90, '#E0F2FE', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#BAE6FD', u);
  }

  // =========================================================================
  // 5. ASURA HUNDRED-ARM STRIKE
  // =========================================================================
  else if (kind === 'asura_hundred_arms') {
    drawSkyBackdrop(ctx, '#1A0202', '#7F1D1D', '#DC2626', '#260404', '#FEF08A', t);
    const rushX = lerp(rx, ex - 64, easeOutCubic(clamp01(u / 0.25)));
    const barrage = u >= 0.25 && u < 0.8;

    // Blazing 6-armed Asura war aura behind Rider!
    ctx.save();
    ctx.globalAlpha = 0.72;
    for (let arm = -2; arm <= 2; arm++) {
      if (arm === 0) continue;
      const aAngle = arm * 0.34 + Math.sin(t * 28 + arm) * 0.12;
      ctx.strokeStyle = arm % 2 === 0 ? '#F97316' : '#FACC15';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rushX - 10, ry);
      ctx.lineTo(rushX + Math.cos(aAngle) * 78, ry + Math.sin(aAngle) * 62);
      ctx.stroke();
    }
    ctx.restore();

    drawScaledRider(ctx, rushX, ry, skin, weapon, t * 2, {
      scale: baseRiderScale,
      aura,
      shield,
      eyeSwordMode,
      lunge: barrage ? 1.0 : 0.4,
    });

    // Rapid glowing multi-fist impact silhouettes pummeling the enemy!
    if (barrage) {
      for (let f = 0; f < 10; f++) {
        const fx = ex - 48 + Math.sin(t * 42 + f * 1.9) * 32;
        const fy = 160 + ((f * 19 + Math.floor(t * 36) * 11) % 90);
        ctx.fillStyle = f % 2 === 0 ? '#FEF08A' : '#F97316';
        ctx.beginPath();
        ctx.arc(fx, fy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx - 38, fy);
        ctx.lineTo(fx, fy);
        ctx.stroke();
      }
    }

    drawMonsterSprite(ctx, ex + (u > 0.8 ? (u - 0.8) * 160 : 0), ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.25,
      silhouette: u > 0.78 && u < 0.86,
    });
    if (u >= 0.8) {
      const ep = (u - 0.8) / 0.2;
      drawEnergyShockwave(ctx, ex, 200, 30 + ep * 220, 20 + ep * 160, '#FEF08A', 1 - ep, 7);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FEF08A', u);
  }

  // =========================================================================
  // 6. TECTONIC CATACLYSM
  // =========================================================================
  else if (kind === 'tectonic_cataclysm') {
    drawSkyBackdrop(ctx, '#1E1106', '#573612', '#92400E', '#291708', '#F59E0B', t);
    const slam = u < 0.55 ? easeOutCubic(u / 0.55) : 1;
    const gap = u < 0.42 ? lerp(175, 110, u / 0.42) : u < 0.65 ? lerp(110, 14, easeInOutQuad((u - 0.42) / 0.23)) : 14;

    // Two gigantic rising continental rock monoliths crushing inward!
    const rockH = 190 * slam;
    ctx.fillStyle = '#451A03';
    ctx.fillRect(ex - gap - 74, 272 - rockH, 74, rockH);
    ctx.fillRect(ex + gap, 272 - rockH, 74, rockH);
    ctx.fillStyle = '#B45309';
    ctx.fillRect(ex - gap - 68, 272 - rockH + 8, 62, rockH - 12);
    ctx.fillRect(ex + gap + 6, 272 - rockH + 8, 62, rockH - 12);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(ex - gap - 8, 272 - rockH, 8, rockH);
    ctx.fillRect(ex + gap, 272 - rockH, 8, rockH);

    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale * (u > 0.62 ? 0.85 : 1),
      hurt: u > 0.58,
      silhouette: u > 0.64 && u < 0.72,
    });
    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.5 });

    if (u > 0.64) {
      const ep = (u - 0.64) / 0.36;
      drawEnergyShockwave(ctx, ex, 195, 25 + ep * 240, 20 + ep * 165, '#FDE68A', 1 - ep, 7);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FDE68A', u);
  }

  // =========================================================================
  // 7. MIRROR DIMENSION SHATTER
  // =========================================================================
  else if (kind === 'mirror_dimension_shatter') {
    drawSkyBackdrop(ctx, '#021520', '#0E7490', '#155E75', '#06202E', '#67E8F9', t);
    const shatterP = u >= 0.7 ? (u - 0.7) / 0.3 : 0;

    // 5 floating crystal mirrors orbiting & reflecting the Rider striking simultaneously
    for (let m = 0; m < 5; m++) {
      const a = (Math.PI * 2 * m) / 5 + t * 0.9;
      const mx = ex + Math.cos(a) * (105 + shatterP * 110);
      const my = 180 + Math.sin(a) * (74 + shatterP * 85);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(a + shatterP * 2);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.28)';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.lineTo(18, 0);
      ctx.lineTo(0, 28);
      ctx.lineTo(-18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (u > 0.32 && u < 0.75) {
        ctx.strokeStyle = m % 2 === 0 ? '#FFFFFF' : '#67E8F9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(ex, 195);
        ctx.stroke();
      }
    }

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.9 });
    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.34,
      silhouette: u > 0.68 && u < 0.78,
    });
    if (shatterP > 0) {
      drawEnergyShockwave(ctx, ex, 195, 16 + shatterP * 230, 16 + shatterP * 170, '#FFFFFF', 1 - shatterP, 5);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#A5F3FC', u);
  }

  // =========================================================================
  // 8. ORBITAL LASER ARRAY
  // =========================================================================
  else if (kind === 'cyber_orbital_barrage') {
    drawSkyBackdrop(ctx, '#020617', '#0F172A', '#1E3A8A', '#090D16', '#38BDF8', t);

    // Target lock holographic crosshairs around enemy
    ctx.save();
    ctx.translate(ex, 196);
    ctx.rotate(t * 2.5);
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-72, 0);
    ctx.lineTo(72, 0);
    ctx.moveTo(0, -72);
    ctx.lineTo(0, 72);
    ctx.stroke();
    ctx.restore();

    // 6 Orbiting Mech Satellites firing converging plasma beams!
    for (let s = 0; s < 6; s++) {
      const sx = 240 + s * 68;
      const sy = 56 + (s % 2) * 20;
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(sx - 12, sy - 6, 24, 12);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(sx - 24, sy - 3, 10, 6);
      ctx.fillRect(sx + 14, sy - 3, 10, 6);
      ctx.fillStyle = '#F43F5E';
      ctx.fillRect(sx - 3, sy + 6, 6, 4);

      if (u > 0.34 && u < 0.88) {
        const bp = u < 0.72 ? 1 : 1 - (u - 0.72) / 0.16;
        ctx.strokeStyle = s % 2 === 0 ? '#38BDF8' : '#F43F5E';
        ctx.lineWidth = 7 * bp;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 10);
        ctx.lineTo(ex, 196);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3 * bp;
        ctx.stroke();
      }
    }

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.4 });
    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.36,
      silhouette: u > 0.65 && u < 0.8,
    });
    if (u > 0.68) {
      const ep = (u - 0.68) / 0.32;
      drawEnergyShockwave(ctx, ex, 196, 24 + ep * 240, 18 + ep * 165, '#38BDF8', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#BAE6FD', u);
  }

  // =========================================================================
  // 9. VALKYRIE TEMPEST DIVE
  // =========================================================================
  else if (kind === 'valkyrie_tempest_dive') {
    drawSkyBackdrop(ctx, '#0F172A', '#1E3A8A', '#0284C7', '#0C1F38', '#FACC15', t);
    const diveP = clamp01((u - 0.2) / 0.48);
    const heroX = lerp(90, ex - 18, easeInOutQuad(diveP));
    const heroY = lerp(58, ey - 10, easeInOutQuad(diveP));

    // Giant Radiant Valkyrie Wings trailing behind Rider!
    ctx.save();
    ctx.translate(heroX, heroY);
    ctx.rotate(diveP > 0 && diveP < 1 ? 0.52 : 0);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(-92, -46);
    ctx.lineTo(-68, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(-76, -30);
    ctx.lineTo(-56, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Spiral gale wind ribbons around dive vector
    if (diveP > 0.05) {
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(90, 58);
      ctx.lineTo(heroX + 18, heroY + 12);
      ctx.stroke();
    }

    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.62,
      silhouette: u > 0.65 && u < 0.74,
    });
    drawScaledRider(ctx, heroX, heroY, skin, weapon, t * 2, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 1.0 });
    if (u > 0.66) {
      const ep = (u - 0.66) / 0.34;
      drawEnergyShockwave(ctx, ex, ey, 20 + ep * 245, 16 + ep * 160, '#FEF08A', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FEF08A', u);
  }

  // =========================================================================
  // 10. BLOODMOON CRIMSON RAIN
  // =========================================================================
  else if (kind === 'bloodmoon_crimson_rain') {
    drawSkyBackdrop(ctx, '#0D0103', '#450A0A', '#7F1D1D', '#1A0406', '#F43F5E', t);
    // Colossal glowing crimson bloodmoon
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(465, 118, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FECDD3';
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(465, 118, 84, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 14 Crimson Spirit Blades raining down into the enemy!
    for (let i = 0; i < 14; i++) {
      const bt = clamp01((u - 0.18 - i * 0.03) * 2.4);
      if (bt <= 0) continue;
      const sx = 320 + ((i * 29) % 240);
      const tx = ex - 65 + (i % 7) * 21;
      const bx = lerp(sx, tx, bt);
      const by = lerp(-30, ey + 18, bt);
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(Math.atan2(ey - -30, tx - sx));
      ctx.fillStyle = '#F43F5E';
      ctx.fillRect(-16, -3, 28, 6);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-12, -1, 22, 2);
      ctx.restore();
    }

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.4 });
    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.28,
      silhouette: u > 0.72 && u < 0.82,
    });
    if (u > 0.7) {
      const ep = (u - 0.7) / 0.3;
      drawEnergyShockwave(ctx, ex, ey, 22 + ep * 220, 14 + ep * 120, '#FECDD3', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FECDD3', u);
  }

  // =========================================================================
  // 11. PRISM REFRACTION LASER
  // =========================================================================
  else if (kind === 'prism_refraction_burst') {
    drawSkyBackdrop(ctx, '#09021C', '#31105E', '#831843', '#140529', '#F472B6', t);
    const pts: [number, number][] = [
      [rx + 28, ry - 10],
      [290, 86],
      [ex, 198],
      [568, 98],
      [ex, 208],
      [330, 245],
      [ex, 190],
      [592, 232],
      [ex, 204],
    ];
    const rainbow = ['#F43F5E', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#C084FC', '#FFFFFF'];

    // Floating crystal prisms at bounce nodes
    for (let i = 1; i < pts.length; i++) {
      const [pxX, pxY] = pts[i];
      if (Math.abs(pxX - ex) < 10) continue;
      ctx.fillStyle = '#67E8F9';
      ctx.beginPath();
      ctx.moveTo(pxX, pxY - 16);
      ctx.lineTo(pxX + 12, pxY);
      ctx.lineTo(pxX, pxY + 16);
      ctx.lineTo(pxX - 12, pxY);
      ctx.closePath();
      ctx.fill();
    }

    // Bouncing prism beam!
    const segCount = Math.min(pts.length - 1, Math.floor(u * 14));
    for (let s = 0; s < segCount; s++) {
      ctx.strokeStyle = rainbow[s % rainbow.length];
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(pts[s][0], pts[s][1]);
      ctx.lineTo(pts[s + 1][0], pts[s + 1][1]);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.7 });
    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.25,
      silhouette: u > 0.72 && u < 0.84,
    });
    if (u > 0.72) {
      const ep = (u - 0.72) / 0.28;
      drawEnergyShockwave(ctx, ex, ey, 24 + ep * 240, 20 + ep * 160, '#FEF08A', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FEF08A', u);
  }

  // =========================================================================
  // 12. THUNDER QILIN DESCENT
  // =========================================================================
  else if (kind === 'thunder_qilin_descent') {
    drawSkyBackdrop(ctx, '#060814', '#1E293B', '#422006', '#0A0D1C', '#FACC15', t);
    const qX = lerp(-90, 740, easeInOutQuad(clamp01((u - 0.16) / 0.65)));
    const qY = 186 + Math.sin(t * 22) * 8;

    // Storm clouds + lightning bolts
    drawPixelLightningHD(ctx, ex - 22, 24, ex + 10, ey - 10, Math.floor(t * 28), '#FACC15', 5, 24);

    // Charging Golden Lightning Qilin Beast Silhouette!
    ctx.save();
    ctx.translate(qX, qY);
    // Blazing mane & tail
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-54, -22, 82, 34);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-68, -14, 22, 16);
    // Horned dragon-stag Qilin head
    ctx.fillRect(22, -40, 34, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(42, -62, 6, 26); // tall horn
    ctx.fillRect(52, -32, 14, 14); // snout
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(38, -32, 6, 5); // blazing eye
    // Galloping hooves
    const gA = Math.sin(t * 36) * 14;
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-40 + gA, 12, 10, 32);
    ctx.fillRect(16 - gA, 12, 10, 32);
    ctx.restore();

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.5 });
    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.48,
      silhouette: u > 0.56 && u < 0.72,
    });
    if (u > 0.56) {
      const ep = (u - 0.56) / 0.44;
      drawEnergyShockwave(ctx, ex, ey, 22 + ep * 240, 18 + ep * 140, '#FEF08A', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FEF08A', u);
  }

  // =========================================================================
  // 13. THOUSAND SAKURA STORM
  // =========================================================================
  else if (kind === 'sakura_blossom_storm') {
    drawSkyBackdrop(ctx, '#1F0415', '#831843', '#BE185D', '#2D071D', '#F9A8D4', t);
    // Hundreds of swirling razor pink sakura petals
    for (let p = 0; p < 48; p++) {
      const pxX = ((p * 47 + t * (280 + (p % 4) * 50)) % (HD_CW + 60)) - 30;
      const pxY = 60 + ((p * 31 + Math.sin(t * 8 + p) * 32) % 215);
      ctx.fillStyle = p % 3 === 0 ? '#FFFFFF' : p % 2 === 0 ? '#F9A8D4' : '#F472B6';
      ctx.fillRect(Math.round(pxX), Math.round(pxY), 6, 4);
    }
    // Razor wind slashes cutting across target
    if (u > 0.3 && u < 0.85) {
      for (let s = 0; s < 5; s++) {
        ctx.strokeStyle = s % 2 === 0 ? '#FFFFFF' : '#F472B6';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(ex - 70, 140 + s * 22);
        ctx.lineTo(ex + 70, 180 + s * 12);
        ctx.stroke();
      }
    }
    drawScaledRider(ctx, rx + (u > 0.35 ? 45 : 0), ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.9 });
    if (u > 0.62) {
      drawSeveredHalves(ctx, ex, ey, enemy, t, (u - 0.62) / 0.38, baseEnemyScale, '#F9A8D4');
    } else {
      drawMonsterSprite(ctx, ex, ey, enemy, t, { scale: baseEnemyScale, hurt: u > 0.3 });
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FBCFE8', u);
  }

  // =========================================================================
  // 14. VOID CHAINS EXECUTION
  // =========================================================================
  else if (kind === 'void_chains_execution') {
    drawSkyBackdrop(ctx, '#06010D', '#2E1065', '#4C1D95', '#0E041E', '#A855F7', t);
    const bindP = clamp01(u / 0.45);
    const dropP = u > 0.52 ? clamp01((u - 0.52) / 0.24) : 0;

    // 4 Purple Iron Portal Chains binding enemy
    const corners: [number, number][] = [
      [ex - 135, 95],
      [ex + 135, 95],
      [ex - 135, 270],
      [ex + 135, 270],
    ];
    for (const [cx, cy] of corners) {
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 5;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(lerp(cx, ex, bindP), lerp(cy, ey, bindP));
      ctx.stroke();
    }
    ctx.setLineDash([]);

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.6 });
    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.45,
      rooted: bindP > 0.6,
      silhouette: u > 0.72 && u < 0.82,
    });

    // Colossal glowing Void Guillotine Blade slamming down!
    if (u > 0.48) {
      const bladeY = lerp(-90, ey + 15, easeOutCubic(dropP));
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(ex - 42, bladeY - 95, 84, 72);
      ctx.fillStyle = '#E879F9';
      ctx.beginPath();
      ctx.moveTo(ex - 42, bladeY - 23);
      ctx.lineTo(ex + 42, bladeY - 5);
      ctx.lineTo(ex + 42, bladeY - 23);
      ctx.closePath();
      ctx.fill();
    }
    if (u > 0.74) {
      const ep = (u - 0.74) / 0.26;
      drawEnergyShockwave(ctx, ex, ey, 20 + ep * 240, 16 + ep * 165, '#E9D5FF', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#E9D5FF', u);
  }

  // =========================================================================
  // 15. PHOENIX REBIRTH DIVE
  // =========================================================================
  else if (kind === 'phoenix_rebirth_dive') {
    drawSkyBackdrop(ctx, '#1C0302', '#7F1D1D', '#EA580C', '#240602', '#FDE047', t);
    const soar = u < 0.35 ? easeOutCubic(u / 0.35) : 1;
    const dive = u >= 0.35 ? clamp01((u - 0.35) / 0.36) : 0;
    const pxX = u < 0.35 ? lerp(rx, 210, soar) : lerp(210, ex, dive);
    const pxY = u < 0.35 ? lerp(ry, 78, soar) : lerp(78, ey + 8, dive);

    // Giant Fiery Phoenix Wings engulfing the Rider
    const wingFlap = Math.sin(t * 22) * 18;
    ctx.save();
    ctx.translate(pxX, pxY);
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-96, -54 + wingFlap);
    ctx.lineTo(-60, 12);
    ctx.lineTo(0, 26);
    ctx.lineTo(60, 12);
    ctx.lineTo(96, -54 + wingFlap);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-62, -32 + wingFlap * 0.6);
    ctx.lineTo(0, 18);
    ctx.lineTo(62, -32 + wingFlap * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.66,
      silhouette: u > 0.68 && u < 0.78,
    });
    drawScaledRider(ctx, pxX, pxY, skin, weapon, t * 2, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 1.0 });
    if (u > 0.68) {
      const ep = (u - 0.68) / 0.32;
      drawEnergyShockwave(ctx, ex, ey, 26 + ep * 260, 20 + ep * 180, '#FEF08A', 1 - ep, 7);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FEF08A', u);
  }

  // =========================================================================
  // 16. FUMA SHURIKEN HURRICANE
  // =========================================================================
  else if (kind === 'shuriken_hurricane') {
    drawSkyBackdrop(ctx, '#021A12', '#064E3B', '#047857', '#04241A', '#34D399', t);
    const sx = lerp(rx + 42, ex, easeInOutQuad(clamp01((u - 0.14) / 0.52)));
    const sy = 192;

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.9 });
    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.48,
      silhouette: u > 0.68 && u < 0.78,
    });

    // Giant spinning 4-blade emerald Fuma Shuriken!
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 24);
    const rSize = u > 0.62 ? 84 : 56;
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = b % 2 === 0 ? '#10B981' : '#34D399';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(rSize, -18);
      ctx.lineTo(rSize * 0.75, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ECFDF5';
      ctx.fillRect(10, -2, rSize * 0.65, 4);
    }
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (u > 0.66) {
      const ep = (u - 0.66) / 0.34;
      drawEnergyShockwave(ctx, ex, ey, 22 + ep * 240, 16 + ep * 150, '#A7F3D0', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#A7F3D0', u);
  }

  // =========================================================================
  // 17. ABSOLUTE ZERO COFFIN
  // =========================================================================
  else if (kind === 'absolute_zero_coffin') {
    drawSkyBackdrop(ctx, '#021024', '#0C4A6E', '#0284C7', '#041C32', '#BAE6FD', t);
    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.4 });

    const frozen = u > 0.22 && u < 0.76;
    const shatter = u >= 0.76 ? (u - 0.76) / 0.24 : 0;

    drawMonsterSprite(ctx, ex, ey, enemy, frozen ? 0.1 : t, {
      scale: baseEnemyScale,
      hurt: u > 0.74,
      silhouette: shatter > 0 && shatter < 0.4,
    });

    // Translucent Hexagonal Ice Coffin encasing enemy!
    if (u > 0.2 && shatter < 0.65) {
      const grow = clamp01((u - 0.2) / 0.24);
      ctx.save();
      ctx.globalAlpha = 0.58 * (1 - shatter);
      ctx.fillStyle = '#7DD3FC';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex, 112 * grow + (1 - grow) * ey);
      ctx.lineTo(ex + 58 * grow, 148);
      ctx.lineTo(ex + 52 * grow, 258);
      ctx.lineTo(ex, 274);
      ctx.lineTo(ex - 52 * grow, 258);
      ctx.lineTo(ex - 58 * grow, 148);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (shatter > 0) {
      drawEnergyShockwave(ctx, ex, 195, 22 + shatter * 240, 18 + shatter * 170, '#FFFFFF', 1 - shatter, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#E0F2FE', u);
  }

  // =========================================================================
  // 18. MACH-50 GOLDEN BLITZ
  // =========================================================================
  else if (kind === 'mach_golden_afterimage') {
    drawSkyBackdrop(ctx, '#09090B', '#422006', '#713F12', '#18181B', '#FACC15', t);
    // 7 Golden speed clones surrounding enemy in a star pattern and dashing inward!
    const strike = u >= 0.45 ? clamp01((u - 0.45) / 0.24) : 0;
    for (let c = 0; c < 7; c++) {
      const a = (Math.PI * 2 * c) / 7 - Math.PI / 2;
      const dist = lerp(128, 12, strike);
      const cx = ex + Math.cos(a) * dist;
      const cy = 190 + Math.sin(a) * dist * 0.72;
      ctx.save();
      ctx.globalAlpha = u > 0.72 ? (1 - u) * 3 : 0.78;
      drawScaledRider(ctx, cx, cy, skin, weapon, t, { scale: 1.45, aura, shield, eyeSwordMode, lunge: 0.9 });
      ctx.restore();
      if (strike > 0.2) {
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, 198);
        ctx.stroke();
      }
    }
    drawMonsterSprite(ctx, ex, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.5,
      silhouette: u > 0.65 && u < 0.76,
    });
    if (u > 0.68) {
      const ep = (u - 0.68) / 0.32;
      drawEnergyShockwave(ctx, ex, 198, 25 + ep * 245, 20 + ep * 165, '#FACC15', 1 - ep, 6);
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FEF08A', u);
  }

  // =========================================================================
  // 19. NETHER REAPER HARVEST
  // =========================================================================
  else if (kind === 'necro_soul_harvest') {
    drawSkyBackdrop(ctx, '#050214', '#1E1B4B', '#312E81', '#09071A', '#38BDF8', t);
    // Floating cyan spectral spirit wisps (hitodama)
    for (let w = 0; w < 10; w++) {
      const wx = 120 + w * 50 + Math.sin(t * 4 + w) * 14;
      const wy = 95 + Math.cos(t * 5 + w * 1.3) * 38;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(wx, wy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(wx, wy, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    drawScaledRider(ctx, lerp(rx, ex - 70, easeOutCubic(clamp01(u / 0.5))), ry, skin, weapon, t, {
      scale: baseRiderScale,
      aura,
      shield,
      eyeSwordMode,
      lunge: u > 0.45 ? 1.0 : 0.3,
    });

    // Colossal glowing purple-cyan Crescent Scythe Slash Arc
    if (u > 0.44 && u < 0.88) {
      const ap = (u - 0.44) / 0.44;
      ctx.save();
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = Math.max(4, 24 * (1 - ap));
      ctx.beginPath();
      ctx.arc(ex - 30, 195, 94 + ap * 30, -1.1, 1.1);
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = Math.max(2, 10 * (1 - ap));
      ctx.stroke();
      ctx.restore();
    }

    if (u > 0.6) {
      drawSeveredHalves(ctx, ex, ey, enemy, t, (u - 0.6) / 0.4, baseEnemyScale, '#38BDF8');
    } else {
      drawMonsterSprite(ctx, ex, ey, enemy, t, { scale: baseEnemyScale, hurt: u > 0.46 });
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#BAE6FD', u);
  }

  // =========================================================================
  // 20. COSMIC BIG BANG GENESIS
  // =========================================================================
  else {
    drawSkyBackdrop(ctx, '#02010A', '#1E1B4B', '#4C1D95', '#060314', '#F472B6', t);
    const gx = 320;
    const gy = 160;
    const condense = u < 0.58 ? clamp01(u / 0.58) : 1;
    const bigBang = u >= 0.6 ? (u - 0.6) / 0.4 : 0;

    // Swirling spiral galaxy condensing into a hyper-dense white star then exploding!
    if (u < 0.66) {
      for (let arm = 0; arm < 3; arm++) {
        for (let p = 0; p < 16; p++) {
          const dist = (1 - condense * 0.72) * (p * 11 + 10);
          const ang = t * 5 + arm * ((Math.PI * 2) / 3) + p * 0.25;
          ctx.fillStyle = p % 2 === 0 ? '#F472B6' : '#67E8F9';
          ctx.fillRect(Math.round(gx + Math.cos(ang) * dist), Math.round(gy + Math.sin(ang) * dist * 0.65), 4, 4);
        }
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(gx, gy, 8 + condense * 22, 0, Math.PI * 2);
      ctx.fill();
    }

    drawScaledRider(ctx, rx, ry, skin, weapon, t, { scale: baseRiderScale, aura, shield, eyeSwordMode, lunge: 0.8 });
    drawMonsterSprite(ctx, ex + bigBang * 42, ey, enemy, t, {
      scale: baseEnemyScale,
      hurt: u > 0.56,
      silhouette: u > 0.62 && u < 0.82,
    });

    if (bigBang > 0) {
      const r = bigBang * 340;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - bigBang * 0.75);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(gx, gy, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      drawEnergyShockwave(ctx, gx, gy, r, r * 0.72, '#F472B6', 1 - bigBang, 8);
      drawEnergyShockwave(ctx, gx, gy, r * 0.8, r * 0.58, '#FEF08A', 1 - bigBang, 6);
      ctx.restore();
    }
    drawCinematicBarsAndTitle(ctx, skill.kanji, skill.name, '#FEF08A', u);
  }

  ctx.restore();
}
