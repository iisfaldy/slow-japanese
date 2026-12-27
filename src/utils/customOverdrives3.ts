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
import { HD_CH, HD_CW } from './portalDragonRenderer';

export const CUSTOM_OVERDRIVE_3_DURATION_MS = 9800;

export function isCustomOverdrive3Kind(kind: UltimateKind): boolean {
  return (
    kind === 'solar_ring_slash' ||
    kind === 'azure_icicle_13' ||
    kind === 'phantom_trio_blink'
  );
}

interface CustomOverdrive3Params {
  kind: UltimateKind;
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

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function drawCinematicLetterbox(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, HD_CW, 34);
  ctx.fillRect(0, HD_CH - 34, HD_CW, 34);
}

function drawTitleOverlay(ctx: CanvasRenderingContext2D, kanji: string, label: string, color: string, alpha: number) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#09090B';
  ctx.font = '900 32px "Noto Sans JP", sans-serif';
  ctx.fillText(kanji, HD_CW / 2 + 2, 74 + 2);
  ctx.fillStyle = color;
  ctx.fillText(kanji, HD_CW / 2, 74);
  ctx.font = '800 13px monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(label.toUpperCase(), HD_CW / 2, 102);
  ctx.restore();
}

function drawSeveredEnemy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  enemy: MonsterSpecies,
  t: number,
  sepProgress: number,
  charred = false,
  scale = 2.0,
  seamColor = '#E879F9'
) {
  const sep = easeOutCubic(sepProgress);
  const dx = sep * 32;
  const dy = sep * 18;
  const rot = sep * 0.34;

  const drawHalf = (isTop: boolean) => {
    ctx.save();
    ctx.translate(x + (isTop ? dx : -dx * 0.65), y + (isTop ? -dy * 0.55 : dy * 0.32));
    ctx.rotate(isTop ? rot : -rot * 0.42);
    ctx.beginPath();
    // Generous clip bounds with forced scale: 1 inside drawMonsterSprite so bosses NEVER overflow!
    if (isTop) {
      ctx.moveTo(-140, -160);
      ctx.lineTo(140, -160);
      ctx.lineTo(140, -16);
      ctx.lineTo(-140, 26);
    } else {
      ctx.moveTo(-140, 26);
      ctx.lineTo(140, -16);
      ctx.lineTo(140, 140);
      ctx.lineTo(-140, 140);
    }
    ctx.closePath();
    ctx.clip();
    ctx.scale(scale, scale);
    drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: 1, hurt: sep < 0.4 });
    if (charred) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgba(18, 12, 10, ${Math.min(0.84, 0.25 + sep * 0.7)})`;
      ctx.fillRect(-80, -80, 160, 160);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  };

  drawHalf(false);
  drawHalf(true);

  // Crisp glowing slash seam between severed halves
  if (sep > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, 0.9 - sep * 0.55);
    ctx.strokeStyle = charred ? '#F97316' : seamColor;
    ctx.lineWidth = Math.max(2, 10 * (1 - sep * 0.55));
    ctx.beginPath();
    ctx.moveTo(x - 54, y + 12);
    ctx.lineTo(x + 54, y - 10);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 46, y + 10);
    ctx.lineTo(x + 46, y - 8);
    ctx.stroke();
    ctx.restore();
  }

  // Rising embers along the cut
  if (charred && sep > 0.05) {
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const ex = x + Math.sin(t * 9 + i * 2.1) * 34;
      const ey = y - 34 + i * 6 - ((t * 44 + i * 11) % 32);
      ctx.fillStyle = i % 2 === 0 ? '#F97316' : '#FEF08A';
      ctx.globalAlpha = Math.max(0.15, 0.85 - ((t + i * 0.2) % 1) * 0.7);
      ctx.fillRect(ex, ey, 4, 4);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// 1. SOLAR RING EXECUTION (Blazing Sacred Ring Sword -> Cleave & Char "Gosong")
// ---------------------------------------------------------------------------
function renderSolarRingSlash(p: CustomOverdrive3Params) {
  const { ctx, t, skin, weapon, shield, pet, aura, enemy, eyeSwordMode } = p;

  // Fiery sunset sky & molten horizon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HD_CH);
  if (t >= 3.2 && t < 3.6) {
    skyGrad.addColorStop(0, '#FFFFFF');
    skyGrad.addColorStop(0.5, '#FEF08A');
    skyGrad.addColorStop(1, '#EA580C');
  } else {
    skyGrad.addColorStop(0, '#1C0A05');
    skyGrad.addColorStop(0.52, '#7C2D12');
    skyGrad.addColorStop(1, '#EA580C');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, HD_CW, HD_CH);

  // Animated swirling flame streaks across sky
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const sy = 50 + ((i * 23) % 240);
    const sx = ((t * (120 + (i % 5) * 35) + i * 79) % (HD_CW + 220)) - 110;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(254,240,138,0.28)' : 'rgba(249,115,22,0.25)';
    ctx.fillRect(sx, sy, 90 + (i % 4) * 35, 3);
  }
  ctx.restore();

  // Dark basalt horizon ground
  ctx.fillStyle = '#1C1917';
  ctx.fillRect(0, 294, HD_CW, HD_CH - 294);
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(0, 294, HD_CW, 3);

  // Giant rotating sacred Celtic solar ring emblem behind hero!
  const ringAlpha = t < 0.4 ? t / 0.4 : t < 5.6 ? 0.92 : Math.max(0, 1 - (t - 5.6) / 1.5);
  const ringScale = 0.6 + easeOutCubic(t / 1.2) * 0.55;
  ctx.save();
  ctx.translate(210, 185);
  ctx.scale(ringScale, ringScale);
  ctx.rotate(t * 0.75);
  ctx.globalAlpha = ringAlpha;
  // Fiery outer glow halo
  const halo = ctx.createRadialGradient(0, 0, 58, 0, 0, 118);
  halo.addColorStop(0, 'rgba(254,240,138,0.65)');
  halo.addColorStop(0.55, 'rgba(249,115,22,0.45)');
  halo.addColorStop(1, 'rgba(220,38,38,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.fill();
  // Ornate Celtic sun wheel rings
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 8);
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
    ctx.beginPath();
    ctx.moveTo(0, -104);
    ctx.lineTo(10, -76);
    ctx.lineTo(-10, -76);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Giant flaming sacred sword descending & igniting!
  const swordProg = clamp01((t - 0.8) / 2.2);
  const slashProg = clamp01((t - 3.0) / 0.55);
  if (t >= 0.4 && t < 5.6) {
    ctx.save();
    const sx = t < 3.0 ? 210 + swordProg * 90 : 300 + slashProg * 280;
    const sy = t < 3.0 ? 40 + swordProg * 120 : 160 + slashProg * 90;
    const rot = t < 3.0 ? -1.15 + swordProg * 0.45 : -0.7 + slashProg * 1.65;
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    ctx.globalAlpha = t > 4.4 ? Math.max(0, 1 - (t - 4.4) / 1.2) : 1;
    // Swirling fire aura along blade
    for (let f = 0; f < 10; f++) {
      const fx = 24 + f * 20;
      const fy = Math.sin(t * 24 + f) * 10;
      ctx.fillStyle = f % 2 === 0 ? '#EF4444' : '#FACC15';
      ctx.beginPath();
      ctx.arc(fx, fy, 16 + Math.sin(t * 18 + f) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ornate golden crossguard & blazing blade
    ctx.fillStyle = '#451A03';
    ctx.fillRect(-46, -6, 40, 12);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-8, -32, 16, 64);
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(8, -16);
    ctx.lineTo(220, -10);
    ctx.lineTo(256, 0);
    ctx.lineTo(220, 10);
    ctx.lineTo(8, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(212, -3);
    ctx.lineTo(244, 0);
    ctx.lineTo(212, 3);
    ctx.lineTo(14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Camera shake on impact
  ctx.save();
  if (t >= 3.1 && t < 4.5) {
    const mag = (1 - (t - 3.1) / 1.4) * 10;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  // Rider standing heroic on left
  ctx.save();
  ctx.translate(t < 3.0 ? 150 : 190, 260);
  ctx.scale(2.15, 2.15);
  drawRiderSprite(ctx, 0, 0, skin, weapon, t, {
    lunge: slashProg,
    shield,
    aura,
    eyeSwordMode,
  });
  ctx.restore();

  if (pet) {
    ctx.save();
    drawPetSprite(ctx, 82, 274, pet, t, 1.5);
    ctx.restore();
  }

  // Enemy: whole before slash, split in two & charred ("gosong") after slash!
  if (t < 3.35) {
    ctx.save();
    ctx.translate(540, 232);
    ctx.scale(2.05, 2.05);
    drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: 1, hurt: t > 3.1 });
    ctx.restore();
  } else {
    drawSeveredEnemy(ctx, 540, 232, enemy, t, (t - 3.35) / 2.2, true, 2.05, '#F97316');
    // Scorched ground crater beneath charred enemy
    ctx.fillStyle = 'rgba(9,9,11,0.72)';
    ctx.beginPath();
    ctx.ellipse(540, 298, 92, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Giant diagonal flaming slash ribbon at moment of cleave
  if (t >= 3.1 && t < 4.2) {
    const a = Math.max(0, 1 - (t - 3.1) / 1.1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 34 * a;
    ctx.beginPath();
    ctx.moveTo(310, 325);
    ctx.lineTo(700, 95);
    ctx.stroke();
    ctx.strokeStyle = '#FEF9C3';
    ctx.lineWidth = 12 * a;
    ctx.beginPath();
    ctx.moveTo(310, 325);
    ctx.lineTo(700, 95);
    ctx.stroke();
    ctx.restore();
  }

  // Flying ash & fire embers across whole screen after cleave
  if (t >= 3.2) {
    ctx.save();
    for (let i = 0; i < 32; i++) {
      const ex = (480 + (i * 47) % 240 - t * 25 + 800) % HD_CW;
      const ey = (300 - ((t - 3.2) * (60 + (i % 6) * 24) + i * 19) % 280 + 300) % HD_CH;
      ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#FACC15' : '#EF4444';
      ctx.fillRect(ex, ey, 4, 4);
    }
    ctx.restore();
  }

  ctx.restore();
  drawCinematicLetterbox(ctx);
  drawTitleOverlay(
    ctx,
    '日輪焔斬',
    'Solar Ring Execution',
    '#FEF08A',
    t < 0.4 ? t / 0.4 : t < 2.6 ? 1 : Math.max(0, 1 - (t - 2.6) / 0.6)
  );
}

// ---------------------------------------------------------------------------
// 2. 26 AZURE ICICLE SEAL (Rotating Seal + 26 Shattering Icicles + Flying Dragon!)
// ---------------------------------------------------------------------------
const ICICLE_SPECS = Array.from({ length: 26 }, (_, i) => ({
  idx: i,
  delay: 1.25 + i * 0.145,
  startX: 392 + ((i * 37) % 300) + (i % 2 === 0 ? -38 : 42),
  startY: 66 + (i % 3) * 12,
  targetX: 462 + ((i * 29) % 156),
  targetY: 212 + ((i * 19) % 68),
  len: 42 + (i % 4) * 11,
}));

const FROZEN_SHARDS = Array.from({ length: 42 }, (_, i) => ({
  originIdx: i % 3,
  ang: ((i * 137.5) * Math.PI) / 180,
  spd: 120 + (i % 7) * 44,
  sz: 7 + (i % 4) * 4,
  rotSpd: (i % 2 === 0 ? 1 : -1) * (4 + (i % 5) * 1.4),
}));

function drawFlyingIceDragon(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, diveAngle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(diveAngle);
  const flap = Math.sin(t * 22) * 28;

  // Frost energy aura trail behind dragon
  const aura = ctx.createLinearGradient(0, 0, -240, 0);
  aura.addColorStop(0, 'rgba(224,242,254,0.85)');
  aura.addColorStop(0.45, 'rgba(56,189,248,0.45)');
  aura.addColorStop(1, 'rgba(2,132,199,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.moveTo(24, -18);
  ctx.lineTo(-240, -52);
  ctx.lineTo(-240, 52);
  ctx.lineTo(24, 18);
  ctx.closePath();
  ctx.fill();

  // Flowing serpentine tail
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-96, Math.sin(t * 14) * 18, -148, Math.cos(t * 12) * 14);
  ctx.stroke();
  ctx.strokeStyle = '#BAE6FD';
  ctx.lineWidth = 7;
  ctx.stroke();

  // Back wing
  ctx.fillStyle = '#0369A1';
  ctx.beginPath();
  ctx.moveTo(-8, -12);
  ctx.lineTo(-68, -68 + flap * 0.7);
  ctx.lineTo(-104, -30 + flap * 0.4);
  ctx.lineTo(-34, -8);
  ctx.closePath();
  ctx.fill();

  // Sleek armored body
  ctx.fillStyle = '#0EA5E9';
  ctx.beginPath();
  ctx.ellipse(-6, 0, 52, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.ellipse(-4, 10, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front wing sweeping hard
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(2, -6);
  ctx.lineTo(-42, -78 - flap);
  ctx.lineTo(-88, -42 - flap * 0.65);
  ctx.lineTo(-22, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Sharp dragon neck & fierce horned head facing forward (+X)
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.moveTo(32, -16);
  ctx.lineTo(74, -22);
  ctx.lineTo(96, -8);
  ctx.lineTo(76, 12);
  ctx.lineTo(32, 16);
  ctx.closePath();
  ctx.fill();
  // Crystal crown horns
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.moveTo(52, -19);
  ctx.lineTo(28, -46);
  ctx.lineTo(44, -14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(64, -19);
  ctx.lineTo(46, -42);
  ctx.lineTo(56, -15);
  ctx.closePath();
  ctx.fill();
  // Glowing cyan eye
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(68, -12, 8, 5);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(72, -11, 4, 3);
  // Claws tucked for high-speed ram
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(24, 14, 14, 6);
  ctx.fillRect(6, 16, 12, 5);
  ctx.restore();
}

function renderAzureIcicle13(p: CustomOverdrive3Params) {
  const { ctx, t, skin, weapon, shield, pet, aura, enemy, eyeSwordMode } = p;

  const foes = [
    { x: 472, y: 242, sc: 1.4 },
    { x: 540, y: 226, sc: 1.85 },
    { x: 604, y: 246, sc: 1.38 },
  ];

  // Zoom in during icicle hail, pull back smoothly for the dragon dive & shattering explosion!
  const zoomIn = t < 1.8 ? 0 : t < 3.2 ? easeOutCubic((t - 1.8) / 1.4) : t < 5.6 ? 1 : Math.max(0, 1 - (t - 5.6) / 0.9);
  const camZoom = 1 + zoomIn * 0.42;
  const focusX = 360 + zoomIn * 155;
  const focusY = 190 + zoomIn * 36;

  // Crisp sapphire-frost sky gradient (white flash right as dragon shatters frozen foes)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HD_CH);
  if (t >= 6.45 && t < 6.72) {
    skyGrad.addColorStop(0, '#E0F2FE');
    skyGrad.addColorStop(0.5, '#FFFFFF');
    skyGrad.addColorStop(1, '#38BDF8');
  } else {
    skyGrad.addColorStop(0, '#021226');
    skyGrad.addColorStop(0.55, '#075985');
    skyGrad.addColorStop(1, '#38BDF8');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, HD_CW, HD_CH);

  ctx.save();
  if (t >= 6.4 && t < 7.6) {
    const mag = (1 - (t - 6.4) / 1.2) * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  ctx.translate(HD_CW / 2, HD_CH / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-focusX, -focusY);

  // Clean snowy ground plane
  ctx.fillStyle = '#0C4A6E';
  ctx.fillRect(-160, 292, HD_CW + 320, 160);
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(-160, 292, HD_CW + 320, 4);

  // Hero standing calmly and COMPLETELY UNFROZEN on left!
  ctx.save();
  ctx.translate(148, 260);
  ctx.scale(2.05, 2.05);
  drawRiderSprite(ctx, 0, 0, skin, weapon, t, {
    shield,
    aura,
    eyeSwordMode,
  });
  ctx.restore();

  if (pet) {
    drawPetSprite(ctx, 84, 274, pet, t, 1.4);
  }

  // Rotating LIGHT-BLUE CIRCULAR MAGIC SEAL high above the enemies!
  const sealAlpha = t < 0.45 ? t / 0.45 : t < 5.5 ? 0.96 : Math.max(0, 1 - (t - 5.5) / 0.9);
  ctx.save();
  ctx.translate(534, 80);
  ctx.scale(1, 0.36);
  ctx.rotate(t * 1.65);
  ctx.globalAlpha = sealAlpha;
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 152, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 126, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#BAE6FD';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 84, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a1 = (Math.PI * 2 * i) / 6;
    const a2 = (Math.PI * 2 * ((i + 2) % 6)) / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a1) * 126, Math.sin(a1) * 126);
    ctx.lineTo(Math.cos(a2) * 126, Math.sin(a2) * 126);
    ctx.stroke();
  }
  ctx.restore();

  // Enemy group: hit by 26 icicles -> frozen solid in crystal -> shattered by the flying dragon!
  const dragonHitAt = 6.5;
  const hitNow = t > 1.55 && t < 5.6 && ICICLE_SPECS.some((ic) => t >= ic.delay + 0.28 && t <= ic.delay + 0.44);
  const frostTint = clamp01((t - 2.3) / 2.2);

  if (t < dragonHitAt) {
    for (const f of foes) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.sc, f.sc);
      drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: 1, hurt: hitNow || t >= 5.2 });
      if (frostTint > 0.05) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = `rgba(125,211,252,${frostTint * 0.65})`;
        ctx.fillRect(-60, -60, 120, 120);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();

      // Solid translucent crystal block encasing frozen foes (t: 4.5 -> 6.5)
      if (t >= 4.5) {
        const enc = clamp01((t - 4.5) / 0.6);
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.globalAlpha = enc * 0.56;
        ctx.fillStyle = '#7DD3FC';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -48 * f.sc * 0.72);
        ctx.lineTo(34 * f.sc * 0.72, -16 * f.sc * 0.72);
        ctx.lineTo(28 * f.sc * 0.72, 34 * f.sc * 0.72);
        ctx.lineTo(-28 * f.sc * 0.72, 34 * f.sc * 0.72);
        ctx.lineTo(-34 * f.sc * 0.72, -16 * f.sc * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  } else {
    // Frozen bodies SHATTER into dozens of spinning translucent ice fragments!
    const shT = t - dragonHitAt;
    for (const s of FROZEN_SHARDS) {
      const origin = foes[s.originIdx];
      const px = origin.x + Math.cos(s.ang) * s.spd * shT;
      const py = origin.y + Math.sin(s.ang) * s.spd * shT + shT * shT * 185;
      const alpha = Math.max(0, 1 - shT / 2.3);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(px, py);
      ctx.rotate(shT * s.rotSpd);
      ctx.fillStyle = s.originIdx === 1 ? '#E0F2FE' : '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(0, -s.sz);
      ctx.lineTo(s.sz * 0.7, 0);
      ctx.lineTo(0, s.sz);
      ctx.lineTo(-s.sz * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    // Frost blast shockwave ring
    if (shT < 1.2) {
      const a = Math.max(0, 1 - shT / 1.2);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 10 * a;
      ctx.beginPath();
      ctx.arc(540, 232, 30 + shT * 210, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Launch ALL 26 razor-sharp azure icicles — EACH SHATTERS & DISAPPEARS immediately on impact!
  for (const ic of ICICLE_SPECS) {
    if (t < ic.delay) continue;
    const pFlight = (t - ic.delay) / 0.36;
    if (pFlight < 1) {
      const ix = ic.startX + (ic.targetX - ic.startX) * pFlight;
      const iy = ic.startY + (ic.targetY - ic.startY) * pFlight;
      const ang = Math.atan2(ic.targetY - ic.startY, ic.targetX - ic.startX);

      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(ang);
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.moveTo(ic.len * 0.52, 0);
      ctx.lineTo(-ic.len * 0.35, -8);
      ctx.lineTo(-ic.len * 0.55, 0);
      ctx.lineTo(-ic.len * 0.35, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.moveTo(ic.len * 0.46, 0);
      ctx.lineTo(-ic.len * 0.28, -3.5);
      ctx.lineTo(-ic.len * 0.42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Disappeared on contact -> burst into sparkling vanishing ice splinters!
      const impT = t - (ic.delay + 0.36);
      if (impT < 0.48) {
        const a = Math.max(0, 1 - impT / 0.48);
        ctx.save();
        ctx.globalAlpha = a;
        for (let k = 0; k < 5; k++) {
          const sa = ((ic.idx * 53 + k * 72) * Math.PI) / 180;
          const sx = ic.targetX + Math.cos(sa) * impT * 96;
          const sy = ic.targetY + Math.sin(sa) * impT * 96 + impT * impT * 60;
          ctx.fillStyle = k % 2 === 0 ? '#FFFFFF' : '#7DD3FC';
          ctx.fillRect(sx - 2.5, sy - 2.5, 5, 5);
        }
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ic.targetX, ic.targetY, 5 + impT * 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Flying Ice Dragon swoops from upper-left slamming straight through the frozen trio!
  if (t >= 5.55 && t <= 7.8) {
    const dp = (t - 5.55) / 2.25;
    const dx = -180 + dp * 1080;
    const dy = 70 + Math.sin(dp * Math.PI) * 165;
    const diveAng = Math.cos(dp * Math.PI) * 0.46;
    drawFlyingIceDragon(ctx, dx, dy, t, diveAng);
  }

  // Sparkling drifting frost flakes
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 32; i++) {
    const fx = (i * 41 + t * 24) % HD_CW;
    const fy = (i * 29 + t * 52) % 300;
    ctx.fillRect(fx, fy, 3, 3);
  }

  ctx.restore();
  drawCinematicLetterbox(ctx);
  drawTitleOverlay(
    ctx,
    '二十六氷龍',
    '26 Azure Icicle Dragon',
    '#BAE6FD',
    t < 0.4 ? t / 0.4 : t < 2.2 ? 1 : Math.max(0, 1 - (t - 2.2) / 0.6)
  );
}

// ---------------------------------------------------------------------------
// 3. PHANTOM TRIO SEVER (Blink Behind -> Sever All 3 -> Shadow-Fire Explosion + Zoom Out!)
// ---------------------------------------------------------------------------
const SHADOW_FIRE_WISPS = Array.from({ length: 36 }, (_, i) => ({
  foeIdx: i % 3,
  ang: ((i * 79) % 360) * (Math.PI / 180),
  rad: 18 + (i % 6) * 19,
  spd: 42 + (i % 5) * 18,
  sz: 12 + (i % 4) * 7,
}));

function renderPhantomTrioBlink(p: CustomOverdrive3Params) {
  const { ctx, t, skin, weapon, shield, pet, aura, enemy, eyeSwordMode } = p;

  const foes = [
    { x: 205, y: 236, sc: 1.55, cutAt: 2.25 },
    { x: 525, y: 236, sc: 1.55, cutAt: 3.95 },
    { x: 365, y: 220, sc: 1.95, cutAt: 5.55 },
  ];

  // Dynamic camera: zoom onto each target, then dramatic ZOOM OUT on the shadow-fire explosion!
  let camX = HD_CW / 2;
  let camY = HD_CH / 2;
  let camZ = 1.0;
  if (t >= 1.7 && t < 3.25) {
    const p1 = Math.sin(clamp01((t - 1.7) / 1.55) * Math.PI);
    camX = HD_CW / 2 + (foes[0].x - HD_CW / 2) * p1;
    camY = HD_CH / 2 + (foes[0].y - HD_CH / 2) * p1;
    camZ = 1 + p1 * 0.56;
  } else if (t >= 3.45 && t < 4.95) {
    const p2 = Math.sin(clamp01((t - 3.45) / 1.5) * Math.PI);
    camX = HD_CW / 2 + (foes[1].x - HD_CW / 2) * p2;
    camY = HD_CH / 2 + (foes[1].y - HD_CH / 2) * p2;
    camZ = 1 + p2 * 0.56;
  } else if (t >= 5.1 && t < 6.45) {
    const p3 = easeOutCubic(clamp01((t - 5.1) / 0.7));
    camX = HD_CW / 2 + (foes[2].x - HD_CW / 2) * p3;
    camY = HD_CH / 2 + (foes[2].y - HD_CH / 2) * p3;
    camZ = 1 + p3 * 0.68;
  } else if (t >= 6.45) {
    // Dramatic smooth ZOOM OUT pulling wider than 1.0 to showcase all 3 exploding foes!
    const zOut = easeOutCubic(clamp01((t - 6.45) / 1.65));
    camX = foes[2].x + (HD_CW / 2 - foes[2].x) * zOut;
    camY = foes[2].y + (HD_CH / 2 - foes[2].y) * zOut;
    camZ = 1.68 - zOut * 0.80; // pulls out to 0.88 wide-angle finale!
  }

  // Deep violet-indigo moonlit sky with shadow-fire glow during finale
  const expFlash = t >= 6.45 && t < 6.72;
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HD_CH);
  if (expFlash) {
    skyGrad.addColorStop(0, '#4C1D95');
    skyGrad.addColorStop(0.5, '#E879F9');
    skyGrad.addColorStop(1, '#1E1B4B');
  } else {
    skyGrad.addColorStop(0, '#090517');
    skyGrad.addColorStop(0.55, '#1E1B4B');
    skyGrad.addColorStop(1, t >= 6.45 ? '#4C1D95' : '#31105E');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, HD_CW, HD_CH);

  // Subtle crescent moon behind clouds
  ctx.fillStyle = '#F5D0FE';
  ctx.beginPath();
  ctx.arc(135, 86, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#120C2B';
  ctx.beginPath();
  ctx.arc(149, 78, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  if (t >= 6.45 && t < 8.2) {
    const mag = (1 - (t - 6.45) / 1.75) * 16;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  ctx.translate(HD_CW / 2, HD_CH / 2);
  ctx.scale(camZ, camZ);
  ctx.translate(-camX, -camY);

  // Simple clean reflective ground plane extending wide for zoom-out finale
  ctx.fillStyle = '#0B0916';
  ctx.fillRect(-320, 294, HD_CW + 640, 260);
  ctx.fillStyle = t >= 6.45 ? '#E879F9' : '#A855F7';
  ctx.fillRect(-320, 294, HD_CW + 640, 3);

  // Hero position via phantom blinks behind enemies
  let heroX = 110;
  let heroY = 262;
  let heroVisible = true;
  let heroLunge = 0;

  if (t < 1.1) {
    heroX = 110;
  } else if (t < 1.7) {
    heroVisible = Math.floor(t * 28) % 2 === 0;
    heroX = 110;
  } else if (t < 3.25) {
    heroX = foes[0].x - 62;
    heroY = 258;
    heroLunge = clamp01((t - 1.9) / 0.35);
  } else if (t < 4.95) {
    heroX = foes[1].x + 62;
    heroY = 258;
    heroLunge = clamp01((t - 3.65) / 0.35);
  } else if (t < 6.5) {
    heroX = foes[2].x - 66;
    heroY = 252;
    heroLunge = clamp01((t - 5.35) / 0.35);
  } else {
    // Cool walk-away / heroic sheath pose in foreground left during wide shadow-fire detonation!
    heroX = 94;
    heroY = 262;
    heroLunge = 0;
  }

  if (heroVisible) {
    ctx.save();
    ctx.translate(heroX, heroY);
    ctx.scale(1.85, 1.85);
    drawRiderSprite(ctx, 0, 0, skin, weapon, t, {
      lunge: heroLunge,
      shield,
      aura,
      eyeSwordMode,
    });
    ctx.restore();
  }

  if (pet && t < 1.7) {
    drawPetSprite(ctx, 64, 274, pet, t, 1.35);
  }

  // Draw the 3 NPC enemies (intact -> cleanly severed with fixed scale:1 for ALL monsters -> engulfed in shadow-fire!)
  for (const f of foes) {
    if (t < f.cutAt) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.sc, f.sc);
      drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: 1, hurt: t > f.cutAt - 0.22 });
      ctx.restore();
    } else {
      drawSeveredEnemy(ctx, f.x, f.y, enemy, t, (t - f.cutAt) / 1.05, t >= 6.55, f.sc, '#E879F9');
    }

    // Blazing magenta-white slash streak across each severed enemy!
    if (t >= f.cutAt - 0.08 && t < f.cutAt + 0.58) {
      const a = Math.max(0, 1 - (t - (f.cutAt - 0.08)) / 0.66);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#E879F9';
      ctx.lineWidth = 24 * a;
      ctx.beginPath();
      ctx.moveTo(f.x - 115, f.y + 52);
      ctx.lineTo(f.x + 115, f.y - 52);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 7 * a;
      ctx.beginPath();
      ctx.moveTo(f.x - 115, f.y + 52);
      ctx.lineTo(f.x + 115, f.y - 52);
      ctx.stroke();
      ctx.restore();
    }
  }

  // MASSIVE SHADOW-FIRE EXPLOSION ("ledakan api bayangan") across all 3 enemies after the final cut!
  if (t >= 6.45) {
    const et = t - 6.45;
    for (const f of foes) {
      // Dark obsidian-violet expanding fireball pillar
      const rad = 28 + easeOutCubic(et / 1.1) * 105;
      const fireGrad = ctx.createRadialGradient(f.x, f.y - 12, 8, f.x, f.y - 12, rad);
      fireGrad.addColorStop(0, 'rgba(255,255,255,0.92)');
      fireGrad.addColorStop(0.28, 'rgba(232,121,249,0.88)');
      fireGrad.addColorStop(0.62, 'rgba(88,28,135,0.78)');
      fireGrad.addColorStop(1, 'rgba(9,5,20,0)');
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - et / 2.8);
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.arc(f.x, f.y - 12, rad, 0, Math.PI * 2);
      ctx.fill();

      // Rising shadow-flame pillar
      ctx.fillStyle = 'rgba(19, 6, 36, 0.72)';
      const pH = easeOutCubic(et / 0.85) * 280;
      ctx.fillRect(f.x - 32 * (1 - et * 0.14), f.y + 42 - pH, 64 * (1 - et * 0.14), pH);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 18 + et * 145, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Swirling black & neon-violet flame wisps rising everywhere
    for (const w of SHADOW_FIRE_WISPS) {
      const f = foes[w.foeIdx];
      const wx = f.x + Math.cos(w.ang + et * 2.1) * (w.rad + et * 64);
      const wy = f.y - et * w.spd * 2.4 + Math.sin(w.ang) * 24;
      const a = Math.max(0, 0.92 - et / 2.85);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = w.foeIdx % 2 === 0 ? '#090517' : '#A855F7';
      ctx.beginPath();
      ctx.arc(wx, wy, w.sz * (1 - et * 0.18), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F5D0FE';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Speed teleport streak lines during blinks
  if ((t >= 1.15 && t < 1.8) || (t >= 3.2 && t < 3.65) || (t >= 4.9 && t < 5.35)) {
    ctx.save();
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#E879F9' : '#FFFFFF';
      ctx.globalAlpha = 0.45;
      ctx.fillRect((i * 71 + t * 500) % HD_CW, 80 + i * 18, 120, 2);
    }
    ctx.restore();
  }

  ctx.restore();
  drawCinematicLetterbox(ctx);
  drawTitleOverlay(
    ctx,
    '幻影三閃・黒焔',
    'Phantom Trio · Shadow-Fire',
    '#F5D0FE',
    t < 0.4 ? t / 0.4 : t < 1.8 ? 1 : Math.max(0, 1 - (t - 1.8) / 0.5)
  );
}

export function renderCustomOverdrive3(p: CustomOverdrive3Params): void {
  if (p.kind === 'solar_ring_slash') {
    renderSolarRingSlash(p);
    return;
  }
  if (p.kind === 'azure_icicle_13') {
    renderAzureIcicle13(p);
    return;
  }
  renderPhantomTrioBlink(p);
}
