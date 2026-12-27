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
import { drawRiggedRider } from './riderRig';
import { drawMonsterSprite, drawPetSprite, drawRiderSprite } from './riderSprites';
import { drawChoppedMonster } from '../components/overdriveScenesExtra';

export const ANIME_MOVIE_DURATION_MS = 6500;

export type AnimeMovieKind =
  | 'getsuga_tensho'
  | 'ishida_arrow'
  | 'shinji_bankai'
  | 'ora_barrage'
  | 'subzero_fatality'
  | 'united_states_smash'
  | 'unlimited_void_3d'
  | 'thunder_god_flash'
  | 'excalibur_caliburn'
  | 'matrix_bullet_time';

export function isAnimeMovieKind(kind: UltimateKind): kind is AnimeMovieKind {
  return (
    kind === 'getsuga_tensho' ||
    kind === 'ishida_arrow' ||
    kind === 'shinji_bankai' ||
    kind === 'ora_barrage' ||
    kind === 'subzero_fatality' ||
    kind === 'united_states_smash' ||
    kind === 'unlimited_void_3d' ||
    kind === 'thunder_god_flash' ||
    kind === 'excalibur_caliburn' ||
    kind === 'matrix_bullet_time'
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

function snap(v: number, unit = 2): number {
  return Math.round(v / unit) * unit;
}

function pRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string
) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function pPoly(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  fill: string,
  stroke?: string,
  lineWidth = 2.5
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

function project3d(
  x: number,
  y: number,
  z: number,
  cx: number,
  cy: number,
  fov = 420
): { sx: number; sy: number; scale: number; visible: boolean } {
  const depth = fov + z;
  if (depth <= 24) return { sx: cx, sy: cy, scale: 0, visible: false };
  const scale = fov / depth;
  return {
    sx: cx + x * scale,
    sy: cy + y * scale,
    scale,
    visible: true,
  };
}

function draw3dFloorGrid(
  ctx: CanvasRenderingContext2D,
  horizonY: number,
  vanishX: number,
  groundBg: string,
  lineCol: string,
  scrollZ = 0
) {
  pRect(ctx, -20, horizonY, HD_CW + 40, HD_CH - horizonY + 20, groundBg);
  ctx.save();
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.44;
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 18, horizonY);
    ctx.lineTo(vanishX + i * 165, HD_CH + 10);
    ctx.stroke();
  }
  for (let row = 0; row < 9; row++) {
    const f = (row / 9 + scrollZ) % 1;
    const y = horizonY + Math.pow(f, 2.1) * (HD_CH - horizonY);
    ctx.globalAlpha = 0.16 + f * 0.42;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.lineTo(HD_CW + 20, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBoltHD(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  outerCol: string,
  width = 5,
  spread = 24,
  segments = 6
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(Math.round(x1), Math.round(y1));
  for (let i = 1; i < segments; i++) {
    const f = i / segments;
    const jx = snap(Math.sin(seed * 17.7 + i * 11.3) * spread, 2);
    const jy = snap(Math.cos(seed * 23.1 + i * 8.9) * spread * 0.72, 2);
    ctx.lineTo(Math.round(lerp(x1, x2, f) + jx), Math.round(lerp(y1, y2, f) + jy));
  }
  ctx.lineTo(Math.round(x2), Math.round(y2));
  ctx.strokeStyle = outerCol;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1.5, width * 0.36);
  ctx.stroke();
  ctx.restore();
}

// Crisp Anime Highlight Character Face / Visor Cut-In Band (user-requested highlight alternative to book!)
function drawRiderFaceHighlight(
  ctx: CanvasRenderingContext2D,
  skin: RiderSkin,
  p: number,
  t: number,
  accent: string,
  label: string
) {
  const slide = easeOutCubic(Math.min(1, p * 2.1));
  const bandH = Math.round(lerp(18, 178, slide));
  const cy = HD_CH * 0.48;
  const { armorMain, armorShade, armorHighlight, visor, visorGlow, scarf, suitDark } = skin.palette;

  // Dramatic dark-tinted cinema bar
  pRect(ctx, 0, cy - bandH / 2, HD_CW, bandH, 'rgba(6, 5, 16, 0.94)');
  pRect(ctx, 0, cy - bandH / 2, HD_CW, 5, accent);
  pRect(ctx, 0, cy + bandH / 2 - 5, HD_CW, 5, accent);

  // Speedlines rushing behind Rider close-up face!
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, cy - bandH / 2 + 5, HD_CW, Math.max(1, bandH - 10));
  ctx.clip();

  for (let i = 0; i < 18; i++) {
    const sy = cy - bandH / 2 + 10 + ((i * 29) % Math.max(20, bandH - 18));
    const sx = (((t * 1600 + i * 190) % (HD_CW + 320)) - 220);
    pRect(ctx, sx, sy, 140 + (i % 3) * 70, i % 4 === 0 ? 4 : 2, i % 3 === 0 ? '#FFFFFF' : accent);
  }

  // Heroic Close-Up Rider Helmet / Face & Glowing Compound Visor!
  const fx = lerp(HD_CW + 180, HD_CW * 0.38, slide);
  const fy = cy + 6;
  ctx.save();
  ctx.translate(Math.round(fx), Math.round(fy));
  // Whipping scarf tails streaming left
  pPoly(ctx, [[-55, 24], [-340, 12 + Math.sin(t * 18) * 14], [-310, 62 + Math.cos(t * 16) * 12], [-40, 64]], scarf, '#09090B', 3);
  // Rider armored chin & jawline
  pPoly(ctx, [[-75, -62], [62, -62], [94, 4], [76, 62], [-25, 76], [-88, 38]], armorMain, '#09090B', 4);
  pPoly(ctx, [[-60, -56], [54, -56], [76, -8], [-55, -8]], armorHighlight);
  // Crest V-fin antenna on forehead!
  pPoly(ctx, [[0, -28], [-64, -84], [-18, -32]], '#FACC15', '#09090B', 2.5);
  pPoly(ctx, [[16, -28], [86, -84], [34, -32]], '#FACC15', '#09090B', 2.5);
  // Dark mouthplate / armored respirator
  pPoly(ctx, [[-12, 26], [78, 22], [68, 62], [-18, 66]], suitDark, '#09090B', 3);
  pRect(ctx, 18, 34, 40, 5, armorShade);
  pRect(ctx, 22, 46, 32, 5, armorShade);
  // Blazing Giant Compound Visor Eyes glaring forward!
  pPoly(ctx, [[-34, -22], [20, -14], [12, 16], [-42, 8]], visor, '#09090B', 3);
  pPoly(ctx, [[32, -14], [88, -22], [84, 8], [38, 16]], visor, '#09090B', 3);
  pRect(ctx, -26, -12, 26, 7, visorGlow);
  pRect(ctx, 42, -12, 26, 7, visorGlow);
  // Fierce glare flare
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(52, -14, 16, 4);
  ctx.restore();

  // Sharp anime callout text on right half of cut-in band
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px "Silkscreen", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(label, HD_CW * 0.54, cy - 6);
  ctx.fillStyle = accent;
  ctx.font = 'bold 20px "Noto Sans JP", sans-serif';
  ctx.fillText(skin.name.toUpperCase(), HD_CW * 0.54, cy + 30);

  ctx.restore();
}

function drawTitleCard(
  ctx: CanvasRenderingContext2D,
  p: number,
  accent: string,
  tag: string,
  skill: RiderSkill
) {
  const barX = Math.round(lerp(-460, 44, easeOutCubic(Math.min(1, p * 2.2))));
  pRect(ctx, barX, HD_CH - 154, 620, 86, 'rgba(8,6,18,0.9)');
  pRect(ctx, barX, HD_CH - 154, 14, 86, accent);
  pRect(ctx, barX, HD_CH - 70, 620, 4, '#FFFFFF');
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px "Silkscreen", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(tag, barX + 30, HD_CH - 114);
  ctx.fillStyle = accent;
  ctx.font = 'bold 22px "Noto Sans JP", sans-serif';
  ctx.fillText(`${skill.kanji} ${skill.name.toUpperCase()}`, barX + 30, HD_CH - 82);
}

// ===========================================================================
// 1. GETSUGA TENSHO (Bleach / Ichigo — Face Highlight + Black-Crimson Moon Wave!)
// ===========================================================================
function renderGetsugaTensho(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#070105');
  sky.addColorStop(0.55, '#29040C');
  sky.addColorStop(1, '#090205');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  draw3dFloorGrid(ctx, 355, HD_CW * 0.5, '#120307', '#DC2626', t * 0.35);

  if (t < 1.0) {
    const p = t / 1.0;
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#EF4444', 'ANIME OVERDRIVE · BANKAI REIATSU', skill);
    return;
  }

  // Face Highlight Cut-In (1.0s – 2.5s)
  if (t < 2.5) {
    drawRiderFaceHighlight(ctx, skin, (t - 1.0) / 1.5, t, '#EF4444', 'GETSUGA TENSHO!!');
    return;
  }

  // Swing & Colossal Black-Red Moon Wave!
  const p = (t - 2.5) / (totalSec - 2.5);
  const swingP = easeOutCubic(Math.min(1, p * 2.6));
  const waveX = lerp(240, 1080, easeInOutQuad(Math.max(0, (p - 0.16) / 0.78)));
  const hit = waveX >= 680;

  if (pet) {
    ctx.save();
    ctx.translate(92, HD_GROUND_Y - 26);
    ctx.scale(2.0, 2.0);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }

  // Rider cleaves downward with giant black Tensa sword!
  const rx = 185;
  const ry = HD_GROUND_Y - 54;
  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(2.45, 2.45);
  const rig = drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 2,
    bodyLean: lerp(-0.18, 0.38, swingP),
    headTilt: -0.1,
    backShoulder: -0.7,
    backElbow: 0.4,
    frontShoulder: lerp(-2.45, 1.15, swingP),
    frontElbow: 0.1,
    backHip: -0.35,
    backKnee: -0.25,
    frontHip: 0.45,
    frontKnee: -0.25,
    t,
    scarfIntensity: 2.3,
    auraColor: '#DC2626',
    hideEquipment: true,
    handGlow: '#EF4444',
  });
  ctx.restore();

  ctx.save();
  ctx.translate(rx + rig.rightHand.x * 2.45, ry + rig.rightHand.y * 2.45);
  ctx.rotate(lerp(-1.95, 0.45, swingP));
  pRect(ctx, 0, -5, 165, 10, '#09090B');
  pRect(ctx, 4, -2, 160, 4, '#EF4444');
  ctx.restore();

  if (!hit) {
    ctx.save();
    ctx.translate(740, HD_GROUND_Y - 62);
    ctx.scale(2.4, 2.4);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, { scale: enemy.isBoss ? 1.3 : 1.05 });
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(740, HD_GROUND_Y - 64);
    ctx.scale(2.4, 2.4);
    drawChoppedMonster(ctx, 0, 0, enemy, t, { scale: enemy.isBoss ? 1.3 : 1.05, hurt: true }, 5, clamp01((p - 0.5) / 0.5), '#EF4444');
    ctx.restore();
  }

  // Giant Jet-Black & Crimson Crescent Getsuga Wave!
  if (p > 0.14) {
    ctx.save();
    ctx.translate(waveX, 278);
    ctx.beginPath();
    ctx.arc(0, 0, 175, -Math.PI * 0.44, Math.PI * 0.44, false);
    ctx.arc(-55, 0, 165, Math.PI * 0.44, -Math.PI * 0.44, true);
    ctx.closePath();
    ctx.fillStyle = '#DC2626';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-10, 0, 152, -Math.PI * 0.41, Math.PI * 0.41, false);
    ctx.arc(-48, 0, 146, Math.PI * 0.41, -Math.PI * 0.41, true);
    ctx.closePath();
    ctx.fillStyle = '#09090B';
    ctx.fill();

    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#FCA5A5';
  ctx.font = 'bold 26px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BLACK GETSUGA TENSHO!!', HD_CW * 0.5, 68);
}

// ===========================================================================
// 2. LICHT REGEN (Bleach / Uryu Ishida — Sacred Quincy Cross Bow + 3D Arrow Rain!)
// ===========================================================================
function renderIshidaArrow(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#020B1F');
  sky.addColorStop(0.55, '#072A5E');
  sky.addColorStop(1, '#020919');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  draw3dFloorGrid(ctx, 360, HD_CW * 0.5, '#030E24', '#38BDF8', t * 0.4);

  if (t < 1.0) {
    const p = t / 1.0;
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#38BDF8', '3D OVERDRIVE · QUINCY ARCHER', skill);
    return;
  }

  if (t < 2.3) {
    drawRiderFaceHighlight(ctx, skin, (t - 1.0) / 1.3, t, '#38BDF8', 'LICHT REGEN!!');
    return;
  }

  const p = (t - 2.3) / (totalSec - 2.3);
  const rx = 185;
  const ry = p < 0.35 ? lerp(HD_GROUND_Y - 54, 175, easeOutCubic(p / 0.35)) : 175 + Math.sin(t * 6) * 5;

  // Spinning Quincy Five-Pointed Sacred Pentacle Crest behind airborne archer!
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(t * 1.4);
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a1 = (Math.PI * 2 * i) / 5;
    const a2 = (Math.PI * 2 * ((i + 2) % 5)) / 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a1) * 72, Math.sin(a1) * 72);
    ctx.lineTo(Math.cos(a2) * 72, Math.sin(a2) * 72);
    ctx.stroke();
  }
  ctx.restore();

  // Airborne Rider aiming glowing cyan Spirit Cross-Bow!
  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(2.35, 2.35);
  const rig = drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 0,
    bodyLean: 0.16,
    headTilt: 0.18,
    backShoulder: -0.9,
    backElbow: 0.35,
    frontShoulder: 1.85,
    frontElbow: 0.05,
    backHip: -0.2,
    backKnee: 0.45,
    frontHip: 0.25,
    frontKnee: 0.35,
    t,
    scarfIntensity: 2.1,
    auraColor: '#38BDF8',
    hideEquipment: true,
    handGlow: '#E0F2FE',
  });
  ctx.restore();

  // Ginrei Kojaku energy spiderweb bow on Rider's extended forearm
  const bowX = rx + rig.rightHand.x * 2.35;
  const bowY = ry + rig.rightHand.y * 2.35;
  ctx.save();
  ctx.translate(bowX, bowY);
  ctx.rotate(0.45);
  ctx.strokeStyle = '#7DD3FC';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.quadraticCurveTo(36, 0, 0, 68);
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(-22, 0);
  ctx.lineTo(0, 68);
  ctx.stroke();
  ctx.restore();

  if (pet) {
    ctx.save();
    ctx.translate(92, HD_GROUND_Y - 26);
    ctx.scale(2.0, 2.0);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }

  // Enemy pinned below by endless 3D rain of Sacred Cyan Arrows!
  const ex = 740;
  const ey = HD_GROUND_Y - 60;
  ctx.save();
  ctx.translate(ex + (p > 0.35 ? Math.sin(t * 78) * 5 : 0), ey);
  ctx.scale(2.35, 2.35);
  drawMonsterSprite(ctx, 0, 0, enemy, t, {
    scale: enemy.isBoss ? 1.3 : 1.05,
    hurt: p > 0.32,
    silhouette: p > 0.85,
  });
  ctx.restore();

  // 3D Arrow Rain pouring down across depth!
  if (p > 0.2) {
    const ap = (p - 0.2) / 0.8;
    for (let i = 0; i < 46; i++) {
      const cycle = (ap * 3.4 + i * 0.087) % 1;
      const z = -120 + (i % 6) * 65;
      const scale3d = 420 / (420 + z);
      const ax = lerp(bowX + (i % 7) * 28, ex - 160 + (i % 9) * 44, cycle);
      const ay = lerp(bowY - 60 + (i % 5) * 18, HD_GROUND_Y + 8, cycle);
      const len = 58 * scale3d;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(0.55);
      ctx.globalCompositeOperation = 'lighter';
      pRect(ctx, -len, -3 * scale3d, len, 6 * scale3d, '#0284C7');
      pRect(ctx, -len + 4, -1.5 * scale3d, len - 4, 3 * scale3d, '#FFFFFF');
      ctx.restore();
      if (cycle > 0.88) {
        ctx.strokeStyle = '#7DD3FC';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ax, HD_GROUND_Y - 12, (cycle - 0.88) * 240, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  ctx.fillStyle = '#E0F2FE';
  ctx.font = 'bold 24px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HEILIG PFEIL · ARROW STORM!!', HD_CW * 0.5, 68);
}

// ===========================================================================
// 3. BANKAI: HIRAKO SHINJI 3D (Sakashima Yokoshima Happofusagari — World Flips
//    Upside-Down in 3D Lotus Shrine & Enemies Attack Their Own Allies!)
// ===========================================================================
function renderShinjiBankai(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  // Golden-amber -> deep inverted crimson-gold hypnotic atmosphere
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#140212');
  sky.addColorStop(0.5, '#3D0E26');
  sky.addColorStop(1, '#1A0810');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);

  if (t < 1.0) {
    const p = t / 1.0;
    draw3dFloorGrid(ctx, 355, HD_CW * 0.5, '#190512', '#FBBF24', t * 0.25);
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#FBBF24', '3D BANKAI · INVERTED WORLD', skill);
    return;
  }

  // Dramatic Upside-Down World Rotation Sweep (1.0s -> 2.6s flips reality 180 deg in 3D!)
  const flipP = easeInOutQuad(clamp01((t - 1.0) / 1.35));
  const worldRot = lerp(0, Math.PI, flipP);

  ctx.save();
  ctx.translate(HD_CW * 0.5, HD_CH * 0.5);
  // Subtle perspective squash during the 3D horizon inversion!
  const horizonFlipScale = Math.cos(worldRot);
  ctx.scale(1, Math.abs(horizonFlipScale) < 0.14 ? 0.14 * Math.sign(horizonFlipScale || 1) : horizonFlipScale);
  ctx.translate(-HD_CW * 0.5, -HD_CH * 0.5);
  draw3dFloorGrid(ctx, 340, HD_CW * 0.5, '#1E0819', '#F59E0B', t * 0.35);
  ctx.restore();

  // Giant 3D Rotating Crimson-Gold Inverted Lotus Flower Shrine Protecting the Rider!
  const shrineX = 240;
  const shrineY = HD_GROUND_Y - 115;
  const lotusUnfold = easeOutCubic(clamp01((t - 1.1) / 1.5));

  // Back lotus petals (3D depth-projected ring!)
  interface Petal3D {
    sx: number;
    sy: number;
    z: number;
    w: number;
    h: number;
    ang: number;
  }
  const petals: Petal3D[] = [];
  for (let i = 0; i < 12; i++) {
    const a = t * 0.75 + (Math.PI * 2 * i) / 12;
    const rad = 115 * lotusUnfold;
    const rx = Math.cos(a) * rad;
    const rz = Math.sin(a) * rad;
    const ry = 38;
    const proj = project3d(rx, ry, rz, shrineX, shrineY, 440);
    if (proj.visible) {
      petals.push({
        sx: proj.sx,
        sy: proj.sy,
        z: rz,
        w: 36 * proj.scale,
        h: 112 * proj.scale * lotusUnfold,
        ang: Math.cos(a) * 0.35,
      });
    }
  }
  petals.sort((a, b) => b.z - a.z);

  const drawPetal = (pt: Petal3D) => {
    ctx.save();
    ctx.translate(pt.sx, pt.sy);
    ctx.rotate(pt.ang);
    pPoly(
      ctx,
      [[0, 42], [-pt.w, -pt.h * 0.3], [0, -pt.h], [pt.w, -pt.h * 0.3]],
      pt.z > 0 ? '#881337' : '#BE123C',
      '#FBBF24',
      2.5
    );
    ctx.restore();
  };

  for (const pt of petals) if (pt.z > 0) drawPetal(pt);

  // Safe Rider standing serenely inside the Golden Inverted Lotus!
  if (pet) {
    ctx.save();
    ctx.translate(shrineX - 58, shrineY + 26);
    ctx.scale(1.85, 1.85);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(shrineX, shrineY + 18);
  ctx.scale(2.25, 2.25);
  drawRiderSprite(ctx, 0, 0, skin, weapon, t, { aura, shield, eyeSwordMode });
  ctx.restore();

  for (const pt of petals) if (pt.z <= 0) drawPetal(pt);

  // Swirling Purple-Gold Hypnotic Mist flooding across the Enemy Squad!
  for (let m = 0; m < 10; m++) {
    const mx = 460 + m * 48 + Math.sin(t * 3 + m) * 24;
    const my = 290 + Math.cos(t * 2.5 + m * 1.3) * 45;
    ctx.globalAlpha = 0.25;
    pRect(ctx, mx - 35, my - 18, 70, 36, m % 2 === 0 ? '#F43F5E' : '#FBBF24');
  }
  ctx.globalAlpha = 1;

  // ENEMIES TURNING AGAINST EACH OTHER IN 3D CHAOS! ("agar musuh bisa saling serang teman sendiri")
  const chaosP = clamp01((t - 2.3) / (totalSec - 2.3));
  const fighterA_x = lerp(575, 665, Math.sin(chaosP * Math.PI * 3) * 0.5 + 0.5);
  const fighterB_x = lerp(825, 725, Math.sin(chaosP * Math.PI * 3) * 0.5 + 0.5);
  const clashMidX = (fighterA_x + fighterB_x) * 0.5;
  const clashY = HD_GROUND_Y - 64;

  // Enemy Squadmate #1 (flipped upside-down briefly during flip, then charging Squadmate #2!)
  ctx.save();
  ctx.translate(fighterA_x, clashY);
  ctx.scale(2.15, 2.15);
  drawMonsterSprite(ctx, 0, 0, enemy, t, {
    scale: enemy.isBoss ? 1.1 : 0.95,
    hurt: chaosP > 0.2 && Math.sin(t * 24) > 0,
  });
  ctx.restore();

  // Enemy Squadmate #2 (facing LEFT to fight Squadmate #1!)
  ctx.save();
  ctx.translate(fighterB_x, clashY);
  ctx.scale(-2.15, 2.15); // Facing left right at its own ally!
  drawMonsterSprite(ctx, 0, 0, enemy, t + 0.4, {
    scale: enemy.isBoss ? 1.1 : 0.95,
    hurt: chaosP > 0.2 && Math.sin(t * 24) <= 0,
  });
  ctx.restore();

  // Confusion "??!" & Crimson Slash/Blast Sparks BETWEEN the two enemies tearing into each other!
  if (chaosP > 0.08) {
    ctx.fillStyle = '#FBBF24';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('?! CONFUSED !?', clashMidX, clashY - 88);

    // Violent mutual slash arcs & explosions between Enemy A and Enemy B!
    for (let s = 0; s < 5; s++) {
      const ang = s * 0.65 + Math.floor(t * 14) * 0.9;
      ctx.save();
      ctx.translate(clashMidX, clashY - 12);
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      pRect(ctx, -95, -4, 190, 8, s % 2 === 0 ? '#FB7185' : '#FBBF24');
      pRect(ctx, -100, -1, 200, 3, '#FFFFFF');
      ctx.restore();
    }
    drawBoltHD(ctx, fighterA_x, clashY - 20, fighterB_x, clashY - 20, Math.floor(t * 22), '#FB7185', 5, 22);
  }

  ctx.fillStyle = '#FDE68A';
  ctx.font = 'bold 22px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    chaosP > 0.15 ? 'FRIENDLY FIRE · ENEMIES ATTACK EACH OTHER!!' : 'SAKASHIMA YOKOSHIMA HAPPOFUSAGARI',
    HD_CW * 0.5,
    68
  );
}

// ===========================================================================
// 4. STARLIGHT BARE-HAND BARRAGE (JoJo / Rapid Unarmed Fist Rush!)
// ===========================================================================
function renderOraBarrage(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#09031C');
  sky.addColorStop(0.55, '#2E1065');
  sky.addColorStop(1, '#14052E');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  draw3dFloorGrid(ctx, 360, HD_CW * 0.5, '#110424', '#C084FC', t * 0.9);

  if (t < 0.95) {
    const p = t / 0.95;
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#C084FC', 'UNARMED OVERDRIVE · RAPID FISTS', skill);
    return;
  }

  if (t < 2.2) {
    drawRiderFaceHighlight(ctx, skin, (t - 0.95) / 1.25, t, '#C084FC', 'ORA ORA RUSH!!');
    return;
  }

  const p = (t - 2.2) / (totalSec - 2.2);
  const finisher = p > 0.72;
  const rx = 505;
  const ry = HD_GROUND_Y - 56;
  const ex = 720;
  const ey = HD_GROUND_Y - 64 - (finisher ? easeOutCubic((p - 0.72) / 0.28) * 185 : 0);

  if (pet) {
    ctx.save();
    ctx.translate(140, HD_GROUND_Y - 26);
    ctx.scale(2.0, 2.0);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }

  // Enemy rocked violently by dozens of rapid fist shockwaves!
  ctx.save();
  ctx.translate(ex + (finisher ? 40 : Math.sin(t * 95) * 9), ey + Math.cos(t * 82) * 6);
  ctx.scale(2.4, 2.4);
  drawMonsterSprite(ctx, 0, 0, enemy, t, {
    scale: enemy.isBoss ? 1.3 : 1.05,
    hurt: true,
    silhouette: finisher && p < 0.85,
  });
  ctx.restore();

  // Bare-hand Rider pummeling at supersonic speed (`hideEquipment: true`!)
  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(2.5, 2.5);
  drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 1,
    bodyLean: 0.34,
    headTilt: -0.1,
    backShoulder: finisher ? -1.2 : 1.4 + Math.sin(t * 58) * 0.85,
    backElbow: 0.2,
    frontShoulder: finisher ? -2.2 : 1.4 - Math.sin(t * 58) * 0.85,
    frontElbow: 0.15,
    backHip: -0.35,
    backKnee: -0.25,
    frontHip: 0.45,
    frontKnee: -0.22,
    t,
    scarfIntensity: 2.6,
    auraColor: '#C084FC',
    hideEquipment: true,
    handGlow: '#FDE047',
  });
  ctx.restore();

  // 28 Rapid Bare-Hand Fist Blurs & 3D Shockwave Cones blasting into Enemy!
  if (!finisher) {
    for (let f = 0; f < 16; f++) {
      const fy = ry - 60 + ((f * 23) % 105);
      const fx = lerp(rx + 60, ex - 24, ((t * 14 + f * 0.17) % 1));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      pRect(ctx, fx - 38, fy - 7, 52, 14, f % 2 === 0 ? '#A855F7' : '#38BDF8');
      pRect(ctx, fx, fy - 10, 22, 20, '#F5D0FE');
      pRect(ctx, fx + 6, fy - 5, 10, 10, '#FFFFFF');
      ctx.restore();
    }
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(ex - 26, ry - 14, 18, 62, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Finishing skyward uppercut shockwave dome!
    const fp = (p - 0.72) / 0.28;
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 8 * (1 - fp);
    ctx.beginPath();
    ctx.arc(ex, HD_GROUND_Y - 58, 30 + fp * 220, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#F5D0FE';
  ctx.font = 'bold 26px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(finisher ? 'FINISHING UPPERCUT!!' : 'ORA ORA ORA ORA ORA!!', HD_CW * 0.5, 68);
}

// ===========================================================================
// 5. CRYO SHATTER FATALITY (Mortal Kombat Fatality — Freeze & Shatter Execution!)
// ===========================================================================
function renderSubzeroFatality(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  // Pitch black dramatic obsidian fatality void!
  pRect(ctx, -20, -20, HD_CW + 40, HD_CH + 40, '#04060E');
  draw3dFloorGrid(ctx, 365, HD_CW * 0.5, '#090D1C', '#38BDF8', t * 0.15);

  if (t < 0.95) {
    const p = t / 0.95;
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#EF4444', 'FINISH HIM · FATALITY OVERDRIVE', skill);
    return;
  }

  const p = (t - 0.95) / (totalSec - 0.95);
  const frozen = p >= 0.25;
  const shattered = p >= 0.62;
  const ex = 695;
  const ey = HD_GROUND_Y - 62;
  const rx = p < 0.48 ? 220 : lerp(220, 560, easeOutCubic(Math.min(1, (p - 0.48) / 0.16)));

  if (pet) {
    ctx.save();
    ctx.translate(105, HD_GROUND_Y - 26);
    ctx.scale(2.0, 2.0);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }

  // Enemy frozen solid in crystal ice, then violently shattered in pieces!
  if (!shattered) {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(2.4, 2.4);
    drawMonsterSprite(ctx, 0, 0, enemy, frozen ? 0 : t, {
      scale: enemy.isBoss ? 1.3 : 1.05,
      hurt: frozen,
    });
    ctx.restore();
    if (frozen) {
      pRect(ctx, ex - 64, ey - 82, 128, 144, 'rgba(56, 189, 248, 0.48)');
      pPoly(ctx, [[ex - 54, ey - 72], [ex + 32, ey - 92], [ex + 62, ey - 14], [ex - 60, ey + 55]], 'rgba(224, 242, 254, 0.35)', '#FFFFFF', 3);
    }
  } else {
    // Ice-cyan + crimson Fatality shatter burst!
    const sp = (p - 0.62) / 0.38;
    for (let k = 0; k < 44; k++) {
      const ang = -Math.PI * 0.1 - (Math.PI * 0.8 * ((k * 41) % 100)) / 100;
      const spd = 120 + ((k * 53) % 280);
      const fx = ex + Math.cos(ang) * spd * sp;
      const fy = ey + Math.sin(ang) * spd * sp + sp * sp * 170;
      const sz = k % 3 === 0 ? 14 : 9;
      ctx.globalAlpha = Math.max(0, 1 - sp * 0.85);
      pRect(ctx, fx, fy, sz, sz, k % 3 === 0 ? '#EF4444' : k % 2 === 0 ? '#7DD3FC' : '#FFFFFF');
    }
    ctx.globalAlpha = 1;
  }

  // Rider fires Ice Clone Beam -> Dashes in for Bare-Hand Ice Shatter Palm Strike!
  ctx.save();
  ctx.translate(rx, HD_GROUND_Y - 56);
  ctx.scale(2.45, 2.45);
  drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 1,
    bodyLean: p > 0.48 ? 0.42 : 0.12,
    headTilt: -0.05,
    backShoulder: -0.65,
    backElbow: 0.4,
    frontShoulder: 1.56,
    frontElbow: 0.05,
    backHip: -0.3,
    backKnee: -0.2,
    frontHip: 0.45,
    frontKnee: -0.25,
    t,
    scarfIntensity: 1.9,
    auraColor: '#38BDF8',
    hideEquipment: true,
    handGlow: '#BAE6FD',
  });
  ctx.restore();

  if (p > 0.12 && p < 0.36) {
    pRect(ctx, rx + 50, HD_GROUND_Y - 82, ex - rx - 40, 18, '#38BDF8');
    pRect(ctx, rx + 50, HD_GROUND_Y - 76, ex - rx - 40, 6, '#FFFFFF');
  }

  // Crimson "FINISH HIM!!" / "FATALITY!!" gothic stamp!
  ctx.fillStyle = shattered ? '#EF4444' : '#38BDF8';
  ctx.font = `bold ${shattered ? 34 : 26}px "Silkscreen", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(shattered ? 'F A T A L I T Y !!' : 'FINISH HIM!!', HD_CW * 0.5, 76);
}

// ===========================================================================
// 6. UNITED STATES OF SMASH 3D (MHA / All Might — Spiral Tornado Bare Fist!)
// ===========================================================================
function renderUnitedStatesSmash(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#020B24');
  sky.addColorStop(0.55, '#1E3A8A');
  sky.addColorStop(1, '#0F172A');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  draw3dFloorGrid(ctx, 360, HD_CW * 0.5, '#0F172A', '#FACC15', t * 0.5);

  if (t < 1.0) {
    const p = t / 1.0;
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#FACC15', '3D OVERDRIVE · PLUS ULTRA FIST', skill);
    return;
  }

  if (t < 2.2) {
    drawRiderFaceHighlight(ctx, skin, (t - 0.95) / 1.25, t, '#FACC15', 'PLUS ULTRA!!');
    return;
  }

  const p = (t - 2.2) / (totalSec - 2.2);
  const hitP = clamp01((p - 0.45) / 0.55);
  const ex = 690;
  const ey = HD_GROUND_Y - 58;

  if (pet) {
    ctx.save();
    ctx.translate(105, HD_GROUND_Y - 26);
    ctx.scale(2.0, 2.0);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(ex, ey + (hitP > 0 ? 18 : 0));
  ctx.scale(2.4, 2.4 * (hitP > 0 ? 0.65 : 1));
  drawMonsterSprite(ctx, 0, 0, enemy, t, {
    scale: enemy.isBoss ? 1.3 : 1.05,
    hurt: hitP > 0,
    silhouette: hitP > 0 && hitP < 0.25,
  });
  ctx.restore();

  // Spiraling Rider diving down straight onto Enemy with blinding Bare Fist!
  const rx = lerp(240, ex - 45, easeOutCubic(Math.min(1, p / 0.48)));
  const ry = p < 0.48
    ? lerp(80, ey - 32, easeInOutQuad(p / 0.48))
    : ey - 32;

  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(2.55, 2.55);
  drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 0,
    bodyLean: 0.58,
    headTilt: 0.1,
    backShoulder: -1.4,
    backElbow: 0.25,
    frontShoulder: 1.85,
    frontElbow: 0.05,
    backHip: -0.45,
    backKnee: 0.35,
    frontHip: 0.5,
    frontKnee: -0.25,
    t,
    scarfIntensity: 2.5,
    auraColor: '#FACC15',
    hideEquipment: true,
    handGlow: '#FFFFFF',
  });
  ctx.restore();

  // Giant 3D Funnel Cyclone Tornado rising off the ground smash!
  if (hitP > 0) {
    for (let ring = 0; ring < 9; ring++) {
      const f = ring / 9;
      const w = lerp(55, 260, f) * (0.6 + hitP * 0.6);
      const y = lerp(ey, 45, f);
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - hitP * 0.7) * 0.85);
      ctx.strokeStyle = ring % 2 === 0 ? '#FFFFFF' : '#FACC15';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(ex + Math.sin(t * 25 + ring) * 14, y, w, w * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawBoltHD(ctx, ex, ey, ex - 220, 60, Math.floor(t * 22), '#FACC15', 6, 30);
    drawBoltHD(ctx, ex, ey, ex + 220, 60, Math.floor(t * 22) + 3, '#38BDF8', 6, 30);
  }

  ctx.fillStyle = '#FEF08A';
  ctx.font = 'bold 24px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('UNITED STATES OF SMASH!!', HD_CW * 0.5, 68);
}

// ===========================================================================
// 7. UNLIMITED VOID 3D (Jujutsu Kaisen / Gojo — Cosmic 3D Hyper-Tunnel!)
// ===========================================================================
function renderUnlimitedVoid3d(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  pRect(ctx, -20, -20, HD_CW + 40, HD_CH + 40, '#02010A');

  if (t < 1.0) {
    const p = t / 1.0;
    draw3dFloorGrid(ctx, 360, HD_CW * 0.5, '#070316', '#38BDF8', t * 0.2);
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#7DD3FC', '3D DOMAIN · INFINITE VOID', skill);
    return;
  }

  if (t < 2.2) {
    drawRiderFaceHighlight(ctx, skin, (t - 0.95) / 1.25, t, '#7DD3FC', 'RYOIKI TENKAI!!');
    return;
  }

  // Full 3D Cosmic Hyper-Tunnel racing into Infinity!
  const p = (t - 2.2) / (totalSec - 2.2);
  const cx = HD_CW * 0.5;
  const cy = HD_CH * 0.5;

  for (let r = 0; r < 14; r++) {
    const f = ((t * 1.4 + r / 14) % 1);
    const rad = Math.pow(f, 1.8) * 520;
    ctx.save();
    ctx.globalAlpha = f * 0.8;
    ctx.strokeStyle = r % 3 === 0 ? '#FFFFFF' : r % 2 === 0 ? '#38BDF8' : '#A855F7';
    ctx.lineWidth = 2 + f * 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rad * 1.35, rad * 0.85, t * 0.35 + r * 0.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 3D Floating Starlight Data Spheres racing past the viewer
  for (let s = 0; s < 36; s++) {
    const z = ((36 - s) * 16 - (t * 280) % 576 + 576) % 576 - 120;
    const ang = s * 1.9;
    const rad = 140 + (s % 5) * 42;
    const proj = project3d(Math.cos(ang) * rad, Math.sin(ang) * rad, z, cx, cy, 380);
    if (proj.visible) {
      const sz = Math.max(2, 7 * proj.scale);
      pRect(ctx, proj.sx, proj.sy, sz, sz, s % 2 === 0 ? '#FFFFFF' : '#7DD3FC');
    }
  }

  // Enemy paralyzed floating dead-center in glowing cosmic ring!
  const shrink = p > 0.72 ? clamp01(1 - (p - 0.72) / 0.28) : 1;
  ctx.save();
  ctx.translate(cx + 150, cy + 10);
  ctx.scale(2.3 * shrink, 2.3 * shrink);
  drawMonsterSprite(ctx, 0, 0, enemy, 0, {
    scale: enemy.isBoss ? 1.25 : 1.0,
    hurt: p > 0.65,
    silhouette: p > 0.78,
  });
  ctx.restore();

  // Rider standing calm with crossed hand sign
  if (pet) {
    ctx.save();
    ctx.translate(145, cy + 68);
    ctx.scale(1.85, 1.85);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(275, cy + 36);
  ctx.scale(2.3, 2.3);
  drawRiderSprite(ctx, 0, 0, skin, weapon, t, { aura, shield, eyeSwordMode });
  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MURYOKUSHO · UNLIMITED VOID!!', HD_CW * 0.5, 68);
}

// ===========================================================================
// 8. FLYING RAIJIN LEVEL 2 (Naruto / Minato — 3D Kunai Teleport Blitz!)
// ===========================================================================
function renderThunderGodFlash(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#070914');
  sky.addColorStop(0.6, '#1E293B');
  sky.addColorStop(1, '#0F172A');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  draw3dFloorGrid(ctx, 355, HD_CW * 0.5, '#0B1120', '#FACC15', t * 0.5);

  if (t < 1.0) {
    const p = t / 1.0;
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#FACC15', '3D OVERDRIVE · YELLOW FLASH', skill);
    return;
  }

  const p = (t - 1.0) / (totalSec - 1.0);
  const ex = 695;
  const ey = HD_GROUND_Y - 62;

  if (pet) {
    ctx.save();
    ctx.translate(105, HD_GROUND_Y - 26);
    ctx.scale(2.0, 2.0);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }

  // Scattered 3D Kunai orbiting enemy in perspective!
  const kunaiSpots = [
    [ex - 260, ey - 120, 0.3],
    [ex + 130, ey - 140, 2.4],
    [ex - 160, ey + 20, -0.4],
    [ex, ey - 190, 1.57],
  ];
  for (const [kx, ky, ka] of kunaiSpots) {
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(ka);
    pPoly(ctx, [[-14, 0], [0, -7], [22, 0], [0, 7]], '#E2E8F0', '#FACC15', 2);
    ctx.restore();
  }

  const slammed = p > 0.62;
  ctx.save();
  ctx.translate(ex + (slammed ? Math.sin(t * 90) * 6 : 0), ey);
  ctx.scale(2.35, 2.35);
  drawMonsterSprite(ctx, 0, 0, enemy, t, {
    scale: enemy.isBoss ? 1.3 : 1.05,
    hurt: slammed,
    silhouette: slammed && p < 0.72,
  });
  ctx.restore();

  // Golden flash teleport zip lines across all 3D kunai nodes!
  const step = Math.min(3, Math.floor(p * 4.5));
  for (let i = 0; i < step; i++) {
    const a = kunaiSpots[i];
    const b = kunaiSpots[Math.min(3, i + 1)];
    drawBoltHD(ctx, a[0], a[1], b[0], b[1], i + Math.floor(t * 20), '#FACC15', 7, 14);
  }

  // Rider drops right from the overhead kunai slamming a Giant Azure 3D Rasengan down!
  const rx = slammed ? ex - 24 : kunaiSpots[step][0];
  const ry = slammed ? lerp(ey - 160, ey - 55, easeOutCubic(Math.min(1, (p - 0.62) / 0.14))) : kunaiSpots[step][1];
  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(2.35, 2.35);
  drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 0,
    bodyLean: 0.45,
    headTilt: 0.12,
    backShoulder: -0.9,
    backElbow: 0.35,
    frontShoulder: 1.85,
    frontElbow: 0.05,
    backHip: -0.35,
    backKnee: 0.25,
    frontHip: 0.4,
    frontKnee: -0.25,
    t,
    scarfIntensity: 2.6,
    auraColor: '#FACC15',
    hideEquipment: true,
    handGlow: '#38BDF8',
  });
  ctx.restore();

  // Spinning 3D Rasengan sphere slamming onto Enemy!
  const orbR = slammed ? lerp(32, 125, easeOutCubic((p - 0.62) / 0.38)) : 28;
  const g = ctx.createRadialGradient(ex, ey - 18, 4, ex, ey - 18, orbR);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.45, '#38BDF8');
  g.addColorStop(1, 'rgba(14,165,233,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(ex, ey - 18, orbR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#FEF08A';
  ctx.font = 'bold 24px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FLYING RAIJIN LEVEL 2!!', HD_CW * 0.5, 68);
}

// ===========================================================================
// 9. EXCALIBUR GOLDEN PILLAR 3D (Fate / Saber — Face Cut-In + Horizon Light!)
// ===========================================================================
function renderExcaliburCaliburn(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#040B1A');
  sky.addColorStop(0.55, '#1E3A5F');
  sky.addColorStop(1, '#091224');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  draw3dFloorGrid(ctx, 355, HD_CW * 0.5, '#071022', '#FACC15', t * 0.45);

  if (t < 1.0) {
    const p = t / 1.0;
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#FACC15', '3D NOBLE PHANTASM · SACRED SWORD', skill);
    return;
  }

  if (t < 2.2) {
    drawRiderFaceHighlight(ctx, skin, (t - 0.95) / 1.25, t, '#FACC15', 'EX... CALIBUR!!');
    return;
  }

  const p = (t - 2.2) / (totalSec - 2.2);
  const swingP = easeOutCubic(Math.min(1, p / 0.35));
  const beamOn = p >= 0.3;
  const rx = 185;
  const ry = HD_GROUND_Y - 54;

  if (pet) {
    ctx.save();
    ctx.translate(92, HD_GROUND_Y - 26);
    ctx.scale(2.0, 2.0);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(2.45, 2.45);
  const rig = drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 2,
    bodyLean: lerp(-0.15, 0.32, swingP),
    headTilt: -0.1,
    backShoulder: lerp(-2.3, 1.35, swingP),
    backElbow: 0.1,
    frontShoulder: lerp(-2.3, 1.45, swingP),
    frontElbow: 0.1,
    backHip: -0.3,
    backKnee: -0.2,
    frontHip: 0.42,
    frontKnee: -0.25,
    t,
    scarfIntensity: 2.3,
    auraColor: '#FACC15',
    hideEquipment: true,
    handGlow: '#FEF08A',
  });
  ctx.restore();

  // Golden Holy Sword
  const sx = rx + rig.rightHand.x * 2.45;
  const sy = ry + rig.rightHand.y * 2.45;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(lerp(-1.57, 0.05, swingP));
  pRect(ctx, 0, -6, 120, 12, '#FACC15');
  pRect(ctx, 2, -2, 118, 4, '#FFFFFF');
  ctx.restore();

  ctx.save();
  ctx.translate(755, HD_GROUND_Y - 62);
  ctx.scale(2.35, 2.35);
  drawMonsterSprite(ctx, 0, 0, enemy, t, {
    scale: enemy.isBoss ? 1.3 : 1.05,
    hurt: beamOn,
    silhouette: beamOn && p > 0.45,
  });
  ctx.restore();

  if (beamOn) {
    const bp = (p - 0.3) / 0.7;
    const len = lerp(60, 880, easeOutCubic(Math.min(1, bp * 2.8)));
    const bw = 98 + Math.sin(t * 72) * 14;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    pRect(ctx, sx + 40, sy - bw * 0.72, len, bw * 1.44, '#D97706');
    pRect(ctx, sx + 40, sy - bw * 0.48, len, bw * 0.96, '#FACC15');
    pRect(ctx, sx + 40, sy - bw * 0.22, len, bw * 0.44, '#FFFFFF');
    ctx.restore();
  }

  ctx.fillStyle = '#FEF08A';
  ctx.font = 'bold 28px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EXCALIBUR!!', HD_CW * 0.5, 68);
}

// ===========================================================================
// 10. MATRIX BULLET-TIME 360° BLITZ (Sci-Fi Movie — 3D Code Rain & Slow-Mo!)
// ===========================================================================
function renderMatrixBulletTime(
  ctx: CanvasRenderingContext2D,
  t: number,
  totalSec: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  shield: RiderShield | null,
  pet: RiderPet | null,
  aura: RiderAura,
  skill: RiderSkill,
  enemy: MonsterSpecies,
  eyeSwordMode: 0 | 1 | 2
) {
  pRect(ctx, -20, -20, HD_CW + 40, HD_CH + 40, '#010A05');

  // Glowing 3D Matrix Digital Code Rain!
  ctx.font = 'bold 14px monospace';
  for (let c = 0; c < 34; c++) {
    const x = (c * 29) % HD_CW;
    const yBase = ((t * 115 + c * 73) % (HD_CH + 140)) - 100;
    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = r === 5 ? '#DCFCE7' : '#22C55E';
      ctx.globalAlpha = (r + 1) / 7;
      ctx.fillText((c + r) % 2 === 0 ? '1' : '0', x, yBase + r * 18);
    }
  }
  ctx.globalAlpha = 1;

  if (t < 1.0) {
    const p = t / 1.0;
    draw3dFloorGrid(ctx, 360, HD_CW * 0.5, '#021208', '#22C55E', t * 0.25);
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleCard(ctx, p, '#22C55E', 'CINEMA 3D · BULLET TIME', skill);
    return;
  }

  // Sweeping 360° 3D Orbit Vanishing Point while Rider bends backwards dodging slow-mo bullets!
  const p = (t - 1.0) / (totalSec - 1.0);
  const orbitX = HD_CW * 0.5 + Math.sin(p * Math.PI * 2) * 280;
  draw3dFloorGrid(ctx, 355, orbitX, '#03170A', '#22C55E', t * 0.25);

  const dodgePhase = p < 0.52;
  const rx = dodgePhase ? 290 : lerp(290, 560, easeOutCubic((p - 0.52) / 0.25));
  const ry = HD_GROUND_Y - (dodgePhase ? 46 : 78);

  if (pet) {
    ctx.save();
    ctx.translate(105, HD_GROUND_Y - 26);
    ctx.scale(2.0, 2.0);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }

  // Slow-motion enemy blasts with rippling 3D shockwave trails dodging right past Rider!
  if (dodgePhase) {
    for (let b = 0; b < 5; b++) {
      const bx = lerp(740, 110, (p * 1.4 + b * 0.19) % 1);
      const by = 225 + (b % 3) * 26;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(bx + 18, by, 8, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      pRect(ctx, bx - 10, by - 3, 20, 6, '#F43F5E');
    }
  }

  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(2.45, 2.45);
  drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 2,
    bodyLean: dodgePhase ? -0.92 : 0.45, // Iconic deep Matrix backbend!
    headTilt: dodgePhase ? -0.35 : 0.05,
    backShoulder: -1.1,
    backElbow: 0.2,
    frontShoulder: dodgePhase ? 0.65 : 1.56,
    frontElbow: 0.15,
    backHip: -0.25,
    backKnee: 0.35,
    frontHip: 0.35,
    frontKnee: -0.2,
    t,
    scarfIntensity: 1.8,
    auraColor: '#22C55E',
    hideEquipment: true,
    handGlow: '#4ADE80',
  });
  ctx.restore();

  const hit = p >= 0.64;
  ctx.save();
  ctx.translate(740 + (hit ? (p - 0.64) * 55 : 0), HD_GROUND_Y - 62);
  ctx.scale(2.35, 2.35);
  drawMonsterSprite(ctx, 0, 0, enemy, t, {
    scale: enemy.isBoss ? 1.3 : 1.05,
    hurt: hit,
    silhouette: hit && p < 0.78,
  });
  ctx.restore();

  if (!dodgePhase) {
    // Counter-attack emerald sonic boom rings!
    const cp = (p - 0.52) / 0.48;
    for (let r = 0; r < 4; r++) {
      ctx.strokeStyle = r % 2 === 0 ? '#4ADE80' : '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(lerp(rx + 40, 740, (cp * 2 + r * 0.2) % 1), HD_GROUND_Y - 78, 14, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#4ADE80';
  ctx.font = 'bold 24px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(dodgePhase ? 'BULLET TIME · DODGE!!' : 'KINETIC COUNTER SHOCKWAVE!!', HD_CW * 0.5, 68);
}

export interface AnimeMovieRenderArgs {
  kind: AnimeMovieKind;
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

export function renderAnimeMovieOverdrive(args: AnimeMovieRenderArgs): void {
  const { kind, ctx, t, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode } = args;
  const totalSec = ANIME_MOVIE_DURATION_MS / 1000;
  ctx.imageSmoothingEnabled = false;

  ctx.save();
  // Subtle kinetic camera tremor on impact moments
  const shaking = t >= 3.2 && t < 5.9;
  if (shaking) {
    ctx.translate(snap(Math.sin(t * 84) * 5.5, 2), snap(Math.cos(t * 102) * 4, 2));
  }

  switch (kind) {
    case 'getsuga_tensho':
      renderGetsugaTensho(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'ishida_arrow':
      renderIshidaArrow(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'shinji_bankai':
      renderShinjiBankai(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'ora_barrage':
      renderOraBarrage(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'subzero_fatality':
      renderSubzeroFatality(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'united_states_smash':
      renderUnitedStatesSmash(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'unlimited_void_3d':
      renderUnlimitedVoid3d(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'thunder_god_flash':
      renderThunderGodFlash(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'excalibur_caliburn':
      renderExcaliburCaliburn(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
    case 'matrix_bullet_time':
      renderMatrixBulletTime(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
      break;
  }

  if (t > totalSec - 0.3) {
    ctx.fillStyle = `rgba(0,0,0,${(t - (totalSec - 0.3)) / 0.3})`;
    ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  }
  ctx.restore();

  const barH = Math.round(
    t < 0.2
      ? lerp(0, 38, easeOutCubic(t / 0.2))
      : t > totalSec - 0.24
      ? lerp(38, 0, (t - (totalSec - 0.24)) / 0.24)
      : 38
  );
  pRect(ctx, 0, 0, HD_CW, barH, '#000000');
  pRect(ctx, 0, HD_CH - barH, HD_CW, barH, '#000000');
  if (barH >= 28) {
    pRect(ctx, 0, barH, HD_CW, 3, skill.secondaryColor || '#FFFFFF');
    pRect(ctx, 0, HD_CH - barH - 3, HD_CW, 3, skill.secondaryColor || '#FFFFFF');
  }
}
