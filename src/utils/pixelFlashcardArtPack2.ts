// Pack 2: 75 richly detailed, neat 160x100 procedural pixel scenes (5 new items × 15 categories)
import { drawPack3FlashcardScene } from './pixelFlashcardArtPack3';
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
    ctx.lineWidth = 1;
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
  r(ctx, x + 2, y + 5, w - 4, 2, '#CBD5E1');
}

function wheel(ctx: CanvasRenderingContext2D, cx: number, cy: number, rad = 9) {
  circle(ctx, cx, cy, rad, '#09090B');
  circle(ctx, cx, cy, rad - 3, '#94A3B8');
  circle(ctx, cx, cy, Math.max(2, rad - 5), '#E2E8F0');
  r(ctx, cx - 1, cy - 1, 2, 2, '#334155');
}

function connectedTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  leaf = '#16A34A',
  dark = '#14532D',
  hi = '#86EFAC',
  h = 26,
  trunkCol = '#78350F'
) {
  const canopyBottom = baseY - Math.round(h * 0.35);
  const canopyTop = baseY - h;
  const trunkTop = canopyTop + Math.round(h * 0.36);
  const tw = Math.max(4, Math.round(h * 0.16));
  r(ctx, x - tw / 2, trunkTop, tw, baseY - trunkTop, trunkCol);
  r(ctx, x - tw / 2, trunkTop, 1, baseY - trunkTop, '#451A03');
  const cw = Math.max(14, Math.round(h * 0.72));
  const ch = Math.max(10, canopyBottom - canopyTop + 4);
  r(ctx, x - cw / 2, canopyBottom - Math.round(ch * 0.55), cw, Math.round(ch * 0.65), dark);
  r(ctx, x - cw / 2 - 2, canopyTop + 3, cw + 4, Math.round(ch * 0.68), leaf);
  r(ctx, x - cw / 2 + 3, canopyTop, cw - 6, Math.round(ch * 0.45), leaf);
  r(ctx, x - Math.round(cw * 0.28), canopyTop + 2, Math.max(4, Math.round(cw * 0.3)), 3, hi);
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, col: string, size = 7) {
  ctx.save();
  ctx.fillStyle = col;
  ctx.font = `900 ${size}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawPack2FlashcardScene(ctx: CanvasRenderingContext2D, scene: string): boolean {
  switch (scene) {
    // ── 1. AUTOMOTIVE (5) ──
    case 'ambulance': {
      sky(ctx, '#0EA5E9', '#7DD3FC', '#E0F2FE', 62);
      cloud(ctx, 18, 16, 26); cloud(ctx, 114, 14, 28);
      // City silhouette
      r(ctx, 0, 34, 28, 30, '#94A3B8'); r(ctx, 128, 28, 32, 36, '#64748B');
      r(ctx, 6, 40, 5, 5, '#E0F2FE'); r(ctx, 16, 40, 5, 5, '#E0F2FE'); r(ctx, 134, 34, 6, 6, '#FEF08A');
      // Road
      r(ctx, 0, 62, W, 38, '#334155'); r(ctx, 0, 62, W, 3, '#94A3B8');
      for (let i = 0; i < 6; i++) r(ctx, i * 30 + 6, 82, 16, 3, '#F8FAFC');
      // Ground shadow
      r(ctx, 20, 74, 120, 6, 'rgba(9,9,11,0.38)');
      // Ambulance body
      r(ctx, 24, 34, 78, 36, '#F8FAFC'); r(ctx, 24, 34, 78, 4, '#FFFFFF');
      r(ctx, 24, 54, 78, 6, '#DC2626');
      // Red cross badge
      r(ctx, 56, 40, 6, 12, '#DC2626'); r(ctx, 53, 43, 12, 6, '#DC2626');
      // Cab
      poly(ctx, [[102, 38], [122, 38], [134, 52], [134, 70], [102, 70]], '#FFFFFF');
      r(ctx, 102, 54, 32, 6, '#DC2626');
      poly(ctx, [[106, 41], [120, 41], [128, 51], [106, 51]], '#38BDF8');
      r(ctx, 109, 43, 4, 7, '#BAE6FD');
      // Sirens
      r(ctx, 92, 29, 12, 5, '#EF4444'); r(ctx, 95, 29, 4, 5, '#FCA5A5');
      circle(ctx, 98, 28, 7, 'rgba(239,68,68,0.28)');
      // Headlight & bumper
      r(ctx, 130, 58, 5, 5, '#FEF08A'); r(ctx, 20, 66, 118, 5, '#475569');
      wheel(ctx, 44, 70, 9); wheel(ctx, 114, 70, 9);
      return true;
    }
    case 'fire_engine': {
      sky(ctx, '#1E3A8A', '#3B82F6', '#93C5FD', 62);
      cloud(ctx, 24, 15, 26); cloud(ctx, 112, 20, 22);
      r(ctx, 0, 62, W, 38, '#334155'); r(ctx, 0, 62, W, 3, '#CBD5E1');
      for (let i = 0; i < 6; i++) r(ctx, i * 30 + 2, 82, 16, 3, '#FDE047');
      r(ctx, 16, 74, 126, 6, 'rgba(9,9,11,0.4)');
      // Fire truck chassis
      r(ctx, 20, 40, 82, 30, '#DC2626'); r(ctx, 20, 40, 82, 4, '#F87171');
      // Side compartments
      r(ctx, 26, 48, 28, 16, '#CBD5E1'); r(ctx, 28, 52, 24, 2, '#64748B'); r(ctx, 28, 56, 24, 2, '#64748B');
      r(ctx, 60, 48, 34, 16, '#991B1B'); r(ctx, 64, 52, 26, 2, '#FACC15');
      // Diagonal silver ladder on top
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(22, 34); ctx.lineTo(106, 24); ctx.stroke();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const lx = 28 + i * 12; const ly = 33 - i * 1.4;
        r(ctx, lx, ly - 3, 2, 6, '#F8FAFC');
      }
      // Cab
      r(ctx, 102, 36, 32, 34, '#B91C1C'); r(ctx, 102, 36, 32, 4, '#EF4444');
      r(ctx, 108, 41, 22, 13, '#38BDF8'); r(ctx, 111, 42, 4, 10, '#BAE6FD');
      r(ctx, 102, 57, 32, 4, '#FFFFFF');
      r(ctx, 110, 31, 10, 5, '#EF4444'); circle(ctx, 115, 30, 8, 'rgba(250,204,21,0.28)');
      r(ctx, 130, 60, 5, 5, '#FEF08A'); r(ctx, 18, 66, 120, 4, '#18181B');
      wheel(ctx, 38, 70, 9); wheel(ctx, 60, 70, 9); wheel(ctx, 116, 70, 9);
      return true;
    }
    case 'shinkansen_train': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 56);
      cloud(ctx, 18, 12, 30); cloud(ctx, 106, 18, 28);
      // Distant Mt. Fuji behind Shinkansen!
      poly(ctx, [[82, 56], [116, 20], [150, 56]], '#475569');
      poly(ctx, [[105, 31], [116, 20], [127, 31], [122, 34], [116, 30], [110, 34]], '#F8FAFC');
      // Viaduct concrete bridge
      r(ctx, 0, 56, W, 14, '#CBD5E1'); r(ctx, 0, 66, W, 34, '#64748B');
      for (let i = 0; i < 4; i++) r(ctx, 12 + i * 40, 70, 24, 30, '#475569');
      r(ctx, 0, 54, W, 3, '#334155');
      // Electric catenary poles
      for (let i = 0; i < 4; i++) {
        r(ctx, 18 + i * 44, 10, 2, 46, '#475569');
        r(ctx, 14 + i * 44, 12, 10, 2, '#334155');
      }
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(W, 14); ctx.stroke();
      // Sleek white-and-blue Shinkansen N700 bullet train
      poly(ctx, [[0, 34], [108, 34], [148, 48], [146, 54], [0, 54]], '#F8FAFC');
      r(ctx, 0, 34, 108, 3, '#FFFFFF');
      r(ctx, 0, 44, 126, 4, '#0284C7'); r(ctx, 0, 49, 134, 2, '#1D4ED8');
      // Sleek cockpit glass
      poly(ctx, [[106, 36], [124, 41], [120, 43], [104, 41]], '#0F172A');
      // Passenger windows
      for (let i = 0; i < 6; i++) r(ctx, 8 + i * 16, 38, 11, 5, '#1E293B');
      // Speed streaks
      r(ctx, 2, 60, 28, 1, '#FFFFFF'); r(ctx, 42, 62, 34, 1, '#E0F2FE');
      return true;
    }
    case 'subway_metro': {
      r(ctx, 0, 0, W, 22, '#334155'); r(ctx, 0, 22, W, 42, '#475569');
      // Subway ceiling lights
      for (let i = 0; i < 4; i++) {
        r(ctx, 14 + i * 38, 6, 24, 4, '#FEF08A');
        r(ctx, 16 + i * 38, 10, 20, 2, 'rgba(254,240,138,0.35)');
      }
      // Yellow safety line platform
      r(ctx, 0, 64, W, 36, '#CBD5E1');
      r(ctx, 0, 66, W, 4, '#FACC15');
      for (let i = 0; i < 8; i++) r(ctx, i * 20, 72, 1, 28, '#94A3B8');
      // Tunnel track gap
      r(ctx, 0, 56, W, 10, '#0F172A');
      // Subway station sign
      r(ctx, 14, 24, 46, 12, '#0284C7'); r(ctx, 16, 26, 42, 8, '#FFFFFF');
      label(ctx, 'METRO', 37, 30, '#0F172A', 6);
      // Silver & emerald metro train pulled up inside station
      r(ctx, 68, 22, 92, 38, '#E2E8F0'); r(ctx, 68, 22, 92, 4, '#FFFFFF');
      r(ctx, 68, 42, 92, 5, '#10B981'); r(ctx, 68, 48, 92, 2, '#047857');
      // Train doors & windows
      r(ctx, 80, 29, 18, 26, '#CBD5E1'); r(ctx, 82, 32, 6, 10, '#38BDF8'); r(ctx, 90, 32, 6, 10, '#38BDF8');
      r(ctx, 114, 29, 18, 26, '#CBD5E1'); r(ctx, 116, 32, 6, 10, '#38BDF8'); r(ctx, 124, 32, 6, 10, '#38BDF8');
      r(ctx, 142, 31, 14, 10, '#38BDF8');
      // Waiting commuter pixel silhouette
      circle(ctx, 36, 56, 4, '#FDE68A'); r(ctx, 32, 60, 8, 12, '#1E293B'); r(ctx, 33, 72, 3, 8, '#334155'); r(ctx, 37, 72, 3, 8, '#334155');
      return true;
    }
    case 'ferry_boat': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 54);
      cloud(ctx, 20, 14, 28); cloud(ctx, 116, 12, 24);
      // Distant island
      poly(ctx, [[122, 54], [140, 42], [160, 54]], '#15803D');
      // Ocean layers
      r(ctx, 0, 54, W, 46, '#0369A1'); r(ctx, 0, 62, W, 38, '#0284C7');
      for (let i = 0; i < 6; i++) r(ctx, 6 + i * 28, 70 + (i % 2) * 8, 18, 2, '#BAE6FD');
      // Large white-and-red passenger ferry
      poly(ctx, [[22, 54], [134, 54], [124, 68], [32, 68]], '#F8FAFC');
      r(ctx, 26, 56, 104, 4, '#0284C7'); r(ctx, 30, 63, 96, 5, '#DC2626');
      // Upper decks
      r(ctx, 36, 40, 74, 14, '#FFFFFF'); r(ctx, 46, 29, 50, 11, '#F1F5F9');
      for (let i = 0; i < 7; i++) r(ctx, 40 + i * 10, 44, 6, 5, '#0EA5E9');
      for (let i = 0; i < 4; i++) r(ctx, 50 + i * 11, 32, 7, 5, '#38BDF8');
      // Funnel chimney
      r(ctx, 62, 16, 14, 13, '#DC2626'); r(ctx, 62, 20, 14, 3, '#FFFFFF');
      cloud(ctx, 46, 8, 18, '#E2E8F0');
      // Water wake foam
      r(ctx, 14, 66, 128, 3, '#FFFFFF');
      return true;
    }

    // ── 2. PUBLIC PLACES (5) ──
    case 'convenience_store': {
      sky(ctx, '#0284C7', '#60A5FA', '#DBEAFE', 62);
      cloud(ctx, 14, 12, 24); cloud(ctx, 122, 14, 22);
      r(ctx, 0, 62, W, 38, '#CBD5E1'); r(ctx, 0, 82, W, 18, '#64748B');
      // Konbini building
      r(ctx, 20, 26, 120, 46, '#F8FAFC'); r(ctx, 18, 22, 124, 12, '#FFFFFF');
      // Classic tricolor stripes (green, orange, red)
      r(ctx, 18, 22, 124, 4, '#16A34A');
      r(ctx, 18, 26, 124, 4, '#F97316');
      r(ctx, 18, 30, 124, 4, '#DC2626');
      // Signboard
      r(ctx, 50, 10, 60, 14, '#FFFFFF'); r(ctx, 50, 10, 60, 3, '#16A34A');
      label(ctx, '24H SHOP', 80, 18, '#0F172A', 6);
      // Bright glass storefronts
      r(ctx, 26, 40, 40, 26, '#BAE6FD'); r(ctx, 28, 42, 36, 22, '#FEF9C3');
      r(ctx, 32, 46, 28, 4, '#EF4444'); r(ctx, 32, 54, 28, 4, '#22C55E');
      r(ctx, 72, 40, 24, 32, '#38BDF8'); r(ctx, 83, 40, 2, 32, '#F8FAFC');
      r(ctx, 102, 40, 32, 26, '#BAE6FD'); r(ctx, 104, 42, 28, 22, '#FEF9C3');
      r(ctx, 106, 52, 24, 6, '#3B82F6');
      // Trash bins outside
      r(ctx, 142, 56, 8, 14, '#16A34A'); r(ctx, 151, 56, 7, 14, '#0284C7');
      // Parking lines
      r(ctx, 38, 86, 3, 14, '#FFFFFF'); r(ctx, 118, 86, 3, 14, '#FFFFFF');
      return true;
    }
    case 'supermarket_bldg': {
      sky(ctx, '#0EA5E9', '#7DD3FC', '#E0F2FE', 62);
      cloud(ctx, 112, 12, 28);
      r(ctx, 0, 62, W, 38, '#94A3B8'); r(ctx, 0, 74, W, 26, '#475569');
      // Big market facade
      r(ctx, 12, 24, 136, 46, '#FEF3C7'); r(ctx, 12, 24, 136, 8, '#16A34A');
      r(ctx, 32, 12, 96, 14, '#DC2626'); r(ctx, 34, 14, 92, 10, '#FACC15');
      label(ctx, 'SUPER MARKET', 80, 19, '#991B1B', 6);
      // Entrance awning & doors
      r(ctx, 56, 36, 48, 8, '#15803D');
      for (let i = 0; i < 6; i++) r(ctx, 56 + i * 8, 36, 4, 8, '#FFFFFF');
      r(ctx, 62, 44, 36, 26, '#38BDF8'); r(ctx, 79, 44, 2, 26, '#0F172A');
      // Produce display crates outside
      r(ctx, 18, 56, 32, 12, '#78350F');
      circle(ctx, 24, 54, 4, '#EF4444'); circle(ctx, 32, 54, 4, '#FACC15'); circle(ctx, 40, 54, 4, '#22C55E');
      // Shopping cart pixel art on right
      r(ctx, 112, 56, 20, 10, '#CBD5E1'); r(ctx, 114, 58, 16, 6, '#94A3B8');
      r(ctx, 110, 52, 4, 6, '#EF4444'); wheel(ctx, 116, 68, 2); wheel(ctx, 128, 68, 2);
      return true;
    }
    case 'stadium_arena': {
      sky(ctx, '#1E1B4B', '#312E81', '#4F46E5', 52);
      // Bright stadium floodlights
      r(ctx, 12, 8, 4, 42, '#CBD5E1'); r(ctx, 6, 4, 16, 8, '#FEF08A');
      r(ctx, 144, 8, 4, 42, '#CBD5E1'); r(ctx, 138, 4, 16, 8, '#FEF08A');
      circle(ctx, 14, 8, 16, 'rgba(254,240,138,0.22)');
      circle(ctx, 146, 8, 16, 'rgba(254,240,138,0.22)');
      // Tiered crowd stands
      r(ctx, 0, 38, W, 24, '#334155');
      for (let y = 40; y < 60; y += 5) {
        for (let x = 4; x < 156; x += 6) {
          const cols = ['#EF4444', '#FACC15', '#38BDF8', '#FFFFFF', '#F472B6'];
          r(ctx, x, y, 4, 3, cols[(x + y) % cols.length]);
        }
      }
      // Lush striped pitch field
      r(ctx, 0, 62, W, 38, '#16A34A');
      for (let i = 0; i < 8; i += 2) r(ctx, i * 20, 62, 20, 38, '#15803D');
      // Crisp white pitch markings
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5;
      ctx.strokeRect(18, 68, 124, 26);
      ctx.beginPath(); ctx.moveTo(80, 68); ctx.lineTo(80, 94); ctx.stroke();
      ctx.beginPath(); ctx.arc(80, 81, 8, 0, Math.PI * 2); ctx.stroke();
      return true;
    }
    case 'aquarium_tank': {
      r(ctx, 0, 0, W, H, '#0C4A6E');
      r(ctx, 0, 0, W, 20, '#075985');
      // Glowing deep-blue giant viewing glass
      r(ctx, 10, 12, 140, 74, '#0284C7'); r(ctx, 14, 16, 132, 66, '#0EA5E9');
      // Sun rays descending
      poly(ctx, [[30, 16], [56, 16], [84, 82], [46, 82]], 'rgba(186,230,253,0.22)');
      poly(ctx, [[88, 16], [116, 16], [134, 82], [104, 82]], 'rgba(186,230,253,0.18)');
      // Sand floor & vibrant coral
      r(ctx, 14, 72, 132, 10, '#FDE68A');
      r(ctx, 22, 62, 6, 12, '#EC4899'); r(ctx, 18, 58, 6, 6, '#F472B6');
      r(ctx, 120, 60, 6, 14, '#10B981'); r(ctx, 128, 64, 5, 10, '#34D399');
      // Graceful manta ray / shark silhouette
      poly(ctx, [[54, 34], [86, 28], [104, 36], [76, 40]], '#1E3A8A');
      poly(ctx, [[54, 34], [40, 29], [46, 36], [40, 41]], '#1E3A8A');
      // Tropical colorful fish school
      r(ctx, 40, 52, 8, 5, '#FACC15'); r(ctx, 36, 53, 4, 3, '#F97316');
      r(ctx, 102, 46, 8, 5, '#FB923C'); r(ctx, 110, 47, 4, 3, '#FFFFFF');
      r(ctx, 76, 60, 6, 4, '#F472B6');
      // Bubbles
      circle(ctx, 32, 42, 2, '#E0F2FE'); circle(ctx, 35, 30, 1.5, '#FFFFFF');
      // Dark visitor floor & silhouettes
      r(ctx, 0, 86, W, 14, '#09090B');
      circle(ctx, 64, 79, 4, '#09090B'); r(ctx, 60, 83, 8, 12, '#09090B');
      circle(ctx, 76, 82, 3, '#09090B'); r(ctx, 73, 85, 6, 10, '#09090B');
      return true;
    }
    case 'hot_spring_onsen': {
      sky(ctx, '#1E1B4B', '#3B82F6', '#93C5FD', 42);
      circle(ctx, 134, 18, 8, '#FEF9C3');
      // Wooden traditional inn eaves
      r(ctx, 0, 32, 160, 14, '#451A03'); r(ctx, 0, 42, 160, 6, '#78350F');
      // Onsen noren curtain
      r(ctx, 18, 44, 24, 18, '#B91C1C'); label(ctx, '湯', 30, 53, '#FFFFFF', 10);
      // Bamboo fence & mossy rocks
      r(ctx, 48, 36, 112, 24, '#A16207');
      for (let i = 0; i < 14; i++) r(ctx, 50 + i * 8, 36, 2, 24, '#713F12');
      // Steaming turquoise thermal bath
      r(ctx, 0, 60, W, 40, '#38BDF8'); r(ctx, 0, 68, W, 32, '#0284C7');
      // Stone border
      circle(ctx, 16, 62, 12, '#64748B'); circle(ctx, 36, 64, 9, '#94A3B8');
      circle(ctx, 128, 63, 11, '#64748B'); circle(ctx, 148, 61, 13, '#475569');
      // Bamboo water spout pouring
      r(ctx, 112, 48, 28, 4, '#65A30D'); r(ctx, 110, 52, 4, 14, '#BAE6FD');
      // Gentle rising steam puffs
      cloud(ctx, 44, 52, 22, 'rgba(255,255,255,0.6)');
      cloud(ctx, 78, 46, 28, 'rgba(255,255,255,0.52)');
      // Floating wooden bucket
      r(ctx, 54, 72, 16, 10, '#F59E0B'); r(ctx, 54, 74, 16, 2, '#92400E');
      return true;
    }

    // ── 3. HOME ITEMS (5) ──
    case 'sofa_living': {
      r(ctx, 0, 0, W, 68, '#FEF3C7'); r(ctx, 0, 68, W, 32, '#D97706');
      // Hardwood planks
      for (let y = 74; y < 100; y += 8) r(ctx, 0, y, W, 1, '#B45309');
      // Window with daylight on wall
      r(ctx, 106, 10, 40, 32, '#78350F'); r(ctx, 110, 14, 32, 24, '#38BDF8');
      r(ctx, 125, 14, 2, 24, '#78350F'); r(ctx, 110, 25, 32, 2, '#78350F');
      // Framed painting above sofa
      r(ctx, 38, 12, 44, 24, '#451A03'); r(ctx, 42, 16, 36, 16, '#0EA5E9');
      poly(ctx, [[42, 32], [58, 20], [74, 32]], '#15803D');
      // Plush emerald 3-seat sofa
      r(ctx, 20, 46, 98, 28, '#059669'); r(ctx, 20, 42, 98, 10, '#10B981');
      r(ctx, 14, 52, 12, 24, '#047857'); r(ctx, 112, 52, 12, 24, '#047857');
      r(ctx, 26, 62, 86, 12, '#34D399'); r(ctx, 54, 62, 2, 12, '#047857'); r(ctx, 84, 62, 2, 12, '#047857');
      // Cozy cushions
      r(ctx, 28, 52, 14, 12, '#FACC15'); r(ctx, 96, 52, 14, 12, '#F43F5E');
      // Sofa legs
      r(ctx, 20, 76, 6, 5, '#451A03'); r(ctx, 112, 76, 6, 5, '#451A03');
      // Cozy woven rug
      r(ctx, 34, 84, 72, 12, '#FDE68A'); r(ctx, 38, 86, 64, 8, '#DC2626');
      return true;
    }
    case 'fridge_kitchen': {
      r(ctx, 0, 0, W, 72, '#E0F2FE'); r(ctx, 0, 72, W, 28, '#FDE68A');
      for (let x = 0; x < W; x += 16) r(ctx, x, 72, 1, 28, '#EAB308');
      // Tiled kitchen wall
      for (let x = 0; x < W; x += 16) r(ctx, x, 46, 1, 26, '#BAE6FD');
      r(ctx, 0, 46, W, 2, '#94A3B8');
      // Kitchen counter beside fridge
      r(ctx, 96, 48, 64, 28, '#CBD5E1'); r(ctx, 96, 48, 64, 4, '#64748B');
      r(ctx, 108, 38, 12, 10, '#EF4444'); // kettle
      // Double-door silver refrigerator
      r(ctx, 36, 10, 52, 68, '#F8FAFC'); r(ctx, 36, 10, 52, 4, '#FFFFFF');
      r(ctx, 38, 12, 48, 64, '#E2E8F0');
      // Door seam & chrome handles
      r(ctx, 38, 40, 48, 2, '#64748B');
      r(ctx, 76, 20, 4, 16, '#475569'); r(ctx, 76, 46, 4, 20, '#475569');
      // Cute fridge magnets & sticky note
      r(ctx, 44, 18, 12, 10, '#FEF08A'); r(ctx, 49, 16, 3, 3, '#EF4444');
      r(ctx, 60, 22, 6, 6, '#38BDF8');
      r(ctx, 42, 78, 8, 4, '#1E293B'); r(ctx, 74, 78, 8, 4, '#1E293B');
      return true;
    }
    case 'washing_machine': {
      r(ctx, 0, 0, W, 72, '#F1F5F9'); r(ctx, 0, 72, W, 28, '#CBD5E1');
      for (let x = 0; x < W; x += 20) r(ctx, x, 72, 1, 28, '#94A3B8');
      // Laundry basket with folded clothes
      r(ctx, 106, 54, 34, 22, '#F59E0B'); r(ctx, 108, 50, 14, 6, '#38BDF8'); r(ctx, 122, 48, 14, 8, '#F472B6');
      // Front-loading washer machine
      r(ctx, 44, 18, 52, 58, '#FFFFFF'); r(ctx, 44, 18, 52, 4, '#E2E8F0');
      r(ctx, 44, 18, 52, 12, '#CBD5E1');
      // Control dial & LED panel
      circle(ctx, 56, 24, 4, '#334155');
      r(ctx, 66, 21, 14, 6, '#0F172A'); r(ctx, 68, 23, 8, 2, '#22D3EE');
      r(ctx, 84, 22, 6, 4, '#4ADE80');
      // Round glass drum with swirling blue water & clothes!
      circle(ctx, 70, 52, 18, '#64748B'); circle(ctx, 70, 52, 14, '#0284C7');
      circle(ctx, 70, 56, 12, '#38BDF8');
      r(ctx, 60, 48, 10, 8, '#FFFFFF'); r(ctx, 72, 52, 9, 8, '#F472B6');
      circle(ctx, 63, 45, 3, '#E0F2FE'); circle(ctx, 75, 44, 2, '#FFFFFF');
      return true;
    }
    case 'fan_cooling': {
      r(ctx, 0, 0, W, 72, '#FEF9C3'); r(ctx, 0, 72, W, 28, '#D97706');
      // Tatami window summer scene
      r(ctx, 12, 10, 48, 36, '#78350F'); r(ctx, 16, 14, 40, 28, '#38BDF8');
      cloud(ctx, 20, 20, 16); r(ctx, 16, 36, 40, 6, '#22C55E');
      // Classic electric stand fan
      r(ctx, 66, 80, 28, 8, '#0284C7'); r(ctx, 74, 78, 12, 4, '#38BDF8');
      r(ctx, 77, 46, 6, 34, '#E2E8F0');
      // Speed buttons
      r(ctx, 71, 82, 3, 3, '#EF4444'); r(ctx, 77, 82, 3, 3, '#FACC15'); r(ctx, 83, 82, 3, 3, '#22C55E');
      // Circular metal fan cage
      circle(ctx, 80, 38, 22, '#94A3B8'); circle(ctx, 80, 38, 19, '#E0F2FE');
      // 3 blue spinning fan blades
      poly(ctx, [[80, 38], [68, 22], [82, 20]], '#0284C7');
      poly(ctx, [[80, 38], [98, 42], [90, 54]], '#0284C7');
      poly(ctx, [[80, 38], [64, 48], [68, 34]], '#0284C7');
      circle(ctx, 80, 38, 5, '#FFFFFF');
      // Flowing breeze wind lines!
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(106, 26); ctx.quadraticCurveTo(126, 22, 146, 28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(108, 38); ctx.quadraticCurveTo(130, 36, 152, 40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(106, 50); ctx.quadraticCurveTo(126, 48, 144, 54); ctx.stroke();
      return true;
    }
    case 'bookshelf_room': {
      r(ctx, 0, 0, W, 74, '#FDE68A'); r(ctx, 0, 74, W, 26, '#92400E');
      // Wooden tall bookshelf frame
      r(ctx, 28, 8, 104, 72, '#78350F'); r(ctx, 34, 14, 92, 60, '#451A03');
      // 3 crisp shelves
      r(ctx, 34, 34, 92, 4, '#92400E'); r(ctx, 34, 54, 92, 4, '#92400E');
      // Colorful neat row of books across all 3 shelves
      const colors = ['#EF4444', '#3B82F6', '#10B981', '#FACC15', '#8B5CF6', '#EC4899', '#F97316', '#06B6D4'];
      for (let row = 0; row < 3; row++) {
        const sy = 16 + row * 20;
        for (let b = 0; b < 11; b++) {
          const bh = 14 + ((b + row) % 4);
          r(ctx, 36 + b * 8, sy + (18 - bh), 6, bh, colors[(b * 3 + row) % colors.length]);
          r(ctx, 37 + b * 8, sy + (18 - bh) + 3, 4, 2, '#FFFFFF');
        }
      }
      // Small potted plant on top of shelf
      r(ctx, 114, 4, 8, 6, '#EA580C'); circle(ctx, 118, 2, 4, '#22C55E');
      return true;
    }

    // ── 4. WEATHER (5) ──
    case 'dawn_sunrise': {
      sky(ctx, '#312E81', '#F43F5E', '#FDE047', 60);
      // Giant rising morning sun glowing at horizon
      circle(ctx, 80, 58, 24, 'rgba(254,240,138,0.4)');
      circle(ctx, 80, 58, 16, '#FEF08A');
      circle(ctx, 80, 58, 12, '#FFFFFF');
      // Rolling dark mountain silhouette
      poly(ctx, [[0, 62], [32, 44], [64, 58], [100, 42], [134, 54], [160, 46], [160, 62]], '#1E1B4B');
      // Morning reflective sea below
      r(ctx, 0, 62, W, 38, '#1E3A8A');
      for (let y = 64; y < 98; y += 5) {
        const w = Math.max(10, 48 - (y - 62) * 0.8);
        r(ctx, 80 - w / 2, y, w, 3, y % 2 === 0 ? '#FEF08A' : '#F97316');
      }
      return true;
    }
    case 'dusk_sunset': {
      sky(ctx, '#4C1D95', '#DC2626', '#F59E0B', 60);
      circle(ctx, 48, 56, 16, '#FACC15'); circle(ctx, 48, 56, 11, '#FEF08A');
      cloud(ctx, 84, 22, 32, '#FCA5A5'); cloud(ctx, 20, 16, 24, '#FB923C');
      // Town silhouette with utility pole & warm house lights
      r(ctx, 0, 60, W, 40, '#18181B');
      r(ctx, 18, 48, 30, 14, '#27272A'); r(ctx, 24, 52, 6, 5, '#FEF08A');
      r(ctx, 112, 42, 34, 20, '#27272A'); r(ctx, 120, 48, 6, 6, '#FEF08A'); r(ctx, 134, 48, 6, 6, '#FEF08A');
      r(ctx, 90, 26, 3, 40, '#09090B'); r(ctx, 80, 32, 22, 2, '#09090B');
      ctx.strokeStyle = '#09090B'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(45, 42, 91, 32); ctx.quadraticCurveTo(130, 42, 160, 28); ctx.stroke();
      return true;
    }
    case 'dew_morning': {
      sky(ctx, '#0EA5E9', '#7DD3FC', '#CCFBF1', 100);
      // Giant crisp morning green leaf across center
      poly(ctx, [[12, 84], [52, 28], [134, 22], [116, 72], [44, 88]], '#16A34A');
      poly(ctx, [[18, 80], [54, 34], [126, 28], [92, 60]], '#22C55E');
      ctx.strokeStyle = '#86EFAC'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, 84); ctx.quadraticCurveTo(72, 54, 134, 22); ctx.stroke();
      // Gleaming morning water dewdrops on the leaf!
      const drops = [[54, 50, 8], [88, 38, 6], [76, 66, 5], [108, 50, 4]];
      for (const [dx, dy, rad] of drops) {
        circle(ctx, dx, dy + 2, rad, '#14532D');
        circle(ctx, dx, dy, rad, '#38BDF8');
        circle(ctx, dx - rad * 0.25, dy - rad * 0.25, rad * 0.65, '#BAE6FD');
        circle(ctx, dx - rad * 0.35, dy - rad * 0.35, Math.max(1.5, rad * 0.28), '#FFFFFF');
      }
      return true;
    }
    case 'hail_storm': {
      sky(ctx, '#0F172A', '#334155', '#64748B', 64);
      // Heavy storm clouds
      cloud(ctx, 10, 12, 54, '#1E293B'); cloud(ctx, 64, 8, 58, '#0F172A'); cloud(ctx, 114, 14, 42, '#1E293B');
      r(ctx, 0, 64, W, 36, '#1E293B');
      // Bouncing white/cyan hailstones falling diagonally!
      const stones = [[20, 32], [44, 48], [66, 28], [88, 54], [112, 36], [136, 46], [30, 74], [72, 78], [102, 72], [128, 84]];
      for (let i = 0; i < stones.length; i++) {
        const [sx, sy] = stones[i];
        if (sy < 64) {
          ctx.strokeStyle = 'rgba(224,242,254,0.45)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(sx + 6, sy - 10); ctx.lineTo(sx, sy); ctx.stroke();
        }
        circle(ctx, sx, sy, 4, '#E0F2FE'); circle(ctx, sx - 1, sy - 1, 2, '#FFFFFF');
      }
      return true;
    }
    case 'heatwave_haze': {
      sky(ctx, '#DC2626', '#F97316', '#FEF08A', 58);
      circle(ctx, 80, 26, 20, '#FFFFFF'); circle(ctx, 80, 26, 28, 'rgba(254,240,138,0.35)');
      // Wavy shimmering heat mirage ribbons
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const hy = 46 + i * 10;
        ctx.beginPath(); ctx.moveTo(10, hy); ctx.quadraticCurveTo(45, hy - 5, 80, hy); ctx.quadraticCurveTo(115, hy + 5, 150, hy); ctx.stroke();
      }
      // Cracked dry earth & thermometer showing extreme heat
      r(ctx, 0, 58, W, 42, '#D97706'); r(ctx, 0, 74, W, 26, '#B45309');
      r(ctx, 128, 22, 12, 54, '#FFFFFF'); r(ctx, 131, 28, 6, 46, '#EF4444');
      circle(ctx, 134, 76, 9, '#EF4444'); circle(ctx, 132, 74, 3, '#FCA5A5');
      return true;
    }

    // ── 5. SEASONS (5) ──
    case 'cherry_blossom_road': {
      sky(ctx, '#38BDF8', '#93C5FD', '#FCE7F3', 64);
      r(ctx, 0, 64, W, 36, '#94A3B8');
      poly(ctx, [[54, 100], [72, 64], [88, 64], [106, 100]], '#CBD5E1');
      // Connected pink sakura trees lining both sides!
      connectedTree(ctx, 26, 72, '#F472B6', '#BE185D', '#FBCFE8', 46, '#5C4033');
      connectedTree(ctx, 134, 72, '#F472B6', '#BE185D', '#FBCFE8', 46, '#5C4033');
      connectedTree(ctx, 50, 66, '#F9A8D4', '#DB2777', '#FCE7F3', 32, '#5C4033');
      connectedTree(ctx, 110, 66, '#F9A8D4', '#DB2777', '#FCE7F3', 32, '#5C4033');
      // Falling petals
      const petals = [[44, 24], [74, 18], [94, 32], [62, 46], [104, 48], [32, 82], [122, 86], [78, 76]];
      for (const [px, py] of petals) r(ctx, px, py, 3, 2, '#FBCFE8');
      return true;
    }
    case 'cicada_summer': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 64);
      circle(ctx, 130, 20, 11, '#FEF08A');
      // Lush summer green trunk across left side
      r(ctx, 28, 0, 34, 100, '#78350F'); r(ctx, 32, 0, 6, 100, '#92400E'); r(ctx, 54, 0, 8, 100, '#451A03');
      connectedTree(ctx, 128, 92, '#16A34A', '#14532D', '#86EFAC', 42);
      // Detailed Japanese cicada resting on bark!
      poly(ctx, [[44, 36], [56, 36], [62, 62], [38, 62]], '#451A03'); // body
      circle(ctx, 44, 36, 4, '#09090B'); circle(ctx, 56, 36, 4, '#09090B'); // eyes
      // Translucent shimmering wings
      poly(ctx, [[46, 42], [24, 72], [44, 70]], 'rgba(224,242,254,0.72)');
      poly(ctx, [[54, 42], [76, 72], [56, 70]], 'rgba(224,242,254,0.72)');
      // Sound vibration arcs
      ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(82, 46, 10, -0.8, 0.8); ctx.stroke();
      ctx.beginPath(); ctx.arc(86, 46, 16, -0.8, 0.8); ctx.stroke();
      return true;
    }
    case 'persimmon_autumn': {
      sky(ctx, '#F97316', '#FDBA74', '#FEF3C7', 66);
      r(ctx, 0, 66, W, 34, '#92400E');
      // Autumn brown branch across top
      r(ctx, 0, 22, 126, 6, '#5C4033'); r(ctx, 44, 28, 6, 14, '#5C4033'); r(ctx, 94, 28, 6, 16, '#5C4033');
      // Warm orange leaves
      r(ctx, 20, 14, 18, 12, '#DC2626'); r(ctx, 74, 12, 22, 14, '#B91C1C'); r(ctx, 114, 18, 18, 12, '#EA580C');
      // Bright ripe Japanese persimmons (kaki) hanging!
      const fruits = [[47, 50, 12], [97, 52, 13], [130, 44, 10]];
      for (const [fx, fy, rad] of fruits) {
        circle(ctx, fx, fy, rad, '#EA580C');
        circle(ctx, fx - 2, fy - 2, rad * 0.72, '#F97316');
        circle(ctx, fx - 4, fy - 4, 3, '#FEF08A');
        r(ctx, fx - 6, fy - rad - 1, 12, 4, '#15803D');
      }
      return true;
    }
    case 'camellia_winter': {
      sky(ctx, '#1E293B', '#334155', '#64748B', 64);
      r(ctx, 0, 64, W, 36, '#E2E8F0'); r(ctx, 0, 64, W, 5, '#FFFFFF');
      // Snow-dusted dark green camellia bush
      connectedTree(ctx, 80, 80, '#14532D', '#052E16', '#22C55E', 52, '#451A03');
      // Red winter tsubaki blossoms with golden center!
      const blooms = [[56, 46], [96, 42], [76, 62]];
      for (const [bx, by] of blooms) {
        circle(ctx, bx - 5, by, 5, '#DC2626'); circle(ctx, bx + 5, by, 5, '#DC2626');
        circle(ctx, bx, by - 5, 5, '#EF4444'); circle(ctx, bx, by + 5, 5, '#B91C1C');
        circle(ctx, bx, by, 4, '#FACC15');
      }
      // Snow caps & falling flakes
      r(ctx, 50, 32, 18, 4, '#FFFFFF'); r(ctx, 88, 30, 20, 4, '#FFFFFF');
      const flakes = [[20, 18], [46, 12], [116, 22], [140, 38], [28, 48], [134, 14]];
      for (const [fx, fy] of flakes) r(ctx, fx, fy, 3, 3, '#FFFFFF');
      return true;
    }
    case 'tanabata_bamboo': {
      sky(ctx, '#09090B', '#1E1B4B', '#312E81', 72);
      // Sparkling Milky Way stars
      for (let i = 0; i < 20; i++) r(ctx, (i * 23) % W, (i * 11) % 62, 2, 2, i % 3 === 0 ? '#FEF08A' : '#FFFFFF');
      r(ctx, 0, 72, W, 28, '#14532D');
      // Tall green bamboo stalks
      r(ctx, 44, 0, 6, 100, '#16A34A'); r(ctx, 110, 0, 6, 100, '#15803D');
      // Bamboo leaves connected firmly to stalks
      r(ctx, 20, 16, 28, 8, '#22C55E'); r(ctx, 48, 28, 32, 8, '#16A34A');
      r(ctx, 82, 20, 32, 8, '#22C55E'); r(ctx, 114, 34, 30, 8, '#16A34A');
      // Colorful hanging tanzaku wish papers!
      const tags: [number, number, string][] = [[28, 24, '#EF4444'], [62, 36, '#FACC15'], [90, 28, '#38BDF8'], [128, 42, '#F472B6'], [50, 52, '#4ADE80']];
      for (const [tx, ty, col] of tags) {
        r(ctx, tx + 3, ty - 4, 1, 5, '#FFFFFF');
        r(ctx, tx, ty, 7, 18, col);
        r(ctx, tx + 3, ty + 4, 1, 10, '#09090B');
      }
      return true;
    }

    // ── 6. FOOD (5) ──
    case 'takoyaki_plate': {
      r(ctx, 0, 0, W, 64, '#7F1D1D'); r(ctx, 0, 64, W, 36, '#D97706');
      // Wooden boat tray (fune)
      poly(ctx, [[16, 52], [144, 52], [128, 82], [32, 82]], '#FDE68A', '#92400E');
      // 6 plump golden-brown takoyaki balls with sauce, mayo & bonito flakes
      const balls = [[44, 50], [72, 50], [100, 50], [58, 60], [86, 60], [114, 60]];
      for (const [bx, by] of balls) {
        circle(ctx, bx, by, 13, '#B45309'); circle(ctx, bx - 2, by - 2, 10, '#F59E0B');
        // Dark savory takoyaki sauce cap
        circle(ctx, bx, by - 4, 8, '#451A03');
        // Zig-zag mayo stripe & green aonori sprinkles
        r(ctx, bx - 5, by - 4, 10, 2, '#FEF9C3');
        r(ctx, bx - 2, by - 7, 2, 2, '#16A34A'); r(ctx, bx + 3, by - 5, 2, 2, '#16A34A');
      }
      // Wooden toothpicks
      r(ctx, 32, 28, 3, 24, '#FEF3C7'); r(ctx, 118, 30, 3, 24, '#FEF3C7');
      return true;
    }
    case 'tempura_bowl': {
      r(ctx, 0, 0, W, 62, '#FEF3C7'); r(ctx, 0, 62, W, 38, '#78350F');
      // Classic red-black lacquer donburi bowl
      poly(ctx, [[26, 54], [134, 54], [116, 86], [44, 86]], '#18181B');
      r(ctx, 26, 54, 108, 6, '#DC2626'); r(ctx, 48, 86, 64, 5, '#DC2626');
      // Fluffy rice mound inside
      r(ctx, 38, 46, 84, 10, '#FFFFFF');
      // Crispy golden fried shrimp tempura sticking out!
      poly(ctx, [[34, 48], [62, 24], [82, 32], [58, 52]], '#FACC15', '#B45309');
      r(ctx, 74, 22, 10, 8, '#EA580C'); // shrimp tail!
      poly(ctx, [[78, 50], [108, 28], [122, 36], [96, 52]], '#F59E0B', '#92400E');
      r(ctx, 118, 28, 10, 7, '#EA580C');
      // Green fried shiso leaf & sweet potato slice
      r(ctx, 64, 42, 22, 10, '#16A34A'); circle(ctx, 90, 48, 9, '#FDE047');
      return true;
    }
    case 'udon_noodle': {
      r(ctx, 0, 0, W, 60, '#E2E8F0'); r(ctx, 0, 60, W, 40, '#92400E');
      // Large ceramic udon bowl
      poly(ctx, [[24, 48], [136, 48], [118, 84], [42, 84]], '#1E3A8A');
      r(ctx, 24, 46, 112, 6, '#0F172A');
      // Rich savory amber dashi broth
      r(ctx, 30, 46, 100, 12, '#B45309');
      // Thick white chewy udon noodles curving neatly!
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(40, 50 + i * 4); ctx.quadraticCurveTo(80, 42 + i * 5, 120, 50 + i * 4); ctx.stroke();
      }
      // Classic pink-swirl kamaboko fishcake + green scallions + fried tofu
      circle(ctx, 56, 46, 9, '#FFFFFF'); circle(ctx, 56, 46, 5, '#F472B6');
      r(ctx, 94, 42, 22, 10, '#F59E0B'); // aburaage
      r(ctx, 74, 42, 4, 4, '#22C55E'); r(ctx, 82, 44, 4, 4, '#4ADE80');
      // Chopsticks lifting udon strands up!
      r(ctx, 88, 12, 4, 40, '#FFFFFF'); r(ctx, 94, 12, 4, 40, '#F1F5F9');
      r(ctx, 68, 16, 48, 4, '#451A03');
      return true;
    }
    case 'matcha_cake': {
      r(ctx, 0, 0, W, 62, '#DCFCE7'); r(ctx, 0, 62, W, 38, '#92400E');
      // White porcelain cake plate
      r(ctx, 24, 70, 112, 12, '#FFFFFF'); r(ctx, 34, 80, 92, 5, '#CBD5E1');
      // Crisp layered matcha sponge cake slice
      poly(ctx, [[40, 36], [116, 30], [116, 72], [40, 72]], '#15803D');
      // Cream layers inside
      r(ctx, 40, 44, 76, 6, '#FFFFFF'); r(ctx, 40, 58, 76, 6, '#FFFFFF');
      // Matcha top frosting
      poly(ctx, [[40, 36], [116, 30], [126, 40], [50, 46]], '#22C55E');
      // Whipped cream rosette + red azuki bean & strawberry
      circle(ctx, 78, 34, 7, '#FFFFFF'); circle(ctx, 86, 30, 5, '#EF4444');
      r(ctx, 130, 74, 18, 3, '#94A3B8'); // tiny fork
      return true;
    }
    case 'taiyaki_fish': {
      r(ctx, 0, 0, W, 62, '#FEE2E2'); r(ctx, 0, 62, W, 38, '#78350F');
      // Wooden serving board
      r(ctx, 18, 66, 124, 18, '#B45309'); r(ctx, 18, 66, 124, 4, '#D97706');
      // Crispy golden fish-shaped taiyaki waffle!
      poly(ctx, [[32, 48], [60, 26], [98, 28], [118, 44], [134, 30], [130, 66], [118, 54], [96, 68], [58, 68]], '#D97706', '#78350F');
      poly(ctx, [[40, 48], [62, 30], [94, 32], [108, 46], [92, 62], [62, 62]], '#F59E0B');
      // Scale texture lines
      for (let i = 0; i < 4; i++) {
        r(ctx, 68 + i * 9, 40, 4, 8, '#B45309');
        r(ctx, 72 + i * 9, 50, 4, 8, '#B45309');
      }
      // Cute waffle eye & sweet red bean peeking slightly
      circle(ctx, 50, 44, 3, '#451A03');
      r(ctx, 40, 52, 8, 4, '#7F1D1D');
      return true;
    }

    // ── 7. NATURE (5) ──
    case 'cave_rock': {
      sky(ctx, '#0284C7', '#7DD3FC', '#BAE6FD', 42);
      // Giant rocky cliff surrounding dark cavern entrance
      r(ctx, 0, 16, W, 84, '#475569'); r(ctx, 0, 16, W, 10, '#16A34A');
      poly(ctx, [[34, 100], [42, 44], [80, 28], [118, 44], [126, 100]], '#09090B');
      poly(ctx, [[48, 100], [56, 52], [80, 38], [104, 52], [112, 100]], '#1E293B');
      // Stalactites hanging & stalagmites rising
      poly(ctx, [[56, 36], [62, 54], [68, 34]], '#64748B');
      poly(ctx, [[90, 36], [96, 50], [102, 38]], '#64748B');
      poly(ctx, [[64, 100], [72, 74], [80, 100]], '#475569');
      // Glowing blue crystal cluster inside deep cave!
      poly(ctx, [[86, 86], [92, 66], [98, 86]], '#22D3EE');
      poly(ctx, [[96, 86], [104, 72], [108, 86]], '#67E8F9');
      return true;
    }
    case 'cliff_ocean': {
      sky(ctx, '#0EA5E9', '#7DD3FC', '#E0F2FE', 50);
      cloud(ctx, 98, 14, 28);
      // Endless crashing deep sea
      r(ctx, 0, 50, W, 50, '#0369A1'); r(ctx, 0, 62, W, 38, '#0284C7');
      r(ctx, 76, 62, 84, 6, '#FFFFFF'); r(ctx, 88, 76, 72, 4, '#BAE6FD');
      // Dramatic steep rocky coastal cliff
      poly(ctx, [[0, 18], [66, 22], [82, 52], [96, 100], [0, 100]], '#64748B');
      poly(ctx, [[0, 18], [66, 22], [62, 32], [0, 28]], '#16A34A');
      // Cliff strata lines
      r(ctx, 14, 42, 46, 4, '#475569'); r(ctx, 20, 62, 52, 4, '#475569'); r(ctx, 12, 82, 60, 5, '#334155');
      // Pine tree anchored solidly atop cliff
      connectedTree(ctx, 28, 22, '#15803D', '#14532D', '#4ADE80', 18);
      return true;
    }
    case 'meadow_grass': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 54);
      cloud(ctx, 22, 14, 26); cloud(ctx, 106, 18, 30);
      circle(ctx, 134, 18, 9, '#FEF08A');
      // Rolling sunny emerald hills
      poly(ctx, [[0, 54], [46, 44], [98, 52], [160, 42], [160, 100], [0, 100]], '#22C55E');
      poly(ctx, [[0, 68], [58, 58], [116, 66], [160, 56], [160, 100], [0, 100]], '#16A34A');
      // Dense grass blades & wildflowers
      const flowers: [number, number, string][] = [[22, 74, '#FACC15'], [46, 82, '#FFFFFF'], [78, 72, '#F472B6'], [108, 84, '#FACC15'], [134, 76, '#FFFFFF'], [64, 90, '#38BDF8']];
      for (const [fx, fy, col] of flowers) {
        r(ctx, fx, fy - 4, 2, 6, '#14532D');
        circle(ctx, fx + 1, fy - 5, 3, col);
      }
      return true;
    }
    case 'coral_reef': {
      sky(ctx, '#0EA5E9', '#0284C7', '#0369A1', 100);
      // Sparkling top waves
      r(ctx, 0, 0, W, 8, '#38BDF8'); r(ctx, 0, 6, W, 3, '#BAE6FD');
      // Golden sandy seabed
      r(ctx, 0, 74, W, 26, '#FDE68A'); r(ctx, 0, 84, W, 16, '#F59E0B');
      // Vibrant pixel corals (magenta, orange, teal, purple)
      r(ctx, 16, 46, 8, 30, '#EC4899'); r(ctx, 10, 52, 6, 12, '#F472B6'); r(ctx, 24, 48, 6, 16, '#F472B6');
      circle(ctx, 56, 70, 14, '#A855F7'); circle(ctx, 52, 66, 6, '#E879F9');
      r(ctx, 98, 42, 8, 34, '#F97316'); r(ctx, 92, 48, 6, 10, '#FB923C'); r(ctx, 106, 52, 6, 12, '#FB923C');
      r(ctx, 130, 52, 10, 24, '#10B981'); r(ctx, 136, 46, 6, 12, '#34D399');
      // Clownfish & blue tang swimming
      r(ctx, 68, 34, 12, 7, '#F97316'); r(ctx, 72, 34, 3, 7, '#FFFFFF'); r(ctx, 80, 35, 4, 5, '#F97316');
      r(ctx, 36, 26, 10, 6, '#FACC15'); r(ctx, 32, 27, 4, 4, '#38BDF8');
      return true;
    }
    case 'hotspring_steam': {
      sky(ctx, '#1E293B', '#475569', '#94A3B8', 46);
      // Pine silhouettes behind misty mountains
      connectedTree(ctx, 22, 56, '#14532D', '#052E16', '#22C55E', 34);
      connectedTree(ctx, 138, 56, '#14532D', '#052E16', '#22C55E', 34);
      // Volcanic steaming rock pool
      r(ctx, 0, 52, W, 48, '#64748B');
      poly(ctx, [[16, 74], [48, 60], [116, 60], [148, 76], [122, 94], [38, 94]], '#38BDF8');
      poly(ctx, [[28, 76], [56, 66], [108, 66], [134, 78], [114, 88], [46, 88]], '#BAE6FD');
      // Billowing thick white geothermal steam plumes!
      cloud(ctx, 42, 42, 30, 'rgba(255,255,255,0.75)');
      cloud(ctx, 72, 28, 34, 'rgba(255,255,255,0.7)');
      cloud(ctx, 98, 44, 26, 'rgba(255,255,255,0.65)');
      return true;
    }

    // ── 8. RESTAURANT & SHOP (5) ──
    case 'ramen_shop': {
      sky(ctx, '#09090B', '#1E1B4B', '#312E81', 64);
      r(ctx, 0, 64, W, 36, '#334155');
      // Traditional cozy Japanese ramen stall shop
      r(ctx, 18, 22, 124, 52, '#78350F'); r(ctx, 14, 16, 132, 10, '#451A03');
      // Warm interior glow counter
      r(ctx, 26, 36, 108, 28, '#FEF08A'); r(ctx, 26, 60, 108, 6, '#B45309');
      // Iconic red noren curtains hanging
      for (let i = 0; i < 4; i++) {
        r(ctx, 28 + i * 26, 26, 22, 16, '#DC2626');
        label(ctx, ['ラ', 'ー', 'メ', 'ン'][i], 39 + i * 26, 34, '#FFFFFF', 8);
      }
      // Glowing red paper lanterns (chochin)
      r(ctx, 8, 28, 12, 20, '#EF4444'); r(ctx, 10, 26, 8, 2, '#09090B'); r(ctx, 10, 48, 8, 2, '#09090B');
      r(ctx, 140, 28, 12, 20, '#EF4444'); r(ctx, 142, 26, 8, 2, '#09090B'); r(ctx, 142, 48, 8, 2, '#09090B');
      // Counter stools
      for (let i = 0; i < 4; i++) {
        r(ctx, 36 + i * 24, 68, 12, 4, '#DC2626'); r(ctx, 40 + i * 24, 72, 4, 10, '#18181B');
      }
      return true;
    }
    case 'sushi_conveyor': {
      // Warm cedar wood wall & hanging navy noren curtains
      r(ctx, 0, 0, W, 44, '#FEF3C7');
      for (let x = 0; x < W; x += 8) r(ctx, x, 0, 1, 44, '#F59E0B');
      for (let n = 0; n < 4; n++) {
        r(ctx, 10 + n * 38, 0, 30, 15, '#1E3A8A');
        r(ctx, 10 + n * 38, 12, 30, 2, '#F8FAFC');
      }
      // Subtle paper lanterns glowing above counter
      for (const lx of [46, 114]) {
        r(ctx, lx - 1, 0, 2, 7, '#09090B');
        r(ctx, lx - 7, 7, 14, 15, '#FEF08A');
        r(ctx, lx - 6, 8, 12, 13, '#FACC15');
        r(ctx, lx - 4, 6, 8, 2, '#09090B'); r(ctx, lx - 4, 21, 8, 2, '#09090B');
      }
      // Upper express bullet rail with glowing mini tray
      r(ctx, 0, 30, W, 6, '#94A3B8');
      r(ctx, 0, 35, W, 2, '#475569');
      r(ctx, 88, 25, 34, 6, '#DC2626');
      r(ctx, 90, 22, 12, 4, '#FFFFFF'); r(ctx, 90, 20, 12, 3, '#F97316');
      r(ctx, 106, 22, 12, 4, '#FFFFFF'); r(ctx, 106, 20, 12, 3, '#EF4444');
      // Main metallic moving conveyor belt track (kaitenzushi)
      r(ctx, 0, 42, W, 18, '#334155');
      r(ctx, 0, 44, W, 14, '#64748B');
      r(ctx, 0, 56, W, 3, '#1E293B');
      for (let x = 0; x < W; x += 12) {
        r(ctx, x, 44, 2, 12, '#475569');
        r(ctx, x + 5, 48, 3, 2, '#94A3B8');
      }
      // 5 rich sushi plates gliding along the belt
      const drawBeltPlate = (pxX: number, rim: string, type: 'salmon' | 'tuna' | 'tamago' | 'ebi' | 'ikura') => {
        ctx.fillStyle = rim;
        ctx.beginPath(); ctx.ellipse(pxX, 51, 14, 5.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(pxX, 49.5, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
        if (type === 'salmon') {
          r(ctx, pxX - 7, 43, 14, 6, '#FFFFFF');
          r(ctx, pxX - 9, 39, 18, 5, '#F97316');
          r(ctx, pxX - 6, 40, 2, 3, '#FED7AA'); r(ctx, pxX - 1, 40, 2, 3, '#FED7AA'); r(ctx, pxX + 4, 40, 2, 3, '#FED7AA');
        } else if (type === 'tuna') {
          r(ctx, pxX - 7, 43, 14, 6, '#FFFFFF');
          r(ctx, pxX - 9, 39, 18, 5, '#DC2626');
          r(ctx, pxX - 7, 40, 14, 2, '#FCA5A5');
        } else if (type === 'tamago') {
          r(ctx, pxX - 7, 43, 14, 6, '#FFFFFF');
          r(ctx, pxX - 8, 39, 16, 5, '#FACC15');
          r(ctx, pxX - 2, 39, 4, 10, '#09090B'); // nori strap
        } else if (type === 'ebi') {
          r(ctx, pxX - 7, 43, 14, 6, '#FFFFFF');
          r(ctx, pxX - 9, 40, 16, 4, '#FB7185');
          r(ctx, pxX - 4, 40, 2, 4, '#FFFFFF'); r(ctx, pxX + 1, 40, 2, 4, '#FFFFFF');
          r(ctx, pxX + 7, 39, 4, 5, '#EA580C'); // tail fin
        } else {
          r(ctx, pxX - 6, 40, 12, 9, '#09090B'); // nori cup
          for (let ix = -4; ix <= 4; ix += 3) {
            circle(ctx, pxX + ix, 40, 2, '#EA580C');
            r(ctx, pxX + ix - 1, 39, 1, 1, '#FEF08A');
          }
        }
      };
      drawBeltPlate(18, '#EF4444', 'salmon');
      drawBeltPlate(52, '#38BDF8', 'ebi');
      drawBeltPlate(86, '#FACC15', 'tamago');
      drawBeltPlate(120, '#22C55E', 'ikura');
      drawBeltPlate(150, '#A855F7', 'tuna');
      // Polished wooden dining counter foreground
      r(ctx, 0, 60, W, 40, '#B45309');
      r(ctx, 0, 60, W, 3, '#F59E0B');
      for (let gx = 0; gx < W; gx += 28) r(ctx, gx, 63, 18, 2, '#92400E');
      // Hot green tea dispenser spout + teacup
      r(ctx, 18, 66, 6, 12, '#475569'); r(ctx, 20, 74, 4, 4, '#18181B');
      r(ctx, 32, 72, 16, 16, '#F8FAFC'); r(ctx, 34, 74, 12, 5, '#4ADE80');
      r(ctx, 34, 80, 12, 2, '#0284C7');
      // Soy sauce dispenser + gari pickled ginger jar
      r(ctx, 64, 67, 13, 21, '#18181B'); r(ctx, 64, 67, 13, 6, '#DC2626');
      r(ctx, 68, 63, 5, 4, '#DC2626'); r(ctx, 66, 76, 9, 6, '#FEF3C7');
      // Mini touch-screen order tablet on counter stand
      r(ctx, 108, 66, 36, 22, '#0F172A');
      r(ctx, 111, 69, 30, 16, '#38BDF8');
      r(ctx, 114, 72, 10, 10, '#F97316');
      r(ctx, 127, 72, 11, 4, '#FFFFFF');
      r(ctx, 127, 78, 11, 4, '#FACC15');
      r(ctx, 120, 88, 12, 6, '#334155');
      return true;
    }
    case 'vending_machine': {
      sky(ctx, '#0EA5E9', '#7DD3FC', '#E0F2FE', 62);
      r(ctx, 0, 62, W, 38, '#64748B'); r(ctx, 0, 78, W, 22, '#334155');
      // Bright Japanese street vending machine (jidouhanbaiki)
      r(ctx, 48, 12, 64, 72, '#EF4444'); r(ctx, 48, 12, 64, 4, '#FCA5A5');
      r(ctx, 52, 16, 56, 38, '#FFFFFF');
      // 3 rows of colorful bottled & canned drinks!
      const cans = ['#0284C7', '#16A34A', '#F97316', '#FACC15', '#8B5CF6', '#EC4899'];
      for (let row = 0; row < 3; row++) {
        for (let c = 0; c < 6; c++) {
          r(ctx, 55 + c * 9, 19 + row * 12, 6, 8, cans[(c + row * 2) % cans.length]);
          r(ctx, 55 + c * 9, 27 + row * 12, 6, 2, row === 0 ? '#38BDF8' : '#EF4444'); // cold/hot bar
        }
      }
      // Coin slot & digital price display + pick-up bin
      r(ctx, 94, 58, 12, 8, '#09090B'); r(ctx, 96, 60, 8, 3, '#4ADE80');
      r(ctx, 54, 68, 44, 12, '#1E293B'); r(ctx, 56, 70, 40, 8, '#09090B');
      // Recycling bin right beside machine
      r(ctx, 118, 48, 18, 36, '#F8FAFC'); r(ctx, 120, 52, 14, 10, '#0284C7');
      circle(ctx, 127, 57, 3, '#FFFFFF');
      return true;
    }
    case 'tea_house': {
      sky(ctx, '#F97316', '#FDE68A', '#FEF9C3', 56);
      r(ctx, 0, 56, W, 44, '#16A34A');
      // Classic wooden Japanese teahouse (chashitsu)
      r(ctx, 26, 30, 108, 40, '#78350F');
      poly(ctx, [[16, 32], [80, 12], [144, 32]], '#334155');
      // Sliding shoji paper doors glowing warmly
      r(ctx, 36, 38, 88, 28, '#FEF9C3');
      for (let x = 36; x <= 124; x += 22) r(ctx, x, 38, 2, 28, '#451A03');
      r(ctx, 36, 52, 88, 2, '#451A03');
      // Red cloth bench & green matcha bowl outside
      r(ctx, 48, 72, 64, 10, '#DC2626'); r(ctx, 52, 82, 4, 8, '#451A03'); r(ctx, 104, 82, 4, 8, '#451A03');
      r(ctx, 74, 66, 12, 6, '#15803D');
      connectedTree(ctx, 16, 76, '#16A34A', '#14532D', '#86EFAC', 32);
      return true;
    }
    case 'market_stall': {
      sky(ctx, '#38BDF8', '#93C5FD', '#E0F2FE', 62);
      r(ctx, 0, 62, W, 38, '#CBD5E1');
      // Striped festival stall canopy
      r(ctx, 18, 24, 124, 52, '#78350F');
      for (let i = 0; i < 8; i++) {
        r(ctx, 14 + i * 16.5, 16, 17, 14, i % 2 === 0 ? '#DC2626' : '#FFFFFF');
      }
      // Wooden counter stacked with produce & goods
      r(ctx, 20, 50, 120, 26, '#92400E'); r(ctx, 20, 50, 120, 4, '#FDE68A');
      circle(ctx, 38, 46, 5, '#EF4444'); circle(ctx, 48, 46, 5, '#EF4444');
      circle(ctx, 74, 46, 5, '#FACC15'); circle(ctx, 84, 46, 5, '#FACC15');
      circle(ctx, 112, 46, 5, '#22C55E'); circle(ctx, 122, 46, 5, '#22C55E');
      // Friendly shopkeeper behind stall
      circle(ctx, 80, 34, 6, '#FDBA74'); r(ctx, 72, 40, 16, 10, '#0284C7');
      return true;
    }

    // ── 9. STUDY & SCHOOL (5) ──
    case 'compass_math': {
      r(ctx, 0, 0, W, H, '#FEF9C3');
      // Clean graph grid paper backdrop
      for (let x = 0; x < W; x += 16) r(ctx, x, 0, 1, H, '#FDE68A');
      for (let y = 0; y < H; y += 16) r(ctx, 0, y, W, 1, '#FDE68A');
      // Drawn geometric blue circle on paper
      ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(80, 62, 28, 0, Math.PI * 2); ctx.stroke();
      // Precision silver metal drawing compass!
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(80, 14); ctx.lineTo(58, 66); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(80, 14); ctx.lineTo(106, 66); ctx.stroke();
      circle(ctx, 80, 18, 6, '#1E293B'); r(ctx, 78, 6, 4, 8, '#334155');
      // Pencil tip on right leg
      r(ctx, 104, 64, 5, 10, '#FACC15'); r(ctx, 105, 74, 3, 4, '#09090B');
      return true;
    }
    case 'ruler_protractor': {
      r(ctx, 0, 0, W, H, '#E0F2FE');
      // Wooden study desk
      r(ctx, 0, 68, W, 32, '#B45309');
      // Translucent cyan triangle set-square ruler
      poly(ctx, [[16, 78], [76, 78], [16, 20]], 'rgba(56,189,248,0.75)', '#0284C7');
      poly(ctx, [[28, 66], [52, 66], [28, 42]], '#E0F2FE');
      // Bright yellow measuring ruler with millimeter ticks!
      r(ctx, 38, 18, 104, 18, '#FACC15'); r(ctx, 38, 18, 104, 3, '#FEF08A');
      for (let i = 0; i < 12; i++) r(ctx, 44 + i * 8, 18, 2, i % 2 === 0 ? 9 : 5, '#09090B');
      // Semi-circle protractor resting neatly
      ctx.beginPath(); ctx.arc(114, 78, 28, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.stroke();
      return true;
    }
    case 'science_lab': {
      r(ctx, 0, 0, W, 68, '#F1F5F9'); r(ctx, 0, 68, W, 32, '#334155');
      // Lab bench top
      r(ctx, 0, 66, W, 6, '#94A3B8');
      // Conical green bubbling Erlenmeyer flask
      poly(ctx, [[26, 66], [42, 32], [54, 32], [70, 66]], '#E0F2FE', '#64748B');
      poly(ctx, [[30, 64], [38, 48], [58, 48], [66, 64]], '#10B981');
      circle(ctx, 48, 24, 4, '#6EE7B7'); circle(ctx, 44, 14, 3, '#A7F3D0');
      // Test tube rack with glowing rainbow reagents!
      r(ctx, 84, 54, 62, 12, '#78350F');
      const tubes = ['#EF4444', '#FACC15', '#3B82F6', '#A855F7'];
      for (let i = 0; i < 4; i++) {
        r(ctx, 90 + i * 14, 24, 8, 34, '#E0F2FE');
        r(ctx, 91 + i * 14, 36 + (i % 2) * 6, 6, 20 - (i % 2) * 6, tubes[i]);
      }
      return true;
    }
    case 'globe_earth': {
      r(ctx, 0, 0, W, 72, '#FEF3C7'); r(ctx, 0, 72, W, 28, '#92400E');
      // Polished brass stand & arc meridian
      r(ctx, 56, 80, 48, 8, '#B45309'); r(ctx, 76, 70, 8, 12, '#FACC15');
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(80, 42, 32, -0.5, Math.PI * 0.72); ctx.stroke();
      // Detailed vibrant blue-and-green globe sphere!
      circle(ctx, 80, 42, 26, '#0284C7');
      circle(ctx, 74, 34, 10, '#22C55E'); circle(ctx, 86, 48, 9, '#16A34A');
      circle(ctx, 94, 32, 6, '#4ADE80'); circle(ctx, 64, 50, 5, '#22C55E');
      // Specular glass highlight
      circle(ctx, 70, 28, 6, 'rgba(255,255,255,0.3)');
      // Grid latitude line
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(54, 42); ctx.lineTo(106, 42); ctx.stroke();
      return true;
    }
    case 'graduation_diploma': {
      r(ctx, 0, 0, W, 68, '#1E1B4B'); r(ctx, 0, 68, W, 32, '#78350F');
      // Floating celebratory confetti
      const conf: [number, number, string][] = [[24, 18, '#FACC15'], [134, 22, '#F472B6'], [118, 14, '#38BDF8'], [38, 32, '#4ADE80']];
      for (const [cx, cy, col] of conf) r(ctx, cx, cy, 4, 4, col);
      // Rolled white diploma scroll tied with red ribbon
      r(ctx, 36, 56, 88, 18, '#FEF9C3'); r(ctx, 32, 56, 8, 18, '#CBD5E1');
      r(ctx, 72, 54, 14, 22, '#DC2626'); r(ctx, 72, 74, 6, 12, '#DC2626'); r(ctx, 80, 74, 6, 12, '#B91C1C');
      // Classic black mortarboard graduation cap with gold tassel!
      poly(ctx, [[80, 14], [126, 28], [80, 42], [34, 28]], '#09090B');
      r(ctx, 56, 36, 48, 14, '#18181B');
      r(ctx, 118, 28, 3, 24, '#FACC15'); circle(ctx, 119.5, 52, 4, '#FDE047');
      return true;
    }

    // ── 10. ANIMALS (5 — ultra-detailed like savanna set!) ──
    case 'tiger_stripe': {
      sky(ctx, '#15803D', '#22C55E', '#86EFAC', 56);
      r(ctx, 0, 56, W, 44, '#166534');
      // Lush jungle blades
      for (let i = 0; i < 6; i++) r(ctx, 8 + i * 28, 42, 4, 20, '#14532D');
      // Ground shadow
      r(ctx, 34, 80, 88, 8, 'rgba(0,0,0,0.28)');
      // Powerful orange tiger body with distinct legs, paws & white belly
      r(ctx, 44, 46, 58, 24, '#F97316'); r(ctx, 48, 64, 50, 6, '#FFFFFF');
      // Four sturdy striped legs
      r(ctx, 46, 68, 10, 16, '#EA580C'); r(ctx, 60, 68, 10, 16, '#F97316');
      r(ctx, 82, 68, 10, 16, '#EA580C'); r(ctx, 94, 68, 10, 16, '#F97316');
      // Black tiger stripes along torso
      for (let i = 0; i < 5; i++) r(ctx, 50 + i * 10, 46, 4, 14, '#09090B');
      // Bold tiger head, ears, snout & fierce amber eyes
      r(ctx, 94, 34, 28, 24, '#F97316'); r(ctx, 96, 28, 6, 8, '#EA580C'); r(ctx, 114, 28, 6, 8, '#EA580C');
      r(ctx, 104, 48, 14, 10, '#FFFFFF'); r(ctx, 110, 48, 4, 4, '#09090B');
      r(ctx, 100, 40, 4, 4, '#FEF08A'); r(ctx, 114, 40, 4, 4, '#FEF08A');
      r(ctx, 96, 36, 4, 3, '#09090B'); r(ctx, 118, 36, 4, 3, '#09090B');
      // Curving striped tail
      poly(ctx, [[44, 52], [22, 40], [26, 34], [46, 46]], '#F97316');
      r(ctx, 30, 38, 4, 5, '#09090B'); r(ctx, 22, 34, 4, 5, '#09090B');
      return true;
    }
    case 'panda_bamboo': {
      sky(ctx, '#86EFAC', '#DCFCE7', '#FFFFFF', 60);
      r(ctx, 0, 60, W, 40, '#16A34A');
      // Tall green bamboo stalks
      r(ctx, 18, 0, 8, 90, '#15803D'); r(ctx, 132, 0, 8, 90, '#15803D');
      r(ctx, 18, 14, 26, 8, '#22C55E'); r(ctx, 114, 22, 26, 8, '#22C55E');
      // Adorable plump giant panda seated munching bamboo!
      r(ctx, 52, 48, 56, 36, '#FFFFFF'); // belly
      // Black shoulder band & stubby legs
      r(ctx, 48, 44, 64, 14, '#09090B');
      r(ctx, 46, 70, 20, 16, '#09090B'); r(ctx, 94, 70, 20, 16, '#09090B');
      // Big round white head & black round ears
      circle(ctx, 80, 36, 20, '#FFFFFF');
      circle(ctx, 64, 20, 7, '#09090B'); circle(ctx, 96, 20, 7, '#09090B');
      // Signature black eye patches & sparkling eyes
      r(ctx, 67, 30, 10, 8, '#09090B'); r(ctx, 83, 30, 10, 8, '#09090B');
      r(ctx, 70, 32, 3, 3, '#FFFFFF'); r(ctx, 86, 32, 3, 3, '#FFFFFF');
      r(ctx, 77, 40, 6, 4, '#09090B');
      // Bamboo stick held in front
      r(ctx, 72, 44, 38, 4, '#22C55E');
      return true;
    }
    case 'penguin_ice': {
      sky(ctx, '#0284C7', '#7DD3FC', '#E0F2FE', 56);
      // Sparkling iceberg peaks
      poly(ctx, [[0, 56], [34, 26], [68, 56]], '#FFFFFF');
      poly(ctx, [[104, 56], [136, 22], [160, 56]], '#BAE6FD');
      // Ice floe sheet floating on icy sea
      r(ctx, 0, 56, W, 44, '#0369A1');
      poly(ctx, [[22, 68], [138, 68], [148, 86], [12, 86]], '#F8FAFC');
      r(ctx, 22, 82, 118, 8, '#BAE6FD');
      // Detailed Emperor penguin + cute chick
      r(ctx, 56, 38, 28, 38, '#09090B'); r(ctx, 62, 44, 16, 28, '#FFFFFF');
      circle(ctx, 70, 34, 12, '#09090B'); r(ctx, 64, 30, 4, 4, '#FFFFFF');
      r(ctx, 78, 32, 10, 5, '#F97316'); // orange beak
      r(ctx, 60, 74, 8, 5, '#F97316'); r(ctx, 72, 74, 8, 5, '#F97316'); // feet
      r(ctx, 48, 44, 10, 22, '#09090B'); // flipper wing
      // Yellow collar mark
      r(ctx, 60, 40, 20, 4, '#FACC15');
      // Baby gray penguin beside parent
      r(ctx, 96, 54, 18, 22, '#64748B'); r(ctx, 100, 58, 10, 16, '#FFFFFF');
      circle(ctx, 105, 50, 8, '#09090B'); r(ctx, 102, 48, 3, 3, '#FFFFFF'); r(ctx, 110, 50, 6, 3, '#F97316');
      return true;
    }
    case 'owl_night': {
      sky(ctx, '#09090B', '#1E1B4B', '#312E81', 100);
      circle(ctx, 124, 24, 16, '#FEF9C3');
      for (let i = 0; i < 14; i++) r(ctx, (i * 31) % W, (i * 13) % 52, 2, 2, '#FFFFFF');
      // Solid oak branch across middle-bottom
      r(ctx, 0, 72, 144, 12, '#451A03'); r(ctx, 0, 72, 144, 3, '#78350F');
      // Wise detailed brown owl perched on branch
      poly(ctx, [[54, 36], [102, 36], [108, 74], [48, 74]], '#78350F');
      r(ctx, 60, 48, 36, 22, '#FDE68A'); // speckled chest
      for (let i = 0; i < 4; i++) r(ctx, 64 + i * 8, 54, 4, 4, '#92400E');
      // Folded wings & ear tufts
      r(ctx, 48, 42, 12, 26, '#451A03'); r(ctx, 96, 42, 12, 26, '#451A03');
      poly(ctx, [[56, 36], [52, 22], [68, 30]], '#78350F');
      poly(ctx, [[100, 36], [104, 22], [88, 30]], '#78350F');
      // Huge bright golden owl eyes & beak
      circle(ctx, 68, 38, 9, '#FACC15'); circle(ctx, 68, 38, 4, '#09090B'); r(ctx, 66, 36, 2, 2, '#FFFFFF');
      circle(ctx, 88, 38, 9, '#FACC15'); circle(ctx, 88, 38, 4, '#09090B'); r(ctx, 86, 36, 2, 2, '#FFFFFF');
      poly(ctx, [[75, 42], [81, 42], [78, 50]], '#F97316');
      // Talons gripping branch
      r(ctx, 66, 70, 6, 6, '#F59E0B'); r(ctx, 84, 70, 6, 6, '#F59E0B');
      return true;
    }
    case 'dolphin_jump': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 56);
      circle(ctx, 134, 18, 10, '#FEF08A');
      cloud(ctx, 14, 12, 28);
      // Sparkling ocean surface
      r(ctx, 0, 56, W, 44, '#0369A1'); r(ctx, 0, 66, W, 34, '#0284C7');
      // White splash crown
      poly(ctx, [[48, 60], [56, 46], [64, 58], [76, 48], [84, 60]], '#FFFFFF');
      // Graceful arching blue-silver dolphin mid-leap!
      poly(ctx, [[44, 54], [64, 24], [102, 20], [122, 34], [116, 40], [98, 32], [68, 38], [52, 58]], '#0284C7');
      poly(ctx, [[58, 50], [74, 34], [102, 32], [114, 38], [96, 40], [70, 46]], '#E0F2FE');
      // Dorsal fin, snout & tail fluke
      poly(ctx, [[82, 20], [88, 8], [96, 20]], '#0369A1');
      r(ctx, 118, 34, 12, 5, '#0284C7'); // bottlenose snout
      poly(ctx, [[44, 54], [30, 62], [36, 52], [30, 44]], '#0369A1');
      circle(ctx, 112, 30, 2, '#09090B');
      return true;
    }

    // ── 11. SPORTS (5) ──
    case 'volleyball_net': {
      sky(ctx, '#0284C7', '#7DD3FC', '#FEF3C7', 62);
      r(ctx, 0, 62, W, 38, '#FDE68A'); r(ctx, 0, 78, W, 22, '#F59E0B');
      // Twin poles & crisp grid net
      r(ctx, 22, 24, 5, 56, '#334155'); r(ctx, 133, 24, 5, 56, '#334155');
      r(ctx, 27, 26, 106, 4, '#FFFFFF'); r(ctx, 27, 46, 106, 2, '#FFFFFF');
      for (let x = 32; x < 132; x += 10) r(ctx, x, 28, 1, 20, '#FFFFFF');
      for (let y = 34; y < 46; y += 6) r(ctx, 27, y, 106, 1, '#FFFFFF');
      // Classic yellow-blue-white volleyball soaring above net!
      circle(ctx, 84, 18, 12, '#FFFFFF');
      circle(ctx, 84, 18, 12, 'rgba(0,0,0,0)');
      ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(84, 18, 9, 0.2, 2.2); ctx.stroke();
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(84, 18, 9, 2.5, 4.5); ctx.stroke();
      return true;
    }
    case 'badminton_shuttle': {
      r(ctx, 0, 0, W, 62, '#16A34A'); r(ctx, 0, 62, W, 38, '#15803D');
      // White badminton court lines
      r(ctx, 0, 74, W, 3, '#FFFFFF'); r(ctx, 80, 62, 3, 38, '#FFFFFF');
      // Wooden-blue badminton racket angled across left
      ctx.save(); ctx.translate(58, 52); ctx.rotate(-0.6);
      r(ctx, -3, 14, 6, 28, '#09090B'); r(ctx, -2, -4, 4, 20, '#CBD5E1');
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, -18, 14, 18, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i += 4) {
        ctx.beginPath(); ctx.moveTo(i, -34); ctx.lineTo(i, -2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-12, -18 + i); ctx.lineTo(12, -18 + i); ctx.stroke();
      }
      ctx.restore();
      // White feathered shuttlecock zooming right!
      poly(ctx, [[104, 34], [126, 18], [134, 36]], '#FFFFFF', '#94A3B8');
      circle(ctx, 102, 36, 5, '#FACC15'); r(ctx, 105, 31, 4, 7, '#DC2626');
      return true;
    }
    case 'kendo_bamboo': {
      r(ctx, 0, 0, W, 68, '#FEF3C7'); r(ctx, 0, 68, W, 32, '#B45309');
      for (let y = 74; y < 100; y += 8) r(ctx, 0, y, W, 1, '#78350F');
      // Hanging Japanese dojo banner
      r(ctx, 14, 8, 22, 42, '#FFFFFF'); label(ctx, '剣', 25, 22, '#09090B', 11); label(ctx, '道', 25, 38, '#09090B', 11);
      // Indigo protective Men helmet mask on right
      r(ctx, 92, 26, 40, 44, '#1E3A8A'); r(ctx, 96, 36, 32, 22, '#CBD5E1');
      for (let y = 38; y < 56; y += 4) r(ctx, 96, y, 32, 2, '#0F172A');
      r(ctx, 98, 44, 28, 3, '#DC2626');
      // Twin golden bamboo shinai practice swords crossed!
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(42, 74); ctx.lineTo(82, 16); ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(44, 72); ctx.lineTo(52, 58); ctx.stroke();
      return true;
    }
    case 'judo_tatami': {
      r(ctx, 0, 0, W, 56, '#E2E8F0');
      // Classic green & red tournament tatami mat floor
      r(ctx, 0, 56, W, 44, '#16A34A');
      r(ctx, 14, 62, 132, 32, '#DC2626'); r(ctx, 22, 66, 116, 24, '#22C55E');
      // Crisp white Judo gi uniform jacket with black belt (obi) displayed!
      poly(ctx, [[56, 24], [104, 24], [116, 56], [100, 60], [96, 44], [96, 78], [64, 78], [64, 44], [60, 60], [44, 56]], '#FFFFFF', '#94A3B8');
      // V-collar crossover
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(70, 24); ctx.lineTo(86, 56); ctx.stroke();
      // Bold black belt tied neatly around waist
      r(ctx, 64, 54, 32, 6, '#09090B');
      poly(ctx, [[76, 58], [68, 72], [74, 74], [80, 60]], '#09090B');
      poly(ctx, [[82, 58], [92, 72], [86, 74], [80, 60]], '#09090B');
      return true;
    }
    case 'ski_slope': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 54);
      cloud(ctx, 18, 12, 26);
      // Giant sunlit snow mountain slope
      poly(ctx, [[0, 22], [160, 74], [160, 100], [0, 100]], '#F8FAFC');
      poly(ctx, [[0, 38], [160, 90], [160, 100], [0, 100]], '#BAE6FD');
      connectedTree(ctx, 134, 62, '#14532D', '#052E16', '#FFFFFF', 28);
      // Dynamic alpine skier carving down with bright red jacket & skis!
      r(ctx, 48, 60, 48, 4, '#09090B'); // skis
      r(ctx, 52, 64, 46, 4, '#1E293B');
      r(ctx, 62, 42, 18, 20, '#DC2626'); // jacket
      circle(ctx, 74, 36, 7, '#FDE68A'); r(ctx, 67, 30, 14, 5, '#0284C7'); // helmet & goggles
      r(ctx, 76, 35, 7, 3, '#FACC15');
      // Ski poles trailing
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(64, 48); ctx.lineTo(42, 62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(78, 48); ctx.lineTo(54, 66); ctx.stroke();
      return true;
    }

    // ── 12. CLOTHING (5) ──
    case 'yukata_summer': {
      r(ctx, 0, 0, W, 68, '#1E1B4B'); r(ctx, 0, 68, W, 32, '#92400E');
      // Soft glowing night lanterns backdrop
      circle(ctx, 22, 18, 6, '#FEF08A'); circle(ctx, 138, 22, 6, '#F472B6');
      // Hanging summer blue indigo yukata with white flower print
      poly(ctx, [[54, 18], [106, 18], [128, 48], [106, 54], [102, 40], [102, 86], [58, 86], [58, 40], [54, 54], [32, 48]], '#1D4ED8', '#FFFFFF');
      // White floral patterns
      circle(ctx, 68, 30, 4, '#FFFFFF'); circle(ctx, 90, 74, 4, '#FBCFE8'); circle(ctx, 66, 70, 3, '#BAE6FD');
      // Bright yellow-red obi sash around waist
      r(ctx, 58, 48, 44, 12, '#FACC15'); r(ctx, 74, 48, 12, 12, '#DC2626');
      return true;
    }
    case 'scarf_winter': {
      sky(ctx, '#1E293B', '#334155', '#64748B', 68);
      r(ctx, 0, 68, W, 32, '#E0F2FE');
      // Falling winter snowflakes
      const fl = [[20, 14], [48, 26], [124, 18], [142, 44], [28, 52]];
      for (const [fx, fy] of fl) r(ctx, fx, fy, 3, 3, '#FFFFFF');
      // Cozy knit red-and-white striped winter scarf draped gracefully!
      poly(ctx, [[32, 34], [124, 34], [128, 52], [28, 52]], '#DC2626');
      for (let i = 0; i < 6; i++) r(ctx, 36 + i * 15, 34, 6, 18, '#FFFFFF');
      // Hanging trailing tail + tassels
      r(ctx, 90, 50, 22, 34, '#B91C1C'); r(ctx, 90, 62, 22, 6, '#FFFFFF'); r(ctx, 90, 74, 22, 4, '#FEF08A');
      for (let i = 0; i < 5; i++) r(ctx, 91 + i * 4.5, 84, 2, 7, '#F8FAFC');
      return true;
    }
    case 'glasses_frame': {
      r(ctx, 0, 0, W, H, '#E0F2FE');
      r(ctx, 0, 70, W, 30, '#CBD5E1');
      // Sleek dark-rimmed eyeglasses in crisp frontal close-up
      // Left & right lens frames
      r(ctx, 20, 32, 48, 34, '#18181B'); r(ctx, 25, 37, 38, 24, '#BAE6FD');
      r(ctx, 92, 32, 48, 34, '#18181B'); r(ctx, 97, 37, 38, 24, '#BAE6FD');
      // Diagonal white glass glints!
      poly(ctx, [[28, 58], [38, 37], [46, 37], [36, 58]], '#FFFFFF');
      poly(ctx, [[100, 58], [110, 37], [118, 37], [108, 58]], '#FFFFFF');
      // Center nose bridge & side hinges
      r(ctx, 68, 36, 24, 6, '#18181B');
      r(ctx, 12, 34, 8, 6, '#FACC15'); r(ctx, 140, 34, 8, 6, '#FACC15');
      return true;
    }
    case 'watch_wrist': {
      r(ctx, 0, 0, W, H, '#0F172A');
      r(ctx, 0, 0, W, 24, '#1E293B'); r(ctx, 0, 76, W, 24, '#1E293B');
      // Rich brown leather watch strap vertical
      r(ctx, 64, 0, 32, 100, '#78350F'); r(ctx, 68, 0, 24, 100, '#92400E');
      r(ctx, 78, 12, 4, 4, '#FDE68A'); r(ctx, 78, 86, 4, 4, '#FDE68A');
      // Gleaming gold-silver circular watch bezel & crisp dial!
      circle(ctx, 80, 50, 26, '#FACC15'); circle(ctx, 80, 50, 22, '#FFFFFF');
      // Crown button
      r(ctx, 105, 46, 6, 8, '#FACC15');
      // Hour ticks
      r(ctx, 79, 30, 2, 5, '#09090B'); r(ctx, 79, 65, 2, 5, '#09090B');
      r(ctx, 60, 49, 5, 2, '#09090B'); r(ctx, 95, 49, 5, 2, '#09090B');
      // Clock hands showing 10:10
      ctx.strokeStyle = '#09090B'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(80, 50); ctx.lineTo(68, 40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(80, 50); ctx.lineTo(94, 38); ctx.stroke();
      circle(ctx, 80, 50, 2.5, '#DC2626');
      return true;
    }
    case 'backpack_school': {
      r(ctx, 0, 0, W, 68, '#FEF3C7'); r(ctx, 0, 68, W, 32, '#B45309');
      // Classic iconic Japanese red randoseru school backpack!
      r(ctx, 50, 20, 60, 60, '#991B1B');
      r(ctx, 52, 22, 56, 50, '#DC2626'); r(ctx, 52, 22, 56, 6, '#F87171');
      // Rounded flap + brass lock clasp
      r(ctx, 52, 52, 56, 20, '#B91C1C'); r(ctx, 76, 68, 8, 8, '#FACC15');
      // Side buckle strap & handle
      r(ctx, 44, 34, 8, 36, '#7F1D1D'); r(ctx, 108, 34, 8, 36, '#7F1D1D');
      r(ctx, 70, 14, 20, 6, '#991B1B'); r(ctx, 72, 16, 16, 4, '#FEF3C7');
      // Cute yellow safety charm on side!
      circle(ctx, 114, 52, 5, '#FACC15');
      return true;
    }

    // ── 13. PROFESSIONS (5) ──
    case 'nurse_hospital': {
      r(ctx, 0, 0, W, 70, '#E0F2FE'); r(ctx, 0, 70, W, 30, '#CBD5E1');
      // Hospital wall red cross badge
      r(ctx, 20, 16, 22, 22, '#FFFFFF');
      r(ctx, 28, 19, 6, 16, '#EF4444'); r(ctx, 23, 24, 16, 6, '#EF4444');
      // Caring nurse character with cap & stethoscope
      r(ctx, 64, 48, 32, 34, '#FFFFFF'); r(ctx, 64, 48, 32, 4, '#F472B6');
      r(ctx, 68, 82, 10, 10, '#F1F5F9'); r(ctx, 82, 82, 10, 10, '#F1F5F9');
      circle(ctx, 80, 34, 12, '#FDBA74');
      r(ctx, 68, 20, 24, 8, '#FFFFFF'); r(ctx, 78, 21, 4, 6, '#EF4444'); r(ctx, 77, 22, 6, 4, '#EF4444'); // nurse cap
      r(ctx, 74, 32, 3, 3, '#09090B'); r(ctx, 83, 32, 3, 3, '#09090B');
      // Pink clipboard held neatly
      r(ctx, 98, 52, 18, 22, '#EC4899'); r(ctx, 100, 56, 14, 14, '#FFFFFF');
      return true;
    }
    case 'farmer_field': {
      sky(ctx, '#0284C7', '#7DD3FC', '#E0F2FE', 54);
      circle(ctx, 134, 16, 9, '#FEF08A');
      // Lush golden terraced rice fields
      r(ctx, 0, 54, W, 46, '#65A30D');
      for (let i = 0; i < 6; i++) r(ctx, 0, 62 + i * 7, W, 2, '#4D7C0F');
      // Friendly farmer wearing woven straw hat & boots!
      r(ctx, 66, 48, 28, 28, '#2563EB'); r(ctx, 66, 48, 28, 8, '#F8FAFC');
      r(ctx, 68, 76, 10, 12, '#1E293B'); r(ctx, 82, 76, 10, 12, '#1E293B');
      circle(ctx, 80, 38, 10, '#FDBA74');
      // Iconic straw cone hat (sugegasa)
      poly(ctx, [[56, 34], [80, 16], [104, 34]], '#FACC15', '#B45309');
      r(ctx, 75, 36, 3, 3, '#09090B'); r(ctx, 83, 36, 3, 3, '#09090B');
      // Holding golden rice sheaves / shovel
      r(ctx, 48, 36, 4, 42, '#78350F'); r(ctx, 44, 72, 12, 8, '#94A3B8');
      return true;
    }
    case 'astronaut_space': {
      r(ctx, 0, 0, W, H, '#020617');
      for (let i = 0; i < 24; i++) r(ctx, (i * 29) % W, (i * 17) % 86, 2, 2, i % 4 === 0 ? '#FDE047' : '#FFFFFF');
      // Blue planet Earth curving behind
      circle(ctx, 134, 86, 42, '#0284C7'); circle(ctx, 120, 74, 14, '#22C55E');
      // Detailed white spacesuit astronaut floating!
      r(ctx, 56, 42, 34, 34, '#F8FAFC'); r(ctx, 46, 44, 10, 22, '#E2E8F0'); r(ctx, 90, 44, 10, 22, '#E2E8F0');
      r(ctx, 64, 50, 18, 12, '#94A3B8'); r(ctx, 66, 52, 4, 4, '#EF4444'); r(ctx, 74, 52, 4, 4, '#38BDF8');
      // Big spherical helmet & gleaming golden visor!
      circle(ctx, 73, 28, 15, '#FFFFFF'); circle(ctx, 75, 28, 11, '#F59E0B');
      circle(ctx, 71, 24, 3, '#FEF08A');
      // Life support backpack
      r(ctx, 48, 38, 10, 32, '#CBD5E1');
      // Floating boots
      r(ctx, 56, 76, 12, 10, '#64748B'); r(ctx, 76, 74, 12, 10, '#64748B');
      return true;
    }
    case 'musician_stage': {
      r(ctx, 0, 0, W, 68, '#1E1B4B'); r(ctx, 0, 68, W, 32, '#4C1D95');
      // Radiant spotlight beam
      poly(ctx, [[64, 0], [96, 0], [116, 86], [44, 86]], 'rgba(250,204,21,0.22)');
      // Stylish stage performer playing electric guitar!
      r(ctx, 68, 42, 24, 28, '#DC2626'); r(ctx, 68, 70, 10, 14, '#09090B'); r(ctx, 82, 70, 10, 14, '#09090B');
      circle(ctx, 80, 30, 10, '#FDBA74'); r(ctx, 70, 18, 20, 10, '#09090B');
      r(ctx, 74, 28, 12, 4, '#09090B'); // sunglasses
      // Bright yellow electric guitar across torso
      poly(ctx, [[64, 54], [88, 48], [94, 62], [68, 66]], '#FACC15');
      r(ctx, 88, 48, 24, 4, '#78350F');
      // Floating musical notes
      label(ctx, '♪', 44, 26, '#F472B6', 14); label(ctx, '♫', 118, 22, '#38BDF8', 14);
      return true;
    }
    case 'engineer_desk': {
      r(ctx, 0, 0, W, 68, '#1E293B'); r(ctx, 0, 68, W, 32, '#475569');
      // Blueprint grid board on wall
      r(ctx, 18, 10, 66, 38, '#1D4ED8');
      ctx.strokeStyle = '#93C5FD'; ctx.lineWidth = 1;
      ctx.strokeRect(24, 16, 26, 26); ctx.beginPath(); ctx.arc(64, 29, 10, 0, Math.PI * 2); ctx.stroke();
      // Engineer wearing crisp yellow hardhat & vest
      r(ctx, 94, 46, 28, 26, '#F97316'); r(ctx, 100, 46, 4, 26, '#FEF08A'); r(ctx, 112, 46, 4, 26, '#FEF08A');
      circle(ctx, 108, 34, 10, '#FDBA74');
      // Iconic yellow safety helmet!
      r(ctx, 96, 20, 24, 10, '#FACC15'); r(ctx, 93, 28, 30, 4, '#EAB308');
      r(ctx, 103, 32, 3, 3, '#09090B'); r(ctx, 111, 32, 3, 3, '#09090B');
      // Glowing monitor on desk
      r(ctx, 30, 48, 42, 22, '#09090B'); r(ctx, 33, 51, 36, 16, '#0F172A');
      r(ctx, 36, 55, 22, 2, '#22D3EE'); r(ctx, 36, 60, 28, 2, '#4ADE80');
      return true;
    }

    // ── 14. MUSIC & ART (5) ──
    case 'violin_bow': {
      r(ctx, 0, 0, W, H, '#450A0A');
      r(ctx, 16, 12, 128, 76, '#7F1D1D');
      // Rich mahogany violin body angled cleanly
      ctx.save(); ctx.translate(80, 50); ctx.rotate(-0.4);
      circle(ctx, -18, 0, 18, '#B45309'); circle(ctx, 10, 0, 15, '#D97706');
      r(ctx, -18, -11, 28, 22, '#D97706');
      r(ctx, 20, -4, 34, 8, '#451A03'); r(ctx, 52, -6, 8, 12, '#78350F');
      // F-holes & gleaming strings
      r(ctx, -20, -8, 14, 2, '#09090B'); r(ctx, -20, 6, 14, 2, '#09090B');
      r(ctx, -26, -1, 78, 1, '#FEF08A'); r(ctx, -26, 2, 78, 1, '#FEF08A');
      ctx.restore();
      // Wooden bow crossing diagonally
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(30, 82); ctx.lineTo(132, 22); ctx.stroke();
      return true;
    }
    case 'flute_silver': {
      r(ctx, 0, 0, W, H, '#1E1B4B');
      // Subtle floating music staff lines
      for (let i = 0; i < 5; i++) r(ctx, 0, 22 + i * 7, W, 1, 'rgba(255,255,255,0.2)');
      // Gleaming silver concert flute diagonal
      ctx.save(); ctx.translate(80, 50); ctx.rotate(-0.22);
      r(ctx, -64, -6, 128, 12, '#CBD5E1'); r(ctx, -64, -6, 128, 3, '#FFFFFF'); r(ctx, -64, 3, 128, 3, '#64748B');
      // Keys & embouchure mouthpiece
      r(ctx, -46, -8, 10, 4, '#475569');
      for (let i = 0; i < 8; i++) circle(ctx, -18 + i * 10, 0, 3.5, '#F8FAFC');
      ctx.restore();
      label(ctx, '♪', 36, 28, '#38BDF8', 14); label(ctx, '♫', 124, 68, '#FACC15', 14);
      return true;
    }
    case 'origami_crane': {
      r(ctx, 0, 0, W, 72, '#FCE7F3'); r(ctx, 0, 72, W, 28, '#FBCFE8');
      // Iconic crisp folded red origami paper crane (orizuru)!
      // Body & wide wings
      poly(ctx, [[56, 54], [80, 42], [108, 54], [80, 70]], '#DC2626');
      poly(ctx, [[72, 48], [32, 16], [84, 38]], '#EF4444', '#991B1B'); // left wing
      poly(ctx, [[86, 48], [134, 14], [104, 52]], '#F87171', '#991B1B'); // right wing
      // Graceful neck & beak
      poly(ctx, [[58, 56], [38, 32], [44, 30], [64, 52]], '#DC2626');
      poly(ctx, [[38, 32], [28, 38], [42, 37]], '#B91C1C');
      // Tail
      poly(ctx, [[104, 52], [132, 72], [122, 72], [96, 58]], '#B91C1C');
      return true;
    }
    case 'calligraphy_brush': {
      r(ctx, 0, 0, W, H, '#E7E5E4');
      // White vertical washi calligraphy sheet (hanshi)
      r(ctx, 44, 8, 72, 84, '#FFFFFF');
      r(ctx, 44, 8, 72, 2, '#D6D3D1');
      // Crisp Japanese brush kanji '和' (harmony) drawn neatly
      label(ctx, '和', 80, 52, '#09090B', 42);
      // Black inkstone (suzuri) on right
      r(ctx, 124, 52, 26, 36, '#18181B'); r(ctx, 128, 56, 18, 22, '#09090B');
      // Bamboo calligraphy brush resting diagonally
      ctx.strokeStyle = '#92400E'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(10, 74); ctx.lineTo(54, 34); ctx.stroke();
      poly(ctx, [[50, 30], [60, 26], [56, 38]], '#09090B');
      return true;
    }
    case 'pottery_vase': {
      r(ctx, 0, 0, W, 70, '#FEF3C7'); r(ctx, 0, 70, W, 30, '#78350F');
      // Traditional Japanese indigo-cream ceramic vase (tsubo)
      poly(ctx, [[64, 16], [96, 16], [92, 28], [108, 48], [100, 76], [60, 76], [52, 48], [68, 28]], '#F8FAFC', '#1E3A8A');
      // Cobalt wave glaze band around middle
      r(ctx, 56, 44, 48, 14, '#1D4ED8'); r(ctx, 58, 48, 44, 4, '#38BDF8');
      r(ctx, 64, 16, 32, 5, '#1E3A8A');
      // Cute red plum blossom branch arranged inside!
      ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(80, 16); ctx.lineTo(66, 2); ctx.stroke();
      circle(ctx, 68, 8, 4, '#EC4899'); circle(ctx, 90, 10, 4, '#F472B6');
      return true;
    }

    // ── 15. TECHNOLOGY (5) ──
    case 'drone_flying': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 70);
      cloud(ctx, 20, 18, 26); cloud(ctx, 114, 14, 24);
      r(ctx, 0, 70, W, 30, '#16A34A');
      // Quadcopter camera drone hovering in crisp sky!
      r(ctx, 32, 36, 96, 6, '#334155');
      // 4 spinning rotor blurs
      r(ctx, 20, 26, 28, 4, 'rgba(255,255,255,0.8)'); r(ctx, 32, 28, 4, 8, '#09090B');
      r(ctx, 112, 26, 28, 4, 'rgba(255,255,255,0.8)'); r(ctx, 124, 28, 4, 8, '#09090B');
      // Central white aero chassis + cyan status LEDs + hanging lens camera
      r(ctx, 62, 30, 36, 18, '#F8FAFC'); r(ctx, 62, 30, 36, 4, '#FFFFFF');
      r(ctx, 66, 42, 6, 3, '#22D3EE'); r(ctx, 88, 42, 6, 3, '#4ADE80');
      r(ctx, 72, 48, 16, 12, '#1E293B'); circle(ctx, 80, 54, 4, '#38BDF8');
      return true;
    }
    case 'headphones_audio': {
      r(ctx, 0, 0, W, H, '#1E1B4B');
      // Glowing equalizer bars backdrop
      const cols = ['#22D3EE', '#A855F7', '#EC4899', '#FACC15'];
      for (let i = 0; i < 10; i++) {
        const bh = 16 + ((i * 19) % 44);
        r(ctx, 10 + i * 14, 92 - bh, 8, bh, cols[i % cols.length]);
      }
      // Crisp over-ear studio headphones centerpiece
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(80, 48, 30, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(80, 48, 30, Math.PI, 0); ctx.stroke();
      // Left & right earcups
      r(ctx, 42, 44, 18, 30, '#09090B'); r(ctx, 44, 48, 14, 22, '#22D3EE');
      r(ctx, 100, 44, 18, 30, '#09090B'); r(ctx, 102, 48, 14, 22, '#EC4899');
      return true;
    }
    case 'smartwatch_tech': {
      r(ctx, 0, 0, W, H, '#0F172A');
      // Sleek matte silicone band
      r(ctx, 64, 0, 32, 100, '#334155');
      // Rounded glossy black smartwatch face
      r(ctx, 50, 22, 60, 56, '#CBD5E1'); r(ctx, 54, 26, 52, 48, '#09090B');
      // Digital clock + glowing fitness ring!
      ctx.strokeStyle = '#22D3EE'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(80, 50, 16, -1.5, 3.2); ctx.stroke();
      ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(80, 50, 11, -1.5, 2.2); ctx.stroke();
      label(ctx, '09:41', 80, 50, '#FFFFFF', 7);
      r(ctx, 110, 40, 4, 10, '#F97316');
      return true;
    }
    case 'vr_headset': {
      r(ctx, 0, 0, W, H, '#09090B');
      // Futuristic purple-cyan grid floor horizon
      r(ctx, 0, 62, W, 38, '#1E1B4B');
      for (let y = 66; y < 100; y += 8) r(ctx, 0, y, W, 1, '#E879F9');
      for (let x = 0; x < W; x += 20) r(ctx, x, 62, 1, 38, '#22D3EE');
      // Sleek glowing VR headset visor centerpiece
      r(ctx, 26, 28, 108, 42, '#F8FAFC'); r(ctx, 26, 28, 108, 5, '#FFFFFF');
      r(ctx, 32, 34, 96, 30, '#09090B');
      // Neon dual optical lens glow
      circle(ctx, 58, 49, 10, '#22D3EE'); circle(ctx, 102, 49, 10, '#EC4899');
      r(ctx, 42, 42, 76, 3, 'rgba(255,255,255,0.65)');
      // Nose bridge arch
      poly(ctx, [[72, 70], [80, 58], [88, 70]], '#09090B');
      return true;
    }
    case 'solar_panel': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 58);
      circle(ctx, 128, 18, 11, '#FEF08A'); circle(ctx, 128, 18, 17, 'rgba(254,240,138,0.35)');
      // Bright sunbeams onto solar panels
      poly(ctx, [[122, 26], [88, 56], [104, 56]], 'rgba(254,240,138,0.28)');
      r(ctx, 0, 58, W, 42, '#16A34A');
      // Tilted gleaming photovoltaic solar panel array!
      r(ctx, 72, 74, 10, 20, '#475569');
      poly(ctx, [[22, 76], [42, 42], [134, 42], [116, 76]], '#0F172A', '#CBD5E1');
      // Crisp blue silicon cells grid
      for (let i = 1; i < 4; i++) {
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(22 + i * 24, 76); ctx.lineTo(42 + i * 24, 42); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(32, 59); ctx.lineTo(125, 59); ctx.stroke();
      // White glossy sunlight reflection
      poly(ctx, [[48, 44], [62, 44], [46, 74], [32, 74]], 'rgba(255,255,255,0.2)');
      return true;
    }

    default:
      return drawPack3FlashcardScene(ctx, scene);
  }
}
