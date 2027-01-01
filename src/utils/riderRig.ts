// Lightweight 2D articulated pixel-art Rider Rig system.
// Renders chunky tokusatsu pixel segments driven by joint angles and returns
// EXACT world coordinates for hands/feet/head/belt so hand-anchored skills
// (Chidori, Rasengan, Inferno Palm, Kamehameha, etc.) never detach or float away.

import type { RiderSkin } from '../data/riderRpgData';
import { getOverdriveCharacterStyle } from './overdriveCharacterMode';
import { drawWayangFlashRider } from './wayangFlashRig';

export interface Vec2 {
  x: number;
  y: number;
}

export interface RiderRigPose {
  /** Root hip offset in pixels (added to anchor x, y) */
  hipY?: number;
  /** Whole body lean (radians, positive leans forward/right) */
  bodyLean?: number;
  /** Head tilt relative to torso (radians) */
  headTilt?: number;
  /** Back (left) shoulder angle (radians, 0 = straight down, -PI/2 = right/forward) */
  backShoulder?: number;
  /** Back elbow bend relative to upper arm (radians) */
  backElbow?: number;
  /** Front (right) shoulder angle (radians, 0 = straight down, -PI/2 = right/forward) */
  frontShoulder?: number;
  /** Front elbow bend relative to upper arm (radians) */
  frontElbow?: number;
  /** Back hip angle (radians, 0 = straight down) */
  backHip?: number;
  /** Back knee bend relative to thigh (radians) */
  backKnee?: number;
  /** Front hip angle (radians, 0 = straight down) */
  frontHip?: number;
  /** Front knee bend relative to thigh (radians) */
  frontKnee?: number;
  /** Animation clock for flowing scarf waves */
  t: number;
  /** Scarf wave amplitude multiplier */
  scarfIntensity?: number;
  /** Optional glowing aura behind the rigged Rider */
  auraColor?: string;
  /** Hide equipped weapons & shields (always true for hand-based moves) */
  hideEquipment?: boolean;
  /** Optional scale multiplier (default 1) */
  scale?: number;
  /** Optional horizontal flip (1 = face right, -1 = face left) */
  facing?: 1 | -1;
  /** Optional glowing tint around hands */
  handGlow?: string;
}

export interface RiderRigJoints {
  hip: Vec2;
  chest: Vec2;
  head: Vec2;
  leftHand: Vec2;  // back arm hand
  rightHand: Vec2; // front arm hand
  leftFoot: Vec2;
  rightFoot: Vec2;
}

function drawSegment(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  angle: number,
  length: number,
  thickness: number,
  colorMain: string,
  colorHighlight?: string
): Vec2 {
  const bx = ax + Math.sin(angle) * length;
  const by = ay + Math.cos(angle) * length;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(-angle);
  ctx.fillStyle = colorMain;
  ctx.fillRect(Math.round(-thickness / 2), -1, Math.round(thickness), Math.round(length + 2));
  if (colorHighlight) {
    ctx.fillStyle = colorHighlight;
    ctx.fillRect(Math.round(-thickness / 2 + 1), 0, Math.max(1, Math.round(thickness * 0.45)), Math.round(length));
  }
  ctx.restore();
  return { x: bx, y: by };
}

/**
 * Draws an articulated pixel-art Rider at world anchor (x, y = hip center)
 * and returns exact world-space coordinates for hands, feet, head, and chest.
 */
export function drawRiggedRider(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  skin: RiderSkin,
  pose: RiderRigPose
): RiderRigJoints {
  const p = skin.palette;
  const scale = pose.scale ?? 1;
  const facing = pose.facing ?? 1;
  const hipOffsetY = pose.hipY ?? 0;
  const lean = pose.bodyLean ?? 0;
  const headTilt = pose.headTilt ?? 0;
  const t = pose.t;
  const scarfAmp = pose.scarfIntensity ?? 1;

  if (getOverdriveCharacterStyle() === 'wayang') {
    const sc = scale * 0.44;
    const pelvisWorldX = anchorX;
    const pelvisWorldY = anchorY + hipOffsetY * scale;
    const footY = pelvisWorldY + 62 * sc;

    const torsoRot = pose.bodyLean ?? 0;
    const headRot = pose.headTilt ?? 0;
    // Negate rig limb angles to match Wayang Canvas 2D rotate(+a) sign convention
    const bSh = -(pose.backShoulder ?? -0.45);
    const bEl = -(pose.backElbow ?? 0.5);
    const fSh = -(pose.frontShoulder ?? 0.7);
    const fEl = -(pose.frontElbow ?? 0.5);
    const bHip = -(pose.backHip ?? -0.18);
    const bKn = -(pose.backKnee ?? -0.2);
    const fHip = -(pose.frontHip ?? 0.18);
    const fKn = -(pose.frontKnee ?? -0.15);

    // Optional soft aura glow behind the Wayang rig matching pose.auraColor
    if (pose.auraColor) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(
        pelvisWorldX,
        pelvisWorldY - 10 * sc,
        4 * sc,
        pelvisWorldX,
        pelvisWorldY - 10 * sc,
        92 * sc
      );
      g.addColorStop(0, 'rgba(255,255,255,0.75)');
      g.addColorStop(0.45, pose.auraColor);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pelvisWorldX, pelvisWorldY - 10 * sc, 92 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawWayangFlashRider(ctx, pelvisWorldX, footY, skin, null, t, {
      pose: 'idle',
      scale: sc,
      facing,
      handGlow: pose.handGlow,
      exactJoints: {
        pelvisX: 0,
        pelvisY: 0,
        torsoRot,
        headRot,
        backHip: bHip,
        backKnee: bKn,
        backAnkle: -(bHip + bKn) * 0.35,
        frontHip: fHip,
        frontKnee: fKn,
        frontAnkle: -(fHip + fKn) * 0.35,
        backShoulder: bSh,
        backElbow: bEl,
        backWrist: 0,
        frontShoulder: fSh,
        frontElbow: fEl,
        frontWrist: 0,
        capeSwing: Math.max(-0.35, Math.min(0.45, torsoRot * 0.5 + Math.sin(t * 9) * 0.12)),
        scarfWave: t * (7.5 + scarfAmp * 4.5),
        sparkBoost: pose.auraColor ? 1.85 : 1.15,
      },
    });

    // Exact forward kinematics matching Wayang bone hierarchy
    const rotVec = (vx: number, vy: number, a: number): Vec2 => ({
      x: vx * Math.cos(a) - vy * Math.sin(a),
      y: vx * Math.sin(a) + vy * Math.cos(a),
    });
    const toWorldW = (lx: number, ly: number): Vec2 => ({
      x: pelvisWorldX + lx * facing * sc,
      y: pelvisWorldY + ly * sc,
    });

    const chestL = rotVec(0, -24, torsoRot);
    const headL = rotVec(0, -52, torsoRot + headRot * 0.4);

    const bShL = rotVec(-17, -28, torsoRot);
    const bElVec = rotVec(0, 17, torsoRot + bSh);
    const bHandVec = rotVec(0, 21, torsoRot + bSh + bEl);
    const bHandL = { x: bShL.x + bElVec.x + bHandVec.x, y: bShL.y + bElVec.y + bHandVec.y };

    const fShL = rotVec(17, -28, torsoRot);
    const fElVec = rotVec(0, 17, torsoRot + fSh);
    const fHandVec = rotVec(0, 21, torsoRot + fSh + fEl);
    const fHandL = { x: fShL.x + fElVec.x + fHandVec.x, y: fShL.y + fElVec.y + fHandVec.y };

    const bTh = rotVec(0, 30, bHip);
    const bSn = rotVec(0, 30, bHip + bKn);
    const bFootL = { x: -11 + bTh.x + bSn.x, y: 1 + bTh.y + bSn.y };

    const fTh = rotVec(0, 30, fHip);
    const fSn = rotVec(0, 30, fHip + fKn);
    const fFootL = { x: 10 + fTh.x + fSn.x, y: 1 + fTh.y + fSn.y };

    return {
      hip: toWorldW(0, 0),
      chest: toWorldW(chestL.x, chestL.y),
      head: toWorldW(headL.x, headL.y),
      leftHand: toWorldW(bHandL.x, bHandL.y),
      rightHand: toWorldW(fHandL.x, fHandL.y),
      leftFoot: toWorldW(bFootL.x, bFootL.y),
      rightFoot: toWorldW(fFootL.x, fFootL.y),
    };
  }

  // Limb segment lengths (unscaled local pixel units)
  const TORSO_LEN = 16;
  const UPPER_ARM = 9;
  const FORE_ARM = 9;
  const THIGH = 11;
  const SHIN = 11;

  // Convert local point to world coords
  const toWorld = (lx: number, ly: number): Vec2 => ({
    x: anchorX + lx * facing * scale,
    y: anchorY + (hipOffsetY + ly) * scale,
  });

  // Compute exact joint locations mathematically first
  const hipL: Vec2 = { x: 0, y: 0 };
  const shoulderL: Vec2 = {
    x: Math.sin(lean) * (TORSO_LEN - 2),
    y: -Math.cos(lean) * (TORSO_LEN - 2),
  };
  const headL: Vec2 = {
    x: shoulderL.x + Math.sin(lean + headTilt) * 8,
    y: shoulderL.y - Math.cos(lean + headTilt) * 8,
  };

  // Back arm angles (relative to straight-down = 0, positive = forward/right)
  const bSh = pose.backShoulder ?? -0.45;
  const bEl = bSh + (pose.backElbow ?? 0.5);
  const bElbowL = {
    x: shoulderL.x - 2 + Math.sin(bSh) * UPPER_ARM,
    y: shoulderL.y + Math.cos(bSh) * UPPER_ARM,
  };
  const bHandL = {
    x: bElbowL.x + Math.sin(bEl) * FORE_ARM,
    y: bElbowL.y + Math.cos(bEl) * FORE_ARM,
  };

  // Front arm angles
  const fSh = pose.frontShoulder ?? 0.7;
  const fEl = fSh + (pose.frontElbow ?? 0.5);
  const fElbowL = {
    x: shoulderL.x + 2 + Math.sin(fSh) * UPPER_ARM,
    y: shoulderL.y + Math.cos(fSh) * UPPER_ARM,
  };
  const fHandL = {
    x: fElbowL.x + Math.sin(fEl) * FORE_ARM,
    y: fElbowL.y + Math.cos(fEl) * FORE_ARM,
  };

  // Back & Front legs
  const bHip = pose.backHip ?? -0.18;
  const bKn = bHip + (pose.backKnee ?? -0.2);
  const bKneeL = {
    x: -2 + Math.sin(bHip) * THIGH,
    y: 1 + Math.cos(bHip) * THIGH,
  };
  const bFootL = {
    x: bKneeL.x + Math.sin(bKn) * SHIN,
    y: bKneeL.y + Math.cos(bKn) * SHIN,
  };

  const fHip = pose.frontHip ?? 0.18;
  const fKn = fHip + (pose.frontKnee ?? -0.15);
  const fKneeL = {
    x: 2 + Math.sin(fHip) * THIGH,
    y: 1 + Math.cos(fHip) * THIGH,
  };
  const fFootL = {
    x: fKneeL.x + Math.sin(fKn) * SHIN,
    y: fKneeL.y + Math.cos(fKn) * SHIN,
  };

  // ---- Draw Rig ----
  ctx.save();
  ctx.translate(Math.round(anchorX), Math.round(anchorY + hipOffsetY * scale));
  ctx.scale(facing * scale, scale);

  // Optional energy aura halo behind Rider
  if (pose.auraColor) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const ang = t * 4.2 + (Math.PI * 2 * i) / 6;
      const fx = Math.cos(ang) * 18;
      const fy = -8 + Math.sin(ang) * 24;
      ctx.fillStyle = i % 2 === 0 ? pose.auraColor : '#FFFFFF';
      ctx.globalAlpha = 0.5;
      ctx.fillRect(Math.round(fx - 3), Math.round(fy - 7), 6, 15);
    }
    const g = ctx.createRadialGradient(0, -8, 4, 0, -8, 40);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.4, pose.auraColor);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -8, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Flowing multi-segment scarf billowing behind shoulder
  const sw1 = Math.sin(t * 20) * 4 * scarfAmp;
  const sw2 = Math.cos(t * 24) * 5.5 * scarfAmp;
  const sw3 = Math.sin(t * 17 + 1.1) * 6.5 * scarfAmp;
  ctx.fillStyle = p.scarfShade;
  ctx.fillRect(Math.round(shoulderL.x - 42), Math.round(shoulderL.y - 2 + sw3), 18, 5);
  ctx.fillRect(Math.round(shoulderL.x - 28), Math.round(shoulderL.y - 1 + sw2), 16, 5);
  ctx.fillStyle = p.scarf;
  ctx.fillRect(Math.round(shoulderL.x - 36), Math.round(shoulderL.y - 3 + sw2), 17, 4);
  ctx.fillRect(Math.round(shoulderL.x - 16), Math.round(shoulderL.y - 2 + sw1 * 0.4), 16, 5);
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(Math.round(shoulderL.x - 40), Math.round(shoulderL.y - 2 + sw3), 7, 2);

  // 1. Back Leg
  drawSegment(ctx, -2, 1, bHip, THIGH, 6, p.suitDark, p.armorShade);
  drawSegment(ctx, bKneeL.x, bKneeL.y, bKn, SHIN, 6, p.armorShade, p.armorMain);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(Math.round(bFootL.x - 3), Math.round(bFootL.y - 1), 8, 5);
  ctx.fillStyle = p.whiteTrim;
  ctx.fillRect(Math.round(bFootL.x - 2), Math.round(bFootL.y), 4, 2);

  // 2. Back Arm
  drawSegment(ctx, shoulderL.x - 2, shoulderL.y, bSh, UPPER_ARM, 5, p.suitDark, p.armorShade);
  drawSegment(ctx, bElbowL.x, bElbowL.y, bEl, FORE_ARM, 5, p.armorShade, p.whiteTrim);
  ctx.fillStyle = p.whiteTrim;
  ctx.fillRect(Math.round(bHandL.x - 3), Math.round(bHandL.y - 3), 6, 6);

  // 3. Front Leg
  drawSegment(ctx, 2, 1, fHip, THIGH, 6, p.suitDark, p.armorMain);
  drawSegment(ctx, fKneeL.x, fKneeL.y, fKn, SHIN, 6, p.armorMain, p.armorHighlight);
  ctx.fillStyle = '#18181B';
  ctx.fillRect(Math.round(fFootL.x - 3), Math.round(fFootL.y - 1), 8, 5);
  ctx.fillStyle = p.whiteTrim;
  ctx.fillRect(Math.round(fFootL.x - 2), Math.round(fFootL.y), 4, 2);

  // 4. Torso & Armor Chestplate
  ctx.save();
  ctx.rotate(lean);
  ctx.fillStyle = p.suitDark;
  ctx.fillRect(-7, -TORSO_LEN, 14, TORSO_LEN + 2);
  ctx.fillStyle = p.armorMain;
  ctx.fillRect(-8, -TORSO_LEN, 16, 11);
  ctx.fillStyle = p.armorHighlight;
  ctx.fillRect(-6, -TORSO_LEN, 12, 3);
  ctx.fillStyle = p.whiteTrim;
  ctx.fillRect(-2, -TORSO_LEN + 3, 4, 6);
  // Rider Belt
  ctx.fillStyle = p.beltBand;
  ctx.fillRect(-7, -3, 14, 5);
  ctx.fillStyle = p.visorGlow;
  ctx.fillRect(-3, -3, 6, 5);
  ctx.restore();

  // 5. Head & Glowing Visor
  ctx.save();
  ctx.translate(Math.round(headL.x), Math.round(headL.y));
  ctx.rotate(lean + headTilt);
  ctx.fillStyle = p.armorMain;
  ctx.fillRect(-7, -7, 14, 13);
  ctx.fillStyle = p.armorHighlight;
  ctx.fillRect(-5, -7, 10, 3);
  ctx.fillStyle = p.visor;
  ctx.fillRect(-1, -3, 8, 5);
  ctx.fillStyle = p.visorGlow;
  ctx.fillRect(1, -2, 5, 3);
  // Small crest horn
  ctx.fillStyle = p.whiteTrim;
  ctx.fillRect(-2, -10, 4, 3);
  ctx.restore();

  // 6. Front Arm
  drawSegment(ctx, shoulderL.x + 2, shoulderL.y, fSh, UPPER_ARM, 5.5, p.suitDark, p.armorMain);
  drawSegment(ctx, fElbowL.x, fElbowL.y, fEl, FORE_ARM, 5.5, p.armorMain, p.armorHighlight);
  ctx.fillStyle = p.whiteTrim;
  ctx.fillRect(Math.round(fHandL.x - 3), Math.round(fHandL.y - 3), 6, 6);

  // Optional hand glow right on palms
  if (pose.handGlow) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = pose.handGlow;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(fHandL.x, fHandL.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  return {
    hip: toWorld(hipL.x, hipL.y),
    chest: toWorld(shoulderL.x, shoulderL.y + 4),
    head: toWorld(headL.x, headL.y),
    leftHand: toWorld(bHandL.x, bHandL.y),
    rightHand: toWorld(fHandL.x, fHandL.y),
    leftFoot: toWorld(bFootL.x, bFootL.y),
    rightFoot: toWorld(fFootL.x, fFootL.y),
  };
}
