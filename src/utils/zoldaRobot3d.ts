import type {
  MonsterSpecies,
  RiderAura,
  RiderPet,
  RiderShield,
  RiderSkill,
  RiderSkin,
  RiderWeapon,
} from '../data/riderRpgData';
import { HD_CH, HD_CW, HD_GROUND_Y } from './portalDragonRenderer';
import { drawRiggedRider } from './riderRig';
import { drawMonsterSprite, drawPetSprite } from './riderSprites';

// Epic 10.5-second 3D Heavy Artillery Robot Overdrive (Giga Arsenal Mk-Z / Zolda-inspired full barrage!)
export const ZOLDA_ROBOT_3D_DURATION_MS = 10500;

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

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Pt2 {
  sx: number;
  sy: number;
  scale: number;
  z: number;
}

function rotY(v: Vec3, ang: number): Vec3 {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}

function rotX(v: Vec3, ang: number): Vec3 {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
}

function project(v: Vec3, cx: number, cy: number, fov = 560): Pt2 {
  const depth = Math.max(60, fov + v.z);
  const scale = fov / depth;
  return { sx: cx + v.x * scale, sy: cy + v.y * scale, scale, z: v.z };
}

interface Face3d {
  pts: Pt2[];
  depth: number;
  color: string;
  stroke?: string;
  lw?: number;
}

// Helper to push a solid 3D shaded box into a depth-sorted face list
function pushBox3d(
  faces: Face3d[],
  center: Vec3,
  size: Vec3,
  colFront: string,
  colSide: string,
  colTop: string,
  stroke: string,
  yaw: number,
  pitch: number,
  originX: number,
  originY: number,
  localYaw = 0,
  localPitch = 0
) {
  const hx = size.x * 0.5;
  const hy = size.y * 0.5;
  const hz = size.z * 0.5;
  const rawVerts: Vec3[] = [
    { x: -hx, y: -hy, z: -hz },
    { x: hx, y: -hy, z: -hz },
    { x: hx, y: hy, z: -hz },
    { x: -hx, y: hy, z: -hz },
    { x: -hx, y: -hy, z: hz },
    { x: hx, y: -hy, z: hz },
    { x: hx, y: hy, z: hz },
    { x: -hx, y: hy, z: hz },
  ];

  const transformed = rawVerts.map((rv) => {
    let v = rv;
    if (localPitch !== 0) v = rotX(v, localPitch);
    if (localYaw !== 0) v = rotY(v, localYaw);
    v = { x: v.x + center.x, y: v.y + center.y, z: v.z + center.z };
    v = rotY(v, yaw);
    v = rotX(v, pitch);
    return project(v, originX, originY);
  });

  const defs: Array<{ idx: [number, number, number, number]; col: string }> = [
    { idx: [0, 1, 2, 3], col: colFront }, // front (-z)
    { idx: [5, 4, 7, 6], col: colSide }, // back (+z)
    { idx: [4, 0, 3, 7], col: colSide }, // left
    { idx: [1, 5, 6, 2], col: colSide }, // right
    { idx: [4, 5, 1, 0], col: colTop }, // top
    { idx: [3, 2, 6, 7], col: colSide }, // bottom
  ];

  for (const d of defs) {
    const pts = d.idx.map((i) => transformed[i]);
    const depth = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) * 0.25;
    faces.push({ pts, depth, color: d.col, stroke, lw: 1.8 });
  }
}

function getJointWorld(
  local: Vec3,
  yaw: number,
  pitch: number,
  originX: number,
  originY: number
): Pt2 {
  const v = rotX(rotY(local, yaw), pitch);
  return project(v, originX, originY);
}

interface MechRigPoints {
  leftShoulderPod: Pt2;
  rightShoulderPod: Pt2;
  dorsalRailL: Pt2;
  dorsalRailR: Pt2;
  chestGatlingL: Pt2;
  chestGatlingR: Pt2;
  chestMegaCore: Pt2;
  busterMuzzle: Pt2;
  leftMortarMuzzle: Pt2;
  hipPodL: Pt2;
  hipPodR: Pt2;
}

// Render the towering 3D projected Heavy Artillery Robot ("Giga Arsenal Mk-Z")
function drawArtilleryMech3d(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  yaw: number,
  pitch: number,
  bayOpen: number, // 0..1 weapon hatches opening
  recoil: number, // 0..1 cannon kickback
  coreGlow: number, // 0..1 chest & cannon charge
  t: number
): MechRigPoints {
  const faces: Face3d[] = [];
  const bob = Math.sin(t * 4) * 3;
  const gMain = '#15803D';
  const gDark = '#064E3B';
  const gHi = '#22C55E';
  const steel = '#64748B';
  const steelDark = '#1E293B';
  const steelHi = '#CBD5E1';
  const hazard = '#FACC15';
  const out = '#020617';

  // Legs (Left & Right heavy stabilizer treads/greaves)
  for (const sgn of [-1, 1]) {
    // Foot pad
    pushBox3d(faces, { x: sgn * 48, y: 122, z: -8 }, { x: 42, y: 20, z: 68 }, steel, steelDark, steelHi, out, yaw, pitch, originX, originY);
    // Armored shin greave
    pushBox3d(faces, { x: sgn * 48, y: 78 + bob * 0.2, z: 0 }, { x: 38, y: 72, z: 46 }, gMain, gDark, gHi, out, yaw, pitch, originX, originY);
    // Hazard knee plate
    pushBox3d(faces, { x: sgn * 48, y: 46 + bob * 0.3, z: -22 }, { x: 26, y: 22, z: 16 }, hazard, '#CA8A04', '#FEF08A', out, yaw, pitch, originX, originY);
    // Thigh + Hip Micro-Missile Pod
    pushBox3d(faces, { x: sgn * 46, y: 24 + bob * 0.4, z: 0 }, { x: 32, y: 46, z: 36 }, steel, steelDark, steelHi, out, yaw, pitch, originX, originY);
    pushBox3d(
      faces,
      { x: sgn * (72 + bayOpen * 6), y: 14 + bob * 0.4, z: -6 },
      { x: 24, y: 38, z: 40 },
      bayOpen > 0.3 ? '#334155' : gMain,
      gDark,
      hazard,
      out,
      yaw,
      pitch,
      originX,
      originY
    );
  }

  // Waist / Pelvis core
  pushBox3d(faces, { x: 0, y: 8 + bob * 0.5, z: 0 }, { x: 76, y: 30, z: 54 }, steel, steelDark, steelHi, out, yaw, pitch, originX, originY);

  // Massive Broad Artillery Torso / Chest Reactor
  pushBox3d(faces, { x: 0, y: -52 + bob, z: 0 }, { x: 118, y: 92, z: 76 }, gMain, gDark, gHi, out, yaw, pitch, originX, originY);
  // Chest armor front plate
  pushBox3d(faces, { x: 0, y: -54 + bob, z: -40 }, { x: 96, y: 68, z: 16 }, gHi, gMain, '#86EFAC', out, yaw, pitch, originX, originY);
  // Glowing green/gold core hatch
  pushBox3d(
    faces,
    { x: 0, y: -54 + bob, z: -48 - bayOpen * 4 },
    { x: 36, y: 36, z: 12 },
    coreGlow > 0.35 ? '#FEF08A' : '#10B981',
    '#064E3B',
    '#FFFFFF',
    out,
    yaw,
    pitch,
    originX,
    originY
  );
  // Twin Chest Rotary Gatling Pods
  for (const sgn of [-1, 1]) {
    pushBox3d(
      faces,
      { x: sgn * 34, y: -38 + bob, z: -50 - recoil * 6 },
      { x: 22, y: 22, z: 22 + bayOpen * 12 },
      steelDark,
      '#0F172A',
      steel,
      out,
      yaw,
      pitch,
      originX,
      originY
    );
  }

  // Command Head with blazing Crimson Visor & V-Antenna!
  pushBox3d(faces, { x: 0, y: -116 + bob, z: -4 }, { x: 46, y: 38, z: 44 }, gMain, gDark, gHi, out, yaw, pitch, originX, originY);
  pushBox3d(faces, { x: 0, y: -116 + bob, z: -28 }, { x: 34, y: 12, z: 8 }, '#EF4444', '#991B1B', '#FCA5A5', out, yaw, pitch, originX, originY);
  pushBox3d(faces, { x: -24, y: -138 + bob, z: -12 }, { x: 6, y: 30, z: 6 }, hazard, '#CA8A04', '#FFFFFF', out, yaw, pitch, originX, originY);
  pushBox3d(faces, { x: 24, y: -138 + bob, z: -12 }, { x: 6, y: 30, z: 6 }, hazard, '#CA8A04', '#FFFFFF', out, yaw, pitch, originX, originY);

  // Giant Twin Shoulder 9-Cell Missile Pods (doors flip up when bayOpen > 0!)
  for (const sgn of [-1, 1]) {
    pushBox3d(
      faces,
      { x: sgn * 84, y: -88 + bob, z: -2 },
      { x: 54, y: 58, z: 62 },
      gMain,
      gDark,
      gHi,
      out,
      yaw,
      pitch,
      originX,
      originY
    );
    // Open angled missile bay lid
    if (bayOpen > 0.05) {
      pushBox3d(
        faces,
        { x: sgn * 84, y: -118 - bayOpen * 16 + bob, z: -24 - bayOpen * 12 },
        { x: 50, y: 8, z: 48 },
        hazard,
        '#CA8A04',
        '#FEF08A',
        out,
        yaw,
        pitch,
        originX,
        originY,
        0,
        -bayOpen * 1.1
      );
      // Exposed red missile warheads inside pod!
      for (let mr = -1; mr <= 1; mr++) {
        for (let mc = -1; mc <= 1; mc++) {
          pushBox3d(
            faces,
            { x: sgn * 84 + mc * 14, y: -88 + mr * 14 + bob, z: -34 },
            { x: 9, y: 9, z: 12 },
            '#EF4444',
            '#7F1D1D',
            '#FCA5A5',
            out,
            yaw,
            pitch,
            originX,
            originY
          );
        }
      }
    }

    // Twin Dorsal Long-Barrel Railgun Cannons extending forward over shoulders!
    pushBox3d(
      faces,
      { x: sgn * 48, y: -132 + bob, z: -36 + recoil * 14 - bayOpen * 26 },
      { x: 24, y: 24, z: 108 },
      steelHi,
      steelDark,
      '#FFFFFF',
      out,
      yaw,
      pitch,
      originX,
      originY
    );
    pushBox3d(
      faces,
      { x: sgn * 48, y: -132 + bob, z: -88 + recoil * 14 - bayOpen * 26 },
      { x: 18, y: 18, z: 14 },
      coreGlow > 0.3 ? '#38BDF8' : hazard,
      '#0284C7',
      '#FFFFFF',
      out,
      yaw,
      pitch,
      originX,
      originY
    );
  }

  // Right Arm (facing right/enemy): COLOSSAL GIGA BUSTER CANNON!
  const cannonKick = recoil * 22;
  pushBox3d(faces, { x: 94, y: -26 + bob, z: -12 }, { x: 38, y: 40, z: 54 }, gMain, gDark, gHi, out, yaw, pitch, originX, originY);
  pushBox3d(faces, { x: 96, y: -26 + bob, z: -64 + cannonKick }, { x: 42, y: 44, z: 104 }, steel, steelDark, steelHi, out, yaw, pitch, originX, originY);
  pushBox3d(
    faces,
    { x: 96, y: -26 + bob, z: -116 + cannonKick },
    { x: 36, y: 36, z: 18 },
    coreGlow > 0.25 ? '#A7F3D0' : hazard,
    '#059669',
    '#FFFFFF',
    out,
    yaw,
    pitch,
    originX,
    originY
  );

  // Left Arm: Heavy Triple Plasma Mortar Launcher!
  pushBox3d(faces, { x: -94, y: -26 + bob, z: -12 }, { x: 36, y: 40, z: 52 }, gMain, gDark, gHi, out, yaw, pitch, originX, originY);
  pushBox3d(faces, { x: -96, y: -26 + bob, z: -56 + recoil * 12 }, { x: 40, y: 42, z: 72 }, steelDark, '#0F172A', steel, out, yaw, pitch, originX, originY);

  // Sort back-to-front (higher z = farther away)
  faces.sort((a, b) => b.depth - a.depth);
  for (const f of faces) {
    ctx.beginPath();
    ctx.moveTo(f.pts[0].sx, f.pts[0].sy);
    for (let i = 1; i < f.pts.length; i++) ctx.lineTo(f.pts[i].sx, f.pts[i].sy);
    ctx.closePath();
    ctx.fillStyle = f.color;
    ctx.fill();
    if (f.stroke) {
      ctx.strokeStyle = f.stroke;
      ctx.lineWidth = f.lw ?? 1.5;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }

  return {
    leftShoulderPod: getJointWorld({ x: -84, y: -88 + bob, z: -40 }, yaw, pitch, originX, originY),
    rightShoulderPod: getJointWorld({ x: 84, y: -88 + bob, z: -40 }, yaw, pitch, originX, originY),
    dorsalRailL: getJointWorld({ x: -48, y: -132 + bob, z: -98 - bayOpen * 26 }, yaw, pitch, originX, originY),
    dorsalRailR: getJointWorld({ x: 48, y: -132 + bob, z: -98 - bayOpen * 26 }, yaw, pitch, originX, originY),
    chestGatlingL: getJointWorld({ x: -34, y: -38 + bob, z: -64 }, yaw, pitch, originX, originY),
    chestGatlingR: getJointWorld({ x: 34, y: -38 + bob, z: -64 }, yaw, pitch, originX, originY),
    chestMegaCore: getJointWorld({ x: 0, y: -54 + bob, z: -56 }, yaw, pitch, originX, originY),
    busterMuzzle: getJointWorld({ x: 96, y: -26 + bob, z: -124 + cannonKick }, yaw, pitch, originX, originY),
    leftMortarMuzzle: getJointWorld({ x: -96, y: -26 + bob, z: -92 }, yaw, pitch, originX, originY),
    hipPodL: getJointWorld({ x: -72, y: 14 + bob * 0.4, z: -26 }, yaw, pitch, originX, originY),
    hipPodR: getJointWorld({ x: 72, y: 14 + bob * 0.4, z: -26 }, yaw, pitch, originX, originY),
  };
}

function drawTacticalBackdrop(ctx: CanvasRenderingContext2D, t: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, HD_CH);
  sky.addColorStop(0, '#02120B');
  sky.addColorStop(0.55, '#063B25');
  sky.addColorStop(1, '#041F15');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);

  // Subtle green radar scanlines & distant industrial skyline silhouette
  ctx.fillStyle = 'rgba(34, 197, 94, 0.08)';
  for (let y = 0; y < HD_GROUND_Y; y += 16) {
    ctx.fillRect(0, y, HD_CW, 2);
  }
  const skyline = [0, 320, 65, 320, 65, 250, 140, 250, 140, 310, 240, 310, 240, 230, 330, 230, 330, 290, 440, 290, 440, 240, 520, 240, 520, 330, 670, 330, 670, 270, 760, 270, 760, 325, 860, 325, 860, 255, 960, 255];
  ctx.fillStyle = '#031F14';
  ctx.beginPath();
  ctx.moveTo(0, HD_GROUND_Y);
  for (let i = 0; i < skyline.length; i += 2) ctx.lineTo(skyline[i], skyline[i + 1]);
  ctx.lineTo(HD_CW, HD_GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Animated tactical ground grid receding into horizon
  ctx.fillStyle = '#04160F';
  ctx.fillRect(-20, HD_GROUND_Y, HD_CW + 40, HD_CH - HD_GROUND_Y + 20);
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, HD_GROUND_Y);
  ctx.lineTo(HD_CW, HD_GROUND_Y);
  ctx.stroke();

  for (let i = -6; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(HD_CW * 0.5 + i * 50, HD_GROUND_Y);
    ctx.lineTo(HD_CW * 0.5 + i * 165, HD_CH + 20);
    ctx.stroke();
  }
  const offset = (t * 60) % 24;
  for (let r = 0; r < 6; r++) {
    const gy = HD_GROUND_Y + r * 24 + offset;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(HD_CW, gy);
    ctx.stroke();
  }
}

function drawTargetReticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  t: number,
  col = '#EF4444',
  label?: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, t * 2.5, t * 2.5 + Math.PI * 1.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.65, -t * 3, -t * 3 + Math.PI * 1.4);
  ctx.stroke();
  // Crosshair ticks
  for (let a = 0; a < 4; a++) {
    const ang = (Math.PI * 0.5 * a);
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r * 0.45, Math.sin(ang) * r * 0.45);
    ctx.lineTo(Math.cos(ang) * (r + 8), Math.sin(ang) * (r + 8));
    ctx.stroke();
  }
  if (label) {
    ctx.fillStyle = col;
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, -r - 10);
  }
  ctx.restore();
}

function drawBoom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  p: number,
  maxR: number,
  outer = '#EA580C',
  mid = '#FACC15'
) {
  if (p <= 0 || p >= 1) return;
  const r = Math.max(4, easeOutCubic(p) * maxR);
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - p * 0.85);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.35, mid);
  g.addColorStop(0.75, outer);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export interface ZoldaRobotRenderArgs {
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

export function renderZoldaRobot3d(args: ZoldaRobotRenderArgs): void {
  const { ctx, t, skin, pet, skill, enemy } = args;
  const totalSec = ZOLDA_ROBOT_3D_DURATION_MS / 1000; // 10.5s
  ctx.imageSmoothingEnabled = false;

  const isBarrage = t >= 3.5 && t < 7.2;
  const isFinale = t >= 7.2;
  const shakePow = isFinale
    ? 10 + Math.sin(t * 88) * 3.5
    : isBarrage
    ? 4.5 + Math.sin(t * 60) * 2.5
    : t < 1.8
    ? 2.2
    : 0;
  const shakeX = shakePow > 0 ? Math.round(Math.sin(t * 85) * shakePow) : 0;
  const shakeY = shakePow > 0 ? Math.round(Math.cos(t * 107) * shakePow * 0.7) : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawTacticalBackdrop(ctx, t);

  const enemyX = 776;
  const enemyY = HD_GROUND_Y - 58;

  // Draw Rider & Pet commanding from lower-left corner!
  if (pet) {
    ctx.save();
    ctx.translate(58, HD_GROUND_Y - 18);
    ctx.scale(1.85, 1.85);
    drawPetSprite(ctx, 0, 0, pet, t, 1);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(116, HD_GROUND_Y - 40);
  ctx.scale(2.1, 2.1);
  drawRiggedRider(ctx, 0, 0, skin, {
    hipY: 1,
    bodyLean: 0.14,
    headTilt: -0.1,
    backShoulder: -0.6,
    backElbow: 0.7,
    frontShoulder: 1.4,
    frontElbow: 0.1,
    backHip: -0.25,
    backKnee: -0.2,
    frontHip: 0.35,
    frontKnee: -0.2,
    t,
    scarfIntensity: 1.6,
    auraColor: '#22C55E',
    hideEquipment: true,
    handGlow: '#4ADE80',
  });
  ctx.restore();

  // Enemy rendered right side (gets pounded by endless missiles & lasers!)
  if (t < 8.4 || Math.sin(t * 48) > -0.2) {
    const hurtNow = isBarrage || isFinale;
    ctx.save();
    ctx.translate(
      enemyX + (hurtNow ? Math.sin(t * 70) * 6 : 0),
      enemyY + (hurtNow ? Math.cos(t * 58) * 3 : 0)
    );
    ctx.scale(2.25, 2.25);
    drawMonsterSprite(ctx, 0, 0, enemy, t, {
      scale: enemy.isBoss ? 1.3 : 1.05,
      hurt: hurtNow,
      silhouette: isFinale && Math.sin(t * 40) > 0.3,
    });
    ctx.restore();
  }

  // Mech animation parameters across 4 acts
  const mechX = t < 1.8 ? lerp(200, 290, easeOutCubic(t / 1.8)) : 290;
  const mechY = t < 1.8 ? lerp(175, 265, easeOutCubic(t / 1.8)) : 265;
  const yaw = t < 1.8 ? lerp(0.55, -0.52, easeInOutQuad(t / 1.8)) : -0.52 + Math.sin(t * 1.4) * 0.08;
  const pitch = t < 1.8 ? lerp(-0.18, 0.06, easeInOutQuad(t / 1.8)) : 0.06;
  const bayOpen = t < 1.8 ? 0 : t < 3.5 ? easeOutCubic((t - 1.8) / 1.2) : 1;
  const recoil = isBarrage ? Math.abs(Math.sin(t * 18)) * 0.55 : isFinale ? 0.9 + Math.sin(t * 45) * 0.1 : 0;
  const coreGlow = t < 1.8 ? 0.1 : t < 7.2 ? 0.45 : 1.0;

  const rig = drawArtilleryMech3d(ctx, mechX, mechY, yaw, pitch, bayOpen, recoil, coreGlow, t);

  // =========================================================================
  // ACT I (0.00s – 1.80s): 3D ARTILLERY MECH SUMMON
  // =========================================================================
  if (t < 1.8) {
    const p = t / 1.8;
    ctx.save();
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(mechX, HD_GROUND_Y - 10, 70 + p * 180, 22 + p * 55, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#052E16';
    ctx.fillRect(36, HD_CH - 150, 620, 80);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(36, HD_CH - 150, 12, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px "Silkscreen", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('OVERDRIVE · 3D HEAVY ARTILLERY MECH', 62, HD_CH - 114);
    ctx.fillStyle = '#86EFAC';
    ctx.font = 'bold 20px "Noto Sans JP", sans-serif';
    ctx.fillText(`${skill.kanji} ${skill.name.toUpperCase()}`, 62, HD_CH - 82);
  }

  // =========================================================================
  // ACT II (1.80s – 3.50s): ALL WEAPON BAYS OPEN + MULTI-LOCK RETICLES
  // =========================================================================
  else if (t < 3.5) {
    const p = (t - 1.8) / 1.7;
    const locks = Math.min(6, Math.floor(p * 7) + 1);
    for (let i = 0; i < locks; i++) {
      const lx = enemyX + Math.sin(i * 2.1) * 58;
      const ly = enemyY - 15 + Math.cos(i * 1.7) * 52;
      drawTargetReticle(ctx, lx, ly, 26 + (i % 2) * 14, t + i, i % 2 === 0 ? '#EF4444' : '#FACC15', `LOCK-0${i + 1}`);
    }
    ctx.fillStyle = '#FACC15';
    ctx.font = 'bold 22px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ALL WEAPON BAYS OPEN · LOCK ON!!', HD_CW * 0.5, 70);
  }

  // =========================================================================
  // ACT III (3.50s – 7.20s): NON-STOP MULTI-WEAPON MISSILE & CANNON BARRAGE!
  // =========================================================================
  else if (t < 7.2) {
    const p = (t - 3.5) / 3.7;

    // 1. Twin Chest Rotary GATLING Tracer Streams!
    for (const src of [rig.chestGatlingL, rig.chestGatlingR]) {
      for (let b = 0; b < 5; b++) {
        const bf = (t * 9.5 + b * 0.2) % 1;
        const spreadY = (Math.sin(t * 42 + b * 3) * 32);
        const bx = lerp(src.sx, enemyX, bf);
        const by = lerp(src.sy, enemyY + spreadY, bf);
        ctx.save();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - 28, by - (spreadY * 0.08));
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Shoulder Homing MISSILE SALVO (18 arching rockets with billowing white smoke trails!)
    for (let m = 0; m < 18; m++) {
      const origin = m % 2 === 0 ? rig.leftShoulderPod : rig.rightShoulderPod;
      const launchT = m * 0.14;
      const mp = (t - 3.5 - launchT) / 0.72;
      if (mp > 0 && mp < 1) {
        const arcH = 120 + (m % 4) * 45;
        const tX = enemyX + ((m * 37) % 90) - 45;
        const tY = enemyY + ((m * 29) % 70) - 35;
        const mx = lerp(origin.sx, tX, mp);
        const my = lerp(origin.sy, tY, mp) - Math.sin(mp * Math.PI) * arcH;

        // Smoke ribbon curve behind missile
        ctx.save();
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.7)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const sf = Math.max(0, mp - k * 0.045);
          const sx = lerp(origin.sx, tX, sf);
          const sy = lerp(origin.sy, tY, sf) - Math.sin(sf * Math.PI) * arcH;
          if (k === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();

        // Missile warhead + exhaust flame
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(mx - 6, my - 4, 12, 8);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(mx + 2, my - 3, 5, 6);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(mx - 12, my - 3, 6, 6);
      } else if (mp >= 1 && mp < 1.55) {
        const tX = enemyX + ((m * 37) % 90) - 45;
        const tY = enemyY + ((m * 29) % 70) - 35;
        drawBoom(ctx, tX, tY, (mp - 1) / 0.55, 68, '#EA580C', '#FEF08A');
      }
    }

    // 3. Hip Micro-Missile Swarm (12 zipping flanking rockets!)
    for (let k = 0; k < 12; k++) {
      const origin = k % 2 === 0 ? rig.hipPodL : rig.hipPodR;
      const kp = ((t - 3.6) * 2.2 - k * 0.22) % 1.4;
      if (kp > 0 && kp < 0.9) {
        const f = kp / 0.9;
        const dirY = k % 2 === 0 ? -1 : 1;
        const mx = lerp(origin.sx, enemyX, f);
        const my = lerp(origin.sy, enemyY, f) + Math.sin(f * Math.PI) * (95 + (k % 3) * 35) * dirY;
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(mx - 5, my - 3, 10, 6);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(mx - 10, my - 2, 5, 4);
      }
    }

    // 4. Twin Dorsal RAILGUN Plasma Bolts (alternating rapid fire!)
    for (const [idx, rail] of [rig.dorsalRailL, rig.dorsalRailR].entries()) {
      const rp = ((t - 3.5) * 3.1 + idx * 0.5) % 1;
      if (rp < 0.42) {
        const bf = rp / 0.42;
        const ex = lerp(rail.sx, enemyX, Math.min(1, bf * 1.4));
        const ey = lerp(rail.sy, enemyY, Math.min(1, bf * 1.4));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#06B6D4';
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(rail.sx, rail.sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Left-Arm Heavy Plasma Mortar Arcs!
    const mp2 = ((t - 3.7) * 1.5) % 1;
    const mortX = lerp(rig.leftMortarMuzzle.sx, enemyX, mp2);
    const mortY = lerp(rig.leftMortarMuzzle.sy, enemyY, mp2) - Math.sin(mp2 * Math.PI) * 165;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(mortX, mortY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(mortX, mortY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (mp2 > 0.85) drawBoom(ctx, enemyX, enemyY, (mp2 - 0.85) / 0.15, 95, '#10B981', '#FEF08A');

    // Continuous pulsing reticle on target
    drawTargetReticle(ctx, enemyX, enemyY, 64 + Math.sin(t * 16) * 8, t, '#EF4444', `HIT x${Math.floor(p * 32) + 8}`);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FULL ARSENAL BARRAGE · SHOOT VENT!!', HD_CW * 0.5, 70);
  }

  // =========================================================================
  // ACT IV (7.20s – 10.50s): END OF WORLD — GIGA BUSTER FULL SALVO FINALE!
  // =========================================================================
  else {
    const p = (t - 7.2) / (totalSec - 7.2);
    const beamShoot = easeOutCubic(Math.min(1, p * 4.2));
    const drawHeavyBeam = (src: Pt2, colOuter: string, colMid: string, w: number) => {
      const ex = lerp(src.sx, enemyX + 55, beamShoot);
      const ey = lerp(src.sy, enemyY + 8, beamShoot);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.strokeStyle = colOuter;
      ctx.lineWidth = w * 1.65;
      ctx.beginPath();
      ctx.moveTo(src.sx, src.sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = colMid;
      ctx.lineWidth = w;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = w * 0.45;
      ctx.stroke();
      ctx.restore();
    };

    // ALL CANNONS FIRE SIMULTANEOUSLY!!
    drawHeavyBeam(rig.dorsalRailL, '#0284C7', '#38BDF8', 22);
    drawHeavyBeam(rig.dorsalRailR, '#0284C7', '#38BDF8', 22);
    drawHeavyBeam(rig.chestMegaCore, '#15803D', '#4ADE80', 34);
    drawHeavyBeam(rig.busterMuzzle, '#CA8A04', '#FACC15', 46 + Math.sin(t * 72) * 8);

    // Extra barrage missiles streaking alongside the mega beams
    for (let i = 0; i < 8; i++) {
      const f = (p * 2.2 + i * 0.14) % 1;
      const mx = lerp(rig.leftShoulderPod.sx, enemyX, f);
      const my = lerp(rig.leftShoulderPod.sy, enemyY, f) + Math.sin(f * Math.PI * 2 + i) * 58;
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(mx - 8, my - 3, 16, 6);
    }

    // Colossal emerald-gold-white explosion dome engulfing target!
    if (p > 0.14) {
      const ep = clamp01((p - 0.14) / 0.86);
      drawBoom(ctx, enemyX, enemyY, ep, 260, '#16A34A', '#FACC15');
      drawBoom(ctx, enemyX + 40, enemyY - 40, clamp01(ep - 0.1), 190, '#EA580C', '#FFFFFF');
      // Flying steel/fire shrapnel particles
      for (let d = 0; d < 32; d++) {
        const a = -Math.PI * 0.15 - (Math.PI * 0.72 * ((d * 29) % 100)) / 100;
        const spd = 140 + ((d * 53) % 240);
        const dx = enemyX + Math.cos(a) * spd * ep;
        const dy = enemyY + Math.sin(a) * spd * ep + ep * ep * 160;
        ctx.globalAlpha = Math.max(0, 1 - ep * 0.85);
        ctx.fillStyle = d % 3 === 0 ? '#FFFFFF' : d % 2 === 0 ? '#FACC15' : '#22C55E';
        ctx.fillRect(dx, dy, 10, 10);
      }
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = '#FEF08A';
    ctx.font = 'bold 26px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OMEGA BUSTER · END OF WORLD!!', HD_CW * 0.5, 72);

    if (t > totalSec - 0.35) {
      ctx.fillStyle = `rgba(0,0,0,${(t - (totalSec - 0.35)) / 0.35})`;
      ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
    }
  }

  ctx.restore();

  // Arcade letterbox
  const barH = Math.round(
    t < 0.25 ? lerp(0, 38, easeOutCubic(t / 0.25)) : t > totalSec - 0.3 ? lerp(38, 0, (t - (totalSec - 0.3)) / 0.3) : 38
  );
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, HD_CW, barH);
  ctx.fillRect(0, HD_CH - barH, HD_CW, barH);
  if (barH >= 28) {
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(0, barH, HD_CW, 3);
    ctx.fillRect(0, HD_CH - barH - 3, HD_CW, 3);
  }
}
