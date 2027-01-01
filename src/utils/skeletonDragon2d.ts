import type { HdDragonPose } from './portalDragonRenderer';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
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

// Fossil ivory palette inspired by the user's 5 multi-angle museum skull reference photos
const BONE_OUTLINE = '#201914';
const BONE_HI = '#F4ECDC';
const BONE_LIGHT = '#E4D8C1';
const BONE_MID = '#CBBBA0';
const BONE_DARK = '#9C8A6D';
const BONE_DEEP = '#6E5E47';
const BONE_BACK_HI = '#B9AA8E';
const BONE_BACK_MID = '#8E7D63';
const BONE_BACK_DARK = '#5F513D';
const CAVITY = '#120E0B';
const SPECTRAL_GLOW = '#38BDF8';
const SPECTRAL_BRIGHT = '#BAE6FD';
const SPECTRAL_DARK = 'rgba(14, 116, 144, 0.28)';

/** Draws an articulated skeletal bone shaft with flared joint condyles and crisp ridge highlight. */
function drawBoneShaft(
  ctx: CanvasRenderingContext2D,
  p1: [number, number],
  p2: [number, number],
  thick: number,
  isBack = false
) {
  const fill = isBack ? BONE_BACK_MID : BONE_LIGHT;
  const hi = isBack ? BONE_BACK_HI : BONE_HI;
  const dark = isBack ? BONE_BACK_DARK : BONE_DARK;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = BONE_OUTLINE;
  ctx.lineWidth = thick + 4.2;
  ctx.beginPath();
  ctx.moveTo(p1[0], p1[1]);
  ctx.lineTo(p2[0], p2[1]);
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = thick;
  ctx.stroke();

  // Offset highlight along upper edge of bone
  ctx.strokeStyle = hi;
  ctx.lineWidth = Math.max(1.5, thick * 0.36);
  ctx.beginPath();
  ctx.moveTo(p1[0], p1[1] - Math.max(1, thick * 0.2));
  ctx.lineTo(p2[0], p2[1] - Math.max(1, thick * 0.2));
  ctx.stroke();

  // Joint condyle caps at both ends
  for (const [jx, jy] of [p1, p2]) {
    ctx.fillStyle = BONE_OUTLINE;
    ctx.beginPath();
    ctx.arc(jx, jy, thick * 0.62 + 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(jx, jy, thick * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.arc(jx - 1, jy - 1, thick * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draws a massive skeletal bat-dragon wing matching drawHdPixelDragon's colossal silhouette, with tattered spectral wisps! */
function drawSkeletonWing(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  scale: number,
  flapAngle: number,
  spread: number,
  isBackWing: boolean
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

  // Subtle tattered spectral membrane wisps ONLY near wrist/inner edge so the wing unmistakably reads as pure skeleton!
  const drawTatteredWisp = (a: [number, number], b: [number, number], c: [number, number], alpha: number) => {
    const mid: [number, number] = [(b[0] + c[0]) * 0.5 + 22, (b[1] + c[1]) * 0.5 - 26];
    const bShort: [number, number] = [lerp(a[0], b[0], 0.68), lerp(a[1], b[1], 0.68)];
    const cShort: [number, number] = [lerp(a[0], c[0], 0.62), lerp(a[1], c[1], 0.62)];
    ctx.save();
    ctx.globalAlpha = alpha;
    pPoly(ctx, [a, bShort, mid, cShort], isBackWing ? '#164E63' : '#0E7490', SPECTRAL_DARK, 1.5);
    ctx.restore();
  };

  drawTatteredWisp(wrist, tip1, tip2, isBackWing ? 0.16 : 0.24);
  drawTatteredWisp(wrist, tip2, tip3, isBackWing ? 0.14 : 0.21);
  drawTatteredWisp(wrist, tip3, tip4, isBackWing ? 0.12 : 0.18);

  // Articulated skeletal wing arm & 4 elongated curved finger bones
  drawBoneShaft(ctx, shoulder, elbow, 10, isBackWing);
  drawBoneShaft(ctx, elbow, wrist, 8.5, isBackWing);

  const fingers: [[number, number], number][] = [
    [tip1, 5.8],
    [tip2, 5.0],
    [tip3, 4.4],
    [tip4, 3.8],
  ];
  for (const [tip, w] of fingers) {
    // Mid-phalange knuckle for authentic anatomical dragon-wing articulation
    const knuckle: [number, number] = [
      lerp(wrist[0], tip[0], 0.48) - 6,
      lerp(wrist[1], tip[1], 0.48) - 8,
    ];
    drawBoneShaft(ctx, wrist, knuckle, w, isBackWing);
    drawBoneShaft(ctx, knuckle, tip, Math.max(2.6, w * 0.72), isBackWing);
  }

  // Sharp forward-curving hooked wing-thumb claw
  pPoly(
    ctx,
    [
      [wrist[0] - 3, wrist[1] - 4],
      [wrist[0] + 10, wrist[1] - 28],
      [wrist[0] + 22, wrist[1] - 18],
      [wrist[0] + 12, wrist[1] - 16],
      [wrist[0] + 10, wrist[1] - 2],
    ],
    isBackWing ? BONE_BACK_HI : BONE_HI,
    BONE_OUTLINE,
    2.4
  );

  ctx.restore();
}

/**
 * Museum-grade ancient dragon skull matching the user's 5 multi-angle reference photos:
 * - Paired sweeping ringed/annulated lyre horns
 * - Faceted ivory cranium with cranial suture crease cracks
 * - Flared forward-pointing nasal crest spine
 * - Deep hollow orbital cavity with glowing spectral cyan ember eye
 * - Side nostril aperture & antorbital fenestra
 * - Zygomatic cheek arch & rearward temporal spike
 * - Hinged lower mandible with descending angular spike & interlocking curved fangs
 */
function drawMuseumDragonSkull(
  ctx: CanvasRenderingContext2D,
  nx: number,
  ny: number,
  scale: number,
  headAngle: number,
  jawOpen: number,
  glowIntensity: number,
  t: number
) {
  ctx.save();
  ctx.translate(Math.round(nx), Math.round(ny));
  ctx.scale(scale, scale);
  ctx.rotate(headAngle);

  const open = clamp01(jawOpen);

  // 1. Far Ringed Sweeping Lyre Horn (arching outward/back/up!)
  const farHorn: [number, number][] = [
    [-6, -24],
    [-26, -42],
    [-46, -66],
    [-58, -94],
    [-54, -102],
    [-40, -76],
    [-18, -48],
    [0, -24],
  ];
  pPoly(ctx, farHorn, BONE_BACK_MID, BONE_OUTLINE, 2.8);
  for (let r = 0; r < 6; r++) {
    const f = 0.12 + r * 0.13;
    const rx = lerp(-12, -48, f);
    const ry = lerp(-34, -84, f);
    pRect(ctx, rx - 4, ry - 2, 10, 3, BONE_BACK_DARK);
  }

  // 2. Near Massive Ringed Sweeping Lyre Horn (iconic silhouette from all 5 photos!)
  const nearHorn: [number, number][] = [
    [-18, -22],
    [-44, -36],
    [-68, -62],
    [-78, -98],
    [-71, -108],
    [-54, -74],
    [-30, -48],
    [-8, -20],
  ];
  pPoly(ctx, nearHorn, BONE_MID, BONE_OUTLINE, 3.0);
  // Bright ivory upper horn curve
  pPoly(
    ctx,
    [[-16, -25], [-42, -40], [-64, -64], [-74, -98], [-62, -72], [-34, -46]],
    BONE_HI
  );
  // Sculpted annulated ring bands thickest near horn collar base
  for (let r = 0; r < 8; r++) {
    const f = 0.08 + r * 0.11;
    const rx = lerp(-20, -67, f);
    const ry = lerp(-28, -86, f);
    const rw = lerp(14, 5, f);
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(-0.62 - f * 0.35);
    pRect(ctx, -rw * 0.5, -2, rw, 3.2, BONE_DEEP);
    pRect(ctx, -rw * 0.5, 1.2, rw, 2, BONE_HI);
    ctx.restore();
  }
  // Cylindrical horn socket collar on cranium
  pPoly(ctx, [[-26, -18], [-12, -30], [-2, -22], [-14, -8]], BONE_LIGHT, BONE_OUTLINE, 2.4);

  // 3. Rearward Zygomatic Temporal Spikes (matching 3/4 & side profile photos!)
  pPoly(ctx, [[-20, -6], [-48, -14], [-30, 3]], BONE_MID, BONE_OUTLINE, 2.4);
  pPoly(ctx, [[-18, 4], [-44, 6], [-24, 15]], BONE_LIGHT, BONE_OUTLINE, 2.4);

  // 4. Articulated Hinged Lower Bone Mandible + Signature Descending Angular Spike!
  ctx.save();
  ctx.translate(-6, 5);
  ctx.rotate(open * 0.58);
  // Main curved dentary jawbone
  pPoly(
    ctx,
    [[-12, -6], [-2, -2], [44, 2], [50, 10], [36, 15], [4, 14], [-10, 12], [-18, 4]],
    BONE_LIGHT,
    BONE_OUTLINE,
    2.8
  );
  // Recessed inner mandible fenestra hollow
  pPoly(ctx, [[-2, 3], [16, 4], [14, 10], [-2, 10]], CAVITY);
  // Chin angular keel highlight
  pPoly(ctx, [[16, 9], [46, 8], [36, 14], [14, 13]], BONE_MID);
  // Iconic descending angular mandible fang spike at hinge (from image_d7d499b8.png!)
  pPoly(ctx, [[-10, 10], [-18, 28], [-2, 13]], BONE_LIGHT, BONE_OUTLINE, 2.5);
  pPoly(ctx, [[-10, 12], [-15, 24], [-6, 13]], BONE_HI);
  // Interlocking lower bone fangs
  for (let f = 0; f < 6; f++) {
    const fx = 10 + f * 6.8;
    const fh = f === 5 ? 11 : f === 4 ? 8 : 6 + (f % 2) * 2;
    pPoly(ctx, [[fx, 1], [fx + 2.8, -fh], [fx + 5.6, 1]], BONE_HI, BONE_OUTLINE, 1.4);
  }
  ctx.restore();

  // 5. Eerie spectral breath charge glow inside open jaws
  if (open > 0.14) {
    const g = ctx.createRadialGradient(24, 6, 2, 26, 6, 26 * glowIntensity);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.38, SPECTRAL_BRIGHT);
    g.addColorStop(0.76, SPECTRAL_GLOW);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(26, 6, 26 * glowIntensity, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Sculpted Faceted Ivory Cranium & Elongated Tapered Snout Bridge
  pPoly(
    ctx,
    [[-26, -12], [-16, -28], [14, -24], [46, -14], [58, -3], [52, 7], [10, 8], [-18, 8]],
    BONE_LIGHT,
    BONE_OUTLINE,
    3.0
  );
  // Faceted upper forehead highlight plate
  pPoly(
    ctx,
    [[-12, -25], [14, -22], [42, -13], [50, -6], [16, -9], [-8, -14]],
    BONE_HI
  );
  // Cranial suture Y-crack lines across forehead dome (matching front/3-4 photos!)
  ctx.save();
  ctx.strokeStyle = BONE_DEEP;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -22);
  ctx.lineTo(4, -18);
  ctx.lineTo(18, -21);
  ctx.moveTo(4, -18);
  ctx.lineTo(14, -10);
  ctx.moveTo(22, -17);
  ctx.lineTo(28, -4);
  ctx.stroke();
  ctx.restore();

  // Overhanging pointed **nasal horn crest** pointing straight forward over nostrils!
  pPoly(
    ctx,
    [[34, -15], [58, -17], [46, -9]],
    BONE_HI,
    BONE_OUTLINE,
    2.2
  );

  // Dark hollowed front nostril aperture + side antorbital fenestra opening (from reference photos!)
  pPoly(ctx, [[43, -9], [52, -7], [51, -2], [43, -3]], CAVITY, BONE_DEEP, 1.2);
  pPoly(ctx, [[27, -8], [36, -9], [35, -1], [27, -2]], CAVITY, BONE_DEEP, 1.2);

  // Upper jaw serrated fang row (massive overhanging anterior canine!)
  const upperFangs = [
    { x: 10, h: 7 },
    { x: 18, h: 7 },
    { x: 26, h: 8 },
    { x: 34, h: 9 },
    { x: 41, h: 14 }, // iconic oversized anterior dragon canine!
    { x: 48, h: 9 },
  ];
  for (const uf of upperFangs) {
    pPoly(
      ctx,
      [[uf.x, 6], [uf.x + 2.8, 6 + uf.h], [uf.x + 5.8, 6]],
      BONE_HI,
      BONE_OUTLINE,
      1.5
    );
  }

  // Deep hollowed orbital eye cavity beneath armored supraorbital brow ridge!
  pPoly(ctx, [[-4, -16], [15, -19], [23, -10], [16, -3], [0, -5]], CAVITY, BONE_OUTLINE, 2.2);
  // Overhanging sculpted brow ridge
  pPoly(ctx, [[-8, -17], [16, -22], [24, -15], [14, -14], [-4, -13]], BONE_HI, BONE_OUTLINE, 1.8);
  // Spectral cyan ember eye floating inside dark hollow skull socket!
  const eyePulse = 0.72 + Math.sin(t * 9) * 0.28 + Math.min(0.4, glowIntensity * 0.2);
  ctx.save();
  ctx.globalAlpha = clamp01(eyePulse);
  const eyeG = ctx.createRadialGradient(11, -10, 1, 11, -10, 9);
  eyeG.addColorStop(0, '#FFFFFF');
  eyeG.addColorStop(0.45, SPECTRAL_GLOW);
  eyeG.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = eyeG;
  ctx.beginPath();
  ctx.arc(11, -10, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  pRect(ctx, 8, -12, 6, 4, '#FFFFFF');

  ctx.restore();
}

/**
 * Full colossal articulated 4-legged **ANCIENT SKELETON / BONE DRAGON** matching the exact
 * scale, presence, and pose of `drawHdPixelDragon` (image_73aad8e8.png), made ENTIRELY of ancient ivory bone!
 */
export function drawHdSkeletonDragon(
  ctx: CanvasRenderingContext2D,
  pose: HdDragonPose,
  t: number
) {
  ctx.save();
  ctx.translate(Math.round(pose.x), Math.round(pose.y));
  ctx.scale(pose.scale, pose.scale);
  ctx.rotate(pose.bodyLean);

  // 1. Back Massive Skeletal Bat-Dragon Wing
  drawSkeletonWing(ctx, -8, -42, 0.88, -0.25 + pose.wingFlap * 0.22, pose.wingSpread, true);

  // 2. Long Articulated Spiked Caudal Bone Tail (tapering individual vertebrae!)
  const tailSegs = 16;
  for (let i = tailSegs; i >= 0; i--) {
    const f = i / tailSegs;
    const tx = -26 - i * 11 + Math.sin(pose.tailCoil * 2 + i * 0.35 + t * 4) * (f * 26);
    const ty = 46 - Math.sin(f * Math.PI * 1.15) * (36 * pose.tailCoil) + f * 10;
    const rad = lerp(16, 4, f);

    if (pose.emergeClip && i > 11) {
      ctx.globalAlpha = clamp01(1 - (i - 11) / 6);
    }

    // Rear dorsal neural spike on each vertebra
    if (i > 0 && i < tailSegs) {
      pPoly(
        ctx,
        [[tx - 3, ty - rad * 0.6], [tx - 9, ty - rad * 1.75], [tx + 4, ty - rad * 0.5]],
        i % 2 === 0 ? BONE_LIGHT : BONE_MID,
        BONE_OUTLINE,
        1.8
      );
    }
    if (i === tailSegs) {
      // Sharp diamond spear bone tail tip
      pPoly(
        ctx,
        [[tx, ty], [tx - 24, ty - 7], [tx - 16, ty + 1], [tx - 22, ty + 10]],
        BONE_HI,
        BONE_OUTLINE,
        2.2
      );
    } else {
      // Hourglass vertebra centrum
      pPoly(
        ctx,
        [
          [tx - rad * 0.85, ty - rad * 0.55],
          [tx + rad * 0.85, ty - rad * 0.55],
          [tx + rad * 0.65, ty],
          [tx + rad * 0.85, ty + rad * 0.55],
          [tx - rad * 0.85, ty + rad * 0.55],
          [tx - rad * 0.65, ty],
        ],
        i % 2 === 0 ? BONE_LIGHT : BONE_MID,
        BONE_OUTLINE,
        2.0
      );
      pRect(ctx, tx - rad * 0.45, ty - rad * 0.35, rad * 0.9, Math.max(2, rad * 0.25), BONE_HI);
    }
  }
  ctx.globalAlpha = 1;

  // 3. Far Skeletal Hind Leg & Far Forelimb (dark aged bone depth!)
  drawBoneShaft(ctx, [-26, 20], [-48, 46], 9, true);
  drawBoneShaft(ctx, [-48, 46], [-36, 74], 7.5, true);
  for (let c = 0; c < 3; c++) {
    pPoly(ctx, [[-34 + c * 7, 74], [-22 + c * 9, 82], [-36 + c * 7, 81]], BONE_BACK_HI, BONE_OUTLINE, 1.5);
  }

  drawBoneShaft(ctx, [28, 12], [44, 34], 8, true);
  drawBoneShaft(ctx, [44, 34], [54, 58], 6.5, true);
  for (let c = 0; c < 3; c++) {
    pPoly(ctx, [[50 + c * 5, 58 + c * 1.5], [62 + c * 6, 66 + c * 1.5], [48 + c * 5, 64 + c * 1.5]], BONE_BACK_HI, BONE_OUTLINE, 1.5);
  }

  // 4. EXPOSED THORACIC RIBCAGE + DORSAL SPINE + PELVIS + STERNUM + SPECTRAL SOUL CORE!
  // Winged pelvic ilium bone frame anchoring hind legs & tail
  pPoly(
    ctx,
    [[-44, 18], [-12, 16], [-6, 42], [-28, 48], [-48, 36]],
    BONE_MID,
    BONE_OUTLINE,
    2.6
  );
  pPoly(ctx, [[-36, 24], [-18, 22], [-18, 34], [-34, 34]], CAVITY);

  // Subtle eerie spectral soul orb flickering inside the hollow ribcage!
  const corePulse = 0.55 + Math.sin(t * 6.5) * 0.2 + Math.min(0.3, pose.glowIntensity * 0.15);
  ctx.save();
  ctx.globalAlpha = clamp01(corePulse);
  const coreG = ctx.createRadialGradient(4, 12, 3, 4, 12, 34);
  coreG.addColorStop(0, '#FFFFFF');
  coreG.addColorStop(0.35, SPECTRAL_GLOW);
  coreG.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = coreG;
  ctx.beginPath();
  ctx.arc(4, 12, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Arched dorsal spine vertebrae along the dragon's back (with tall neural spines!)
  for (let v = 0; v < 8; v++) {
    const f = v / 7;
    const vx = lerp(-34, 24, f);
    const vy = lerp(22, -32, f) - Math.sin(f * Math.PI) * 14;
    // Tall swept dorsal spine
    pPoly(
      ctx,
      [[vx - 5, vy - 4], [vx - 16, vy - 28 + Math.abs(f - 0.45) * 14], [vx + 6, vy - 2]],
      v % 2 === 0 ? BONE_LIGHT : BONE_MID,
      BONE_OUTLINE,
      2.0
    );
    // Vertebral centrum
    pPoly(
      ctx,
      [[vx - 8, vy - 7], [vx + 8, vy - 7], [vx + 8, vy + 7], [vx - 8, vy + 7]],
      BONE_LIGHT,
      BONE_OUTLINE,
      2.2
    );
  }

  // 8 Individually curved thoracic ivory ribs framing empty hollow interior!
  for (let r = 0; r < 8; r++) {
    const f = r / 7;
    const rx = lerp(-24, 26, f);
    const ryTop = lerp(12, -30, f) - Math.sin(f * Math.PI) * 10;
    const ribLen = lerp(28, 68, Math.sin(f * Math.PI * 0.85 + 0.25));
    const ribOut = lerp(10, 22, Math.sin(f * Math.PI));

    ctx.save();
    ctx.strokeStyle = BONE_OUTLINE;
    ctx.lineWidth = r >= 2 && r <= 6 ? 10 : 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx, ryTop);
    ctx.quadraticCurveTo(rx + ribOut, ryTop + ribLen * 0.55, rx + 12, ryTop + ribLen);
    ctx.stroke();

    ctx.strokeStyle = r % 2 === 0 ? BONE_HI : BONE_LIGHT;
    ctx.lineWidth = r >= 2 && r <= 6 ? 5.6 : 4.4;
    ctx.stroke();

    ctx.strokeStyle = BONE_MID;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rx + 2, ryTop + 2);
    ctx.quadraticCurveTo(rx + ribOut + 2, ryTop + ribLen * 0.55, rx + 13, ryTop + ribLen - 2);
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted bladed sternum bone keel running down the front chest!
  pPoly(
    ctx,
    [[34, -22], [44, -10], [42, 34], [28, 52], [18, 42], [28, 20]],
    BONE_LIGHT,
    BONE_OUTLINE,
    2.6
  );
  pPoly(ctx, [[34, -18], [41, -8], [39, 30], [28, 46]], BONE_HI);

  // Broad winged shoulder scapula bone
  pPoly(
    ctx,
    [[-12, -26], [10, -40], [24, -16], [14, -2], [-2, -8]],
    BONE_LIGHT,
    BONE_OUTLINE,
    2.5
  );

  // 5. Near Skeletal Hind Leg (femur + tibia + tarsus + sharp curved talons!)
  drawBoneShaft(ctx, [-26, 26], [-4, 48], 11, false);
  drawBoneShaft(ctx, [-4, 48], [-18, 72], 9, false);
  for (let c = 0; c < 4; c++) {
    pPoly(
      ctx,
      [[-20 + c * 7.5, 72], [-4 + c * 9, 84], [-22 + c * 7.5, 82]],
      BONE_HI,
      BONE_OUTLINE,
      1.8
    );
  }

  // 6. Articulated S-Curved Cervical Spine (Neck Vertebrae!) + Museum Dragon Skull(s)
  const drawBoneNeckAndSkull = (dx: number, dy: number, angOff: number, scaleMult: number) => {
    const neckAnchorX = 24;
    const neckAnchorY = -36;
    const headX = neckAnchorX + 34 + pose.neckCurve * 14 + dx;
    const headY = neckAnchorY - 48 + (1 - pose.neckCurve) * 16 + dy;

    const neckSegs = 7;
    for (let n = 0; n < neckSegs; n++) {
      const f = n / (neckSegs - 1);
      const sx = lerp(neckAnchorX, headX, f) + Math.sin(f * Math.PI) * 10;
      const sy = lerp(neckAnchorY, headY, f) - Math.sin(f * Math.PI) * 6;
      const nr = lerp(15, 10, f) * scaleMult;

      // Swept rear cervical spine blade
      pPoly(
        ctx,
        [[sx - nr * 0.8, sy - nr * 0.3], [sx - nr * 1.9, sy - nr * 1.0], [sx - nr * 0.5, sy + nr * 0.3]],
        n % 2 === 0 ? BONE_LIGHT : BONE_MID,
        BONE_OUTLINE,
        2.0
      );
      // Segmented hourglass vertebra block
      pPoly(
        ctx,
        [
          [sx - nr, sy - nr * 0.65],
          [sx + nr * 0.8, sy - nr * 0.65],
          [sx + nr * 0.65, sy],
          [sx + nr * 0.85, sy + nr * 0.65],
          [sx - nr, sy + nr * 0.65],
          [sx - nr * 0.8, sy],
        ],
        n % 2 === 0 ? BONE_LIGHT : BONE_MID,
        BONE_OUTLINE,
        2.2
      );
      pRect(ctx, sx - nr * 0.3, sy - nr * 0.45, nr * 0.8, Math.max(2, nr * 0.3), BONE_HI);
    }

    drawMuseumDragonSkull(
      ctx,
      headX,
      headY,
      1.05 * scaleMult,
      pose.headAngle + angOff,
      pose.jawOpen,
      pose.glowIntensity,
      t
    );
  };

  if (pose.headCount === 3) {
    drawBoneNeckAndSkull(-22, -30 + Math.sin(t * 5 + 1) * 5, -0.26, 0.84);
    drawBoneNeckAndSkull(24, 24 + Math.cos(t * 4.5 + 2) * 5, 0.24, 0.86);
    drawBoneNeckAndSkull(10, -2 + Math.sin(t * 4) * 3, 0, 1.0);
  } else {
    drawBoneNeckAndSkull(0, 0, 0, 1.0);
  }

  // 7. Foreground Skeletal Forelimb (humerus + radius/ulna + splayed bony talons!)
  drawBoneShaft(ctx, [16, -2], [36, 18], 10, false);
  drawBoneShaft(ctx, [36, 18], [46, 44], 8, false);
  for (let c = 0; c < 4; c++) {
    pPoly(
      ctx,
      [[42 + c * 5.2, 42 + c * 2], [58 + c * 6, 54 + c * 2], [39 + c * 5.2, 50 + c * 2]],
      BONE_HI,
      BONE_OUTLINE,
      1.8
    );
  }

  // 8. Near Colossal Skeletal Bat-Dragon Wing
  drawSkeletonWing(ctx, 4, -34, 1.0, -0.08 + pose.wingFlap * 0.25, pose.wingSpread, false);

  ctx.restore();
}
