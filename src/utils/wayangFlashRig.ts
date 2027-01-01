import type { RiderAura, RiderShield, RiderSkin, RiderWeapon } from '../data/riderRpgData';

export type WayangPoseState =
  | 'idle'
  | 'attack'
  | 'guard'
  | 'cast'
  | 'hurt'
  | 'victory'
  | 'defeat'
  | 'powerup';

export interface WayangManualOffsets {
  torso?: number;
  head?: number;
  pelvisY?: number;
  frontShoulder?: number;
  frontElbow?: number;
  backShoulder?: number;
  backElbow?: number;
  frontHip?: number;
  frontHipShiftX?: number;
  frontThighRot?: number;
  frontKnee?: number;
  frontKneePush?: number;
  frontAnkle?: number;
  backHip?: number;
  backHipShiftX?: number;
  backThighRot?: number;
  backKnee?: number;
  backKneePush?: number;
  backAnkle?: number;
}

export interface WayangExactJoints {
  pelvisX?: number;
  pelvisY?: number;
  torsoRot?: number;
  headRot?: number;
  backHip?: number;
  backKnee?: number;
  backAnkle?: number;
  frontHip?: number;
  frontKnee?: number;
  frontAnkle?: number;
  backShoulder?: number;
  backElbow?: number;
  backWrist?: number;
  frontShoulder?: number;
  frontElbow?: number;
  frontWrist?: number;
  capeSwing?: number;
  scarfWave?: number;
  sparkBoost?: number;
}

export interface WayangRigOptions {
  pose?: WayangPoseState;
  scale?: number;
  facing?: 1 | -1;
  hurt?: boolean;
  guard?: boolean;
  lunge?: number;
  defeated?: boolean;
  deathProgress?: number;
  aura?: RiderAura | null;
  shield?: RiderShield | null;
  showJointPins?: boolean;
  manualOffsets?: WayangManualOffsets;
  exactJoints?: WayangExactJoints;
  handGlow?: string;
}

interface JointAngles {
  pelvisX: number;
  pelvisY: number;
  torsoRot: number;
  headRot: number;
  // Viewer's LEFT leg (hero's rear/right leg)
  backHip: number;
  backHipShiftX: number;
  backThighRot: number;
  backKnee: number;
  backKneePush: number;
  backAnkle: number;
  // Viewer's RIGHT leg (hero's front/left leg)
  frontHip: number;
  frontHipShiftX: number;
  frontThighRot: number;
  frontKnee: number;
  frontKneePush: number;
  frontAnkle: number;
  // Viewer's LEFT arm (hero's rear/right arm crossing across waist)
  backShoulder: number;
  backElbow: number;
  backWrist: number;
  // Viewer's RIGHT arm (hero's front/left arm raised toward enemy!)
  frontShoulder: number;
  frontElbow: number;
  frontWrist: number;
  capeSwing: number;
  scarfWave: number;
  sparkBoost: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function resolvePose(
  t: number,
  opts: WayangRigOptions
): { state: WayangPoseState; j: JointAngles } {
  let state: WayangPoseState = opts.pose || 'idle';
  if (!opts.pose) {
    if (opts.defeated) state = 'defeat';
    else if (opts.hurt) state = 'hurt';
    else if (opts.guard) state = 'guard';
    else if ((opts.lunge || 0) > 0.08) state = 'attack';
  }

  const breath = Math.sin(t * 2.5);
  const sub = Math.sin(t * 5.2);

  // V2 exact heroic idle silhouette matching Lv20 Flash reference!
  // Torso faces 3/4 forward-right, wide crouched legs planted,
  // viewer-left fist tucked near hip, viewer-right fist cocked forward toward enemy.
  const j: JointAngles = {
    pelvisX: 0,
    pelvisY: breath * 1.4,
    torsoRot: 0.1 + breath * 0.018,
    headRot: 0.06 + Math.sin(t * 1.8) * 0.022,
    // Rear leg (viewer's LEFT leg): hip angles slightly down-left, KNEE bends FORWARD/RIGHT (+0.40)
    // matching Lv20 Flash athletic stance so shin sweeps down-left and boot plants flat!
    backHip: 0.16 - breath * 0.018,
    backHipShiftX: 0,
    backThighRot: 0,
    backKnee: 0.4 + breath * 0.025,
    backKneePush: 2,
    backAnkle: -0.56,
    // Front leg (viewer's RIGHT leg): thigh thrusts forward-right, knee bends forward (+0.76)
    // into tall planted white boot with sole completely level!
    frontHip: -0.5 + breath * 0.022,
    frontHipShiftX: 0,
    frontThighRot: 0,
    frontKnee: 0.76 - breath * 0.026,
    frontKneePush: 0,
    frontAnkle: -0.26,
    // Viewer's LEFT arm: descends left-outward, forearm bends right across waist!
    backShoulder: 0.42 + breath * 0.04,
    backElbow: -1.12 - breath * 0.035,
    backWrist: 0.14,
    // Viewer's RIGHT arm: angled slightly back-down, white gauntlet punches forward-right!
    frontShoulder: -0.18 - breath * 0.035,
    frontElbow: -1.24 + breath * 0.04,
    frontWrist: 0.16,
    capeSwing: Math.sin(t * 2.2) * 0.065,
    scarfWave: t * 4.5,
    sparkBoost: 0.95,
  };

  if (state === 'attack') {
    const p = clamp01(opts.lunge ?? Math.sin(t * 4.0) * 0.5 + 0.5);
    const strike = Math.sin(p * Math.PI);
    j.pelvisX = strike * 12;
    j.pelvisY = -strike * 2;
    j.torsoRot = 0.28 * strike + 0.1;
    j.headRot = -0.1 * strike;
    j.backHip = 0.72 + strike * 0.2;
    j.backKnee = -0.18;
    j.backAnkle = -0.54;
    j.frontHip = -0.78 - strike * 0.18;
    j.frontKnee = 0.52;
    j.frontAnkle = 0.26;
    j.frontShoulder = -1.48 * strike - 0.1;
    j.frontElbow = -0.24 - (1 - strike) * 0.8;
    j.frontWrist = 0.28 * strike;
    j.backShoulder = 0.78 + strike * 0.22;
    j.backElbow = -0.65;
    j.capeSwing = 0.22 + strike * 0.24;
    j.sparkBoost = 1.7;
  } else if (state === 'guard') {
    // Braced Kamen Rider / Wayang Defend stance
    j.pelvisY = 5 + breath * 0.7;
    j.torsoRot = -0.04;
    j.headRot = 0.12;
    j.backHip = 0.18;
    j.backKnee = 0.52;
    j.backAnkle = -0.7;
    j.frontHip = -0.62;
    j.frontKnee = 0.92;
    j.frontAnkle = -0.3;
    j.backShoulder = -0.92;
    j.backElbow = -1.68;
    j.frontShoulder = -1.06;
    j.frontElbow = -1.52;
    j.capeSwing = -0.08;
    j.sparkBoost = 1.3;
  } else if (state === 'cast') {
    j.pelvisY = -2 + sub * 1.1;
    j.torsoRot = 0.02;
    j.headRot = -0.06;
    j.backHip = 0.14;
    j.backKnee = 0.36;
    j.backAnkle = -0.5;
    j.frontHip = -0.54;
    j.frontKnee = 0.72;
    j.frontAnkle = -0.18;
    j.backShoulder = -1.58 + sub * 0.07;
    j.backElbow = -0.58;
    j.frontShoulder = -1.78 - sub * 0.07;
    j.frontElbow = -0.48;
    j.capeSwing = 0.24 + sub * 0.1;
    j.sparkBoost = 2.0;
  } else if (state === 'hurt') {
    const recoil = 0.85 + Math.sin(t * 24) * 0.1;
    j.pelvisX = -6 * recoil;
    j.pelvisY = 4;
    j.torsoRot = -0.26 * recoil;
    j.headRot = -0.22 * recoil;
    j.backHip = 0.24;
    j.backKnee = 0.28;
    j.backAnkle = -0.52;
    j.frontHip = -0.66;
    j.frontKnee = 0.82;
    j.frontAnkle = -0.16;
    j.backShoulder = 0.72;
    j.backElbow = -0.7;
    j.frontShoulder = -0.55;
    j.frontElbow = -0.75;
    j.capeSwing = -0.18;
    j.sparkBoost = 0.45;
  } else if (state === 'victory') {
    j.pelvisY = -2 + Math.sin(t * 3.0) * 1.3;
    j.torsoRot = -0.02;
    j.headRot = -0.06;
    j.backHip = 0.22;
    j.backKnee = 0.16;
    j.backAnkle = -0.38;
    j.frontHip = -0.36;
    j.frontKnee = 0.46;
    j.frontAnkle = -0.1;
    j.backShoulder = 0.55;
    j.backElbow = -1.25;
    j.frontShoulder = -2.35 + Math.sin(t * 4) * 0.05;
    j.frontElbow = -0.2;
    j.capeSwing = 0.18 + Math.sin(t * 3) * 0.08;
    j.sparkBoost = 1.5;
  } else if (state === 'defeat') {
    const dp = clamp01(opts.deathProgress ?? 0.94);
    j.pelvisY = dp * 20;
    j.torsoRot = dp * 0.52;
    j.headRot = dp * 0.34;
    j.backHip = 0.18 + dp * 0.25;
    j.backKnee = 0.4 + dp * 0.55;
    j.backAnkle = -0.56 - dp * 0.3;
    j.frontHip = -0.5 - dp * 0.42;
    j.frontKnee = 0.76 + dp * 0.65;
    j.frontAnkle = -0.26 - dp * 0.2;
    j.backShoulder = 0.35 * dp + 0.3;
    j.backElbow = -0.42;
    j.frontShoulder = 0.22 * dp;
    j.frontElbow = -0.52;
    j.capeSwing = -0.2;
    j.sparkBoost = 0.18;
  } else if (state === 'powerup') {
    // Roaring DBFZ / SSJ3-inspired full-body Ki Charge Power-Up pose!
    const vib = Math.sin(t * 36) * 0.9;
    j.pelvisX = vib * 0.6;
    j.pelvisY = 5 + Math.sin(t * 28) * 1.1;
    j.torsoRot = -0.10 + Math.sin(t * 22) * 0.015;
    j.headRot = -0.42 + Math.sin(t * 30) * 0.022;
    // Wide athletic power stance anchored flat on ground
    j.backHip = 0.28;
    j.backKnee = 0.34;
    j.backKneePush = 2;
    j.backAnkle = -0.62;
    j.frontHip = -0.48;
    j.frontKnee = 0.56;
    j.frontAnkle = -0.08;
    // BOTH fists clenched firmly down & outward at sides (SSJ3 / Trunks roaring stance)
    j.backShoulder = 0.72 + Math.sin(t * 24) * 0.025;
    j.backElbow = -0.48;
    j.backWrist = 0.24;
    j.frontShoulder = -0.64 - Math.sin(t * 24) * 0.025;
    j.frontElbow = 0.42;
    j.frontWrist = -0.20;
    j.capeSwing = 0.18 + Math.sin(t * 26) * 0.06;
    j.scarfWave = t * 14.5;
    j.sparkBoost = 2.8;
  }

  if (opts.manualOffsets) {
    j.pelvisY += opts.manualOffsets.pelvisY || 0;
    j.torsoRot += opts.manualOffsets.torso || 0;
    j.headRot += opts.manualOffsets.head || 0;
    j.frontShoulder += opts.manualOffsets.frontShoulder || 0;
    j.frontElbow += opts.manualOffsets.frontElbow || 0;
    j.backShoulder += opts.manualOffsets.backShoulder || 0;
    j.backElbow += opts.manualOffsets.backElbow || 0;
    j.frontHip += opts.manualOffsets.frontHip || 0;
    j.frontHipShiftX += opts.manualOffsets.frontHipShiftX || 0;
    j.frontThighRot += opts.manualOffsets.frontThighRot || 0;
    j.frontKnee += opts.manualOffsets.frontKnee || 0;
    j.frontKneePush += opts.manualOffsets.frontKneePush || 0;
    j.frontAnkle += opts.manualOffsets.frontAnkle || 0;
    j.backHip += opts.manualOffsets.backHip || 0;
    j.backHipShiftX += opts.manualOffsets.backHipShiftX || 0;
    j.backThighRot += opts.manualOffsets.backThighRot || 0;
    j.backKnee += opts.manualOffsets.backKnee || 0;
    j.backKneePush += opts.manualOffsets.backKneePush || 0;
    j.backAnkle += opts.manualOffsets.backAnkle || 0;
  }

  if (opts.exactJoints) {
    const ej = opts.exactJoints;
    j.backKneePush = 0;
    j.frontKneePush = 0;
    if (ej.pelvisX !== undefined) j.pelvisX = ej.pelvisX;
    if (ej.pelvisY !== undefined) j.pelvisY = ej.pelvisY;
    if (ej.torsoRot !== undefined) j.torsoRot = ej.torsoRot;
    if (ej.headRot !== undefined) j.headRot = ej.headRot;
    if (ej.backHip !== undefined) j.backHip = ej.backHip;
    if (ej.backKnee !== undefined) j.backKnee = ej.backKnee;
    if (ej.backAnkle !== undefined) j.backAnkle = ej.backAnkle;
    if (ej.frontHip !== undefined) j.frontHip = ej.frontHip;
    if (ej.frontKnee !== undefined) j.frontKnee = ej.frontKnee;
    if (ej.frontAnkle !== undefined) j.frontAnkle = ej.frontAnkle;
    if (ej.backShoulder !== undefined) j.backShoulder = ej.backShoulder;
    if (ej.backElbow !== undefined) j.backElbow = ej.backElbow;
    if (ej.backWrist !== undefined) j.backWrist = ej.backWrist;
    if (ej.frontShoulder !== undefined) j.frontShoulder = ej.frontShoulder;
    if (ej.frontElbow !== undefined) j.frontElbow = ej.frontElbow;
    if (ej.frontWrist !== undefined) j.frontWrist = ej.frontWrist;
    if (ej.capeSwing !== undefined) j.capeSwing = ej.capeSwing;
    if (ej.scarfWave !== undefined) j.scarfWave = ej.scarfWave;
    if (ej.sparkBoost !== undefined) j.sparkBoost = ej.sparkBoost;
  }

  return { state, j };
}

function drawPin(ctx: CanvasRenderingContext2D, x = 0, y = 0, r = 3.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FFD21E';
  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#09090B';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShoulderLightning(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  t: number,
  color: string,
  boost: number
) {
  ctx.save();
  ctx.translate(x, y);
  const flicker = 0.62 + Math.sin(t * 28 + dir * 2.1) * 0.38;
  ctx.globalAlpha = Math.min(1, flicker * boost);
  ctx.strokeStyle = color;
  ctx.shadowColor = '#FEF08A';
  ctx.shadowBlur = 9;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const j1 = Math.sin(t * 34 + dir) * 3.5;
  const j2 = Math.cos(t * 39 - dir) * 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(dir * 8, -7 + j1 * 0.4);
  ctx.lineTo(dir * 4, -13 + j2 * 0.4);
  ctx.lineTo(dir * 14, -22 + j1 * 0.5);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(dir * 3, -3);
  ctx.lineTo(dir * 12, -8 + j2 * 0.4);
  ctx.lineTo(dir * 20, -15 - j1 * 0.3);
  ctx.stroke();
  ctx.restore();
}

function drawLightningCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, gold: string, white: string, ink: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  // Stylized bold S-lightning bolt inside crest & belt buckle
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(4.5, -8.5);
  ctx.lineTo(-5.5, -1.5);
  ctx.lineTo(0.8, 0.2);
  ctx.lineTo(-4.2, 8.8);
  ctx.lineTo(6.0, 1.2);
  ctx.lineTo(-0.4, -0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp highlight facet
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.moveTo(2.4, -5.8);
  ctx.lineTo(-2.6, -1.8);
  ctx.lineTo(0.5, -0.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWeaponOnHand(
  ctx: CanvasRenderingContext2D,
  weapon: RiderWeapon | null | undefined,
  bladeGold: string
) {
  if (!weapon || weapon.mode === 'fist') return;
  ctx.save();
  ctx.translate(6, 1);
  ctx.rotate(0.26);
  const blade = weapon.bladeRightColor || bladeGold;
  const edge = weapon.bladeLeftColor || '#FFFFFF';
  const hilt = '#18181B';
  const style = weapon.weaponStyle;

  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 1.9;

  if (style === 'spear') {
    ctx.fillStyle = hilt;
    ctx.fillRect(-16, -2, 56, 4);
    ctx.strokeRect(-16, -2, 56, 4);
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(40, -6);
    ctx.lineTo(62, 0);
    ctx.lineTo(40, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (style === 'bow') {
    ctx.strokeStyle = '#09090B';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-4, 0, 22, -1.1, 1.1);
    ctx.stroke();
    ctx.strokeStyle = blade;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-4, 0, 22, -1.1, 1.1);
    ctx.stroke();
  } else {
    ctx.fillStyle = hilt;
    ctx.fillRect(-12, -2.5, 13, 5);
    ctx.strokeRect(-12, -2.5, 13, 5);
    ctx.fillStyle = '#FFD21E';
    ctx.fillRect(0, -6.5, 3.8, 13);
    ctx.strokeRect(0, -6.5, 3.8, 13);
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(3.8, -3.5);
    ctx.lineTo(48, -2.2);
    ctx.lineTo(56, 0.5);
    ctx.lineTo(47, 3.4);
    ctx.lineTo(3.8, 2.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(6, -1.5);
    ctx.lineTo(48, -0.5);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * V2 Articulated cel-shaded 2D Wayang Flash Rider matching the heroic Lv20 Flash silhouette:
 * - Sweeping scalloped golden-white twin-wing cape
 * - Athletic 3/4 crouched stance with BOTH fully articulated rotational legs (hip/knee/ankle)
 * - Sculpted white chest carapace, gold V-collar mantle, flared wing pauldrons w/ sparks
 * - Bold triangular chest crest + red-gold Kamen Rider belt with lightning 'S' emblem
 * - Aerodynamic black helmet w/ gold forehead ridge & twin curved V-horns
 *
 * Anchor (centerX, footY) is right between the Rider's planted feet on the ground!
 */
export function drawWayangFlashRider(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  footY: number,
  skin: RiderSkin,
  weapon: RiderWeapon | null | undefined,
  t: number,
  opts: WayangRigOptions = {}
): void {
  const sc = opts.scale ?? 1;
  const facing = opts.facing ?? 1;
  const { state, j } = resolvePose(t, opts);
  const pins = Boolean(opts.showJointPins);

  const isDefaultFlash =
    skin.id === 'flash-yellow' ||
    skin.id.includes('flash') ||
    skin.palette.armorHighlight === '#FFD21E';

  const suit = isDefaultFlash ? '#14151A' : skin.palette.suitDark || '#14151A';
  const suitShade = '#09090D';
  const gold = isDefaultFlash ? '#FBBF24' : skin.palette.armorHighlight || skin.palette.armorMain;
  const goldMid = isDefaultFlash ? '#F59E0B' : skin.palette.armorMain || '#F59E0B';
  const goldDark = isDefaultFlash ? '#D97706' : skin.palette.armorShade || '#92400E';
  const goldLight = '#FEF08A';
  const white = isDefaultFlash ? '#FFFFFF' : skin.palette.whiteTrim || '#F8FAFC';
  const whiteShade = '#C6D2E1';
  const beltRed = '#DC2626';
  const visorCol = isDefaultFlash ? '#FFFFFF' : skin.palette.visorGlow || skin.palette.visor;
  const sparkCol = skin.palette.aura || gold;
  const ink = '#0B0B0F';

  ctx.save();
  ctx.translate(centerX, footY);
  ctx.scale(facing * sc, sc);

  // Soft wide ground shadow underneath hero stance
  ctx.save();
  ctx.fillStyle = 'rgba(15, 10, 4, 0.30)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 44, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Full multi-layer blazing Aura (back layer: ground spot, roaring ki spires, rising streaks)
  if (opts.aura) {
    const aura = opts.aura;
    const isDarkCore =
      aura.id === 'aura-void' ||
      aura.auraStyle === 'dark_core_saiyan' ||
      aura.primaryColor === '#09090B' ||
      aura.primaryColor === '#18181B' ||
      aura.primaryColor === '#1C1917' ||
      aura.secondaryColor === '#09090B' ||
      aura.secondaryColor === '#18181B';
    const ringCol =
      aura.primaryColor === '#09090B' || aura.primaryColor === '#18181B' || aura.primaryColor === '#1C1917'
        ? aura.secondaryColor
        : aura.primaryColor;
    const sway = Math.sin(t * 22) * 5.5;
    const pulse = Math.sin(t * 15) * 4;

    ctx.save();
    // Soft wide atmospheric halo behind hero
    const glowR = 92 + pulse;
    const g = ctx.createRadialGradient(0, -68, 12, 0, -68, glowR);
    g.addColorStop(0, `${ringCol}55`);
    g.addColorStop(0.55, `${isDarkCore ? aura.lightningColor : aura.secondaryColor}26`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -68, glowR * 0.92, glowR * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing multi-layer ground energy spot beneath hero's boots
    ctx.globalAlpha = 0.52;
    ctx.fillStyle = ringCol;
    ctx.beginPath();
    ctx.ellipse(0, 2, 62 + pulse * 0.9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = isDarkCore ? aura.lightningColor : aura.secondaryColor;
    ctx.beginPath();
    ctx.ellipse(0, 2, 38 + Math.cos(t * 18) * 3, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer roaring jagged Ki flame crown
    ctx.globalAlpha = isDarkCore ? 0.9 : 0.76;
    ctx.fillStyle = aura.primaryColor;
    ctx.beginPath();
    ctx.moveTo(-48, 2);
    ctx.lineTo(-64 + sway, -44);
    ctx.lineTo(-42, -38);
    ctx.lineTo(-58 - sway * 0.8, -88 - Math.sin(t * 18) * 6);
    ctx.lineTo(-32, -74);
    ctx.lineTo(-22 + sway * 0.5, -130 - Math.cos(t * 24) * 8);
    ctx.lineTo(sway * 0.35, -152 - Math.sin(t * 29) * 9);
    ctx.lineTo(22 - sway * 0.5, -126 - Math.sin(t * 21) * 7);
    ctx.lineTo(34, -76);
    ctx.lineTo(60 + sway * 0.8, -92 - Math.cos(t * 20) * 6);
    ctx.lineTo(44, -42);
    ctx.lineTo(66 - sway, -48);
    ctx.lineTo(48, 2);
    ctx.closePath();
    ctx.fill();

    // Mid incandescent flame sheath
    ctx.globalAlpha = isDarkCore ? 0.82 : 0.86;
    ctx.fillStyle = isDarkCore ? aura.lightningColor : aura.secondaryColor;
    ctx.beginPath();
    ctx.moveTo(-34, 2);
    ctx.lineTo(-46 - sway * 0.5, -42);
    ctx.lineTo(-28, -56);
    ctx.lineTo(-36 + sway * 0.4, -92);
    ctx.lineTo(-14, -108);
    ctx.lineTo(0, -132 - Math.cos(t * 25) * 7);
    ctx.lineTo(14, -106);
    ctx.lineTo(36 - sway * 0.4, -90);
    ctx.lineTo(28, -54);
    ctx.lineTo(46 + sway * 0.5, -40);
    ctx.lineTo(34, 2);
    ctx.closePath();
    ctx.fill();

    // Inner bright hot core flare
    ctx.globalAlpha = isDarkCore ? 0.52 : 0.6;
    ctx.fillStyle = isDarkCore ? '#FFFFFF' : '#FFFDF2';
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.lineTo(-26, -54);
    ctx.lineTo(-12, -88);
    ctx.lineTo(0, -110 - Math.sin(t * 26) * 5);
    ctx.lineTo(12, -86);
    ctx.lineTo(26, -52);
    ctx.lineTo(22, 2);
    ctx.closePath();
    ctx.fill();

    // Rising vertical energy speed streaks
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 8; i++) {
      const sx = -42 + i * 12;
      const sy = 2 - ((t * 155 + i * 29) % 128);
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : aura.lightningColor;
      ctx.fillRect(sx, sy - 18, 2.4, 22);
    }
    ctx.restore();
  }

  // Explosive DBFZ-style Power-Up Shockwave Dome + Towering Ki Pillar (back layer)
  if (state === 'powerup') {
    const primary = opts.aura?.primaryColor && opts.aura.primaryColor !== '#09090B'
      ? opts.aura.primaryColor
      : '#FACC15';
    const secondary = opts.aura?.secondaryColor && opts.aura.secondaryColor !== '#09090B'
      ? opts.aura.secondaryColor
      : '#FEF08A';
    const boltCol = opts.aura?.lightningColor || '#FFFFFF';
    const wave = Math.sin(t * 26);
    const domeR = 132 + Math.sin(t * 19) * 5;

    ctx.save();
    // Clip slightly below boots so dome sits firmly on the arena ground
    ctx.beginPath();
    ctx.rect(-200, -260, 400, 274);
    ctx.clip();

    // Outer translucent golden/blue energy shockwave dome
    const domeGrad = ctx.createRadialGradient(0, -68, 26, 0, -68, domeR);
    domeGrad.addColorStop(0, 'rgba(255, 255, 240, 0.08)');
    domeGrad.addColorStop(0.55, `${secondary}28`);
    domeGrad.addColorStop(0.84, `${primary}58`);
    domeGrad.addColorStop(0.95, 'rgba(186, 230, 253, 0.72)');
    domeGrad.addColorStop(1, 'rgba(255, 255, 255, 0.92)');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(0, -64, domeR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp outer rim glow line
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -64, domeR - 1.5, Math.PI * 0.92, Math.PI * 2.08);
    ctx.stroke();

    // Towering DBFZ jagged golden Ki flames erupting straight upward behind hero
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(-78, 8);
    ctx.lineTo(-96 + wave * 6, -78);
    ctx.lineTo(-70, -66);
    ctx.lineTo(-86 - wave * 5, -148);
    ctx.lineTo(-50, -118);
    ctx.lineTo(-34 + wave * 4, -196);
    ctx.lineTo(-10, -148);
    ctx.lineTo(0, -214 - Math.cos(t * 30) * 8);
    ctx.lineTo(14, -148);
    ctx.lineTo(38 - wave * 4, -192);
    ctx.lineTo(54, -116);
    ctx.lineTo(88 + wave * 5, -144);
    ctx.lineTo(72, -64);
    ctx.lineTo(98 - wave * 6, -74);
    ctx.lineTo(78, 8);
    ctx.closePath();
    ctx.fill();

    // Bright incandescent mid-flame crown
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.moveTo(-58, 8);
    ctx.lineTo(-72 - wave * 4, -66);
    ctx.lineTo(-48, -82);
    ctx.lineTo(-58 + wave * 3, -138);
    ctx.lineTo(-26, -124);
    ctx.lineTo(-18, -172);
    ctx.lineTo(0, -188 + Math.sin(t * 33) * 6);
    ctx.lineTo(20, -168);
    ctx.lineTo(30, -120);
    ctx.lineTo(60 - wave * 3, -136);
    ctx.lineTo(48, -78);
    ctx.lineTo(72 + wave * 4, -62);
    ctx.lineTo(58, 8);
    ctx.closePath();
    ctx.fill();

    // Blazing white inner Ki core
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-38, 8);
    ctx.lineTo(-46, -68);
    ctx.lineTo(-24, -126);
    ctx.lineTo(0, -158);
    ctx.lineTo(26, -122);
    ctx.lineTo(46, -66);
    ctx.lineTo(38, 8);
    ctx.closePath();
    ctx.fill();

    // Ground shockwave crater & dust rings underneath boots
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 4, 118 + Math.sin(t * 28) * 6, 17, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 4, 86 + Math.cos(t * 22) * 5, 12, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Levitating rocks / debris shaking violently around hero!
    for (let r = 0; r < 6; r++) {
      const side = r % 2 === 0 ? -1 : 1;
      const rx = side * (62 + r * 9);
      const lift = ((t * 58 + r * 19) % 44);
      const ry = 2 - lift;
      const sz = 4 + (r % 3) * 2.4;
      ctx.fillStyle = '#4B3621';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(rx - sz, ry);
      ctx.lineTo(rx - sz * 0.3, ry - sz);
      ctx.lineTo(rx + sz, ry - sz * 0.4);
      ctx.lineTo(rx + sz * 0.6, ry + sz * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Extra vertical screaming energy shafts
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 12; i++) {
      const sx = -76 + i * 14;
      const sy = 4 - ((t * 260 + i * 31) % 192);
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : boltCol;
      ctx.fillRect(sx, sy - 28, 2.8, 34);
    }
    ctx.restore();
  }

  // Root Pelvis Joint (~62px above ground for athletic heroic proportions!)
  ctx.save();
  ctx.translate(j.pelvisX, -62 + j.pelvisY);

  // -------------------------------------------------------------------------
  // 1) SWEEPING SCALLOPED GOLDEN-WHITE CAPE (Twin wings framing both legs!)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.translate(0, -40);
  ctx.rotate(j.capeSwing);
  const wL = Math.sin(t * 2.8) * 5;
  const wR = Math.cos(t * 2.4) * 4;
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.bezierCurveTo(-36, 28, -56, 60 + wL, -62, 86 + wL);
  ctx.quadraticCurveTo(-50, 96 + wL * 0.5, -36, 86 + wL * 0.3);
  ctx.quadraticCurveTo(-18, 76, 4, 80);
  ctx.quadraticCurveTo(22, 82, 34, 90 + wR * 0.4);
  ctx.quadraticCurveTo(44, 98 + wR, 52, 88 + wR);
  ctx.bezierCurveTo(48, 56, 36, 28, 22, 2);
  ctx.closePath();

  const capeGrad = ctx.createLinearGradient(-56, 4, 48, 92);
  capeGrad.addColorStop(0, gold);
  capeGrad.addColorStop(0.45, goldMid);
  capeGrad.addColorStop(0.85, goldDark);
  capeGrad.addColorStop(1, '#92400E');
  ctx.fillStyle = capeGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.fill();
  ctx.stroke();

  // Inner brighter fold on viewer-left wing
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.bezierCurveTo(-32, 30, -48, 58 + wL, -54, 82 + wL);
  ctx.quadraticCurveTo(-40, 84, -22, 68);
  ctx.lineTo(-10, 12);
  ctx.closePath();
  ctx.fill();

  // Crisp white outer cape border trims (both left and right edges!)
  ctx.strokeStyle = white;
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, 8);
  ctx.bezierCurveTo(-35, 32, -52, 60 + wL, -58, 85 + wL);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, 8);
  ctx.bezierCurveTo(35, 34, 46, 58 + wR, 49, 86 + wR);
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // Helper: Draw Fully Articulated Hero Leg (Pelvis-Hip Socket -> Thigh Swivel -> Knee -> Ankle -> Boot!)
  // -------------------------------------------------------------------------
  const drawArticulatedLeg = (isFront: boolean) => {
    const hipX = (isFront ? 10 : -11) + (isFront ? j.frontHipShiftX : j.backHipShiftX);
    const hipY = 1;
    const baseHipAng = isFront ? j.frontHip : j.backHip;
    const thighRot = isFront ? j.frontThighRot : j.backThighRot;
    const kneePush = isFront ? j.frontKneePush : j.backKneePush;
    const hipAng = baseHipAng + thighRot;
    const kneeAng = isFront ? j.frontKnee : j.backKnee;
    const ankAng = isFront ? j.frontAnkle : j.backAnkle;

    // Compute exact pushed knee world offset relative to hip socket
    const thighLen = 30;
    const rawKneeX = -Math.sin(hipAng) * thighLen + kneePush;
    const rawKneeY = Math.cos(hipAng) * thighLen;
    const effThighLen = Math.max(20, Math.hypot(rawKneeX, rawKneeY));
    // Actual thigh rotation angle connecting hip socket (0,0) -> pushed knee (rawKneeX, rawKneeY)
    const effHipAng = Math.atan2(-rawKneeX, rawKneeY);
    const lenRatio = effThighLen / thighLen;

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(effHipAng);

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    ctx.lineJoin = 'round';

    // Muscular Thigh Undersuit (scales smoothly to pushed knee socket!)
    ctx.fillStyle = isFront ? suit : suitShade;
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.quadraticCurveTo(-11.5, 16 * lenRatio, -8.5, effThighLen);
    ctx.lineTo(8.5, effThighLen);
    ctx.quadraticCurveTo(11.5, 14 * lenRatio, 10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vertical white undersuit stripe along inner side of thigh
    ctx.fillStyle = white;
    ctx.fillRect(isFront ? -7.2 : 3.2, -1, 3.6, 17 * lenRatio);

    // Tapered Golden Thigh Armor Plate wrapping outer thigh!
    ctx.fillStyle = isFront ? gold : goldMid;
    ctx.beginPath();
    if (isFront) {
      ctx.moveTo(-6, 5 * lenRatio);
      ctx.lineTo(10, -2);
      ctx.lineTo(11.5, 16 * lenRatio);
      ctx.lineTo(5, 29 * lenRatio);
      ctx.lineTo(-4, 24 * lenRatio);
    } else {
      ctx.moveTo(-10, -1);
      ctx.lineTo(5, 6 * lenRatio);
      ctx.lineTo(3, 25 * lenRatio);
      ctx.lineTo(-7, 29 * lenRatio);
      ctx.lineTo(-11.5, 14 * lenRatio);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp yellow highlight bevel on thigh armor
    ctx.fillStyle = goldLight;
    ctx.beginPath();
    if (isFront) {
      ctx.moveTo(-2, 7 * lenRatio);
      ctx.lineTo(7, 2 * lenRatio);
      ctx.lineTo(6.5, 14 * lenRatio);
      ctx.lineTo(-0.5, 17 * lenRatio);
    } else {
      ctx.moveTo(-8, 2 * lenRatio);
      ctx.lineTo(1, 7 * lenRatio);
      ctx.lineTo(-1, 16 * lenRatio);
      ctx.lineTo(-8.5, 13 * lenRatio);
    }
    ctx.closePath();
    ctx.fill();

    if (pins) drawPin(ctx, 0, 0, 3.2);

    // KNEE PIVOT JOINT (always stays locked to pushed knee tip!)
    ctx.translate(0, effThighLen);
    ctx.rotate(kneeAng - (effHipAng - hipAng));

    // Upper black knee joint pad behind boot top
    ctx.fillStyle = suit;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.8, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tall Crisp White Armored Boot Shin
    ctx.fillStyle = white;
    ctx.beginPath();
    ctx.moveTo(-8.5, 2);
    ctx.quadraticCurveTo(0, 6, 8.8, 1.5);
    ctx.lineTo(7.4, 27);
    ctx.lineTo(-7.2, 27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleek blue-gray cel shadow along inner/right edge of boot
    ctx.fillStyle = whiteShade;
    ctx.beginPath();
    ctx.moveTo(2.4, 4);
    ctx.lineTo(8.3, 2);
    ctx.lineTo(7.0, 26.5);
    ctx.lineTo(1.8, 26.5);
    ctx.closePath();
    ctx.fill();

    // Shield / Hexagonal Golden Knee Guard
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(7.5, -2);
    ctx.lineTo(5.8, 7.5);
    ctx.lineTo(0, 10.2);
    ctx.lineTo(-5.8, 7.5);
    ctx.lineTo(-7.5, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = goldLight;
    ctx.beginPath();
    ctx.moveTo(0, -5.5);
    ctx.lineTo(4.2, -1.5);
    ctx.lineTo(0, 3.5);
    ctx.lineTo(-4.2, -1.5);
    ctx.closePath();
    ctx.fill();

    if (pins) drawPin(ctx, 0, 0, 3.0);

    // ANKLE PIVOT JOINT
    ctx.translate(0.5, 27);
    ctx.rotate(ankAng);

    // Sculpted White Boot Foot pointing cleanly forward-right!
    ctx.fillStyle = white;
    ctx.beginPath();
    ctx.moveTo(-7.5, -1.5);
    ctx.lineTo(8.2, -2);
    ctx.quadraticCurveTo(18.5, 1.5, 20.5, 6.2);
    ctx.quadraticCurveTo(18.5, 8.2, 6, 8.2);
    ctx.lineTo(-8.4, 7.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle boot sole shading
    ctx.fillStyle = whiteShade;
    ctx.beginPath();
    ctx.moveTo(-7.4, 4.6);
    ctx.lineTo(19, 5);
    ctx.lineTo(17, 7.4);
    ctx.lineTo(-7.4, 7.2);
    ctx.closePath();
    ctx.fill();

    if (pins) drawPin(ctx, 0, 0, 2.5);
    ctx.restore();
  };

  // Both legs attached strictly to Pelvis root (NO inverted torso transform!)
  drawArticulatedLeg(false);
  drawArticulatedLeg(true);

  // -------------------------------------------------------------------------
  // 2) TORSO PIVOT (Waist -> Suit -> Belt -> Chest -> Collar -> Pauldrons -> Head -> Arms)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.rotate(j.torsoRot);

  // Pelvis / Hips Suit Block
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.3;
  ctx.lineJoin = 'round';
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(16, -6);
  ctx.lineTo(14, 8);
  ctx.lineTo(0, 14);
  ctx.lineTo(-14, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lean V-taper Upper Torso Undersuit
  ctx.beginPath();
  ctx.moveTo(-14, -5);
  ctx.lineTo(14, -5);
  ctx.lineTo(22, -38);
  ctx.lineTo(-21, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp vertical white hero stripes down BOTH sides of the abdomen
  ctx.fillStyle = white;
  ctx.fillRect(-11.2, -22, 4.2, 18);
  ctx.fillRect(7.4, -22, 4.2, 18);

  // Fluttering Golden Twin-Ribbon Scarf behind neck collar (viewer-left)
  ctx.save();
  ctx.translate(-8, -42);
  const sw1 = Math.sin(j.scarfWave) * 4;
  const sw2 = Math.cos(j.scarfWave * 0.85) * 6;
  ctx.fillStyle = gold;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-18, -11 + sw1, -38, -2 + sw2);
  ctx.lineTo(-30, 8 + sw2 * 0.6);
  ctx.quadraticCurveTo(-14, 0 + sw1 * 0.4, 2, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // White Chest Carapace Armor Plate
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.moveTo(-22, -39);
  ctx.lineTo(22, -39);
  ctx.lineTo(17, -18);
  ctx.lineTo(0, -11);
  ctx.lineTo(-17, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle gray pectoral cel shading inside white chest
  ctx.fillStyle = whiteShade;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.lineTo(0, -14);
  ctx.lineTo(16, -24);
  ctx.lineTo(13, -18);
  ctx.lineTo(0, -12);
  ctx.lineTo(-13, -18);
  ctx.closePath();
  ctx.fill();

  // Golden Chest Trim Band framing the white chest!
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-19, -22);
  ctx.lineTo(0, -10.5);
  ctx.lineTo(19, -22);
  ctx.lineTo(17.5, -16.5);
  ctx.lineTo(0, -7);
  ctx.lineTo(-17.5, -16.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sculpted White Mantle Collar sitting between shoulder pauldrons
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.moveTo(-20, -40);
  ctx.quadraticCurveTo(0, -34, 20, -40);
  ctx.lineTo(12, -30);
  ctx.lineTo(0, -33);
  ctx.lineTo(-12, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Large Iconic Golden Triangular Chest Emblem + Bold Lightning 'S'!
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-13.5, -35);
  ctx.lineTo(13.5, -35);
  ctx.lineTo(0.2, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.moveTo(-9.2, -32.2);
  ctx.lineTo(9.4, -32.2);
  ctx.lineTo(0.2, -17);
  ctx.closePath();
  ctx.fill();
  drawLightningCrest(ctx, 0.2, -26.2, 0.92, gold, goldLight, ink);

  // Flared Golden Wing Shoulder Pauldrons (left & right!)
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  // Viewer-left pauldron
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-7, -38);
  ctx.lineTo(-34, -44);
  ctx.lineTo(-22, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = goldLight;
  ctx.beginPath();
  ctx.moveTo(-10, -38);
  ctx.lineTo(-29, -41.5);
  ctx.lineTo(-20, -31);
  ctx.closePath();
  ctx.fill();

  // Viewer-right pauldron
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(7, -38);
  ctx.lineTo(34, -45);
  ctx.lineTo(22, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = goldLight;
  ctx.beginPath();
  ctx.moveTo(10, -38);
  ctx.lineTo(29, -42);
  ctx.lineTo(20, -31);
  ctx.closePath();
  ctx.fill();

  // Red & Gold Kamen Rider Transformation Belt!
  ctx.fillStyle = beltRed;
  ctx.beginPath();
  ctx.roundRect(-16, -8, 32, 8.2, 3);
  ctx.fill();
  ctx.stroke();
  // Gold belt clasps
  ctx.fillStyle = gold;
  ctx.fillRect(-13, -7.2, 4, 6.6);
  ctx.fillRect(9, -7.2, 4, 6.6);
  ctx.beginPath();
  ctx.arc(0, -3.8, 7.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = goldLight;
  ctx.beginPath();
  ctx.arc(0, -3.8, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawLightningCrest(ctx, 0, -3.8, 0.56, gold, white, ink);

  // Electric Lightning Sparks crackling off BOTH shoulder pauldrons!
  drawShoulderLightning(ctx, -27, -39, -1, t, sparkCol, j.sparkBoost);
  drawShoulderLightning(ctx, 27, -39, 1, t, sparkCol, j.sparkBoost);

  if (pins) drawPin(ctx, 0, -4, 3.2);

  // -------------------------------------------------------------------------
  // 3) HEAD PIVOT (Sleek Black Helmet + Gold Crown Ridge + Twin V-Horns + White Visor)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.translate(1.5, -42);
  ctx.rotate(j.headRot);

  // Black neck guard
  ctx.fillStyle = suit;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.fillRect(-6.5, -4, 13, 8);
  ctx.strokeRect(-6.5, -4, 13, 8);

  // Aerodynamic Black Helmet Dome (3/4 right facing!)
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.quadraticCurveTo(-15.5, -24, -1, -27);
  ctx.quadraticCurveTo(14.5, -25, 14.5, -8);
  ctx.lineTo(10, 2);
  ctx.lineTo(-4, 4);
  ctx.lineTo(-11, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden Ear / Cheek Trim
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-13, -11);
  ctx.lineTo(-8, -14);
  ctx.lineTo(-6, -2);
  ctx.lineTo(-12, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Broad Golden Forehead Crest & Central Nose Bridge
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.lineTo(-1, -21);
  ctx.lineTo(11.5, -18.5);
  ctx.lineTo(13.8, -11);
  ctx.lineTo(9.5, -12.5);
  ctx.lineTo(3, -16.2);
  ctx.lineTo(-4.5, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(2.5, -26.5);
  ctx.lineTo(6.2, -13);
  ctx.lineTo(3.2, -4);
  ctx.lineTo(0.2, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin Sharp Golden V-Horns!
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-6, -21);
  ctx.lineTo(-15, -39);
  ctx.lineTo(-9, -35);
  ctx.lineTo(-1.5, -22.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(5.5, -22);
  ctx.lineTo(12, -37);
  ctx.lineTo(13.5, -32.5);
  ctx.lineTo(9.2, -20.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp Glowing White Visor Eyes
  ctx.save();
  ctx.fillStyle = visorCol;
  ctx.shadowColor = visorCol;
  ctx.shadowBlur = 7;
  ctx.beginPath();
  ctx.moveTo(-7.2, -12.5);
  ctx.lineTo(1.5, -9);
  ctx.lineTo(0.2, -4.5);
  ctx.lineTo(-6.8, -7.8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(5.2, -9.2);
  ctx.lineTo(13, -11.5);
  ctx.lineTo(12.2, -6.8);
  ctx.lineTo(6.0, -4.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (pins) drawPin(ctx, 0, -2, 2.8);
  ctx.restore();

  // -------------------------------------------------------------------------
  // 4) VIEWER'S LEFT ARM (Rear/Right arm crossing down-right toward waist!)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.translate(-17, -28);
  ctx.rotate(j.backShoulder);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.roundRect(-6.5, -3, 13, 21, 5.5);
  ctx.fill();
  ctx.stroke();
  if (pins) drawPin(ctx, 0, 0, 3.0);

  // Elbow Joint
  ctx.translate(0, 17);
  ctx.rotate(j.backElbow);

  // Sleek White Gauntlet Forearm
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.roundRect(-6.2, -2, 12.4, 21, 5.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = whiteShade;
  ctx.fillRect(1.5, 2, 4.2, 16);
  // Gold Forearm Cuff
  ctx.fillStyle = gold;
  ctx.fillRect(-6.8, -2.5, 13.6, 5);
  ctx.strokeRect(-6.8, -2.5, 13.6, 5);
  if (pins) drawPin(ctx, 0, 0, 2.6);

  // Wrist & Clenched Fist (+ optional Shield!)
  ctx.translate(0, 19);
  ctx.rotate(j.backWrist);
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.arc(0, 2, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2.5, 0.4);
  ctx.lineTo(3.2, 0.4);
  ctx.moveTo(-2.5, 3.5);
  ctx.lineTo(3.2, 3.5);
  ctx.stroke();
  if (opts.shield && opts.shield.shape !== 'none') {
    ctx.save();
    ctx.translate(4, 2);
    ctx.fillStyle = opts.shield.primaryColor || gold;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(10, -9);
    ctx.lineTo(9, 7);
    ctx.lineTo(0, 15);
    ctx.lineTo(-9, 7);
    ctx.lineTo(-10, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  if (pins) drawPin(ctx, 0, 0, 2.4);
  ctx.restore();

  // -------------------------------------------------------------------------
  // 5) VIEWER'S RIGHT ARM (Front/Left arm cocked forward toward enemy!)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.translate(17, -28);
  ctx.rotate(j.frontShoulder);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.roundRect(-6.5, -3, 13, 21, 5.5);
  ctx.fill();
  ctx.stroke();
  if (pins) drawPin(ctx, 0, 0, 3.0);

  // Elbow Joint
  ctx.translate(0, 17);
  ctx.rotate(j.frontElbow);

  // Sleek White Gauntlet Forearm
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.roundRect(-6.2, -2, 12.4, 21, 5.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = whiteShade;
  ctx.fillRect(1.5, 2, 4.2, 16);
  // Gold Forearm Cuff
  ctx.fillStyle = gold;
  ctx.fillRect(-6.8, -2.5, 13.6, 5);
  ctx.strokeRect(-6.8, -2.5, 13.6, 5);
  if (pins) drawPin(ctx, 0, 0, 2.6);

  // Wrist & Clenched Fist (+ equipped Weapon!)
  ctx.translate(0, 19);
  ctx.rotate(j.frontWrist);
  drawWeaponOnHand(ctx, weapon, gold);

  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.arc(0, 2, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2.5, 0.4);
  ctx.lineTo(3.2, 0.4);
  ctx.moveTo(-2.5, 3.5);
  ctx.lineTo(3.2, 3.5);
  ctx.stroke();
  if (opts.handGlow) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = opts.handGlow;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(0, 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (pins) drawPin(ctx, 0, 0, 2.4);
  ctx.restore();

  ctx.restore(); // end torso

  // Visible Hip-to-Thigh Ball-Joint Socket Pins drawn ON TOP of pelvis when pins are enabled!
  if (pins) {
    const drawHipSocketPin = (x: number, y: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#22D3EE';
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawHipSocketPin(-11 + j.backHipShiftX, 1);
    drawHipSocketPin(10 + j.frontHipShiftX, 1);
  }

  ctx.restore(); // end pelvis

  // Defensive translucent golden hex-energy shield during Guard / Defend!
  if (state === 'guard') {
    ctx.save();
    ctx.globalAlpha = 0.54 + Math.sin(t * 9) * 0.14;
    ctx.strokeStyle = gold;
    ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(30, -68, 18, 48, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (opts.hurt && Math.floor(t * 24) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, -68, 38, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Front Aura Layer (ground energy arc, crackling lightning arcs, rising sparks wrapping around hero!)
  if (opts.aura) {
    const aura = opts.aura;
    const isDarkCore =
      aura.id === 'aura-void' ||
      aura.auraStyle === 'dark_core_saiyan' ||
      aura.primaryColor === '#09090B' ||
      aura.primaryColor === '#18181B' ||
      aura.primaryColor === '#1C1917';
    ctx.save();
    // Glowing front ground energy arc
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = isDarkCore ? aura.lightningColor : aura.secondaryColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 54 + Math.sin(t * 19) * 4, 9.5, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();

    // Dynamic crackling lightning arcs jumping across armor
    for (let k = 0; k < 2; k++) {
      if (Math.sin(t * 24 + k * 3.1) > -0.35) {
        const side = k === 0 ? -1 : 1;
        const bx = side * (24 + Math.sin(t * 37 + k * 2) * 14);
        const by = -98 + ((Math.floor(t * 14 + k * 7) * 19) % 72);
        ctx.strokeStyle = aura.lightningColor;
        ctx.shadowColor = aura.lightningColor;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - side * 8, by - 14);
        ctx.lineTo(bx + side * 6, by - 3);
        ctx.lineTo(bx - side * 4, by + 8);
        ctx.lineTo(bx + side * 9, by + 22);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowBlur = 0;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // Floating front ki embers
    for (let p = 0; p < 6; p++) {
      const px = Math.sin(t * 3.1 + p * 1.4) * 44;
      const py = -8 - ((t * 95 + p * 23) % 124);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = p % 2 === 0 ? '#FFFFFF' : aura.lightningColor;
      ctx.beginPath();
      ctx.arc(px, py, p % 3 === 0 ? 2.6 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Front roaring Power-Up Burst Arcs & aggressive Lightning Bolts framing the Wayang hero
  if (state === 'powerup') {
    const primary = opts.aura?.primaryColor && opts.aura.primaryColor !== '#09090B'
      ? opts.aura.primaryColor
      : '#FACC15';
    const boltCol = opts.aura?.lightningColor || '#FFFFFF';
    ctx.save();
    // Bright shockwave front ground arc sweeping across boots
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 96 + Math.sin(t * 28) * 6, 13, 0, 0.08, Math.PI - 0.08);
    ctx.stroke();

    // Roaring golden aura heat-rim framing the clenched fists
    const ringR = 132 + Math.sin(t * 19) * 5;
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -64, ringR - 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Jagged high-voltage lightning bolts blasting outward from both clenched fists & sky!
    for (let k = 0; k < 4; k++) {
      const side = k % 2 === 0 ? -1 : 1;
      const baseX = side * (k < 2 ? 38 : 68) + Math.sin(t * 41 + k * 2.1) * 10;
      const baseY = k < 2 ? -54 : -108;
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = boltCol;
      ctx.shadowColor = primary;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(baseX, baseY - 26);
      ctx.lineTo(baseX + side * 12, baseY - 8);
      ctx.lineTo(baseX - side * 8, baseY + 10);
      ctx.lineTo(baseX + side * 14, baseY + 34);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Blazing front streaks shooting upward around the body
    for (let p = 0; p < 10; p++) {
      const px = -56 + p * 12.5 + Math.sin(t * 16 + p) * 3;
      const py = 0 - ((t * 290 + p * 27) % 168);
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = p % 2 === 0 ? '#FFFFFF' : '#FEF08A';
      ctx.fillRect(px, py - 24, 2.2, 26);
    }
    ctx.restore();
  }

  ctx.restore();
}
