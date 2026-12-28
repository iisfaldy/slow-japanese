// Procedural 16-bit pixel-art scene renderer for Expansion Pack 5 flashcards (720 cards across 36 categories!)
// Each scene encodes: `p5:<catId>:<motif>` so every single card has a crisp, themed environment + pixel icon.

const W = 160;
const H = 100;

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function circle(ctx: CanvasRenderingContext2D, cx: number, cy: number, rad: number, c: string) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(Math.round(cx), Math.round(cy), rad, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx: CanvasRenderingContext2D, pts: [number, number][], fill: string, stroke?: string) {
  if (!pts.length) return;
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

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

interface EnvPalette {
  top: string;
  mid: string;
  bot: string;
  ground: string;
  groundHi: string;
  accent: string;
  sub: string;
  env: 'outdoor' | 'indoor' | 'sky' | 'studio' | 'night' | 'action';
}

const CAT_ENV: Record<string, EnvPalette> = {
  automotive: { top: '#1D4ED8', mid: '#38BDF8', bot: '#BAE6FD', ground: '#334155', groundHi: '#475569', accent: '#EF4444', sub: '#FACC15', env: 'outdoor' },
  public_places: { top: '#0284C7', mid: '#7DD3FC', bot: '#E0F2FE', ground: '#64748B', groundHi: '#94A3B8', accent: '#F97316', sub: '#F8FAFC', env: 'outdoor' },
  home_items: { top: '#FEF3C7', mid: '#FDE68A', bot: '#FFFBEB', ground: '#B45309', groundHi: '#D97706', accent: '#0D9488', sub: '#78350F', env: 'indoor' },
  weather: { top: '#0C4A6E', mid: '#0284C7', bot: '#BAE6FD', ground: '#15803D', groundHi: '#22C55E', accent: '#FDE047', sub: '#FFFFFF', env: 'sky' },
  seasons: { top: '#F97316', mid: '#FDBA74', bot: '#FEF3C7', ground: '#16A34A', groundHi: '#86EFAC', accent: '#EC4899', sub: '#FEF08A', env: 'outdoor' },
  food: { top: '#7C2D12', mid: '#B45309', bot: '#FDE68A', ground: '#451A03', groundHi: '#78350F', accent: '#F97316', sub: '#FFFFFF', env: 'indoor' },
  nature: { top: '#0284C7', mid: '#38BDF8', bot: '#DCFCE7', ground: '#15803D', groundHi: '#4ADE80', accent: '#10B981', sub: '#FEF08A', env: 'outdoor' },
  restaurant: { top: '#450A0A', mid: '#7F1D1D', bot: '#FEF3C7', ground: '#78350F', groundHi: '#B45309', accent: '#FACC15', sub: '#F8FAFC', env: 'indoor' },
  study: { top: '#1E3A8A', mid: '#3B82F6', bot: '#DBEAFE', ground: '#78350F', groundHi: '#92400E', accent: '#FACC15', sub: '#FFFFFF', env: 'indoor' },
  animals: { top: '#0EA5E9', mid: '#7DD3FC', bot: '#FEF9C3', ground: '#65A30D', groundHi: '#A3E635', accent: '#F97316', sub: '#FFFFFF', env: 'outdoor' },
  sports: { top: '#0284C7', mid: '#38BDF8', bot: '#E0F2FE', ground: '#16A34A', groundHi: '#22C55E', accent: '#FFFFFF', sub: '#FACC15', env: 'outdoor' },
  clothing: { top: '#FCE7F3', mid: '#FBCFE8', bot: '#FFF1F2', ground: '#9D174D', groundHi: '#BE185D', accent: '#EC4899', sub: '#FFFFFF', env: 'studio' },
  professions: { top: '#1E293B', mid: '#334155', bot: '#94A3B8', ground: '#0F172A', groundHi: '#475569', accent: '#38BDF8', sub: '#FACC15', env: 'indoor' },
  music_art: { top: '#2E1065', mid: '#581C87', bot: '#A855F7', ground: '#1E1B4B', groundHi: '#4338CA', accent: '#F472B6', sub: '#FEF08A', env: 'night' },
  technology: { top: '#020617', mid: '#0F172A', bot: '#1E3A8A', ground: '#082F49', groundHi: '#0284C7', accent: '#22D3EE', sub: '#4ADE80', env: 'night' },
  fruits: { top: '#ECFCCB', mid: '#D9F99D', bot: '#FEF9C3', ground: '#65A30D', groundHi: '#84CC16', accent: '#F43F5E', sub: '#F97316', env: 'studio' },
  vegetables: { top: '#DCFCE7', mid: '#BBF7D0', bot: '#F0FDF4', ground: '#15803D', groundHi: '#22C55E', accent: '#EA580C', sub: '#FACC15', env: 'studio' },
  festivals: { top: '#09051A', mid: '#31105E', bot: '#7F1D1D', ground: '#1C1917', groundHi: '#450A0A', accent: '#FACC15', sub: '#F43F5E', env: 'night' },
  kitchen_tools: { top: '#F1F5F9', mid: '#E2E8F0', bot: '#FFFFFF', ground: '#475569', groundHi: '#64748B', accent: '#0EA5E9', sub: '#F97316', env: 'studio' },
  plants: { top: '#047857', mid: '#34D399', bot: '#DCFCE7', ground: '#78350F', groundHi: '#92400E', accent: '#84CC16', sub: '#FDE047', env: 'outdoor' },
  flowers: { top: '#FDF2F8', mid: '#FCE7F3', bot: '#F0FDF4', ground: '#16A34A', groundHi: '#4ADE80', accent: '#F43F5E', sub: '#FACC15', env: 'studio' },
  snacks: { top: '#FFF7ED', mid: '#FFEDD5', bot: '#FEF3C7', ground: '#D97706', groundHi: '#F59E0B', accent: '#EC4899', sub: '#7C2D12', env: 'studio' },
  furniture: { top: '#FFFBEB', mid: '#FEF3C7', bot: '#FDE68A', ground: '#92400E', groundHi: '#B45309', accent: '#78350F', sub: '#1E293B', env: 'indoor' },
  body_parts: { top: '#E0F2FE', mid: '#BAE6FD', bot: '#F0F9FF', ground: '#0284C7', groundHi: '#38BDF8', accent: '#F97316', sub: '#FED7AA', env: 'studio' },
  stationery: { top: '#EFF6FF', mid: '#DBEAFE', bot: '#FFFFFF', ground: '#3B82F6', groundHi: '#60A5FA', accent: '#EF4444', sub: '#FACC15', env: 'studio' },
  organs: { top: '#FFF1F2', mid: '#FFE4E6', bot: '#FECDD3', ground: '#9F1239', groundHi: '#E11D48', accent: '#DC2626', sub: '#FDA4AF', env: 'studio' },
  shopping: { top: '#FEF9C3', mid: '#FDE68A', bot: '#FFFFFF', ground: '#0284C7', groundHi: '#38BDF8', accent: '#EF4444', sub: '#FACC15', env: 'indoor' },
  activities: { top: '#DBEAFE', mid: '#93C5FD', bot: '#E0F2FE', ground: '#059669', groundHi: '#34D399', accent: '#F97316', sub: '#FACC15', env: 'outdoor' },
  work_life: { top: '#1E293B', mid: '#475569', bot: '#CBD5E1', ground: '#0F172A', groundHi: '#334155', accent: '#FACC15', sub: '#38BDF8', env: 'indoor' },
  daily_items: { top: '#F0FDFA', mid: '#CCFBF1', bot: '#FFFFFF', ground: '#0F766E', groundHi: '#14B8A6', accent: '#F97316', sub: '#0284C7', env: 'studio' },
  actions: { top: '#450A0A', mid: '#B91C1C', bot: '#F97316', ground: '#1C1917', groundHi: '#44403C', accent: '#FACC15', sub: '#FFFFFF', env: 'action' },
  weapons: { top: '#09090B', mid: '#1E293B', bot: '#334155', ground: '#020617', groundHi: '#475569', accent: '#FACC15', sub: '#E2E8F0', env: 'night' },
  medical: { top: '#ECFDF5', mid: '#CCFBF1', bot: '#FFFFFF', ground: '#0D9488', groundHi: '#2DD4BF', accent: '#EF4444', sub: '#FFFFFF', env: 'studio' },
  emotions: { top: '#312E81', mid: '#6366F1', bot: '#C7D2FE', ground: '#1E1B4B', groundHi: '#4F46E5', accent: '#FACC15', sub: '#F472B6', env: 'sky' },
  travel: { top: '#0284C7', mid: '#38BDF8', bot: '#FEF3C7', ground: '#0F766E', groundHi: '#14B8A6', accent: '#F97316', sub: '#FFFFFF', env: 'outdoor' },
  hobbies: { top: '#3B0764', mid: '#7E22CE', bot: '#E9D5FF', ground: '#1E1B4B', groundHi: '#581C87', accent: '#FACC15', sub: '#22D3EE', env: 'night' },
};

function drawBackdrop(ctx: CanvasRenderingContext2D, pal: EnvPalette, h: number) {
  r(ctx, 0, 0, W, 24, pal.top);
  r(ctx, 0, 24, W, 24, pal.mid);
  r(ctx, 0, 48, W, 24, pal.bot);
  // Subtle pixel dither transition
  for (let x = 0; x < W; x += 6) {
    r(ctx, x, 22, 3, 3, pal.mid);
    r(ctx, x + 3, 46, 3, 3, pal.bot);
  }
  r(ctx, 0, 70, W, 30, pal.ground);
  r(ctx, 0, 70, W, 4, pal.groundHi);

  if (pal.env === 'outdoor' || pal.env === 'sky') {
    const sx = 24 + (h % 112);
    circle(ctx, sx, 20, 9, pal.sub);
    // Soft pixel clouds
    const cx = 10 + ((h * 7) % 100);
    r(ctx, cx, 14, 24, 6, 'rgba(255,255,255,0.68)');
    r(ctx, cx + 4, 10, 14, 5, 'rgba(255,255,255,0.68)');
    // Distant hills or buildings
    for (let i = 0; i < 6; i++) {
      const bx = i * 28 + (h % 10) - 6;
      const bh = 16 + ((h + i * 17) % 20);
      r(ctx, bx, 70 - bh, 22, bh, pal.env === 'sky' ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.18)');
    }
  } else if (pal.env === 'indoor') {
    // Wall panels + window light beam
    for (let wx = 0; wx < W; wx += 20) r(ctx, wx, 0, 1, 70, 'rgba(0,0,0,0.08)');
    r(ctx, 18, 12, 30, 26, 'rgba(255,255,255,0.4)');
    r(ctx, 32, 12, 2, 26, 'rgba(0,0,0,0.15)');
    r(ctx, 18, 24, 30, 2, 'rgba(0,0,0,0.15)');
  } else if (pal.env === 'night') {
    for (let i = 0; i < 20; i++) {
      r(ctx, (h + i * 37) % W, (i * 19) % 58, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2, i % 3 === 0 ? pal.accent : '#FFFFFF');
    }
  } else if (pal.env === 'action') {
    // Dynamic diagonal speedlines
    ctx.strokeStyle = 'rgba(254,240,138,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const sy = 6 + i * 11;
      ctx.beginPath();
      ctx.moveTo((h + i * 23) % 50, sy);
      ctx.lineTo(W, sy + (i % 2 === 0 ? -8 : 8));
      ctx.stroke();
    }
  } else {
    // Studio subtle checkerboard shimmer floor
    for (let tx = 0; tx < W; tx += 16) {
      r(ctx, tx, 74, 8, 26, 'rgba(255,255,255,0.09)');
    }
  }
}

function drawMotif(ctx: CanvasRenderingContext2D, catId: string, h: number, pal: EnvPalette) {
  const cx = 80;
  const cy = 48;
  const variant = h % 4;
  // Soft drop shadow on floor
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, 76, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (catId) {
    case 'automotive': {
      // Sleek pixel vehicle silhouette (car / bus / truck / bike)
      r(ctx, 44, 48, 72, 18, variant % 2 === 0 ? '#EF4444' : '#0284C7');
      r(ctx, 56, 36, 44, 14, variant % 2 === 0 ? '#DC2626' : '#0369A1');
      r(ctx, 60, 39, 16, 9, '#BAE6FD'); r(ctx, 80, 39, 16, 9, '#BAE6FD');
      r(ctx, 110, 52, 6, 5, '#FEF08A');
      circle(ctx, 58, 66, 8, '#09090B'); circle(ctx, 58, 66, 4, '#94A3B8');
      circle(ctx, 102, 66, 8, '#09090B'); circle(ctx, 102, 66, 4, '#94A3B8');
      break;
    }
    case 'food':
    case 'restaurant':
    case 'snacks': {
      // Ceramic bowl/plate with steaming dish or sweet snack!
      r(ctx, 46, 54, 68, 16, '#F8FAFC');
      poly(ctx, [[46, 54], [114, 54], [102, 72], [58, 72]], '#E2E8F0', '#334155');
      if (catId === 'snacks') {
        circle(ctx, 72, 46, 12, '#EC4899'); circle(ctx, 88, 48, 11, '#F59E0B');
        r(ctx, 66, 40, 4, 4, '#FFFFFF'); r(ctx, 84, 43, 4, 4, '#FEF08A');
      } else {
        r(ctx, 52, 44, 56, 12, pal.accent);
        r(ctx, 58, 38, 18, 6, '#4ADE80'); r(ctx, 82, 39, 16, 5, '#FEF08A');
        r(ctx, 64, 24, 2, 10, 'rgba(255,255,255,0.8)');
        r(ctx, 80, 20, 2, 12, 'rgba(255,255,255,0.8)');
        r(ctx, 96, 25, 2, 9, 'rgba(255,255,255,0.8)');
      }
      break;
    }
    case 'fruits':
    case 'vegetables':
    case 'flowers':
    case 'plants': {
      if (catId === 'flowers') {
        r(ctx, 78, 48, 4, 26, '#15803D');
        poly(ctx, [[78, 64], [62, 54], [68, 68]], '#22C55E');
        poly(ctx, [[82, 60], [98, 52], [92, 66]], '#22C55E');
        const pCol = ['#F43F5E', '#EC4899', '#A855F7', '#FACC15'][variant];
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6;
          circle(ctx, cx + Math.cos(a) * 14, 38 + Math.sin(a) * 12, 8, pCol);
        }
        circle(ctx, cx, 38, 7, '#FEF08A');
      } else {
        const fCol = ['#EF4444', '#F97316', '#22C55E', '#FACC15'][variant];
        circle(ctx, cx, 48, 19, fCol);
        circle(ctx, cx - 6, 42, 6, 'rgba(255,255,255,0.35)');
        r(ctx, cx - 2, 22, 4, 9, '#78350F');
        poly(ctx, [[cx + 2, 26], [cx + 16, 20], [cx + 12, 32]], '#16A34A');
      }
      break;
    }
    case 'medical': {
      // Crisp hospital cross shield + pill / stethoscope accents
      r(ctx, 56, 22, 48, 48, '#FFFFFF');
      ctx.strokeStyle = '#0D9488'; ctx.lineWidth = 2; ctx.strokeRect(56, 22, 48, 48);
      r(ctx, 73, 30, 14, 32, '#EF4444');
      r(ctx, 64, 39, 32, 14, '#EF4444');
      // Corner pill
      r(ctx, 26, 56, 20, 9, '#38BDF8'); r(ctx, 36, 56, 10, 9, '#FFFFFF');
      break;
    }
    case 'emotions': {
      // Expressive glowing pixel aura orb & mood badge
      circle(ctx, cx, cy, 24, variant === 0 ? '#FACC15' : variant === 1 ? '#F43F5E' : variant === 2 ? '#38BDF8' : '#A855F7');
      circle(ctx, cx, cy, 19, 'rgba(255,255,255,0.22)');
      // Sparkles
      for (const [sx, sy] of [[44, 24], [116, 26], [38, 60], [122, 58]]) {
        r(ctx, sx, sy - 4, 2, 10, '#FFFFFF');
        r(ctx, sx - 4, sy, 10, 2, '#FFFFFF');
      }
      // Simple expressive eyes
      r(ctx, cx - 9, cy - 6, 4, 6, '#0F172A');
      r(ctx, cx + 5, cy - 6, 4, 6, '#0F172A');
      if (variant === 0 || variant === 1) {
        ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy + 4, 8, 0.2, Math.PI - 0.2); ctx.stroke();
      } else {
        r(ctx, cx - 6, cy + 7, 12, 3, '#0F172A');
      }
      break;
    }
    case 'weapons': {
      // Crossed gleaming steel blade + emblem glow
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.65);
      r(ctx, -38, -4, 62, 8, '#CBD5E1');
      r(ctx, -38, -4, 62, 3, '#FFFFFF');
      poly(ctx, [[24, -4], [40, 0], [24, 4]], '#F8FAFC');
      r(ctx, -40, -10, 6, 20, pal.accent);
      r(ctx, -52, -3, 12, 6, '#78350F');
      ctx.restore();
      break;
    }
    case 'travel': {
      // Shinkansen / Fuji / Passport / Map scenic emblem
      poly(ctx, [[12, 70], [66, 22], [114, 70]], '#1E3A8A');
      poly(ctx, [[52, 35], [66, 22], [80, 35], [72, 39], [66, 34], [60, 39]], '#FFFFFF');
      r(ctx, 20, 56, 120, 12, '#F8FAFC');
      r(ctx, 20, 60, 120, 4, '#0284C7');
      poly(ctx, [[132, 56], [148, 64], [148, 68], [132, 68]], '#FFFFFF');
      break;
    }
    case 'hobbies': {
      // Retro arcade controller / music / camera / brush emblem
      r(ctx, 42, 34, 76, 34, '#0F172A');
      r(ctx, 46, 38, 68, 26, '#1E293B');
      r(ctx, 56, 45, 16, 4, '#94A3B8'); r(ctx, 62, 39, 4, 16, '#94A3B8');
      circle(ctx, 94, 48, 4.5, '#F43F5E');
      circle(ctx, 105, 44, 4.5, '#FACC15');
      circle(ctx, 101, 56, 4.5, '#22D3EE');
      break;
    }
    default: {
      // Clean glowing pixel medallion framing the card's theme color & crisp decorative icon
      r(ctx, 44, 20, 72, 52, '#0F172A');
      r(ctx, 47, 23, 66, 46, pal.accent);
      r(ctx, 51, 27, 58, 38, '#FFFFFF');
      // Corner studs
      r(ctx, 52, 28, 4, 4, pal.accent);
      r(ctx, 104, 28, 4, 4, pal.accent);
      r(ctx, 52, 60, 4, 4, pal.accent);
      r(ctx, 104, 60, 4, 4, pal.accent);
      // Clean abstract motif bar inside card frame
      r(ctx, 62, 36, 36, 5, pal.top);
      r(ctx, 62, 45, 26, 4, pal.mid);
      r(ctx, 62, 53, 32, 4, pal.ground);
      circle(ctx, 96, 48, 6, pal.accent);
      break;
    }
  }
}

export function drawPack5FlashcardScene(ctx: CanvasRenderingContext2D, scene: string): boolean {
  if (!scene.startsWith('p5:')) return false;
  const parts = scene.split(':');
  const catId = parts[1] || 'study';
  const key = parts[2] || scene;
  const label = parts[3] || '';
  const pal = CAT_ENV[catId] || CAT_ENV.study;
  const h = hashStr(scene + key);

  drawBackdrop(ctx, pal, h);
  drawMotif(ctx, catId, h, pal);

  // Crisp subtle pixel kanji watermark badge on the top-left when provided
  if (label) {
    ctx.save();
    ctx.fillStyle = 'rgba(15,23,42,0.72)';
    ctx.fillRect(8, 8, Math.min(82, 16 + label.length * 14), 22);
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, Math.min(82, 16 + label.length * 14), 22);
    ctx.font = 'bold 12px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 14, 19.5);
    ctx.restore();
  }

  return true;
}
