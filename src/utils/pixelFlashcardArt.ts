// Full-bleed pixelated 16-bit scene artwork renderer (160x100 virtual grid scaled crisply!)
// Every flashcard gets a complete illustrated environment (sky, horizon, midground, foreground subject)
import {
  connectedTree,
  drawElephant,
  drawExtraFlashcardScene,
  drawGiraffe,
  drawLion,
  drawPixelSnowman,
} from './pixelFlashcardArtExtra';

const W = 160;
const H = 100;

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function ditherSky(ctx: CanvasRenderingContext2D, top: string, mid: string, bot: string, endY = 64) {
  const bands = [
    { y0: 0, y1: Math.round(endY * 0.42), c: top },
    { y0: Math.round(endY * 0.42), y1: Math.round(endY * 0.78), c: mid },
    { y0: Math.round(endY * 0.78), y1: endY, c: bot },
  ];
  for (const b of bands) r(ctx, 0, b.y0, W, b.y1 - b.y0, b.c);
  for (let x = 0; x < W; x += 4) {
    r(ctx, x, Math.round(endY * 0.42) - 2, 2, 2, mid);
    r(ctx, x + 2, Math.round(endY * 0.78) - 2, 2, 2, bot);
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, w = 26, col = '#FFFFFF', shade = '#CBD5E1') {
  r(ctx, x, y, w, 6, col);
  r(ctx, x + 4, y - 4, w - 8, 5, col);
  r(ctx, x + 8, y - 7, w - 16, 4, col);
  r(ctx, x + 2, y + 5, w - 4, 2, shade);
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, baseY: number, leaf = '#16A34A', dark = '#14532D', h = 22) {
  const hi =
    leaf === '#EC4899' || leaf === '#F472B6'
      ? '#FBCFE8'
      : leaf === '#EF4444' || leaf === '#F97316'
      ? '#FEF08A'
      : leaf === '#FFFFFF'
      ? '#E0F2FE'
      : '#86EFAC';
  connectedTree(ctx, x, baseY, leaf, dark, hi, h);
}

function drawPixelCar(ctx: CanvasRenderingContext2D, x: number, y: number, body = '#EF4444', dark = '#991B1B', scale = 1) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);
  r(ctx, -20, -10, 40, 11, body);
  r(ctx, -13, -18, 24, 9, body);
  r(ctx, -10, -16, 8, 6, '#BAE6FD');
  r(ctx, 1, -16, 8, 6, '#BAE6FD');
  r(ctx, -20, -2, 40, 3, dark);
  r(ctx, 17, -7, 4, 4, '#FEF08A');
  r(ctx, -21, -7, 3, 4, '#FCA5A5');
  r(ctx, -13, 0, 8, 8, '#18181B');
  r(ctx, -11, 2, 4, 4, '#94A3B8');
  r(ctx, 6, 0, 8, 8, '#18181B');
  r(ctx, 8, 2, 4, 4, '#94A3B8');
  ctx.restore();
}

function drawBuilding(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  wall: string,
  trim: string,
  win = '#BAE6FD'
) {
  r(ctx, x, baseY - h, w, h, wall);
  r(ctx, x - 2, baseY - h, w + 4, 4, trim);
  r(ctx, x, baseY - h, 2, h, '#09090B');
  r(ctx, x + w - 2, baseY - h, 2, h, '#09090B');
  for (let wy = baseY - h + 9; wy < baseY - 12; wy += 9) {
    for (let wx = x + 6; wx < x + w - 8; wx += 9) {
      r(ctx, wx, wy, 5, 5, win);
      r(ctx, wx, wy, 2, 2, '#FFFFFF');
    }
  }
}

export function drawPixelFlashcardScene(canvas: HTMLCanvasElement | null, scene: string): void {
  if (!canvas) return;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  switch (scene) {
    // ======================== NATURE (Volcano, Beach, Fuji, River, Forest, Sky) ========================
    case 'volcano': {
      ditherSky(ctx, '#0284C7', '#0EA5E9', '#38BDF8', 74);
      drawCloud(ctx, 12, 40, 26);
      drawCloud(ctx, 118, 34, 28);
      // Giant white smoke plume like attached pixel volcano!
      r(ctx, 56, 10, 44, 28, '#FFFFFF');
      r(ctx, 48, 16, 58, 18, '#FFFFFF');
      r(ctx, 48, 18, 22, 18, '#CBD5E1');
      r(ctx, 54, 34, 30, 8, '#CBD5E1');
      // Yellow eruption pillar
      r(ctx, 73, 38, 14, 16, '#09090B');
      r(ctx, 75, 38, 4, 16, '#FACC15');
      r(ctx, 81, 38, 4, 16, '#FACC15');
      // Volcano cone + lava lip
      for (let row = 0; row < 48; row++) {
        const y = 52 + row;
        const hw = 16 + row * 1.45;
        r(ctx, 80 - hw, y, hw * 2, 2, '#09090B');
        r(ctx, 80 - hw + 3, y, hw * 2 - 6, 2, row % 6 === 0 ? '#78350F' : '#92400E');
        if (row < 10) r(ctx, 80 - hw + 3, y, hw * 2 - 6, 2, '#EF4444');
      }
      r(ctx, 68, 58, 5, 16, '#EF4444');
      r(ctx, 88, 60, 4, 10, '#F97316');
      break;
    }

    case 'ocean_beach':
    case 'summer_beach': {
      // Exact vibrant tropical pixel beach inspired by attached reference!
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#BAE6FD', 54);
      // Giant fluffy tropical cumulus clouds
      r(ctx, 50, 26, 62, 28, '#FFFFFF');
      r(ctx, 64, 14, 32, 14, '#FFFFFF');
      r(ctx, 20, 40, 42, 14, '#E0F2FE');
      r(ctx, 106, 36, 48, 18, '#E0F2FE');
      if (scene === 'summer_beach') {
        r(ctx, 126, 10, 18, 18, '#FACC15');
        r(ctx, 128, 12, 14, 14, '#FEF9C3');
      }
      // Deep & shallow ocean waves
      r(ctx, 0, 54, W, 8, '#0369A1');
      r(ctx, 0, 62, W, 10, '#0284C7');
      r(ctx, 0, 72, W, 10, '#06B6D4');
      for (let i = 0; i < 6; i++) {
        r(ctx, 12 + i * 26, 65 + (i % 2) * 8, 18, 3, '#FFFFFF');
      }
      // Golden sand shore + coastal rocks
      r(ctx, 0, 82, W, 18, '#FDE68A');
      r(ctx, 0, 82, W, 3, '#FFFFFF');
      r(ctx, 0, 92, W, 8, '#F59E0B');
      r(ctx, 0, 72, 28, 18, '#64748B');
      r(ctx, 4, 70, 18, 6, '#94A3B8');
      r(ctx, 130, 70, 30, 20, '#475569');
      r(ctx, 136, 66, 20, 6, '#22C55E');
      break;
    }

    case 'mount_fuji': {
      ditherSky(ctx, '#1D4ED8', '#3B82F6', '#93C5FD', 66);
      drawCloud(ctx, 10, 20, 28);
      drawCloud(ctx, 118, 18, 32);
      // Iconic Mount Fuji cone
      for (let row = 0; row < 44; row++) {
        const y = 26 + row;
        const hw = 10 + row * 1.4;
        r(ctx, 80 - hw, y, hw * 2, 2, row < 15 ? '#FFFFFF' : '#1E3A8A');
        if (row === 14) r(ctx, 80 - hw, y, hw * 2, 3, '#CBD5E1');
      }
      r(ctx, 0, 68, W, 32, '#0284C7');
      for (let x = 20; x < 140; x += 18) r(ctx, x, 74 + (x % 3) * 4, 14, 2, '#BAE6FD');
      r(ctx, 0, 86, W, 14, '#16A34A');
      drawTree(ctx, 18, 92, '#EC4899', '#9D174D', 20);
      drawTree(ctx, 142, 92, '#EC4899', '#9D174D', 22);
      break;
    }

    case 'river_valley': {
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#E0F2FE', 46);
      drawCloud(ctx, 22, 14, 24);
      r(ctx, 0, 44, W, 56, '#15803D');
      // Winding blue river across green hills
      for (let y = 44; y < H; y += 2) {
        const rx = 80 + Math.sin(y * 0.11) * 18;
        const rw = 10 + (y - 44) * 0.72;
        r(ctx, rx - rw / 2, y, rw, 2, '#0284C7');
        if (y % 6 === 0) r(ctx, rx - rw * 0.25, y, rw * 0.5, 2, '#7DD3FC');
      }
      drawTree(ctx, 24, 62);
      drawTree(ctx, 134, 66);
      drawTree(ctx, 16, 86);
      break;
    }

    case 'deep_forest': {
      ditherSky(ctx, '#064E3B', '#065F46', '#047857', 40);
      r(ctx, 0, 62, W, 38, '#14532D');
      for (let i = 0; i < 9; i++) {
        drawTree(ctx, 12 + i * 18, 72 + (i % 2) * 8, i % 2 === 0 ? '#16A34A' : '#22C55E', '#052E16', 34 + (i % 3) * 8);
      }
      // Sunlight rays filtering through canopy
      for (let s = 0; s < 3; s++) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.18)';
        ctx.beginPath();
        ctx.moveTo(28 + s * 45, 0);
        ctx.lineTo(52 + s * 45, 0);
        ctx.lineTo(78 + s * 45, H);
        ctx.lineTo(42 + s * 45, H);
        ctx.fill();
      }
      break;
    }

    case 'blue_sky':
    case 'sunny_sky': {
      ditherSky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 84);
      r(ctx, 110, 12, 24, 24, '#FACC15');
      r(ctx, 114, 16, 16, 16, '#FEF9C3');
      drawCloud(ctx, 16, 22, 34);
      drawCloud(ctx, 64, 38, 38);
      drawCloud(ctx, 108, 52, 26);
      r(ctx, 0, 82, W, 18, '#22C55E');
      r(ctx, 0, 82, W, 4, '#4ADE80');
      break;
    }

    // ======================== RESTAURANT & SHOP (Shokudou with etalase showcase, queue & diners!) ========================
    case 'diner_interior': {
      // Warm cozy Japanese shokudou interior with wooden beam ceiling & hanging lamps
      r(ctx, 0, 0, W, 22, '#78350F');
      for (let x = 0; x < W; x += 18) r(ctx, x, 0, 2, 22, '#451A03');
      r(ctx, 0, 22, W, 50, '#FEF3C7');
      // Colorful overhead menu signs along the back wall
      const signs: [number, string, string][] = [
        [6, '#DC2626', '#FEF08A'], [30, '#EA580C', '#FFFFFF'], [54, '#0284C7', '#BAE6FD'],
        [78, '#16A34A', '#DCFCE7'], [102, '#7C3AED', '#FDE68A'], [126, '#B91C1C', '#FFFFFF'],
      ];
      for (const [sx, bg, fg] of signs) {
        r(ctx, sx, 25, 22, 12, bg);
        r(ctx, sx + 2, 27, 18, 2, fg);
        r(ctx, sx + 4, 31, 14, 2, fg);
        r(ctx, sx + 6, 34, 10, 1, fg);
      }
      // Hanging glowing yellow pendant lamps
      for (const lx of [28, 80, 132]) {
        r(ctx, lx, 0, 2, 10, '#18181B');
        r(ctx, lx - 6, 10, 14, 6, '#FACC15');
        r(ctx, lx - 4, 16, 10, 2, '#FEF9C3');
      }
      // Warm tiled floor
      r(ctx, 0, 72, W, 28, '#D6D3D1');
      for (let fx = 0; fx < W; fx += 16) r(ctx, fx, 72, 1, 28, '#A8A29E');
      for (let fy = 72; fy < 100; fy += 8) r(ctx, 0, fy, W, 1, '#A8A29E');
      // === LEFT SIDE: BIG GLASS FOOD DISPLAY SHOWCASE (ETALASE!) ===
      // Wooden cabinet base
      r(ctx, 4, 62, 74, 18, '#92400E');
      r(ctx, 4, 62, 74, 2, '#B45309');
      r(ctx, 8, 66, 30, 11, '#78350F'); r(ctx, 42, 66, 32, 11, '#78350F');
      // Glass enclosure frame & bright interior backlight
      r(ctx, 4, 39, 74, 23, '#E0F2FE');
      r(ctx, 4, 39, 74, 2, '#334155'); r(ctx, 4, 60, 74, 2, '#334155');
      r(ctx, 4, 39, 2, 23, '#334155'); r(ctx, 76, 39, 2, 23, '#334155');
      r(ctx, 6, 50, 70, 2, '#94A3B8'); // middle glass shelf
      // TOP SHELF colorful food samples: ramen, sushi plate, omurice, green melon soda!
      r(ctx, 9, 44, 11, 5, '#EF4444'); r(ctx, 10, 43, 9, 2, '#FACC15'); r(ctx, 12, 42, 3, 2, '#FFFFFF'); // ramen bowl
      r(ctx, 24, 46, 14, 3, '#18181B'); r(ctx, 25, 44, 4, 2, '#F97316'); r(ctx, 30, 44, 4, 2, '#DC2626'); r(ctx, 35, 44, 2, 2, '#FACC15'); // sushi
      r(ctx, 42, 45, 13, 4, '#FFFFFF'); r(ctx, 44, 43, 9, 3, '#FACC15'); r(ctx, 46, 43, 5, 1, '#EF4444'); // omurice
      r(ctx, 59, 41, 6, 8, '#22C55E'); r(ctx, 60, 40, 4, 2, '#FFFFFF'); r(ctx, 64, 39, 1, 3, '#EF4444'); // melon soda parfait
      r(ctx, 68, 43, 6, 6, '#F472B6'); r(ctx, 69, 41, 4, 2, '#FEF08A'); // pink cake
      // BOTTOM SHELF colorful food samples: curry rice, bento box, katsu plate, tempura!
      r(ctx, 9, 55, 13, 4, '#FFFFFF'); r(ctx, 10, 53, 6, 3, '#F1F5F9'); r(ctx, 15, 53, 6, 3, '#92400E'); // curry rice
      r(ctx, 26, 53, 14, 6, '#18181B'); r(ctx, 27, 54, 5, 4, '#FFFFFF'); r(ctx, 33, 54, 6, 2, '#F97316'); r(ctx, 33, 56, 6, 2, '#22C55E'); // bento
      r(ctx, 44, 55, 13, 4, '#CBD5E1'); r(ctx, 45, 53, 7, 3, '#D97706'); r(ctx, 53, 54, 3, 2, '#16A34A'); // tonkatsu + cabbage
      r(ctx, 61, 54, 12, 5, '#78350F'); r(ctx, 62, 52, 10, 3, '#FDE047'); r(ctx, 65, 51, 3, 2, '#EA580C'); // tempura don
      // Diagonal glass shine streak on showcase
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath(); ctx.moveTo(14, 60); ctx.lineTo(26, 40); ctx.lineTo(31, 40); ctx.lineTo(19, 60); ctx.fill();
      ctx.beginPath(); ctx.moveTo(52, 60); ctx.lineTo(62, 40); ctx.lineTo(65, 40); ctx.lineTo(55, 60); ctx.fill();
      // Staff/Chef behind showcase wearing white apron & hat
      r(ctx, 52, 31, 8, 8, '#FDE68A'); r(ctx, 51, 27, 10, 5, '#FFFFFF'); // hat + head
      r(ctx, 50, 39, 12, 3, '#FFFFFF');
      // === QUEUE OF 3 PEOPLE WAITING IN LINE BY ETALASE ===
      const queue = [
        [20, '#2563EB', '#1E293B'],
        [36, '#EC4899', '#78350F'],
        [52, '#16A34A', '#0F172A'],
      ] as const;
      for (const [qx, shirt, hair] of queue) {
        r(ctx, qx - 3, 61, 6, 6, '#FDE68A'); // head
        r(ctx, qx - 4, 59, 8, 3, hair); // hair
        r(ctx, qx - 4, 67, 8, 10, shirt); // torso
        r(ctx, qx - 3, 77, 2, 7, '#1E293B'); r(ctx, qx + 1, 77, 2, 7, '#1E293B'); // legs
      }
      // === RIGHT SIDE: DINING TABLES WITH PEOPLE SITTING & EATING! ===
      // Back table & two seated diners eating ramen/curry
      r(ctx, 90, 58, 28, 5, '#B45309'); r(ctx, 92, 63, 3, 10, '#78350F'); r(ctx, 113, 63, 3, 10, '#78350F');
      r(ctx, 96, 55, 6, 3, '#EF4444'); r(ctx, 106, 55, 6, 3, '#FFFFFF'); // food bowls
      r(ctx, 84, 48, 5, 5, '#FDE68A'); r(ctx, 83, 46, 7, 3, '#0F172A'); r(ctx, 83, 53, 7, 10, '#7C3AED'); // diner L
      r(ctx, 119, 48, 5, 5, '#FDE68A'); r(ctx, 118, 46, 7, 3, '#78350F'); r(ctx, 118, 53, 7, 10, '#F59E0B'); // diner R
      // Foreground table & two diners eating together with chopsticks
      r(ctx, 96, 76, 44, 7, '#D97706'); r(ctx, 99, 83, 4, 14, '#78350F'); r(ctx, 133, 83, 4, 14, '#78350F');
      r(ctx, 104, 72, 9, 4, '#DC2626'); r(ctx, 105, 71, 7, 2, '#FACC15'); // steaming ramen
      r(ctx, 121, 73, 10, 3, '#FFFFFF'); r(ctx, 122, 71, 4, 2, '#92400E'); // curry plate
      r(ctx, 115, 72, 3, 4, '#38BDF8'); // water cup
      // Foreground seated customer left
      r(ctx, 88, 63, 7, 7, '#FDE68A'); r(ctx, 87, 61, 9, 3, '#1E293B');
      r(ctx, 86, 70, 10, 14, '#0284C7'); r(ctx, 95, 71, 8, 3, '#FDE68A'); // arm holding chopsticks
      r(ctx, 86, 83, 9, 5, '#334155'); r(ctx, 84, 88, 3, 8, '#334155');
      // Foreground seated customer right
      r(ctx, 142, 63, 7, 7, '#FDE68A'); r(ctx, 141, 61, 9, 3, '#92400E');
      r(ctx, 140, 70, 10, 14, '#EF4444'); r(ctx, 133, 71, 8, 3, '#FDE68A');
      r(ctx, 141, 83, 9, 5, '#334155'); r(ctx, 149, 88, 3, 8, '#334155');
      break;
    }

    case 'corner_shop': {
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#E0F2FE', 62);
      drawCloud(ctx, 14, 12, 24);
      r(ctx, 0, 62, W, 38, '#94A3B8');
      r(ctx, 0, 86, W, 2, '#FACC15');
      drawBuilding(ctx, 26, 84, 108, 56, '#FEF3C7', '#16A34A', '#BAE6FD');
      // Striped red & white awning
      for (let x = 24; x < 136; x += 14) {
        r(ctx, x, 38, 7, 10, '#EF4444');
        r(ctx, x + 7, 38, 7, 10, '#FFFFFF');
      }
      r(ctx, 24, 48, 112, 2, '#B91C1C');
      // Glass display window with snacks & sliding door
      r(ctx, 32, 54, 28, 22, '#BAE6FD');
      r(ctx, 34, 68, 6, 6, '#FACC15'); r(ctx, 42, 68, 6, 6, '#EF4444'); r(ctx, 50, 68, 6, 6, '#22C55E');
      r(ctx, 68, 54, 28, 30, '#0284C7');
      r(ctx, 70, 56, 11, 28, '#38BDF8'); r(ctx, 83, 56, 11, 28, '#38BDF8');
      r(ctx, 81, 54, 2, 30, '#FFFFFF');
      // Potted plant + outdoor vending machine
      r(ctx, 106, 76, 8, 8, '#B45309'); r(ctx, 104, 66, 12, 10, '#16A34A');
      r(ctx, 138, 56, 16, 28, '#DC2626'); r(ctx, 140, 59, 12, 10, '#E0F2FE'); r(ctx, 141, 74, 10, 4, '#18181B');
      break;
    }

    case 'coins_cash': {
      ditherSky(ctx, '#451A03', '#78350F', '#92400E', 100);
      r(ctx, 0, 72, W, 28, '#1E293B');
      r(ctx, 0, 72, W, 2, '#475569');
      // Crisp fanned ¥1000/¥10000 bills stack
      r(ctx, 16, 48, 58, 26, '#15803D');
      r(ctx, 18, 44, 58, 26, '#22C55E');
      r(ctx, 22, 48, 50, 18, '#DCFCE7');
      r(ctx, 38, 44, 16, 26, '#FEF08A'); // paper currency band
      ctx.fillStyle = '#14532D'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
      ctx.fillText('¥', 46, 61);
      // Stacks of shimmering 500-yen gold coins
      for (let c = 0; c < 4; c++) {
        const cx = 86 + c * 17;
        const ch = 20 + (c % 3) * 12;
        for (let k = 0; k < ch; k += 4) {
          r(ctx, cx, 71 - k, 15, 4, k % 8 === 0 ? '#FACC15' : '#D97706');
          r(ctx, cx + 2, 71 - k, 8, 2, '#FEF9C3');
          r(ctx, cx, 74 - k, 15, 1, '#92400E');
        }
      }
      // One standing gleaming coin in foreground
      ctx.fillStyle = '#EAB308'; ctx.beginPath(); ctx.arc(72, 76, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(72, 76, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#B45309'; ctx.font = 'bold 9px monospace'; ctx.fillText('¥', 72, 79);
      break;
    }

    case 'chef_cooking': {
      r(ctx, 0, 0, W, 62, '#1E293B');
      r(ctx, 0, 62, W, 38, '#78716C');
      // Backsplash tiles & hanging ladles
      for (let tx = 0; tx < W; tx += 12) r(ctx, tx, 38, 11, 20, '#334155');
      r(ctx, 18, 16, 2, 16, '#CBD5E1'); r(ctx, 28, 16, 2, 14, '#CBD5E1'); r(ctx, 26, 28, 6, 4, '#94A3B8');
      // Stainless steel stove counter
      r(ctx, 16, 56, 128, 20, '#475569');
      r(ctx, 16, 54, 128, 4, '#CBD5E1');
      // Chef behind stove tossing sizzling wok!
      r(ctx, 34, 18, 16, 15, '#FDE68A'); // head
      r(ctx, 32, 6, 20, 14, '#FFFFFF'); r(ctx, 34, 17, 16, 3, '#E2E8F0'); // tall chef toque hat
      r(ctx, 38, 23, 2, 2, '#09090B'); r(ctx, 44, 23, 2, 2, '#09090B');
      r(ctx, 30, 33, 24, 22, '#FFFFFF'); r(ctx, 39, 36, 2, 2, '#1E293B'); r(ctx, 39, 42, 2, 2, '#1E293B'); // chef jacket
      r(ctx, 50, 39, 14, 5, '#FFFFFF'); // arm holding wok handle
      // Glowing blue gas flame under wok
      r(ctx, 74, 51, 28, 4, '#38BDF8'); r(ctx, 78, 49, 20, 4, '#FACC15');
      // Heavy iron wok + wooden handle + tossing colorful stir-fry veggies!
      r(ctx, 64, 42, 48, 10, '#18181B');
      r(ctx, 66, 48, 44, 4, '#334155');
      r(ctx, 52, 40, 16, 4, '#78350F');
      r(ctx, 72, 39, 10, 4, '#EF4444'); r(ctx, 84, 37, 8, 4, '#22C55E'); r(ctx, 94, 39, 10, 4, '#FACC15');
      r(ctx, 78, 30, 5, 4, '#F97316'); r(ctx, 90, 26, 5, 4, '#4ADE80'); // flying tossed veggies
      // Warm steam puffs
      r(ctx, 76, 16, 5, 10, 'rgba(255,255,255,0.72)');
      r(ctx, 92, 12, 6, 12, 'rgba(255,255,255,0.68)');
      break;
    }

    case 'plates_stack': {
      r(ctx, 0, 0, W, 62, '#1E3A8A');
      for (let x = 0; x < W; x += 20) r(ctx, x, 0, 1, 62, '#1E40AF');
      r(ctx, 0, 62, W, 38, '#B45309');
      r(ctx, 0, 62, W, 3, '#D97706');
      // Wooden counter shadow
      r(ctx, 36, 76, 88, 6, 'rgba(69,26,3,0.45)');
      // Tall neat stack of ceramic Japanese dishes with cobalt rim patterns
      for (let i = 0; i < 6; i++) {
        const py = 68 - i * 8;
        r(ctx, 40, py, 80, 7, i % 2 === 0 ? '#FFFFFF' : '#E2E8F0');
        r(ctx, 40, py + 5, 80, 2, '#94A3B8');
        r(ctx, 48, py + 1, 64, 2, '#2563EB'); // traditional blue rim
        for (let dx = 52; dx < 108; dx += 12) r(ctx, dx, py + 3, 4, 1, '#38BDF8');
      }
      // Top leaning display plate showing circular porcelain face
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(80, 22, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2; ctx.stroke();
      break;
    }

    case 'cafe_counter': {
      r(ctx, 0, 0, W, 64, '#451A03');
      r(ctx, 0, 64, W, 36, '#78350F');
      r(ctx, 0, 64, W, 3, '#92400E');
      // Hanging warm retro Edison bulb
      r(ctx, 128, 0, 2, 16, '#18181B');
      ctx.fillStyle = 'rgba(253,224,71,0.22)'; ctx.beginPath(); ctx.arc(129, 20, 14, 0, Math.PI * 2); ctx.fill();
      r(ctx, 125, 16, 8, 8, '#FACC15');
      // Chalkboard cafe menu + cozy window
      r(ctx, 12, 14, 48, 32, '#0284C7');
      r(ctx, 16, 18, 18, 12, '#BAE6FD'); r(ctx, 38, 18, 18, 12, '#7DD3FC');
      r(ctx, 16, 33, 18, 10, '#BAE6FD'); r(ctx, 38, 33, 18, 10, '#7DD3FC');
      r(ctx, 72, 12, 42, 26, '#18181B');
      r(ctx, 76, 17, 24, 3, '#FDE68A'); r(ctx, 76, 24, 32, 2, '#FFFFFF'); r(ctx, 76, 30, 20, 2, '#CBD5E1');
      // Espresso machine & cake dome on left counter
      r(ctx, 20, 48, 28, 22, '#CBD5E1'); r(ctx, 24, 52, 20, 8, '#1E293B'); r(ctx, 30, 63, 8, 7, '#78350F');
      // Steaming porcelain coffee cup & saucer on right
      r(ctx, 78, 70, 46, 5, '#E2E8F0');
      r(ctx, 86, 48, 28, 22, '#FFFFFF');
      r(ctx, 86, 48, 5, 22, '#F1F5F9');
      r(ctx, 114, 53, 8, 12, '#FFFFFF'); r(ctx, 114, 56, 4, 6, '#78350F');
      r(ctx, 89, 50, 22, 4, '#451A03');
      r(ctx, 94, 32, 3, 14, 'rgba(255,255,255,0.78)');
      r(ctx, 103, 28, 3, 16, 'rgba(255,255,255,0.72)');
      break;
    }

    // ======================== AUTOMOTIVE ========================
    case 'car_red': {
      ditherSky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 58);
      drawCloud(ctx, 18, 14, 28);
      r(ctx, 0, 56, W, 16, '#22C55E');
      r(ctx, 0, 72, W, 28, '#334155');
      for (let x = 0; x < W; x += 26) r(ctx, x, 85, 14, 3, '#FACC15');
      drawPixelCar(ctx, 80, 72, '#EF4444', '#991B1B', 1.65);
      break;
    }

    case 'automotive_line': {
      ditherSky(ctx, '#0F172A', '#1E293B', '#334155', 56);
      r(ctx, 0, 56, W, 44, '#475569');
      r(ctx, 0, 76, W, 24, '#1E293B');
      for (let x = 0; x < W; x += 22) r(ctx, x, 87, 12, 3, '#FACC15');
      drawPixelCar(ctx, 36, 74, '#38BDF8', '#0369A1', 1.0);
      drawPixelCar(ctx, 84, 74, '#EF4444', '#991B1B', 1.05);
      drawPixelCar(ctx, 132, 74, '#FACC15', '#B45309', 1.0);
      break;
    }

    case 'driving_cockpit': {
      ditherSky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 38);
      drawCloud(ctx, 18, 12, 24);
      // Perspective highway road ahead through windshield
      r(ctx, 0, 38, W, 22, '#15803D');
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(68, 38); ctx.lineTo(92, 38); ctx.lineTo(148, 60); ctx.lineTo(12, 60); ctx.fill();
      for (let i = 0; i < 4; i++) r(ctx, 79, 40 + i * 5, 2, 3, '#FACC15');
      // Windshield A-pillars & top visor
      r(ctx, 0, 0, 6, 62, '#0F172A');
      r(ctx, W - 6, 0, 6, 62, '#0F172A');
      r(ctx, 64, 4, 32, 6, '#1E293B'); // rearview mirror
      r(ctx, 79, 0, 2, 5, '#0F172A');
      // Dashboard housing & instrument gauges
      r(ctx, 0, 56, W, 44, '#0F172A');
      r(ctx, 0, 56, W, 3, '#334155');
      // Instrument cluster behind wheel
      r(ctx, 48, 61, 64, 16, '#020617');
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(64, 69, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(96, 69, 6, 0, Math.PI * 2); ctx.stroke();
      r(ctx, 63, 66, 2, 5, '#EF4444'); r(ctx, 96, 65, 2, 6, '#22C55E');
      r(ctx, 76, 65, 8, 8, '#1E293B'); r(ctx, 78, 67, 4, 4, '#FACC15');
      // Center vent / infotainment screen on right side
      r(ctx, 122, 64, 28, 18, '#1E293B');
      r(ctx, 125, 67, 22, 12, '#0284C7');
      r(ctx, 134, 69, 4, 8, '#38BDF8');
      // Detailed Steering Wheel centered clearly
      const wx = 80;
      const wy = 80;
      // Outer dark leather rim shadow + crisp textured rim + red top marker
      ctx.strokeStyle = '#020617'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(wx, wy, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(wx, wy, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(wx, wy, 23, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      r(ctx, wx - 2, wy - 25, 4, 6, '#EF4444'); // racing top center marker
      // 3 steering wheel spokes + center horn pad + emblem
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(wx, wy); ctx.lineTo(wx - 21, wy + 2);
      ctx.moveTo(wx, wy); ctx.lineTo(wx + 21, wy + 2);
      ctx.moveTo(wx, wy); ctx.lineTo(wx, wy + 22);
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(wx, wy, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1;
      ctx.stroke();
      r(ctx, wx - 3, wy - 2, 6, 4, '#CBD5E1');
      // LEFT FOREARM & HAND firmly gripping left side of wheel (9-10 o'clock)
      ctx.fillStyle = '#1E3A8A'; // sleeve
      ctx.beginPath(); ctx.moveTo(22, 100); ctx.lineTo(44, 78); ctx.lineTo(54, 84); ctx.lineTo(38, 100); ctx.fill();
      r(ctx, 51, 71, 10, 12, '#FDBA74'); // palm/hand over rim
      r(ctx, 53, 72, 8, 3, '#FED7AA'); // knuckles highlight
      r(ctx, 58, 72, 4, 8, '#EA580C'); // thumb wrapping inner rim
      // RIGHT FOREARM & HAND firmly gripping right side of wheel (2-3 o'clock)
      ctx.fillStyle = '#1E3A8A'; // sleeve
      ctx.beginPath(); ctx.moveTo(138, 100); ctx.lineTo(116, 78); ctx.lineTo(106, 84); ctx.lineTo(122, 100); ctx.fill();
      r(ctx, 99, 71, 10, 12, '#FDBA74'); // palm/hand over rim
      r(ctx, 99, 72, 8, 3, '#FED7AA'); // knuckles highlight
      r(ctx, 98, 72, 4, 8, '#EA580C'); // thumb wrapping inner rim
      break;
    }

    case 'highway_road': {
      ditherSky(ctx, '#1E3A8A', '#3B82F6', '#FDBA74', 52);
      drawCloud(ctx, 14, 12, 26);
      // Distant rolling hills
      ctx.fillStyle = '#15803D';
      ctx.beginPath(); ctx.moveTo(0, 52); ctx.lineTo(42, 34); ctx.lineTo(94, 52); ctx.fill();
      ctx.beginPath(); ctx.moveTo(86, 52); ctx.lineTo(132, 30); ctx.lineTo(160, 52); ctx.fill();
      r(ctx, 0, 52, W, 48, '#16A34A');
      // Highway perspective asphalt + metal guardrails + dashed lanes
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(64, 52); ctx.lineTo(96, 52); ctx.lineTo(154, 100); ctx.lineTo(6, 100); ctx.fill();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(64, 52); ctx.lineTo(6, 100); ctx.moveTo(96, 52); ctx.lineTo(154, 100); ctx.stroke();
      for (let i = 0; i < 6; i++) r(ctx, 79, 55 + i * 8, 2, 4, '#FACC15');
      // Overhead green highway sign gantry
      r(ctx, 42, 28, 3, 28, '#94A3B8'); r(ctx, 115, 28, 3, 28, '#94A3B8');
      r(ctx, 40, 28, 80, 12, '#15803D'); r(ctx, 42, 30, 76, 8, '#16A34A');
      r(ctx, 48, 33, 24, 2, '#FFFFFF'); r(ctx, 84, 33, 24, 2, '#FFFFFF');
      break;
    }

    case 'train_station': {
      ditherSky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 56);
      drawCloud(ctx, 18, 12, 24);
      // Background city skyline silhouette behind platform
      r(ctx, 8, 28, 18, 28, '#94A3B8'); r(ctx, 130, 24, 22, 32, '#94A3B8');
      // Overhead steel station canopy roof with pillars
      r(ctx, 4, 22, 152, 8, '#334155');
      r(ctx, 4, 22, 152, 2, '#94A3B8');
      for (const px of [18, 78, 138]) r(ctx, px, 30, 5, 36, '#475569');
      // Glowing station signboard hanging from canopy ("駅 / EKI")
      r(ctx, 48, 32, 64, 14, '#FFFFFF');
      r(ctx, 48, 32, 64, 3, '#16A34A'); r(ctx, 48, 43, 64, 3, '#16A34A');
      ctx.fillStyle = '#0F172A'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
      ctx.fillText('駅 EKI', 80, 42);
      // Clock hanging on right pillar
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(132, 38, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1; ctx.stroke();
      r(ctx, 132, 35, 1, 3, '#0F172A'); r(ctx, 132, 38, 3, 1, '#DC2626');
      // Elevated platform deck with yellow tactile safety line
      r(ctx, 0, 66, W, 34, '#64748B');
      r(ctx, 0, 74, W, 4, '#FACC15'); // tactile paving warning line
      for (let x = 0; x < W; x += 12) r(ctx, x, 74, 2, 4, '#CA8A04');
      // Railway gravel ballast + steel rail track at bottom
      r(ctx, 0, 82, W, 18, '#334155');
      r(ctx, 0, 86, W, 2, '#CBD5E1'); r(ctx, 0, 94, W, 2, '#CBD5E1');
      // Sleek Shinkansen Bullet Train pulling up at platform!
      r(ctx, 0, 48, 122, 18, '#FFFFFF');
      r(ctx, 0, 48, 122, 2, '#CBD5E1');
      // Iconic aerodynamic slanted bullet nose
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(122, 48); ctx.lineTo(148, 60); ctx.lineTo(148, 66); ctx.lineTo(122, 66); ctx.fill();
      r(ctx, 144, 60, 4, 3, '#FEF08A'); // headlight
      // Blue Shinkansen livery stripe along side & nose
      r(ctx, 0, 58, 136, 4, '#0284C7');
      r(ctx, 0, 62, 136, 1, '#1E3A8A');
      // Passenger windows & dark driver cockpit glass
      for (let x = 8; x < 110; x += 16) {
        r(ctx, x, 51, 12, 5, '#0F172A');
        r(ctx, x + 1, 52, 4, 3, '#38BDF8');
      }
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.moveTo(120, 50); ctx.lineTo(132, 55); ctx.lineTo(120, 55); ctx.fill();
      // Overhead electric pantograph
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(46, 48); ctx.lineTo(54, 42); ctx.lineTo(44, 36); ctx.stroke();
      break;
    }

    case 'bicycle_street': {
      ditherSky(ctx, '#38BDF8', '#BAE6FD', '#FEF3C7', 62);
      drawCloud(ctx, 22, 14, 26);
      r(ctx, 0, 62, W, 38, '#475569');
      r(ctx, 0, 62, W, 9, '#22C55E');
      r(ctx, 0, 86, W, 2, '#E2E8F0'); // road edge line
      // Spoked wheels (rear at x=50, front at x=110)
      for (const cx of [50, 110]) {
        ctx.strokeStyle = '#09090B'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, 72, 14, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, 72, 11.5, 0, Math.PI * 2); ctx.stroke();
        // Spokes
        ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1;
        for (let a = 0; a < 8; a++) {
          const ang = (a * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(cx, 72);
          ctx.lineTo(cx + Math.cos(ang) * 11, 72 + Math.sin(ang) * 11);
          ctx.stroke();
        }
        r(ctx, cx - 2, 70, 4, 4, '#334155'); // hub
      }
      // Red diamond bicycle frame + front fork
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(50, 72); ctx.lineTo(74, 72); ctx.lineTo(66, 52); ctx.closePath(); // rear triangle
      ctx.moveTo(74, 72); ctx.lineTo(98, 52); ctx.lineTo(66, 52); // main triangle
      ctx.stroke();
      // Front fork connecting head tube straight down to front wheel hub
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(98, 50); ctx.lineTo(110, 72); ctx.stroke();
      // Seat post + leather saddle
      r(ctx, 64, 44, 3, 10, '#CBD5E1');
      r(ctx, 56, 42, 16, 4, '#09090B');
      r(ctx, 58, 41, 12, 2, '#334155');
      // Crankset, chain & pedals
      ctx.strokeStyle = '#18181B'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(74, 72, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50, 70); ctx.lineTo(74, 67); ctx.moveTo(50, 74); ctx.lineTo(74, 77); ctx.stroke();
      r(ctx, 73, 72, 2, 8, '#CBD5E1'); r(ctx, 70, 79, 8, 3, '#09090B');
      // Complete Handlebar (stang steer) + stem + curved grip + brake lever!
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(98, 52); ctx.lineTo(94, 38); ctx.lineTo(106, 36); ctx.stroke();
      // Black rubber handlebar grips & brake lever
      r(ctx, 90, 36, 9, 4, '#09090B');
      r(ctx, 102, 34, 9, 4, '#09090B');
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(106, 38); ctx.lineTo(110, 44); ctx.stroke();
      // Front headlight on fork
      r(ctx, 106, 46, 5, 4, '#FEF08A');
      break;
    }

    // ======================== PUBLIC PLACES ========================
    case 'hospital': {
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#E0F2FE', 64);
      drawCloud(ctx, 14, 10, 22);
      r(ctx, 0, 64, W, 36, '#64748B');
      r(ctx, 0, 86, W, 2, '#E2E8F0');
      // Clean hospital building with multi-story windows & entrance canopy
      r(ctx, 30, 22, 100, 60, '#F8FAFC');
      r(ctx, 28, 20, 104, 5, '#EF4444');
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 5; col++) {
          if (row === 1 && col === 2) continue;
          r(ctx, 38 + col * 18, 42 + row * 16, 12, 10, '#7DD3FC');
        }
      }
      // Red Cross emblem centered prominently
      r(ctx, 76, 26, 8, 14, '#EF4444'); r(ctx, 73, 29, 14, 8, '#EF4444');
      // Entrance canopy & sliding doors
      r(ctx, 64, 58, 32, 4, '#CBD5E1');
      r(ctx, 68, 62, 24, 20, '#0284C7'); r(ctx, 79, 62, 2, 20, '#E2E8F0');
      // Parked tiny ambulance on right
      r(ctx, 134, 68, 22, 14, '#FFFFFF'); r(ctx, 134, 75, 22, 2, '#EF4444'); r(ctx, 142, 65, 6, 3, '#EF4444');
      r(ctx, 137, 81, 5, 4, '#09090B'); r(ctx, 149, 81, 5, 4, '#09090B');
      break;
    }
    case 'bank': {
      ditherSky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 66);
      drawCloud(ctx, 12, 12, 24);
      r(ctx, 0, 66, W, 34, '#475569');
      // Grand stone triangle pediment roof
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath(); ctx.moveTo(18, 28); ctx.lineTo(80, 10); ctx.lineTo(142, 28); ctx.closePath(); ctx.fill();
      r(ctx, 76, 16, 8, 8, '#D97706'); r(ctx, 78, 18, 4, 4, '#FACC15'); // gold coin crest
      // Wide frieze header bar with crisp "BANK" lettering
      r(ctx, 22, 28, 116, 15, '#1E3A8A');
      r(ctx, 22, 27, 116, 2, '#FACC15');
      r(ctx, 22, 42, 116, 2, '#FACC15');
      ctx.fillStyle = '#FEF08A';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BANK', 80, 39);
      // Marble main facade + shadow backing + 4 classical columns
      r(ctx, 28, 44, 104, 38, '#E2E8F0');
      r(ctx, 36, 46, 88, 36, '#334155');
      for (let i = 0; i < 4; i++) {
        const cx = 39 + i * 24;
        r(ctx, cx, 44, 10, 3, '#CBD5E1');
        r(ctx, cx + 1, 47, 8, 33, '#F8FAFC');
        r(ctx, cx + 1, 47, 2, 33, '#FFFFFF');
        r(ctx, cx + 7, 47, 2, 33, '#CBD5E1');
        r(ctx, cx, 79, 10, 3, '#CBD5E1');
      }
      // Double wooden/gold entrance doors centered
      r(ctx, 72, 60, 16, 22, '#78350F');
      r(ctx, 74, 62, 5, 14, '#38BDF8'); r(ctx, 81, 62, 5, 14, '#38BDF8');
      // Grand stone steps
      r(ctx, 24, 82, 112, 4, '#CBD5E1');
      r(ctx, 20, 86, 120, 4, '#94A3B8');
      break;
    }
    case 'park': {
      // Inspired by attached pixel park reference: dithered pixel sky, bushes & flowers, wooden bench + seated person, tall lamp post, connected tree + picnic blanket & people!
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#E0F2FE', 62);
      // Pixel blocky step clouds in sky like reference
      for (let cx = 10; cx < W; cx += 28) {
        r(ctx, cx, 10, 10, 4, 'rgba(255,255,255,0.45)');
        r(ctx, cx + 2, 7, 6, 3, 'rgba(255,255,255,0.45)');
      }
      // Background lush hedge bushes across horizon
      for (let bx = 0; bx < W; bx += 14) {
        const bh = 10 + ((bx * 7) % 9);
        r(ctx, bx, 62 - bh, 16, bh, '#15803D');
        r(ctx, bx + 2, 62 - bh + 2, 10, 4, '#22C55E');
      }
      // Layered pixel grass lawn & earthy bottom lip
      r(ctx, 0, 62, W, 24, '#84CC16');
      r(ctx, 0, 78, W, 10, '#22C55E');
      r(ctx, 0, 86, W, 14, '#15803D');
      // Colorful flowers dotted across lawn & bushes
      const flowers = [
        [10, 76, '#F43F5E'], [18, 82, '#FEF08A'], [48, 79, '#FFFFFF'],
        [62, 84, '#F472B6'], [82, 78, '#FEF08A'], [148, 77, '#F43F5E'],
        [152, 83, '#FDE047'], [28, 60, '#F472B6'], [104, 59, '#FEF08A'],
      ] as const;
      for (const [fx, fy, fc] of flowers) {
        r(ctx, fx, fy, 3, 3, fc);
        r(ctx, fx + 1, fy + 1, 1, 1, '#FEF08A');
      }
      // Tall crisp pixel street lamp post in center-left
      r(ctx, 64, 54, 8, 16, '#475569'); // base box
      r(ctx, 66, 57, 4, 2, '#64748B'); r(ctx, 66, 62, 4, 2, '#64748B');
      r(ctx, 66, 12, 4, 42, '#64748B'); // lamp pole
      r(ctx, 66, 10, 14, 4, '#475569');
      r(ctx, 69, 13, 10, 3, '#FACC15'); // warm glowing bulb
      // Clearly detailed WOODEN PARK BENCH on the left
      r(ctx, 14, 62, 4, 14, '#451A03'); r(ctx, 44, 62, 4, 14, '#451A03'); // dark legs
      r(ctx, 12, 60, 38, 4, '#B45309'); // upper backrest plank
      r(ctx, 12, 65, 38, 3, '#92400E'); // lower backrest plank
      r(ctx, 11, 69, 40, 4, '#D97706'); // seat plank
      r(ctx, 11, 72, 40, 1, '#78350F');
      // Person happily sitting on the wooden park bench!
      r(ctx, 27, 50, 8, 8, '#FDE68A'); // head
      r(ctx, 26, 48, 10, 4, '#1E293B'); // hair
      r(ctx, 26, 58, 10, 11, '#2563EB'); // blue shirt
      r(ctx, 26, 68, 12, 4, '#334155'); // seated pants
      r(ctx, 35, 70, 4, 8, '#334155'); // lower leg
      r(ctx, 35, 77, 6, 3, '#09090B'); // shoe
      // Lush connected pixel park tree on the right
      connectedTree(ctx, 124, 72, '#22C55E', '#15803D', '#86EFAC', 44);
      // Red-and-white checkered picnic blanket under the tree!
      for (let py = 74; py < 83; py += 3) {
        for (let px = 90; px < 144; px += 4) {
          const isRed = (((px - 90) / 4) + ((py - 74) / 3)) % 2 === 0;
          r(ctx, px, py, 4, 3, isRed ? '#EF4444' : '#FFFFFF');
        }
      }
      // Picnic basket
      r(ctx, 113, 71, 8, 5, '#B45309'); r(ctx, 114, 70, 6, 2, '#D97706');
      // Two people sitting having a picnic under the tree
      r(ctx, 98, 61, 6, 6, '#FDE68A'); r(ctx, 97, 59, 8, 3, '#78350F'); r(ctx, 97, 67, 8, 8, '#EC4899'); // person 1
      r(ctx, 126, 62, 6, 6, '#FDE68A'); r(ctx, 125, 60, 8, 3, '#0F172A'); r(ctx, 125, 68, 8, 8, '#FACC15'); // person 2
      break;
    }
    case 'library': {
      r(ctx, 0, 0, W, 74, '#78350F');
      r(ctx, 0, 74, W, 26, '#B45309');
      r(ctx, 0, 74, W, 2, '#92400E');
      // Tall bookshelves filled with varied-height colorful books
      for (let s = 0; s < 3; s++) {
        r(ctx, 10, 22 + s * 18, 140, 3, '#451A03');
        for (let b = 0; b < 19; b++) {
          const cols = ['#EF4444', '#38BDF8', '#FACC15', '#22C55E', '#A855F7', '#F97316'];
          const bh = 10 + ((b * 5 + s * 3) % 5);
          r(ctx, 14 + b * 7, 22 + s * 18 - bh, 5, bh, cols[(b + s * 2) % cols.length]);
          r(ctx, 15 + b * 7, 22 + s * 18 - bh + 2, 3, 1, 'rgba(255,255,255,0.45)');
        }
      }
      // Reading table + glowing green banker lamp + open book
      r(ctx, 46, 72, 68, 6, '#92400E'); r(ctx, 50, 78, 4, 20, '#451A03'); r(ctx, 106, 78, 4, 20, '#451A03');
      r(ctx, 58, 68, 22, 4, '#FFFFFF'); r(ctx, 68, 68, 2, 4, '#CBD5E1');
      r(ctx, 98, 62, 3, 10, '#FACC15'); r(ctx, 92, 58, 15, 5, '#16A34A');
      break;
    }
    case 'school_building': {
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#BAE6FD', 60);
      drawCloud(ctx, 16, 12, 24);
      r(ctx, 0, 60, W, 40, '#CBD5E1');
      // School yard grass strips & flagpole
      r(ctx, 0, 60, W, 6, '#22C55E');
      r(ctx, 146, 22, 2, 42, '#94A3B8'); r(ctx, 148, 24, 10, 7, '#FFFFFF'); r(ctx, 152, 26, 3, 3, '#DC2626');
      // Classic Japanese cream school building
      r(ctx, 14, 34, 124, 48, '#FEF3C7');
      r(ctx, 12, 31, 128, 5, '#92400E');
      // Rows of crisp blue classroom windows
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 6; col++) {
          if (row === 1 && (col === 2 || col === 3)) continue;
          r(ctx, 20 + col * 19, 44 + row * 15, 14, 10, '#93C5FD');
          r(ctx, 20 + col * 19, 44 + row * 15, 5, 10, '#BAE6FD');
        }
      }
      // Iconic round school wall clock centered
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(76, 38, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.5; ctx.stroke();
      r(ctx, 76, 34, 1, 4, '#09090B'); r(ctx, 76, 38, 4, 1, '#DC2626');
      // Covered entrance & sliding doors
      r(ctx, 56, 56, 40, 26, '#78350F');
      r(ctx, 60, 60, 32, 22, '#38BDF8'); r(ctx, 75, 60, 2, 22, '#E2E8F0');
      break;
    }
    case 'airport': {
      ditherSky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 62);
      drawCloud(ctx, 14, 12, 24); drawCloud(ctx, 94, 8, 22);
      // Runway tarmac + center dashes + glowing approach lights
      r(ctx, 0, 62, W, 38, '#334155');
      r(ctx, 0, 62, W, 2, '#94A3B8');
      for (let x = 6; x < W; x += 18) r(ctx, x, 82, 10, 2, '#FEF08A');
      for (let x = 10; x < W; x += 26) r(ctx, x, 93, 3, 2, '#22D3EE');
      // Detailed Airport Terminal building on the left/center
      r(ctx, 8, 42, 92, 24, '#F1F5F9');
      r(ctx, 4, 38, 100, 6, '#1E3A8A'); // cantilevered terminal roof
      r(ctx, 4, 43, 100, 2, '#38BDF8');
      // Terminal "AIRPORT" rooftop sign
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('AIRPORT', 54, 43);
      // Glass curtain wall windows across terminal
      for (let wx = 12; wx < 94; wx += 10) {
        r(ctx, wx, 48, 8, 14, '#7DD3FC');
        r(ctx, wx, 48, 3, 14, '#BAE6FD');
      }
      // Boarding jet bridge arm extending right
      r(ctx, 98, 52, 18, 6, '#CBD5E1');
      r(ctx, 108, 58, 3, 8, '#475569');
      // Tall Air Traffic Control Tower with radar dome on right
      r(ctx, 124, 24, 18, 42, '#CBD5E1');
      r(ctx, 124, 24, 4, 42, '#FFFFFF');
      r(ctx, 116, 14, 34, 12, '#0F172A');
      r(ctx, 118, 16, 30, 7, '#38BDF8'); // angled ATC glass
      r(ctx, 114, 12, 38, 3, '#E2E8F0');
      r(ctx, 132, 6, 2, 6, '#94A3B8');
      r(ctx, 131, 4, 4, 3, '#EF4444'); // aviation beacon light
      // Detailed Pixel Airplane taking off / flying across sky!
      // Fuselage body with nose cone
      r(ctx, 28, 22, 54, 11, '#FFFFFF');
      r(ctx, 28, 29, 54, 4, '#CBD5E1');
      r(ctx, 28, 26, 54, 2, '#0284C7'); // airline stripe
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(82, 22); ctx.lineTo(94, 28); ctx.lineTo(82, 33); ctx.fill(); // nose
      // Dark cockpit windshield
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.moveTo(80, 23); ctx.lineTo(88, 27); ctx.lineTo(80, 27); ctx.fill();
      // Passenger cabin porthole windows
      for (let px = 38; px <= 74; px += 6) r(ctx, px, 24, 3, 2, '#1E293B');
      // Red swept tail fin
      ctx.fillStyle = '#DC2626';
      ctx.beginPath(); ctx.moveTo(28, 22); ctx.lineTo(22, 10); ctx.lineTo(36, 22); ctx.fill();
      r(ctx, 26, 20, 6, 2, '#FACC15');
      // Far wing (subtle) & near swept main wing + jet turbine engine
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.moveTo(52, 22); ctx.lineTo(44, 14); ctx.lineTo(54, 14); ctx.lineTo(62, 22); ctx.fill();
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.moveTo(50, 31); ctx.lineTo(38, 41); ctx.lineTo(54, 41); ctx.lineTo(68, 31); ctx.fill();
      r(ctx, 50, 34, 10, 5, '#64748B'); r(ctx, 58, 35, 3, 3, '#0F172A'); // jet turbine
      // Tucked landing gear wheels
      r(ctx, 78, 33, 2, 4, '#334155'); r(ctx, 77, 36, 4, 3, '#09090B');
      r(ctx, 56, 33, 2, 4, '#334155'); r(ctx, 55, 36, 4, 3, '#09090B');
      break;
    }

    // ======================== HOME & ITEMS ========================
    case 'japanese_house': {
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#E0F2FE', 64);
      drawCloud(ctx, 18, 12, 24);
      r(ctx, 0, 64, W, 36, '#22C55E');
      r(ctx, 68, 84, 24, 16, '#CBD5E1'); // stone path
      // Cozy home with warm plaster walls, wooden eaves & chimney
      r(ctx, 40, 48, 80, 38, '#FEF3C7');
      r(ctx, 102, 24, 10, 22, '#78350F'); // chimney
      ctx.fillStyle = '#DC2626';
      ctx.beginPath(); ctx.moveTo(28, 50); ctx.lineTo(80, 14); ctx.lineTo(132, 50); ctx.fill();
      r(ctx, 28, 49, 104, 3, '#991B1B');
      // Windows with shutters & front door + doorstep
      r(ctx, 68, 60, 24, 26, '#78350F'); r(ctx, 71, 63, 18, 23, '#92400E'); r(ctx, 85, 73, 2, 2, '#FACC15');
      r(ctx, 48, 56, 14, 14, '#7DD3FC'); r(ctx, 54, 56, 2, 14, '#FFFFFF'); r(ctx, 48, 62, 14, 2, '#FFFFFF');
      r(ctx, 98, 56, 14, 14, '#7DD3FC'); r(ctx, 104, 56, 2, 14, '#FFFFFF'); r(ctx, 98, 62, 14, 2, '#FFFFFF');
      connectedTree(ctx, 18, 84, '#16A34A', '#14532D', '#86EFAC', 32);
      connectedTree(ctx, 142, 84, '#F472B6', '#BE185D', '#FBCFE8', 28);
      break;
    }
    case 'bedroom': {
      // Warm cozy lived-in human bedroom ("lebih manusiawi")!
      r(ctx, 0, 0, W, 68, '#FEF3C7');
      r(ctx, 0, 66, W, 3, '#D97706'); // baseboard trim
      // Warm wooden plank flooring
      r(ctx, 0, 69, W, 31, '#B45309');
      for (let fy = 74; fy < 100; fy += 6) r(ctx, 0, fy, W, 1, '#92400E');
      // Cozy woven pastel rug in front of bed
      r(ctx, 48, 82, 84, 14, '#FCA5A5');
      r(ctx, 52, 84, 76, 10, '#FEE2E2');
      r(ctx, 56, 86, 68, 6, '#F472B6');
      // Bright morning window with parted curtains & sunlight beam
      r(ctx, 16, 14, 42, 34, '#7DD3FC');
      r(ctx, 20, 18, 12, 6, '#FFFFFF'); // cloud outside
      r(ctx, 36, 14, 2, 34, '#FFFFFF'); r(ctx, 16, 30, 42, 2, '#FFFFFF');
      r(ctx, 14, 12, 46, 3, '#78350F'); // curtain rod
      r(ctx, 12, 15, 8, 38, '#FB7185'); r(ctx, 54, 15, 8, 38, '#FB7185'); // soft curtains
      // Diagonal warm sunlight rays across floor
      ctx.fillStyle = 'rgba(254,240,138,0.22)';
      ctx.beginPath(); ctx.moveTo(16, 48); ctx.lineTo(58, 48); ctx.lineTo(86, 86); ctx.lineTo(18, 86); ctx.fill();
      // Framed artwork & mini wall shelf above bed
      r(ctx, 88, 14, 22, 16, '#78350F'); r(ctx, 90, 16, 18, 12, '#BAE6FD'); r(ctx, 96, 20, 6, 4, '#22C55E');
      r(ctx, 122, 24, 26, 3, '#78350F'); r(ctx, 126, 18, 6, 6, '#EF4444'); r(ctx, 134, 16, 4, 8, '#38BDF8');
      // Potted houseplant in left corner
      r(ctx, 14, 62, 10, 10, '#EA580C'); r(ctx, 12, 54, 14, 8, '#16A34A'); r(ctx, 16, 48, 6, 8, '#22C55E');
      // Wooden nightstand + glowing bedside lamp + alarm clock
      r(ctx, 42, 56, 20, 20, '#92400E'); r(ctx, 45, 60, 14, 5, '#78350F'); r(ctx, 51, 62, 2, 1, '#FACC15');
      r(ctx, 48, 48, 4, 8, '#78350F'); r(ctx, 44, 42, 12, 7, '#FDE047'); // bedside lamp
      ctx.fillStyle = 'rgba(253,224,71,0.2)'; ctx.beginPath(); ctx.arc(50, 46, 12, 0, Math.PI * 2); ctx.fill();
      r(ctx, 56, 51, 5, 5, '#EF4444'); r(ctx, 57, 52, 3, 3, '#FFFFFF'); // clock
      // Cozy detailed wooden bed with headboard, plump pillows & folded quilt!
      r(ctx, 66, 36, 8, 46, '#78350F'); // headboard
      r(ctx, 142, 54, 6, 28, '#78350F'); // footboard
      r(ctx, 72, 68, 72, 12, '#92400E'); // bed base frame
      // Crisp white sheet & plump pillow with soft crease
      r(ctx, 74, 52, 68, 16, '#FFFFFF');
      r(ctx, 76, 46, 20, 10, '#F1F5F9'); r(ctx, 78, 45, 16, 4, '#FFFFFF');
      // Cozy sky-blue blanket pulled neatly with fold line & seam shadows
      r(ctx, 94, 52, 50, 20, '#3B82F6');
      r(ctx, 92, 52, 8, 18, '#DBEAFE'); // turned-down sheet cuff
      r(ctx, 102, 54, 40, 3, '#60A5FA'); // highlight crease
      r(ctx, 102, 64, 40, 2, '#1D4ED8'); // fold shade
      // Cute pair of house slippers beside bed!
      r(ctx, 74, 86, 8, 4, '#F59E0B'); r(ctx, 84, 86, 8, 4, '#F59E0B');
      break;
    }
    case 'window_view': {
      r(ctx, 0, 0, W, H, '#FEF3C7');
      r(ctx, 16, 10, 128, 80, '#78350F');
      r(ctx, 22, 16, 116, 68, '#38BDF8');
      drawCloud(ctx, 34, 24, 30); drawCloud(ctx, 92, 28, 26);
      r(ctx, 22, 62, 116, 22, '#22C55E');
      connectedTree(ctx, 48, 72, '#16A34A', '#14532D', '#86EFAC', 22);
      // White window mullions & diagonal glass reflection
      r(ctx, 78, 16, 4, 68, '#FFFFFF');
      r(ctx, 22, 48, 116, 4, '#FFFFFF');
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.moveTo(28, 84); ctx.lineTo(54, 16); ctx.lineTo(62, 16); ctx.lineTo(36, 84); ctx.fill();
      // Wooden sill + tiny potted flower
      r(ctx, 12, 86, 136, 6, '#B45309');
      r(ctx, 112, 74, 10, 12, '#EA580C'); r(ctx, 114, 66, 6, 8, '#16A34A'); r(ctx, 115, 64, 4, 4, '#F472B6');
      break;
    }
    case 'desk_study': {
      r(ctx, 0, 0, W, 68, '#E0E7FF');
      r(ctx, 0, 68, W, 32, '#475569');
      // Corkboard pinned with memos above desk
      r(ctx, 28, 12, 54, 28, '#D97706'); r(ctx, 30, 14, 50, 24, '#B45309');
      r(ctx, 34, 18, 12, 10, '#FEF08A'); r(ctx, 50, 18, 14, 12, '#FFFFFF'); r(ctx, 68, 18, 8, 12, '#FBCFE8');
      // Wooden study desk with drawers
      r(ctx, 22, 52, 116, 8, '#B45309');
      r(ctx, 28, 60, 8, 30, '#78350F');
      r(ctx, 110, 60, 22, 26, '#92400E'); r(ctx, 114, 64, 14, 6, '#78350F'); r(ctx, 114, 74, 14, 6, '#78350F');
      // Open textbook, pencil cup & glowing yellow desk lamp
      r(ctx, 48, 46, 36, 6, '#FFFFFF'); r(ctx, 65, 46, 2, 6, '#CBD5E1');
      r(ctx, 32, 42, 8, 10, '#38BDF8'); r(ctx, 34, 36, 2, 7, '#FACC15'); r(ctx, 37, 37, 2, 6, '#EF4444');
      r(ctx, 106, 28, 4, 24, '#334155'); r(ctx, 98, 22, 20, 8, '#FACC15');
      ctx.fillStyle = 'rgba(254,240,138,0.22)';
      ctx.beginPath(); ctx.moveTo(98, 30); ctx.lineTo(118, 30); ctx.lineTo(126, 52); ctx.lineTo(80, 52); ctx.fill();
      break;
    }
    case 'wall_clock': {
      r(ctx, 0, 0, W, H, '#FEF3C7');
      for (let x = 0; x < W; x += 18) r(ctx, x, 0, 1, H, '#FDE68A');
      ctx.fillStyle = 'rgba(120,53,15,0.22)'; ctx.beginPath(); ctx.arc(83, 53, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350F'; ctx.beginPath(); ctx.arc(80, 50, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(80, 50, 30, 0, Math.PI * 2); ctx.fill();
      // 12 hour tick marks around clock face
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const dist = i % 3 === 0 ? 23 : 25;
        const sz = i % 3 === 0 ? 4 : 2;
        r(ctx, 80 + Math.cos(a) * dist - sz / 2, 50 + Math.sin(a) * dist - sz / 2, sz, sz, '#1E293B');
      }
      r(ctx, 79, 28, 3, 24, '#09090B'); // minute hand
      r(ctx, 80, 49, 17, 3, '#09090B'); // hour hand
      r(ctx, 80, 50, 22, 1, '#DC2626'); // second hand
      ctx.fillStyle = '#DC2626'; ctx.beginPath(); ctx.arc(80, 50, 3, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'front_door': {
      r(ctx, 0, 0, W, 74, '#FDE68A');
      r(ctx, 0, 74, W, 26, '#64748B');
      r(ctx, 48, 12, 64, 74, '#451A03'); // frame
      r(ctx, 52, 16, 56, 70, '#78350F');
      r(ctx, 58, 22, 44, 24, '#B45309'); r(ctx, 58, 52, 44, 28, '#B45309');
      r(ctx, 68, 26, 24, 16, '#BAE6FD'); // upper door frosted glass
      r(ctx, 92, 50, 5, 5, '#FACC15'); r(ctx, 93, 55, 3, 4, '#D97706'); // brass knob & keyhole
      // Welcome mat + wall lantern
      r(ctx, 50, 86, 60, 8, '#EA580C'); r(ctx, 54, 88, 52, 4, '#FDBA74');
      r(ctx, 28, 34, 8, 12, '#FACC15'); r(ctx, 26, 32, 12, 3, '#1E293B');
      break;
    }

    // ======================== WEATHER ========================
    case 'rainy_city': {
      ditherSky(ctx, '#1E293B', '#334155', '#475569', 68);
      drawCloud(ctx, 16, 12, 42, '#64748B', '#334155');
      drawCloud(ctx, 88, 16, 48, '#64748B', '#334155');
      drawBuilding(ctx, 16, 90, 30, 44, '#0F172A', '#1E293B', '#FACC15');
      drawBuilding(ctx, 64, 90, 34, 52, '#0F172A', '#1E293B', '#38BDF8');
      drawBuilding(ctx, 114, 90, 30, 40, '#0F172A', '#1E293B', '#FACC15');
      for (let i = 0; i < 32; i++) r(ctx, (i * 19) % W, (i * 23) % H, 2, 7, '#7DD3FC');
      break;
    }
    case 'snowy_pine': {
      ditherSky(ctx, '#1E3A8A', '#3B82F6', '#93C5FD', 66);
      r(ctx, 0, 66, W, 34, '#FFFFFF');
      r(ctx, 0, 86, W, 14, '#E0F2FE');
      drawTree(ctx, 36, 76, '#FFFFFF', '#064E3B', 30);
      drawTree(ctx, 124, 78, '#FFFFFF', '#064E3B', 34);
      for (let i = 0; i < 28; i++) r(ctx, (i * 23) % W, (i * 17) % 82, 3, 3, '#FFFFFF');
      break;
    }
    case 'cloudy_hill': {
      ditherSky(ctx, '#475569', '#64748B', '#CBD5E1', 70);
      drawCloud(ctx, 6, 16, 52, '#F1F5F9', '#94A3B8');
      drawCloud(ctx, 68, 24, 62, '#E2E8F0', '#64748B');
      drawCloud(ctx, 114, 14, 42, '#CBD5E1', '#64748B');
      // Soft rolling green hills under overcast sky
      ctx.fillStyle = '#15803D';
      ctx.beginPath(); ctx.moveTo(0, 72); ctx.lineTo(52, 52); ctx.lineTo(108, 72); ctx.fill();
      r(ctx, 0, 68, W, 32, '#16A34A');
      r(ctx, 0, 82, W, 18, '#15803D');
      connectedTree(ctx, 28, 78, '#15803D', '#052E16', '#4ADE80', 22);
      break;
    }
    case 'windy_meadow': {
      ditherSky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 62);
      r(ctx, 0, 62, W, 38, '#22C55E');
      r(ctx, 0, 62, W, 3, '#4ADE80');
      // Swirling pixel wind ribbons & blowing leaves!
      for (let i = 0; i < 4; i++) {
        const wy = 20 + i * 11;
        r(ctx, 14 + i * 16, wy, 48, 2, '#FFFFFF');
        r(ctx, 62 + i * 16, wy - 2, 12, 2, '#E0F2FE');
        r(ctx, 66 + i * 16, wy + 2, 8, 2, '#BAE6FD');
      }
      for (const [lx, ly] of [[42, 34], [78, 48], [108, 28], [62, 68]]) r(ctx, lx, ly, 4, 2, '#15803D');
      // Swaying grass tufts
      for (let gx = 10; gx < W; gx += 18) {
        r(ctx, gx, 74, 2, 6, '#15803D'); r(ctx, gx + 2, 72, 2, 4, '#15803D');
      }
      connectedTree(ctx, 124, 82, '#16A34A', '#14532D', '#86EFAC', 34);
      break;
    }
    case 'thunder_storm': {
      ditherSky(ctx, '#020617', '#1E1B4B', '#312E81', 74);
      drawCloud(ctx, 8, 10, 62, '#334155', '#0F172A');
      drawCloud(ctx, 78, 14, 72, '#1E293B', '#020617');
      r(ctx, 0, 74, W, 26, '#0F172A');
      // Glowing lightning halo + jagged white-yellow bolt
      ctx.strokeStyle = 'rgba(250,204,21,0.35)'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(82, 18); ctx.lineTo(66, 44); ctx.lineTo(86, 48); ctx.lineTo(68, 76); ctx.stroke();
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.stroke();
      // Diagonal driving rain streaks
      for (let i = 0; i < 24; i++) r(ctx, (i * 17) % W, 18 + (i * 19) % 60, 1, 7, 'rgba(125,211,252,0.55)');
      break;
    }

    // ======================== SEASONS (Clear iconic cues in every season!) ========================
    case 'four_seasons': {
      // Top-Left: SPRING (Sakura tree + petals)
      r(ctx, 0, 0, 80, 34, '#BAE6FD'); r(ctx, 0, 34, 80, 16, '#22C55E');
      connectedTree(ctx, 38, 42, '#F472B6', '#BE185D', '#FBCFE8', 30);
      r(ctx, 16, 14, 3, 3, '#FBCFE8'); r(ctx, 62, 18, 3, 3, '#F472B6'); r(ctx, 56, 30, 3, 3, '#FFFFFF');
      // Top-Right: SUMMER (Blazing sun + beach + waves)
      r(ctx, 80, 0, 80, 32, '#38BDF8'); r(ctx, 80, 32, 80, 10, '#0284C7'); r(ctx, 80, 42, 80, 8, '#FDE68A');
      r(ctx, 128, 6, 18, 18, '#FACC15'); r(ctx, 132, 10, 10, 10, '#FEF9C3');
      r(ctx, 86, 34, 16, 3, '#FFFFFF'); r(ctx, 118, 36, 16, 3, '#FFFFFF');
      // Bottom-Left: AUTUMN (Dry orange tree + withered falling leaves)
      r(ctx, 0, 50, 80, 32, '#FED7AA'); r(ctx, 0, 82, 80, 18, '#92400E');
      connectedTree(ctx, 30, 88, '#EA580C', '#7C2D12', '#FDE047', 28, '#451A03');
      for (let i = 0; i < 8; i++) r(ctx, 44 + (i * 9) % 30, 56 + (i * 7) % 32, 4, 2, i % 2 === 0 ? '#EF4444' : '#FACC15');
      // Bottom-Right: WINTER (Cute Snowman on snow!)
      r(ctx, 80, 50, 80, 32, '#1E3A8A'); r(ctx, 80, 82, 80, 18, '#FFFFFF');
      drawPixelSnowman(ctx, 120, 86, 0.9);
      for (let i = 0; i < 8; i++) r(ctx, 86 + (i * 11) % 68, 54 + (i * 9) % 26, 2, 2, '#FFFFFF');
      // Clean cross frame
      r(ctx, 79, 0, 2, H, '#09090B'); r(ctx, 0, 49, W, 2, '#09090B');
      break;
    }
    case 'spring_sakura':
    case 'sakura_tree': {
      ditherSky(ctx, '#38BDF8', '#BAE6FD', '#FCE7F3', 66);
      r(ctx, 0, 66, W, 34, '#22C55E');
      connectedTree(ctx, 80, 84, '#F472B6', '#BE185D', '#FBCFE8', 52);
      for (let i = 0; i < 20; i++) r(ctx, (i * 19) % W, (i * 13) % 88, 3, 3, '#FBCFE8');
      break;
    }
    case 'autumn_maple': {
      ditherSky(ctx, '#EA580C', '#FB923C', '#FEF08A', 66);
      r(ctx, 0, 66, W, 34, '#92400E');
      connectedTree(ctx, 38, 84, '#DC2626', '#7F1D1D', '#FDE047', 40, '#451A03');
      connectedTree(ctx, 122, 82, '#EA580C', '#9A3412', '#FEF08A', 44, '#451A03');
      for (let i = 0; i < 22; i++) r(ctx, (i * 21) % W, 18 + (i * 17) % 72, 4, 2, i % 2 === 0 ? '#EF4444' : '#FACC15');
      break;
    }
    case 'winter_cabin': {
      ditherSky(ctx, '#0F172A', '#1E3A8A', '#60A5FA', 64);
      r(ctx, 0, 64, W, 36, '#FFFFFF');
      r(ctx, 28, 48, 46, 28, '#78350F');
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(20, 50); ctx.lineTo(51, 28); ctx.lineTo(82, 50); ctx.fill();
      r(ctx, 45, 56, 12, 12, '#FACC15');
      drawPixelSnowman(ctx, 114, 82, 1.15);
      for (let i = 0; i < 24; i++) r(ctx, (i * 27) % W, (i * 19) % 84, 3, 3, '#FFFFFF');
      break;
    }

    // ======================== FOOD ========================
    case 'bento_table': {
      // Warm wooden table + rich detailed Japanese lacquered bento box!
      r(ctx, 0, 0, W, H, '#B45309');
      for (let y = 0; y < H; y += 12) r(ctx, 0, y, W, 1, '#92400E');
      // Soft drop shadow
      r(ctx, 22, 18, 120, 66, 'rgba(69,26,3,0.45)');
      // Lacquered black outer bento box with crisp red inner border
      r(ctx, 18, 14, 120, 64, '#09090B');
      r(ctx, 22, 18, 112, 56, '#B91C1C');
      // Compartment 1 (Left): Fluffy rice + red umeboshi plum + black sesame seeds
      r(ctx, 26, 22, 48, 48, '#FFFFFF');
      r(ctx, 28, 24, 44, 44, '#F1F5F9');
      for (const [gx, gy] of [[34, 30], [42, 28], [58, 32], [36, 56], [62, 52], [44, 60]]) r(ctx, gx, gy, 2, 2, '#18181B');
      ctx.fillStyle = '#DC2626'; ctx.beginPath(); ctx.arc(50, 46, 8, 0, Math.PI * 2); ctx.fill();
      r(ctx, 47, 42, 3, 3, '#FCA5A5');
      // Green plastic baran divider strip
      r(ctx, 76, 22, 3, 48, '#16A34A');
      // Compartment 2 (Top-Right): Rolled yellow tamagoyaki slices + crispy salmon/karaage
      r(ctx, 81, 22, 49, 22, '#FEF3C7');
      r(ctx, 84, 25, 16, 16, '#FACC15'); r(ctx, 87, 29, 10, 2, '#EA580C'); r(ctx, 87, 35, 10, 2, '#EA580C'); // tamagoyaki
      r(ctx, 104, 24, 23, 18, '#F97316'); r(ctx, 106, 27, 19, 2, '#FED7AA'); r(ctx, 106, 33, 19, 2, '#C2410C'); // grilled salmon
      // Compartment 3 (Bottom-Right): Green broccoli, karaage fried chicken & red cherry tomatoes!
      r(ctx, 81, 48, 49, 22, '#FEF3C7');
      r(ctx, 84, 52, 14, 14, '#16A34A'); r(ctx, 86, 50, 10, 6, '#22C55E'); r(ctx, 88, 63, 5, 5, '#4ADE80'); // broccoli
      r(ctx, 101, 51, 16, 16, '#D97706'); r(ctx, 103, 53, 12, 6, '#F59E0B'); // karaage
      ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(123, 56, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(123, 65, 4, 0, Math.PI * 2); ctx.fill();
      // Wooden chopsticks resting at bottom below bento box
      r(ctx, 26, 86, 104, 3, '#FDE68A'); r(ctx, 26, 91, 104, 3, '#FCD34D');
      r(ctx, 114, 84, 8, 12, '#FFFFFF'); // ceramic chopstick rest
      break;
    }
    case 'rice_bowl': {
      r(ctx, 0, 0, W, 62, '#1E293B');
      r(ctx, 0, 62, W, 38, '#92400E');
      r(ctx, 0, 62, W, 2, '#B45309');
      // Fluffy domed mound of hot steamed white rice
      ctx.fillStyle = '#F1F5F9'; ctx.beginPath(); ctx.arc(80, 48, 30, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(78, 46, 26, Math.PI, 0); ctx.fill();
      for (const [rx, ry] of [[66, 36], [76, 30], [88, 34], [72, 42], [90, 40]]) r(ctx, rx, ry, 4, 2, '#CBD5E1');
      // Lacquered red/black Japanese rice bowl
      ctx.fillStyle = '#DC2626';
      ctx.beginPath(); ctx.moveTo(42, 46); ctx.lineTo(118, 46); ctx.lineTo(106, 72); ctx.lineTo(54, 72); ctx.closePath(); ctx.fill();
      r(ctx, 42, 46, 76, 4, '#09090B'); r(ctx, 44, 54, 72, 2, '#FACC15'); // gold band
      r(ctx, 56, 72, 48, 7, '#09090B'); // footed ring
      // Chopsticks tucked & gentle steam
      r(ctx, 64, 14, 3, 12, 'rgba(255,255,255,0.75)'); r(ctx, 88, 12, 3, 14, 'rgba(255,255,255,0.7)');
      r(ctx, 18, 78, 124, 3, '#FDE68A');
      break;
    }
    case 'grilled_fish': {
      // Crisp unmistakable side-view pixel FISH swimming over ocean bubbles!
      ditherSky(ctx, '#0284C7', '#0369A1', '#0C4A6E', H);
      // Forked tail fin
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.moveTo(110, 50);
      ctx.lineTo(136, 30);
      ctx.lineTo(126, 50);
      ctx.lineTo(136, 70);
      ctx.closePath();
      ctx.fill();
      // Dorsal & ventral fins
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath(); ctx.moveTo(64, 34); ctx.lineTo(86, 18); ctx.lineTo(96, 36); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(74, 66); ctx.lineTo(90, 80); ctx.lineTo(96, 64); ctx.closePath(); ctx.fill();
      // Tapered rounded oval body
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.ellipse(72, 50, 44, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.ellipse(72, 57, 36, 11, 0, 0, Math.PI); ctx.fill();
      // Gill curve + bright eye + subtle pixel scales
      ctx.strokeStyle = '#0369A1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(54, 50, 12, -0.9, 0.9); ctx.stroke();
      for (const [sx, sy] of [[68, 44], [80, 42], [74, 52], [88, 50], [98, 46]]) r(ctx, sx, sy, 4, 2, '#0284C7');
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(42, 46, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#09090B'; ctx.beginPath(); ctx.arc(41, 46, 2.5, 0, Math.PI * 2); ctx.fill();
      // Rising bubbles
      ctx.strokeStyle = '#BAE6FD'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(24, 34, 4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, 22, 3, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'matcha_tea': {
      // TOP-DOWN OVERHEAD VIEW looking straight down into a round teacup of vibrant green matcha!
      r(ctx, 0, 0, W, H, '#B45309');
      // Subtle wooden grain lines
      for (let y = 0; y < H; y += 12) r(ctx, 0, y, W, 2, '#92400E');
      // Round bamboo coaster beneath cup
      ctx.fillStyle = '#78350F'; ctx.beginPath(); ctx.arc(80, 50, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D97706'; ctx.beginPath(); ctx.arc(80, 50, 39, 0, Math.PI * 2); ctx.fill();
      // Ceramic round cup rim (top-down!)
      ctx.fillStyle = '#F5F5F4'; ctx.beginPath(); ctx.arc(80, 50, 31, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D6D3D1'; ctx.beginPath(); ctx.arc(80, 50, 27, 0, Math.PI * 2); ctx.fill();
      // Rich vibrant green matcha tea pool inside cup
      ctx.fillStyle = '#15803D'; ctx.beginPath(); ctx.arc(80, 50, 25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22C55E'; ctx.beginPath(); ctx.arc(78, 48, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#86EFAC'; ctx.beginPath(); ctx.arc(73, 43, 8, 0, Math.PI * 2); ctx.fill();
      // Delicate foam highlights & steam wisps
      r(ctx, 84, 54, 8, 3, '#BBF7D0'); r(ctx, 68, 56, 6, 2, '#DCFCE7');
      r(ctx, 74, 34, 3, 8, 'rgba(255,255,255,0.65)'); r(ctx, 88, 30, 3, 10, 'rgba(255,255,255,0.65)');
      break;
    }
    case 'steak_grill': {
      // Sizzling cast-iron teppan steak plate with marbled beef, grill marks, melting butter & veggies!
      r(ctx, 0, 0, W, H, '#451A03');
      for (let y = 0; y < H; y += 14) r(ctx, 0, y, W, 1, '#291002');
      // Wooden insulating serving board underneath skillet
      r(ctx, 12, 18, 136, 68, '#78350F');
      r(ctx, 14, 20, 132, 64, '#92400E');
      // Dark cast-iron hot teppan plate
      r(ctx, 20, 24, 120, 56, '#0F172A');
      r(ctx, 24, 28, 112, 48, '#1E293B');
      // Side garnish: golden roasted potato wedges, green broccoli & sweet orange carrots
      r(ctx, 28, 34, 16, 14, '#16A34A'); r(ctx, 30, 32, 12, 7, '#22C55E'); // broccoli
      r(ctx, 30, 54, 12, 12, '#F97316'); r(ctx, 32, 56, 8, 4, '#FB923C'); // carrot slice
      r(ctx, 114, 34, 16, 12, '#FACC15'); r(ctx, 116, 48, 14, 12, '#EAB308'); r(ctx, 110, 58, 16, 10, '#FDE047'); // corn & potatoes
      // Juicy sculpted beef ribeye steak center
      ctx.fillStyle = '#450A0A';
      ctx.beginPath(); ctx.ellipse(76, 52, 34, 20, -0.06, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#991B1B';
      ctx.beginPath(); ctx.ellipse(76, 50, 30, 16, -0.06, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath(); ctx.ellipse(74, 48, 24, 11, -0.06, 0, Math.PI * 2); ctx.fill();
      // White fat marbling cap along right edge
      r(ctx, 94, 40, 8, 4, '#FECACA'); r(ctx, 98, 45, 6, 4, '#FEE2E2');
      // Crisp dark diagonal char grill marks!
      ctx.strokeStyle = '#291002'; ctx.lineWidth = 3;
      for (const gx of [56, 68, 80, 92]) {
        ctx.beginPath(); ctx.moveTo(gx, 36); ctx.lineTo(gx - 6, 64); ctx.stroke();
      }
      // Melting golden herb butter pat on top of hot steak
      r(ctx, 68, 44, 12, 8, '#FDE047'); r(ctx, 70, 45, 8, 4, '#FEF9C3');
      r(ctx, 72, 46, 3, 2, '#16A34A'); // herb speck
      // Sizzling steam puffs
      r(ctx, 48, 12, 4, 12, 'rgba(255,255,255,0.72)');
      r(ctx, 76, 8, 5, 16, 'rgba(255,255,255,0.75)');
      r(ctx, 102, 12, 4, 12, 'rgba(255,255,255,0.7)');
      break;
    }
    case 'ramen_bowl': {
      // Rich authentic ramen bowl (麺 / men) with golden broth, lifted noodles, chashu, egg, narutomaki, nori & negi!
      r(ctx, 0, 0, W, 58, '#7F1D1D');
      r(ctx, 0, 58, W, 42, '#B45309');
      r(ctx, 0, 58, W, 3, '#D97706');
      // Red noren hint in back
      for (let nx = 14; nx < 150; nx += 36) { r(ctx, nx, 6, 28, 20, '#991B1B'); r(ctx, nx + 2, 24, 24, 2, '#FACC15'); }
      // Footed ramen bowl body
      ctx.fillStyle = '#DC2626';
      ctx.beginPath(); ctx.moveTo(28, 44); ctx.lineTo(132, 44); ctx.lineTo(114, 82); ctx.lineTo(46, 82); ctx.closePath(); ctx.fill();
      r(ctx, 56, 82, 48, 7, '#991B1B');
      // Classic golden Greek-key rim pattern
      r(ctx, 28, 44, 104, 5, '#09090B');
      for (let rx = 34; rx < 126; rx += 12) r(ctx, rx, 51, 6, 4, '#FACC15');
      // Rich golden shoyu/tonkotsu broth surface
      ctx.fillStyle = '#D97706'; ctx.beginPath(); ctx.ellipse(80, 44, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.ellipse(80, 44, 44, 9, 0, 0, Math.PI * 2); ctx.fill();
      // Toasted dark nori seaweed sheets tucked into back rim
      r(ctx, 36, 22, 16, 20, '#052E16'); r(ctx, 54, 20, 14, 20, '#064E3B');
      // Wavy golden ramen noodles submerged in bowl
      for (let ny = 42; ny <= 50; ny += 3) {
        r(ctx, 48, ny, 64, 2, '#FEF08A');
      }
      // Sliced chashu roast pork with spiral rim
      ctx.fillStyle = '#78350F'; ctx.beginPath(); ctx.ellipse(54, 44, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FDBA74'; ctx.beginPath(); ctx.ellipse(54, 44, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      // Soft-boiled ajitama egg half with orange yolk
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(104, 44, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.arc(104, 44, 4, 0, Math.PI * 2); ctx.fill();
      // Iconic pink-and-white swirled Narutomaki fishcake
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(82, 46, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#EC4899'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(82, 46, 3, 0, Math.PI * 1.6); ctx.stroke();
      // Chopped green negi scallions scattered on top
      for (const [nx, ny] of [[68, 41], [72, 45], [76, 42], [92, 40], [88, 48]]) r(ctx, nx, ny, 4, 2, '#22C55E');
      // Wooden chopsticks lifting wavy ramen noodle strands upward!
      r(ctx, 74, 16, 4, 28, '#FEF08A'); r(ctx, 80, 16, 4, 28, '#FDE047'); r(ctx, 86, 16, 4, 28, '#FEF08A');
      r(ctx, 64, 14, 72, 3, '#D97706'); r(ctx, 64, 19, 72, 2, '#F59E0B');
      // Steam wisps
      r(ctx, 48, 8, 3, 12, 'rgba(255,255,255,0.75)');
      r(ctx, 114, 10, 3, 14, 'rgba(255,255,255,0.72)');
      break;
    }

    // ======================== STUDY (Clear classroom, single lined paper, real Japanese kana/kanji!) ========================
    case 'study_night': {
      // Bright classroom with green chalkboard & students sitting at desks writing!
      r(ctx, 0, 0, W, 66, '#FEF3C7');
      r(ctx, 0, 66, W, 34, '#D97706');
      // Chalkboard
      r(ctx, 20, 8, 120, 36, '#14532D');
      r(ctx, 20, 42, 120, 4, '#78350F');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('あいうえお · 勉', 80, 30);
      // 3 students sitting at wooden desks writing in notebooks!
      for (const sx of [32, 80, 128]) {
        // Head & hair
        r(ctx, sx - 6, 48, 12, 11, '#FDE68A');
        r(ctx, sx - 7, 46, 14, 5, '#1E293B');
        // Uniform torso
        r(ctx, sx - 8, 59, 16, 14, '#1D4ED8');
        // Desk + white open notebook + pencil
        r(ctx, sx - 16, 70, 32, 6, '#B45309');
        r(ctx, sx - 13, 76, 3, 18, '#78350F'); r(ctx, sx + 10, 76, 3, 18, '#78350F');
        r(ctx, sx - 9, 67, 18, 4, '#FFFFFF');
        r(ctx, sx + 4, 63, 2, 7, '#FACC15');
      }
      break;
    }
    case 'bookshelf': {
      r(ctx, 0, 0, W, H, '#451A03');
      for (let row = 0; row < 3; row++) {
        r(ctx, 10, 28 + row * 30, 140, 4, '#78350F');
        for (let b = 0; b < 16; b++) {
          const cols = ['#EF4444', '#FACC15', '#38BDF8', '#22C55E', '#A855F7'];
          r(ctx, 14 + b * 8, 10 + row * 30, 6, 18, cols[(b + row * 3) % cols.length]);
        }
      }
      break;
    }
    case 'paper_stack': {
      // Single clean sheet of lined notebook paper with thin horizontal blue lines + margin line!
      r(ctx, 0, 0, W, H, '#1E293B');
      r(ctx, 48, 14, 72, 78, '#0F172A'); // subtle drop shadow
      r(ctx, 44, 10, 72, 78, '#FFFFFF'); // crisp single sheet
      // Vertical red margin line
      r(ctx, 56, 10, 1, 78, '#FCA5A5');
      // Crisp thin horizontal blue writing lines
      for (let y = 20; y < 84; y += 7) {
        r(ctx, 48, y, 64, 1, '#93C5FD');
      }
      break;
    }
    case 'classroom_teacher': {
      // Classroom wall, wood floor, clean chalkboard saying ONLY "先生" (no 日本語!), teacher in dress shirt & tie holding wooden pointer stick!
      r(ctx, 0, 0, W, 72, '#FEF3C7');
      r(ctx, 0, 72, W, 28, '#B45309');
      r(ctx, 0, 72, W, 2, '#92400E');
      // Chalkboard framed in warm oak
      r(ctx, 10, 10, 104, 52, '#78350F');
      r(ctx, 14, 14, 96, 44, '#14532D');
      // Chalk tray with chalk pieces & eraser
      r(ctx, 10, 60, 104, 4, '#92400E');
      r(ctx, 24, 58, 10, 2, '#FFFFFF'); r(ctx, 38, 58, 8, 2, '#FDE047'); r(ctx, 56, 56, 12, 4, '#334155');
      // Clean chalkboard text: ONLY "先生"
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 26px "Noto Sans JP", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('先生', 62, 46);
      // Teacher standing beside chalkboard in crisp white shirt, tie & slacks
      const tx = 132;
      // Legs & dress shoes
      r(ctx, tx - 8, 70, 7, 22, '#1E293B');
      r(ctx, tx + 2, 70, 7, 22, '#1E293B');
      r(ctx, tx - 10, 90, 9, 4, '#09090B');
      r(ctx, tx + 2, 90, 9, 4, '#09090B');
      // Belt
      r(ctx, tx - 9, 68, 19, 3, '#451A03'); r(ctx, tx - 1, 68, 3, 3, '#FACC15');
      // Crisp white collared dress shirt
      r(ctx, tx - 10, 44, 21, 24, '#FFFFFF');
      r(ctx, tx - 10, 44, 21, 2, '#E2E8F0');
      // Red necktie & collar triangle
      r(ctx, tx - 1, 46, 3, 17, '#DC2626');
      r(ctx, tx - 2, 44, 5, 3, '#B91C1C');
      // Shirt pocket + tiny pen detail
      r(ctx, tx + 4, 52, 5, 5, '#E2E8F0');
      r(ctx, tx + 5, 50, 1, 4, '#1D4ED8');
      // Right arm hanging neatly
      r(ctx, tx + 11, 45, 5, 18, '#FFFFFF');
      r(ctx, tx + 11, 62, 5, 5, '#FDE68A');
      // Head, hair, glasses & calm smile
      r(ctx, tx - 7, 25, 15, 16, '#FDE68A');
      r(ctx, tx - 8, 22, 17, 6, '#1E293B');
      r(ctx, tx - 8, 26, 2, 5, '#1E293B');
      r(ctx, tx - 5, 32, 4, 3, '#09090B'); r(ctx, tx + 2, 32, 4, 3, '#09090B');
      r(ctx, tx - 1, 33, 3, 1, '#475569'); // glasses bridge
      r(ctx, tx - 3, 37, 6, 1, '#B45309'); // warm smile
      // Left arm raised pointing toward the board holding a wooden pointer stick!
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(tx - 9, 48); ctx.lineTo(tx - 21, 44); ctx.stroke();
      r(ctx, tx - 24, 41, 5, 5, '#FDE68A'); // hand
      ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(tx - 23, 43); ctx.lineTo(90, 34); ctx.stroke(); // wooden pointer stick pointing right at 先生
      r(ctx, 88, 33, 3, 3, '#EF4444'); // red tip on pointer
      break;
    }
    case 'kanji_scroll': {
      // NO cross! Clean hanging scroll displaying real Japanese characters: あい / アイ!
      r(ctx, 0, 0, W, H, '#7F1D1D');
      r(ctx, 38, 10, 84, 80, '#FEF3C7');
      r(ctx, 32, 6, 96, 8, '#D97706');
      r(ctx, 32, 86, 96, 8, '#D97706');
      ctx.fillStyle = '#09090B';
      ctx.font = 'bold 26px "Noto Sans JP", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('あ い', 80, 44);
      ctx.fillStyle = '#B91C1C';
      ctx.font = 'bold 22px "Noto Sans JP", sans-serif';
      ctx.fillText('漢 字', 80, 76);
      break;
    }
    case 'pencil_notebook': {
      r(ctx, 0, 0, W, H, '#334155');
      r(ctx, 28, 16, 72, 68, '#FFFFFF');
      for (let y = 26; y < 78; y += 8) r(ctx, 36, y, 56, 2, '#93C5FD');
      ctx.save();
      ctx.translate(114, 52); ctx.rotate(-0.4);
      r(ctx, -6, -30, 12, 50, '#FACC15');
      r(ctx, -6, 20, 12, 10, '#FDE68A');
      r(ctx, -3, 28, 6, 6, '#09090B');
      ctx.restore();
      break;
    }

    // ======================== ANIMALS (Clear savanna wildlife: Elephant, Giraffe, Lion!) ========================
    case 'safari_meadow': {
      ditherSky(ctx, '#EA580C', '#FB923C', '#FEF08A', 58);
      ctx.fillStyle = '#FEF9C3'; ctx.beginPath(); ctx.arc(130, 24, 14, 0, Math.PI * 2); ctx.fill();
      r(ctx, 0, 58, W, 42, '#65A30D');
      r(ctx, 0, 58, W, 4, '#84CC16');
      connectedTree(ctx, 22, 66, '#15803D', '#14532D', '#4ADE80', 30);
      // Clear unmistakable Elephant, Giraffe, and Lion across the savanna!
      drawElephant(ctx, 48, 86, 0.85);
      drawGiraffe(ctx, 94, 84, 0.88);
      drawLion(ctx, 132, 88, 0.82);
      break;
    }
    case 'shiba_park': {
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#BAE6FD', 62);
      drawCloud(ctx, 20, 12, 26);
      r(ctx, 0, 62, W, 38, '#22C55E');
      r(ctx, 0, 62, W, 3, '#4ADE80');
      connectedTree(ctx, 130, 74, '#16A34A', '#14532D', '#86EFAC', 32);
      // Ground shadow
      r(ctx, 42, 85, 62, 4, 'rgba(20,83,45,0.4)');
      // Fluffy curled Shiba tail!
      r(ctx, 38, 48, 12, 12, '#D97706');
      r(ctx, 36, 44, 10, 8, '#F59E0B');
      r(ctx, 40, 44, 8, 6, '#FEF3C7');
      r(ctx, 43, 49, 6, 6, '#22C55E'); // inner curl gap
      // 4 crisp legs & cute cream paws
      r(ctx, 46, 68, 6, 15, '#B45309'); r(ctx, 46, 82, 8, 4, '#FEF3C7'); // back far
      r(ctx, 54, 68, 6, 17, '#D97706'); r(ctx, 54, 83, 8, 4, '#FEF3C7'); // back near
      r(ctx, 76, 68, 6, 15, '#B45309'); r(ctx, 76, 82, 8, 4, '#FEF3C7'); // front far
      r(ctx, 84, 68, 6, 17, '#D97706'); r(ctx, 84, 83, 8, 4, '#FEF3C7'); // front near
      // Warm Shiba body + fluffy cream belly/chest
      r(ctx, 44, 52, 48, 22, '#D97706');
      r(ctx, 46, 50, 44, 4, '#F59E0B');
      r(ctx, 48, 66, 40, 8, '#FEF3C7');
      r(ctx, 80, 52, 14, 18, '#FEF3C7'); // chest fluff
      // Red house dog collar with gold bell/tag!
      r(ctx, 80, 48, 18, 4, '#DC2626');
      r(ctx, 90, 52, 5, 5, '#FACC15'); r(ctx, 92, 53, 1, 2, '#92400E');
      // Cute Shiba Inu head, cream cheeks, pointy triangular ears
      r(ctx, 78, 32, 26, 20, '#D97706');
      r(ctx, 84, 42, 20, 10, '#FEF3C7'); // white cheeks & snout
      // Pointy ears with cream inside
      ctx.fillStyle = '#D97706';
      ctx.beginPath(); ctx.moveTo(78, 34); ctx.lineTo(79, 22); ctx.lineTo(88, 32); ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath(); ctx.moveTo(80, 32); ctx.lineTo(80, 26); ctx.lineTo(85, 32); ctx.fill();
      ctx.fillStyle = '#D97706';
      ctx.beginPath(); ctx.moveTo(94, 32); ctx.lineTo(103, 22); ctx.lineTo(104, 34); ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath(); ctx.moveTo(96, 32); ctx.lineTo(101, 26); ctx.lineTo(102, 32); ctx.fill();
      // Cute eyebrows, sparkling eyes, dark nose, happy pink tongue
      r(ctx, 86, 35, 3, 2, '#FEF3C7'); r(ctx, 96, 35, 3, 2, '#FEF3C7');
      r(ctx, 86, 38, 4, 4, '#09090B'); r(ctx, 87, 39, 1, 1, '#FFFFFF');
      r(ctx, 96, 38, 4, 4, '#09090B'); r(ctx, 97, 39, 1, 1, '#FFFFFF');
      r(ctx, 98, 43, 12, 7, '#FEF3C7'); // snout
      r(ctx, 106, 43, 4, 3, '#09090B'); // button nose
      r(ctx, 102, 49, 5, 4, '#F472B6'); // happy pink tongue
      break;
    }
    case 'cat_rooftop': {
      ditherSky(ctx, '#1E1B4B', '#4C1D95', '#EC4899', 64);
      r(ctx, 118, 12, 18, 18, '#FEF08A');
      r(ctx, 120, 14, 4, 4, '#FDE047');
      r(ctx, 20, 12, 2, 2, '#FFFFFF'); r(ctx, 56, 22, 1, 1, '#FEF08A'); r(ctx, 90, 14, 2, 2, '#FFFFFF');
      // Sunset tiled rooftop
      r(ctx, 0, 66, W, 34, '#334155');
      r(ctx, 0, 66, W, 3, '#64748B');
      for (let rx = 0; rx < W; rx += 16) r(ctx, rx, 76, 14, 2, '#1E293B');
      // Ground shadow
      r(ctx, 50, 81, 56, 4, '#0F172A');
      // Graceful curved cat tail sweeping up on the left
      r(ctx, 48, 56, 5, 18, '#0F172A');
      r(ctx, 44, 44, 5, 14, '#0F172A');
      r(ctx, 46, 38, 6, 6, '#1E293B');
      // 4 visible paws/legs
      r(ctx, 54, 72, 6, 10, '#1E293B'); r(ctx, 54, 80, 8, 3, '#09090B'); // back far
      r(ctx, 61, 72, 6, 11, '#09090B'); r(ctx, 61, 81, 8, 3, '#1E293B'); // back near
      r(ctx, 82, 72, 6, 10, '#1E293B'); r(ctx, 82, 80, 8, 3, '#09090B'); // front far
      r(ctx, 89, 72, 6, 11, '#09090B'); r(ctx, 89, 81, 8, 3, '#1E293B'); // front near
      // Sleek house cat body with rim moonlight highlight
      r(ctx, 53, 56, 42, 18, '#09090B');
      r(ctx, 55, 55, 38, 2, '#334155');
      // Cute red collar with golden bell
      r(ctx, 79, 53, 17, 3, '#EF4444');
      r(ctx, 88, 56, 4, 4, '#FACC15');
      // Cat head, pointy ears with pink inner ears
      r(ctx, 77, 36, 22, 18, '#09090B');
      ctx.fillStyle = '#09090B';
      ctx.beginPath(); ctx.moveTo(77, 38); ctx.lineTo(78, 26); ctx.lineTo(86, 36); ctx.fill();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath(); ctx.moveTo(79, 36); ctx.lineTo(80, 30); ctx.lineTo(84, 36); ctx.fill();
      ctx.fillStyle = '#09090B';
      ctx.beginPath(); ctx.moveTo(90, 36); ctx.lineTo(98, 26); ctx.lineTo(99, 38); ctx.fill();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath(); ctx.moveTo(92, 36); ctx.lineTo(96, 30); ctx.lineTo(97, 36); ctx.fill();
      // Glowing amber eyes, pink nose & tiny white whiskers
      r(ctx, 82, 41, 4, 4, '#FACC15'); r(ctx, 83, 42, 2, 3, '#09090B');
      r(ctx, 91, 41, 4, 4, '#FACC15'); r(ctx, 92, 42, 2, 3, '#09090B');
      r(ctx, 88, 46, 3, 2, '#F472B6');
      r(ctx, 72, 45, 7, 1, '#CBD5E1'); r(ctx, 73, 48, 6, 1, '#CBD5E1');
      r(ctx, 97, 45, 7, 1, '#CBD5E1'); r(ctx, 97, 48, 6, 1, '#CBD5E1');
      break;
    }
    case 'bird_sky': {
      ditherSky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 86);
      drawCloud(ctx, 14, 18, 30);
      drawCloud(ctx, 108, 48, 28);
      drawCloud(ctx, 36, 72, 22);
      // Swept fanned tail feathers
      ctx.fillStyle = '#0369A1';
      ctx.beginPath(); ctx.moveTo(56, 48); ctx.lineTo(30, 42); ctx.lineTo(28, 48); ctx.lineTo(34, 54); ctx.lineTo(56, 52); ctx.fill();
      r(ctx, 32, 44, 16, 2, '#7DD3FC');
      // Outstretched far wing behind body
      ctx.fillStyle = '#0369A1';
      ctx.beginPath(); ctx.moveTo(64, 46); ctx.lineTo(54, 24); ctx.lineTo(74, 28); ctx.lineTo(82, 46); ctx.fill();
      // Streamlined bird body with soft cream belly
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.ellipse(76, 50, 22, 10, -0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.ellipse(78, 54, 16, 5, -0.08, 0, Math.PI * 2); ctx.fill();
      // Tucked orange feet underneath body
      r(ctx, 64, 57, 6, 3, '#F59E0B'); r(ctx, 60, 58, 5, 2, '#EA580C');
      // Layered soaring near wing with white/cyan feather tips
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath(); ctx.moveTo(68, 49); ctx.lineTo(52, 28); ctx.lineTo(66, 26); ctx.lineTo(78, 34); ctx.lineTo(82, 48); ctx.fill();
      for (let f = 0; f < 4; f++) {
        r(ctx, 52 + f * 6, 26 + f * 2, 5, 10, f % 2 === 0 ? '#FFFFFF' : '#38BDF8');
      }
      // Head, crisp yellow beak & bright eye
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.arc(98, 44, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.moveTo(106, 42); ctx.lineTo(120, 45); ctx.lineTo(106, 48); ctx.fill();
      r(ctx, 100, 41, 3, 3, '#FFFFFF'); r(ctx, 101, 42, 2, 2, '#09090B');
      break;
    }
    case 'horse_ranch': {
      ditherSky(ctx, '#38BDF8', '#7DD3FC', '#E0F2FE', 58);
      drawCloud(ctx, 16, 12, 24);
      r(ctx, 0, 58, W, 42, '#22C55E');
      r(ctx, 0, 58, W, 3, '#4ADE80');
      for (let x = 0; x < W; x += 26) r(ctx, x, 50, 4, 18, '#78350F');
      r(ctx, 0, 54, W, 3, '#B45309');
      // Ground shadow
      r(ctx, 42, 87, 74, 4, 'rgba(20,83,45,0.4)');
      // Flowing dark tail
      r(ctx, 38, 52, 7, 18, '#1C1917');
      r(ctx, 36, 62, 6, 14, '#292524');
      // 4 slender muscular legs with dark hooves
      r(ctx, 46, 66, 6, 19, '#5C2B10'); r(ctx, 45, 84, 8, 4, '#18181B'); // back far
      r(ctx, 55, 66, 6, 20, '#78350F'); r(ctx, 54, 85, 8, 4, '#18181B'); // back near
      r(ctx, 84, 66, 6, 19, '#5C2B10'); r(ctx, 83, 84, 8, 4, '#18181B'); // front far
      r(ctx, 93, 66, 6, 20, '#78350F'); r(ctx, 92, 85, 8, 4, '#18181B'); // front near
      // Chestnut horse torso + red saddle blanket
      r(ctx, 44, 48, 54, 22, '#78350F');
      r(ctx, 46, 46, 50, 4, '#92400E');
      r(ctx, 60, 47, 22, 11, '#DC2626'); // saddle blanket
      r(ctx, 60, 56, 22, 2, '#FACC15'); // gold trim
      r(ctx, 64, 48, 14, 7, '#451A03'); // leather saddle
      // Arched neck & dark flowing mane
      ctx.fillStyle = '#78350F';
      ctx.beginPath(); ctx.moveTo(86, 54); ctx.lineTo(94, 28); ctx.lineTo(106, 30); ctx.lineTo(98, 58); ctx.fill();
      r(ctx, 86, 28, 7, 22, '#1C1917'); // mane strands
      r(ctx, 88, 26, 8, 6, '#1C1917'); // forelock
      // Sculpted horse head, ears, muzzle, eye & white blaze
      r(ctx, 94, 26, 22, 12, '#78350F');
      r(ctx, 110, 31, 12, 9, '#92400E'); // muzzle
      r(ctx, 118, 34, 3, 3, '#1C1917'); // nostril
      r(ctx, 95, 19, 4, 8, '#78350F'); r(ctx, 100, 20, 4, 7, '#5C2B10'); // ears
      r(ctx, 104, 29, 3, 3, '#09090B'); r(ctx, 105, 30, 1, 1, '#FFFFFF'); // eye
      r(ctx, 112, 28, 2, 10, '#FFFFFF'); // white blaze stripe
      break;
    }
    case 'bear_forest': {
      ditherSky(ctx, '#065F46', '#047857', '#10B981', 54);
      r(ctx, 0, 54, W, 46, '#14532D');
      r(ctx, 0, 54, W, 3, '#16A34A');
      connectedTree(ctx, 20, 74, '#16A34A', '#052E16', '#4ADE80', 40);
      connectedTree(ctx, 140, 72, '#16A34A', '#052E16', '#4ADE80', 38);
      // Ground shadow
      r(ctx, 38, 86, 78, 5, 'rgba(5,46,22,0.5)');
      // 4 thick sturdy bear legs with sharp ivory claws
      r(ctx, 44, 68, 10, 17, '#291002'); r(ctx, 44, 83, 12, 4, '#291002');
      r(ctx, 52, 85, 2, 2, '#E2E8F0'); r(ctx, 55, 85, 2, 2, '#E2E8F0');
      r(ctx, 56, 68, 11, 19, '#451A03'); r(ctx, 56, 84, 13, 4, '#451A03');
      r(ctx, 64, 86, 2, 2, '#E2E8F0'); r(ctx, 67, 86, 2, 2, '#E2E8F0');
      r(ctx, 82, 68, 10, 17, '#291002'); r(ctx, 82, 83, 12, 4, '#291002');
      r(ctx, 90, 85, 2, 2, '#E2E8F0'); r(ctx, 93, 85, 2, 2, '#E2E8F0');
      r(ctx, 94, 68, 11, 19, '#451A03'); r(ctx, 94, 84, 13, 4, '#451A03');
      r(ctx, 102, 86, 2, 2, '#E2E8F0'); r(ctx, 105, 86, 2, 2, '#E2E8F0');
      // Small rounded stub tail
      r(ctx, 39, 58, 6, 6, '#451A03');
      // Massive broad brown bear body with warm shaded shoulder hump
      r(ctx, 43, 48, 60, 26, '#451A03');
      r(ctx, 45, 45, 56, 5, '#78350F'); // upper fur highlight
      r(ctx, 74, 41, 26, 8, '#78350F'); // shoulder hump
      // Rounded bear head & ears
      r(ctx, 88, 34, 24, 22, '#451A03');
      r(ctx, 88, 28, 7, 7, '#451A03'); r(ctx, 90, 30, 3, 3, '#D97706');
      r(ctx, 104, 28, 7, 7, '#451A03'); r(ctx, 106, 30, 3, 3, '#D97706');
      // Pale brown muzzle, big dark nose & glint eyes
      r(ctx, 102, 44, 14, 9, '#D97706');
      r(ctx, 112, 44, 5, 4, '#09090B');
      r(ctx, 104, 49, 8, 1, '#451A03'); // mouth
      r(ctx, 96, 40, 3, 3, '#09090B'); r(ctx, 97, 41, 1, 1, '#FFFFFF');
      r(ctx, 106, 40, 3, 3, '#09090B'); r(ctx, 107, 41, 1, 1, '#FFFFFF');
      break;
    }

    default: {
      if (!drawExtraFlashcardScene(ctx, scene)) {
        ditherSky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 66);
        r(ctx, 0, 66, W, 34, '#22C55E');
        drawCloud(ctx, 28, 20, 34);
      }
      break;
    }
  }
}
