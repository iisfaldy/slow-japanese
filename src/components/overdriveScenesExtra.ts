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
import {
  drawMonsterSprite,
  drawPetSprite,
  drawRiderSprite,
} from '../utils/riderSprites';
import { drawRiggedRider } from '../utils/riderRig';

export const EXTRA_CW = 384;
export const EXTRA_CH = 216;
export const EXTRA_GROUND_Y = 160;

export interface OverdriveRenderCtx {
  ctx: CanvasRenderingContext2D;
  kind: UltimateKind;
  u: number; // 0..1 across Acts 2–4 (3 seconds)
  t: number; // 1..4 seconds
  skin: RiderSkin;
  weapon: RiderWeapon;
  shield: RiderShield | null;
  pet: RiderPet | null;
  aura: RiderAura;
  skill: RiderSkill;
  enemy: MonsterSpecies;
  eyeSwordMode: 0 | 1 | 2;
  debris: { ang: number; spd: number; sz: number; col: string }[];
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}
function easeInQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c;
}
function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function drawGround(ctx: CanvasRenderingContext2D, lineColor: string, scroll: number, tint = '#0D0B10') {
  ctx.fillStyle = tint;
  ctx.fillRect(-10, EXTRA_GROUND_Y, EXTRA_CW + 20, EXTRA_CH - EXTRA_GROUND_Y + 20);
  ctx.fillStyle = lineColor;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(-10, EXTRA_GROUND_Y, EXTRA_CW + 20, 2);
  for (let i = 0; i < 16; i++) {
    const gx = (((i * 34 - scroll) % (EXTRA_CW + 34)) + (EXTRA_CW + 34)) % (EXTRA_CW + 34) - 16;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(Math.round(gx), EXTRA_GROUND_Y + 6 + (i % 3) * 6, 18, 2);
  }
  ctx.globalAlpha = 1;
}

function drawStreaks(
  ctx: CanvasRenderingContext2D,
  t: number,
  colorMain: string,
  colorBright: string,
  speed: number,
  density: number
) {
  for (let i = 0; i < density; i++) {
    const seed = i * 73.17;
    const y = Math.floor(((seed * 19.3) % (EXTRA_CH - 36)) + 18);
    const len = 36 + ((seed * 11) % 130);
    const thick = i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
    const spd = speed * (0.7 + ((seed * 3.7) % 10) * 0.08);
    const x =
      Math.floor((((seed * 41 - t * spd) % (EXTRA_CW + len)) + (EXTRA_CW + len)) % (EXTRA_CW + len)) - len;
    ctx.globalAlpha = i % 6 === 0 ? 0.85 : i % 2 === 0 ? 0.48 : 0.24;
    ctx.fillStyle = i % 6 === 0 ? '#FFFFFF' : i % 3 === 0 ? colorBright : colorMain;
    ctx.fillRect(x, y, len, thick);
  }
  ctx.globalAlpha = 1;
}

function drawRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
  width = 2,
  rot = 0
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.ellipse(Math.round(cx), Math.round(cy), Math.max(1, rx), Math.max(1, ry), rot, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  seed: number,
  segments = 6,
  spread = 12,
  width = 2
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(Math.round(x1), Math.round(y1));
  for (let i = 1; i < segments; i++) {
    const f = i / segments;
    const jx = Math.sin(seed * 17.3 + i * 9.1) * spread;
    const jy = Math.cos(seed * 23.7 + i * 6.4) * spread * 0.65;
    ctx.lineTo(Math.round(lerp(x1, x2, f) + jx), Math.round(lerp(y1, y2, f) + jy));
  }
  ctx.lineTo(Math.round(x2), Math.round(y2));
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1, width * 0.45);
  ctx.stroke();
  ctx.restore();
}

function drawDebris(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  p: number,
  debris: { ang: number; spd: number; sz: number; col: string }[]
) {
  for (const d of debris) {
    const dist = d.spd * p;
    ctx.globalAlpha = Math.max(0, 1 - p * 1.05);
    ctx.fillStyle = d.col;
    ctx.fillRect(Math.round(cx + Math.cos(d.ang) * dist), Math.round(cy + Math.sin(d.ang) * dist * 0.78), d.sz, d.sz);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx: CanvasRenderingContext2D, text: string, color = '#FFFFFF') {
  ctx.save();
  ctx.fillStyle = '#000000';
  ctx.globalAlpha = 0.7;
  ctx.font = 'bold 13px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, EXTRA_CW / 2 + 1, 39);
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.fillText(text, EXTRA_CW / 2, 38);
  ctx.restore();
}

/**
 * Draws a monster visibly chopped into separated drifting pixel slices
 * with glowing energy seams along every cut line.
 */
export function drawChoppedMonster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  enemy: MonsterSpecies,
  t: number,
  opts: { scale?: number; hurt?: boolean; silhouette?: boolean },
  slices: number,
  progress: number,
  seamColor = '#FFFFFF'
) {
  const p = Math.max(0, Math.min(1, progress));
  const halfH = Math.round(44 * (opts.scale ?? 1));
  const topY = y - halfH;
  const bandH = (halfH * 2) / slices;
  const halfW = Math.round(64 * (opts.scale ?? 1));

  for (let i = 0; i < slices; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const spreadX = dir * p * (16 + (i % 3) * 7);
    const spreadY = (i - (slices - 1) / 2) * p * 7.5;
    const clipY = Math.round(topY + i * bandH);
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.round(x - halfW - 36), clipY, halfW * 2 + 72, Math.ceil(bandH + 1));
    ctx.clip();
    ctx.globalAlpha = Math.max(0.18, 1 - p * 0.45);
    drawMonsterSprite(ctx, x + spreadX, y + spreadY, enemy, t, opts);
    ctx.restore();

    if (i > 0 && p > 0.04) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p * 0.85);
      ctx.fillStyle = seamColor;
      ctx.fillRect(Math.round(x - halfW * 0.85 + spreadX * 0.3), clipY - 1, Math.round(halfW * 1.7), 2);
      ctx.restore();
    }
  }
}

// ------------------------------------------------------------------
// Preloaded crisp pixel sprites sliced from attached Blue-Eyes sheet
// /assets/aistudio/image_b12e643d.png (1280x329 RGBA transparent PNG)
//   Sprite 0: 1-headed Blue-Eyes White Dragon   (sx=15,  sy=103, sw=251, sh=216)
//   Sprite 3: 3-headed Blue-Eyes Ultimate Dragon (sx=972, sy=21,  sw=294, sh=295)
// ------------------------------------------------------------------
const BLUE_EYES_SHEET_SRC = '/assets/aistudio/image_b12e643d.png';
const BEWD_CROP = { sx: 15, sy: 103, sw: 251, sh: 216 };
const BEUD_CROP = { sx: 972, sy: 21, sw: 294, sh: 295 };

let dragonSheetState: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
let bewdSpriteCanvas: HTMLCanvasElement | null = null;
let beudSpriteCanvas: HTMLCanvasElement | null = null;

function ensureDragonSprites() {
  if (dragonSheetState !== 'idle' || typeof Image === 'undefined' || typeof document === 'undefined') {
    return;
  }
  dragonSheetState = 'loading';
  const img = new Image();
  img.onload = () => {
    try {
      // Slice & strip thick yellow halo border from 1-headed Blue-Eyes White Dragon
      // so only its crisp dark-navy pixel outline & silver-white body remain.
      const c0 = document.createElement('canvas');
      c0.width = BEWD_CROP.sw;
      c0.height = BEWD_CROP.sh;
      const g0 = c0.getContext('2d');
      if (g0) {
        g0.imageSmoothingEnabled = false;
        g0.drawImage(
          img,
          BEWD_CROP.sx,
          BEWD_CROP.sy,
          BEWD_CROP.sw,
          BEWD_CROP.sh,
          0,
          0,
          BEWD_CROP.sw,
          BEWD_CROP.sh
        );
        const im = g0.getImageData(0, 0, c0.width, c0.height);
        const d = im.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const a = d[i + 3];
          if (a < 20) continue;
          // Remove bright yellow outer glow halo while preserving white/blue scales & crimson mouth
          if (r > 165 && g > 155 && b < 130 && r - b > 48 && g - b > 40) {
            d[i + 3] = 0;
          }
        }
        g0.putImageData(im, 0, 0);
        bewdSpriteCanvas = c0;
      }

      // Slice clean dark-navy-outlined 3-headed Blue-Eyes Ultimate Dragon
      const c3 = document.createElement('canvas');
      c3.width = BEUD_CROP.sw;
      c3.height = BEUD_CROP.sh;
      const g3 = c3.getContext('2d');
      if (g3) {
        g3.imageSmoothingEnabled = false;
        g3.drawImage(
          img,
          BEUD_CROP.sx,
          BEUD_CROP.sy,
          BEUD_CROP.sw,
          BEUD_CROP.sh,
          0,
          0,
          BEUD_CROP.sw,
          BEUD_CROP.sh
        );
        beudSpriteCanvas = c3;
      }

      dragonSheetState = 'ready';
    } catch {
      dragonSheetState = 'error';
    }
  };
  img.onerror = () => {
    dragonSheetState = 'error';
  };
  img.src = BLUE_EYES_SHEET_SRC;
}

// Kick off preload immediately so cutscenes render crisp sprites on frame 1
ensureDragonSprites();

function drawSummonAuraGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  innerColor: string,
  outerColor: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.scale(1, ry / Math.max(1, rx));
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.55, outerColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDragonOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const r = Math.max(2, radius);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(rx, ry, 1, rx, ry, r * 2.1);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.32, '#E0F2FE');
  g.addColorStop(0.62, 'rgba(56,189,248,0.85)');
  g.addColorStop(1, 'rgba(14,165,233,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(rx, ry, r * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(rx, ry, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  // Mini spinning orbital ring
  drawRing(ctx, rx, ry, r * 1.25, r * 0.45, '#FFFFFF', 0.8, 1.5, t * 14);
  ctx.restore();
}

function drawDragonBurstBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  seed: number,
  t: number
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  // Outer sapphire halo
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.72)';
  ctx.lineWidth = width * 1.9;
  ctx.beginPath();
  ctx.moveTo(Math.round(x1), Math.round(y1));
  ctx.lineTo(Math.round(x2), Math.round(y2));
  ctx.stroke();
  // Electric cyan body
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = width * 1.25;
  ctx.stroke();
  // Ice-white mid
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = width * 0.78;
  ctx.stroke();
  // Blinding core
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(2, width * 0.42);
  ctx.stroke();
  ctx.restore();

  // Crackling lightning spirals wrapping the beam
  drawBolt(ctx, x1, y1 - width * 0.35, x2, y2 + Math.sin(t * 24 + seed) * width * 0.45, '#7DD3FC', seed + Math.floor(t * 28), 7, Math.max(4, width * 0.55), 1.6);
  drawBolt(ctx, x1, y1 + width * 0.35, x2, y2 - Math.cos(t * 20 + seed) * width * 0.45, '#FFFFFF', seed + 11 + Math.floor(t * 24), 6, Math.max(3, width * 0.4), 1.2);
}

// High-detail procedural fallback (curved blade horns, armored S-neck, crimson jaw, sapphire eyes)
function drawWhiteDragonHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  jawOpen: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);
  // Swept-back blade crests & dark-navy outlines
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(-34, -26);
  ctx.lineTo(-20, -4);
  ctx.lineTo(-30, -2);
  ctx.lineTo(-10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(-10, -9);
  ctx.lineTo(-30, -22);
  ctx.lineTo(-16, -5);
  ctx.lineTo(-24, -3);
  ctx.lineTo(-8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-24, -18);
  ctx.lineTo(-10, -6);
  ctx.closePath();
  ctx.fill();

  // Upper snout & armored brow
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.lineTo(14, -12);
  ctx.lineTo(34, -2);
  ctx.lineTo(28, 6);
  ctx.lineTo(-10, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(12, -10);
  ctx.lineTo(31, -2);
  ctx.lineTo(26, 4);
  ctx.lineTo(-8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-6, -8, 26, 4);

  // Inner crimson mouth & hinged lower jaw
  const jDrop = Math.round(jawOpen * 10);
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(-2, 3, 24, 5 + jDrop);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, 4, 20, 3 + Math.max(0, jDrop - 2));
  }
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-6, 4 + jDrop, 32, 8);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-4, 5 + jDrop, 28, 5);
  // Sharp fangs
  ctx.fillStyle = '#FFFFFF';
  for (const fx of [6, 12, 18, 24]) {
    ctx.fillRect(fx, 2, 2, 4);
    ctx.fillRect(fx - 1, 2 + jDrop, 2, 3);
  }
  // Glowing sapphire eye
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(7, -8, 8, 5);
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(8, -7, 6, 3);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(10, -7, 3, 2);
  ctx.restore();
}

function drawDragonWings(ctx: CanvasRenderingContext2D, cx: number, cy: number, spread: number, color1: string, color2: string) {
  ctx.save();
  // Ribbed curved bat wings with dark outline
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(cx + side * 6, cy + 4);
    ctx.lineTo(cx + side * (58 + spread * 46), cy - 52 - spread * 14);
    ctx.lineTo(cx + side * (48 + spread * 34), cy - 4);
    ctx.lineTo(cx + side * (36 + spread * 24), cy + 16);
    ctx.lineTo(cx + side * (22 + spread * 14), cy + 4);
    ctx.lineTo(cx + side * 8, cy + 18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = color1;
    ctx.beginPath();
    ctx.moveTo(cx + side * 8, cy + 4);
    ctx.lineTo(cx + side * (54 + spread * 44), cy - 48 - spread * 12);
    ctx.lineTo(cx + side * (44 + spread * 32), cy - 6);
    ctx.lineTo(cx + side * (33 + spread * 22), cy + 12);
    ctx.lineTo(cx + side * (20 + spread * 12), cy + 2);
    ctx.lineTo(cx + side * 10, cy + 14);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = color2;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + side * 10, cy + 4);
    ctx.lineTo(cx + side * (50 + spread * 40), cy - 44 - spread * 11);
    ctx.moveTo(cx + side * 12, cy + 6);
    ctx.lineTo(cx + side * (40 + spread * 30), cy - 8);
    ctx.moveTo(cx + side * 10, cy + 8);
    ctx.lineTo(cx + side * (30 + spread * 20), cy + 10);
    ctx.stroke();
  }
  ctx.restore();
}

// Returns true if this helper handled the requested UltimateKind
export function renderExtraOverdriveScene(o: OverdriveRenderCtx): boolean {
  const { ctx, kind, u, t, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode, debris } = o;
  const enemyX = 290;
  const enemyScale = enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05;

  // ------------------------------------------------------------------
  // 1. KAMEN RIDER RYUKI FINAL VENT (Standby Dragreder Flame + Kung-Fu Kick!)
  // ------------------------------------------------------------------
  if (kind === 'ryuki_vent') {
    drawStreaks(ctx, t, '#991B1B', '#FEF08A', 760, 32);
    drawGround(ctx, '#EF4444', u * 440, '#1A0404');

    // Grounded armored crimson Dragreder standing firmly on standby (left side)
    const dragBaseX = 60;
    const dragBaseY = EXTRA_GROUND_Y;
    const breathe = Math.round(Math.sin(t * 14) * 1.4);
    const mouthX = dragBaseX + 54;
    const mouthY = dragBaseY - 72 + breathe;

    // Helper: draw armored standing Dragreder coiled with wide-open roaring jaw
    const drawStandbyDragreder = () => {
      // Sweeping spiked tail behind left
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(dragBaseX - 54, dragBaseY - 14, 42, 10);
      ctx.fillRect(dragBaseX - 60, dragBaseY - 24, 14, 12);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(dragBaseX - 58, dragBaseY - 28, 6, 6);
      ctx.fillRect(dragBaseX - 44, dragBaseY - 18, 5, 5);
      ctx.fillRect(dragBaseX - 30, dragBaseY - 18, 5, 5);

      // Grounded heavy back & front legs with gold claws
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(dragBaseX - 28, dragBaseY - 28, 16, 28);
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(dragBaseX - 2, dragBaseY - 26, 16, 26);
      // Kneeguards & gold trim
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(dragBaseX - 27, dragBaseY - 18, 14, 4);
      ctx.fillRect(dragBaseX - 1, dragBaseY - 16, 14, 4);
      // Claws planted firmly on ground
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(dragBaseX - 14, dragBaseY - 5, 7, 5);
      ctx.fillRect(dragBaseX + 12, dragBaseY - 5, 8, 5);

      // Muscular upright crimson torso + silver/gold belly armor plates
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(dragBaseX - 24, dragBaseY - 64 + breathe, 42, 42);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(dragBaseX - 18, dragBaseY - 68 + breathe, 36, 36);
      // Segmented chest plates
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(dragBaseX + 2, dragBaseY - 58 + breathe, 16, 4);
      ctx.fillRect(dragBaseX + 4, dragBaseY - 48 + breathe, 14, 4);
      ctx.fillRect(dragBaseX + 4, dragBaseY - 38 + breathe, 14, 4);
      ctx.fillStyle = '#1F2937';
      ctx.fillRect(dragBaseX - 2, dragBaseY - 62 + breathe, 6, 32);

      // Dorsal armored spine plates & arched neck
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(dragBaseX - 6, dragBaseY - 82 + breathe, 32, 22);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(dragBaseX - 12, dragBaseY - 80 + breathe, 8, 5);
      ctx.fillRect(dragBaseX - 20, dragBaseY - 66 + breathe, 9, 5);
      ctx.fillRect(dragBaseX - 26, dragBaseY - 50 + breathe, 9, 5);

      // Tucked armored forearm claw
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(dragBaseX + 14, dragBaseY - 46 + breathe, 16, 8);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(dragBaseX + 28, dragBaseY - 44 + breathe, 6, 6);

      // Dragreder Head — wide open roaring jaw aiming right
      const hx = dragBaseX + 12;
      const hy = dragBaseY - 94 + breathe;
      // Swept silver-gold horns/crests
      ctx.fillStyle = '#E5E7EB';
      ctx.fillRect(hx - 14, hy - 10, 20, 6);
      ctx.fillRect(hx - 22, hy - 16, 12, 6);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(hx - 4, hy - 4, 24, 5);
      // Upper skull & snout
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(hx, hy, 42, 16);
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(hx + 34, hy + 2, 10, 12);
      // Glowing fierce yellow eye
      ctx.fillStyle = '#18181B';
      ctx.fillRect(hx + 16, hy + 4, 10, 6);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(hx + 18, hy + 5, 7, 4);
      // Upper fangs
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(hx + 24, hy + 15, 4, 5);
      ctx.fillRect(hx + 32, hy + 15, 4, 6);
      ctx.fillRect(hx + 39, hy + 14, 3, 5);
      // Lower jaw wide open downward
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(hx + 4, hy + 26, 36, 10);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(hx + 24, hy + 21, 4, 5);
      ctx.fillRect(hx + 33, hy + 21, 4, 5);
      // White-hot throat ember glow inside open mouth!
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(hx + 6, hy + 16, 16, 10);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(hx + 18, hy + 16, 12, 10);
    };

    // Custom pixel-art Kung-Fu Flying Side-Kick pose using the player's equipped Rider skin
    const drawKungFuFlyingKick = (cx: number, cy: number, flaming: boolean) => {
      const p = skin.palette;
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy));

      // Whipping scarf trailing back into Dragreder's flame stream
      const wave1 = Math.round(Math.sin(t * 36) * 4);
      const wave2 = Math.round(Math.cos(t * 30) * 5);
      ctx.fillStyle = p.scarfShade;
      ctx.fillRect(-38, -10 + wave1, 18, 5);
      ctx.fillStyle = p.scarf;
      ctx.fillRect(-26, -8 + wave2 * 0.4, 18, 5);

      // Rear bent arm thrown high & back for flying-kick balance
      ctx.fillStyle = p.suitDark;
      ctx.fillRect(-28, -22, 14, 6);
      ctx.fillStyle = p.armorMain;
      ctx.fillRect(-32, -19, 8, 6);
      ctx.fillStyle = p.whiteTrim;
      ctx.fillRect(-34, -18, 5, 5);

      // Leaning dynamic torso (tilted backward relative to kick direction)
      ctx.fillStyle = p.suitDark;
      ctx.fillRect(-16, -12, 18, 12);
      ctx.fillStyle = p.armorMain;
      ctx.fillRect(-14, -14, 16, 10);
      ctx.fillStyle = p.armorHighlight;
      ctx.fillRect(-10, -14, 10, 4);
      // Glowing Rider belt buckle
      ctx.fillStyle = p.beltBand;
      ctx.fillRect(-3, -4, 6, 8);
      ctx.fillStyle = p.visorGlow;
      ctx.fillRect(-1, -2, 4, 4);

      // Rear leg tucked sharply across hip/chest (classic kung-fu flying side-kick silhouette)
      ctx.fillStyle = p.suitDark;
      ctx.fillRect(-4, 0, 14, 7);
      ctx.fillStyle = p.armorShade;
      ctx.fillRect(2, -1, 10, 7);
      ctx.fillStyle = p.armorMain;
      ctx.fillRect(-6, 4, 11, 5);
      ctx.fillStyle = p.whiteTrim;
      ctx.fillRect(-10, 5, 6, 5);

      // Lead kicking leg extended straight forward horizontally!
      ctx.fillStyle = p.suitDark;
      ctx.fillRect(2, -2, 26, 7);
      ctx.fillStyle = p.armorMain;
      ctx.fillRect(10, -3, 18, 6);
      ctx.fillStyle = p.armorHighlight;
      ctx.fillRect(12, -3, 12, 2);
      // Boot heel/sole driving right into the enemy
      ctx.fillStyle = '#18181B';
      ctx.fillRect(28, -5, 8, 11);
      ctx.fillStyle = p.whiteTrim;
      ctx.fillRect(28, -4, 5, 8);

      // Front arm reaching forward along the kicking leg
      ctx.fillStyle = p.suitDark;
      ctx.fillRect(-4, -12, 18, 5);
      ctx.fillStyle = p.whiteTrim;
      ctx.fillRect(12, -11, 6, 4);

      // Rider helmet & fierce glowing visor staring straight at enemy
      ctx.fillStyle = p.armorMain;
      ctx.fillRect(-20, -24, 13, 12);
      ctx.fillStyle = p.armorHighlight;
      ctx.fillRect(-18, -24, 9, 3);
      ctx.fillStyle = p.visor;
      ctx.fillRect(-12, -21, 6, 5);
      ctx.fillStyle = p.visorGlow;
      ctx.fillRect(-10, -20, 4, 3);

      // Blazing crimson-gold fire cone wrapping the extended kicking boot!
      if (flaming) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.moveTo(42, 0);
        ctx.lineTo(14, -16);
        ctx.lineTo(2, -12);
        ctx.lineTo(2, 14);
        ctx.lineTo(14, 18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.moveTo(40, 0);
        ctx.lineTo(20, -10);
        ctx.lineTo(16, 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(29, -5, 10, 10);
        ctx.restore();
      }

      ctx.restore();
    };

    const hit = u > 0.68;
    const isLeaping = u < 0.22;
    const isKicking = u >= 0.22;

    // Rider jumps right in front of Dragreder's mouth, then blasts horizontally on the flame stream!
    let riderX: number;
    let riderY: number;
    if (isLeaping) {
      const lp = easeOutCubic(u / 0.22);
      riderX = lerp(dragBaseX + 76, mouthX + 34, lp);
      riderY = lerp(EXTRA_GROUND_Y - 38, mouthY + 2, lp) - Math.sin(lp * Math.PI) * 18;
    } else if (!hit) {
      const kp = easeInOutQuad((u - 0.22) / 0.46);
      riderX = lerp(mouthX + 34, enemyX - 38, kp);
      riderY = lerp(mouthY + 2, EXTRA_GROUND_Y - 40, easeInQuad(kp));
    } else {
      const bounce = Math.min(1, (u - 0.68) / 0.32);
      riderX = enemyX - 38 - bounce * 18;
      riderY = EXTRA_GROUND_Y - 40 - Math.sin(bounce * Math.PI) * 10;
    }

    // Draw standby Dragreder FIRST so its blazing flame roars right past it
    drawStandbyDragreder();

    // Dragreder stands firm and continuously bursts a blazing fire stream from its open mouth!
    if (u > 0.05 && u < 0.92) {
      const flameReach =
        u < 0.22
          ? lerp(44, 170, easeOutCubic((u - 0.05) / 0.17))
          : hit
          ? lerp(300, 110, (u - 0.68) / 0.24)
          : Math.min(315, riderX - mouthX + 190);
      const endX = mouthX + flameReach;
      const endY = hit ? EXTRA_GROUND_Y - 34 : lerp(mouthY + 6, EXTRA_GROUND_Y - 36, Math.min(1, (u - 0.08) * 1.1));
      const flicker = Math.sin(t * 52) * 8;
      const spreadEnd = 36 + flicker * 0.7;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Outer crimson fire cone
      ctx.fillStyle = '#DC2626';
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(mouthX - 4, mouthY - 6);
      ctx.lineTo(endX, endY - spreadEnd);
      ctx.lineTo(endX + 14, endY);
      ctx.lineTo(endX, endY + spreadEnd);
      ctx.lineTo(mouthX - 4, mouthY + 10);
      ctx.closePath();
      ctx.fill();

      // Middle fiery orange roaring core
      ctx.fillStyle = '#F97316';
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(mouthX - 2, mouthY - 4);
      ctx.lineTo(endX * 0.95 + mouthX * 0.05, endY - spreadEnd * 0.62 - flicker * 0.3);
      ctx.lineTo(endX + 6, endY);
      ctx.lineTo(endX * 0.95 + mouthX * 0.05, endY + spreadEnd * 0.62 + flicker * 0.3);
      ctx.lineTo(mouthX - 2, mouthY + 6);
      ctx.closePath();
      ctx.fill();

      // Inner blazing yellow-white core jet
      ctx.fillStyle = '#FEF08A';
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.moveTo(mouthX, mouthY - 2);
      ctx.lineTo(endX * 0.88 + mouthX * 0.12, endY - 9);
      ctx.lineTo(endX * 0.88 + mouthX * 0.12, endY + 9);
      ctx.lineTo(mouthX, mouthY + 4);
      ctx.closePath();
      ctx.fill();

      // Flying embers streaming out of Dragreder's mouth
      for (let i = 0; i < 16; i++) {
        const ep = ((t * 3.4 + i * 0.19) % 1);
        const ex = lerp(mouthX, endX, ep);
        const ey = lerp(mouthY, endY, ep) + Math.sin(t * 24 + i * 3.1) * (10 + ep * 22);
        const sz = i % 3 === 0 ? 5 : 3;
        ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
        ctx.fillRect(Math.round(ex), Math.round(ey), sz, sz);
      }

      ctx.restore();
    }

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.68) * 42 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.68 && u < 0.77,
    });

    // Rider jumps in front of Dragreder's open mouth, then holds iconic Kung-Fu Flying Side-Kick!
    if (isLeaping) {
      drawRiderSprite(ctx, Math.round(riderX), Math.round(riderY), skin, weapon, t * 2, {
        aura,
        shield,
        eyeSwordMode,
        lunge: 0.45,
      });
    } else if (isKicking) {
      drawKungFuFlyingKick(riderX, riderY + 6, !hit || u < 0.82);
    }

    if (hit) {
      const ep = (u - 0.68) / 0.32;
      drawRing(ctx, enemyX + 6, EXTRA_GROUND_Y - 34, 18 + ep * 165, 14 + ep * 115, '#FEF08A', 1 - ep, 5);
      drawRing(ctx, enemyX + 6, EXTRA_GROUND_Y - 34, 12 + ep * 120, 10 + ep * 82, '#EF4444', (1 - ep) * 0.9, 4);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 30, ep, debris);
    }
    drawBanner(ctx, 'FINAL VENT: DRAGON KICK!', '#FEF08A');
    return true;
  }

  // ------------------------------------------------------------------
  // 2. INFERNO PALM (Blaze of Fire Cone from Hand!)
  // ------------------------------------------------------------------
  if (kind === 'inferno_palm') {
    drawStreaks(ctx, t, '#C2410C', '#FDE047', 580, 26);
    drawGround(ctx, '#F97316', 0, '#180501');
    const heroX = 68;
    if (pet) drawPetSprite(ctx, heroX - 30, EXTRA_GROUND_Y - 12, pet, t, 0.9);
    const rig = drawRiggedRider(ctx, heroX, EXTRA_GROUND_Y - 22, skin, {
      hipY: 1 + Math.sin(t * 28) * 0.5,
      bodyLean: 0.22,
      headTilt: -0.08,
      backShoulder: 0.85,
      backElbow: 0.35,
      frontShoulder: 1.54,
      frontElbow: 0.06,
      backHip: -0.4,
      backKnee: -0.2,
      frontHip: 0.42,
      frontKnee: -0.26,
      t,
      scarfIntensity: 1.7,
      auraColor: '#F97316',
      hideEquipment: true,
      handGlow: '#FDE047',
    });
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.22,
      silhouette: u > 0.7 && u < 0.78,
    });

    // Widening volcanic flamethrower cone rooted directly at the Rider's open palm!
    const handX = rig.rightHand.x;
    const handY = rig.rightHand.y;
    const reach = lerp(24, 310, easeOutCubic(Math.min(1, u * 1.8)));
    const spread = lerp(12, 86, easeOutCubic(Math.min(1, u * 1.4))) + Math.sin(t * 48) * 7;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(handX, handY - 4);
    ctx.lineTo(handX + reach, handY - spread);
    ctx.lineTo(handX + reach, handY + spread * 0.75);
    ctx.lineTo(handX, handY + 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(handX, handY - 2);
    ctx.lineTo(handX + reach * 0.94, handY - spread * 0.65);
    ctx.lineTo(handX + reach * 0.94, handY + spread * 0.5);
    ctx.lineTo(handX, handY + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(handX, handY - 1);
    ctx.lineTo(handX + reach * 0.85, handY - spread * 0.34);
    ctx.lineTo(handX + reach * 0.85, handY + spread * 0.26);
    ctx.lineTo(handX, handY + 1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (u > 0.35) {
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 26, (u - 0.35) / 0.65, debris);
    }
    drawBanner(ctx, 'INFERNO PALM!!', '#FEF08A');
    return true;
  }

  // ------------------------------------------------------------------
  // 3. WHITE DRAGON BURST (1-Headed Blue-Eyes White Dragon Summon & Blast!)
  // ------------------------------------------------------------------
  if (kind === 'white_dragon') {
    ensureDragonSprites();
    // Deep celestial night-cobalt sky
    ctx.fillStyle = '#03081C';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    const skyG = ctx.createLinearGradient(0, 0, 0, EXTRA_GROUND_Y);
    skyG.addColorStop(0, '#07143A');
    skyG.addColorStop(0.6, '#1E3A8A');
    skyG.addColorStop(1, '#38BDF8');
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, EXTRA_CW, EXTRA_GROUND_Y);
    ctx.globalAlpha = 1;

    drawStreaks(ctx, t, '#1E40AF', '#E0F2FE', 520, 26);
    drawGround(ctx, '#93C5FD', u * 120, '#03091B');

    const appear = easeOutCubic(Math.min(1, u * 2.5));
    const hover = Math.sin(t * 7) * 3;
    const drawW = 148;
    const drawH = Math.round((BEWD_CROP.sh / BEWD_CROP.sw) * drawW); // ~127px
    const dx = Math.round(lerp(8, 34, appear));
    const dy = Math.round(lerp(EXTRA_GROUND_Y - drawH + 26, EXTRA_GROUND_Y - drawH - 2, appear) + hover);

    // Radiant light pillar behind the summoned dragon
    const pillarAlpha = u < 0.35 ? lerp(0.85, 0.35, u / 0.35) : 0.25 + Math.sin(t * 14) * 0.08;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = pillarAlpha;
    const pW = lerp(120, 84, appear);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(Math.round(dx + drawW * 0.5 - pW / 2), 0, Math.round(pW), EXTRA_GROUND_Y);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(Math.round(dx + drawW * 0.5 - pW * 0.24), 0, Math.round(pW * 0.48), EXTRA_GROUND_Y);
    ctx.restore();

    // Glowing summon ring on the ground
    drawRing(ctx, dx + drawW * 0.48, EXTRA_GROUND_Y + 2, 68 * appear, 14 * appear, '#7DD3FC', 0.85, 2);
    drawRing(ctx, dx + drawW * 0.48, EXTRA_GROUND_Y + 2, 48 * appear, 10 * appear, '#FFFFFF', 0.65, 1.5);

    // Luminous blue-white aura halo behind BEWD
    drawSummonAuraGlow(ctx, dx + drawW * 0.5, dy + drawH * 0.52, 82, 72, 'rgba(224,242,254,0.85)', 'rgba(56,189,248,0.45)', 0.55 + Math.sin(t * 16) * 0.12);

    const firing = u > 0.42;
    const charging = u > 0.16 && !firing;
    const shake = firing ? Math.sin(t * 68) * 1.6 : 0;

    // Draw crisp 1-headed Blue-Eyes White Dragon sprite (or procedural fallback)
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = Math.min(1, appear * 1.25);
    if (bewdSpriteCanvas) {
      ctx.drawImage(bewdSpriteCanvas, Math.round(dx + shake), Math.round(dy), drawW, drawH);
    } else {
      // Fallback
      drawDragonWings(ctx, dx + 62, dy + 42, appear, '#E2E8F0', '#38BDF8');
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(dx + 46, dy + 38, 34, 62);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(dx + 54, dy + 42, 22, 54);
      drawWhiteDragonHead(ctx, dx + 98, dy + 38, firing ? 1 : 0.25, 1.35);
    }
    ctx.restore();

    // Exact mouth coordinates mapped from red mouth pixel cluster (0.838, 0.418)
    const mouthX = dx + drawW * 0.862 + shake;
    const mouthY = dy + drawH * 0.428;

    // Rider standing boldly in foreground left commanding the summon
    drawRiderSprite(ctx, 26, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode, lunge: 0.2 });
    if (pet) drawPetSprite(ctx, 10, EXTRA_GROUND_Y - 12, pet, t, 0.82);

    // Enemy on right recoiling from the blast
    const targetX = enemyX + 12;
    const targetY = EXTRA_GROUND_Y - 32;
    const hitRecoil = firing ? Math.min(16, (u - 0.42) * 32) : 0;
    drawMonsterSprite(ctx, targetX + hitRecoil, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: firing,
      silhouette: u > 0.46 && u < 0.56,
    });

    // Charge phase: energy & lightning pulled straight into BEWD's jaws!
    if (charging) {
      const cp = (u - 0.16) / 0.26;
      const orbR = lerp(4, 15, easeOutCubic(cp)) + Math.sin(t * 46) * 2;
      drawDragonOrb(ctx, mouthX, mouthY, orbR, t);
      for (let i = 0; i < 4; i++) {
        const ang = t * 5 + (Math.PI * 2 * i) / 4;
        const dist = lerp(52, 16, cp);
        drawBolt(
          ctx,
          mouthX + Math.cos(ang) * dist,
          mouthY + Math.sin(ang) * dist * 0.72,
          mouthX,
          mouthY,
          '#7DD3FC',
          Math.floor(t * 24) + i,
          4,
          7,
          1.4
        );
      }
    }

    // Firing phase: colossal White Lightning / Neutron Blast beam!
    if (firing) {
      const fp = (u - 0.42) / 0.58;
      const reach = fp < 0.1 ? lerp(20, 1, fp / 0.1) : 1;
      const endX = lerp(mouthX, targetX + 68, fp < 0.1 ? fp / 0.1 : 1);
      const endY = lerp(mouthY, targetY, fp < 0.1 ? fp / 0.1 : 1);
      const bw = fp < 0.76 ? 24 + Math.sin(t * 58) * 5 : lerp(26, 4, (fp - 0.76) / 0.24);
      if (reach > 0) {
        drawDragonBurstBeam(ctx, mouthX, mouthY, endX, endY, bw, 3, t);
      }
      // Muzzle shockwave right at BEWD's jaws
      drawDragonOrb(ctx, mouthX, mouthY, 12 + Math.sin(t * 48) * 2.5, t);
      drawRing(ctx, mouthX + 6, mouthY, 10 + (fp * 40) % 24, 22 + (fp * 40) % 34, '#FFFFFF', 0.85, 2.5);
      // Huge blinding impact explosion on enemy!
      if (fp > 0.08) {
        const ip = (fp - 0.08) / 0.92;
        drawSummonAuraGlow(ctx, targetX + hitRecoil, targetY, 68 + ip * 54, 56 + ip * 44, '#FFFFFF', 'rgba(56,189,248,0.85)', 0.95 - ip * 0.45);
        drawRing(ctx, targetX + hitRecoil, targetY, 20 + ip * 135, 16 + ip * 105, '#FFFFFF', 1 - ip * 0.65, 4);
        drawRing(ctx, targetX + hitRecoil, targetY, 12 + ip * 92, 10 + ip * 72, '#38BDF8', 1 - ip * 0.55, 2.5);
        drawDebris(ctx, targetX + hitRecoil, targetY, ip, debris);
      }
    }

    drawBanner(ctx, 'WHITE LIGHTNING BLAST!', '#E0F2FE');
    return true;
  }

  // ------------------------------------------------------------------
  // 4. TWIN SPIRAL ORB (Double Shadow Clone Rasengan!)
  // ------------------------------------------------------------------
  if (kind === 'twin_rasengan') {
    drawStreaks(ctx, t, '#0284C7', '#7DD3FC', 680, 28);
    drawGround(ctx, '#38BDF8', u * 480, '#041220');
    const hit = u > 0.62;
    const rushP = hit ? 1 : easeInOutQuad(Math.min(1, u / 0.62));
    const leadX = lerp(84, 240, rushP);

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.62) * 32 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.62 && u < 0.72,
    });

    // Helper for a spiraling Rasengan orb strictly pinned to a hand joint
    const drawRasenganAt = (ox: number, oy: number, radius: number) => {
      const g = ctx.createRadialGradient(ox, oy, 1, ox, oy, radius);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.5, '#38BDF8');
      g.addColorStop(1, 'rgba(2,132,199,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, radius, 0, Math.PI * 2);
      ctx.fill();
      drawRing(ctx, ox, oy, radius * 0.75, radius * 0.3, '#FFFFFF', 0.9, 2, t * 14);
      drawRing(ctx, ox, oy, radius * 0.75, radius * 0.3, '#7DD3FC', 0.85, 2, -t * 11);
    };

    // Shadow Clone + Main Rider rushing forward (weapon/shield hidden, orbs glued directly to rightHand!)
    const cloneRig = drawRiggedRider(ctx, leadX - 28, EXTRA_GROUND_Y - 26, skin, {
      hipY: Math.sin(t * 24) * 1.5,
      bodyLean: 0.42,
      headTilt: -0.18,
      backShoulder: -0.85,
      backElbow: 0.4,
      frontShoulder: 1.48,
      frontElbow: 0.14,
      backHip: -0.68,
      backKnee: -0.25,
      frontHip: 0.56,
      frontKnee: -0.42,
      t,
      scarfIntensity: 1.8,
      auraColor: '#0284C7',
      hideEquipment: true,
      handGlow: '#7DD3FC',
    });
    const mainRig = drawRiggedRider(ctx, leadX, EXTRA_GROUND_Y - 22, skin, {
      hipY: Math.cos(t * 24) * 1.5,
      bodyLean: 0.46,
      headTilt: -0.2,
      backShoulder: -0.9,
      backElbow: 0.38,
      frontShoulder: 1.52,
      frontElbow: 0.1,
      backHip: -0.62,
      backKnee: -0.22,
      frontHip: 0.62,
      frontKnee: -0.46,
      t: t + 0.4,
      scarfIntensity: 2.0,
      auraColor: '#38BDF8',
      hideEquipment: true,
      handGlow: '#FFFFFF',
    });

    const cloneR = 9 + Math.sin(t * 42 + 1) * 1.5;
    drawRasenganAt(cloneRig.rightHand.x, cloneRig.rightHand.y, cloneR);

    // Main Rasengan stays tightly locked to mainRig.rightHand and expands into enemy on hit!
    const mainR = hit ? 22 + ((u - 0.62) / 0.38) * 115 : 14 + Math.sin(t * 42) * 2.5;
    drawRasenganAt(mainRig.rightHand.x, mainRig.rightHand.y, mainR);

    if (hit) drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 26, (u - 0.62) / 0.38, debris);
    drawBanner(ctx, 'TWIN SPIRAL ORB!!', '#7DD3FC');
    return true;
  }

  // ------------------------------------------------------------------
  // 5. CRIMSON GENJUTSU (Blood Sky + Spinning 3-Blade Sharingan Eye!)
  // ------------------------------------------------------------------
  if (kind === 'genjutsu') {
    ctx.fillStyle = u > 0.78 ? '#FFFFFF' : '#260306';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    // Blood-red mist bands
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#7F1D1D';
      ctx.globalAlpha = 0.25;
      ctx.fillRect(0, 18 + i * 32, EXTRA_CW, 14);
    }
    ctx.globalAlpha = 1;

    // Giant spinning crimson Eye / Mangekyou backdrop!
    const ex = EXTRA_CW / 2;
    const ey = EXTRA_CH / 2 - 6;
    const er = lerp(24, 72, easeOutCubic(Math.min(1, u * 1.8)));
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(t * 2.2);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(0, 0, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#09090B';
    ctx.lineWidth = 4;
    ctx.stroke();
    // 3 curved black blades inside eye
    ctx.fillStyle = '#09090B';
    for (let b = 0; b < 3; b++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.arc(0, -er * 0.48, er * 0.28, -Math.PI * 0.35, Math.PI * 0.9);
      ctx.fill();
    }
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(0, 0, er * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Hooded clone silhouettes encircling trapped enemy!
    drawMonsterSprite(ctx, ex, EXTRA_GROUND_Y - 34, enemy, t * 0.2, {
      scale: enemyScale,
      hurt: u > 0.45,
      silhouette: u > 0.65 && u < 0.78,
    });
    for (const sx of [68, 126, 260, 316]) {
      ctx.fillStyle = '#09090B';
      ctx.fillRect(sx - 12, EXTRA_GROUND_Y - 62, 24, 52);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(sx - 5, EXTRA_GROUND_Y - 52, 3, 2);
      ctx.fillRect(sx + 2, EXTRA_GROUND_Y - 52, 3, 2);
    }

    // Reality shatter glass cracks!
    if (u > 0.66) {
      const sp = (u - 0.66) / 0.34;
      for (let i = 0; i < 8; i++) {
        drawBolt(ctx, ex, ey, ex + Math.cos(i * 0.78) * 180 * sp, ey + Math.sin(i * 0.78) * 120 * sp, '#FFFFFF', i + 2, 4, 8, 2);
      }
      drawDebris(ctx, ex, ey, sp, debris);
    }
    drawBanner(ctx, 'CRIMSON GENJUTSU!!', '#FCA5A5');
    return true;
  }

  // ------------------------------------------------------------------
  // 6. ACID CLOUD (Toxic Purple Storm Cloud + Melting Acid Rain!)
  // ------------------------------------------------------------------
  if (kind === 'acid_cloud') {
    drawGround(ctx, '#C026D3', 0, '#14061F');
    drawRiderSprite(ctx, 64, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.32,
    });

    // Dark violet storm cloud sliding right over the enemy!
    const cloudX = lerp(90, enemyX, easeOutCubic(Math.min(1, u * 1.6)));
    ctx.fillStyle = '#3B0764';
    ctx.fillRect(Math.round(cloudX - 68), 32, 136, 26);
    ctx.fillRect(Math.round(cloudX - 52), 20, 104, 16);
    ctx.fillStyle = '#7E22CE';
    ctx.fillRect(Math.round(cloudX - 60), 42, 120, 12);

    // Acid drops raining down!
    if (u > 0.22) {
      for (let i = 0; i < 24; i++) {
        const ax = cloudX - 56 + ((i * 23) % 112);
        const ay = 54 + (((t * 210 + i * 27) % (EXTRA_GROUND_Y - 54)));
        ctx.fillStyle = i % 2 === 0 ? '#E879F9' : '#A855F7';
        ctx.fillRect(Math.round(ax), Math.round(ay), 3, 9);
      }
      // Sizzling magenta acid pool bubbling under enemy!
      const pw = Math.min(126, (u - 0.22) * 190);
      ctx.fillStyle = '#C026D3';
      ctx.globalAlpha = 0.85;
      ctx.fillRect(Math.round(enemyX - pw / 2), EXTRA_GROUND_Y - 6, Math.round(pw), 8);
      ctx.fillStyle = '#F5D0FE';
      ctx.fillRect(Math.round(enemyX - pw * 0.38), EXTRA_GROUND_Y - 4, Math.round(pw * 0.76), 3);
      ctx.globalAlpha = 1;
    }
    if (u > 0.74) drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 22, (u - 0.74) / 0.26, debris);
    drawBanner(ctx, 'TOXIC ACID CLOUD!', '#F5D0FE');
    return true;
  }

  // ------------------------------------------------------------------
  // 7. CRIMSON SHRINE (Malevolent Shrine Domain Expansion Slashes!)
  // ------------------------------------------------------------------
  if (kind === 'shrine') {
    ctx.fillStyle = '#180205';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    // Blood-red sky glow
    const shG = ctx.createRadialGradient(EXTRA_CW / 2, EXTRA_GROUND_Y - 12, 10, EXTRA_CW / 2, EXTRA_GROUND_Y - 12, 180);
    shG.addColorStop(0, 'rgba(220,38,38,0.65)');
    shG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shG;
    ctx.fillRect(0, 0, EXTRA_CW, EXTRA_CH);

    // Towering ancient cursed shrine silhouette!
    const sx = EXTRA_CW / 2;
    ctx.fillStyle = '#090204';
    ctx.fillRect(sx - 68, 62, 136, 12);
    ctx.fillRect(sx - 56, 48, 112, 16);
    ctx.fillRect(sx - 38, 36, 76, 14);
    ctx.fillRect(sx - 44, 74, 14, 86);
    ctx.fillRect(sx + 30, 74, 14, 86);
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx - 68, 62, 136, 12);
    // Fanged shrine mouth
    ctx.fillStyle = '#FFFFFF';
    for (let f = 0; f < 6; f++) {
      ctx.fillRect(sx - 24 + f * 9, 102, 5, 10);
      ctx.fillRect(sx - 24 + f * 9, 136, 5, 9);
    }

    drawGround(ctx, '#DC2626', 0, '#090102');
    const chopping = u >= 0.48;
    if (chopping) {
      const cp = Math.min(1, (u - 0.48) / 0.52);
      drawChoppedMonster(
        ctx,
        enemyX,
        EXTRA_GROUND_Y - 30,
        enemy,
        t,
        {
          scale: enemyScale,
          hurt: true,
          silhouette: u > 0.72 && u < 0.8,
        },
        5,
        cp,
        '#EF4444'
      );
    } else {
      drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
        scale: enemyScale,
        hurt: u > 0.28,
        silhouette: u > 0.72 && u < 0.8,
      });
    }
    drawRiderSprite(ctx, 74, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });

    // Tight center-focused Dismantle / Cleave slashes concentrated squarely through enemy's core!
    if (u > 0.2) {
      const nSlashes = Math.min(22, Math.floor((u - 0.2) * 34));
      for (let i = 0; i < nSlashes; i++) {
        const seed = i * 47.3;
        const cx = enemyX + Math.sin(seed) * 18;
        const cy = EXTRA_GROUND_Y - 30 + Math.cos(seed * 1.4) * 16;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((seed % 3.14) - 1.57);
        ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : '#EF4444';
        ctx.fillRect(-38, -1.5, 76, i % 3 === 0 ? 3.5 : 2);
        ctx.restore();
      }
      // Blazing center cross-grid flash directly on enemy torso
      if (u > 0.44) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.55 + Math.sin(t * 48) * 0.25;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(enemyX - 42, EXTRA_GROUND_Y - 32, 84, 3);
        ctx.fillRect(enemyX - 1.5, EXTRA_GROUND_Y - 68, 3, 72);
        ctx.restore();
      }
    }
    if (u > 0.76) drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 28, (u - 0.76) / 0.24, debris);
    drawBanner(ctx, 'MALEVOLENT SHRINE!!', '#FFFFFF');
    return true;
  }

  // ------------------------------------------------------------------
  // 8. VOID PURPLE (Blue + Red Merge = Hollow Purple Erase Sphere!)
  // ------------------------------------------------------------------
  if (kind === 'hollow_purple') {
    drawStreaks(ctx, t, '#6D28D9', '#E9D5FF', 560, 28);
    drawGround(ctx, '#A855F7', 0, '#07020F');
    const heroX = 96;
    drawRiderSprite(ctx, heroX, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
    drawMonsterSprite(ctx, enemyX + 10, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.6,
      silhouette: u > 0.64 && u < 0.76,
    });

    // Phase 1 (0..0.45): Blue (蒼) & Red (赫) converge from left & right!
    if (u < 0.45) {
      const mp = easeInOutQuad(u / 0.45);
      const bx = lerp(heroX - 58, heroX + 24, mp);
      const rx = lerp(heroX + 112, heroX + 24, mp);
      const oy = EXTRA_GROUND_Y - 34;

      const bg = ctx.createRadialGradient(bx, oy, 2, bx, oy, 28);
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(0.5, '#0EA5E9');
      bg.addColorStop(1, 'rgba(14,165,233,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, oy, 28, 0, Math.PI * 2);
      ctx.fill();

      const rg = ctx.createRadialGradient(rx, oy, 2, rx, oy, 28);
      rg.addColorStop(0, '#FFFFFF');
      rg.addColorStop(0.5, '#EF4444');
      rg.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(rx, oy, 28, 0, Math.PI * 2);
      ctx.fill();
      drawBanner(ctx, 'BLUE + RED...', '#E9D5FF');
    }
    // Phase 2 (0.45..1.0): HOLLOW PURPLE blasts straight through enemy!
    else {
      const lp = (u - 0.45) / 0.55;
      const px = lerp(heroX + 24, 355, easeInQuad(Math.min(1, lp * 1.15)));
      const py = EXTRA_GROUND_Y - 32;
      const pr = 26 + lp * 22;
      const pg = ctx.createRadialGradient(px, py, 4, px, py, pr * 1.85);
      pg.addColorStop(0, '#FFFFFF');
      pg.addColorStop(0.35, '#C084FC');
      pg.addColorStop(0.7, '#6D28D9');
      pg.addColorStop(1, 'rgba(76,29,149,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, pr * 1.85, 0, Math.PI * 2);
      ctx.fill();
      drawRing(ctx, px, py, pr, pr * 0.45, '#FFFFFF', 0.9, 2, t * 12);
      drawBolt(ctx, px - pr, py, px + pr, py, '#E9D5FF', Math.floor(t * 20), 6, 12, 3);
      if (lp > 0.35) drawDebris(ctx, enemyX, py, (lp - 0.35) / 0.65, debris);
      drawBanner(ctx, 'HOLLOW PURPLE!!', '#E9D5FF');
    }
    return true;
  }

  // ------------------------------------------------------------------
  // 9. SUPER CYCLONE (Towering Multi-Ring Rising Tornado!)
  // ------------------------------------------------------------------
  if (kind === 'cyclone') {
    drawStreaks(ctx, t, '#0F766E', '#5EEAD4', 660, 28);
    drawGround(ctx, '#2DD4BF', u * 420, '#041413');
    drawRiderSprite(ctx, 68, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
    const lift = u > 0.25 ? Math.sin(u * Math.PI) * 58 : 0;
    drawMonsterSprite(ctx, enemyX + Math.sin(t * 18) * (u > 0.2 ? 12 : 0), EXTRA_GROUND_Y - 30 - lift, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.25,
    });

    // Huge spinning layered pixel Tornado around the enemy!
    for (let y = EXTRA_GROUND_Y; y > 18; y -= 7) {
      const ratio = (EXTRA_GROUND_Y - y) / EXTRA_GROUND_Y;
      const w = 22 + ratio * 94 + Math.sin(t * 18 + y * 0.14) * 10;
      const ox = Math.sin(t * 22 + y * 0.22) * (6 + ratio * 10);
      ctx.fillStyle = y % 14 === 0 ? '#CCFBF1' : '#14B8A6';
      ctx.globalAlpha = 0.72;
      ctx.fillRect(Math.round(enemyX - w / 2 + ox), y - 6, Math.round(w), 5);
    }
    ctx.globalAlpha = 1;
    drawBolt(ctx, enemyX - 24, 24, enemyX + 18, EXTRA_GROUND_Y, '#5EEAD4', Math.floor(t * 16), 7, 16, 2);
    if (u > 0.7) drawDebris(ctx, enemyX, 86, (u - 0.7) / 0.3, debris);
    drawBanner(ctx, 'SUPER CYCLONE!!', '#99F6E4');
    return true;
  }

  // ------------------------------------------------------------------
  // 10. THOUSAND BLADES (Floating Kunai / Sword Barrage!)
  // ------------------------------------------------------------------
  if (kind === 'blade_storm') {
    drawStreaks(ctx, t, '#155E75', '#22D3EE', 700, 26);
    drawGround(ctx, '#22D3EE', 0, '#041219');
    const heroX = 72;
    drawRiderSprite(ctx, heroX, EXTRA_GROUND_Y - 45, skin, weapon, t, { aura, shield, eyeSwordMode });
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.42,
      silhouette: u > 0.76 && u < 0.84,
    });

    // 14 glowing floating blades form a ring around Rider, then launch at enemy!
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14;
      const sx = heroX + Math.cos(ang) * 44;
      const sy = EXTRA_GROUND_Y - 48 + Math.sin(ang) * 34;
      const fireP = (u - 0.28 - i * 0.028) / 0.24;
      const bx = fireP <= 0 ? sx : lerp(sx, enemyX + (i % 3 - 1) * 14, easeInQuad(Math.min(1, fireP)));
      const by = fireP <= 0 ? sy : lerp(sy, EXTRA_GROUND_Y - 26 + ((i % 5) - 2) * 10, easeInQuad(Math.min(1, fireP)));
      if (fireP <= 1.05) {
        ctx.fillStyle = '#0891B2';
        ctx.fillRect(Math.round(bx - 10), Math.round(by - 2), 18, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(bx - 4), Math.round(by - 1), 16, 2);
      }
    }
    if (u > 0.46) drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 28, (u - 0.46) / 0.54, debris);
    drawBanner(ctx, 'THOUSAND BLADES!!', '#A5F3FC');
    return true;
  }

  // ------------------------------------------------------------------
  // 11. MAGMA FIST (Giant Molten Volcano Punch!)
  // ------------------------------------------------------------------
  if (kind === 'magma_punch') {
    drawStreaks(ctx, t, '#991B1B', '#FACC15', 620, 26);
    drawGround(ctx, '#EF4444', u * 360, '#180502');
    const heroX = 68;
    const hit = u > 0.58;
    const fistP = hit ? 1 : easeInQuad(Math.min(1, u / 0.58));
    const punchPhase = Math.min(1, u / 0.25);

    const rig = drawRiggedRider(ctx, heroX, EXTRA_GROUND_Y - 22, skin, {
      hipY: 1,
      bodyLean: lerp(-0.18, 0.34, punchPhase),
      headTilt: -0.1,
      backShoulder: -0.65,
      backElbow: 0.55,
      frontShoulder: lerp(-0.9, 1.56, punchPhase),
      frontElbow: lerp(0.85, 0.04, punchPhase),
      backHip: -0.38,
      backKnee: -0.22,
      frontHip: 0.44,
      frontKnee: -0.3,
      t,
      scarfIntensity: 1.8,
      auraColor: '#EA580C',
      hideEquipment: true,
      handGlow: '#F97316',
    });

    const armOriginX = rig.rightHand.x;
    const fistY = rig.rightHand.y;
    const fistX = lerp(armOriginX + 12, enemyX - 18, fistP);

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.58) * 38 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.58 && u < 0.67,
    });

    // Fiery stretching lava trail arm attached directly to the Rider's punching hand!
    const armLen = Math.max(0, Math.round(fistX - armOriginX));
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(Math.round(armOriginX), Math.round(fistY - 12), armLen, 24);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(Math.round(armOriginX), Math.round(fistY - 6), armLen, 12);

    // Colossal pixel Magma Fist with obsidian knuckles & molten veins!
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(Math.round(fistX - 24), fistY - 26, 52, 52);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(Math.round(fistX - 20), fistY - 22, 44, 44);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(Math.round(fistX - 8), fistY - 14, 18, 12);
    ctx.fillRect(Math.round(fistX + 12), fistY - 18, 8, 36);
    if (hit) {
      drawRing(ctx, enemyX, fistY, 22 + ((u - 0.58) / 0.42) * 145, 16 + ((u - 0.58) / 0.42) * 110, '#FDE047', 1 - (u - 0.58) / 0.42, 4);
      drawDebris(ctx, enemyX, fistY, (u - 0.58) / 0.42, debris);
    }
    drawBanner(ctx, 'MAGMA FIST!!', '#FDE047');
    return true;
  }

  // ------------------------------------------------------------------
  // 12. LIGHTNING BLADE / CHIDORI (Thousand Birds High-Voltage Thrust!)
  // ------------------------------------------------------------------
  if (kind === 'chidori') {
    drawStreaks(ctx, t, '#1D4ED8', '#7DD3FC', 840, 34);
    drawGround(ctx, '#38BDF8', u * 640, '#040A1E');
    const hit = u > 0.56;
    const riderX = hit ? 248 : lerp(68, 242, easeInQuad(u / 0.56));

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.56) * 28 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.56 && u < 0.65,
    });
    const rig = drawRiggedRider(ctx, riderX, EXTRA_GROUND_Y - 22, skin, {
      hipY: 2 + Math.sin(t * 28) * 0.8,
      bodyLean: 0.48,
      headTilt: -0.22,
      backShoulder: -0.95,
      backElbow: 0.42,
      frontShoulder: 1.5,
      frontElbow: 0.12,
      backHip: -0.68,
      backKnee: -0.24,
      frontHip: 0.58,
      frontKnee: -0.42,
      t,
      scarfIntensity: 2.1,
      auraColor: '#38BDF8',
      hideEquipment: true,
      handGlow: '#FFFFFF',
    });

    // Blinding Chidori electric sphere STRICTLY glued to rig.rightHand (never detaches)!
    const ballX = rig.rightHand.x;
    const ballY = rig.rightHand.y;
    const cr = 12 + Math.sin(t * 50) * 3;
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(ballX, ballY, cr * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ballX, ballY, cr * 0.8, 0, Math.PI * 2);
    ctx.fill();
    for (let b = 0; b < 5; b++) {
      drawBolt(ctx, ballX, ballY, ballX + Math.cos(t * 16 + b * 1.25) * 68, ballY + Math.sin(t * 16 + b * 1.25) * 44, '#38BDF8', Math.floor(t * 22) + b, 5, 10, 2);
    }
    if (hit) drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 26, (u - 0.56) / 0.44, debris);
    drawBanner(ctx, 'LIGHTNING BLADE!!', '#7DD3FC');
    return true;
  }

  // ------------------------------------------------------------------
  // 13. ARMORED SUSANOO (Sculpted Cel-Shaded Horned Oni + Extending Blaze Blade!)
  // ------------------------------------------------------------------
  if (kind === 'susanoo') {
    // Rich animated crimson-violet sky with drifting chakra clouds (clean horizon)
    drawStreaks(ctx, t, '#4C1D95', '#F472B6', 440, 22);
    for (let c = 0; c < 4; c++) {
      const cx = (((c * 118 + t * 24) % (EXTRA_CW + 120)) - 60);
      const cy = 24 + (c % 2) * 18;
      ctx.fillStyle = 'rgba(139, 92, 246, 0.18)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawGround(ctx, '#A855F7', 0, '#0C031A');

    // Towering Armored Susanoo giant behind Rider (kept massive waist-up size!)
    const sx = 98;
    const breathe = Math.sin(t * 7.2) * 1.6;
    const raiseP = easeOutCubic(Math.min(1, u / 0.34));
    const slashP = easeInOutQuad(Math.max(0, Math.min(1, (u - 0.34) / 0.26)));
    const hit = u > 0.52;

    // Helper for smooth sinuous anime flame licks (body + sword blaze)
    const drawBlazeLick = (bx: number, by: number, w: number, h: number, seed: number, alpha = 0.85) => {
      const sway = Math.sin(t * 22 + seed * 2.9) * (w * 0.35);
      const flk = Math.sin(t * 26 + seed * 3.7) * (h * 0.24);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = seed % 2 === 0 ? '#A21CAF' : '#DB2777';
      ctx.beginPath();
      ctx.moveTo(bx - w * 0.5, by);
      ctx.quadraticCurveTo(bx - w * 0.3, by - h * 0.55, bx + sway, by - h - flk);
      ctx.quadraticCurveTo(bx + w * 0.35, by - h * 0.45, bx + w * 0.5, by);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F9A8D4';
      ctx.beginPath();
      ctx.moveTo(bx - w * 0.24, by);
      ctx.quadraticCurveTo(bx - w * 0.1, by - h * 0.38, bx + sway * 0.65, by - h * 0.68 - flk * 0.5);
      ctx.quadraticCurveTo(bx + w * 0.16, by - h * 0.32, bx + w * 0.24, by);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    ctx.save();
    // 1. Ambient purple-magenta Susanoo chakra blaze aura behind upper body
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const auraG = ctx.createRadialGradient(sx, 86 + breathe, 14, sx, 86 + breathe, 95);
    auraG.addColorStop(0, 'rgba(217, 70, 239, 0.36)');
    auraG.addColorStop(0.55, 'rgba(147, 51, 234, 0.18)');
    auraG.addColorStop(1, 'rgba(88, 28, 135, 0)');
    ctx.fillStyle = auraG;
    ctx.fillRect(sx - 95, -8, 190, 175);
    ctx.restore();

    for (let f = 0; f < 8; f++) {
      const fx = sx - 46 + f * 13;
      const fy = 68 + Math.abs(f - 3.5) * 4.5 + breathe;
      drawBlazeLick(fx, fy, 15, 22 + (f % 3) * 8, f, 0.72);
    }

    // 2. Back Armored Right Gauntlet with sleek swept flame elbow-fin (matching anime reference!)
    ctx.save();
    ctx.translate(sx - 38, 82 + breathe);
    ctx.rotate(lerp(0.28, 0.76, slashP));
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 2;

    // Upper bicep curve
    ctx.fillStyle = '#831843';
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.quadraticCurveTo(-20, 16, -15, 34);
    ctx.lineTo(4, 32);
    ctx.quadraticCurveTo(6, 14, 2, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted forearm + tall hooked elbow-fin crest
    ctx.fillStyle = '#9D174D';
    ctx.beginPath();
    ctx.moveTo(-16, 22);
    ctx.quadraticCurveTo(-36, 4, -44, -22);
    ctx.quadraticCurveTo(-29, -12, -25, -2);
    ctx.quadraticCurveTo(-28, -22, -22, -32);
    ctx.quadraticCurveTo(-12, -4, -6, 22);
    ctx.lineTo(-2, 46);
    ctx.quadraticCurveTo(-12, 52, -22, 45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner swirl highlight on gauntlet
    ctx.strokeStyle = '#DB2777';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-14, 26, 7, 0.2, Math.PI * 1.4);
    ctx.stroke();

    // Clenched armored fist
    ctx.fillStyle = '#701A75';
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-21, 38, 19, 14, 4);
    ctx.fill();
    ctx.stroke();
    drawBlazeLick(-34, -14, 12, 22, 12, 0.85);
    ctx.restore();

    // 3. Sculpted Muscular Waist-Up Half-Body Torso fading smoothly into chakra mist
    const torsoGrad = ctx.createLinearGradient(sx, 54, sx, EXTRA_GROUND_Y);
    torsoGrad.addColorStop(0, '#9D174D');
    torsoGrad.addColorStop(0.55, '#7E22CE');
    torsoGrad.addColorStop(0.84, 'rgba(107, 33, 168, 0.45)');
    torsoGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 38, 152);
    ctx.quadraticCurveTo(sx - 42, 114, sx - 48, 82 + breathe);
    ctx.quadraticCurveTo(sx - 32, 56 + breathe, sx, 56 + breathe);
    ctx.quadraticCurveTo(sx + 32, 56 + breathe, sx + 48, 82 + breathe);
    ctx.quadraticCurveTo(sx + 40, 114, sx + 34, 152);
    ctx.closePath();
    ctx.fill();

    // Dark ink upper silhouette lines (leaving waist bottom blended cleanly into mist)
    ctx.beginPath();
    ctx.moveTo(sx - 39, 136);
    ctx.quadraticCurveTo(sx - 44, 108, sx - 48, 82 + breathe);
    ctx.quadraticCurveTo(sx - 32, 56 + breathe, sx, 56 + breathe);
    ctx.quadraticCurveTo(sx + 32, 56 + breathe, sx + 48, 82 + breathe);
    ctx.quadraticCurveTo(sx + 41, 108, sx + 36, 136);
    ctx.stroke();

    // Sculpted rounded pectoral muscles with top cel highlight
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#BE185D';
      ctx.beginPath();
      ctx.moveTo(sx + dir * 2, 66 + breathe);
      ctx.quadraticCurveTo(sx + dir * 22, 62 + breathe, sx + dir * 35, 76 + breathe);
      ctx.quadraticCurveTo(sx + dir * 32, 94 + breathe, sx + dir * 16, 94 + breathe);
      ctx.quadraticCurveTo(sx + dir * 4, 94 + breathe, sx + dir * 2, 84 + breathe);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cel highlight crescent on upper pec
      ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
      ctx.beginPath();
      ctx.ellipse(sx + dir * 17, 74 + breathe, 10, 4, dir * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Defined contoured abdominal segments fading gently toward waist mist
    ctx.strokeStyle = '#3B0764';
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 2; row++) {
      const ay = 95 + row * 16 + breathe;
      ctx.globalAlpha = row === 0 ? 0.92 : 0.65;
      for (const dir of [-1, 1]) {
        ctx.fillStyle = row === 0 ? '#9D174D' : '#86198F';
        ctx.beginPath();
        ctx.roundRect(sx + (dir === -1 ? -19 : 2), ay, 17, 13, 4);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Curved Spiked Pauldrons (smooth rounded deltoids + swept horn spikes)
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 2;
    for (const dir of [-1, 1]) {
      const px = sx + dir * 39;
      const py = 70 + breathe;
      ctx.fillStyle = '#A21CAF';
      ctx.beginPath();
      ctx.ellipse(px, py + 5, 19, 13, dir * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Deltoid muscle crease
      ctx.strokeStyle = '#500724';
      ctx.beginPath();
      ctx.arc(px, py + 7, 12, 0.3, Math.PI - 0.3);
      ctx.stroke();
      ctx.strokeStyle = '#2E0829';

      // Curved shoulder horn spike
      ctx.fillStyle = '#DB2777';
      ctx.beginPath();
      ctx.moveTo(px - dir * 4, py - 3);
      ctx.quadraticCurveTo(px + dir * 2, py - 15, px + dir * 10, py - 24);
      ctx.quadraticCurveTo(px + dir * 11, py - 11, px + dir * 6, py - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawBlazeLick(px + dir * 3, py - 8, 12, 20, dir + 5, 0.85);
    }

    // 4. Swept Wild Flame Hair + Sculpted Horned Oni/Tengu Mask!
    const hx = sx + 4;
    const hy = 38 + breathe;
    ctx.fillStyle = '#BE185D';
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 2;
    // Dynamic curved hair locks swept back-left
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy + 6);
    ctx.quadraticCurveTo(hx - 34, hy - 4, hx - 42, hy - 18);
    ctx.quadraticCurveTo(hx - 26, hy - 16, hx - 20, hy - 14);
    ctx.quadraticCurveTo(hx - 28, hy - 25, hx - 30, hy - 34);
    ctx.quadraticCurveTo(hx - 16, hy - 26, hx - 9, hy - 21);
    ctx.quadraticCurveTo(hx - 4, hy - 33, hx + 4, hy - 35);
    ctx.quadraticCurveTo(hx + 10, hy - 23, hx + 18, hy - 20);
    ctx.quadraticCurveTo(hx + 22, hy - 8, hx + 19, hy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Tengu/Oni skull jawline & cheek armor
    ctx.fillStyle = '#9D174D';
    ctx.beginPath();
    ctx.moveTo(hx - 15, hy - 12);
    ctx.quadraticCurveTo(hx + 2, hy - 17, hx + 18, hy - 10);
    ctx.quadraticCurveTo(hx + 23, hy + 3, hx + 13, hy + 18);
    ctx.quadraticCurveTo(hx + 2, hy + 22, hx - 10, hy + 18);
    ctx.quadraticCurveTo(hx - 18, hy + 4, hx - 15, hy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curved twin forehead Oni horns + Tengu nose ridge
    ctx.fillStyle = '#F472B6';
    for (const hOff of [-4, 8]) {
      ctx.beginPath();
      ctx.moveTo(hx + hOff - 2, hy - 10);
      ctx.quadraticCurveTo(hx + hOff, hy - 18, hx + hOff + 3, hy - 22);
      ctx.quadraticCurveTo(hx + hOff + 4, hy - 15, hx + hOff + 3, hy - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#701A75';
    ctx.beginPath();
    ctx.moveTo(hx + 4, hy - 4);
    ctx.lineTo(hx + 16, hy + 1);
    ctx.lineTo(hx + 4, hy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce dark almond eye sockets with glowing golden irises
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy - 7);
    ctx.lineTo(hx - 1, hy - 4);
    ctx.lineTo(hx - 3, hy);
    ctx.lineTo(hx - 11, hy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx + 14, hy - 7);
    ctx.lineTo(hx + 5, hy - 4);
    ctx.lineTo(hx + 7, hy);
    ctx.lineTo(hx + 15, hy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(hx - 6, hy - 5, 3, 2);
    ctx.fillRect(hx + 9, hy - 5, 3, 2);

    // Wide clenched Oni teeth grin!
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.roundRect(hx - 5, hy + 6, 19, 9, 3);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(hx - 3, hy + 7, 15, 7, 2);
    ctx.fill();
    ctx.strokeStyle = '#3B0764';
    ctx.lineWidth = 1;
    for (let tX = 0; tX < 4; tX++) {
      ctx.beginPath();
      ctx.moveTo(hx + tX * 4, hy + 7);
      ctx.lineTo(hx + tX * 4, hy + 14);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(hx - 3, hy + 10.5);
    ctx.lineTo(hx + 12, hy + 10.5);
    ctx.stroke();

    // 5. FULL Articulated Sword Arm (Shoulder -> Bicep -> Elbow + Fin -> Forearm Gauntlet -> Fist + Hilt!)
    const shoulderX = sx + 38;
    const shoulderY = 78 + breathe;
    const raiseAngle = lerp(-1.85, -1.25, raiseP);
    const armAngle = u < 0.34 ? raiseAngle : lerp(-1.25, 0.14, slashP);
    const elbowLen = 28;
    const forearmLen = 28;
    const elbowX = shoulderX + Math.cos(armAngle - 0.32) * elbowLen;
    const elbowY = shoulderY + Math.sin(armAngle - 0.32) * elbowLen;
    const wristX = elbowX + Math.cos(armAngle + 0.18) * forearmLen;
    const wristY = elbowY + Math.sin(armAngle + 0.18) * forearmLen;
    const swordAngle = u < 0.34 ? lerp(-2.2, -1.55, raiseP) : lerp(-1.55, 0.24, slashP);
    const bladeLen = Math.max(210, enemyX - wristX + 54);

    // Upper armored bicep connecting solidly into right pauldron
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(armAngle - 0.32);
    ctx.fillStyle = '#9D174D';
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.quadraticCurveTo(elbowLen * 0.5, -12, elbowLen + 4, -8);
    ctx.lineTo(elbowLen + 4, 8);
    ctx.quadraticCurveTo(elbowLen * 0.5, 11, -6, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cel highlight along upper bicep
    ctx.fillStyle = 'rgba(244, 114, 182, 0.32)';
    ctx.beginPath();
    ctx.ellipse(elbowLen * 0.45, -4, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sculpted Forearm Gauntlet + Hooked Flame Elbow-Fin Crest matching back arm
    ctx.save();
    ctx.translate(elbowX, elbowY);
    ctx.rotate(armAngle + 0.18);
    ctx.fillStyle = '#BE185D';
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 2;
    // Rounded elbow armor plate
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hooked elbow-fin crest
    ctx.fillStyle = '#9D174D';
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.quadraticCurveTo(-18, -24, -12, -34);
    ctx.quadraticCurveTo(-4, -22, 4, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Tapered forearm bracer
    ctx.fillStyle = '#9D174D';
    ctx.beginPath();
    ctx.moveTo(-2, -9);
    ctx.quadraticCurveTo(forearmLen * 0.5, -11, forearmLen + 2, -7);
    ctx.lineTo(forearmLen + 2, 8);
    ctx.quadraticCurveTo(forearmLen * 0.5, 11, -2, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Inner swirl highlight matching other arm
    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(forearmLen * 0.5, 0, 5.5, 0.2, Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();

    // Clenched Armored Fist + Katana Hilt/Tsuba + Extending Blazing Spirit Katana
    ctx.save();
    ctx.translate(wristX, wristY);
    ctx.rotate(swordAngle);

    // Wrapped katana handle (behind & through clenched fist)
    ctx.fillStyle = '#1E1B4B';
    ctx.strokeStyle = '#09090B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-22, -4, 34, 8, 2);
    ctx.fill();
    ctx.stroke();

    // Armored fist gripping the hilt (knuckles clearly drawn!)
    ctx.fillStyle = '#701A75';
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8, -9, 18, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 1.2;
    for (let k = -5; k <= 4; k += 4.5) {
      ctx.beginPath();
      ctx.moveTo(k, -7);
      ctx.lineTo(k, 7);
      ctx.stroke();
    }

    // Golden-magenta ornate tsuba guard
    ctx.fillStyle = '#F472B6';
    ctx.strokeStyle = '#2E0829';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(10, -13, 6, 26, 2);
    ctx.fill();
    ctx.stroke();

    // Sinuous Blazing Spirit Sword (outer magenta flame -> hot pink -> blazing white core!)
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#A21CAF';
    ctx.beginPath();
    ctx.moveTo(16, -12);
    for (let bx = 28; bx <= bladeLen; bx += 18) {
      const wave = Math.sin(t * 24 + bx * 0.13) * 4.5;
      ctx.quadraticCurveTo(bx - 9, -15 - wave, bx, -12 + wave * 0.6);
    }
    ctx.lineTo(bladeLen + 20, 0);
    for (let bx = bladeLen; bx >= 26; bx -= 18) {
      const wave = Math.cos(t * 22 + bx * 0.13) * 4.5;
      ctx.quadraticCurveTo(bx - 9, 14 + wave, bx - 16, 11 + wave * 0.6);
    }
    ctx.closePath();
    ctx.fill();

    // Mid hot pink plasma edge + smooth tapered katana white core
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.moveTo(18, -6);
    ctx.lineTo(bladeLen - 4, -4);
    ctx.lineTo(bladeLen + 14, 0);
    ctx.lineTo(bladeLen - 4, 4);
    ctx.lineTo(18, 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(20, -2.5);
    ctx.lineTo(bladeLen - 8, -1.8);
    ctx.lineTo(bladeLen + 10, 0);
    ctx.lineTo(bladeLen - 8, 1.8);
    ctx.lineTo(20, 2.5);
    ctx.closePath();
    ctx.fill();

    // Animated blaze tongues & drifting sparks dancing along the extended blade!
    for (let f = 0; f < 9; f++) {
      const fx = 28 + f * ((bladeLen - 34) / 9);
      drawBlazeLick(fx, -5, 13, 18 + (f % 3) * 6, f + 20, 0.88);
    }
    ctx.restore();

    // Swirling ground chakra blaze mist at Susanoo's waist
    for (let m = 0; m < 8; m++) {
      drawBlazeLick(sx - 46 + m * 13, EXTRA_GROUND_Y, 18, 16 + (m % 2) * 8, m + 40, 0.8);
    }
    ctx.restore();

    drawRiderSprite(ctx, sx, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.52) * 32 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.52 && u < 0.62,
    });

    // Sweeping vertical pink-white flame arc exploding upward over the enemy on cleave!
    if (u > 0.42) {
      const sp = Math.min(1, (u - 0.42) / 0.58);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, 1 - sp * 0.78);
      ctx.strokeStyle = '#C026D3';
      ctx.lineWidth = Math.max(3, 28 * (1 - sp * 0.55));
      ctx.beginPath();
      ctx.arc(enemyX - 18, EXTRA_GROUND_Y - 46, 56 + sp * 34, -1.6, 0.85);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2, 12 * (1 - sp * 0.6));
      ctx.beginPath();
      ctx.arc(enemyX - 14, EXTRA_GROUND_Y - 46, 54 + sp * 32, -1.5, 0.75);
      ctx.stroke();
      ctx.restore();
    }

    if (hit) {
      const ep = (u - 0.52) / 0.48;
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 26, 24 + ep * 165, 16 + ep * 115, '#F472B6', 1 - ep, 4);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 26, ep, debris);
    }
    drawBanner(ctx, 'ARMORED SUSANOO!!', '#F5D0FE');
    return true;
  }

  // ------------------------------------------------------------------
  // 14. ULTIMATE DRAGON (3-Headed Blue-Eyes Ultimate Burst Stream!)
  // ------------------------------------------------------------------
  if (kind === 'ultimate_dragon') {
    ensureDragonSprites();
    // Cosmic deep-sapphire lightning storm sky
    ctx.fillStyle = '#020617';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    const skyG = ctx.createRadialGradient(118, 86, 12, 118, 86, 240);
    skyG.addColorStop(0, 'rgba(96,165,250,0.58)');
    skyG.addColorStop(0.5, 'rgba(30,64,175,0.42)');
    skyG.addColorStop(1, 'rgba(2,6,23,0)');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, EXTRA_CW, EXTRA_CH);

    drawStreaks(ctx, t, '#1D4ED8', '#E0F2FE', 620, 32);
    drawGround(ctx, '#60A5FA', u * 160, '#020618');

    const drawW = 166;
    const drawH = Math.round((BEUD_CROP.sh / BEUD_CROP.sw) * drawW); // ~167px monumental height
    const appear = easeOutCubic(Math.min(1, Math.max(0, (u - 0.08) / 0.24)));
    const hover = Math.sin(t * 5.8) * 3;
    const dx = Math.round(lerp(6, 24, appear));
    const dy = Math.round(lerp(EXTRA_GROUND_Y - drawH + 34, 8, appear) + hover);
    const centerX = dx + drawW * 0.5;
    const centerY = dy + drawH * 0.5;

    // Brief 3-dragon Fusion vortex (u: 0..0.22) spiraling into the colossal 3-headed summon!
    if (u < 0.24) {
      const fp = u / 0.24;
      for (let i = 0; i < 3; i++) {
        const ang = t * 14 + (Math.PI * 2 * i) / 3;
        const rad = lerp(74, 4, easeInQuad(fp));
        drawDragonOrb(ctx, 110 + Math.cos(ang) * rad, 92 + Math.sin(ang) * rad * 0.65, 9, t);
      }
      drawRing(ctx, 110, 92, lerp(82, 16, fp), lerp(52, 10, fp), '#FFFFFF', 0.85, 2.5, t * 5);
    }

    // Summon light pillar & swirling triple fusion ground rings
    if (appear > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = u < 0.36 ? 0.55 : 0.28 + Math.sin(t * 18) * 0.08;
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(Math.round(centerX - 68 * appear), 0, Math.round(136 * appear), EXTRA_GROUND_Y);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(Math.round(centerX - 24 * appear), 0, Math.round(48 * appear), EXTRA_GROUND_Y);
      ctx.restore();

      drawRing(ctx, centerX, EXTRA_GROUND_Y + 2, 86 * appear, 16 * appear, '#60A5FA', 0.9, 2.5);
      drawRing(ctx, centerX, EXTRA_GROUND_Y + 2, 62 * appear, 11 * appear, '#FFFFFF', 0.72, 1.5);
      // Giant storm lightning halo crackling behind its towering wings
      drawSummonAuraGlow(ctx, centerX, centerY, 96, 92, 'rgba(224,242,254,0.9)', 'rgba(37,99,235,0.52)', 0.62 + Math.sin(t * 18) * 0.14);
      for (let b = 0; b < 3; b++) {
        const bx = centerX + Math.sin(t * 8 + b * 2.1) * 72;
        drawBolt(ctx, bx, 0, centerX + (b - 1) * 34, EXTRA_GROUND_Y - 12, '#7DD3FC', Math.floor(t * 20) + b * 7, 5, 11, 1.6);
      }
    }

    const firing = u > 0.38;
    const charging = u > 0.16 && !firing;
    const shake = firing ? Math.sin(t * 72) * 1.8 : 0;

    // Towering 3-headed Blue-Eyes Ultimate Dragon sprite (clean dark-navy outlines!)
    if (appear > 0.01) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = Math.min(1, appear * 1.35);
      if (beudSpriteCanvas) {
        ctx.drawImage(beudSpriteCanvas, Math.round(dx + shake), Math.round(dy), drawW, drawH);
      } else {
        // Fallback: 3-headed procedural silhouette
        drawDragonWings(ctx, dx + 82, dy + 62, appear * 1.25, '#F8FAFC', '#60A5FA');
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(dx + 56, dy + 56, 46, 72);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(dx + 66, dy + 60, 28, 64);
        drawWhiteDragonHead(ctx, dx + 132, dy + 42, firing ? 1 : 0.2, 1.0);
        drawWhiteDragonHead(ctx, dx + 114, dy + 72, firing ? 1 : 0.2, 1.05);
        drawWhiteDragonHead(ctx, dx + 74, dy + 96, firing ? 1 : 0.2, 1.0);
      }
      ctx.restore();
    }

    // Exact mouth coordinates for ALL 3 HEADS measured from eye & red-mouth clusters:
    //   1. Top-Right head:  eye (0.905, 0.292) -> mouth (0.955, 0.355)
    //   2. Center head:     eye (0.710, 0.438) -> mouth (0.775, 0.510)
    //   3. Lower-Left head: eye (0.406, 0.586), red mouth (0.459, 0.664)
    const heads = [
      { x: dx + drawW * 0.955 + shake, y: dy + drawH * 0.355 },
      { x: dx + drawW * 0.775 + shake, y: dy + drawH * 0.510 },
      { x: dx + drawW * 0.465 + shake, y: dy + drawH * 0.665 },
    ];

    // Rider standing heroically below-left commanding the triple fusion dragon
    drawRiderSprite(ctx, 22, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode, lunge: 0.22 });
    if (pet) drawPetSprite(ctx, 8, EXTRA_GROUND_Y - 12, pet, t, 0.8);

    const targetX = enemyX + 14;
    const targetY = EXTRA_GROUND_Y - 32;
    const hitRecoil = firing ? Math.min(20, (u - 0.38) * 38) : 0;
    drawMonsterSprite(ctx, targetX + hitRecoil, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: firing,
      silhouette: u > 0.42 && u < 0.56,
    });

    // Charge phase: all 3 dragon mouths ignite simultaneously with crackling arcs!
    if (charging && appear > 0.2) {
      const cp = (u - 0.16) / 0.22;
      const orbR = lerp(3, 12, easeOutCubic(Math.min(1, cp))) + Math.sin(t * 50) * 1.6;
      for (const h of heads) {
        drawDragonOrb(ctx, h.x, h.y, orbR, t);
      }
      // Arcing energy linking all 3 roaring heads together
      drawBolt(ctx, heads[0].x, heads[0].y, heads[1].x, heads[1].y, '#E0F2FE', Math.floor(t * 28), 4, 6, 1.5);
      drawBolt(ctx, heads[1].x, heads[1].y, heads[2].x, heads[2].y, '#7DD3FC', Math.floor(t * 28) + 5, 4, 6, 1.5);
    }

    // Firing phase: TRIPLE CONVERGING blinding Burst Stream beams!
    if (firing) {
      const fp = (u - 0.38) / 0.62;
      const bw = fp < 0.78 ? 17 + Math.sin(t * 62) * 3.5 : lerp(18, 3, (fp - 0.78) / 0.22);
      const endFrac = fp < 0.08 ? fp / 0.08 : 1;

      heads.forEach((h, idx) => {
        const ex = lerp(h.x, targetX + hitRecoil + 8, endFrac);
        const ey = lerp(h.y, targetY + (idx - 1) * 5, endFrac);
        drawDragonBurstBeam(ctx, h.x, h.y, ex, ey, bw, idx * 7 + 1, t);
        drawDragonOrb(ctx, h.x, h.y, 9 + Math.sin(t * 52 + idx) * 2, t);
      });

      // Massive triple-convergence supernova blast on the enemy!
      if (fp > 0.07) {
        const ip = (fp - 0.07) / 0.93;
        drawSummonAuraGlow(
          ctx,
          targetX + hitRecoil,
          targetY,
          82 + ip * 68,
          68 + ip * 56,
          '#FFFFFF',
          'rgba(56,189,248,0.92)',
          1 - ip * 0.38
        );
        // Vertical light pillar erupting at impact
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.max(0, 0.78 - ip * 0.52);
        const colW = 36 + Math.sin(t * 40) * 8;
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(Math.round(targetX + hitRecoil - colW), 0, Math.round(colW * 2), EXTRA_CH);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(targetX + hitRecoil - colW * 0.42), 0, Math.round(colW * 0.84), EXTRA_CH);
        ctx.restore();

        drawRing(ctx, targetX + hitRecoil, targetY, 24 + ip * 155, 18 + ip * 122, '#FFFFFF', 1 - ip * 0.55, 5);
        drawRing(ctx, targetX + hitRecoil, targetY, 16 + ip * 112, 12 + ip * 86, '#60A5FA', 1 - ip * 0.5, 3);
        drawDebris(ctx, targetX + hitRecoil, targetY, ip, debris);
      }
    }

    drawBanner(ctx, 'ULTIMATE BURST STREAM!!', '#FFFFFF');
    return true;
  }

  // ==================================================================
  // 5 NEW LIGHTNING (PETIR) OVERDRIVES
  // ==================================================================

  // Helper: Draw Rider floating mid-air with feet dangling down & flowing scarf
  const drawFloatingStormRider = (cx: number, cy: number, auraColor = '#FACC15') => {
    const p = skin.palette;
    const hover = Math.sin(t * 7.5) * 4;
    const rx = Math.round(cx);
    const ry = Math.round(cy + hover);

    // Blazing golden aura halo & rising flames behind floating Rider
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const ang = t * 4 + (Math.PI * 2 * i) / 6;
      const fx = rx + Math.cos(ang) * 20;
      const fy = ry - 6 + Math.sin(ang) * 26;
      ctx.fillStyle = i % 2 === 0 ? auraColor : '#FFFFFF';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(Math.round(fx - 3), Math.round(fy - 8), 6, 16);
    }
    const g = ctx.createRadialGradient(rx, ry - 4, 4, rx, ry - 4, 42);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.35, auraColor);
    g.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(rx, ry - 4, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Flowing billowing scarf waving violently in storm wind
    ctx.save();
    ctx.translate(rx, ry);
    const w1 = Math.round(Math.sin(t * 22) * 5);
    const w2 = Math.round(Math.cos(t * 26) * 6);
    ctx.fillStyle = p.scarfShade;
    ctx.fillRect(-46, -12 + w2, 22, 6);
    ctx.fillRect(-28, -14 + w1, 16, 6);
    ctx.fillStyle = p.scarf;
    ctx.fillRect(-38, -10 + w1, 18, 5);
    ctx.fillRect(-18, -14, 14, 5);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-44, -12 + w2, 8, 2);

    // Floating torso
    ctx.fillStyle = p.suitDark;
    ctx.fillRect(-8, -10, 16, 18);
    ctx.fillStyle = p.armorMain;
    ctx.fillRect(-9, -12, 18, 12);
    ctx.fillStyle = p.armorHighlight;
    ctx.fillRect(-6, -12, 12, 3);
    // Belt glowing bright
    ctx.fillStyle = p.beltBand;
    ctx.fillRect(-7, 4, 14, 5);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-3, 4, 6, 5);

    // Arms raised/spread channeling storm lightning
    ctx.fillStyle = p.suitDark;
    ctx.fillRect(-18, -12, 10, 5);
    ctx.fillRect(8, -14, 12, 5);
    ctx.fillStyle = p.whiteTrim;
    ctx.fillRect(-22, -14, 6, 5);
    ctx.fillRect(18, -17, 6, 5);

    // Legs dangling gracefully downward with pointed boots floating above ground!
    ctx.fillStyle = p.suitDark;
    ctx.fillRect(-7, 9, 6, 14);
    ctx.fillRect(2, 9, 6, 16);
    ctx.fillStyle = p.armorMain;
    ctx.fillRect(-7, 15, 6, 8);
    ctx.fillRect(2, 17, 6, 8);
    // Pointed boots dangling downward
    ctx.fillStyle = '#18181B';
    ctx.fillRect(-8, 23, 7, 6);
    ctx.fillRect(1, 25, 7, 6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-7, 28, 6, 2);
    ctx.fillRect(2, 30, 6, 2);

    // Rider helmet & glowing visor gazing down at enemy
    ctx.fillStyle = p.armorMain;
    ctx.fillRect(-7, -25, 14, 13);
    ctx.fillStyle = p.armorHighlight;
    ctx.fillRect(-5, -25, 10, 3);
    ctx.fillStyle = p.visor;
    ctx.fillRect(-1, -21, 7, 5);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(1, -20, 5, 3);

    // Electric arcs crackling off floating feet
    drawBolt(ctx, -5, 29, -12, 48, '#FEF08A', Math.floor(t * 24), 4, 5, 1.5);
    drawBolt(ctx, 5, 31, 12, 50, '#FACC15', Math.floor(t * 24) + 3, 4, 5, 1.5);
    ctx.restore();
  };

  // Helper: Draw swirling warm desert-earth clouds (matches Earth reference shots)
  const drawEarthSwirls = (alpha = 0.28) => {
    ctx.save();
    ctx.strokeStyle = '#7C5A34';
    ctx.lineWidth = 6;
    ctx.globalAlpha = alpha;
    const ox = Math.sin(t * 0.9) * 8;
    ctx.beginPath();
    ctx.arc(36 + ox, 32, 36, 0.2, Math.PI * 1.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(356 - ox, 196, 44, Math.PI * 0.85, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();
  };

  // ------------------------------------------------------------------
  // 15. VOLT TEMPEST (Floating Rider + Golden Aura + Lightning Barrage!)
  // ------------------------------------------------------------------
  if (kind === 'lightning_barrage') {
    drawStreaks(ctx, t, '#CA8A04', '#FEF08A', 700, 26);
    drawGround(ctx, '#FACC15', 0, '#0D0A02');

    // Heavy golden-rimmed storm clouds across top
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1C1917' : '#292524';
      ctx.beginPath();
      ctx.arc(28 + i * 50, 20 + (i % 2) * 8, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    const hitPulse = u > 0.14 && Math.floor(t * 14) % 2 === 0;
    // Rapid golden lightning bolts raining down continuously on the enemy!
    if (u > 0.08) {
      const boltCount = Math.min(7, 2 + Math.floor(u * 7));
      for (let b = 0; b < boltCount; b++) {
        const bx = enemyX - 52 + ((b * 37) % 104);
        const phase = ((t * 6.5 + b * 0.37) % 1);
        if (phase < 0.72) {
          drawBolt(ctx, bx + ((b % 2) * 18 - 9), 18, bx, EXTRA_GROUND_Y - 2, b % 2 === 0 ? '#FACC15' : '#FEF9C3', Math.floor(t * 22) + b * 5, 7, 13, b === boltCount - 1 ? 5 : 3);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(250,204,21,0.35)';
          ctx.fillRect(bx - 12, EXTRA_GROUND_Y - 12, 24, 14);
          ctx.restore();
        }
      }
    }

    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.1,
      silhouette: hitPulse && u > 0.2 && u < 0.85,
    });

    // Articulated Floating Storm Rider channeling the golden lightning barrage!
    const stormPulse = Math.sin(t * 14);
    const stormRig = drawRiggedRider(ctx, 88, 86, skin, {
      hipY: Math.sin(t * 7.5) * 4,
      bodyLean: -0.14 + Math.sin(t * 4) * 0.08,
      headTilt: -0.1 + stormPulse * 0.05,
      backShoulder: -0.55 + Math.sin(t * 8.5) * 0.28,
      backElbow: 0.35 + Math.cos(t * 9) * 0.12,
      frontShoulder: 1.9 + stormPulse * 0.36,
      frontElbow: 0.22 + Math.sin(t * 12) * 0.16,
      backHip: -0.1,
      backKnee: -0.25,
      frontHip: 0.25,
      frontKnee: -0.3,
      t,
      scarfIntensity: 1.85,
      auraColor: '#FACC15',
      hideEquipment: true,
      handGlow: '#FEF08A',
    });
    // Crackling arc crackling off raised casting hand (not from feet!)
    if (u > 0.08) {
      drawBolt(
        ctx,
        stormRig.rightHand.x,
        stormRig.rightHand.y,
        enemyX,
        EXTRA_GROUND_Y - 64,
        '#FEF08A',
        Math.floor(t * 24),
        6,
        14,
        2
      );
    }

    if (u > 0.65) {
      const ep = (u - 0.65) / 0.35;
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 28, 22 + ep * 150, 14 + ep * 96, '#FEF08A', 1 - ep, 4);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 28, ep, debris);
    }
    if (hitPulse && u > 0.25 && u < 0.78) {
      ctx.fillStyle = 'rgba(254,249,195,0.12)';
      ctx.fillRect(0, 0, EXTRA_CW, EXTRA_CH);
    }
    drawBanner(ctx, 'VOLT TEMPEST: BARRAGE!', '#FEF08A');
    return true;
  }

  // ------------------------------------------------------------------
  // 16. CALL OF RAI (Summon Raijin Thunder God + Drum Ring + Bolt!)
  // ------------------------------------------------------------------
  if (kind === 'rai_summon') {
    drawStreaks(ctx, t, '#A16207', '#FEF08A', 520, 22);
    drawGround(ctx, '#FACC15', 0, '#0C0903');

    const appear = Math.min(1, u / 0.28);
    const firing = u > 0.38;
    const raiX = 118;
    const raiY = lerp(110, 68, easeOutCubic(appear));

    // Sacred floating Tomoe Taiko Drum Ring behind Rai!
    ctx.save();
    ctx.translate(raiX, raiY + 10);
    ctx.globalAlpha = appear;
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.stroke();
    for (let d = 0; d < 8; d++) {
      const ang = t * 1.4 + (Math.PI * 2 * d) / 8;
      const dx = Math.cos(ang) * 50;
      const dy = Math.sin(ang) * 50;
      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.arc(dx, dy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(dx, dy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Raijin / Rai Thunder Spirit Avatar (pixel-art fierce golden silhouette)
    ctx.save();
    ctx.globalAlpha = appear;
    ctx.fillStyle = '#78350F';
    ctx.fillRect(raiX - 24, raiY - 12, 48, 46);
    ctx.fillStyle = '#CA8A04';
    ctx.fillRect(raiX - 20, raiY - 8, 40, 38);
    // Broad glowing shoulders & armor scarf
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(raiX - 30, raiY - 10, 12, 22);
    ctx.fillRect(raiX + 18, raiY - 10, 12, 22);
    // Oni/Thunder God head + horns
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(raiX - 14, raiY - 34, 28, 24);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(raiX - 18, raiY - 46, 7, 14);
    ctx.fillRect(raiX + 11, raiY - 46, 7, 14);
    // Fierce blazing white-yellow eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(raiX - 9, raiY - 24, 6, 4);
    ctx.fillRect(raiX + 3, raiY - 24, 6, 4);
    // Glowing electric chest emblem
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(raiX - 5, raiY + 4, 10, 10);
    ctx.restore();

    // Rider standing heroically below Rai
    drawRiderSprite(ctx, 56, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });

    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: firing,
      silhouette: u > 0.42 && u < 0.56,
    });

    // Colossal Golden Judgement Bolt hurled from Rai to the enemy!
    if (firing) {
      const fp = (u - 0.38) / 0.62;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawBolt(ctx, raiX + 26, raiY + 4, enemyX, EXTRA_GROUND_Y - 28, '#FACC15', Math.floor(t * 28), 8, 16, 12);
      drawBolt(ctx, enemyX + 10, 12, enemyX, EXTRA_GROUND_Y - 10, '#FEF08A', Math.floor(t * 24) + 2, 7, 18, 9);
      ctx.restore();
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 28, 26 + fp * 145, 18 + fp * 108, '#FEF08A', 1 - fp * 0.5, 5);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 28, fp, debris);
      if (fp < 0.14) {
        ctx.fillStyle = `rgba(255,255,255,${(1 - fp / 0.14) * 0.55})`;
        ctx.fillRect(0, 0, EXTRA_CW, EXTRA_CH);
      }
    }

    drawBanner(ctx, 'CALL OF RAI: JUDGEMENT!', '#FFFFFF');
    return true;
  }

  // ------------------------------------------------------------------
  // 17. FLASH BISECT (High-Speed Cut -> Enemy PHYSICALLY Splits in Two!)
  // ------------------------------------------------------------------
  if (kind === 'flash_bisect') {
    drawStreaks(ctx, t, '#CA8A04', '#FFFFFF', u < 0.28 ? 160 : 940, u < 0.28 ? 16 : 36);
    drawGround(ctx, '#FACC15', 0, '#070602');

    const cutY = EXTRA_GROUND_Y - 34;
    const dashed = u >= 0.28;
    const splitOpen = u >= 0.48;
    const splitP = splitOpen ? Math.min(1, (u - 0.48) / 0.45) : 0;

    // Rider dashes cleanly across the enemy at godspeed!
    const riderX = !dashed
      ? 64
      : u < 0.36
      ? lerp(64, 344, easeOutCubic((u - 0.28) / 0.08))
      : 344;

    // Enemy: intact before split, ACTUALLY BISECTED into 2 sliding halves after!
    if (!splitOpen) {
      drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t * (dashed ? 0.1 : 1), {
        scale: enemyScale,
        hurt: dashed,
        silhouette: u >= 0.31 && u < 0.38,
      });
    } else {
      const slideX = easeOutCubic(splitP) * 28;
      const slideY = easeOutCubic(splitP) * 14;

      // Top-right diagonal half drifting upward/right
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(EXTRA_CW, 0);
      ctx.lineTo(EXTRA_CW, cutY - 14);
      ctx.lineTo(0, cutY + 38);
      ctx.closePath();
      ctx.clip();
      drawMonsterSprite(ctx, enemyX + slideX, EXTRA_GROUND_Y - 30 - slideY, enemy, t * 0.05, {
        scale: enemyScale,
        hurt: true,
        silhouette: splitP < 0.18,
      });
      ctx.restore();

      // Bottom-left diagonal half drifting downward/left
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, cutY + 38);
      ctx.lineTo(EXTRA_CW, cutY - 14);
      ctx.lineTo(EXTRA_CW, EXTRA_CH);
      ctx.lineTo(0, EXTRA_CH);
      ctx.closePath();
      ctx.clip();
      drawMonsterSprite(ctx, enemyX - slideX * 0.75, EXTRA_GROUND_Y - 30 + slideY * 0.45, enemy, t * 0.05, {
        scale: enemyScale,
        hurt: true,
        silhouette: splitP < 0.18,
      });
      ctx.restore();

      // Blazing crackle seam tearing open between the two split halves!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = Math.max(2, (1 - splitP * 0.65) * 12);
      ctx.beginPath();
      ctx.moveTo(enemyX - 95, cutY + 26);
      ctx.lineTo(enemyX + 95, cutY - 26);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, (1 - splitP * 0.65) * 5);
      ctx.stroke();
      ctx.restore();
      drawDebris(ctx, enemyX, cutY, splitP, debris);
    }

    drawRiderSprite(ctx, riderX, EXTRA_GROUND_Y - 39, skin, weapon, t, {
      aura,
      shield,
      eyeSwordMode,
      lunge: dashed && u < 0.36 ? 0.95 : 0,
    });

    // Razor golden-white lightning flash cut line slashing diagonally across the whole frame!
    if (dashed && u < 0.78) {
      const lineAlpha = u < 0.56 ? 1 : 1 - (u - 0.56) / 0.22;
      ctx.save();
      ctx.globalAlpha = lineAlpha;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = splitOpen ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(20, cutY + 38);
      ctx.lineTo(364, cutY - 14);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = splitOpen ? 3 : 1.5;
      ctx.stroke();
      drawBolt(ctx, 180, cutY + 12, 340, cutY - 10, '#FEF08A', Math.floor(t * 28), 7, 9, 2);
      ctx.restore();
    }

    if (u >= 0.28 && u < 0.35) {
      ctx.fillStyle = `rgba(255,255,255,${(1 - (u - 0.28) / 0.07) * 0.6})`;
      ctx.fillRect(0, 0, EXTRA_CW, EXTRA_CH);
    }
    drawBanner(ctx, 'FLASH BISECT!!', '#FEF08A');
    return true;
  }

  // ------------------------------------------------------------------
  // 18. THUNDER PILLARS (5 Massive Vertical Sky-to-Ground Bolts!)
  // ------------------------------------------------------------------
  if (kind === 'thunder_pillar') {
    drawStreaks(ctx, t, '#0284C7', '#FACC15', 420, 20);
    drawGround(ctx, '#FACC15', 0, '#040812');

    // Swirling stormy sky dome
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0F172A' : '#1E293B';
      ctx.beginPath();
      ctx.arc(i * 48, 18 + (i % 2) * 10, 32, 0, Math.PI * 2);
      ctx.fill();
    }

    drawRiderSprite(ctx, 62, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.22,
      silhouette: u > 0.4 && Math.floor(t * 16) % 2 === 0,
    });

    const pillarXs = [180, 226, 272, 318, 290];
    pillarXs.forEach((px, idx) => {
      const start = 0.08 + idx * 0.14;
      if (u < start) return;
      const pp = Math.min(1, (u - start) / 0.34);
      const pw = pp < 0.72 ? (idx === 4 ? 44 : 26) + Math.sin(t * 48 + idx) * 5 : lerp(36, 4, (pp - 0.72) / 0.28);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#0284C7';
      ctx.globalAlpha = 0.72 * (1 - pp * 0.3);
      ctx.fillRect(Math.round(px - pw * 0.72), 0, Math.round(pw * 1.44), EXTRA_GROUND_Y);
      ctx.fillStyle = '#FACC15';
      ctx.globalAlpha = 0.9 * (1 - pp * 0.25);
      ctx.fillRect(Math.round(px - pw * 0.48), 0, Math.round(pw * 0.96), EXTRA_GROUND_Y);
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.95;
      ctx.fillRect(Math.round(px - pw * 0.2), 0, Math.round(pw * 0.4), EXTRA_GROUND_Y);
      drawBolt(ctx, px, 0, px, EXTRA_GROUND_Y, '#FEF9C3', Math.floor(t * 24) + idx * 9, 8, 14, 2.5);
      ctx.restore();

      drawRing(ctx, px, EXTRA_GROUND_Y - 2, 12 + pp * 46, 5 + pp * 16, '#FEF08A', 1 - pp, 3);
    });

    if (u > 0.7) {
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 26, (u - 0.7) / 0.3, debris);
    }
    drawBanner(ctx, 'THUNDER PILLARS!!', '#FEF08A');
    return true;
  }

  // ------------------------------------------------------------------
  // 19. VOLTAIC DASH (Plasma Zigzag Ricochet + Dive-Bomb!)
  // ------------------------------------------------------------------
  if (kind === 'volt_chariot') {
    drawStreaks(ctx, t, '#D97706', '#FEF08A', 860, 32);
    drawGround(ctx, '#FACC15', u * 480, '#0C0801');

    const pts = [
      { x: 64, y: EXTRA_GROUND_Y - 38 },
      { x: 332, y: 74 },
      { x: 204, y: 124 },
      { x: 342, y: 128 },
      { x: 274, y: 38 },
      { x: enemyX - 10, y: EXTRA_GROUND_Y - 36 },
    ];
    const segCount = pts.length - 1;
    const raw = Math.min(segCount - 0.001, Math.max(0, u * (segCount + 0.85)));
    const idx = Math.floor(raw);
    const localP = raw - idx;
    const riderX = u > 0.82 ? pts[pts.length - 1].x : lerp(pts[idx].x, pts[Math.min(pts.length - 1, idx + 1)].x, easeInOutQuad(localP));
    const riderY = u > 0.82 ? pts[pts.length - 1].y : lerp(pts[idx].y, pts[Math.min(pts.length - 1, idx + 1)].y, easeInOutQuad(localP));

    // Glowing plasma rails left along every zigzag bounce!
    for (let i = 0; i <= idx && i < segCount; i++) {
      const a = pts[i];
      const b = i === idx && u <= 0.82 ? { x: riderX, y: riderY } : pts[i + 1];
      drawBolt(ctx, a.x, a.y, b.x, b.y, '#FACC15', Math.floor(t * 22) + i * 7, 5, 8, 5);
    }

    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.2,
      silhouette: u > 0.72 && u < 0.82,
    });

    // Rider wrapped in blazing golden plasma orb!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const orb = ctx.createRadialGradient(riderX, riderY + 10, 4, riderX, riderY + 10, 32);
    orb.addColorStop(0, '#FFFFFF');
    orb.addColorStop(0.5, '#FACC15');
    orb.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(riderX, riderY + 10, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawRiderSprite(ctx, Math.round(riderX), Math.round(riderY), skin, weapon, t * 2, {
      aura,
      shield,
      eyeSwordMode,
      lunge: 0.85,
    });

    if (u > 0.74) {
      const ep = (u - 0.74) / 0.26;
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 24, 22 + ep * 155, 12 + ep * 88, '#FEF08A', 1 - ep, 5);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 26, ep, debris);
    }
    drawBanner(ctx, 'VOLTAIC RAIL-DASH!!', '#FEF08A');
    return true;
  }

  // ==================================================================
  // 5 NEW EARTH (TANAH) OVERDRIVES
  // ==================================================================

  // ------------------------------------------------------------------
  // 20. TWIN PALM CRUSH (2 Giant Open Palms Slam & Clap Enemy Flat!)
  // ------------------------------------------------------------------
  if (kind === 'twin_palm_crush') {
    // Warm desert ochre backdrop
    ctx.fillStyle = '#C99A63';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawEarthSwirls(0.32);
    drawGround(ctx, '#78350F', 0, '#5B3A1D');

    const drawGiantPalm = (px: number, py: number, flip: 1 | -1) => {
      ctx.save();
      ctx.translate(Math.round(px), Math.round(py));
      ctx.scale(flip, 1);
      // Thick stone wrist & forearm
      ctx.fillStyle = '#57361C';
      ctx.fillRect(-46, -18, 28, 36);
      ctx.fillStyle = '#8C5B31';
      ctx.fillRect(-44, -14, 24, 28);
      // Colossal flat open palm slab facing right
      ctx.fillStyle = '#452812';
      ctx.fillRect(-20, -34, 24, 68);
      ctx.fillStyle = '#A87443';
      ctx.fillRect(-17, -31, 18, 62);
      ctx.fillStyle = '#D4A36E';
      ctx.fillRect(-12, -26, 8, 52);
      // 5 wide spread fingers
      const fingerYs = [-34, -18, -2, 14, 28];
      for (const fy of fingerYs) {
        ctx.fillStyle = '#452812';
        ctx.fillRect(2, fy - 4, 10, 10);
        ctx.fillStyle = '#C48F58';
        ctx.fillRect(3, fy - 2, 7, 6);
      }
      // Glowing golden seal rune in center of palm
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-10, -6, 6, 12);
      ctx.restore();
    };

    const slamP = u < 0.28 ? 0 : Math.min(1, (u - 0.28) / 0.22);
    const clapped = u >= 0.5;
    const hold = clapped ? Math.max(0, 1 - (u - 0.5) / 0.5) : 0;
    const leftPalmX = clapped ? enemyX - 18 : lerp(128, enemyX - 24, easeInQuad(slamP));
    const rightPalmX = clapped ? enemyX + 18 : lerp(374, enemyX + 24, easeInQuad(slamP));
    const palmY = EXTRA_GROUND_Y - 40;

    drawRiggedRider(ctx, 56, EXTRA_GROUND_Y - 22, skin, {
      hipY: 1,
      bodyLean: lerp(0.05, 0.32, slamP),
      headTilt: -0.06,
      backShoulder: lerp(0.5, 1.48, slamP),
      backElbow: lerp(0.6, 0.08, slamP),
      frontShoulder: lerp(0.6, 1.56, slamP),
      frontElbow: lerp(0.55, 0.05, slamP),
      backHip: -0.36,
      backKnee: -0.22,
      frontHip: 0.42,
      frontKnee: -0.26,
      t,
      scarfIntensity: 1.5,
      auraColor: '#F59E0B',
      hideEquipment: true,
      handGlow: '#FEF08A',
    });

    // Enemy squashed flat when palms clap together!
    ctx.save();
    ctx.translate(enemyX, EXTRA_GROUND_Y - 30);
    if (clapped) {
      ctx.scale(0.32, 1.32);
    }
    drawMonsterSprite(ctx, 0, 0, enemy, t, {
      scale: enemyScale,
      hurt: clapped,
      silhouette: u >= 0.5 && u < 0.58,
    });
    ctx.restore();

    drawGiantPalm(leftPalmX, palmY, 1);
    drawGiantPalm(rightPalmX, palmY, -1);

    if (clapped) {
      const ep = (u - 0.5) / 0.5;
      // Big expanding dust & golden clap shockwave
      drawRing(ctx, enemyX, palmY, 16 + ep * 120, 44 + ep * 95, '#FEF3C7', 1 - ep, 6);
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 4, 24 + ep * 140, 10 + ep * 32, '#D4A36E', 1 - ep, 5);
      for (let i = 0; i < 12; i++) {
        const dx = enemyX + Math.cos(i * 0.52) * ep * 92;
        const dy = palmY + Math.sin(i * 0.52) * ep * 64;
        ctx.fillStyle = i % 2 === 0 ? '#78350F' : '#FDE68A';
        ctx.globalAlpha = 1 - ep;
        ctx.fillRect(Math.round(dx), Math.round(dy), 7, 7);
      }
      ctx.globalAlpha = 1;
      if (hold > 0.85) {
        ctx.fillStyle = 'rgba(255,248,220,0.48)';
        ctx.fillRect(0, 0, EXTRA_CW, EXTRA_CH);
      }
    }

    drawBanner(ctx, 'TWIN PALM CRUSH!!', '#FEF3C7');
    return true;
  }

  // ------------------------------------------------------------------
  // 21. EARTH SMASH (Fist Slams Floor -> Golden Cracks & White-Gold Blast!)
  // ------------------------------------------------------------------
  if (kind === 'earth_smash') {
    ctx.fillStyle = '#C99A63';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawEarthSwirls(0.36);
    drawGround(ctx, '#92400E', 0, '#6B4423');

    const smashed = u >= 0.28;
    const heroX = smashed ? 118 : lerp(58, 118, easeInQuad(u / 0.28));

    // Articulated Rider drops low & slams hand straight into the earth (weapon/shield hidden)!
    drawRiggedRider(ctx, heroX, EXTRA_GROUND_Y - (smashed ? 17 : 22), skin, {
      hipY: smashed ? 3 : 0,
      bodyLean: smashed ? 0.52 : -0.1,
      headTilt: smashed ? 0.16 : -0.05,
      backShoulder: smashed ? -0.75 : -0.45,
      backElbow: 0.45,
      frontShoulder: smashed ? 0.25 : 2.35,
      frontElbow: smashed ? 0.12 : 0.25,
      backHip: smashed ? -0.68 : -0.25,
      backKnee: smashed ? -0.58 : -0.22,
      frontHip: smashed ? 0.72 : 0.3,
      frontKnee: smashed ? -0.82 : -0.22,
      t,
      scarfIntensity: smashed ? 1.85 : 1.2,
      auraColor: smashed ? '#F59E0B' : undefined,
      hideEquipment: true,
      handGlow: '#FDE68A',
    });

    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: smashed,
      silhouette: u > 0.34 && u < 0.44,
    });

    if (smashed) {
      const sp = (u - 0.28) / 0.72;
      const blastX = 212;
      const blastH = Math.round(lerp(24, 152, easeOutCubic(Math.min(1, sp * 1.9))) * (sp > 0.72 ? 1 - (sp - 0.72) / 0.28 : 1));
      const blastW = Math.round(lerp(36, 154, easeOutCubic(Math.min(1, sp * 1.6))));

      // Glowing golden-orange fracture fissures cracking left & right across ground!
      ctx.save();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(blastX, EXTRA_GROUND_Y);
      ctx.lineTo(130, EXTRA_GROUND_Y + 6);
      ctx.lineTo(68, EXTRA_GROUND_Y - 2);
      ctx.lineTo(10, EXTRA_GROUND_Y + 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(blastX, EXTRA_GROUND_Y);
      ctx.lineTo(278, EXTRA_GROUND_Y + 12);
      ctx.lineTo(342, EXTRA_GROUND_Y - 2);
      ctx.lineTo(384, EXTRA_GROUND_Y + 6);
      ctx.stroke();
      ctx.strokeStyle = '#FEF9C3';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();

      // Massive jagged white-yellow-orange seismic eruption plume (faithful to image_8e586dad.png!)
      const drawFlamePlume = (w: number, h: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(blastX - w * 0.52, EXTRA_GROUND_Y + 4);
        ctx.lineTo(blastX - w * 0.65, EXTRA_GROUND_Y - h * 0.42);
        ctx.lineTo(blastX - w * 0.42, EXTRA_GROUND_Y - h * 0.35);
        ctx.lineTo(blastX - w * 0.36, EXTRA_GROUND_Y - h * 0.85);
        ctx.lineTo(blastX - w * 0.16, EXTRA_GROUND_Y - h * 0.56);
        ctx.lineTo(blastX, EXTRA_GROUND_Y - h);
        ctx.lineTo(blastX + w * 0.18, EXTRA_GROUND_Y - h * 0.58);
        ctx.lineTo(blastX + w * 0.38, EXTRA_GROUND_Y - h * 0.86);
        ctx.lineTo(blastX + w * 0.42, EXTRA_GROUND_Y - h * 0.35);
        ctx.lineTo(blastX + w * 0.66, EXTRA_GROUND_Y - h * 0.44);
        ctx.lineTo(blastX + w * 0.52, EXTRA_GROUND_Y + 4);
        ctx.closePath();
        ctx.fill();
      };
      drawFlamePlume(blastW, blastH, '#EA580C');
      drawFlamePlume(blastW * 0.82, blastH * 0.88, '#FACC15');
      drawFlamePlume(blastW * 0.56, blastH * 0.72, '#FFFFFF');

      // Jagged crimson base spikes at impact center
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(blastX - 42, EXTRA_GROUND_Y + 2);
      ctx.lineTo(blastX - 24, EXTRA_GROUND_Y - 22);
      ctx.lineTo(blastX - 10, EXTRA_GROUND_Y - 6);
      ctx.lineTo(blastX + 12, EXTRA_GROUND_Y - 24);
      ctx.lineTo(blastX + 44, EXTRA_GROUND_Y + 2);
      ctx.closePath();
      ctx.fill();

      drawDebris(ctx, blastX, EXTRA_GROUND_Y - 20, sp, debris);
    }

    drawBanner(ctx, 'EARTH SMASH: FISSURE!!', '#FEF08A');
    return true;
  }

  // ------------------------------------------------------------------
  // 22. GOLEM RUSH (Giant Muscular Stone Golem Charges Enemy!)
  // ------------------------------------------------------------------
  if (kind === 'golem_charge') {
    ctx.fillStyle = '#C89860';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawEarthSwirls(0.32);
    drawGround(ctx, '#6B4226', u * 260, '#59371E');

    const hit = u > 0.62;
    const rushP = u < 0.28 ? 0 : Math.min(1, (u - 0.28) / 0.34);
    const golemX = hit ? 236 : lerp(92, 236, easeInQuad(rushP));
    const bounce = u >= 0.28 && !hit ? Math.abs(Math.sin(t * 22)) * 6 : 0;
    const gy = EXTRA_GROUND_Y - 4 - bounce;

    // Rider standing/running inside & beside the towering stone Golem silhouette
    drawRiderSprite(ctx, Math.round(golemX - 12), Math.round(gy - 34), skin, weapon, t, {
      aura,
      shield,
      eyeSwordMode,
      lunge: rushP > 0 ? 0.5 : 0,
    });

    // Colossal Hunched Muscular Stone Golem (faithful to image_954a931c.png!)
    ctx.save();
    ctx.translate(Math.round(golemX), Math.round(gy));
    // Heavy shattered rock base slabs erupting from ground
    ctx.fillStyle = '#3B2314';
    ctx.fillRect(-66, -18, 22, 24);
    ctx.fillRect(28, -22, 24, 28);
    ctx.fillStyle = '#6E4F2F';
    ctx.fillRect(-52, -26, 20, 30);
    ctx.fillRect(18, -28, 20, 30);
    // Broad curved hunched stone shoulders & torso
    ctx.fillStyle = '#6E5233';
    ctx.fillRect(-46, -68, 86, 48);
    ctx.fillStyle = '#8C6B43';
    ctx.fillRect(-38, -72, 68, 42);
    // Muscular stone shading & ridges
    ctx.fillStyle = '#B89566';
    ctx.fillRect(-26, -68, 42, 16);
    ctx.fillRect(12, -52, 28, 22);
    // Stern angular Golem face + fierce glowing white eyes
    ctx.fillStyle = '#5C4026';
    ctx.fillRect(-2, -64, 24, 24);
    ctx.fillStyle = '#9C784E';
    ctx.fillRect(2, -62, 18, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(6, -56, 6, 4);
    ctx.fillRect(14, -56, 5, 4);
    // Massive boulder forearm & clenched stone fist raised forward!
    const fistPush = hit ? 22 : Math.round(rushP * 14);
    ctx.fillStyle = '#5C4026';
    ctx.fillRect(20 + fistPush, -56, 30, 34);
    ctx.fillStyle = '#B89566';
    ctx.fillRect(24 + fistPush, -52, 22, 26);
    // Individual rock knuckles
    ctx.fillStyle = '#D9B98B';
    ctx.fillRect(42 + fistPush, -50, 8, 6);
    ctx.fillRect(42 + fistPush, -42, 8, 6);
    ctx.fillRect(42 + fistPush, -34, 8, 6);
    ctx.restore();

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.62) * 56 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.62 && u < 0.71,
    });

    if (hit) {
      const ep = (u - 0.62) / 0.38;
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 32, 24 + ep * 140, 18 + ep * 100, '#FDE68A', 1 - ep, 5);
      // Heavy flying brown rock slabs & dust burst
      for (let r = 0; r < 14; r++) {
        const ang = -Math.PI * 0.9 + (r / 13) * Math.PI * 1.1;
        const dist = ep * (60 + (r % 4) * 32);
        ctx.fillStyle = r % 3 === 0 ? '#3B2314' : r % 2 === 0 ? '#8C6B43' : '#FEF3C7';
        ctx.globalAlpha = 1 - ep * 0.85;
        ctx.fillRect(Math.round(enemyX + Math.cos(ang) * dist), Math.round(EXTRA_GROUND_Y - 30 + Math.sin(ang) * dist), 8 + (r % 3) * 3, 6 + (r % 2) * 4);
      }
      ctx.globalAlpha = 1;
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 28, ep, debris);
    }

    drawBanner(ctx, 'TITAN GOLEM RUSH!!', '#FDE68A');
    return true;
  }

  // ------------------------------------------------------------------
  // 23. BOULDER RAIN (Giant Rocks Falling Vertically + Shards & Sand!)
  // ------------------------------------------------------------------
  if (kind === 'boulder_rain') {
    ctx.fillStyle = '#C4955E';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawEarthSwirls(0.35);
    drawGround(ctx, '#78350F', 0, '#5A3A1E');

    drawRiderSprite(ctx, 64, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.22,
      silhouette: u > 0.68 && u < 0.78,
    });

    // Thick swirling sand dust clouds rising around enemy floor
    ctx.save();
    for (let s = 0; s < 10; s++) {
      const sx = enemyX - 68 + s * 15 + Math.sin(t * 9 + s) * 8;
      const sr = 12 + Math.min(1, u * 1.4) * (10 + (s % 3) * 6);
      ctx.fillStyle = s % 2 === 0 ? 'rgba(214,173,118,0.58)' : 'rgba(138,94,50,0.48)';
      ctx.beginPath();
      ctx.arc(sx, EXTRA_GROUND_Y - 4 - (s % 2) * 8, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 7 Giant Jagged Boulders dropping STRICTLY VERTICALLY right above the enemy!
    const rocks = Array.from({ length: 7 }, (_, i) => ({
      x: enemyX - 48 + ((i * 29) % 96),
      delay: i * 0.14,
      sz: i === 6 ? 42 : 18 + (i % 3) * 8,
    }));

    for (const r of rocks) {
      const rp = (u * 1.9 - r.delay) / 0.52;
      if (rp < 0) continue;
      if (rp <= 1) {
        const ry = lerp(-40, EXTRA_GROUND_Y - 12, easeInQuad(rp));
        // Vertical falling sand/wind streak directly above boulder
        ctx.save();
        ctx.fillStyle = 'rgba(254,243,199,0.42)';
        ctx.fillRect(Math.round(r.x - r.sz * 0.3), Math.max(0, Math.round(ry - 58)), Math.round(r.sz * 0.6), 58);
        ctx.restore();
        // Faceted pixel rock boulder
        const hs = Math.round(r.sz / 2);
        ctx.fillStyle = '#3B2314';
        ctx.fillRect(Math.round(r.x - hs), Math.round(ry - hs), r.sz, r.sz);
        ctx.fillStyle = '#78502C';
        ctx.fillRect(Math.round(r.x - hs + 2), Math.round(ry - hs + 2), r.sz - 4, r.sz - 4);
        ctx.fillStyle = '#B88D5A';
        ctx.fillRect(Math.round(r.x - hs + 4), Math.round(ry - hs + 4), Math.round(r.sz * 0.45), Math.round(r.sz * 0.38));
      } else if (rp < 1.8) {
        const ep = (rp - 1) / 0.8;
        drawRing(ctx, r.x, EXTRA_GROUND_Y - 6, 12 + ep * (r.sz * 1.9), 5 + ep * (r.sz * 0.7), '#FDE68A', 1 - ep, 3);
      }
    }

    // Small flying rock debris shards & vertical sand grit across enemy zone
    for (let p = 0; p < 22; p++) {
      const px = enemyX - 66 + ((p * 23) % 132);
      const py = ((t * 210 + p * 41) % (EXTRA_GROUND_Y + 20)) - 10;
      ctx.fillStyle = p % 3 === 0 ? '#3B2314' : p % 2 === 0 ? '#8C6239' : '#FEF3C7';
      ctx.fillRect(Math.round(px), Math.round(py), p % 4 === 0 ? 5 : 3, p % 4 === 0 ? 5 : 3);
    }

    drawBanner(ctx, 'BOULDER RAIN!!', '#FEF3C7');
    return true;
  }

  // ------------------------------------------------------------------
  // 24. TERRA SPIKES (4 Giant Angled Rock Spears Erupt from Floor!)
  // ------------------------------------------------------------------
  if (kind === 'earth_spikes') {
    ctx.fillStyle = '#C99A63';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawEarthSwirls(0.35);
    drawGround(ctx, '#78350F', 0, '#5B3A1D');

    // Articulated Rider in wide stance pushing palms forward to trigger the stone spikes (weapon/shield hidden)!
    const triggerP = Math.min(1, u / 0.24);
    drawRiggedRider(ctx, 56, EXTRA_GROUND_Y - 22, skin, {
      hipY: 1,
      bodyLean: lerp(0.05, 0.3, triggerP),
      headTilt: -0.08,
      backShoulder: lerp(0.5, 1.44, triggerP),
      backElbow: lerp(0.55, 0.1, triggerP),
      frontShoulder: lerp(0.6, 1.56, triggerP),
      frontElbow: lerp(0.45, 0.06, triggerP),
      backHip: -0.4,
      backKnee: -0.24,
      frontHip: 0.42,
      frontKnee: -0.26,
      t,
      scarfIntensity: 1.55,
      auraColor: '#D97706',
      hideEquipment: true,
      handGlow: '#FDE68A',
    });

    const spikeXs = [212, 248, 286, 326];
    const anyErupted = u > 0.28;

    drawMonsterSprite(ctx, enemyX + (anyErupted ? 6 : 0), EXTRA_GROUND_Y - 30 - (anyErupted ? Math.min(18, (u - 0.28) * 32) : 0), enemy, t, {
      scale: enemyScale,
      hurt: anyErupted,
      silhouette: u > 0.42 && u < 0.5,
    });

    // 4 Giant sharp angled earthen spears bursting upward-right!
    spikeXs.forEach((sx, i) => {
      const start = 0.2 + i * 0.1;
      if (u < start) return;
      const sp = easeOutCubic(Math.min(1, (u - start) / 0.18));
      const h = (84 + (i % 2) * 18) * sp;
      const leanX = 52 * sp;

      ctx.save();
      // Main brown spear body
      ctx.fillStyle = '#4A2C16';
      ctx.beginPath();
      ctx.moveTo(sx - 14, EXTRA_GROUND_Y + 4);
      ctx.lineTo(sx + leanX, EXTRA_GROUND_Y - h);
      ctx.lineTo(sx + 16, EXTRA_GROUND_Y + 4);
      ctx.closePath();
      ctx.fill();
      // Lit ochre-brown highlight edge
      ctx.fillStyle = '#9C6B3B';
      ctx.beginPath();
      ctx.moveTo(sx - 10, EXTRA_GROUND_Y + 2);
      ctx.lineTo(sx + leanX, EXTRA_GROUND_Y - h);
      ctx.lineTo(sx + 4, EXTRA_GROUND_Y + 2);
      ctx.closePath();
      ctx.fill();
      // Dark rocky crack lines up the spike
      ctx.strokeStyle = '#3B200E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 2, EXTRA_GROUND_Y - 6);
      ctx.lineTo(sx + leanX * 0.65, EXTRA_GROUND_Y - h * 0.65);
      ctx.stroke();

      // Cracked soil base chunks & billowing sand dust puff!
      ctx.fillStyle = '#3B200E';
      ctx.fillRect(sx - 18, EXTRA_GROUND_Y - 8, 12, 10);
      ctx.fillRect(sx + 8, EXTRA_GROUND_Y - 10, 12, 12);
      ctx.fillStyle = 'rgba(218,181,132,0.58)';
      ctx.beginPath();
      ctx.arc(sx, EXTRA_GROUND_Y - 4, 16 + sp * 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (u > 0.62) {
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 38, (u - 0.62) / 0.38, debris);
    }

    drawBanner(ctx, 'TERRA SPIKE IMPALE!!', '#FDE68A');
    return true;
  }

  // ------------------------------------------------------------------
  // 25. SKY DRAGON SLASH (Ride a Giant Armored Dragon Flying & Slashing!)
  // ------------------------------------------------------------------
  if (kind === 'dragon_rider_slash') {
    // High-altitude stormy twilight sky
    const skyG = ctx.createLinearGradient(0, 0, 0, EXTRA_GROUND_Y);
    skyG.addColorStop(0, '#020B1F');
    skyG.addColorStop(0.55, '#0C3B78');
    skyG.addColorStop(1, '#1E5FA6');
    ctx.fillStyle = skyG;
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);

    // Racing cloud banks beneath the flight path
    for (let c = 0; c < 7; c++) {
      const cx = (((c * 88 - t * 210) % (EXTRA_CW + 120)) + (EXTRA_CW + 120)) % (EXTRA_CW + 120) - 60;
      ctx.fillStyle = c % 2 === 0 ? 'rgba(224,242,254,0.22)' : 'rgba(125,211,252,0.16)';
      ctx.fillRect(Math.round(cx), EXTRA_GROUND_Y - 26 + (c % 3) * 8, 72, 14);
    }

    drawStreaks(ctx, t, '#38BDF8', '#FEF08A', 860, 32);
    drawGround(ctx, '#7DD3FC', t * 380, '#031226');

    const hit = u >= 0.56;
    // Dragon swoops in from upper-left (0..0.38), dives slashing straight through enemy (0.38..0.72), then soars upper-right (0.72..1.0)!
    let dragonX: number;
    let dragonY: number;
    let dragonPitch: number;
    if (u < 0.38) {
      const p = easeOutCubic(u / 0.38);
      dragonX = lerp(-68, 92, p);
      dragonY = lerp(24, 62, p) + Math.sin(t * 7) * 4;
      dragonPitch = lerp(0.28, 0.08, p);
    } else if (u < 0.72) {
      const p = easeInQuad((u - 0.38) / 0.34);
      dragonX = lerp(92, 318, p);
      dragonY = lerp(62, 118, p);
      dragonPitch = 0.24;
    } else {
      const p = easeOutCubic((u - 0.72) / 0.28);
      dragonX = lerp(318, 468, p);
      dragonY = lerp(118, 22, p);
      dragonPitch = -0.34;
    }

    // Enemy stands ready then gets torn backward by the passing dragon cleave!
    drawMonsterSprite(
      ctx,
      enemyX + (hit ? Math.min(28, (u - 0.56) * 68) : 0),
      EXTRA_GROUND_Y - 30 - (hit ? Math.sin(Math.min(1, (u - 0.56) / 0.22) * Math.PI) * 18 : 0),
      enemy,
      t,
      {
        scale: enemyScale,
        hurt: hit,
        silhouette: u >= 0.56 && u < 0.65,
      }
    );

    // Draw colossal winged armored sky dragon + heroic mounted Rider!
    ctx.save();
    ctx.translate(Math.round(dragonX), Math.round(dragonY));
    ctx.rotate(dragonPitch);

    const wingFlap = 0.7 + Math.sin(t * 14) * 0.48;
    // Back giant wing
    drawDragonWings(ctx, -18, -12, wingFlap, '#0E7490', '#E0F2FE');

    // Sweeping segmented armored dragon tail
    for (let s = 1; s <= 7; s++) {
      const tx = -26 - s * 13;
      const ty = Math.sin(t * 11 - s * 0.7) * (2 + s * 1.1);
      const sz = Math.max(5, 19 - s * 2);
      ctx.fillStyle = s % 2 === 0 ? '#0369A1' : '#0C4A6E';
      ctx.fillRect(Math.round(tx), Math.round(ty - sz / 2), sz + 4, sz);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(Math.round(tx + 2), Math.round(ty - sz / 2 - 4), 5, 4);
    }

    // Massive armored torso with golden chest plates
    ctx.fillStyle = '#075985';
    ctx.fillRect(-30, -14, 58, 28);
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(-26, -12, 50, 14);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(-22, 6, 44, 8);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-16, -14, 8, 24);
    ctx.fillRect(4, -14, 8, 24);
    // Razor foreclaws
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(10, 14, 14, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(22, 18, 6, 4);
    ctx.fillRect(20, 22, 5, 3);

    // Long arched neck + fierce horned dragon head
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(20, -24, 24, 24);
    ctx.fillStyle = '#075985';
    ctx.fillRect(34, -30, 34, 22);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(38, -26, 26, 10);
    // Swept gold horns
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(28, -38, 16, 6);
    ctx.fillRect(20, -42, 10, 5);
    // Snarling jaw & fangs
    ctx.fillStyle = '#0369A1';
    ctx.fillRect(46, -8, 24, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(54, -12, 4, 4);
    ctx.fillRect(62, -12, 4, 4);
    // Blazing golden eye
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(50, -22, 7, 5);

    // Glowing blade aura streaming off the dragon's diving wingtip/claw
    if (u > 0.34 && u < 0.78) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(18, -8, 68, 16);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(32, -4, 58, 8);
      ctx.restore();
    }

    // Heroic Articulated Rider mounted on the dragon's saddle, sword raised to cleave!
    const swingP = u < 0.42 ? 0 : Math.min(1, (u - 0.42) / 0.22);
    const riderJoints = drawRiggedRider(ctx, -2, -26, skin, {
      hipY: Math.sin(t * 14) * 1.2,
      bodyLean: 0.32 + swingP * 0.24,
      headTilt: -0.18,
      backShoulder: -0.5,
      backElbow: 0.45,
      frontShoulder: lerp(2.15, 1.38, swingP),
      frontElbow: lerp(0.32, 0.08, swingP),
      backHip: -0.5,
      backKnee: -0.95,
      frontHip: 0.6,
      frontKnee: -0.95,
      t,
      scarfIntensity: 2.3,
      auraColor: '#38BDF8',
      scale: 0.78,
      handGlow: '#FEF08A',
    });

    // Radiant Dragon-Cleave Energy Greatsword held right in the Rider's swinging hand!
    ctx.save();
    ctx.translate(riderJoints.rightHand.x, riderJoints.rightHand.y);
    ctx.rotate(lerp(-0.9, 0.65, swingP));
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2, -3, 12, 6);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(8, -4, 42, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(10, -2, 38, 4);
    ctx.restore();

    ctx.restore();

    // Colossal Golden-Cyan Crescent Slash Arc bursting across the enemy on dive-through!
    if (hit) {
      const ep = (u - 0.56) / 0.44;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, 1 - ep * 0.85);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = Math.max(2, 16 * (1 - ep * 0.65));
      ctx.beginPath();
      ctx.arc(enemyX - 24, EXTRA_GROUND_Y - 46, 52 + ep * 58, -0.95, 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = Math.max(1, 8 * (1 - ep * 0.7));
      ctx.beginPath();
      ctx.arc(enemyX - 22, EXTRA_GROUND_Y - 46, 56 + ep * 56, -0.88, 0.88);
      ctx.stroke();
      ctx.restore();

      // Diagonal rend line through target
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, 6 * (1 - ep));
      ctx.globalAlpha = Math.max(0, 1 - ep);
      ctx.beginPath();
      ctx.moveTo(enemyX - 96, EXTRA_GROUND_Y - 118);
      ctx.lineTo(enemyX + 96, EXTRA_GROUND_Y + 8);
      ctx.stroke();
      ctx.restore();

      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 36, 18 + ep * 145, 14 + ep * 108, '#FEF08A', 1 - ep, 5);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 34, ep, debris);
    }

    drawBanner(ctx, 'SKY DRAGON SLASH!!', '#FEF08A');
    return true;
  }

  // ------------------------------------------------------------------
  // 26. ABYSSAL TSUNAMI (Giant Wave Sweeps Enemy Completely Off-Screen!)
  // ------------------------------------------------------------------
  if (kind === 'tsunami') {
    const skyG = ctx.createLinearGradient(0, 0, 0, EXTRA_GROUND_Y);
    skyG.addColorStop(0, '#021329');
    skyG.addColorStop(0.6, '#0C4A6E');
    skyG.addColorStop(1, '#0284C7');
    ctx.fillStyle = skyG;
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawStreaks(ctx, t, '#0284C7', '#E0F2FE', 640, 26);
    drawGround(ctx, '#38BDF8', t * 300, '#041E30');

    // Towering tsunami crest surges across the full screen!
    const waveX = lerp(-150, EXTRA_CW + 170, easeInOutQuad(Math.min(1, u / 0.88)));
    const hit = waveX > enemyX - 24;
    // Once hit, the enemy tumbles & gets carried all the way off the right edge!
    const sweepP = hit ? Math.max(0, Math.min(1, (waveX - (enemyX - 24)) / (EXTRA_CW - enemyX + 120))) : 0;
    const foeX = hit ? lerp(enemyX, EXTRA_CW + 90, sweepP) : enemyX;
    const foeY = hit ? EXTRA_GROUND_Y - 34 - Math.sin(sweepP * Math.PI * 3) * 14 : EXTRA_GROUND_Y - 30;

    drawRiderSprite(ctx, 48, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });

    // Enemy drawn behind crest foam as it gets swept off-screen!
    if (foeX < EXTRA_CW + 72) {
      ctx.save();
      ctx.translate(Math.round(foeX), Math.round(foeY));
      if (hit) ctx.rotate(sweepP * Math.PI * 2.2);
      drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: enemyScale, hurt: hit });
      ctx.restore();
    }

    // Colossal pixel Tsunami Wall with curling overhanging wave crest
    ctx.save();
    ctx.fillStyle = '#075985';
    ctx.fillRect(Math.round(waveX - 210), 28, 210, EXTRA_CH - 28);
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(Math.round(waveX - 180), 22, 190, EXTRA_CH - 22);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(Math.round(waveX - 135), 26, 150, EXTRA_CH - 26);
    // Curling foam hook at the leading edge
    ctx.fillStyle = '#0EA5E9';
    ctx.beginPath();
    ctx.arc(waveX - 20, 62, 54, -Math.PI * 0.6, Math.PI * 0.52);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    for (let i = 0; i < 12; i++) {
      const fy = 20 + i * 16 + Math.sin(t * 24 + i) * 4;
      const fx = waveX + (i < 4 ? 14 + Math.cos(t * 20 + i) * 8 : Math.sin(t * 16 + i) * 10) - i * 1.4;
      ctx.fillRect(Math.round(fx - 14), Math.round(fy), 28, 12);
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#BAE6FD';
    }
    // White trailing splash spray chunks
    for (let s = 0; s < 16; s++) {
      const sx = waveX - 180 + ((s * 29 + t * 240) % 210);
      const sy = 26 + ((s * 43) % 140);
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(Math.round(sx), Math.round(sy), 8, 4);
    }
    ctx.restore();

    drawBanner(ctx, 'ABYSSAL TSUNAMI!!', '#E0F2FE');
    return true;
  }

  // ------------------------------------------------------------------
  // 27. GREAT WIND CHOP (Giant Gale Crescent Splits Enemy Cleanly in Two!)
  // ------------------------------------------------------------------
  if (kind === 'great_wind_chop') {
    ctx.fillStyle = '#031A14';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawStreaks(ctx, t, '#059669', '#A7F3D0', 920, 38);
    drawGround(ctx, '#34D399', t * 520, '#02120E');

    const hit = u >= 0.44;
    const heroX = 68;
    const swingP = Math.min(1, u / 0.34);

    // Rigged Rider raises & chops violently forward
    drawRiggedRider(ctx, heroX, EXTRA_GROUND_Y - 22, skin, {
      hipY: 1,
      bodyLean: lerp(-0.14, 0.36, swingP),
      headTilt: -0.1,
      backShoulder: -0.6,
      backElbow: 0.45,
      frontShoulder: lerp(2.25, 1.42, swingP),
      frontElbow: lerp(0.28, 0.06, swingP),
      backHip: -0.38,
      backKnee: -0.22,
      frontHip: 0.44,
      frontKnee: -0.26,
      t,
      scarfIntensity: 2.2,
      auraColor: '#10B981',
      handGlow: '#ECFDF5',
    });

    // Enemy visibly chopped cleanly in 2 drifting halves!
    if (hit) {
      const cp = (u - 0.44) / 0.56;
      drawChoppedMonster(
        ctx,
        enemyX,
        EXTRA_GROUND_Y - 30,
        enemy,
        t,
        {
          scale: enemyScale,
          hurt: true,
          silhouette: cp < 0.14,
        },
        2,
        cp,
        '#ECFDF5'
      );
      // Giant emerald horizontal chop wave ripping across the screen!
      const sepY = EXTRA_GROUND_Y - 30;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, 1 - cp * 0.85);
      ctx.fillStyle = '#059669';
      ctx.fillRect(0, sepY - 8, EXTRA_CW, 16);
      ctx.fillStyle = '#34D399';
      ctx.fillRect(0, sepY - 4, EXTRA_CW, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, sepY - 2, EXTRA_CW, 4);
      ctx.restore();
      drawDebris(ctx, enemyX, sepY, cp, debris);
    } else {
      drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, { scale: enemyScale });
      // Incoming giant wind crescent blade flying from Rider toward enemy!
      const bx = lerp(heroX + 26, enemyX - 10, easeInQuad(u / 0.44));
      const by = EXTRA_GROUND_Y - 30;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(bx - 16, by, 42, -0.9, 0.9);
      ctx.stroke();
      ctx.strokeStyle = '#ECFDF5';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(bx - 12, by, 44, -0.82, 0.82);
      ctx.stroke();
      ctx.restore();
    }

    drawBanner(ctx, 'GREAT WIND CHOP!!', '#A7F3D0');
    return true;
  }

  // ------------------------------------------------------------------
  // 28. HELLFIRE CINDER (Incinerates Enemy Into Black Charcoal & Ash!)
  // ------------------------------------------------------------------
  if (kind === 'hellfire_ash') {
    ctx.fillStyle = '#120202';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    const infernoG = ctx.createRadialGradient(enemyX, EXTRA_GROUND_Y - 24, 10, enemyX, EXTRA_GROUND_Y - 24, 175);
    infernoG.addColorStop(0, 'rgba(249,115,22,0.72)');
    infernoG.addColorStop(0.5, 'rgba(153,27,27,0.52)');
    infernoG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = infernoG;
    ctx.fillRect(0, 0, EXTRA_CW, EXTRA_CH);
    drawGround(ctx, '#EA580C', 0, '#140402');

    drawRiderSprite(ctx, 64, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });

    const ashPhase = Math.max(0, (u - 0.54) / 0.46);
    if (ashPhase < 0.72) {
      // Monster chars black & shrinks away into cinders as hellfire roars around it!
      ctx.save();
      ctx.translate(enemyX, EXTRA_GROUND_Y - 30);
      const shrink = 1 - ashPhase * 0.48;
      ctx.scale(shrink, shrink);
      ctx.globalAlpha = Math.max(0, 1 - ashPhase * 1.15);
      drawMonsterSprite(ctx, 0, 0, enemy, t, {
        scale: enemyScale,
        hurt: u > 0.14,
        silhouette: u > 0.22 && u < 0.44,
      });
      // Charred black soot overlay turning monster into coal!
      if (u > 0.4) {
        ctx.fillStyle = `rgba(15,10,10,${Math.min(0.88, (u - 0.4) * 2.2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, 32 * enemyScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Roaring crimson-black pillar flames engulfing target
    const pillarAlpha = ashPhase > 0.65 ? Math.max(0, 1 - (ashPhase - 0.65) / 0.35) : 1;
    if (u > 0.12) {
      ctx.save();
      ctx.globalAlpha = pillarAlpha * 0.85;
      for (let i = 0; i < 14; i++) {
        const fx = enemyX - 48 + i * 7.5 + Math.sin(t * 28 + i) * 4;
        const fh = 55 + ((i * 23) % 72) + Math.sin(t * 32 + i * 1.7) * 18;
        ctx.fillStyle = i % 3 === 0 ? '#1C0A09' : i % 2 === 0 ? '#DC2626' : '#F97316';
        ctx.fillRect(Math.round(fx), Math.round(EXTRA_GROUND_Y - fh), 9, Math.round(fh));
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(Math.round(fx + 2), Math.round(EXTRA_GROUND_Y - fh * 0.45), 4, Math.round(fh * 0.4));
      }
      ctx.restore();
    }

    // Glowing pile of charred charcoal + floating ash flakes rising skyward!
    if (ashPhase > 0.15) {
      const pileW = Math.round(lerp(18, 72, Math.min(1, ashPhase * 1.4)));
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(Math.round(enemyX - pileW / 2), EXTRA_GROUND_Y - 12, pileW, 13);
      ctx.fillStyle = '#44403C';
      ctx.fillRect(Math.round(enemyX - pileW * 0.38), EXTRA_GROUND_Y - 16, Math.round(pileW * 0.76), 7);
      // Glowing embers inside the charcoal pile
      for (let e = 0; e < 8; e++) {
        const ex = enemyX - pileW * 0.35 + ((e * 17) % (pileW * 0.7));
        ctx.fillStyle = Math.floor(t * 14 + e) % 2 === 0 ? '#F97316' : '#FEF08A';
        ctx.fillRect(Math.round(ex), EXTRA_GROUND_Y - 9 - (e % 3) * 3, 3, 3);
      }
      // Drifting gray ash flakes & orange cinders swirling up into the sky
      for (let a = 0; a < 28; a++) {
        const ax = enemyX + Math.sin(t * 4 + a * 1.9) * (36 + ashPhase * 42);
        const ay = EXTRA_GROUND_Y - 14 - ((a * 11 + ashPhase * 135) % 130);
        ctx.fillStyle = a % 4 === 0 ? '#F97316' : a % 2 === 0 ? '#78716C' : '#D6D3D1';
        ctx.globalAlpha = Math.max(0.2, 1 - ashPhase * 0.55);
        ctx.fillRect(Math.round(ax), Math.round(ay), a % 3 === 0 ? 4 : 2, 2);
      }
      ctx.globalAlpha = 1;
    }

    drawBanner(ctx, 'HELLFIRE: ASH & CINDER!', '#FDE047');
    return true;
  }

  // ------------------------------------------------------------------
  // 29. ORBIT STONE BARRAGE (Rocks Spin Overhead -> Shoot From All Sides!)
  // ------------------------------------------------------------------
  if (kind === 'rock_orbit_barrage') {
    ctx.fillStyle = '#C99A63';
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawEarthSwirls(0.36);
    drawGround(ctx, '#78350F', 0, '#5B3A1D');

    drawRiggedRider(ctx, 56, EXTRA_GROUND_Y - 22, skin, {
      hipY: 1,
      bodyLean: -0.06,
      frontShoulder: 2.25 + Math.sin(t * 10) * 0.14,
      frontElbow: 0.25,
      backShoulder: 0.65,
      backElbow: 0.35,
      t,
      scarfIntensity: 1.4,
      auraColor: '#D97706',
      hideEquipment: true,
      handGlow: '#FDE68A',
    });

    const firing = u >= 0.44;
    const hitAny = u >= 0.5;
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hitAny,
      silhouette: u > 0.52 && u < 0.62,
    });

    const orbitCenterX = enemyX;
    const orbitCenterY = 58;
    const rockCount = 6;
    const targetY = EXTRA_GROUND_Y - 32;

    for (let i = 0; i < rockCount; i++) {
      const baseAng = (Math.PI * 2 * i) / rockCount + t * 5.2;
      const ox = orbitCenterX + Math.cos(baseAng) * 56;
      const oy = orbitCenterY + Math.sin(baseAng) * 18;
      let rx = ox;
      let ry = oy;
      let show = true;

      if (firing) {
        // Staggered launch from EVERY surrounding direction slamming into enemy's body!
        const startU = 0.44 + i * 0.065;
        const shotP = (u - startU) / 0.16;
        if (shotP > 0 && shotP <= 1) {
          // Fan launch from encircling ring points around target
          const surroundAng = (Math.PI * 2 * i) / rockCount - Math.PI / 2;
          const sx = enemyX + Math.cos(surroundAng) * 92;
          const sy = targetY + Math.sin(surroundAng) * 72;
          rx = lerp(sx, enemyX, easeInQuad(shotP));
          ry = lerp(sy, targetY, easeInQuad(shotP));
          // High-speed rock trail
          ctx.save();
          ctx.strokeStyle = 'rgba(254,243,199,0.75)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(rx, ry);
          ctx.stroke();
          ctx.restore();
        } else if (shotP > 1) {
          show = false;
          const ip = Math.min(1, (shotP - 1) / 0.85);
          drawRing(ctx, enemyX, targetY, 8 + ip * 66, 8 + ip * 52, '#FEF3C7', 1 - ip, 3);
        }
      }

      if (show) {
        ctx.fillStyle = '#3B2314';
        ctx.fillRect(Math.round(rx - 10), Math.round(ry - 9), 20, 18);
        ctx.fillStyle = '#8C5B31';
        ctx.fillRect(Math.round(rx - 8), Math.round(ry - 7), 16, 14);
        ctx.fillStyle = '#D4A36E';
        ctx.fillRect(Math.round(rx - 6), Math.round(ry - 5), 7, 6);
      }
    }

    if (hitAny) drawDebris(ctx, enemyX, targetY, (u - 0.5) / 0.5, debris);
    drawBanner(ctx, 'ORBIT STONE BARRAGE!!', '#FEF3C7');
    return true;
  }

  // ------------------------------------------------------------------
  // 30. GLACIER DRAGON SHATTER (Dragon Freezes -> 1 Blue Slash Shatters!)
  // ------------------------------------------------------------------
  if (kind === 'glacier_dragon_slash') {
    const skyG = ctx.createLinearGradient(0, 0, 0, EXTRA_GROUND_Y);
    skyG.addColorStop(0, '#021226');
    skyG.addColorStop(0.55, '#073B66');
    skyG.addColorStop(1, '#0EA5E9');
    ctx.fillStyle = skyG;
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);
    drawStreaks(ctx, t, '#0284C7', '#E0F2FE', 520, 22);
    drawGround(ctx, '#67E8F9', 0, '#03182B');

    const frozen = u >= 0.34 && u < 0.62;
    const shattered = u >= 0.62;

    // Dragon + Rider Combo:
    // 1) Rider waits poised & breathing (NOT stiff like a statue!) while Frost Dragon freezes enemy
    // 2) Once frozen (u >= 0.44), Rider dashes across and lands 1 crisp blue shattering slash!
    const rushP = u < 0.44 ? 0 : Math.min(1, (u - 0.44) / 0.18);
    const swingP = u < 0.56 ? 0 : Math.min(1, (u - 0.56) / 0.12);
    const riderX = shattered
      ? lerp(enemyX - 24, enemyX + 54, easeOutCubic(Math.min(1, (u - 0.62) / 0.2)))
      : lerp(64, enemyX - 24, easeInQuad(rushP));

    const gRig = drawRiggedRider(ctx, riderX, EXTRA_GROUND_Y - 22, skin, {
      hipY: u < 0.44 ? Math.sin(t * 5.2) * 1.2 : 1,
      bodyLean: u < 0.44 ? 0.04 + Math.sin(t * 4) * 0.03 : shattered ? 0.38 : 0.45,
      headTilt: u < 0.44 ? -0.05 : -0.15,
      backShoulder: u < 0.44 ? -0.45 : -0.85,
      backElbow: 0.45,
      frontShoulder: u < 0.44 ? 0.55 + Math.sin(t * 5) * 0.08 : lerp(2.3, 1.05, swingP),
      frontElbow: u < 0.44 ? 0.45 : lerp(0.32, 0.08, swingP),
      backHip: u < 0.44 ? -0.25 : -0.58,
      backKnee: -0.24,
      frontHip: u < 0.44 ? 0.28 : 0.58,
      frontKnee: u < 0.44 ? -0.22 : -0.38,
      t,
      scarfIntensity: u < 0.44 ? 1.15 : 2.2,
      auraColor: u >= 0.44 ? '#38BDF8' : undefined,
      handGlow: u >= 0.44 ? '#BAE6FD' : undefined,
    });

    // Radiant Ice-Blue Katana held cleanly in Rider's right hand!
    ctx.save();
    ctx.translate(gRig.rightHand.x, gRig.rightHand.y);
    ctx.rotate(u < 0.44 ? 0.38 : lerp(-1.25, 0.72, swingP));
    ctx.fillStyle = '#0369A1';
    ctx.fillRect(-2, -2, 10, 4);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(6, -3, 38, 6);
    ctx.fillStyle = '#F0F9FF';
    ctx.fillRect(8, -1.5, 34, 3);
    ctx.restore();

    // Flying frost dragon sweeps overhead breathing freezing blizzard mist (u: 0..0.48)
    if (u < 0.48) {
      const dp = easeInOutQuad(Math.min(1, u / 0.45));
      const drX = lerp(-60, 310, dp);
      const drY = 44 + Math.sin(dp * Math.PI) * -14;
      drawDragonWings(ctx, drX - 10, drY - 8, 0.72 + Math.sin(t * 14) * 0.4, '#0284C7', '#E0F2FE');
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(Math.round(drX - 24), Math.round(drY - 10), 48, 18);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(Math.round(drX + 16), Math.round(drY - 16), 22, 16);
      // Frost breath cone chilling enemy solid!
      if (u > 0.14 && u < 0.42) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = '#BAE6FD';
        ctx.beginPath();
        ctx.moveTo(drX + 26, drY - 4);
        ctx.lineTo(enemyX + 38, EXTRA_GROUND_Y);
        ctx.lineTo(enemyX - 38, EXTRA_GROUND_Y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Enemy frozen inside solid crystal block, then shattered by 1 blue slash!
    if (!shattered) {
      drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, frozen ? 0 : t, {
        scale: enemyScale,
        hurt: frozen,
      });
      if (frozen || u > 0.28) {
        const iceA = u < 0.34 ? (u - 0.28) / 0.06 : 1;
        ctx.save();
        ctx.globalAlpha = iceA * 0.62;
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(enemyX - 34, EXTRA_GROUND_Y - 76, 68, 76);
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(enemyX - 26, EXTRA_GROUND_Y - 72, 12, 66);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(enemyX - 34, EXTRA_GROUND_Y - 76, 68, 76);
        ctx.restore();
      }
    } else {
      const sp = (u - 0.62) / 0.38;
      // Shattered monster + bursting sparkling ice crystal shards!
      if (sp < 0.52) {
        drawChoppedMonster(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, 0, { scale: enemyScale, hurt: true, silhouette: sp < 0.12 }, 4, sp * 1.4, '#BAE6FD');
      }
      // Single razor-sharp blue diagonal slash flash!
      if (sp < 0.58) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#0EA5E9';
        ctx.lineWidth = Math.max(2, 14 * (1 - sp / 0.58));
        ctx.beginPath();
        ctx.moveTo(enemyX - 88, EXTRA_GROUND_Y - 96);
        ctx.lineTo(enemyX + 88, EXTRA_GROUND_Y + 8);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1, 5 * (1 - sp / 0.58));
        ctx.stroke();
        ctx.restore();
      }
      // Exploding jagged ice shards everywhere!
      for (let s = 0; s < 24; s++) {
        const ang = (Math.PI * 2 * s) / 24 + 0.15;
        const dist = sp * (42 + (s % 4) * 32);
        const sx = enemyX + Math.cos(ang) * dist;
        const sy = EXTRA_GROUND_Y - 34 + Math.sin(ang) * dist * 0.85;
        ctx.fillStyle = s % 3 === 0 ? '#FFFFFF' : s % 2 === 0 ? '#BAE6FD' : '#0EA5E9';
        ctx.globalAlpha = Math.max(0, 1 - sp * 0.85);
        ctx.fillRect(Math.round(sx), Math.round(sy), 6 + (s % 3) * 3, 5 + (s % 2) * 3);
      }
      ctx.globalAlpha = 1;
    }

    drawBanner(ctx, shattered ? 'SHATTER!!' : 'GLACIER DRAGON!', '#E0F2FE');
    return true;
  }

  // ------------------------------------------------------------------
  // 31. KIRIN (Holographic Lightning Dragon Head in Storm Clouds!)
  //     Faithful to attached reference image_31d85507.png
  // ------------------------------------------------------------------
  if (kind === 'kirin') {
    // Deep brooding tempest sky gradient
    const skyG = ctx.createLinearGradient(0, 0, 0, EXTRA_CH);
    skyG.addColorStop(0, '#0C2438');
    skyG.addColorStop(0.45, '#1D3E53');
    skyG.addColorStop(0.85, '#0F172A');
    skyG.addColorStop(1, '#090D16');
    ctx.fillStyle = skyG;
    ctx.fillRect(-10, -10, EXTRA_CW + 20, EXTRA_CH + 20);

    // Swirling storm cloud rings + electric web tendrils across the whole sky!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let w = 0; w < 12; w++) {
      const ang = (w / 12) * Math.PI * 2 + Math.sin(t * 2.5 + w) * 0.08;
      ctx.strokeStyle = w % 2 === 0 ? 'rgba(186,230,253,0.42)' : 'rgba(56,189,248,0.3)';
      ctx.lineWidth = w % 3 === 0 ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(EXTRA_CW * 0.5 + Math.cos(ang) * 40, 62 + Math.sin(ang) * 18);
      ctx.lineTo(EXTRA_CW * 0.5 + Math.cos(ang) * 120 + Math.sin(t * 16 + w) * 10, 62 + Math.sin(ang) * 48);
      ctx.lineTo(EXTRA_CW * 0.5 + Math.cos(ang) * 205, 62 + Math.sin(ang) * 76 + Math.cos(t * 18 + w) * 12);
      ctx.stroke();
    }
    ctx.restore();

    drawGround(ctx, '#38BDF8', 0, '#070E18');
    // Subtle dark rocky cliff pillars in silhouette like the reference
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(142, EXTRA_GROUND_Y - 26, 20, 26);
    ctx.fillRect(172, EXTRA_GROUND_Y - 16, 12, 16);

    drawRiderSprite(ctx, 56, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });

    const diveP = u < 0.52 ? 0 : Math.min(1, (u - 0.52) / 0.14);
    const impacted = u >= 0.6;
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: impacted,
      silhouette: u >= 0.6 && u < 0.72,
    });

    // Holographic Cyan-White Lightning Dragon Head ("KIRIN") towering in the storm clouds!
    const kx = lerp(EXTRA_CW * 0.54, enemyX, diveP);
    const ky = lerp(64 + Math.sin(t * 6) * 3, EXTRA_GROUND_Y - 32, diveP);
    const kScale = lerp(1.0, 0.78, diveP) * Math.min(1, u / 0.22);

    ctx.save();
    ctx.translate(Math.round(kx), Math.round(ky));
    ctx.scale(kScale, kScale);
    ctx.globalCompositeOperation = 'lighter';

    // Jagged glowing holographic lightning mane & antlers radiating upward!
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4.5;
    const drawKirinPath = () => {
      ctx.beginPath();
      // Left swept antler & jagged mane spires
      ctx.moveTo(-18, -10);
      ctx.lineTo(-42, -52);
      ctx.lineTo(-28, -32);
      ctx.lineTo(-22, -62);
      ctx.lineTo(-10, -24);
      ctx.lineTo(-2, -66);
      ctx.lineTo(10, -28);
      ctx.lineTo(24, -64);
      ctx.lineTo(22, -26);
      ctx.lineTo(44, -46);
      ctx.lineTo(26, -12);
      // Angular horned jaw & fierce snout
      ctx.lineTo(36, 4);
      ctx.lineTo(16, 20);
      ctx.lineTo(4, 30);
      ctx.lineTo(-18, 22);
      ctx.lineTo(-28, 6);
      ctx.closePath();
      ctx.stroke();

      // Side holographic lightning claws reaching outward!
      ctx.beginPath();
      ctx.moveTo(-26, 2);
      ctx.lineTo(-68, 20);
      ctx.lineTo(-56, 38);
      ctx.moveTo(28, 2);
      ctx.lineTo(72, 24);
      ctx.lineTo(54, 42);
      ctx.stroke();

      // Glowing open mouth teeth ridges
      ctx.beginPath();
      ctx.moveTo(-10, 10);
      ctx.lineTo(20, 8);
      ctx.lineTo(10, 22);
      ctx.lineTo(-8, 16);
      ctx.closePath();
      ctx.stroke();
    };

    // Soft electric cyan translucent aura body
    ctx.fillStyle = 'rgba(56,189,248,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, -10, 56, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer neon cyan holographic outline
    drawKirinPath();
    // Crisp blazing white core wireframe
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2;
    drawKirinPath();

    // Blazing crimson-white dragon eyes!
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-10, -6, 8, 5);
    ctx.fillRect(10, -6, 8, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-7, -5, 4, 3);
    ctx.fillRect(13, -5, 4, 3);
    ctx.restore();

    // Colossal sky-to-earth lightning impact column when Kirin strikes down!
    if (impacted) {
      const ep = (u - 0.6) / 0.4;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, 1 - ep * 0.65);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(enemyX - 42, 0, 84, EXTRA_GROUND_Y);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(enemyX - 22, 0, 44, EXTRA_GROUND_Y);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(enemyX - 10, 0, 20, EXTRA_GROUND_Y);
      ctx.restore();

      for (let b = 0; b < 6; b++) {
        drawBolt(ctx, enemyX + (b - 2.5) * 18, 0, enemyX + (b - 2.5) * 34, EXTRA_GROUND_Y, '#BAE6FD', Math.floor(t * 24) + b, 6, 12, 2.5);
      }
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 26, 26 + ep * 165, 16 + ep * 115, '#E0F2FE', 1 - ep, 5);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 28, ep, debris);
      if (ep < 0.16) {
        ctx.fillStyle = `rgba(224,242,254,${(1 - ep / 0.16) * 0.68})`;
        ctx.fillRect(0, 0, EXTRA_CW, EXTRA_CH);
      }
    }

    drawBanner(ctx, 'KIRIN!!', '#E0F2FE');
    return true;
  }

  return false;
}
