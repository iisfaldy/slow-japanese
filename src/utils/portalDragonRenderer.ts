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
import { drawMonsterSprite, drawPetSprite, drawRiderSprite } from './riderSprites';

export const HD_CW = 960;
export const HD_CH = 540;
export const HD_GROUND_Y = 418;
export const PORTAL_DRAGON_DURATION_MS = 20000;

const P = 3; // Crisp 3px pixel-art grid across 960x540 (effective 320x180 high-detail pixel matrix with sub-pixel smooth bone rotation & micro 2px scale detail)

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

function pPoly(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  fill: string,
  stroke?: string,
  lineWidth = 3
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(Math.round(pts[0][0]), Math.round(pts[0][1]));
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(Math.round(pts[i][0]), Math.round(pts[i][1]));
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export interface DragonThemePalette {
  id: string;
  // Sky & backdrop
  skyTop: string;
  skyMid: string;
  skyBot: string;
  skyFloor: string;
  ditherCol: string;
  moonAuraInner: string;
  moonAuraOuter: string;
  moonBands: [string, string, string, string];
  cloudCols: [string, string, string];
  riftInner: string;
  riftOuter: string;
  meteorA: string;
  meteorB: string;
  farPeak: string;
  midCrag: string;
  lavaCol: string;
  lavaHi: string;
  groundBase: string;
  groundTop: string;
  groundMid: string;
  groundFacetA: string;
  groundFacetB: string;
  groundCrack: string;
  // Dragon body & scales
  scaleHi: string;
  scaleMid: string;
  scaleBase: string;
  scaleDark: string;
  scaleSpec: string;
  outline: string;
  bellyHi: string;
  bellyMain: string;
  bellyDark: string;
  bellySpec: string;
  hornDark: string;
  hornMain: string;
  hornHi: string;
  // Wings
  wingMemDarkBack: string;
  wingMemMidBack: string;
  wingMemHiBack: string;
  wingMemDark: string;
  wingMemMid: string;
  wingMemHi: string;
  wingVeinBack: string;
  wingVein: string;
  wingBoneBack: string;
  wingBone: string;
  wingBoneHi: string;
  // Eyes
  eyeOuter: string;
  eyeMid: string;
  eyeCore: string;
  eyePupil: string;
  eyePupilRim: string;
  eyeSpec: string;
  // Magic / Portal / Grimoire / Beam
  magicMain: string;
  magicHi: string;
  magicDark: string;
  magicGlow: string;
  bookCover: string;
  bookCoverDark: string;
  bookTrim: string;
  bookRuneA: string;
  bookRuneB: string;
  kanji: string;
  beamOuter: string;
  beamMid: string;
  beamCore: string;
  hornStyle?: 'standard' | 'bull';
}

export const DEFAULT_DRAGON_PALETTE: DragonThemePalette = {
  id: 'default_portal',
  skyTop: '#070112',
  skyMid: '#190533',
  skyBot: '#340A5C',
  skyFloor: '#0A0216',
  ditherCol: '#4C1D95',
  moonAuraInner: 'rgba(232, 121, 249, 0.42)',
  moonAuraOuter: 'rgba(126, 34, 206, 0.28)',
  moonBands: ['#F5D0FE', '#E879F9', '#A855F7', '#6B21A8'],
  cloudCols: ['#1A0736', '#230A47', '#4C1D95'],
  riftInner: 'rgba(240, 171, 252, 0.42)',
  riftOuter: 'rgba(147, 51, 234, 0.26)',
  meteorA: '#E879F9',
  meteorB: '#7DD3FC',
  farPeak: '#15062B',
  midCrag: '#0D031D',
  lavaCol: '#C026D3',
  lavaHi: '#F5D0FE',
  groundBase: '#090214',
  groundTop: '#3B0764',
  groundMid: '#240744',
  groundFacetA: '#1B0734',
  groundFacetB: '#140429',
  groundCrack: '#A855F7',
  scaleHi: '#67E8F9',
  scaleMid: '#22D3EE',
  scaleBase: '#0284C7',
  scaleDark: '#0C4A6E',
  scaleSpec: '#BAE6FD',
  outline: '#061826',
  bellyHi: '#FDE68A',
  bellyMain: '#EAB308',
  bellyDark: '#D97706',
  bellySpec: '#FEF9C3',
  hornDark: '#D97706',
  hornMain: '#FDE68A',
  hornHi: '#FEF08A',
  wingMemDarkBack: '#171238',
  wingMemMidBack: '#251E59',
  wingMemHiBack: '#342C75',
  wingMemDark: '#1E1B4B',
  wingMemMid: '#312E81',
  wingMemHi: '#4338CA',
  wingVeinBack: '#6B21A8',
  wingVein: '#9333EA',
  wingBoneBack: '#0E3A54',
  wingBone: '#0284C7',
  wingBoneHi: '#38BDF8',
  eyeOuter: '#7C2D12',
  eyeMid: '#F97316',
  eyeCore: '#FACC15',
  eyePupil: '#09090B',
  eyePupilRim: '#451A03',
  eyeSpec: '#FFFFFF',
  magicMain: '#D946EF',
  magicHi: '#F0ABFC',
  magicDark: '#3B0764',
  magicGlow: 'rgba(192, 38, 211, 0.55)',
  bookCover: '#5B21B6',
  bookCoverDark: '#4C1D95',
  bookTrim: '#FACC15',
  bookRuneA: '#9333EA',
  bookRuneB: '#7E22CE',
  kanji: '龍',
  beamOuter: '#7E22CE',
  beamMid: '#E879F9',
  beamCore: '#FFFFFF',
};

// Crisp individual diamond dragon scale cluster (inspired by image_2d65cd53.png)
function drawPixelScaleCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  rows: number,
  cols: number,
  seedOffset = 0,
  pal: DragonThemePalette = DEFAULT_DRAGON_PALETTE
) {
  const sw = w / cols;
  const sh = h / rows;
  for (let r = 0; r < rows; r++) {
    const rowOff = (r % 2) * (sw * 0.5);
    for (let c = 0; c < cols; c++) {
      const sx = snap(cx - w / 2 + c * sw + rowOff, 2);
      const sy = snap(cy - h / 2 + r * sh, 2);
      const dx = (sx - cx) / Math.max(1, w * 0.55);
      const dy = (sy - cy) / Math.max(1, h * 0.55);
      if (dx * dx + dy * dy > 0.92) continue;

      const shade = dy + dx * 0.25 + ((r * 7 + c * 13 + seedOffset) % 5) * 0.04;
      const col =
        shade < -0.32
          ? pal.scaleHi
          : shade < 0.05
          ? pal.scaleMid
          : shade < 0.38
          ? pal.scaleBase
          : pal.scaleDark;

      // Dark crevice outline behind scale
      pRect(ctx, sx - 1, sy, sw - 2, sh - 1, pal.outline);
      // Main diamond scale body
      pRect(ctx, sx, sy, Math.max(3, sw - 4), Math.max(3, sh - 3), col);
      // Specular top-left scale ridge pixel
      if (shade < 0.2) {
        pRect(ctx, sx + 1, sy + 1, Math.max(2, sw * 0.45), 2, pal.scaleSpec);
      }
    }
  }
}

// Jagged meteor sky + cosmic eclipse + volcanic crags + glowing energy fissures
export function drawDarkPurpleMeteorBackdrop(
  ctx: CanvasRenderingContext2D,
  t: number,
  intensity = 1,
  pal: DragonThemePalette = DEFAULT_DRAGON_PALETTE
) {
  // 1. Stepped atmospheric gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HD_CH);
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(0.35, pal.skyMid);
  skyGrad.addColorStop(0.72, pal.skyBot);
  skyGrad.addColorStop(1, pal.skyFloor);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);

  // Subtle horizontal pixel dither bands for authentic high-definition retro depth
  ctx.fillStyle = pal.ditherCol;
  for (let y = 180; y < 380; y += 6) {
    ctx.globalAlpha = 0.08 + ((y - 180) / 200) * 0.1;
    for (let x = ((y / 6) % 2) * 6; x < HD_CW; x += 12) {
      ctx.fillRect(x, y, 4, 2);
    }
  }
  ctx.globalAlpha = 1;

  // 2. Cosmic sky rift + eclipsed celestial sphere
  const moonX = 685;
  const moonY = 128;
  const moonR = 64;
  const moonAura = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, 270);
  moonAura.addColorStop(0, pal.moonAuraInner);
  moonAura.addColorStop(0.45, pal.moonAuraOuter);
  moonAura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = Math.min(1, intensity);
  ctx.fillStyle = moonAura;
  ctx.fillRect(moonX - 280, moonY - 280, 560, 560);
  ctx.restore();

  // Pixelated glowing celestial disc
  for (let py = -moonR; py <= moonR; py += P) {
    const half = Math.sqrt(Math.max(0, moonR * moonR - py * py));
    const bandCol =
      py < -20 ? pal.moonBands[0] : py < 12 ? pal.moonBands[1] : py < 38 ? pal.moonBands[2] : pal.moonBands[3];
    pRect(ctx, snap(moonX - half, P), snap(moonY + py, P), snap(half * 2, P), P, bandCol);
  }
  // Drifting clouds cutting across the moon
  for (let c = 0; c < 4; c++) {
    const cx = ((moonX - 180 + c * 95 + t * (12 + c * 4)) % (HD_CW + 180)) - 90;
    const cy = 62 + c * 36;
    pRect(ctx, cx, cy, 132, 9, pal.cloudCols[0]);
    pRect(ctx, cx + 18, cy - 6, 84, 6, pal.cloudCols[1]);
    pRect(ctx, cx + 26, cy + 9, 76, 4, pal.cloudCols[2]);
  }

  // Upper-left meteor rift flare + falling meteor streaks
  const riftG = ctx.createRadialGradient(180, 32, 12, 180, 32, 340);
  riftG.addColorStop(0, pal.riftInner);
  riftG.addColorStop(0.42, pal.riftOuter);
  riftG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = Math.min(1, intensity);
  ctx.fillStyle = riftG;
  ctx.fillRect(0, 0, 560, 320);
  ctx.restore();

  for (let i = 0; i < 12; i++) {
    const seed = i * 53.7;
    const progress = ((t * (0.45 + (i % 3) * 0.14) + (seed % 10) * 0.1) % 1);
    const sx = lerp(-60 + i * 92, 160 + i * 92, progress);
    const sy = lerp(-30, HD_GROUND_Y - 10, progress);
    ctx.save();
    ctx.globalAlpha = 0.25 + (i % 3) * 0.18;
    ctx.strokeStyle = i % 2 === 0 ? pal.meteorA : pal.meteorB;
    ctx.lineWidth = i % 3 === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(Math.round(sx), Math.round(sy));
    ctx.lineTo(Math.round(sx - 56), Math.round(sy - 68));
    ctx.stroke();
    ctx.restore();
    pRect(ctx, sx - 3, sy - 3, 6, 6, '#FFFFFF');
  }

  // 3. Distant jagged mountain spires
  const farPeaks = [
    [0, 420], [45, 290], [85, 340], [140, 230], [205, 325], [270, 260], [340, 355],
    [430, 285], [510, 350], [585, 250], [660, 320], [740, 238], [820, 315], [895, 210], [960, 320], [960, 420],
  ] as [number, number][];
  pPoly(ctx, farPeaks, pal.farPeak);

  // Midground crags + glowing energy river
  const midCrags = [
    [0, 425], [0, 340], [72, 375], [135, 315], [195, 385], [275, 355], [355, 395],
    [545, 395], [635, 345], [705, 388], [790, 310], [868, 365], [960, 285], [960, 425],
  ] as [number, number][];
  pPoly(ctx, midCrags, pal.midCrag);

  ctx.save();
  ctx.strokeStyle = pal.lavaCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(760, 360);
  ctx.lineTo(725, 376);
  ctx.lineTo(788, 392);
  ctx.lineTo(745, 418);
  ctx.stroke();
  ctx.strokeStyle = pal.lavaHi;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 4. Foreground rocky volcanic ground with stepped pixel facets & glowing energy cracks
  pRect(ctx, -20, HD_GROUND_Y, HD_CW + 40, HD_CH - HD_GROUND_Y + 20, pal.groundBase);
  pRect(ctx, -20, HD_GROUND_Y, HD_CW + 40, 6, pal.groundTop);
  pRect(ctx, -20, HD_GROUND_Y + 6, HD_CW + 40, 4, pal.groundMid);
  for (let gx = 0; gx < HD_CW; gx += 42) {
    pRect(ctx, gx, HD_GROUND_Y + 12 + ((gx * 7) % 18), 26, 6, pal.groundFacetA);
    pRect(ctx, gx + 14, HD_GROUND_Y + 34 + ((gx * 11) % 24), 34, 8, pal.groundFacetB);
    if (gx % 84 === 0) {
      pRect(ctx, gx + 6, HD_GROUND_Y + 24, 18, 3, pal.groundCrack);
    }
  }
}

export function drawPixelLightningHD(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  outerCol = '#D946EF',
  width = 5,
  spread = 28,
  segments = 7
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(Math.round(x1), Math.round(y1));
  for (let i = 1; i < segments; i++) {
    const f = i / segments;
    const jx = snap(Math.sin(seed * 19.3 + i * 11.7) * spread, 2);
    const jy = snap(Math.cos(seed * 27.1 + i * 8.3) * spread * 0.72, 2);
    ctx.lineTo(Math.round(lerp(x1, x2, f) + jx), Math.round(lerp(y1, y2, f) + jy));
  }
  ctx.lineTo(Math.round(x2), Math.round(y2));
  ctx.strokeStyle = outerCol;
  ctx.lineWidth = width;
  ctx.lineJoin = 'miter';
  ctx.stroke();

  ctx.strokeStyle = '#F5D0FE';
  ctx.lineWidth = Math.max(2, width * 0.55);
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1, width * 0.25);
  ctx.stroke();
  ctx.restore();
}

// Panel 1: Crisp Pixel Spellbook / Grimoire opening with radiant light burst
export function drawPixelGrimoire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  openPct: number,
  t: number,
  pal: DragonThemePalette = DEFAULT_DRAGON_PALETTE
) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  const bob = Math.sin(t * 7) * 5;
  ctx.translate(0, Math.round(bob));

  // Soft radiant halo behind spellbook
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 140);
  glow.addColorStop(0, 'rgba(255,255,255,0.92)');
  glow.addColorStop(0.32, pal.magicGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-150, -150, 300, 300);

  const spread = easeInOutQuad(openPct);
  if (spread < 0.35) {
    const tilt = lerp(-0.35, 0, spread / 0.35);
    ctx.rotate(tilt);
    pPoly(ctx, [[-58, -46], [42, -76], [76, -12], [-22, 54]], pal.bellyHi, '#1E1B4B', 4);
    pPoly(ctx, [[-62, -52], [38, -82], [68, -20], [-28, 44]], pal.bookCover, '#18181B', 4);
    pPoly(ctx, [[-62, -52], [-40, -58], [-50, -34]], pal.bookTrim, '#78350F', 2);
    pPoly(ctx, [[38, -82], [20, -76], [44, -60]], pal.bookTrim, '#78350F', 2);
    pPoly(ctx, [[-28, 44], [-10, 32], [-34, 22]], pal.bookTrim, '#78350F', 2);
    ctx.strokeStyle = pal.bookTrim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(2, -24, 22, 18, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = pal.magicHi;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(2, -24, 12, 10, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    pPoly(ctx, [[-8, 34], [6, 30], [18, 62], [4, 56], [-4, 66]], '#DC2626', '#450A0A', 2);
  } else {
    const f = (spread - 0.35) / 0.65;
    const halfW = lerp(42, 92, f);
    pPoly(ctx, [[-halfW - 10, -54], [-6, -42], [-6, 56], [-halfW - 14, 42]], pal.bookCoverDark, '#09090B', 4);
    pPoly(ctx, [[halfW + 10, -54], [6, -42], [6, 56], [halfW + 14, 42]], pal.bookCoverDark, '#09090B', 4);
    pRect(ctx, -halfW - 12, -55, 16, 12, pal.bookTrim);
    pRect(ctx, halfW - 4, -55, 16, 12, pal.bookTrim);
    pRect(ctx, -halfW - 15, 32, 16, 12, pal.bookTrim);
    pRect(ctx, halfW - 1, 32, 16, 12, pal.bookTrim);
    pPoly(ctx, [[-halfW, -48], [-3, -36], [-3, 48], [-halfW - 4, 34]], '#FEF3C7', '#78350F', 2);
    pPoly(ctx, [[halfW, -48], [3, -36], [3, 48], [halfW + 4, 34]], '#FDE68A', '#78350F', 2);
    for (let i = 0; i < 4; i++) {
      pRect(ctx, -halfW * 0.72, -26 + i * 15, halfW * 0.45, 4, pal.bookRuneA);
      pRect(ctx, halfW * 0.22, -26 + i * 15, halfW * 0.45, 4, pal.bookRuneB);
    }
    ctx.strokeStyle = pal.magicHi;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -10, 26 * f, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pal.kanji, 0, -10);
  }
  ctx.restore();
}

// Spinning circular dimensional runic portal (魔法陣 vortex)
export function drawRunicPortal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  t: number,
  openScale = 1,
  pal: DragonThemePalette = DEFAULT_DRAGON_PALETTE
) {
  const s = clamp01(openScale);
  if (s <= 0.02) return;
  const rX = Math.max(8, rx * s);
  const rY = Math.max(12, ry * s);

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));

  const outerG = ctx.createRadialGradient(0, 0, rY * 0.35, 0, 0, rY * 1.45);
  outerG.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
  outerG.addColorStop(0.55, pal.magicGlow);
  outerG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = outerG;
  ctx.beginPath();
  ctx.ellipse(0, 0, rX * 1.45, rY * 1.45, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.skyFloor;
  ctx.beginPath();
  ctx.ellipse(0, 0, rX * 0.86, rY * 0.86, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let arm = 0; arm < 5; arm++) {
    ctx.save();
    ctx.strokeStyle = arm % 2 === 0 ? pal.magicMain : pal.magicHi;
    ctx.lineWidth = arm % 2 === 0 ? 7 : 4;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    const baseA = t * 4.2 + (Math.PI * 2 * arm) / 5;
    for (let k = 0; k <= 16; k++) {
      const f = k / 16;
      const rad = 1 - f * 0.82;
      const ang = baseA + f * 2.5;
      const px = Math.cos(ang) * rX * 0.78 * rad;
      const py = Math.sin(ang) * rY * 0.78 * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = pal.magicDark;
  ctx.lineWidth = Math.max(8, rX * 0.16);
  ctx.beginPath();
  ctx.ellipse(0, 0, rX, rY, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = pal.magicMain;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, rX * 1.04, rY * 1.04, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = pal.magicHi;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, rX * 0.86, rY * 0.86, 0, 0, Math.PI * 2);
  ctx.stroke();

  const runes = [pal.kanji, '門', '雷', '破', '召', '界', '星', '滅', '炎', '宙', '閃', '極', '王', '天', '嵐', '斬'];
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.max(10, Math.round(rX * 0.12))}px "Noto Sans JP", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 16; i++) {
    const a = t * 1.4 + (Math.PI * 2 * i) / 16;
    const gx = Math.cos(a) * rX * 0.96;
    const gy = Math.sin(a) * rY * 0.96;
    ctx.fillText(runes[i], Math.round(gx), Math.round(gy));
  }

  for (let w = 0; w < 6; w++) {
    const wa = -t * 3.1 + w * 1.05;
    const wx = Math.cos(wa) * rX * 1.12;
    const wy = Math.sin(wa) * rY * 1.1;
    pRect(ctx, wx - 4, wy - 3, 8, 5, pal.magicHi);
    pRect(ctx, wx - 2, wy - 2, 4, 3, '#FFFFFF');
  }

  ctx.restore();
}

// Crisp articulated webbed bat wing
function drawHdDragonWing(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  scale: number,
  flapAngle: number,
  spread: number,
  isBackWing: boolean,
  pal: DragonThemePalette = DEFAULT_DRAGON_PALETTE
) {
  ctx.save();
  ctx.translate(Math.round(anchorX), Math.round(anchorY));
  ctx.scale(scale, scale);
  ctx.rotate(flapAngle);

  const s = clamp01(spread);
  const shoulder: [number, number] = [0, 0];
  const elbow: [number, number] = [-46 - s * 22, -48 - s * 28];
  const wrist: [number, number] = [-108 - s * 46, -98 - s * 34];

  const tip1: [number, number] = [-168 - s * 78, -68 - s * 22];
  const tip2: [number, number] = [-172 - s * 64, 4 - s * 10];
  const tip3: [number, number] = [-136 - s * 44, 58];
  const tip4: [number, number] = [-82 - s * 18, 72];
  const bodyAttach: [number, number] = [-20, 44];

  const memDark = isBackWing ? pal.wingMemDarkBack : pal.wingMemDark;
  const memMid = isBackWing ? pal.wingMemMidBack : pal.wingMemMid;
  const memHi = isBackWing ? pal.wingMemHiBack : pal.wingMemHi;
  const boneCol = isBackWing ? pal.wingBoneBack : pal.wingBone;
  const boneHi = isBackWing ? pal.wingBone : pal.wingBoneHi;
  const outline = pal.outline;

  const drawWebPanel = (a: [number, number], b: [number, number], c: [number, number], fill: string) => {
    const midBC: [number, number] = [(b[0] + c[0]) * 0.5 + 10, (b[1] + c[1]) * 0.5 - 12];
    pPoly(ctx, [a, b, midBC, c], fill, outline, 3);
  };

  drawWebPanel(wrist, tip1, tip2, memHi);
  drawWebPanel(wrist, tip2, tip3, memMid);
  drawWebPanel(wrist, tip3, tip4, memDark);
  pPoly(ctx, [shoulder, elbow, wrist, tip4, bodyAttach], memMid, outline, 3);

  ctx.strokeStyle = isBackWing ? pal.wingVeinBack : pal.wingVein;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(wrist[0], wrist[1]);
  ctx.lineTo((tip1[0] + tip2[0]) * 0.5, (tip1[1] + tip2[1]) * 0.5);
  ctx.moveTo(wrist[0], wrist[1]);
  ctx.lineTo((tip2[0] + tip3[0]) * 0.5, (tip2[1] + tip3[1]) * 0.5);
  ctx.stroke();

  const drawBone = (p1: [number, number], p2: [number, number], thick: number) => {
    ctx.strokeStyle = outline;
    ctx.lineWidth = thick + 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.stroke();
    ctx.strokeStyle = boneCol;
    ctx.lineWidth = thick;
    ctx.stroke();
    ctx.strokeStyle = boneHi;
    ctx.lineWidth = Math.max(2, thick * 0.42);
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1] - 1);
    ctx.lineTo(p2[0], p2[1] - 1);
    ctx.stroke();
  };

  drawBone(shoulder, elbow, 10);
  drawBone(elbow, wrist, 9);
  drawBone(wrist, tip1, 6);
  drawBone(wrist, tip2, 5);
  drawBone(wrist, tip3, 4.5);
  drawBone(wrist, tip4, 4);

  pPoly(
    ctx,
    [[wrist[0] - 2, wrist[1] - 4], [wrist[0] + 10, wrist[1] - 24], [wrist[0] + 12, wrist[1] - 4]],
    pal.bellySpec,
    outline,
    2.5
  );

  ctx.restore();
}

// Fierce Hyper-Detailed HD Pixel Dragon Head (facing right by default)
function drawHdDragonHead(
  ctx: CanvasRenderingContext2D,
  nx: number,
  ny: number,
  scale: number,
  headAngle: number,
  jawOpen: number,
  glowIntensity: number,
  t: number,
  pal: DragonThemePalette = DEFAULT_DRAGON_PALETTE
) {
  ctx.save();
  ctx.translate(Math.round(nx), Math.round(ny));
  ctx.scale(scale, scale);
  ctx.rotate(headAngle);

  const open = clamp01(jawOpen);

  if (pal.hornStyle === 'bull') {
    // Heavy forward-curving 3D Bull Horns sweeping up and then forward!
    // Far curved bull horn
    pPoly(
      ctx,
      [[-10, -24], [-22, -46], [-10, -64], [14, -72], [32, -64], [14, -56], [-4, -46], [-2, -22]],
      pal.hornDark,
      pal.outline,
      3
    );
    pPoly(ctx, [[-14, -46], [-6, -60], [14, -67], [24, -62], [6, -54]], pal.hornMain);

    // Near massive bull horn with layered 3D highlight & ridge rings
    pPoly(
      ctx,
      [[-20, -20], [-34, -48], [-18, -72], [14, -80], [38, -68], [16, -58], [-8, -48], [-10, -16]],
      pal.hornMain,
      pal.outline,
      3.2
    );
    pPoly(ctx, [[-26, -46], [-14, -66], [14, -75], [30, -66], [10, -60], [-14, -44]], pal.hornHi);
    // Horn base armor rings
    pRect(ctx, -26, -34, 14, 5, pal.hornDark);
    pRect(ctx, -28, -44, 14, 4, pal.wingVein);
  } else {
    pPoly(ctx, [[-16, -24], [-48, -56], [-62, -62], [-34, -36], [-22, -16]], pal.hornDark, pal.outline, 3);
    pPoly(ctx, [[-20, -24], [-48, -54], [-58, -59], [-36, -38]], pal.hornHi);
    pPoly(ctx, [[-6, -26], [-26, -54], [-34, -56], [-18, -32], [-10, -20]], pal.hornMain, pal.outline, 2.5);
  }

  pPoly(ctx, [[-24, -6], [-48, -14], [-30, 2]], pal.scaleSpec, pal.outline, 2.5);
  pPoly(ctx, [[-22, 4], [-44, 4], [-26, 14]], pal.hornMain, pal.outline, 2.5);
  pPoly(ctx, [[-14, 14], [-32, 22], [-12, 22]], pal.hornMain, pal.outline, 2.5);

  ctx.save();
  ctx.translate(-4, 6);
  ctx.rotate(open * 0.58);
  pPoly(ctx, [[-8, -2], [44, 0], [50, 8], [38, 14], [4, 14], [-14, 8]], pal.scaleBase, pal.outline, 3);
  pPoly(ctx, [[-2, 6], [42, 6], [34, 13], [4, 13]], pal.bellyDark);
  pPoly(ctx, [[12, 13], [4, 26], [22, 13]], pal.hornMain, pal.outline, 2.5);
  for (let f = 0; f < 5; f++) {
    const fx = 10 + f * 8;
    const fh = f === 4 ? 10 : 6 + (f % 2) * 2;
    pPoly(ctx, [[fx, 0], [fx + 3, -fh], [fx + 6, 0]], '#FFFFFF', pal.outline, 1.5);
  }
  ctx.restore();

  if (open > 0.12) {
    const g = ctx.createRadialGradient(22, 6, 2, 24, 6, 26 * glowIntensity);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.35, pal.magicHi);
    g.addColorStop(0.75, pal.magicMain);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(24, 6, 26 * glowIntensity, 0, Math.PI * 2);
    ctx.fill();
  }

  pPoly(
    ctx,
    [[-26, -12], [-14, -28], [16, -24], [44, -14], [54, -4], [48, 6], [10, 8], [-18, 8]],
    pal.scaleBase,
    pal.outline,
    3
  );
  pPoly(ctx, [[-12, -25], [14, -22], [40, -13], [48, -6], [18, -8], [-8, -12]], pal.scaleMid);
  pPoly(ctx, [[18, -20], [40, -13], [32, -8], [14, -12]], pal.scaleSpec);
  pPoly(ctx, [[40, -14], [48, -24], [49, -11]], pal.hornMain, pal.outline, 2);
  pRect(ctx, 43, -10, 5, 3, pal.outline);

  for (let f = 0; f < 5; f++) {
    const fx = 12 + f * 8.5;
    const fh = f === 0 || f === 4 ? 11 : 7;
    pPoly(ctx, [[fx, 5], [fx + 3, 5 + fh], [fx + 6, 5]], '#FFFFFF', pal.outline, 1.5);
  }

  drawPixelScaleCluster(ctx, -6, -4, 24, 18, 3, 4, 2, pal);

  // Blazing Dragon Eye (distinct palette iris!)
  pPoly(ctx, [[-2, -16], [16, -18], [22, -12], [2, -10]], pal.outline);
  pPoly(ctx, [[1, -13], [15, -14], [12, -7], [0, -7]], pal.eyeMid);
  pRect(ctx, 4, -12, 8, 5, pal.eyeCore);
  pRect(ctx, 7, -12, 2, 5, pal.eyePupil);
  if (Math.sin(t * 20) > 0 || glowIntensity > 1) {
    pRect(ctx, 5, -12, 2, 2, pal.eyeSpec);
  }

  ctx.restore();
}

// Full Articulated 4-Legged HD Pixel Dragon Rig (used cleanly across Portal Dragon & all 10 variants)
export interface HdDragonPose {
  x: number;
  y: number;
  scale: number;
  bodyLean: number;
  neckCurve: number;
  headAngle: number;
  jawOpen: number;
  wingSpread: number;
  wingFlap: number;
  tailCoil: number;
  glowIntensity: number;
  emergeClip?: boolean;
  headCount?: 1 | 3; // 3 for Volt Hydra on the EXACT same 4-legged dragon body!
}

export function drawHdPixelDragon(
  ctx: CanvasRenderingContext2D,
  pose: HdDragonPose,
  t: number,
  pal: DragonThemePalette = DEFAULT_DRAGON_PALETTE
) {
  ctx.save();
  ctx.translate(Math.round(pose.x), Math.round(pose.y));
  ctx.scale(pose.scale, pose.scale);
  ctx.rotate(pose.bodyLean);

  // 1. Back Wing
  drawHdDragonWing(ctx, -8, -42, 0.88, -0.25 + pose.wingFlap * 0.22, pose.wingSpread, true, pal);

  // 2. Coiled Spiked Sinuous Tail
  const tailSegs = 17;
  for (let i = tailSegs; i >= 0; i--) {
    const f = i / tailSegs;
    const tx = -26 - i * 11 + Math.sin(pose.tailCoil * 2 + i * 0.35 + t * 4) * (f * 26);
    const ty = 46 - Math.sin(f * Math.PI * 1.15) * (36 * pose.tailCoil) + f * 10;
    const rad = lerp(24, 5, f);

    if (pose.emergeClip && i > 11) {
      ctx.globalAlpha = clamp01(1 - (i - 11) / 6);
    }

    if (i % 2 === 0 && i > 0) {
      pPoly(ctx, [[tx - 4, ty - rad * 0.85], [tx - 9, ty - rad * 1.55], [tx + 5, ty - rad * 0.8]], pal.hornMain, pal.outline, 2);
    }
    pPoly(
      ctx,
      [[tx - rad, ty - rad * 0.72], [tx + rad, ty - rad * 0.72], [tx + rad, ty + rad * 0.72], [tx - rad, ty + rad * 0.72]],
      i % 3 === 0 ? pal.scaleBase : pal.scaleDark,
      pal.outline,
      2.5
    );
    pRect(ctx, tx - rad * 0.65, ty - rad * 0.45, rad * 1.2, rad * 0.45, pal.scaleMid);
    pRect(ctx, tx - rad * 0.7, ty + rad * 0.28, rad * 1.4, rad * 0.35, pal.bellyDark);
  }
  ctx.globalAlpha = 1;

  // 3. Hind Legs (far + near muscular thighs, claws planted)
  pPoly(ctx, [[-34, 22], [-56, 48], [-44, 72], [-22, 68], [-18, 36]], pal.scaleDark, pal.outline, 3);
  pPoly(ctx, [[-48, 68], [-22, 68], [-16, 80], [-52, 80]], pal.scaleDark, pal.outline, 2.5);
  for (let c = 0; c < 3; c++) {
    pPoly(ctx, [[-24 + c * 7, 74], [-14 + c * 7, 83], [-26 + c * 7, 82]], pal.bellySpec, pal.outline, 1.5);
  }

  // Far Forelimb (4th leg clearly planted!)
  pPoly(ctx, [[28, 12], [46, 22], [60, 52], [48, 62], [32, 34], [22, 24]], pal.scaleDark, pal.outline, 2.5);
  for (let c = 0; c < 3; c++) {
    pPoly(ctx, [[48 + c * 5, 56 + c * 2], [60 + c * 6, 66 + c * 2], [45 + c * 5, 62 + c * 2]], pal.bellySpec, pal.outline, 1.5);
  }

  // 4. Muscular Dragon Torso + Individual Diamond Scales + Segmented Belly Plates
  pPoly(
    ctx,
    [[-38, -20], [18, -46], [50, -14], [44, 42], [10, 60], [-36, 54], [-50, 18]],
    pal.scaleBase,
    pal.outline,
    3.5
  );
  drawPixelScaleCluster(ctx, -10, 8, 56, 58, 6, 5, 1, pal);

  for (let b = 0; b < 7; b++) {
    const by = -22 + b * 11;
    const bx = 26 - Math.abs(b - 3) * 3;
    const bw = 24 - Math.abs(b - 3) * 2;
    pPoly(
      ctx,
      [[bx - bw * 0.5, by], [bx + bw * 0.65, by - 2], [bx + bw * 0.55, by + 9], [bx - bw * 0.5, by + 10]],
      b % 2 === 0 ? pal.bellyHi : pal.bellyMain,
      pal.eyeOuter,
      2
    );
    pRect(ctx, bx - bw * 0.2, by + 1, bw * 0.55, 3, pal.bellySpec);
  }

  // 5. Near Hind Leg with razor claws
  pPoly(ctx, [[-30, 26], [-10, 26], [2, 56], [-12, 76], [-32, 72], [-38, 48]], pal.scaleBase, pal.outline, 3);
  drawPixelScaleCluster(ctx, -16, 46, 24, 28, 3, 3, 4, pal);
  for (let c = 0; c < 4; c++) {
    pPoly(ctx, [[-16 + c * 7, 73], [-4 + c * 8, 84], [-18 + c * 7, 83]], pal.bellySpec, pal.outline, 2);
  }

  // 6. Articulated Sinuous Neck(s) + Head(s)
  const drawNeckAndHead = (dx: number, dy: number, angOff: number, scaleMult: number) => {
    const neckAnchorX = 24;
    const neckAnchorY = -36;
    const headX = neckAnchorX + 34 + pose.neckCurve * 14 + dx;
    const headY = neckAnchorY - 48 + (1 - pose.neckCurve) * 16 + dy;

    const neckSegs = 7;
    for (let n = 0; n < neckSegs; n++) {
      const f = n / (neckSegs - 1);
      const sx = lerp(neckAnchorX, headX, f) + Math.sin(f * Math.PI) * 10;
      const sy = lerp(neckAnchorY, headY, f) - Math.sin(f * Math.PI) * 6;
      const nr = lerp(24, 17, f) * scaleMult;

      pPoly(ctx, [[sx - nr * 0.9, sy - nr * 0.4], [sx - nr * 1.55, sy - nr * 0.9], [sx - nr * 0.6, sy + nr * 0.2]], pal.hornMain, pal.outline, 2);
      pPoly(
        ctx,
        [[sx - nr, sy - nr * 0.7], [sx + nr * 0.8, sy - nr * 0.7], [sx + nr * 0.9, sy + nr * 0.7], [sx - nr, sy + nr * 0.7]],
        n % 2 === 0 ? pal.scaleBase : pal.scaleMid,
        pal.outline,
        2.5
      );
      pRect(ctx, sx + nr * 0.15, sy - nr * 0.45, nr * 0.65, nr * 0.95, pal.bellyHi);
    }
    drawPixelScaleCluster(ctx, (neckAnchorX + headX) * 0.48, (neckAnchorY + headY) * 0.48, 28 * scaleMult, 36 * scaleMult, 4, 3, 7, pal);
    drawHdDragonHead(ctx, headX, headY, 1.05 * scaleMult, pose.headAngle + angOff, pose.jawOpen, pose.glowIntensity, t, pal);
  };

  if (pose.headCount === 3) {
    // 3-Headed Hydra on the EXACT same solid 4-legged dragon body!
    drawNeckAndHead(-22, -30 + Math.sin(t * 5 + 1) * 5, -0.26, 0.84);
    drawNeckAndHead(24, 24 + Math.cos(t * 4.5 + 2) * 5, 0.24, 0.86);
    drawNeckAndHead(10, -2 + Math.sin(t * 4) * 3, 0, 1.0);
  } else {
    drawNeckAndHead(0, 0, 0, 1.0);
  }

  // 7. Foreground Muscular Clawed Forelimb
  pPoly(ctx, [[16, -2], [38, 6], [56, 36], [42, 48], [26, 22], [12, 16]], pal.scaleBase, pal.outline, 3);
  drawPixelScaleCluster(ctx, 32, 16, 20, 22, 3, 3, 9, pal);
  for (let c = 0; c < 4; c++) {
    pPoly(ctx, [[44 + c * 5, 42 + c * 2], [58 + c * 6, 54 + c * 2], [40 + c * 5, 49 + c * 2]], '#FFFFFF', pal.outline, 2);
  }

  // 8. Near Front Wing
  drawHdDragonWing(ctx, 4, -34, 1.0, -0.08 + pose.wingFlap * 0.25, pose.wingSpread, false, pal);

  ctx.restore();
}

// Pre-cached 4K-pixel macro Eye Close-Up (Panel 4), cached per palette id!
const eyeCloseUpCacheMap = new Map<string, HTMLCanvasElement>();
export function getEyeCloseUpCanvas(pal: DragonThemePalette = DEFAULT_DRAGON_PALETTE): HTMLCanvasElement {
  const existing = eyeCloseUpCacheMap.get(pal.id);
  if (existing) return existing;
  const W = 960;
  const H = 260;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;

  g.fillStyle = pal.outline;
  g.fillRect(0, 0, W, H);

  const scaleW = 36;
  const scaleH = 26;
  for (let row = 0; row < 12; row++) {
    const offX = (row % 2) * (scaleW * 0.5);
    for (let col = -1; col < 29; col++) {
      const sx = col * scaleW + offX;
      const sy = row * (scaleH * 0.78) - 8;
      const dx = (sx - W * 0.5) / 210;
      const dy = (sy - H * 0.54) / 76;
      if (dx * dx + dy * dy < 0.72) continue;

      const distRim = Math.hypot(dx, dy);
      const tone =
        distRim < 1.15
          ? pal.scaleHi
          : row < 4
          ? pal.scaleMid
          : (row + col) % 3 === 0
          ? pal.scaleBase
          : pal.scaleDark;

      pRect(g, sx + 1, sy + 1, scaleW - 2, scaleH - 2, pal.outline);
      pPoly(
        g,
        [
          [sx + scaleW * 0.5, sy + 2],
          [sx + scaleW - 3, sy + scaleH * 0.45],
          [sx + scaleW * 0.5, sy + scaleH - 3],
          [sx + 3, sy + scaleH * 0.45],
        ],
        tone,
        pal.outline,
        3
      );
      pRect(g, sx + scaleW * 0.35, sy + 5, 10, 3, pal.scaleSpec);
    }
  }

  for (let b = 0; b < 7; b++) {
    const bx = 265 + b * 66;
    const by = 46 + Math.abs(b - 3) * 8;
    pPoly(
      g,
      [[bx - 28, by], [bx + 36, by - 12], [bx + 44, by + 24], [bx - 20, by + 30]],
      b % 2 === 0 ? pal.scaleMid : pal.scaleHi,
      pal.outline,
      4
    );
    pRect(g, bx - 10, by + 2, 26, 6, pal.scaleSpec);
  }

  pPoly(g, [[696, 152], [790, 128], [728, 178]], pal.hornMain, pal.outline, 4);
  pPoly(g, [[708, 198], [808, 192], [732, 224]], pal.bellySpec, pal.outline, 4);

  pPoly(
    g,
    [[292, 134], [385, 72], [545, 72], [662, 132], [568, 194], [392, 192]],
    '#05050A',
    pal.outline,
    6
  );

  const eCx = 485;
  const eCy = 132;
  const irisG = g.createRadialGradient(eCx, eCy, 14, eCx, eCy, 125);
  irisG.addColorStop(0, pal.eyeSpec);
  irisG.addColorStop(0.35, pal.eyeCore);
  irisG.addColorStop(0.75, pal.eyeMid);
  irisG.addColorStop(1, pal.eyeOuter);
  g.fillStyle = irisG;
  g.beginPath();
  g.ellipse(eCx, eCy, 135, 62, 0, 0, Math.PI * 2);
  g.fill();

  g.strokeStyle = pal.eyeOuter;
  g.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * 2 * i) / 24;
    g.beginPath();
    g.moveTo(eCx + Math.cos(a) * 44, eCy + Math.sin(a) * 26);
    g.lineTo(eCx + Math.cos(a) * 116, eCy + Math.sin(a) * 54);
    g.stroke();
  }

  pPoly(
    g,
    [[eCx, eCy - 56], [eCx + 15, eCy], [eCx, eCy + 56], [eCx - 15, eCy]],
    pal.eyePupil,
    pal.eyePupilRim,
    3
  );
  pRect(g, eCx - 38, eCy - 28, 22, 14, '#FFFFFF');
  pRect(g, eCx + 24, eCy + 14, 10, 8, pal.eyeCore);

  eyeCloseUpCacheMap.set(pal.id, c);
  return c;
}

export interface PortalDragonRenderArgs {
  ctx: CanvasRenderingContext2D;
  t: number; // elapsed seconds 0..5.80
  skin: RiderSkin;
  weapon: RiderWeapon;
  shield: RiderShield | null;
  pet: RiderPet | null;
  aura: RiderAura;
  skill: RiderSkill;
  enemy: MonsterSpecies;
  eyeSwordMode: 0 | 1 | 2;
}

export function renderPortalDragonOverdrive(args: PortalDragonRenderArgs): void {
  const { ctx, t, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode } = args;
  const totalSec = PORTAL_DRAGON_DURATION_MS / 1000; // 20.00s
  ctx.imageSmoothingEnabled = false;

  // Dynamic camera shake synced to the 20-second epic timeline
  let shakeX = 0;
  let shakeY = 0;
  const shakePow =
    t >= 7.2 && t < 11.8
      ? Math.sin(((t - 7.2) / 4.6) * Math.PI) * 5.5
      : t >= 15.0 && t < 17.2
      ? 3.5 + ((t - 15.0) / 2.2) * 3.0
      : t >= 17.2 && t < 19.65
      ? 10.5 + Math.sin(t * 92) * 3.5
      : 0;
  if (shakePow > 0) {
    shakeX = snap(Math.sin(t * 88) * shakePow, 2);
    shakeY = snap(Math.cos(t * 112) * shakePow * 0.72, 2);
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // 0. Always draw dramatic dark-purple meteor backdrop!
  drawDarkPurpleMeteorBackdrop(ctx, t, t > 7.2 ? 1.28 : 1.0);

  // =========================================================================
  // ACT 1 (0.00s – 1.80s): OVERDRIVE AWAKENING IN PURPLE METEOR STORM
  // =========================================================================
  if (t < 1.8) {
    const p = t / 1.8;
    const cx = HD_CW * 0.44;
    const cy = HD_CH * 0.52;

    for (let r = 0; r < 3; r++) {
      const wave = (t * 1.35 + r * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - wave) * 0.85;
      ctx.strokeStyle = r % 2 === 0 ? '#E879F9' : '#7DD3FC';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 20, 60 + wave * 255, 26 + wave * 115, -0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const camScale = lerp(4.6, 5.9, easeOutCubic(p));
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy + 75));
    ctx.scale(camScale, camScale);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();

    drawPixelLightningHD(ctx, cx, cy + 40, cx - 190, cy - 60, Math.floor(t * 12), '#D946EF', 5, 24);
    drawPixelLightningHD(ctx, cx, cy + 40, cx + 210, cy - 40, Math.floor(t * 12) + 5, '#7DD3FC', 5, 24);

    const barX = Math.round(lerp(-440, 44, easeOutCubic(Math.min(1, p * 2.1))));
    pRect(ctx, barX, HD_CH - 154, 610, 86, 'rgba(10,3,22,0.88)');
    pRect(ctx, barX, HD_CH - 154, 14, 86, '#D946EF');
    pRect(ctx, barX, HD_CH - 70, 610, 4, '#E879F9');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px "Silkscreen", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('OVERDRIVE · 6-PANEL EPIC', barX + 30, HD_CH - 114);
    ctx.fillStyle = '#F0ABFC';
    ctx.font = 'bold 22px "Noto Sans JP", sans-serif';
    ctx.fillText(`${skill.kanji} ${skill.name.toUpperCase()}`, barX + 30, HD_CH - 82);
  }

  // =========================================================================
  // PANEL 1 (1.80s – 4.20s): INCANTATION — Grimoire Opens & Caster Summons
  // =========================================================================
  else if (t < 4.2) {
    const p = (t - 1.8) / 2.4;

    if (pet) {
      ctx.save();
      ctx.translate(104, HD_GROUND_Y - 26);
      ctx.scale(2.1, 2.1);
      drawPetSprite(ctx, 0, 0, pet, t, 1);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(195, HD_GROUND_Y - 48);
    ctx.scale(2.45, 2.45);
    drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 1 + Math.sin(t * 7) * 0.6,
      bodyLean: -0.1,
      headTilt: -0.18,
      backShoulder: -2.4,
      backElbow: 0.25,
      frontShoulder: -1.6 + easeOutCubic(p) * 0.4,
      frontElbow: 0.35,
      backHip: -0.25,
      backKnee: -0.2,
      frontHip: 0.3,
      frontKnee: -0.15,
      t,
      scarfIntensity: 1.5,
      auraColor: '#D946EF',
      hideEquipment: true,
      handGlow: '#F0ABFC',
    });
    ctx.restore();

    ctx.save();
    ctx.translate(770, HD_GROUND_Y - 62);
    ctx.scale(2.35, 2.35);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, {
      scale: enemy.isBoss ? 1.3 : 1.05,
    });
    ctx.restore();

    const bandH = lerp(24, 156, easeOutCubic(Math.min(1, p * 1.45)));
    const bandGrad = ctx.createLinearGradient(0, HD_CH * 0.45 - bandH / 2, 0, HD_CH * 0.45 + bandH / 2);
    bandGrad.addColorStop(0, 'rgba(107, 33, 168, 0)');
    bandGrad.addColorStop(0.25, 'rgba(168, 85, 247, 0.72)');
    bandGrad.addColorStop(0.5, 'rgba(245, 208, 254, 0.92)');
    bandGrad.addColorStop(0.75, 'rgba(168, 85, 247, 0.72)');
    bandGrad.addColorStop(1, 'rgba(107, 33, 168, 0)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, Math.round(HD_CH * 0.45 - bandH / 2), HD_CW, Math.round(bandH));
    pRect(ctx, 0, Math.round(HD_CH * 0.45 - bandH * 0.48), HD_CW, 3, '#FFFFFF');
    pRect(ctx, 0, Math.round(HD_CH * 0.45 + bandH * 0.48), HD_CW, 3, '#FFFFFF');

    drawPixelGrimoire(ctx, HD_CW * 0.5, HD_CH * 0.45, Math.min(1, p * 1.15), t);

    // Floating ascending runes drifting out of the open tome
    if (p > 0.45) {
      const rp = (p - 0.45) / 0.55;
      for (let i = 0; i < 6; i++) {
        const rx = HD_CW * 0.5 + Math.sin(t * 2 + i * 1.2) * 95;
        const ry = HD_CH * 0.45 - 20 - rp * 90 - (i % 3) * 24;
        ctx.globalAlpha = clamp01(1 - rp * 0.65);
        pRect(ctx, rx, ry, 8, 8, i % 2 === 0 ? '#F0ABFC' : '#FDE68A');
      }
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('I · INCANTATION — DRAGON GRIMOIRE', HD_CW * 0.5, 68);
  }

  // =========================================================================
  // PANEL 2 (4.20s – 7.20s): PORTAL OPENS — Giant Spinning Runic Portal Widens
  // =========================================================================
  else if (t < 7.2) {
    const p = (t - 4.2) / 3.0;
    const openScale = easeOutCubic(Math.min(1, p * 1.18));

    // Enemy braces nervously on the right edge as the portal tears open!
    ctx.save();
    ctx.translate(825, HD_GROUND_Y - 58);
    ctx.scale(2.15, 2.15);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, {
      scale: enemy.isBoss ? 1.25 : 1.0,
    });
    ctx.restore();

    ctx.save();
    ctx.translate(168, HD_GROUND_Y - 48);
    ctx.scale(2.4, 2.4);
    const rig = drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 2 + Math.sin(t * 6) * 0.5,
      bodyLean: 0.24,
      headTilt: -0.1,
      backShoulder: -0.45,
      backElbow: 0.9,
      frontShoulder: 1.52,
      frontElbow: 0.08,
      backHip: -0.35,
      backKnee: -0.25,
      frontHip: 0.42,
      frontKnee: -0.22,
      t,
      scarfIntensity: 1.85,
      auraColor: '#E879F9',
      hideEquipment: true,
      handGlow: '#FFFFFF',
    });
    ctx.restore();

    const palmX = 168 + rig.rightHand.x * 2.4;
    const palmY = HD_GROUND_Y - 48 + rig.rightHand.y * 2.4;
    drawPixelLightningHD(ctx, palmX, palmY, 540, 236, Math.floor(t * 16), '#E879F9', 6, 22, 6);

    // Expanding concentric rift shockwaves
    for (let w = 0; w < 2; w++) {
      const rp = (t * 0.75 + w * 0.5) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - rp) * 0.55 * openScale;
      ctx.strokeStyle = w === 0 ? '#E879F9' : '#7DD3FC';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(540, 236, 120 + rp * 180, 150 + rp * 210, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawRunicPortal(ctx, 540, 236, 156, 196, t * 0.9, openScale);

    ctx.fillStyle = '#F5D0FE';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('II · DIMENSIONAL PORTAL OPENS', HD_CW * 0.5, 68);
  }

  // =========================================================================
  // PANEL 3 (7.20s – 11.80s): SLOW MAJESTIC DRAGON EMERGENCE! ("keluar pelan pelan")
  // =========================================================================
  else if (t < 11.8) {
    const p = (t - 7.2) / 4.6;
    const emerge = easeInOutQuad(p);

    // Giant swirling portal anchored on center-left as the colossal beast steps slowly out!
    drawRunicPortal(ctx, 355, 238, 174, 214, t * 1.15, 1);

    // Subtle enemy silhouette watching in terror from far right
    ctx.save();
    ctx.translate(855, HD_GROUND_Y - 52);
    ctx.scale(2.0, 2.0);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, {
      scale: enemy.isBoss ? 1.2 : 0.95,
    });
    ctx.restore();

    // Slow dramatic forward slide out of the dimensional rift (4.6 full seconds!)
    const dragX = lerp(225, 515, emerge);
    const dragY = lerp(262, 248, emerge) + Math.sin(t * 2.4) * 5;
    const wingOpen = clamp01((p - 0.18) / 0.65);
    const roarCycle = clamp01((p - 0.62) / 0.38);

    // Mask out dragon tail while still inside portal depth before emerging fully
    ctx.save();
    if (p < 0.55) {
      ctx.beginPath();
      ctx.rect(250, 0, HD_CW - 250, HD_CH);
      ctx.clip();
    }
    drawHdPixelDragon(
      ctx,
      {
        x: dragX,
        y: dragY,
        scale: lerp(0.84, 1.38, emerge),
        bodyLean: lerp(0.22, 0.02, emerge),
        neckCurve: lerp(0.45, 0.78, emerge),
        headAngle: lerp(-0.08, -0.18 * roarCycle + 0.04, emerge),
        jawOpen: lerp(0.2, 0.82, roarCycle) + Math.sin(t * 9) * 0.08,
        wingSpread: lerp(0.15, 1.0, easeOutCubic(wingOpen)),
        wingFlap: -0.12 + Math.sin(t * 3.1) * 0.16,
        tailCoil: lerp(0.5, 0.95, emerge),
        glowIntensity: lerp(0.65, 1.25, emerge),
        emergeClip: true,
      },
      t
    );
    ctx.restore();

    // Billowing dimensional rift mist & crackling purple lightning arcs around dragon scales
    for (let m = 0; m < 8; m++) {
      const ma = t * 1.8 + (Math.PI * 2 * m) / 8;
      const mx = 355 + Math.cos(ma) * 155;
      const my = 238 + Math.sin(ma) * 185;
      ctx.globalAlpha = 0.25 + Math.sin(t * 4 + m) * 0.12;
      pRect(ctx, mx - 14, my - 8, 28, 14, m % 2 === 0 ? '#A855F7' : '#F0ABFC');
    }
    ctx.globalAlpha = 1;

    drawPixelLightningHD(ctx, 250, 145, dragX + 60, dragY - 70, Math.floor(t * 14), '#D946EF', 6, 30);
    drawPixelLightningHD(ctx, 265, 345, dragX + 115, dragY + 35, Math.floor(t * 14) + 3, '#A855F7', 5, 26);
    if (p > 0.45) {
      drawPixelLightningHD(ctx, dragX + 15, dragY - 125, dragX + 190, dragY - 18, Math.floor(t * 14) + 7, '#7DD3FC', 4, 22);
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('III · ANCIENT DRAGON EMERGES...', HD_CW * 0.5, 68);
  }

  // =========================================================================
  // PANEL 4 (11.80s – 15.00s): ZOOM-IN CLOSE-UP — Dragon Eye Stares at Camera!
  // =========================================================================
  else if (t < 15.0) {
    const p = (t - 11.8) / 3.2;
    pRect(ctx, -20, -20, HD_CW + 40, HD_CH + 40, '#05010D');

    const eyeCanvas = getEyeCloseUpCanvas();
    const bandY = Math.round(HD_CH * 0.5 - 138);
    // Dramatic unhurried slow zoom-in directly toward the glowing golden slit eye!
    const zoomScale = lerp(0.92, 1.48, easeInOutQuad(p));

    ctx.save();
    ctx.translate(HD_CW * 0.5, HD_CH * 0.5);
    ctx.scale(zoomScale, zoomScale);
    // Subtle heavy breathing tremor while locking gaze on the viewer
    ctx.translate(Math.sin(t * 2.5) * 3, Math.cos(t * 3.1) * 2);
    ctx.drawImage(eyeCanvas, -480, -130);

    // Live animated razor-slit pupil narrowing as the Dragon locks eyes directly into the camera!
    const pupilW = lerp(16, 7.5, easeOutCubic(Math.min(1, p * 1.4)));
    pPoly(
      ctx,
      [[5, -54], [5 + pupilW, 2], [5, 58], [5 - pupilW, 2]],
      '#05040A',
      '#7C2D12',
      2
    );
    // Live glowing camera-facing specular catchlights inside the dragon's iris!
    pRect(ctx, -32, -26, 20, 12, '#FFFFFF');
    pRect(ctx, 28, 14, 10, 8, '#FEF08A');

    // Fiery golden & purple energy shimmer pulsing out from the eye!
    const eyeGlow = ctx.createRadialGradient(5, 2, 4, 5, 2, 155);
    eyeGlow.addColorStop(0, `rgba(255, 250, 220, ${0.28 + Math.sin(t * 8) * 0.1})`);
    eyeGlow.addColorStop(0.45, `rgba(232, 121, 249, ${0.24 + p * 0.2})`);
    eyeGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eyeGlow;
    ctx.fillRect(-200, -120, 400, 240);
    ctx.restore();

    // Dramatic top & bottom violet laser cinema cut-in bars!
    pRect(ctx, 0, bandY - 10, HD_CW, 12, '#A855F7');
    pRect(ctx, 0, bandY - 6, HD_CW, 4, '#FFFFFF');
    pRect(ctx, 0, bandY + 266, HD_CW, 12, '#A855F7');
    pRect(ctx, 0, bandY + 270, HD_CW, 4, '#FFFFFF');

    ctx.fillStyle = '#F5D0FE';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('IV · DRAGON GAZE LOCKS ON TARGET', HD_CW * 0.5, bandY - 26);
  }

  // =========================================================================
  // PANEL 5 (15.00s – 17.20s): CHARGING UP — Rearing Wings & Plasma Core!
  // =========================================================================
  else if (t < 17.2) {
    const p = (t - 15.0) / 2.2;
    const chargeScale = lerp(1.48, 1.76, easeOutCubic(p));

    // Swirling inward magenta & cyan mana vortex streams feeding the maw
    for (let s = 0; s < 18; s++) {
      const a = t * 6.2 + (Math.PI * 2 * s) / 18;
      const dist = lerp(310, 10, (p * 1.6 + s * 0.06) % 1);
      const sx = 552 + Math.cos(a) * dist;
      const sy = 152 + Math.sin(a) * dist * 0.72;
      pRect(ctx, sx, sy, 9, 5, s % 3 === 0 ? '#FFFFFF' : s % 2 === 0 ? '#E879F9' : '#7DD3FC');
    }

    drawHdPixelDragon(
      ctx,
      {
        x: 425,
        y: 350,
        scale: chargeScale,
        bodyLean: -0.18,
        neckCurve: 0.45,
        headAngle: lerp(-0.56, -0.35, Math.max(0, (p - 0.72) / 0.28)), // Begins snapping aim downward at very end!
        jawOpen: 0.98,
        wingSpread: 1.0,
        wingFlap: -0.34 + Math.sin(t * 14) * 0.14,
        tailCoil: 1.0,
        glowIntensity: 1.45 + p * 0.75,
      },
      t
    );

    const mouthX = 568;
    const mouthY = 148;
    const coreR = lerp(18, 66, p) + Math.sin(t * 48) * 6;
    const orbG = ctx.createRadialGradient(mouthX, mouthY, 4, mouthX, mouthY, coreR * 2.2);
    orbG.addColorStop(0, '#FFFFFF');
    orbG.addColorStop(0.32, '#F5D0FE');
    orbG.addColorStop(0.65, '#C026D3');
    orbG.addColorStop(1, 'rgba(107, 33, 168, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = orbG;
    ctx.beginPath();
    ctx.arc(mouthX, mouthY, coreR * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawPixelLightningHD(ctx, 160, 80, mouthX, mouthY, Math.floor(t * 24), '#D946EF', 6, 32);
    drawPixelLightningHD(ctx, 840, 70, mouthX, mouthY, Math.floor(t * 24) + 4, '#E879F9', 6, 32);
    drawPixelLightningHD(ctx, 220, 420, 440, 290, Math.floor(t * 24) + 9, '#A855F7', 5, 24);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('V · CHARGING ANNIHILATION CORE!!', HD_CW * 0.5, 68);
  }

  // =========================================================================
  // PANEL 6 (17.20s – 20.00s): ANNIHILATION BEAM — Enemy Destruction Finale!
  // =========================================================================
  else {
    const p = (t - 17.2) / (totalSec - 17.2);
    const beamShoot = easeOutCubic(Math.min(1, p * 5.2));

    drawRunicPortal(ctx, 245, 245, 168, 208, t * 1.35, 1);

    drawHdPixelDragon(
      ctx,
      {
        x: 345,
        y: 300,
        scale: 1.32,
        bodyLean: 0.14,
        neckCurve: 0.92,
        headAngle: 0.44, // Locked directly onto enemy below!
        jawOpen: 0.96,
        wingSpread: 1.0,
        wingFlap: -0.22 + Math.sin(t * 22) * 0.08,
        tailCoil: 0.95,
        glowIntensity: 1.7,
      },
      t
    );

    const beamOriginX = 486;
    const beamOriginY = 232;
    const impactX = 772;
    const impactY = HD_GROUND_Y - 26;
    const endX = lerp(beamOriginX, impactX + 60, beamShoot);
    const endY = lerp(beamOriginY, impactY + 24, beamShoot);

    // Enemy struck directly, scorching into silhouette, then blowing apart into glowing embers!
    if (p < 0.28) {
      ctx.save();
      ctx.translate(impactX + Math.sin(t * 95) * 4, impactY - 38);
      ctx.scale(2.35, 2.35);
      drawMonsterSprite(ctx, 0, 0, enemy, t, {
        scale: enemy.isBoss ? 1.35 : 1.05,
        hurt: true,
        silhouette: true,
      });
      ctx.restore();
    } else {
      const sp = (p - 0.28) / 0.72;
      for (let k = 0; k < 42; k++) {
        const ang = -Math.PI * 0.12 - (Math.PI * 0.76 * ((k * 37) % 100)) / 100;
        const spd = 135 + ((k * 61) % 270);
        const fx = impactX + Math.cos(ang) * spd * sp;
        const fy = impactY - 20 + Math.sin(ang) * spd * sp + sp * sp * 155;
        const sz = k % 4 === 0 ? 15 : k % 2 === 0 ? 10 : 6;
        ctx.globalAlpha = Math.max(0, 1 - sp * 0.9);
        pRect(
          ctx,
          fx,
          fy,
          sz,
          sz,
          k % 5 === 0 ? '#FFFFFF' : k % 3 === 0 ? '#E879F9' : k % 2 === 0 ? '#581C87' : '#18181B'
        );
      }
      ctx.globalAlpha = 1;
    }

    // Colossal Triple-Layer Magenta-Violet-White Annihilation Plasma Beam!
    const beamWidth =
      p < 0.85 ? 56 + Math.sin(t * 72) * 9 : lerp(58, 12, (p - 0.85) / 0.15);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#7E22CE';
    ctx.lineWidth = beamWidth * 1.72;
    ctx.beginPath();
    ctx.moveTo(beamOriginX, beamOriginY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.strokeStyle = '#E879F9';
    ctx.lineWidth = beamWidth;
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = beamWidth * 0.46;
    ctx.stroke();
    ctx.restore();

    const dx = endX - beamOriginX;
    const dy = endY - beamOriginY;
    const beamAng = Math.atan2(dy, dx);
    for (let r = 0; r < 6; r++) {
      const f = (t * 2.5 + r * 0.166) % 1;
      const rx = lerp(beamOriginX, impactX, f);
      const ry = lerp(beamOriginY, impactY, f);
      ctx.save();
      ctx.globalAlpha = 0.9 * (1 - f * 0.35);
      ctx.strokeStyle = r % 2 === 0 ? '#FFFFFF' : '#F0ABFC';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 14, beamWidth * 0.92, beamAng, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (beamShoot > 0.65) {
      const bp = clamp01((p - 0.1) / 0.9);
      const dr = 48 + bp * 235;
      const dome = ctx.createRadialGradient(impactX, impactY, 8, impactX, impactY, dr);
      dome.addColorStop(0, `rgba(255,255,255,${Math.max(0, 1 - bp * 0.45)})`);
      dome.addColorStop(0.38, `rgba(232,121,249,${Math.max(0, 0.94 - bp * 0.5)})`);
      dome.addColorStop(0.72, `rgba(107,33,168,${Math.max(0, 0.68 - bp * 0.6)})`);
      dome.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.arc(impactX, impactY, dr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawPixelLightningHD(ctx, impactX - 30, impactY, impactX - 130, impactY - 185, Math.floor(t * 22), '#F0ABFC', 5, 24);
      drawPixelLightningHD(ctx, impactX + 20, impactY, impactX + 120, impactY - 195, Math.floor(t * 22) + 2, '#E879F9', 5, 24);
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ANNIHILATION BEAM!!', HD_CW * 0.5, 72);

    if (t > totalSec - 0.35) {
      ctx.fillStyle = `rgba(0,0,0,${(t - (totalSec - 0.35)) / 0.35})`;
      ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
    }
  }

  ctx.restore();

  // Crisp arcade letterbox bars scaled for 960x540 HD frame!
  const barH = Math.round(
    t < 0.25
      ? lerp(0, 38, easeOutCubic(t / 0.25))
      : t > totalSec - 0.3
      ? lerp(38, 0, (t - (totalSec - 0.3)) / 0.3)
      : 38
  );
  pRect(ctx, 0, 0, HD_CW, barH, '#000000');
  pRect(ctx, 0, HD_CH - barH, HD_CW, barH, '#000000');
  if (barH >= 28) {
    pRect(ctx, 0, barH, HD_CW, 3, '#D946EF');
    pRect(ctx, 0, HD_CH - barH - 3, HD_CW, 3, '#D946EF');
  }
}
