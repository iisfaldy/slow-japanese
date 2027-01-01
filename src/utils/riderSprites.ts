import type {
  ArenaBackgroundId,
  BladeVariant,
  BossStage,
  MonsterSpecies,
  RiderAura,
  RiderElement,
  RiderPet,
  RiderShield,
  RiderSkill,
  RiderSkin,
  RiderWeapon,
  UltimateKind,
} from '../data/riderRpgData';
import { drawHdPixelDragon } from './portalDragonRenderer';
import { drawHdSkeletonDragon } from './skeletonDragon2d';
import { OBSIDIAN_BULL_PALETTE } from './obsidianBullDragon3d';
import { drawWayangFlashRider } from './wayangFlashRig';
import { getOverdriveCharacterStyle } from './overdriveCharacterMode';

// Virtual pixel resolution (scaled crisply onto canvas via imageSmoothingEnabled = false)
export const RPG_W = 240;
export const RPG_H = 136;

export interface RpgParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface DamagePopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

export interface ActiveFx {
  element:
    | RiderElement
    | UltimateKind
    | 'slash'
    | 'dual'
    | 'guard'
    | 'kick'
    | 'enpuu'
    | 'raiu'
    | 'shinryu'
    | 'jouki'
    | 'pet_beam'
    | 'boss_beam'
    | 'arrow'
    | 'spear_thrust';
  kanji?: string;
  color: string;
  accent: string;
  timer: number;
  duration: number;
  targets: { x: number; y: number }[];
}

export interface ActiveEnemyVisual {
  uid: string;
  species: MonsterSpecies;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  hurt: number;
  lunge: number;
  rooted: boolean;
  burnTurns?: number;
  blindTurns?: number;
  stunTurns?: number;
  confusionTurns?: number;
  defeated: boolean;
  deathProgress?: number; // 0..1 slow-mo defeat collapse/dissolve
}

export interface BattleSceneState {
  stage: BossStage;
  bgOverride?: Exclude<ArenaBackgroundId, 'auto'> | null;
  skin: RiderSkin;
  weapon: RiderWeapon;
  shield?: RiderShield | null;
  pet?: RiderPet | null;
  eyeSwordMode?: 0 | 1 | 2;
  characterStyle?: 'pixel' | 'wayang';
  showJointPins?: boolean;
  enemies: ActiveEnemyVisual[];
  selectedUid: string | null;
  time: number;
  riderLunge: number;
  riderLungeX: number;
  riderHurt: number;
  riderGuard: boolean;
  riderDefeated: boolean;
  riderDeathProgress: number; // 0..1 animated collapse sequence
  petHurt?: number;
  petDefeated?: boolean;
  activeAura: RiderAura | null;
  buffPowerupTimer?: number;
  buffPowerupDuration?: number;
  shake: number;
  flash: number;
  flashColor: string;
  fx: ActiveFx | null;
  particles: RpgParticle[];
  popups: DamagePopup[];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function getEnemySlotPositions(count: number): { x: number; y: number }[] {
  if (count <= 1) return [{ x: 180, y: 66 }];
  if (count === 2) return [{ x: 148, y: 74 }, { x: 200, y: 66 }];
  // Staggered classic JRPG 3-enemy formation!
  return [
    { x: 132, y: 78 },
    { x: 175, y: 64 },
    { x: 212, y: 78 },
  ];
}

export function drawStageBackground(
  ctx: CanvasRenderingContext2D,
  stage: BossStage,
  time: number,
  bgOverride?: ArenaBackgroundId | null
) {
  const mode = bgOverride && bgOverride !== 'auto' ? bgOverride : null;

  // Resolve sky & ground palette override for explicit Savana / 5 Destroyed Cities
  let skyTop = stage.skyTop;
  let skyBottom = stage.skyBottom;
  let groundTop = stage.groundTop;
  let groundBottom = stage.groundBottom;

  if (mode === 'savana') {
    skyTop = '#60A5FA';
    skyBottom = '#DBEAFE';
    groundTop = '#65A30D';
    groundBottom = '#3F6212';
  } else if (mode === 'city_overturned') {
    skyTop = '#431407';
    skyBottom = '#EA580C';
    groundTop = '#334155';
    groundBottom = '#18181B';
  } else if (mode === 'city_abandoned') {
    skyTop = '#334155';
    skyBottom = '#64748B';
    groundTop = '#4D7C0F';
    groundBottom = '#27272A';
  } else if (mode === 'city_skyscrapers') {
    skyTop = '#18181B';
    skyBottom = '#7F1D1D';
    groundTop = '#27272A';
    groundBottom = '#09090B';
  } else if (mode === 'city_freeway') {
    skyTop = '#451A03';
    skyBottom = '#B45309';
    groundTop = '#57534E';
    groundBottom = '#292524';
  } else if (mode === 'city_neon_ruin') {
    skyTop = '#09051A';
    skyBottom = '#312E81';
    groundTop = '#1E293B';
    groundBottom = '#09090B';
  }

  const bands = 6;
  for (let i = 0; i < bands; i++) {
    const y = Math.floor((i * 86) / bands);
    const h = Math.ceil(86 / bands) + 1;
    const t = i / (bands - 1);
    ctx.fillStyle = i < bands / 2 ? skyTop : skyBottom;
    ctx.fillRect(0, y, RPG_W, h);
    if (i > 0 && i < bands - 1 && t > 0.2) {
      ctx.fillStyle = skyTop;
      ctx.globalAlpha = Math.max(0.1, 0.85 - t);
      for (let x = 0; x < RPG_W; x += 4) {
        if ((x / 4 + i) % 2 === 0) ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  if (mode === 'city_overturned') {
    // DESTROYED CITY 1: Flipped/overturned cars, crooked lamp posts, cracked avenue & ruined skyline
    px(ctx, 184, 10, 16, 16, '#FDBA74');
    px(ctx, 187, 13, 10, 10, '#FEF08A');
    // Ruined jagged skyline silhouettes
    for (let x = 0; x < RPG_W; x += 26) {
      const bh = 24 + ((x * 11) % 24);
      px(ctx, x, 86 - bh, 22, bh, '#1F2937');
      px(ctx, x + 3, 86 - bh + 5, 4, 4, '#09090B');
      px(ctx, x + 12, 86 - bh + 11, 4, 4, '#FB923C');
      if (x % 52 === 0) px(ctx, x + 14, 86 - bh - 5, 5, 5, '#1F2937');
    }
    // Crooked broken streetlight
    px(ctx, 114, 34, 2, 52, '#3F3F46');
    px(ctx, 114, 34, 11, 2, '#52525B');
    px(ctx, 123, 36, 4, 3, Math.sin(time * 9) > 0 ? '#FEF08A' : '#71717A');

    // Ground asphalt road + cracked yellow divider
    px(ctx, 0, 86, RPG_W, 4, groundTop);
    px(ctx, 0, 90, RPG_W, RPG_H - 90, groundBottom);
    for (let rx = 6; rx < RPG_W; rx += 22) {
      px(ctx, rx, 106, 10, 2, '#FACC15');
    }
    px(ctx, 42, 95, 14, 2, '#09090B');
    px(ctx, 168, 116, 18, 2, '#09090B');

    // Overturned flipped red sedan (left-mid): roof flat on ground, wheels pointing UP!
    px(ctx, 22, 80, 32, 7, '#991B1B'); // upside-down body
    px(ctx, 27, 86, 22, 4, '#7F1D1D'); // crushed roof on road
    px(ctx, 29, 82, 7, 3, '#38BDF8'); // cracked windshield glass
    px(ctx, 40, 82, 7, 3, '#38BDF8');
    px(ctx, 25, 76, 6, 5, '#09090B'); // tire 1 in air
    px(ctx, 27, 78, 2, 2, '#94A3B8');
    px(ctx, 44, 76, 6, 5, '#09090B'); // tire 2 in air
    px(ctx, 46, 78, 2, 2, '#94A3B8');

    // Overturned flipped blue van (right-mid) + smoke plume
    px(ctx, 174, 77, 38, 10, '#1D4ED8');
    px(ctx, 179, 85, 28, 4, '#1E3A8A');
    px(ctx, 178, 72, 7, 6, '#09090B');
    px(ctx, 199, 72, 7, 6, '#09090B');
    px(ctx, 185, 79, 12, 4, '#09090B');
    for (let s = 0; s < 4; s++) {
      const sy = 70 - ((time * 12 + s * 9) % 24);
      px(ctx, 190 + Math.sin(time * 4 + s) * 3, sy, 4, 3, '#71717A');
    }
    // Fallen orange traffic cone
    px(ctx, 134, 86, 6, 3, '#F97316');
    px(ctx, 135, 86, 2, 3, '#FFFFFF');
    px(ctx, 0, 126, RPG_W, 10, '#00000044');
    return;
  }

  if (mode === 'city_abandoned') {
    // DESTROYED CITY 2: Abandoned houses, boarded windows, collapsed roofs & overgrown vines
    // Eerie misty clouds
    const c1 = ((time * 3) % (RPG_W + 40)) - 20;
    px(ctx, c1, 18, 28, 5, '#94A3B8');
    px(ctx, c1 + 40, 26, 22, 4, '#64748B');

    // Abandoned House 1 (left, sagging roof + boarded windows)
    px(ctx, 8, 46, 54, 42, '#475569');
    px(ctx, 4, 42, 62, 6, '#1E293B'); // tilted roof
    px(ctx, 14, 36, 38, 6, '#334155');
    px(ctx, 16, 54, 12, 11, '#09090B');
    px(ctx, 15, 57, 14, 3, '#78350F'); // wooden plank board!
    px(ctx, 38, 54, 12, 11, '#09090B');
    px(ctx, 37, 60, 14, 3, '#78350F');
    px(ctx, 26, 70, 12, 18, '#292524'); // broken door
    // Moss & overgrown vines
    px(ctx, 10, 48, 6, 22, '#365314');
    px(ctx, 50, 56, 8, 24, '#4D7C0F');

    // Abandoned House 2 (right, half-collapsed wall)
    px(ctx, 156, 40, 70, 48, '#3F3F46');
    px(ctx, 152, 34, 44, 7, '#18181B'); // collapsed right half of roof!
    px(ctx, 164, 48, 13, 12, '#09090B');
    px(ctx, 190, 48, 14, 12, '#09090B');
    px(ctx, 188, 52, 18, 3, '#92400E');
    px(ctx, 178, 68, 14, 20, '#09090B');
    px(ctx, 158, 60, 10, 26, '#365314');

    // Tilted wooden picket fence in mid-ground
    for (let fx = 72; fx < 150; fx += 10) {
      if (fx === 102 || fx === 132) continue; // broken gaps
      px(ctx, fx, 75 + ((fx % 20 === 0) ? 2 : 0), 3, 12, '#78350F');
    }
    px(ctx, 72, 80, 76, 2, '#57534E');

    // Drifting grey ash particles
    for (let i = 0; i < 7; i++) {
      const ax = (i * 37 + time * 10) % RPG_W;
      const ay = (18 + i * 11 + Math.sin(time * 2 + i) * 6) % 84;
      px(ctx, ax, ay, 2, 2, '#CBD5E1');
    }
  } else if (mode === 'city_skyscrapers') {
    // DESTROYED CITY 3: Shattered broken skyscrapers, exposed steel rebar & glowing embers
    const towers = [
      { x: 6, w: 34, h: 74, col: '#1E293B', broken: 'right' },
      { x: 46, w: 30, h: 56, col: '#27272A', broken: 'left' },
      { x: 84, w: 38, h: 80, col: '#0F172A', broken: 'top' },
      { x: 132, w: 32, h: 62, col: '#1F2937', broken: 'right' },
      { x: 170, w: 42, h: 78, col: '#18181B', broken: 'left' },
      { x: 216, w: 24, h: 54, col: '#27272A', broken: 'top' },
    ];
    for (const tw of towers) {
      const topY = 86 - tw.h;
      px(ctx, tw.x, topY + 8, tw.w, tw.h - 8, tw.col);
      if (tw.broken === 'right') {
        px(ctx, tw.x, topY, Math.floor(tw.w * 0.55), 10, tw.col);
        px(ctx, tw.x + Math.floor(tw.w * 0.55), topY + 2, 1, 7, '#71717A'); // rebar!
        px(ctx, tw.x + Math.floor(tw.w * 0.72), topY + 4, 1, 5, '#94A3B8');
      } else if (tw.broken === 'left') {
        px(ctx, tw.x + Math.floor(tw.w * 0.4), topY, Math.floor(tw.w * 0.6), 10, tw.col);
        px(ctx, tw.x + 6, topY + 3, 1, 6, '#71717A');
      } else {
        px(ctx, tw.x + 4, topY, tw.w - 10, 10, tw.col);
      }
      // Broken dark & orange glowing windows
      for (let wy = topY + 14; wy < 82; wy += 9) {
        for (let wx = tw.x + 4; wx < tw.x + tw.w - 5; wx += 7) {
          const isCrack = (wx + wy) % 5 === 0;
          px(ctx, wx, wy, 4, 5, isCrack ? '#EF4444' : '#09090B');
        }
      }
    }
    // Red smoke & rising fire embers
    for (let i = 0; i < 8; i++) {
      const ex = (i * 31 + time * 14) % RPG_W;
      const ey = 84 - ((time * 18 + i * 19) % 68);
      px(ctx, ex, ey, 2, 2, i % 2 === 0 ? '#F97316' : '#FACC15');
    }
  } else if (mode === 'city_freeway') {
    // DESTROYED CITY 4: Collapsed elevated highway overpass & messy cracked rubble road
    // Distant skyline haze
    for (let x = 0; x < RPG_W; x += 32) {
      const h = 22 + ((x * 5) % 18);
      px(ctx, x, 86 - h, 26, h, '#292524');
    }
    // Broken Left Highway Bridge Deck snapping in mid-air!
    px(ctx, 22, 46, 12, 40, '#44403C'); // bridge support pillar L
    px(ctx, 0, 38, 92, 10, '#57534E');
    px(ctx, 0, 36, 90, 2, '#A8A29E'); // concrete guardrail
    // Dangling broken steel rebar rods from snapped edge
    px(ctx, 92, 40, 8, 2, '#27272A');
    px(ctx, 92, 44, 11, 2, '#18181B');
    px(ctx, 92, 47, 6, 3, '#44403C');

    // Tilted Right Highway Bridge Deck collapsed downward!
    px(ctx, 198, 48, 12, 38, '#44403C'); // pillar R
    px(ctx, 152, 44, 88, 10, '#57534E');
    px(ctx, 154, 42, 86, 2, '#A8A29E');
    px(ctx, 142, 46, 10, 2, '#27272A');
    px(ctx, 145, 50, 7, 2, '#18181B');

    // Rubble pile & tilted STOP sign on ground
    px(ctx, 100, 78, 36, 10, '#44403C');
    px(ctx, 108, 72, 20, 7, '#78716C');
    px(ctx, 114, 68, 8, 5, '#A8A29E');
    // Crooked red stop sign
    px(ctx, 166, 60, 2, 26, '#71717A');
    px(ctx, 163, 54, 8, 7, '#DC2626');
    px(ctx, 165, 57, 4, 1, '#FFFFFF');
  } else if (mode === 'city_neon_ruin') {
    // DESTROYED CITY 5: Shattered cyber-ruin city, tilted utility poles, sparking wires & neon puddles
    for (let x = 0; x < RPG_W; x += 30) {
      const h = 34 + ((x * 9) % 30);
      px(ctx, x, 86 - h, 24, h, '#0F172A');
      px(ctx, x + 4, 86 - h + 8, 4, 4, '#38BDF8');
      px(ctx, x + 14, 86 - h + 16, 4, 4, '#EC4899');
    }
    // Tilted utility pole & snapped cables
    px(ctx, 36, 26, 3, 60, '#334155');
    px(ctx, 26, 34, 22, 2, '#475569');
    px(ctx, 198, 22, 3, 64, '#334155');
    px(ctx, 188, 30, 22, 2, '#475569');
    // Broken sagging power line curve
    ctx.strokeStyle = '#09090B';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(46, 34);
    ctx.quadraticCurveTo(96, 56, 130, 44);
    ctx.stroke();
    if (Math.sin(time * 22) > 0.35) {
      px(ctx, 129, 43, 3, 3, '#22D3EE');
      px(ctx, 130, 46, 2, 2, '#FFFFFF');
    }
    // Flickering broken neon signs on ruined buildings
    const flickA = Math.sin(time * 14) > -0.4;
    px(ctx, 74, 48, 20, 12, '#09090B');
    if (flickA) {
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(75, 49, 18, 10);
      px(ctx, 80, 52, 8, 4, '#F472B6');
    }
    px(ctx, 148, 52, 18, 10, '#09090B');
    if (Math.cos(time * 10) > -0.3) {
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(149, 53, 16, 8);
      px(ctx, 153, 55, 8, 4, '#67E8F9');
    }

    // Wet ruined neon road + glowing puddle reflections!
    px(ctx, 0, 86, RPG_W, 4, groundTop);
    px(ctx, 0, 90, RPG_W, RPG_H - 90, groundBottom);
    px(ctx, 48, 100, 34, 4, '#EC489966');
    px(ctx, 136, 108, 42, 4, '#22D3EE66');
    px(ctx, 0, 126, RPG_W, 10, '#00000044');
    return;
  } else if (mode === 'savana' || stage.theme === 'meadow') {
    px(ctx, 186, 12, 18, 18, '#FEF08A');
    px(ctx, 189, 15, 12, 12, '#FFFFFF');
    const c1 = ((time * 4) % (RPG_W + 40)) - 20;
    px(ctx, c1, 20, 26, 6, '#FFFFFF');
    px(ctx, c1 + 4, 16, 16, 4, '#FFFFFF');
    const c2 = (((time * 2.5) + 110) % (RPG_W + 40)) - 20;
    px(ctx, c2, 34, 20, 5, '#F0F9FF');
    px(ctx, 0, 70, 70, 20, '#84CC16');
    px(ctx, 10, 64, 50, 8, '#84CC16');
    px(ctx, 90, 66, 90, 24, '#65A30D');
    px(ctx, 110, 58, 50, 10, '#65A30D');
    px(ctx, 175, 72, 70, 20, '#4D7C0F');
  } else if (stage.theme === 'foundry') {
    for (let x = 0; x < RPG_W; x += 28) {
      const h = 28 + ((x * 7) % 20);
      px(ctx, x, 86 - h, 22, h, '#1E293B');
      px(ctx, x + 4, 86 - h + 6, 4, 4, '#FACC15');
      px(ctx, x + 12, 86 - h + 6, 4, 4, '#38BDF8');
    }
    for (let x = 0; x < RPG_W; x += 12) {
      const shift = Math.floor((time * 16) % 12);
      px(ctx, x + shift - 12, 86, 6, 3, '#FACC15');
    }
  } else if (stage.theme === 'shrine') {
    px(ctx, 106, 10, 28, 28, '#FDE047');
    px(ctx, 109, 13, 22, 22, '#FEF9C3');
    px(ctx, 76, 42, 88, 6, '#991B1B');
    px(ctx, 82, 48, 76, 3, '#7F1D1D');
    px(ctx, 88, 51, 7, 36, '#991B1B');
    px(ctx, 145, 51, 7, 36, '#991B1B');
    px(ctx, 115, 48, 10, 9, '#18181B');
    px(ctx, 117, 50, 6, 5, '#FFD21E');
    for (let i = 0; i < 6; i++) {
      const ex = (i * 41 + time * 8) % RPG_W;
      const ey = 80 - ((time * 14 + i * 23) % 60);
      px(ctx, ex, ey, 2, 2, i % 2 === 0 ? '#FEF08A' : '#FB923C');
    }
  } else if (stage.theme === 'torii') {
    for (let x = 10; x < RPG_W; x += 30) {
      px(ctx, x, 20, 4, 68, '#065F46');
      px(ctx, x + 1, 20, 1, 68, '#10B981');
      px(ctx, x + 12, 34, 3, 54, '#047857');
    }
    for (let i = 0; i < 5; i++) {
      const wx = ((time * 65 + i * 55) % (RPG_W + 40)) - 20;
      const wy = 24 + i * 12;
      px(ctx, RPG_W - wx, wy, 18, 1, '#A7F3D0');
    }
  } else {
    px(ctx, 96, 8, 48, 48, '#FDE047');
    px(ctx, 100, 12, 40, 40, '#FEF08A');
    px(ctx, 64, 52, 112, 36, '#09090B');
    px(ctx, 78, 36, 84, 20, '#09090B');
    px(ctx, 96, 22, 48, 18, '#09090B');
    px(ctx, 106, 16, 28, 8, '#18181B');
    px(ctx, 106, 30, 5, 6, '#FFD21E');
    px(ctx, 129, 30, 5, 6, '#FFD21E');
    px(ctx, 88, 60, 6, 8, '#A855F7');
    px(ctx, 146, 60, 6, 8, '#A855F7');
    if (Math.sin(time * 9) > 0.94) {
      px(ctx, 32, 0, 2, 38, '#FFFFFF');
      px(ctx, 30, 38, 6, 2, '#FDE047');
      px(ctx, 34, 40, 2, 26, '#FFFFFF');
    }
  }

  px(ctx, 0, 86, RPG_W, 4, groundTop);
  px(ctx, 0, 90, RPG_W, RPG_H - 90, groundBottom);
  for (let gx = 0; gx < RPG_W; gx += 16) {
    px(ctx, gx, 90, 8, 5, groundTop);
    px(ctx, gx + 8, 95, 8, 4, '#00000022');
  }
  px(ctx, 0, 126, RPG_W, 10, '#00000033');
}

// Dramatic Dragon Ball Super Saiyan / God Blue / Rosé Aura renderers!
export function drawRiderAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  aura: RiderAura,
  time: number,
  layer: 'back' | 'front' = 'back'
) {
  ctx.save();
  const cx = Math.round(x);
  const footY = Math.round(y + 34);

  if (aura.id === 'aura-yellow') {
    // Super Golden Flash Flame + Glowing Ground Foot Aura Ring + Cyan Lightning!
    if (layer === 'back') {
      const sway = Math.sin(time * 24) * 2.5;
      // Rich multi-layer glowing aura spot under the Rider's feet
      ctx.globalAlpha = 0.48;
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, 30 + Math.sin(time * 18) * 3, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, 18 + Math.cos(time * 22) * 2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Outer blazing flame aura spikes
      ctx.globalAlpha = 0.76;
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(cx - 24, footY);
      ctx.lineTo(cx - 28 + sway, footY - 26);
      ctx.lineTo(cx - 18, footY - 22);
      ctx.lineTo(cx - 22 - sway, footY - 46);
      ctx.lineTo(cx - 11, footY - 38);
      ctx.lineTo(cx + sway * 0.6, footY - 64 - Math.sin(time * 32) * 5);
      ctx.lineTo(cx + 12, footY - 38);
      ctx.lineTo(cx + 24 + sway, footY - 48);
      ctx.lineTo(cx + 18, footY - 24);
      ctx.lineTo(cx + 28 - sway, footY - 28);
      ctx.lineTo(cx + 24, footY);
      ctx.closePath();
      ctx.fill();

      // Inner incandescent yellow-white flame core
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(cx - 16, footY);
      ctx.lineTo(cx - 19 - sway * 0.5, footY - 24);
      ctx.lineTo(cx - 10, footY - 34);
      ctx.lineTo(cx, footY - 52 - Math.cos(time * 28) * 4);
      ctx.lineTo(cx + 11, footY - 34);
      ctx.lineTo(cx + 19 + sway * 0.5, footY - 22);
      ctx.lineTo(cx + 16, footY);
      ctx.closePath();
      ctx.fill();

      // Rising vertical speed streaks
      for (let i = 0; i < 7; i++) {
        const sx = cx - 20 + i * 6.5;
        const sy = footY - ((time * 88 + i * 17) % 52);
        px(ctx, sx, sy, 2, 10, i % 2 === 0 ? '#FFFFFF' : '#FEF08A');
      }
    } else {
      // Glowing front under-feet energy ring
      ctx.globalAlpha = 0.62;
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, 25 + Math.sin(time * 20) * 2.5, 4.2, 0, 0.1, Math.PI - 0.1);
      ctx.stroke();

      // Crackling Cyan-White Lightning Bolts in front
      if (Math.sin(time * 29) > -0.25) {
        const bx = cx + Math.sin(time * 43) * 14;
        const by = y - 14 + ((Math.floor(time * 18) * 13) % 24);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(bx - 6, by - 10);
        ctx.lineTo(bx + 4, by - 2);
        ctx.lineTo(bx - 4, by + 5);
        ctx.lineTo(bx + 7, by + 15);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  } else {
    // Dragon Ball Super Saiyan / God Blue / Rosé Flame Spires (unified across all colored & dark-core auras!)
    const sway = Math.sin(time * 26) * 2.8;
    const isSilver = aura.id === 'aura-silver' || aura.id === 'aura-ssj-gold-white';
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

    if (layer === 'back') {
      // Rich multi-layer glowing under-feet aura spot beneath Rider's feet
      ctx.globalAlpha = 0.48;
      ctx.fillStyle = ringCol;
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, 30 + Math.sin(time * 18) * 3, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = isDarkCore ? aura.lightningColor : aura.secondaryColor;
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, 18 + Math.cos(time * 22) * 2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Outer roaring jagged Dragon Ball ki flame crown
      ctx.globalAlpha = isDarkCore ? 0.9 : 0.78;
      ctx.fillStyle = aura.primaryColor;
      ctx.beginPath();
      ctx.moveTo(cx - 26, footY);
      ctx.lineTo(cx - 32 + sway, footY - 22);
      ctx.lineTo(cx - 21, footY - 20);
      ctx.lineTo(cx - 26 - sway, footY - 46 - Math.sin(time * 22) * 3);
      ctx.lineTo(cx - 12, footY - 38);
      ctx.lineTo(cx - 6 + sway * 0.5, footY - 62 - Math.cos(time * 29) * 4);
      ctx.lineTo(cx + sway * 0.4, footY - 70 - Math.sin(time * 34) * 5);
      ctx.lineTo(cx + 8 - sway * 0.4, footY - 58);
      ctx.lineTo(cx + 13, footY - 39);
      ctx.lineTo(cx + 27 + sway, footY - 48 - Math.cos(time * 24) * 3);
      ctx.lineTo(cx + 21, footY - 21);
      ctx.lineTo(cx + 32 - sway, footY - 24);
      ctx.lineTo(cx + 26, footY);
      ctx.closePath();
      ctx.fill();

      if (isDarkCore) {
        ctx.strokeStyle = ringCol === aura.primaryColor ? aura.lightningColor : ringCol;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Inner blazing Super Saiyan flame core
      ctx.globalAlpha = isSilver ? 0.92 : 0.86;
      ctx.fillStyle = aura.secondaryColor;
      ctx.beginPath();
      ctx.moveTo(cx - 17, footY);
      ctx.lineTo(cx - 21 - sway * 0.5, footY - 24);
      ctx.lineTo(cx - 11, footY - 36);
      ctx.lineTo(cx, footY - 55 - Math.cos(time * 30) * 4);
      ctx.lineTo(cx + 11, footY - 35);
      ctx.lineTo(cx + 20 + sway * 0.5, footY - 23);
      ctx.lineTo(cx + 17, footY);
      ctx.closePath();
      ctx.fill();

      if (isDarkCore) {
        ctx.strokeStyle = aura.lightningColor;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Rising vertical Dragon Ball ki speed streaks
      for (let i = 0; i < 8; i++) {
        const sx = cx - 22 + i * 6.5 + Math.sin(time * 12 + i) * 2;
        const sy = footY - ((time * (90 + (i % 3) * 18) + i * 19) % 58);
        px(
          ctx,
          sx,
          sy,
          isSilver ? 1.5 : 2,
          isSilver ? 12 : 9,
          i % 2 === 0 ? '#FFFFFF' : isDarkCore ? aura.lightningColor : aura.secondaryColor
        );
      }
    } else {
      // Shimmering floating ki specks & Ultra Instinct motes
      for (let p = 0; p < (isSilver ? 7 : 5); p++) {
        const ang = time * 4 + p * 1.4;
        const pxX = cx + Math.sin(ang) * (18 + (p % 2) * 7);
        const pxY = footY - ((time * 42 + p * 13) % 58);
        ctx.globalAlpha = 0.9;
        px(ctx, pxX, pxY, 2, 2, p % 2 === 0 ? '#FFFFFF' : aura.lightningColor);
      }
      // Crackling energy bolts around the Hero
      if (Math.sin(time * 28) > -0.35) {
        const side = Math.sin(time * 19) > 0 ? 1 : -1;
        const bx = cx + side * (12 + Math.sin(time * 41) * 6);
        const by = y - 16 + ((Math.floor(time * 20) * 11) % 26);
        ctx.strokeStyle = aura.lightningColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(bx - 5 * side, by - 9);
        ctx.lineTo(bx + 5 * side, by - 1);
        ctx.lineTo(bx - 3 * side, by + 6);
        ctx.lineTo(bx + 7 * side, by + 16);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawShieldPixel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shield: RiderShield,
  guarding: boolean,
  time = 0.8
) {
  if (!shield || shield.shape === 'none') return;
  const gx = Math.round(guarding ? x + 4 : x);
  const gy = Math.round(y);
  const pri = shield.primaryColor;
  const trim = shield.trimColor;
  const emb = shield.emblemColor;
  const pulse = Math.sin(time * 6) > 0;
  const shimmerY = -6 + ((Math.floor(time * 14)) % 14);

  if (shield.shape === 'buckler') {
    px(ctx, gx - 5, gy - 5, 10, 10, trim);
    px(ctx, gx - 4, gy - 4, 8, 8, pri);
    px(ctx, gx - 1, gy - 1, 3, 3, pulse ? '#FFFFFF' : emb);
    // Animated orbiting rim glint
    const ox = Math.round(Math.cos(time * 5) * 4);
    const oy = Math.round(Math.sin(time * 5) * 4);
    px(ctx, gx + ox, gy + oy, 2, 2, '#FFFFFF');
  } else if (shield.shape === 'tower') {
    px(ctx, gx - 6, gy - 11, 12, 22, trim);
    px(ctx, gx - 5, gy - 10, 10, 20, pri);
    px(ctx, gx - 1, gy - 7, 2, 13, emb);
    px(ctx, gx - 3, gy - 3, 6, 2, emb);
    px(ctx, gx - 4, gy - 10, 2, 18, '#FFFFFF55');
    // Animated vertical sheen sweep
    px(ctx, gx - 4, gy + shimmerY, 8, 2, '#FFFFFF99');
  } else if (shield.shape === 'rune') {
    px(ctx, gx - 6, gy - 8, 12, 14, trim);
    px(ctx, gx - 5, gy - 7, 10, 12, pri);
    px(ctx, gx - 4, gy + 5, 8, 3, trim);
    px(ctx, gx - 2, gy + 8, 4, 2, trim);
    px(ctx, gx - 2, gy - 4, 4, 7, pulse ? '#FFFFFF' : emb);
    px(ctx, gx - 1, gy - 5, 2, 9, '#FFFFFFAA');
    // Floating animated rune mote
    const fy = gy - 8 + Math.round(Math.sin(time * 6) * 2);
    px(ctx, gx - 7, fy, 2, 2, emb);
    px(ctx, gx + 5, gy - fy + gy - 12, 2, 2, emb);
  } else if (shield.shape === 'wing') {
    const flap = Math.round(Math.sin(time * 7) * 2);
    px(ctx, gx - 9, gy - 9 + flap, 4, 8, trim);
    px(ctx, gx + 5, gy - 9 + flap, 4, 8, trim);
    px(ctx, gx - 6, gy - 7, 12, 14, trim);
    px(ctx, gx - 5, gy - 6, 10, 12, pri);
    px(ctx, gx - 2, gy + 6, 4, 4, trim);
    px(ctx, gx - 2, gy - 3, 4, 6, emb);
    if (pulse) px(ctx, gx - 1, gy - 2, 2, 2, '#FFFFFF');
  } else if (shield.shape === 'dragon') {
    px(ctx, gx - 6, gy - 10, 3, 4, trim);
    px(ctx, gx + 3, gy - 10, 3, 4, trim);
    px(ctx, gx - 6, gy - 7, 12, 13, trim);
    px(ctx, gx - 5, gy - 6, 10, 11, pri);
    px(ctx, gx - 3, gy + 6, 6, 4, trim);
    px(ctx, gx - 3, gy - 3, 6, 5, emb);
    px(ctx, gx - 1, gy - 2, 2, 3, '#18181B');
    // Animated dragon breath ember sparks
    if (Math.floor(time * 10) % 2 === 0) {
      px(ctx, gx - 6, gy - 11, 2, 2, emb);
      px(ctx, gx + 4, gy - 11, 2, 2, '#FFFFFF');
    }
  } else if (shield.shape === 'eye') {
    px(ctx, gx - 6, gy - 8, 12, 16, trim);
    px(ctx, gx - 5, gy - 7, 10, 14, pri);
    const blink = Math.sin(time * 3.1) > 0.94;
    px(ctx, gx - 3, gy - 3, 6, blink ? 1 : 6, '#FFFFFF');
    if (!blink) {
      const look = Math.round(Math.sin(time * 4) * 1.1);
      px(ctx, gx - 1 + look, gy - 2, 3, 4, emb);
      px(ctx, gx + look, gy - 1, 1, 2, '#09090B');
    }
  } else if (shield.shape === 'holo') {
    const flicker = Math.sin(time * 18) > -0.7 ? 0.88 : 0.48;
    ctx.save();
    ctx.globalAlpha = flicker;
    px(ctx, gx - 6, gy - 9, 12, 18, trim);
    px(ctx, gx - 4, gy - 7, 8, 14, pri);
    px(ctx, gx - 4, gy + shimmerY * 0.7, 8, 2, '#FFFFFF');
    px(ctx, gx - 3, gy - 1, 6, 2, emb);
    px(ctx, gx - 1, gy - 4, 2, 8, emb);
    ctx.restore();
  } else if (shield.shape === 'spiked') {
    const throb = pulse ? 1 : 0;
    px(ctx, gx - 8 - throb, gy - 5, 2 + throb, 3, trim);
    px(ctx, gx - 8 - throb, gy + 2, 2 + throb, 3, trim);
    px(ctx, gx + 6, gy - 5, 2 + throb, 3, trim);
    px(ctx, gx + 6, gy + 2, 2 + throb, 3, trim);
    px(ctx, gx - 6, gy - 8, 12, 16, trim);
    px(ctx, gx - 5, gy - 7, 10, 14, pri);
    px(ctx, gx - 2, gy - 2, 4, 4, emb);
  } else if (shield.shape === 'aegis') {
    // Glowing Haloed Aegis Crest with pulsing golden sun-core!
    px(ctx, gx - 7, gy - 9, 14, 15, trim);
    px(ctx, gx - 5, gy - 8, 10, 13, pri);
    px(ctx, gx - 3, gy + 6, 6, 4, trim);
    const halo = Math.floor(time * 10) % 2 === 0;
    px(ctx, gx - 3, gy - 4, 6, 6, halo ? '#FFFFFF' : emb);
    px(ctx, gx - 1, gy - 6, 2, 10, emb);
    px(ctx, gx - 5, gy - 2, 10, 2, emb);
  } else if (shield.shape === 'vortex') {
    // Spinning Gravity Vortex Barrier!
    px(ctx, gx - 6, gy - 6, 12, 12, trim);
    px(ctx, gx - 5, gy - 5, 10, 10, pri);
    for (let v = 0; v < 4; v++) {
      const va = time * 6 + (Math.PI * 2 * v) / 4;
      px(ctx, gx + Math.round(Math.cos(va) * 4), gy + Math.round(Math.sin(va) * 4), 2, 2, v % 2 === 0 ? emb : '#FFFFFF');
    }
    px(ctx, gx - 1, gy - 1, 2, 2, '#09090B');
  } else if (shield.shape === 'phoenix') {
    // Blazing Rising Flame Crest Shield!
    const f1 = Math.round(Math.sin(time * 14) * 2);
    px(ctx, gx - 7, gy - 8 + f1, 3, 6, emb);
    px(ctx, gx + 4, gy - 8 - f1, 3, 6, emb);
    px(ctx, gx - 6, gy - 7, 12, 13, trim);
    px(ctx, gx - 5, gy - 6, 10, 11, pri);
    px(ctx, gx - 2, gy - 3, 4, 6, pulse ? '#FFFFFF' : emb);
    px(ctx, gx - 2, gy - 11 + f1, 4, 4, '#FEF08A');
  } else if (shield.shape === 'mech_core') {
    // Rotating Hex Reactor Cyber Shield!
    px(ctx, gx - 6, gy - 8, 12, 16, trim);
    px(ctx, gx - 5, gy - 7, 10, 14, pri);
    px(ctx, gx - 3, gy - 3, 6, 6, '#09090B');
    px(ctx, gx - 2, gy - 2, 4, 4, pulse ? '#FFFFFF' : emb);
    const scanY = -6 + ((Math.floor(time * 16)) % 12);
    px(ctx, gx - 4, gy + scanY, 8, 1, emb);
  } else if (shield.shape === 'skull_ward') {
    // Dark Lord Dread Skull Shield with blazing socket eyes!
    px(ctx, gx - 6, gy - 9, 12, 17, trim);
    px(ctx, gx - 5, gy - 8, 10, 14, pri);
    px(ctx, gx - 3, gy - 4, 6, 6, '#E2E8F0');
    px(ctx, gx - 2, gy - 2, 2, 2, pulse ? '#FFFFFF' : emb);
    px(ctx, gx + 1, gy - 2, 2, 2, pulse ? '#FFFFFF' : emb);
    px(ctx, gx - 2, gy + 2, 4, 2, '#09090B');
  } else if (shield.shape === 'round_orb') {
    // Rounded Cosmic / Halo Disc Shield with orbiting energy satellites!
    ctx.save();
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(gx, gy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pri;
    ctx.beginPath();
    ctx.arc(gx, gy, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pulse ? '#FFFFFF' : emb;
    ctx.beginPath();
    ctx.arc(gx, gy, 2.4, 0, Math.PI * 2);
    ctx.fill();
    for (let s = 0; s < 3; s++) {
      const a = time * 5.2 + (Math.PI * 2 * s) / 3;
      px(ctx, gx + Math.round(Math.cos(a) * 6.5) - 1, gy + Math.round(Math.sin(a) * 6.5) - 1, 2, 2, s === 0 ? '#FFFFFF' : emb);
    }
    ctx.restore();
  } else if (shield.shape === 'round_buckler') {
    // Rounded Rotating Clockwork / Sun Roundel Shield!
    ctx.save();
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(gx, gy, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pri;
    ctx.beginPath();
    ctx.arc(gx, gy, 5.4, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 4; k++) {
      const a = time * 6.4 + (Math.PI * k) / 2;
      ctx.strokeStyle = k % 2 === 0 ? emb : '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(a) * 5.2, gy + Math.sin(a) * 5.2);
      ctx.stroke();
    }
    px(ctx, gx - 1, gy - 1, 2, 2, pulse ? '#FFFFFF' : trim);
    ctx.restore();
  } else if (shield.shape === 'huge_fortress') {
    // Huge Towering Citadel Wall Shield with battlements & vertical plasma sweep!
    px(ctx, gx - 8, gy - 13, 4, 3, trim);
    px(ctx, gx - 2, gy - 14, 4, 4, trim);
    px(ctx, gx + 4, gy - 13, 4, 3, trim);
    px(ctx, gx - 8, gy - 11, 16, 23, trim);
    px(ctx, gx - 7, gy - 10, 14, 21, pri);
    px(ctx, gx - 1, gy - 8, 2, 16, emb);
    px(ctx, gx - 4, gy - 3, 8, 2, emb);
    px(ctx, gx - 6, gy - 9 + ((Math.floor(time * 16)) % 18), 12, 2, '#FFFFFF99');
  } else if (shield.shape === 'huge_titan') {
    // Huge Winged Titan Bastion Greatshield with glowing piston vents!
    const vent = pulse ? 1 : 0;
    px(ctx, gx - 10, gy - 8, 3, 15, emb);
    px(ctx, gx + 7, gy - 8, 3, 15, emb);
    px(ctx, gx - 8, gy - 12, 16, 24, trim);
    px(ctx, gx - 7, gy - 11, 14, 22, pri);
    px(ctx, gx - 3, gy - 5, 6, 9, '#09090B');
    px(ctx, gx - 2, gy - 4, 4, 7, pulse ? '#FFFFFF' : emb);
    px(ctx, gx - 6 - vent, gy - 10, 2, 3, '#FFFFFF');
    px(ctx, gx + 4 + vent, gy - 10, 2, 3, '#FFFFFF');
  } else if (shield.shape === 'hand_gauntlet') {
    // Compact Forearm Tonfa / Wrist-Blade Guard with animated sliding spark!
    px(ctx, gx - 5, gy - 4, 10, 8, trim);
    px(ctx, gx - 4, gy - 3, 8, 6, pri);
    px(ctx, gx + 2, gy - 6, 3, 12, trim);
    px(ctx, gx + 4, gy - 5, 2, 10, pulse ? '#FFFFFF' : emb);
    const slideY = -4 + (Math.floor(time * 16) % 9);
    px(ctx, gx + 3, gy + slideY, 3, 2, '#FFFFFF');
  } else if (shield.shape === 'hand_claw') {
    // Compact Forearm Fist-Claw Ward with snap-extending laser claws!
    const ext = Math.round(Math.sin(time * 10) * 1.5 + 1.5);
    px(ctx, gx - 5, gy - 4, 8, 9, trim);
    px(ctx, gx - 4, gy - 3, 6, 7, pri);
    px(ctx, gx - 2, gy - 1, 2, 3, pulse ? '#FFFFFF' : emb);
    px(ctx, gx + 3, gy - 4, 4 + ext, 2, emb);
    px(ctx, gx + 3, gy - 1, 5 + ext, 2, '#FFFFFF');
    px(ctx, gx + 3, gy + 2, 4 + ext, 2, emb);
  } else {
    // Animated Kite shield with diagonal glint sweep
    px(ctx, gx - 6, gy - 8, 12, 11, trim);
    px(ctx, gx - 5, gy - 7, 10, 10, pri);
    px(ctx, gx - 4, gy + 3, 8, 4, pri);
    px(ctx, gx - 2, gy + 7, 4, 3, trim);
    px(ctx, gx - 2, gy - 4, 4, 6, emb);
    px(ctx, gx - 4, gy + Math.min(2, shimmerY * 0.6), 8, 2, '#FFFFFF55');
  }
}

function isColoredHex(hex: string | undefined): boolean {
  if (!hex || !hex.startsWith('#') || hex.length < 7) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max > 32 && max - min >= 26;
}

function isColoredBlade(weapon: RiderWeapon): boolean {
  if (weapon.mode === 'fist' || weapon.mode === 'bait_dual') return false;
  return isColoredHex(weapon.bladeLeftColor) || isColoredHex(weapon.bladeRightColor);
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  fill: string,
  stroke?: string,
  lineWidth = 1.2
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'miter';
    ctx.stroke();
  }
}

function drawWeaponEyeAt(
  ctx: CanvasRenderingContext2D,
  ex: number,
  ey: number,
  time: number,
  eyeColor = '#EF4444',
  radius = 3
) {
  const blink = Math.sin(time * 2.9 + ex) > 0.94;
  ctx.fillStyle = '#09090B';
  ctx.beginPath();
  ctx.ellipse(ex, ey, radius + 0.8, blink ? 0.9 : radius + 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!blink) {
    const lookX = Math.sin(time * 4.5) * 0.9;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(ex, ey, Math.max(1.5, radius - 0.6), Math.max(1.2, radius - 0.8), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.ellipse(ex + lookX, ey, Math.max(1, radius * 0.48), Math.max(1, radius * 0.65), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090B';
    ctx.fillRect(Math.round(ex + lookX - 0.5), Math.round(ey - 0.8), 1, 2);
  }
}

function resolveBladeVariant(weapon: RiderWeapon): BladeVariant {
  if (weapon.bladeVariant) return weapon.bladeVariant;
  const id = weapon.id.toLowerCase();
  const ws = weapon.weaponStyle || (weapon.mode === 'dual' ? 'dual' : 'sword_1h');

  if (ws === 'axe' || ws === 'eye_axe') {
    if (id.includes('frost') || id.includes('leviathan')) return 'axe_skull';
    if (id.includes('inferno') || id.includes('hellfire') || id.includes('magma') || id.includes('balrog')) return 'axe_flame';
    if (id.includes('aurora') || id.includes('prism') || id.includes('crystal')) return 'axe_crystal';
    if (id.includes('obsidian') || id.includes('tremor') || id.includes('saw')) return 'axe_saw';
    if (id.includes('templar') || id.includes('reactor') || id.includes('wing')) return 'axe_winged';
    if (id.includes('viking') || id.includes('single') || id.includes('cleaver')) return 'axe_single';
    return 'axe_double';
  }
  if (ws === 'spear') {
    if (id.includes('vortex')) return 'spear_vortex';
    if (id.includes('volt') || id.includes('core')) return 'spear_volt';
    if (id.includes('guan') || id.includes('naginata') || id.includes('crimson')) return 'spear_glaive';
    return 'spear_diamond';
  }
  if (ws === 'bow' || ws === 'eye_bow') {
    return 'bow_recurve';
  }
  if (ws === 'dark_lord_sword') {
    if (id.includes('frost')) return 'frost_runeblade';
    if (id.includes('oni') || id.includes('apocalypse') || id.includes('rebellion') || id.includes('serrated')) return 'serrated_void';
    if (id.includes('omega') || id.includes('prismatic')) return 'rainbow';
    return 'eclipse_triangle';
  }
  if (ws === 'greatsword_2h') {
    if (id.includes('gear')) return 'gear_greatsword';
    if (id.includes('chainsaw')) return 'serrated_void';
    if (id.includes('dino')) return 'thorn_emerald';
    if (id.includes('ignis') || id.includes('cinder') || id.includes('hellfire')) return 'flamberge';
    if (id.includes('dragon') || id.includes('seraph') || id.includes('hyper') || id.includes('solar-ring')) return 'royal_jewel';
    return 'claymore';
  }
  if (ws === 'eye_sword') {
    if (id.includes('rapier')) return 'rapier';
    if (id.includes('emerald') || id.includes('serpent')) return 'thorn_emerald';
    if (id.includes('abyss')) return 'eclipse_triangle';
    return 'serrated_void';
  }
  if (ws === 'katana_iaido') {
    if (id.includes('rapier')) return 'rapier';
    if (id.includes('mach') || id.includes('scimitar')) return 'sabre';
    return 'katana';
  }
  if (id.includes('starlight') || id.includes('prism')) return 'rainbow';
  if (id.includes('excalibur') || id.includes('dawn') || id.includes('seraph')) return 'royal_jewel';
  if (id.includes('sabre') || id.includes('saber') || id.includes('scimitar') || id.includes('tide') || id.includes('count')) return 'sabre';
  if (id.includes('goblin') || id.includes('emerald') || id.includes('thorn')) return 'thorn_emerald';
  if (id.includes('cyber') || id.includes('volt') || id.includes('decade') || id.includes('toxic')) return 'jagged_energy';
  if (id.includes('katana') || id.includes('katakana')) return 'katana';
  if (id.includes('hiragana')) return 'sabre';
  return 'claymore';
}

// Tip-directed animated flame/aura wisps along any non-grey colored blade!
function drawBladeFlameAura(
  ctx: CanvasRenderingContext2D,
  startX: number,
  tipX: number,
  halfW: number,
  primaryCol: string,
  accentCol: string,
  time: number,
  intensity = 1,
  slowBurn = false
) {
  const len = Math.max(10, tipX - startX);
  const count = slowBurn ? 7 : 8;
  const speed = slowBurn ? 0.52 : 1.65;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const prog = (i / count + (time * speed) % (1 / count)) % 1;
    const fx = startX + prog * len * 0.94;
    const taper = prog > 0.72 ? Math.max(0.2, 1 - (prog - 0.72) / 0.28) : 1;
    const side = i % 2 === 0 ? -1 : 1;
    const edgeY = side * (halfW * taper + 0.5);
    const wave = Math.sin(time * (slowBurn ? 5.5 : 16) + i * 1.9) * (slowBurn ? 1.8 : 1.4);
    const flameLen = (slowBurn ? 6.5 : 5.5) + (i % 3) * 2.2;
    const flameOut = ((slowBurn ? 3.2 : 2.6) + (i % 2) * 1.8) * intensity;

    // Outer colored flame tongue streaming slowly toward the tip (+x)!
    ctx.globalAlpha = (slowBurn ? 0.68 : 0.72) * (1 - prog * 0.25);
    drawPoly(
      ctx,
      [
        [fx - 1.5, edgeY],
        [fx + flameLen * intensity, edgeY + side * flameOut + wave * 0.45],
        [fx + flameLen * intensity * 0.55, edgeY + side * 0.4],
      ],
      i % 2 === 0 ? primaryCol : accentCol
    );

    // Bright inner core wisp
    ctx.globalAlpha = 0.88;
    drawPoly(
      ctx,
      [
        [fx, edgeY],
        [fx + flameLen * intensity * 0.6, edgeY + side * (flameOut * 0.55) + wave * 0.25],
        [fx + flameLen * intensity * 0.35, edgeY],
      ],
      slowBurn ? '#FEF08A' : '#FFFFFF'
    );

    if (slowBurn && i % 2 === 0) {
      const emberDist = ((time * 9 + i * 3.1) % 8) * side;
      px(ctx, fx + 2, edgeY + emberDist, 1.5, 1.5, '#FACC15');
    }
  }

  // Glowing tip flame crown streaming off the tip!
  const tipFlick = Math.sin(time * (slowBurn ? 6.5 : 20)) * 1.1;
  ctx.globalAlpha = 0.75;
  drawPoly(
    ctx,
    [
      [tipX - 3, -1.6],
      [tipX + 6.5 * intensity, tipFlick * 0.4],
      [tipX - 3, 1.6],
    ],
    accentCol
  );
  ctx.globalAlpha = 0.9;
  drawPoly(
    ctx,
    [
      [tipX - 1.5, -0.8],
      [tipX + 3.6 * intensity, tipFlick * 0.2],
      [tipX - 1.5, 0.8],
    ],
    '#FFFFFF'
  );
  ctx.restore();
}

// Crackling Cursed-Eye style lightning aura snapping along a blade!
function drawBladeLightningAura(
  ctx: CanvasRenderingContext2D,
  startX: number,
  tipX: number,
  halfW: number,
  primaryCol: string,
  accentCol: string,
  time: number
) {
  ctx.save();
  const bolts = 2;
  for (let b = 0; b < bolts; b++) {
    const seed = Math.floor(time * (14 + b * 6)) + b * 19;
    const len = tipX - startX;
    const pts: [number, number][] = [[startX + 1, b === 0 ? -halfW * 0.7 : halfW * 0.7]];
    for (let s = 1; s <= 4; s++) {
      const pxPos = startX + (len * s) / 4.3;
      const pyPos = Math.sin(seed * 3.1 + s * 2.4 + b) * (halfW + 3.2);
      pts.push([pxPos, pyPos]);
    }
    pts.push([tipX + 2, Math.cos(seed * 2.2) * 2.5]);

    ctx.strokeStyle = b === 0 ? primaryCol : accentCol;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBladeAuraEffect(
  ctx: CanvasRenderingContext2D,
  startX: number,
  tipX: number,
  halfW: number,
  mode: 'slow_fire' | 'cursed_lightning' | 'both' | 'none' | undefined,
  lCol: string,
  rCol: string,
  time: number,
  intensity = 0.95
) {
  if (!mode || mode === 'none') return;
  if (mode === 'slow_fire' || mode === 'both') {
    drawBladeFlameAura(ctx, startX, tipX, halfW, lCol, rCol, time, intensity, true);
  }
  if (mode === 'cursed_lightning' || mode === 'both') {
    drawBladeLightningAura(ctx, startX, tipX, halfW, lCol, rCol, time);
  }
}

// Lazy browser sprite-sheet image & tint cache for itch.io pixel swords!
const _itchImgCache: Record<string, HTMLImageElement> = {};
const _itchTintCache: Record<string, HTMLCanvasElement> = {};

function getItchSpriteImg(src: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = _itchImgCache[src];
  if (!img) {
    img = new Image();
    img.src = src;
    _itchImgCache[src] = img;
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function getTintedItchSheet(
  img: HTMLImageElement,
  src: string,
  tintHex: string
): CanvasImageSource {
  if (typeof document === 'undefined') return img;
  const key = `${src}__${tintHex}`;
  if (_itchTintCache[key]) return _itchTintCache[key];

  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const cctx = c.getContext('2d');
  if (!cctx) return img;
  cctx.drawImage(img, 0, 0);
  const id = cctx.getImageData(0, 0, c.width, c.height);
  const data = id.data;
  const tr = parseInt(tintHex.slice(1, 3), 16) || 255;
  const tg = parseInt(tintHex.slice(3, 5), 16) || 255;
  const tb = parseInt(tintHex.slice(5, 7), 16) || 255;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 20) continue;
    const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (lum < 38 || lum > 240) continue; // Keep crisp black outlines & bright specular gleams intact!
    const norm = Math.min(1.25, lum / 170);
    data[i] = Math.min(255, Math.round(tr * norm));
    data[i + 1] = Math.min(255, Math.round(tg * norm));
    data[i + 2] = Math.min(255, Math.round(tb * norm));
  }
  cctx.putImageData(id, 0, 0);
  _itchTintCache[key] = c;
  return c;
}

function drawItchSwordSprite(
  ctx: CanvasRenderingContext2D,
  weapon: RiderWeapon,
  time: number,
  options: { scale?: number } = {}
) {
  const sheet = weapon.spriteSheet;
  if (!sheet) return;
  const sc = options.scale ?? 1;
  ctx.save();
  if (sc !== 1) ctx.scale(sc, sc);

  const lCol = weapon.bladeLeftColor || '#FACC15';
  const rCol = weapon.bladeRightColor || '#FFFFFF';
  const tipX = weapon.isTwoHanded ? 39 : 34;
  const auraMode = weapon.bladeAura || 'slow_fire';

  // Render slow-burning fire aura behind sprite
  if (auraMode === 'slow_fire' || auraMode === 'both') {
    drawBladeFlameAura(ctx, 6, tipX, 4.2, lCol, rCol, time, weapon.isTwoHanded ? 1.05 : 0.9, true);
  }

  const img = getItchSpriteImg(sheet.src);
  if (img) {
    const source: CanvasImageSource = sheet.tint
      ? getTintedItchSheet(img, sheet.src, sheet.tint)
      : img;
    const frameIdx = sheet.frames ? Math.floor(time * 14) % sheet.frames : sheet.col;
    const sx = (frameIdx % sheet.cols) * sheet.cellW;
    const sy = sheet.row * sheet.cellH;
    const is64 = sheet.cellW >= 64;
    const spScale = is64 ? (weapon.isTwoHanded ? 0.58 : 0.53) : weapon.isTwoHanded ? 1.02 : 0.9;
    const handlePx = is64 ? 10 : 25.5;
    const floatBob = sheet.frames ? 0 : Math.sin(time * 5.2) * 0.6;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(0, floatBob);
    ctx.rotate(sheet.angleOffset);
    const drawW = sheet.cellW * spScale;
    const drawH = sheet.cellH * spScale;
    const off = -handlePx * spScale;
    ctx.drawImage(source, sx, sy, sheet.cellW, sheet.cellH, off, off, drawW, drawH);
    ctx.restore();

    // Animated diagonal glint sweep on single-cell Swordtember sprites so ALL itch.io swords are animated!
    if (!sheet.frames) {
      const sweep = (time * 0.95) % 1.4;
      if (sweep < 1) {
        const gx = 7 + sweep * (tipX - 8);
        ctx.globalAlpha = 0.85;
        px(ctx, gx, -3, 2, 6, '#FFFFFF');
      }
    }
  } else {
    // Crisp fallback before sprite image finishes decoding
    drawPoly(ctx, [[0, -3], [tipX - 7, -2.5], [tipX, 0], [tipX - 7, 2.5], [0, 3]], lCol, '#09090B', 1);
  }

  // Crackling Cursed-Eye lightning arcs snapping across the front of the sword!
  if (auraMode === 'cursed_lightning' || auraMode === 'both') {
    drawBladeLightningAura(ctx, 5, tipX, 4.4, lCol, rCol, time);
  }
  ctx.restore();
}

function drawGanjangBlade(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  lunge = 0
) {
  ctx.save();
  ctx.translate(x + 13, y + 11);
  ctx.rotate(-0.62 + lunge * 1.15);
  // Crisp hilt & ornate gold guard
  drawPoly(ctx, [[-6, -1.5], [1, -1.5], [1, 1.5], [-6, 1.5]], '#451A03', '#09090B', 1);
  drawPoly(ctx, [[0, -5], [3, -4], [3, 4], [0, 5]], '#FACC15', '#09090B', 1);
  // Sharp tapered flaming sword body with crisp triangle point!
  drawPoly(
    ctx,
    [
      [3, -3.2],
      [25, -2.8],
      [33.5, 0],
      [25, 2.8],
      [3, 3.2],
    ],
    '#EA580C',
    '#09090B',
    1.2
  );
  drawPoly(
    ctx,
    [
      [4, -1.7],
      [24, -1.5],
      [30.5, 0],
      [24, 1.5],
      [4, 1.7],
    ],
    '#FEF08A'
  );
  drawPoly(ctx, [[6, -0.7], [25, -0.6], [28.5, 0], [25, 0.6], [6, 0.7]], '#FFFFFF');
  // Tip-directed animated living flames
  drawBladeFlameAura(ctx, 5, 33, 3.2, '#EF4444', '#FEF08A', time, 1.15);
  ctx.restore();
}

function drawCursedEyeBlade(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  mode: 0 | 1 | 2,
  lunge = 0
) {
  ctx.save();
  ctx.translate(x + 12, y + 10);
  ctx.rotate(-0.55 + lunge * 1.15);

  // Bone skull pommel + wrapped grip
  px(ctx, -8, -2, 4, 5, '#FEF3C7');
  px(ctx, -7, -1, 1, 2, '#18181B');
  px(ctx, -5, -1, 1, 2, '#18181B');
  px(ctx, -4, -1, 6, 3, '#451A03');

  // Bat-wing purple crossguard with glowing Red-Yellow Eye!
  drawPoly(
    ctx,
    [
      [1, -8],
      [5, -6],
      [6.5, 0],
      [5, 6],
      [1, 8],
      [2.5, 2],
      [2.5, -2],
    ],
    '#6B21A8',
    '#09090B',
    1.1
  );
  const blink = mode === 2 && Math.sin(time * 14) > 0.9;
  px(ctx, 3, -2, 4, 5, '#DC2626');
  px(ctx, 4, blink ? 0 : -1, 2, blink ? 1 : 3, '#FACC15');
  px(ctx, 5, 0, 1, 1, '#09090B');

  // Aura Mode 1 & 2 billowing purple fire BEHIND serrated blade!
  if (mode >= 1) {
    drawBladeFlameAura(ctx, 7, 36, 4.2, '#7E22CE', mode === 2 ? '#F0ABFC' : '#E879F9', time, mode === 2 ? 1.5 : 1.05);
  }

  // Crisp serrated dark-violet rune blade ending in sharp triangle tip!
  drawPoly(
    ctx,
    [
      [7, -4],
      [11, -5.3],
      [14, -3.5],
      [18, -5.3],
      [21, -3.5],
      [25, -5.1],
      [28, -3.3],
      [37.5, 0],
      [29, 3.6],
      [7, 3.6],
    ],
    '#2E1065',
    '#09090B',
    1.2
  );
  drawPoly(
    ctx,
    [
      [8, -2.2],
      [28, -2],
      [34.5, 0],
      [28, 2],
      [8, 2.2],
    ],
    '#581C87'
  );
  // Glowing runic glyphs down the blade core
  const runeCol = mode === 2 ? '#FFFFFF' : mode === 1 ? '#F0ABFC' : '#C084FC';
  for (let r = 0; r < 6; r++) {
    px(ctx, 10 + r * 3.5, 0, 2, 1, runeCol);
    if (r % 2 === 0) px(ctx, 10 + r * 3.5, -1, 1, 3, runeCol);
  }

  // Extra Aura Mode 2 crackling magenta-white lightning arcs!
  if (mode === 2) {
    ctx.strokeStyle = Math.floor(time * 24) % 2 === 0 ? '#FFFFFF' : '#F0ABFC';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(6, -6);
    ctx.lineTo(14, Math.sin(time * 30) * 6);
    ctx.lineTo(23, -Math.cos(time * 26) * 7);
    ctx.lineTo(36, Math.sin(time * 20) * 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCursedEyeBladeClassic(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  mode: 0 | 1 | 2,
  lunge = 0
) {
  ctx.save();
  ctx.translate(x + 12, y + 10);
  ctx.rotate(-0.55 + lunge * 1.15);

  // Bone skull pommel & wrapped grip
  px(ctx, -8, -2, 4, 5, '#FEF3C7');
  px(ctx, -7, -1, 1, 2, '#18181B');
  px(ctx, -5, -1, 1, 2, '#18181B');
  px(ctx, -4, -1, 6, 3, '#451A03');

  // Sweeping bone/gold horned crossguard with living red-yellow Eye
  px(ctx, 1, -8, 3, 16, '#FDE68A');
  px(ctx, -1, -9, 3, 3, '#FEF3C7');
  px(ctx, -1, 6, 3, 3, '#FEF3C7');
  px(ctx, 3, -6, 2, 12, '#6B21A8');
  const blink = mode === 2 && Math.sin(time * 14) > 0.9;
  px(ctx, 3, -2, 4, 5, '#DC2626');
  px(ctx, 4, blink ? 0 : -1, 2, blink ? 1 : 3, '#FACC15');
  px(ctx, 5, 0, 1, 1, '#09090B');

  // Retro blocky purple aura flame plumes billowing behind blade in modes 1 & 2
  if (mode >= 1) {
    const fCol = mode === 2 ? '#F0ABFC' : '#E879F9';
    for (let i = 0; i < 8; i++) {
      const fx = 7 + i * 3.5;
      const flick = Math.sin(time * 16 + i * 1.6) * 2.5;
      const h = (mode === 2 ? 7 : 5) + ((i + Math.floor(time * 10)) % 3) * 2;
      px(ctx, fx, -4 - h + flick * 0.4, 3, h, '#9333EA');
      px(ctx, fx + 1, -3 - h * 0.7 + flick * 0.4, 2, h * 0.65, fCol);
      px(ctx, fx, 3, 3, h * 0.85, '#9333EA');
      px(ctx, fx + 1, 3, 2, h * 0.55, fCol);
    }
    px(ctx, 33, -4 + Math.sin(time * 18) * 1.5, 5, 8, '#C084FC');
    px(ctx, 37, -2 + Math.sin(time * 20) * 1.5, 3, 4, '#F0ABFC');
  }

  // Blocky serrated dark-violet blade ending in classic stepped pixel tip
  px(ctx, 7, -3, 24, 7, '#3B0764');
  px(ctx, 8, -2, 22, 5, '#581C87');
  px(ctx, 10, -4, 3, 2, '#6B21A8');
  px(ctx, 17, -4, 3, 2, '#6B21A8');
  px(ctx, 24, -4, 3, 2, '#6B21A8');
  px(ctx, 31, -2, 3, 5, '#581C87');
  px(ctx, 34, -1, 2, 3, '#9333EA');
  // Sparkling core runes
  for (let r = 0; r < 5; r++) {
    px(ctx, 10 + r * 4.2, 0, 2, 1, mode === 2 ? '#FFFFFF' : '#E879F9');
  }

  if (mode === 2) {
    ctx.strokeStyle = Math.floor(time * 24) % 2 === 0 ? '#FFFFFF' : '#F0ABFC';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(6, -6);
    ctx.lineTo(14, Math.sin(time * 30) * 6);
    ctx.lineTo(23, -Math.cos(time * 26) * 7);
    ctx.lineTo(36, Math.sin(time * 20) * 4);
    ctx.stroke();
  }
  ctx.restore();
}

// Unified ultra-crisp sword & greatsword renderer (used in BOTH battle & Armory!)
function drawCrispSwordCore(
  ctx: CanvasRenderingContext2D,
  weapon: RiderWeapon,
  time: number,
  options: { scale?: number; offsetX?: number } = {}
) {
  const sc = options.scale ?? 1;
  ctx.save();
  if (sc !== 1) ctx.scale(sc, sc);
  if (options.offsetX) ctx.translate(options.offsetX, 0);

  const variant = resolveBladeVariant(weapon);
  const lCol = weapon.bladeLeftColor || '#94A3B8';
  const rCol = weapon.bladeRightColor || '#FFFFFF';
  const outline = '#09090B';
  const is2H = Boolean(weapon.isTwoHanded || weapon.weaponStyle === 'greatsword_2h' || weapon.weaponStyle === 'dark_lord_sword');
  const halfW = variant === 'rapier' ? 1.8 : variant === 'katana' ? 2.2 : is2H ? 4.4 : 3.5;
  const tipX = variant === 'rapier' ? 37 : is2H ? 41 : 36;
  const colored = isColoredBlade(weapon) && variant !== 'eclipse_classic';

  // Blade Aura FX (supports slow_fire, cursed_lightning, both, or themed aura for all colored blades!)
  const resolvedBladeAura =
    weapon.bladeAura && weapon.bladeAura !== 'none'
      ? weapon.bladeAura
      : colored
      ? weapon.id.includes('eclipse') ||
        weapon.id.includes('omega') ||
        weapon.id.includes('void') ||
        weapon.id.includes('shadow')
        ? 'both'
        : weapon.id.includes('volt') ||
          weapon.id.includes('thunder') ||
          weapon.id.includes('lightning') ||
          weapon.id.includes('storm') ||
          weapon.id.includes('cyber')
        ? 'cursed_lightning'
        : 'slow_fire'
      : 'none';
  if (resolvedBladeAura !== 'none') {
    drawBladeAuraEffect(ctx, 7, tipX, halfW, resolvedBladeAura, lCol, rCol, time, is2H ? 1.05 : 0.88);
  }

  // Hilt & pommel
  const hiltStart = is2H ? -9 : -6.5;
  drawPoly(ctx, [[hiltStart - 2.5, 0], [hiltStart, -2.5], [hiltStart + 2.5, 0], [hiltStart, 2.5]], rCol, outline, 1);
  drawPoly(ctx, [[hiltStart + 2, -1.4], [3, -1.4], [3, 1.4], [hiltStart + 2, 1.4]], '#27272A', outline, 0.9);

  // Distinct Sword Blade Variants (ZERO blunt / mushroom tips!)
  if (variant === 'eclipse_classic') {
    // Classic Eclipse Darkblade copy: exact original dark blocky pixel blade + glowing neon tip + pulsing runes
    px(ctx, 2, -6, 3, 12, '#FACC15');
    px(ctx, 0, -8, 3, 3, '#FEF08A');
    px(ctx, 0, 5, 3, 3, '#FEF08A');
    px(ctx, 1, -2, 4, 4, rCol);
    px(ctx, 2, -1, 2, 2, '#FFFFFF');
    px(ctx, 5, -5, 32, 10, '#09090B');
    px(ctx, 6, -4, 30, 8, lCol);
    px(ctx, 36, -2, 5, 4, rCol);
    for (let i = 0; i < 6; i++) {
      const pulseCol = (i + Math.floor(time * 10)) % 3 === 0 ? '#FFFFFF' : rCol;
      px(ctx, 8 + i * 4.5, -1, 2, 2, pulseCol);
    }
    if (weapon.hasEye) {
      drawWeaponEyeAt(ctx, 3, 0, time, weapon.eyeColor || rCol, 2.5);
    }
  } else if (variant === 'eclipse_triangle') {
    // Eclipse Darkblade & Dark Lord runeblades: crisp BLACK TRIANGULAR outer outline + sharp LIGHT-PURPLE inner triangular tip!
    const guardCol = '#EAB308';
    drawPoly(
      ctx,
      [
        [1, -8],
        [4.5, -5.5],
        [5.5, 0],
        [4.5, 5.5],
        [1, 8],
        [2.5, 3],
        [2.5, -3],
      ],
      guardCol,
      outline,
      1.1
    );
    // Outer black outline converging strictly to a razor black triangle tip!
    drawPoly(
      ctx,
      [
        [5, -4.6],
        [31.5, -4.5],
        [tipX + 2.2, 0],
        [31.5, 4.5],
        [5, 4.6],
      ],
      outline
    );
    // Dark beveled blade core
    drawPoly(
      ctx,
      [
        [6, -3.2],
        [30.5, -3.1],
        [tipX - 6.5, 0],
        [30.5, 3.1],
        [6, 3.2],
      ],
      lCol
    );
    // Subtle lighter bevel highlight along upper edge
    drawPoly(
      ctx,
      [
        [6.5, -3.0],
        [30.5, -2.9],
        [30.5, -1.1],
        [6.5, -1.1],
      ],
      lCol === '#1E1B4B' || lCol === '#312E81' ? '#4338CA' : lCol
    );
    // Crisp TRIANGULAR light-purple tip inside the black triangle outline!
    drawPoly(
      ctx,
      [
        [29.5, -3.1],
        [tipX, 0],
        [29.5, 3.1],
      ],
      rCol
    );
    // Sharp white specular edge on upper tip slope
    drawPoly(
      ctx,
      [
        [30.5, -2.2],
        [tipX - 1.2, 0],
        [30.5, -0.5],
      ],
      '#FFFFFF'
    );
    // Glowing rune gems along center spine
    for (let i = 0; i < 5; i++) {
      const rx = 8.5 + i * 4.2;
      const gCol = (i + Math.floor(time * 12)) % 3 === 0 ? '#FFFFFF' : rCol;
      drawPoly(ctx, [[rx, 0], [rx + 1.4, -1.2], [rx + 2.8, 0], [rx + 1.4, 1.2]], gCol);
    }
    if (weapon.hasEye) {
      drawWeaponEyeAt(ctx, 3.5, 0, time, weapon.eyeColor || rCol, 2.7);
    }
  } else if (variant === 'crystal_fork') {
    // Split twin-prong crystal blade (inspired by Cryo Twin-Prong Crystal image!)
    drawPoly(ctx, [[1, -6.5], [4.5, -5], [5.5, 0], [4.5, 5], [1, 6.5]], '#EAB308', outline, 1);
    drawPoly(
      ctx,
      [
        [5, -4.4],
        [22, -4.8],
        [tipX, -4.2],
        [29, -1.2],
        [24, -1.0],
        [24, 1.0],
        [29, 1.2],
        [tipX, 4.2],
        [22, 4.8],
        [5, 4.4],
      ],
      lCol,
      outline,
      1.2
    );
    // Bright faceted crystal highlights on both sharp prongs
    drawPoly(ctx, [[19, -3.6], [tipX - 2.2, -3.7], [28, -2.1], [19, -2.0]], rCol);
    drawPoly(ctx, [[19, 2.0], [28, 2.1], [tipX - 2.2, 3.7], [19, 3.6]], rCol);
    // Center crystal core gem at fork
    drawPoly(ctx, [[15, 0], [20, -2.2], [25, 0], [20, 2.2]], '#FFFFFF');
  } else if (variant === 'rainbow') {
    // Prismatic 7-hue spectrum beveled greatsword!
    drawPoly(ctx, [[1, -7], [5, -5], [5, 5], [1, 7]], '#94A3B8', outline, 1.1);
    drawPoly(ctx, [[4.5, -4.6], [31, -4.3], [tipX + 1.5, 0], [31, 4.3], [4.5, 4.6]], outline);
    const hues = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#06B6D4', '#6366F1', '#EC4899'];
    const segW = (tipX - 7) / hues.length;
    for (let i = 0; i < hues.length; i++) {
      const sx = 5.5 + i * segW;
      const ex = sx + segW + 0.6;
      const hw0 = sx > 31 ? Math.max(0.5, 3.4 * (1 - (sx - 31) / (tipX - 31))) : 3.4;
      const hw1 = ex > 31 ? Math.max(0.2, 3.4 * (1 - (ex - 31) / (tipX - 31))) : 3.4;
      drawPoly(ctx, [[sx, -hw0], [ex, -hw1], [ex, hw1], [sx, hw0]], hues[i]);
    }
    // Crisp center steel ridge & sharp white triangle tip
    drawPoly(ctx, [[6, -0.6], [34, -0.4], [tipX - 0.5, 0], [34, 0.4], [6, 0.6]], '#FFFFFF');
  } else if (variant === 'royal_jewel') {
    // Faceted broadsword with jeweled golden crossguard & razor triangular tip
    drawPoly(ctx, [[1.5, -7.5], [4.5, -5.5], [5.5, 0], [4.5, 5.5], [1.5, 7.5]], '#EAB308', outline, 1.1);
    drawPoly(ctx, [[2.2, 0], [3.5, -1.6], [4.8, 0], [3.5, 1.6]], rCol);
    // Blade outline + upper/lower bevels
    drawPoly(ctx, [[5, -4.3], [tipX - 8, -4.0], [tipX + 1.5, 0], [tipX - 8, 4.0], [5, 4.3]], lCol, outline, 1.2);
    drawPoly(ctx, [[6, -3.1], [tipX - 8.5, -2.9], [tipX - 0.2, 0], [6, 0]], rCol);
    drawPoly(ctx, [[7, -0.8], [tipX - 9, -0.6], [tipX - 1.5, 0], [tipX - 9, 0.6], [7, 0.8]], '#FFFFFF');
    // Diagonal metallic gleam streaks
    ctx.strokeStyle = '#FFFFFFAA';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12, -2.8);
    ctx.lineTo(15, 2.8);
    ctx.moveTo(21, -2.8);
    ctx.lineTo(24, 2.8);
    ctx.stroke();
  } else if (variant === 'sabre') {
    // Sweeping curved scimitar/sabre ending in razor needle tip!
    drawPoly(ctx, [[1.5, -5], [4.5, -4], [4.5, 5], [1.5, 6]], '#EAB308', outline, 1);
    drawPoly(
      ctx,
      [
        [4.5, -2.4],
        [17, -3.4],
        [29, -6.0],
        [tipX + 1, -8.5],
        [30, -1.8],
        [18, 1.0],
        [4.5, 1.6],
      ],
      lCol,
      outline,
      1.2
    );
    drawPoly(
      ctx,
      [
        [6, -1.2],
        [18, -2.2],
        [29, -4.6],
        [tipX - 1.5, -7.2],
        [28, -2.4],
        [17, -0.4],
      ],
      rCol
    );
  } else if (variant === 'serrated_void') {
    // Wicked dragon-tooth serrated spine blade converging into sharp triangular point
    drawPoly(ctx, [[1, -7.5], [4.5, -5], [5.5, 0], [4.5, 5], [1, 7.5]], '#EAB308', outline, 1.1);
    drawPoly(
      ctx,
      [
        [5, -3.6],
        [9, -5.6],
        [12, -3.6],
        [16, -5.6],
        [19, -3.6],
        [23, -5.5],
        [26, -3.5],
        [30, -5.1],
        [tipX + 1.5, 0],
        [30, 3.8],
        [5, 4.0],
      ],
      lCol,
      outline,
      1.2
    );
    drawPoly(ctx, [[7, -1.3], [tipX - 8, -1.1], [tipX - 1, 0], [tipX - 8, 1.1], [7, 1.3]], rCol);
    if (weapon.hasEye) drawWeaponEyeAt(ctx, 4, 0, time, weapon.eyeColor || '#EF4444', 2.6);
  } else if (variant === 'thorn_emerald') {
    // Notched thorn-edged forest claymore
    drawPoly(ctx, [[1, -7], [5, -4], [5, 4], [1, 7]], '#94A3B8', outline, 1.1);
    drawPoly(
      ctx,
      [
        [5, -3.8],
        [13, -4.8],
        [15, -3.0],
        [22, -4.8],
        [24, -3.0],
        [tipX + 1, 0],
        [25, 3.6],
        [19, 4.6],
        [17, 2.9],
        [5, 3.8],
      ],
      lCol,
      outline,
      1.2
    );
    drawPoly(ctx, [[7, -1.1], [27, -0.9], [tipX - 1.5, 0], [27, 0.9], [7, 1.1]], rCol);
    if (weapon.hasEye) drawWeaponEyeAt(ctx, 7, 0, time, weapon.eyeColor || rCol, 2.5);
  } else if (variant === 'frost_runeblade') {
    // Horned skull guard + notched glacial runeblade
    drawPoly(ctx, [[0, -8.5], [4.5, -5.5], [5.5, 0], [4.5, 5.5], [0, 8.5], [2.5, 3], [2.5, -3]], '#CBD5E1', outline, 1.1);
    drawPoly(
      ctx,
      [
        [5, -4.2],
        [20, -4.2],
        [22, -5.2],
        [31, -4.0],
        [tipX + 1.8, 0],
        [31, 4.0],
        [22, 5.2],
        [20, 4.2],
        [5, 4.2],
      ],
      lCol,
      outline,
      1.2
    );
    drawPoly(ctx, [[7, -1.5], [30, -1.3], [tipX - 1, 0], [30, 1.3], [7, 1.5]], rCol);
    drawPoly(ctx, [[9, -0.5], [31, -0.4], [tipX - 2, 0], [31, 0.4], [9, 0.5]], '#FFFFFF');
    if (weapon.hasEye) drawWeaponEyeAt(ctx, 3.5, 0, time, weapon.eyeColor || '#22D3EE', 2.6);
  } else if (variant === 'jagged_energy') {
    // Segmented toxic/cyber notched plasma blade
    drawPoly(ctx, [[1.5, -6], [4.5, -4.5], [4.5, 4.5], [1.5, 6]], '#334155', outline, 1);
    drawPoly(
      ctx,
      [
        [5, -3.5],
        [15, -3.5],
        [17, -4.8],
        [27, -4.8],
        [tipX + 1, -0.5],
        [29, 3.6],
        [5, 3.6],
      ],
      lCol,
      outline,
      1.2
    );
    drawPoly(ctx, [[7, -1.6], [26, -2.1], [tipX - 1.5, -0.4], [27, 1.6], [7, 1.6]], rCol);
    drawPoly(ctx, [[9, -0.5], [27, -0.7], [tipX - 2.5, -0.3], [27, 0.5], [9, 0.5]], '#FFFFFF');
  } else if (variant === 'flamberge') {
    // Sinusoidal undulating wave-flame greatsword
    drawPoly(ctx, [[1.5, -7], [4.5, -5], [4.5, 5], [1.5, 7]], '#EAB308', outline, 1.1);
    const pts: [number, number][] = [[5, -3.5]];
    const waveN = 6;
    for (let i = 1; i <= waveN; i++) {
      const wx = 5 + (i * (tipX - 11)) / waveN;
      const wy = i % 2 === 1 ? -4.7 : -2.6;
      pts.push([wx, wy]);
    }
    pts.push([tipX + 1.5, 0]);
    for (let i = waveN; i >= 1; i--) {
      const wx = 5 + (i * (tipX - 11)) / waveN;
      const wy = i % 2 === 1 ? 4.7 : 2.6;
      pts.push([wx, wy]);
    }
    pts.push([5, 3.5]);
    drawPoly(ctx, pts, lCol, outline, 1.2);
    drawPoly(ctx, [[7, -1.2], [tipX - 8, -1.0], [tipX - 1.2, 0], [tipX - 8, 1.0], [7, 1.2]], rCol);
  } else if (variant === 'rapier') {
    // Needle-slender dueling rapier with basket loop guard
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(2, 0, 4.4, -Math.PI * 0.7, Math.PI * 0.7);
    ctx.stroke();
    drawPoly(ctx, [[3.5, -1.9], [tipX - 6, -1.1], [tipX + 1.5, 0], [tipX - 6, 1.1], [3.5, 1.9]], lCol, outline, 1.1);
    drawPoly(ctx, [[5, -0.7], [tipX - 5, -0.4], [tipX, 0], [tipX - 5, 0.4], [5, 0.7]], '#FFFFFF');
    if (weapon.hasEye) drawWeaponEyeAt(ctx, 4.5, 0, time, weapon.eyeColor || rCol, 2.3);
  } else if (variant === 'katana') {
    // Sleek single-edged curved katana with circular gold tsuba & crisp angled kissaki tip!
    drawPoly(ctx, [[2.5, -4.6], [4.3, -4.6], [4.3, 4.6], [2.5, 4.6]], '#EAB308', outline, 1);
    drawPoly(
      ctx,
      [
        [4.5, -2.0],
        [18, -2.5],
        [31, -4.0],
        [tipX + 1, -5.8],
        [tipX - 3.5, -1.4],
        [19, 0.5],
        [4.5, 1.1],
      ],
      lCol,
      outline,
      1.15
    );
    drawPoly(
      ctx,
      [
        [5.5, -0.4],
        [19, -0.8],
        [31.5, -2.0],
        [tipX - 0.8, -5.0],
        [tipX - 3.2, -1.8],
        [19, 0.2],
        [5.5, 0.7],
      ],
      '#FFFFFF'
    );
  } else if (variant === 'gear_greatsword') {
    // Refined Chrono Gear 2H greatsword with sharp teeth & crisp bevels!
    drawPoly(ctx, [[1.5, -7.5], [5, -6], [5, 6], [1.5, 7.5]], '#334155', outline, 1.1);
    drawPoly(ctx, [[5, -4.5], [32, -4.2], [38, 0], [32, 4.2], [5, 4.5]], '#134E4A', outline, 1.2);
    drawPoly(ctx, [[7, -2.2], [29, -2.0], [33, 0], [29, 2.0], [7, 2.2]], lCol);
    const gx = 32;
    const spin = time * 2.4;
    const glow = Math.sin(time * 12) > 0 ? '#6EE7B7' : '#34D399';
    for (let t = 0; t < 8; t++) {
      const a = spin + (t * Math.PI * 2) / 8;
      const tx = gx + Math.cos(a) * 6.5;
      const ty = Math.sin(a) * 6.5;
      drawPoly(
        ctx,
        [
          [gx + Math.cos(a - 0.22) * 3.8, Math.sin(a - 0.22) * 3.8],
          [tx, ty],
          [gx + Math.cos(a + 0.22) * 3.8, Math.sin(a + 0.22) * 3.8],
        ],
        glow,
        outline,
        0.8
      );
    }
    ctx.beginPath();
    ctx.arc(gx, 0, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = glow;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    // Classic sharp Claymore / Longsword (beveled diamond fuller + razor triangular point!)
    drawPoly(ctx, [[1.5, -6.5], [4.5, -4.5], [4.5, 4.5], [1.5, 6.5]], '#64748B', outline, 1.1);
    drawPoly(ctx, [[5, -3.6], [tipX - 8, -3.3], [tipX + 1.5, 0], [tipX - 8, 3.3], [5, 3.6]], lCol, outline, 1.2);
    drawPoly(ctx, [[6, -2.4], [tipX - 8.5, -2.1], [tipX - 0.4, 0], [6, 0]], rCol);
    drawPoly(ctx, [[7, -0.6], [tipX - 8, -0.5], [tipX - 1.5, 0], [tipX - 8, 0.5], [7, 0.6]], '#FFFFFF');
    if (weapon.hasEye) drawWeaponEyeAt(ctx, 4, 0, time, weapon.eyeColor || rCol, 2.5);
  }

  ctx.restore();
}

// Unified ultra-crisp War-Axe renderer inspired by the 16-axe Pixel Sheet!
function drawCrispAxeCore(
  ctx: CanvasRenderingContext2D,
  weapon: RiderWeapon,
  time: number,
  options: { scale?: number } = {}
) {
  const sc = options.scale ?? 1;
  ctx.save();
  if (sc !== 1) ctx.scale(sc, sc);

  const variant = resolveBladeVariant(weapon);
  const lCol = weapon.bladeLeftColor || '#94A3B8';
  const rCol = weapon.bladeRightColor || '#F8FAFC';
  const outline = '#09090B';
  const colored = isColoredBlade(weapon);

  // Flame aura along cutting edges for colored axes!
  if (colored) {
    drawBladeFlameAura(ctx, 13, 30, 8.5, lCol, rCol, time, 0.85);
  }

  // Ornate Haft + Pommel + Top Lance Spike!
  drawPoly(ctx, [[-12, -1.6], [28, -1.6], [33.5, 0], [28, 1.6], [-12, 1.6]], '#57280B', outline, 1.1);
  drawPoly(ctx, [[-14, 0], [-11.5, -2.8], [-9, 0], [-11.5, 2.8]], '#EAB308', outline, 0.9);
  drawPoly(ctx, [[25, -2], [29, -1.8], [34.5, 0], [29, 1.8], [25, 2]], '#E2E8F0', outline, 1);

  if (variant === 'axe_single') {
    // Classic Bearded Single Crescent Axe
    drawPoly(
      ctx,
      [
        [15, -2.5],
        [23, -4],
        [27, -11.5],
        [29.5, -5],
        [28, 0],
        [22, 1.5],
        [15, 1.8],
      ],
      lCol,
      outline,
      1.2
    );
    drawPoly(ctx, [[24.5, -10.2], [28.4, -5], [26.8, -0.8], [24, -4.5]], rCol);
    // Back counterweight spike
    drawPoly(ctx, [[17, 1.8], [21, 5.5], [22.5, 1.8]], '#94A3B8', outline, 1);
  } else if (variant === 'axe_winged') {
    // Winged Golden / Seraph Double Axe
    for (const s of [-1, 1]) {
      drawPoly(
        ctx,
        [
          [16, s * 2],
          [22, s * 5.5],
          [29, s * 13.5],
          [26.5, s * 7.5],
          [29.5, s * 5],
          [25, s * 2],
        ],
        lCol,
        outline,
        1.15
      );
      drawPoly(ctx, [[23, s * 6], [28, s * 12.2], [25.5, s * 6.8]], rCol);
    }
    drawPoly(ctx, [[19, 0], [22, -3], [25, 0], [22, 3]], rCol, outline, 0.9);
  } else if (variant === 'axe_flame') {
    // Asymmetric Magma Jagged Flame Axe!
    for (const s of [-1, 1]) {
      drawPoly(
        ctx,
        [
          [15, s * 2],
          [19, s * 8],
          [23, s * 13],
          [25.5, s * 9],
          [29, s * 12],
          [28, s * 5.5],
          [25, s * 2],
        ],
        lCol,
        outline,
        1.15
      );
      drawPoly(ctx, [[21.5, s * 7.5], [23.2, s * 11.6], [25.2, s * 8], [27.8, s * 10.6], [26.8, s * 5.5]], rCol);
    }
  } else if (variant === 'axe_crystal') {
    // Faceted Crystal Double Crescent Axe!
    for (const s of [-1, 1]) {
      drawPoly(
        ctx,
        [
          [16, s * 2.2],
          [18, s * 8.5],
          [25, s * 13],
          [29, s * 6.5],
          [25, s * 2.2],
        ],
        lCol,
        outline,
        1.15
      );
      drawPoly(ctx, [[20, s * 6.5], [24.6, s * 11.6], [27.5, s * 6.5], [23.5, s * 3.8]], rCol);
    }
    drawPoly(ctx, [[18, 0], [22, -3.5], [26, 0], [22, 3.5]], '#FFFFFF', outline, 0.9);
  } else if (variant === 'axe_saw') {
    // Serrated Sawtooth War-Axe!
    for (const s of [-1, 1]) {
      drawPoly(
        ctx,
        [
          [15, s * 2],
          [17, s * 9],
          [21, s * 11.5],
          [23, s * 9],
          [26, s * 12],
          [28, s * 8.5],
          [30, s * 10.5],
          [27.5, s * 3.5],
          [24, s * 2],
        ],
        lCol,
        outline,
        1.15
      );
      drawPoly(ctx, [[19, s * 8], [25.5, s * 10.4], [28.5, s * 9], [26, s * 5]], rCol);
    }
  } else {
    // Double Crescent & Skull Crescent Axe
    for (const s of [-1, 1]) {
      drawPoly(
        ctx,
        [
          [16, s * 2],
          [17, s * 8.5],
          [24, s * 13],
          [28.5, s * 9.5],
          [26.5, s * 4.5],
          [24.5, s * 2],
        ],
        lCol,
        outline,
        1.15
      );
      drawPoly(ctx, [[21, s * 8], [24.2, s * 11.8], [27.4, s * 9.1], [25.3, s * 5.2]], rCol);
    }
    if (variant === 'axe_skull' && !weapon.hasEye) {
      // Crisp frost/iron skull hub
      drawPoly(ctx, [[18, -3.2], [24, -3.2], [25, 1.5], [22.5, 3.4], [19.5, 3.4], [17, 1.5]], '#E2E8F0', outline, 1);
      px(ctx, 19, -1, 2, 2, '#09090B');
      px(ctx, 22, -1, 2, 2, '#09090B');
    }
  }

  if (weapon.weaponStyle === 'eye_axe' || weapon.hasEye) {
    drawWeaponEyeAt(ctx, 21.5, 0, time, weapon.eyeColor || '#F97316', 3.1);
  }
  ctx.restore();
}

// Unified ultra-crisp Spear & Trident renderer (ZERO mushroom/blunt tips!)
function drawCrispSpearCore(
  ctx: CanvasRenderingContext2D,
  weapon: RiderWeapon,
  time: number,
  options: { scale?: number } = {}
) {
  const sc = options.scale ?? 1;
  ctx.save();
  if (sc !== 1) ctx.scale(sc, sc);

  const variant = resolveBladeVariant(weapon);
  const lCol = weapon.bladeLeftColor || '#38BDF8';
  const rCol = weapon.bladeRightColor || '#FFFFFF';
  const outline = '#09090B';
  const colored = isColoredBlade(weapon);

  if (colored) {
    drawBladeFlameAura(ctx, 20, 41, 4.5, lCol, rCol, time, 0.75);
  }

  // Long dark/ornate polearm shaft + butt spike
  drawPoly(ctx, [[-16, -1.3], [24, -1.3], [24, 1.3], [-16, 1.3]], variant === 'spear_vortex' ? '#27272A' : '#78350F', outline, 1);
  drawPoly(ctx, [[-20, 0], [-15.5, -2.1], [-15.5, 2.1]], '#EAB308', outline, 0.9);

  if (weapon.weaponStyle === 'trident') {
    // Three sharp razor triangular prongs with curved crescent cradle!
    drawPoly(ctx, [[21, -7.5], [24.5, -6], [24.5, 6], [21, 7.5], [23, 0]], lCol, outline, 1);
    drawPoly(ctx, [[23, -6.5], [32, -6.2], [37.5, -5.2], [32, -4.0], [23, -4.2]], lCol, outline, 1.1);
    drawPoly(ctx, [[23, 4.2], [32, 4.0], [37.5, 5.2], [32, 6.2], [23, 6.5]], lCol, outline, 1.1);
    drawPoly(ctx, [[23, -2.3], [33, -1.9], [42, 0], [33, 1.9], [23, 2.3]], rCol, outline, 1.15);
    drawPoly(ctx, [[25, -0.8], [35, -0.6], [40, 0], [35, 0.6], [25, 0.8]], '#FFFFFF');
  } else if (variant === 'spear_vortex') {
    // Vortex Sovereign Lance: black-gold geo spearhead + sharp golden diamond point!
    drawPoly(ctx, [[16, -1.6], [20, -4.5], [24, -1.6], [24, 1.6], [20, 4.5], [16, 1.6]], '#FACC15', outline, 1);
    drawPoly(ctx, [[22, -4.8], [31, -3.5], [41.5, 0], [31, 3.5], [22, 4.8]], '#18181B', outline, 1.2);
    drawPoly(ctx, [[25, -2.6], [33, -2.1], [39.5, 0], [33, 2.1], [25, 2.6]], rCol);
    drawPoly(ctx, [[26, -0.9], [33, -0.7], [37.5, 0], [33, 0.7], [26, 0.9]], '#FFFFFF');
  } else if (variant === 'spear_volt') {
    // Arc Core Lightning Spear: twin forked prongs framing glowing yellow crystal core!
    drawPoly(ctx, [[20, -2.5], [26, -6.5], [38.5, -4.4], [32, -2.5], [25, -1.5]], lCol, outline, 1.1);
    drawPoly(ctx, [[20, 2.5], [26, 6.5], [38.5, 4.4], [32, 2.5], [25, 1.5]], lCol, outline, 1.1);
    drawPoly(ctx, [[24, 0], [28.5, -3.0], [34.5, 0], [28.5, 3.0]], rCol, outline, 1);
    // Crackling cyan lightning between prongs
    if (Math.floor(time * 18) % 2 === 0) {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(35, -4);
      ctx.lineTo(31, 0);
      ctx.lineTo(36, 4);
      ctx.stroke();
    }
  } else if (variant === 'spear_glaive') {
    // Curved Eastern Guan-Dao / Halberd Blade!
    drawPoly(ctx, [[20, -2.5], [24, -2.5], [24, 2.5], [20, 2.5]], '#EAB308', outline, 1);
    drawPoly(
      ctx,
      [
        [23, -1.6],
        [30, -4.8],
        [38.5, -5.8],
        [42.5, -2.5],
        [35, 2.4],
        [23, 2.2],
      ],
      lCol,
      outline,
      1.2
    );
    drawPoly(ctx, [[26, -1.2], [32, -3.6], [39.5, -4.5], [37, -0.5], [26, 0.5]], rCol);
  } else {
    // Classic sharp diamond/leaf winged spearhead!
    drawPoly(ctx, [[20, -5.5], [23, -2], [23, 2], [20, 5.5], [22, 0]], '#EAB308', outline, 1);
    drawPoly(ctx, [[22, -4.4], [30, -3.2], [41, 0], [30, 3.2], [22, 4.4]], lCol, outline, 1.2);
    drawPoly(ctx, [[24, -2.0], [31, -1.5], [38.5, 0], [24, 0]], rCol);
    drawPoly(ctx, [[25, -0.6], [33, -0.4], [37, 0], [33, 0.4], [25, 0.6]], '#FFFFFF');
  }

  if (weapon.hasEye) {
    drawWeaponEyeAt(ctx, 25, 0, time, weapon.eyeColor || rCol, 2.7);
  }
  ctx.restore();
}

// Unified ultra-crisp Recurve Bow + Glowing Feathered Arrow renderer!
function drawCrispBowCore(
  ctx: CanvasRenderingContext2D,
  weapon: RiderWeapon,
  time: number,
  options: { scale?: number; pull?: number } = {}
) {
  const sc = options.scale ?? 1;
  const pull = options.pull ?? (0.5 + 0.5 * Math.sin(time * 7)) * 4.5;
  const lCol = weapon.bladeLeftColor || '#EAB308';
  const rCol = weapon.bladeRightColor || '#FFFFFF';
  const outline = '#09090B';

  ctx.save();
  if (sc !== 1) ctx.scale(sc, sc);

  // Curved arched bow limbs with dark outline & bright edge highlights
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-4, -15.5);
  ctx.quadraticCurveTo(6.5, -10, 4.5, 0);
  ctx.quadraticCurveTo(6.5, 10, -4, 15.5);
  ctx.stroke();

  ctx.strokeStyle = lCol;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -15.5);
  ctx.quadraticCurveTo(6.5, -10, 4.5, 0);
  ctx.quadraticCurveTo(6.5, 10, -4, 15.5);
  ctx.stroke();

  ctx.strokeStyle = rCol;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-2, -13);
  ctx.quadraticCurveTo(5.2, -8, 4, 0);
  ctx.quadraticCurveTo(5.2, 8, -2, 13);
  ctx.stroke();

  // Ornate center riser handle (or living blinking eye!)
  drawPoly(ctx, [[2.5, -3.5], [6.2, -2.8], [6.2, 2.8], [2.5, 3.5]], '#EAB308', outline, 1);

  // Taut animated glowing bowstring
  ctx.strokeStyle = rCol;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-4, -15);
  ctx.lineTo(-4.5 - pull, 0);
  ctx.lineTo(-4, 15);
  ctx.stroke();

  // Nocked Arrow with feathered fletching + crisp shaft + SHARP triangular arrowhead!
  const tailX = -5 - pull;
  const headX = 16.5;
  // Feathered tail fletching
  drawPoly(ctx, [[tailX - 2, -2.8], [tailX + 3, -1], [tailX + 1, 0], [tailX + 3, 1], [tailX - 2, 2.8]], lCol, outline, 0.8);
  // Arrow shaft
  drawPoly(ctx, [[tailX, -0.9], [headX - 3, -0.9], [headX - 3, 0.9], [tailX, 0.9]], '#FFFFFF', outline, 0.7);
  // Sharp triangular arrowhead
  drawPoly(ctx, [[headX - 5, -3.6], [headX + 3.5, 0], [headX - 5, 3.6], [headX - 3.2, 0]], rCol, outline, 1);
  drawPoly(ctx, [[headX - 3.2, -1.5], [headX + 1.5, 0], [headX - 3.2, 1.5]], '#FFFFFF');

  if (weapon.weaponStyle === 'eye_bow' || weapon.hasEye) {
    drawWeaponEyeAt(ctx, 4.5, 0, time, weapon.eyeColor || '#EF4444', 2.7);
  }
  ctx.restore();
}

export function drawRiderSprite(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  skin: RiderSkin,
  weapon: RiderWeapon,
  time: number,
  options: {
    hurt?: boolean;
    guard?: boolean;
    lunge?: number;
    lungeTargetX?: number;
    defeated?: boolean;
    deathProgress?: number;
    aura?: RiderAura | null;
    shield?: RiderShield | null;
    eyeSwordMode?: 0 | 1 | 2;
  } = {}
) {
  const dp = Math.max(0, Math.min(1, options.deathProgress ?? (options.defeated ? 1 : 0)));
  const isDead = options.defeated || dp > 0;
  const bob = isDead ? 0 : Math.sin(time * 5.2) > 0 ? 0 : 1;
  const dist = (options.lungeTargetX ?? 126) - baseX;
  const x = Math.round(baseX + (options.lunge || 0) * Math.min(72, dist * 0.55) - dp * 12);
  const y = Math.round(baseY + bob + (dp > 0.28 ? (dp - 0.28) * 18 : 0));

  if (getOverdriveCharacterStyle() === 'wayang') {
    const pose = isDead
      ? 'defeat'
      : options.hurt
      ? 'hurt'
      : options.guard
      ? 'guard'
      : (options.lunge || 0) > 0.08
      ? 'attack'
      : 'idle';
    // Match pixel sprite foot-line (pixel sprite drawn at baseY typically stands on baseY + 39)
    drawWayangFlashRider(ctx, x, y + 39, skin, weapon, time, {
      pose,
      scale: 0.45,
      hurt: options.hurt,
      guard: options.guard,
      lunge: options.lunge,
      defeated: options.defeated,
      deathProgress: dp,
      aura: options.aura ?? null,
      shield: options.shield ?? null,
    });
    return;
  }

  const p = skin.palette;
  const style = skin.armorStyle || 'rider';
  const isKnightly =
    style === 'knight_plate' ||
    style === 'paladin_cobalt' ||
    style === 'samurai_red' ||
    style === 'leather' ||
    style === 'chainmail' ||
    style === 'mage_coat' ||
    style === 'cleric_white' ||
    style === 'shadow_hood' ||
    style === 'kitsune_robe' ||
    style === 'bat_wing' ||
    style === 'horned_knight' ||
    style === 'skull_reaper' ||
    style === 'royal_cape' ||
    style === 'templar_cyan' ||
    style === 'dark_lord' ||
    style === 'dragon_knight' ||
    style === 'cyber_mech' ||
    style === 'angel_seraph' ||
    style === 'pharaoh_sun' ||
    style === 'frost_lich' ||
    style === 'superior_four_horn' ||
    style === 'dragon_wings' ||
    style === 'angel_wings';

  // Ground shadow widens as hero collapses
  px(ctx, x - 14 - dp * 8, baseY + 34, 30 + dp * 16, 5, 'rgba(0,0,0,0.38)');

  // Back layer of active Aura skill (stays ON until end of wave!)
  if (options.aura && !isDead) {
    drawRiderAura(ctx, x, y, options.aura, time, 'back');
  } else if (p.aura && !isDead) {
    ctx.globalAlpha = 0.24 + Math.sin(time * 8) * 0.1;
    px(ctx, x - 14, y - 14, 30, 50, p.aura);
    ctx.globalAlpha = 1;
  }

  // Rotate hero backward onto the ground during death sequence!
  ctx.save();
  if (dp > 0) {
    const pivotX = x - 6;
    const pivotY = baseY + 34;
    const fallAngle =
      dp < 0.28
        ? -dp * 0.65
        : dp < 0.65
        ? -0.18 - ((dp - 0.28) / 0.37) * 0.65
        : -0.83 - ((dp - 0.65) / 0.35) * 0.74;
    ctx.translate(pivotX, pivotY);
    ctx.rotate(fallAngle);
    ctx.translate(-pivotX, -pivotY);
  }

  const flashWhite = options.hurt && Math.floor(time * 24) % 2 === 0;
  const main = flashWhite ? '#FFFFFF' : p.armorMain;
  const shade = flashWhite ? '#FFFFFF' : p.armorShade;
  const dark = flashWhite ? '#FFFFFF' : p.suitDark;
  const trim = flashWhite ? '#FFFFFF' : p.whiteTrim;
  const hi = flashWhite ? '#FFFFFF' : p.armorHighlight;

  // Flowing scarf / wings / fantasy cape behind armor
  const w1 = Math.round(Math.sin(time * 10) * 2);
  const w2 = Math.round(Math.cos(time * 10) * 2.5);
  if (style === 'dragon_wings') {
    // Epic wide spiked membrane Dragon Wings with bone claws & flapping wave!
    const wCol = flashWhite ? '#FFFFFF' : skin.wingsColor || shade;
    const boneCol = flashWhite ? '#FFFFFF' : skin.hornColor || trim;
    const wb = Math.round(Math.sin(time * 7.2) * 3.5);
    // Left wing
    drawPoly(
      ctx,
      [
        [x - 8, y + 4],
        [x - 24, y - 16 + wb],
        [x - 42, y - 10 + wb * 1.2],
        [x - 36, y + 6 + wb * 0.8],
        [x - 40, y + 18 + wb * 0.5],
        [x - 24, y + 14],
        [x - 10, y + 14],
      ],
      wCol,
      dark,
      1
    );
    drawPoly(ctx, [[x - 8, y + 4], [x - 24, y - 16 + wb], [x - 21, y - 13 + wb], [x - 9, y + 7]], boneCol);
    drawPoly(ctx, [[x - 24, y - 16 + wb], [x - 42, y - 10 + wb * 1.2], [x - 36, y - 7 + wb]], boneCol);
    px(ctx, x - 28, y - 2 + wb * 0.6, 5, 3, hi);
    // Right wing
    drawPoly(
      ctx,
      [
        [x + 8, y + 4],
        [x + 24, y - 16 + wb],
        [x + 42, y - 10 + wb * 1.2],
        [x + 36, y + 6 + wb * 0.8],
        [x + 40, y + 18 + wb * 0.5],
        [x + 24, y + 14],
        [x + 10, y + 14],
      ],
      wCol,
      dark,
      1
    );
    drawPoly(ctx, [[x + 8, y + 4], [x + 24, y - 16 + wb], [x + 21, y - 13 + wb], [x + 9, y + 7]], boneCol);
    drawPoly(ctx, [[x + 24, y - 16 + wb], [x + 42, y - 10 + wb * 1.2], [x + 36, y - 7 + wb]], boneCol);
    px(ctx, x + 23, y - 2 + wb * 0.6, 5, 3, hi);
  } else if (style === 'angel_wings') {
    // Luminous multi-tier feathered Angelic Seraph Pinions + floating halo!
    const wCol = flashWhite ? '#FFFFFF' : skin.wingsColor || '#FFFFFF';
    const tipCol = flashWhite ? '#FFFFFF' : p.armorHighlight;
    const wb = Math.round(Math.sin(time * 5.8) * 3);
    // Back upper feathers (left & right)
    for (const side of [-1, 1]) {
      drawPoly(
        ctx,
        [
          [x + side * 8, y + 2],
          [x + side * 26, y - 18 + wb],
          [x + side * 41, y - 14 + wb * 1.2],
          [x + side * 36, y - 2 + wb],
          [x + side * 40, y + 8 + wb * 0.8],
          [x + side * 28, y + 12 + wb * 0.5],
          [x + side * 32, y + 20 + wb * 0.4],
          [x + side * 14, y + 16],
        ],
        wCol,
        shade,
        0.9
      );
      // Inner feather highlight plumes
      px(ctx, x + side * 22 - (side < 0 ? 4 : 0), y - 10 + wb, 8, 2, tipCol);
      px(ctx, x + side * 24 - (side < 0 ? 4 : 0), y - 1 + wb * 0.8, 9, 2, tipCol);
      px(ctx, x + side * 18 - (side < 0 ? 4 : 0), y + 8 + wb * 0.5, 8, 2, tipCol);
    }
    // Floating luminous halo above helm
    ctx.save();
    ctx.strokeStyle = flashWhite ? '#FFFFFF' : skin.hornColor || '#FACC15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y - 23 + Math.sin(time * 4) * 1.2, 9, 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (style === 'bat_wing' || style === 'angel_seraph' || style === 'dragon_knight') {
    const wCol = flashWhite ? '#FFFFFF' : skin.wingsColor || shade;
    const wingBeat = Math.round(Math.sin(time * 6.5) * 2);
    px(ctx, x - 27, y - 5 + wingBeat, 15, 14, wCol);
    px(ctx, x - 33, y + 6 + wingBeat, 13, 12, wCol);
    px(ctx, x + 12, y - 5 + wingBeat, 15, 14, wCol);
    px(ctx, x + 20, y + 6 + wingBeat, 13, 12, wCol);
    px(ctx, x - 23, y - 3 + wingBeat, 6, 3, hi);
    px(ctx, x + 17, y - 3 + wingBeat, 6, 3, hi);
    if (style === 'angel_seraph') {
      px(ctx, x - 7, y - 24, 14, 2, '#FACC15'); // floating halo!
    }
  } else if (style === 'cyber_mech') {
    // Jet thruster backpack with animated cyan/magenta flame exhaust
    px(ctx, x - 14, y + 2, 28, 12, dark);
    px(ctx, x - 16, y + 12, 4, 4 + Math.abs(w1), p.visorGlow);
    px(ctx, x + 12, y + 12, 4, 4 + Math.abs(w2), p.visorGlow);
  } else if (
    style === 'shadow_hood' ||
    style === 'mage_coat' ||
    style === 'cleric_white' ||
    style === 'paladin_cobalt' ||
    style === 'horned_knight' ||
    style === 'superior_four_horn' ||
    style === 'skull_reaper' ||
    style === 'royal_cape' ||
    style === 'templar_cyan' ||
    style === 'cape_rider' ||
    style === 'dark_lord' ||
    style === 'pharaoh_sun' ||
    style === 'frost_lich'
  ) {
    const cCol = flashWhite ? '#FFFFFF' : skin.capeColor || p.scarf;
    px(ctx, x - 16, y + 2, 9, 23, cCol);
    px(ctx, x - 22 + Math.round(w1 * 0.6), y + 8, 9, 21, cCol);
    px(ctx, x - 26 + Math.round(w2 * 0.6), y + 14, 6, 15, p.scarfShade);
    if (style === 'cape_rider') {
      px(ctx, x - 14, y - 2 + w1 * 0.4, 11, 4, p.scarf);
      px(ctx, x - 25, y - 1 + w1, 12, 3, p.scarf);
    }
  } else {
    px(ctx, x - 14, y - 2 + w1 * 0.4, 11, 5, p.scarf);
    px(ctx, x - 24, y - 1 + w1, 12, 4, p.scarf);
    px(ctx, x - 31, y + 1 + w2, 8, 3, p.scarfShade);
    px(ctx, x - 35, y + w2, 4, 2, p.scarf);
  }

  // Legs & boots
  px(ctx, x - 9, y + 18, 7, 10, dark);
  px(ctx, x - 7, y + 18, 2, 10, p.suitStripe);
  px(ctx, x - 9, y + 20, 6, 4, main);
  px(ctx, x - 8, y + 24, 5, 3, shade);
  px(ctx, x - 10, y + 27, 8, 8, isKnightly ? shade : trim);
  px(ctx, x - 10, y + 33, 10, 3, isKnightly ? '#78350F' : trim);

  px(ctx, x + 2, y + 18, 7, 10, dark);
  px(ctx, x + 4, y + 18, 2, 10, p.suitStripe);
  px(ctx, x + 3, y + 20, 6, 4, main);
  px(ctx, x + 4, y + 24, 5, 3, shade);
  px(ctx, x + 2, y + 27, 8, 8, isKnightly ? shade : trim);
  px(ctx, x + 2, y + 33, 11, 3, isKnightly ? '#78350F' : trim);

  // Robe / tabard hem
  if (
    style === 'paladin_cobalt' ||
    style === 'knight_plate' ||
    style === 'royal_cape' ||
    style === 'templar_cyan' ||
    style === 'dark_lord' ||
    style === 'pharaoh_sun'
  ) {
    px(ctx, x - 4, y + 17, 8, 12, trim);
    px(ctx, x - 2, y + 18, 4, 10, p.suitStripe);
  } else if (
    style === 'cleric_white' ||
    style === 'mage_coat' ||
    style === 'kitsune_robe' ||
    style === 'skull_reaper' ||
    style === 'frost_lich'
  ) {
    px(ctx, x - 11, y + 16, 22, 14, main);
    px(ctx, x - 9, y + 18, 18, 12, shade);
    px(ctx, x - 3, y + 16, 6, 14, trim);
  }

  // Torso & Armor Plates
  px(ctx, x - 10, y + 3, 20, 16, dark);
  px(ctx, x - 9, y + 4, 18, 10, main);
  if (style === 'chainmail') {
    for (let cy = 0; cy < 4; cy++) {
      for (let cx = 0; cx < 4; cx++) {
        px(ctx, x - 7 + cx * 4, y + 5 + cy * 3, 2, 2, hi);
      }
    }
  } else if (style === 'leather') {
    px(ctx, x - 8, y + 2, 16, 3, trim);
    for (let i = 0; i < 6; i++) px(ctx, x - 6 + i * 2, y + 5 + i * 2, 3, 2, hi);
  } else if (style === 'cleric_white') {
    px(ctx, x - 1, y + 5, 2, 6, '#2DD4BF');
    px(ctx, x - 3, y + 7, 6, 2, '#2DD4BF');
  } else if (style === 'samurai_red') {
    px(ctx, x - 9, y + 5, 18, 2, '#FACC15');
    px(ctx, x - 9, y + 9, 18, 2, '#7F1D1D');
    px(ctx, x - 9, y + 12, 18, 2, '#FACC15');
  } else if (style === 'bat_wing') {
    px(ctx, x - 7, y + 3, 14, 10, shade);
    px(ctx, x - 1, y + 4, 2, 8, trim);
    px(ctx, x - 4, y + 6, 8, 2, trim);
  } else if (style === 'dark_lord' || style === 'cyber_mech') {
    // Glowing chest core crystal!
    px(ctx, x - 8, y + 4, 16, 9, shade);
    px(ctx, x - 2, y + 6, 4, 4, p.visorGlow);
    px(ctx, x - 7, y + 5, 3, 2, trim);
    px(ctx, x + 4, y + 5, 3, 2, trim);
  } else if (style === 'frost_lich') {
    // Exposed glowing ribcage armor!
    for (let r = 0; r < 3; r++) {
      px(ctx, x - 6, y + 5 + r * 3, 12, 2, '#E2E8F0');
    }
    px(ctx, x - 1, y + 4, 2, 10, p.visorGlow);
  } else if (style === 'pharaoh_sun') {
    px(ctx, x - 8, y + 3, 16, 4, '#FACC15');
    px(ctx, x - 3, y + 7, 6, 6, '#38BDF8');
  } else {
    px(ctx, x - 7, y + 3, 14, 5, hi);
    px(ctx, x - 4, y + 8, 8, 6, main);
    px(ctx, x - 6, y + 5, 3, 2, trim);
    px(ctx, x + 3, y + 5, 3, 2, trim);
  }

  // Broad armored pauldrons
  const pauldronH =
    style === 'paladin_cobalt' ||
    style === 'knight_plate' ||
    style === 'samurai_red' ||
    style === 'horned_knight' ||
    style === 'royal_cape' ||
    style === 'dark_lord' ||
    style === 'dragon_knight' ||
    style === 'superior_four_horn' ||
    style === 'dragon_wings' ||
    style === 'angel_wings'
      ? 8
      : 6;
  px(ctx, x - 15, y + 1, 9, pauldronH, main);
  px(ctx, x - 15, y, 5, 3, hi);
  px(ctx, x + 6, y + 1, 9, pauldronH, main);
  px(ctx, x + 10, y, 5, 3, hi);
  if (
    style === 'paladin_cobalt' ||
    style === 'samurai_red' ||
    style === 'royal_cape' ||
    style === 'cape_rider' ||
    style === 'pharaoh_sun' ||
    style === 'angel_seraph'
  ) {
    px(ctx, x - 15, y + 1, 9, 2, '#FACC15');
    px(ctx, x + 6, y + 1, 9, 2, '#FACC15');
  }
  if (style === 'dark_lord') {
    const phCol = skin.hornColor || '#FACC15';
    drawPoly(ctx, [[x - 14, y + 2], [x - 19, y - 5], [x - 10, y + 1]], phCol, '#09090B', 0.9);
    drawPoly(ctx, [[x + 14, y + 2], [x + 19, y - 5], [x + 10, y + 1]], phCol, '#09090B', 0.9);
  } else if (style === 'dragon_knight') {
    px(ctx, x - 16, y - 3, 3, 4, skin.hornColor || '#FACC15');
    px(ctx, x + 13, y - 3, 3, 4, skin.hornColor || '#FACC15');
  }

  // Belt & Buckle
  px(ctx, x - 10, y + 15, 20, 4, p.beltBand);
  px(ctx, x - 4, y + 14, 8, 6, style === 'rider' || style === 'cape_rider' ? main : '#FACC15');
  px(ctx, x - 3, y + 15, 6, 4, hi);
  px(ctx, x - 1, y + 16, 2, 2, '#18181B');

  // Arms
  const wStyle = weapon.weaponStyle || (weapon.mode === 'fist' ? 'fist' : weapon.mode === 'dual' ? 'dual' : 'sword_1h');
  if (weapon.isTwoHanded || wStyle === 'greatsword_2h') {
    px(ctx, x - 10, y + 8, 8, 7, dark);
    px(ctx, x - 4, y + 10, 14, 5, main);
    px(ctx, x + 4, y + 10, 7, 5, trim);
  } else {
    px(ctx, x - 13, y + 6, 5, 9, dark);
    px(ctx, x - 14, y + 13, 6, 5, trim);
    px(ctx, x - 14, y + 12, 6, 2, main);

    px(ctx, x + 8, y + 6, 6, 9, dark);
    px(ctx, x + 9, y + 12, 6, 2, main);
    px(ctx, x + 9, y + 13, 6, 5, trim);
  }

  // WEAPON RENDERING (Supporting 30 new animated eyes, bows, axes, pistols, dual pistols, spears, scythes!)
  const lCol = weapon.bladeLeftColor;
  const rCol = weapon.bladeRightColor;
  const drawLivingWeaponEye = (ex: number, ey: number, radius = 3) => {
    const blink = Math.sin(time * 2.9 + ex) > 0.94;
    px(ctx, ex - radius, ey - (blink ? 0 : radius), radius * 2 + 1, blink ? 2 : radius * 2, '#09090B');
    if (!blink) {
      const lookX = Math.round(Math.sin(time * 4.5) * 1.1);
      px(ctx, ex - radius + 1, ey - radius + 1, radius * 2 - 1, radius * 2 - 2, '#FFFFFF');
      px(ctx, ex + lookX, ey - 1, 2, 3, weapon.eyeColor || '#EF4444');
      px(ctx, ex + lookX, ey, 1, 1, '#09090B');
    }
  };

  if (weapon.spriteSheet) {
    ctx.save();
    const rot = (weapon.isTwoHanded ? -0.78 : -0.62) + (options.lunge || 0) * 1.25;
    ctx.translate(x + (weapon.isTwoHanded ? 9 : 12), y + 11);
    ctx.rotate(rot);
    drawItchSwordSprite(ctx, weapon, time);
    ctx.restore();
  } else if (wStyle === 'cursed_eye') {
    drawCursedEyeBlade(ctx, x, y, time, options.eyeSwordMode ?? 1, options.lunge || 0);
  } else if (wStyle === 'cursed_eye_classic') {
    drawCursedEyeBladeClassic(ctx, x, y, time, options.eyeSwordMode ?? 1, options.lunge || 0);
  } else if (wStyle === 'ganjang_flame') {
    drawGanjangBlade(ctx, x, y, time, options.lunge || 0);
  } else if (
    wStyle === 'sword_1h' ||
    wStyle === 'greatsword_2h' ||
    wStyle === 'dark_lord_sword' ||
    wStyle === 'eye_sword' ||
    wStyle === 'katana_iaido' ||
    weapon.isTwoHanded
  ) {
    ctx.save();
    const rot =
      wStyle === 'dark_lord_sword' || wStyle === 'greatsword_2h' || weapon.isTwoHanded
        ? -0.82 + (options.lunge || 0) * 1.42
        : wStyle === 'katana_iaido'
        ? -0.52 + (options.lunge || 0) * 1.2
        : -0.64 + (options.lunge || 0) * 1.15;
    ctx.translate(x + (weapon.isTwoHanded ? 7 : 12), y + 11);
    ctx.rotate(rot);
    drawCrispSwordCore(ctx, weapon, time);
    ctx.restore();
  } else if (wStyle === 'bow' || wStyle === 'eye_bow') {
    ctx.save();
    ctx.translate(x + 14, y + 6);
    drawCrispBowCore(ctx, weapon, time);
    ctx.restore();
  } else if (wStyle === 'axe' || wStyle === 'eye_axe') {
    ctx.save();
    ctx.translate(x + 11, y + 12);
    ctx.rotate(-0.6 + (options.lunge || 0) * 1.2);
    drawCrispAxeCore(ctx, weapon, time);
    ctx.restore();
  } else if (wStyle === 'pistol') {
    // Animated Recoil + Muzzle Spark Pistol!
    const shoot = (time * 5.2) % 1;
    const recoil = shoot < 0.2 ? -2 : 0;
    const muzzle = shoot < 0.22;
    px(ctx, x + 11 + recoil, y + 9, 4, 7, '#27272A');
    px(ctx, x + 11 + recoil, y + 6, 13, 5, lCol);
    px(ctx, x + 12 + recoil, y + 7, 10, 2, rCol);
    if (weapon.hasEye) drawLivingWeaponEye(x + 15 + recoil, y + 8, 2);
    if (muzzle) {
      px(ctx, x + 24, y + 4, 5, 8, rCol);
      px(ctx, x + 26, y + 6, 5, 4, '#FFFFFF');
    }
  } else if (wStyle === 'dual_pistol') {
    // Twin Left & Right Rapid Pistols with Alternating Muzzle Flashes!
    const sR = (time * 6) % 1 < 0.25;
    const sL = ((time * 6) + 0.5) % 1 < 0.25;
    // Left-hand pistol
    px(ctx, x - 19, y + 8, 9, 4, rCol);
    px(ctx, x - 14, y + 11, 3, 5, '#27272A');
    if (sL) {
      px(ctx, x - 24, y + 6, 5, 6, lCol);
      px(ctx, x - 26, y + 8, 4, 2, '#FFFFFF');
    }
    // Right-hand pistol
    px(ctx, x + 12, y + 8, 12, 4, lCol);
    px(ctx, x + 12, y + 11, 4, 6, '#27272A');
    if (sR) {
      px(ctx, x + 24, y + 6, 5, 7, rCol);
      px(ctx, x + 26, y + 8, 5, 3, '#FFFFFF');
    }
  } else if (wStyle === 'spear' || wStyle === 'trident') {
    ctx.save();
    ctx.translate(x + 10, y + 12);
    ctx.rotate(-0.48 + (options.lunge || 0) * 0.92);
    drawCrispSpearCore(ctx, weapon, time);
    ctx.restore();
  } else if (wStyle === 'scythe') {
    // Animated Grim Soul Scythe with Sharp Curved Crescent & Optional Living Eye!
    ctx.save();
    ctx.translate(x + 12, y + 12);
    ctx.rotate(-0.45 + (options.lunge || 0) * 1.15);
    drawPoly(ctx, [[-14, -1.3], [26, -1.3], [26, 1.3], [-14, 1.3]], '#27272A', '#09090B', 1);
    drawPoly(
      ctx,
      [
        [22, -2],
        [28, 0],
        [26, 14],
        [15, 19],
        [5, 17],
        [14, 13],
        [21, 9],
      ],
      lCol,
      '#09090B',
      1.15
    );
    drawPoly(ctx, [[15, 15.5], [6, 16.8], [16, 13.2], [23, 10]], rCol);
    if (weapon.hasEye) drawLivingWeaponEye(24, 1, 3);
    ctx.restore();
  } else if (wStyle === 'hammer') {
    // Titan Animated Warhammer with crackling shockwaves!
    ctx.save();
    ctx.translate(x + 10, y + 12);
    ctx.rotate(-0.62 + (options.lunge || 0) * 1.25);
    px(ctx, -6, -1, 30, 3, '#78350F');
    px(ctx, 18, -11, 13, 22, lCol);
    px(ctx, 20, -9, 9, 18, shade);
    px(ctx, 18, -12, 13, 3, rCol);
    px(ctx, 18, 9, 13, 3, rCol);
    if (Math.floor(time * 14) % 2 === 0) {
      px(ctx, 32, -8, 2, 16, '#FFFFFF');
    }
    if (weapon.hasEye) drawLivingWeaponEye(24, 0, 3);
    ctx.restore();
  } else if (wStyle === 'staff') {
    // Archmage Astral Staff with Floating Orbiting Crystal Orb!
    ctx.save();
    ctx.translate(x + 12, y + 12);
    ctx.rotate(-0.32 + (options.lunge || 0) * 0.7);
    px(ctx, -10, -1, 36, 2, '#451A03');
    px(ctx, 24, -5, 4, 10, '#FACC15');
    const floatY = Math.round(Math.sin(time * 6) * 2);
    px(ctx, 29, -4 + floatY, 8, 8, lCol);
    px(ctx, 31, -2 + floatY, 4, 4, '#FFFFFF');
    const ox = 33 + Math.round(Math.cos(time * 8) * 5);
    const oy = floatY + Math.round(Math.sin(time * 8) * 5);
    px(ctx, ox, oy, 2, 2, rCol);
    ctx.restore();
  } else if (wStyle === 'whip_blade') {
    // Animated Rippling Segmented Chain-Whip Sword!
    ctx.save();
    ctx.translate(x + 12, y + 11);
    ctx.rotate(-0.2 + (options.lunge || 0) * 0.9);
    px(ctx, -4, -1, 6, 3, '#18181B');
    px(ctx, 2, -4, 3, 8, rCol);
    for (let s = 0; s < 10; s++) {
      const sx = 5 + s * 3.2;
      const sy = Math.sin(time * 14 - s * 0.55) * (1 + s * 0.5);
      px(ctx, sx, sy - 1, 3, 3, s % 2 === 0 ? lCol : rCol);
    }
    ctx.restore();
  } else if (wStyle === 'cannon') {
    // Heavy Cyber/Dragon Buster Arm Cannon with pulsing plasma core!
    const pulse = Math.floor(time * 12) % 2 === 0;
    px(ctx, x + 8, y + 4, 22, 10, shade);
    px(ctx, x + 10, y + 6, 18, 6, lCol);
    px(ctx, x + 28, y + 5, 4, 8, '#18181B');
    px(ctx, x + 31, y + 6, 4 + (pulse ? 3 : 0), 6, pulse ? '#FFFFFF' : rCol);
  } else if (wStyle === 'mace') {
    // Animated Spiked Iron/Elemental Morningstar Mace with pulsing aura spikes!
    ctx.save();
    ctx.translate(x + 12, y + 12);
    ctx.rotate(-0.62 + (options.lunge || 0) * 1.25);
    px(ctx, -6, -1, 26, 3, '#52525B');
    px(ctx, 18, -7, 13, 14, lCol);
    px(ctx, 20, -5, 9, 10, '#E2E8F0');
    const spCol = Math.floor(time * 12) % 2 === 0 ? '#FFFFFF' : rCol;
    px(ctx, 23, -11, 3, 4, spCol);
    px(ctx, 23, 7, 3, 4, spCol);
    px(ctx, 31, -2, 4, 4, spCol);
    px(ctx, 28, -9, 3, 3, rCol);
    px(ctx, 28, 6, 3, 3, rCol);
    if (weapon.hasEye) drawLivingWeaponEye(24, 0, 3);
    ctx.restore();
  } else if (wStyle === 'gauntlet') {
    // Animated Dragon Gauntlet (Boosted Gear / Divine Dividing / Void Eye Claw!)
    const gPulse = Math.floor(time * 10) % 2 === 0;
    px(ctx, x + 7, y + 6, 15, 11, lCol);
    px(ctx, x + 9, y + 5, 11, 3, '#FACC15');
    px(ctx, x + 21, y + 5, 5, 3, '#FFFFFF');
    px(ctx, x + 21, y + 9, 6, 3, rCol);
    px(ctx, x + 21, y + 13, 5, 3, '#FFFFFF');
    if (weapon.hasEye) {
      drawLivingWeaponEye(x + 14, y + 11, 3);
    } else {
      px(ctx, x + 12, y + 9, 5, 5, gPulse ? '#FFFFFF' : rCol);
      px(ctx, x + 13, y + 10, 3, 3, rCol);
    }
  } else if (wStyle === 'claw') {
    const swipe = Math.round(Math.sin(time * 10) * 1.5);
    px(ctx, x + 10, y + 10, 6, 6, lCol);
    for (let c = 0; c < 3; c++) {
      px(ctx, x + 16, y + 8 + c * 3 + swipe, 14 - c * 2, 2, c % 2 === 0 ? rCol : '#FFFFFF');
    }
    px(ctx, x - 18, y + 10, 5, 5, lCol);
    for (let c = 0; c < 2; c++) {
      px(ctx, x - 26, y + 9 + c * 3 - swipe, 8, 2, rCol);
    }
  } else if (wStyle === 'chakram') {
    const cx = x + 18 + (options.lunge || 0) * 12;
    const cy = y + 8;
    px(ctx, cx - 7, cy - 7, 14, 14, lCol);
    px(ctx, cx - 4, cy - 4, 8, 8, '#09090B');
    for (let b = 0; b < 4; b++) {
      const ba = time * 12 + (Math.PI * 2 * b) / 4;
      px(ctx, cx + Math.round(Math.cos(ba) * 8), cy + Math.round(Math.sin(ba) * 8), 3, 3, '#FFFFFF');
    }
  } else if (wStyle === 'twin_dagger') {
    // Dual crisp sharp daggers!
    ctx.save();
    ctx.translate(x - 15, y + 11);
    ctx.rotate(-2.2);
    drawPoly(ctx, [[0, -2.5], [14, -2], [20, 0], [14, 2], [0, 2.5]], rCol, '#09090B', 1);
    ctx.restore();
    ctx.save();
    ctx.translate(x + 13, y + 11);
    ctx.rotate(-0.7 + (options.lunge || 0) * 1.1);
    drawPoly(ctx, [[0, -2.5], [15, -2], [21, 0], [15, 2], [0, 2.5]], lCol, '#09090B', 1);
    drawPoly(ctx, [[3, -0.7], [17, 0], [3, 0.7]], '#FFFFFF');
    ctx.restore();
  } else if (weapon.mode === 'bait_dual' || weapon.mode === 'dual' || weapon.mode === 'thunder') {
    // Crisp Dual Swords (Offhand + Mainhand both rendered with sharp triangular tips!)
    ctx.save();
    ctx.translate(x - 15, y + 11);
    ctx.rotate(-2.15 - (options.lunge || 0) * 0.6);
    drawCrispSwordCore(
      ctx,
      { ...weapon, bladeLeftColor: rCol, bladeRightColor: '#FFFFFF', isTwoHanded: false },
      time,
      { scale: 0.78 }
    );
    ctx.restore();
    ctx.save();
    ctx.translate(x + 13, y + 11);
    ctx.rotate(-0.62 + (options.lunge || 0) * 1.18);
    drawCrispSwordCore(ctx, weapon, time, { scale: 0.92 });
    ctx.restore();
  } else if (weapon.mode === 'hiragana' || weapon.mode === 'katakana') {
    // Hiragana Blade / Katakana Edge with razor-sharp curved/straight geometry!
    ctx.save();
    ctx.translate(x + 13, y + 11);
    ctx.rotate(-0.62 + (options.lunge || 0) * 1.15);
    drawCrispSwordCore(ctx, weapon, time, { scale: 0.9 });
    ctx.restore();
  } else if (!isDead && Math.floor(time * 10) % 2 === 0) {
    px(ctx, x + 14, y + 11, 2, 2, '#FEF08A');
    px(ctx, x + 16, y + 14, 2, 2, '#FFD21E');
  }

  // HEAD / HELMET VARIATIONS
  const visorDim = isDead && dp > 0.35;
  if (style === 'bat_wing') {
    px(ctx, x - 8, y - 22, 4, 10, skin.hornColor || main);
    px(ctx, x + 4, y - 22, 4, 10, skin.hornColor || main);
    px(ctx, x - 8, y - 14, 16, 16, main);
    px(ctx, x - 2, y - 14, 4, 12, hi);
    px(ctx, x - 5, y - 8, 10, 3, '#020617');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 3, 2, p.visorGlow);
      px(ctx, x + 1, y - 7, 3, 2, p.visorGlow);
    }
  } else if (style === 'dark_lord') {
    // Jagged Obsidian Crowned Dark Lord Helm!
    const hCol = skin.hornColor || '#FACC15';
    px(ctx, x - 11, y - 23, 4, 11, hCol);
    px(ctx, x - 2, y - 20, 4, 7, hCol);
    px(ctx, x + 7, y - 23, 4, 11, hCol);
    px(ctx, x - 8, y - 14, 16, 16, dark);
    px(ctx, x - 6, y - 12, 12, 12, main);
    px(ctx, x - 5, y - 8, 10, 3, '#020617');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 3, 2, p.visorGlow);
      px(ctx, x + 1, y - 7, 3, 2, p.visorGlow);
    }
  } else if (style === 'dragon_knight') {
    // Classic Bahamut Dragon Horns & Fierce Slit Visor Helm
    const hCol = skin.hornColor || trim;
    px(ctx, x - 10, y - 22, 4, 9, hCol);
    px(ctx, x + 6, y - 22, 4, 9, hCol);
    px(ctx, x - 8, y - 14, 16, 16, main);
    px(ctx, x - 5, y - 16, 10, 4, hi);
    px(ctx, x - 6, y - 8, 12, 3, '#09090B');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 3, 2, p.visorGlow);
      px(ctx, x + 1, y - 7, 3, 2, p.visorGlow);
    }
  } else if (style === 'cyber_mech') {
    // Gundam/Mech V-Fin Antenna Helm!
    px(ctx, x - 11, y - 20, 6, 3, skin.hornColor || '#FACC15');
    px(ctx, x + 5, y - 20, 6, 3, skin.hornColor || '#FACC15');
    px(ctx, x - 8, y - 15, 16, 17, main);
    px(ctx, x - 6, y - 9, 12, 4, '#020617');
    if (!visorDim) px(ctx, x - 5, y - 8, 10, 2, p.visorGlow);
  } else if (style === 'angel_seraph') {
    // Radiant Seraph Winged Helm!
    px(ctx, x - 12, y - 16, 4, 6, '#FACC15');
    px(ctx, x + 8, y - 16, 4, 6, '#FACC15');
    px(ctx, x - 8, y - 14, 16, 16, main);
    px(ctx, x - 5, y - 8, 10, 3, p.visorGlow);
  } else if (style === 'pharaoh_sun') {
    // Egyptian Nemes Sun Crown!
    px(ctx, x - 11, y - 14, 22, 16, '#FACC15');
    px(ctx, x - 11, y - 10, 22, 3, '#1D4ED8');
    px(ctx, x - 6, y - 12, 12, 13, main);
    px(ctx, x - 1, y - 18, 2, 5, '#FACC15');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 3, 2, p.visorGlow);
      px(ctx, x + 1, y - 7, 3, 2, p.visorGlow);
    }
  } else if (style === 'frost_lich') {
    // Ice Crystal Crown + Glowing Skull!
    px(ctx, x - 8, y - 21, 3, 7, '#67E8F9');
    px(ctx, x - 2, y - 23, 4, 9, '#FFFFFF');
    px(ctx, x + 5, y - 21, 3, 7, '#67E8F9');
    px(ctx, x - 8, y - 14, 16, 15, '#E2E8F0');
    px(ctx, x - 5, y - 8, 4, 3, '#020617');
    px(ctx, x + 1, y - 8, 4, 3, '#020617');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 2, 2, p.visorGlow);
      px(ctx, x + 2, y - 7, 2, 2, p.visorGlow);
    }
  } else if (style === 'superior_four_horn' || style === 'horned_knight') {
    // 4-Horn Superior Sovereign Crown: 2 tall curving horns ON TOP + 2 fierce lateral horns LEFT & RIGHT!
    const hCol = skin.hornColor || '#FACC15';
    const hRim = flashWhite ? '#FFFFFF' : '#09090B';
    // 2 TOP horns sweeping upward
    drawPoly(ctx, [[x - 7, y - 13], [x - 10, y - 24], [x - 4, y - 20], [x - 3, y - 13]], hCol, hRim, 0.8);
    drawPoly(ctx, [[x + 7, y - 13], [x + 10, y - 24], [x + 4, y - 20], [x + 3, y - 13]], hCol, hRim, 0.8);
    // 2 SIDE horns jutting sharply LEFT & RIGHT
    drawPoly(ctx, [[x - 7, y - 8], [x - 19, y - 13], [x - 16, y - 6], [x - 8, y - 4]], hCol, hRim, 0.8);
    drawPoly(ctx, [[x + 7, y - 8], [x + 19, y - 13], [x + 16, y - 6], [x + 8, y - 4]], hCol, hRim, 0.8);
    px(ctx, x - 8, y - 14, 16, 16, main);
    px(ctx, x - 7, y - 13, 14, 4, hi);
    px(ctx, x - 5, y - 8, 10, 3, '#09090B');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 3, 2, p.visor);
      px(ctx, x + 1, y - 7, 3, 2, p.visor);
    }
  } else if (style === 'dragon_wings') {
    // Fierce horned dragon-king visor helm
    const hCol = skin.hornColor || trim;
    drawPoly(ctx, [[x - 6, y - 14], [x - 12, y - 24], [x - 3, y - 16]], hCol, '#09090B', 0.8);
    drawPoly(ctx, [[x + 6, y - 14], [x + 12, y - 24], [x + 3, y - 16]], hCol, '#09090B', 0.8);
    px(ctx, x - 8, y - 14, 16, 16, main);
    px(ctx, x - 5, y - 16, 10, 4, hi);
    px(ctx, x - 6, y - 8, 12, 3, '#09090B');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 3, 2, p.visorGlow);
      px(ctx, x + 1, y - 7, 3, 2, p.visorGlow);
    }
  } else if (style === 'angel_wings') {
    // Celestial winged crest visor helm
    const hCol = skin.hornColor || '#FACC15';
    drawPoly(ctx, [[x - 8, y - 10], [x - 15, y - 19], [x - 8, y - 14]], hCol);
    drawPoly(ctx, [[x + 8, y - 10], [x + 15, y - 19], [x + 8, y - 14]], hCol);
    px(ctx, x - 8, y - 14, 16, 16, main);
    px(ctx, x - 6, y - 15, 12, 4, hi);
    px(ctx, x - 5, y - 8, 10, 3, p.visorGlow);
  } else if (style === 'skull_reaper') {
    // Glowing Reaper Skull Mask inside Hood/Crown!
    px(ctx, x - 9, y - 17, 18, 19, dark);
    px(ctx, x - 6, y - 13, 12, 13, hi);
    px(ctx, x - 5, y - 19, 10, 3, skin.hornColor || '#FACC15');
    px(ctx, x - 4, y - 8, 3, 3, '#020617');
    px(ctx, x + 1, y - 8, 3, 3, '#020617');
    if (!visorDim) {
      px(ctx, x - 3, y - 7, 2, 2, p.visorGlow);
      px(ctx, x + 2, y - 7, 2, 2, p.visorGlow);
    }
    px(ctx, x - 3, y - 3, 6, 2, '#020617');
  } else if (style === 'templar_cyan') {
    // Masked Sanctuary Hooded Templar Helm!
    px(ctx, x - 9, y - 17, 18, 18, shade);
    px(ctx, x - 6, y - 12, 12, 13, hi);
    px(ctx, x - 4, y - 8, 3, 2, '#09090B');
    px(ctx, x + 1, y - 8, 3, 2, '#09090B');
    if (!visorDim) {
      px(ctx, x - 1, y - 14, 2, 2, p.visorGlow);
    }
  } else if (style === 'paladin_cobalt' || style === 'knight_plate' || style === 'royal_cape') {
    // Classic Knight Full-Helm with plume & T-visor!
    px(ctx, x - 3, y - 20, 7, 5, style === 'royal_cape' ? '#FACC15' : hi);
    px(ctx, x - 8, y - 15, 16, 17, main);
    px(ctx, x - 7, y - 14, 14, 4, hi);
    px(ctx, x - 8, y - 8, 2, 9, shade);
    px(ctx, x + 6, y - 8, 2, 9, shade);
    px(ctx, x - 5, y - 9, 10, 2, '#0F172A');
    px(ctx, x - 1, y - 9, 2, 8, '#0F172A');
    if (!visorDim) {
      px(ctx, x - 4, y - 9, 2, 1, p.visorGlow);
      px(ctx, x + 2, y - 9, 2, 1, p.visorGlow);
    }
  } else if (style === 'samurai_red') {
    // Horned Kabuto Samurai Helmet!
    px(ctx, x - 10, y - 21, 5, 7, '#FACC15');
    px(ctx, x + 5, y - 21, 5, 7, '#FACC15');
    px(ctx, x - 3, y - 18, 6, 4, '#FDE047');
    px(ctx, x - 10, y - 14, 20, 14, shade);
    px(ctx, x - 7, y - 12, 14, 10, main);
    px(ctx, x - 6, y - 8, 12, 3, '#0F172A');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 3, 2, '#FACC15');
      px(ctx, x + 1, y - 7, 3, 2, '#FACC15');
    }
  } else if (style === 'shadow_hood') {
    px(ctx, x - 9, y - 17, 18, 19, dark);
    px(ctx, x - 7, y - 19, 14, 4, shade);
    px(ctx, x - 8, y - 13, 16, 2, p.beltBand);
    px(ctx, x - 5, y - 9, 10, 8, '#020617');
    if (!visorDim) {
      px(ctx, x - 4, y - 7, 3, 2, p.visor);
      px(ctx, x + 1, y - 7, 3, 2, p.visor);
    }
  } else if (style === 'kitsune_robe') {
    px(ctx, x - 8, y - 19, 4, 6, '#FFFFFF');
    px(ctx, x + 4, y - 19, 4, 6, '#FFFFFF');
    px(ctx, x - 7, y - 17, 2, 3, '#EF4444');
    px(ctx, x + 5, y - 17, 2, 3, '#EF4444');
    px(ctx, x - 8, y - 13, 16, 15, '#FFFFFF');
    px(ctx, x - 5, y - 7, 4, 2, '#DC2626');
    px(ctx, x + 1, y - 7, 4, 2, '#DC2626');
    px(ctx, x - 1, y - 4, 2, 3, '#EF4444');
  } else {
    // Classic / Caped Kamen Rider Helmet & antennae
    px(ctx, x - 9, y - 20, 2, 8, main);
    px(ctx, x - 7, y - 14, 3, 4, main);
    px(ctx, x + 7, y - 20, 2, 8, main);
    px(ctx, x + 4, y - 14, 3, 4, main);
    px(ctx, x - 8, y - 12, 16, 15, dark);
    px(ctx, x - 6, y - 14, 12, 3, main);
    px(ctx, x - 2, y - 12, 4, 8, main);
    px(ctx, x - 8, y - 10, 2, 6, shade);
    px(ctx, x + 6, y - 10, 2, 6, shade);
    px(ctx, x - 6, y - 7, 5, 4, visorDim ? '#3F3F46' : flashWhite ? '#FFFFFF' : p.visor);
    px(ctx, x + 1, y - 7, 5, 4, visorDim ? '#3F3F46' : flashWhite ? '#FFFFFF' : p.visor);
    if (!visorDim) {
      px(ctx, x + 2, y - 6, 2, 1, p.visorGlow);
      px(ctx, x - 5, y - 6, 2, 1, p.visorGlow);
    } else {
      px(ctx, x - 4, y - 7, 1, 3, '#18181B');
      px(ctx, x + 3, y - 6, 1, 3, '#18181B');
    }
  }

  // HANDY SHIELD in off-hand when NOT using a 2-Handed Greatsword or Bow!
  if (
    options.shield &&
    options.shield.shape !== 'none' &&
    !weapon.isTwoHanded &&
    wStyle !== 'greatsword_2h' &&
    wStyle !== 'bow' &&
    wStyle !== 'eye_bow'
  ) {
    drawShieldPixel(ctx, x - 12, y + 14, options.shield, Boolean(options.guard), time);
  }

  ctx.restore();

  // Rising static smoke & warning sparks during death collapse!
  if (isDead && dp > 0.1) {
    for (let s = 0; s < 3; s++) {
      const puffT = (time * 1.4 + s * 0.45) % 1;
      ctx.globalAlpha = (1 - puffT) * 0.65;
      px(
        ctx,
        x - 16 + s * 9 + Math.sin(time * 4 + s) * 2,
        baseY + 28 - puffT * 24,
        4 + puffT * 3,
        4,
        s % 2 === 0 ? '#71717A' : '#EF4444'
      );
    }
    ctx.globalAlpha = 1;
  }

  // Front layer of active Aura skill
  if (options.aura && !isDead) {
    drawRiderAura(ctx, x, y, options.aura, time, 'front');
  }

  if (options.guard && !isDead) {
    ctx.globalAlpha = 0.55;
    px(ctx, x + 18, y - 14, 4, 48, '#38BDF8');
    px(ctx, x + 20, y - 10, 2, 40, '#E0F2FE');
    ctx.globalAlpha = 1;
  }
}

export function drawMonsterSprite(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  species: MonsterSpecies,
  time: number,
  options: {
    scale?: number;
    hurt?: boolean;
    lunge?: number;
    rooted?: boolean;
    silhouette?: boolean;
  } = {}
) {
  const sc =
    options.scale ??
    (species.isBoss ? (species.kind === 'dragon' ? 1.48 : 1.28) : 0.88);
  const bob = Math.sin(time * 4.6 + centerX * 0.1) * 2;
  const flash = options.hurt && Math.floor(time * 24) % 2 === 0;
  const x = Math.round(centerX - (options.lunge || 0) * 32);
  const y = Math.round(centerY + bob);

  // Render the REAL giant articulated HD Skeleton / Obsidia Dragon during cutscenes & previews!
  if (species.boss3dVariant && !options.silhouette) {
    const isSkull = species.boss3dVariant === 'skull';
    const dScale = sc * 0.24;
    ctx.save();
    ctx.translate(x, y - 6 * sc);
    ctx.scale(-dScale, dScale);
    const pose = {
      x: 0,
      y: 0,
      scale: 1,
      bodyLean: (options.lunge || 0) * 0.08 - (options.hurt ? 0.07 : 0),
      neckCurve: 0.72 + Math.sin(time * 2.1) * 0.08,
      headAngle: Math.sin(time * 2.4) * 0.05 + (options.hurt ? -0.14 : 0),
      jawOpen: options.hurt ? 0.85 : 0.28 + Math.max(0, Math.sin(time * 1.4) * 0.25),
      wingSpread: 0.92,
      wingFlap: Math.sin(time * 3.1) * 0.34,
      tailCoil: 0.82,
      glowIntensity: options.hurt ? 1.45 : 0.95,
    };
    if (isSkull) {
      drawHdSkeletonDragon(ctx, pose, time);
    } else {
      drawHdPixelDragon(ctx, pose, time, OBSIDIAN_BULL_PALETTE);
    }
    ctx.restore();
    if (flash) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = isSkull ? '#BAE6FD' : '#F5D0FE';
      ctx.beginPath();
      ctx.ellipse(x, y - 8 * sc, 34 * sc, 24 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  const c = (hex: string) => {
    if (options.silhouette) return '#18181B';
    if (flash) return '#FFFFFF';
    return hex;
  };

  // Shadow
  px(ctx, x - 14 * sc, centerY + 18 * sc, 28 * sc, 4 * sc, 'rgba(0,0,0,0.34)');

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  const pri = species.primaryColor;
  const sec = species.secondaryColor;
  const acc = species.accentColor;

  // Crisp pixel wincing eyes (> <) & grimace mouth when hurt
  const isHurt = Boolean(options.hurt && !options.silhouette);
  const drawWinceEye = (ex: number, ey: number, col = '#18181B', dir: -1 | 1 = 1) => {
    if (dir === -1) {
      // > shape
      px(ctx, ex, ey - 2, 1, 1, col);
      px(ctx, ex + 1, ey - 1, 1, 1, col);
      px(ctx, ex + 2, ey, 1, 1, col);
      px(ctx, ex + 1, ey + 1, 1, 1, col);
      px(ctx, ex, ey + 2, 1, 1, col);
    } else {
      // < shape
      px(ctx, ex + 2, ey - 2, 1, 1, col);
      px(ctx, ex + 1, ey - 1, 1, 1, col);
      px(ctx, ex, ey, 1, 1, col);
      px(ctx, ex + 1, ey + 1, 1, 1, col);
      px(ctx, ex + 2, ey + 2, 1, 1, col);
    }
  };
  const drawWincePair = (lx: number, rx: number, ey: number, col = '#18181B', mouthY?: number) => {
    drawWinceEye(lx, ey, col, -1);
    drawWinceEye(rx, ey, col, 1);
    if (mouthY !== undefined) {
      px(ctx, Math.round((lx + rx) / 2) - 1, mouthY, 5, 2, col);
      px(ctx, Math.round((lx + rx) / 2), mouthY + 1, 3, 1, '#FCA5A5');
    }
  };

  if (species.kind === 'jelly') {
    const squish = Math.sin(time * 6) > 0 ? 1 : 0;
    px(ctx, -13, -4 + squish, 26, 20 - squish, c(pri));
    px(ctx, -10, -10 + squish, 20, 8, c(pri));
    px(ctx, -6, -13 + squish, 12, 4, c(acc));
    // Wobbly jelly bottom drops
    px(ctx, -12, 14, 6, 4, c(sec));
    px(ctx, -2, 15, 6, 4, c(sec));
    px(ctx, 7, 14, 5, 4, c(sec));
    // Gloss & eyes
    px(ctx, -9, -6, 5, 3, c('#FFFFFF'));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-7, 3, 3, '#18181B', 8);
      } else {
        px(ctx, -7, 1, 4, 5, '#18181B');
        px(ctx, 3, 1, 4, 5, '#18181B');
        px(ctx, -6, 2, 1, 2, '#FFFFFF');
        px(ctx, 4, 2, 1, 2, '#FFFFFF');
        px(ctx, -3, 8, 6, 2, sec);
      }
    }
    if (species.isBoss && !options.silhouette) {
      // Golden slime king crown!
      px(ctx, -8, -19, 16, 6, '#FFD21E');
      px(ctx, -8, -22, 4, 3, '#FFD21E');
      px(ctx, -2, -23, 4, 4, '#FFD21E');
      px(ctx, 4, -22, 4, 3, '#FFD21E');
    }
  } else if (species.kind === 'goblin') {
    // Pointy ears & fierce face
    px(ctx, -15, -10, 6, 5, c(pri));
    px(ctx, 9, -10, 6, 5, c(pri));
    px(ctx, -9, -14, 18, 15, c(pri));
    px(ctx, -10, 1, 20, 14, c(sec)); // tunic
    px(ctx, -10, 11, 20, 3, c(acc)); // belt
    px(ctx, -8, 15, 6, 6, c('#18181B')); // boots
    px(ctx, 2, 15, 6, 6, c('#18181B'));
    // Wooden/iron club facing Rider
    px(ctx, -17, -4, 5, 16, c('#78350F'));
    px(ctx, -19, -6, 7, 5, c('#92400E'));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-6, 2, -8, '#18181B', -3);
      } else {
        px(ctx, -6, -9, 4, 3, '#FEF08A');
        px(ctx, 2, -9, 4, 3, '#FEF08A');
        px(ctx, -4, -3, 8, 2, '#FFFFFF');
      }
    }
  } else if (species.kind === 'dino') {
    // Adorable chunky pixel T-Rex / Raptor facing left toward Rider!
    // Tail
    px(ctx, 9, 4, 9, 6, c(pri));
    px(ctx, 16, 2, 5, 5, c(sec));
    // Dorsal spikes
    px(ctx, 1, -18, 4, 4, c(acc));
    px(ctx, 7, -10, 4, 4, c(acc));
    px(ctx, 11, 0, 3, 4, c(acc));
    // Body & head
    px(ctx, -10, -4, 22, 18, c(pri));
    px(ctx, -8, 4, 10, 10, c(acc)); // belly
    px(ctx, -16, -18, 20, 14, c(pri)); // snout head
    px(ctx, -18, -10, 14, 5, c(sec)); // jaw
    if (!options.silhouette) {
      px(ctx, -14, -10, 2, 3, '#FFFFFF'); // sharp tooth
      px(ctx, -10, -10, 2, 3, '#FFFFFF');
      if (isHurt) {
        drawWinceEye(-9, -13, '#18181B', -1);
      } else {
        px(ctx, -9, -15, 4, 4, '#18181B'); // eye
        px(ctx, -8, -14, 2, 2, '#FFFFFF');
      }
    }
    // Tiny cute arms & big feet
    px(ctx, -13, 2, 5, 3, c(sec));
    px(ctx, -7, 14, 6, 7, c(sec));
    px(ctx, 4, 14, 6, 7, c(sec));
  } else if (species.kind === 'tentacle') {
    const wave = Math.sin(time * 9) * 3;
    // Bulbous kraken head
    px(ctx, -11, -16, 22, 18, c(pri));
    px(ctx, -7, -20, 14, 5, c(acc));
    // 4 squiggly animated tentacles!
    px(ctx, -14 + wave * 0.4, 2, 5, 16, c(sec));
    px(ctx, -6 - wave * 0.4, 2, 5, 18, c(pri));
    px(ctx, 2 + wave * 0.4, 2, 5, 18, c(sec));
    px(ctx, 10 - wave * 0.4, 2, 5, 16, c(pri));
    // Suction dot accents
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-7, 2, -7, '#18181B', -2);
      } else {
        px(ctx, -7, -9, 5, 4, '#FEF08A');
        px(ctx, 2, -9, 5, 4, '#FEF08A');
        px(ctx, -5, -8, 2, 2, '#18181B');
        px(ctx, 4, -8, 2, 2, '#18181B');
      }
      px(ctx, -13 + wave * 0.4, 10, 2, 2, acc);
      px(ctx, 3 + wave * 0.4, 12, 2, 2, acc);
    }
  } else if (species.kind === 'shroom') {
    // Bouncy spotted puff-shroom
    px(ctx, -14, -12, 28, 13, c(pri));
    px(ctx, -10, -17, 20, 6, c(pri));
    px(ctx, -8, -11, 5, 4, c(acc)); // spots
    px(ctx, 4, -12, 5, 4, c(acc));
    px(ctx, -2, -16, 4, 3, c(acc));
    px(ctx, -8, 1, 16, 15, c('#FEF3C7')); // stalk
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-6, 2, 7, '#18181B', 11);
      } else {
        px(ctx, -5, 5, 3, 4, '#18181B');
        px(ctx, 2, 5, 3, 4, '#18181B');
      }
    }
  } else if (species.kind === 'drone') {
    // Hovering Katakana spark drone
    const hover = Math.sin(time * 9) * 3;
    ctx.translate(0, hover - 6);
    px(ctx, -14, -2, 6, 4, c(sec)); // side wings
    px(ctx, 8, -2, 6, 4, c(sec));
    px(ctx, -9, -10, 18, 18, c(pri));
    px(ctx, -6, -6, 12, 10, c('#0F172A'));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-4, 1, -1, '#EF4444');
      } else {
        px(ctx, -4, -3, 8, 4, acc); // glowing eye beam
      }
    }
    px(ctx, -2, -15, 4, 5, c(acc)); // antenna
  } else if (species.kind === 'crab') {
    // Snapping gear crab
    px(ctx, -18, -6, 8, 9, c(pri)); // left claw
    px(ctx, 10, -6, 8, 9, c(pri)); // right claw
    px(ctx, -12, -4, 24, 15, c(pri));
    px(ctx, -9, -8, 18, 5, c(sec));
    px(ctx, -14, 11, 5, 5, c(sec));
    px(ctx, -6, 11, 4, 5, c(sec));
    px(ctx, 2, 11, 4, 5, c(sec));
    px(ctx, 9, 11, 5, 5, c(sec));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-6, 2, 2, '#18181B', 6);
      } else {
        px(ctx, -6, 0, 4, 4, '#FFFFFF');
        px(ctx, 2, 0, 4, 4, '#FFFFFF');
        px(ctx, -5, 1, 2, 2, '#18181B');
        px(ctx, 3, 1, 2, 2, '#18181B');
      }
    }
  } else if (species.kind === 'crow') {
    const flap = Math.sin(time * 13) * 4;
    px(ctx, -20, -4 + flap, 12, 9, c(sec));
    px(ctx, 8, -4 - flap, 12, 9, c(sec));
    px(ctx, -9, -12, 18, 22, c(pri));
    px(ctx, -16, -6, 8, 4, c('#FACC15')); // beak
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-6, 2, -8, '#FEF08A');
      } else {
        px(ctx, -6, -9, 4, 3, acc);
        px(ctx, 2, -9, 4, 3, acc);
      }
    }
  } else if (species.kind === 'bot') {
    px(ctx, -2, -22, 4, 7, c('#94A3B8'));
    px(ctx, -4, -26, 8, 5, c('#EF4444'));
    px(ctx, -13, -15, 26, 18, c(pri));
    px(ctx, -10, -11, 20, 8, c('#0F172A'));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-6, 2, -7, '#EF4444');
      } else {
        px(ctx, -7, -9, 14, 4, acc);
      }
    }
    px(ctx, -15, 3, 30, 17, c(sec));
    px(ctx, -8, 6, 16, 10, c('#FFD21E'));
    px(ctx, -11, 20, 8, 6, c('#0F172A'));
    px(ctx, 3, 20, 8, 6, c('#0F172A'));
  } else if (species.kind === 'oni') {
    px(ctx, -12, -24, 5, 10, c('#FACC15'));
    px(ctx, 7, -24, 5, 10, c('#FACC15'));
    px(ctx, -15, -16, 30, 9, c('#1C1917'));
    px(ctx, -13, -8, 26, 18, c(pri));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-9, 4, -1, '#18181B', 4);
      } else {
        px(ctx, -9, -3, 5, 4, '#FEF08A');
        px(ctx, 4, -3, 5, 4, '#FEF08A');
        px(ctx, -7, 4, 14, 3, '#FFFFFF');
      }
    }
    px(ctx, -15, 10, 30, 15, c(sec));
    px(ctx, -12, 16, 24, 9, c('#FACC15'));
    px(ctx, -22, -8, 5, 26, c('#44403C'));
  } else if (species.kind === 'tengu') {
    const flap = Math.round(Math.sin(time * 12) * 3);
    px(ctx, -29, -8 + flap, 15, 14, c(sec));
    px(ctx, 14, -8 - flap, 15, 14, c(sec));
    px(ctx, -11, -15, 22, 18, c('#DC2626'));
    px(ctx, -18, -6, 9, 4, c('#EF4444'));
    px(ctx, -5, -20, 10, 5, c('#18181B'));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-7, 3, -9, '#FEF08A');
      } else {
        px(ctx, -7, -10, 4, 3, '#FEF08A');
        px(ctx, 3, -10, 4, 3, '#FEF08A');
      }
    }
    px(ctx, -12, 3, 24, 20, c(pri));
    px(ctx, -7, 8, 14, 10, c('#FFFFFF'));
  } else if (species.kind === 'ghost') {
    // Floating spirit wisp / bourei
    const floatY = Math.sin(time * 6) * 4;
    ctx.translate(0, floatY - 4);
    px(ctx, -10, -14, 20, 18, c(pri));
    px(ctx, -7, -18, 14, 5, c(pri));
    // Flowing jagged tail wisps
    px(ctx, -11, 4, 5, 10, c(sec));
    px(ctx, -4, 4, 6, 13, c(pri));
    px(ctx, 4, 4, 6, 10, c(sec));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-6, 2, -5, '#0F172A', 0);
      } else {
        px(ctx, -6, -7, 4, 5, '#0F172A');
        px(ctx, 2, -7, 4, 5, '#0F172A');
        px(ctx, -5, -6, 2, 2, acc);
        px(ctx, 3, -6, 2, 2, acc);
        px(ctx, -3, 0, 6, 2, acc); // tiny eerie grin
      }
    }
  } else if (species.kind === 'golem') {
    // Heavy runed stone guardian
    px(ctx, -16, -12, 32, 22, c(pri));
    px(ctx, -11, -18, 22, 8, c(sec)); // carved head block
    px(ctx, -21, -8, 6, 18, c(sec)); // massive arms
    px(ctx, 15, -8, 6, 18, c(sec));
    px(ctx, -12, 10, 9, 10, c(sec)); // thick legs
    px(ctx, 3, 10, 9, 10, c(sec));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-7, 2, -14, '#EF4444');
      } else {
        px(ctx, -7, -15, 5, 3, acc); // glowing rune eyes
        px(ctx, 2, -15, 5, 3, acc);
      }
      px(ctx, -4, -4, 8, 8, '#18181B');
      px(ctx, -2, -2, 4, 4, acc); // chest core
    }
  } else if (species.kind === 'dragon') {
    // 4+ Distinct Pixel Dragon Archetypes with customizable colors & horn styles!
    const dVar = species.dragonVariant || 'horned';
    const horn = species.hornStyle || 'twin_curved';
    const wing = Math.round(Math.sin(time * (species.isBoss ? 7 : 10)) * 4);

    // Helper for customizable dragon horns
    const drawHorns = (hx: number, hy: number) => {
      if (horn === 'crown_tall') {
        px(ctx, hx - 4, hy - 12, 3, 12, c(acc));
        px(ctx, hx + 4, hy - 13, 3, 13, c(acc));
        px(ctx, hx, hy - 8, 3, 8, c('#FEF08A'));
      } else if (horn === 'stubby') {
        px(ctx, hx - 4, hy - 5, 3, 5, c('#FEF3C7'));
        px(ctx, hx + 5, hy - 5, 3, 5, c('#FEF3C7'));
      } else if (horn === 'spiked') {
        px(ctx, hx - 5, hy - 9, 3, 9, c(acc));
        px(ctx, hx - 7, hy - 11, 3, 4, c('#FFFFFF'));
        px(ctx, hx + 5, hy - 9, 3, 9, c(acc));
      } else {
        px(ctx, hx - 5, hy - 8, 3, 8, c(acc));
        px(ctx, hx - 7, hy - 10, 3, 3, c(acc));
        px(ctx, hx + 4, hy - 8, 3, 8, c(acc));
      }
    };

    if (dVar === 'cosmic') {
      // Cosmic Purple-Gold Celestial Serpent Dragon (inspired by user art!)
      px(ctx, -28, -20 + wing, 18, 16, c(sec)); // starry left wing
      px(ctx, -24, -18 + wing, 12, 10, c(pri));
      px(ctx, 10, -20 - wing, 18, 16, c(sec));
      px(ctx, 12, -18 - wing, 12, 10, c(pri));
      // Swirled golden cosmic tail
      px(ctx, 6, 10, 14, 5, c(pri));
      px(ctx, 16, 4, 5, 10, c(sec));
      px(ctx, 14, 0, 7, 4, c(acc));
      // Curved serpentine neck & head
      px(ctx, -8, -10, 18, 22, c(pri));
      px(ctx, -5, -8, 10, 18, c(acc)); // glowing gold belly
      px(ctx, -14, -20, 18, 11, c(pri));
      px(ctx, -21, -17, 9, 6, c(pri));
      drawHorns(-6, -20);
      // Floating zodiac sparkles!
      if (!options.silhouette && Math.floor(time * 8) % 2 === 0) {
        px(ctx, -22, -6, 2, 2, '#FEF08A');
        px(ctx, 20, -10, 2, 2, '#67E8F9');
        px(ctx, -10, 14, 2, 2, '#FEF08A');
      }
      if (!options.silhouette) {
        if (isHurt) {
          drawWinceEye(-12, -16, '#FEF08A', -1);
        } else {
          px(ctx, -12, -17, 4, 3, '#FEF08A');
          px(ctx, -11, -16, 2, 2, '#1E1B4B');
        }
      }
    } else if (dVar === 'cute') {
      // Adorable chunky orange-cream pixel Dragon!
      px(ctx, 8, -10 + wing * 0.6, 12, 10, c(sec));
      px(ctx, 10, -8 + wing * 0.6, 8, 6, c(acc));
      px(ctx, -11, -6, 20, 18, c(pri)); // plump body
      px(ctx, -9, -1, 10, 12, c(acc)); // striped belly
      px(ctx, -10, 3, 10, 1, c(pri));
      px(ctx, -10, 7, 10, 1, c(pri));
      px(ctx, -14, -18, 20, 13, c(pri)); // cute round head
      px(ctx, -19, -13, 6, 6, c(pri)); // snout
      drawHorns(-4, -18);
      px(ctx, 9, 6, 10, 5, c(pri)); // stubby tail
      px(ctx, -9, 12, 6, 5, c(sec)); // feet
      px(ctx, 1, 12, 6, 5, c(sec));
      if (!options.silhouette) {
        if (isHurt) {
          drawWinceEye(-10, -13, '#18181B', -1);
        } else {
          px(ctx, -10, -14, 4, 4, '#FFFFFF');
          px(ctx, -9, -13, 2, 2, '#18181B');
        }
        px(ctx, -16, -11, 2, 2, '#18181B');
      }
    } else if (dVar === 'castle') {
      // Classic Green Castle Boss Dragon with crimson-rose wings & toothy grin!
      px(ctx, 4, -18 + wing * 0.7, 22, 16, c(sec));
      px(ctx, 6, -20 + wing * 0.7, 18, 4, c(pri));
      px(ctx, -10, -6, 20, 20, c(pri));
      px(ctx, -9, -2, 9, 14, c(acc)); // amber belly plates
      px(ctx, -15, -19, 20, 12, c(pri));
      px(ctx, -22, -16, 9, 8, c(pri));
      if (!options.silhouette) {
        px(ctx, -20, -11, 8, 2, '#FFFFFF'); // sharp teeth!
        if (isHurt) {
          drawWinceEye(-10, -15, '#18181B', -1);
        } else {
          px(ctx, -10, -16, 4, 3, '#FFFFFF');
          px(ctx, -9, -15, 2, 2, '#09090B');
        }
      }
      drawHorns(-6, -19);
      px(ctx, 10, 8, 13, 6, c(pri));
      px(ctx, -10, 14, 7, 6, c(pri));
      px(ctx, 2, 14, 7, 6, c(pri));
    } else {
      // Fierce Horned Crimson / Wyvern / Frost Dragon!
      px(ctx, -28, -22 + wing, 18, 15, c(dVar === 'frost' ? '#EA580C' : sec));
      px(ctx, 10, -22 - wing, 18, 15, c(dVar === 'frost' ? '#EA580C' : sec));
      px(ctx, -26, -18 + wing, 12, 8, c(acc));
      px(ctx, 14, -18 - wing, 12, 8, c(acc));
      px(ctx, -11, -11, 22, 22, c(pri));
      px(ctx, -14, -22, 22, 12, c(pri));
      px(ctx, -22, -18, 10, 6, c(pri));
      drawHorns(-6, -22);
      px(ctx, -7, 11, 6, 8, c(sec));
      px(ctx, 2, 11, 6, 8, c(sec));
      px(ctx, 10, 6, 12, 4, c(pri));
      px(ctx, 20, 2, 4, 5, c('#FDE047'));
      if (!options.silhouette) {
        if (isHurt) {
          drawWinceEye(-10, -18, '#FEF08A', -1);
        } else {
          px(ctx, -10, -19, 4, 3, '#FEF08A');
          px(ctx, -9, -18, 2, 2, '#DC2626');
        }
        px(ctx, -5, -4, 10, 12, acc);
      }
    }
  } else if (species.kind === 'humanoid_slime' || species.kind === 'boss_slime_colossus') {
    // Translucent Gelatinous Humanoid Slime (bluish/greenish/violet/amber) with TRAPPED ANIMATED BUBBLES inside body!
    const isBossCol = species.kind === 'boss_slime_colossus' || species.isBoss;
    const drip = Math.round(Math.sin(time * 7.5) * 2);
    ctx.save();
    // Translucent outer ooze silhouette
    ctx.globalAlpha = 0.86;
    px(ctx, -10, -18, 20, 14, c(pri)); // jelly head
    px(ctx, -14, -4, 28, 18, c(pri)); // broad torso
    px(ctx, -16, -2 + drip, 6, 11, c(sec)); // dripping shoulders
    px(ctx, 10, -2 - drip, 6, 12, c(sec));
    px(ctx, -9, 14, 6, 10, c(sec)); // legs
    px(ctx, 3, 14, 6, 10, c(sec));
    // Inner translucent lighter core highlight
    ctx.globalAlpha = 0.55;
    px(ctx, -7, -15, 14, 9, c(acc));
    px(ctx, -10, -2, 20, 14, c(acc));
    ctx.restore();
    // Ooze club/sword
    px(ctx, -20, -14, 4, 26, c(acc));
    px(ctx, -22, -16, 8, 5, c(pri));
    if (!options.silhouette) {
      // Animated trapped floating bubbles inside body & head!
      const bubbles: [number, number, number, number][] = [
        [-6, 10, 3, 0],
        [4, 8, 4, 1.4],
        [-2, 2, 3, 2.5],
        [7, -1, 2, 3.3],
        [-5, -9, 2, 0.9],
        [4, -12, 3, 2.1],
      ];
      for (const [bx, baseY, bsz, phase] of bubbles) {
        const rise = ((time * 9 + phase * 4) % 10);
        const wobble = Math.round(Math.sin(time * 5 + phase) * 1.5);
        px(ctx, bx + wobble, Math.round(baseY - rise), bsz, bsz, '#FFFFFF');
        if (bsz >= 3) px(ctx, bx + wobble + 1, Math.round(baseY - rise) + 1, 1, 1, acc);
      }
      if (isBossCol) {
        px(ctx, -8, -23, 16, 5, '#FACC15');
        px(ctx, -6, -26, 3, 3, '#FACC15');
        px(ctx, 3, -26, 3, 3, '#FACC15');
      }
      if (isHurt) {
        drawWincePair(-6, 2, -10, '#18181B');
      } else {
        px(ctx, -6, -12, 4, 4, '#FFFFFF');
        px(ctx, 2, -12, 4, 4, '#FFFFFF');
        px(ctx, -5, -11, 2, 2, '#18181B');
        px(ctx, 3, -11, 2, 2, '#18181B');
      }
    }
  } else if (species.kind === 'spider' || species.kind === 'boss_arachne') {
    // Scuttling 8-legged Spider / Arachne Queen!
    const scuttle = Math.round(Math.sin(time * 18) * 2.5);
    const isQueen = species.kind === 'boss_arachne' || species.isBoss;
    // 4 articulated legs left & right
    for (let l = 0; l < 4; l++) {
      const ly = -8 + l * 6;
      const step = l % 2 === 0 ? scuttle : -scuttle;
      px(ctx, -20, ly + step, 10, 3, c(sec));
      px(ctx, -23, ly + 3 + step, 4, 5, c(pri));
      px(ctx, 10, ly - step, 10, 3, c(sec));
      px(ctx, 19, ly + 3 - step, 4, 5, c(pri));
    }
    // Bulbous striped abdomen + thorax
    px(ctx, -10, -14, 20, 14, c(sec));
    px(ctx, -6, -12, 12, 4, c(acc));
    px(ctx, -11, -2, 22, 14, c(pri));
    if (!options.silhouette) {
      // Venom fangs
      px(ctx, -5, 11, 3, 5, '#FFFFFF');
      px(ctx, 2, 11, 3, 5, '#FFFFFF');
      if (isQueen) {
        px(ctx, -7, -19, 14, 5, '#FACC15');
      }
      if (isHurt) {
        drawWincePair(-6, 2, 3, '#FEF08A');
      } else {
        // 6 glowing spider eyes!
        px(ctx, -7, 1, 3, 3, '#EF4444');
        px(ctx, -2, 0, 4, 4, '#FEF08A');
        px(ctx, 4, 1, 3, 3, '#EF4444');
        px(ctx, -5, 6, 2, 2, acc);
        px(ctx, 3, 6, 2, 2, acc);
      }
    }
  } else if (species.kind === 'big_fly' || species.kind === 'boss_beelzebub') {
    // Giant Buzzing Big Fly / Beelzebub Boss!
    const buzz = Math.round(Math.sin(time * 46) * 3);
    const hover = Math.round(Math.sin(time * 12) * 2);
    ctx.translate(0, hover - 4);
    // Rapid translucent buzzing wings
    ctx.save();
    ctx.globalAlpha = 0.65;
    px(ctx, -24, -12 + buzz, 16, 10, c('#E0F2FE'));
    px(ctx, 8, -12 - buzz, 16, 10, c('#E0F2FE'));
    ctx.restore();
    // Chubby striped fly body
    px(ctx, -11, -10, 22, 22, c(pri));
    px(ctx, -9, -1, 18, 3, c(sec));
    px(ctx, -9, 5, 18, 3, c(sec));
    // Little fly legs & proboscis
    px(ctx, -8, 12, 3, 5, c('#18181B'));
    px(ctx, 5, 12, 3, 5, c('#18181B'));
    px(ctx, -2, 8, 4, 6, c(acc));
    if (!options.silhouette) {
      if (species.kind === 'boss_beelzebub') px(ctx, -7, -15, 14, 4, '#FACC15');
      if (isHurt) {
        drawWincePair(-8, 2, -6, '#FEF08A');
      } else {
        // Huge bulging red compound eyes!
        px(ctx, -10, -10, 8, 8, '#DC2626');
        px(ctx, 2, -10, 8, 8, '#DC2626');
        px(ctx, -8, -8, 2, 2, '#FCA5A5');
        px(ctx, 4, -8, 2, 2, '#FCA5A5');
      }
    }
  } else if (species.kind === 'dragonfly' || species.kind === 'boss_dragonfly_lord') {
    // Sleek Hovering Dragonfly / Lord!
    const w1 = Math.round(Math.sin(time * 42) * 3);
    const w2 = Math.round(Math.cos(time * 42) * 3);
    ctx.translate(0, Math.round(Math.sin(time * 9) * 3) - 6);
    // 4 rapid translucent shimmering wings
    ctx.save();
    ctx.globalAlpha = 0.7;
    px(ctx, -27, -10 + w1, 20, 5, c('#BAE6FD'));
    px(ctx, 7, -10 - w1, 20, 5, c('#BAE6FD'));
    px(ctx, -24, -2 + w2, 17, 4, c(acc));
    px(ctx, 7, -2 - w2, 17, 4, c(acc));
    ctx.restore();
    // Long segmented iridescent abdomen tail
    px(ctx, -4, 4, 8, 18, c(pri));
    px(ctx, -3, 8, 6, 2, c(acc));
    px(ctx, -3, 13, 6, 2, c(acc));
    px(ctx, -2, 18, 4, 5, c(sec));
    // Thorax & wrap-around compound head
    px(ctx, -7, -8, 14, 13, c(sec));
    px(ctx, -9, -15, 18, 9, c(pri));
    if (!options.silhouette) {
      if (species.kind === 'boss_dragonfly_lord') px(ctx, -5, -20, 10, 4, '#FACC15');
      if (isHurt) {
        drawWincePair(-7, 2, -11, '#FEF08A');
      } else {
        px(ctx, -9, -14, 6, 6, acc);
        px(ctx, 3, -14, 6, 6, acc);
        px(ctx, -7, -12, 2, 2, '#18181B');
        px(ctx, 5, -12, 2, 2, '#18181B');
      }
    }
  } else if (species.kind === 'moth' || species.kind === 'boss_moth_seraph') {
    // Giant Patterned Nocturnal / Lunar Moth!
    const flap = Math.round(Math.sin(time * 11) * 4);
    ctx.translate(0, Math.round(Math.sin(time * 6) * 2.5) - 4);
    // Broad sculpted moth wings with bright eye-spots
    px(ctx, -28, -12 + flap, 20, 22, c(sec));
    px(ctx, 8, -12 + flap, 20, 22, c(sec));
    px(ctx, -24, -8 + flap, 14, 14, c(pri));
    px(ctx, 10, -8 + flap, 14, 14, c(pri));
    if (!options.silhouette) {
      px(ctx, -21, -2 + flap, 6, 6, acc);
      px(ctx, 15, -2 + flap, 6, 6, acc);
      // Floating shimmering moth dust
      if (Math.floor(time * 9) % 2 === 0) {
        px(ctx, -18, 12, 2, 2, acc);
        px(ctx, 16, 10, 2, 2, '#FFFFFF');
      }
    }
    // Fluffy thorax & feathery antennae
    px(ctx, -7, -10, 14, 22, c(pri));
    px(ctx, -9, -18, 5, 8, c(acc));
    px(ctx, 4, -18, 5, 8, c(acc));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-5, 2, -6, '#FEF08A');
      } else {
        px(ctx, -5, -7, 3, 4, '#FEF08A');
        px(ctx, 2, -7, 3, 4, '#FEF08A');
      }
    }
  } else if (species.kind === 'jp_yurei' || species.kind === 'boss_yurei_empress') {
    // Traditional Japanese Yurei Ghost (white triangular hitaikakushi headband, long black hair, hitodama flames!)
    const sway = Math.sin(time * 5) * 3;
    ctx.translate(0, sway - 5);
    // Floating cyan Hitodama spirit wisps!
    if (!options.silhouette) {
      const orbY = Math.round(Math.cos(time * 6) * 5);
      px(ctx, -22, -10 + orbY, 5, 6, '#38BDF8');
      px(ctx, -21, -13 + orbY, 3, 3, '#FFFFFF');
      px(ctx, 17, -6 - orbY, 5, 6, '#38BDF8');
      px(ctx, 18, -9 - orbY, 3, 3, '#FFFFFF');
    }
    // Long flowing black hair behind
    px(ctx, -11, -22, 22, 28, c('#09090B'));
    // Pale face & white funeral kimono robe tapering into pointed spirit tail
    px(ctx, -8, -19, 16, 13, c('#F8FAFC'));
    px(ctx, -12, -6, 24, 20, c(pri));
    px(ctx, -15, -4, 5, 14, c(sec)); // drooping kimono sleeves
    px(ctx, 10, -4, 5, 14, c(sec));
    px(ctx, -6, 14, 12, 8, c(pri));
    px(ctx, -3, 22, 6, 6, c(sec));
    if (!options.silhouette) {
      // Iconic white triangular Hitaikakushi forehead cloth!
      px(ctx, -5, -24, 10, 5, '#FFFFFF');
      px(ctx, -3, -26, 6, 2, '#E2E8F0');
      if (species.kind === 'boss_yurei_empress') px(ctx, -6, -28, 12, 3, '#FACC15');
      if (isHurt) {
        drawWincePair(-5, 2, -13, '#18181B', -8);
      } else {
        px(ctx, -5, -14, 3, 4, '#09090B');
        px(ctx, 2, -14, 3, 4, '#09090B');
        px(ctx, -4, -13, 1, 2, acc);
        px(ctx, 3, -13, 1, 2, acc);
      }
    }
  } else if (species.kind === 'skeleton' || species.kind === 'boss_bone_shogun' || species.kind === 'boss_lich_king') {
    // Clattering Skeleton Warrior / Bone Shogun / Lich King!
    const chatter = Math.sin(time * 12) > 0.4 ? 1 : 0;
    const isBoneBoss = species.kind === 'boss_bone_shogun' || species.kind === 'boss_lich_king' || species.isBoss;
    if (isBoneBoss) {
      px(ctx, -14, -6, 28, 26, c(pri)); // ragged cloak
    }
    // Skull
    px(ctx, -8, -22, 16, 13, c('#F8FAFC'));
    px(ctx, -5, -9 + chatter, 10, 4, c('#CBD5E1')); // jaw
    // Ribcage & spine
    px(ctx, -2, -5, 4, 16, c('#E2E8F0'));
    px(ctx, -9, -3, 18, 3, c('#F8FAFC'));
    px(ctx, -8, 2, 16, 3, c('#F8FAFC'));
    px(ctx, -7, 7, 14, 3, c('#F8FAFC'));
    // Pelvis & leg bones
    px(ctx, -8, 12, 16, 4, c('#CBD5E1'));
    px(ctx, -7, 16, 4, 10, c('#F8FAFC'));
    px(ctx, 3, 16, 4, 10, c('#F8FAFC'));
    // Bony blade facing left
    px(ctx, -19, -12, 3, 24, c(acc));
    px(ctx, -21, 8, 7, 3, c(sec));
    if (!options.silhouette) {
      if (species.kind === 'boss_bone_shogun') {
        px(ctx, -13, -28, 5, 8, '#FACC15');
        px(ctx, 8, -28, 5, 8, '#FACC15');
      } else if (species.kind === 'boss_lich_king') {
        px(ctx, -9, -28, 18, 6, '#A855F7');
      }
      if (isHurt) {
        drawWincePair(-6, 2, -16, '#EF4444');
      } else {
        px(ctx, -6, -18, 4, 4, '#09090B');
        px(ctx, 2, -18, 4, 4, '#09090B');
        px(ctx, -5, -17, 2, 2, acc);
        px(ctx, 3, -17, 2, 2, acc);
      }
    }
  } else if (species.kind === 'boss_daitengu' || species.kind === 'boss_oni_warlord' || species.kind === 'boss_kitsune_empress') {
    // High-Tier Japanese Folklore Boss Trio (Daitengu / Oni Warlord / Nine-Tail Kitsune Empress)!
    const flap = Math.round(Math.sin(time * 10) * 4);
    if (species.kind === 'boss_kitsune_empress') {
      // Fanning multi fox tails behind!
      for (let tail = -2; tail <= 2; tail++) {
        px(ctx, tail * 8 - 4 + flap * 0.4, -22, 7, 26, c(tail % 2 === 0 ? pri : acc));
      }
      px(ctx, -12, -18, 24, 16, c('#F8FAFC'));
      px(ctx, -12, -26, 6, 8, c(pri));
      px(ctx, 6, -26, 6, 8, c(pri));
      px(ctx, -14, -2, 28, 22, c(sec));
    } else if (species.kind === 'boss_daitengu') {
      px(ctx, -32, -12 + flap, 18, 18, c(sec));
      px(ctx, 14, -12 - flap, 18, 18, c(sec));
      px(ctx, -13, -20, 26, 20, c('#DC2626'));
      px(ctx, -23, -10, 11, 5, c('#EF4444'));
      px(ctx, -15, 0, 30, 22, c(pri));
      px(ctx, -7, -26, 14, 6, '#FACC15');
    } else {
      // Oni Warlord with giant gold twin horns & iron kanabo
      px(ctx, -14, -30, 6, 14, c('#FACC15'));
      px(ctx, 8, -30, 6, 14, c('#FACC15'));
      px(ctx, -15, -18, 30, 18, c(pri));
      px(ctx, -18, 0, 36, 24, c(sec));
      px(ctx, -26, -14, 6, 34, c('#57534E'));
    }
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-8, 3, -11, '#FEF08A', -5);
      } else {
        px(ctx, -8, -13, 5, 4, '#FEF08A');
        px(ctx, 3, -13, 5, 4, '#FEF08A');
        px(ctx, -7, -12, 2, 2, '#DC2626');
        px(ctx, 4, -12, 2, 2, '#DC2626');
      }
    }
  } else if (species.kind === 'boss_hydra' || species.kind === 'boss_mech_titan' || species.kind === 'boss_scarab_emperor' || species.kind === 'boss_thunder_raijin' || species.kind === 'boss_void_emperor' || species.kind === 'boss_seraph_warden') {
    // 6 Epic Sovereign Boss Silhouettes!
    if (species.kind === 'boss_hydra') {
      const sway = Math.sin(time * 7) * 3;
      px(ctx, -18, -28 + sway, 10, 24, c(pri));
      px(ctx, -5, -34 - sway, 10, 28, c(pri));
      px(ctx, 8, -26 + sway, 10, 22, c(pri));
      px(ctx, -16, -6, 32, 24, c(sec));
      if (!options.silhouette) {
        if (isHurt) drawWincePair(-14, 10, -22, '#FEF08A');
        else { px(ctx, -15, -24 + sway, 4, 3, acc); px(ctx, -1, -30 - sway, 4, 3, acc); px(ctx, 11, -22 + sway, 4, 3, acc); }
      }
    } else if (species.kind === 'boss_mech_titan') {
      px(ctx, -20, -22, 40, 42, c(sec));
      px(ctx, -14, -30, 28, 12, c(pri));
      px(ctx, -28, -14, 10, 24, c(pri));
      px(ctx, 18, -14, 10, 24, c(pri));
      if (!options.silhouette) {
        if (isHurt) drawWincePair(-7, 2, -24, '#EF4444');
        else px(ctx, -9, -26, 18, 4, acc);
        px(ctx, -6, -6, 12, 12, '#09090B');
        px(ctx, -4, -4, 8, 8, acc);
      }
    } else if (species.kind === 'boss_scarab_emperor') {
      px(ctx, -16, -16, 32, 32, c(pri));
      px(ctx, -12, -26, 6, 12, c('#FACC15'));
      px(ctx, 6, -26, 6, 12, c('#FACC15'));
      px(ctx, -8, -8, 16, 16, c(acc));
      if (!options.silhouette) {
        if (isHurt) drawWincePair(-7, 2, -12, '#18181B');
        else { px(ctx, -7, -14, 4, 4, '#EF4444'); px(ctx, 3, -14, 4, 4, '#EF4444'); }
      }
    } else if (species.kind === 'boss_thunder_raijin') {
      // Halo of Taiko lightning drums around Raijin!
      for (let d = 0; d < 5; d++) {
        const a = -Math.PI + (Math.PI * d) / 4;
        px(ctx, Math.round(Math.cos(a) * 24) - 4, Math.round(-6 + Math.sin(a) * 22) - 4, 8, 8, c('#FACC15'));
      }
      px(ctx, -13, -18, 26, 34, c(pri));
      if (!options.silhouette) {
        if (isHurt) drawWincePair(-7, 2, -10, '#FEF08A');
        else { px(ctx, -7, -12, 4, 4, '#FEF08A'); px(ctx, 3, -12, 4, 4, '#FEF08A'); }
      }
    } else {
      // Void Emperor / Seraph Warden celestial crowned sovereign
      const wing = Math.round(Math.sin(time * 8) * 3);
      px(ctx, -30, -20 + wing, 16, 26, c(acc));
      px(ctx, 14, -20 - wing, 16, 26, c(acc));
      px(ctx, -14, -22, 28, 38, c(pri));
      px(ctx, -8, -32, 16, 9, c('#FACC15'));
      if (!options.silhouette) {
        if (isHurt) drawWincePair(-7, 2, -14, '#FFFFFF');
        else { px(ctx, -7, -16, 4, 4, '#FFFFFF'); px(ctx, 3, -16, 4, 4, '#FFFFFF'); }
      }
    }
  } else if (species.kind === 'humanoid_ghost' || species.kind === 'boss_ghost_phantom') {
    // Ghost Humanoid — tall hooded spectral reaper with floating tattered cloak & lantern!
    const sway = Math.round(Math.sin(time * 5.5) * 3);
    ctx.translate(0, sway - 4);
    px(ctx, -11, -24, 22, 16, c('#1E1B4B')); // deep hood
    px(ctx, -8, -28, 16, 6, c('#312E81')); // pointed cowl
    px(ctx, -13, -8, 26, 24, c(sec)); // tattered robe
    px(ctx, -15, 16, 6, 8, c(pri)); // wispy bottom tears
    px(ctx, -5, 16, 6, 10, c(pri));
    px(ctx, 5, 16, 6, 7, c(pri));
    // Floating spirit lantern scythe
    px(ctx, -21, -20, 3, 38, c('#CBD5E1'));
    px(ctx, -26, -20, 12, 4, c(acc));
    if (!options.silhouette) {
      if (species.kind === 'boss_ghost_phantom') px(ctx, -6, -32, 12, 4, '#FACC15');
      px(ctx, -7, -18, 14, 8, '#020617'); // void face
      if (isHurt) {
        drawWincePair(-5, 2, -14, acc);
      } else {
        px(ctx, -5, -15, 3, 3, acc); // blazing eyes
        px(ctx, 2, -15, 3, 3, acc);
      }
    }
  } else if (species.kind === 'humanoid_elemental') {
    // Elemental Humanoid Avatar with orbiting crystal shards!
    const orb = time * 4;
    px(ctx, -10, -24, 20, 13, c(pri)); // crowned head
    px(ctx, -12, -29, 4, 6, c(acc));
    px(ctx, 8, -29, 4, 6, c(acc));
    px(ctx, -12, -10, 24, 22, c(sec)); // armored chest
    px(ctx, -18, -6, 6, 14, c(pri)); // gauntlets
    px(ctx, 12, -6, 6, 14, c(pri));
    px(ctx, -8, 12, 6, 12, c(pri));
    px(ctx, 2, 12, 6, 12, c(pri));
    // Orbiting elemental diamonds
    px(ctx, Math.round(Math.cos(orb) * 20), Math.round(-6 + Math.sin(orb) * 10), 4, 4, c(acc));
    px(ctx, Math.round(Math.cos(orb + Math.PI) * 20), Math.round(-6 + Math.sin(orb + Math.PI) * 10), 4, 4, c('#FFFFFF'));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-5, 2, -18, '#FEF08A');
      } else {
        px(ctx, -6, -19, 12, 3, '#FEF08A'); // radiant visor
      }
      px(ctx, -5, -4, 10, 8, '#0F172A');
      px(ctx, -3, -2, 6, 4, acc); // core crystal
    }
  } else if (species.kind === 'another_rider') {
    // "Another Rider" — twisted Kamen Rider rival with asymmetrical jagged horns & evil visor!
    const wave = Math.round(Math.sin(time * 9) * 2.5);
    // Ripped dark rival cape/scarf
    px(ctx, 10, -8 + wave * 0.4, 14, 5, c('#7F1D1D'));
    px(ctx, 18, -5 + wave, 10, 4, c('#450A0A'));
    // Asymmetrical twisted horns
    px(ctx, -9, -31, 4, 13, c('#A855F7'));
    px(ctx, 6, -27, 3, 9, c('#FACC15'));
    // Helmet
    px(ctx, -9, -19, 18, 14, c('#18181B'));
    px(ctx, -7, -21, 14, 3, c(pri));
    // Dark jagged shoulder armor
    px(ctx, -17, -6, 10, 8, c('#27272A'));
    px(ctx, 7, -6, 10, 8, c(pri));
    // Torso + cracked belt
    px(ctx, -10, -4, 20, 17, c('#09090B'));
    px(ctx, -6, -2, 12, 8, c(sec));
    px(ctx, -10, 10, 20, 4, c('#7F1D1D')); // scarred driver belt
    px(ctx, -4, 9, 8, 6, c('#A855F7'));
    // Legs
    px(ctx, -8, 14, 6, 11, c('#18181B'));
    px(ctx, 2, 14, 6, 11, c('#18181B'));
    px(ctx, -9, 22, 8, 4, c('#27272A'));
    px(ctx, 1, 22, 8, 4, c('#27272A'));
    // Jagged dark sword facing left!
    px(ctx, -20, -16, 4, 24, c('#EF4444'));
    px(ctx, -22, 6, 8, 3, c('#FACC15'));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-6, 1, -11, '#FDE047');
      } else {
        // Sinister glowing eyes
        px(ctx, -6, -13, 5, 4, '#EF4444');
        px(ctx, 1, -13, 5, 4, '#A855F7');
        px(ctx, -4, -12, 2, 1, '#FEF08A');
        px(ctx, 3, -12, 2, 1, '#FFFFFF');
      }
    }
  } else {
    // Kanji Shogun (final boss!)
    px(ctx, -20, -32, 7, 11, c('#FDE047'));
    px(ctx, -14, -24, 9, 5, c('#FACC15'));
    px(ctx, 13, -32, 7, 11, c('#FDE047'));
    px(ctx, 5, -24, 9, 5, c('#FACC15'));
    px(ctx, -15, -19, 30, 17, c('#27272A'));
    px(ctx, -10, -10, 20, 5, c('#09090B'));
    if (!options.silhouette) {
      if (isHurt) {
        drawWincePair(-8, 3, -8, '#E879F9');
      } else {
        px(ctx, -8, -9, 5, 3, '#C084FC');
        px(ctx, 3, -9, 5, 3, '#C084FC');
      }
    }
    px(ctx, -20, -2, 40, 25, c(pri));
    px(ctx, -13, 2, 26, 17, c(sec));
    px(ctx, -6, 5, 12, 11, c(acc));
    px(ctx, -29, -20, 4, 42, c('#E4E4E7'));
    px(ctx, -31, 12, 8, 3, c('#FFD21E'));
  }

  // Root vines
  if (options.rooted && !options.silhouette) {
    px(ctx, -14, 10, 28, 4, '#22C55E');
    px(ctx, -10, 2, 3, 14, '#15803D');
    px(ctx, 7, 2, 3, 14, '#15803D');
  }

  ctx.restore();
}

export function drawMonsterPortrait(
  ctx: CanvasRenderingContext2D,
  species: MonsterSpecies,
  w: number,
  h: number,
  silhouette = false
) {
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  drawMonsterSprite(ctx, w / 2, h / 2 + 4, species, 0.4, {
    scale: species.isBoss ? 0.95 : 1.05,
    silhouette,
  });
}

export function drawActiveFx(ctx: CanvasRenderingContext2D, fx: ActiveFx) {
  const t = 1 - fx.timer / fx.duration;

  // EXCLUSIVE FULL-SCREEN OVERDRIVE FINISHER ANIMATION (N5 + JLPT Exam!)
  if (fx.element === 'exclusive') {
    ctx.save();
    // 1) Dramatic blackout vignette
    ctx.fillStyle = '#09090B';
    ctx.globalAlpha = Math.max(0, 0.86 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);

    // 2) Diagonal golden & crimson anime speedlines
    ctx.globalAlpha = Math.max(0, 0.9 - t * 0.45);
    for (let i = 0; i < 16; i++) {
      const ly = ((i * 19 + t * 240) % (RPG_H + 30)) - 15;
      ctx.fillStyle = i % 3 === 0 ? '#EF4444' : '#FFD21E';
      ctx.fillRect(0, Math.round(ly), RPG_W, i % 2 === 0 ? 2 : 1);
    }

    // 3) Expanding golden shockwave ring
    const rad = 14 + t * 145;
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = Math.max(1, 5 * (1 - t));
    ctx.beginPath();
    ctx.arc(RPG_W / 2, RPG_H / 2, rad, 0, Math.PI * 2);
    ctx.stroke();

    // 4) Massive center kanji cut-in flash
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.translate(RPG_W / 2, RPG_H / 2 - 4);
    const sc = 0.8 + t * 0.65;
    ctx.scale(sc, sc);
    ctx.font = '900 58px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#DC2626';
    ctx.fillText('雷極', 3, 3);
    ctx.fillStyle = '#FFD21E';
    ctx.fillText('雷極', 0, 0);
    ctx.restore();

    // 5) Twin jagged lightning bolts & X-slashes over every living foe
    for (const tgt of fx.targets) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * 0.82);
      px(ctx, tgt.x - 8, 0, 16, tgt.y + 24, '#FFD21E');
      px(ctx, tgt.x - 4, 0, 8, tgt.y + 24, '#FFFFFF');
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tgt.x - 28, tgt.y - 26);
      ctx.lineTo(tgt.x + 28, tgt.y + 26);
      ctx.moveTo(tgt.x + 28, tgt.y - 26);
      ctx.lineTo(tgt.x - 28, tgt.y + 26);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  // COMBINATIONAL ELEMENTAL SKILL ANIMATIONS
  if (fx.element === 'enpuu') {
    // 炎風 Inferno Gale: spinning fire + wind cyclone sweeping across the battlefield
    const cx = 74 + t * (RPG_W - 108);
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const bandY = 104 - i * 14;
      const sway = Math.sin(t * 20 + i * 1.15) * (8 + i * 2.2);
      const halfW = 14 + i * 6 + Math.sin(t * 14 + i) * 4;
      ctx.globalAlpha = Math.max(0, (1 - t * 0.65) * 0.85);
      px(ctx, cx + sway - halfW, bandY, halfW * 2, 7, i % 2 === 0 ? '#EA580C' : '#10B981');
      px(ctx, cx + sway - halfW * 0.55, bandY + 1, halfW * 1.1, 4, i % 2 === 0 ? '#FDE047' : '#A7F3D0');
    }
    // Fiery wind ribbons orbiting targets
    ctx.globalAlpha = Math.max(0, 1 - t * 0.72);
    for (const tgt of fx.targets) {
      for (let k = 0; k < 2; k++) {
        ctx.strokeStyle = k === 0 ? '#F97316' : '#34D399';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(tgt.x, tgt.y + 4, 24 + t * 14, 9 + k * 5, (k === 0 ? 1 : -1) * t * 3.5, 0, Math.PI * 1.5);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.1) * Math.PI));
    ctx.font = '900 34px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#065F46';
    ctx.fillText('炎風', RPG_W / 2 + 2, 34);
    ctx.fillStyle = '#FDE047';
    ctx.fillText('炎風', RPG_W / 2, 32);
    ctx.restore();
    return;
  }

  if (fx.element === 'raiu') {
    // 嵐雷 Storm Surge: sweeping blue tsunami wave + forked golden lightning bolts on all targets
    const waveX = Math.min(RPG_W + 40, -30 + t * (RPG_W + 90));
    ctx.save();
    ctx.globalAlpha = Math.max(0, 0.78 * (1 - t * 0.55));
    px(ctx, 0, 74, waveX, 34, '#0284C7');
    px(ctx, Math.max(0, waveX - 42), 68, 42, 10, '#38BDF8');
    px(ctx, Math.max(0, waveX - 18), 64, 18, 6, '#E0F2FE');
    // Rain streaks
    for (let r = 0; r < 14; r++) {
      const rx = ((r * 27 + t * 190) % RPG_W);
      const ry = ((r * 19 + t * 230) % RPG_H);
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 11);
      ctx.stroke();
    }
    // Forked lightning bolts hitting every enemy
    for (const tgt of fx.targets) {
      ctx.globalAlpha = Math.max(0, 1 - t * 0.78);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(tgt.x - 6, 0);
      ctx.lineTo(tgt.x + 8, tgt.y * 0.35);
      ctx.lineTo(tgt.x - 7, tgt.y * 0.68);
      ctx.lineTo(tgt.x, tgt.y + 8);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Splash ring
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(tgt.x, tgt.y + 12, 10 + t * 24, 5 + t * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.1) * Math.PI));
    ctx.font = '900 34px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#075985';
    ctx.fillText('嵐雷', RPG_W / 2 + 2, 34);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('嵐雷', RPG_W / 2, 32);
    ctx.restore();
    return;
  }

  if (fx.element === 'shinryu') {
    // 森川 Verdant Cascade: rising emerald vines + flowing turquoise river arcs over every foe
    ctx.save();
    for (const tgt of fx.targets) {
      ctx.globalAlpha = Math.max(0, 1 - t * 0.7);
      // Rising tangled vines
      for (let v = -1; v <= 1; v++) {
        ctx.strokeStyle = v === 0 ? '#22C55E' : '#15803D';
        ctx.lineWidth = v === 0 ? 3.5 : 2.5;
        ctx.beginPath();
        const baseX = tgt.x + v * 11;
        const height = 42 * Math.min(1, t * 2.2);
        ctx.moveTo(baseX, tgt.y + 20);
        ctx.quadraticCurveTo(baseX - v * 14 + Math.sin(t * 16) * 5, tgt.y + 20 - height * 0.55, tgt.x + v * 4, tgt.y + 20 - height);
        ctx.stroke();
      }
      // Swirling river ribbon wrapping the vines
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tgt.x, tgt.y + 2, 18 + t * 12, t * 5, t * 5 + Math.PI * 1.35);
      ctx.stroke();
      // Floating leaves/droplets
      for (let p = 0; p < 4; p++) {
        const ang = t * 5 + (Math.PI * 2 * p) / 4;
        const lx = tgt.x + Math.cos(ang) * (14 + t * 16);
        const ly = tgt.y - t * 20 + Math.sin(ang) * 8;
        px(ctx, lx - 2, ly - 1, 4, 3, p % 2 === 0 ? '#86EFAC' : '#BAE6FD');
      }
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.1) * Math.PI));
    ctx.font = '900 34px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#14532D';
    ctx.fillText('森川', RPG_W / 2 + 2, 34);
    ctx.fillStyle = '#A7F3D0';
    ctx.fillText('森川', RPG_W / 2, 32);
    ctx.restore();
    return;
  }

  if (fx.element === 'jouki') {
    // 蒸気 Steam Mirage: colliding crimson & azure crescents bursting into expanding vapor shockwave rings
    const midX = fx.targets.reduce((acc, p) => acc + p.x, 0) / Math.max(1, fx.targets.length);
    const midY = fx.targets.reduce((acc, p) => acc + p.y, 0) / Math.max(1, fx.targets.length);
    ctx.save();
    if (t < 0.42) {
      const p = t / 0.42;
      const fireX = midX - 68 * (1 - p);
      const waterX = midX + 68 * (1 - p);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(fireX, midY, 22, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.stroke();
      ctx.strokeStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.arc(waterX, midY, 22, Math.PI * 0.45, Math.PI * 1.55);
      ctx.stroke();
    } else {
      const bt = (t - 0.42) / 0.58;
      // Expanding white vapor shockwave rings
      for (let ring = 0; ring < 3; ring++) {
        const rr = Math.max(2, (bt * 95) - ring * 18);
        ctx.globalAlpha = Math.max(0, (1 - bt) * (0.9 - ring * 0.2));
        ctx.strokeStyle = ring === 0 ? '#FFFFFF' : ring === 1 ? '#E2E8F0' : '#FDA4AF';
        ctx.lineWidth = Math.max(1.5, (5 - ring) * (1 - bt * 0.5));
        ctx.beginPath();
        ctx.arc(midX, midY, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Rising steam plumes on each target
      for (const tgt of fx.targets) {
        ctx.globalAlpha = Math.max(0, (1 - bt) * 0.85);
        px(ctx, tgt.x - 10, tgt.y - bt * 28, 20, 14, '#F8FAFC');
        px(ctx, tgt.x - 6, tgt.y - 6 - bt * 34, 12, 10, '#E2E8F0');
      }
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.1) * Math.PI));
    ctx.font = '900 34px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#334155';
    ctx.fillText('蒸気', RPG_W / 2 + 2, 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('蒸気', RPG_W / 2, 32);
    ctx.restore();
    return;
  }

  // -------------------------------------------------------------------------
  // 10 THEMED FULL-SCREEN OVERDRIVE ULTIMATES
  // -------------------------------------------------------------------------
  if (fx.element === 'darkness') {
    // 闇滅 Abyssal Eclipse: void blackout, swirling dark eclipse vortex & shadow claw slashes
    ctx.save();
    ctx.fillStyle = '#090214';
    ctx.globalAlpha = Math.max(0, 0.9 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    const ex = RPG_W * 0.62;
    const ey = RPG_H * 0.48;
    for (let r = 0; r < 5; r++) {
      ctx.globalAlpha = Math.max(0, 0.85 - r * 0.12) * (1 - t * 0.35);
      ctx.strokeStyle = r % 2 === 0 ? '#A855F7' : '#312E81';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex, ey, 14 + r * 12 + t * 22, t * 7 + r, t * 7 + r + Math.PI * 1.35);
      ctx.stroke();
    }
    // Eclipse orb
    ctx.globalAlpha = Math.max(0, 1 - t * 0.4);
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(ex, ey, 22 + Math.sin(t * 12) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E9D5FF';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Shadow claw slashes across every target
    for (const tgt of fx.targets) {
      for (let c = -1; c <= 1; c++) {
        ctx.strokeStyle = c === 0 ? '#FFFFFF' : '#9333EA';
        ctx.lineWidth = c === 0 ? 2 : 3.5;
        ctx.beginPath();
        ctx.moveTo(tgt.x - 24, tgt.y - 22 + c * 9);
        ctx.lineTo(tgt.x + 24, tgt.y + 22 + c * 9);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 50px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#581C87';
    ctx.fillText('闇滅', RPG_W / 2 + 3, RPG_H / 2 + 3);
    ctx.fillStyle = '#F3E8FF';
    ctx.fillText('闇滅', RPG_W / 2, RPG_H / 2);
    ctx.restore();
    return;
  }

  if (fx.element === 'moon') {
    // 月牙 Crescent Fang: midnight sky + giant glowing crescent moon wave sweeping across enemies
    ctx.save();
    ctx.fillStyle = '#0B1120';
    ctx.globalAlpha = Math.max(0, 0.85 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    // Giant backdrop moon
    ctx.globalAlpha = Math.max(0, 0.45 * (1 - t * 0.4));
    ctx.fillStyle = '#BAE6FD';
    ctx.beginPath();
    ctx.arc(178, 34, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0B1120';
    ctx.beginPath();
    ctx.arc(187, 30, 21, 0, Math.PI * 2);
    ctx.fill();
    // Sweeping giant crescent fang blade!
    const mx = 36 + t * (RPG_W - 20);
    ctx.globalAlpha = Math.max(0, 1 - t * 0.45);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(mx - 28, RPG_H / 2, 54, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(mx - 26, RPG_H / 2, 54, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    // Mini crescent slashes over every target
    for (const tgt of fx.targets) {
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tgt.x - 10, tgt.y, 20 + t * 8, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 48px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1D4ED8';
    ctx.fillText('月牙', RPG_W / 2 + 2, RPG_H / 2 + 2);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillText('月牙', RPG_W / 2, RPG_H / 2);
    ctx.restore();
    return;
  }

  if (fx.element === 'sun') {
    // 日輪 Solar Halo: scorching golden solar disc + spinning rays + heatwave flare
    ctx.save();
    ctx.fillStyle = '#431407';
    ctx.globalAlpha = Math.max(0, 0.85 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    const sx = RPG_W * 0.56;
    const sy = RPG_H * 0.48;
    // Spinning solar rays
    ctx.globalAlpha = Math.max(0, 0.78 * (1 - t * 0.35));
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + t * 3.2;
      ctx.strokeStyle = i % 2 === 0 ? '#FACC15' : '#FB923C';
      ctx.lineWidth = i % 2 === 0 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * 18, sy + Math.sin(a) * 18);
      ctx.lineTo(sx + Math.cos(a) * (105 + t * 50), sy + Math.sin(a) * (105 + t * 50));
      ctx.stroke();
    }
    // Blazing sun core
    const rad = 18 + Math.sin(t * Math.PI) * 34;
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(sx, sy, rad + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx, sy, rad * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 50px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#9A3412';
    ctx.fillText('日輪', RPG_W / 2 + 3, RPG_H / 2 + 3);
    ctx.fillStyle = '#FEF9C3';
    ctx.fillText('日輪', RPG_W / 2, RPG_H / 2);
    ctx.restore();
    return;
  }

  if (fx.element === 'flame_breath') {
    // 炎呼 Flame Breathing: sweeping crimson-gold fire ribbon dragon across the arena
    ctx.save();
    ctx.fillStyle = '#240505';
    ctx.globalAlpha = Math.max(0, 0.8 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    // Waving blazing dragon arc
    const progress = Math.min(1, t * 1.25);
    ctx.lineCap = 'round';
    for (let layer = 0; layer < 3; layer++) {
      ctx.strokeStyle = layer === 0 ? '#DC2626' : layer === 1 ? '#F97316' : '#FEF08A';
      ctx.lineWidth = layer === 0 ? 18 : layer === 1 ? 11 : 5;
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const u = (i / 18) * progress;
        const x = 32 + u * (RPG_W - 40);
        const y = RPG_H * 0.52 + Math.sin(u * Math.PI * 3.5 - t * 10) * 26;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Floating embers
    for (let e = 0; e < 18; e++) {
      const ex = (e * 17 + t * 150) % RPG_W;
      const ey = RPG_H - ((e * 13 + t * 140) % RPG_H);
      px(ctx, ex, ey, 3, 3, e % 2 === 0 ? '#FDE047' : '#FB923C');
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 48px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7F1D1D';
    ctx.fillText('炎呼', RPG_W / 2 + 3, 44);
    ctx.fillStyle = '#FDE047';
    ctx.fillText('炎呼', RPG_W / 2, 42);
    ctx.restore();
    return;
  }

  if (fx.element === 'thunder_breath') {
    // 雷呼 Thunder Breathing: pitch-black flash + jagged golden thunder dome + diagonal bolt dash
    ctx.save();
    ctx.fillStyle = '#070A18';
    ctx.globalAlpha = Math.max(0, 0.88 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    // Horizontal thunder godspeed dash line
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 10 * (1 - t * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, RPG_H * 0.56);
    ctx.lineTo(RPG_W * Math.min(1, t * 2.2), RPG_H * 0.44);
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Multiple jagged lightning strikes across targets
    for (const tgt of fx.targets) {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(tgt.x - 10, 0);
      ctx.lineTo(tgt.x + 12, tgt.y * 0.3);
      ctx.lineTo(tgt.x - 11, tgt.y * 0.62);
      ctx.lineTo(tgt.x + 5, tgt.y + 18);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 50px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1E3A8A';
    ctx.fillText('雷呼', RPG_W / 2 + 3, RPG_H / 2 + 2);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('雷呼', RPG_W / 2, RPG_H / 2);
    ctx.restore();
    return;
  }

  if (fx.element === 'flash_breath') {
    // 閃呼 Flash Breathing: blinding hyper-speed golden-white crisscrossing light cuts
    ctx.save();
    ctx.fillStyle = '#18181B';
    ctx.globalAlpha = Math.max(0, 0.85 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    const cuts = 10;
    for (let i = 0; i < cuts; i++) {
      if (t * cuts < i * 0.5) continue;
      const y1 = ((i * 29) % RPG_H);
      const y2 = RPG_H - ((i * 23) % RPG_H);
      ctx.globalAlpha = Math.max(0, 1 - t * 0.55);
      ctx.strokeStyle = i % 2 === 0 ? '#FDE047' : '#FFFFFF';
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(0, y1);
      ctx.lineTo(RPG_W, y2);
      ctx.stroke();
    }
    // Starburst flash at center
    ctx.globalAlpha = Math.max(0, Math.sin(t * Math.PI));
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(RPG_W * 0.6, RPG_H * 0.5, 16 + t * 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '900 48px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#CA8A04';
    ctx.fillText('閃呼', RPG_W / 2 + 2, RPG_H / 2 + 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('閃呼', RPG_W / 2, RPG_H / 2);
    ctx.restore();
    return;
  }

  if (fx.element === 'quirk') {
    // 個性 Quirk Smash: emerald bio-electric lightning + crimson vein flash + massive punch shockwave rings
    ctx.save();
    ctx.fillStyle = '#052E16';
    ctx.globalAlpha = Math.max(0, 0.85 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    const ox = RPG_W * 0.55;
    const oy = RPG_H * 0.52;
    // Expanding emerald/white shockwave rings
    for (let r = 0; r < 4; r++) {
      const rr = Math.max(4, t * 140 - r * 20);
      ctx.globalAlpha = Math.max(0, 1 - t * 0.65);
      ctx.strokeStyle = r === 0 ? '#FFFFFF' : r % 2 === 0 ? '#34D399' : '#EF4444';
      ctx.lineWidth = Math.max(1.5, 6 - r);
      ctx.beginPath();
      ctx.arc(ox, oy, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Full-cowling emerald bio-lightning arcs
    for (let b = 0; b < 6; b++) {
      const a = (Math.PI * 2 * b) / 6 + t * 4;
      ctx.strokeStyle = b % 2 === 0 ? '#10B981' : '#A7F3D0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(a) * 32, oy + Math.sin(a) * 28);
      ctx.lineTo(ox + Math.cos(a + 0.25) * 62, oy + Math.sin(a + 0.25) * 44);
      ctx.stroke();
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 48px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#064E3B';
    ctx.fillText('個性', RPG_W / 2 + 3, RPG_H / 2 + 3);
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText('個性', RPG_W / 2, RPG_H / 2);
    ctx.restore();
    return;
  }

  if (fx.element === 'kamehame') {
    // 亀波 Kame Energy Wave: glowing charge orb erupting into a huge roaring blue-white beam across the screen!
    ctx.save();
    ctx.fillStyle = '#082F49';
    ctx.globalAlpha = Math.max(0, 0.8 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    const beamY = 66;
    const beamStartX = 62;
    const pulse = Math.sin(t * 48) * 3.5;
    if (t < 0.28) {
      // Charging orb between Rider's hands
      const p = t / 0.28;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(beamStartX, beamY, 8 + p * 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(beamStartX, beamY, 4 + p * 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const bt = (t - 0.28) / 0.72;
      const beamLen = Math.min(RPG_W - beamStartX + 10, bt * (RPG_W * 1.45));
      const beamH = (26 + pulse) * (bt > 0.75 ? Math.max(0.15, (1 - bt) * 4) : 1);
      // Outer cyan beam body
      px(ctx, beamStartX, beamY - beamH / 2, beamLen, beamH, '#0EA5E9');
      // Middle bright sky beam
      px(ctx, beamStartX, beamY - beamH * 0.34, beamLen, beamH * 0.68, '#7DD3FC');
      // Incandescent pure white core
      px(ctx, beamStartX, beamY - beamH * 0.18, beamLen, beamH * 0.36, '#FFFFFF');
      // Swirling energy rings along the beam
      for (let r = 0; r < 5; r++) {
        const rx = beamStartX + ((bt * 260 + r * 38) % Math.max(10, beamLen));
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rx, beamY, 4, beamH * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Massive origin sphere
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(beamStartX, beamY, beamH * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(beamStartX, beamY, beamH * 0.44, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 44px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#075985';
    ctx.fillText('亀波', RPG_W / 2 + 2, 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('亀波', RPG_W / 2, 26);
    ctx.restore();
    return;
  }

  if (fx.element === 'meteor') {
    // 星墜 Meteor Fall: starlit blackout sky + diagonal flaming meteors crashing into targets
    ctx.save();
    ctx.fillStyle = '#1C0A05';
    ctx.globalAlpha = Math.max(0, 0.85 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    for (let m = 0; m < 6; m++) {
      const mt = Math.max(0, Math.min(1, t * 1.6 - m * 0.1));
      if (mt <= 0) continue;
      const destX = 110 + (m * 24) % 120;
      const destY = 66 + (m % 2) * 18;
      const sx = destX - 95;
      const sy = -18;
      const mx = sx + (destX - sx) * mt;
      const my = sy + (destY - sy) * mt;
      // Blazing tail
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(mx - 28, my - 22);
      ctx.lineTo(mx, my);
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Meteor core
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(mx, my, 6, 0, Math.PI * 2);
      ctx.fill();
      if (mt > 0.88) {
        ctx.strokeStyle = '#FEF9C3';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(destX, destY, (mt - 0.88) * 180, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 46px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7C2D12';
    ctx.fillText('星墜', RPG_W / 2 + 2, 34);
    ctx.fillStyle = '#FDE047';
    ctx.fillText('星墜', RPG_W / 2, 32);
    ctx.restore();
    return;
  }

  if (fx.element === 'ice') {
    // 氷龍 Frost Dragon: icy frost tint, blizzard streaks & crystalline ice spikes erupting on targets
    ctx.save();
    ctx.fillStyle = '#083344';
    ctx.globalAlpha = Math.max(0, 0.8 * Math.sin(Math.min(1, t) * Math.PI));
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    // Blizzard snow/ice wind streaks
    for (let i = 0; i < 20; i++) {
      const bx = RPG_W - ((i * 23 + t * 240) % (RPG_W + 40));
      const by = (i * 11 + t * 90) % RPG_H;
      px(ctx, bx, by, 10, 2, i % 2 === 0 ? '#ECFEFF' : '#67E8F9');
    }
    // Giant jagged ice crystals erupting on every enemy
    for (const tgt of fx.targets) {
      const grow = Math.min(1, t * 2.4);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 0.65) * 2.5);
      for (let s = -1; s <= 1; s++) {
        const cx = tgt.x + s * 10;
        const h = (s === 0 ? 44 : 30) * grow;
        ctx.fillStyle = s === 0 ? '#A5F3FC' : '#06B6D4';
        ctx.beginPath();
        ctx.moveTo(cx - 6, tgt.y + 18);
        ctx.lineTo(cx, tgt.y + 18 - h);
        ctx.lineTo(cx + 6, tgt.y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI));
    ctx.font = '900 48px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0E7490';
    ctx.fillText('氷龍', RPG_W / 2 + 2, 34);
    ctx.fillStyle = '#ECFEFF';
    ctx.fillText('氷龍', RPG_W / 2, 32);
    ctx.restore();
    return;
  }

  // Dragon Pet Beam Attack shooting directly from pet (22, 74) to target enemy!
  if (fx.element === 'pet_beam' && fx.targets.length > 0) {
    const tgt = fx.targets[0];
    const alpha = Math.max(0, 1 - Math.max(0, (t - 0.55) / 0.45));
    const width = (1 - t * 0.45) * 9;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Outer elemental aura beam
    ctx.strokeStyle = fx.color;
    ctx.lineWidth = Math.max(3, width + 6);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(28, 70);
    ctx.lineTo(tgt.x, tgt.y);
    ctx.stroke();
    // Bright white/accent inner beam core
    ctx.strokeStyle = fx.accent || '#FFFFFF';
    ctx.lineWidth = Math.max(1.5, width * 0.6);
    ctx.beginPath();
    ctx.moveTo(28, 70);
    ctx.lineTo(tgt.x, tgt.y);
    ctx.stroke();
    // Impact flare burst
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(tgt.x, tgt.y, Math.max(2, (1 - t * 0.6) * 14), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fx.color;
    ctx.globalAlpha = alpha * 0.65;
    ctx.beginPath();
    ctx.arc(tgt.x, tgt.y, Math.max(3, (1 - t * 0.35) * 20), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Boss Dragon Energy Beam sweeping straight from dragon's open mouth across BOTH Rider AND Pet!
  if (fx.element === 'boss_beam' && fx.targets.length > 0) {
    const src = fx.targets[0];
    const alpha = Math.max(0, 1 - Math.max(0, (t - 0.62) / 0.38));
    const width = (1 - t * 0.25) * 16;
    const riderX = src.x < 140 ? 48 : 56;
    const riderY = src.x < 140 ? 79 : 68;
    const petX = src.x < 140 ? 18 : 22;
    const petY = src.x < 140 ? 84 : 74;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Outer sweeping beam cone from dragon mouth to Rider + Pet
    ctx.strokeStyle = fx.color;
    ctx.lineWidth = Math.max(5, width + 11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.lineTo(petX - 4, petY);
    ctx.stroke();
    // Bright white-hot core
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, width * 0.56);
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.lineTo(petX - 4, petY);
    ctx.stroke();
    // Muzzle flare at dragon mouth
    ctx.fillStyle = fx.color;
    ctx.globalAlpha = alpha * 0.85;
    ctx.beginPath();
    ctx.arc(src.x, src.y, Math.max(4, (1 - t * 0.2) * 18), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(src.x, src.y, Math.max(2, (1 - t * 0.4) * 9), 0, Math.PI * 2);
    ctx.fill();
    // Impact shockwave bursts at BOTH Rider & Pet!
    for (const [ix, iy] of [
      [riderX, riderY],
      [petX, petY],
    ]) {
      ctx.fillStyle = fx.color;
      ctx.globalAlpha = alpha * 0.72;
      ctx.beginPath();
      ctx.arc(ix, iy, Math.max(4, (1 - t * 0.35) * 22), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(ix, iy, Math.max(2, (1 - t * 0.55) * 11), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // UPGRADED FULL-ARENA ELEMENTAL AoE EFFECTS
  if (fx.element === 'water' || fx.element === 'river') {
    const waveX = Math.min(RPG_W + 30, 32 + t * (RPG_W + 50));
    ctx.save();
    ctx.globalAlpha = Math.max(0, 0.85 * (1 - t * 0.45));
    px(ctx, 0, 74, waveX, 34, fx.element === 'river' ? '#1D4ED8' : '#0284C7');
    px(ctx, Math.max(0, waveX - 38), 66, 38, 12, '#38BDF8');
    px(ctx, Math.max(0, waveX - 18), 62, 18, 6, '#E0F2FE');
    for (let s = 0; s < 10; s++) {
      const sx = Math.max(0, waveX - 8 - s * 16);
      const sy = 62 + Math.sin(t * 22 + s) * 8;
      px(ctx, sx, sy, 4, 4, '#FFFFFF');
    }
    ctx.restore();
  } else if (fx.element === 'wind') {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const wy = 24 + i * 16;
      const wx = ((t * 360 + i * 48) % (RPG_W + 60)) - 30;
      ctx.globalAlpha = Math.max(0, 1 - t * 0.6);
      ctx.strokeStyle = i % 2 === 0 ? '#10B981' : '#D1FAE5';
      ctx.lineWidth = i % 2 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(wx - 44, wy);
      ctx.quadraticCurveTo(wx - 12, wy - 8, wx + 22, wy + 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (fx.element === 'fire') {
    ctx.save();
    for (let e = 0; e < 12; e++) {
      const ex = 80 + ((e * 17 + t * 80) % 150);
      const ey = 104 - ((t * 95 + e * 15) % 62);
      ctx.globalAlpha = Math.max(0, 1 - t * 0.6);
      px(ctx, ex, ey, 4, 6, e % 2 === 0 ? '#F97316' : '#FEF08A');
    }
    ctx.restore();
  }

  for (const tgt of fx.targets) {
    const ex = tgt.x;
    const ey = tgt.y;

    if (fx.kanji) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * 0.9);
      const scale = 0.75 + t * 0.55;
      ctx.translate(ex, ey - 10);
      ctx.scale(scale, scale);
      ctx.fillStyle = fx.color;
      ctx.font = `900 ${fx.targets.length > 1 ? 30 : 42}px "Noto Sans JP", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fx.kanji, 2, 2);
      ctx.fillStyle = fx.accent;
      ctx.fillText(fx.kanji, 0, 0);
      ctx.restore();
    }

    if (fx.element === 'arrow') {
      // Crisp feathered energy Arrow flying straight from Bow (76, 62) -> target enemy (ex, ey), bursting on impact!
      const sx = 76;
      const sy = 62;
      const flyT = Math.min(1, t / 0.5);
      const ax = sx + (ex - sx) * flyT;
      const ay = sy + (ey - sy) * flyT;
      const ang = Math.atan2(ey - sy, ex - sx);
      ctx.save();
      // Glowing arrow wind trail
      ctx.globalAlpha = Math.max(0, 0.85 * (1 - Math.max(0, (t - 0.52) / 0.48)));
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + (ex - sx) * Math.max(0, flyT - 0.45), sy + (ey - sy) * Math.max(0, flyT - 0.45));
      ctx.lineTo(ax, ay);
      ctx.stroke();
      // Crisp flying arrow with feathers & triangular arrowhead!
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      drawPoly(ctx, [[-12, -2.6], [-7, -0.9], [-9, 0], [-7, 0.9], [-12, 2.6]], fx.color, '#09090B', 0.8);
      drawPoly(ctx, [[-9, -0.8], [4, -0.8], [4, 0.8], [-9, 0.8]], '#FFFFFF');
      drawPoly(ctx, [[1, -3.5], [10, 0], [1, 3.5], [3, 0]], fx.accent, '#09090B', 1);
      ctx.restore();
      if (t >= 0.45) {
        const hitT = (t - 0.45) / 0.55;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - hitT);
        ctx.strokeStyle = fx.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ex, ey, 4 + hitT * 18, 0, Math.PI * 2);
        ctx.stroke();
        drawPoly(ctx, [[ex - 9, ey], [ex + 9, ey - 2], [ex + 9, ey + 2]], '#FFFFFF');
        ctx.restore();
      }
    } else if (fx.element === 'spear_thrust') {
      // Piercing Lance / Trident thrust streak + shockwave!
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ex - 42, ey + 8);
      ctx.lineTo(ex + 18, ey - 6);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex - 36, ey + 6.5);
      ctx.lineTo(ex + 22, ey - 7);
      ctx.stroke();
      ctx.strokeStyle = fx.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(ex + 6, ey - 2, 5 + t * 14, 10 + t * 8, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (fx.element === 'dual') {
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = '#FFD21E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 20, ey - 18);
      ctx.lineTo(ex + 20, ey + 18);
      ctx.stroke();

      ctx.strokeStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(ex + 20, ey - 18);
      ctx.lineTo(ex - 20, ey + 18);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (fx.element === 'slash' || fx.element === 'wind') {
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = fx.accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 22, ey + 18);
      ctx.lineTo(ex + 22, ey - 18);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (fx.element === 'lightning' || fx.element === 'kick') {
      ctx.globalAlpha = Math.max(0, 1 - t * 0.85);
      px(ctx, ex - 6, 0, 12, ey + 20, '#FEF08A');
      px(ctx, ex - 3, 0, 6, ey + 20, '#FFFFFF');
      ctx.globalAlpha = 1;
    } else if (fx.element === 'fire') {
      ctx.globalAlpha = Math.max(0, 1 - t * 0.65);
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ex, ey + 4, 8 + t * 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (fx.element === 'water' || fx.element === 'river') {
      ctx.globalAlpha = Math.max(0, 1 - t * 0.7);
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 12, 10 + t * 24, 5 + t * 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (fx.element === 'wood') {
      ctx.globalAlpha = Math.max(0, 1 - t * 0.7);
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex - 14, ey + 18);
      ctx.quadraticCurveTo(ex, ey - 14 * Math.min(1, t * 2), ex + 14, ey + 18);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}

export function renderBattleScene(ctx: CanvasRenderingContext2D, state: BattleSceneState) {
  ctx.imageSmoothingEnabled = false;
  ctx.save();

  // Seamless crisp HD scale factor (1x for normal battles, 4x = 960x544 for colossal Dragon Boss fights!)
  const hdScale = ctx.canvas.width / RPG_W;
  const giantDragon = state.enemies.find(
    (e) => e.species.boss3dVariant && (!e.defeated || (e.deathProgress ?? 1) < 1)
  );
  const isGiantArena = Boolean(giantDragon);

  ctx.scale(hdScale, hdScale);

  // Smooth in-arena full-body zoom-in when hero triggers Power-Up Buff!
  const buffTimer = state.buffPowerupTimer || 0;
  const buffDur = state.buffPowerupDuration || 4.4;
  const buffElapsed = buffTimer > 0 ? Math.max(0, buffDur - buffTimer) : 0;
  const isPowerupPose = buffTimer > 0 && buffElapsed >= 0.30;
  if (buffTimer > 0) {
    const heroFocusX = isGiantArena ? 46 : 58;
    const heroFocusY = isGiantArena ? 76 : 78;
    const targetZoom = isGiantArena ? 2.15 : 1.85;
    let zoomMix = 1;
    if (buffElapsed < 0.45) {
      const u = buffElapsed / 0.45;
      zoomMix = 1 - Math.pow(1 - u, 3);
    } else if (buffTimer < 0.55) {
      const u = buffTimer / 0.55;
      zoomMix = u * u * (3 - 2 * u);
    }
    const z = 1 + (targetZoom - 1) * zoomMix;
    const viewX = RPG_W * 0.5;
    const viewY = RPG_H * 0.62;
    const jitter = isPowerupPose ? 1.5 * zoomMix : 0;
    ctx.translate(
      viewX + (Math.random() - 0.5) * jitter,
      viewY + (Math.random() - 0.5) * jitter
    );
    ctx.scale(z, z);
    ctx.translate(-heroFocusX, -heroFocusY);
  }

  if (state.shake > 0) {
    const sx = (Math.random() - 0.5) * state.shake * 8;
    const sy = (Math.random() - 0.5) * state.shake * 6;
    ctx.translate(Math.round(sx), Math.round(sy));
  }

  drawStageBackground(ctx, state.stage, state.time, state.bgOverride);

  // Subtle dark epic atmosphere tint when facing a colossal Obsidia or Ancient Bone Dragon boss
  if (giantDragon) {
    const isSkull = giantDragon.species.boss3dVariant === 'skull';
    ctx.save();
    ctx.fillStyle = isSkull ? 'rgba(10, 18, 28, 0.34)' : 'rgba(18, 6, 36, 0.36)';
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    // Ground contact shadows under zoomed-out Pet, Rider, and colossal Dragon
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(18, 97, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(48, 97, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(170, 104, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Zoomed-out framing for 1-on-1 giant dragon fights so the colossal dragon fits cleanly on screen!
  const petX = isGiantArena ? 18 : 22;
  const petY = isGiantArena ? 86 : 74;
  const petScale = isGiantArena ? 0.78 : 1;

  // Cute pixel Pet companion following right beside the Rider! (dimmed when KO, flashes when hit by beam!)
  if (state.pet) {
    ctx.save();
    if (state.petDefeated) {
      ctx.globalAlpha = 0.4;
      ctx.translate(petX, petY + 5);
      ctx.rotate(-0.45);
      drawPetSprite(ctx, 0, 0, state.pet, 0, petScale);
    } else if ((state.petHurt || 0) > 0) {
      ctx.translate(-Math.round((state.petHurt || 0) * 5), 0);
      drawPetSprite(ctx, petX, petY, state.pet, state.time, petScale);
      ctx.globalAlpha = Math.min(0.75, (state.petHurt || 0) * 0.8);
      ctx.fillStyle = '#F43F5E';
      ctx.fillRect(petX - 10, petY - 10, 20, 20);
    } else {
      drawPetSprite(ctx, petX, petY, state.pet, state.time, petScale);
    }
    ctx.restore();
  }

  // Draw Rider hero (scaled down slightly in zoomed-out colossal dragon arena to face dragon 1-on-1!)
  if (state.characterStyle === 'wayang') {
    const heroX = isGiantArena ? 46 + state.riderLunge * 54 : 58 + state.riderLunge * Math.max(0, state.riderLungeX - 58);
    const heroFootY = isGiantArena ? 98 : 106;
    const heroScale = isGiantArena ? 0.30 : 0.40;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    drawWayangFlashRider(ctx, heroX, heroFootY, state.skin, state.weapon, state.time, {
      scale: heroScale,
      pose: isPowerupPose ? 'powerup' : undefined,
      hurt: state.riderHurt > 0,
      guard: state.riderGuard,
      lunge: state.riderLunge,
      defeated: state.riderDefeated,
      deathProgress: state.riderDeathProgress,
      aura: state.activeAura,
      shield: state.shield || null,
      showJointPins: state.showJointPins,
    });
    ctx.restore();
  } else if (isGiantArena) {
    ctx.save();
    ctx.translate(48, 96);
    ctx.scale(0.76, 0.76);
    drawRiderSprite(ctx, 0, -38, state.skin, state.weapon, state.time, {
      hurt: state.riderHurt > 0,
      guard: state.riderGuard,
      lunge: state.riderLunge,
      lungeTargetX: 72,
      defeated: state.riderDefeated,
      deathProgress: state.riderDeathProgress,
      aura: state.activeAura,
      shield: state.shield || null,
      eyeSwordMode: state.eyeSwordMode ?? 1,
    });
    ctx.restore();
  } else {
    drawRiderSprite(ctx, 58, 58, state.skin, state.weapon, state.time, {
      hurt: state.riderHurt > 0,
      guard: state.riderGuard,
      lunge: state.riderLunge,
      lungeTargetX: state.riderLungeX,
      defeated: state.riderDefeated,
      deathProgress: state.riderDeathProgress,
      aura: state.activeAura,
      shield: state.shield || null,
      eyeSwordMode: state.eyeSwordMode ?? 1,
    });
  }

  // Sort enemies back-to-front by Y for crisp JRPG depth overlap
  const ordered = [...state.enemies].sort((a, b) => a.y - b.y);
  for (const en of ordered) {
    const dp = en.deathProgress ?? (en.defeated ? 1 : 0);
    if (en.defeated && dp >= 1) continue;
    const isSelected = !en.defeated && en.uid === state.selectedUid;

    // GIANT 1-ON-1 DRAGON BOSS (rendered natively at crisp HD resolution inside the battle arena!)
    if (en.species.boss3dVariant) {
      const isSkull = en.species.boss3dVariant === 'skull';
      const dragonNativeScale = 0.278; // Virtual scale so entire wingspan, horns, tail & claws fit cleanly on screen!
      const isBeamAttacking = state.fx?.element === 'boss_beam';
      const dX = 169 - en.lunge * 12 + (en.hurt > 0 ? Math.sin(state.time * 90) * 3.5 : 0);
      const dY = 82 + Math.sin(state.time * 2.1) * 1.4 + (en.defeated ? dp * 14 : 0);

      ctx.save();
      if (en.defeated) ctx.globalAlpha = Math.max(0, 1 - dp * 0.92);
      // Draw flipped horizontally so the colossal dragon faces LEFT directly at Rider & Pet 1-on-1!
      ctx.translate(dX, dY);
      ctx.scale(-dragonNativeScale, dragonNativeScale);
      const pose = {
        x: 0,
        y: 0,
        scale: 1,
        bodyLean: en.lunge * 0.08 - (en.hurt > 0 ? 0.06 : 0) + (en.defeated ? -dp * 0.2 : 0),
        neckCurve: 0.72 + Math.sin(state.time * 1.8) * 0.1 + en.lunge * 0.2,
        headAngle: (isBeamAttacking ? 0.04 : Math.sin(state.time * 2.1) * 0.05) + en.lunge * 0.06,
        jawOpen: isBeamAttacking ? 0.95 : 0.24 + en.lunge * 0.55 + Math.max(0, Math.sin(state.time * 1.1) * 0.22),
        wingSpread: 0.86 + en.lunge * 0.14,
        wingFlap: Math.sin(state.time * (isBeamAttacking ? 6 : 2.6)) * 0.36,
        tailCoil: 0.85,
        glowIntensity: isBeamAttacking ? 1.55 : 0.85,
      };
      if (isSkull) {
        drawHdSkeletonDragon(ctx, pose, state.time);
      } else {
        drawHdPixelDragon(ctx, pose, state.time, OBSIDIAN_BULL_PALETTE);
      }
      ctx.restore();

      // White/crimson hurt flash right over dragon torso on impact
      if (en.hurt > 0.35 && !en.defeated) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.45, en.hurt * 0.48);
        ctx.fillStyle = isSkull ? '#BAE6FD' : '#F5D0FE';
        ctx.beginPath();
        ctx.ellipse(dX - 4, dY - 6, 36, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Clean compact boss HP bar inside the top-right of the battle arena!
      if (!en.defeated) {
        const barW = 104;
        const barX = RPG_W - barW - 8;
        const barY = 12;
        const pct = Math.max(0, en.hp / en.maxHp);
        ctx.save();
        ctx.font = 'bold 6.5px "Noto Sans JP", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#09090B';
        ctx.fillText(en.species.jpName, RPG_W - 8, barY - 2.5);
        ctx.fillStyle = isSkull ? '#7DD3FC' : '#F0ABFC';
        ctx.fillText(en.species.jpName, RPG_W - 9, barY - 3);
        px(ctx, barX - 1, barY - 1, barW + 2, 6, '#09090B');
        px(ctx, barX, barY, barW, 4, '#27272A');
        px(
          ctx,
          barX,
          barY,
          Math.max(1, Math.round(barW * pct)),
          4,
          isSkull ? '#38BDF8' : '#D946EF'
        );
        ctx.restore();
      }
      continue;
    }

    if (en.defeated) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - dp * 0.92);
      ctx.translate(Math.round(en.x + dp * 6), Math.round(en.y + dp * 7));
      ctx.rotate(dp * 0.22);
      drawMonsterSprite(ctx, 0, 0, en.species, state.time, {
        hurt: true,
        silhouette: dp > 0.45 && Math.floor(dp * 12) % 2 === 0,
      });
      ctx.restore();
      continue;
    }

    drawMonsterSprite(ctx, en.x, en.y, en.species, state.time, {
      hurt: en.hurt > 0,
      lunge: en.lunge,
      rooted: en.rooted,
    });

    // Mini crisp pixel HP bar above every living enemy
    const barW = en.species.isBoss ? 44 : 28;
    const barY = en.y - (en.species.isBoss ? 42 : 24);
    const pct = Math.max(0, en.hp / en.maxHp);
    px(ctx, en.x - barW / 2 - 1, barY - 1, barW + 2, 5, '#09090B');
    px(ctx, en.x - barW / 2, barY, barW, 3, '#3F3F46');
    px(
      ctx,
      en.x - barW / 2,
      barY,
      Math.max(1, Math.round(barW * pct)),
      3,
      en.species.isBoss ? '#F43F5E' : pct > 0.4 ? '#4ADE80' : '#FB923C'
    );

    // Bouncing golden pixel target pointer above selected monster!
    if (isSelected) {
      const py = barY - 7 + Math.round(Math.sin(state.time * 10) * 2);
      px(ctx, en.x - 4, py - 2, 8, 2, '#FFD21E');
      px(ctx, en.x - 3, py, 6, 2, '#FFD21E');
      px(ctx, en.x - 1, py + 2, 2, 2, '#FFD21E');
    }
  }

  if (state.fx) {
    drawActiveFx(ctx, state.fx);
  }

  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    px(ctx, pt.x, pt.y, pt.size, pt.size, pt.color);
  }
  ctx.globalAlpha = 1;

  for (const pop of state.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, (pop.life / pop.maxLife) * 1.4));
    ctx.font = pop.big ? 'bold 13px "Silkscreen", monospace' : 'bold 9px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#09090B';
    ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
  }
  ctx.globalAlpha = 1;

  if (state.flash > 0) {
    ctx.fillStyle = state.flashColor;
    ctx.globalAlpha = Math.min(0.6, state.flash);
    ctx.fillRect(0, 0, RPG_W, RPG_H);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// CUTE PIXEL PET SPRITES (Dogs, Cats, Pug, Poodle, Terrier, Hatchling!)
// ---------------------------------------------------------------------------
export function drawPetSprite(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  pet: RiderPet,
  time: number,
  scale = 1
) {
  const hop = Math.abs(Math.sin(time * 6.5)) * 2.5 * scale;
  const wag = Math.sin(time * 14) > 0 ? 1 : -1;
  ctx.save();
  ctx.translate(Math.round(centerX), Math.round(centerY - hop));
  ctx.scale(scale, scale);

  // Soft shadow
  px(ctx, -8, 12 + hop / scale, 16, 3, 'rgba(0,0,0,0.32)');

  const p = pet.primaryColor;
  const s = pet.secondaryColor;
  const a = pet.accentColor;

  if (pet.isDragonPet || pet.species.startsWith('dragon_')) {
    // Winged miniature Mode Naga dragon companion hovering with flapping wings!
    const flap = Math.round(Math.sin(time * 13) * 3);
    const hover = Math.round(Math.sin(time * 6) * 1.5);
    ctx.translate(0, hover - 4);
    // Flowing sweeping tail behind
    px(ctx, -15, 2, 7, 3, p);
    px(ctx, -18, 0 + wag, 4, 3, a);
    // Large back wing membrane
    px(ctx, -9, -10 + flap, 9, 9, s);
    px(ctx, -12, -13 + flap, 5, 5, a);
    px(ctx, -9, -10 + flap, 8, 2, a);
    // Armored dragon torso & pale belly scales
    px(ctx, -6, -2, 12, 10, p);
    px(ctx, -2, 1, 7, 6, s);
    // Front wing flap highlight
    px(ctx, -3, -8 + flap, 7, 6, p);
    px(ctx, -1, -7 + flap, 5, 2, a);
    // Dragon neck, fierce head & snout
    px(ctx, 2, -9, 9, 8, p);
    px(ctx, 9, -7, 6, 4, p);
    // Twin curved dragon horns
    px(ctx, 1, -13, 2, 5, a);
    px(ctx, 5, -14, 2, 5, a);
    // Glowing dragon eye
    px(ctx, 6, -7, 3, 2, '#FFFFFF');
    px(ctx, 7, -7, 2, 2, a);
    // Clawed dragon legs
    px(ctx, -4, 7, 3, 4, p);
    px(ctx, 2, 7, 3, 4, p);
  } else if (pet.species === 'mini_drake') {
    const flap = Math.round(Math.sin(time * 12) * 2);
    px(ctx, -10, -4 + flap, 5, 6, s);
    px(ctx, -5, -2, 10, 10, p);
    px(ctx, -6, -9, 10, 8, p);
    px(ctx, -4, -12, 2, 4, a);
    px(ctx, 1, -12, 2, 4, a);
    px(ctx, 5, 4, 5, 3, p);
    px(ctx, -3, 1, 6, 5, s);
    px(ctx, -3, -7, 2, 2, '#FFFFFF');
    px(ctx, -2, -6, 1, 1, '#18181B');
  } else if (pet.species === 'tabby' || pet.species === 'blue_cat') {
    // Cute pixel cat with flicking tail & pointed ears!
    px(ctx, -7, 0 + wag, 2, 6, p);
    px(ctx, -5, 1, 11, 7, p);
    px(ctx, -4, 8, 2, 4, s);
    px(ctx, 3, 8, 2, 4, s);
    px(ctx, -4, -7, 9, 8, p);
    px(ctx, -4, -10, 3, 3, p);
    px(ctx, 2, -10, 3, 3, p);
    px(ctx, -3, -9, 1, 2, s);
    px(ctx, 3, -9, 1, 2, s);
    px(ctx, -2, -4, 2, 2, '#09090B');
    px(ctx, 2, -4, 2, 2, '#09090B');
    px(ctx, 0, -2, 2, 1, '#F472B6');
    px(ctx, -4, 0, 9, 1, a); // collar
  } else {
    // Cute pixel dogs (Shiba, Golden, Pug, Poodle, Terrier!)
    px(ctx, -8, 1 + wag, 3, 4, s);
    px(ctx, -5, 1, 11, 7, p);
    px(ctx, -4, 8, 2, 4, p);
    px(ctx, 3, 8, 2, 4, p);
    px(ctx, -4, -7, 10, 8, p);
    if (pet.species === 'golden' || pet.species === 'poodle') {
      // Floppy cute ears
      px(ctx, -6, -6, 3, 6, s);
      px(ctx, 5, -6, 3, 6, s);
    } else if (pet.species === 'pug') {
      // Flat cute pug face
      px(ctx, -5, -7, 2, 3, s);
      px(ctx, 5, -7, 2, 3, s);
      px(ctx, 0, -3, 4, 3, '#44403C');
    } else {
      // Perky pointed pup ears
      px(ctx, -4, -10, 3, 3, s);
      px(ctx, 3, -10, 3, 3, s);
    }
    px(ctx, -2, -4, 2, 2, '#09090B');
    px(ctx, 3, -4, 2, 2, '#09090B');
    px(ctx, 1, -2, 2, 1, '#09090B');
    px(ctx, 1, -1, 1, 2, '#FB7185'); // tiny happy tongue
    px(ctx, -4, 0, 10, 2, a); // collar
  }

  ctx.restore();
}

// Crisp standalone Glossary Icon renderers (mirroring pixel RPG compendium sheets!)
export function drawArmorIcon(ctx: CanvasRenderingContext2D, skin: RiderSkin, size = 48) {
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;
  const sc = size / 32;
  ctx.save();
  ctx.scale(sc, sc);
  const p = skin.palette;
  if (skin.armorStyle === 'dragon_wings') {
    const wc = skin.wingsColor || p.armorShade;
    drawPoly(ctx, [[9, 12], [0, 3], [2, 16], [9, 18]], wc, '#09090B', 0.8);
    drawPoly(ctx, [[23, 12], [32, 3], [30, 16], [23, 18]], wc, '#09090B', 0.8);
  } else if (skin.armorStyle === 'angel_wings') {
    const wc = skin.wingsColor || '#FFFFFF';
    drawPoly(ctx, [[9, 10], [0, 4], [1, 14], [4, 21], [9, 18]], wc, p.armorShade, 0.7);
    drawPoly(ctx, [[23, 10], [32, 4], [31, 14], [28, 21], [23, 18]], wc, p.armorShade, 0.7);
  } else if (skin.wingsColor) {
    px(ctx, 1, 8, 7, 12, skin.wingsColor);
    px(ctx, 24, 8, 7, 12, skin.wingsColor);
  } else if (skin.capeColor) {
    px(ctx, 4, 10, 24, 16, skin.capeColor);
  }
  if (skin.armorStyle === 'superior_four_horn' || skin.armorStyle === 'horned_knight') {
    const hc = skin.hornColor || '#FACC15';
    // 2 top horns + 2 side horns left & right!
    px(ctx, 10, 0, 3, 6, hc);
    px(ctx, 19, 0, 3, 6, hc);
    px(ctx, 2, 4, 6, 3, hc);
    px(ctx, 24, 4, 6, 3, hc);
  } else if (skin.hornColor) {
    px(ctx, 8, 1, 3, 5, skin.hornColor);
    px(ctx, 21, 1, 3, 5, skin.hornColor);
  }
  if (skin.armorStyle === 'angel_seraph' || skin.armorStyle === 'angel_wings') {
    px(ctx, 10, 1, 12, 2, skin.hornColor || '#FACC15');
  }
  // Shadow
  px(ctx, 7, 26, 18, 3, 'rgba(0,0,0,0.35)');
  // Pauldrons
  px(ctx, 4, 7, 6, 9, p.armorMain);
  px(ctx, 4, 7, 4, 3, p.armorHighlight);
  px(ctx, 22, 7, 6, 9, p.armorMain);
  px(ctx, 24, 7, 4, 3, p.armorHighlight);
  // Chest armor body
  px(ctx, 9, 5, 14, 19, p.suitDark);
  px(ctx, 10, 6, 12, 16, p.armorMain);
  px(ctx, 11, 7, 10, 5, p.armorHighlight);
  if (skin.armorStyle === 'dark_lord' || skin.armorStyle === 'cyber_mech') {
    px(ctx, 14, 10, 4, 4, p.visorGlow);
  }
  px(ctx, 10, 16, 12, 3, p.beltBand);
  px(ctx, 14, 15, 4, 5, '#FACC15');
  px(ctx, 12, 9, 8, 2, p.whiteTrim);
  ctx.restore();
}

export function drawWeaponIcon(
  ctx: CanvasRenderingContext2D,
  weapon: RiderWeapon,
  size = 48,
  eyeMode: 0 | 1 | 2 = 1,
  time = 0.8
) {
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;
  const sc = size / 56;
  ctx.save();
  ctx.scale(sc, sc);
  const ws = weapon.weaponStyle || 'sword_1h';
  const pulse = Math.floor(time * 10) % 2 === 0;
  if (weapon.spriteSheet) {
    ctx.translate(15, 41);
    ctx.rotate(-0.78);
    drawItchSwordSprite(ctx, weapon, time, { scale: 1.04 });
  } else if (ws === 'cursed_eye') {
    drawCursedEyeBlade(ctx, 0, 22, time, eyeMode, 0);
  } else if (ws === 'cursed_eye_classic') {
    drawCursedEyeBladeClassic(ctx, 0, 22, time, eyeMode, 0);
  } else if (ws === 'ganjang_flame') {
    drawGanjangBlade(ctx, 0, 24, time, 0);
  } else if (
    ws === 'sword_1h' ||
    ws === 'dark_lord_sword' ||
    ws === 'greatsword_2h' ||
    ws === 'katana_iaido' ||
    ws === 'eye_sword' ||
    weapon.isTwoHanded
  ) {
    ctx.translate(18, 38);
    ctx.rotate(-0.78);
    drawCrispSwordCore(ctx, weapon, time, { scale: 0.92 });
  } else if (ws === 'hammer') {
    ctx.translate(28, 28);
    ctx.rotate(-0.68);
    px(ctx, -20, -2, 34, 4, '#78350F');
    px(ctx, 6, -12, 14, 24, weapon.bladeLeftColor);
    px(ctx, 8, -13, 10, 4, pulse ? '#FFFFFF' : weapon.bladeRightColor);
    px(ctx, 8, 9, 10, 4, pulse ? '#FFFFFF' : weapon.bladeRightColor);
  } else if (ws === 'staff') {
    ctx.translate(28, 28);
    ctx.rotate(-0.72);
    px(ctx, -22, -2, 36, 3, '#78350F');
    px(ctx, 13, -5, 4, 10, '#FACC15');
    const fy = Math.round(Math.sin(time * 6) * 2);
    px(ctx, 18, -4 + fy, 8, 8, weapon.bladeLeftColor);
    px(ctx, 20, -2 + fy, 4, 4, '#FFFFFF');
  } else if (ws === 'whip_blade') {
    ctx.translate(10, 28);
    px(ctx, 0, -2, 6, 4, '#18181B');
    for (let s = 0; s < 8; s++) {
      const sy = Math.sin(time * 12 - s * 0.6) * 5;
      px(ctx, 8 + s * 4, sy - 2, 4, 4, s % 2 === 0 ? weapon.bladeLeftColor : weapon.bladeRightColor);
    }
  } else if (ws === 'cannon') {
    px(ctx, 10, 18, 28, 14, '#1E293B');
    px(ctx, 12, 20, 22, 10, weapon.bladeLeftColor);
    px(ctx, 36, 20, 8, 10, pulse ? '#FFFFFF' : weapon.bladeRightColor);
  } else if (ws === 'mace') {
    ctx.translate(28, 28);
    ctx.rotate(-0.68);
    px(ctx, -20, -2, 32, 4, '#52525B');
    px(ctx, 6, -9, 16, 18, weapon.bladeLeftColor);
    px(ctx, 9, -6, 10, 12, '#E2E8F0');
    const sp = pulse ? '#FFFFFF' : weapon.bladeRightColor;
    px(ctx, 12, -13, 4, 5, sp);
    px(ctx, 12, 8, 4, 5, sp);
    px(ctx, 21, -2, 5, 4, sp);
    px(ctx, 17, -11, 4, 4, weapon.bladeRightColor);
    px(ctx, 17, 7, 4, 4, weapon.bladeRightColor);
    if (weapon.hasEye) drawWeaponEyeAt(ctx, 14, 0, time, weapon.eyeColor || '#EF4444', 3);
  } else if (ws === 'gauntlet') {
    px(ctx, 12, 18, 24, 20, weapon.bladeLeftColor);
    px(ctx, 14, 15, 20, 4, '#FACC15');
    px(ctx, 35, 17, 9, 4, '#FFFFFF');
    px(ctx, 35, 25, 10, 4, weapon.bladeRightColor);
    px(ctx, 35, 33, 9, 4, '#FFFFFF');
    if (weapon.hasEye) {
      drawWeaponEyeAt(ctx, 24, 28, time, weapon.eyeColor || '#A855F7', 4.5);
    } else {
      px(ctx, 20, 24, 8, 8, pulse ? '#FFFFFF' : weapon.bladeRightColor);
      px(ctx, 22, 26, 4, 4, weapon.bladeRightColor);
    }
  } else if (ws === 'claw') {
    px(ctx, 12, 22, 12, 12, weapon.bladeLeftColor);
    for (let c = 0; c < 3; c++) {
      px(ctx, 24, 20 + c * 5, 18 - c * 2, 3, c % 2 === 0 ? weapon.bladeRightColor : '#FFFFFF');
    }
  } else if (ws === 'chakram') {
    px(ctx, 16, 16, 24, 24, weapon.bladeLeftColor);
    px(ctx, 21, 21, 14, 14, '#09090B');
    for (let b = 0; b < 4; b++) {
      const a = time * 8 + (Math.PI * 2 * b) / 4;
      px(ctx, 26 + Math.round(Math.cos(a) * 14), 26 + Math.round(Math.sin(a) * 14), 5, 5, '#FFFFFF');
    }
  } else if (ws === 'twin_dagger') {
    ctx.translate(15, 38);
    ctx.rotate(-0.95);
    drawPoly(ctx, [[0, -3.5], [18, -2.5], [27, 0], [18, 2.5], [0, 3.5]], weapon.bladeLeftColor, '#09090B', 1.2);
    ctx.translate(4, 12);
    drawPoly(ctx, [[0, -3.5], [18, -2.5], [27, 0], [18, 2.5], [0, 3.5]], weapon.bladeRightColor, '#09090B', 1.2);
  } else if (ws === 'bow' || ws === 'eye_bow') {
    ctx.translate(28, 28);
    drawCrispBowCore(ctx, weapon, time, { scale: 1.25 });
  } else if (ws === 'axe' || ws === 'eye_axe') {
    ctx.translate(20, 36);
    ctx.rotate(-0.74);
    drawCrispAxeCore(ctx, weapon, time, { scale: 1.15 });
  } else if (ws === 'pistol' || ws === 'dual_pistol') {
    px(ctx, 12, 20, 26, 8, weapon.bladeLeftColor);
    px(ctx, 14, 22, 20, 3, weapon.bladeRightColor);
    px(ctx, 12, 27, 8, 12, '#27272A');
    if (ws === 'dual_pistol') {
      px(ctx, 20, 11, 22, 6, weapon.bladeRightColor);
      px(ctx, 20, 16, 6, 8, '#18181B');
    }
    if (weapon.hasEye) drawWeaponEyeAt(ctx, 25, 23, time, weapon.eyeColor || '#EF4444', 3);
  } else if (ws === 'spear' || ws === 'trident') {
    ctx.translate(18, 38);
    ctx.rotate(-0.74);
    drawCrispSpearCore(ctx, weapon, time, { scale: 0.94 });
  } else if (ws === 'scythe') {
    ctx.translate(19, 36);
    ctx.rotate(-0.72);
    drawPoly(ctx, [[-14, -1.5], [26, -1.5], [26, 1.5], [-14, 1.5]], '#27272A', '#09090B', 1);
    drawPoly(ctx, [[22, -2], [28, 0], [26, 14], [15, 19], [5, 17], [14, 13], [21, 9]], weapon.bladeLeftColor, '#09090B', 1.2);
    drawPoly(ctx, [[15, 15.5], [6, 16.8], [16, 13.2], [23, 10]], weapon.bladeRightColor);
    if (weapon.hasEye) drawWeaponEyeAt(ctx, 24, 1, time, weapon.eyeColor || '#34D399', 3);
  } else if (weapon.mode === 'fist') {
    px(ctx, 16, 18, 24, 20, '#E4E4E7');
    px(ctx, 18, 16, 20, 6, '#FFD21E');
    px(ctx, 18, 34, 20, 6, '#DC2626');
  } else {
    ctx.translate(18, 38);
    ctx.rotate(-0.78);
    drawCrispSwordCore(ctx, weapon, time, { scale: 0.92 });
    if (weapon.mode === 'dual' || weapon.mode === 'bait_dual') {
      ctx.translate(2, 11);
      drawCrispSwordCore(
        ctx,
        { ...weapon, bladeLeftColor: weapon.bladeRightColor || '#CBD5E1', bladeRightColor: '#FFFFFF' },
        time,
        { scale: 0.72 }
      );
    }
  }
  ctx.restore();
}

export function drawShieldIcon(
  ctx: CanvasRenderingContext2D,
  shield: RiderShield,
  size = 48,
  time = 0.8
) {
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;
  if (shield.shape === 'none') {
    ctx.strokeStyle = '#71717A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 14);
    ctx.lineTo(size - 14, size - 14);
    ctx.stroke();
    return;
  }
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 28, size / 28);
  drawShieldPixel(ctx, 0, 0, shield, false, time);
  ctx.restore();
}

export function drawSkillPixelIcon(ctx: CanvasRenderingContext2D, skill: RiderSkill, size = 44) {
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;
  // Crisp RPG skill frame inspired by the user's pixel skill sheet!
  px(ctx, 0, 0, size, size, '#09090B');
  px(ctx, 2, 2, size - 4, size - 4, skill.color);
  // Radial burst rays
  ctx.globalAlpha = 0.38;
  for (let i = 0; i < 8; i++) {
    const ang = (Math.PI * 2 * i) / 8;
    ctx.strokeStyle = skill.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(size / 2, size / 2);
    ctx.lineTo(size / 2 + Math.cos(ang) * size * 0.45, size / 2 + Math.sin(ang) * size * 0.45);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Dark bevel border + crisp kanji centerpiece
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(3, 3, size - 6, size - 6);
  ctx.fillStyle = '#09090B';
  ctx.font = `900 ${Math.round(size * (skill.kanji.length >= 2 ? 0.37 : 0.48))}px "Noto Sans JP", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(skill.kanji, size / 2 + 1, size / 2 + 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(skill.kanji, size / 2, size / 2 + 1);
}
