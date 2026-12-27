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

export const CINEMATIC_3D_DURATION_MS = 8500;

export type Cinematic3dKind = 'planetary_devastation' | 'final_flash_3d' | 'starburst_gate';

export function isCinematic3dKind(kind: UltimateKind): kind is Cinematic3dKind {
  return (
    kind === 'planetary_devastation' ||
    kind === 'final_flash_3d' ||
    kind === 'starburst_gate'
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

// 3D perspective projection helper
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

// Crisp 3D faceted pixel boulder drawn at projected (sx, sy, size)
function draw3dBoulder(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  r: number,
  rot: number,
  shadeFactor: number,
  glowCrack = false
) {
  if (r < 2) return;
  const pts: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const a = rot + (Math.PI * 2 * i) / 6;
    const rad = r * (i % 2 === 0 ? 1.0 : 0.78);
    pts.push([sx + Math.cos(a) * rad, sy + Math.sin(a) * rad]);
  }
  const baseCol =
    shadeFactor > 0.65 ? '#57534E' : shadeFactor > 0.35 ? '#44403C' : '#292524';
  const hiCol = shadeFactor > 0.5 ? '#A8A29E' : '#78716C';

  pPoly(ctx, pts, baseCol, '#09090B', Math.max(1.5, r * 0.12));
  // Top-left sunlit 3D facet
  pPoly(
    ctx,
    [
      [sx, sy],
      pts[0],
      pts[5],
      pts[4],
    ],
    hiCol
  );
  if (glowCrack) {
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = Math.max(1.5, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(sx - r * 0.35, sy - r * 0.15);
    ctx.lineTo(sx + r * 0.1, sy + r * 0.15);
    ctx.lineTo(sx + r * 0.4, sy - r * 0.2);
    ctx.stroke();
  }
}

// Crisp HD jagged lightning bolt
function drawBoltHD(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  outerCol: string,
  width = 5,
  spread = 26,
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
  ctx.lineWidth = Math.max(1.5, width * 0.38);
  ctx.stroke();
  ctx.restore();
}

// Perspective 3D grid floor receding to horizon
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
  ctx.globalAlpha = 0.45;
  // Radiating longitude lines from vanishing point
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 18, horizonY);
    ctx.lineTo(vanishX + i * 165, HD_CH + 10);
    ctx.stroke();
  }
  // Horizontal perspective latitude lines accelerating toward viewer
  for (let row = 0; row < 9; row++) {
    const f = ((row / 9 + scrollZ) % 1);
    const y = horizonY + Math.pow(f, 2.1) * (HD_CH - horizonY);
    ctx.globalAlpha = 0.18 + f * 0.42;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.lineTo(HD_CW + 20, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTitleBannerHD(
  ctx: CanvasRenderingContext2D,
  p: number,
  accent: string,
  subtitle: string,
  skill: RiderSkill
) {
  const barX = Math.round(lerp(-460, 44, easeOutCubic(Math.min(1, p * 2.2))));
  pRect(ctx, barX, HD_CH - 154, 610, 86, 'rgba(9,7,18,0.88)');
  pRect(ctx, barX, HD_CH - 154, 14, 86, accent);
  pRect(ctx, barX, HD_CH - 70, 610, 4, '#FFFFFF');
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px "Silkscreen", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(subtitle, barX + 30, HD_CH - 114);
  ctx.fillStyle = accent;
  ctx.font = 'bold 22px "Noto Sans JP", sans-serif';
  ctx.fillText(`${skill.kanji} ${skill.name.toUpperCase()}`, barX + 30, HD_CH - 82);
}

// ===========================================================================
// 1. PLANETARY DEVASTATION (Naruto / Chibaku Tensei — 3D Orbiting Sphere)
// ===========================================================================
function renderPlanetaryDevastation(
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
  // Deep crimson-purple storm gradient
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#0B0212');
  sky.addColorStop(0.55, '#33082C');
  sky.addColorStop(1, '#120416');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);

  const horizonY = t < 2.8 ? 335 : lerp(335, 390, clamp01((t - 2.8) / 3.0));
  draw3dFloorGrid(ctx, horizonY, HD_CW * 0.52, '#140812', '#9333EA', t * 0.15);

  if (t < 1.2) {
    const p = t / 1.2;
    const cx = HD_CW * 0.48;
    const cy = HD_CH * 0.52;
    for (let r = 0; r < 3; r++) {
      const w = (t * 1.8 + r * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - w) * 0.85;
      ctx.strokeStyle = r % 2 === 0 ? '#A855F7' : '#F43F5E';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 25, 65 + w * 240, 28 + w * 110, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(cx, cy + 75);
    const sc = lerp(4.8, 5.8, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleBannerHD(ctx, p, '#E879F9', '3D OVERDRIVE · GRAVITY SEAL', skill);
    return;
  }

  // Gravity Core coordinates
  const coreX = HD_CW * 0.58;
  const coreY =
    t < 2.8
      ? lerp(320, 195, easeOutCubic((t - 1.2) / 1.6))
      : t < 6.1
      ? 195 + Math.sin(t * 2.5) * 6
      : lerp(195, HD_GROUND_Y - 58, easeInOutQuad((t - 6.1) / 1.3));

  // Act 2 (1.2 – 2.8s): Rider thrusts palms to release the black singularity orb
  if (t < 2.8) {
    const p = (t - 1.2) / 1.6;
    if (pet) {
      ctx.save();
      ctx.translate(96, HD_GROUND_Y - 26);
      ctx.scale(2.0, 2.0);
      drawPetSprite(ctx, 0, 0, pet, t, 1);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(195, HD_GROUND_Y - 52);
    ctx.scale(2.4, 2.4);
    drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 1,
      bodyLean: -0.15,
      headTilt: -0.25,
      backShoulder: -2.2,
      backElbow: 0.2,
      frontShoulder: -2.0,
      frontElbow: 0.2,
      backHip: -0.25,
      backKnee: -0.2,
      frontHip: 0.35,
      frontKnee: -0.2,
      t,
      scarfIntensity: 2.0,
      auraColor: '#A855F7',
      hideEquipment: true,
      handGlow: '#18181B',
    });
    ctx.restore();

    // Enemy pulled slightly off ground as gravity reverses!
    ctx.save();
    ctx.translate(770, HD_GROUND_Y - 56 - p * 46);
    ctx.scale(2.2, 2.2);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, {
      scale: enemy.isBoss ? 1.25 : 1.0,
    });
    ctx.restore();

    // Rising black gravity orb + light-bending magenta rim
    const orbR = lerp(12, 34, easeOutCubic(p));
    ctx.save();
    ctx.strokeStyle = '#E879F9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(coreX, coreY, orbR + 12 + Math.sin(t * 18) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#030108';
    ctx.beginPath();
    ctx.arc(coreX, coreY, orbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CHIBAKU TENSEI — SINGULARITY CORE!', HD_CW * 0.5, 68);
  }
  // Act 3 & 4 (2.8 – 8.5s): Full 3D Orbiting Boulder Planetoid & Cataclysm Crush!
  else {
    const pCrush = clamp01((t - 2.8) / 3.3);
    const pImpact = clamp01((t - 6.1) / (totalSec - 6.1));
    const sphereRad = lerp(42, 148, easeOutCubic(pCrush));

    // Build 3D rock chunks & sort back-to-front by Z depth!
    interface Rock3D {
      sx: number;
      sy: number;
      z: number;
      r: number;
      rot: number;
      shade: number;
      crack: boolean;
    }
    const rocks: Rock3D[] = [];
    const totalRocks = 58;
    for (let i = 0; i < totalRocks; i++) {
      const seed = i * 47.3;
      const lat = ((seed * 1.7) % Math.PI) - Math.PI * 0.5;
      const lon = seed * 2.3 + t * (1.2 + (i % 3) * 0.45);
      // Outer spiraling stones pull inward into the 3D sphere shell!
      const pullIn = clamp01(pCrush * 1.35 - (i % 7) * 0.08);
      const orbitDist = lerp(360 + (i % 5) * 45, sphereRad * (0.85 + (i % 4) * 0.08), easeOutCubic(pullIn));
      const rx = Math.cos(lat) * Math.cos(lon) * orbitDist;
      const ry = Math.sin(lat) * orbitDist;
      const rz = Math.cos(lat) * Math.sin(lon) * orbitDist;
      const proj = project3d(rx, ry, rz, coreX, coreY, 520);
      if (!proj.visible) continue;
      rocks.push({
        sx: proj.sx,
        sy: proj.sy,
        z: rz,
        r: (16 + (i % 4) * 7) * proj.scale,
        rot: seed + t * 2,
        shade: clamp01(0.55 - rz / (orbitDist * 1.8)),
        crack: t > 5.4 && i % 4 === 0,
      });
    }
    rocks.sort((a, b) => b.z - a.z); // Painter's algorithm back-to-front!

    // Draw back hemisphere rocks (behind the core & trapped enemy)
    for (const rk of rocks) {
      if (rk.z > 0) draw3dBoulder(ctx, rk.sx, rk.sy, rk.r, rk.rot, rk.shade, rk.crack);
    }

    // Trapped enemy being crushed inside the 3D sphere!
    if (pImpact < 0.35) {
      ctx.save();
      ctx.translate(coreX + Math.sin(t * 60) * 4, coreY + Math.cos(t * 70) * 4);
      const eScale = lerp(2.1, 1.35, pCrush);
      ctx.scale(eScale, eScale);
      drawMonsterSprite(ctx, 0, 0, enemy, t, {
        scale: enemy.isBoss ? 1.2 : 0.95,
        hurt: pCrush > 0.45,
        silhouette: pCrush > 0.72,
      });
      ctx.restore();
    }

    // Inner dark gravity core
    ctx.fillStyle = '#07020F';
    ctx.beginPath();
    ctx.arc(coreX, coreY, Math.max(22, sphereRad * 0.68), 0, Math.PI * 2);
    ctx.fill();

    // Draw front hemisphere boulders wrapping over enemy!
    for (const rk of rocks) {
      if (rk.z <= 0) draw3dBoulder(ctx, rk.sx, rk.sy, rk.r, rk.rot, rk.shade, rk.crack);
    }

    // Detonation shockwave dome & shattered 3D fragments when planetoid slams down!
    if (pImpact > 0.35) {
      const bp = clamp01((pImpact - 0.35) / 0.65);
      const rBoom = 40 + bp * 360;
      const g = ctx.createRadialGradient(coreX, coreY, 12, coreX, coreY, rBoom);
      g.addColorStop(0, `rgba(255,255,255,${1 - bp * 0.4})`);
      g.addColorStop(0.38, `rgba(249,115,22,${0.92 - bp * 0.5})`);
      g.addColorStop(0.75, `rgba(147,51,234,${0.7 - bp * 0.6})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(coreX, coreY, rBoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawBoltHD(ctx, coreX, coreY, coreX - 240, coreY - 190, Math.floor(t * 24), '#F97316', 6, 30);
      drawBoltHD(ctx, coreX, coreY, coreX + 240, coreY - 170, Math.floor(t * 24) + 3, '#E879F9', 6, 30);
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      t < 6.1 ? 'PLANETARY GRAVITY CRUSH!!' : 'DEVASTATION METEOR IMPACT!!',
      HD_CW * 0.5,
      68
    );
  }
}

// ===========================================================================
// 2. CELESTIAL FINAL FLASH (Dragon Ball — 3D Orbit Camera & Space Beam)
// ===========================================================================
function renderFinalFlash3d(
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
  if (t < 1.2) {
    const p = t / 1.2;
    const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
    sky.addColorStop(0, '#090701');
    sky.addColorStop(0.6, '#362603');
    sky.addColorStop(1, '#120D02');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
    draw3dFloorGrid(ctx, 360, HD_CW * 0.5, '#1C1404', '#FACC15', t * 0.3);

    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.7, 5.9, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();

    drawBoltHD(ctx, 460, 260, 180, 90, Math.floor(t * 20), '#FACC15', 5, 24);
    drawBoltHD(ctx, 460, 260, 740, 110, Math.floor(t * 20) + 4, '#38BDF8', 5, 24);
    drawTitleBannerHD(ctx, p, '#FACC15', '3D OVERDRIVE · CELESTIAL', skill);
    return;
  }

  // Act 2 (1.2 – 3.7s): 3D Camera Sweeping Orbit Around Rider Charging Twin Golden Spheres!
  if (t < 3.7) {
    const p = (t - 1.2) / 2.5;
    const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
    sky.addColorStop(0, '#070501');
    sky.addColorStop(0.58, '#422B04');
    sky.addColorStop(1, '#170E02');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);

    // Vanishing point orbits smoothly left -> right creating a genuine 3D camera pan!
    const orbitAngle = lerp(-0.9, 0.9, easeInOutQuad(p));
    const vanishX = HD_CW * 0.5 + Math.sin(orbitAngle) * 260;
    draw3dFloorGrid(ctx, 352, vanishX, '#171003', '#EAB308', t * 0.6);

    // Orbiting 3D levitating debris stones around plateau
    for (let i = 0; i < 20; i++) {
      const a = orbitAngle * 1.8 + (Math.PI * 2 * i) / 20 + t * 2.2;
      const dist = 210 + (i % 4) * 55;
      const proj = project3d(
        Math.cos(a) * dist,
        65 - ((t * 45 + i * 28) % 160),
        Math.sin(a) * dist,
        HD_CW * 0.5,
        290,
        460
      );
      if (proj.visible) {
        draw3dBoulder(ctx, proj.sx, proj.sy, 11 * proj.scale, i + t * 3, 0.6, false);
      }
    }

    // Rider floating dead-center spreading both arms wide!
    const rx = HD_CW * 0.5 + Math.sin(t * 20) * 2;
    const ry = 278 + Math.sin(t * 6) * 5;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.scale(2.85, 2.85);
    const rig = drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 0,
      bodyLean: -0.08,
      headTilt: -0.15,
      backShoulder: -1.45,
      backElbow: 0.15,
      frontShoulder: 1.45,
      frontElbow: -0.15,
      backHip: -0.15,
      backKnee: 0.25,
      frontHip: 0.18,
      frontKnee: 0.2,
      t,
      scarfIntensity: 2.2,
      auraColor: '#FACC15',
      hideEquipment: true,
      handGlow: '#FEF08A',
    });
    ctx.restore();

    // Twin golden plasma charging orbs in both spread palms!
    const lhX = rx + rig.leftHand.x * 2.85;
    const lhY = ry + rig.leftHand.y * 2.85;
    const rhX = rx + rig.rightHand.x * 2.85;
    const rhY = ry + rig.rightHand.y * 2.85;
    for (const [ox, oy] of [
      [lhX, lhY],
      [rhX, rhY],
    ]) {
      const rOrb = lerp(12, 42, p) + Math.sin(t * 48) * 4;
      const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, rOrb * 1.9);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.4, '#FACC15');
      g.addColorStop(1, 'rgba(234,179,8,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, rOrb * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawBoltHD(ctx, lhX, lhY, rhX, rhY, Math.floor(t * 24), '#FACC15', 5, 22);
    drawBoltHD(ctx, rx, ry - 90, rx - 210, 40, Math.floor(t * 24) + 3, '#FEF08A', 4, 24);
    drawBoltHD(ctx, rx, ry - 90, rx + 210, 40, Math.floor(t * 24) + 7, '#38BDF8', 4, 24);

    ctx.fillStyle = '#FEF08A';
    ctx.font = 'bold 24px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('F I N A L . . .', HD_CW * 0.5, 68);
  }
  // Act 3 (3.7 – 5.5s): Hands Slam Together -> Blinding Beam Eruption!
  else if (t < 5.5) {
    const p = (t - 3.7) / 1.8;
    pRect(ctx, -20, -20, HD_CW + 40, HD_CH + 40, '#120C02');
    draw3dFloorGrid(ctx, 370, 220, '#1C1303', '#FACC15', t * 1.6);

    if (pet) {
      ctx.save();
      ctx.translate(92, HD_GROUND_Y - 26);
      ctx.scale(2.0, 2.0);
      drawPetSprite(ctx, 0, 0, pet, t, 1);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(182, HD_GROUND_Y - 56);
    ctx.scale(2.55, 2.55);
    const rig = drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 2,
      bodyLean: 0.25,
      headTilt: -0.05,
      backShoulder: 1.48,
      backElbow: 0.05,
      frontShoulder: 1.54,
      frontElbow: 0.05,
      backHip: -0.35,
      backKnee: -0.25,
      frontHip: 0.45,
      frontKnee: -0.22,
      t,
      scarfIntensity: 2.3,
      auraColor: '#FACC15',
      hideEquipment: true,
      handGlow: '#FFFFFF',
    });
    ctx.restore();

    const beamX = 182 + rig.rightHand.x * 2.55;
    const beamY = HD_GROUND_Y - 56 + rig.rightHand.y * 2.55;
    const beamLen = lerp(40, HD_CW + 80, easeOutCubic(Math.min(1, p * 3.5)));

    // Enemy engulfed on right!
    ctx.save();
    ctx.translate(780, HD_GROUND_Y - 62);
    ctx.scale(2.35, 2.35);
    drawMonsterSprite(ctx, 0, 0, enemy, t, {
      scale: enemy.isBoss ? 1.3 : 1.05,
      hurt: true,
      silhouette: p > 0.35,
    });
    ctx.restore();

    // Giant golden plasma beam + 3D speed rings
    const bw = 96 + Math.sin(t * 75) * 14;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    pRect(ctx, beamX, beamY - bw * 0.72, beamLen, bw * 1.44, '#D97706');
    pRect(ctx, beamX, beamY - bw * 0.48, beamLen, bw * 0.96, '#FACC15');
    pRect(ctx, beamX, beamY - bw * 0.22, beamLen, bw * 0.44, '#FFFFFF');
    ctx.restore();

    for (let r = 0; r < 5; r++) {
      const f = (t * 3.2 + r * 0.2) % 1;
      ctx.save();
      ctx.strokeStyle = r % 2 === 0 ? '#FFFFFF' : '#FEF08A';
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.85 * (1 - f * 0.4);
      ctx.beginPath();
      ctx.ellipse(beamX + f * 720, beamY, 18, bw * 0.82, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FINAL FLASH!!', HD_CW * 0.5, 70);
  }
  // Act 4 (5.5 – 8.5s): 3D OUTER SPACE CUT-OUT — Planet-Curving Beam!
  else {
    const p = (t - 5.5) / (totalSec - 5.5);
    // Deep starry outer space
    pRect(ctx, -20, -20, HD_CW + 40, HD_CH + 40, '#02040D');
    for (let s = 0; s < 55; s++) {
      const sx = ((s * 173 + 29) % HD_CW);
      const sy = ((s * 97 + 17) % HD_CH);
      pRect(ctx, sx, sy, s % 5 === 0 ? 4 : 2, s % 5 === 0 ? 4 : 2, s % 3 === 0 ? '#FEF08A' : '#E0F2FE');
    }

    // Curved 3D Earth Planet in lower-left corner!
    const px = 140;
    const py = 590;
    const pRad = 390;
    const earthG = ctx.createRadialGradient(px - 60, py - 140, 40, px, py, pRad);
    earthG.addColorStop(0, '#38BDF8');
    earthG.addColorStop(0.55, '#0369A1');
    earthG.addColorStop(0.92, '#082F49');
    earthG.addColorStop(1, '#7DD3FC');
    ctx.fillStyle = earthG;
    ctx.beginPath();
    ctx.arc(px, py, pRad, 0, Math.PI * 2);
    ctx.fill();
    // Continents & atmospheric cloud arcs
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.ellipse(210, 380, 90, 44, -0.3, 0, Math.PI * 2);
    ctx.ellipse(90, 450, 75, 38, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(px, py, pRad - 18, -1.2, -0.1);
    ctx.stroke();

    // Giant golden space beam shooting cleanly off Earth's horizon straight across deep space!
    const bx1 = 290;
    const by1 = 292;
    const bx2 = lerp(bx1, 980, easeOutCubic(Math.min(1, p * 2.4)));
    const by2 = lerp(by1, 95, easeOutCubic(Math.min(1, p * 2.4)));
    const spaceW = p < 0.72 ? 56 + Math.sin(t * 70) * 8 : lerp(56, 8, (p - 0.72) / 0.28);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = spaceW * 1.75;
    ctx.beginPath();
    ctx.moveTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = spaceW;
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = spaceW * 0.45;
    ctx.stroke();
    ctx.restore();

    // Enemy engulfed & vaporized in space nova flash at upper-right!
    const novaR = 32 + p * 185;
    const novaG = ctx.createRadialGradient(805, 145, 6, 805, 145, novaR);
    novaG.addColorStop(0, `rgba(255,255,255,${Math.max(0, 1 - p * 0.45)})`);
    novaG.addColorStop(0.42, `rgba(250,204,21,${Math.max(0, 0.9 - p * 0.5)})`);
    novaG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = novaG;
    ctx.beginPath();
    ctx.arc(805, 145, novaR, 0, Math.PI * 2);
    ctx.fill();

    if (p < 0.45) {
      ctx.save();
      ctx.translate(805, 145);
      ctx.scale(2.1, 2.1);
      drawMonsterSprite(ctx, 0, 0, enemy, t, { hurt: true, silhouette: true });
      ctx.restore();
    }

    ctx.fillStyle = '#FEF08A';
    ctx.font = 'bold 24px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PLANET-BREAKER SUPERNOVA!!', HD_CW * 0.5, 68);
  }
}

// ===========================================================================
// 3. DIMENSION BLADE GATE (SAO Starburst Stream + Fate UBW 3D Sword Horizon)
// ===========================================================================
function drawLuminousSword(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  bladeCol: string
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  // Hilt & crossguard
  pRect(ctx, -6, 0, 12, 4, '#FACC15');
  pRect(ctx, -2, 4, 4, 10, '#18181B');
  // Glowing dual-edge crystal blade
  pPoly(
    ctx,
    [[-3, 0], [-4, -length * 0.8], [0, -length], [4, -length * 0.8], [3, 0]],
    bladeCol,
    '#09090B',
    1.5
  );
  pRect(ctx, -1, -length * 0.82, 2, length * 0.78, '#FFFFFF');
  ctx.restore();
}

function renderStarburstGate(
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
  // Dusk crimson-indigo sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#090314');
  sky.addColorStop(0.55, '#2E0B38');
  sky.addColorStop(1, '#1A071E');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);

  if (t < 1.2) {
    const p = t / 1.2;
    draw3dFloorGrid(ctx, 345, HD_CW * 0.5, '#130519', '#F43F5E', t * 0.25);
    ctx.save();
    ctx.translate(HD_CW * 0.48, HD_CH * 0.52 + 75);
    const sc = lerp(4.8, 5.9, easeOutCubic(p));
    ctx.scale(sc, sc);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();
    drawTitleBannerHD(ctx, p, '#38BDF8', '3D OVERDRIVE · BLADE REALM', skill);
    return;
  }

  // Spinning colossal 3D Gear / Magic Crest behind the Battlefield!
  const gearCx = HD_CW * 0.5;
  const gearCy = 225;
  ctx.save();
  ctx.translate(gearCx, gearCy);
  ctx.rotate(t * 0.45);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 148, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    pRect(ctx, Math.cos(a) * 144 - 7, Math.sin(a) * 144 - 7, 14, 14, 'rgba(251, 191, 36, 0.45)');
  }
  ctx.restore();

  draw3dFloorGrid(ctx, 338, HD_CW * 0.5, '#16071F', '#F43F5E', t * 0.55);

  // 3D Vanishing-Point Hill of Swords planted across depth z = 20..520!
  for (let s = 32; s >= 0; s--) {
    const side = s % 2 === 0 ? -1 : 1;
    const x3 = side * (95 + ((s * 67) % 340));
    const z3 = 40 + (s * 17);
    const proj = project3d(x3, 145, z3, HD_CW * 0.5, 305, 380);
    if (proj.visible) {
      drawLuminousSword(
        ctx,
        proj.sx,
        proj.sy,
        side * 0.14 + Math.sin(s) * 0.08,
        58 * proj.scale,
        s % 3 === 0 ? '#38BDF8' : '#FB7185'
      );
    }
  }

  // Act 2 (1.2 – 3.4s): Reality Unlocks — Floating 3D Gate Blades + Dual Sword Draw!
  if (t < 3.4) {
    const p = (t - 1.2) / 2.2;
    if (pet) {
      ctx.save();
      ctx.translate(115, HD_GROUND_Y - 26);
      ctx.scale(2.0, 2.0);
      drawPetSprite(ctx, 0, 0, pet, t, 1);
      ctx.restore();
    }

    // Rider standing ready drawing Twin Cyan & Rose Blades!
    const rx = 265;
    const ry = HD_GROUND_Y - 56;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.scale(2.45, 2.45);
    const rig = drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 1,
      bodyLean: 0.18,
      headTilt: -0.08,
      backShoulder: -0.95,
      backElbow: 0.35,
      frontShoulder: 1.05,
      frontElbow: 0.35,
      backHip: -0.3,
      backKnee: -0.2,
      frontHip: 0.4,
      frontKnee: -0.22,
      t,
      scarfIntensity: 2.0,
      auraColor: '#38BDF8',
      hideEquipment: true,
      handGlow: '#FFFFFF',
    });
    ctx.restore();

    drawLuminousSword(ctx, rx + rig.leftHand.x * 2.45, ry + rig.leftHand.y * 2.45, -2.2, 68, '#F43F5E');
    drawLuminousSword(ctx, rx + rig.rightHand.x * 2.45, ry + rig.rightHand.y * 2.45, 0.85, 72, '#38BDF8');

    // Orbiting 3D Gate Swords floating mid-air behind Rider!
    const gateCount = Math.floor(lerp(2, 14, easeOutCubic(p)));
    for (let g = 0; g < gateCount; g++) {
      const ga = -Math.PI * 0.85 + (Math.PI * 0.7 * g) / 13;
      const gx = rx + Math.cos(ga) * 145;
      const gy = ry - 30 + Math.sin(ga) * 120;
      pRect(ctx, gx - 12, gy - 12, 24, 24, 'rgba(250, 204, 21, 0.5)');
      drawLuminousSword(ctx, gx, gy, 1.35 + Math.sin(t * 4 + g) * 0.05, 64, g % 2 === 0 ? '#38BDF8' : '#F43F5E');
    }

    ctx.save();
    ctx.translate(770, HD_GROUND_Y - 58);
    ctx.scale(2.3, 2.3);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, { scale: enemy.isBoss ? 1.3 : 1.05 });
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GATE OF BLADES · DUAL WIELD!', HD_CW * 0.5, 68);
  }
  // Act 3 (3.4 – 6.6s): 16-Hit 3D Dual-Blade Blitz & Flying Sword Barrage!
  else if (t < 6.6) {
    const p = (t - 3.4) / 3.2;
    const targetX = 720;
    const targetY = HD_GROUND_Y - 72;

    // Enemy battered continuously inside center-right slash vortex!
    ctx.save();
    ctx.translate(targetX + Math.sin(t * 88) * 7, targetY + Math.cos(t * 72) * 5);
    ctx.scale(2.45, 2.45);
    drawMonsterSprite(ctx, 0, 0, enemy, t, {
      scale: enemy.isBoss ? 1.3 : 1.05,
      hurt: true,
    });
    ctx.restore();

    // Flying 3D Gate Swords shooting diagonally into enemy!
    for (let s = 0; s < 10; s++) {
      const sp = (t * 2.4 + s * 0.1) % 1;
      const sx = lerp(140 + (s % 4) * 90, targetX, sp);
      const sy = lerp(70 + (s % 3) * 70, targetY, sp);
      drawLuminousSword(ctx, sx, sy, Math.atan2(targetY - sy, targetX - sx) + Math.PI * 0.5, 62, s % 2 === 0 ? '#38BDF8' : '#FB7185');
    }

    // Rider zipping around enemy in rapid 3D slash angles!
    const jumpIdx = Math.floor(p * 12);
    const rx = targetX + Math.cos(jumpIdx * 2.1) * 140;
    const ry = targetY + Math.sin(jumpIdx * 1.7) * 80;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.scale(2.35, 2.35);
    drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 0,
      bodyLean: 0.42,
      headTilt: -0.1,
      backShoulder: -1.6 + Math.sin(t * 36) * 0.9,
      backElbow: 0.2,
      frontShoulder: 1.5 - Math.cos(t * 36) * 0.9,
      frontElbow: 0.15,
      backHip: -0.4,
      backKnee: 0.4,
      frontHip: 0.45,
      frontKnee: -0.35,
      t,
      scarfIntensity: 2.5,
      auraColor: jumpIdx % 2 === 0 ? '#38BDF8' : '#F43F5E',
      hideEquipment: true,
      handGlow: '#FFFFFF',
    });
    ctx.restore();

    // Crisscross blazing cyan & rose-magenta 3D geometric slash arcs!
    for (let c = 0; c < 6; c++) {
      const a = c * 0.54 + Math.floor(t * 14) * 0.7;
      ctx.save();
      ctx.translate(targetX, targetY);
      ctx.rotate(a);
      ctx.globalCompositeOperation = 'lighter';
      pRect(ctx, -220, -4, 440, 8, c % 2 === 0 ? '#38BDF8' : '#F43F5E');
      pRect(ctx, -230, -1, 460, 3, '#FFFFFF');
      ctx.restore();
    }

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 24px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`STARBURST STREAM · ${Math.min(16, Math.floor(p * 16) + 1)} HIT!!`, HD_CW * 0.5, 68);
  }
  // Act 4 (6.6 – 8.5s): Final Dimensional X-Cleave Shattering Enemy!
  else {
    const p = (t - 6.6) / (totalSec - 6.6);
    const ex = 680;
    const ey = HD_GROUND_Y - 68;

    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(2.35, 2.35);
    drawChoppedMonster(
      ctx,
      0,
      0,
      enemy,
      t,
      { scale: enemy.isBoss ? 1.3 : 1.05, hurt: true },
      7,
      Math.min(1, p * 1.1),
      '#38BDF8'
    );
    ctx.restore();

    // Rider landing heroically in foreground!
    ctx.save();
    ctx.translate(220, HD_GROUND_Y - 56);
    ctx.scale(2.55, 2.55);
    drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 2,
      bodyLean: -0.05,
      headTilt: 0.05,
      backShoulder: -1.1,
      backElbow: 0.2,
      frontShoulder: 1.25,
      frontElbow: 0.15,
      backHip: -0.3,
      backKnee: 0.2,
      frontHip: 0.35,
      frontKnee: -0.25,
      t,
      scarfIntensity: 1.9,
      auraColor: '#38BDF8',
      hideEquipment: true,
      handGlow: '#38BDF8',
    });
    ctx.restore();

    // Giant blazing dimensional X-slash beams across the frame!
    const alpha = clamp01(1 - p * 0.75);
    for (const ang of [-0.46, 0.46]) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = 'lighter';
      pRect(ctx, -460, -14, 920, 28, ang < 0 ? '#38BDF8' : '#F43F5E');
      pRect(ctx, -480, -4, 960, 8, '#FFFFFF');
      ctx.restore();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DIMENSION SHATTER X-FINISH!!', HD_CW * 0.5, 68);
  }
}

export interface Cinematic3dRenderArgs {
  kind: Cinematic3dKind;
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

export function renderCinematic3dOverdrive(args: Cinematic3dRenderArgs): void {
  const { kind, ctx, t, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode } = args;
  const totalSec = CINEMATIC_3D_DURATION_MS / 1000;
  ctx.imageSmoothingEnabled = false;

  // Dynamic camera shake during climactic bursts
  let shakePow = 0;
  if (kind === 'planetary_devastation' && t >= 5.6) shakePow = 9.5;
  else if (kind === 'final_flash_3d' && t >= 3.7 && t < 7.6) shakePow = 9.0;
  else if (kind === 'starburst_gate' && t >= 3.4 && t < 7.4) shakePow = 7.5;

  ctx.save();
  if (shakePow > 0) {
    ctx.translate(
      snap(Math.sin(t * 92) * shakePow, 2),
      snap(Math.cos(t * 114) * shakePow * 0.7, 2)
    );
  }

  if (kind === 'planetary_devastation') {
    renderPlanetaryDevastation(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
  } else if (kind === 'final_flash_3d') {
    renderFinalFlash3d(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
  } else {
    renderStarburstGate(ctx, t, totalSec, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode);
  }

  // Smooth fade-out at end
  if (t > totalSec - 0.35) {
    ctx.fillStyle = `rgba(0,0,0,${(t - (totalSec - 0.35)) / 0.35})`;
    ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
  }
  ctx.restore();

  // Crisp HD cinema letterbox bars
  const barH = Math.round(
    t < 0.22
      ? lerp(0, 38, easeOutCubic(t / 0.22))
      : t > totalSec - 0.25
      ? lerp(38, 0, (t - (totalSec - 0.25)) / 0.25)
      : 38
  );
  pRect(ctx, 0, 0, HD_CW, barH, '#000000');
  pRect(ctx, 0, HD_CH - barH, HD_CW, barH, '#000000');
  if (barH >= 28) {
    const borderCol =
      kind === 'planetary_devastation'
        ? '#A855F7'
        : kind === 'final_flash_3d'
        ? '#FACC15'
        : '#38BDF8';
    pRect(ctx, 0, barH, HD_CW, 3, borderCol);
    pRect(ctx, 0, HD_CH - barH - 3, HD_CW, 3, borderCol);
  }
}
