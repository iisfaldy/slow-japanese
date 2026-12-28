// Pack 4: Crisp 160x100 procedural pixel scenes for straight city road, extra body parts,
// organs, shopping, activities, work life, daily items (incl. uwabaki & zori), actions, and weapons.
import { drawPack5FlashcardScene } from './pixelFlashcardArtPack5';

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

function studio(ctx: CanvasRenderingContext2D, bgTop: string, bgBot: string, floor: string, floorY = 76) {
  sky(ctx, bgTop, bgBot, bgBot, floorY);
  r(ctx, 0, floorY, W, H - floorY, floor);
  r(ctx, 0, floorY, W, 2, 'rgba(255,255,255,0.45)');
}

function miniPerson(ctx: CanvasRenderingContext2D, x: number, y: number, shirt: string, pants = '#1E293B', skin = '#FED7AA', hair = '#18181B') {
  circle(ctx, x, y - 20, 6, skin);
  r(ctx, x - 6, y - 26, 12, 5, hair);
  r(ctx, x - 5, y - 14, 10, 14, shirt);
  r(ctx, x - 5, y, 4, 11, pants);
  r(ctx, x + 1, y, 4, 11, pants);
}

export function drawPack4FlashcardScene(ctx: CanvasRenderingContext2D, scene: string): boolean {
  switch (scene) {
    // -------- STRAIGHT TOKYO CITY ROAD (道) --------
    case 'street_buildings': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 56);
      circle(ctx, 116, 16, 8, '#FEF08A');
      // Distant skyline
      r(ctx, 56, 30, 14, 28, '#94A3B8'); r(ctx, 72, 24, 16, 34, '#64748B'); r(ctx, 90, 32, 14, 26, '#94A3B8');
      // Left perspective city buildings
      r(ctx, 0, 8, 28, 72, '#475569'); r(ctx, 28, 22, 18, 48, '#CBD5E1'); r(ctx, 46, 34, 14, 30, '#64748B');
      for (let wy = 14; wy < 62; wy += 10) {
        r(ctx, 5, wy, 7, 5, '#BAE6FD'); r(ctx, 16, wy, 7, 5, '#FEF08A');
      }
      for (let wy = 28; wy < 58; wy += 8) r(ctx, 32, wy, 10, 4, '#38BDF8');
      r(ctx, 4, 62, 18, 8, '#EF4444'); // shop awning
      // Right perspective city buildings
      r(ctx, 132, 10, 28, 70, '#334155'); r(ctx, 114, 20, 18, 50, '#E2E8F0'); r(ctx, 100, 34, 14, 30, '#475569');
      for (let wy = 16; wy < 64; wy += 10) {
        r(ctx, 136, wy, 8, 5, '#38BDF8'); r(ctx, 148, wy, 8, 5, '#FEF08A');
      }
      for (let wy = 26; wy < 58; wy += 8) r(ctx, 118, wy, 10, 4, '#0EA5E9');
      r(ctx, 134, 60, 22, 8, '#10B981');
      // Sidewalks & straight vanishing asphalt road
      poly(ctx, [[64, 56], [96, 56], [160, 100], [0, 100]], '#334155');
      poly(ctx, [[0, 100], [0, 78], [64, 56], [56, 56], [0, 70]], '#CBD5E1');
      poly(ctx, [[160, 100], [160, 78], [96, 56], [104, 56], [160, 70]], '#CBD5E1');
      // White edge lines & dashed yellow center line
      ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(65, 56); ctx.lineTo(14, 100); ctx.moveTo(95, 56); ctx.lineTo(146, 100); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const y1 = 59 + i * 10;
        r(ctx, 79 - i * 0.5, y1, 2 + i * 0.7, 5 + i * 0.6, '#FACC15');
      }
      return true;
    }

    // -------- EXTRA BODY PARTS (7) --------
    case 'finger_point': {
      studio(ctx, '#ECFDF5', '#D1FAE5', '#A7F3D0', 84);
      // Folded fist with crisp raised index finger pointing upward
      r(ctx, 56, 50, 48, 30, '#FED7AA'); r(ctx, 58, 76, 44, 18, '#FDBA74');
      // Curled fingers
      for (const fx of [72, 84, 96]) {
        r(ctx, fx, 50, 10, 16, '#FDBA74');
        r(ctx, fx + 1, 51, 8, 12, '#FED7AA');
        r(ctx, fx, 64, 10, 2, '#C2410C');
      }
      // Raised index finger
      r(ctx, 59, 14, 13, 40, '#FED7AA');
      r(ctx, 62, 16, 7, 7, '#FCE7F3'); // clean fingernail
      r(ctx, 60, 29, 11, 2, '#C2410C'); r(ctx, 60, 41, 11, 2, '#C2410C');
      // Thumb across front
      r(ctx, 52, 54, 24, 10, '#FDBA74'); r(ctx, 54, 55, 20, 8, '#FED7AA');
      return true;
    }
    case 'arm_muscle': {
      studio(ctx, '#FEF3C7', '#FDE68A', '#FCD34D', 82);
      // Torso shoulder anchor on left
      r(ctx, 18, 30, 32, 62, '#0284C7'); // t-shirt shoulder
      // Strong bent arm flexing biceps!
      poly(ctx, [[46, 36], [88, 42], [116, 20], [126, 28], [98, 62], [46, 62]], '#FED7AA', '#C2410C');
      // Prominent sculpted bicep mound & highlight
      circle(ctx, 74, 42, 14, '#FED7AA');
      ctx.strokeStyle = '#C2410C'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(74, 42, 13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      // Clenched fist
      circle(ctx, 122, 22, 10, '#FDBA74'); circle(ctx, 122, 22, 8, '#FED7AA');
      r(ctx, 117, 19, 10, 2, '#C2410C');
      return true;
    }
    case 'elbow_bend': {
      studio(ctx, '#E0F2FE', '#BAE6FD', '#7DD3FC', 84);
      // Close-up bent arm highlighting the elbow joint with crisp red indicator ring
      poly(ctx, [[32, 18], [56, 18], [72, 64], [128, 48], [134, 68], [62, 84]], '#FED7AA', '#C2410C');
      r(ctx, 28, 12, 32, 16, '#0F766E'); // sleeve
      // Joint glow highlight at elbow tip
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(64, 74, 13, 0, Math.PI * 2); ctx.stroke();
      r(ctx, 62, 70, 5, 2, '#C2410C'); r(ctx, 60, 74, 6, 2, '#C2410C');
      return true;
    }
    case 'knee_leg': {
      studio(ctx, '#F1F5F9', '#E2E8F0', '#CBD5E1', 86);
      // Bent leg close-up focusing cleanly on the knee cap
      r(ctx, 22, 38, 46, 28, '#1E293B'); // shorts
      poly(ctx, [[56, 38], [96, 38], [102, 56], [84, 88], [64, 88], [76, 56], [56, 66]], '#FED7AA', '#C2410C');
      // Knee highlight ring
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(92, 48, 12, 0, Math.PI * 2); ctx.stroke();
      circle(ctx, 92, 48, 5, '#FDBA74');
      return true;
    }
    case 'armpit_side': {
      studio(ctx, '#FCE7F3', '#FBCFE8', '#F9A8D4', 86);
      // Person torso with one arm raised showing the underarm/armpit cleanly
      r(ctx, 48, 46, 48, 54, '#3B82F6'); // shirt
      circle(ctx, 72, 26, 14, '#FED7AA'); r(ctx, 58, 12, 28, 10, '#18181B');
      // Raised arm exposing underarm curve
      poly(ctx, [[88, 52], [116, 14], [128, 22], [96, 68]], '#FED7AA', '#C2410C');
      // Subtle focus ring highlighting armpit area
      ctx.strokeStyle = '#E11D48'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(94, 52, 9, 0, Math.PI * 2); ctx.stroke();
      return true;
    }
    case 'nose_side': {
      studio(ctx, '#FEF9C3', '#FEF08A', '#FDE047', 86);
      // Clean side profile face focusing on the sculpted nose
      poly(ctx, [[22, 10], [82, 10], [92, 34], [116, 56], [98, 66], [98, 92], [22, 92]], '#FED7AA', '#C2410C');
      r(ctx, 22, 10, 44, 82, '#18181B'); // hair/back of head
      // Eye above nose bridge
      circle(ctx, 78, 34, 4, '#18181B'); circle(ctx, 79, 33, 1.5, '#FFFFFF');
      // Crisp nostril & nose highlight
      circle(ctx, 102, 58, 3.5, '#9A3412');
      r(ctx, 94, 40, 3, 14, '#FFF7ED');
      return true;
    }
    case 'mouth_smile': {
      studio(ctx, '#FFE4E6', '#FECDD3', '#FDA4AF', 86);
      // Friendly close-up lips & smiling mouth showing clean white teeth
      r(ctx, 0, 0, W, H, '#FED7AA');
      poly(ctx, [[28, 50], [56, 36], [80, 42], [104, 36], [132, 50], [106, 74], [54, 74]], '#E11D48', '#9F1239');
      // Inner smiling opening with clean white teeth & tongue
      poly(ctx, [[38, 50], [122, 50], [108, 66], [52, 66]], '#7F1D1D');
      r(ctx, 48, 50, 64, 7, '#FFFFFF');
      for (let tx = 58; tx < 108; tx += 10) r(ctx, tx, 50, 1, 7, '#CBD5E1');
      circle(ctx, 80, 64, 12, '#FB7185');
      return true;
    }

    // -------- ORGANS (臓器 - 6) --------
    case 'organ_heart': {
      studio(ctx, '#FCE7F3', '#FBCFE8', '#F9A8D4', 84);
      // Anatomical heart with aorta, superior vena cava & arteries
      r(ctx, 64, 14, 12, 24, '#2563EB'); // vena cava
      r(ctx, 78, 10, 14, 28, '#DC2626'); // aorta arch
      r(ctx, 92, 16, 10, 20, '#3B82F6'); // pulmonary artery
      circle(ctx, 70, 50, 22, '#DC2626'); circle(ctx, 88, 50, 22, '#B91C1C');
      poly(ctx, [[50, 54], [110, 54], [86, 86], [70, 82]], '#DC2626');
      // Coronary vessel highlight & specular shine
      ctx.strokeStyle = '#60A5FA'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(76, 38); ctx.quadraticCurveTo(84, 56, 78, 78); ctx.stroke();
      ctx.strokeStyle = '#FCA5A5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(64, 42); ctx.quadraticCurveTo(58, 56, 68, 72); ctx.stroke();
      return true;
    }
    case 'organ_lungs': {
      studio(ctx, '#E0F2FE', '#BAE6FD', '#7DD3FC', 84);
      // Trachea rings
      r(ctx, 75, 10, 10, 28, '#E2E8F0');
      for (let ty = 14; ty < 34; ty += 5) r(ctx, 75, ty, 10, 2, '#94A3B8');
      // Left & right pink spongy lung lobes
      poly(ctx, [[72, 28], [46, 30], [32, 54], [34, 82], [68, 76], [72, 46]], '#FB7185', '#BE123C');
      poly(ctx, [[88, 28], [114, 30], [128, 54], [126, 82], [92, 76], [88, 46]], '#FB7185', '#BE123C');
      // Bronchi branching
      ctx.strokeStyle = '#FECDD3'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(80, 34); ctx.lineTo(54, 50); ctx.moveTo(54, 50); ctx.lineTo(44, 66);
      ctx.moveTo(80, 34); ctx.lineTo(106, 50); ctx.moveTo(106, 50); ctx.lineTo(116, 66);
      ctx.stroke();
      return true;
    }
    case 'organ_liver': {
      studio(ctx, '#FEF3C7', '#FDE68A', '#FCD34D', 84);
      // Distinct reddish-brown two-lobed anatomical liver
      poly(ctx, [[26, 44], [58, 24], [122, 32], [134, 46], [108, 60], [74, 72], [38, 78], [24, 62]], '#991B1B', '#450A0A');
      poly(ctx, [[32, 46], [58, 28], [80, 34], [74, 68], [40, 74]], '#B91C1C');
      // Gallbladder accent peeking under lobe
      circle(ctx, 88, 64, 7, '#16A34A');
      ctx.strokeStyle = '#FCA5A5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(42, 44); ctx.quadraticCurveTo(70, 32, 114, 40); ctx.stroke();
      return true;
    }
    case 'organ_stomach': {
      studio(ctx, '#FFEDD5', '#FED7AA', '#FDBA74', 84);
      // Esophagus tube
      r(ctx, 64, 8, 12, 24, '#F472B6');
      // J-shaped muscular stomach pouch
      poly(ctx, [[64, 28], [94, 26], [116, 44], [114, 72], [86, 82], [58, 72], [44, 52], [56, 42]], '#FB7185', '#9F1239');
      circle(ctx, 88, 52, 18, '#F472B6');
      // Duodenum exit tube
      r(ctx, 40, 44, 16, 10, '#F9A8D4');
      ctx.strokeStyle = '#FFE4E6'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(88, 54, 12, -0.5, 1.8); ctx.stroke();
      return true;
    }
    case 'organ_brain': {
      studio(ctx, '#EDE9FE', '#DDD6FE', '#C4B5FD', 84);
      // Brainstem
      r(ctx, 74, 68, 14, 22, '#F9A8D4');
      // Rounded cerebrum hemispheres with pink-peach ridges (sulci)
      circle(ctx, 62, 44, 24, '#FBCFE8'); circle(ctx, 98, 44, 24, '#FBCFE8');
      circle(ctx, 80, 38, 22, '#F9A8D4');
      ctx.strokeStyle = '#BE185D'; ctx.lineWidth = 2;
      for (const [cx, cy, rr] of [[58, 38, 9], [72, 32, 8], [92, 34, 9], [104, 46, 8], [66, 52, 9], [88, 52, 8]]) {
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0.3, Math.PI * 1.4); ctx.stroke();
      }
      return true;
    }
    case 'organ_kidney': {
      studio(ctx, '#ECFDF5', '#D1FAE5', '#A7F3D0', 84);
      // Pair of bean-shaped reddish kidneys with blood vessels & ureters
      r(ctx, 76, 18, 8, 66, '#DC2626'); // central artery
      for (const [kx, side] of [[52, -1], [108, 1]]) {
        ctx.fillStyle = '#991B1B';
        ctx.beginPath(); ctx.ellipse(kx, 48, 17, 26, side * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#DC2626';
        ctx.beginPath(); ctx.ellipse(kx + side * 2, 48, 12, 20, side * 0.2, 0, Math.PI * 2); ctx.fill();
        r(ctx, side === -1 ? 66 : 84, 46, 10, 4, '#60A5FA');
        r(ctx, kx - side * 8, 56, 4, 30, '#FEF08A'); // ureter
      }
      return true;
    }

    // -------- SHOPPING (買い物 - 6) --------
    case 'buy_bag': {
      studio(ctx, '#FEF3C7', '#FDE68A', '#D97706', 76);
      // Crisp bright shopping bags filled with fresh goods
      r(ctx, 34, 32, 44, 48, '#EC4899'); r(ctx, 38, 36, 36, 40, '#F472B6');
      ctx.strokeStyle = '#9D174D'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(56, 32, 10, Math.PI, 0); ctx.stroke();
      // Bag 2 beside it
      r(ctx, 82, 24, 44, 56, '#0284C7'); r(ctx, 86, 28, 36, 48, '#38BDF8');
      ctx.strokeStyle = '#075985'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(104, 24, 10, Math.PI, 0); ctx.stroke();
      r(ctx, 94, 46, 20, 14, '#FFFFFF'); r(ctx, 98, 51, 12, 4, '#0284C7');
      return true;
    }
    case 'pay_card': {
      studio(ctx, '#E0F2FE', '#BAE6FD', '#64748B', 76);
      // POS card reader terminal + gold-chipped credit card tapping
      r(ctx, 86, 24, 44, 56, '#1E293B'); r(ctx, 92, 30, 32, 20, '#38BDF8');
      for (let ry = 56; ry < 72; ry += 6) for (let rx = 94; rx < 120; rx += 8) r(ctx, rx, ry, 5, 4, '#CBD5E1');
      // Blue/gold credit card held near terminal
      r(ctx, 24, 34, 58, 36, '#1D4ED8'); r(ctx, 24, 40, 58, 7, '#0F172A');
      r(ctx, 30, 52, 11, 9, '#FACC15');
      r(ctx, 48, 56, 26, 3, '#93C5FD'); r(ctx, 48, 62, 18, 3, '#FFFFFF');
      // Contactless signal arcs
      ctx.strokeStyle = '#22C55E'; ctx.lineWidth = 2;
      for (const rr of [6, 11]) { ctx.beginPath(); ctx.arc(82, 42, rr, -0.7, 0.7); ctx.stroke(); }
      return true;
    }
    case 'change_coins': {
      studio(ctx, '#ECFDF5', '#D1FAE5', '#059669', 78);
      // Open coin tray with shiny yen coins & crisp ¥1000 bill!
      r(ctx, 26, 24, 58, 28, '#86EFAC'); r(ctx, 30, 28, 50, 20, '#F0FDF4');
      circle(ctx, 55, 38, 8, '#16A34A');
      // Stack of shiny golden & silver coins
      for (let i = 0; i < 4; i++) {
        r(ctx, 94, 62 - i * 6, 32, 6, '#CA8A04');
        r(ctx, 94, 60 - i * 6, 32, 3, '#FACC15');
      }
      circle(ctx, 76, 68, 12, '#CBD5E1'); circle(ctx, 76, 68, 9, '#F1F5F9'); circle(ctx, 76, 68, 3, '#94A3B8');
      circle(ctx, 44, 70, 10, '#EA580C'); circle(ctx, 44, 70, 7, '#FDBA74');
      return true;
    }
    case 'receipt_slip': {
      studio(ctx, '#F1F5F9', '#E2E8F0', '#94A3B8', 82);
      // Crisp white serrated paper receipt slip with printed line items & barcode
      poly(ctx, [[50, 10], [110, 10], [110, 86], [104, 80], [98, 86], [92, 80], [86, 86], [80, 80], [74, 86], [68, 80], [62, 86], [56, 80], [50, 86]], '#FFFFFF', '#475569');
      r(ctx, 64, 18, 32, 4, '#0F172A');
      for (let y = 28; y <= 54; y += 7) {
        r(ctx, 56, y, 28, 2, '#64748B');
        r(ctx, 92, y, 12, 2, '#0F172A');
      }
      r(ctx, 56, 62, 48, 2, '#DC2626'); // total divider
      for (let bx = 60; bx < 100; bx += 3) r(ctx, bx, 68, bx % 6 === 0 ? 2 : 1, 9, '#18181B');
      return true;
    }
    case 'discount_tag': {
      studio(ctx, '#FEF2F2', '#FEE2E2', '#FCA5A5', 82);
      // Bold red sale price tag with yellow % discount badge!
      poly(ctx, [[40, 22], [118, 22], [128, 50], [118, 78], [40, 78], [30, 50]], '#DC2626', '#7F1D1D');
      circle(ctx, 44, 50, 5, '#FFFFFF');
      r(ctx, 60, 34, 48, 32, '#FACC15');
      ctx.fillStyle = '#991B1B'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
      ctx.fillText('50%', 84, 57);
      return true;
    }
    case 'try_on_mirror': {
      studio(ctx, '#FCE7F3', '#FDF2F8', '#D97706', 78);
      // Tall dressing room mirror with gold frame & person trying on new jacket
      r(ctx, 46, 10, 68, 70, '#CA8A04'); r(ctx, 52, 16, 56, 58, '#E0F2FE');
      miniPerson(ctx, 80, 60, '#EC4899', '#1E293B');
      // Soft diagonal mirror glass shine
      poly(ctx, [[56, 20], [70, 20], [56, 48]], 'rgba(255,255,255,0.55)');
      // Red fitting curtain edge on left
      r(ctx, 0, 0, 26, H, '#9F1239'); r(ctx, 8, 0, 4, H, '#BE123C');
      return true;
    }

    // -------- ACTIVITIES (活動 - 6) --------
    case 'act_eat': {
      studio(ctx, '#FFFBEB', '#FEF3C7', '#B45309', 64);
      // Friendly person holding bowl of steaming white rice & chopsticks
      miniPerson(ctx, 80, 60, '#EF4444', '#1E293B');
      r(ctx, 58, 56, 44, 16, '#1D4ED8'); r(ctx, 62, 52, 36, 8, '#FFFFFF');
      // Chopsticks lifting rice toward mouth
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(96, 48); ctx.lineTo(118, 38); ctx.moveTo(96, 52); ctx.lineTo(118, 43); ctx.stroke();
      // Steam curls
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(72, 48); ctx.lineTo(74, 38); ctx.moveTo(86, 48); ctx.lineTo(88, 36); ctx.stroke();
      return true;
    }
    case 'act_drink': {
      studio(ctx, '#E0F2FE', '#BAE6FD', '#0284C7', 74);
      // Side profile person lifting clear glass of cool blue water to lips
      circle(ctx, 64, 42, 16, '#FED7AA'); r(ctx, 48, 26, 28, 12, '#18181B');
      r(ctx, 50, 58, 28, 34, '#10B981');
      // Tall clear drinking glass tilted
      poly(ctx, [[78, 38], [102, 34], [106, 62], [82, 66]], 'rgba(255,255,255,0.8)', '#475569');
      poly(ctx, [[80, 48], [102, 45], [105, 61], [83, 64]], '#38BDF8');
      return true;
    }
    case 'act_sleep': {
      sky(ctx, '#0F172A', '#1E1B4B', '#312E81', 74);
      circle(ctx, 130, 20, 9, '#FEF08A'); circle(ctx, 134, 18, 7, '#0F172A');
      r(ctx, 0, 74, W, 26, '#78350F');
      // Cozy wooden bed with fluffy blanket & peacefully sleeping person
      r(ctx, 20, 56, 120, 28, '#92400E');
      r(ctx, 24, 52, 24, 14, '#FFFFFF'); // pillow
      circle(ctx, 40, 50, 9, '#FED7AA'); r(ctx, 32, 42, 16, 6, '#18181B');
      r(ctx, 46, 50, 88, 22, '#6366F1'); r(ctx, 46, 50, 88, 4, '#A5B4FC');
      ctx.fillStyle = '#FEF08A'; ctx.font = 'bold 12px monospace';
      ctx.fillText('Z', 58, 38); ctx.fillText('z', 70, 28); ctx.fillText('z', 80, 20);
      return true;
    }
    case 'act_run': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#E0F2FE', 70);
      r(ctx, 0, 70, W, 30, '#EA580C'); r(ctx, 0, 82, W, 2, '#FFFFFF'); // running track
      // Dynamic leaning runner sprinting right with speed lines
      for (const sy of [34, 46, 58]) r(ctx, 22, sy, 22, 2, '#FFFFFF');
      circle(ctx, 88, 28, 8, '#FED7AA'); r(ctx, 80, 20, 14, 5, '#18181B');
      poly(ctx, [[78, 36], [92, 36], [84, 58], [70, 58]], '#EF4444');
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(76, 58); ctx.lineTo(58, 72); ctx.lineTo(44, 70); ctx.moveTo(82, 58); ctx.lineTo(100, 70); ctx.lineTo(114, 80); ctx.stroke();
      return true;
    }
    case 'act_walk': {
      sky(ctx, '#38BDF8', '#BAE6FD', '#FEF9C3', 70);
      r(ctx, 0, 70, W, 30, '#94A3B8'); r(ctx, 0, 68, W, 4, '#22C55E');
      // Trees in background park
      r(ctx, 26, 44, 6, 26, '#78350F'); circle(ctx, 29, 38, 13, '#22C55E');
      r(ctx, 130, 46, 6, 24, '#78350F'); circle(ctx, 133, 40, 12, '#16A34A');
      // Calm walking person strolling along sidewalk
      circle(ctx, 80, 30, 8, '#FED7AA'); r(ctx, 73, 22, 14, 5, '#18181B');
      r(ctx, 74, 38, 12, 20, '#0284C7');
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(76, 58); ctx.lineTo(68, 78); ctx.moveTo(84, 58); ctx.lineTo(94, 78); ctx.stroke();
      return true;
    }
    case 'act_swim': {
      r(ctx, 0, 0, W, H, '#0284C7');
      for (let y = 16; y < H; y += 22) r(ctx, 0, y, W, 2, '#38BDF8'); // pool lane lines
      // White lane buoy line
      for (let lx = 0; lx < W; lx += 12) r(ctx, lx, 22, 6, 4, lx % 24 === 0 ? '#FFFFFF' : '#EF4444');
      // Swimmer kicking forward with splash arcs
      circle(ctx, 108, 52, 9, '#FED7AA'); r(ctx, 100, 44, 16, 6, '#1D4ED8'); // swim cap
      r(ctx, 56, 48, 46, 12, '#F43F5E');
      poly(ctx, [[100, 48], [134, 38], [138, 46], [104, 56]], '#FED7AA');
      for (let sx = 32; sx < 62; sx += 8) circle(ctx, sx, 46 + (sx % 6), 4, '#FFFFFF');
      return true;
    }

    // -------- WORK LIFE (仕事生活 - 6) --------
    case 'wk_work': {
      studio(ctx, '#F1F5F9', '#E2E8F0', '#94A3B8', 74);
      // Office desk, glowing monitor & focused worker typing
      r(ctx, 28, 58, 104, 24, '#B45309');
      r(ctx, 48, 28, 46, 28, '#1E293B'); r(ctx, 52, 32, 38, 20, '#38BDF8');
      r(ctx, 68, 56, 6, 4, '#334155');
      miniPerson(ctx, 114, 56, '#0F172A', '#334155');
      return true;
    }
    case 'wk_leave': {
      sky(ctx, '#0284C7', '#38BDF8', '#FEF9C3', 68);
      r(ctx, 0, 68, W, 32, '#FDE047'); // sunny beach sand
      r(ctx, 0, 56, W, 16, '#0EA5E9'); // ocean wave
      // Beach umbrella & relaxing deck chair on paid vacation!
      r(ctx, 78, 26, 3, 52, '#78350F');
      ctx.beginPath(); ctx.arc(80, 44, 30, Math.PI, 0); ctx.fillStyle = '#EF4444'; ctx.fill();
      poly(ctx, [[64, 44], [80, 14], [96, 44]], '#FFFFFF');
      r(ctx, 52, 72, 38, 6, '#3B82F6');
      return true;
    }
    case 'wk_overtime': {
      sky(ctx, '#020617', '#0F172A', '#1E293B', 64);
      // Moon & clock showing late 22:00 overtime!
      circle(ctx, 26, 22, 10, '#FEF08A');
      circle(ctx, 130, 26, 12, '#FFFFFF');
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(130, 26); ctx.lineTo(130, 18); ctx.moveTo(130, 26); ctx.lineTo(123, 30); ctx.stroke();
      // Glowing office desk at night with coffee mug & tired worker
      r(ctx, 24, 62, 112, 26, '#78350F');
      r(ctx, 42, 36, 42, 26, '#0F172A'); r(ctx, 46, 40, 34, 18, '#60A5FA');
      r(ctx, 94, 54, 10, 10, '#FFFFFF'); // hot coffee
      miniPerson(ctx, 118, 60, '#334155');
      return true;
    }
    case 'wk_break': {
      studio(ctx, '#FEF3C7', '#FDE68A', '#92400E', 70);
      // Cozy break mug of steaming coffee & croissant
      r(ctx, 56, 34, 40, 38, '#FFFFFF');
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(96, 52, 10, -1.2, 1.2); ctx.stroke();
      r(ctx, 58, 36, 36, 6, '#78350F'); // dark coffee surface
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(68, 28); ctx.lineTo(70, 16); ctx.moveTo(82, 28); ctx.lineTo(84, 14); ctx.stroke();
      r(ctx, 42, 70, 74, 6, '#CBD5E1');
      return true;
    }
    case 'wk_lunch': {
      studio(ctx, '#E0F2FE', '#BAE6FD', '#D97706', 68);
      // Clock at 12:00 noon & delicious bento lunch box
      circle(ctx, 80, 22, 13, '#FFFFFF');
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(80, 22); ctx.lineTo(80, 12); ctx.stroke();
      // Open bento box
      r(ctx, 32, 46, 96, 34, '#18181B');
      r(ctx, 36, 50, 40, 26, '#FFFFFF'); circle(ctx, 56, 63, 4, '#DC2626'); // rice + umeboshi
      r(ctx, 80, 50, 20, 12, '#FACC15'); r(ctx, 102, 50, 22, 12, '#22C55E');
      r(ctx, 80, 64, 44, 12, '#F97316');
      return true;
    }
    case 'wk_trip': {
      sky(ctx, '#0284C7', '#38BDF8', '#BAE6FD', 66);
      r(ctx, 0, 66, W, 34, '#CBD5E1');
      // Flying airplane in sky + rolling suitcase in foreground
      poly(ctx, [[30, 26], [78, 26], [88, 30], [32, 32]], '#FFFFFF');
      poly(ctx, [[48, 28], [62, 16], [68, 28]], '#E2E8F0');
      poly(ctx, [[32, 26], [24, 18], [38, 26]], '#EF4444');
      r(ctx, 90, 42, 40, 40, '#DC2626'); r(ctx, 96, 48, 28, 28, '#EF4444');
      r(ctx, 104, 30, 12, 12, '#1E293B'); // pull handle
      circle(ctx, 98, 84, 4, '#18181B'); circle(ctx, 122, 84, 4, '#18181B');
      return true;
    }

    // -------- DAILY ITEMS (日用品 - 5 new + reuse umbrella_rain) --------
    case 'item_sandal': {
      // Warm sunlit wooden boardwalk backdrop
      r(ctx, 0, 0, W, H, '#E0F2FE');
      r(ctx, 0, 0, W, 18, '#BAE6FD');
      for (let py = 0; py < H; py += 20) {
        r(ctx, 0, py, W, 2, '#93C5FD');
      }
      // Matching anatomically contoured pair of turquoise-and-white summer flip-flops (top-down!)
      const drawFlipFlop = (cx: number, cy: number, side: -1 | 1, rot: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        // Drop shadow
        ctx.fillStyle = 'rgba(15,23,42,0.22)';
        ctx.beginPath();
        ctx.moveTo(3, -29);
        ctx.bezierCurveTo(16 * side + 3, -30, 19 * side + 3, -8, 15 * side + 3, 14);
        ctx.bezierCurveTo(13 * side + 3, 30, -10 * side + 3, 32, -13 * side + 3, 14);
        ctx.bezierCurveTo(-15 * side + 3, -4, -14 * side + 3, -28, 3, -29);
        ctx.fill();
        // Outer navy rubber sole rim
        ctx.fillStyle = '#0369A1';
        ctx.beginPath();
        ctx.moveTo(0, -31);
        ctx.bezierCurveTo(16 * side, -31, 19 * side, -9, 15 * side, 15);
        ctx.bezierCurveTo(13 * side, 31, -10 * side, 33, -13 * side, 15);
        ctx.bezierCurveTo(-15 * side, -6, -13 * side, -30, 0, -31);
        ctx.fill();
        // Inner sculpted teal footbed with subtle white wave stripe
        ctx.fillStyle = '#06B6D4';
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.bezierCurveTo(13 * side, -28, 15 * side, -8, 12 * side, 14);
        ctx.bezierCurveTo(10 * side, 27, -8 * side, 29, -10 * side, 14);
        ctx.bezierCurveTo(-12 * side, -5, -10 * side, -27, 0, -28);
        ctx.fill();
        // Heel pad stripe accent
        ctx.fillStyle = '#CCFBF1';
        ctx.fillRect(-7, 10, 14, 3);
        ctx.fillRect(-7, 15, 14, 2);
        // White Y-shaped thong strap & toe post
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(1 * side, -16);
        ctx.quadraticCurveTo(10 * side, -4, 13 * side, 12);
        ctx.moveTo(1 * side, -16);
        ctx.quadraticCurveTo(-8 * side, -4, -10 * side, 12);
        ctx.stroke();
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Glossy toe post button
        circle(ctx, 1 * side, -16, 3.2, '#0284C7');
        circle(ctx, 1 * side, -16, 1.5, '#FFFFFF');
        ctx.restore();
      };
      drawFlipFlop(56, 52, -1, -0.14);
      drawFlipFlop(104, 52, 1, 0.14);
      return true;
    }
    case 'item_zori': {
      studio(ctx, '#FEF3C7', '#FDE68A', '#B45309', 76);
      // Traditional Japanese woven tatami zori sandals with red hanao straps
      for (const zx of [52, 106]) {
        ctx.fillStyle = '#78350F';
        ctx.beginPath(); ctx.roundRect(zx - 17, 24, 34, 58, 12); ctx.fill();
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath(); ctx.roundRect(zx - 14, 27, 28, 52, 10); ctx.fill();
        for (let wy = 34; wy < 74; wy += 6) r(ctx, zx - 13, wy, 26, 1, '#D97706');
        ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(zx, 34); ctx.lineTo(zx - 12, 56); ctx.moveTo(zx, 34); ctx.lineTo(zx + 12, 56); ctx.stroke();
      }
      return true;
    }
    case 'item_uwabaki': {
      // Warm Japanese wooden school hallway floor (top-down overhead shot!)
      r(ctx, 0, 0, W, H, '#D6B07E');
      for (let py = 0; py < H; py += 14) {
        r(ctx, 0, py, W, 1, '#A97C4F');
        r(ctx, (py * 3) % W, py, 2, 14, '#B98D5E');
      }
      const drawTopUwabaki = (cx: number, cy: number, side: -1 | 1, rot: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        // Soft drop shadow on wood floor
        ctx.fillStyle = 'rgba(40,24,10,0.28)';
        ctx.beginPath();
        ctx.ellipse(3, 3, 17, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        // Outer white rubber sole border
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.bezierCurveTo(15 * side, -34, 18 * side, -16, 15 * side, 16);
        ctx.bezierCurveTo(14 * side, 32, -12 * side, 32, -14 * side, 16);
        ctx.bezierCurveTo(-16 * side, -14, -14 * side, -34, 0, -34);
        ctx.fill();
        // Crisp white canvas upper body
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.bezierCurveTo(13 * side, -32, 16 * side, -14, 13 * side, 16);
        ctx.bezierCurveTo(12 * side, 29, -10 * side, 29, -12 * side, 16);
        ctx.bezierCurveTo(-14 * side, -12, -12 * side, -32, 0, -32);
        ctx.fill();
        // Sky-blue iconic rubber toe cap (clipped neatly over the front!)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.bezierCurveTo(13 * side, -32, 16 * side, -14, 13 * side, 16);
        ctx.bezierCurveTo(12 * side, 29, -10 * side, 29, -12 * side, 16);
        ctx.bezierCurveTo(-14 * side, -12, -12 * side, -32, 0, -32);
        ctx.clip();
        ctx.fillStyle = '#0284C7';
        ctx.beginPath();
        ctx.ellipse(0, -27, 17, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.ellipse(-2 * side, -28, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        // Dark insole opening inside heel area
        ctx.fillStyle = '#CBD5E1';
        ctx.beginPath();
        ctx.ellipse(0, 11, 9.5, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.ellipse(0, 12, 7.5, 13.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Cute sky-blue elastic instep band across the middle
        ctx.fillStyle = '#0284C7';
        ctx.fillRect(-15, -7, 30, 8);
        ctx.fillStyle = '#7DD3FC';
        ctx.fillRect(-15, -6, 30, 2);
        // Tiny blue heel pull loop + name stripe
        ctx.fillStyle = '#0284C7';
        ctx.fillRect(-4, 26, 8, 5);
        ctx.restore();
        ctx.restore();
      };
      drawTopUwabaki(56, 51, -1, -0.08);
      drawTopUwabaki(104, 51, 1, 0.08);
      return true;
    }
    case 'item_handkerchief': {
      studio(ctx, '#FCE7F3', '#FBCFE8', '#F9A8D4', 82);
      // Neatly folded pastel plaid cotton handkerchief
      poly(ctx, [[32, 34], [86, 18], [132, 48], [76, 74]], '#FFFFFF', '#94A3B8');
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(52, 28); ctx.lineTo(98, 62); ctx.moveTo(68, 23); ctx.lineTo(114, 56); ctx.stroke();
      ctx.strokeStyle = '#EC4899'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(46, 48); ctx.lineTo(100, 28); ctx.moveTo(62, 60); ctx.lineTo(116, 39); ctx.stroke();
      return true;
    }
    case 'item_toothbrush': {
      studio(ctx, '#ECFDF5', '#D1FAE5', '#0D9488', 76);
      // Crisp green-and-white toothbrush diagonally with sparkling toothpaste foam
      ctx.save();
      ctx.translate(80, 50); ctx.rotate(-0.4);
      r(ctx, -56, -4, 106, 9, '#10B981'); r(ctx, -40, -2, 30, 5, '#FFFFFF');
      // Bristles & mint toothpaste swirl
      r(ctx, 26, -15, 22, 11, '#F8FAFC');
      for (let bx = 29; bx < 46; bx += 4) r(ctx, bx, -15, 1, 11, '#CBD5E1');
      r(ctx, 26, -21, 20, 6, '#38BDF8');
      ctx.restore();
      return true;
    }

    // -------- ACTIONS (行動 - 6) --------
    case 'ax_chase': {
      sky(ctx, '#FEF3C7', '#FDE68A', '#FDBA74', 72); r(ctx, 0, 72, W, 28, '#94A3B8');
      // Two dynamic silhouettes: chaser pursuing runner right
      miniPerson(ctx, 48, 60, '#2563EB');
      miniPerson(ctx, 112, 60, '#DC2626');
      for (const sy of [38, 48, 58]) r(ctx, 18, sy, 18, 2, '#FFFFFF');
      for (const sy of [38, 48, 58]) r(ctx, 76, sy, 20, 2, '#FFFFFF');
      return true;
    }
    case 'ax_steal': {
      sky(ctx, '#09090B', '#1E1B4B', '#312E81', 74); r(ctx, 0, 74, W, 26, '#18181B');
      // Sneaking thief carrying glowing loot sack!
      circle(ctx, 64, 34, 9, '#18181B'); r(ctx, 56, 30, 16, 4, '#FFFFFF'); // mask eyes
      r(ctx, 54, 42, 20, 28, '#0F172A');
      circle(ctx, 98, 48, 17, '#F59E0B'); r(ctx, 90, 28, 16, 6, '#B45309');
      ctx.fillStyle = '#78350F'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center'; ctx.fillText('¥', 98, 54);
      return true;
    }
    case 'ax_fight': {
      sky(ctx, '#7F1D1D', '#B91C1C', '#F97316', 74); r(ctx, 0, 74, W, 26, '#450A0A');
      // Two rivals clashing in dramatic starburst spark
      miniPerson(ctx, 44, 62, '#2563EB'); miniPerson(ctx, 116, 62, '#DC2626');
      circle(ctx, 80, 48, 12, '#FEF08A');
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        r(ctx, 80 + Math.cos(a) * 16, 48 + Math.sin(a) * 16, 4, 4, '#FFFFFF');
      }
      return true;
    }
    case 'ax_shout': {
      studio(ctx, '#FEF3C7', '#FDE68A', '#F97316', 80);
      // Shouting person side profile with expanding bold sound wave arcs
      circle(ctx, 54, 46, 18, '#FED7AA'); r(ctx, 36, 28, 28, 14, '#18181B');
      poly(ctx, [[64, 44], [78, 40], [78, 58], [64, 54]], '#991B1B'); // open mouth
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3;
      for (const rr of [14, 24, 34]) { ctx.beginPath(); ctx.arc(82, 49, rr, -0.7, 0.7); ctx.stroke(); }
      return true;
    }
    case 'ax_escape': {
      sky(ctx, '#1E293B', '#334155', '#64748B', 74); r(ctx, 0, 74, W, 26, '#0F172A');
      // Glowing green EXIT doorway & person sprinting straight out!
      r(ctx, 108, 20, 34, 54, '#10B981'); r(ctx, 114, 26, 22, 48, '#ECFDF5');
      miniPerson(ctx, 64, 62, '#FACC15');
      for (const sy of [38, 48, 58]) r(ctx, 24, sy, 26, 2, '#FFFFFF');
      return true;
    }
    case 'ax_defend': {
      sky(ctx, '#0F172A', '#1E3A8A', '#38BDF8', 74); r(ctx, 0, 74, W, 26, '#1E293B');
      // Warrior behind luminous translucent energy barrier dome deflecting bolts!
      miniPerson(ctx, 56, 62, '#0284C7');
      ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(58, 52, 34, -1.1, 1.1); ctx.stroke();
      // Incoming red spark bouncing off shield
      r(ctx, 98, 46, 22, 4, '#EF4444'); circle(ctx, 92, 48, 6, '#FEF08A');
      return true;
    }

    // -------- WEAPONS (武器 - 6) --------
    case 'wp_weapons': {
      studio(ctx, '#1E293B', '#334155', '#0F172A', 74);
      // Rack displaying sword, shield & spear together
      r(ctx, 22, 22, 116, 48, '#475569'); r(ctx, 26, 26, 108, 40, '#1E293B');
      // Sword
      r(ctx, 42, 32, 6, 30, '#E2E8F0'); r(ctx, 36, 54, 18, 4, '#FACC15');
      // Shield
      poly(ctx, [[70, 32], [90, 32], [90, 50], [80, 62], [70, 50]], '#DC2626', '#FACC15');
      // Spear
      r(ctx, 112, 36, 4, 28, '#B45309'); poly(ctx, [[109, 36], [114, 28], [119, 36]], '#E2E8F0');
      return true;
    }
    case 'wp_sword': {
      studio(ctx, '#0F172A', '#1E293B', '#334155', 82);
      // Heroic gleaming silver katana/longsword diagonally with gold tsuba guard
      ctx.save(); ctx.translate(80, 50); ctx.rotate(-0.65);
      poly(ctx, [[-48, -4], [48, -5], [64, 0], [48, 5], [-48, 4]], '#E2E8F0', '#475569');
      r(ctx, -46, -1, 96, 2, '#FFFFFF');
      r(ctx, -52, -13, 6, 26, '#FACC15');
      r(ctx, -74, -4, 22, 8, '#7F1D1D');
      ctx.restore();
      return true;
    }
    case 'wp_pistol': {
      studio(ctx, '#18181B', '#27272A', '#09090B', 80);
      // Sleek classic metallic silver-and-black sidearm pistol side profile
      r(ctx, 34, 30, 82, 16, '#CBD5E1'); r(ctx, 36, 32, 78, 5, '#FFFFFF');
      r(ctx, 116, 33, 8, 8, '#475569'); // barrel tip
      poly(ctx, [[34, 46], [58, 46], [52, 80], [32, 78]], '#18181B', '#475569');
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(62, 54, 9, 0, Math.PI); ctx.stroke();
      return true;
    }
    case 'wp_bow': {
      studio(ctx, '#052E16', '#14532D', '#064E3B', 82);
      // Curved carved wooden bow, taught bowstring & glowing fletched arrow nocked
      ctx.strokeStyle = '#D97706'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(54, 50, 38, -1.25, 1.25); ctx.stroke();
      ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(66, 14); ctx.lineTo(50, 50); ctx.lineTo(66, 86); ctx.stroke();
      // Arrow
      r(ctx, 50, 48, 72, 3, '#FEF08A');
      poly(ctx, [[120, 44], [134, 49.5], [120, 55]], '#CBD5E1');
      poly(ctx, [[50, 48], [44, 42], [58, 48]], '#EF4444');
      poly(ctx, [[50, 51], [44, 57], [58, 51]], '#EF4444');
      return true;
    }
    case 'wp_shield': {
      studio(ctx, '#1E1B4B', '#312E81', '#0F172A', 84);
      // Ornate knight heater shield in royal blue & gilded gold border with star crest
      poly(ctx, [[46, 16], [114, 16], [114, 52], [80, 86], [46, 52]], '#1D4ED8', '#FACC15');
      poly(ctx, [[52, 22], [108, 22], [108, 50], [80, 78], [52, 50]], '#2563EB');
      r(ctx, 77, 22, 6, 56, '#FACC15'); r(ctx, 52, 42, 56, 6, '#FACC15');
      circle(ctx, 80, 45, 7, '#FFFFFF');
      return true;
    }
    case 'wp_spear': {
      studio(ctx, '#0F172A', '#1E293B', '#334155', 84);
      // Regal obsidian-and-gold polearm spear diagonally with gleaming spearhead
      ctx.save(); ctx.translate(80, 50); ctx.rotate(-0.65);
      r(ctx, -74, -2.5, 114, 5, '#18181B');
      r(ctx, -40, -3, 18, 6, '#FACC15');
      poly(ctx, [[34, -8], [72, 0], [34, 8], [40, 0]], '#FACC15', '#FEF08A');
      poly(ctx, [[42, -4], [62, 0], [42, 4]], '#18181B');
      ctx.restore();
      return true;
    }

    default:
      return drawPack5FlashcardScene(ctx, scene);
  }
}
