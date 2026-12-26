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
  // 1. KAMEN RIDER RYUKI FINAL VENT (Red Dragon Breath + Flying Kick!)
  // ------------------------------------------------------------------
  if (kind === 'ryuki_vent') {
    drawStreaks(ctx, t, '#B91C1C', '#FEF08A', 760, 34);
    drawGround(ctx, '#EF4444', u * 520, '#1A0404');

    // Coiled crimson Dragreder hovering upper-left
    const dragX = 68;
    const dragY = 70;
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(dragX - 38, dragY + 6, 48, 12);
    ctx.fillRect(dragX - 48, dragY - 14, 18, 22);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(dragX - 44, dragY - 16, 14, 4);
    ctx.fillRect(dragX - 6, dragY + 2, 10, 14);
    // Dragon snout
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(dragX, dragY - 12, 34, 22);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(dragX + 16, dragY - 6, 7, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(dragX + 26, dragY + 2, 4, 5);
    ctx.fillRect(dragX + 20, dragY + 2, 4, 5);

    const hit = u > 0.68;
    const kickP = u < 0.25 ? 0 : Math.min(1, (u - 0.25) / 0.43);
    const riderX = hit ? 242 : lerp(108, 250, easeInOutQuad(kickP));
    const riderY = hit ? EXTRA_GROUND_Y - 39 : lerp(78, EXTRA_GROUND_Y - 36, easeInQuad(kickP));

    // Blazing fire stream breathed from Dragreder pushing the Rider's kick!
    if (u > 0.16 && u < 0.88) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 28;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(dragX + 28, dragY + 2);
      ctx.lineTo(riderX, riderY + 20);
      ctx.stroke();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 16;
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.restore();
    }

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.68) * 34 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.68 && u < 0.77,
    });

    // Flying tilted Rider Kick pose!
    ctx.save();
    ctx.translate(Math.round(riderX), Math.round(riderY + 20));
    ctx.rotate(hit ? 0 : 0.48);
    drawRiderSprite(ctx, 0, -20, skin, weapon, t * 2, { aura, shield, eyeSwordMode, lunge: hit ? 0 : 0.9 });
    ctx.restore();

    if (hit) {
      const ep = (u - 0.68) / 0.32;
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 26, 20 + ep * 155, 16 + ep * 110, '#FDE047', 1 - ep, 4);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 26, ep, debris);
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
    drawRiderSprite(ctx, heroX, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode, lunge: 0.25 });
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.22,
      silhouette: u > 0.7 && u < 0.78,
    });

    // Widening volcanic flamethrower cone from hand!
    const handX = heroX + 18;
    const handY = EXTRA_GROUND_Y - 24;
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
    const orbX = leadX + 18;
    const orbY = EXTRA_GROUND_Y - 24;

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.62) * 32 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.62 && u < 0.72,
    });

    // Main Rider + Shadow Clone rushing side-by-side holding the giant spiral orb!
    drawRiderSprite(ctx, leadX - 28, EXTRA_GROUND_Y - 43, skin, weapon, t * 2, { aura, shield, eyeSwordMode, lunge: 0.7 });
    drawRiderSprite(ctx, leadX, EXTRA_GROUND_Y - 39, skin, weapon, t * 2, { aura, shield, eyeSwordMode, lunge: 0.7 });

    // Spinning Rasengan sphere with orbital rings!
    const r = hit ? 22 + ((u - 0.62) / 0.38) * 115 : 14 + Math.sin(t * 42) * 2.5;
    const g = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, r);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.5, '#38BDF8');
    g.addColorStop(1, 'rgba(2,132,199,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(orbX, orbY, r, 0, Math.PI * 2);
    ctx.fill();
    drawRing(ctx, orbX, orbY, r * 0.75, r * 0.3, '#FFFFFF', 0.9, 2, t * 14);
    drawRing(ctx, orbX, orbY, r * 0.75, r * 0.3, '#7DD3FC', 0.85, 2, -t * 11);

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
    drawMonsterSprite(ctx, enemyX, EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: u > 0.28,
      silhouette: u > 0.72 && u < 0.8,
    });
    drawRiderSprite(ctx, 74, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });

    // Rapid Dismantle / Cleave slashes crisscrossing the entire arena!
    if (u > 0.22) {
      const nSlashes = Math.min(18, Math.floor((u - 0.22) * 30));
      for (let i = 0; i < nSlashes; i++) {
        const seed = i * 47.3;
        const cx = enemyX + Math.sin(seed) * 76;
        const cy = EXTRA_GROUND_Y - 34 + Math.cos(seed * 1.4) * 48;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((seed % 3.14) - 1.57);
        ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : '#EF4444';
        ctx.fillRect(-52, -2, 104, i % 3 === 0 ? 4 : 2);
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
    const fistX = lerp(heroX + 26, enemyX - 18, fistP);
    const fistY = EXTRA_GROUND_Y - 30;

    drawRiderSprite(ctx, heroX, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode, lunge: 0.3 });
    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.58) * 38 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.58 && u < 0.67,
    });

    // Fiery stretching lava trail arm
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(heroX + 16, fistY - 12, Math.round(fistX - heroX - 16), 24);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(heroX + 16, fistY - 6, Math.round(fistX - heroX - 16), 12);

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
    const ballX = riderX + 22;
    const ballY = EXTRA_GROUND_Y - 22;

    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.56) * 28 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.56 && u < 0.65,
    });
    drawRiderSprite(ctx, riderX, EXTRA_GROUND_Y - 39, skin, weapon, t * 2, { aura, shield, eyeSwordMode, lunge: 0.9 });

    // Blinding Chidori electric sphere + roaring forked bolts!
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
  // 13. ARMORED SUSANOO (Colossal Violet Spectral Samurai Cleave!)
  // ------------------------------------------------------------------
  if (kind === 'susanoo') {
    drawStreaks(ctx, t, '#5B21B6', '#E879F9', 420, 24);
    drawGround(ctx, '#A855F7', 0, '#0C031A');

    // Towering Armored Susanoo giant behind Rider!
    const sx = 98;
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = '#6D28D9';
    // Giant samurai shoulders & torso
    ctx.fillRect(sx - 56, 56, 112, 104);
    ctx.fillStyle = '#A855F7';
    ctx.fillRect(sx - 44, 64, 88, 92);
    // Horned spectral helmet
    ctx.fillStyle = '#7E22CE';
    ctx.fillRect(sx - 24, 24, 48, 36);
    ctx.fillStyle = '#F5D0FE';
    ctx.fillRect(sx - 34, 14, 18, 12);
    ctx.fillRect(sx + 16, 14, 18, 12);
    // Blazing eyes
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx - 12, 40, 8, 5);
    ctx.fillRect(sx + 4, 40, 8, 5);
    // Giant spectral Katana swing!
    const swing = easeInOutQuad(Math.max(0, Math.min(1, (u - 0.28) / 0.34)));
    ctx.save();
    ctx.translate(sx + 38, 96);
    ctx.rotate(lerp(-1.25, 0.58, swing));
    ctx.fillStyle = '#C084FC';
    ctx.fillRect(0, -10, 210, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, -4, 216, 8);
    ctx.restore();
    ctx.restore();

    drawRiderSprite(ctx, sx, EXTRA_GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
    const hit = u > 0.54;
    drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.54) * 32 : 0), EXTRA_GROUND_Y - 30, enemy, t, {
      scale: enemyScale,
      hurt: hit,
      silhouette: u > 0.54 && u < 0.64,
    });
    if (hit) {
      drawRing(ctx, enemyX, EXTRA_GROUND_Y - 26, 24 + ((u - 0.54) / 0.46) * 155, 16 + ((u - 0.54) / 0.46) * 110, '#E879F9', 1 - (u - 0.54) / 0.46, 4);
      drawDebris(ctx, enemyX, EXTRA_GROUND_Y - 26, (u - 0.54) / 0.46, debris);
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

  return false;
}
