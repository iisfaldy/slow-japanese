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
import { HD_CH, HD_CW, HD_GROUND_Y } from './portalDragonRenderer';
import { drawMonsterSprite, drawPetSprite, drawRiderSprite } from './riderSprites';
import { drawChoppedMonster } from '../components/overdriveScenesExtra';

export const SKY_OVERDRIVE_DURATION_MS = 6500;

export type SkyOverdriveKind =
  | 'five_dragon_wing_slash'
  | 'cero_espada'
  | 'kage_bunshin_barrage'
  | 'byakugan_twister'
  | 'compass_demon_fist'
  | 'spirit_bomb_galaxy'
  | 'king_crimson_erase'
  | 'gum_gum_bajrang'
  | 'orbital_icbm_swarm'
  | 'shadow_monarch_arise'
  | 'atomic_purple_flare'
  | 'celestial_meteor_sword'
  | 'chain_judgement_gate'
  | 'sonic_boom_overdrive'
  | 'crimson_flare_eclipse';

export function isSkyOverdriveKind(kind: UltimateKind): kind is SkyOverdriveKind {
  return (
    kind === 'five_dragon_wing_slash' ||
    kind === 'cero_espada' ||
    kind === 'kage_bunshin_barrage' ||
    kind === 'byakugan_twister' ||
    kind === 'compass_demon_fist' ||
    kind === 'spirit_bomb_galaxy' ||
    kind === 'king_crimson_erase' ||
    kind === 'gum_gum_bajrang' ||
    kind === 'orbital_icbm_swarm' ||
    kind === 'shadow_monarch_arise' ||
    kind === 'atomic_purple_flare' ||
    kind === 'celestial_meteor_sword' ||
    kind === 'chain_judgement_gate' ||
    kind === 'sonic_boom_overdrive' ||
    kind === 'crimson_flare_eclipse'
  );
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

/**
 * Clean simple ground (NO grids/checkerboards!) — crisp silhouette horizon + soft mist rim.
 */
function drawCleanGround(
  ctx: CanvasRenderingContext2D,
  groundTopCol: string,
  groundBotCol: string,
  horizonGlow: string,
  groundY = HD_GROUND_Y
) {
  const g = ctx.createLinearGradient(0, groundY, 0, HD_CH);
  g.addColorStop(0, groundTopCol);
  g.addColorStop(1, groundBotCol);
  ctx.fillStyle = g;
  ctx.fillRect(-20, groundY, HD_CW + 40, HD_CH - groundY + 20);

  // Soft horizon rim glow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rim = ctx.createLinearGradient(0, groundY - 8, 0, groundY + 12);
  rim.addColorStop(0, 'rgba(0,0,0,0)');
  rim.addColorStop(0.5, horizonGlow);
  rim.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rim;
  ctx.fillRect(-20, groundY - 8, HD_CW + 40, 20);
  ctx.restore();

  ctx.fillStyle = horizonGlow;
  ctx.globalAlpha = 0.65;
  ctx.fillRect(-20, groundY, HD_CW + 40, 2);
  ctx.globalAlpha = 1;
}

/**
 * Multi-layer animated sky: stars, auroras, drifting clouds, distant silhouettes (NO grids!).
 */
function drawAnimatedSky(
  ctx: CanvasRenderingContext2D,
  t: number,
  opts: {
    top: string;
    mid: string;
    bot: string;
    auroraA?: string;
    auroraB?: string;
    cloudCol?: string;
    starCount?: number;
    moon?: { x: number; y: number; r: number; col: string; halo: string; crescent?: boolean };
  }
) {
  const bg = ctx.createLinearGradient(0, 0, 0, HD_GROUND_Y);
  bg.addColorStop(0, opts.top);
  bg.addColorStop(0.62, opts.mid);
  bg.addColorStop(1, opts.bot);
  ctx.fillStyle = bg;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_GROUND_Y + 30);

  // Twinkling stars
  const starN = opts.starCount ?? 46;
  for (let i = 0; i < starN; i++) {
    const sx = ((i * 197.3 + Math.sin(i * 4.1) * 40) % HD_CW + HD_CW) % HD_CW;
    const sy = ((i * 89.7) % (HD_GROUND_Y - 35)) + 14;
    const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * (1.8 + (i % 5) * 0.45) + i * 2.1));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillStyle = i % 7 === 0 ? '#FDE047' : '#FFFFFF';
    const sz = i % 9 === 0 ? 3 : 2;
    ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
  }
  ctx.globalAlpha = 1;

  // Flowing animated aurora ribbons
  if (opts.auroraA && opts.auroraB) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let layer = 0; layer < 2; layer++) {
      const col = layer === 0 ? opts.auroraA : opts.auroraB;
      ctx.beginPath();
      const baseY = 78 + layer * 42;
      ctx.moveTo(-20, baseY);
      for (let x = -20; x <= HD_CW + 20; x += 28) {
        const wy =
          baseY +
          Math.sin(x * 0.008 + t * (1.3 + layer * 0.5) + layer * 2) * 26 +
          Math.cos(x * 0.015 - t * 0.9) * 14;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(HD_CW + 20, baseY + 120);
      ctx.lineTo(-20, baseY + 120);
      ctx.closePath();
      const ag = ctx.createLinearGradient(0, baseY - 35, 0, baseY + 110);
      ag.addColorStop(0, 'rgba(0,0,0,0)');
      ag.addColorStop(0.35, col);
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.globalAlpha = 0.28 - layer * 0.08;
      ctx.fill();
    }
    ctx.restore();
  }

  // Optional celestial moon/sun orb
  if (opts.moon) {
    const { x, y, r, col, halo, crescent } = opts.moon;
    ctx.save();
    const mg = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.4);
    mg.addColorStop(0, halo);
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (crescent) {
      ctx.fillStyle = opts.top;
      ctx.beginPath();
      ctx.arc(x - r * 0.32, y - r * 0.14, r * 0.86, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Drifting animated volumetric sky clouds
  if (opts.cloudCol) {
    for (let c = 0; c < 7; c++) {
      const spd = 22 + (c % 3) * 14;
      const cx = (((c * 175 + t * spd) % (HD_CW + 260)) + (HD_CW + 260)) % (HD_CW + 260) - 130;
      const cy = 62 + (c % 4) * 58 + Math.sin(t * 0.9 + c) * 6;
      const rx = 95 + (c % 3) * 35;
      const ry = 24 + (c % 2) * 12;
      ctx.save();
      ctx.globalAlpha = 0.24 + (c % 3) * 0.08;
      ctx.fillStyle = opts.cloudCol;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - rx * 0.42, cy + 7, rx * 0.55, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + rx * 0.42, cy + 6, rx * 0.58, ry * 0.76, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawHdHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  t: number,
  scale = 2.4,
  opts: Parameters<typeof drawRiderSprite>[6] = {}
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;
  drawRiderSprite(ctx, 0, -28, skin, weapon, t, opts);
  ctx.restore();
}

function drawHdEnemy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  enemy: MonsterSpecies,
  t: number,
  scale = 2.4,
  opts: Parameters<typeof drawMonsterSprite>[5] = {}
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;
  drawMonsterSprite(ctx, 0, -16, enemy, t, opts);
  ctx.restore();
}

function drawHdBanner(ctx: CanvasRenderingContext2D, title: string, jp: string, accent: string, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.fillRect(0, 18, HD_CW, 46);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 18, HD_CW, 2.5);
  ctx.fillRect(0, 62, HD_CW, 2.5);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 21px "Silkscreen", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(title, HD_CW / 2, 36);
  ctx.font = 'bold 13px "Noto Sans JP", sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText(jp, HD_CW / 2, 53);
  ctx.restore();
}

function drawFaceHighlightPanel(
  ctx: CanvasRenderingContext2D,
  skin: RiderSkin,
  t: number,
  accent: string,
  progress: number
) {
  const slide = easeOutCubic(Math.min(1, progress * 3.2)) * (1 - Math.max(0, (progress - 0.78) / 0.22));
  if (slide <= 0.02) return;
  const x = Math.round(lerp(-380, 36, slide));
  const y = 78;
  const w = 310;
  const h = 116;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w + 28, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x - 24, y + h);
  ctx.closePath();
  ctx.fillStyle = 'rgba(5, 8, 18, 0.92)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.clip();
  // Speed lines inside cut-in
  for (let i = 0; i < 12; i++) {
    const ly = y + 8 + i * 9;
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : accent;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(x - 20 + ((t * 520 + i * 37) % 240), ly, 120, 2);
  }
  ctx.globalAlpha = 1;

  // Close-up of player's Rider visor & helmet crest!
  ctx.save();
  ctx.translate(x + 125, y + 105);
  ctx.scale(5.4, 5.4);
  ctx.imageSmoothingEnabled = false;
  drawRiderSprite(ctx, 0, 2, skin, {
    id: 'none',
    name: '',
    mode: 'fist',
    source: 'starter',
    rarity: 'common',
    subtitle: '',
    unlockHint: '',
    atkBonus: 0,
    critBonus: 0,
    bladeLeftColor: '#fff',
    bladeRightColor: '#fff',
  }, t, {});
  ctx.restore();

  // Visor flash gleam
  ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(x + 142, y + 54, 4, x + 142, y + 54, 55);
  gl.addColorStop(0, 'rgba(255,255,255,0.85)');
  gl.addColorStop(0.5, accent);
  gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(x + 60, y, 160, h);
  ctx.restore();
}

function drawFlyingDragon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  primary: string,
  wingCol: string,
  eyeCol: string,
  t: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const flap = Math.sin(t * 22 + x * 0.04) * 28;
  // Swept glowing slashing wings
  for (const dir of [-1, 1]) {
    ctx.fillStyle = wingCol;
    ctx.beginPath();
    ctx.moveTo(-4, dir * 5);
    ctx.quadraticCurveTo(-24, dir * (44 + flap * 0.55), -60, dir * (58 + flap));
    ctx.quadraticCurveTo(-30, dir * (22 + flap * 0.3), -34, dir * 6);
    ctx.closePath();
    ctx.fill();

    // Razor light wing-edge
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-4, dir * 5);
    ctx.quadraticCurveTo(-24, dir * (44 + flap * 0.55), -60, dir * (58 + flap));
    ctx.stroke();
  }

  // Sleek serpentine tail
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-18, -6);
  ctx.quadraticCurveTo(-48, Math.sin(t * 18) * 14, -74, Math.cos(t * 16) * 8);
  ctx.quadraticCurveTo(-46, 8 + Math.sin(t * 18) * 10, -18, 6);
  ctx.closePath();
  ctx.fill();

  // Armored body + horned dragon skull
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -9);
  ctx.lineTo(38, -3);
  ctx.lineTo(38, 4);
  ctx.lineTo(14, 8);
  ctx.closePath();
  ctx.fill();

  // Horns & fierce glowing eye
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(16, -7);
  ctx.lineTo(4, -20);
  ctx.lineTo(22, -6);
  ctx.fill();
  ctx.fillStyle = eyeCol;
  ctx.fillRect(26, -4, 6, 3);
  ctx.restore();
}

function drawShockRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  col: string,
  alpha: number,
  lw = 4
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clamp01(alpha);
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawParticleDebris(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  p: number,
  colA: string,
  colB: string,
  count = 36
) {
  const c = clamp01(p);
  if (c <= 0 || c >= 1) return;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (i % 3) * 0.21;
    const dist = (60 + ((i * 47) % 210)) * easeOutCubic(c);
    const sz = i % 4 === 0 ? 7 : i % 2 === 0 ? 5 : 3;
    ctx.globalAlpha = 1 - c;
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? colA : colB;
    ctx.fillRect(
      Math.round(cx + Math.cos(ang) * dist),
      Math.round(cy + Math.sin(ang) * dist * 0.72),
      sz,
      sz
    );
  }
  ctx.globalAlpha = 1;
}

export interface SkyOverdriveRenderParams {
  kind: SkyOverdriveKind;
  ctx: CanvasRenderingContext2D;
  t: number; // seconds 0..6.5
  skin: RiderSkin;
  weapon: RiderWeapon;
  shield: RiderShield | null;
  pet: RiderPet | null;
  aura: RiderAura;
  skill: RiderSkill;
  enemy: MonsterSpecies;
  eyeSwordMode: 0 | 1 | 2;
}

export function renderSkyOverdrive15({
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
}: SkyOverdriveRenderParams): void {
  const u = clamp01(t / (SKY_OVERDRIVE_DURATION_MS / 1000));
  const cMain = skill.color || aura.primaryColor;
  const cSec = skill.secondaryColor || aura.secondaryColor;
  const cAcc = skill.accent || '#FFFFFF';
  const heroX = 215;
  const enemyX = 710;
  const enemySc = enemy.isBoss ? 2.75 : 2.25;

  // Dynamic camera shake on climax hits
  let shakeX = 0;
  let shakeY = 0;
  if (u > 0.62 && u < 0.88) {
    const mag = (1 - (u - 0.62) / 0.26) * 12;
    shakeX = Math.round(Math.sin(t * 78) * mag);
    shakeY = Math.round(Math.cos(t * 94) * mag * 0.7);
  } else if (u > 0.25 && u < 0.6) {
    const mag = 3.5;
    shakeX = Math.round(Math.sin(t * 64) * mag);
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // ------------------------------------------------------------------
  // 1. FIVE DRAGON WING SLASH (5 dragons flying & slashing from all angles!)
  // ------------------------------------------------------------------
  if (kind === 'five_dragon_wing_slash') {
    drawAnimatedSky(ctx, t, {
      top: '#03081C',
      mid: '#152A63',
      bot: '#221445',
      auroraA: '#38BDF8',
      auroraB: '#F472B6',
      cloudCol: '#4338CA',
      starCount: 64,
    });
    drawCleanGround(ctx, '#0E1226', '#04050D', '#38BDF8');

    if (pet) {
      ctx.save();
      ctx.translate(125, HD_GROUND_Y - 12);
      ctx.scale(2.1, 2.1);
      ctx.imageSmoothingEnabled = false;
      drawPetSprite(ctx, 0, -6, pet, t, 1.0);
      ctx.restore();
    }

    drawHdHero(ctx, u < 0.25 ? lerp(140, 215, u / 0.25) : 215, HD_GROUND_Y, skin, weapon, t, 2.45, {
      aura,
      shield,
      eyeSwordMode,
      lunge: u > 0.12 && u < 0.28 ? 0.5 : 0,
    });

    const hitPhase = clamp01((u - 0.24) / 0.52);
    const kill = u > 0.78;
    if (!kill) {
      drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, {
        hurt: hitPhase > 0.05 && Math.floor(t * 16) % 2 === 0,
        silhouette: hitPhase > 0.85,
      });
    } else {
      ctx.save();
      ctx.translate(enemyX, HD_GROUND_Y - 40);
      ctx.scale(2.4, 2.4);
      drawChoppedMonster(ctx, 0, 0, enemy, t, { scale: enemy.isBoss ? 1.15 : 0.95 }, 5, clamp01((u - 0.78) / 0.22), '#FDE047');
      ctx.restore();
    }

    // 5 Dragons soaring & slashing from 5 multi-directional vectors!
    const dragons = [
      { pri: '#DC2626', wing: '#FCA5A5', eye: '#FEF08A', sx: -120, sy: 90, ex: 980, ey: 390, delay: 0.16 },
      { pri: '#0284C7', wing: '#67E8F9', eye: '#FFFFFF', sx: 1080, sy: 80, ex: -80, ey: 360, delay: 0.24 },
      { pri: '#16A34A', wing: '#86EFAC', eye: '#FEF08A', sx: 160, sy: -90, ex: 960, ey: 470, delay: 0.32 },
      { pri: '#D97706', wing: '#FDE047', eye: '#FFFFFF', sx: 1060, sy: 420, ex: 120, ey: 40, delay: 0.4 },
      { pri: '#9333EA', wing: '#F472B6', eye: '#67E8F9', sx: 680, sy: -110, ex: 740, ey: 540, delay: 0.5 },
    ];

    for (let i = 0; i < dragons.length; i++) {
      const d = dragons[i];
      const dp = clamp01((u - d.delay) / 0.32);
      if (dp <= 0 || dp >= 1) continue;
      const dx = lerp(d.sx, d.ex, dp);
      const dy = lerp(d.sy, d.ey, dp);
      const ang = Math.atan2(d.ey - d.sy, d.ex - d.sx);
      drawFlyingDragon(ctx, dx, dy, ang, 1.35 + (i === 4 ? 0.35 : 0), d.pri, d.wing, d.eye, t + i);

      // Wing-blade luminous slash arc across enemy as each dragon passes!
      if (dp > 0.35 && dp < 0.85) {
        const sp = (dp - 0.35) / 0.5;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = d.wing;
        ctx.lineWidth = Math.max(2, 16 * (1 - sp));
        ctx.beginPath();
        ctx.moveTo(enemyX - Math.cos(ang) * 145, HD_GROUND_Y - 52 - Math.sin(ang) * 145);
        ctx.lineTo(enemyX + Math.cos(ang) * 145, HD_GROUND_Y - 52 + Math.sin(ang) * 145);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1, 6 * (1 - sp));
        ctx.stroke();
        ctx.restore();
      }
    }

    if (u > 0.72) {
      const ep = (u - 0.72) / 0.28;
      drawShockRing(ctx, enemyX, HD_GROUND_Y - 45, 45 + ep * 240, 28 + ep * 120, '#FDE047', 1 - ep, 5);
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 48, ep, '#F472B6', '#38BDF8', 42);
    }
    drawFaceHighlightPanel(ctx, skin, t, '#FDE047', clamp01(u / 0.25));
    drawHdBanner(ctx, 'FIVE DRAGON WING SLASH!!', '五龍翼閃陣', '#FDE047');
  }

  // ------------------------------------------------------------------
  // 2. CERO ESPADA (Hueco Mundo Moon + Fingertip Warp Beam!)
  // ------------------------------------------------------------------
  else if (kind === 'cero_espada') {
    drawAnimatedSky(ctx, t, {
      top: '#020408',
      mid: '#041C16',
      bot: '#0D2F27',
      auroraA: '#10B981',
      auroraB: '#EF4444',
      cloudCol: '#064E3B',
      starCount: 55,
      moon: { x: 760, y: 112, r: 64, col: '#D1FAE5', halo: 'rgba(16,185,129,0.34)', crescent: true },
    });
    drawCleanGround(ctx, '#081C18', '#020706', '#10B981');

    const chargeP = clamp01(u / 0.42);
    const beamP = clamp01((u - 0.42) / 0.46);
    drawHdHero(ctx, heroX, HD_GROUND_Y, skin, weapon, t, 2.5, { aura, shield, eyeSwordMode, lunge: beamP > 0 ? 0.35 : 0 });
    drawHdEnemy(ctx, enemyX + beamP * 40, HD_GROUND_Y, enemy, t, enemySc, {
      hurt: beamP > 0.08,
      silhouette: beamP > 0.22 && beamP < 0.72,
    });

    const tipX = heroX + 62;
    const tipY = HD_GROUND_Y - 62;

    if (chargeP > 0 && beamP === 0) {
      const r = 8 + chargeP * 28 + Math.sin(t * 40) * 3;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(tipX, tipY, 2, tipX, tipY, r * 2.3);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.35, '#34D399');
      g.addColorStop(0.7, '#059669');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tipX, tipY, r * 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawShockRing(ctx, tipX, tipY, 85 * (1 - chargeP), 85 * (1 - chargeP), '#6EE7B7', chargeP, 3);
    }

    if (beamP > 0) {
      const bw = Math.sin(beamP * Math.PI) * 76 + 18;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Dark emerald outer distortion aura + blinding neon green-white beam!
      ctx.fillStyle = '#065F46';
      ctx.beginPath();
      ctx.moveTo(tipX, tipY - bw);
      ctx.lineTo(HD_CW + 40, tipY - bw * 1.45);
      ctx.lineTo(HD_CW + 40, tipY + bw * 1.45);
      ctx.lineTo(tipX, tipY + bw);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.moveTo(tipX, tipY - bw * 0.62);
      ctx.lineTo(HD_CW + 40, tipY - bw * 0.85);
      ctx.lineTo(HD_CW + 40, tipY + bw * 0.85);
      ctx.lineTo(tipX, tipY + bw * 0.62);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(tipX, tipY - bw * 0.25);
      ctx.lineTo(HD_CW + 40, tipY - bw * 0.34);
      ctx.lineTo(HD_CW + 40, tipY + bw * 0.34);
      ctx.lineTo(tipX, tipY + bw * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Shock rings rolling down the Cero beam
      for (let r = 0; r < 5; r++) {
        const rp = (t * 2.4 + r * 0.2) % 1;
        drawShockRing(ctx, lerp(tipX + 40, HD_CW, rp), tipY, 16, bw * 0.9, '#A7F3D0', 1 - rp, 3);
      }
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 46, beamP, '#34D399', '#FFFFFF', 40);
    }
    drawFaceHighlightPanel(ctx, skin, t, '#10B981', clamp01(u / 0.25));
    drawHdBanner(ctx, 'CERO OSCURAS · GRAN REY!!', '虚閃・十刃砲', '#34D399');
  }

  // ------------------------------------------------------------------
  // 3. KAGE BUNSHIN BARRAGE (8 Shadow Clones juggle & slam one-by-one!)
  // ------------------------------------------------------------------
  else if (kind === 'kage_bunshin_barrage') {
    drawAnimatedSky(ctx, t, {
      top: '#1E1B4B',
      mid: '#7C2D12',
      bot: '#F59E0B',
      cloudCol: '#FDBA74',
      starCount: 28,
    });
    drawCleanGround(ctx, '#292018', '#110D0A', '#FBBF24');

    const clonePhase = clamp01((u - 0.14) / 0.62);
    const slamPhase = clamp01((u - 0.76) / 0.24);
    const juggledY =
      slamPhase > 0
        ? lerp(190, HD_GROUND_Y, easeInOutQuad(Math.min(1, slamPhase * 2.2)))
        : clonePhase > 0
        ? lerp(HD_GROUND_Y, 190, Math.sin(clonePhase * Math.PI * 0.65))
        : HD_GROUND_Y;

    drawHdEnemy(ctx, enemyX, juggledY, enemy, t, enemySc, {
      hurt: clonePhase > 0.05 || slamPhase > 0.2,
      silhouette: slamPhase > 0.3 && slamPhase < 0.6,
    });

    // Smoke puffs on initial Kage Bunshin summon!
    if (u > 0.08 && u < 0.28) {
      const sp = (u - 0.08) / 0.2;
      for (let i = 0; i < 8; i++) {
        const px = 260 + i * 74;
        const py = HD_GROUND_Y - 35 - (i % 3) * 35;
        ctx.save();
        ctx.globalAlpha = (1 - sp) * 0.75;
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(px, py, 16 + sp * 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 8 clones strike sequentially one-by-one around the airborne enemy!
    if (clonePhase > 0 && slamPhase === 0) {
      const activeIdx = Math.floor(clonePhase * 8);
      for (let c = 0; c < 8; c++) {
        if (c > activeIdx + 1) continue;
        const ang = (c * Math.PI * 2) / 8 + t * 1.4;
        const rad = c === activeIdx ? 58 : 145;
        const cx = enemyX + Math.cos(ang) * rad;
        const cy = juggledY - 40 + Math.sin(ang) * (rad * 0.6);
        ctx.save();
        ctx.globalAlpha = c === activeIdx ? 1 : 0.45;
        drawHdHero(ctx, cx, cy + 40, skin, weapon, t + c, 2.0, {
          aura: c === activeIdx ? aura : null,
          lunge: c === activeIdx ? 0.9 : 0.2,
        });
        ctx.restore();
        if (c === activeIdx) {
          drawShockRing(ctx, enemyX, juggledY - 45, 58, 42, '#FEF08A', 0.9, 4);
        }
      }
    } else if (slamPhase > 0) {
      const dropY = lerp(70, HD_GROUND_Y - 24, easeOutCubic(Math.min(1, slamPhase * 2)));
      drawHdHero(ctx, enemyX - 24, dropY, skin, weapon, t, 2.65, { aura, lunge: 1 });
      if (slamPhase > 0.4) {
        const ep = (slamPhase - 0.4) / 0.6;
        drawShockRing(ctx, enemyX, HD_GROUND_Y - 6, 40 + ep * 280, 14 + ep * 65, '#F59E0B', 1 - ep, 6);
        drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 12, ep, '#FBBF24', '#FFFFFF', 40);
      }
    } else {
      drawHdHero(ctx, heroX, HD_GROUND_Y, skin, weapon, t, 2.45, { aura, shield, eyeSwordMode });
    }
    drawHdBanner(ctx, 'SHADOW CLONE BARRAGE!!', '影分身・連弾', '#FBBF24');
  }

  // ------------------------------------------------------------------
  // 4. BYAKUGAN TWISTER (Glowing Trigrams Dial + Spinning Vortex Dome!)
  // ------------------------------------------------------------------
  else if (kind === 'byakugan_twister') {
    drawAnimatedSky(ctx, t, {
      top: '#020B18',
      mid: '#0C2D48',
      bot: '#164E63',
      auroraA: '#67E8F9',
      auroraB: '#FDE047',
      starCount: 72,
    });
    drawCleanGround(ctx, '#091A2B', '#030810', '#22D3EE');

    const spinP = clamp01((u - 0.16) / 0.68);
    const burstP = clamp01((u - 0.8) / 0.2);

    // Circular glowing Eight Trigrams seal on ground (NOT a grid!)
    ctx.save();
    ctx.translate(heroX + 180, HD_GROUND_Y + 6);
    ctx.scale(1, 0.28);
    ctx.rotate(t * 2.2);
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 290, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 210, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 210, Math.sin(a) * 210);
      ctx.lineTo(Math.cos(a) * 290, Math.sin(a) * 290);
      ctx.stroke();
    }
    ctx.restore();

    drawHdEnemy(ctx, lerp(enemyX, heroX + 275, spinP * 0.45) + burstP * 110, HD_GROUND_Y, enemy, t, enemySc, {
      hurt: spinP > 0.1,
    });

    const domeX = lerp(heroX + 60, heroX + 230, spinP);
    drawHdHero(ctx, domeX, HD_GROUND_Y, skin, weapon, t * 2.2, 2.45, { aura });

    if (spinP > 0) {
      const domeR = lerp(42, 250, easeOutCubic(Math.min(1, spinP * 1.35)));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Swirling chakra vortex dome ribbons
      for (let i = 0; i < 7; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#22D3EE' : '#FEF08A';
        ctx.lineWidth = 5 + (i % 3) * 3;
        ctx.globalAlpha = 0.72 * (1 - burstP * 0.6);
        ctx.beginPath();
        ctx.ellipse(domeX, HD_GROUND_Y - domeR * 0.45, domeR * (0.45 + i * 0.08), domeR * 0.55, t * 8 + i * 0.6, 0, Math.PI * 1.45);
        ctx.stroke();
      }
      const cg = ctx.createRadialGradient(domeX, HD_GROUND_Y - 50, 12, domeX, HD_GROUND_Y - 50, domeR);
      cg.addColorStop(0, 'rgba(255,255,255,0.55)');
      cg.addColorStop(0.5, 'rgba(34,211,238,0.34)');
      cg.addColorStop(1, 'rgba(34,211,238,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(domeX, HD_GROUND_Y - 30, domeR, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (burstP > 0) {
      drawShockRing(ctx, domeX, HD_GROUND_Y - 30, 180 + burstP * 260, 80 + burstP * 140, '#67E8F9', 1 - burstP, 6);
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 40, burstP, '#67E8F9', '#FDE047', 44);
    }
    drawFaceHighlightPanel(ctx, skin, t, '#67E8F9', clamp01(u / 0.25));
    drawHdBanner(ctx, 'BYAKUGAN TWISTER: KAITEN!!', '白眼・八卦掌回天', '#67E8F9');
  }

  // ------------------------------------------------------------------
  // 5. COMPASS DEMON FIST (Blood Moon + Snowflake Compass + Flurry!)
  // ------------------------------------------------------------------
  else if (kind === 'compass_demon_fist') {
    drawAnimatedSky(ctx, t, {
      top: '#16020A',
      mid: '#4C0519',
      bot: '#1E1B4B',
      auroraA: '#F43F5E',
      auroraB: '#38BDF8',
      cloudCol: '#881337',
      starCount: 40,
      moon: { x: 480, y: 120, r: 78, col: '#F43F5E', halo: 'rgba(244,63,94,0.35)' },
    });
    drawCleanGround(ctx, '#180614', '#080207', '#F43F5E');

    // Spinning geometric Snowflake Compass ring beneath Rider
    ctx.save();
    ctx.translate(heroX, HD_GROUND_Y + 6);
    ctx.scale(1, 0.3);
    ctx.rotate(t * 1.8);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 185, Math.sin(a) * 185);
      ctx.stroke();
    }
    ctx.strokeStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const rushP = clamp01((u - 0.18) / 0.62);
    const finP = clamp01((u - 0.8) / 0.2);

    drawHdHero(ctx, lerp(heroX, enemyX - 110, clamp01(rushP * 2.5)), HD_GROUND_Y, skin, weapon, t * 2, 2.5, {
      aura,
      lunge: rushP > 0 ? 1 : 0,
    });
    drawHdEnemy(ctx, enemyX + finP * 48, HD_GROUND_Y, enemy, t, enemySc, {
      hurt: rushP > 0.12,
      silhouette: finP > 0.1 && finP < 0.5,
    });

    if (rushP > 0 && finP === 0) {
      // Rapid omni-directional shockwave fist rings!
      for (let f = 0; f < 9; f++) {
        const ang = f * 0.72 + t * 14;
        const rad = ((t * 520 + f * 48) % 140);
        const fx = enemyX - 60 + Math.cos(ang) * rad;
        const fy = HD_GROUND_Y - 52 + Math.sin(ang) * (rad * 0.65);
        drawShockRing(ctx, fx, fy, 18, 28, f % 2 === 0 ? '#38BDF8' : '#F43F5E', 0.88, 3.5);
      }
    }
    if (finP > 0) {
      drawShockRing(ctx, enemyX, HD_GROUND_Y - 45, 45 + finP * 290, 26 + finP * 140, '#38BDF8', 1 - finP, 6);
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 48, finP, '#F43F5E', '#38BDF8', 48);
    }
    drawHdBanner(ctx, 'DESTRUCTIVE DEATH: AIR TYPE!!', '破壊殺・羅針乱式', '#FB7185');
  }

  // ------------------------------------------------------------------
  // 6. SPIRIT BOMB GALAXY (Aurora Streams + Colossal Energy Sphere!)
  // ------------------------------------------------------------------
  else if (kind === 'spirit_bomb_galaxy') {
    drawAnimatedSky(ctx, t, {
      top: '#020617',
      mid: '#0C2D57',
      bot: '#091B3A',
      auroraA: '#38BDF8',
      auroraB: '#A78BFA',
      cloudCol: '#1E3A8A',
      starCount: 95,
    });
    drawCleanGround(ctx, '#091326', '#03060E', '#38BDF8');

    const gatherP = clamp01(u / 0.56);
    const dropP = clamp01((u - 0.56) / 0.28);
    const boomP = clamp01((u - 0.82) / 0.18);

    drawHdHero(ctx, heroX, HD_GROUND_Y, skin, weapon, t, 2.45, { aura });
    if (boomP < 0.7) {
      drawHdEnemy(ctx, enemyX, HD_GROUND_Y + dropP * 8, enemy, t, enemySc, {
        hurt: dropP > 0.45 || boomP > 0,
      });
    }

    const bx = lerp(heroX + 10, enemyX, dropP);
    const by = lerp(115, HD_GROUND_Y - 48, easeInOutQuad(dropP));
    const br = lerp(18, 128, easeOutCubic(gatherP)) * (boomP > 0 ? 1 + boomP * 1.9 : 1);

    // Energy streams pouring upward from the starry sky into the Spirit Bomb
    if (gatherP > 0 && dropP < 0.3) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) {
        const sp = (t * 1.8 + i * 0.19) % 1;
        const sx = (i * 87) % HD_CW;
        const sy = HD_GROUND_Y - 10;
        const px = lerp(sx, bx, sp);
        const py = lerp(sy, by, sp);
        ctx.fillStyle = i % 2 === 0 ? '#7DD3FC' : '#FDE047';
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Colossal glowing celestial orb
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const sg = ctx.createRadialGradient(bx, by, br * 0.15, bx, by, br * 1.35);
    sg.addColorStop(0, '#FFFFFF');
    sg.addColorStop(0.45, '#38BDF8');
    sg.addColorStop(0.75, '#1D4ED8');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = boomP > 0 ? 1 - boomP : 0.96;
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(bx, by, br * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (boomP > 0) {
      drawShockRing(ctx, enemyX, HD_GROUND_Y - 20, 90 + boomP * 380, 35 + boomP * 120, '#7DD3FC', 1 - boomP, 7);
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 35, boomP, '#38BDF8', '#FFFFFF', 50);
    }
    drawHdBanner(ctx, 'GALAXY GENKIDAMA!!', '銀河元気玉', '#7DD3FC');
  }

  // ------------------------------------------------------------------
  // 7. KING CRIMSON ERASE (Floating Clock Shatter + Behind-Back Strike!)
  // ------------------------------------------------------------------
  else if (kind === 'king_crimson_erase') {
    const eraseActive = u > 0.28 && u < 0.65;
    drawAnimatedSky(ctx, t, {
      top: eraseActive ? '#2A0208' : '#120312',
      mid: eraseActive ? '#7F1D1D' : '#3B0764',
      bot: '#09020F',
      auroraA: '#EF4444',
      auroraB: '#A855F7',
      starCount: eraseActive ? 90 : 40,
    });
    drawCleanGround(ctx, '#180416', '#050106', '#EF4444');

    // Drifting floating time-gears & clock face in the sky
    ctx.save();
    ctx.globalAlpha = eraseActive ? 0.55 : 0.22;
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(480, 145, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(480, 145);
    ctx.lineTo(480 + Math.cos(t * 9) * 56, 145 + Math.sin(t * 9) * 56);
    ctx.stroke();
    ctx.restore();

    const finP = clamp01((u - 0.64) / 0.36);
    const hx = u < 0.35 ? heroX : lerp(enemyX + 120, enemyX + 95, finP);
    drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, {
      hurt: finP > 0.1,
      silhouette: finP > 0.15 && finP < 0.45,
    });

    if (!eraseActive || Math.floor(t * 14) % 2 === 0) {
      drawHdHero(ctx, hx, HD_GROUND_Y, skin, weapon, t, 2.5, {
        aura,
        lunge: finP > 0 ? 1 : 0,
      });
    }

    if (finP > 0.08) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = Math.max(3, 24 * (1 - finP));
      ctx.beginPath();
      ctx.moveTo(enemyX - 165, HD_GROUND_Y - 120);
      ctx.lineTo(enemyX + 165, HD_GROUND_Y + 12);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, 8 * (1 - finP));
      ctx.stroke();
      ctx.restore();
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 45, finP, '#EF4444', '#C084FC', 42);
    }
    drawFaceHighlightPanel(ctx, skin, t, '#EF4444', clamp01(u / 0.25));
    drawHdBanner(ctx, 'TIME ERASE FATAL STRIKE!!', '時間消去・紅蓮貫手', '#FB7185');
  }

  // ------------------------------------------------------------------
  // 8. GUM-GUM BAJRANG STORM FIST (Colossal Sky-Cloud Haki Fist!)
  // ------------------------------------------------------------------
  else if (kind === 'gum_gum_bajrang') {
    drawAnimatedSky(ctx, t, {
      top: '#09090B',
      mid: '#2E1065',
      bot: '#4C1D95',
      auroraA: '#FACC15',
      auroraB: '#EF4444',
      cloudCol: '#6B21A8',
      starCount: 38,
      moon: { x: 480, y: 120, r: 90, col: '#FEF9C3', halo: 'rgba(254,240,138,0.28)' },
    });
    drawCleanGround(ctx, '#160B29', '#05020C', '#FACC15');

    const dropP = clamp01((u - 0.34) / 0.38);
    const hitP = clamp01((u - 0.7) / 0.3);

    drawHdHero(ctx, heroX, HD_GROUND_Y - 40 * Math.sin(u * Math.PI), skin, weapon, t, 2.5, { aura });
    drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, { hurt: hitP > 0.05 });

    // Colossal Haki fist descending out of storm clouds above enemy!
    const fy = lerp(-190, HD_GROUND_Y - 82, easeOutCubic(dropP));
    const fx = enemyX - 10;
    ctx.save();
    // Black-crimson Haki arm & giant clenched fist
    ctx.fillStyle = '#18181B';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 4;
    ctx.fillRect(fx - 72, fy - 240, 144, 180);
    ctx.strokeRect(fx - 72, fy - 240, 144, 180);

    ctx.beginPath();
    ctx.roundRect(fx - 105, fy - 76, 210, 118, 28);
    ctx.fill();
    ctx.stroke();

    // Knuckle flame bands
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    for (let k = -68; k <= 68; k += 44) {
      ctx.beginPath();
      ctx.arc(fx + k, fy + 26, 18, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();

    if (hitP > 0) {
      drawShockRing(ctx, fx, HD_GROUND_Y - 12, 85 + hitP * 340, 22 + hitP * 90, '#FACC15', 1 - hitP, 7);
      drawParticleDebris(ctx, fx, HD_GROUND_Y - 24, hitP, '#EF4444', '#FDE047', 48);
    }
    drawHdBanner(ctx, 'BAJRANG HAKI COLOSSUS!!', '猿神銃・覇王巨拳', '#FACC15');
  }

  // ------------------------------------------------------------------
  // 9. ORBITAL ICBM SWARM (Twilight Missile Arcs + Satellite Laser!)
  // ------------------------------------------------------------------
  else if (kind === 'orbital_icbm_swarm') {
    drawAnimatedSky(ctx, t, {
      top: '#020617',
      mid: '#1E293B',
      bot: '#9A3412',
      cloudCol: '#475569',
      starCount: 70,
    });
    drawCleanGround(ctx, '#18181B', '#09090B', '#FB923C');

    drawHdHero(ctx, heroX, HD_GROUND_Y, skin, weapon, t, 2.45, { aura, shield, eyeSwordMode });
    drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, { hurt: u > 0.35 });

    // Lock-on targeting HUD ring around enemy
    if (u < 0.72) {
      ctx.save();
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(enemyX, HD_GROUND_Y - 48, 66 + Math.sin(t * 14) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 24 arcing smoke-trail micro missiles converging on enemy
    for (let m = 0; m < 24; m++) {
      const mp = clamp01((u - 0.14 - (m % 8) * 0.045) / 0.38);
      if (mp <= 0 || mp >= 1) continue;
      const sx = heroX + 20 + (m % 3) * 18;
      const sy = HD_GROUND_Y - 78 - (m % 4) * 12;
      const arcH = -160 - (m % 5) * 45;
      const mx = lerp(sx, enemyX, mp);
      const my = lerp(sy, HD_GROUND_Y - 46, mp) + Math.sin(mp * Math.PI) * arcH;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx - 18, my + 8);
      ctx.lineTo(mx, my);
      ctx.stroke();
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Orbital Satellite Laser Pillar climax
    if (u > 0.65) {
      const lp = (u - 0.65) / 0.35;
      const w = Math.sin(lp * Math.PI) * 95 + 16;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(enemyX - w / 2, 0, w, HD_GROUND_Y);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(enemyX - w * 0.22, 0, w * 0.44, HD_GROUND_Y);
      ctx.restore();
      drawShockRing(ctx, enemyX, HD_GROUND_Y, 60 + lp * 280, 18 + lp * 70, '#38BDF8', 1 - lp, 6);
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 35, lp, '#FB923C', '#38BDF8', 46);
    }
    drawHdBanner(ctx, 'ORBITAL ICBM & ION CANNON!!', '軌道飽和爆撃', '#38BDF8');
  }

  // ------------------------------------------------------------------
  // 10. SHADOW MONARCH ARISE (Violet Aurora + Rising Shadow Army!)
  // ------------------------------------------------------------------
  else if (kind === 'shadow_monarch_arise') {
    drawAnimatedSky(ctx, t, {
      top: '#03010A',
      mid: '#1E1B4B',
      bot: '#3B0764',
      auroraA: '#8B5CF6',
      auroraB: '#38BDF8',
      starCount: 75,
    });
    drawCleanGround(ctx, '#09031A', '#020105', '#A855F7');

    const ariseP = clamp01((u - 0.2) / 0.65);
    drawHdHero(ctx, heroX, HD_GROUND_Y, skin, weapon, t, 2.5, { aura });
    drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, { hurt: u > 0.48 });

    // Glowing violet shadow portal on ground spawning spectral shadow knights & wyvern
    if (ariseP > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(139, 92, 246, 0.35)';
      ctx.beginPath();
      ctx.ellipse(heroX + 180, HD_GROUND_Y, 220 * easeOutCubic(ariseP), 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let k = 0; k < 5; k++) {
        const kp = clamp01((ariseP - k * 0.1) / 0.6);
        if (kp <= 0) continue;
        const kx = lerp(heroX + 80 + k * 55, enemyX - 25, kp);
        const ky = HD_GROUND_Y - Math.sin(kp * Math.PI) * (50 + k * 14);
        ctx.save();
        ctx.fillStyle = '#09090B';
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(kx - 14, ky);
        ctx.lineTo(kx - 6, ky - 62);
        ctx.lineTo(kx + 8, ky - 68);
        ctx.lineTo(kx + 18, ky - 42);
        ctx.lineTo(kx + 14, ky);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Glowing blue-violet knight eyes
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(kx + 2, ky - 56, 7, 3);
        ctx.restore();
      }
      // Giant Shadow Dragon soaring over top!
      if (ariseP > 0.35) {
        const dp = (ariseP - 0.35) / 0.65;
        drawFlyingDragon(
          ctx,
          lerp(heroX + 60, enemyX + 140, dp),
          lerp(130, HD_GROUND_Y - 58, dp),
          0.22,
          1.75,
          '#1E1B4B',
          '#A855F7',
          '#38BDF8',
          t
        );
      }
    }
    if (u > 0.72) {
      const ep = (u - 0.72) / 0.28;
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 45, ep, '#A855F7', '#38BDF8', 48);
    }
    drawFaceHighlightPanel(ctx, skin, t, '#A855F7', clamp01(u / 0.25));
    drawHdBanner(ctx, 'ARISE · SHADOW MONARCH!!', '起きろ・影の君主', '#C084FC');
  }

  // ------------------------------------------------------------------
  // 11. ATOMIC PURPLE FLARE (Magic Rings + Colossal Cerulean-Violet Dome!)
  // ------------------------------------------------------------------
  else if (kind === 'atomic_purple_flare') {
    drawAnimatedSky(ctx, t, {
      top: '#020412',
      mid: '#1E1B4B',
      bot: '#31105E',
      auroraA: '#818CF8',
      auroraB: '#22D3EE',
      starCount: 82,
    });
    drawCleanGround(ctx, '#0B0824', '#020208', '#818CF8');

    const chargeP = clamp01(u / 0.5);
    const boomP = clamp01((u - 0.5) / 0.5);

    drawHdHero(ctx, heroX + 80, HD_GROUND_Y, skin, weapon, t, 2.5, { aura });
    if (boomP < 0.7) drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, { hurt: boomP > 0.05 });

    // Expanding geometric concentric mana rings across the night sky
    if (chargeP > 0) {
      for (let r = 0; r < 4; r++) {
        const rp = (chargeP * 1.4 + r * 0.25) % 1;
        drawShockRing(ctx, heroX + 80, HD_GROUND_Y - 45, rp * 480, rp * 220, r % 2 === 0 ? '#818CF8' : '#22D3EE', 1 - rp, 3);
      }
    }

    if (boomP > 0) {
      const r = easeOutCubic(Math.min(1, boomP * 1.25)) * 780;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ag = ctx.createRadialGradient(heroX + 80, HD_GROUND_Y - 40, r * 0.08, heroX + 80, HD_GROUND_Y - 40, r);
      ag.addColorStop(0, '#FFFFFF');
      ag.addColorStop(0.35, '#22D3EE');
      ag.addColorStop(0.68, '#6366F1');
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, boomP - 0.65) / 0.35);
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(heroX + 80, HD_GROUND_Y - 40, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawFaceHighlightPanel(ctx, skin, t, '#818CF8', clamp01(u / 0.28));
    drawHdBanner(ctx, 'I AM ATOMIC · NIGHTFALL!!', '紫紺原子崩壊', '#818CF8');
  }

  // ------------------------------------------------------------------
  // 12. CELESTIAL METEOR SWORD (Meteor Shower Sky + Giant Star-Sword!)
  // ------------------------------------------------------------------
  else if (kind === 'celestial_meteor_sword') {
    drawAnimatedSky(ctx, t, {
      top: '#04031A',
      mid: '#1E1B4B',
      bot: '#3730A3',
      auroraA: '#FACC15',
      auroraB: '#60A5FA',
      starCount: 95,
    });
    drawCleanGround(ctx, '#0F0E2E', '#040412', '#FACC15');

    // Animated shooting star shower across background sky
    for (let s = 0; s < 14; s++) {
      const sp = (t * 0.85 + s * 0.17) % 1;
      const sx = lerp(-60 + s * 75, 190 + s * 75, sp);
      const sy = lerp(-20, HD_GROUND_Y - 20, sp);
      ctx.strokeStyle = s % 2 === 0 ? '#FEF08A' : '#93C5FD';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 24, sy - 24);
      ctx.lineTo(sx, sy);
      ctx.stroke();
    }

    const dropP = clamp01((u - 0.22) / 0.45);
    const hitP = clamp01((u - 0.65) / 0.35);

    drawHdHero(ctx, heroX, HD_GROUND_Y, skin, weapon, t, 2.45, { aura });
    drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, { hurt: hitP > 0.05 });

    // Colossal glowing Celestial Star-Sword cleaving straight down onto enemy!
    const sy = lerp(-340, HD_GROUND_Y - 20, easeOutCubic(dropP));
    ctx.save();
    ctx.translate(enemyX, sy);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(-48, -320);
    ctx.lineTo(48, -320);
    ctx.lineTo(36, -60);
    ctx.lineTo(0, 14);
    ctx.lineTo(-36, -60);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-18, -310);
    ctx.lineTo(18, -310);
    ctx.lineTo(14, -55);
    ctx.lineTo(0, 6);
    ctx.lineTo(-14, -55);
    ctx.closePath();
    ctx.fill();
    // Crossguard
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-95, -340, 190, 26);
    ctx.restore();

    if (hitP > 0) {
      drawShockRing(ctx, enemyX, HD_GROUND_Y, 60 + hitP * 320, 24 + hitP * 90, '#FACC15', 1 - hitP, 6);
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 28, hitP, '#FACC15', '#38BDF8', 46);
    }
    drawHdBanner(ctx, 'CELESTIAL STARBLADE!!', '天星聖剣墜落', '#FDE047');
  }

  // ------------------------------------------------------------------
  // 13. CHAIN JUDGEMENT GATE (Sunset Storm Clouds + Golden Chains & Lances!)
  // ------------------------------------------------------------------
  else if (kind === 'chain_judgement_gate') {
    drawAnimatedSky(ctx, t, {
      top: '#241403',
      mid: '#78350F',
      bot: '#B45309',
      auroraA: '#FDE047',
      auroraB: '#F97316',
      cloudCol: '#F59E0B',
      starCount: 34,
    });
    drawCleanGround(ctx, '#241505', '#0D0702', '#FACC15');

    drawHdHero(ctx, heroX, HD_GROUND_Y, skin, weapon, t, 2.45, { aura, shield, eyeSwordMode });
    drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, { hurt: u > 0.42 });

    // Golden portal rings floating behind Rider shooting golden chains & lances
    for (let g = 0; g < 6; g++) {
      const gx = 120 + (g % 3) * 58;
      const gy = 135 + Math.floor(g / 3) * 95;
      drawShockRing(ctx, gx, gy, 18, 34, '#FDE047', 0.85, 3);
      if (u > 0.18 + g * 0.05) {
        const lp = clamp01((u - 0.18 - g * 0.05) / 0.35);
        const lx = lerp(gx, enemyX + 40, lp);
        const ly = lerp(gy, HD_GROUND_Y - 48 + (g % 3 - 1) * 18, lp);
        ctx.save();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(lx, ly);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(lx, ly, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (u > 0.7) {
      const ep = (u - 0.7) / 0.3;
      drawShockRing(ctx, enemyX, HD_GROUND_Y - 40, 50 + ep * 240, 25 + ep * 95, '#FACC15', 1 - ep, 5);
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 45, ep, '#FDE047', '#FFFFFF', 44);
    }
    drawHdBanner(ctx, 'GATE OF GOLDEN JUDGEMENT!!', '王之財宝・黄金鎖槍', '#FDE047');
  }

  // ------------------------------------------------------------------
  // 14. SONIC BOOM OVERDRIVE (Supersonic Speedster Trails + Mach 10 Boom!)
  // ------------------------------------------------------------------
  else if (kind === 'sonic_boom_overdrive') {
    drawAnimatedSky(ctx, t, {
      top: '#0C1445',
      mid: '#1D4ED8',
      bot: '#F59E0B',
      auroraA: '#FACC15',
      auroraB: '#38BDF8',
      cloudCol: '#BAE6FD',
      starCount: 30,
    });
    drawCleanGround(ctx, '#1E293B', '#090D16', '#38BDF8');

    const spinP = clamp01((u - 0.14) / 0.64);
    const boomP = clamp01((u - 0.78) / 0.22);

    drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, { hurt: spinP > 0.2 || boomP > 0 });

    if (spinP > 0 && boomP === 0) {
      // Glowing elliptical speed-trails whipping around the enemy faster and faster!
      const speedRot = t * (8 + spinP * 22);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#FACC15' : '#38BDF8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(enemyX, HD_GROUND_Y - 48, 220 - spinP * 110, 62 - spinP * 22, (i * 0.25) - 0.1, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      const rx = enemyX + Math.cos(speedRot) * (220 - spinP * 110);
      const ry = HD_GROUND_Y - 48 + Math.sin(speedRot) * (62 - spinP * 22);
      drawHdHero(ctx, rx, ry + 45, skin, weapon, t * 3, 2.25, { aura, lunge: 1 });
    } else {
      drawHdHero(ctx, boomP > 0 ? enemyX - 110 : heroX, HD_GROUND_Y, skin, weapon, t, 2.5, { aura, lunge: boomP > 0 ? 1 : 0 });
    }

    if (boomP > 0) {
      // Supersonic double conical Mach boom shockwave!
      drawShockRing(ctx, enemyX, HD_GROUND_Y - 48, 40 + boomP * 360, 22 + boomP * 180, '#FFFFFF', 1 - boomP, 7);
      drawShockRing(ctx, enemyX, HD_GROUND_Y - 48, 20 + boomP * 290, 12 + boomP * 140, '#FACC15', 1 - boomP, 5);
      drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 48, boomP, '#FACC15', '#38BDF8', 46);
    }
    drawHdBanner(ctx, 'MACH-10 SONIC OVERDRIVE!!', '音速突破・閃電激突', '#FACC15');
  }

  // ------------------------------------------------------------------
  // 15. CRIMSON FLARE ECLIPSE (Bleeding Eclipse Eye Sky + Phoenix Blade Storm!)
  // ------------------------------------------------------------------
  else {
    drawAnimatedSky(ctx, t, {
      top: '#0D0104',
      mid: '#450A0A',
      bot: '#7F1D1D',
      auroraA: '#EF4444',
      auroraB: '#F97316',
      cloudCol: '#991B1B',
      starCount: 36,
    });
    drawCleanGround(ctx, '#1A0406', '#050102', '#EF4444');

    // Pulsing giant Crimson Eclipse Eye in sky
    const pulse = 1 + Math.sin(t * 7) * 0.06;
    ctx.save();
    const eg = ctx.createRadialGradient(480, 118, 28, 480, 118, 125 * pulse);
    eg.addColorStop(0, '#000000');
    eg.addColorStop(0.55, '#DC2626');
    eg.addColorStop(0.85, '#FB923C');
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(480, 118, 125 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.arc(480, 118, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawHdHero(ctx, heroX, HD_GROUND_Y, skin, weapon, t, 2.5, { aura, shield, eyeSwordMode });
    drawHdEnemy(ctx, enemyX, HD_GROUND_Y, enemy, t, enemySc, { hurt: u > 0.35 });

    // Swirling crimson feather-blades storm across screen into enemy!
    if (u > 0.16) {
      const sp = (u - 0.16) / 0.84;
      for (let b = 0; b < 22; b++) {
        const bp = (sp * 1.6 + b * 0.09) % 1;
        const bx = lerp(heroX + 35, enemyX + 45, bp);
        const by = HD_GROUND_Y - 56 + Math.sin(t * 14 + b * 1.1) * 75;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(Math.sin(t * 9 + b) * 0.4);
        ctx.fillStyle = b % 2 === 0 ? '#EF4444' : '#FACC15';
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(0, -6);
        ctx.lineTo(22, 0);
        ctx.lineTo(0, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (u > 0.72) {
        const ep = (u - 0.72) / 0.28;
        drawShockRing(ctx, enemyX, HD_GROUND_Y - 45, 50 + ep * 280, 28 + ep * 120, '#F97316', 1 - ep, 6);
        drawParticleDebris(ctx, enemyX, HD_GROUND_Y - 48, ep, '#EF4444', '#FDE047', 48);
      }
    }
    drawFaceHighlightPanel(ctx, skin, t, '#EF4444', clamp01(u / 0.25));
    drawHdBanner(ctx, 'CRIMSON ECLIPSE PHANTOM!!', '紅蓮蝕・鳳凰剣嵐', '#FCA5A5');
  }

  // Smooth fade-out at tail end
  if (u > 0.94) {
    ctx.fillStyle = `rgba(0,0,0,${(u - 0.94) / 0.06})`;
    ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  }
  ctx.restore();
}
