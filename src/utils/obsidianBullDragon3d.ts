import type {
  MonsterSpecies,
  RiderAura,
  RiderPet,
  RiderShield,
  RiderSkill,
  RiderSkin,
  RiderWeapon,
} from '../data/riderRpgData';
import { drawRiggedRider } from './riderRig';
import { drawMonsterSprite, drawPetSprite } from './riderSprites';
import {
  drawDarkPurpleMeteorBackdrop,
  drawHdPixelDragon,
  drawPixelLightningHD,
  drawRunicPortal,
  HD_CH,
  HD_CW,
  HD_GROUND_Y,
  type DragonThemePalette,
} from './portalDragonRenderer';

export const OBSIDIAN_BULL_DRAGON_DURATION_MS = 11500;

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

export const OBSIDIAN_BULL_PALETTE: DragonThemePalette = {
  id: 'obsidian_bull_dragon_3d',
  hornStyle: 'bull',
  // Night-void & royal violet backdrop
  skyTop: '#04010A',
  skyMid: '#120326',
  skyBot: '#2A084D',
  skyFloor: '#070210',
  ditherCol: '#3B0764',
  moonAuraInner: 'rgba(192, 132, 252, 0.36)',
  moonAuraOuter: 'rgba(88, 28, 135, 0.25)',
  moonBands: ['#FAF5FF', '#D8B4FE', '#9333EA', '#4C1D95'],
  cloudCols: ['#110524', '#1D093B', '#3B0764'],
  riftInner: 'rgba(216, 180, 254, 0.42)',
  riftOuter: 'rgba(107, 33, 168, 0.26)',
  meteorA: '#C084FC',
  meteorB: '#E879F9',
  farPeak: '#0F041F',
  midCrag: '#080212',
  lavaCol: '#7E22CE',
  lavaHi: '#E879F9',
  groundBase: '#05010B',
  groundTop: '#2E1065',
  groundMid: '#1A063B',
  groundFacetA: '#13042B',
  groundFacetB: '#0D0320',
  groundCrack: '#A855F7',
  // Deep Obsidian Black scales with razor violet-slate specular ridges
  scaleHi: '#4C3D70',
  scaleMid: '#2D2147',
  scaleBase: '#181126',
  scaleDark: '#0A0712',
  scaleSpec: '#A78BFA',
  outline: '#040208',
  // Royal purple segmented belly plates
  bellyHi: '#C084FC',
  bellyMain: '#9333EA',
  bellyDark: '#581C87',
  bellySpec: '#F3E8FF',
  // Heavy metallic-ivory + violet-banded Bull Horns
  hornDark: '#581C87',
  hornMain: '#E9D5FF',
  hornHi: '#FFFFFF',
  // Obsidian-frame wings with royal purple webbed membranes
  wingMemDarkBack: '#150826',
  wingMemMidBack: '#280C4A',
  wingMemHiBack: '#3D126E',
  wingMemDark: '#1E0836',
  wingMemMid: '#4C1D95',
  wingMemHi: '#6B21A8',
  wingVeinBack: '#9333EA',
  wingVein: '#D946EF',
  wingBoneBack: '#140E21',
  wingBone: '#221836',
  wingBoneHi: '#A855F7',
  // Blazing crimson-magenta dragon eyes
  eyeOuter: '#4C0519',
  eyeMid: '#E11D48',
  eyeCore: '#F0ABFC',
  eyePupil: '#09090B',
  eyePupilRim: '#881337',
  eyeSpec: '#FFFFFF',
  // Portal & Dark-Purple Hyper Beam colors
  magicMain: '#9333EA',
  magicHi: '#E879F9',
  magicDark: '#2E1065',
  magicGlow: 'rgba(147, 51, 234, 0.58)',
  bookCover: '#3B0764',
  bookCoverDark: '#2E1065',
  bookTrim: '#E9D5FF',
  bookRuneA: '#A855F7',
  bookRuneB: '#7E22CE',
  kanji: '牛龍',
  beamOuter: '#4C1D95',
  beamMid: '#C026D3',
  beamCore: '#FFFFFF',
};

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

function snap(v: number, unit = 2): number {
  return Math.round(v / unit) * unit;
}

function pRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function drawLetterbox(ctx: CanvasRenderingContext2D) {
  pRect(ctx, 0, 0, HD_CW, 30, '#040109');
  pRect(ctx, 0, HD_CH - 30, HD_CW, 30, '#040109');
  pRect(ctx, 0, 30, HD_CW, 2, '#6B21A8');
  pRect(ctx, 0, HD_CH - 32, HD_CW, 2, '#6B21A8');
}

function drawTeleportColumn(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  intensity: number,
  t: number
) {
  if (intensity <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp01(intensity);
  const halfW = 46 * (0.4 + intensity * 0.8);
  const colGrad = ctx.createLinearGradient(cx - halfW, 0, cx + halfW, 0);
  colGrad.addColorStop(0, 'rgba(88, 28, 135, 0)');
  colGrad.addColorStop(0.28, 'rgba(168, 85, 247, 0.48)');
  colGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
  colGrad.addColorStop(0.72, 'rgba(168, 85, 247, 0.48)');
  colGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
  ctx.fillStyle = colGrad;
  ctx.fillRect(cx - halfW, 0, halfW * 2, HD_CH);

  // Horizontal pixel warp scanlines inside teleport column
  for (let i = 0; i < 16; i++) {
    const sy = ((i * 39 + t * 480) % (HD_CH - 60)) + 30;
    const sw = (24 + ((i * 19) % 44)) * intensity;
    pRect(ctx, cx - sw * 0.5, sy, sw, 3, i % 2 === 0 ? '#FFFFFF' : '#E879F9');
  }

  // Concentric teleport rings
  for (let r = 0; r < 3; r++) {
    const rw = 48 + r * 36 + Math.sin(t * 14 + r) * 8;
    ctx.strokeStyle = r === 1 ? '#FFFFFF' : '#D946EF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 14 - 14, rw * intensity, 16 * intensity, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAerialSkyBackdrop(ctx: CanvasRenderingContext2D, t: number, speedScale = 1) {
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#030108');
  sky.addColorStop(0.45, '#120428');
  sky.addColorStop(1, '#2E0A59');
  ctx.fillStyle = sky;
  ctx.fillRect(-16, -16, HD_CW + 32, HD_CH + 32);

  // Crescent crimson-violet moon high in upper left corner
  const mx = 152;
  const my = 112;
  const mGlow = ctx.createRadialGradient(mx, my, 12, mx, my, 118);
  mGlow.addColorStop(0, 'rgba(216, 180, 254, 0.34)');
  mGlow.addColorStop(0.6, 'rgba(126, 34, 206, 0.16)');
  mGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = mGlow;
  ctx.beginPath();
  ctx.arc(mx, my, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F3E8FF';
  ctx.beginPath();
  ctx.arc(mx, my, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#120428';
  ctx.beginPath();
  ctx.arc(mx + 14, my - 8, 30, 0, Math.PI * 2);
  ctx.fill();

  // Rushing stars & vertical atmospheric speed streaks (showing skyward launch speed!)
  for (let i = 0; i < 48; i++) {
    const sx = snap(((i * 97) % (HD_CW - 20)) + 10, 2);
    const sy = ((i * 61 + t * (280 + (i % 5) * 90) * speedScale) % (HD_CH + 80)) - 40;
    const len = 14 + (i % 4) * 14 * speedScale;
    pRect(ctx, sx, sy, 3, len, i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#E879F9' : '#9333EA');
  }

  // Pixel storm clouds rushing downward past the climbing dragon & enemy
  for (let c = 0; c < 6; c++) {
    const cx = ((c * 173 + 60) % (HD_CW - 120)) + 60;
    const cy = ((c * 119 + t * 240 * speedScale) % (HD_CH + 140)) - 70;
    const w = 136 + (c % 3) * 44;
    pRect(ctx, cx - w * 0.5, cy, w, 24, '#1B0738');
    pRect(ctx, cx - w * 0.35, cy - 12, w * 0.7, 14, '#2A0B52');
    pRect(ctx, cx - w * 0.42, cy + 18, w * 0.84, 6, '#4C1D95');
  }
}

function drawClawArcs(ctx: CanvasRenderingContext2D, x: number, y: number, prog: number) {
  if (prog <= 0 || prog >= 1) return;
  const alpha = 1 - prog;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.55);
  ctx.globalAlpha = alpha;
  for (let s = -1; s <= 2; s++) {
    const offset = s * 22;
    const len = 175 + Math.sin(prog * Math.PI) * 70;
    pRect(ctx, -len * 0.5, offset - 5, len, 10, '#7E22CE');
    pRect(ctx, -len * 0.48, offset - 2, len * 0.96, 4, '#FFFFFF');
  }
  ctx.restore();
}

export function renderObsidianBullDragon3d(args: ObsidianBullDragonParams): void {
  const { ctx, t, skin, pet, skill, enemy } = args;
  ctx.imageSmoothingEnabled = false;

  // Dynamic camera shake across the 4-act timeline
  let shakePow = 0;
  if (t >= 0.45 && t < 1.35) shakePow = 4.5; // Portal warp tear
  else if (t >= 3.3 && t < 4.5) shakePow = 9.0; // Massive claw swipe launch!
  else if (t >= 6.4 && t < 7.2) shakePow = 4.2; // Supersonic overtake boom
  else if (t >= 7.95 && t < 10.45) shakePow = 10.5 + Math.sin(t * 86) * 3.5; // Overhead Hyper Beam!

  const shakeX = shakePow > 0 ? snap(Math.sin(t * 92) * shakePow, 2) : 0;
  const shakeY = shakePow > 0 ? snap(Math.cos(t * 114) * shakePow * 0.72, 2) : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // =========================================================================
  // ACT 1 (0.00s – 2.50s): TELEPORT WARP & 3D OBSIDIAN BULL DRAGON EMERGENCE
  // =========================================================================
  if (t < 2.5) {
    const p = t / 2.5;
    drawDarkPurpleMeteorBackdrop(ctx, t, 1.0 + p * 0.25);

    // Rider & Pet summoning on left
    if (pet) {
      ctx.save();
      ctx.translate(88, HD_GROUND_Y - 24);
      ctx.scale(2.1, 2.1);
      drawPetSprite(ctx, 0, 0, pet, t, 1);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(168, HD_GROUND_Y - 46);
    ctx.scale(2.4, 2.4);
    drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 1,
      bodyLean: -0.08,
      headTilt: -0.14,
      backShoulder: -2.2,
      backElbow: 0.3,
      frontShoulder: -1.8,
      frontElbow: 0.25,
      backHip: -0.25,
      backKnee: -0.2,
      frontHip: 0.28,
      frontKnee: -0.15,
      t,
      scarfIntensity: 1.4,
      auraColor: '#A855F7',
      hideEquipment: true,
      handGlow: '#E879F9',
    });
    ctx.restore();

    // Enemy bracing on right ground
    ctx.save();
    ctx.translate(745, HD_GROUND_Y - 52);
    ctx.scale(2.45, 2.45);
    drawMonsterSprite(ctx, 0, 0, enemy, t, { scale: enemy.isBoss ? 1.38 : 1.08 });
    ctx.restore();

    // Teleport portal & beam pillar opening at center-left
    const portalX = 335;
    const portalY = HD_GROUND_Y - 122;
    const openProg = easeOutCubic(clamp01(p / 0.36));
    drawRunicPortal(ctx, portalX, portalY, 172, 198, t, openProg, OBSIDIAN_BULL_PALETTE);
    drawTeleportColumn(ctx, portalX, portalY, Math.sin(clamp01(p * 1.4) * Math.PI) * 0.95, t);

    // 3D Obsidian Bull Dragon materializes & steps forward out of teleport portal!
    if (p > 0.22) {
      const em = easeOutCubic((p - 0.22) / 0.78);
      const dx = lerp(portalX - 30, 412, em);
      const dy = lerp(portalY + 14, HD_GROUND_Y - 82, em);

      if (p > 0.22 && p < 0.72) {
        drawPixelLightningHD(ctx, portalX, portalY - 70, dx + 60, dy - 20, Math.floor(t * 14), '#E879F9', 5, 22);
      }

      drawHdPixelDragon(
        ctx,
        {
          x: dx,
          y: dy,
          scale: lerp(0.68, 1.08, em),
          bodyLean: lerp(-0.14, 0.04, em),
          neckCurve: lerp(0.35, 0.85, em),
          headAngle: lerp(-0.18, 0.06, em),
          jawOpen: p > 0.58 ? clamp01((p - 0.58) / 0.3) * 0.88 : 0.2,
          wingSpread: lerp(0.25, 0.95, em),
          wingFlap: Math.sin(t * 11) * 0.45,
          tailCoil: lerp(0.3, 0.95, em),
          glowIntensity: 0.75 + em * 0.65,
          emergeClip: em < 0.45,
        },
        t,
        OBSIDIAN_BULL_PALETTE
      );

      // Dragon roar shockwave ring
      if (p > 0.64) {
        const rp = (p - 0.64) / 0.36;
        ctx.save();
        ctx.globalAlpha = (1 - rp) * 0.85;
        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(dx + 74, dy - 64, 30 + rp * 170, 18 + rp * 95, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Banner title
    const barX = Math.round(lerp(-420, 42, easeOutCubic(Math.min(1, p * 2.2))));
    pRect(ctx, barX, 52, 540, 74, 'rgba(10, 3, 22, 0.86)');
    pRect(ctx, barX, 52, 12, 74, '#9333EA');
    pRect(ctx, barX, 122, 540, 4, '#E879F9');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px "Silkscreen", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('TELEPORT SUMMON', barX + 28, 84);
    ctx.fillStyle = '#E9D5FF';
    ctx.font = 'bold 19px "Noto Sans JP", sans-serif';
    ctx.fillText(`${skill.kanji} ${skill.name.toUpperCase()}`, barX + 28, 110);
  }

  // =========================================================================
  // ACT 2 (2.50s – 5.20s): MASSIVE CLAW SWIPE LAUNCHES ENEMY TO THE SKY
  // =========================================================================
  else if (t < 5.2) {
    const p = (t - 2.5) / 2.7;
    drawDarkPurpleMeteorBackdrop(ctx, t, 1.32);

    const strikeMoment = 0.34;
    const hitProg = clamp01((p - strikeMoment) / 0.66);

    // Enemy starts on ground, then gets clawed and rocketed skyward!
    const ex = p < strikeMoment ? 730 : lerp(730, 790, easeOutCubic(hitProg));
    const ey =
      p < strikeMoment
        ? HD_GROUND_Y - 52
        : lerp(HD_GROUND_Y - 52, -135, Math.pow(hitProg, 0.82));

    // Teleport dash trail before claw strike
    if (p < strikeMoment + 0.14) {
      const dash = easeOutCubic(clamp01(p / strikeMoment));
      for (let g = 2; g >= 1; g--) {
        ctx.save();
        ctx.globalAlpha = 0.22 * (3 - g);
        drawHdPixelDragon(
          ctx,
          {
            x: lerp(380, 560, dash) - g * 65,
            y: HD_GROUND_Y - 82,
            scale: 1.08,
            bodyLean: 0.14,
            neckCurve: 0.9,
            headAngle: -0.05,
            jawOpen: 0.72,
            wingSpread: 1.0,
            wingFlap: Math.sin(t * 14) * 0.5,
            tailCoil: 0.7,
            glowIntensity: 1.1,
          },
          t,
          OBSIDIAN_BULL_PALETTE
        );
        ctx.restore();
      }
    }

    // 3D Obsidian Bull Dragon lunges forward with fierce upward claw uppercut!
    const dragonX = p < strikeMoment ? lerp(395, 568, easeOutCubic(p / strikeMoment)) : lerp(568, 520, hitProg * 0.5);
    const dragonY = p < strikeMoment ? HD_GROUND_Y - 82 : lerp(HD_GROUND_Y - 82, HD_GROUND_Y - 120, Math.min(1, hitProg * 1.4));
    drawHdPixelDragon(
      ctx,
      {
        x: dragonX,
        y: dragonY,
        scale: 1.12,
        bodyLean: p < strikeMoment ? 0.15 : -0.22,
        neckCurve: 0.95,
        headAngle: p < strikeMoment ? 0.04 : -0.38,
        jawOpen: 0.85,
        wingSpread: 1.0,
        wingFlap: Math.sin(t * 15) * 0.6,
        tailCoil: 0.9,
        glowIntensity: 1.3,
      },
      t,
      OBSIDIAN_BULL_PALETTE
    );

    // Enemy spinning/wincing as it rockets upward off screen
    ctx.save();
    ctx.translate(ex, ey);
    if (p >= strikeMoment) ctx.rotate(hitProg * 6.8);
    ctx.scale(2.45, 2.45);
    drawMonsterSprite(ctx, 0, 0, enemy, t, {
      scale: enemy.isBoss ? 1.38 : 1.08,
      hurt: p >= strikeMoment,
      silhouette: p >= strikeMoment && p < strikeMoment + 0.09,
    });
    ctx.restore();

    // Vertical purple claw blast + ground launch crater
    if (p >= strikeMoment) {
      drawClawArcs(ctx, 735, HD_GROUND_Y - 68, clamp01((p - strikeMoment) / 0.34));
      if (hitProg > 0.05) {
        drawPixelLightningHD(ctx, 725, HD_GROUND_Y - 24, ex, Math.max(20, ey), Math.floor(t * 18), '#E879F9', 5, 26);
      }
      // Rising shockwave dust column
      const ringA = Math.max(0, 1 - hitProg * 1.4);
      if (ringA > 0) {
        ctx.save();
        ctx.globalAlpha = ringA;
        ctx.strokeStyle = '#C084FC';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(735, HD_GROUND_Y - 30, 45 + hitProg * 210, 16 + hitProg * 58, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // =========================================================================
  // ACT 3 (5.20s – 7.90s): AERIAL PURSUIT — DRAGON OVERTAKES & LOCKS ABOVE FOE
  // =========================================================================
  else if (t < 7.9) {
    const p = (t - 5.2) / 2.7;
    drawAerialSkyBackdrop(ctx, t, p < 0.72 ? 1.85 : lerp(1.85, 0.35, (p - 0.72) / 0.28));

    // Enemy still hurtling skyward, slowing near zenith
    const enemyX = lerp(495, 485, easeInOutQuad(p));
    const enemyY = lerp(310, 398, easeOutCubic(clamp01(p * 0.9)));

    // Draw trailing meteor smoke from enemy's upward knockback
    for (let m = 0; m < 6; m++) {
      const my = enemyY + 34 + m * 24;
      const mx = enemyX + Math.sin(t * 22 + m) * 10;
      ctx.save();
      ctx.globalAlpha = 0.45 - m * 0.06;
      pRect(ctx, mx - 12, my, 24 - m * 2, 14, '#7E22CE');
      ctx.restore();
    }

    ctx.save();
    ctx.translate(enemyX, enemyY);
    ctx.rotate((1 - easeOutCubic(clamp01(p * 1.15))) * 5.2);
    ctx.scale(2.35, 2.35);
    drawMonsterSprite(ctx, 0, 0, enemy, t, {
      scale: enemy.isBoss ? 1.32 : 1.05,
      hurt: true,
    });
    ctx.restore();

    // Obsidian Dragon shoots up from behind/below much faster, overtakes enemy & perches DIRECTLY ABOVE!
    if (p < 0.48) {
      // Phase 3a: Dragon surges up from lower-left past the rising enemy!
      const riseP = easeOutCubic(p / 0.48);
      const dx = lerp(165, 680, riseP);
      const dy = lerp(HD_CH + 90, 96, riseP);

      // Sonic warp rings as dragon overtakes faster!
      drawTeleportColumn(ctx, dx, dy, Math.sin(riseP * Math.PI) * 0.65, t);
      for (let g = 3; g >= 1; g--) {
        ctx.save();
        ctx.globalAlpha = 0.16 * (4 - g);
        drawHdPixelDragon(
          ctx,
          {
            x: dx - g * 38,
            y: dy + g * 46,
            scale: 0.94,
            bodyLean: -0.68,
            neckCurve: 0.9,
            headAngle: -0.18,
            jawOpen: 0.4,
            wingSpread: 0.72,
            wingFlap: Math.sin(t * 18) * 0.6,
            tailCoil: 0.4,
            glowIntensity: 1.2,
          },
          t,
          OBSIDIAN_BULL_PALETTE
        );
        ctx.restore();
      }
      drawHdPixelDragon(
        ctx,
        {
          x: dx,
          y: dy,
          scale: 0.96,
          bodyLean: -0.68,
          neckCurve: 0.9,
          headAngle: -0.18,
          jawOpen: 0.52,
          wingSpread: 0.85,
          wingFlap: Math.sin(t * 18) * 0.65,
          tailCoil: 0.5,
          glowIntensity: 1.35,
        },
        t,
        OBSIDIAN_BULL_PALETTE
      );
    } else {
      // Phase 3b: Dragon banks cleanly right directly ABOVE the enemy, looking straight down & charging hyper beam!
      const hoverP = easeOutCubic((p - 0.48) / 0.52);
      const dx = lerp(640, 446, hoverP);
      const dy = lerp(98, 128, hoverP);
      const charge = clamp01((p - 0.62) / 0.38);

      drawHdPixelDragon(
        ctx,
        {
          x: dx,
          y: dy,
          scale: lerp(0.96, 1.12, hoverP),
          bodyLean: lerp(-0.1, 0.44, hoverP),
          neckCurve: 0.95,
          headAngle: lerp(0.15, 0.56, hoverP),
          jawOpen: lerp(0.35, 1.0, charge),
          wingSpread: 1.0,
          wingFlap: Math.sin(t * 10) * 0.32,
          tailCoil: 0.88,
          glowIntensity: 1.1 + charge * 1.1,
        },
        t,
        OBSIDIAN_BULL_PALETTE
      );

      // Blinding dark-purple plasma singularity gathering at jaws above the enemy
      if (charge > 0) {
        const mx = dx + 68;
        const my = dy + 22;
        const rad = charge * 56;
        const orb = ctx.createRadialGradient(mx, my, 4, mx, my, rad);
        orb.addColorStop(0, '#FFFFFF');
        orb.addColorStop(0.28, '#E879F9');
        orb.addColorStop(0.65, '#7E22CE');
        orb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(mx, my, rad, 0, Math.PI * 2);
        ctx.fill();

        // Locking reticle ring on the enemy directly below
        ctx.save();
        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.6 + Math.sin(t * 24) * 0.3;
        ctx.beginPath();
        ctx.ellipse(enemyX, enemyY, 64 - charge * 16, 28 - charge * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // =========================================================================
  // ACT 4 (7.90s – 11.50s): OVERHEAD HYPER BEAM -> ENEMY BURNS INTO ASH
  // =========================================================================
  else {
    const p = (t - 7.9) / 3.6;
    drawAerialSkyBackdrop(ctx, t, 0.25);

    const enemyX = 485;
    const enemyY = 392;
    const dragonX = 444;
    const dragonY = 122 + Math.sin(t * 5) * 3;
    const mouthX = dragonX + 70;
    const mouthY = dragonY + 26;

    // Beam envelope: instant blast (0..0.06), sustained peak (0.06..0.64), fade (0.64..0.76)
    const beamOn = p < 0.76;
    const beamWidthMult =
      p < 0.06 ? easeOutCubic(p / 0.06) : p < 0.62 ? 1.0 : Math.max(0, 1 - (p - 0.62) / 0.14);

    // Enemy disintegration timeline:
    // 0.00..0.24 = flashing & fracturing inside beam
    // 0.24..0.62 = breaking apart into grey/charcoal/violet ash
    // 0.62..1.00 = completely gone, drifting ash motes floating in slow motion!
    const meltProg = clamp01((p - 0.22) / 0.4);

    if (meltProg < 1) {
      ctx.save();
      ctx.globalAlpha = clamp01(1 - Math.pow(meltProg, 1.3));
      ctx.translate(enemyX + (p < 0.62 ? Math.sin(t * 70) * 5 : 0), enemyY);
      ctx.scale(2.35 * (1 - meltProg * 0.28), 2.35 * (1 - meltProg * 0.15));
      drawMonsterSprite(ctx, 0, 0, enemy, t, {
        scale: enemy.isBoss ? 1.32 : 1.05,
        hurt: true,
        silhouette: true,
      });
      ctx.restore();

      // White-magenta thermal cracks eating across the enemy silhouette
      if (p > 0.08) {
        ctx.save();
        ctx.globalAlpha = (1 - meltProg) * 0.9;
        for (let c = 0; c < 6; c++) {
          const cx = enemyX - 28 + ((c * 23) % 56);
          const cy = enemyY - 30 + c * 11;
          pRect(ctx, cx, cy, 18 + Math.sin(t * 40 + c) * 8, 3, c % 2 === 0 ? '#FFFFFF' : '#E879F9');
        }
        ctx.restore();
      }
    }

    // Drifting Grey, Charcoal & Violet-Ember ASH particles (`hancur menjadi abu`)!
    if (p > 0.18) {
      const ashAge = (p - 0.18) / 0.82; // 0..1
      // Slow-mo drift near the very end!
      const slowDrift = p > 0.72 ? 0.55 + (p - 0.72) * 0.4 : 1.0;
      const ashCount = 86;
      for (let a = 0; a < ashCount; a++) {
        const seed = a * 1.6180339;
        const spreadX = Math.sin(seed * 19.3) * (38 + ashAge * 210 * slowDrift);
        const riseY = -ashAge * (24 + (a % 9) * 16) * slowDrift + Math.cos(seed * 7.1) * (24 + ashAge * 46);
        const ax = enemyX + spreadX + Math.sin(t * 2.2 + a) * 10;
        const ay = enemyY + riseY;
        const sz = a % 6 === 0 ? 6 : a % 2 === 0 ? 4 : 3;
        const fade = clamp01(1 - Math.max(0, ashAge - 0.35) / 0.65);
        ctx.save();
        ctx.globalAlpha = fade * (a % 5 === 0 ? 0.95 : 0.78);
        const col =
          a % 11 === 0 && ashAge < 0.55
            ? '#E879F9'
            : a % 4 === 0
            ? '#1F1B24'
            : a % 3 === 0
            ? '#52525B'
            : a % 2 === 0
            ? '#9CA3AF'
            : '#D4D4D8';
        pRect(ctx, ax, ay, sz, sz, col);
        ctx.restore();
      }
    }

    // Obsidian Hyper Beam shooting straight DOWNWARD onto the target below
    if (beamOn && beamWidthMult > 0.02) {
      const angle = Math.atan2(enemyY - mouthY, enemyX - mouthX);
      const beamLen = Math.hypot(enemyX - mouthX, enemyY - mouthY) + 180;
      const halfW = (52 + Math.sin(t * 58) * 6) * beamWidthMult;

      ctx.save();
      ctx.translate(mouthX, mouthY);
      ctx.rotate(angle);

      // Outer obsidian-black void aura around beam
      pRect(ctx, 0, -halfW * 1.18, beamLen, halfW * 2.36, 'rgba(6, 2, 12, 0.72)');
      // Royal purple plasma sheath
      pRect(ctx, 0, -halfW * 0.88, beamLen, halfW * 1.76, '#6B21A8');
      // Bright magenta-violet energy layer
      pRect(ctx, 0, -halfW * 0.56, beamLen, halfW * 1.12, '#C026D3');
      // Blinding white laser core
      pRect(ctx, 0, -halfW * 0.24, beamLen, halfW * 0.48, '#FFFFFF');

      // Rapid energy rings streaking down the beam toward the target
      for (let r = 0; r < 5; r++) {
        const rx = ((t * 950 + r * 95) % beamLen);
        ctx.strokeStyle = r % 2 === 0 ? '#FFFFFF' : '#F0ABFC';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(rx, 0, 12, halfW * 1.05, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Impact flash dome around enemy below
      const blastG = ctx.createRadialGradient(enemyX, enemyY, 6, enemyX, enemyY, 130 * beamWidthMult);
      blastG.addColorStop(0, 'rgba(255,255,255,0.92)');
      blastG.addColorStop(0.35, 'rgba(232,121,249,0.75)');
      blastG.addColorStop(0.75, 'rgba(107,33,168,0.35)');
      blastG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = blastG;
      ctx.beginPath();
      ctx.arc(enemyX, enemyY, 130 * beamWidthMult, 0, Math.PI * 2);
      ctx.fill();

      drawPixelLightningHD(ctx, mouthX, mouthY, enemyX - 24, enemyY, Math.floor(t * 20), '#E879F9', 4, 20);
      drawPixelLightningHD(ctx, mouthX, mouthY, enemyX + 24, enemyY, Math.floor(t * 20) + 3, '#FFFFFF', 3, 18);
    }

    // 3D Obsidian Bull Dragon hovering victoriously right above the disintegration site
    drawHdPixelDragon(
      ctx,
      {
        x: dragonX,
        y: dragonY,
        scale: 1.1,
        bodyLean: beamOn ? 0.44 : lerp(0.44, 0.08, clamp01((p - 0.72) / 0.28)),
        neckCurve: 0.92,
        headAngle: beamOn ? 0.56 : lerp(0.56, 0.02, clamp01((p - 0.72) / 0.28)),
        jawOpen: beamOn ? 1.0 : 0.2,
        wingSpread: 1.0,
        wingFlap: Math.sin(t * (p > 0.74 ? 4 : 11)) * 0.35,
        tailCoil: 0.9,
        glowIntensity: beamOn ? 2.0 : 0.75,
      },
      t,
      OBSIDIAN_BULL_PALETTE
    );

    // Final climax caption + smooth exit fade
    if (p > 0.76) {
      const tp = clamp01((p - 0.76) / 0.24);
      ctx.save();
      ctx.globalAlpha = Math.min(1, tp * 2.5);
      ctx.fillStyle = '#090212';
      ctx.font = 'bold 30px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ANNIHILATED TO ASH!', HD_CW / 2 + 3, HD_CH - 58);
      ctx.fillStyle = '#F3E8FF';
      ctx.fillText('ANNIHILATED TO ASH!', HD_CW / 2, HD_CH - 61);
      ctx.restore();
    }
    if (p > 0.9) {
      pRect(ctx, -16, -16, HD_CW + 32, HD_CH + 32, `rgba(0,0,0,${(p - 0.9) / 0.1})`);
    }
  }

  ctx.restore();
  drawLetterbox(ctx);
}
