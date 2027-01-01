import React, { useEffect, useRef } from 'react';
import type {
  MonsterSpecies,
  RiderAura,
  RiderPet,
  RiderShield,
  RiderSkill,
  RiderSkin,
  RiderWeapon,
  UltimateKind,
} from '../data/riderRpgData';
import {
  drawMonsterSprite,
  drawPetSprite,
  drawRiderSprite,
} from '../utils/riderSprites';
import { drawRiggedRider } from '../utils/riderRig';
import { setOverdriveCharacterStyle } from '../utils/overdriveCharacterMode';
import { drawChoppedMonster, renderExtraOverdriveScene } from './overdriveScenesExtra';
import { playOverdriveAudio } from '../utils/rpgAudio';
import {
  HD_CH,
  HD_CW,
  PORTAL_DRAGON_DURATION_MS,
  renderPortalDragonOverdrive,
} from '../utils/portalDragonRenderer';
import {
  CINEMATIC_3D_DURATION_MS,
  isCinematic3dKind,
  renderCinematic3dOverdrive,
} from '../utils/cinematic3dOverdrives';
import {
  ANIME_MOVIE_DURATION_MS,
  isAnimeMovieKind,
  renderAnimeMovieOverdrive,
} from '../utils/animeMovie3dOverdrives';
import {
  SKY_OVERDRIVE_DURATION_MS,
  isSkyOverdriveKind,
  renderSkyOverdrive15,
} from '../utils/skyOverdrives15';
import {
  PORTAL_DRAGON_10_DURATION_MS,
  isPortalDragon10Kind,
  renderPortalDragon10,
} from '../utils/portalDragons10';
import {
  ZOLDA_ROBOT_3D_DURATION_MS,
  renderZoldaRobot3d,
} from '../utils/zoldaRobot3d';
import {
  CUSTOM_OVERDRIVE_3_DURATION_MS,
  isCustomOverdrive3Kind,
  renderCustomOverdrive3,
} from '../utils/customOverdrives3';
import {
  OBSIDIAN_BULL_DRAGON_DURATION_MS,
  renderObsidianBullDragon3d,
} from '../utils/obsidianBullDragon3d';
import {
  CUSTOM_OVERDRIVE_20_DURATION_MS,
  isCustomOverdrive20Kind,
  renderCustomOverdrive20,
} from '../utils/customOverdrives20';
import {
  CUSTOM_OVERDRIVE_DARK_20_DURATION_MS,
  isCustomOverdriveDark20Kind,
  renderCustomOverdriveDark20,
} from '../utils/customOverdrivesDark20';

export const CUTSCENE_DURATION_MS = 4000;

const CW = 384; // Crisp 16:9 virtual pixel canvas
const CH = 216;
const GROUND_Y = 160;

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c;
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function drawSpeedStreaks(
  ctx: CanvasRenderingContext2D,
  t: number,
  colorMain: string,
  colorBright: string,
  speed: number,
  density: number,
  vertical = false
) {
  for (let i = 0; i < density; i++) {
    const seed = i * 73.17;
    if (vertical) {
      const x = Math.floor(((seed * 23.3) % (CW - 20)) + 10);
      const len = 28 + ((seed * 11) % 72);
      const spd = speed * (0.7 + ((seed * 3.7) % 10) * 0.08);
      const y = Math.floor((((seed * 41 + t * spd) % (CH + len)) + (CH + len)) % (CH + len)) - len;
      ctx.globalAlpha = i % 5 === 0 ? 0.85 : i % 2 === 0 ? 0.45 : 0.22;
      ctx.fillStyle = i % 5 === 0 ? '#FFFFFF' : i % 3 === 0 ? colorBright : colorMain;
      ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, len);
    } else {
      const y = Math.floor(((seed * 19.3) % (CH - 36)) + 18);
      const len = 36 + ((seed * 11) % 130);
      const thick = i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
      const spd = speed * (0.7 + ((seed * 3.7) % 10) * 0.08);
      const x = Math.floor((((seed * 41 - t * spd) % (CW + len)) + (CW + len)) % (CW + len)) - len;
      ctx.globalAlpha = i % 6 === 0 ? 0.85 : i % 2 === 0 ? 0.48 : 0.24;
      ctx.fillStyle = i % 6 === 0 ? '#FFFFFF' : i % 3 === 0 ? colorBright : colorMain;
      ctx.fillRect(x, y, len, thick);
    }
  }
  ctx.globalAlpha = 1;
}

function drawEnergyRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
  width = 2,
  rot = -0.18
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.ellipse(Math.round(cx), Math.round(cy), Math.max(1, rx), Math.max(1, ry), rot, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPixelLightning(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  seed: number,
  segments = 6,
  spread = 14,
  width = 2
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(Math.round(x1), Math.round(y1));
  for (let i = 1; i < segments; i++) {
    const f = i / segments;
    const jx = Math.sin(seed * 17.3 + i * 9.1) * spread;
    const jy = Math.cos(seed * 23.7 + i * 6.4) * spread * 0.65;
    ctx.lineTo(Math.round(lerp(x1, x2, f) + jx), Math.round(lerp(y1, y2, f) + jy));
  }
  ctx.lineTo(Math.round(x2), Math.round(y2));
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1, width * 0.45);
  ctx.stroke();
  ctx.restore();
}

function drawAuraPillar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  width: number,
  t: number,
  primary: string,
  secondary: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha * 0.85;
  for (let y = groundY; y > 16; y -= 5) {
    const ratio = (groundY - y) / groundY;
    const wobble = Math.sin(t * 24 + y * 0.19) * (6 + ratio * 9);
    const w = Math.max(8, width * (1 - ratio * 0.42) + Math.sin(t * 32 + y * 0.3) * 8);
    ctx.fillStyle = primary;
    ctx.fillRect(Math.round(cx - w / 2 + wobble * 0.4), y - 5, Math.round(w), 6);
  }
  ctx.globalAlpha = alpha * 0.9;
  for (let y = groundY; y > 26; y -= 6) {
    const ratio = (groundY - y) / groundY;
    const wobble = Math.cos(t * 28 + y * 0.23) * (4 + ratio * 6);
    const w = Math.max(6, width * 0.58 * (1 - ratio * 0.48));
    ctx.fillStyle = secondary;
    ctx.fillRect(Math.round(cx - w / 2 + wobble * 0.3), y - 6, Math.round(w), 7);
  }
  ctx.globalAlpha = alpha * 0.72;
  for (let y = groundY; y > 48; y -= 7) {
    const ratio = (groundY - y) / groundY;
    const w = Math.max(4, width * 0.26 * (1 - ratio * 0.55));
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(cx - w / 2), y - 7, Math.round(w), 8);
  }
  ctx.restore();
}

function drawGround(ctx: CanvasRenderingContext2D, lineColor: string, scroll: number, tint = '#0D0B10') {
  ctx.fillStyle = tint;
  ctx.fillRect(-10, GROUND_Y, CW + 20, CH - GROUND_Y + 20);
  ctx.fillStyle = lineColor;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(-10, GROUND_Y, CW + 20, 2);
  for (let i = 0; i < 16; i++) {
    const gx = (((i * 34 - scroll) % (CW + 34)) + (CW + 34)) % (CW + 34) - 16;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(Math.round(gx), GROUND_Y + 6 + (i % 3) * 6, 18, 2);
  }
  ctx.globalAlpha = 1;
}

function drawCrescentBlade(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  outer: string,
  mid: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI * 0.44, Math.PI * 0.44, false);
  ctx.arc(cx - radius * 0.34, cy, radius * 0.92, Math.PI * 0.44, -Math.PI * 0.44, true);
  ctx.closePath();
  ctx.fillStyle = outer;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + 2, cy, radius * 0.88, -Math.PI * 0.42, Math.PI * 0.42, false);
  ctx.arc(cx - radius * 0.24, cy, radius * 0.82, Math.PI * 0.42, -Math.PI * 0.42, true);
  ctx.closePath();
  ctx.fillStyle = mid;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + 4, cy, radius * 0.78, -Math.PI * 0.38, Math.PI * 0.38, false);
  ctx.arc(cx - radius * 0.14, cy, radius * 0.74, Math.PI * 0.38, -Math.PI * 0.38, true);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
}

function drawSinuousDragonWave(
  ctx: CanvasRenderingContext2D,
  headX: number,
  baseY: number,
  t: number,
  cOuter: string,
  cMid: string,
  cEye: string,
  length = 175
) {
  const segs = 22;
  for (let i = segs; i >= 0; i--) {
    const f = i / segs;
    const sx = headX - i * (length / segs);
    if (sx < -40 || sx > CW + 60) continue;
    const sy = baseY + Math.sin(t * 14 - i * 0.48) * (10 + f * 6);
    const sz = Math.round(lerp(28, 8, f));
    ctx.fillStyle = cOuter;
    ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), sz, sz);
    ctx.fillStyle = cMid;
    ctx.fillRect(Math.round(sx - sz * 0.34), Math.round(sy - sz * 0.34), Math.round(sz * 0.68), Math.round(sz * 0.68));
    if (i % 3 === 0) {
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.7;
      ctx.fillRect(Math.round(sx - 3), Math.round(sy - sz * 0.62), 6, 4);
      ctx.globalAlpha = 1;
    }
  }
  // Fierce pixel Dragon Head
  const hy = baseY + Math.sin(t * 14) * 10;
  ctx.fillStyle = cOuter;
  ctx.fillRect(Math.round(headX - 8), Math.round(hy - 18), 34, 24);
  ctx.fillStyle = cMid;
  ctx.fillRect(Math.round(headX - 4), Math.round(hy - 14), 26, 16);
  // Horns
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.round(headX - 10), Math.round(hy - 26), 12, 6);
  ctx.fillRect(Math.round(headX - 16), Math.round(hy - 30), 8, 5);
  // Open jaws
  ctx.fillStyle = cOuter;
  ctx.fillRect(Math.round(headX + 18), Math.round(hy + 2), 18, 9);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.round(headX + 22), Math.round(hy - 2), 4, 4);
  ctx.fillRect(Math.round(headX + 28), Math.round(hy - 2), 4, 4);
  // Blazing eye
  ctx.fillStyle = cEye;
  ctx.fillRect(Math.round(headX + 10), Math.round(hy - 10), 6, 5);
}

function drawDebrisBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  p: number,
  debris: { ang: number; spd: number; sz: number; col: string }[]
) {
  for (const d of debris) {
    const dist = d.spd * p;
    ctx.globalAlpha = Math.max(0, 1 - p * 1.05);
    ctx.fillStyle = d.col;
    ctx.fillRect(
      Math.round(cx + Math.cos(d.ang) * dist),
      Math.round(cy + Math.sin(d.ang) * dist * 0.78),
      d.sz,
      d.sz
    );
  }
  ctx.globalAlpha = 1;
}

const SKY_THEMES: Record<UltimateKind, [string, string, string]> = {
  exclusive: ['#120307', '#3F050F', '#140206'],
  kamehame: ['#031126', '#0A2E5C', '#020B18'],
  meteor: ['#140804', '#4A1806', '#110602'],
  flash_breath: ['#090802', '#2B2204', '#080702'],
  flame_breath: ['#180402', '#521104', '#160302'],
  thunder_breath: ['#050814', '#162447', '#04060E'],
  moon: ['#04071A', '#132454', '#030512'],
  sun: ['#1A0A02', '#662806', '#180902'],
  darkness: ['#07030F', '#200B38', '#05020A'],
  quirk: ['#03170E', '#0B3F26', '#02120B'],
  ice: ['#041521', '#0F3D57', '#03111A'],
  ryuki_vent: ['#1A0303', '#5E0C0C', '#140202'],
  inferno_palm: ['#1C0601', '#6B2103', '#140401'],
  white_dragon: ['#040B1F', '#163570', '#020714'],
  twin_rasengan: ['#031224', '#0C4A6E', '#020C18'],
  genjutsu: ['#1E0205', '#4D070E', '#120103'],
  acid_cloud: ['#12051F', '#3B0A59', '#0B0314'],
  shrine: ['#180204', '#4A080D', '#0D0102'],
  hollow_purple: ['#080316', '#2D0D5C', '#05020E'],
  cyclone: ['#041614', '#0D4F49', '#020E0D'],
  blade_storm: ['#04121A', '#0E3F54', '#020B10'],
  magma_punch: ['#1A0502', '#5E1506', '#120301'],
  chidori: ['#030C24', '#0E317D', '#020716'],
  susanoo: ['#0D041C', '#341166', '#080212'],
  ultimate_dragon: ['#030A1C', '#173A85', '#020612'],
  lightning_barrage: ['#0F0D02', '#3B3006', '#0A0801'],
  rai_summon: ['#0C0A04', '#2E2509', '#080602'],
  flash_bisect: ['#0B0A04', '#332C08', '#060502'],
  thunder_pillar: ['#040914', '#16284F', '#03060E'],
  volt_chariot: ['#110D02', '#423106', '#090701'],
  twin_palm_crush: ['#1A1208', '#523819', '#120C05'],
  earth_smash: ['#24170A', '#6E4720', '#1A1107'],
  golem_charge: ['#1C140A', '#573E1E', '#120D06'],
  boulder_rain: ['#1E160B', '#5E4422', '#140E06'],
  earth_spikes: ['#21180B', '#664823', '#160F06'],
  dragon_rider_slash: ['#04152B', '#0E3A6E', '#020B18'],
  tsunami: ['#021329', '#0C4A6E', '#020B1A'],
  great_wind_chop: ['#021A12', '#0A4D38', '#02120D'],
  hellfire_ash: ['#140202', '#5E1104', '#0E0201'],
  rock_orbit_barrage: ['#24170A', '#6E4720', '#160F06'],
  glacier_dragon_slash: ['#021226', '#0A4270', '#020C1A'],
  kirin: ['#0A1C2E', '#1D3E53', '#070E18'],
  portal_dragon: ['#070112', '#340A5C', '#0A0216'],
  planetary_devastation: ['#0B0212', '#33082C', '#120416'],
  final_flash_3d: ['#090701', '#422B04', '#120D02'],
  starburst_gate: ['#090314', '#2E0B38', '#1A071E'],
  getsuga_tensho: ['#070105', '#29040C', '#090205'],
  ishida_arrow: ['#020B1F', '#072A5E', '#020919'],
  shinji_bankai: ['#140212', '#3D0E26', '#1A0810'],
  ora_barrage: ['#09031C', '#2E1065', '#14052E'],
  subzero_fatality: ['#04060E', '#090D1C', '#04060E'],
  united_states_smash: ['#020B24', '#1E3A8A', '#0F172A'],
  unlimited_void_3d: ['#02010A', '#070316', '#02010A'],
  thunder_god_flash: ['#070914', '#1E293B', '#0F172A'],
  excalibur_caliburn: ['#040B1A', '#1E3A5F', '#091224'],
  matrix_bullet_time: ['#010A05', '#021208', '#010A05'],
  five_dragon_wing_slash: ['#03081C', '#152A63', '#221445'],
  cero_espada: ['#020408', '#041C16', '#0D2F27'],
  kage_bunshin_barrage: ['#1E1B4B', '#7C2D12', '#F59E0B'],
  byakugan_twister: ['#020B18', '#0C2D48', '#164E63'],
  compass_demon_fist: ['#16020A', '#4C0519', '#1E1B4B'],
  spirit_bomb_galaxy: ['#020617', '#0C2D57', '#091B3A'],
  king_crimson_erase: ['#120312', '#4D071A', '#09020F'],
  gum_gum_bajrang: ['#09090B', '#2E1065', '#4C1D95'],
  orbital_icbm_swarm: ['#020617', '#1E293B', '#9A3412'],
  shadow_monarch_arise: ['#03010A', '#1E1B4B', '#3B0764'],
  atomic_purple_flare: ['#020412', '#1E1B4B', '#31105E'],
  celestial_meteor_sword: ['#04031A', '#1E1B4B', '#3730A3'],
  chain_judgement_gate: ['#241403', '#78350F', '#B45309'],
  sonic_boom_overdrive: ['#0C1445', '#1D4ED8', '#F59E0B'],
  crimson_flare_eclipse: ['#0D0104', '#450A0A', '#7F1D1D'],
  pdragon_solar_wyvern: ['#1F0702', '#7C2D12', '#F97316'],
  pdragon_abyss_leviathan: ['#020B1C', '#0C4A6E', '#0284C7'],
  pdragon_storm_sovereign: ['#06041A', '#1E1B4B', '#4F46E5'],
  pdragon_emerald_tempest: ['#021810', '#064E3B', '#10B981'],
  pdragon_titan_behemoth: ['#140905', '#451A03', '#EA580C'],
  pdragon_glacier_seraph: ['#041529', '#0369A1', '#38BDF8'],
  pdragon_void_specter: ['#03010A', '#2E1065', '#09090B'],
  pdragon_mecha_nova: ['#020817', '#0F172A', '#06B6D4'],
  pdragon_sakura_ryujin: ['#1E0515', '#831843', '#F472B6'],
  pdragon_chromatic_omega: ['#090424', '#312E81', '#F59E0B'],
  zolda_artillery_3d: ['#02120B', '#064E3B', '#16A34A'],
  solar_ring_slash: ['#1A0702', '#7C2D12', '#EA580C'],
  azure_icicle_13: ['#021024', '#075985', '#38BDF8'],
  phantom_trio_blink: ['#05020F', '#1E1B4B', '#4C1D95'],
  obsidian_bull_dragon: ['#04020B', '#2E1065', '#9333EA'],
  blackhole_singularity: ['#05010E', '#1E0836', '#090218'],
  chrono_timestop: ['#0F172A', '#334155', '#1E293B'],
  supernova_flare: ['#1A0401', '#7C2D12', '#B45309'],
  leviathan_maelstrom: ['#020B1C', '#075985', '#0E7490'],
  asura_hundred_arms: ['#1A0202', '#7F1D1D', '#DC2626'],
  tectonic_cataclysm: ['#1E1106', '#573612', '#92400E'],
  mirror_dimension_shatter: ['#021520', '#0E7490', '#155E75'],
  cyber_orbital_barrage: ['#020617', '#0F172A', '#1E3A8A'],
  valkyrie_tempest_dive: ['#0F172A', '#1E3A8A', '#0284C7'],
  bloodmoon_crimson_rain: ['#0D0103', '#450A0A', '#7F1D1D'],
  prism_refraction_burst: ['#09021C', '#31105E', '#831843'],
  thunder_qilin_descent: ['#060814', '#1E293B', '#422006'],
  sakura_blossom_storm: ['#1F0415', '#831843', '#BE185D'],
  void_chains_execution: ['#06010D', '#2E1065', '#4C1D95'],
  phoenix_rebirth_dive: ['#1C0302', '#7F1D1D', '#EA580C'],
  shuriken_hurricane: ['#021A12', '#064E3B', '#047857'],
  absolute_zero_coffin: ['#021024', '#0C4A6E', '#0284C7'],
  mach_golden_afterimage: ['#09090B', '#422006', '#713F12'],
  necro_soul_harvest: ['#050214', '#1E1B4B', '#312E81'],
  cosmic_big_bang: ['#02010A', '#1E1B4B', '#4C1D95'],
  tsukuyomi_crimson_eye: ['#09090B', '#27272A', '#7F1D1D'],
  amaterasu_black_flames: ['#000000', '#18181B', '#450A0A'],
  noir_ink_eclipse: ['#09090B', '#18181B', '#3F3F46'],
  mirror_genjutsu_labyrinth: ['#09090B', '#27272A', '#52525B'],
  shadow_puppet_dominion: ['#000000', '#09090B', '#27272A'],
  kaleido_mangekyo_vortex: ['#09090B', '#450A0A', '#991B1B'],
  silent_crow_dispersion: ['#09090B', '#18181B', '#27272A'],
  abyss_monochrome_void: ['#000000', '#09090B', '#18181B'],
  nightmare_clock_illusion: ['#09090B', '#18181B', '#450A0A'],
  eclipse_zero_fang: ['#000000', '#18181B', '#3F3F46'],
  zolda_giga_cannon_mk2: ['#021C13', '#064E3B', '#059669'],
  dimension_rift_collapse: ['#09021C', '#3B0764', '#0C4A6E'],
  gaia_world_tree_wrath: ['#052E16', '#14532D', '#15803D'],
  colossal_titan_palm: ['#1C1917', '#78350F', '#B45309'],
  colossal_meteor_stomp: ['#0F172A', '#431407', '#7C2D12'],
  dragon3d_crimson_bahamut: ['#1A0204', '#450A0A', '#991B1B'],
  dragon3d_frost_sovereign: ['#020B1C', '#0C4A6E', '#0284C7'],
  orbital_mecha_drop: ['#020617', '#1E293B', '#334155'],
  volcanic_gaia_eruption: ['#1C0302', '#431407', '#7C2D12'],
  astral_portal_armada: ['#020617', '#1E3A8A', '#312E81'],
  hands_of_nightmare: ['#0A0118', '#2E1065', '#4C1D95'],
  chain_of_prison_realm: ['#090414', '#1E1B4B', '#581C87'],
  water_refresh_jutsu: ['#082F49', '#0284C7', '#38BDF8'],
};

export interface FinalVentCutsceneProps {
  skin: RiderSkin;
  weapon: RiderWeapon;
  shield: RiderShield | null;
  pet: RiderPet | null;
  aura: RiderAura;
  skill: RiderSkill;
  enemy: MonsterSpecies;
  eyeSwordMode: 0 | 1 | 2;
  characterStyle?: 'pixel' | 'wayang';
  muted?: boolean;
  onComplete: () => void;
}

export const FinalVentCutscene: React.FC<FinalVentCutsceneProps> = ({
  skin,
  weapon,
  shield,
  pet,
  aura,
  skill,
  enemy,
  eyeSwordMode,
  characterStyle = 'wayang',
  muted = false,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setOverdriveCharacterStyle(characterStyle);
    const kind: UltimateKind = skill.ultimateKind || 'exclusive';
    const isPortalDragon = kind === 'portal_dragon';
    const isPortalDragon10 = isPortalDragon10Kind(kind);
    const isZolda3d = kind === 'zolda_artillery_3d';
    const isCin3d = isCinematic3dKind(kind);
    const isAnimeMovie = isAnimeMovieKind(kind);
    const isSky15 = isSkyOverdriveKind(kind);
    const isCustom3 = isCustomOverdrive3Kind(kind);
    const isCustom20 = isCustomOverdrive20Kind(kind);
    const isCustomDark20 = isCustomOverdriveDark20Kind(kind);
    const isObsidianBull = kind === 'obsidian_bull_dragon';
    const isHdCanvas = isPortalDragon || isPortalDragon10 || isZolda3d || isCin3d || isAnimeMovie || isSky15 || isCustom3 || isCustom20 || isCustomDark20 || isObsidianBull;
    const durationMs = isPortalDragon
      ? PORTAL_DRAGON_DURATION_MS
      : isPortalDragon10
      ? PORTAL_DRAGON_10_DURATION_MS
      : isZolda3d
      ? ZOLDA_ROBOT_3D_DURATION_MS
      : isCin3d
      ? CINEMATIC_3D_DURATION_MS
      : isAnimeMovie
      ? ANIME_MOVIE_DURATION_MS
      : isSky15
      ? SKY_OVERDRIVE_DURATION_MS
      : isCustom3
      ? CUSTOM_OVERDRIVE_3_DURATION_MS
      : isCustom20
      ? CUSTOM_OVERDRIVE_20_DURATION_MS
      : isCustomDark20
      ? CUSTOM_OVERDRIVE_DARK_20_DURATION_MS
      : isObsidianBull
      ? OBSIDIAN_BULL_DRAGON_DURATION_MS
      : CUTSCENE_DURATION_MS;
    canvas.width = isHdCanvas ? HD_CW : CW;
    canvas.height = isHdCanvas ? HD_CH : CH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stopAudio = playOverdriveAudio(kind, muted);
    const [skyTop, skyMid, skyBot] = SKY_THEMES[kind] || SKY_THEMES.exclusive;
    const cMain = skill.color || aura.primaryColor;
    const cSec = skill.secondaryColor || aura.secondaryColor;
    const cBright = skill.accent || '#FFFFFF';

    const debris = Array.from({ length: 44 }, (_, i) => ({
      ang: (Math.PI * 2 * i) / 44 + (i % 3) * 0.14,
      spd: 70 + ((i * 37) % 165),
      sz: i % 4 === 0 ? 4 : i % 2 === 0 ? 3 : 2,
      col: i % 5 === 0 ? '#FFFFFF' : i % 2 === 0 ? cBright : cSec,
    }));

    const meteors = Array.from({ length: 7 }, (_, i) => ({
      startX: -20 + i * 38,
      targetX: 215 + ((i * 29) % 120),
      targetY: GROUND_Y - 10 - ((i * 13) % 24),
      delay: i * 0.24,
      size: i === 6 ? 26 : 11 + (i % 3) * 4,
    }));

    const flashCuts = [
      { x1: 68, y1: 146, x2: 332, y2: 72 },
      { x1: 326, y1: 68, x2: 185, y2: 158 },
      { x1: 180, y1: 156, x2: 342, y2: 112 },
      { x1: 342, y1: 114, x2: 204, y2: 64 },
      { x1: 206, y1: 66, x2: 326, y2: 150 },
      { x1: 318, y1: 152, x2: 274, y2: 96 },
    ];

    let lastNow = performance.now();
    let simTimeMs = 0;
    let rafId = 0;
    const slowWindowStartMs = Math.max(durationMs * 0.8, durationMs - 850);

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      onCompleteRef.current();
    };

    const render = (now: number) => {
      const dtMs = Math.min(50, Math.max(0, now - lastNow));
      lastNow = now;
      // Smooth final-blow Overdrive slow-mo ("gerakan terakhir overdrive slowmo")!
      let timeScale = 1.0;
      if (simTimeMs >= slowWindowStartMs && simTimeMs < durationMs - 90) {
        const sp = Math.max(
          0,
          Math.min(1, (simTimeMs - slowWindowStartMs) / Math.max(1, durationMs - slowWindowStartMs))
        );
        timeScale = sp < 0.8 ? 0.34 : lerp(0.34, 0.72, (sp - 0.8) / 0.2);
      }
      simTimeMs += dtMs * timeScale;
      const t = simTimeMs / 1000;
      if (simTimeMs >= durationMs) {
        finish();
        return;
      }

      if (isPortalDragon) {
        renderPortalDragonOverdrive({
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        rafId = requestAnimationFrame(render);
        return;
      }

      if (isCin3d) {
        renderCinematic3dOverdrive({
          kind,
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        rafId = requestAnimationFrame(render);
        return;
      }

      if (isAnimeMovie) {
        renderAnimeMovieOverdrive({
          kind,
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        rafId = requestAnimationFrame(render);
        return;
      }

      if (isSky15) {
        renderSkyOverdrive15({
          kind,
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        rafId = requestAnimationFrame(render);
        return;
      }

      if (isPortalDragon10) {
        renderPortalDragon10({
          kind,
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        rafId = requestAnimationFrame(render);
        return;
      }

      if (isZolda3d) {
        renderZoldaRobot3d({
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        rafId = requestAnimationFrame(render);
        return;
      }

      if (isCustom3) {
        renderCustomOverdrive3({
          kind,
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        rafId = requestAnimationFrame(render);
        return;
      }

      if (isObsidianBull) {
        renderObsidianBullDragon3d({
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        rafId = requestAnimationFrame(render);
        return;
      }

      // Shared iconic opening zoom-in character + move name cut-in for custom overdrives (blackhole_singularity .. astral_portal_armada)
      const drawHdCharacterIntro = () => {
        if (t >= 1.18) return;
        const p = Math.min(1, t / 1.0);
        const fadeOut = t > 0.96 ? Math.max(0, 1 - (t - 0.96) / 0.22) : 1;
        ctx.save();
        ctx.globalAlpha = fadeOut;

        // Deep dramatic themed gradient backdrop
        const introBg = ctx.createLinearGradient(0, 0, 0, HD_CH);
        introBg.addColorStop(0, skyTop);
        introBg.addColorStop(0.55, skyMid);
        introBg.addColorStop(1, skyBot);
        ctx.fillStyle = introBg;
        ctx.fillRect(0, 0, HD_CW, HD_CH);

        // Diagonal anime speedlines
        ctx.save();
        ctx.globalAlpha = fadeOut * 0.45;
        for (let i = 0; i < 28; i++) {
          const ly = ((i * 23 + t * 180) % (HD_CH + 60)) - 30;
          const lw = 110 + ((i * 53) % 190);
          const lx = ((i * 97 + t * (920 + (i % 4) * 180)) % (HD_CW + lw)) - lw;
          ctx.fillStyle = i % 3 === 0 ? cBright : cSec;
          ctx.fillRect(Math.round(lx), Math.round(ly), lw, i % 5 === 0 ? 3 : 2);
        }
        ctx.restore();

        // Giant watermark kanji behind zoomed-in Rider
        ctx.save();
        ctx.globalAlpha = fadeOut * (0.2 + Math.sin(p * Math.PI) * 0.14);
        ctx.fillStyle = cBright;
        ctx.font = 'bold 210px "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(skill.kanji.slice(0, 1), HD_CW * 0.69, HD_CH * 0.48);
        ctx.restore();

        // Expanding aura rings around Rider bust
        const cx = HD_CW * 0.42;
        const cy = HD_CH * 0.52;
        for (let r = 0; r < 3; r++) {
          const wave = (t * 1.85 + r * 0.33) % 1;
          ctx.save();
          ctx.globalAlpha = fadeOut * (1 - wave) * 0.85;
          ctx.strokeStyle = r % 2 === 0 ? cSec : cBright;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 56 + wave * 170, 30 + wave * 92, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Dramatic zoomed-in Rider portrait sprite
        const camScale = lerp(3.35, 4.25, easeOutCubic(p));
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(Math.round(cx), Math.round(cy + 58));
        ctx.scale(camScale, camScale);
        drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.55, { aura, shield, eyeSwordMode });
        ctx.restore();

        // Glowing Belt ignition core + additive burst
        const beltGlow = ctx.createRadialGradient(cx, cy + 28, 4, cx, cy + 28, 72);
        beltGlow.addColorStop(0, 'rgba(255,255,255,0.94)');
        beltGlow.addColorStop(0.45, cSec);
        beltGlow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = beltGlow;
        ctx.fillRect(cx - 76, cy - 48, 152, 152);
        ctx.restore();

        // Crisp electric arcs radiating from Belt core
        const bolts: [number, number][] = [
          [cx - 135, cy - 34],
          [cx + 148, cy - 22],
        ];
        ctx.save();
        ctx.strokeStyle = cBright;
        ctx.lineWidth = 3;
        for (let b = 0; b < bolts.length; b++) {
          const [tx, ty] = bolts[b];
          ctx.beginPath();
          ctx.moveTo(cx, cy + 28);
          for (let s = 1; s < 6; s++) {
            const frac = s / 6;
            const jx = Math.sin(t * 95 + s * 7.3 + b * 4) * 18;
            const jy = Math.cos(t * 88 + s * 5.1 + b * 3) * 16;
            ctx.lineTo(lerp(cx, tx, frac) + jx, lerp(cy + 28, ty, frac) + jy);
          }
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
        ctx.restore();

        // Sliding Move Name & Kanji Introduction Banner
        const barX = Math.round(lerp(-420, 32, easeOutCubic(Math.min(1, p * 2.5))));
        const barY = HD_CH - 102;
        ctx.fillStyle = 'rgba(0,0,0,0.88)';
        ctx.fillRect(barX, barY, 440, 62);
        ctx.fillStyle = cSec;
        ctx.fillRect(barX, barY, 10, 62);
        ctx.fillRect(barX, barY + 60, 440, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 17px "Silkscreen", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('OVERDRIVE', barX + 22, barY + 26);
        ctx.fillStyle = cBright;
        ctx.font = 'bold 20px "Noto Sans JP", sans-serif';
        ctx.fillText(`${skill.kanji}  ${skill.name.toUpperCase()}`, barX + 22, barY + 50);

        // Opening white flash & reveal transition flash into full scene
        if (t < 0.14) {
          ctx.fillStyle = `rgba(255,255,255,${(1 - t / 0.14) * 0.85})`;
          ctx.fillRect(0, 0, HD_CW, HD_CH);
        } else if (t > 0.94 && t < 1.18) {
          const ft = 1 - Math.abs((t - 1.04) / 0.14);
          ctx.fillStyle = `rgba(255,255,255,${Math.max(0, ft) * 0.72})`;
          ctx.fillRect(0, 0, HD_CW, HD_CH);
        }

        ctx.restore();
      };

      if (isCustom20) {
        renderCustomOverdrive20({
          kind,
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        drawHdCharacterIntro();
        rafId = requestAnimationFrame(render);
        return;
      }

      if (isCustomDark20) {
        renderCustomOverdriveDark20({
          kind,
          ctx,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
        });
        drawHdCharacterIntro();
        rafId = requestAnimationFrame(render);
        return;
      }

      ctx.imageSmoothingEnabled = false;

      // Dynamic shake based on active Overdrive climax window
      let shakeX = 0;
      let shakeY = 0;
      const shakePower =
        t >= 0.05 && t < 0.28
          ? (1 - (t - 0.05) / 0.23) * 3
          : kind === 'kamehame' && t >= 2.0 && t < 3.65
          ? 4.5 + Math.sin(t * 90) * 1.5
          : kind === 'meteor' && t >= 1.5 && t < 3.6
          ? 4
          : t >= 3.05 && t < 3.68
          ? (1 - (t - 3.05) / 0.63) * 7.5
          : 0;
      if (shakePower > 0) {
        shakeX = Math.round(Math.sin(t * 92) * shakePower);
        shakeY = Math.round(Math.cos(t * 118) * shakePower * 0.72);
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Themed sky backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, CH);
      bg.addColorStop(0, skyTop);
      bg.addColorStop(0.55, skyMid);
      bg.addColorStop(1, skyBot);
      ctx.fillStyle = bg;
      ctx.fillRect(-12, -12, CW + 24, CH + 24);

      // -------------------------------------------------------------------
      // ACT 1 (0.00s – 1.00s): SHARED THEMED "FINAL VENT" BELT IGNITION
      // -------------------------------------------------------------------
      if (t < 1.0) {
        const p = t / 1.0;
        drawSpeedStreaks(ctx, t, cMain, cBright, 260 + p * 220, 22);

        ctx.save();
        ctx.globalAlpha = 0.16 + Math.sin(p * Math.PI) * 0.12;
        ctx.fillStyle = cBright;
        ctx.font = 'bold 124px "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(skill.kanji.slice(0, 1), CW * 0.68, CH * 0.48);
        ctx.restore();

        const cx = CW * 0.44;
        const cy = CH * 0.52;
        for (let r = 0; r < 3; r++) {
          const wave = (t * 1.7 + r * 0.33) % 1;
          drawEnergyRing(ctx, cx, cy, 32 + wave * 96, 17 + wave * 52, r % 2 === 0 ? cSec : cBright, (1 - wave) * 0.85, 3);
        }

        const camScale = lerp(2.05, 2.52, easeOutCubic(p));
        ctx.save();
        ctx.translate(Math.round(cx), Math.round(cy + 30));
        ctx.scale(camScale, camScale);
        drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.55, { aura, shield, eyeSwordMode });
        ctx.restore();

        // Glowing Belt ignition core
        const beltGlow = ctx.createRadialGradient(cx, cy + 16, 2, cx, cy + 16, 36);
        beltGlow.addColorStop(0, 'rgba(255,255,255,0.92)');
        beltGlow.addColorStop(0.45, cSec);
        beltGlow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = beltGlow;
        ctx.fillRect(cx - 38, cy - 22, 76, 76);
        ctx.restore();

        drawPixelLightning(ctx, cx, cy + 16, cx - 72, cy - 18, cBright, Math.floor(t * 14), 6, 12);
        drawPixelLightning(ctx, cx, cy + 16, cx + 76, cy - 12, cSec, Math.floor(t * 14) + 5, 6, 12);

        const barX = Math.round(lerp(-200, 18, easeOutCubic(Math.min(1, p * 2.6))));
        ctx.fillStyle = 'rgba(0,0,0,0.84)';
        ctx.fillRect(barX, CH - 62, 240, 34);
        ctx.fillStyle = cSec;
        ctx.fillRect(barX, CH - 62, 6, 34);
        ctx.fillRect(barX, CH - 28, 240, 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px "Silkscreen", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('OVERDRIVE', barX + 12, CH - 47);
        ctx.fillStyle = cBright;
        ctx.font = 'bold 10px "Noto Sans JP", sans-serif';
        ctx.fillText(`${skill.kanji} ${skill.name.toUpperCase()}`, barX + 12, CH - 34);

        if (t < 0.12) {
          ctx.fillStyle = `rgba(255,255,255,${(1 - t / 0.12) * 0.8})`;
          ctx.fillRect(0, 0, CW, CH);
        }
      }

      // -------------------------------------------------------------------
      // ACT 2–4 (1.00s – 4.00s): UNIQUE CHOREOGRAPHY PER OVERDRIVE!
      // -------------------------------------------------------------------
      else {
        const u = (t - 1.0) / 3.0; // normalized 0..1 across Acts 2–4

        // Check the 14 new anime & tokusatsu Overdrive cutscenes first!
        const handledExtra = renderExtraOverdriveScene({
          ctx,
          kind,
          u,
          t,
          skin,
          weapon,
          shield,
          pet,
          aura,
          skill,
          enemy,
          eyeSwordMode,
          debris,
        });

        // =================================================================
        // 1. KAME ENERGY WAVE (Dragon Ball Ranged Giant Beam!)
        // =================================================================
        if (handledExtra) {
          // rendered cleanly by overdriveScenesExtra.ts
        } else if (kind === 'kamehame') {
          const heroX = 68;
          const enemyX = 304;
          drawSpeedStreaks(ctx, t, '#0284C7', '#7DD3FC', u < 0.34 ? 140 : 880, u < 0.34 ? 14 : 36);
          drawGround(ctx, '#38BDF8', u > 0.34 ? (u - 0.34) * 900 : 20, '#040C18');

          // Charge Phase (u: 0..0.34) — Rigged Rider cups growing cyan Ki ball tightly between hands (weapon/shield hidden)!
          if (u < 0.34) {
            const cp = u / 0.34;
            drawAuraPillar(ctx, heroX, GROUND_Y, 52, t, '#0284C7', '#7DD3FC', 0.85);
            if (pet) drawPetSprite(ctx, heroX - 36, GROUND_Y - 12, pet, t * 1.3, 0.9);
            const rig = drawRiggedRider(ctx, heroX, GROUND_Y - 22, skin, {
              hipY: 2 + Math.sin(t * 14) * 0.8,
              bodyLean: -0.08 + cp * 0.14,
              headTilt: 0.08,
              backShoulder: -0.45 - cp * 0.18,
              backElbow: 1.05,
              frontShoulder: 0.25 - cp * 0.45,
              frontElbow: 0.85,
              backHip: -0.28,
              backKnee: -0.32,
              frontHip: 0.32,
              frontKnee: -0.25,
              t,
              scarfIntensity: 1.3,
              auraColor: '#38BDF8',
              hideEquipment: true,
              handGlow: '#7DD3FC',
            });
            drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t * 0.5, {
              scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            });

            // Growing Ki Orb pulled straight into midpoint of Rider's cupped hands!
            const orbX = (rig.leftHand.x + rig.rightHand.x) * 0.5;
            const orbY = (rig.leftHand.y + rig.rightHand.y) * 0.5;
            const orbR = 4 + cp * 18 + Math.sin(t * 45) * 2;
            for (let s = 0; s < 10; s++) {
              const ang = t * 5 + (Math.PI * 2 * s) / 10;
              const d = lerp(52, 8, (t * 2.8 + s * 0.1) % 1);
              ctx.fillStyle = s % 2 === 0 ? '#FFFFFF' : '#38BDF8';
              ctx.fillRect(Math.round(orbX + Math.cos(ang) * d), Math.round(orbY + Math.sin(ang) * d), 3, 2);
            }
            const g = ctx.createRadialGradient(orbX, orbY, 1, orbX, orbY, orbR * 1.9);
            g.addColorStop(0, '#FFFFFF');
            g.addColorStop(0.4, '#38BDF8');
            g.addColorStop(1, 'rgba(2,132,199,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(orbX, orbY, orbR * 1.9, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 12px "Silkscreen", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(cp < 0.5 ? 'KA... ME...' : 'HA... ME...', CW / 2, 42);
          }
          // Fire & Beam Engulf Phase (u: 0.34..1.0) — Rider thrusts BOTH hands forward (weapon/shield hidden)!
          else {
            const fp = (u - 0.34) / 0.66;
            const beamThick = fp < 0.78 ? 38 + Math.sin(t * 50) * 6 : lerp(42, 4, (fp - 0.78) / 0.22);

            drawAuraPillar(ctx, heroX, GROUND_Y, 44, t, '#0284C7', '#7DD3FC', 0.65);
            if (pet) drawPetSprite(ctx, heroX - 36, GROUND_Y - 12, pet, t * 1.6, 0.9);
            const rig = drawRiggedRider(ctx, heroX, GROUND_Y - 22, skin, {
              hipY: 1 + Math.sin(t * 38) * 0.6,
              bodyLean: 0.28,
              headTilt: -0.1,
              backShoulder: 1.48,
              backElbow: 0.08,
              frontShoulder: 1.56,
              frontElbow: 0.04,
              backHip: -0.42,
              backKnee: -0.22,
              frontHip: 0.44,
              frontKnee: -0.28,
              t,
              scarfIntensity: 1.9,
              auraColor: '#38BDF8',
              hideEquipment: true,
              handGlow: '#FFFFFF',
            });
            const beamStartX = (rig.leftHand.x + rig.rightHand.x) * 0.5;
            const beamY = (rig.leftHand.y + rig.rightHand.y) * 0.5;
            const beamLen = fp < 0.18 ? lerp(20, CW - beamStartX + 40, easeOutCubic(fp / 0.18)) : CW - beamStartX + 40;

            // Enemy engulfed by the beam!
            drawMonsterSprite(ctx, enemyX + (fp > 0.18 ? 10 + fp * 14 : 0), GROUND_Y - 30, enemy, t, {
              scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
              hurt: fp > 0.14,
              silhouette: fp > 0.15 && fp < 0.26,
            });

            // Giant Kamehameha Beam Wave rooted right at the Rider's palms!
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = '#0284C7';
            ctx.fillRect(beamStartX, Math.round(beamY - beamThick * 0.75), beamLen, Math.round(beamThick * 1.5));
            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(beamStartX, Math.round(beamY - beamThick * 0.5), beamLen, Math.round(beamThick));
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(beamStartX, Math.round(beamY - beamThick * 0.24), beamLen, Math.round(beamThick * 0.48));
            ctx.restore();

            // Traveling wave rings down the beam!
            for (let r = 0; r < 4; r++) {
              const rx = beamStartX + (((t * 420 + r * 85) % 300));
              drawEnergyRing(ctx, rx, beamY, 8, beamThick * 0.85, '#FFFFFF', 0.8, 2, 0);
            }

            // Huge dome blast on the right side!
            if (fp > 0.16) {
              const bp = (fp - 0.16) / 0.84;
              const dr = 20 + bp * 115;
              const dome = ctx.createRadialGradient(enemyX, beamY, 4, enemyX, beamY, dr);
              dome.addColorStop(0, `rgba(255,255,255,${Math.max(0, 1 - bp * 0.6)})`);
              dome.addColorStop(0.45, `rgba(56,189,248,${Math.max(0, 0.9 - bp * 0.65)})`);
              dome.addColorStop(1, 'rgba(2,132,199,0)');
              ctx.fillStyle = dome;
              ctx.beginPath();
              ctx.arc(enemyX, beamY, dr, 0, Math.PI * 2);
              ctx.fill();
              drawDebrisBurst(ctx, enemyX, beamY, bp, debris);
            }

            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 16px "Silkscreen", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('HAAAAAA!!', CW / 2, 42);
          }
        }

        // =================================================================
        // 2. METEOR FALL (Cosmic Rain Bombardment!)
        // =================================================================
        else if (kind === 'meteor') {
          drawSpeedStreaks(ctx, t, '#9A3412', '#F59E0B', 300, 18, true);
          drawGround(ctx, '#F97316', 0, '#140905');

          // Glowing fiery sky rift opening!
          const riftG = ctx.createRadialGradient(80, 14, 10, 80, 14, 180);
          riftG.addColorStop(0, 'rgba(254,240,138,0.85)');
          riftG.addColorStop(0.4, 'rgba(234,88,12,0.45)');
          riftG.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = riftG;
          ctx.fillRect(0, 0, CW, 140);

          const heroX = 64;
          const enemyX = 286;
          drawAuraPillar(ctx, heroX, GROUND_Y, 36, t, '#EA580C', '#FACC15', 0.6);
          if (pet) drawPetSprite(ctx, heroX - 30, GROUND_Y - 12, pet, t, 0.9);
          drawRiderSprite(ctx, heroX, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });

          const anyHit = u > 0.25;
          drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t, {
            scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            hurt: anyHit,
            silhouette: u > 0.72 && u < 0.8,
          });

          // 7 Flaming Meteors slamming diagonally onto enemy zone!
          for (const m of meteors) {
            const mp = (u * 2.75 - m.delay) / 0.65;
            if (mp < 0) continue;
            if (mp <= 1) {
              const mx = lerp(m.startX, m.targetX, easeInQuad(mp));
              const my = lerp(-34, m.targetY, easeInQuad(mp));
              // Blazing fire tail
              ctx.save();
              ctx.strokeStyle = '#F97316';
              ctx.lineWidth = m.size * 0.95;
              ctx.globalAlpha = 0.65;
              ctx.beginPath();
              ctx.moveTo(mx, my);
              ctx.lineTo(mx - 62, my - 58);
              ctx.stroke();
              ctx.strokeStyle = '#FEF08A';
              ctx.lineWidth = m.size * 0.45;
              ctx.stroke();
              ctx.restore();
              // Pixel meteor boulder
              ctx.fillStyle = '#451A03';
              ctx.fillRect(Math.round(mx - m.size / 2), Math.round(my - m.size / 2), m.size, m.size);
              ctx.fillStyle = '#EA580C';
              ctx.fillRect(Math.round(mx - m.size / 2 + 2), Math.round(my - m.size / 2 + 2), m.size - 4, m.size - 4);
              ctx.fillStyle = '#FEF08A';
              ctx.fillRect(Math.round(mx - m.size * 0.2), Math.round(my - m.size * 0.2), Math.round(m.size * 0.5), Math.round(m.size * 0.5));
            } else if (mp < 1.9) {
              const ep = (mp - 1) / 0.9;
              drawEnergyRing(ctx, m.targetX, m.targetY, 12 + ep * (m.size * 3.8), 6 + ep * (m.size * 1.6), ep < 0.35 ? '#FFFFFF' : '#F97316', 1 - ep, 3, 0);
              if (m.size > 20) drawDebrisBurst(ctx, m.targetX, m.targetY - 12, ep, debris);
            }
          }

          ctx.fillStyle = '#FEF08A';
          ctx.font = 'bold 13px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('METEOR FALL!!', CW / 2, 38);
        }

        // =================================================================
        // 3. FLASH BREATHING (Kimetsu no Yaiba Godspeed Zigzag X-Cuts!)
        // =================================================================
        else if (kind === 'flash_breath') {
          drawGround(ctx, '#EAB308', 0, '#0A0902');
          const enemyX = 258;
          if (u >= 0.72) {
            const ep = (u - 0.72) / 0.28;
            drawChoppedMonster(
              ctx,
              enemyX,
              GROUND_Y - 30,
              enemy,
              t * 0.3,
              {
                scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
                hurt: true,
                silhouette: ep < 0.26,
              },
              4,
              ep,
              '#FEF08A'
            );
          } else {
            drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t * 0.3, {
              scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
              hurt: false,
            });
          }

          // Phase A: Crouch + Golden Eye Glint (0..0.28)
          if (u < 0.28) {
            const p = u / 0.28;
            drawRiderSprite(ctx, 72, GROUND_Y - 39, skin, weapon, t * 0.2, { aura, shield, eyeSwordMode });
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(0, 108, Math.round(CW * easeOutCubic(p)), 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 11px "Silkscreen", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('FLASH BREATHING... FORM I', CW / 2, 42);
          }
          // Phase B: 6 Lightning-Fast Zigzag Dashes across enemy! (0.28..0.72)
          else if (u < 0.72) {
            const count = Math.min(6, Math.floor(((u - 0.28) / 0.44) * 6) + 1);
            for (let i = 0; i < count; i++) {
              const cut = flashCuts[i];
              ctx.save();
              ctx.strokeStyle = i === count - 1 ? '#FFFFFF' : '#FACC15';
              ctx.lineWidth = i === count - 1 ? 5 : 3;
              ctx.beginPath();
              ctx.moveTo(cut.x1, cut.y1);
              ctx.lineTo(cut.x2, cut.y2);
              ctx.stroke();
              ctx.restore();
            }
            const last = flashCuts[count - 1];
            drawRiderSprite(ctx, last.x2, last.y2 - 22, skin, weapon, t * 2, { aura, shield, eyeSwordMode, lunge: 0.7 });
          }
          // Phase C: Dramatic Sheathe Pause → ALL Cuts Detonate & Enemy Gets Chopped!
          else {
            const ep = (u - 0.72) / 0.28;
            drawRiderSprite(ctx, 336, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
            for (const cut of flashCuts) {
              ctx.save();
              ctx.globalAlpha = 1 - ep * 0.85;
              ctx.strokeStyle = ep < 0.22 ? '#FFFFFF' : '#FACC15';
              ctx.lineWidth = ep < 0.22 ? 8 : lerp(6, 1, ep);
              ctx.beginPath();
              ctx.moveTo(cut.x1, cut.y1);
              ctx.lineTo(cut.x2, cut.y2);
              ctx.stroke();
              ctx.restore();
            }
            drawEnergyRing(ctx, enemyX, GROUND_Y - 28, 18 + ep * 140, 14 + ep * 100, '#FEF08A', 1 - ep, 4);
            drawDebrisBurst(ctx, enemyX, GROUND_Y - 28, ep, debris);
            ctx.fillStyle = '#FEF08A';
            ctx.font = 'bold 14px "Silkscreen", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('GODSPEED!!', CW / 2, 42);
          }
        }

        // =================================================================
        // 4. FLAME BREATHING (Kimetsu no Yaiba Flame Dragon!)
        // =================================================================
        else if (kind === 'flame_breath') {
          drawSpeedStreaks(ctx, t, '#DC2626', '#FACC15', 520, 26);
          drawGround(ctx, '#F97316', u * 480, '#140502');
          const enemyX = 294;
          const headX = lerp(80, 390, easeInOutQuad(Math.min(1, u * 1.18)));

          drawAuraPillar(ctx, 74, GROUND_Y, 50, t, '#DC2626', '#FDE047', 0.82);
          drawRiderSprite(ctx, 74, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode, lunge: u > 0.15 ? 0.35 : 0 });
          drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t, {
            scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            hurt: headX > enemyX - 24,
            silhouette: headX > enemyX - 18 && headX < enemyX + 18,
          });
          drawSinuousDragonWave(ctx, headX, GROUND_Y - 30, t, '#DC2626', '#F97316', '#FEF08A', 180);
          if (u > 0.62) {
            const ep = (u - 0.62) / 0.38;
            drawAuraPillar(ctx, enemyX, GROUND_Y, 76, t, '#DC2626', '#FEF08A', 1 - ep * 0.45);
            drawDebrisBurst(ctx, enemyX, GROUND_Y - 28, ep, debris);
          }
          ctx.fillStyle = '#FDE047';
          ctx.font = 'bold 13px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('FLAME BREATHING!!', CW / 2, 40);
        }

        // =================================================================
        // 5. THUNDER BREATHING (Thunderclap & Forked Storm Dome!)
        // =================================================================
        else if (kind === 'thunder_breath') {
          drawSpeedStreaks(ctx, t, '#CA8A04', '#38BDF8', 700, 24);
          drawGround(ctx, '#FACC15', 0, '#050812');
          const enemyX = 278;
          const dashed = u > 0.36;
          const heroX = dashed ? lerp(64, 336, easeOutCubic(Math.min(1, (u - 0.36) / 0.18))) : 64;

          drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t, {
            scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            hurt: dashed,
            silhouette: u > 0.38 && u < 0.46,
          });
          drawRiderSprite(ctx, heroX, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode, lunge: dashed ? 0.6 : 0 });

          if (dashed) {
            // Horizontal Thunderclap bolt cutting across screen!
            drawPixelLightning(ctx, 48, GROUND_Y - 24, 354, GROUND_Y - 24, '#FACC15', Math.floor(t * 20), 10, 14, 5);
            // Sky lightning bolts hammering enemy!
            for (let b = 0; b < 4; b++) {
              const bx = enemyX - 42 + b * 28;
              drawPixelLightning(ctx, bx + 12, 16, bx, GROUND_Y - 4, b % 2 === 0 ? '#FEF08A' : '#38BDF8', Math.floor(t * 18) + b * 3, 7, 14, 3);
            }
            const ep = (u - 0.36) / 0.64;
            drawEnergyRing(ctx, enemyX, GROUND_Y - 28, 22 + ep * 125, 16 + ep * 95, '#FEF08A', 1 - ep, 3);
            drawDebrisBurst(ctx, enemyX, GROUND_Y - 28, ep, debris);
          } else {
            drawPixelLightning(ctx, heroX - 24, GROUND_Y - 2, heroX + 24, GROUND_Y - 56, '#FEF08A', Math.floor(t * 18), 6, 12, 3);
          }
          ctx.fillStyle = '#FEF08A';
          ctx.font = 'bold 12px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('THUNDERCLAP & FLASH!', CW / 2, 38);
        }

        // =================================================================
        // 6. CRESCENT FANG / MOON (Giant Full Moon + Flying Moon Waves!)
        // =================================================================
        else if (kind === 'moon') {
          // Huge luminous full moon behind hero!
          const moonG = ctx.createRadialGradient(96, 74, 18, 96, 74, 78);
          moonG.addColorStop(0, '#F0F9FF');
          moonG.addColorStop(0.55, '#7DD3FC');
          moonG.addColorStop(1, 'rgba(30,58,138,0)');
          ctx.fillStyle = moonG;
          ctx.beginPath();
          ctx.arc(96, 74, 78, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#E0F2FE';
          ctx.beginPath();
          ctx.arc(96, 74, 34, 0, Math.PI * 2);
          ctx.fill();

          drawGround(ctx, '#38BDF8', u * 160, '#04081A');
          const enemyX = 296;
          drawRiderSprite(ctx, 74, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
          drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t, {
            scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            hurt: u > 0.34,
            silhouette: u > 0.72 && u < 0.79,
          });

          // 3 Massive flying Crescent Moon Waves!
          for (let i = 0; i < 3; i++) {
            const mp = (u * 1.45 - i * 0.22);
            if (mp < 0 || mp > 1.08) continue;
            const cx = lerp(92, 396, easeInOutQuad(Math.min(1, mp)));
            drawCrescentBlade(ctx, cx, GROUND_Y - 30 + (i - 1) * 14, 42 + i * 8, '#1E3A8A', '#38BDF8', 1 - Math.max(0, mp - 0.8) * 4);
          }
          if (u > 0.68) {
            drawDebrisBurst(ctx, enemyX, GROUND_Y - 28, (u - 0.68) / 0.32, debris);
          }
          ctx.fillStyle = '#E0F2FE';
          ctx.font = 'bold 13px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('CRESCENT FANG!!', CW / 2, 38);
        }

        // =================================================================
        // 7. SOLAR HALO (Giant Sun + Solar Beam Pillar!)
        // =================================================================
        else if (kind === 'sun') {
          const sunX = 278;
          const sunY = lerp(24, 62, easeOutCubic(Math.min(1, u * 1.5)));
          // Rotating solar rays
          ctx.save();
          ctx.translate(sunX, sunY);
          ctx.rotate(t * 0.8);
          for (let r = 0; r < 12; r++) {
            ctx.rotate((Math.PI * 2) / 12);
            ctx.fillStyle = r % 2 === 0 ? 'rgba(250,204,21,0.32)' : 'rgba(234,88,12,0.22)';
            ctx.fillRect(-4, 0, 8, 220);
          }
          ctx.restore();

          drawGround(ctx, '#FACC15', 0, '#160902');
          drawRiderSprite(ctx, 74, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
          drawMonsterSprite(ctx, sunX, GROUND_Y - 30, enemy, t, {
            scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            hurt: u > 0.42,
            silhouette: u > 0.48 && u < 0.56,
          });

          // Giant glowing sun sphere
          const sr = 28 + u * 14;
          const sg = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, sr * 2.1);
          sg.addColorStop(0, '#FFFFFF');
          sg.addColorStop(0.35, '#FEF08A');
          sg.addColorStop(0.7, '#EA580C');
          sg.addColorStop(1, 'rgba(234,88,12,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sunX, sunY, sr * 2.1, 0, Math.PI * 2);
          ctx.fill();

          // Descending Solar Flare Pillar crashing straight down onto enemy!
          if (u > 0.34) {
            const sp = (u - 0.34) / 0.66;
            const pw = sp < 0.72 ? 58 + Math.sin(t * 42) * 8 : lerp(60, 6, (sp - 0.72) / 0.28);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = '#EA580C';
            ctx.fillRect(Math.round(sunX - pw * 0.72), sunY, Math.round(pw * 1.44), GROUND_Y - sunY);
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(Math.round(sunX - pw * 0.44), sunY, Math.round(pw * 0.88), GROUND_Y - sunY);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(Math.round(sunX - pw * 0.2), sunY, Math.round(pw * 0.4), GROUND_Y - sunY);
            ctx.restore();
            drawDebrisBurst(ctx, sunX, GROUND_Y - 22, sp, debris);
          }
          // Blazing 日輪 Solar Halo Kanji prominently stamped in the Sun!
          ctx.save();
          ctx.globalAlpha = 0.78 + Math.sin(t * 14) * 0.14;
          ctx.fillStyle = '#7C2D12';
          ctx.font = 'bold 54px "Noto Sans JP", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('日輪', sunX + 2, sunY + 2);
          ctx.fillStyle = '#FEF9C3';
          ctx.fillText('日輪', sunX, sunY);
          ctx.restore();

          // Giant background 日輪 emblem behind the rider too!
          ctx.save();
          ctx.globalAlpha = 0.24;
          ctx.fillStyle = '#FACC15';
          ctx.font = 'bold 92px "Noto Sans JP", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('日輪', CW * 0.34, 96);
          ctx.restore();

          ctx.fillStyle = '#FEF9C3';
          ctx.font = 'bold 13px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('日輪 SOLAR HALO!!', CW / 2, 38);
        }

        // =================================================================
        // 8. ABYSSAL ECLIPSE (Void Black Hole Implosion!)
        // =================================================================
        else if (kind === 'darkness') {
          const vx = 266;
          const vy = 112;
          drawGround(ctx, '#9333EA', 0, '#07030F');
          drawRiderSprite(ctx, 74, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
          drawMonsterSprite(ctx, vx + 18, GROUND_Y - 30, enemy, t, {
            scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            hurt: u > 0.3,
            silhouette: u > 0.72 && u < 0.8,
          });

          // Swirling purple gravitational vortex rings pulling debris in!
          const holeR = u < 0.72 ? lerp(6, 38, easeOutCubic(u / 0.72)) : lerp(42, 4, (u - 0.72) / 0.28);
          for (let r = 0; r < 5; r++) {
            const p = (t * 2.2 + r * 0.2) % 1;
            drawEnergyRing(ctx, vx, vy, lerp(110, holeR, p), lerp(68, holeR * 0.65, p), r % 2 === 0 ? '#9333EA' : '#E9D5FF', p * 0.85, 2, t * 2 + r);
          }
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.arc(vx, vy, holeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#C084FC';
          ctx.lineWidth = 3;
          ctx.stroke();

          if (u > 0.72) {
            const ep = (u - 0.72) / 0.28;
            drawEnergyRing(ctx, vx, vy, 20 + ep * 160, 14 + ep * 120, '#E9D5FF', 1 - ep, 5, 0);
            drawDebrisBurst(ctx, vx, vy, ep, debris);
          }
          ctx.fillStyle = '#E9D5FF';
          ctx.font = 'bold 13px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('ABYSSAL ECLIPSE!!', CW / 2, 38);
        }

        // =================================================================
        // 9. QUIRK SMASH (Full-Cowl Leap + Wind Shockwave Cone!)
        // =================================================================
        else if (kind === 'quirk') {
          drawSpeedStreaks(ctx, t, '#059669', '#A7F3D0', 760, 28);
          drawGround(ctx, '#10B981', u * 480, '#02120B');
          const enemyX = 282;
          const hit = u > 0.54;
          const riderX = hit ? 228 : lerp(64, 224, easeInQuad(u / 0.54));
          const jumpArc = hit ? 0 : Math.sin((u / 0.54) * Math.PI) * 32;
          const swingP = u < 0.34 ? 0 : Math.min(1, (u - 0.34) / 0.24);

          drawMonsterSprite(ctx, enemyX + (hit ? (u - 0.54) * 58 : 0), GROUND_Y - 30, enemy, t, {
            scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            hurt: hit,
            silhouette: u > 0.54 && u < 0.62,
          });
          // Rigged Rider leaps in, raises sword overhead, and swings it right through the enemy!
          const qRig = drawRiggedRider(ctx, riderX, GROUND_Y - 22 - jumpArc, skin, {
            hipY: 1,
            bodyLean: lerp(0.18, 0.42, swingP),
            headTilt: -0.14,
            backShoulder: -0.65,
            backElbow: 0.4,
            frontShoulder: lerp(2.38, 1.15, swingP),
            frontElbow: lerp(0.35, 0.08, swingP),
            backHip: hit ? -0.45 : -0.62,
            backKnee: -0.28,
            frontHip: hit ? 0.52 : 0.66,
            frontKnee: -0.42,
            t,
            scarfIntensity: 2.0,
            auraColor: '#10B981',
            handGlow: '#A7F3D0',
          });

          // Glowing Emerald Sword swung cleanly right from the Rider's hand!
          ctx.save();
          ctx.translate(qRig.rightHand.x, qRig.rightHand.y);
          ctx.rotate(lerp(-1.25, 0.72, swingP));
          ctx.fillStyle = '#047857';
          ctx.fillRect(-2, -3, 12, 6);
          ctx.fillStyle = '#34D399';
          ctx.fillRect(8, -4, 44, 8);
          ctx.fillStyle = '#ECFDF5';
          ctx.fillRect(10, -2, 40, 4);
          ctx.restore();

          // Sweeping emerald sword slash arc slicing into the enemy!
          if (u > 0.42 && u < 0.88) {
            const ap = (u - 0.42) / 0.46;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = Math.max(0, 1 - ap * 0.9);
            ctx.strokeStyle = '#10B981';
            ctx.lineWidth = Math.max(2, 16 * (1 - ap * 0.65));
            ctx.beginPath();
            ctx.arc(riderX + 18, GROUND_Y - 32 - jumpArc * 0.4, 52 + ap * 24, -1.05, 0.92);
            ctx.stroke();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1, 7 * (1 - ap * 0.7));
            ctx.beginPath();
            ctx.arc(riderX + 20, GROUND_Y - 32 - jumpArc * 0.4, 56 + ap * 22, -0.95, 0.85);
            ctx.stroke();
            ctx.restore();
          }

          // Full-Cowl emerald lightning sparks on Rider
          drawPixelLightning(ctx, riderX - 18, GROUND_Y - 40 - jumpArc, riderX + 20, GROUND_Y - 10 - jumpArc, '#34D399', Math.floor(t * 22), 5, 10, 2);

          if (hit) {
            const ep = (u - 0.54) / 0.46;
            // Massive green-white wind pressure shockwave rings!
            for (let r = 0; r < 3; r++) {
              drawEnergyRing(ctx, 250 + r * 28, GROUND_Y - 28, 12 + ep * (44 + r * 22), 26 + ep * (92 + r * 24), r === 0 ? '#FFFFFF' : '#34D399', 1 - ep, 4, 0);
            }
            drawDebrisBurst(ctx, enemyX, GROUND_Y - 28, ep, debris);
            ctx.fillStyle = '#A7F3D0';
            ctx.font = 'bold 14px "Silkscreen", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('QUIRK SLASH!!', CW / 2, 42);
          }
        }

        // =================================================================
        // 10. FROST DRAGON / ICE (Blizzard + Rising Crystal Spikes!)
        // =================================================================
        else if (kind === 'ice') {
          drawSpeedStreaks(ctx, t, '#0891B2', '#67E8F9', 540, 26);
          drawGround(ctx, '#67E8F9', u * 260, '#04131E');
          const enemyX = 290;
          const headX = lerp(80, 390, easeInOutQuad(Math.min(1, u * 1.16)));

          drawRiderSprite(ctx, 72, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
          drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t, {
            scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            hurt: u > 0.36,
            silhouette: u > 0.78 && u < 0.86,
          });
          drawSinuousDragonWave(ctx, headX, GROUND_Y - 32, t, '#0891B2', '#67E8F9', '#FFFFFF', 175);

          // Rising giant pixel Ice Spikes trapping enemy!
          if (u > 0.42) {
            const sp = Math.min(1, (u - 0.42) / 0.25);
            ctx.fillStyle = '#A5F3FC';
            for (let i = 0; i < 5; i++) {
              const sx = enemyX - 42 + i * 20;
              const sh = Math.round((32 + (i % 2) * 24) * sp);
              ctx.beginPath();
              ctx.moveTo(sx, GROUND_Y);
              ctx.lineTo(sx + 8, GROUND_Y - sh);
              ctx.lineTo(sx + 16, GROUND_Y);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
          if (u > 0.78) {
            drawDebrisBurst(ctx, enemyX, GROUND_Y - 28, (u - 0.78) / 0.22, debris);
          }
          ctx.fillStyle = '#ECFEFF';
          ctx.font = 'bold 13px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('FROST DRAGON!!', CW / 2, 38);
        }

        // =================================================================
        // 11. DEFAULT / N-BOLT FINAL VENT (Kamen Rider MUGEN Rush + Slash!)
        // =================================================================
        else {
          drawSpeedStreaks(ctx, t, '#DC2626', '#FEF08A', 820, 38);
          drawGround(ctx, '#EF4444', u * 640, '#120307');
          const enemyX = 286;
          if (u < 0.34) {
            drawAuraPillar(ctx, 78, GROUND_Y, 54, t, aura.primaryColor, aura.secondaryColor, 0.9);
            if (pet) drawPetSprite(ctx, 42, GROUND_Y - 12, pet, t * 1.2, 0.95);
            drawRiderSprite(ctx, 78, GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
            drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t * 0.5, {
              scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            });
          } else if (u < 0.72) {
            const dp = easeInOutQuad((u - 0.34) / 0.38);
            const riderX = lerp(78, 248, dp);
            for (let g = 4; g >= 1; g--) {
              ctx.save();
              ctx.globalAlpha = 0.14 * (5 - g);
              drawRiderSprite(ctx, riderX - g * 18, GROUND_Y - 39, skin, weapon, t, {
                aura: g <= 2 ? aura : null,
                shield,
                eyeSwordMode,
                lunge: 0.75,
              });
              ctx.restore();
            }
            drawMonsterSprite(ctx, enemyX, GROUND_Y - 30, enemy, t, {
              scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
            });
            drawRiderSprite(ctx, riderX, GROUND_Y - 39, skin, weapon, t * 2, { aura, shield, eyeSwordMode, lunge: 0.9, lungeTargetX: enemyX });
          } else {
            const ep = (u - 0.72) / 0.28;
            drawMonsterSprite(ctx, enemyX + ep * 24, GROUND_Y - 30, enemy, t, {
              scale: enemy.isBoss ? (enemy.kind === 'dragon' ? 1.48 : 1.28) : 1.05,
              hurt: true,
              silhouette: ep < 0.22,
            });
            drawRiderSprite(ctx, lerp(226, 128, easeOutCubic(Math.min(1, ep * 1.4))), GROUND_Y - 39, skin, weapon, t, { aura, shield, eyeSwordMode });
            ctx.save();
            ctx.globalAlpha = 1 - ep;
            ctx.translate(enemyX, GROUND_Y - 28);
            ctx.rotate(-0.42);
            ctx.fillStyle = cMain;
            ctx.fillRect(-130, -14, 260, 28);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(-145, -4, 290, 8);
            ctx.restore();
            drawEnergyRing(ctx, enemyX, GROUND_Y - 28, 20 + ep * 145, 14 + ep * 110, '#FEF08A', 1 - ep, 4);
            drawDebrisBurst(ctx, enemyX, GROUND_Y - 28, ep, debris);
          }
        }

        // Smooth fade back to battle canvas at very end
        if (t > 3.74) {
          ctx.fillStyle = `rgba(0,0,0,${(t - 3.74) / 0.26})`;
          ctx.fillRect(-12, -12, CW + 24, CH + 24);
        }
      }

      ctx.restore();

      // Crisp arcade letterbox bars
      const barH = Math.round(
        t < 0.16 ? lerp(0, 16, easeOutCubic(t / 0.16)) : t > 3.78 ? lerp(16, 0, (t - 3.78) / 0.22) : 16
      );
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, CW, barH);
      ctx.fillRect(0, CH - barH, CW, barH);
      if (barH >= 12) {
        ctx.fillStyle = cSec;
        ctx.fillRect(0, barH, CW, 1);
        ctx.fillRect(0, CH - barH - 1, CW, 1);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      setOverdriveCharacterStyle('pixel');
      stopAudio();
    };
  }, [aura, characterStyle, enemy, eyeSwordMode, muted, pet, shield, skill, skin, weapon]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-2 sm:p-4">
      <div className="relative w-full max-w-3xl aspect-video rounded-2xl overflow-hidden border-2 border-[#FFD21E]/80 shadow-[0_0_48px_rgba(0,0,0,0.95)] bg-black">
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
          style={{ imageRendering: characterStyle === 'wayang' ? 'auto' : 'pixelated' }}
        />
        <button
          type="button"
          onClick={() => {
            if (!doneRef.current) {
              doneRef.current = true;
              onComplete();
            }
          }}
          className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/75 border border-white/30 text-white text-[10px] font-bold hover:border-[#FFD21E] hover:text-[#FFD21E]"
        >
          Skip ▸
        </button>
      </div>
    </div>
  );
};
