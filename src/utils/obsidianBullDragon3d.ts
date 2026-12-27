import type {
  MonsterSpecies,
  RiderAura,
  RiderPet,
  RiderShield,
  RiderSkill,
  RiderSkin,
  RiderWeapon,
} from '../data/riderRpgData';
import { drawMonsterSprite, drawPetSprite, drawRiderSprite } from './riderSprites';
import { HD_CH, HD_CW } from './portalDragonRenderer';

export const OBSIDIAN_BULL_DRAGON_DURATION_MS = 11000;

interface ObsidianBullDragonParams {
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

function easeInCubic(t: number): number {
  const c = clamp01(t);
  return c * c * c;
}

function drawLetterbox(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#05030A';
  ctx.fillRect(0, 0, HD_CW, 34);
  ctx.fillRect(0, HD_CH - 34, HD_CW, 34);
}

/**
 * Draw the jet-black 3D-shaded Obsidian Bull Dragon:
 * - Obsidian black scales (#0B0812 / #1E1728)
 * - Royal purple underbelly & wing membranes (#6B21A8 / #A855F7)
 * - Thick bull-like horns curving slightly forward
 * - Four powerful legs & roaring jaw
 */
function drawObsidianBullDragon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  opts: {
    scale?: number;
    angle?: number;
    flipX?: boolean;
    mouthOpen?: number; // 0..1
    clawSwipe?: number; // 0..1
  } = {}
) {
  const sc = opts.scale ?? 1;
  const flap = Math.sin(t * 14) * 26;
  const breathe = Math.sin(t * 6) * 4;
  const mouth = clamp01(opts.mouthOpen ?? 0);
  const swipe = clamp01(opts.clawSwipe ?? 0);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale((opts.flipX ? -1 : 1) * sc, sc);
  if (opts.angle) ctx.rotate(opts.angle);

  // Subtle violet shadow aura around obsidian dragon
  const aura = ctx.createRadialGradient(0, 0, 22, 0, 0, 148);
  aura.addColorStop(0, 'rgba(168, 85, 247, 0.36)');
  aura.addColorStop(0.6, 'rgba(88, 28, 135, 0.16)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 148, 0, Math.PI * 2);
  ctx.fill();

  // Back wing (obsidian ribs + purple membrane)
  ctx.fillStyle = '#4C1D95';
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(-92, -96 + flap * 0.7);
  ctx.lineTo(-144, -44 + flap * 0.45);
  ctx.lineTo(-78, -22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#09070D';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Whipping muscular black tail with purple spine ridge & spade tip
  ctx.strokeStyle = '#0B0812';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-58, 16);
  ctx.quadraticCurveTo(-116, 26 + breathe * 3, -162, -6 + breathe * 2);
  ctx.stroke();
  ctx.strokeStyle = '#9333EA';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-60, 12);
  ctx.quadraticCurveTo(-116, 22 + breathe * 3, -158, -10 + breathe * 2);
  ctx.stroke();
  ctx.fillStyle = '#A855F7';
  ctx.beginPath();
  ctx.moveTo(-158, -10 + breathe * 2);
  ctx.lineTo(-182, -20 + breathe * 2);
  ctx.lineTo(-170, 4 + breathe * 2);
  ctx.closePath();
  ctx.fill();

  // Hind legs
  ctx.fillStyle = '#14101D';
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.lineTo(-66, 56);
  ctx.lineTo(-42, 62);
  ctx.lineTo(-24, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#D8B4FE'; // hind claws
  ctx.fillRect(-52, 58, 8, 6);
  ctx.fillRect(-62, 56, 8, 6);

  // Heavy muscular torso (obsidian black upper body + segmented purple underbelly)
  ctx.fillStyle = '#0B0812';
  ctx.beginPath();
  ctx.ellipse(-6, 4, 68, 34, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2E1065';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Purple ribbed underbelly plates
  ctx.fillStyle = '#7E22CE';
  ctx.beginPath();
  ctx.ellipse(-4, 20, 56, 15, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C084FC';
  ctx.lineWidth = 2;
  for (let i = -38; i <= 34; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 9);
    ctx.lineTo(i - 4, 30);
    ctx.stroke();
  }

  // Front lunging claw arm (swipes forward dramatically!)
  ctx.save();
  ctx.translate(28, 12);
  ctx.rotate(-0.2 + swipe * 0.9);
  ctx.fillStyle = '#14101D';
  ctx.fillRect(-8, -6, 36, 16);
  ctx.fillStyle = '#9333EA';
  ctx.fillRect(10, 4, 18, 6);
  // Razor purple-white claws
  ctx.fillStyle = '#F5D0FE';
  for (let c = -4; c <= 8; c += 6) {
    ctx.beginPath();
    ctx.moveTo(28, c);
    ctx.lineTo(48 + swipe * 10, c + 2);
    ctx.lineTo(28, c + 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Massive Front Wing sweeping upward & back
  ctx.fillStyle = '#6B21A8';
  ctx.beginPath();
  ctx.moveTo(-2, -10);
  ctx.lineTo(-56, -112 - flap);
  ctx.lineTo(-116, -68 - flap * 0.72);
  ctx.lineTo(-132, -16 - flap * 0.45);
  ctx.lineTo(-34, -2);
  ctx.closePath();
  ctx.fill();
  // Obsidian wing bones
  ctx.strokeStyle = '#09070D';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-2, -10);
  ctx.lineTo(-56, -112 - flap);
  ctx.moveTo(-56, -112 - flap);
  ctx.lineTo(-116, -68 - flap * 0.72);
  ctx.moveTo(-28, -56 - flap * 0.5);
  ctx.lineTo(-108, -28 - flap * 0.45);
  ctx.stroke();

  // Thick armored neck angled forward
  ctx.fillStyle = '#0B0812';
  ctx.beginPath();
  ctx.moveTo(30, -18);
  ctx.lineTo(66, -34);
  ctx.lineTo(78, 2);
  ctx.lineTo(38, 16);
  ctx.closePath();
  ctx.fill();
  // Purple neck underside
  ctx.fillStyle = '#7E22CE';
  ctx.beginPath();
  ctx.moveTo(40, 14);
  ctx.lineTo(76, 0);
  ctx.lineTo(72, -10);
  ctx.lineTo(38, 4);
  ctx.closePath();
  ctx.fill();

  // Head + Jaw (opens wide when roaring or blasting purple-black flame beam!)
  ctx.save();
  ctx.translate(70, -24);

  // Lower jaw hinged by mouthOpen
  ctx.save();
  ctx.rotate(0.1 + mouth * 0.48);
  ctx.fillStyle = '#181024';
  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.lineTo(40, 10);
  ctx.lineTo(34, 22);
  ctx.lineTo(-8, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#A855F7'; // glowing throat inside open maw
  if (mouth > 0.2) {
    ctx.beginPath();
    ctx.ellipse(16, 6, 16, 8 * mouth, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(22, 4, 4, 7);
  ctx.fillRect(10, 5, 4, 6);
  ctx.restore();

  // Upper skull (obsidian black with fierce angular brow)
  ctx.fillStyle = '#09070D';
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(28, -20);
  ctx.lineTo(48, -4);
  ctx.lineTo(42, 8);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7E22CE';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Upper fangs
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(26, 7, 4, 8);
  ctx.fillRect(14, 7, 4, 7);

  // Glowing piercing violet-magenta eye
  ctx.fillStyle = '#E879F9';
  ctx.beginPath();
  ctx.moveTo(14, -10);
  ctx.lineTo(28, -12);
  ctx.lineTo(22, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(20, -10, 4, 4);

  // ICONIC BULL HORNS curving FORWARD slightly!
  const drawBullHorn = (ox: number, oy: number, s: number) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(s, s);
    ctx.fillStyle = '#D4D4D8';
    ctx.strokeStyle = '#4C1D95';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    // Swoops upward/outward then curves FORWARD toward +X like a charging bull!
    ctx.quadraticCurveTo(10, -24, 34, -28);
    ctx.quadraticCurveTo(44, -29, 48, -20);
    ctx.quadraticCurveTo(32, -18, 18, -8);
    ctx.quadraticCurveTo(12, -2, 8, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing purple ring collar at horn base
    ctx.fillStyle = '#A855F7';
    ctx.fillRect(-2, -4, 14, 6);
    ctx.restore();
  };
  drawBullHorn(-4, -18, 0.88); // far horn
  drawBullHorn(4, -14, 1.05);  // near horn

  ctx.restore();
  ctx.restore();
}

const STARS = Array.from({ length: 64 }, (_, i) => ({
  x: (i * 97) % HD_CW,
  y: (i * 61) % HD_CH,
  r: i % 5 === 0 ? 2.2 : 1.2,
}));

export function renderObsidianBullDragon3d(p: ObsidianBullDragonParams): void {
  const { ctx, t, skin, weapon, shield, pet, aura, enemy, eyeSwordMode } = p;

  // -------------------------------------------------------------------------
  // ACT 1: 0.0 - 2.3s (Portal Summon & Obsidian Bull Dragon Emergence)
  // -------------------------------------------------------------------------
  if (t < 2.3) {
    const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
    sky.addColorStop(0, '#070312');
    sky.addColorStop(0.55, '#1E1138');
    sky.addColorStop(1, '#3B0764');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, HD_CW, HD_CH);

    ctx.fillStyle = '#0D0915';
    ctx.fillRect(0, 294, HD_CW, HD_CH - 294);
    ctx.fillStyle = '#A855F7';
    ctx.fillRect(0, 294, HD_CW, 3);

    // Spinning dark-violet summoning portal behind hero
    const pScale = easeOutCubic(t / 0.9);
    ctx.save();
    ctx.translate(182, 198);
    ctx.scale(pScale, pScale);
    const pGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 118);
    pGrad.addColorStop(0, '#020105');
    pGrad.addColorStop(0.58, '#4C1D95');
    pGrad.addColorStop(0.84, '#E879F9');
    pGrad.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 74, 116, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F5D0FE';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 102, 0, t * 2, t * 2 + Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();

    // Obsidian Bull Dragon lunges out of the void portal roaring!
    const emerge = easeOutCubic((t - 0.55) / 1.45);
    if (t >= 0.45) {
      drawObsidianBullDragon(ctx, 110 + emerge * 155, 192 - Math.sin(emerge * Math.PI) * 18, t, {
        scale: 0.35 + emerge * 0.62,
        mouthOpen: t > 1.4 ? 0.95 : 0.35,
      });
    }

    // Hero standing steadfast at bottom-left
    ctx.save();
    ctx.translate(105, 266);
    ctx.scale(1.9, 1.9);
    drawRiderSprite(ctx, 0, 0, skin, weapon, t, { shield, aura, eyeSwordMode });
    ctx.restore();
    if (pet) drawPetSprite(ctx, 56, 278, pet, t, 1.3);

    // Enemy trembling on the right
    ctx.save();
    ctx.translate(546, 236);
    ctx.scale(2.0, 2.0);
    drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: 1, hurt: t > 1.7 });
    ctx.restore();

    // Title
    ctx.save();
    ctx.textAlign = 'center';
    ctx.globalAlpha = t < 0.4 ? t / 0.4 : t < 1.9 ? 1 : Math.max(0, 1 - (t - 1.9) / 0.4);
    ctx.fillStyle = '#F5D0FE';
    ctx.font = '900 32px "Noto Sans JP", sans-serif';
    ctx.fillText('黒曜牛龍', HD_CW / 2, 72);
    ctx.font = '800 13px monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('OBSIDIAN BULL DRAGON', HD_CW / 2, 98);
    ctx.restore();
    drawLetterbox(ctx);
    return;
  }

  // -------------------------------------------------------------------------
  // ACT 2: 2.3 - 4.9s (Furious Claw Slash Flurry -> Launch Through Atmosphere!)
  // -------------------------------------------------------------------------
  if (t < 4.9) {
    const a2 = t - 2.3;
    const launchP = easeInCubic(clamp01((a2 - 1.15) / 1.45)); // rises past clouds into space!

    // Sky transitions smoothly from dark violet -> high blue stratosphere -> starry black SPACE!
    const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
    if (launchP < 0.55) {
      sky.addColorStop(0, '#070312');
      sky.addColorStop(0.55, '#3B0764');
      sky.addColorStop(1, '#581C87');
    } else {
      sky.addColorStop(0, '#010105');
      sky.addColorStop(0.65, '#09051F');
      sky.addColorStop(1, '#2E1065');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, HD_CW, HD_CH);

    // Stars fade in as enemy breaks past the atmosphere
    if (launchP > 0.35) {
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = clamp01((launchP - 0.35) / 0.4);
      for (const s of STARS) {
        ctx.fillRect(s.x, (s.y + a2 * 240) % HD_CH, s.r, s.r);
      }
      ctx.globalAlpha = 1;
    }

    // Rushing clouds dropping downward beneath the ascending uppercut!
    if (launchP < 0.88) {
      ctx.fillStyle = `rgba(216,180,254,${0.48 * (1 - launchP * 0.7)})`;
      for (let i = 0; i < 8; i++) {
        const cy = ((i * 68 + a2 * (340 + launchP * 680)) % (HD_CH + 140)) - 70;
        const cx = (i * 119) % HD_CW;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 110 + (i % 3) * 38, 28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Earth curved horizon appearing far below when leaving atmosphere!
    if (launchP > 0.52) {
      const earthDrop = (launchP - 0.52) * 320;
      ctx.save();
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(HD_CW / 2, HD_CH + 220 + earthDrop * 0.5, 360, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.restore();
    }

    // Dragon ferociously clawing & launching the enemy upward!
    const shake = a2 < 1.35 ? 10 : 5;
    ctx.save();
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    const enemyX = a2 < 1.25 ? 495 + Math.sin(a2 * 22) * 14 : 445 + launchP * 40;
    const enemyY = a2 < 1.25 ? 215 - a2 * 22 : 185 - launchP * 110;
    const dragX = a2 < 1.25 ? 285 + Math.sin(a2 * 18) * 38 : 300;
    const dragY = a2 < 1.25 ? 198 : 225 - launchP * 70;

    drawObsidianBullDragon(ctx, dragX, dragY, t, {
      scale: 0.96,
      angle: a2 < 1.25 ? -0.14 : -0.78,
      mouthOpen: 0.72,
      clawSwipe: (Math.sin(a2 * 26) + 1) * 0.5,
    });

    // Enemy tumbling & wincing in agony!
    ctx.save();
    ctx.translate(enemyX, enemyY);
    ctx.rotate(a2 * 3.8);
    ctx.scale(1.85, 1.85);
    drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: 1, hurt: true });
    ctx.restore();

    // Violet X-claw tear slashes ripping across the enemy!
    if (a2 < 1.6) {
      ctx.save();
      ctx.strokeStyle = '#E879F9';
      ctx.lineWidth = 8;
      for (let k = 0; k < 3; k++) {
        const off = (k - 1) * 20;
        ctx.beginPath();
        ctx.moveTo(enemyX - 58, enemyY - 38 + off + Math.sin(a2 * 30 + k) * 18);
        ctx.lineTo(enemyX + 58, enemyY + 32 + off);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    drawLetterbox(ctx);
    return;
  }

  // -------------------------------------------------------------------------
  // ACT 3: 4.9 - 7.3s (High-Speed Re-Entry Plummet + Dragon Dive Chase!)
  // -------------------------------------------------------------------------
  if (t < 7.3) {
    const a3 = t - 4.9;
    const fallP = a3 / 2.4;

    const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
    sky.addColorStop(0, '#04020B');
    sky.addColorStop(0.55, '#1E1138');
    sky.addColorStop(1, '#581C87');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, HD_CW, HD_CH);

    // Rapid upward-streaming wind & star speedlines
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const sx = (i * 59) % HD_CW;
      const sy = ((i * 71 - a3 * 900) % (HD_CH + 140) + HD_CH + 140) % (HD_CH + 140) - 70;
      ctx.fillStyle = i % 3 === 0 ? '#E879F9' : '#FFFFFF';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(sx, sy, 2.5, 65);
    }
    ctx.restore();

    // Falling enemy burning with atmospheric re-entry fire cone!
    const ex = 435;
    const ey = 148 + easeInCubic(fallP) * 162;
    const reEntry = ctx.createRadialGradient(ex, ey + 28, 12, ex, ey + 20, 96);
    reEntry.addColorStop(0, 'rgba(255,255,255,0.92)');
    reEntry.addColorStop(0.35, 'rgba(249,115,22,0.82)');
    reEntry.addColorStop(0.75, 'rgba(168,85,247,0.52)');
    reEntry.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = reEntry;
    ctx.beginPath();
    ctx.ellipse(ex, ey + 18, 72, 92, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(-a3 * 9.5);
    ctx.scale(1.8, 1.8);
    drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: 1, hurt: true });
    ctx.restore();

    // Obsidian Bull Dragon diving menacingly above the falling enemy charging its jaws!
    drawObsidianBullDragon(ctx, 210 + fallP * 40, 88 + fallP * 24, t, {
      scale: 0.96,
      angle: 0.56,
      mouthOpen: clamp01(a3 / 1.5),
    });

    // Charging glowing violet-black sphere inside dragon jaws!
    const orbR = 8 + clamp01(a3 / 1.6) * 28;
    const orb = ctx.createRadialGradient(285 + fallP * 40, 118 + fallP * 24, 2, 285 + fallP * 40, 118 + fallP * 24, orbR);
    orb.addColorStop(0, '#FFFFFF');
    orb.addColorStop(0.45, '#E879F9');
    orb.addColorStop(0.82, '#1E1B4B');
    orb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(285 + fallP * 40, 118 + fallP * 24, orbR, 0, Math.PI * 2);
    ctx.fill();

    drawLetterbox(ctx);
    return;
  }

  // -------------------------------------------------------------------------
  // ACT 4: 7.3 - 11.0s (COLOSSAL PURPLE-BLACK FLAME BEAM FINALE!)
  // -------------------------------------------------------------------------
  const a4 = t - 7.3;
  const beamOn = a4 < 2.85;
  const flash = a4 < 0.22;

  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  if (flash) {
    sky.addColorStop(0, '#FFFFFF');
    sky.addColorStop(0.5, '#E879F9');
    sky.addColorStop(1, '#3B0764');
  } else {
    sky.addColorStop(0, '#070210');
    sky.addColorStop(0.52, '#2E1065');
    sky.addColorStop(1, '#6B21A8');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, HD_CW, HD_CH);

  ctx.save();
  if (beamOn) {
    const mag = 12 * (1 - a4 / 3.4);
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  // Scorched violet impact horizon
  ctx.fillStyle = '#0D0716';
  ctx.fillRect(-30, 294, HD_CW + 60, 160);
  ctx.fillStyle = '#C084FC';
  ctx.fillRect(-30, 294, HD_CW + 60, 4);

  // Dragon hovering high-left firing straight down onto the enemy!
  drawObsidianBullDragon(ctx, 185, 134, t, {
    scale: 1.0,
    angle: 0.42,
    mouthOpen: beamOn ? 1 : 0.25,
  });

  // Hero standing victorious on ground foreground left
  ctx.save();
  ctx.translate(92, 268);
  ctx.scale(1.8, 1.8);
  drawRiderSprite(ctx, 0, 0, skin, weapon, t, { shield, aura, eyeSwordMode });
  ctx.restore();

  // Enemy pinned inside colossal crater on right
  const ex = 515;
  const ey = 264;
  ctx.save();
  ctx.translate(ex, ey);
  ctx.scale(2.0, 2.0);
  drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: 1, hurt: true });
  ctx.restore();

  // DEVASTATING PURPLE-BLACK FLAME BEAM!
  if (beamOn) {
    const fade = a4 > 2.25 ? 1 - (a4 - 2.25) / 0.6 : 1;
    const beamW = (62 + Math.sin(t * 42) * 10) * fade;
    const sx = 285;
    const sy = 165;

    ctx.save();
    ctx.lineCap = 'round';
    // Outer black-flame envelope
    ctx.strokeStyle = '#05020A';
    ctx.lineWidth = beamW * 1.42;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Royal purple energy body
    ctx.strokeStyle = '#9333EA';
    ctx.lineWidth = beamW;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Hot magenta-violet inner plasma
    ctx.strokeStyle = '#E879F9';
    ctx.lineWidth = beamW * 0.56;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // White-hot blinding center core
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = beamW * 0.24;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Massive expanding dark-purple flame dome over crater impact!
    const domeR = 48 + easeOutCubic(a4 / 1.4) * 145;
    const dg = ctx.createRadialGradient(ex, ey, 10, ex, ey, domeR);
    dg.addColorStop(0, 'rgba(255,255,255,0.95)');
    dg.addColorStop(0.28, 'rgba(232,121,249,0.88)');
    dg.addColorStop(0.62, 'rgba(88,28,135,0.78)');
    dg.addColorStop(0.86, 'rgba(10,4,18,0.65)');
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = fade;
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(ex, ey, domeR, 0, Math.PI * 2);
    ctx.fill();

    // Expanding shockwave rings
    ctx.strokeStyle = '#F5D0FE';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(ex, 294, 42 + ((a4 * 170) % 240), 18 + ((a4 * 52) % 64), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Smooth fade out at very end
  if (a4 > 3.15) {
    ctx.fillStyle = `rgba(0,0,0,${clamp01((a4 - 3.15) / 0.55)})`;
    ctx.fillRect(-40, -40, HD_CW + 80, HD_CH + 80);
  }

  ctx.restore();
  drawLetterbox(ctx);
}
