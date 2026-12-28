// Pack 3: Crisp, richly detailed 160x100 procedural pixel scenes for the 10 new categories
import { drawPack4FlashcardScene } from './pixelFlashcardArtPack4';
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

function sky(ctx: CanvasRenderingContext2D, top: string, mid: string, bot: string, splitY = 66) {
  const g = ctx.createLinearGradient(0, 0, 0, splitY);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, splitY);
}

function tabletop(ctx: CanvasRenderingContext2D, bgTop: string, bgBot: string, woodTop: string, woodFront: string, y = 62) {
  sky(ctx, bgTop, bgBot, bgBot, y);
  r(ctx, 0, y, W, H - y, woodFront);
  r(ctx, 0, y, W, 8, woodTop);
  r(ctx, 0, y, W, 2, 'rgba(255,255,255,0.22)');
  r(ctx, 0, y + 8, W, 2, 'rgba(0,0,0,0.18)');
}

export function drawPack3FlashcardScene(ctx: CanvasRenderingContext2D, scene: string): boolean {
  switch (scene) {
    // -------- SEASONS (PURE) --------
    case 'four_seasons_wheel': {
      // 4 crisp vertical quadrants: Spring sakura | Summer sun/ocean | Autumn maple | Winter snow!
      r(ctx, 0, 0, 40, H, '#FCE7F3');
      r(ctx, 40, 0, 40, H, '#38BDF8');
      r(ctx, 80, 0, 40, H, '#FED7AA');
      r(ctx, 120, 0, 40, H, '#E0F2FE');
      // Ground strips
      r(ctx, 0, 74, 40, 26, '#86EFAC');
      r(ctx, 40, 74, 40, 26, '#0284C7');
      r(ctx, 80, 74, 40, 26, '#EA580C');
      r(ctx, 120, 74, 40, 26, '#F8FAFC');
      // Spring blossom branch & petals
      r(ctx, 16, 48, 8, 28, '#78350F');
      circle(ctx, 20, 38, 15, '#F472B6'); circle(ctx, 16, 34, 8, '#FBCFE8');
      r(ctx, 8, 56, 3, 3, '#F9A8D4'); r(ctx, 29, 52, 3, 3, '#F472B6');
      // Summer sun + wave
      circle(ctx, 60, 28, 12, '#FACC15'); circle(ctx, 60, 28, 16, 'rgba(254,240,138,0.4)');
      r(ctx, 44, 72, 32, 3, '#FFFFFF'); r(ctx, 48, 82, 24, 3, '#BAE6FD');
      // Autumn maple tree
      r(ctx, 96, 48, 8, 28, '#78350F');
      circle(ctx, 100, 38, 14, '#DC2626'); circle(ctx, 105, 34, 8, '#F59E0B');
      r(ctx, 88, 60, 3, 3, '#EA580C'); r(ctx, 109, 58, 3, 3, '#B91C1C');
      // Winter snowman & snow
      circle(ctx, 140, 66, 9, '#FFFFFF'); circle(ctx, 140, 52, 6, '#FFFFFF');
      r(ctx, 138, 50, 2, 2, '#18181B'); r(ctx, 142, 50, 2, 2, '#18181B'); r(ctx, 139, 53, 4, 2, '#F97316');
      r(ctx, 128, 22, 3, 3, '#FFFFFF'); r(ctx, 148, 32, 3, 3, '#FFFFFF'); r(ctx, 134, 38, 2, 2, '#FFFFFF');
      // Crisp white dividers
      r(ctx, 39, 0, 2, H, '#FFFFFF'); r(ctx, 79, 0, 2, H, '#FFFFFF'); r(ctx, 119, 0, 2, H, '#FFFFFF');
      return true;
    }

    // -------- FRUITS (果物) --------
    case 'apple_red': {
      tabletop(ctx, '#FEF3C7', '#FDE68A', '#D97706', '#92400E', 66);
      // Soft shadow
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(80, 74, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Plump glossy red apple
      circle(ctx, 72, 50, 20, '#DC2626'); circle(ctx, 88, 50, 20, '#B91C1C');
      circle(ctx, 80, 54, 18, '#DC2626');
      // Highlight shine
      circle(ctx, 68, 42, 6, '#FCA5A5'); r(ctx, 65, 38, 4, 7, '#FFFFFF');
      // Stem & crisp leaf
      r(ctx, 78, 22, 4, 12, '#78350F');
      poly(ctx, [[82, 26], [98, 20], [92, 32]], '#16A34A', '#14532D');
      r(ctx, 84, 26, 8, 2, '#4ADE80');
      // Small sliced half beside
      circle(ctx, 118, 66, 12, '#DC2626'); circle(ctx, 118, 66, 9, '#FEF9C3');
      r(ctx, 116, 65, 2, 3, '#78350F'); r(ctx, 120, 65, 2, 3, '#78350F');
      return true;
    }
    case 'orange_mikan': {
      tabletop(ctx, '#E0F2FE', '#BAE6FD', '#B45309', '#78350F', 66);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(78, 74, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Main tangerine (mikan)
      circle(ctx, 74, 52, 21, '#F97316'); circle(ctx, 74, 52, 18, '#FB923C');
      r(ctx, 64, 40, 5, 5, '#FED7AA'); r(ctx, 84, 56, 2, 2, '#EA580C'); r(ctx, 76, 62, 2, 2, '#EA580C');
      circle(ctx, 74, 31, 4, '#16A34A');
      poly(ctx, [[76, 30], [94, 22], [88, 34]], '#15803D');
      // Smaller companion mikan
      circle(ctx, 108, 60, 14, '#EA580C'); circle(ctx, 108, 60, 12, '#FB923C');
      circle(ctx, 108, 47, 3, '#16A34A');
      return true;
    }
    case 'strawberry_red': {
      tabletop(ctx, '#FCE7F3', '#FBCFE8', '#D97706', '#92400E', 66);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(80, 74, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Big plump heart-shaped strawberry
      poly(ctx, [[80, 74], [58, 52], [58, 36], [70, 30], [90, 30], [102, 36], [102, 52]], '#E11D48', '#9F1239');
      // Bright seeds
      const seeds: [number, number][] = [[66,42],[76,40],[86,42],[94,44],[68,52],[80,50],[90,54],[74,62],[84,62],[80,68]];
      for (const [sx, sy] of seeds) r(ctx, sx, sy, 2, 3, '#FEF08A');
      // Green crown calyx
      poly(ctx, [[60, 34], [72, 24], [80, 32], [88, 24], [100, 34], [88, 38], [80, 35], [72, 38]], '#16A34A');
      r(ctx, 78, 18, 4, 8, '#15803D');
      // Gloss
      r(ctx, 64, 38, 3, 9, '#FDA4AF');
      return true;
    }
    case 'banana_yellow': {
      tabletop(ctx, '#ECFCCB', '#D9F99D', '#B45309', '#78350F', 66);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(82, 74, 36, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Bunch of 3 curved yellow bananas!
      const drawBanana = (ox: number, oy: number, col: string) => {
        ctx.strokeStyle = '#854D0E'; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ox, oy, 32, 0.35, 2.05); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(ox, oy, 32, 0.38, 2.02); ctx.stroke();
        ctx.strokeStyle = '#FEF9C3'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ox, oy, 29, 0.5, 1.85); ctx.stroke();
      };
      drawBanana(72, 32, '#EAB308');
      drawBanana(82, 36, '#FACC15');
      drawBanana(92, 40, '#FDE047');
      // Brown stem crown
      r(ctx, 98, 42, 10, 8, '#78350F'); r(ctx, 101, 36, 5, 8, '#451A03');
      return true;
    }

    // -------- VEGETABLES (野菜) --------
    case 'carrot_orange': {
      tabletop(ctx, '#ECFDF5', '#D1FAE5', '#A16207', '#713F12', 66);
      // Leafy green tops
      poly(ctx, [[56, 48], [26, 28], [38, 44], [20, 48], [40, 56]], '#16A34A');
      poly(ctx, [[58, 48], [34, 20], [48, 38]], '#22C55E');
      // Crisp tapered orange carrot
      poly(ctx, [[56, 38], [134, 62], [52, 66]], '#EA580C', '#9A3412');
      poly(ctx, [[58, 42], [126, 61], [56, 54]], '#FB923C');
      // Horizontal ridge ticks
      r(ctx, 72, 46, 2, 11, '#C2410C'); r(ctx, 90, 52, 2, 9, '#C2410C'); r(ctx, 106, 56, 2, 6, '#C2410C');
      return true;
    }
    case 'daikon_white': {
      tabletop(ctx, '#FEF9C3', '#FEF08A', '#B45309', '#78350F', 66);
      // Lush green leaves left side
      poly(ctx, [[58, 52], [22, 32], [38, 48], [18, 54], [38, 60], [26, 72], [58, 60]], '#16A34A');
      r(ctx, 28, 44, 18, 3, '#4ADE80'); r(ctx, 26, 56, 20, 3, '#4ADE80');
      // Plump creamy-white Japanese daikon radish
      poly(ctx, [[54, 42], [128, 50], [138, 56], [128, 62], [54, 70]], '#F8FAFC', '#CBD5E1');
      r(ctx, 56, 44, 16, 22, '#D9F99D'); // signature light-green shoulder
      r(ctx, 72, 48, 52, 4, '#FFFFFF');
      r(ctx, 84, 58, 12, 2, '#CBD5E1'); r(ctx, 108, 55, 8, 2, '#CBD5E1');
      return true;
    }
    case 'eggplant_purple': {
      tabletop(ctx, '#F3E8FF', '#E9D5FF', '#B45309', '#78350F', 66);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(82, 74, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Glossy deep-purple eggplant
      circle(ctx, 98, 54, 18, '#4C1D95');
      poly(ctx, [[48, 44], [98, 36], [102, 70], [44, 58]], '#581C87');
      circle(ctx, 98, 54, 15, '#6B21A8');
      r(ctx, 58, 44, 36, 4, '#A855F7'); r(ctx, 64, 42, 24, 3, '#E9D5FF');
      // Green calyx star cap
      poly(ctx, [[34, 48], [52, 34], [58, 46], [56, 62], [44, 58]], '#15803D');
      r(ctx, 28, 46, 10, 5, '#166534');
      return true;
    }
    case 'tomato_red': {
      tabletop(ctx, '#ECFCCB', '#FEF9C3', '#A16207', '#713F12', 66);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(80, 74, 28, 6, 0, 0, Math.PI * 2); ctx.fill();
      circle(ctx, 72, 52, 20, '#DC2626'); circle(ctx, 88, 52, 20, '#B91C1C');
      circle(ctx, 80, 52, 21, '#EF4444');
      circle(ctx, 68, 42, 6, '#FCA5A5'); r(ctx, 66, 39, 4, 6, '#FFFFFF');
      // Star stem
      poly(ctx, [[64, 34], [76, 30], [80, 22], [84, 30], [96, 34], [84, 36], [80, 42], [76, 36]], '#16A34A');
      return true;
    }
    case 'onion_bulb': {
      tabletop(ctx, '#FEF3C7', '#FDE68A', '#92400E', '#78350F', 66);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(80, 76, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Golden papery onion bulb with vertical stripes
      poly(ctx, [[80, 18], [90, 34], [104, 52], [98, 72], [62, 72], [56, 52], [70, 34]], '#D97706', '#78350F');
      poly(ctx, [[80, 22], [88, 36], [96, 52], [92, 68], [68, 68], [64, 52], [72, 36]], '#F59E0B');
      r(ctx, 78, 24, 4, 46, '#FCD34D'); r(ctx, 68, 42, 2, 26, '#B45309'); r(ctx, 90, 42, 2, 26, '#B45309');
      // Whiskers root
      r(ctx, 74, 72, 12, 4, '#78350F'); r(ctx, 76, 76, 2, 4, '#451A03'); r(ctx, 82, 76, 2, 4, '#451A03');
      return true;
    }

    // -------- FESTIVALS (祭り) --------
    case 'newyear_kadomatsu': {
      sky(ctx, '#0284C7', '#38BDF8', '#FEF3C7', 74);
      circle(ctx, 80, 34, 24, '#EF4444'); // rising Japanese sun
      r(ctx, 0, 74, W, 26, '#CBD5E1');
      // Twin festive kadomatsu bamboo decorations
      const drawKado = (cx: number) => {
        r(ctx, cx - 12, 54, 24, 26, '#D97706'); r(ctx, cx - 12, 64, 24, 4, '#DC2626');
        r(ctx, cx - 10, 32, 6, 24, '#16A34A'); r(ctx, cx - 3, 24, 6, 32, '#15803D'); r(ctx, cx + 4, 30, 6, 26, '#22C55E');
        // Slanted hollow cuts
        r(ctx, cx - 9, 32, 4, 3, '#FEF9C3'); r(ctx, cx - 2, 24, 4, 3, '#FEF9C3'); r(ctx, cx + 5, 30, 4, 3, '#FEF9C3');
        circle(ctx, cx - 8, 52, 5, '#14532D'); circle(ctx, cx + 8, 52, 5, '#14532D');
        circle(ctx, cx, 50, 4, '#F472B6'); // plum blossom accent
      };
      drawKado(42); drawKado(118);
      return true;
    }
    case 'bon_odori': {
      sky(ctx, '#0F172A', '#1E1B4B', '#4C1D95', 74);
      // Glowing red/white lantern festoon strings
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(80, 36, W, 18); ctx.stroke();
      for (let x = 18; x < W; x += 28) {
        const y = 26 + (Math.abs(x - 80) < 40 ? 4 : -4);
        circle(ctx, x, y, 6, x % 56 === 18 ? '#EF4444' : '#FEF08A');
        r(ctx, x - 3, y - 7, 6, 2, '#18181B');
      }
      // Wooden yagura stage tower
      r(ctx, 0, 74, W, 26, '#1C1917');
      r(ctx, 56, 48, 48, 28, '#991B1B'); r(ctx, 56, 48, 48, 5, '#FACC15');
      // Taiko drum & dancers silhouette around stage
      circle(ctx, 80, 42, 9, '#FEF3C7'); r(ctx, 73, 40, 14, 4, '#92400E');
      for (const dx of [24, 42, 118, 136]) {
        circle(ctx, dx, 66, 5, '#FDE68A'); r(ctx, dx - 5, 71, 10, 16, dx % 3 === 0 ? '#EC4899' : '#38BDF8');
        r(ctx, dx - 8, 66, 4, 8, '#FDE68A'); r(ctx, dx + 4, 62, 4, 10, '#FDE68A');
      }
      return true;
    }

    // -------- KITCHEN TOOLS (台所用品) --------
    case 'kitchen_knife': {
      tabletop(ctx, '#F1F5F9', '#E2E8F0', '#D97706', '#92400E', 58);
      // Wooden cutting board
      r(ctx, 18, 40, 124, 38, '#EAB308'); r(ctx, 18, 70, 124, 8, '#CA8A04');
      r(ctx, 24, 44, 112, 24, '#FDE68A');
      // Sleek Japanese santoku chef knife lying diagonally
      poly(ctx, [[56, 48], [126, 48], [134, 60], [56, 62]], '#CBD5E1', '#475569');
      r(ctx, 58, 50, 66, 3, '#FFFFFF');
      r(ctx, 56, 59, 76, 2, '#F8FAFC'); // razor edge
      r(ctx, 28, 49, 28, 10, '#451A03'); r(ctx, 52, 48, 5, 12, '#94A3B8'); // handle + rivets
      circle(ctx, 36, 54, 1.5, '#CBD5E1'); circle(ctx, 46, 54, 1.5, '#CBD5E1');
      return true;
    }
    case 'cooking_pot': {
      tabletop(ctx, '#FEF3C7', '#FDE68A', '#64748B', '#334155', 68);
      // Rising steam curls
      r(ctx, 64, 18, 3, 14, 'rgba(255,255,255,0.75)'); r(ctx, 79, 12, 3, 18, 'rgba(255,255,255,0.85)'); r(ctx, 94, 18, 3, 14, 'rgba(255,255,255,0.7)');
      // Pot handles
      r(ctx, 36, 44, 14, 7, '#DC2626'); r(ctx, 110, 44, 14, 7, '#DC2626');
      // Shiny steel stockpot body
      r(ctx, 46, 38, 68, 34, '#94A3B8'); r(ctx, 50, 38, 10, 32, '#E2E8F0'); r(ctx, 96, 38, 16, 32, '#64748B');
      // Lid & red knob
      r(ctx, 44, 34, 72, 6, '#CBD5E1'); r(ctx, 72, 26, 16, 8, '#DC2626'); r(ctx, 74, 28, 12, 2, '#FCA5A5');
      // Subtle burner ring underneath
      r(ctx, 50, 72, 60, 4, '#3B82F6');
      return true;
    }
    case 'frying_pan': {
      tabletop(ctx, '#FFF7ED', '#FED7AA', '#475569', '#1E293B', 68);
      // Long dark handle
      poly(ctx, [[104, 48], [148, 30], [152, 38], [108, 56]], '#18181B');
      // Heavy iron skillet pan
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.ellipse(72, 56, 42, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.ellipse(72, 52, 40, 14, 0, 0, Math.PI * 2); ctx.fill();
      // Sunny-side-up egg sizzling inside!
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(68, 52, 18, 9, 0.1, 0, Math.PI * 2); ctx.fill();
      circle(ctx, 68, 51, 7, '#FACC15'); circle(ctx, 66, 49, 2, '#FEF9C3');
      return true;
    }
    case 'rice_bowl_ceramic': {
      tabletop(ctx, '#E0F2FE', '#BAE6FD', '#D97706', '#92400E', 64);
      // Blue-and-white Japanese ceramic chawan bowl
      ctx.fillStyle = '#1E3A8A'; ctx.beginPath(); ctx.arc(80, 52, 28, 0, Math.PI); ctx.fill();
      r(ctx, 52, 48, 56, 6, '#3B82F6'); r(ctx, 54, 58, 52, 3, '#DBEAFE');
      r(ctx, 66, 76, 28, 6, '#1E40AF'); // bowl foot
      // Fluffy steamed white rice mound
      circle(ctx, 80, 44, 21, '#F8FAFC'); circle(ctx, 68, 46, 12, '#FFFFFF'); circle(ctx, 92, 46, 12, '#FFFFFF');
      r(ctx, 74, 34, 3, 2, '#E2E8F0'); r(ctx, 84, 38, 3, 2, '#E2E8F0'); r(ctx, 70, 42, 3, 2, '#E2E8F0');
      return true;
    }

    // -------- PLANTS (植物) --------
    case 'pine_tree': {
      sky(ctx, '#0284C7', '#38BDF8', '#E0F2FE', 70);
      r(ctx, 0, 70, W, 30, '#86EFAC');
      // Strong curved dark bark trunk
      r(ctx, 74, 52, 12, 28, '#78350F');
      // Classic layered Japanese pine needles (matsu)
      poly(ctx, [[80, 12], [54, 36], [106, 36]], '#166534');
      poly(ctx, [[80, 24], [44, 50], [116, 50]], '#15803D');
      poly(ctx, [[80, 38], [36, 64], [124, 64]], '#16A34A');
      r(ctx, 64, 32, 32, 3, '#4ADE80'); r(ctx, 54, 46, 52, 3, '#4ADE80');
      return true;
    }
    case 'bonsai_pot': {
      tabletop(ctx, '#FEF3C7', '#FDE68A', '#B45309', '#78350F', 66);
      // Glazed rectangular bonsai ceramic pot
      r(ctx, 48, 56, 64, 22, '#0369A1'); r(ctx, 44, 54, 72, 6, '#0284C7'); r(ctx, 54, 78, 12, 4, '#075985'); r(ctx, 94, 78, 12, 4, '#075985');
      r(ctx, 52, 56, 56, 4, '#451A03'); // soil
      // Artistic curved bonsai trunk
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(80, 56); ctx.quadraticCurveTo(64, 40, 88, 28); ctx.stroke();
      // Neatly pruned foliage pads
      circle(ctx, 62, 38, 12, '#15803D'); circle(ctx, 62, 36, 9, '#22C55E');
      circle(ctx, 94, 26, 15, '#166534'); circle(ctx, 94, 24, 11, '#4ADE80');
      circle(ctx, 108, 38, 10, '#15803D'); circle(ctx, 108, 36, 7, '#22C55E');
      return true;
    }

    // -------- FLOWERS (花) --------
    case 'rose_red': {
      sky(ctx, '#FCE7F3', '#FBCFE8', '#FDF2F8', 80);
      r(ctx, 0, 80, W, 20, '#86EFAC');
      // Thorny green stem & leaves
      r(ctx, 78, 44, 4, 44, '#15803D');
      poly(ctx, [[78, 62], [58, 54], [64, 68]], '#16A34A');
      poly(ctx, [[82, 56], [102, 48], [96, 62]], '#22C55E');
      // Lush layered crimson rose bloom
      circle(ctx, 80, 34, 18, '#9F1239');
      circle(ctx, 72, 30, 11, '#E11D48'); circle(ctx, 88, 30, 11, '#E11D48');
      circle(ctx, 80, 40, 12, '#BE123C');
      circle(ctx, 80, 32, 9, '#F43F5E'); circle(ctx, 80, 31, 5, '#FDA4AF');
      return true;
    }
    case 'chrysanthemum': {
      sky(ctx, '#FEF9C3', '#FEF08A', '#FDE047', 80);
      r(ctx, 0, 80, W, 20, '#65A30D');
      r(ctx, 78, 48, 4, 40, '#15803D');
      // Radial golden Japanese kiku petals
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        ctx.save(); ctx.translate(80, 36); ctx.rotate(a);
        r(ctx, -3, -24, 6, 18, i % 2 === 0 ? '#F59E0B' : '#FACC15');
        ctx.restore();
      }
      circle(ctx, 80, 36, 10, '#EA580C'); circle(ctx, 80, 36, 6, '#FEF08A');
      return true;
    }
    case 'tulip_bloom': {
      sky(ctx, '#BAE6FD', '#E0F2FE', '#F0F9FF', 74);
      r(ctx, 0, 74, W, 26, '#4ADE80');
      const drawTulip = (x: number, col: string, hi: string, h: number) => {
        r(ctx, x - 2, 74 - h, 4, h, '#15803D');
        poly(ctx, [[x, 70], [x - 10, 52], [x - 3, 68]], '#16A34A');
        poly(ctx, [[x, 70], [x + 10, 52], [x + 3, 68]], '#22C55E');
        poly(ctx, [[x - 9, 74 - h], [x - 10, 60 - h], [x - 4, 66 - h], [x, 56 - h], [x + 4, 66 - h], [x + 10, 60 - h], [x + 9, 74 - h]], col);
        r(ctx, x - 4, 64 - h, 3, 8, hi);
      };
      drawTulip(46, '#EC4899', '#FBCFE8', 32);
      drawTulip(80, '#EF4444', '#FCA5A5', 38);
      drawTulip(114, '#EAB308', '#FEF08A', 30);
      return true;
    }

    // -------- SNACKS (お菓子) --------
    case 'candy_sweet': {
      tabletop(ctx, '#FCE7F3', '#EDE9FE', '#F472B6', '#BE185D', 68);
      // Twisted candy wrapper wings
      poly(ctx, [[56, 48], [30, 34], [32, 62]], '#38BDF8');
      poly(ctx, [[104, 48], [130, 34], [128, 62]], '#38BDF8');
      // Striped shiny candy sphere
      circle(ctx, 80, 48, 22, '#EC4899');
      r(ctx, 64, 34, 6, 28, '#FFFFFF'); r(ctx, 78, 27, 6, 42, '#FEF08A'); r(ctx, 92, 34, 6, 28, '#FFFFFF');
      circle(ctx, 70, 38, 4, 'rgba(255,255,255,0.85)');
      return true;
    }
    case 'ice_cream_cone': {
      sky(ctx, '#E0F2FE', '#FCE7F3', '#FEF9C3', 78);
      r(ctx, 0, 78, W, 22, '#38BDF8');
      // Crisp waffle cone
      poly(ctx, [[64, 52], [96, 52], [80, 92]], '#D97706', '#92400E');
      r(ctx, 70, 58, 20, 2, '#92400E'); r(ctx, 73, 66, 14, 2, '#92400E'); r(ctx, 76, 74, 8, 2, '#92400E');
      // Stacked scoops: matcha + vanilla + strawberry!
      circle(ctx, 80, 48, 16, '#86EFAC');
      circle(ctx, 80, 32, 15, '#F8FAFC');
      circle(ctx, 80, 18, 12, '#F472B6');
      circle(ctx, 80, 8, 4, '#DC2626'); // cherry on top
      return true;
    }
    case 'senbei_cracker': {
      tabletop(ctx, '#FEF3C7', '#FDE68A', '#78350F', '#451A03', 66);
      // Ceramic plate
      ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.ellipse(80, 62, 48, 14, 0, 0, Math.PI * 2); ctx.fill();
      // Round toasted Japanese rice crackers (senbei) with dark nori seaweed wrap!
      circle(ctx, 64, 50, 18, '#B45309'); circle(ctx, 64, 50, 16, '#D97706');
      r(ctx, 56, 48, 16, 18, '#14532D'); // nori strip
      circle(ctx, 98, 52, 18, '#92400E'); circle(ctx, 98, 52, 16, '#F59E0B');
      r(ctx, 90, 50, 16, 18, '#14532D');
      return true;
    }

    // -------- FURNITURE (家具) --------
    case 'bed_frame': {
      sky(ctx, '#EDE9FE', '#DDD6FE', '#C4B5FD', 64);
      r(ctx, 0, 64, W, 36, '#D97706'); r(ctx, 0, 64, W, 3, '#92400E');
      // Wooden headboard
      r(ctx, 22, 26, 14, 54, '#78350F'); r(ctx, 130, 48, 10, 32, '#78350F');
      // Cozy mattress, pillow & folded duvet blanket
      r(ctx, 36, 48, 94, 22, '#F8FAFC');
      r(ctx, 38, 38, 24, 12, '#FFFFFF'); r(ctx, 40, 40, 20, 4, '#E2E8F0'); // pillow
      r(ctx, 58, 46, 74, 24, '#2563EB'); r(ctx, 58, 46, 14, 24, '#93C5FD'); // blanket fold
      r(ctx, 36, 70, 94, 6, '#92400E');
      return true;
    }
    case 'wardrobe_tansu': {
      tabletop(ctx, '#FEF3C7', '#FDE68A', '#92400E', '#78350F', 74);
      // Classic wooden Japanese tansu chest of drawers
      r(ctx, 38, 16, 84, 64, '#78350F'); r(ctx, 42, 20, 76, 56, '#B45309');
      // 3 wide drawer tiers with dark iron pulls
      for (let i = 0; i < 3; i++) {
        const y = 22 + i * 18;
        r(ctx, 44, y, 72, 15, '#D97706'); r(ctx, 44, y, 72, 2, '#F59E0B');
        r(ctx, 72, y + 6, 16, 4, '#18181B');
        r(ctx, 50, y + 5, 4, 6, '#18181B'); r(ctx, 106, y + 5, 4, 6, '#18181B');
      }
      return true;
    }

    // -------- BODY PARTS (体) --------
    case 'eye_face': {
      sky(ctx, '#FEF3C7', '#FDE68A', '#FCD34D', H);
      // Clean friendly anime eye close-up
      poly(ctx, [[22, 50], [50, 26], [110, 26], [138, 50], [110, 74], [50, 74]], '#FFFFFF', '#18181B');
      // Eyebrow & thick upper lash
      r(ctx, 38, 12, 84, 6, '#18181B');
      poly(ctx, [[22, 50], [50, 24], [110, 24], [138, 50], [110, 32], [50, 32]], '#18181B');
      // Deep blue iris, pupil & glossy sparkle
      circle(ctx, 80, 50, 21, '#1D4ED8'); circle(ctx, 80, 50, 15, '#38BDF8');
      circle(ctx, 80, 50, 9, '#09090B');
      circle(ctx, 72, 42, 5, '#FFFFFF'); circle(ctx, 88, 58, 3, '#FFFFFF');
      return true;
    }
    case 'ear_side': {
      sky(ctx, '#E0F2FE', '#BAE6FD', '#7DD3FC', H);
      // Clean side profile head with jawline, neck, smooth hairline & sculpted ear
      r(ctx, 20, 68, 52, 32, '#FED7AA'); // neck base
      poly(ctx, [[0, 0], [92, 0], [108, 22], [110, 56], [96, 86], [56, 92], [0, 86]], '#FED7AA');
      // Hairline sweeping naturally around the ear (no black rectangle block!)
      poly(ctx, [[0, 0], [94, 0], [88, 24], [62, 24], [52, 42], [46, 78], [0, 86]], '#18181B');
      // Subtle cheek/jawline shading
      ctx.strokeStyle = '#C2410C'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(106, 56); ctx.quadraticCurveTo(96, 84, 58, 90); ctx.stroke();
      // Sculpted outer ear helix attached cleanly to head
      ctx.fillStyle = '#FDBA74';
      ctx.beginPath(); ctx.ellipse(76, 52, 18, 25, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9A3412'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath(); ctx.ellipse(75, 52, 14, 21, -0.1, 0, Math.PI * 2); ctx.fill();
      // Inner helix fold, antihelix ridge & ear canal shadow
      ctx.strokeStyle = '#C2410C'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(76, 48, 11, -1.7, 1.55); ctx.stroke();
      ctx.beginPath(); ctx.arc(77, 50, 6.5, -1.1, 1.9); ctx.stroke();
      ctx.fillStyle = '#9A3412';
      ctx.beginPath(); ctx.ellipse(82, 54, 4, 6, 0.2, 0, Math.PI * 2); ctx.fill();
      // Tragus flap & soft rounded earlobe
      circle(ctx, 88, 55, 3.5, '#FED7AA');
      circle(ctx, 73, 72, 6, '#FDBA74');
      return true;
    }
    case 'hand_palm': {
      sky(ctx, '#ECFDF5', '#D1FAE5', '#A7F3D0', H);
      // Crisp open hand palm with 5 fingers
      circle(ctx, 80, 62, 20, '#FED7AA');
      r(ctx, 62, 54, 36, 22, '#FED7AA');
      r(ctx, 64, 74, 32, 18, '#FDBA74'); // wrist
      const fingers: [number, number, number, number][] = [
        [52, 52, 10, 20], // thumb
        [63, 24, 9, 32],  // index
        [75, 16, 9, 38],  // middle
        [87, 22, 9, 34],  // ring
        [98, 34, 8, 24],  // pinky
      ];
      for (const [fx, fy, fw, fh] of fingers) {
        r(ctx, fx, fy, fw, fh, '#FED7AA'); r(ctx, fx, fy, fw, 3, '#FDBA74');
      }
      ctx.strokeStyle = '#C2410C'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(68, 60); ctx.lineTo(92, 62); ctx.stroke();
      return true;
    }
    case 'foot_step': {
      sky(ctx, '#ECFDF5', '#D1FAE5', '#A7F3D0', H);
      // Clean centered bare foot styled to match hand_palm with 5 distinct shaded toes!
      r(ctx, 64, 72, 32, 20, '#FDBA74'); // lower ankle/heel pad
      circle(ctx, 80, 66, 20, '#FED7AA'); // sole ball / arch
      r(ctx, 60, 44, 40, 26, '#FED7AA');
      // Subtle arch contour shading
      ctx.strokeStyle = '#C2410C'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(64, 62); ctx.quadraticCurveTo(80, 58, 96, 62); ctx.stroke();
      // 5 distinct realistic toes (big toe -> pinky toe) with tiny toenails
      const toes: [number, number, number, number][] = [
        [56, 22, 12, 24], // big toe
        [69, 24, 9, 22],  // 2nd toe
        [79, 27, 8, 20],  // 3rd toe
        [88, 31, 8, 17],  // 4th toe
        [97, 36, 7, 14],  // pinky toe
      ];
      for (const [tx, ty, tw, th] of toes) {
        r(ctx, tx, ty, tw, th, '#FED7AA');
        r(ctx, tx, ty, tw, 2, '#FDBA74');
        r(ctx, tx + 2, ty + 2, Math.max(3, tw - 4), 5, '#FCE7F3'); // toenail
      }
      return true;
    }
    case 'heart_chest': {
      sky(ctx, '#FCE7F3', '#FBCFE8', '#FDF2F8', H);
      // Bold glowing ruby heart emblem
      circle(ctx, 64, 42, 20, '#E11D48'); circle(ctx, 96, 42, 20, '#E11D48');
      poly(ctx, [[46, 50], [114, 50], [80, 86]], '#E11D48');
      circle(ctx, 60, 36, 7, '#FDA4AF');
      // Pulse EKG zig-zag across center
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(42, 50); ctx.lineTo(66, 50); ctx.lineTo(74, 34); ctx.lineTo(84, 64); ctx.lineTo(92, 48); ctx.lineTo(118, 48); ctx.stroke();
      return true;
    }

    // -------- STATIONERY (文房具) --------
    case 'scissors_cut': {
      tabletop(ctx, '#E0F2FE', '#BAE6FD', '#D97706', '#92400E', 66);
      // Shiny silver blades crossed open
      poly(ctx, [[64, 44], [134, 24], [138, 30], [66, 52]], '#CBD5E1', '#475569');
      poly(ctx, [[64, 54], [134, 74], [138, 68], [66, 46]], '#E2E8F0', '#475569');
      circle(ctx, 76, 49, 4, '#18181B');
      // Bright crimson finger loop handles
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(46, 36, 14, 10, -0.2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(46, 62, 14, 10, 0.2, 0, Math.PI * 2); ctx.stroke();
      return true;
    }
    case 'notebook_spiral': {
      tabletop(ctx, '#FEF9C3', '#FEF08A', '#B45309', '#78350F', 66);
      // Spiral-bound school notebook open neatly
      r(ctx, 40, 18, 80, 62, '#1D4ED8'); r(ctx, 44, 20, 72, 58, '#F8FAFC');
      // Crisp ruled horizontal lines
      for (let y = 30; y <= 70; y += 8) r(ctx, 50, y, 60, 1, '#93C5FD');
      r(ctx, 56, 20, 1, 58, '#FCA5A5'); // margin line
      // Metallic spiral rings along spine
      for (let y = 24; y <= 74; y += 10) r(ctx, 36, y, 12, 3, '#475569');
      return true;
    }

    default:
      return drawPack4FlashcardScene(ctx, scene);
  }
}
