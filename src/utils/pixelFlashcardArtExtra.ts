import { drawPack2FlashcardScene } from './pixelFlashcardArtPack2';

// Dedicated 160x100 pixel scene renderers for all 100 expanded flashcard items across the 10 themes
const W = 160;
const H = 100;

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function circle(ctx: CanvasRenderingContext2D, cx: number, cy: number, rad: number, c: string) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx: CanvasRenderingContext2D, pts: [number, number][], fill: string, stroke?: string) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function sky(ctx: CanvasRenderingContext2D, top: string, mid: string, bot: string, endY = 64) {
  r(ctx, 0, 0, W, Math.round(endY * 0.42), top);
  r(ctx, 0, Math.round(endY * 0.42), W, Math.round(endY * 0.36), mid);
  r(ctx, 0, Math.round(endY * 0.78), W, endY - Math.round(endY * 0.78), bot);
}

function cloud(ctx: CanvasRenderingContext2D, x: number, y: number, w = 24, col = '#FFFFFF') {
  r(ctx, x, y, w, 6, col);
  r(ctx, x + 4, y - 4, w - 8, 5, col);
}

export function connectedTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  leaf = '#16A34A',
  dark = '#14532D',
  hi = '#86EFAC',
  h = 24,
  trunkCol = '#78350F'
) {
  // Solidly connect trunk from ground straight up into canopy center (zero floating gap!)
  const canopyBottom = baseY - Math.round(h * 0.36);
  const canopyTop = baseY - h;
  const trunkTop = canopyTop + Math.round(h * 0.38);
  const trunkW = Math.max(4, Math.round(h * 0.17));
  r(ctx, x - trunkW / 2, trunkTop, trunkW, baseY - trunkTop, trunkCol);
  r(ctx, x - trunkW / 2, trunkTop, 1, baseY - trunkTop, '#451A03');
  const cw = Math.max(14, Math.round(h * 0.72));
  const ch = Math.max(10, canopyBottom - canopyTop + 4);
  r(ctx, x - cw / 2, canopyBottom - Math.round(ch * 0.55), cw, Math.round(ch * 0.65), dark);
  r(ctx, x - cw / 2 - 2, canopyTop + 3, cw + 4, Math.round(ch * 0.68), leaf);
  r(ctx, x - cw / 2 + 3, canopyTop, cw - 6, Math.round(ch * 0.45), leaf);
  r(ctx, x - Math.round(cw * 0.28), canopyTop + 2, Math.max(4, Math.round(cw * 0.32)), 3, hi);
}

export function drawPixelSnowman(ctx: CanvasRenderingContext2D, cx: number, baseY: number, scale = 1) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(baseY));
  ctx.scale(scale, scale);
  // Bottom & top snowballs
  circle(ctx, 0, -10, 10, '#E2E8F0');
  circle(ctx, -1, -11, 9, '#FFFFFF');
  circle(ctx, 0, -24, 7, '#E2E8F0');
  circle(ctx, -1, -25, 6.2, '#FFFFFF');
  // Red scarf
  r(ctx, -7, -19, 14, 3, '#DC2626');
  r(ctx, 2, -16, 3, 6, '#EF4444');
  // Buttons
  r(ctx, -1, -13, 2, 2, '#09090B');
  r(ctx, -1, -9, 2, 2, '#09090B');
  // Eyes & carrot nose
  r(ctx, -3, -27, 2, 2, '#09090B');
  r(ctx, 1, -27, 2, 2, '#09090B');
  r(ctx, 0, -24, 5, 2, '#F97316');
  // Twig arms
  r(ctx, -15, -15, 7, 2, '#78350F');
  r(ctx, 8, -15, 7, 2, '#78350F');
  // Top hat / bucket
  r(ctx, -6, -32, 12, 2, '#18181B');
  r(ctx, -4, -39, 8, 7, '#1E293B');
  r(ctx, -4, -34, 8, 2, '#EF4444');
  ctx.restore();
}

export function drawElephant(ctx: CanvasRenderingContext2D, x: number, baseY: number, scale = 1) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(baseY));
  ctx.scale(scale, scale);
  // 4 sturdy legs
  r(ctx, -20, -10, 6, 10, '#475569');
  r(ctx, -10, -10, 6, 10, '#64748B');
  r(ctx, 2, -10, 6, 10, '#475569');
  r(ctx, 12, -10, 6, 10, '#64748B');
  // Big round body
  r(ctx, -22, -26, 38, 18, '#64748B');
  r(ctx, -20, -28, 34, 4, '#94A3B8');
  // Tail
  r(ctx, -26, -22, 4, 2, '#475569');
  r(ctx, -27, -20, 2, 8, '#475569');
  // Head + giant floppy ear
  r(ctx, 10, -30, 16, 16, '#64748B');
  r(ctx, 4, -29, 10, 14, '#475569');
  r(ctx, 6, -27, 6, 10, '#94A3B8');
  // Curved trunk + white tusk + eye
  r(ctx, 24, -22, 5, 16, '#64748B');
  r(ctx, 26, -8, 6, 4, '#64748B');
  r(ctx, 21, -14, 7, 3, '#FFFFFF');
  r(ctx, 19, -25, 2, 2, '#09090B');
  ctx.restore();
}

export function drawGiraffe(ctx: CanvasRenderingContext2D, x: number, baseY: number, scale = 1) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(baseY));
  ctx.scale(scale, scale);
  // Long slender legs
  r(ctx, -10, -16, 3, 16, '#B45309');
  r(ctx, -5, -16, 3, 16, '#F59E0B');
  r(ctx, 4, -16, 3, 16, '#B45309');
  r(ctx, 9, -16, 3, 16, '#F59E0B');
  // Body + spots
  r(ctx, -12, -26, 24, 12, '#FBBF24');
  r(ctx, -8, -24, 4, 4, '#92400E');
  r(ctx, 2, -22, 4, 4, '#92400E');
  // Long vertical neck + spots + mane
  r(ctx, 6, -54, 7, 30, '#FBBF24');
  r(ctx, 4, -52, 2, 26, '#78350F');
  r(ctx, 8, -46, 3, 3, '#92400E');
  r(ctx, 9, -38, 3, 3, '#92400E');
  r(ctx, 7, -30, 3, 3, '#92400E');
  // Head + ossicones + snout
  r(ctx, 5, -60, 14, 8, '#FBBF24');
  r(ctx, 16, -57, 5, 4, '#D97706');
  r(ctx, 6, -64, 2, 5, '#78350F');
  r(ctx, 10, -64, 2, 5, '#78350F');
  r(ctx, 13, -58, 2, 2, '#09090B');
  ctx.restore();
}

export function drawLion(ctx: CanvasRenderingContext2D, x: number, baseY: number, scale = 1) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(baseY));
  ctx.scale(scale, scale);
  // Legs & tail with tuft
  r(ctx, -14, -8, 4, 8, '#D97706');
  r(ctx, -6, -8, 4, 8, '#F59E0B');
  r(ctx, 4, -8, 4, 8, '#D97706');
  r(ctx, 10, -8, 4, 8, '#F59E0B');
  r(ctx, -20, -16, 7, 2, '#D97706');
  r(ctx, -23, -18, 5, 5, '#78350F');
  // Body
  r(ctx, -15, -18, 28, 12, '#F59E0B');
  // Fluffy mane + face
  circle(ctx, 14, -18, 10, '#78350F');
  circle(ctx, 15, -18, 7, '#FBBF24');
  r(ctx, 11, -24, 3, 3, '#D97706');
  r(ctx, 17, -24, 3, 3, '#D97706');
  r(ctx, 13, -19, 2, 2, '#09090B');
  r(ctx, 17, -19, 2, 2, '#09090B');
  r(ctx, 15, -16, 3, 2, '#451A03');
  ctx.restore();
}

export function drawExtraFlashcardScene(ctx: CanvasRenderingContext2D, scene: string): boolean {
  switch (scene) {
    // ============== AUTOMOTIVE (10 new) ==============
    case 'bus_stop': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 62);
      cloud(ctx, 16, 12, 24); cloud(ctx, 108, 16, 20);
      r(ctx, 0, 56, W, 6, '#15803D');
      r(ctx, 0, 62, W, 38, '#475569');
      r(ctx, 0, 62, W, 2, '#CBD5E1');
      for (let x = 0; x < W; x += 22) r(ctx, x, 86, 12, 2, '#FEF08A');
      // Bus shelter pole & crisp Japanese bus stop sign
      r(ctx, 134, 30, 4, 48, '#334155');
      r(ctx, 126, 76, 20, 4, '#64748B');
      circle(ctx, 136, 28, 10, '#0284C7'); circle(ctx, 136, 28, 8, '#FFFFFF');
      r(ctx, 130, 26, 12, 4, '#DC2626'); r(ctx, 132, 31, 8, 2, '#0284C7');
      // Ground shadow under bus
      r(ctx, 18, 79, 104, 5, 'rgba(15,23,42,0.5)');
      // Detailed Japanese city bus
      r(ctx, 18, 30, 102, 44, '#FFFFFF');
      r(ctx, 18, 30, 102, 7, '#0284C7');
      r(ctx, 18, 56, 102, 12, '#FACC15');
      r(ctx, 18, 68, 102, 6, '#0284C7');
      // Route LED display box at front top
      r(ctx, 22, 32, 22, 4, '#09090B'); r(ctx, 24, 33, 16, 2, '#F97316');
      // Passenger windows with tint & reflections
      for (let i = 0; i < 4; i++) {
        r(ctx, 24 + i * 20, 41, 16, 14, '#0F172A');
        r(ctx, 25 + i * 20, 42, 14, 12, '#7DD3FC');
        r(ctx, 26 + i * 20, 43, 4, 10, '#E0F2FE');
      }
      // Folding door on front right + headlight & taillight
      r(ctx, 104, 41, 12, 31, '#1E293B'); r(ctx, 106, 43, 4, 14, '#BAE6FD'); r(ctx, 111, 43, 4, 14, '#BAE6FD');
      r(ctx, 117, 64, 4, 5, '#FEF08A'); r(ctx, 16, 62, 3, 6, '#EF4444');
      // Wheels with alloy rims
      for (const wx of [40, 94]) {
        circle(ctx, wx, 74, 9, '#09090B'); circle(ctx, wx, 74, 5, '#CBD5E1'); circle(ctx, wx, 74, 2, '#334155');
      }
      return true;
    }
    case 'motorcycle': {
      // Detailed red Japanese sport motorcycle (バイク) on sunset coastal road!
      sky(ctx, '#0F172A', '#334155', '#F97316', 62);
      circle(ctx, 134, 48, 12, '#FEF08A');
      r(ctx, 0, 62, W, 38, '#1E293B');
      r(ctx, 0, 62, W, 2, '#64748B');
      for (let x = 0; x < W; x += 24) r(ctx, x, 86, 12, 2, '#FACC15');
      // Ground shadow
      r(ctx, 26, 81, 108, 4, 'rgba(2,6,23,0.6)');
      // Rear & Front wide sport tires with alloy rims & brake rotors
      for (const wx of [44, 118]) {
        circle(ctx, wx, 70, 14, '#09090B');
        circle(ctx, wx, 70, 8, '#475569');
        circle(ctx, wx, 70, 6, '#94A3B8');
        circle(ctx, wx, 70, 3, '#1E293B');
      }
      // Exhaust muffler pipe sweeping back on rear wheel
      poly(ctx, [[64, 72], [32, 62], [34, 57], [70, 68]], '#CBD5E1', '#334155');
      r(ctx, 30, 57, 5, 5, '#0F172A');
      // Front angled suspension forks connecting handlebar straight to front axle
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(98, 42); ctx.lineTo(118, 70); ctx.stroke();
      // Exposed metallic engine block & frame chassis
      r(ctx, 64, 52, 32, 18, '#334155');
      r(ctx, 68, 56, 14, 10, '#64748B'); r(ctx, 84, 54, 8, 12, '#94A3B8');
      r(ctx, 60, 50, 42, 4, '#CBD5E1');
      // Sculpted aerodynamic red fuel tank, fairing & tail cowl
      poly(ctx, [[36, 48], [58, 48], [62, 56], [42, 56]], '#DC2626', '#09090B'); // tail cowl
      poly(ctx, [[62, 50], [72, 38], [94, 38], [102, 50]], '#EF4444', '#09090B'); // fuel tank
      r(ctx, 74, 40, 14, 3, '#FCA5A5'); // glossy tank highlight
      poly(ctx, [[90, 42], [116, 42], [118, 56], [88, 60]], '#DC2626', '#09090B'); // front fairing
      // White racing stripe & headlight + warm light cone
      r(ctx, 76, 44, 32, 2, '#FFFFFF');
      r(ctx, 113, 44, 6, 7, '#FEF08A');
      poly(ctx, [[119, 44], [160, 38], [160, 58], [119, 51]], 'rgba(254,240,138,0.18)');
      // Dark tinted windshield + rider handlebars & side mirror
      poly(ctx, [[98, 42], [104, 32], [112, 36], [108, 42]], '#38BDF8', '#0F172A');
      r(ctx, 90, 34, 12, 3, '#09090B'); r(ctx, 92, 29, 3, 6, '#334155'); r(ctx, 88, 27, 7, 4, '#64748B');
      // Contoured dark leather seat & taillight
      poly(ctx, [[48, 48], [66, 48], [72, 42], [64, 52], [48, 52]], '#18181B');
      r(ctx, 35, 48, 4, 4, '#EF4444');
      return true;
    }
    case 'traffic_light': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 70);
      cloud(ctx, 12, 12, 22);
      r(ctx, 0, 70, W, 30, '#334155');
      r(ctx, 0, 86, W, 2, '#E2E8F0');
      r(ctx, 76, 54, 8, 46, '#1E293B'); r(ctx, 77, 54, 2, 46, '#475569');
      r(ctx, 36, 16, 88, 42, '#09090B');
      r(ctx, 40, 20, 80, 34, '#1E293B');
      // Subtle visor hoods & glossy light lenses
      circle(ctx, 56, 37, 10, '#7F1D1D'); circle(ctx, 56, 37, 8, '#EF4444'); r(ctx, 52, 33, 4, 3, '#FCA5A5');
      circle(ctx, 80, 37, 10, '#713F12'); circle(ctx, 80, 37, 8, '#FACC15'); r(ctx, 76, 33, 4, 3, '#FEF9C3');
      circle(ctx, 104, 37, 10, '#14532D'); circle(ctx, 104, 37, 8, '#22C55E'); r(ctx, 100, 33, 4, 3, '#BBF7D0');
      return true;
    }
    case 'parking_lot': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 38);
      r(ctx, 0, 38, W, 62, '#334155');
      // Subtle asphalt curb & concrete divider
      r(ctx, 0, 38, W, 4, '#94A3B8');
      for (let x = 22; x < 160; x += 38) r(ctx, x, 46, 3, 50, '#F8FAFC');
      // Concrete wheel stops
      r(ctx, 30, 49, 20, 3, '#E2E8F0'); r(ctx, 68, 49, 20, 3, '#E2E8F0'); r(ctx, 108, 49, 20, 3, '#E2E8F0');
      // Detailed red sedan (left bay)
      r(ctx, 29, 58, 24, 32, 'rgba(2,6,23,0.45)');
      r(ctx, 28, 54, 24, 32, '#DC2626'); r(ctx, 31, 60, 18, 12, '#7DD3FC'); r(ctx, 31, 76, 18, 7, '#0F172A');
      r(ctx, 29, 54, 5, 3, '#FEF08A'); r(ctx, 46, 54, 5, 3, '#FEF08A'); r(ctx, 29, 84, 5, 2, '#FCA5A5'); r(ctx, 46, 84, 5, 2, '#FCA5A5');
      // Detailed blue kei car (right bay)
      r(ctx, 107, 58, 24, 32, 'rgba(2,6,23,0.45)');
      r(ctx, 106, 56, 24, 30, '#2563EB'); r(ctx, 109, 62, 18, 12, '#BAE6FD'); r(ctx, 109, 77, 18, 6, '#1E293B');
      r(ctx, 107, 56, 5, 3, '#FEF08A'); r(ctx, 124, 56, 5, 3, '#FEF08A');
      // Illuminated blue Parking "P" sign pole
      r(ctx, 78, 38, 4, 16, '#475569');
      r(ctx, 62, 10, 36, 30, '#1E3A8A'); r(ctx, 65, 13, 30, 24, '#0284C7');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 21px monospace'; ctx.textAlign = 'center'; ctx.fillText('P', 80, 32);
      return true;
    }
    case 'gas_station': {
      sky(ctx, '#0284C7', '#7DD3FC', '#E0F2FE', 62);
      cloud(ctx, 10, 10, 24);
      r(ctx, 0, 62, W, 38, '#334155');
      r(ctx, 0, 82, W, 3, '#FACC15');
      // Station canopy with bold red/white stripe & pillars
      r(ctx, 14, 18, 132, 14, '#DC2626'); r(ctx, 14, 29, 132, 4, '#FFFFFF'); r(ctx, 14, 33, 132, 2, '#991B1B');
      r(ctx, 24, 35, 7, 45, '#E2E8F0'); r(ctx, 129, 35, 7, 45, '#E2E8F0');
      r(ctx, 24, 72, 7, 8, '#DC2626'); r(ctx, 129, 72, 7, 8, '#DC2626');
      // Glowing ceiling lamps under canopy
      r(ctx, 44, 35, 18, 2, '#FEF08A'); r(ctx, 98, 35, 18, 2, '#FEF08A');
      // Raised concrete pump island & dual fuel dispenser
      r(ctx, 46, 78, 68, 6, '#94A3B8');
      r(ctx, 58, 42, 34, 38, '#FFFFFF'); r(ctx, 58, 42, 34, 6, '#DC2626');
      r(ctx, 63, 50, 24, 13, '#0F172A'); r(ctx, 66, 53, 18, 3, '#4ADE80'); r(ctx, 66, 58, 12, 3, '#FEF08A');
      r(ctx, 64, 68, 8, 8, '#DC2626'); r(ctx, 78, 68, 8, 8, '#FACC15');
      // Curved black rubber hose + nozzle hanging on side
      ctx.strokeStyle = '#09090B'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(92, 48); ctx.quadraticCurveTo(106, 60, 96, 74); ctx.stroke();
      r(ctx, 92, 62, 6, 10, '#DC2626');
      return true;
    }
    case 'tire_wheel': {
      r(ctx, 0, 0, W, H, '#1E293B');
      r(ctx, 0, 76, W, 24, '#334155');
      // Rubber tire treads
      circle(ctx, 80, 48, 37, '#09090B');
      circle(ctx, 80, 48, 33, '#18181B');
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        r(ctx, 80 + Math.cos(a) * 34 - 2, 48 + Math.sin(a) * 34 - 2, 4, 4, '#334155');
      }
      // Alloy sport rim + disc brake & 5 spokes
      circle(ctx, 80, 48, 22, '#CBD5E1');
      circle(ctx, 80, 48, 17, '#475569');
      for (let i = 0; i < 5; i++) {
        const a = (Math.PI * 2 * i) / 5;
        ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(80, 48); ctx.lineTo(80 + Math.cos(a) * 20, 48 + Math.sin(a) * 20); ctx.stroke();
      }
      circle(ctx, 80, 48, 7, '#94A3B8');
      circle(ctx, 80, 48, 3, '#1E293B');
      return true;
    }
    case 'bridge_road': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 54);
      cloud(ctx, 58, 12, 26); cloud(ctx, 12, 20, 18);
      // Ocean waves & far coastline
      r(ctx, 0, 54, W, 46, '#0369A1'); r(ctx, 0, 74, W, 26, '#075985');
      for (let x = 8; x < W; x += 24) r(ctx, x, 64 + (x % 3) * 6, 12, 2, '#7DD3FC');
      // Suspension towers with cross beams
      for (const tx of [28, 124]) {
        r(ctx, tx, 14, 9, 64, '#DC2626'); r(ctx, tx + 1, 14, 2, 64, '#F87171');
        r(ctx, tx - 3, 14, 15, 3, '#991B1B'); r(ctx, tx - 1, 30, 11, 3, '#991B1B');
      }
      // Vertical suspender cables
      for (let x = 44; x < 120; x += 12) r(ctx, x, 34, 1, 16, '#E2E8F0');
      // Main suspension cable sweeping across
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 48); ctx.quadraticCurveTo(16, 40, 32, 16); ctx.quadraticCurveTo(80, 52, 128, 16); ctx.quadraticCurveTo(144, 40, 160, 48); ctx.stroke();
      // Road deck with guardrail & tiny passing car
      r(ctx, 0, 48, W, 9, '#E2E8F0'); r(ctx, 0, 50, W, 5, '#475569');
      r(ctx, 64, 44, 16, 6, '#FACC15'); r(ctx, 67, 45, 10, 3, '#BAE6FD');
      return true;
    }
    case 'tunnel_road': {
      sky(ctx, '#0284C7', '#7DD3FC', '#BAE6FD', 54);
      cloud(ctx, 18, 10, 22);
      // Lush green mountain slope with pines flanking tunnel mouth
      poly(ctx, [[0, 74], [32, 26], [68, 16], [92, 16], [128, 26], [160, 74]], '#15803D');
      poly(ctx, [[0, 74], [48, 24], [80, 16], [118, 42], [160, 74]], '#16A34A');
      connectedTree(ctx, 18, 68, '#14532D', '#052E16', '#22C55E', 24);
      connectedTree(ctx, 142, 68, '#14532D', '#052E16', '#22C55E', 24);
      // Concrete arch portal frame
      circle(ctx, 80, 66, 33, '#CBD5E1');
      r(ctx, 47, 66, 66, 34, '#94A3B8');
      circle(ctx, 80, 66, 26, '#09090B');
      r(ctx, 54, 66, 52, 34, '#0F172A');
      // Perspective glowing tunnel ceiling lights
      r(ctx, 76, 46, 8, 2, '#FEF08A'); r(ctx, 78, 52, 4, 2, '#FDE047'); r(ctx, 79, 57, 2, 1, '#FEF08A');
      // Asphalt road leading into darkness with dashed center line
      r(ctx, 0, 74, W, 26, '#334155');
      poly(ctx, [[56, 100], [72, 66], [88, 66], [104, 100]], '#475569');
      r(ctx, 79, 70, 2, 7, '#FACC15'); r(ctx, 79, 82, 2, 10, '#FACC15');
      return true;
    }
    case 'taxi_cab': {
      sky(ctx, '#0F172A', '#1E293B', '#475569', 64);
      // City skyline silhouettes with warm glowing windows
      for (const [bx, bw, bh] of [[6, 24, 38], [34, 18, 48], [108, 22, 42], [134, 20, 32]]) {
        r(ctx, bx, 64 - bh, bw, bh, '#0F172A');
        r(ctx, bx + 4, 64 - bh + 6, 4, 4, '#FEF08A'); r(ctx, bx + 12, 64 - bh + 16, 4, 4, '#FDE047');
      }
      r(ctx, 0, 64, W, 36, '#1E293B'); r(ctx, 0, 86, W, 2, '#FACC15');
      r(ctx, 22, 78, 116, 5, 'rgba(2,6,23,0.6)');
      // Illuminated rooftop TAXI lantern
      r(ctx, 64, 24, 32, 9, '#FEF08A'); r(ctx, 64, 24, 32, 2, '#F59E0B');
      ctx.fillStyle = '#09090B'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillText('TAXI', 80, 31);
      // Iconic yellow Japanese cab chassis & cabin
      poly(ctx, [[40, 48], [52, 32], [108, 32], [120, 48]], '#FACC15', '#09090B');
      r(ctx, 22, 48, 116, 24, '#FACC15');
      r(ctx, 22, 48, 116, 2, '#FEF08A');
      // Checkerboard stripe along doors
      for (let cx = 26; cx < 134; cx += 6) r(ctx, cx, 59, 3, 3, cx % 12 === 2 ? '#09090B' : '#FFFFFF');
      // Windows with tint & reflections
      r(ctx, 48, 35, 28, 12, '#0F172A'); r(ctx, 50, 37, 24, 8, '#7DD3FC');
      r(ctx, 82, 35, 28, 12, '#0F172A'); r(ctx, 84, 37, 24, 8, '#7DD3FC');
      // Headlight beam & red taillight
      r(ctx, 134, 52, 5, 6, '#FEF08A'); poly(ctx, [[139, 52], [160, 48], [160, 68], [139, 58]], 'rgba(254,240,138,0.2)');
      r(ctx, 21, 52, 4, 6, '#EF4444');
      // Wheels with alloy hubcaps
      for (const wx of [46, 114]) {
        circle(ctx, wx, 74, 10, '#09090B'); circle(ctx, wx, 74, 6, '#CBD5E1'); circle(ctx, wx, 74, 2.5, '#334155');
      }
      return true;
    }
    case 'car_speed': {
      sky(ctx, '#450A0A', '#991B1B', '#F97316', 62);
      r(ctx, 0, 62, W, 38, '#0F172A');
      for (let x = 0; x < W; x += 26) r(ctx, x, 86, 16, 3, '#FEF08A');
      // Dynamic anime speed streaks flying behind car
      for (let i = 0; i < 7; i++) r(ctx, 4 + (i * 11) % 36, 22 + i * 7, 34 + (i % 2) * 14, 2, i % 2 === 0 ? '#FEF08A' : '#FFFFFF');
      // Sleek white sports coupe with red racing stripe & rear wing
      r(ctx, 38, 68, 104, 4, 'rgba(2,6,23,0.65)');
      r(ctx, 38, 36, 12, 3, '#DC2626'); r(ctx, 41, 39, 4, 10, '#0F172A'); // spoiler
      poly(ctx, [[38, 62], [44, 48], [62, 38], [108, 38], [138, 52], [142, 62]], '#FFFFFF', '#09090B');
      r(ctx, 42, 54, 98, 4, '#DC2626'); // racing stripe
      poly(ctx, [[64, 41], [106, 41], [120, 49], [60, 49]], '#0F172A'); // dark cabin glass
      r(ctx, 134, 52, 8, 4, '#38BDF8'); // sharp LED headlight
      // Exhaust flame burst
      poly(ctx, [[38, 60], [18, 56], [26, 62], [14, 65], [38, 64]], '#F97316');
      poly(ctx, [[38, 61], [26, 61], [38, 63]], '#FEF08A');
      // Sport rims
      for (const wx of [62, 120]) {
        circle(ctx, wx, 65, 9, '#09090B'); circle(ctx, wx, 65, 5, '#CBD5E1'); circle(ctx, wx, 65, 2, '#DC2626');
      }
      return true;
    }

    // ============== PUBLIC PLACES (10 new) ==============
    case 'post_office': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#E0F2FE', 64);
      r(ctx, 0, 64, W, 36, '#94A3B8');
      r(ctx, 0, 64, W, 2, '#64748B');
      // Main building facade
      r(ctx, 42, 24, 106, 56, '#FFFFFF');
      r(ctx, 40, 22, 110, 11, '#DC2626');
      r(ctx, 40, 33, 110, 2, '#991B1B');
      // Building windows & sliding blue glass entrance
      r(ctx, 50, 42, 20, 18, '#7DD3FC'); r(ctx, 50, 42, 20, 2, '#0284C7');
      r(ctx, 120, 42, 20, 18, '#7DD3FC'); r(ctx, 120, 42, 20, 2, '#0284C7');
      r(ctx, 78, 52, 34, 28, '#0284C7');
      r(ctx, 81, 55, 13, 25, '#38BDF8'); r(ctx, 96, 55, 13, 25, '#38BDF8');
      r(ctx, 94, 52, 2, 28, '#0F172A');
      // Large crisp red 〒 sign on facade
      r(ctx, 83, 37, 24, 3, '#DC2626');
      r(ctx, 83, 42, 24, 3, '#DC2626');
      r(ctx, 93, 42, 4, 8, '#DC2626');
      // Iconic detailed Japanese red post box on the left
      r(ctx, 11, 80, 24, 4, '#475569'); // concrete base
      r(ctx, 13, 46, 20, 34, '#DC2626'); // main body
      r(ctx, 13, 46, 4, 34, '#EF4444'); // left highlight
      r(ctx, 29, 46, 4, 34, '#991B1B'); // right shadow
      r(ctx, 11, 43, 24, 5, '#B91C1C'); // top cap
      r(ctx, 12, 42, 22, 2, '#EF4444'); // cap rim highlight
      // Mail slot mouth (dark recessed horizontal opening with silver lip)
      r(ctx, 16, 52, 14, 2, '#E2E8F0');
      r(ctx, 17, 53, 12, 4, '#09090B');
      r(ctx, 16, 57, 14, 1, '#991B1B');
      // Secondary lower slot divider + crisp white 〒 symbol on front panel
      r(ctx, 16, 62, 14, 1, '#FFFFFF');
      r(ctx, 16, 65, 14, 2, '#FFFFFF');
      r(ctx, 22, 65, 2, 6, '#FFFFFF');
      // Small lock keyhole & flap
      r(ctx, 17, 74, 12, 4, '#991B1B');
      r(ctx, 28, 75, 2, 2, '#CBD5E1');
      return true;
    }
    case 'police_box': {
      sky(ctx, '#0F172A', '#1E293B', '#475569', 64);
      // Night stars
      r(ctx, 18, 12, 2, 2, '#FEF08A'); r(ctx, 138, 14, 2, 2, '#FEF08A'); r(ctx, 112, 24, 1, 1, '#FFFFFF');
      r(ctx, 0, 64, W, 36, '#334155');
      r(ctx, 0, 64, W, 2, '#64748B');
      r(ctx, 0, 88, W, 2, '#FACC15');
      // Koban police box on the left
      r(ctx, 12, 28, 66, 48, '#E2E8F0');
      r(ctx, 12, 28, 66, 4, '#CBD5E1');
      r(ctx, 8, 20, 74, 10, '#1D4ED8');
      r(ctx, 10, 29, 70, 2, '#1E3A8A');
      // Red glowing koban lamp on roof
      circle(ctx, 45, 14, 6, 'rgba(239,68,68,0.35)');
      circle(ctx, 45, 14, 4, '#EF4444');
      r(ctx, 44, 10, 2, 2, '#FCA5A5');
      // Gold badge emblem & KOBAN label bar
      r(ctx, 41, 22, 8, 6, '#FACC15');
      // Glass sliding door & side window
      r(ctx, 20, 40, 26, 36, '#38BDF8');
      r(ctx, 22, 42, 10, 32, '#7DD3FC'); r(ctx, 34, 42, 10, 32, '#0284C7');
      r(ctx, 32, 40, 2, 36, '#1E293B');
      r(ctx, 52, 42, 18, 20, '#FDE68A');
      r(ctx, 54, 44, 14, 16, '#FEF3C7');
      r(ctx, 60, 42, 2, 20, '#475569');
      // Notice board
      r(ctx, 52, 65, 18, 9, '#94A3B8'); r(ctx, 54, 67, 6, 5, '#FFFFFF'); r(ctx, 62, 67, 6, 5, '#FEF08A');
      // Detailed Japanese Black-and-White Pixel Patrol Car (パトカー) parked beside it
      // Ground shadow
      r(ctx, 84, 80, 68, 4, '#0F172A');
      // Red roof lightbar (siren) + subtle glow
      circle(ctx, 118, 50, 9, 'rgba(239,68,68,0.28)');
      r(ctx, 111, 49, 14, 4, '#DC2626');
      r(ctx, 113, 49, 4, 2, '#FCA5A5'); r(ctx, 119, 49, 4, 2, '#FFFFFF');
      r(ctx, 116, 52, 4, 2, '#475569');
      // White cabin roof & pillars
      poly(ctx, [[98, 62], [105, 53], [132, 53], [140, 62]], '#FFFFFF', '#09090B');
      // Dark tinted windows
      poly(ctx, [[101, 61], [107, 55], [117, 55], [117, 61]], '#0F172A');
      poly(ctx, [[119, 61], [119, 55], [130, 55], [137, 61]], '#0F172A');
      r(ctx, 108, 56, 5, 2, '#38BDF8');
      // Two-tone Panda Car Body: upper white, lower black
      r(ctx, 86, 62, 64, 9, '#FFFFFF');
      r(ctx, 86, 70, 64, 8, '#0F172A');
      r(ctx, 86, 62, 64, 1, '#E2E8F0');
      // Side white door panel stripe & police crest
      r(ctx, 106, 64, 22, 6, '#FFFFFF');
      r(ctx, 115, 65, 4, 4, '#FACC15');
      r(ctx, 116, 66, 2, 2, '#B45309');
      // Headlight (front left) & taillight (rear right)
      r(ctx, 85, 64, 4, 4, '#FEF08A');
      r(ctx, 147, 64, 3, 4, '#EF4444');
      // Door seam & handle
      r(ctx, 118, 62, 1, 14, '#475569');
      r(ctx, 112, 66, 3, 1, '#475569');
      // Detailed wheels with silver rims
      circle(ctx, 99, 77, 6, '#09090B'); circle(ctx, 99, 77, 3, '#CBD5E1'); r(ctx, 98, 76, 2, 2, '#475569');
      circle(ctx, 136, 77, 6, '#09090B'); circle(ctx, 136, 77, 3, '#CBD5E1'); r(ctx, 135, 76, 2, 2, '#475569');
      return true;
    }
    case 'temple_shrine': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#FCE7F3', 64);
      r(ctx, 0, 64, W, 36, '#16A34A');
      r(ctx, 64, 64, 32, 36, '#CBD5E1');
      // Red Torii gate
      r(ctx, 44, 24, 10, 54, '#DC2626'); r(ctx, 106, 24, 10, 54, '#DC2626');
      r(ctx, 30, 18, 100, 8, '#DC2626'); r(ctx, 26, 14, 108, 4, '#09090B');
      r(ctx, 38, 32, 84, 6, '#DC2626');
      r(ctx, 74, 22, 12, 14, '#09090B');
      connectedTree(ctx, 20, 76, '#F472B6', '#BE185D', '#FBCFE8', 28);
      connectedTree(ctx, 140, 76, '#F472B6', '#BE185D', '#FBCFE8', 28);
      return true;
    }
    case 'hotel_tower': {
      // Grand luxurious two-story Kyoto-style Ryokan with curved dark tiled roofs
      sky(ctx, '#0F172A', '#312E81', '#C084FC', 66);
      // Crescent moon & stars
      circle(ctx, 26, 16, 7, '#FEF08A');
      circle(ctx, 29, 14, 6, '#0F172A');
      r(ctx, 136, 12, 2, 2, '#FFFFFF'); r(ctx, 118, 22, 1, 1, '#FEF08A'); r(ctx, 50, 10, 1, 1, '#FFFFFF');
      // Stone garden ground & stepping path
      r(ctx, 0, 66, W, 34, '#14532D');
      r(ctx, 0, 74, W, 26, '#334155');
      r(ctx, 66, 74, 28, 26, '#64748B');
      r(ctx, 68, 78, 24, 4, '#94A3B8'); r(ctx, 70, 86, 20, 5, '#94A3B8');
      // Pines framing both sides
      connectedTree(ctx, 16, 80, '#15803D', '#052E16', '#4ADE80', 34);
      connectedTree(ctx, 144, 80, '#15803D', '#052E16', '#4ADE80', 32);
      // === SECOND STORY ===
      r(ctx, 40, 32, 80, 22, '#FEF3C7');
      // Vertical dark wood beams & wooden balcony railing
      for (let x = 40; x <= 120; x += 20) r(ctx, x, 32, 3, 22, '#451A03');
      // Glowing shoji windows upstairs
      for (const wx of [45, 65, 85, 103]) {
        r(ctx, wx, 36, 13, 12, '#FDE047');
        r(ctx, wx + 6, 36, 1, 12, '#78350F');
        r(ctx, wx, 42, 13, 1, '#78350F');
      }
      r(ctx, 36, 48, 88, 3, '#78350F');
      for (let x = 38; x < 122; x += 6) r(ctx, x, 44, 2, 5, '#92400E');
      r(ctx, 36, 43, 88, 2, '#B45309');
      // Curved Kyoto Upper Roof (sweeping upturned eaves!)
      poly(ctx, [[22, 32], [38, 27], [56, 15], [104, 15], [122, 27], [138, 32], [132, 35], [28, 35]], '#1E293B', '#0F172A');
      r(ctx, 54, 13, 52, 4, '#334155');
      r(ctx, 50, 12, 5, 4, '#FACC15'); r(ctx, 105, 12, 5, 4, '#FACC15'); // golden ridge caps
      for (let x = 38; x < 122; x += 8) r(ctx, x, 31, 4, 2, '#475569');
      // === FIRST STORY ===
      r(ctx, 28, 56, 104, 24, '#F5F5F4');
      for (let x = 28; x <= 132; x += 26) r(ctx, x, 56, 3, 24, '#451A03');
      // Lower curved Kyoto roof eave
      poly(ctx, [[14, 57], [28, 52], [42, 49], [118, 49], [132, 52], [146, 57], [142, 60], [18, 60]], '#1E293B', '#0F172A');
      for (let x = 24; x < 136; x += 8) r(ctx, x, 56, 4, 2, '#475569');
      // Warm ground floor shoji screens left & right
      r(ctx, 34, 62, 18, 16, '#FACC15'); r(ctx, 42, 62, 2, 16, '#78350F'); r(ctx, 34, 70, 18, 1, '#78350F');
      r(ctx, 108, 62, 18, 16, '#FACC15'); r(ctx, 116, 62, 2, 16, '#78350F'); r(ctx, 108, 70, 18, 1, '#78350F');
      // Grand entrance with indigo noren curtain & warm glow
      r(ctx, 64, 61, 32, 19, '#FDE047');
      r(ctx, 66, 62, 28, 9, '#1E3A8A');
      r(ctx, 74, 62, 2, 9, '#FDE047'); r(ctx, 84, 62, 2, 9, '#FDE047');
      // Warm hanging red paper lanterns flanking doorway
      r(ctx, 58, 62, 5, 8, '#EF4444'); r(ctx, 59, 64, 3, 4, '#FCA5A5');
      r(ctx, 97, 62, 5, 8, '#EF4444'); r(ctx, 98, 64, 3, 4, '#FCA5A5');
      return true;
    }
    case 'cinema_hall': {
      r(ctx, 0, 0, W, H, '#09090B');
      // Red velvet side curtains + wide projection screen showing landscape movie
      r(ctx, 0, 0, 14, 70, '#7F1D1D'); r(ctx, 146, 0, 14, 70, '#7F1D1D');
      r(ctx, 14, 12, 132, 52, '#E0F2FE');
      r(ctx, 18, 16, 124, 44, '#0284C7');
      poly(ctx, [[18, 60], [64, 34], [108, 60]], '#0F172A');
      circle(ctx, 118, 28, 8, '#FEF08A');
      // Projector beam rays glowing from back
      poly(ctx, [[80, 96], [14, 12], [146, 12]], 'rgba(255,255,255,0.08)');
      // Tiered rows of plush red cinema seats with viewer heads
      for (let row = 0; row < 2; row++) {
        const sy = 70 + row * 14;
        for (let x = 10; x < 150; x += 18) {
          r(ctx, x, sy, 14, 14, row === 0 ? '#7F1D1D' : '#991B1B');
          r(ctx, x + 2, sy + 1, 10, 3, '#DC2626');
          if ((x + row * 18) % 36 === 10) circle(ctx, x + 7, sy - 2, 4, '#0F172A');
        }
      }
      return true;
    }
    case 'museum_hall': {
      r(ctx, 0, 0, W, 72, '#F5F5F4');
      r(ctx, 0, 72, W, 28, '#78350F');
      r(ctx, 0, 72, W, 2, '#92400E');
      // Subtle floor plank seams
      for (let x = 16; x < W; x += 24) r(ctx, x, 74, 1, 26, '#451A03');
      // Left framed painting (sun & sea)
      r(ctx, 14, 16, 46, 38, '#D97706'); r(ctx, 18, 20, 38, 30, '#38BDF8');
      circle(ctx, 37, 32, 7, '#FACC15'); r(ctx, 18, 40, 38, 10, '#0284C7');
      // Right framed painting (mountain & sunset)
      r(ctx, 100, 16, 46, 38, '#D97706'); r(ctx, 104, 20, 38, 30, '#F472B6');
      poly(ctx, [[104, 50], [123, 28], [142, 50]], '#1E3A8A');
      // Tall museum pedestal table centered between/below the paintings
      r(ctx, 68, 80, 24, 4, '#CBD5E1'); // pedestal base
      r(ctx, 71, 56, 18, 24, '#E2E8F0'); // column
      r(ctx, 71, 56, 4, 24, '#FFFFFF'); // left highlight
      r(ctx, 85, 56, 4, 24, '#94A3B8'); // right shadow
      r(ctx, 67, 53, 26, 4, '#FFFFFF'); // table top
      r(ctx, 67, 57, 26, 1, '#94A3B8');
      // Ornate silver ceramic pottery vase (gerabah keramik silver)
      r(ctx, 74, 48, 12, 5, '#94A3B8'); // vase foot
      r(ctx, 71, 38, 18, 11, '#CBD5E1'); // rounded silver body
      r(ctx, 72, 36, 16, 3, '#E2E8F0');
      r(ctx, 73, 40, 3, 7, '#FFFFFF'); // glossy ceramic highlight
      r(ctx, 84, 40, 3, 7, '#64748B'); // metallic shade
      r(ctx, 72, 43, 16, 2, '#475569'); // decorative engraved pottery band
      r(ctx, 76, 30, 8, 6, '#CBD5E1'); // slender neck
      r(ctx, 75, 28, 10, 3, '#E2E8F0'); // flared rim
      r(ctx, 76, 28, 8, 1, '#475569'); // opening depth
      // Decorative flowers & foliage emerging from the silver vase
      r(ctx, 77, 21, 2, 7, '#16A34A'); r(ctx, 81, 19, 2, 9, '#15803D');
      r(ctx, 73, 23, 3, 4, '#16A34A'); r(ctx, 84, 23, 3, 4, '#15803D');
      circle(ctx, 75, 20, 3, '#F43F5E'); r(ctx, 75, 20, 1, 1, '#FDE047');
      circle(ctx, 82, 17, 3, '#FFFFFF'); r(ctx, 82, 17, 1, 1, '#FACC15');
      circle(ctx, 85, 21, 2.5, '#F472B6');
      return true;
    }
    case 'zoo_gate': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#FEF08A', 62);
      r(ctx, 0, 62, W, 38, '#22C55E');
      r(ctx, 22, 20, 116, 18, '#16A34A');
      r(ctx, 22, 20, 116, 3, '#4ADE80');
      r(ctx, 22, 36, 116, 3, '#14532D');
      r(ctx, 24, 38, 12, 46, '#78350F'); r(ctx, 124, 38, 12, 46, '#78350F');
      r(ctx, 24, 38, 3, 46, '#92400E'); r(ctx, 133, 38, 3, 46, '#451A03');
      // Crisp "ZOO" lettering on green overhead arch beam
      ctx.fillStyle = '#14532D';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ZOO', 81, 34);
      ctx.fillStyle = '#FEF08A';
      ctx.fillText('ZOO', 80, 33);
      drawElephant(ctx, 64, 84, 0.72);
      drawGiraffe(ctx, 108, 86, 0.65);
      return true;
    }
    case 'harbor_port': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 56);
      cloud(ctx, 20, 12, 26); cloud(ctx, 114, 18, 22);
      // Harbor cranes in distance
      r(ctx, 18, 20, 4, 48, '#EA580C'); r(ctx, 10, 20, 34, 4, '#EA580C');
      r(ctx, 36, 24, 1, 20, '#1E293B'); r(ctx, 30, 44, 14, 8, '#0284C7');
      // Layered ocean & white foam waves
      r(ctx, 0, 56, W, 44, '#0369A1'); r(ctx, 0, 78, W, 22, '#075985');
      for (let x = 52; x < W; x += 22) r(ctx, x, 64 + (x % 3) * 7, 12, 2, '#BAE6FD');
      // Concrete pier & bollards
      r(ctx, 0, 66, 58, 34, '#64748B'); r(ctx, 0, 66, 58, 3, '#CBD5E1');
      r(ctx, 42, 61, 6, 6, '#334155'); r(ctx, 18, 62, 16, 4, '#EF4444');
      // Large white ferry / cruise ship with portholes & smokestack
      poly(ctx, [[62, 58], [148, 58], [136, 76], [70, 76]], '#FFFFFF', '#1E293B');
      r(ctx, 68, 70, 68, 6, '#DC2626'); // waterline hull paint
      r(ctx, 76, 42, 52, 16, '#F1F5F9');
      for (let x = 82; x < 122; x += 10) r(ctx, x, 46, 6, 6, '#38BDF8');
      r(ctx, 94, 28, 12, 14, '#DC2626'); r(ctx, 94, 30, 12, 3, '#09090B');
      // Gentle white smoke puff
      circle(ctx, 106, 22, 5, '#E2E8F0'); circle(ctx, 114, 18, 6, '#FFFFFF');
      return true;
    }
    case 'pharmacy': {
      sky(ctx, '#0284C7', '#7DD3FC', '#E0F2FE', 64);
      r(ctx, 0, 64, W, 36, '#94A3B8'); r(ctx, 0, 64, W, 2, '#64748B');
      // Clean bright pharmacy storefront
      r(ctx, 22, 20, 116, 60, '#FFFFFF');
      r(ctx, 18, 18, 124, 16, '#059669'); r(ctx, 18, 33, 124, 3, '#065F46');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.fillText('PHARMACY', 80, 29);
      // Big glowing green cross emblem
      r(ctx, 74, 40, 12, 22, '#10B981'); r(ctx, 69, 45, 22, 12, '#10B981');
      // Glass sliding entrance + side shelf display windows
      r(ctx, 28, 44, 32, 28, '#BAE6FD');
      r(ctx, 32, 50, 8, 8, '#EF4444'); r(ctx, 44, 50, 10, 8, '#FACC15'); r(ctx, 34, 62, 20, 6, '#10B981');
      r(ctx, 100, 44, 32, 28, '#BAE6FD');
      r(ctx, 104, 50, 10, 8, '#3B82F6'); r(ctx, 118, 50, 8, 8, '#F472B6'); r(ctx, 106, 62, 20, 6, '#F59E0B');
      r(ctx, 68, 65, 24, 15, '#38BDF8'); r(ctx, 79, 65, 2, 15, '#0F172A');
      return true;
    }
    case 'town_plaza': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 56);
      cloud(ctx, 14, 12, 24); cloud(ctx, 118, 14, 20);
      // Charming town buildings with windows & awnings
      r(ctx, 8, 28, 36, 48, '#FEF3C7'); r(ctx, 6, 26, 40, 5, '#DC2626');
      for (let y = 38; y < 60; y += 10) { r(ctx, 14, y, 8, 6, '#7DD3FC'); r(ctx, 28, y, 8, 6, '#7DD3FC'); }
      r(ctx, 52, 18, 46, 58, '#E0F2FE'); r(ctx, 50, 16, 50, 4, '#0284C7');
      for (let y = 26; y < 56; y += 10) { r(ctx, 60, y, 8, 6, '#38BDF8'); r(ctx, 76, y, 8, 6, '#38BDF8'); }
      r(ctx, 106, 30, 46, 46, '#FED7AA'); r(ctx, 104, 28, 50, 5, '#EA580C');
      for (let y = 40; y < 60; y += 10) { r(ctx, 114, y, 8, 6, '#FEF08A'); r(ctx, 132, y, 8, 6, '#FEF08A'); }
      // Cobblestone square & central fountain
      r(ctx, 0, 72, W, 28, '#94A3B8');
      for (let x = 0; x < W; x += 14) r(ctx, x, 72, 1, 28, '#64748B');
      for (let y = 78; y < 100; y += 8) r(ctx, 0, y, W, 1, '#64748B');
      r(ctx, 58, 82, 44, 10, '#E2E8F0'); r(ctx, 62, 84, 36, 5, '#38BDF8');
      r(ctx, 78, 70, 4, 14, '#CBD5E1'); r(ctx, 72, 70, 16, 3, '#E0F2FE');
      r(ctx, 74, 64, 3, 6, '#7DD3FC'); r(ctx, 83, 64, 3, 6, '#7DD3FC');
      // Corner plaza trees & tiny strolling townsfolk
      connectedTree(ctx, 18, 84, '#16A34A', '#14532D', '#86EFAC', 22);
      connectedTree(ctx, 142, 84, '#16A34A', '#14532D', '#86EFAC', 22);
      r(ctx, 36, 76, 4, 8, '#EF4444'); circle(ctx, 38, 74, 2.5, '#FDE68A');
      r(ctx, 122, 78, 4, 8, '#2563EB'); circle(ctx, 124, 76, 2.5, '#FDE68A');
      return true;
    }

    // ============== HOME ITEMS (10 new) ==============
    case 'chair_wood': {
      r(ctx, 0, 0, W, 72, '#FEF3C7'); r(ctx, 0, 72, W, 28, '#92400E');
      for (let x = 0; x < W; x += 24) r(ctx, x, 72, 1, 28, '#78350F');
      // Soft floor shadow & framed wall picture
      r(ctx, 48, 81, 66, 5, 'rgba(69,26,3,0.4)');
      r(ctx, 114, 18, 28, 24, '#78350F'); r(ctx, 118, 22, 20, 16, '#BAE6FD');
      // Detailed wooden dining chair with slatted backrest & cushion
      r(ctx, 54, 18, 8, 66, '#78350F'); r(ctx, 96, 18, 8, 36, '#78350F');
      r(ctx, 54, 18, 50, 8, '#B45309');
      r(ctx, 64, 26, 5, 26, '#92400E'); r(ctx, 76, 26, 5, 26, '#92400E'); r(ctx, 88, 26, 5, 26, '#92400E');
      // Seat cushion + wood seat frame + front legs & crossbars
      r(ctx, 52, 48, 58, 6, '#DC2626'); r(ctx, 54, 49, 54, 2, '#F87171');
      r(ctx, 50, 54, 62, 8, '#D97706'); r(ctx, 50, 60, 62, 2, '#78350F');
      r(ctx, 96, 62, 8, 22, '#78350F'); r(ctx, 62, 72, 34, 4, '#92400E');
      return true;
    }
    case 'bed_room': {
      // Authentic cozy human Japanese tatami bedroom & inviting laid-out FUTON!
      // Warm shoji-lit wall & wood pillars
      r(ctx, 0, 0, W, 56, '#FEF3C7');
      r(ctx, 0, 0, 6, 56, '#78350F'); r(ctx, 154, 0, 6, 56, '#78350F');
      // Soft glowing shoji sliding screen doors on left wall
      r(ctx, 10, 8, 66, 48, '#FFFBEB');
      for (let sx = 10; sx <= 76; sx += 16) r(ctx, sx, 8, 2, 48, '#92400E');
      for (let sy = 8; sy <= 56; sy += 12) r(ctx, 10, sy, 66, 2, '#92400E');
      // Diagonal warm afternoon sunlight pouring through shoji
      poly(ctx, [[12, 56], [76, 56], [98, 92], [18, 92]], 'rgba(254,240,138,0.18)');
      // Hanging Japanese scroll (kakejiku) on right wall
      r(ctx, 108, 10, 32, 36, '#D6D3D1');
      r(ctx, 112, 14, 24, 28, '#FFFFFF');
      r(ctx, 106, 9, 36, 3, '#78350F'); r(ctx, 106, 46, 36, 3, '#78350F');
      poly(ctx, [[114, 38], [124, 22], [134, 38]], '#475569');
      // Woven green Japanese tatami mat flooring with dark cloth borders
      r(ctx, 0, 56, W, 44, '#84CC16');
      for (let y = 56; y < 100; y += 4) r(ctx, 0, y, W, 1, '#65A30D');
      r(ctx, 0, 56, W, 3, '#14532D'); r(ctx, 79, 56, 3, 44, '#14532D'); r(ctx, 0, 78, W, 3, '#14532D');
      // Small wooden floor table (chabudai) & warm green teacup in upper-left corner
      r(ctx, 10, 62, 28, 8, '#78350F'); r(ctx, 12, 69, 3, 8, '#451A03'); r(ctx, 33, 69, 3, 8, '#451A03');
      r(ctx, 20, 58, 6, 5, '#FFFFFF'); r(ctx, 21, 59, 4, 2, '#22C55E');
      // === SOFT INVITING JAPANESE FUTON (布団) ===
      // Floor shadow under futon mattress
      r(ctx, 38, 84, 104, 6, 'rgba(20,83,45,0.42)');
      // Thick padded white/cream shikibuton bottom mattress
      r(ctx, 36, 62, 104, 24, '#F1F5F9');
      r(ctx, 36, 80, 104, 6, '#CBD5E1');
      r(ctx, 36, 62, 104, 2, '#FFFFFF');
      // Subtle quilted stitch lines on exposed mattress edge
      for (let qx = 46; qx < 68; qx += 10) r(ctx, qx, 64, 1, 16, '#CBD5E1');
      // Plump soft white pillow (makura) with light crease
      r(ctx, 40, 54, 24, 16, '#E2E8F0');
      r(ctx, 42, 53, 20, 12, '#FFFFFF');
      r(ctx, 46, 59, 12, 2, '#CBD5E1');
      // Cozy puffy indigo/sky-blue kakebuton duvet folded back invitingly!
      r(ctx, 64, 58, 78, 28, '#2563EB');
      r(ctx, 64, 58, 78, 3, '#60A5FA'); // top puff highlight
      r(ctx, 64, 80, 78, 6, '#1E3A8A'); // bottom shadow
      // Crisp white turned-down duvet cuff fold
      poly(ctx, [[64, 58], [76, 58], [72, 86], [62, 86]], '#F8FAFC');
      r(ctx, 73, 58, 2, 28, '#93C5FD');
      // Soft traditional diamond/wave fabric accents across duvet
      for (const [fx, fy] of [[84, 66], [102, 66], [120, 66], [93, 74], [111, 74], [129, 74]]) {
        r(ctx, fx, fy, 6, 3, '#93C5FD'); r(ctx, fx + 2, fy + 1, 2, 1, '#FEF08A');
      }
      // Cozy house slippers waiting neatly beside the futon
      r(ctx, 18, 86, 9, 4, '#EA580C'); r(ctx, 29, 86, 9, 4, '#EA580C');
      return true;
    }
    case 'kitchen_sink': {
      // Inspired by warm pixel kitchen reference: wood cabinets, yellow-white checkered tiles, hood, stove, orange kettle, yellow fridge, window with bamboo blind
      // Wall & tiled cream floor
      r(ctx, 0, 0, W, 36, '#64748B');
      r(ctx, 0, 79, W, 21, '#FDE68A');
      for (let fy = 79; fy < 100; fy += 5) r(ctx, 0, fy, W, 1, '#D97706');
      for (let fx = 0; fx < W; fx += 12) r(ctx, fx, 79, 1, 21, '#EAB308');
      // Yellow-and-white checkered tile backsplash
      for (let ty = 36; ty < 60; ty += 6) {
        for (let tx = 0; tx < 120; tx += 6) {
          const isYellow = ((tx / 6) + (ty / 6)) % 2 === 0;
          r(ctx, tx, ty, 6, 6, isYellow ? '#FACC15' : '#FEF9C3');
          r(ctx, tx, ty, 6, 1, 'rgba(180,83,9,0.22)');
          r(ctx, tx, ty, 1, 6, 'rgba(180,83,9,0.22)');
        }
      }
      // Left upper wooden cabinet
      r(ctx, 0, 8, 28, 24, '#B45309');
      r(ctx, 2, 10, 11, 20, '#92400E'); r(ctx, 15, 10, 11, 20, '#92400E');
      r(ctx, 0, 31, 28, 2, '#451A03');
      // Hanging silver utensils under left cabinet
      r(ctx, 6, 39, 16, 2, '#475569');
      r(ctx, 8, 41, 2, 9, '#CBD5E1'); r(ctx, 13, 41, 2, 10, '#CBD5E1'); r(ctx, 18, 41, 2, 8, '#CBD5E1');
      r(ctx, 12, 49, 4, 3, '#94A3B8');
      // Dark trapezoidal range hood over stove
      r(ctx, 41, 6, 16, 14, '#334155');
      poly(ctx, [[32, 34], [41, 18], [57, 18], [66, 34]], '#1E293B', '#0F172A');
      r(ctx, 32, 33, 34, 3, '#475569');
      // Center upper wooden cabinet with glass jars
      r(ctx, 70, 14, 48, 22, '#B45309');
      r(ctx, 68, 12, 52, 3, '#78350F');
      r(ctx, 73, 17, 18, 16, '#1E293B'); // glass window doors
      r(ctx, 75, 20, 5, 5, '#FDE047'); r(ctx, 82, 20, 5, 5, '#4ADE80');
      r(ctx, 75, 27, 5, 5, '#22C55E'); r(ctx, 82, 27, 5, 5, '#93C5FD');
      r(ctx, 94, 17, 21, 16, '#92400E'); r(ctx, 102, 29, 5, 1, '#FDE68A');
      // Countertop slab
      r(ctx, 0, 56, 119, 4, '#CBD5E1');
      r(ctx, 0, 59, 119, 1, '#64748B');
      // Left sink basin & curved faucet
      r(ctx, 4, 54, 24, 3, '#475569');
      r(ctx, 11, 44, 2, 11, '#E2E8F0');
      r(ctx, 11, 43, 6, 2, '#E2E8F0');
      r(ctx, 15, 45, 2, 3, '#38BDF8');
      // Lower wooden cabinets & drawers
      r(ctx, 0, 60, 119, 19, '#B45309');
      r(ctx, 0, 77, 119, 2, '#451A03');
      r(ctx, 3, 62, 28, 14, '#92400E'); r(ctx, 25, 67, 2, 4, '#FDE68A');
      r(ctx, 71, 62, 22, 4, '#92400E'); r(ctx, 79, 64, 6, 1, '#FEF08A');
      r(ctx, 71, 67, 22, 4, '#92400E'); r(ctx, 79, 69, 6, 1, '#FEF08A');
      r(ctx, 71, 72, 22, 4, '#92400E'); r(ctx, 79, 74, 6, 1, '#FEF08A');
      r(ctx, 96, 62, 20, 14, '#92400E'); r(ctx, 104, 65, 4, 1, '#FEF08A');
      // Silver stove & oven under range hood
      r(ctx, 34, 59, 32, 20, '#94A3B8');
      r(ctx, 35, 60, 30, 4, '#CBD5E1');
      r(ctx, 38, 61, 2, 2, '#0F172A'); r(ctx, 43, 61, 2, 2, '#0F172A'); r(ctx, 52, 61, 2, 2, '#0F172A'); r(ctx, 57, 61, 2, 2, '#0F172A');
      r(ctx, 38, 66, 24, 10, '#1E293B'); // oven glass
      poly(ctx, [[38, 76], [48, 66], [56, 66], [44, 76]], 'rgba(255,255,255,0.16)');
      // Pots on stove + orange kettle on counter
      r(ctx, 37, 49, 10, 7, '#CBD5E1'); r(ctx, 37, 48, 10, 2, '#EF4444'); // small pot red lid
      r(ctx, 51, 45, 11, 11, '#E2E8F0'); r(ctx, 50, 44, 13, 2, '#94A3B8'); // tall stock pot
      r(ctx, 76, 46, 9, 10, '#EA580C'); r(ctx, 77, 44, 7, 2, '#C2410C'); r(ctx, 85, 48, 3, 5, '#EA580C'); // orange kettle
      r(ctx, 98, 49, 12, 7, '#94A3B8'); r(ctx, 94, 48, 5, 2, '#1E293B'); // frying pan
      // Bright yellow refrigerator on the right with handles & note magnet
      r(ctx, 119, 26, 24, 53, '#FACC15');
      r(ctx, 119, 26, 4, 53, '#FDE047');
      r(ctx, 139, 26, 4, 53, '#EAB308');
      r(ctx, 119, 44, 24, 2, '#CA8A04'); // freezer seam
      r(ctx, 122, 31, 2, 10, '#FFFFFF'); // upper handle
      r(ctx, 122, 49, 2, 18, '#FFFFFF'); // lower handle
      r(ctx, 131, 33, 6, 7, '#FEF9C3'); r(ctx, 133, 35, 2, 1, '#64748B'); // sticky note
      r(ctx, 134, 30, 3, 3, '#EF4444'); // red magnet
      // Right window with woven bamboo blind
      r(ctx, 146, 18, 14, 36, '#E0F2FE');
      r(ctx, 146, 18, 14, 18, '#D97706');
      for (let by = 20; by < 36; by += 3) r(ctx, 146, by, 14, 1, '#FDE68A');
      r(ctx, 145, 18, 2, 36, '#451A03');
      r(ctx, 145, 53, 15, 2, '#451A03');
      return true;
    }
    case 'bathroom_tub': {
      // Warm Japanese tile bathroom (ofuro) with wooden stool, bucket & steaming tub!
      r(ctx, 0, 0, W, 56, '#E0F2FE'); r(ctx, 0, 56, W, 44, '#7DD3FC');
      for (let ty = 0; ty < 56; ty += 14) r(ctx, 0, ty, W, 1, 'rgba(2,132,199,0.2)');
      for (let tx = 0; tx < W; tx += 16) r(ctx, tx, 0, 1, 56, 'rgba(2,132,199,0.2)');
      // Frosted window & mirror above shelf
      r(ctx, 18, 10, 38, 26, '#FFFFFF'); r(ctx, 21, 13, 32, 20, '#BAE6FD');
      r(ctx, 120, 14, 24, 30, '#CBD5E1'); r(ctx, 123, 17, 18, 24, '#F0F9FF');
      // Shower faucet on right + hanging blue towel
      r(ctx, 128, 46, 8, 4, '#64748B'); r(ctx, 130, 50, 4, 10, '#94A3B8');
      r(ctx, 144, 22, 10, 28, '#3B82F6');
      // Deep white soaking bathtub filled with warm shimmering water
      r(ctx, 20, 44, 96, 40, '#FFFFFF'); r(ctx, 20, 80, 96, 4, '#CBD5E1');
      r(ctx, 26, 48, 84, 16, '#38BDF8'); r(ctx, 30, 50, 76, 4, '#7DD3FC');
      // Floating rubber duck!
      circle(ctx, 88, 48, 5, '#FACC15'); r(ctx, 92, 47, 4, 2, '#F97316');
      // Wooden bath stool & rising steam wisps
      r(ctx, 124, 72, 18, 6, '#D97706'); r(ctx, 126, 78, 3, 10, '#92400E'); r(ctx, 137, 78, 3, 10, '#92400E');
      for (let i = 0; i < 4; i++) r(ctx, 38 + i * 18, 20 + (i % 2) * 6, 3, 16, 'rgba(255,255,255,0.75)');
      return true;
    }
    case 'stairs_home': {
      r(ctx, 0, 0, W, H, '#FEF3C7');
      // Hanging framed art on warm hallway wall
      r(ctx, 22, 16, 26, 22, '#78350F'); r(ctx, 25, 19, 20, 16, '#BAE6FD');
      // Sturdy wooden staircase steps with risers, treads & diagonal handrail
      for (let s = 0; s < 6; s++) {
        const sx = 20 + s * 20, sy = 82 - s * 11;
        r(ctx, sx, sy, 22, 18 + s * 11, s % 2 === 0 ? '#92400E' : '#78350F');
        r(ctx, sx - 2, sy, 26, 4, '#D97706');
        r(ctx, sx - 2, sy, 26, 1, '#FDE68A');
      }
      ctx.strokeStyle = '#451A03'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(22, 62); ctx.lineTo(140, 2); ctx.stroke();
      for (let s = 0; s < 6; s++) r(ctx, 28 + s * 20, 58 - s * 11, 2, 24, '#78350F');
      return true;
    }
    case 'roof_tile': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 56);
      cloud(ctx, 18, 12, 24); cloud(ctx, 118, 18, 20);
      // Detailed curved Japanese kawara slate roof tiles
      poly(ctx, [[6, 62], [80, 16], [154, 62]], '#1E293B', '#09090B');
      r(ctx, 72, 12, 16, 8, '#334155'); r(ctx, 68, 11, 4, 9, '#FACC15'); r(ctx, 88, 11, 4, 9, '#FACC15');
      for (let y = 26; y < 60; y += 7) {
        const span = 12 + (y - 20) * 3.1;
        for (let tx = 80 - span / 2; tx < 80 + span / 2 - 4; tx += 9) {
          r(ctx, tx, y, 7, 5, '#334155'); r(ctx, tx, y, 7, 1, '#64748B');
        }
      }
      // Plaster wall & shoji window underneath eaves
      r(ctx, 28, 62, 104, 38, '#FEF3C7');
      r(ctx, 28, 62, 104, 4, '#451A03');
      r(ctx, 56, 74, 48, 20, '#FFFFFF'); r(ctx, 79, 74, 2, 20, '#78350F'); r(ctx, 56, 83, 48, 2, '#78350F');
      return true;
    }
    case 'key_gold': {
      r(ctx, 0, 0, W, H, '#1E293B');
      for (let x = 0; x < W; x += 16) r(ctx, x, 0, 1, H, 'rgba(255,255,255,0.04)');
      // Ornate gleaming golden house key with shadow & sparkle
      circle(ctx, 50, 52, 22, '#0F172A');
      circle(ctx, 50, 50, 22, '#D97706');
      circle(ctx, 48, 48, 20, '#FACC15');
      circle(ctx, 50, 50, 10, '#1E293B');
      r(ctx, 68, 44, 66, 12, '#FACC15'); r(ctx, 68, 44, 66, 3, '#FEF08A'); r(ctx, 68, 54, 66, 2, '#B45309');
      r(ctx, 104, 56, 8, 16, '#EAB308'); r(ctx, 118, 56, 8, 12, '#EAB308');
      // Small red keychain ribbon tag & shine glint
      r(ctx, 32, 34, 4, 4, '#FFFFFF'); r(ctx, 128, 36, 3, 3, '#FEF08A');
      return true;
    }
    case 'lamp_glow': {
      r(ctx, 0, 0, W, H, '#0F172A');
      r(ctx, 0, 82, W, 18, '#1E293B');
      // Warm radial pendant lamp glow halo
      circle(ctx, 80, 46, 46, 'rgba(253,224,71,0.12)');
      circle(ctx, 80, 46, 32, 'rgba(253,224,71,0.22)');
      // Cord & stylish pleated fabric lamp shade
      r(ctx, 79, 0, 2, 22, '#64748B');
      poly(ctx, [[54, 50], [66, 22], [94, 22], [106, 50]], '#FEF08A', '#CA8A04');
      r(ctx, 52, 48, 56, 4, '#FDE047');
      circle(ctx, 80, 54, 8, '#FFFFFF');
      return true;
    }
    case 'mirror_glass': {
      r(ctx, 0, 0, W, H, '#FDE68A');
      r(ctx, 0, 78, W, 22, '#B45309');
      // Carved ornate wooden standing mirror frame
      r(ctx, 46, 8, 68, 76, '#78350F'); r(ctx, 48, 10, 64, 72, '#B45309');
      r(ctx, 54, 16, 52, 60, '#BAE6FD');
      // Diagonal sparkling glass reflections
      poly(ctx, [[56, 70], [88, 18], [98, 18], [66, 70]], 'rgba(255,255,255,0.75)');
      poly(ctx, [[76, 74], [104, 30], [106, 36], [82, 74]], 'rgba(255,255,255,0.45)');
      r(ctx, 64, 26, 4, 4, '#FFFFFF');
      // Wooden counter stand & perfume bottle beside mirror
      r(ctx, 122, 66, 12, 16, '#EC4899'); r(ctx, 125, 61, 6, 5, '#FACC15');
      return true;
    }
    case 'garden_yard': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 54);
      cloud(ctx, 114, 12, 24);
      r(ctx, 0, 54, W, 46, '#22C55E'); r(ctx, 0, 54, W, 3, '#4ADE80');
      // White wooden backyard fence
      for (let x = 0; x < W; x += 12) r(ctx, x, 42, 6, 14, '#FFFFFF');
      r(ctx, 0, 47, W, 2, '#E2E8F0');
      // Stepping stone garden path & lush trees
      for (const [sx, sy] of [[86, 68], [78, 78], [92, 88]]) circle(ctx, sx, sy, 6, '#CBD5E1');
      connectedTree(ctx, 30, 74, '#16A34A', '#14532D', '#86EFAC', 34);
      connectedTree(ctx, 134, 68, '#15803D', '#052E16', '#4ADE80', 26);
      // Flower beds & watering can
      for (let i = 0; i < 6; i++) {
        const fx = 52 + i * 16, fy = 74 + (i % 2) * 10;
        r(ctx, fx, fy + 2, 2, 6, '#14532D');
        circle(ctx, fx + 1, fy, 4, i % 2 === 0 ? '#EC4899' : '#FACC15');
        circle(ctx, fx + 1, fy, 1.5, '#FFFFFF');
      }
      r(ctx, 116, 78, 12, 10, '#38BDF8'); r(ctx, 110, 74, 8, 3, '#0284C7');
      return true;
    }

    // ============== WEATHER (10 new) ==============
    case 'rainbow_sky': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 70);
      r(ctx, 0, 70, W, 30, '#22C55E');
      const cols = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6'];
      cols.forEach((c, i) => {
        ctx.strokeStyle = c; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(80, 76, 56 - i * 4, Math.PI, 0); ctx.stroke();
      });
      return true;
    }
    case 'foggy_hill': {
      // Atmospheric layered misty mountain valley fading into undulating pixel fog banks!
      sky(ctx, '#475569', '#64748B', '#CBD5E1', 64);
      // Faint pale diffused sun struggling through thick fog
      circle(ctx, 118, 22, 16, 'rgba(241,245,249,0.28)');
      circle(ctx, 118, 22, 10, 'rgba(255,255,255,0.42)');
      // Far mountain peaks barely visible behind haze
      poly(ctx, [[0, 62], [38, 26], [82, 62]], '#64748B');
      poly(ctx, [[58, 62], [108, 20], [160, 62]], '#64748B');
      // Soft mid-layer fog sheet
      r(ctx, 0, 38, W, 14, 'rgba(226,232,240,0.45)');
      poly(ctx, [[0, 40], [32, 34], [74, 42], [120, 32], [160, 38], [160, 56], [0, 56]], 'rgba(241,245,249,0.48)');
      // Midground dark misty mountain ridge + faint pine silhouettes
      poly(ctx, [[0, 74], [52, 42], [114, 74]], '#475569');
      poly(ctx, [[86, 74], [134, 44], [160, 74]], '#334155');
      for (const tx of [18, 30, 126, 142]) {
        r(ctx, tx, 58, 3, 18, '#334155');
        poly(ctx, [[tx - 6, 66], [tx + 1.5, 48], [tx + 9, 66]], '#334155');
      }
      // Subtle distant shrine torii peeking through mist
      r(ctx, 74, 54, 2, 14, 'rgba(153,27,27,0.55)'); r(ctx, 84, 54, 2, 14, 'rgba(153,27,27,0.55)');
      r(ctx, 71, 52, 18, 2, 'rgba(153,27,27,0.55)');
      // Thick rolling foreground ground & undulating misty fog banks!
      r(ctx, 0, 72, W, 28, '#1E293B');
      poly(ctx, [[0, 66], [28, 58], [62, 66], [96, 56], [136, 64], [160, 58], [160, 78], [0, 78]], 'rgba(241,245,249,0.72)');
      poly(ctx, [[0, 78], [44, 70], [88, 78], [128, 70], [160, 76], [160, 92], [0, 92]], 'rgba(226,232,240,0.62)');
      // Delicate floating mist ribbons across valley
      r(ctx, 12, 46, 48, 3, 'rgba(255,255,255,0.62)');
      r(ctx, 86, 52, 58, 3, 'rgba(255,255,255,0.58)');
      r(ctx, 32, 86, 66, 3, 'rgba(255,255,255,0.48)');
      return true;
    }
    case 'typhoon_swirl': {
      r(ctx, 0, 0, W, H, '#0F172A');
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#38BDF8' : '#E2E8F0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(80, 50, 12 + i * 10, i * 0.6, i * 0.6 + Math.PI * 1.4);
        ctx.stroke();
      }
      circle(ctx, 80, 50, 8, '#020617');
      return true;
    }
    case 'sunshine_day': {
      sky(ctx, '#0284C7', '#38BDF8', '#FEF08A', 76);
      circle(ctx, 80, 38, 18, '#FACC15');
      circle(ctx, 80, 38, 12, '#FEF9C3');
      r(ctx, 0, 76, W, 24, '#22C55E');
      return true;
    }
    case 'hot_sun': {
      sky(ctx, '#DC2626', '#F97316', '#FDE047', 74);
      circle(ctx, 80, 38, 22, '#FFFFFF');
      r(ctx, 0, 74, W, 26, '#D97706');
      return true;
    }
    case 'cold_frost': {
      sky(ctx, '#0C4A6E', '#0284C7', '#BAE6FD', 70);
      r(ctx, 0, 70, W, 30, '#FFFFFF');
      r(ctx, 78, 16, 4, 48, '#FFFFFF'); r(ctx, 56, 38, 48, 4, '#FFFFFF');
      r(ctx, 64, 24, 32, 32, 'rgba(224,242,254,0.45)');
      return true;
    }
    case 'storm_wave': {
      sky(ctx, '#09090B', '#1E293B', '#334155', 56);
      r(ctx, 0, 56, W, 44, '#0369A1');
      for (let i = 0; i < 6; i++) r(ctx, i * 28, 62 + (i % 2) * 10, 22, 6, '#E0F2FE');
      for (let i = 0; i < 20; i++) r(ctx, (i * 19) % W, (i * 13) % 60, 2, 10, '#7DD3FC');
      return true;
    }
    case 'ice_crystal': {
      r(ctx, 0, 0, W, H, '#0C4A6E');
      poly(ctx, [[80, 12], [116, 44], [100, 86], [60, 86], [44, 44]], '#38BDF8', '#FFFFFF');
      poly(ctx, [[80, 12], [96, 44], [70, 86]], '#E0F2FE');
      return true;
    }
    case 'starry_night': {
      r(ctx, 0, 0, W, H, '#020617');
      for (let i = 0; i < 36; i++) r(ctx, (i * 29) % W, (i * 19) % 76, i % 5 === 0 ? 4 : 2, i % 5 === 0 ? 4 : 2, i % 3 === 0 ? '#FEF08A' : '#FFFFFF');
      r(ctx, 0, 80, W, 20, '#0F172A');
      return true;
    }
    case 'full_moon': {
      sky(ctx, '#020617', '#1E1B4B', '#312E81', 78);
      circle(ctx, 80, 38, 22, '#FEF08A');
      circle(ctx, 74, 34, 4, '#EAB308'); circle(ctx, 88, 44, 5, '#EAB308');
      r(ctx, 0, 78, W, 22, '#09090B');
      return true;
    }

    // ============== SEASONS (10 new) ==============
    case 'snowman_yard': {
      sky(ctx, '#1E3A8A', '#3B82F6', '#93C5FD', 68);
      r(ctx, 0, 68, W, 32, '#FFFFFF');
      drawPixelSnowman(ctx, 80, 84, 1.35);
      for (let i = 0; i < 20; i++) r(ctx, (i * 23) % W, (i * 17) % 80, 3, 3, '#FFFFFF');
      return true;
    }
    case 'fireworks_night': {
      // Deep indigo night sky with vibrant multi-color bursts over red torii lantern frame, shrine & glowing sakura!
      sky(ctx, '#020617', '#0F172A', '#1E1B4B', 76);
      // Twinkling night stars
      for (let i = 0; i < 22; i++) r(ctx, (i * 29 + 7) % W, (i * 13 + 3) % 52, 1, 1, '#E2E8F0');
      // Layered colorful chrysanthemum fireworks bursts
      const bursts: [number, number, number, string, string][] = [
        [34, 24, 18, '#F8FAFC', '#F472B6'],
        [78, 22, 23, '#FEF08A', '#F43F5E'],
        [124, 26, 17, '#34D399', '#38BDF8'],
        [102, 42, 11, '#E879F9', '#FDE047'],
        [52, 44, 10, '#38BDF8', '#FFFFFF'],
      ];
      for (const [fx, fy, rad, c1, c2] of bursts) {
        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * 2 * i) / 16;
          for (let d = 4; d <= rad; d += 4) {
            r(ctx, fx + Math.cos(a) * d, fy + Math.sin(a) * d, d > rad - 5 ? 2 : 1.5, d > rad - 5 ? 2 : 1.5, d % 8 === 0 ? c1 : c2);
          }
        }
        circle(ctx, fx, fy, 2.5, '#FFFFFF');
      }
      // Illuminated shrine roof & glowing pink sakura tree on right
      r(ctx, 110, 62, 34, 18, '#7C2D12');
      poly(ctx, [[104, 62], [127, 52], [150, 62]], '#334155', '#94A3B8');
      r(ctx, 120, 68, 14, 10, '#FEF08A');
      r(ctx, 140, 62, 4, 20, '#451A03');
      circle(ctx, 142, 54, 11, '#F472B6'); circle(ctx, 134, 58, 8, '#FBCFE8'); circle(ctx, 150, 58, 8, '#EC4899');
      // Red torii lantern stage frame on left/horizon
      r(ctx, 6, 56, 4, 28, '#DC2626'); r(ctx, 42, 56, 4, 28, '#DC2626'); r(ctx, 78, 56, 4, 28, '#DC2626');
      r(ctx, 2, 53, 86, 4, '#B91C1C'); r(ctx, 4, 60, 82, 2, '#991B1B');
      for (let lx = 10; lx <= 74; lx += 9) {
        r(ctx, lx, 62, 5, 7, '#EF4444');
        r(ctx, lx + 1, 64, 3, 3, '#FEF08A');
      }
      // Distant dark ground & cheering crowd silhouette
      r(ctx, 0, 80, W, 20, '#09090B');
      for (let cx = 2; cx < W; cx += 6) {
        const ch = 6 + ((cx * 7) % 5);
        circle(ctx, cx + 2, 84 - ch + 6, 2.5, '#0F172A');
        r(ctx, cx, 86 - ch + 6, 5, ch + 10, '#09090B');
      }
      return true;
    }
    case 'sunflower_field': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 50);
      // Soft cumulus clouds
      circle(ctx, 28, 22, 8, '#FFFFFF'); circle(ctx, 38, 20, 10, '#FFFFFF'); circle(ctx, 48, 23, 7, '#FFFFFF');
      circle(ctx, 118, 18, 7, '#FFFFFF'); circle(ctx, 128, 16, 9, '#FFFFFF'); circle(ctx, 138, 19, 6, '#FFFFFF');
      // Lush rolling green hill & layered foliage meadow
      poly(ctx, [[0, 56], [42, 46], [100, 54], [160, 44], [160, 100], [0, 100]], '#15803D');
      r(ctx, 0, 58, W, 42, '#166534');
      // Helper-like layered radiant sunflowers (back row small, front row bold close-up)
      const flowers: [number, number, number][] = [
        [18, 56, 9], [52, 52, 10], [106, 52, 10], [142, 56, 9],
        [36, 70, 14], [80, 58, 19], [124, 70, 14],
      ];
      for (const [fx, fy, fr] of flowers) {
        // Thick stem & broad serrated green leaves
        r(ctx, fx - 2, fy + fr * 0.4, 4, H - fy, '#14532D');
        r(ctx, fx - 1, fy + fr * 0.4, 1.5, H - fy, '#22C55E');
        poly(ctx, [[fx - 2, fy + fr + 6], [fx - fr - 2, fy + fr], [fx - 4, fy + fr + 14]], '#22C55E', '#14532D');
        poly(ctx, [[fx + 2, fy + fr + 8], [fx + fr + 2, fy + fr + 2], [fx + 4, fy + fr + 16]], '#16A34A', '#14532D');
        // Back orange-gold petal ring
        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * 2 * i) / 16;
          circle(ctx, fx + Math.cos(a) * (fr * 0.95), fy + Math.sin(a) * (fr * 0.95), fr * 0.28, '#EA580C');
        }
        // Bright sunny yellow front petals
        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * 2 * i) / 16 + 0.19;
          circle(ctx, fx + Math.cos(a) * (fr * 0.88), fy + Math.sin(a) * (fr * 0.88), fr * 0.24, '#FACC15');
          circle(ctx, fx + Math.cos(a) * (fr * 0.92), fy + Math.sin(a) * (fr * 0.92), fr * 0.1, '#FEF08A');
        }
        // Textured Fibonacci-like dark brown seed center
        circle(ctx, fx, fy, fr * 0.56, '#451A03');
        circle(ctx, fx, fy, fr * 0.46, '#78350F');
        for (let dy = -fr * 0.35; dy <= fr * 0.35; dy += 3) {
          for (let dx = -fr * 0.35; dx <= fr * 0.35; dx += 3) {
            if (dx * dx + dy * dy < fr * fr * 0.2) r(ctx, fx + dx, fy + dy, 1.5, 1.5, (Math.round(dx + dy) % 2 === 0) ? '#92400E' : '#D97706');
          }
        }
      }
      // Drifting golden pollen & tiny butterfly
      r(ctx, 64, 34, 2, 2, '#FEF08A'); r(ctx, 98, 28, 2, 2, '#FEF08A');
      r(ctx, 108, 36, 3, 2, '#F472B6'); r(ctx, 111, 36, 3, 2, '#F472B6');
      return true;
    }
    case 'maple_leaf': {
      r(ctx, 0, 0, W, H, '#7C2D12');
      poly(ctx, [[80, 14], [92, 40], [118, 34], [98, 56], [108, 76], [80, 66], [52, 76], [62, 56], [42, 34], [68, 40]], '#EF4444', '#FEF08A');
      r(ctx, 78, 66, 4, 20, '#450A0A');
      return true;
    }
    case 'falling_leaves': {
      sky(ctx, '#7C2D12', '#EA580C', '#FDBA74', 70);
      r(ctx, 0, 70, W, 30, '#78350F');
      connectedTree(ctx, 30, 80, '#D97706', '#78350F', '#FDE68A', 42, '#451A03');
      for (let i = 0; i < 18; i++) r(ctx, 48 + (i * 19) % 106, 20 + (i * 13) % 68, 5, 3, i % 2 === 0 ? '#EF4444' : '#FACC15');
      return true;
    }
    case 'hanami_picnic': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#FCE7F3', 62);
      r(ctx, 0, 62, W, 38, '#22C55E');
      connectedTree(ctx, 80, 70, '#F472B6', '#BE185D', '#FBCFE8', 46);
      r(ctx, 38, 76, 84, 16, '#3B82F6');
      r(ctx, 64, 78, 32, 10, '#FEF3C7');
      return true;
    }
    case 'rainy_hydrangea': {
      r(ctx, 0, 0, W, H, '#1E293B');
      circle(ctx, 80, 48, 26, '#818CF8');
      circle(ctx, 68, 42, 10, '#C084FC'); circle(ctx, 92, 54, 10, '#60A5FA');
      for (let i = 0; i < 18; i++) r(ctx, (i * 17) % W, (i * 21) % H, 2, 8, '#7DD3FC');
      return true;
    }
    case 'watermelon_slice': {
      r(ctx, 0, 0, W, H, '#0284C7');
      circle(ctx, 80, 58, 36, '#16A34A');
      r(ctx, 30, 12, 100, 46, '#0284C7');
      circle(ctx, 80, 58, 30, '#EF4444');
      r(ctx, 36, 12, 88, 46, '#0284C7');
      for (const [sx, sy] of [[66, 66], [80, 70], [94, 66], [74, 78], [88, 78]]) r(ctx, sx, sy, 3, 4, '#09090B');
      return true;
    }
    case 'festival_lantern': {
      // Inspired by reference: dark night sky with 2 giant golden-purple chrysanthemum fireworks above 2 ornate lantern-covered dashi floats!
      sky(ctx, '#020617', '#1E1B4B', '#312E81', 78);
      for (let i = 0; i < 18; i++) r(ctx, (i * 31 + 5) % W, (i * 11 + 4) % 44, 1, 1, '#F8FAFC');
      // Two giant spherical golden-purple chrysanthemum fireworks
      const shells: [number, number, number][] = [[44, 28, 26], [116, 26, 28]];
      for (const [fx, fy, rad] of shells) {
        const glow = ctx.createRadialGradient(fx, fy, 2, fx, fy, rad + 8);
        glow.addColorStop(0, 'rgba(254,240,138,0.45)');
        glow.addColorStop(0.55, 'rgba(192,132,252,0.22)');
        glow.addColorStop(1, 'rgba(2,6,23,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(fx, fy, rad + 8, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 20; i++) {
          const a = (Math.PI * 2 * i) / 20;
          for (let d = 4; d <= rad; d += 3.5) {
            r(ctx, fx + Math.cos(a) * d, fy + Math.sin(a) * d, 2, 2, d < rad * 0.45 ? '#FFFFFF' : d < rad * 0.78 ? '#FACC15' : '#C084FC');
          }
        }
      }
      // Two ornate tiered Japanese dashi / mikoshi festival floats glowing with rows of warm paper lanterns
      for (const baseX of [16, 92]) {
        // Dark timber base & wheels
        r(ctx, baseX + 4, 78, 44, 14, '#451A03');
        circle(ctx, baseX + 12, 92, 6, '#18181B'); circle(ctx, baseX + 40, 92, 6, '#18181B');
        // Tiered vermilion & gold roof structure
        poly(ctx, [[baseX - 2, 54], [baseX + 26, 44], [baseX + 54, 54]], '#7F1D1D', '#FACC15');
        r(ctx, baseX + 2, 54, 48, 24, '#450A0A');
        r(ctx, baseX + 10, 38, 32, 8, '#7F1D1D');
        poly(ctx, [[baseX + 4, 38], [baseX + 26, 31], [baseX + 48, 38]], '#991B1B', '#FDE047');
        // Rows of bright glowing warm yellow-white chochin lanterns!
        for (let row = 0; row < 3; row++) {
          const ly = 56 + row * 7;
          for (let lx = baseX + 4; lx <= baseX + 42; lx += 7) {
            r(ctx, lx, ly, 5, 5, '#FEF08A');
            r(ctx, lx + 1, ly + 1, 3, 3, '#FFFFFF');
          }
        }
        // Upper lantern crest
        for (let lx = baseX + 13; lx <= baseX + 35; lx += 6) r(ctx, lx, 40, 4, 5, '#FEF08A');
      }
      // Foreground crowd silhouette enjoying matsuri
      r(ctx, 0, 88, W, 12, '#09090B');
      for (let cx = 0; cx < W; cx += 7) {
        circle(ctx, cx + 3, 89 - (cx % 3), 2.5, '#18181B');
      }
      return true;
    }
    case 'kotatsu_winter': {
      // Cozy Japanese winter room wall + tatami floor grid
      r(ctx, 0, 0, W, 56, '#FEF3C7');
      r(ctx, 0, 52, W, 4, '#92400E'); // wooden baseboard
      r(ctx, 0, 56, W, 44, '#A3B16B'); // warm tatami mats
      for (let tx = 0; tx < W; tx += 40) r(ctx, tx, 56, 3, 44, '#14532D');
      r(ctx, 0, 74, W, 2, '#14532D');
      for (let ty = 58; ty < H; ty += 3) r(ctx, 0, ty, W, 1, 'rgba(255,255,255,0.12)');
      // Snowy shoji window at back-right
      r(ctx, 100, 6, 46, 36, '#78350F');
      r(ctx, 104, 10, 18, 28, '#DBEAFE');
      r(ctx, 124, 10, 18, 28, '#DBEAFE');
      r(ctx, 104, 24, 38, 2, '#78350F');
      for (const [sx, sy] of [[108, 14], [116, 20], [130, 16], [136, 30], [112, 32]]) {
        r(ctx, sx, sy, 2, 2, '#FFFFFF');
      }
      // Hanging warm scroll wall art at back-left
      r(ctx, 18, 8, 20, 32, '#7C2D12');
      r(ctx, 21, 11, 14, 24, '#FFFBEB');
      circle(ctx, 28, 21, 4, '#DC2626');
      r(ctx, 24, 27, 8, 2, '#1E293B');
      // Soft floor shadow under kotatsu
      r(ctx, 16, 84, 128, 8, 'rgba(20,20,10,0.28)');
      // Thick draped quilted crimson-and-gold futon blanket with folds
      poly(ctx, [[18, 84], [30, 52], [130, 52], [142, 84]], '#B91C1C', '#7F1D1D');
      poly(ctx, [[22, 82], [33, 55], [127, 55], [138, 82]], '#DC2626');
      // Subtle diamond quilt & cream floral accent pattern
      for (let fx = 36; fx < 126; fx += 14) {
        r(ctx, fx, 58, 2, 22, '#991B1B');
        r(ctx, fx + 6, 63, 4, 4, '#FDE68A');
        r(ctx, fx + 7, 64, 2, 2, '#F59E0B');
      }
      // Warm glowing orange quartz heater glow peeking underneath front hem!
      r(ctx, 56, 81, 48, 4, '#FB923C');
      r(ctx, 62, 82, 36, 2, '#FEF08A');
      // Dark lacquered wooden tabletop with edge highlight
      r(ctx, 32, 46, 96, 10, '#451A03');
      r(ctx, 34, 45, 92, 8, '#78350F');
      r(ctx, 36, 46, 88, 2, '#B45309');
      // Woven basket of 5 bright mikan oranges on tabletop
      r(ctx, 66, 41, 24, 7, '#D97706');
      r(ctx, 68, 44, 20, 3, '#92400E');
      for (const [ox, oy] of [[71, 39], [77, 38], [83, 39], [74, 34], [80, 34]]) {
        circle(ctx, ox, oy, 3.6, '#F97316');
        r(ctx, ox - 1, oy - 3, 2, 1, '#16A34A');
      }
      // Ceramic kyusu teapot + 2 green yunomi cups + steam wisps
      r(ctx, 44, 36, 12, 10, '#334155');
      r(ctx, 46, 34, 8, 2, '#475569');
      r(ctx, 56, 39, 4, 3, '#334155'); // spout
      r(ctx, 40, 39, 4, 2, '#92400E'); // side handle
      r(ctx, 102, 40, 7, 7, '#E2E8F0'); r(ctx, 103, 41, 5, 2, '#4ADE80');
      r(ctx, 112, 40, 7, 7, '#E2E8F0'); r(ctx, 113, 41, 5, 2, '#4ADE80');
      r(ctx, 105, 34, 1, 4, 'rgba(255,255,255,0.8)');
      r(ctx, 115, 32, 1, 5, 'rgba(255,255,255,0.8)');
      return true;
    }

    // ============== FOOD (Detailed Yasai, Sushi, Onigiri, Egg, Bread, Apple, Curry, Dango!) ==============
    case 'sushi_plate': {
      // Dark wooden table + sleek sushi geta board with salmon, tuna, shrimp, tamago, maki, ginger, wasabi & soy dish!
      r(ctx, 0, 0, W, H, '#1E293B');
      for (let y = 0; y < H; y += 12) r(ctx, 0, y, W, 1, '#0F172A');
      // Wooden sushi geta platter with shadow
      r(ctx, 14, 24, 132, 56, 'rgba(2,6,23,0.6)');
      r(ctx, 12, 20, 132, 52, '#D97706');
      r(ctx, 12, 68, 132, 6, '#92400E');
      r(ctx, 20, 74, 12, 6, '#78350F'); r(ctx, 124, 74, 12, 6, '#78350F');
      for (let gx = 20; gx < 140; gx += 18) r(ctx, gx, 20, 1, 48, '#B45309');
      // 1) SALMON NIGIRI (orange with white fat marbling stripes)
      r(ctx, 22, 34, 26, 12, '#F1F5F9'); // rice
      r(ctx, 20, 27, 30, 10, '#F97316'); // salmon fish
      r(ctx, 24, 28, 3, 8, '#FED7AA'); r(ctx, 32, 28, 3, 8, '#FED7AA'); r(ctx, 40, 28, 3, 8, '#FED7AA');
      // 2) TUNA MAGURO NIGIRI (deep crimson)
      r(ctx, 56, 34, 26, 12, '#F1F5F9');
      r(ctx, 54, 27, 30, 10, '#DC2626');
      r(ctx, 56, 28, 26, 2, '#FCA5A5');
      // 3) TAMAGO EGG NIGIRI (golden yellow with crisp black nori belt!)
      r(ctx, 90, 34, 26, 12, '#F1F5F9');
      r(ctx, 88, 27, 30, 10, '#FACC15');
      r(ctx, 100, 27, 6, 19, '#09090B'); // nori strap
      // 4) EBI SHRIMP NIGIRI (pink-white with forked orange tail)
      r(ctx, 22, 54, 24, 10, '#F1F5F9');
      r(ctx, 20, 48, 28, 8, '#FB7185'); r(ctx, 26, 49, 4, 6, '#FFFFFF'); r(ctx, 36, 49, 4, 6, '#FFFFFF');
      poly(ctx, [[48, 50], [56, 46], [56, 56]], '#EA580C');
      // 5) TWO MAKI ROLLS showing nori, white rice & cucumber/tuna center
      for (const [mx, core] of [[68, '#22C55E'], [88, '#EF4444']] as const) {
        circle(ctx, mx, 55, 8, '#09090B');
        circle(ctx, mx, 55, 6, '#FFFFFF');
        circle(ctx, mx, 55, 2.5, core);
      }
      // Pickled pink ginger (gari) + green wasabi mound + tiny soy sauce dish
      r(ctx, 104, 52, 10, 8, '#FBCFE8'); r(ctx, 108, 49, 8, 6, '#F472B6');
      poly(ctx, [[122, 60], [128, 49], [134, 60]], '#4ADE80');
      circle(ctx, 129, 35, 9, '#FFFFFF'); circle(ctx, 129, 35, 6, '#451A03');
      // Wooden chopsticks resting at bottom
      r(ctx, 18, 86, 124, 3, '#FDE68A');
      return true;
    }
    case 'onigiri_tri': {
      r(ctx, 0, 0, W, H, '#FEF3C7');
      // Bamboo plate mat underneath
      r(ctx, 16, 74, 128, 16, '#D97706');
      for (let bx = 20; bx < 140; bx += 6) r(ctx, bx, 74, 1, 16, '#92400E');
      // Plump rounded triangle rice ball with soft shadow & textured grains
      poly(ctx, [[80, 16], [124, 80], [36, 80]], '#CBD5E1');
      poly(ctx, [[80, 18], [120, 78], [40, 78]], '#FFFFFF');
      for (const [gx, gy] of [[72, 38], [86, 44], [64, 54], [96, 56], [78, 52]]) r(ctx, gx, gy, 3, 2, '#E2E8F0');
      // Crisp dark toasted nori seaweed wrap hugging the bottom center
      r(ctx, 60, 56, 40, 24, '#052E16');
      r(ctx, 62, 58, 36, 20, '#09090B');
      // Tiny salmon/umeboshi filling peek at top
      circle(ctx, 80, 32, 4, '#FB7185');
      return true;
    }
    case 'egg_fried': {
      r(ctx, 0, 0, W, H, '#334155');
      // Black cast-iron frying pan + wooden handle
      circle(ctx, 80, 50, 42, '#0F172A');
      circle(ctx, 80, 50, 37, '#1E293B');
      r(ctx, 118, 45, 38, 10, '#78350F'); r(ctx, 118, 46, 36, 3, '#B45309');
      // Organic wavy fried egg white with crispy golden edges
      circle(ctx, 72, 46, 22, '#FEF3C7');
      circle(ctx, 88, 52, 20, '#FFFFFF');
      circle(ctx, 76, 58, 18, '#FFFFFF');
      circle(ctx, 78, 48, 22, '#FFFFFF');
      // Glossy sunny-side-up golden yolk
      circle(ctx, 80, 48, 13, '#F97316');
      circle(ctx, 79, 47, 11, '#FACC15');
      circle(ctx, 75, 43, 3.5, '#FEF9C3');
      // Tiny black pepper specks
      for (const [px, py] of [[68, 40], [92, 54], [74, 62]]) r(ctx, px, py, 2, 2, '#1E293B');
      return true;
    }
    case 'bread_loaf': {
      r(ctx, 0, 0, W, H, '#78350F');
      for (let y = 0; y < H; y += 12) r(ctx, 0, y, W, 1, '#5C2B10');
      // Wooden cutting board
      r(ctx, 16, 62, 128, 24, '#B45309'); r(ctx, 16, 82, 128, 4, '#451A03');
      // Golden crusty artisan loaf + diagonal bakery score slashes
      r(ctx, 28, 34, 86, 40, '#B45309');
      r(ctx, 32, 24, 78, 20, '#F59E0B');
      r(ctx, 34, 24, 74, 4, '#FDE047');
      for (let x = 44; x < 98; x += 18) {
        ctx.strokeStyle = '#FEF3C7'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x + 8, 44); ctx.stroke();
      }
      // Sliced fluffy cream bread piece resting in front right
      r(ctx, 102, 42, 32, 36, '#D97706');
      r(ctx, 106, 46, 24, 28, '#FEF3C7');
      r(ctx, 110, 54, 4, 3, '#FDE68A'); r(ctx, 120, 62, 3, 3, '#FDE68A');
      return true;
    }
    case 'veggie_basket': {
      // Rich overflowing woven rattan basket packed with detailed pixel vegetables (野菜)!
      r(ctx, 0, 0, W, 62, '#FEF3C7');
      r(ctx, 0, 62, W, 38, '#B45309');
      r(ctx, 0, 62, W, 2, '#D97706');
      // Soft table shadow
      r(ctx, 24, 84, 112, 6, 'rgba(69,26,3,0.4)');
      // === OVERFLOWING COLORFUL VEGETABLES ===
      // 1) Leafy Green Cabbage (back-left)
      circle(ctx, 46, 44, 16, '#15803D');
      circle(ctx, 46, 43, 13, '#4ADE80');
      r(ctx, 40, 36, 12, 3, '#DCFCE7'); r(ctx, 38, 44, 16, 2, '#22C55E');
      // 2) Bright Purple Eggplant / Nasu (back-center)
      poly(ctx, [[64, 52], [74, 24], [86, 26], [82, 52]], '#581C87');
      poly(ctx, [[68, 50], [75, 26], [82, 28], [78, 50]], '#7E22CE');
      r(ctx, 73, 21, 10, 5, '#16A34A'); r(ctx, 77, 16, 3, 6, '#14532D');
      // 3) Golden Sweet Corn Cob (back-right)
      r(ctx, 92, 22, 14, 30, '#FACC15');
      for (let cy = 24; cy < 50; cy += 4) for (let cx = 94; cx < 104; cx += 4) r(ctx, cx, cy, 3, 3, '#FEF08A');
      poly(ctx, [[90, 52], [86, 32], [94, 52]], '#16A34A');
      poly(ctx, [[106, 52], [112, 34], [102, 52]], '#22C55E');
      // 4) Fluffy Broccoli Florets (left front)
      r(ctx, 48, 46, 7, 12, '#86EFAC');
      circle(ctx, 42, 42, 8, '#15803D'); circle(ctx, 52, 38, 9, '#16A34A'); circle(ctx, 60, 44, 7, '#22C55E');
      r(ctx, 48, 34, 6, 3, '#4ADE80');
      // 5) Crisp Orange Carrots with leafy tops (center diagonal)
      poly(ctx, [[66, 56], [86, 38], [94, 46], [72, 60]], '#EA580C');
      poly(ctx, [[68, 54], [85, 40], [90, 44], [72, 58]], '#F97316');
      r(ctx, 88, 34, 6, 6, '#16A34A'); r(ctx, 92, 30, 6, 6, '#22C55E');
      // 6) Glossy Red Tomato & Green Bell Pepper (right front)
      circle(ctx, 114, 48, 12, '#DC2626');
      circle(ctx, 112, 46, 9, '#EF4444');
      r(ctx, 108, 40, 4, 4, '#FCA5A5');
      r(ctx, 111, 35, 6, 3, '#16A34A');
      // 7) Long crisp green Cucumber sticking out right
      r(ctx, 120, 32, 10, 26, '#15803D');
      r(ctx, 122, 34, 4, 22, '#4ADE80');
      // === WOVEN RATTAN BASKET ===
      poly(ctx, [[26, 52], [134, 52], [122, 86], [38, 86]], '#92400E', '#451A03');
      // Crisp braided wicker weave grid
      for (let by = 58; by <= 82; by += 6) {
        r(ctx, 30 + (by - 58) * 0.3, by, 100 - (by - 58) * 0.6, 2, '#D97706');
      }
      for (let bx = 38; bx < 122; bx += 12) {
        r(ctx, bx, 52, 3, 34, '#78350F');
      }
      // Thick braided top basket rim
      r(ctx, 22, 49, 116, 7, '#B45309');
      r(ctx, 24, 50, 112, 2, '#F59E0B');
      for (let rx = 26; rx < 132; rx += 10) r(ctx, rx, 52, 5, 3, '#78350F');
      return true;
    }
    case 'fruit_apple': {
      r(ctx, 0, 0, W, 68, '#FEF08A');
      r(ctx, 0, 68, W, 32, '#D97706');
      // Assorted fruit group: crisp red apple, orange mikan & yellow banana!
      circle(ctx, 64, 54, 22, '#DC2626');
      circle(ctx, 62, 52, 18, '#EF4444');
      r(ctx, 62, 22, 4, 12, '#78350F');
      poly(ctx, [[66, 26], [82, 20], [78, 32]], '#22C55E');
      r(ctx, 50, 42, 5, 9, '#FCA5A5');
      // Orange mikan next to apple
      circle(ctx, 106, 60, 15, '#EA580C');
      circle(ctx, 104, 58, 12, '#F97316');
      r(ctx, 105, 44, 3, 4, '#16A34A');
      // Yellow crescent banana
      poly(ctx, [[82, 74], [116, 78], [134, 62], [128, 56], [112, 68], [84, 66]], '#FACC15', '#CA8A04');
      return true;
    }
    case 'water_glass': {
      r(ctx, 0, 0, W, H, '#0F172A');
      r(ctx, 0, 74, W, 26, '#334155');
      // Tall clear drinking glass + ice cubes + cool sparkling water
      r(ctx, 54, 16, 52, 68, '#E0F2FE');
      r(ctx, 58, 32, 44, 48, '#0284C7');
      r(ctx, 58, 32, 44, 10, '#38BDF8');
      // Ice cubes bobbing at surface
      r(ctx, 64, 28, 12, 12, '#E0F2FE'); r(ctx, 66, 30, 8, 8, '#BAE6FD');
      r(ctx, 82, 32, 11, 11, '#E0F2FE');
      // Glossy glass vertical reflection & bubbles
      r(ctx, 62, 20, 4, 56, 'rgba(255,255,255,0.45)');
      circle(ctx, 84, 56, 3, '#BAE6FD'); circle(ctx, 72, 66, 2, '#E0F2FE');
      return true;
    }
    case 'milk_carton': {
      r(ctx, 0, 0, W, 72, '#BAE6FD');
      r(ctx, 0, 72, W, 28, '#92400E');
      // Classic gable-top Japanese milk carton
      r(ctx, 54, 26, 52, 58, '#FFFFFF');
      r(ctx, 90, 26, 16, 58, '#E2E8F0');
      poly(ctx, [[54, 26], [80, 10], [106, 26]], '#0284C7');
      r(ctx, 54, 22, 52, 5, '#0369A1');
      r(ctx, 54, 48, 52, 20, '#3B82F6');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText('MILK', 73, 62);
      // Small glass of fresh milk beside carton
      r(ctx, 116, 52, 18, 32, '#E0F2FE'); r(ctx, 118, 60, 14, 22, '#FFFFFF');
      return true;
    }
    case 'curry_rice': {
      r(ctx, 0, 0, W, H, '#78350F');
      for (let y = 0; y < H; y += 12) r(ctx, 0, y, W, 1, '#5C2B10');
      // Large oval porcelain plate
      circle(ctx, 80, 52, 42, '#CBD5E1');
      circle(ctx, 80, 50, 40, '#FFFFFF');
      // Half white rice, half rich brown Japanese curry sauce
      circle(ctx, 64, 50, 26, '#F1F5F9');
      circle(ctx, 94, 50, 26, '#92400E');
      circle(ctx, 96, 48, 22, '#B45309');
      // Chunky carrot, potato & beef pieces inside curry
      r(ctx, 88, 38, 10, 8, '#F97316'); r(ctx, 102, 46, 11, 9, '#FDE68A');
      r(ctx, 90, 56, 12, 8, '#451A03'); r(ctx, 104, 38, 6, 5, '#4ADE80');
      // Red fukujinzuke pickles on rice rim + silver spoon
      r(ctx, 48, 36, 10, 6, '#DC2626');
      r(ctx, 20, 84, 52, 4, '#CBD5E1'); circle(ctx, 18, 86, 6, '#E2E8F0');
      return true;
    }
    case 'dango_skewer': {
      r(ctx, 0, 0, W, H, '#FCE7F3');
      // Subtle cherry blossom petals floating behind
      r(ctx, 24, 18, 4, 3, '#F472B6'); r(ctx, 130, 22, 4, 3, '#FBCFE8'); r(ctx, 110, 80, 4, 3, '#F472B6');
      // Wooden bamboo skewer + glossy pink, white & matcha dango balls
      r(ctx, 14, 48, 132, 4, '#78350F');
      for (const [dx, base, hi] of [[48, '#F472B6', '#FBCFE8'], [80, '#E2E8F0', '#FFFFFF'], [112, '#22C55E', '#BBF7D0']] as const) {
        circle(ctx, dx, 50, 15, base);
        circle(ctx, dx - 3, 45, 5, hi);
      }
      return true;
    }

    // ============== NATURE (10 new) ==============
    case 'island_sea': {
      sky(ctx, '#38BDF8', '#7DD3FC', '#BAE6FD', 58);
      r(ctx, 0, 58, W, 42, '#0284C7');
      poly(ctx, [[40, 74], [80, 56], [120, 74]], '#FDE68A');
      connectedTree(ctx, 80, 62, '#22C55E', '#15803D', '#86EFAC', 22);
      return true;
    }
    case 'lake_mirror': {
      sky(ctx, '#0284C7', '#7DD3FC', '#E0F2FE', 50);
      r(ctx, 0, 50, W, 50, '#0EA5E9');
      poly(ctx, [[20, 50], [60, 26], [100, 50]], '#475569');
      poly(ctx, [[20, 50], [60, 74], [100, 50]], 'rgba(255,255,255,0.28)');
      return true;
    }
    case 'waterfall_cliff': {
      sky(ctx, '#0284C7', '#7DD3FC', '#BAE6FD', 50);
      r(ctx, 0, 24, 54, 76, '#475569'); r(ctx, 106, 24, 54, 76, '#475569');
      r(ctx, 54, 24, 52, 62, '#38BDF8');
      for (let x = 60; x < 100; x += 8) r(ctx, x, 24, 3, 60, '#FFFFFF');
      r(ctx, 0, 82, W, 18, '#0284C7');
      return true;
    }
    case 'bamboo_grove': {
      r(ctx, 0, 0, W, H, '#052E16');
      for (let x = 16; x < 156; x += 22) {
        r(ctx, x, 0, 10, H, x % 44 === 0 ? '#22C55E' : '#16A34A');
        for (let y = 18; y < H; y += 22) r(ctx, x, y, 10, 2, '#14532D');
      }
      return true;
    }
    case 'flower_meadow': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 50);
      // Soft sunlit clouds & warm corner glow
      circle(ctx, 26, 20, 8, '#FFFFFF'); circle(ctx, 36, 18, 10, '#FFFFFF'); circle(ctx, 46, 21, 7, '#FFFFFF');
      circle(ctx, 130, 16, 10, '#FEF08A');
      // Layered rolling sunlit hills
      poly(ctx, [[0, 56], [48, 42], [112, 52], [160, 40], [160, 100], [0, 100]], '#4ADE80');
      poly(ctx, [[0, 66], [62, 52], [126, 62], [160, 54], [160, 100], [0, 100]], '#22C55E');
      r(ctx, 0, 72, W, 28, '#16A34A');
      // Lush grass blades across meadow
      for (let gx = 4; gx < W; gx += 6) {
        r(ctx, gx, 64 + ((gx * 5) % 28), 1.5, 6, '#14532D');
      }
      // Rich variety of layered multi-petal flowers (tulips, sakura blossoms, daisies, lavender)
      const blossoms: [number, number, string, string, string][] = [
        [20, 72, '#EC4899', '#FBCFE8', '#FEF08A'],
        [44, 64, '#F43F5E', '#FDA4AF', '#FACC15'],
        [68, 76, '#A855F7', '#E9D5FF', '#FEF08A'],
        [92, 62, '#FFFFFF', '#E0F2FE', '#FACC15'],
        [116, 74, '#F97316', '#FED7AA', '#FEF9C3'],
        [140, 66, '#EC4899', '#F9A8D4', '#FFFFFF'],
        [32, 84, '#FACC15', '#FEF08A', '#EA580C'],
        [80, 84, '#EC4899', '#FCE7F3', '#FACC15'],
        [128, 86, '#38BDF8', '#BAE6FD', '#FFFFFF'],
      ];
      for (const [fx, fy, outer, inner, center] of blossoms) {
        r(ctx, fx - 1, fy, 2, 16, '#14532D');
        poly(ctx, [[fx, fy + 8], [fx - 6, fy + 4], [fx - 2, fy + 12]], '#22C55E');
        poly(ctx, [[fx + 1, fy + 9], [fx + 7, fy + 5], [fx + 2, fy + 13]], '#15803D');
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6;
          circle(ctx, fx + Math.cos(a) * 6.5, fy + Math.sin(a) * 6.5, 4, outer);
          circle(ctx, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 2, inner);
        }
        circle(ctx, fx, fy, 3.2, center);
      }
      // Drifting petals & tiny sky butterflies
      r(ctx, 56, 30, 3, 2, '#FBCFE8'); r(ctx, 108, 38, 3, 2, '#FBCFE8'); r(ctx, 74, 42, 2, 2, '#FEF08A');
      return true;
    }
    case 'big_tree': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#E0F2FE', 66);
      r(ctx, 0, 66, W, 34, '#22C55E');
      connectedTree(ctx, 80, 84, '#16A34A', '#14532D', '#86EFAC', 64);
      return true;
    }
    case 'rock_stone': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#E0F2FE', 62);
      r(ctx, 0, 62, W, 38, '#22C55E');
      poly(ctx, [[34, 84], [52, 42], [96, 36], [126, 60], [120, 84]], '#64748B', '#1E293B');
      poly(ctx, [[56, 46], [92, 40], [82, 58]], '#94A3B8');
      return true;
    }
    case 'desert_dunes': {
      sky(ctx, '#0284C7', '#38BDF8', '#FEF08A', 54);
      circle(ctx, 126, 24, 14, '#FACC15');
      poly(ctx, [[0, 74], [48, 48], [108, 72], [160, 52], [160, 100], [0, 100]], '#F59E0B');
      poly(ctx, [[0, 82], [96, 60], [160, 84], [160, 100], [0, 100]], '#D97706');
      return true;
    }
    case 'rice_field': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#E0F2FE', 46);
      r(ctx, 0, 46, W, 54, '#84CC16');
      for (let y = 52; y < 98; y += 10) r(ctx, 0, y, W, 2, '#65A30D');
      for (let x = 20; x < 160; x += 40) r(ctx, x, 46, 2, 54, '#365314');
      return true;
    }
    case 'sunset_valley': {
      sky(ctx, '#7C2D12', '#EA580C', '#FEF08A', 58);
      poly(ctx, [[0, 28], [66, 86], [0, 100]], '#1E293B');
      poly(ctx, [[160, 28], [94, 86], [160, 100]], '#1E293B');
      r(ctx, 0, 82, W, 18, '#0284C7');
      return true;
    }

    // ============== RESTAURANT & SHOP (10 new) ==============
    case 'menu_board': {
      r(ctx, 0, 0, W, H, '#451A03');
      r(ctx, 20, 10, 120, 80, '#78350F'); r(ctx, 24, 14, 112, 72, '#14532D');
      // Header + colorful food icons next to menu lines
      r(ctx, 34, 20, 92, 6, '#FACC15');
      for (const [my, dotCol] of [[34, '#F97316'], [48, '#EF4444'], [62, '#FDE047'], [76, '#4ADE80']] as const) {
        circle(ctx, 38, my + 2, 4, dotCol);
        r(ctx, 48, my, 50, 4, '#FFFFFF');
        r(ctx, 104, my, 22, 4, '#FDE68A');
      }
      return true;
    }
    case 'bill_receipt': {
      r(ctx, 0, 0, W, H, '#1E293B');
      r(ctx, 46, 8, 68, 84, '#FFFFFF');
      // Zigzag perforated paper top/bottom + item lines & total
      for (let x = 46; x < 114; x += 6) { r(ctx, x, 6, 3, 2, '#FFFFFF'); r(ctx, x, 92, 3, 2, '#FFFFFF'); }
      ctx.fillStyle = '#0F172A'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText('RECEIPT', 80, 22);
      r(ctx, 54, 26, 52, 1, '#94A3B8');
      for (let y = 33; y < 63; y += 9) { r(ctx, 54, y, 30, 3, '#64748B'); r(ctx, 90, y, 16, 3, '#334155'); }
      r(ctx, 54, 65, 52, 2, '#09090B');
      ctx.fillStyle = '#DC2626'; ctx.font = 'bold 9px monospace'; ctx.fillText('¥1,200', 80, 78);
      for (let bx = 56; bx < 104; bx += 4) r(ctx, bx, 82, bx % 8 === 0 ? 2 : 1, 6, '#09090B');
      return true;
    }
    case 'chopsticks_set': {
      r(ctx, 0, 0, W, H, '#78350F');
      for (let y = 0; y < H; y += 12) r(ctx, 0, y, W, 1, '#5C2B10');
      // Red lacquered chopstick rest (hashioki) + pair of tapered bamboo chopsticks
      r(ctx, 32, 36, 16, 30, '#DC2626'); r(ctx, 32, 36, 16, 4, '#F87171');
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(18, 32); ctx.lineTo(142, 46); ctx.stroke();
      ctx.strokeStyle = '#B45309'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(18, 32); ctx.lineTo(54, 36); ctx.stroke();
      ctx.strokeStyle = '#FEF3C7'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(18, 52); ctx.lineTo(142, 66); ctx.stroke();
      ctx.strokeStyle = '#B45309'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(18, 52); ctx.lineTo(54, 56); ctx.stroke();
      return true;
    }
    case 'cup_coffee': {
      r(ctx, 0, 0, W, H, '#78350F');
      for (let y = 0; y < H; y += 12) r(ctx, 0, y, W, 1, '#5C2B10');
      // White porcelain saucer + mug handle + rich coffee with latte heart
      circle(ctx, 80, 56, 36, '#CBD5E1'); circle(ctx, 80, 54, 34, '#F8FAFC');
      r(ctx, 102, 46, 14, 14, '#E2E8F0'); r(ctx, 102, 49, 10, 8, '#78350F');
      circle(ctx, 80, 52, 24, '#FFFFFF'); circle(ctx, 80, 52, 19, '#451A03');
      circle(ctx, 76, 50, 5, '#FDE68A'); circle(ctx, 84, 50, 5, '#FDE68A');
      poly(ctx, [[72, 52], [88, 52], [80, 62]], '#FDE68A');
      r(ctx, 72, 16, 3, 14, 'rgba(255,255,255,0.65)'); r(ctx, 86, 14, 3, 16, 'rgba(255,255,255,0.65)');
      return true;
    }
    case 'bakery_shop': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#FEF3C7', 60);
      r(ctx, 0, 60, W, 40, '#94A3B8');
      r(ctx, 20, 20, 120, 62, '#FEF3C7');
      // Striped red/white bakery awning
      for (let x = 18; x < 142; x += 14) r(ctx, x, 20, 7, 14, (x / 14) % 2 === 0 ? '#DC2626' : '#FFFFFF');
      r(ctx, 18, 34, 124, 3, '#991B1B');
      // Big glass window showing golden croissants & loaves on wood shelves
      r(ctx, 28, 44, 68, 28, '#451A03'); r(ctx, 30, 46, 64, 24, '#78350F');
      r(ctx, 30, 57, 64, 2, '#D97706');
      for (const bx of [36, 54, 72]) { r(ctx, bx, 50, 12, 7, '#F59E0B'); r(ctx, bx + 2, 51, 8, 2, '#FEF08A'); }
      for (const bx of [36, 54, 72]) { circle(ctx, bx + 6, 64, 4, '#FACC15'); }
      // Wooden shop door with OPEN sign
      r(ctx, 106, 44, 26, 38, '#92400E'); r(ctx, 110, 48, 18, 18, '#BAE6FD'); r(ctx, 113, 56, 12, 5, '#10B981');
      return true;
    }
    case 'supermarket': {
      r(ctx, 0, 0, W, 72, '#F1F5F9'); r(ctx, 0, 72, W, 28, '#CBD5E1');
      // Overhead aisle signage banner
      r(ctx, 14, 10, 132, 16, '#0284C7');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.fillText('SUPERMARKET', 80, 21);
      // Colorful produce shelves (greens, oranges, reds, yellows)
      for (const [sx, c1, c2] of [[18, '#16A34A', '#4ADE80'], [62, '#EA580C', '#FB923C'], [106, '#DC2626', '#F87171']] as const) {
        r(ctx, sx, 38, 36, 40, '#64748B');
        r(ctx, sx + 2, 40, 32, 10, c1); r(ctx, sx + 4, 42, 12, 6, c2); r(ctx, sx + 20, 42, 12, 6, '#FEF08A');
        r(ctx, sx + 2, 54, 32, 10, c2); r(ctx, sx + 4, 56, 12, 6, c1); r(ctx, sx + 20, 56, 12, 6, '#FFFFFF');
      }
      // Small silver shopping cart silhouette in front
      r(ctx, 64, 72, 28, 14, '#94A3B8'); r(ctx, 66, 74, 24, 10, '#E2E8F0');
      circle(ctx, 70, 90, 3, '#09090B'); circle(ctx, 88, 90, 3, '#09090B');
      return true;
    }
    case 'price_tag': {
      r(ctx, 0, 0, W, H, '#0F172A');
      r(ctx, 118, 46, 42, 2, '#E2E8F0');
      poly(ctx, [[26, 26], [108, 26], [134, 50], [108, 74], [26, 74]], '#FACC15', '#FFFFFF');
      circle(ctx, 114, 50, 5, '#0F172A');
      ctx.fillStyle = '#09090B'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('¥500', 70, 57);
      return true;
    }
    case 'open_sign': {
      r(ctx, 0, 0, W, H, '#1E293B');
      // Hanging glass door chain & crisp lit OPEN sign
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(80, 12); ctx.lineTo(42, 30); ctx.moveTo(80, 12); ctx.lineTo(118, 30); ctx.stroke();
      circle(ctx, 80, 12, 4, '#FACC15');
      r(ctx, 26, 28, 108, 46, '#065F46'); r(ctx, 30, 32, 100, 38, '#10B981');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('OPEN', 80, 59);
      return true;
    }
    case 'spoon_fork': {
      r(ctx, 0, 0, W, H, '#1E293B');
      // Checkered napkin background + metallic shaded spoon & fork
      r(ctx, 26, 10, 108, 80, '#334155');
      circle(ctx, 56, 30, 14, '#E2E8F0'); circle(ctx, 56, 31, 10, '#94A3B8');
      r(ctx, 52, 44, 8, 40, '#CBD5E1'); r(ctx, 53, 44, 2, 40, '#FFFFFF');
      r(ctx, 94, 16, 22, 22, '#CBD5E1'); r(ctx, 101, 38, 8, 46, '#CBD5E1'); r(ctx, 102, 38, 2, 46, '#FFFFFF');
      r(ctx, 98, 16, 3, 14, '#334155'); r(ctx, 104, 16, 3, 14, '#334155'); r(ctx, 110, 16, 3, 14, '#334155');
      return true;
    }
    case 'izakaya_noren': {
      r(ctx, 0, 0, W, 62, '#1E293B'); r(ctx, 0, 62, W, 38, '#78350F');
      // Warm interior glow behind split red noren curtain panels
      r(ctx, 18, 22, 124, 46, '#FDE047');
      r(ctx, 14, 16, 132, 4, '#09090B');
      for (let i = 0; i < 4; i++) {
        r(ctx, 20 + i * 31, 20, 27, 40, '#DC2626');
        r(ctx, 20 + i * 31, 56, 27, 4, '#991B1B');
        circle(ctx, 33 + i * 31, 38, 7, '#FFFFFF');
        circle(ctx, 33 + i * 31, 38, 4, '#DC2626');
      }
      // Hanging red glowing paper lantern (chouchin) on left
      r(ctx, 6, 32, 12, 22, '#EF4444'); r(ctx, 8, 36, 8, 14, '#FEF08A');
      r(ctx, 7, 30, 10, 3, '#09090B'); r(ctx, 7, 54, 10, 3, '#09090B');
      return true;
    }

    // ============== STUDY (10 new) ==============
    case 'eraser_desk': {
      r(ctx, 0, 0, W, H, '#92400E');
      for (let y = 0; y < H; y += 14) r(ctx, 0, y, W, 1, '#78350F');
      // Soft desk shadow + classic Japanese blue-white MONO-style sleeve eraser & crumbs
      r(ctx, 36, 36, 88, 38, 'rgba(69,26,3,0.45)');
      r(ctx, 34, 30, 56, 38, '#1D4ED8'); r(ctx, 34, 42, 56, 14, '#09090B'); r(ctx, 34, 56, 56, 12, '#FFFFFF');
      r(ctx, 90, 32, 34, 34, '#F1F5F9'); r(ctx, 90, 58, 34, 8, '#CBD5E1');
      r(ctx, 128, 60, 4, 3, '#FFFFFF'); r(ctx, 136, 54, 3, 2, '#E2E8F0');
      return true;
    }
    case 'dictionary_book': {
      r(ctx, 0, 0, W, H, '#1E293B');
      // Thick hardcover red dictionary with cream page block & gold bookmark ribbon
      r(ctx, 40, 14, 82, 74, '#0F172A');
      r(ctx, 36, 12, 80, 72, '#DC2626'); r(ctx, 36, 12, 16, 72, '#991B1B');
      r(ctx, 46, 80, 68, 6, '#FEF3C7');
      r(ctx, 102, 80, 6, 16, '#FACC15');
      ctx.fillStyle = '#FEF08A'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('辞', 84, 56);
      return true;
    }
    case 'exam_paper': {
      r(ctx, 0, 0, W, H, '#334155');
      r(ctx, 40, 10, 82, 82, '#0F172A'); r(ctx, 38, 8, 82, 82, '#FFFFFF');
      for (let y = 22; y < 68; y += 9) r(ctx, 48, y, 62, 2, '#94A3B8');
      // Red checkmarks + bold circled 100点 score!
      circle(ctx, 88, 72, 15, 'rgba(239,68,68,0.16)');
      ctx.fillStyle = '#DC2626'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('100点', 84, 77);
      return true;
    }
    case 'homework_desk': {
      r(ctx, 0, 0, W, H, '#78350F');
      for (let y = 0; y < H; y += 14) r(ctx, 0, y, W, 1, '#5C2B10');
      // Ruled Japanese notebook + wooden pencil & pink eraser
      r(ctx, 24, 14, 106, 70, '#FFFFFF'); r(ctx, 24, 14, 6, 70, '#DC2626');
      for (let y = 26; y < 78; y += 8) r(ctx, 34, y, 90, 1, '#93C5FD');
      r(ctx, 106, 22, 8, 46, '#FACC15'); r(ctx, 106, 16, 8, 6, '#F472B6'); poly(ctx, [[106, 68], [114, 68], [110, 78]], '#FDE68A');
      return true;
    }
    case 'student_bag': {
      r(ctx, 0, 0, W, H, '#FEF3C7'); r(ctx, 0, 76, W, 24, '#B45309');
      // Iconic Japanese red randoseru backpack with glossy flap & gold clasp!
      r(ctx, 46, 22, 68, 60, '#991B1B');
      r(ctx, 48, 20, 64, 34, '#DC2626'); r(ctx, 50, 22, 60, 6, '#F87171');
      r(ctx, 74, 48, 12, 12, '#FACC15'); r(ctx, 78, 52, 4, 4, '#78350F');
      r(ctx, 44, 60, 6, 18, '#B91C1C'); r(ctx, 110, 60, 6, 18, '#B91C1C');
      return true;
    }
    case 'blackboard_chalk': {
      r(ctx, 0, 0, W, H, '#FEF3C7');
      r(ctx, 10, 12, 140, 68, '#78350F'); r(ctx, 14, 16, 132, 60, '#14532D');
      r(ctx, 10, 76, 140, 8, '#92400E');
      r(ctx, 28, 73, 14, 4, '#FFFFFF'); r(ctx, 48, 73, 10, 4, '#FEF08A'); r(ctx, 110, 71, 18, 6, '#0F172A');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('あいうえお', 80, 51);
      return true;
    }
    case 'question_hand': {
      r(ctx, 0, 0, W, H, '#312E81');
      circle(ctx, 80, 50, 34, '#4338CA'); circle(ctx, 80, 50, 28, '#FACC15');
      ctx.fillStyle = '#09090B'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', 80, 64);
      return true;
    }
    case 'answer_check': {
      r(ctx, 0, 0, W, H, '#064E3B');
      circle(ctx, 80, 50, 34, '#047857'); circle(ctx, 80, 50, 28, '#10B981');
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(64, 52); ctx.lineTo(75, 64); ctx.lineTo(98, 36); ctx.stroke();
      return true;
    }
    case 'graduate_cap': {
      r(ctx, 0, 0, W, H, '#1E1B4B');
      circle(ctx, 80, 50, 40, 'rgba(250,204,21,0.14)');
      poly(ctx, [[80, 22], [136, 44], [80, 66], [24, 44]], '#09090B', '#FACC15');
      r(ctx, 56, 56, 48, 22, '#1E293B');
      r(ctx, 124, 44, 4, 30, '#FACC15'); circle(ctx, 126, 76, 4, '#FDE047');
      return true;
    }
    case 'read_book': {
      r(ctx, 0, 0, W, H, '#334155');
      r(ctx, 20, 24, 120, 58, '#0284C7'); // blue cover backing
      r(ctx, 24, 20, 54, 58, '#FFFFFF'); r(ctx, 82, 20, 54, 58, '#F1F5F9');
      r(ctx, 78, 20, 4, 58, '#78350F');
      for (let y = 32; y < 70; y += 8) { r(ctx, 32, y, 38, 2, '#64748B'); r(ctx, 90, y, 38, 2, '#64748B'); }
      r(ctx, 102, 20, 6, 20, '#EF4444'); // red ribbon bookmark
      return true;
    }

    // ============== ANIMALS (10 new) ==============
    case 'elephant_savanna': {
      sky(ctx, '#F97316', '#FDBA74', '#FEF08A', 62);
      r(ctx, 0, 62, W, 38, '#65A30D');
      connectedTree(ctx, 24, 68, '#15803D', '#14532D', '#4ADE80', 30);
      drawElephant(ctx, 88, 86, 1.35);
      return true;
    }
    case 'giraffe_savanna': {
      sky(ctx, '#38BDF8', '#7DD3FC', '#FEF08A', 62);
      r(ctx, 0, 62, W, 38, '#84CC16');
      drawGiraffe(ctx, 80, 90, 1.25);
      return true;
    }
    case 'lion_savanna': {
      sky(ctx, '#EA580C', '#F97316', '#FEF08A', 62);
      r(ctx, 0, 62, W, 38, '#65A30D');
      drawLion(ctx, 78, 86, 1.45);
      return true;
    }
    case 'rabbit_grass': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#E0F2FE', 62);
      r(ctx, 0, 62, W, 38, '#22C55E');
      r(ctx, 0, 62, W, 3, '#4ADE80');
      // Small wildflowers
      r(ctx, 26, 74, 3, 3, '#FEF08A'); r(ctx, 134, 70, 3, 3, '#F472B6'); r(ctx, 122, 82, 2, 2, '#FFFFFF');
      // Ground shadow
      r(ctx, 52, 81, 56, 4, 'rgba(20,83,45,0.4)');
      // Fluffy cotton tail
      circle(ctx, 54, 68, 7, '#E2E8F0');
      circle(ctx, 53, 67, 6, '#FFFFFF');
      // Strong folded hind leg & paw
      circle(ctx, 66, 72, 10, '#E2E8F0');
      r(ctx, 62, 77, 14, 5, '#FFFFFF');
      r(ctx, 73, 79, 5, 3, '#E2E8F0');
      // Plump bunny torso with shaded belly
      circle(ctx, 76, 65, 15, '#FFFFFF');
      r(ctx, 62, 66, 28, 12, '#FFFFFF');
      r(ctx, 66, 73, 20, 4, '#E2E8F0');
      // Front legs & dainty paws
      r(ctx, 84, 72, 6, 10, '#FFFFFF');
      r(ctx, 84, 79, 9, 3, '#FFFFFF');
      r(ctx, 89, 73, 5, 8, '#E2E8F0');
      r(ctx, 89, 79, 8, 3, '#E2E8F0');
      // Tall pink-lined ears
      r(ctx, 84, 20, 7, 22, '#FFFFFF'); r(ctx, 86, 23, 3, 16, '#FBCFE8');
      r(ctx, 94, 22, 7, 20, '#E2E8F0'); r(ctx, 96, 25, 3, 14, '#F9A8D4');
      // Round bunny head, dark eye, pink nose & whisker
      circle(ctx, 96, 50, 12, '#FFFFFF');
      circle(ctx, 102, 54, 5, '#FFFFFF'); // soft cheek/muzzle
      r(ctx, 99, 46, 4, 4, '#09090B'); r(ctx, 100, 47, 1, 1, '#FFFFFF'); // bright eye
      r(ctx, 106, 51, 3, 3, '#F472B6'); // pink nose
      r(ctx, 101, 55, 4, 1, '#CBD5E1');
      return true;
    }
    case 'cow_farm': {
      sky(ctx, '#38BDF8', '#7DD3FC', '#BAE6FD', 58);
      r(ctx, 0, 58, W, 42, '#22C55E');
      // Wooden pasture fence
      for (let x = 10; x < W; x += 28) r(ctx, x, 48, 4, 18, '#78350F');
      r(ctx, 0, 52, W, 3, '#B45309');
      r(ctx, 0, 58, W, 3, '#92400E');
      // Ground shadow
      r(ctx, 40, 86, 74, 4, 'rgba(20,83,45,0.4)');
      // Tail with dark tuft
      r(ctx, 36, 56, 3, 18, '#FFFFFF');
      r(ctx, 34, 72, 6, 6, '#09090B');
      // 4 sturdy legs with black hooves
      r(ctx, 44, 68, 7, 16, '#CBD5E1'); r(ctx, 44, 83, 8, 4, '#09090B'); // back far
      r(ctx, 54, 68, 7, 18, '#FFFFFF'); r(ctx, 54, 84, 8, 4, '#09090B'); // back near
      r(ctx, 84, 68, 7, 16, '#CBD5E1'); r(ctx, 84, 83, 8, 4, '#09090B'); // front far
      r(ctx, 94, 68, 7, 18, '#FFFFFF'); r(ctx, 94, 84, 8, 4, '#09090B'); // front near
      // Pink udder underneath belly
      r(ctx, 64, 71, 14, 6, '#FBCFE8');
      r(ctx, 66, 76, 2, 3, '#F472B6'); r(ctx, 73, 76, 2, 3, '#F472B6');
      // Large spotted body
      r(ctx, 39, 46, 65, 26, '#FFFFFF');
      r(ctx, 41, 44, 61, 4, '#E2E8F0');
      // Iconic black cow spots
      r(ctx, 46, 48, 16, 14, '#09090B');
      r(ctx, 72, 46, 18, 12, '#09090B');
      r(ctx, 64, 60, 12, 8, '#09090B');
      r(ctx, 92, 54, 10, 12, '#09090B');
      // Neck, red bell collar, head, horns & ears
      r(ctx, 98, 40, 12, 20, '#FFFFFF');
      r(ctx, 99, 54, 10, 3, '#DC2626'); r(ctx, 103, 57, 4, 4, '#FACC15'); // cowbell!
      r(ctx, 103, 35, 22, 19, '#FFFFFF');
      r(ctx, 106, 29, 3, 7, '#FDE68A'); r(ctx, 117, 29, 3, 7, '#FDE68A'); // horns
      r(ctx, 97, 36, 7, 5, '#09090B'); // floppy ear
      r(ctx, 114, 36, 11, 8, '#09090B'); // face spot
      // Eye + wide pink snout + nostrils
      r(ctx, 112, 41, 3, 3, '#09090B'); r(ctx, 113, 42, 1, 1, '#FFFFFF');
      r(ctx, 116, 46, 13, 10, '#FBCFE8');
      r(ctx, 119, 50, 2, 3, '#9D174D'); r(ctx, 125, 50, 2, 3, '#9D174D');
      return true;
    }
    case 'deer_nara': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#FCE7F3', 60);
      r(ctx, 0, 60, W, 40, '#16A34A');
      r(ctx, 0, 60, W, 3, '#22C55E');
      // Distant cherry blossom tree hint
      connectedTree(ctx, 22, 66, '#F472B6', '#BE185D', '#FBCFE8', 26);
      // Ground shadow
      r(ctx, 48, 86, 62, 4, 'rgba(20,83,45,0.4)');
      // Fluffy white-tipped tail
      r(ctx, 46, 52, 6, 8, '#B45309');
      r(ctx, 45, 55, 5, 7, '#FEF3C7');
      // 4 slender deer legs with dark hooves
      r(ctx, 52, 68, 5, 16, '#92400E'); r(ctx, 52, 83, 6, 4, '#27272A');
      r(ctx, 60, 68, 5, 18, '#B45309'); r(ctx, 60, 84, 6, 4, '#27272A');
      r(ctx, 84, 68, 5, 16, '#92400E'); r(ctx, 84, 83, 6, 4, '#27272A');
      r(ctx, 92, 68, 5, 18, '#B45309'); r(ctx, 92, 84, 6, 4, '#27272A');
      // Graceful fawn torso with cream belly & white Nara spots
      r(ctx, 50, 50, 48, 20, '#B45309');
      r(ctx, 52, 48, 44, 4, '#D97706');
      r(ctx, 58, 66, 30, 5, '#FEF3C7');
      r(ctx, 58, 54, 4, 3, '#FEF3C7'); r(ctx, 68, 52, 4, 3, '#FEF3C7');
      r(ctx, 78, 55, 4, 3, '#FEF3C7'); r(ctx, 64, 58, 3, 3, '#FEF3C7');
      r(ctx, 74, 59, 4, 3, '#FEF3C7'); r(ctx, 84, 52, 3, 3, '#FEF3C7');
      // Slender arched neck, head, ears, snout & eye
      r(ctx, 90, 32, 10, 26, '#B45309');
      r(ctx, 96, 36, 4, 22, '#FEF3C7'); // white throat fur
      r(ctx, 92, 26, 20, 12, '#B45309');
      r(ctx, 108, 30, 10, 7, '#D97706'); // muzzle
      r(ctx, 115, 31, 3, 3, '#09090B'); // dark nose
      r(ctx, 103, 29, 3, 3, '#09090B'); r(ctx, 104, 30, 1, 1, '#FFFFFF'); // gentle eye
      r(ctx, 86, 24, 6, 5, '#B45309'); r(ctx, 88, 25, 3, 3, '#FBCFE8'); // ear
      // Branched antlers
      r(ctx, 95, 16, 2, 11, '#451A03'); r(ctx, 91, 18, 4, 2, '#451A03'); r(ctx, 95, 13, 2, 4, '#451A03');
      r(ctx, 102, 15, 2, 12, '#451A03'); r(ctx, 104, 18, 5, 2, '#451A03'); r(ctx, 106, 13, 2, 5, '#451A03');
      return true;
    }
    case 'monkey_tree': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#E0F2FE', 62);
      r(ctx, 0, 62, W, 38, '#22C55E');
      connectedTree(ctx, 48, 86, '#16A34A', '#14532D', '#86EFAC', 60);
      // Horizontal tree branch supporting the monkey
      r(ctx, 52, 62, 68, 6, '#78350F');
      r(ctx, 52, 66, 68, 2, '#451A03');
      // Long curled monkey tail
      r(ctx, 76, 54, 4, 10, '#78350F');
      r(ctx, 68, 50, 8, 4, '#78350F');
      r(ctx, 66, 44, 4, 6, '#78350F');
      r(ctx, 70, 42, 4, 3, '#78350F');
      // Sitting torso with pale belly patch
      r(ctx, 80, 48, 20, 16, '#78350F');
      r(ctx, 85, 50, 10, 12, '#FDE68A');
      // Bent legs & gripping feet on branch
      r(ctx, 80, 58, 12, 6, '#92400E');
      r(ctx, 90, 59, 6, 8, '#FDE68A');
      // Arms: one bracing on branch, one waving holding banana
      r(ctx, 96, 50, 10, 5, '#92400E'); r(ctx, 104, 52, 5, 11, '#FDE68A');
      r(ctx, 74, 42, 10, 5, '#78350F');
      // Yellow banana!
      r(ctx, 68, 34, 6, 10, '#FACC15'); r(ctx, 67, 36, 3, 6, '#FEF08A');
      // Round ears & fluffy brown head
      circle(ctx, 79, 34, 5, '#78350F'); circle(ctx, 79, 34, 3, '#FDE68A');
      circle(ctx, 103, 34, 5, '#78350F'); circle(ctx, 103, 34, 3, '#FDE68A');
      circle(ctx, 91, 35, 12, '#78350F');
      // Heart-shaped pale face mask, bright eyes, nose & happy smile
      circle(ctx, 87, 34, 5, '#FDE68A');
      circle(ctx, 95, 34, 5, '#FDE68A');
      r(ctx, 85, 34, 12, 9, '#FDE68A');
      r(ctx, 87, 33, 3, 3, '#09090B'); r(ctx, 88, 34, 1, 1, '#FFFFFF');
      r(ctx, 93, 33, 3, 3, '#09090B'); r(ctx, 94, 34, 1, 1, '#FFFFFF');
      r(ctx, 90, 38, 2, 1, '#78350F');
      r(ctx, 88, 40, 6, 1, '#78350F');
      return true;
    }
    case 'frog_pond': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#E0F2FE', 50);
      r(ctx, 0, 50, W, 50, '#0284C7');
      // Ripples & distant reeds
      r(ctx, 20, 62, 18, 2, '#7DD3FC'); r(ctx, 120, 82, 22, 2, '#7DD3FC');
      r(ctx, 16, 30, 3, 28, '#15803D'); r(ctx, 22, 34, 3, 24, '#16A34A');
      r(ctx, 140, 28, 3, 30, '#15803D'); r(ctx, 146, 36, 3, 22, '#16A34A');
      // Big lily pad with V-notch + pink lotus flower
      circle(ctx, 80, 74, 34, '#15803D');
      circle(ctx, 80, 73, 32, '#16A34A');
      poly(ctx, [[80, 73], [116, 62], [116, 80]], '#0284C7'); // notch
      circle(ctx, 42, 66, 8, '#15803D');
      r(ctx, 37, 59, 10, 6, '#F472B6'); r(ctx, 40, 57, 4, 4, '#FBCFE8');
      // Folded muscular hind legs & webbed toes
      circle(ctx, 56, 68, 10, '#15803D');
      r(ctx, 46, 73, 14, 5, '#22C55E'); r(ctx, 43, 76, 8, 3, '#16A34A');
      circle(ctx, 102, 68, 10, '#15803D');
      r(ctx, 98, 73, 14, 5, '#22C55E'); r(ctx, 107, 76, 8, 3, '#16A34A');
      // Plump frog torso with bright cream belly
      circle(ctx, 79, 60, 17, '#16A34A');
      circle(ctx, 79, 59, 15, '#22C55E');
      r(ctx, 68, 62, 22, 12, '#DCFCE7');
      // Front legs & splayed toes
      r(ctx, 66, 64, 5, 11, '#22C55E'); r(ctx, 62, 74, 10, 3, '#16A34A');
      r(ctx, 87, 64, 5, 11, '#22C55E'); r(ctx, 86, 74, 10, 3, '#16A34A');
      // Big expressive frog eyes perched atop head
      circle(ctx, 68, 43, 8, '#22C55E'); circle(ctx, 68, 42, 5, '#FFFFFF');
      r(ctx, 67, 40, 3, 4, '#09090B'); r(ctx, 68, 40, 1, 1, '#FFFFFF');
      circle(ctx, 90, 43, 8, '#22C55E'); circle(ctx, 90, 42, 5, '#FFFFFF');
      r(ctx, 89, 40, 3, 4, '#09090B'); r(ctx, 90, 40, 1, 1, '#FFFFFF');
      // Rosy cheeks & wide happy smile
      r(ctx, 65, 52, 5, 3, '#F472B6'); r(ctx, 88, 52, 5, 3, '#F472B6');
      r(ctx, 68, 54, 22, 2, '#14532D');
      return true;
    }
    case 'fox_shrine': {
      sky(ctx, '#1E1B4B', '#4C1D95', '#F97316', 62);
      r(ctx, 0, 62, W, 38, '#14532D');
      // Distant vermilion Torii gate silhouette behind fox
      r(ctx, 18, 28, 5, 34, '#DC2626'); r(ctx, 50, 28, 5, 34, '#DC2626');
      r(ctx, 12, 24, 48, 5, '#DC2626'); r(ctx, 10, 21, 52, 3, '#09090B');
      r(ctx, 16, 33, 40, 3, '#DC2626');
      // Ground shadow
      r(ctx, 44, 85, 68, 4, 'rgba(5,46,22,0.45)');
      // Big fluffy orange tail with bright white tip
      poly(ctx, [[56, 62], [28, 54], [24, 44], [42, 46], [62, 58]], '#EA580C');
      poly(ctx, [[28, 54], [24, 44], [38, 45], [38, 55]], '#FFFFFF');
      // 4 slender fox legs with dark brown/black socks
      r(ctx, 58, 66, 5, 11, '#EA580C'); r(ctx, 58, 76, 6, 9, '#18181B'); // back far
      r(ctx, 66, 66, 5, 12, '#F97316'); r(ctx, 66, 77, 6, 9, '#18181B'); // back near
      r(ctx, 88, 66, 5, 11, '#EA580C'); r(ctx, 88, 76, 6, 9, '#18181B'); // front far
      r(ctx, 96, 66, 5, 12, '#F97316'); r(ctx, 96, 77, 6, 9, '#18181B'); // front near
      // Sleek orange fox torso & white fluffy chest ruff
      r(ctx, 56, 52, 46, 18, '#F97316');
      r(ctx, 58, 50, 42, 4, '#FB923C');
      r(ctx, 66, 64, 24, 6, '#FFFFFF');
      r(ctx, 92, 48, 12, 18, '#FFFFFF'); // white chest
      // Alert fox head, pointed ears with dark tips, cheek fluff & snout
      r(ctx, 92, 34, 18, 16, '#F97316');
      r(ctx, 90, 44, 18, 6, '#FFFFFF'); // white cheeks
      r(ctx, 108, 40, 13, 6, '#F97316'); // slender snout
      r(ctx, 108, 45, 11, 3, '#FFFFFF');
      r(ctx, 119, 41, 3, 3, '#09090B'); // nose
      // Pointed triangular ears
      poly(ctx, [[92, 36], [90, 22], [100, 34]], '#F97316');
      poly(ctx, [[92, 24], [91, 22], [95, 27]], '#18181B');
      poly(ctx, [[102, 35], [108, 22], [110, 36]], '#F97316');
      poly(ctx, [[106, 24], [108, 22], [109, 27]], '#18181B');
      // Sharp amber/dark eye
      r(ctx, 102, 38, 4, 3, '#09090B'); r(ctx, 104, 38, 1, 1, '#FEF08A');
      return true;
    }
    case 'whale_ocean': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 44);
      cloud(ctx, 18, 16, 26); cloud(ctx, 114, 14, 24);
      // Deep layered ocean with white wave crest
      r(ctx, 0, 44, W, 56, '#0369A1');
      r(ctx, 0, 62, W, 38, '#075985');
      for (let x = 0; x < W; x += 20) r(ctx, x, 43, 12, 3, '#E0F2FE');
      // Water spout shooting high out of blowhole!
      r(ctx, 64, 20, 4, 26, '#E0F2FE');
      r(ctx, 56, 14, 10, 6, '#FFFFFF');
      r(ctx, 68, 14, 10, 6, '#FFFFFF');
      circle(ctx, 52, 16, 3, '#E0F2FE');
      circle(ctx, 82, 16, 3, '#E0F2FE');
      // Arched glossy blue whale body
      poly(ctx, [[26, 62], [38, 46], [64, 42], [94, 48], [122, 60], [114, 72], [86, 78], [46, 76], [28, 70]], '#0F172A');
      // Sleek slate-blue top highlight arch
      poly(ctx, [[32, 58], [44, 47], [68, 44], [94, 49], [116, 60], [92, 55], [64, 52], [42, 56]], '#1E3A8A');
      r(ctx, 44, 46, 24, 3, '#38BDF8'); // wet glossy highlight
      // Cream pleated ventral belly grooves
      poly(ctx, [[28, 66], [48, 74], [86, 76], [96, 68], [52, 62]], '#E2E8F0');
      for (let gy = 65; gy <= 73; gy += 3) r(ctx, 36, gy, 52, 1, '#94A3B8');
      // Wide forked tail fluke rising cleanly on the right
      poly(ctx, [[118, 62], [134, 48], [148, 44], [138, 58], [148, 72], [134, 68]], '#0F172A');
      r(ctx, 132, 48, 12, 3, '#38BDF8');
      // Swept pectoral fin
      poly(ctx, [[62, 66], [76, 84], [90, 82], [74, 66]], '#1E3A8A');
      // Eye & gentle curved whale mouth line
      r(ctx, 42, 56, 3, 3, '#FFFFFF'); r(ctx, 43, 57, 2, 2, '#09090B');
      r(ctx, 28, 63, 24, 2, '#09090B');
      return true;
    }

    // ============== SPORTS (5 new) ==============
    case 'soccer_ball': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 54);
      cloud(ctx, 18, 12, 22); cloud(ctx, 118, 16, 20);
      // Striped green stadium pitch & white penalty lines
      r(ctx, 0, 54, W, 46, '#16A34A');
      for (let x = 0; x < W; x += 20) r(ctx, x, 54, 10, 46, '#15803D');
      r(ctx, 0, 54, W, 2, '#FFFFFF');
      // Goal net in background
      r(ctx, 32, 34, 96, 22, 'rgba(255,255,255,0.22)');
      for (let gx = 32; gx <= 128; gx += 8) r(ctx, gx, 34, 1, 22, '#E2E8F0');
      for (let gy = 34; gy <= 56; gy += 6) r(ctx, 32, gy, 96, 1, '#E2E8F0');
      r(ctx, 30, 32, 100, 3, '#FFFFFF'); r(ctx, 30, 32, 3, 24, '#FFFFFF'); r(ctx, 127, 32, 3, 24, '#FFFFFF');
      // Ground shadow + iconic black & white classic soccer ball
      r(ctx, 60, 84, 40, 6, 'rgba(5,46,22,0.5)');
      circle(ctx, 80, 68, 19, '#CBD5E1');
      circle(ctx, 79, 67, 18, '#FFFFFF');
      // Center pentagon + radiating panel seams
      poly(ctx, [[80, 60], [87, 65], [84, 73], [76, 73], [73, 65]], '#09090B');
      r(ctx, 78, 50, 4, 5, '#09090B'); r(ctx, 92, 62, 4, 5, '#09090B'); r(ctx, 64, 62, 4, 5, '#09090B');
      r(ctx, 88, 76, 5, 4, '#09090B'); r(ctx, 67, 76, 5, 4, '#09090B');
      circle(ctx, 73, 59, 3, '#F8FAFC');
      return true;
    }
    case 'baseball_bat': {
      sky(ctx, '#0284C7', '#7DD3FC', '#E0F2FE', 56);
      cloud(ctx, 14, 14, 24);
      // Outfield grass & dirt diamond
      r(ctx, 0, 56, W, 44, '#16A34A');
      poly(ctx, [[80, 58], [136, 86], [80, 100], [24, 86]], '#D97706');
      poly(ctx, [[80, 64], [116, 84], [80, 96], [44, 84]], '#16A34A');
      r(ctx, 77, 88, 6, 4, '#FFFFFF'); // home plate
      // Tall stadium light pole silhouette
      r(ctx, 134, 18, 3, 40, '#475569'); r(ctx, 128, 16, 15, 6, '#FEF08A');
      // Wooden baseball bat tilted diagonally
      ctx.strokeStyle = '#92400E'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(36, 78); ctx.lineTo(106, 26); ctx.stroke();
      ctx.strokeStyle = '#D97706'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(56, 63); ctx.lineTo(106, 26); ctx.stroke();
      ctx.strokeStyle = '#09090B'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(34, 80); ctx.lineTo(52, 66); ctx.stroke(); // grip tape
      // Crisp white baseball with red stitching
      circle(ctx, 114, 62, 13, '#CBD5E1');
      circle(ctx, 113, 61, 12, '#FFFFFF');
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(104, 61, 8, -0.9, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(122, 61, 8, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
      return true;
    }
    case 'basketball_hoop': {
      // Warm indoor gym wall & polished maple court floor
      r(ctx, 0, 0, W, 68, '#FEF3C7');
      r(ctx, 0, 68, W, 32, '#D97706');
      for (let x = 0; x < W; x += 18) r(ctx, x, 68, 1, 32, '#B45309');
      r(ctx, 0, 68, W, 2, '#92400E');
      // Support pole + clear white backboard with red target square
      r(ctx, 76, 46, 8, 54, '#334155');
      r(ctx, 42, 12, 76, 42, '#FFFFFF');
      r(ctx, 42, 12, 76, 3, '#DC2626'); r(ctx, 42, 51, 76, 3, '#DC2626');
      r(ctx, 42, 12, 3, 42, '#DC2626'); r(ctx, 115, 12, 3, 42, '#DC2626');
      r(ctx, 64, 30, 32, 20, '#DC2626'); r(ctx, 67, 33, 26, 14, '#FFFFFF');
      // Orange steel rim & white diamond mesh net
      r(ctx, 60, 48, 40, 4, '#EA580C');
      for (let nx = 64; nx <= 96; nx += 6) {
        ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(nx, 52); ctx.lineTo(nx + (nx < 80 ? 3 : -3), 68); ctx.stroke();
      }
      // Bouncing orange basketball with curved black ribs
      circle(ctx, 116, 70, 14, '#C2410C');
      circle(ctx, 115, 69, 13, '#F97316');
      r(ctx, 102, 68, 26, 2, '#09090B'); r(ctx, 114, 56, 2, 26, '#09090B');
      circle(ctx, 110, 63, 3, '#FDBA74');
      return true;
    }
    case 'swimming_pool': {
      // Bright sparkling outdoor Olympic pool with lane ropes & swimmer!
      r(ctx, 0, 0, W, 22, '#CBD5E1');
      // Starting blocks along pool edge
      for (const bx of [24, 62, 100, 134]) { r(ctx, bx, 10, 14, 12, '#FFFFFF'); r(ctx, bx, 10, 14, 3, '#0284C7'); }
      // Deep turquoise pool water with shimmering light streaks
      r(ctx, 0, 22, W, 78, '#0284C7');
      r(ctx, 0, 26, W, 70, '#0EA5E9');
      for (let i = 0; i < 16; i++) r(ctx, (i * 23) % W, 30 + (i * 17) % 62, 14, 2, '#7DD3FC');
      // Red/white & yellow/blue floating lane divider ropes
      for (const ly of [44, 68, 90]) {
        for (let x = 0; x < W; x += 8) r(ctx, x, ly, 6, 3, (x / 8) % 2 === 0 ? '#FFFFFF' : (ly === 68 ? '#FACC15' : '#DC2626'));
      }
      // Swimmer mid-stroke with goggles, swim cap & splash foam
      circle(ctx, 76, 56, 6, '#FACC15'); // swim cap
      r(ctx, 78, 55, 5, 2, '#0F172A'); // goggles
      r(ctx, 56, 54, 20, 6, '#FDE68A'); // torso/back
      r(ctx, 80, 48, 12, 4, '#FDE68A'); // reaching arm
      r(ctx, 44, 52, 14, 8, '#E0F2FE'); circle(ctx, 48, 56, 5, '#FFFFFF'); // kick splash
      return true;
    }
    case 'tennis_court': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 42);
      // Green back fence + blue/green hard court perspective
      r(ctx, 0, 32, W, 14, '#14532D');
      r(ctx, 0, 46, W, 54, '#0369A1');
      poly(ctx, [[22, 98], [48, 48], [112, 48], [138, 98]], '#0284C7', '#FFFFFF');
      r(ctx, 79, 48, 2, 50, '#FFFFFF');
      // Tensioned white net stretched across mid-court
      r(ctx, 18, 60, 124, 2, '#FFFFFF');
      for (let x = 22; x < 138; x += 6) r(ctx, x, 62, 1, 10, 'rgba(255,255,255,0.65)');
      r(ctx, 18, 60, 4, 16, '#1E293B'); r(ctx, 138, 60, 4, 16, '#1E293B');
      // Tennis racket resting in foreground + bright neon yellow ball
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(54, 62, 12, 16, -0.4, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i += 4) { ctx.beginPath(); ctx.moveTo(46 + i, 50); ctx.lineTo(62 + i, 74); ctx.stroke(); }
      ctx.strokeStyle = '#09090B'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(62, 74); ctx.lineTo(74, 90); ctx.stroke();
      circle(ctx, 108, 76, 8, '#A3E635'); circle(ctx, 106, 74, 3, '#ECFCCB');
      return true;
    }

    // ============== CLOTHING (5 new) ==============
    case 'shirt_t': {
      r(ctx, 0, 0, W, H, '#FCE7F3');
      r(ctx, 0, 76, W, 24, '#FBCFE8');
      // Wooden clothes hanger on top bar
      r(ctx, 79, 8, 2, 12, '#94A3B8');
      poly(ctx, [[56, 26], [80, 14], [104, 26], [104, 29], [56, 29]], '#78350F');
      // Crisp sky-blue & white collared shirt / t-shirt
      poly(ctx, [[48, 24], [112, 24], [134, 42], [118, 56], [108, 46], [108, 86], [52, 86], [52, 46], [42, 56], [26, 42]], '#38BDF8', '#0369A1');
      // Collar, chest pocket & subtle fabric folds
      poly(ctx, [[64, 24], [80, 36], [96, 24]], '#FFFFFF', '#0284C7');
      r(ctx, 88, 44, 12, 12, '#0284C7'); r(ctx, 89, 45, 10, 2, '#E0F2FE');
      r(ctx, 56, 46, 3, 36, '#7DD3FC'); r(ctx, 102, 48, 3, 34, '#0284C7');
      return true;
    }
    case 'kimono_robe': {
      r(ctx, 0, 0, W, H, '#1E1B4B');
      // Warm glowing paper lanterns & hanging stand bar
      r(ctx, 20, 12, 120, 4, '#78350F');
      circle(ctx, 22, 28, 7, 'rgba(254,240,138,0.35)'); circle(ctx, 138, 28, 7, 'rgba(254,240,138,0.35)');
      // Elegant traditional crimson kimono with draped wide sleeves
      r(ctx, 30, 18, 28, 38, '#BE123C'); r(ctx, 102, 18, 28, 38, '#BE123C');
      r(ctx, 56, 18, 48, 74, '#DC2626');
      // White layered V-collar (eri)
      poly(ctx, [[66, 18], [80, 36], [94, 18], [88, 18], [80, 29], [72, 18]], '#FFFFFF');
      // Golden brocade obi sash tied at waist
      r(ctx, 56, 46, 48, 14, '#FACC15'); r(ctx, 56, 51, 48, 4, '#DC2626');
      r(ctx, 76, 44, 8, 18, '#FEF08A');
      // Delicate sakura floral accents painted on hem & sleeves
      for (const [fx, fy] of [[42, 34], [116, 42], [66, 72], [90, 78], [76, 66]]) {
        circle(ctx, fx, fy, 4, '#FBCFE8'); circle(ctx, fx, fy, 1.5, '#FACC15');
      }
      return true;
    }
    case 'sneaker_shoe': {
      r(ctx, 0, 0, W, 72, '#E0F2FE'); r(ctx, 0, 72, W, 28, '#475569');
      r(ctx, 28, 74, 106, 5, 'rgba(15,23,42,0.5)');
      // Crisp white rubber midsole + red/black sport sneaker profile
      r(ctx, 28, 66, 104, 10, '#FFFFFF'); r(ctx, 28, 72, 104, 4, '#CBD5E1');
      poly(ctx, [[30, 66], [34, 34], [58, 32], [86, 48], [126, 54], [132, 66]], '#DC2626', '#09090B');
      // White lightning stripe & padded collar
      poly(ctx, [[56, 62], [78, 52], [112, 58], [108, 63]], '#FFFFFF');
      r(ctx, 36, 32, 20, 6, '#1E293B');
      // Shoelaces
      for (let i = 0; i < 3; i++) r(ctx, 64 + i * 9, 41 + i * 4, 8, 2, '#FFFFFF');
      return true;
    }
    case 'cap_hat': {
      // Clean neutral studio backdrop showcasing an unmistakable 3/4 classic baseball cap
      sky(ctx, '#E0F2FE', '#F1F5F9', '#CBD5E1', 74);
      r(ctx, 0, 74, W, 26, '#94A3B8');
      r(ctx, 0, 74, W, 2, '#E2E8F0');
      // Soft ground shadow beneath cap
      ctx.fillStyle = 'rgba(15,23,42,0.22)';
      ctx.beginPath(); ctx.ellipse(82, 76, 52, 7, 0, 0, Math.PI * 2); ctx.fill();
      // Back & side dome crown (navy blue classic baseball cap with smooth curve)
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.moveTo(32, 64);
      ctx.bezierCurveTo(32, 24, 102, 22, 104, 58);
      ctx.lineTo(32, 66);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2; ctx.stroke();
      // Front-right lighter royal blue curved panel
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.moveTo(64, 29);
      ctx.bezierCurveTo(92, 28, 103, 44, 104, 58);
      ctx.lineTo(66, 62);
      ctx.quadraticCurveTo(62, 42, 64, 29);
      ctx.closePath();
      ctx.fill();
      // Stitched 6-panel seams & ventilation eyelets
      ctx.strokeStyle = '#93C5FD'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(64, 29); ctx.quadraticCurveTo(50, 44, 48, 63); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(64, 29); ctx.quadraticCurveTo(66, 44, 68, 61); ctx.stroke();
      circle(ctx, 56, 42, 1.5, '#0F172A'); circle(ctx, 79, 40, 1.5, '#0F172A');
      // Subtle white embroidered front emblem
      circle(ctx, 84, 47, 5, '#FFFFFF'); circle(ctx, 84, 47, 2.5, '#1E3A8A');
      // Top crown button
      ctx.fillStyle = '#172554';
      ctx.beginPath(); ctx.ellipse(64, 28, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      // Inner shadow band right under crown
      r(ctx, 33, 62, 71, 4, '#0F172A');
      // Realistic curved front visor brim projecting forward-right
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.moveTo(68, 58);
      ctx.quadraticCurveTo(108, 56, 134, 66);
      ctx.quadraticCurveTo(126, 73, 102, 73);
      ctx.quadraticCurveTo(78, 72, 64, 64);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2; ctx.stroke();
      // Darker underside of visor for crisp 3D depth
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(68, 64);
      ctx.quadraticCurveTo(98, 71, 130, 68);
      ctx.quadraticCurveTo(116, 73, 98, 73);
      ctx.quadraticCurveTo(76, 72, 66, 66);
      ctx.closePath();
      ctx.fill();
      return true;
    }
    case 'umbrella_rain': {
      sky(ctx, '#1E293B', '#334155', '#64748B', 74);
      r(ctx, 0, 74, W, 26, '#0F172A');
      // Falling diagonal rain streaks & puddle ripples
      for (let i = 0; i < 24; i++) r(ctx, (i * 17) % W, (i * 13) % 72, 2, 10, '#7DD3FC');
      r(ctx, 44, 86, 72, 4, 'rgba(125,211,252,0.35)');
      // Long steel shaft & curved wooden J-handle
      r(ctx, 78, 18, 4, 64, '#CBD5E1');
      ctx.strokeStyle = '#92400E'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(72, 82, 8, 0, Math.PI); ctx.stroke();
      // Bright yellow & coral-pink striped domed umbrella canopy
      ctx.beginPath(); ctx.arc(80, 52, 46, Math.PI, 0); ctx.fillStyle = '#FACC15'; ctx.fill();
      poly(ctx, [[60, 52], [80, 6], [100, 52]], '#EF4444');
      r(ctx, 34, 50, 92, 4, '#CA8A04');
      for (const tx of [38, 60, 80, 100, 122]) circle(ctx, tx, 53, 2.5, '#FEF08A');
      return true;
    }

    // ============== PROFESSIONS (5 new) ==============
    case 'doctor_clinic': {
      r(ctx, 0, 0, W, 72, '#E0F2FE'); r(ctx, 0, 72, W, 28, '#94A3B8');
      // Medical cross poster on clinic wall
      r(ctx, 18, 16, 30, 34, '#FFFFFF'); r(ctx, 30, 22, 6, 22, '#EF4444'); r(ctx, 22, 30, 22, 6, '#EF4444');
      // Friendly pixel doctor in crisp white coat, teal tie & stethoscope
      circle(ctx, 80, 32, 13, '#FDE68A'); // head
      r(ctx, 67, 19, 26, 10, '#1E293B'); // neat hair
      r(ctx, 74, 31, 3, 3, '#09090B'); r(ctx, 83, 31, 3, 3, '#09090B'); // eyes
      r(ctx, 76, 38, 8, 2, '#DC2626'); // warm smile
      // White lab coat + light blue shirt + teal tie
      r(ctx, 56, 46, 48, 44, '#FFFFFF'); r(ctx, 72, 46, 16, 32, '#BAE6FD'); r(ctx, 78, 48, 4, 22, '#0284C7');
      // Head mirror & stethoscope around neck
      r(ctx, 66, 22, 28, 3, '#475569'); circle(ctx, 80, 23, 5, '#E2E8F0');
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(80, 56, 14, 0, Math.PI); ctx.stroke();
      circle(ctx, 94, 58, 4, '#CBD5E1');
      // Clipboard held on right
      r(ctx, 106, 56, 18, 24, '#78350F'); r(ctx, 109, 59, 12, 18, '#FFFFFF');
      return true;
    }
    case 'police_officer': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 66);
      r(ctx, 0, 66, W, 34, '#475569');
      // Friendly Japanese police officer in navy uniform & peaked cap
      circle(ctx, 80, 34, 13, '#FDE68A');
      r(ctx, 65, 18, 30, 10, '#1E3A8A'); r(ctx, 63, 25, 34, 4, '#09090B'); // cap
      r(ctx, 77, 19, 6, 5, '#FACC15'); // golden crest badge
      r(ctx, 74, 33, 3, 3, '#09090B'); r(ctx, 83, 33, 3, 3, '#09090B'); r(ctx, 76, 40, 8, 2, '#92400E');
      // Navy uniform torso, white shirt tie, gold star badge & belt
      r(ctx, 56, 48, 48, 44, '#1E3A8A');
      r(ctx, 74, 48, 12, 14, '#FFFFFF'); r(ctx, 79, 49, 2, 13, '#0F172A');
      circle(ctx, 92, 58, 4, '#FACC15');
      r(ctx, 56, 76, 48, 6, '#09090B'); r(ctx, 75, 76, 10, 6, '#FACC15');
      // Raised saluting/directing white-gloved hand!
      r(ctx, 40, 44, 16, 8, '#1E3A8A'); circle(ctx, 38, 48, 6, '#FFFFFF');
      return true;
    }
    case 'firefighter_truck': {
      sky(ctx, '#7F1D1D', '#EA580C', '#FDE047', 62);
      r(ctx, 0, 62, W, 38, '#334155');
      // Bold red Japanese fire engine truck with ladder & flashing siren!
      r(ctx, 18, 34, 98, 40, '#DC2626'); r(ctx, 18, 34, 98, 5, '#EF4444');
      r(ctx, 24, 44, 24, 16, '#7DD3FC'); r(ctx, 18, 60, 98, 4, '#FFFFFF');
      // Extended silver rescue ladder angled upward
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(64, 34); ctx.lineTo(136, 12); ctx.stroke();
      for (let i = 0; i < 6; i++) r(ctx, 72 + i * 10, 29 - i * 3, 2, 5, '#CBD5E1');
      // Flashing red lightbar
      circle(ctx, 42, 29, 7, 'rgba(239,68,68,0.4)'); r(ctx, 36, 28, 12, 6, '#EF4444');
      // Firefighter standing beside truck spraying sparkling water jet
      r(ctx, 126, 52, 16, 30, '#1E293B'); r(ctx, 126, 62, 16, 4, '#FACC15');
      circle(ctx, 134, 45, 7, '#FDE68A');
      r(ctx, 124, 37, 20, 6, '#DC2626'); r(ctx, 130, 34, 8, 4, '#FACC15');
      // Wheels
      for (const wx of [38, 94]) {
        circle(ctx, wx, 74, 9, '#09090B'); circle(ctx, wx, 74, 4, '#CBD5E1');
      }
      return true;
    }
    case 'chef_kitchen': {
      r(ctx, 0, 0, W, 68, '#FEF3C7'); r(ctx, 0, 68, W, 32, '#92400E');
      // Tall puffy white chef toque hat!
      circle(ctx, 72, 16, 9, '#FFFFFF'); circle(ctx, 88, 16, 9, '#FFFFFF'); circle(ctx, 80, 12, 10, '#FFFFFF');
      r(ctx, 66, 18, 28, 12, '#FFFFFF'); r(ctx, 66, 28, 28, 3, '#E2E8F0');
      // Smiling chef face with mustache
      circle(ctx, 80, 40, 12, '#FDE68A');
      r(ctx, 74, 38, 3, 3, '#09090B'); r(ctx, 83, 38, 3, 3, '#09090B');
      r(ctx, 72, 44, 16, 3, '#451A03');
      // Crisp double-breasted white chef jacket & red neckerchief
      r(ctx, 56, 52, 48, 36, '#FFFFFF'); r(ctx, 72, 52, 16, 8, '#DC2626');
      for (const by of [62, 70, 78]) { r(ctx, 72, by, 3, 3, '#1E293B'); r(ctx, 85, by, 3, 3, '#1E293B'); }
      // Black frying pan held out with golden flame puff!
      r(ctx, 106, 62, 34, 8, '#1E293B'); r(ctx, 102, 64, 10, 4, '#78350F');
      circle(ctx, 124, 52, 7, '#F97316'); circle(ctx, 124, 54, 4, '#FEF08A');
      return true;
    }
    case 'pilot_cockpit': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 58);
      cloud(ctx, 20, 14, 28); cloud(ctx, 110, 20, 24);
      // Dark cockpit windshield frame
      r(ctx, 0, 0, W, 8, '#0F172A'); r(ctx, 0, 56, W, 44, '#1E293B');
      r(ctx, 78, 0, 4, 56, '#0F172A');
      // Glowing instrument dashboard dials & radar
      r(ctx, 16, 64, 28, 22, '#09090B'); r(ctx, 20, 68, 20, 14, '#10B981');
      r(ctx, 116, 64, 28, 22, '#09090B'); circle(ctx, 130, 75, 8, '#38BDF8');
      // Friendly airline pilot silhouette with gold wing badge & aviator cap
      circle(ctx, 80, 44, 13, '#FDE68A');
      r(ctx, 64, 28, 32, 10, '#0F172A'); r(ctx, 62, 36, 36, 3, '#1E293B');
      r(ctx, 74, 30, 12, 4, '#FACC15');
      r(ctx, 72, 42, 7, 4, '#09090B'); r(ctx, 81, 42, 7, 4, '#09090B'); // aviator shades
      r(ctx, 56, 58, 48, 36, '#0F172A'); r(ctx, 74, 58, 12, 16, '#FFFFFF'); r(ctx, 79, 59, 2, 14, '#0284C7');
      r(ctx, 58, 58, 10, 4, '#FACC15'); r(ctx, 92, 58, 10, 4, '#FACC15'); // gold epaulettes
      return true;
    }

    // ============== MUSIC & ART (5 new) ==============
    case 'guitar_acoustic': {
      r(ctx, 0, 0, W, H, '#451A03');
      for (let y = 0; y < H; y += 12) r(ctx, 0, y, W, 1, '#301102');
      // Warm diagonal acoustic guitar neck & headstock
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(82, 48); ctx.lineTo(138, 16); ctx.stroke();
      r(ctx, 134, 8, 16, 14, '#451A03');
      // Curved wooden acoustic body (two overlapping circles)
      circle(ctx, 52, 66, 26, '#B45309'); circle(ctx, 52, 65, 24, '#D97706');
      circle(ctx, 76, 52, 19, '#B45309'); circle(ctx, 76, 51, 17, '#D97706');
      // Dark rosette soundhole & bridge + crisp silver strings
      circle(ctx, 68, 57, 9, '#FDE68A'); circle(ctx, 68, 57, 7, '#09090B');
      r(ctx, 42, 68, 6, 14, '#451A03');
      ctx.strokeStyle = '#FEF3C7'; ctx.lineWidth = 1.2;
      for (let s = -2; s <= 2; s += 2) {
        ctx.beginPath(); ctx.moveTo(44, 74 + s); ctx.lineTo(140, 16 + s); ctx.stroke();
      }
      return true;
    }
    case 'piano_keys': {
      r(ctx, 0, 0, W, H, '#1E1B4B');
      // Glossy red velvet trim behind crisp white & black grand piano keyboard
      r(ctx, 8, 18, 144, 14, '#DC2626');
      r(ctx, 8, 22, 144, 62, '#09090B');
      for (let i = 0; i < 9; i++) {
        r(ctx, 12 + i * 15, 28, 13, 52, '#FFFFFF');
        r(ctx, 12 + i * 15, 75, 13, 5, '#CBD5E1');
      }
      // Authentic grouped black sharps/flats (2, 3, 2...)
      for (const bi of [0, 1, 3, 4, 5, 7]) {
        r(ctx, 21 + bi * 15, 28, 9, 32, '#09090B');
        r(ctx, 22 + bi * 15, 56, 7, 3, '#334155');
      }
      // Floating musical note accent above keys
      r(ctx, 128, 8, 3, 10, '#FACC15'); circle(ctx, 126, 18, 3, '#FACC15');
      return true;
    }
    case 'taiko_drum': {
      r(ctx, 0, 0, W, H, '#0F172A');
      // Festival wooden stand & glowing red lantern hints
      circle(ctx, 24, 18, 6, '#EF4444'); circle(ctx, 136, 18, 6, '#EF4444');
      r(ctx, 44, 74, 10, 20, '#78350F'); r(ctx, 106, 74, 10, 20, '#78350F');
      // Barrel-shaped wooden Japanese Taiko drum body with brass tacks
      r(ctx, 42, 36, 76, 38, '#78350F'); r(ctx, 42, 36, 76, 6, '#92400E');
      // Tight cream drumhead skin circle with iconic crimson swirl ring
      circle(ctx, 80, 48, 30, '#D97706');
      circle(ctx, 80, 48, 26, '#FEF3C7');
      circle(ctx, 80, 48, 12, '#DC2626'); circle(ctx, 80, 48, 6, '#FEF3C7');
      // Crossed bamboo bachi drumsticks resting across top
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(28, 22); ctx.lineTo(132, 68); ctx.moveTo(132, 22); ctx.lineTo(28, 68); ctx.stroke();
      return true;
    }
    case 'camera_photo': {
      r(ctx, 0, 0, W, H, '#0F172A');
      r(ctx, 0, 74, W, 26, '#1E293B');
      // Classic silver & black DSLR camera body + top flash hotshoe
      r(ctx, 56, 18, 48, 14, '#CBD5E1'); r(ctx, 36, 22, 16, 6, '#DC2626'); // shutter btn
      r(ctx, 26, 28, 108, 52, '#1E293B'); r(ctx, 26, 28, 108, 12, '#CBD5E1');
      // Big multi-layered glass lens with cyan optical reflection
      circle(ctx, 80, 56, 24, '#09090B');
      circle(ctx, 80, 56, 18, '#334155');
      circle(ctx, 80, 56, 13, '#0284C7');
      circle(ctx, 80, 56, 7, '#09090B');
      circle(ctx, 74, 50, 4, '#BAE6FD'); circle(ctx, 86, 60, 2, '#FFFFFF');
      // Small bright flash bulb window
      r(ctx, 114, 34, 12, 8, '#FEF08A');
      return true;
    }
    case 'paint_palette': {
      r(ctx, 0, 0, W, H, '#FEF3C7');
      // Warm curved wooden artist palette + thumb hole
      circle(ctx, 76, 52, 36, '#B45309');
      circle(ctx, 74, 50, 34, '#D97706');
      circle(ctx, 96, 64, 8, '#FEF3C7');
      // Vibrant oil paint blobs arranged neatly around rim
      for (const [px, py, col] of [[52, 42, '#EF4444'], [62, 26, '#FACC15'], [84, 24, '#22C55E'], [100, 36, '#3B82F6'], [50, 62, '#A855F7'], [66, 74, '#FFFFFF']] as const) {
        circle(ctx, px, py, 7, col); circle(ctx, px - 2, py - 2, 2, 'rgba(255,255,255,0.6)');
      }
      // Wooden paintbrush angled diagonally across palette
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(46, 84); ctx.lineTo(126, 22); ctx.stroke();
      r(ctx, 124, 14, 10, 12, '#EF4444');
      return true;
    }

    // ============== TECHNOLOGY (5 new) ==============
    case 'laptop_pc': {
      r(ctx, 0, 0, W, 72, '#0F172A'); r(ctx, 0, 72, W, 28, '#334155');
      // Sleek aluminum laptop screen open showing colorful code editor / charts
      r(ctx, 26, 12, 108, 58, '#CBD5E1');
      r(ctx, 30, 16, 100, 50, '#020617');
      r(ctx, 34, 20, 28, 42, '#1E293B'); // sidebar
      r(ctx, 66, 20, 58, 6, '#38BDF8');
      r(ctx, 66, 30, 44, 4, '#4ADE80'); r(ctx, 66, 38, 52, 4, '#FACC15'); r(ctx, 66, 46, 36, 4, '#F472B6'); r(ctx, 66, 54, 48, 4, '#FFFFFF');
      // Angled silver keyboard deck & trackpad
      poly(ctx, [[12, 86], [26, 70], [134, 70], [148, 86]], '#CBD5E1', '#64748B');
      r(ctx, 30, 72, 100, 7, '#334155');
      for (let kx = 32; kx < 126; kx += 7) r(ctx, kx, 73, 5, 2, '#E2E8F0');
      r(ctx, 68, 80, 24, 5, '#94A3B8');
      return true;
    }
    case 'smartphone_app': {
      r(ctx, 0, 0, W, H, '#0C4A6E');
      circle(ctx, 80, 50, 46, 'rgba(56,189,248,0.2)');
      // Modern frameless smartphone chassis + vibrant colorful app grid!
      r(ctx, 54, 8, 52, 84, '#09090B');
      r(ctx, 58, 12, 44, 72, '#38BDF8');
      r(ctx, 72, 12, 16, 4, '#09090B'); // notch
      // App icon grid
      const appCols = ['#EF4444', '#FACC15', '#22C55E', '#A855F7', '#F97316', '#EC4899', '#14B8A6', '#FFFFFF', '#3B82F6'];
      for (let i = 0; i < 9; i++) {
        const ax = 62 + (i % 3) * 13, ay = 26 + Math.floor(i / 3) * 14;
        r(ctx, ax, ay, 10, 10, appCols[i]);
      }
      // Bottom dock bar
      r(ctx, 60, 70, 40, 11, 'rgba(15,23,42,0.5)');
      r(ctx, 64, 73, 7, 6, '#22C55E'); r(ctx, 76, 73, 7, 6, '#FACC15'); r(ctx, 88, 73, 7, 6, '#EF4444');
      return true;
    }
    case 'tv_screen': {
      r(ctx, 0, 0, W, 74, '#FEF3C7'); r(ctx, 0, 74, W, 26, '#78350F');
      // Sleek wooden TV cabinet stand
      r(ctx, 22, 70, 116, 22, '#92400E'); r(ctx, 26, 74, 50, 14, '#78350F'); r(ctx, 84, 74, 50, 14, '#78350F');
      // Wide flat-screen TV showing bright anime mountain sky broadcast
      r(ctx, 72, 64, 16, 8, '#334155');
      r(ctx, 24, 12, 112, 54, '#09090B');
      r(ctx, 28, 16, 104, 46, '#38BDF8');
      poly(ctx, [[28, 62], [68, 30], [108, 62]], '#1E3A8A');
      poly(ctx, [[56, 39], [68, 30], [80, 39]], '#FFFFFF');
      circle(ctx, 114, 28, 7, '#FEF08A');
      r(ctx, 34, 54, 92, 5, '#DC2626'); // live news ticker bar!
      return true;
    }
    case 'robot_mecha': {
      r(ctx, 0, 0, W, 76, '#0F172A'); r(ctx, 0, 76, W, 24, '#334155');
      // Cute retro-heroic blue & silver mecha robot with glowing visor eyes!
      r(ctx, 78, 8, 4, 12, '#CBD5E1'); circle(ctx, 80, 6, 4, '#EF4444');
      r(ctx, 56, 18, 48, 28, '#E2E8F0'); r(ctx, 56, 18, 48, 4, '#FFFFFF');
      // Dark screen faceplate + bright cyan eyes
      r(ctx, 62, 24, 36, 14, '#09090B');
      r(ctx, 66, 28, 10, 6, '#22D3EE'); r(ctx, 84, 28, 10, 6, '#22D3EE');
      // Sturdy metallic torso with chest core & colorful control buttons
      r(ctx, 48, 48, 64, 32, '#0284C7'); r(ctx, 48, 48, 64, 4, '#38BDF8');
      circle(ctx, 80, 62, 8, '#FACC15'); circle(ctx, 80, 62, 5, '#FEF08A');
      r(ctx, 54, 54, 6, 6, '#EF4444'); r(ctx, 100, 54, 6, 6, '#4ADE80');
      // Robot arms & legs
      r(ctx, 32, 50, 14, 24, '#CBD5E1'); r(ctx, 114, 50, 14, 24, '#CBD5E1');
      r(ctx, 56, 80, 16, 16, '#94A3B8'); r(ctx, 88, 80, 16, 16, '#94A3B8');
      return true;
    }
    case 'gamepad_retro': {
      r(ctx, 0, 0, W, H, '#1E1B4B');
      // Subtle pixel arcade star sparkles behind controller
      r(ctx, 20, 16, 4, 4, '#FACC15'); r(ctx, 136, 20, 4, 4, '#22D3EE'); r(ctx, 128, 80, 3, 3, '#F472B6');
      // Classic rounded retro console controller body
      r(ctx, 24, 28, 112, 48, '#CBD5E1'); r(ctx, 24, 66, 112, 10, '#94A3B8');
      circle(ctx, 34, 52, 22, '#CBD5E1'); circle(ctx, 126, 52, 22, '#CBD5E1');
      r(ctx, 78, 0, 4, 28, '#09090B'); // cable wire
      // Classic black D-pad on left
      r(ctx, 38, 38, 10, 28, '#09090B'); r(ctx, 29, 47, 28, 10, '#09090B');
      // Select & Start diagonal pills in center
      r(ctx, 68, 54, 10, 4, '#475569'); r(ctx, 84, 54, 10, 4, '#475569');
      // Colorful ABXY arcade buttons on right
      circle(ctx, 122, 40, 5, '#3B82F6');
      circle(ctx, 132, 50, 5, '#EF4444');
      circle(ctx, 122, 60, 5, '#FACC15');
      circle(ctx, 112, 50, 5, '#22C55E');
      return true;
    }
    default:
      return drawPack2FlashcardScene(ctx, scene);
  }
}
