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
  HD_CH,
  HD_CW,
  HD_GROUND_Y,
  drawDarkPurpleMeteorBackdrop,
  drawHdPixelDragon,
  drawPixelGrimoire,
  drawPixelLightningHD,
  drawRunicPortal,
  getEyeCloseUpCanvas,
  type DragonThemePalette,
} from './portalDragonRenderer';
import { drawRiggedRider } from './riderRig';
import { drawMonsterSprite, drawPetSprite, drawRiderSprite } from './riderSprites';
import { drawChoppedMonster } from '../components/overdriveScenesExtra';

// Full cinematic 6-panel HD sequence (14 seconds: Awakening -> Grimoire -> Portal -> Slow Emergence -> Eye Close-Up -> Unique Skill Finisher)
// ALL 10 dragons reuse the exact crisp 4-legged HD Pixel Dragon rig from Portal Dragon Annihilation
// (with 3 heads for Volt Hydra on the exact same 4-legged body), differing in color palette, eye color, and finisher VFX!
export const PORTAL_DRAGON_10_DURATION_MS = 14000;

export type PortalDragon10Kind =
  | 'pdragon_solar_wyvern'
  | 'pdragon_abyss_leviathan'
  | 'pdragon_storm_sovereign'
  | 'pdragon_emerald_tempest'
  | 'pdragon_titan_behemoth'
  | 'pdragon_glacier_seraph'
  | 'pdragon_void_specter'
  | 'pdragon_mecha_nova'
  | 'pdragon_sakura_ryujin'
  | 'pdragon_chromatic_omega';

export function isPortalDragon10Kind(kind: UltimateKind): kind is PortalDragon10Kind {
  return (
    kind === 'pdragon_solar_wyvern' ||
    kind === 'pdragon_abyss_leviathan' ||
    kind === 'pdragon_storm_sovereign' ||
    kind === 'pdragon_emerald_tempest' ||
    kind === 'pdragon_titan_behemoth' ||
    kind === 'pdragon_glacier_seraph' ||
    kind === 'pdragon_void_specter' ||
    kind === 'pdragon_mecha_nova' ||
    kind === 'pdragon_sakura_ryujin' ||
    kind === 'pdragon_chromatic_omega'
  );
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function snap(v: number, unit = 2): number {
  return Math.round(v / unit) * unit;
}

function pRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string
) {
  ctx.fillStyle = col;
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

interface Dragon10Config {
  palette: DragonThemePalette;
  bookTitle: string;
  finisherLabel: string;
  headCount?: 1 | 3;
}

const DRAGON_10_CONFIGS: Record<PortalDragon10Kind, Dragon10Config> = {
  // 1. SOLAR WYVERN — Blaze Orange / Gold Scales, Emerald Eyes
  pdragon_solar_wyvern: {
    bookTitle: 'SOLAR WYVERN GRIMOIRE',
    finisherLabel: 'SOLAR SUPERNOVA METEOR!!',
    palette: {
      id: 'pdragon_solar_wyvern',
      skyTop: '#140202',
      skyMid: '#4A0B05',
      skyBot: '#9A3412',
      skyFloor: '#120302',
      ditherCol: '#C2410C',
      moonAuraInner: 'rgba(253, 224, 71, 0.48)',
      moonAuraOuter: 'rgba(234, 88, 12, 0.28)',
      moonBands: ['#FEF9C3', '#FDE047', '#F97316', '#9A3412'],
      cloudCols: ['#2A0704', '#431407', '#7C2D12'],
      riftInner: 'rgba(254, 240, 138, 0.45)',
      riftOuter: 'rgba(234, 88, 12, 0.25)',
      meteorA: '#FACC15',
      meteorB: '#FB923C',
      farPeak: '#260805',
      midCrag: '#180503',
      lavaCol: '#F97316',
      lavaHi: '#FEF08A',
      groundBase: '#120302',
      groundTop: '#7C2D12',
      groundMid: '#431407',
      groundFacetA: '#2D0E06',
      groundFacetB: '#1F0804',
      groundCrack: '#F59E0B',
      scaleHi: '#FDBA74',
      scaleMid: '#F97316',
      scaleBase: '#C2410C',
      scaleDark: '#7C2D12',
      scaleSpec: '#FED7AA',
      outline: '#1F0602',
      bellyHi: '#FEF08A',
      bellyMain: '#FACC15',
      bellyDark: '#CA8A04',
      bellySpec: '#FEFCE8',
      hornDark: '#B45309',
      hornMain: '#FDE047',
      hornHi: '#FFFFFF',
      wingMemDarkBack: '#3B0F05',
      wingMemMidBack: '#5A1607',
      wingMemHiBack: '#7C2D12',
      wingMemDark: '#450A0A',
      wingMemMid: '#7C2D12',
      wingMemHi: '#B45309',
      wingVeinBack: '#EA580C',
      wingVein: '#FACC15',
      wingBoneBack: '#7C2D12',
      wingBone: '#EA580C',
      wingBoneHi: '#FDBA74',
      eyeOuter: '#064E3B',
      eyeMid: '#10B981',
      eyeCore: '#6EE7B7',
      eyePupil: '#022C22',
      eyePupilRim: '#047857',
      eyeSpec: '#FFFFFF',
      magicMain: '#F97316',
      magicHi: '#FEF08A',
      magicDark: '#7C2D12',
      magicGlow: 'rgba(249, 115, 22, 0.55)',
      bookCover: '#9A3412',
      bookCoverDark: '#7C2D12',
      bookTrim: '#FACC15',
      bookRuneA: '#EA580C',
      bookRuneB: '#D97706',
      kanji: '陽',
      beamOuter: '#C2410C',
      beamMid: '#FACC15',
      beamCore: '#FFFFFF',
    },
  },

  // 2. ABYSS LEVIATHAN — Deep Sapphire / Teal Scales, Glowing Aqua Eyes
  pdragon_abyss_leviathan: {
    bookTitle: 'ABYSS LEVIATHAN CODEX',
    finisherLabel: 'HYDRO HELIX GEYSER!!',
    palette: {
      id: 'pdragon_abyss_leviathan',
      skyTop: '#010A16',
      skyMid: '#072B47',
      skyBot: '#0E5573',
      skyFloor: '#020B17',
      ditherCol: '#0284C7',
      moonAuraInner: 'rgba(153, 246, 228, 0.44)',
      moonAuraOuter: 'rgba(2, 132, 199, 0.28)',
      moonBands: ['#ECFEFF', '#67E8F9', '#0EA5E9', '#0369A1'],
      cloudCols: ['#041A2B', '#082F49', '#0C4A6E'],
      riftInner: 'rgba(103, 232, 249, 0.42)',
      riftOuter: 'rgba(2, 132, 199, 0.24)',
      meteorA: '#2DD4BF',
      meteorB: '#BAE6FD',
      farPeak: '#051D30',
      midCrag: '#031321',
      lavaCol: '#06B6D4',
      lavaHi: '#CFFAFE',
      groundBase: '#020B16',
      groundTop: '#0369A1',
      groundMid: '#082F49',
      groundFacetA: '#062238',
      groundFacetB: '#041626',
      groundCrack: '#2DD4BF',
      scaleHi: '#5EEAD4',
      scaleMid: '#0D9488',
      scaleBase: '#0F766E',
      scaleDark: '#134E4A',
      scaleSpec: '#CCFBF1',
      outline: '#041820',
      bellyHi: '#BAE6FD',
      bellyMain: '#38BDF8',
      bellyDark: '#0284C7',
      bellySpec: '#F0F9FF',
      hornDark: '#0284C7',
      hornMain: '#99F6E4',
      hornHi: '#FFFFFF',
      wingMemDarkBack: '#042230',
      wingMemMidBack: '#063347',
      wingMemHiBack: '#08465E',
      wingMemDark: '#082F49',
      wingMemMid: '#0C4A6E',
      wingMemHi: '#0E7490',
      wingVeinBack: '#06B6D4',
      wingVein: '#5EEAD4',
      wingBoneBack: '#0E4F54',
      wingBone: '#0D9488',
      wingBoneHi: '#5EEAD4',
      eyeOuter: '#0369A1',
      eyeMid: '#06B6D4',
      eyeCore: '#A5F3FC',
      eyePupil: '#082F49',
      eyePupilRim: '#FFFFFF',
      eyeSpec: '#FFFFFF',
      magicMain: '#06B6D4',
      magicHi: '#99F6E4',
      magicDark: '#0C4A6E',
      magicGlow: 'rgba(6, 182, 212, 0.55)',
      bookCover: '#0369A1',
      bookCoverDark: '#0C4A6E',
      bookTrim: '#5EEAD4',
      bookRuneA: '#0284C7',
      bookRuneB: '#0D9488',
      kanji: '海',
      beamOuter: '#0369A1',
      beamMid: '#2DD4BF',
      beamCore: '#FFFFFF',
    },
  },

  // 3. VOLT HYDRA (3-HEADED 4-LEGGED DRAGON!) — Indigo / Electric Gold Scales, Hot Pink-Gold Eyes
  pdragon_storm_sovereign: {
    bookTitle: 'VOLT HYDRA GRIMOIRE',
    finisherLabel: 'HYDRA LIGHTNING JUDGMENT!!',
    headCount: 3,
    palette: {
      id: 'pdragon_storm_sovereign',
      skyTop: '#05041A',
      skyMid: '#1E1B4B',
      skyBot: '#312E81',
      skyFloor: '#040312',
      ditherCol: '#4338CA',
      moonAuraInner: 'rgba(250, 204, 21, 0.44)',
      moonAuraOuter: 'rgba(79, 70, 229, 0.30)',
      moonBands: ['#FEF9C3', '#FACC15', '#818CF8', '#312E81'],
      cloudCols: ['#0F0D2E', '#1E1B4B', '#3730A3'],
      riftInner: 'rgba(250, 204, 21, 0.42)',
      riftOuter: 'rgba(79, 70, 229, 0.28)',
      meteorA: '#FACC15',
      meteorB: '#A5B4FC',
      farPeak: '#0D0B2B',
      midCrag: '#07051A',
      lavaCol: '#FACC15',
      lavaHi: '#FEF9C3',
      groundBase: '#040312',
      groundTop: '#312E81',
      groundMid: '#1E1B4B',
      groundFacetA: '#151238',
      groundFacetB: '#0E0C26',
      groundCrack: '#FACC15',
      scaleHi: '#A5B4FC',
      scaleMid: '#6366F1',
      scaleBase: '#4338CA',
      scaleDark: '#1E1B4B',
      scaleSpec: '#E0E7FF',
      outline: '#090720',
      bellyHi: '#FEF08A',
      bellyMain: '#FACC15',
      bellyDark: '#CA8A04',
      bellySpec: '#FEFCE8',
      hornDark: '#CA8A04',
      hornMain: '#FDE047',
      hornHi: '#FFFFFF',
      wingMemDarkBack: '#131036',
      wingMemMidBack: '#1E1B4B',
      wingMemHiBack: '#312E81',
      wingMemDark: '#171544',
      wingMemMid: '#312E81',
      wingMemHi: '#4F46E5',
      wingVeinBack: '#CA8A04',
      wingVein: '#FACC15',
      wingBoneBack: '#1E1B4B',
      wingBone: '#6366F1',
      wingBoneHi: '#FDE047',
      eyeOuter: '#831843',
      eyeMid: '#EC4899',
      eyeCore: '#FDE047',
      eyePupil: '#18181B',
      eyePupilRim: '#F472B6',
      eyeSpec: '#FFFFFF',
      magicMain: '#FACC15',
      magicHi: '#FEF9C3',
      magicDark: '#312E81',
      magicGlow: 'rgba(250, 204, 21, 0.50)',
      bookCover: '#312E81',
      bookCoverDark: '#1E1B4B',
      bookTrim: '#FACC15',
      bookRuneA: '#6366F1',
      bookRuneB: '#EAB308',
      kanji: '雷',
      beamOuter: '#4F46E5',
      beamMid: '#FACC15',
      beamCore: '#FFFFFF',
    },
  },

  // 4. EMERALD ZEPHYR — Crisp Rich Emerald / Jade Scales, Fiery Crimson-Gold Eyes
  pdragon_emerald_tempest: {
    bookTitle: 'EMERALD ZEPHYR TOME',
    finisherLabel: 'EMERALD TORNADO CYCLONE!!',
    palette: {
      id: 'pdragon_emerald_tempest',
      skyTop: '#02140D',
      skyMid: '#064E3B',
      skyBot: '#047857',
      skyFloor: '#010D08',
      ditherCol: '#10B981',
      moonAuraInner: 'rgba(110, 231, 183, 0.45)',
      moonAuraOuter: 'rgba(16, 185, 129, 0.28)',
      moonBands: ['#ECFDF5', '#6EE7B7', '#10B981', '#065F46'],
      cloudCols: ['#03261B', '#064E3B', '#047857'],
      riftInner: 'rgba(167, 243, 208, 0.42)',
      riftOuter: 'rgba(16, 185, 129, 0.25)',
      meteorA: '#6EE7B7',
      meteorB: '#A7F3D0',
      farPeak: '#032419',
      midCrag: '#021710',
      lavaCol: '#10B981',
      lavaHi: '#D1FAE5',
      groundBase: '#010E09',
      groundTop: '#065F46',
      groundMid: '#064E3B',
      groundFacetA: '#043628',
      groundFacetB: '#03241B',
      groundCrack: '#34D399',
      scaleHi: '#6EE7B7',
      scaleMid: '#10B981',
      scaleBase: '#059669',
      scaleDark: '#064E3B',
      scaleSpec: '#D1FAE5',
      outline: '#021E15',
      bellyHi: '#D1FAE5',
      bellyMain: '#6EE7B7',
      bellyDark: '#10B981',
      bellySpec: '#ECFDF5',
      hornDark: '#065F46',
      hornMain: '#A7F3D0',
      hornHi: '#FFFFFF',
      wingMemDarkBack: '#02261B',
      wingMemMidBack: '#064E3B',
      wingMemHiBack: '#065F46',
      wingMemDark: '#052E16',
      wingMemMid: '#065F46',
      wingMemHi: '#047857',
      wingVeinBack: '#10B981',
      wingVein: '#6EE7B7',
      wingBoneBack: '#064E3B',
      wingBone: '#10B981',
      wingBoneHi: '#A7F3D0',
      eyeOuter: '#7F1D1D',
      eyeMid: '#EF4444',
      eyeCore: '#FDE047',
      eyePupil: '#09090B',
      eyePupilRim: '#991B1B',
      eyeSpec: '#FFFFFF',
      magicMain: '#10B981',
      magicHi: '#A7F3D0',
      magicDark: '#064E3B',
      magicGlow: 'rgba(16, 185, 129, 0.55)',
      bookCover: '#047857',
      bookCoverDark: '#064E3B',
      bookTrim: '#FDE047',
      bookRuneA: '#10B981',
      bookRuneB: '#34D399',
      kanji: '風',
      beamOuter: '#047857',
      beamMid: '#34D399',
      beamCore: '#FFFFFF',
    },
  },

  // 5. TERRA BEHEMOTH — Obsidian / Basalt & Magma Cracks, Glowing Lava-Amber Eyes
  pdragon_titan_behemoth: {
    bookTitle: 'TERRA BEHEMOTH TABLET',
    finisherLabel: 'BASALT MONOLITH CATACLYSM!!',
    palette: {
      id: 'pdragon_titan_behemoth',
      skyTop: '#120A06',
      skyMid: '#3B1D0F',
      skyBot: '#57534E',
      skyFloor: '#140905',
      ditherCol: '#78716C',
      moonAuraInner: 'rgba(251, 146, 60, 0.45)',
      moonAuraOuter: 'rgba(120, 53, 15, 0.30)',
      moonBands: ['#FFEDD5', '#FB923C', '#EA580C', '#7C2D12'],
      cloudCols: ['#1C1917', '#292524', '#57534E'],
      riftInner: 'rgba(251, 146, 60, 0.40)',
      riftOuter: 'rgba(154, 52, 18, 0.25)',
      meteorA: '#FB923C',
      meteorB: '#D6D3D1',
      farPeak: '#1C1917',
      midCrag: '#0F0D0C',
      lavaCol: '#EA580C',
      lavaHi: '#FDBA74',
      groundBase: '#0C0A09',
      groundTop: '#44403C',
      groundMid: '#292524',
      groundFacetA: '#1C1917',
      groundFacetB: '#141210',
      groundCrack: '#F97316',
      scaleHi: '#A8A29E',
      scaleMid: '#78716C',
      scaleBase: '#44403C',
      scaleDark: '#1C1917',
      scaleSpec: '#E7E5E4',
      outline: '#0A0908',
      bellyHi: '#FDBA74',
      bellyMain: '#F97316',
      bellyDark: '#C2410C',
      bellySpec: '#FFEDD5',
      hornDark: '#57534E',
      hornMain: '#D6D3D1',
      hornHi: '#F97316',
      wingMemDarkBack: '#1C1917',
      wingMemMidBack: '#292524',
      wingMemHiBack: '#44403C',
      wingMemDark: '#292524',
      wingMemMid: '#44403C',
      wingMemHi: '#57534E',
      wingVeinBack: '#C2410C',
      wingVein: '#FB923C',
      wingBoneBack: '#292524',
      wingBone: '#78716C',
      wingBoneHi: '#D6D3D1',
      eyeOuter: '#7C2D12',
      eyeMid: '#F97316',
      eyeCore: '#FEF08A',
      eyePupil: '#18181B',
      eyePupilRim: '#EA580C',
      eyeSpec: '#FFFFFF',
      magicMain: '#F97316',
      magicHi: '#FDBA74',
      magicDark: '#292524',
      magicGlow: 'rgba(249, 115, 22, 0.50)',
      bookCover: '#44403C',
      bookCoverDark: '#1C1917',
      bookTrim: '#F97316',
      bookRuneA: '#EA580C',
      bookRuneB: '#A8A29E',
      kanji: '岩',
      beamOuter: '#7C2D12',
      beamMid: '#F97316',
      beamCore: '#FEF08A',
    },
  },

  // 6. GLACIER SERAPH — Frost Ice-White & Sapphire Scales, Deep Royal Blue Eyes
  pdragon_glacier_seraph: {
    bookTitle: 'FROST SERAPH GRIMOIRE',
    finisherLabel: 'ICE PRISM SHATTER!!',
    palette: {
      id: 'pdragon_glacier_seraph',
      skyTop: '#031126',
      skyMid: '#0C3B66',
      skyBot: '#1E6091',
      skyFloor: '#020B1A',
      ditherCol: '#38BDF8',
      moonAuraInner: 'rgba(224, 242, 254, 0.50)',
      moonAuraOuter: 'rgba(56, 189, 248, 0.28)',
      moonBands: ['#FFFFFF', '#E0F2FE', '#7DD3FC', '#0284C7'],
      cloudCols: ['#082848', '#0C4A6E', '#0284C7'],
      riftInner: 'rgba(224, 242, 254, 0.45)',
      riftOuter: 'rgba(14, 165, 233, 0.24)',
      meteorA: '#E0F2FE',
      meteorB: '#38BDF8',
      farPeak: '#082644',
      midCrag: '#051A30',
      lavaCol: '#7DD3FC',
      lavaHi: '#FFFFFF',
      groundBase: '#041224',
      groundTop: '#38BDF8',
      groundMid: '#0369A1',
      groundFacetA: '#082F49',
      groundFacetB: '#062036',
      groundCrack: '#BAE6FD',
      scaleHi: '#FFFFFF',
      scaleMid: '#E0F2FE',
      scaleBase: '#7DD3FC',
      scaleDark: '#0284C7',
      scaleSpec: '#FFFFFF',
      outline: '#0C4A6E',
      bellyHi: '#FFFFFF',
      bellyMain: '#BAE6FD',
      bellyDark: '#38BDF8',
      bellySpec: '#FFFFFF',
      hornDark: '#0284C7',
      hornMain: '#E0F2FE',
      hornHi: '#FFFFFF',
      wingMemDarkBack: '#0369A1',
      wingMemMidBack: '#0284C7',
      wingMemHiBack: '#38BDF8',
      wingMemDark: '#0284C7',
      wingMemMid: '#38BDF8',
      wingMemHi: '#BAE6FD',
      wingVeinBack: '#E0F2FE',
      wingVein: '#FFFFFF',
      wingBoneBack: '#0369A1',
      wingBone: '#7DD3FC',
      wingBoneHi: '#FFFFFF',
      eyeOuter: '#1E3A8A',
      eyeMid: '#2563EB',
      eyeCore: '#93C5FD',
      eyePupil: '#020617',
      eyePupilRim: '#FFFFFF',
      eyeSpec: '#FFFFFF',
      magicMain: '#38BDF8',
      magicHi: '#FFFFFF',
      magicDark: '#0369A1',
      magicGlow: 'rgba(186, 230, 253, 0.55)',
      bookCover: '#0284C7',
      bookCoverDark: '#0369A1',
      bookTrim: '#E0F2FE',
      bookRuneA: '#38BDF8',
      bookRuneB: '#BAE6FD',
      kanji: '氷',
      beamOuter: '#0284C7',
      beamMid: '#BAE6FD',
      beamCore: '#FFFFFF',
    },
  },

  // 7. VOID BONE-DRAGON — Bone Silver & Obsidian-Violet Scales, Crimson-Red Eyes
  pdragon_void_specter: {
    bookTitle: 'NECRO VOID GRIMOIRE',
    finisherLabel: 'VOID SINGULARITY IMPLOSION!!',
    palette: {
      id: 'pdragon_void_specter',
      skyTop: '#04010A',
      skyMid: '#18052B',
      skyBot: '#3B0764',
      skyFloor: '#020005',
      ditherCol: '#6B21A8',
      moonAuraInner: 'rgba(232, 121, 249, 0.42)',
      moonAuraOuter: 'rgba(88, 28, 135, 0.30)',
      moonBands: ['#FDF4FF', '#E879F9', '#7E22CE', '#3B0764'],
      cloudCols: ['#12031F', '#210738', '#4C1D95'],
      riftInner: 'rgba(192, 38, 211, 0.40)',
      riftOuter: 'rgba(59, 7, 100, 0.25)',
      meteorA: '#E879F9',
      meteorB: '#EF4444',
      farPeak: '#0F041A',
      midCrag: '#090210',
      lavaCol: '#A855F7',
      lavaHi: '#F5D0FE',
      groundBase: '#05010A',
      groundTop: '#3B0764',
      groundMid: '#1E0836',
      groundFacetA: '#130524',
      groundFacetB: '#0B0317',
      groundCrack: '#DC2626',
      scaleHi: '#F1F5F9',
      scaleMid: '#CBD5E1',
      scaleBase: '#475569',
      scaleDark: '#1E1B4B',
      scaleSpec: '#FFFFFF',
      outline: '#09090B',
      bellyHi: '#C084FC',
      bellyMain: '#7E22CE',
      bellyDark: '#4C1D95',
      bellySpec: '#F5D0FE',
      hornDark: '#3B0764',
      hornMain: '#E2E8F0',
      hornHi: '#F0ABFC',
      wingMemDarkBack: '#09090B',
      wingMemMidBack: '#18181B',
      wingMemHiBack: '#2E1065',
      wingMemDark: '#18181B',
      wingMemMid: '#2E1065',
      wingMemHi: '#581C87',
      wingVeinBack: '#9333EA',
      wingVein: '#E879F9',
      wingBoneBack: '#475569',
      wingBone: '#CBD5E1',
      wingBoneHi: '#FFFFFF',
      eyeOuter: '#450A0A',
      eyeMid: '#DC2626',
      eyeCore: '#FCA5A5',
      eyePupil: '#09090B',
      eyePupilRim: '#FFFFFF',
      eyeSpec: '#FFFFFF',
      magicMain: '#9333EA',
      magicHi: '#F0ABFC',
      magicDark: '#1E0836',
      magicGlow: 'rgba(168, 85, 247, 0.55)',
      bookCover: '#18181B',
      bookCoverDark: '#09090B',
      bookTrim: '#E879F9',
      bookRuneA: '#9333EA',
      bookRuneB: '#DC2626',
      kanji: '骸',
      beamOuter: '#3B0764',
      beamMid: '#C026D3',
      beamCore: '#FFFFFF',
    },
  },

  // 8. MECHA BAHAMUT — Chrome Steel & Neon Cyan Scales, Pink-Cyan Cyber Eyes
  pdragon_mecha_nova: {
    bookTitle: 'BAHAMUT ARCHIVE OS',
    finisherLabel: 'ORBITAL RAILGUN BLAST!!',
    palette: {
      id: 'pdragon_mecha_nova',
      skyTop: '#020617',
      skyMid: '#0F172A',
      skyBot: '#164E63',
      skyFloor: '#020617',
      ditherCol: '#06B6D4',
      moonAuraInner: 'rgba(236, 72, 153, 0.42)',
      moonAuraOuter: 'rgba(6, 182, 212, 0.28)',
      moonBands: ['#FDF2F8', '#EC4899', '#06B6D4', '#0F172A'],
      cloudCols: ['#0B1120', '#1E293B', '#334155'],
      riftInner: 'rgba(34, 211, 238, 0.40)',
      riftOuter: 'rgba(236, 72, 153, 0.24)',
      meteorA: '#22D3EE',
      meteorB: '#EC4899',
      farPeak: '#0F172A',
      midCrag: '#070C18',
      lavaCol: '#06B6D4',
      lavaHi: '#EC4899',
      groundBase: '#020617',
      groundTop: '#06B6D4',
      groundMid: '#0F172A',
      groundFacetA: '#1E293B',
      groundFacetB: '#0F172A',
      groundCrack: '#EC4899',
      scaleHi: '#E2E8F0',
      scaleMid: '#94A3B8',
      scaleBase: '#475569',
      scaleDark: '#1E293B',
      scaleSpec: '#F8FAFC',
      outline: '#020617',
      bellyHi: '#67E8F9',
      bellyMain: '#06B6D4',
      bellyDark: '#0E7490',
      bellySpec: '#ECFEFF',
      hornDark: '#BE185D',
      hornMain: '#EC4899',
      hornHi: '#67E8F9',
      wingMemDarkBack: '#0B1120',
      wingMemMidBack: '#0F172A',
      wingMemHiBack: '#1E293B',
      wingMemDark: '#0F172A',
      wingMemMid: '#1E293B',
      wingMemHi: '#334155',
      wingVeinBack: '#06B6D4',
      wingVein: '#EC4899',
      wingBoneBack: '#334155',
      wingBone: '#64748B',
      wingBoneHi: '#22D3EE',
      eyeOuter: '#0E7490',
      eyeMid: '#06B6D4',
      eyeCore: '#EC4899',
      eyePupil: '#FFFFFF',
      eyePupilRim: '#06B6D4',
      eyeSpec: '#FFFFFF',
      magicMain: '#06B6D4',
      magicHi: '#EC4899',
      magicDark: '#0F172A',
      magicGlow: 'rgba(6, 182, 212, 0.50)',
      bookCover: '#1E293B',
      bookCoverDark: '#0F172A',
      bookTrim: '#22D3EE',
      bookRuneA: '#06B6D4',
      bookRuneB: '#EC4899',
      kanji: '機',
      beamOuter: '#EC4899',
      beamMid: '#22D3EE',
      beamCore: '#FFFFFF',
    },
  },

  // 9. SAKURA RYUJIN — Blossom Pink & Crimson Scales, Jade-Gold Eyes
  pdragon_sakura_ryujin: {
    bookTitle: 'SAKURA RYUJIN SCROLL',
    finisherLabel: 'SAKURA PETAL HURRICANE!!',
    palette: {
      id: 'pdragon_sakura_ryujin',
      skyTop: '#160414',
      skyMid: '#4C0519',
      skyBot: '#831843',
      skyFloor: '#140310',
      ditherCol: '#DB2777',
      moonAuraInner: 'rgba(251, 207, 232, 0.48)',
      moonAuraOuter: 'rgba(244, 114, 182, 0.28)',
      moonBands: ['#FFFFFF', '#FCE7F3', '#F472B6', '#9D174D'],
      cloudCols: ['#2B0618', '#500724', '#831843'],
      riftInner: 'rgba(252, 231, 243, 0.45)',
      riftOuter: 'rgba(244, 114, 182, 0.25)',
      meteorA: '#FBCFE8',
      meteorB: '#FEF08A',
      farPeak: '#260616',
      midCrag: '#18040E',
      lavaCol: '#F472B6',
      lavaHi: '#FEF08A',
      groundBase: '#12030C',
      groundTop: '#9D174D',
      groundMid: '#500724',
      groundFacetA: '#3A061A',
      groundFacetB: '#260412',
      groundCrack: '#F472B6',
      scaleHi: '#FBCFE8',
      scaleMid: '#F472B6',
      scaleBase: '#DB2777',
      scaleDark: '#831843',
      scaleSpec: '#FDF2F8',
      outline: '#2D0417',
      bellyHi: '#FEF08A',
      bellyMain: '#FACC15',
      bellyDark: '#CA8A04',
      bellySpec: '#FEFCE8',
      hornDark: '#B45309',
      hornMain: '#FDE047',
      hornHi: '#FFFFFF',
      wingMemDarkBack: '#3D071E',
      wingMemMidBack: '#630D33',
      wingMemHiBack: '#831843',
      wingMemDark: '#500724',
      wingMemMid: '#831843',
      wingMemHi: '#BE185D',
      wingVeinBack: '#F472B6',
      wingVein: '#FEF08A',
      wingBoneBack: '#831843',
      wingBone: '#F472B6',
      wingBoneHi: '#FBCFE8',
      eyeOuter: '#064E3B',
      eyeMid: '#10B981',
      eyeCore: '#FEF08A',
      eyePupil: '#022C22',
      eyePupilRim: '#34D399',
      eyeSpec: '#FFFFFF',
      magicMain: '#F472B6',
      magicHi: '#FBCFE8',
      magicDark: '#831843',
      magicGlow: 'rgba(244, 114, 182, 0.55)',
      bookCover: '#9D174D',
      bookCoverDark: '#831843',
      bookTrim: '#FACC15',
      bookRuneA: '#F472B6',
      bookRuneB: '#FDE047',
      kanji: '桜',
      beamOuter: '#BE185D',
      beamMid: '#FBCFE8',
      beamCore: '#FFFFFF',
    },
  },

  // 10. PRISMATIC OMEGA — Royal Gold & Cosmic Indigo Scales, Radiant Magenta-Cyan Eyes
  pdragon_chromatic_omega: {
    bookTitle: 'OMEGA EMPEROR GRIMOIRE',
    finisherLabel: '7 PRISM DRAGON SPEARS!!',
    palette: {
      id: 'pdragon_chromatic_omega',
      skyTop: '#060318',
      skyMid: '#1E1B4B',
      skyBot: '#4C1D95',
      skyFloor: '#050214',
      ditherCol: '#7C3AED',
      moonAuraInner: 'rgba(253, 224, 71, 0.45)',
      moonAuraOuter: 'rgba(56, 189, 248, 0.30)',
      moonBands: ['#FFFFFF', '#FDE047', '#38BDF8', '#6D28D9'],
      cloudCols: ['#110C30', '#1E1B4B', '#4338CA'],
      riftInner: 'rgba(244, 114, 182, 0.45)',
      riftOuter: 'rgba(56, 189, 248, 0.28)',
      meteorA: '#FDE047',
      meteorB: '#38BDF8',
      farPeak: '#0F0A2B',
      midCrag: '#09061C',
      lavaCol: '#38BDF8',
      lavaHi: '#FDE047',
      groundBase: '#050214',
      groundTop: '#4C1D95',
      groundMid: '#1E1B4B',
      groundFacetA: '#17113B',
      groundFacetB: '#0E0A26',
      groundCrack: '#FDE047',
      scaleHi: '#FEF08A',
      scaleMid: '#F59E0B',
      scaleBase: '#B45309',
      scaleDark: '#312E81',
      scaleSpec: '#FFFFFF',
      outline: '#0F0A2B',
      bellyHi: '#F5D0FE',
      bellyMain: '#E879F9',
      bellyDark: '#A21CAF',
      bellySpec: '#FFFFFF',
      hornDark: '#0284C7',
      hornMain: '#38BDF8',
      hornHi: '#F43F5E',
      wingMemDarkBack: '#171238',
      wingMemMidBack: '#312E81',
      wingMemHiBack: '#4C1D95',
      wingMemDark: '#1E1B4B',
      wingMemMid: '#4C1D95',
      wingMemHi: '#7C3AED',
      wingVeinBack: '#38BDF8',
      wingVein: '#FDE047',
      wingBoneBack: '#312E81',
      wingBone: '#F59E0B',
      wingBoneHi: '#FEF08A',
      eyeOuter: '#9D174D',
      eyeMid: '#EC4899',
      eyeCore: '#38BDF8',
      eyePupil: '#09090B',
      eyePupilRim: '#FDE047',
      eyeSpec: '#FFFFFF',
      magicMain: '#F59E0B',
      magicHi: '#38BDF8',
      magicDark: '#312E81',
      magicGlow: 'rgba(245, 158, 11, 0.50)',
      bookCover: '#312E81',
      bookCoverDark: '#1E1B4B',
      bookTrim: '#FDE047',
      bookRuneA: '#38BDF8',
      bookRuneB: '#EC4899',
      kanji: '覇',
      beamOuter: '#7C3AED',
      beamMid: '#FDE047',
      beamCore: '#FFFFFF',
    },
  },
};

export interface PortalDragon10RenderArgs {
  kind: PortalDragon10Kind;
  ctx: CanvasRenderingContext2D;
  t: number;
  skin: RiderSkin;
  weapon: RiderWeapon;
  shield: RiderShield | null;
  pet: RiderPet | null;
  aura: RiderAura;
  skill: RiderSkill;
  enemy: MonsterSpecies;
  eyeSwordMode: 0 | 1 | 2;
}

export function renderPortalDragon10(args: PortalDragon10RenderArgs): void {
  const { kind, ctx, t, skin, weapon, shield, pet, aura, skill, enemy, eyeSwordMode } = args;
  const cfg = DRAGON_10_CONFIGS[kind];
  const pal = cfg.palette;
  const headCount = cfg.headCount ?? 1;
  const totalSec = PORTAL_DRAGON_10_DURATION_MS / 1000; // 14.0s
  ctx.imageSmoothingEnabled = false;

  // Dynamic camera shake matching Portal Dragon Annihilation timing
  let shakeX = 0;
  let shakeY = 0;
  const shakePow =
    t >= 5.6 && t < 8.8
      ? Math.sin(((t - 5.6) / 3.2) * Math.PI) * 5.0
      : t >= 11.0 && t < 13.7
      ? 9.5 + Math.sin(t * 92) * 3.5
      : 0;
  if (shakePow > 0) {
    shakeX = snap(Math.sin(t * 88) * shakePow, 2);
    shakeY = snap(Math.cos(t * 112) * shakePow * 0.72, 2);
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Always draw themed meteor sky backdrop matching Portal Dragon Annihilation!
  drawDarkPurpleMeteorBackdrop(ctx, t, t > 5.6 ? 1.25 : 1.0, pal);

  // =========================================================================
  // ACT 1 (0.00s – 1.40s): OVERDRIVE AWAKENING
  // =========================================================================
  if (t < 1.4) {
    const p = t / 1.4;
    const cx = HD_CW * 0.44;
    const cy = HD_CH * 0.52;

    for (let r = 0; r < 3; r++) {
      const wave = (t * 1.4 + r * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - wave) * 0.85;
      ctx.strokeStyle = r % 2 === 0 ? pal.magicMain : pal.magicHi;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 20, 60 + wave * 255, 26 + wave * 115, -0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const camScale = lerp(4.6, 5.9, easeOutCubic(p));
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy + 75));
    ctx.scale(camScale, camScale);
    drawRiderSprite(ctx, 0, -18, skin, weapon, t * 0.5, { aura, shield, eyeSwordMode });
    ctx.restore();

    drawPixelLightningHD(ctx, cx, cy + 40, cx - 190, cy - 60, Math.floor(t * 12), pal.magicMain, 5, 24);
    drawPixelLightningHD(ctx, cx, cy + 40, cx + 210, cy - 40, Math.floor(t * 12) + 5, pal.magicHi, 5, 24);

    const barX = Math.round(lerp(-440, 44, easeOutCubic(Math.min(1, p * 2.1))));
    pRect(ctx, barX, HD_CH - 154, 620, 86, 'rgba(10,3,22,0.88)');
    pRect(ctx, barX, HD_CH - 154, 14, 86, pal.magicMain);
    pRect(ctx, barX, HD_CH - 70, 620, 4, pal.magicHi);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px "Silkscreen", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('OVERDRIVE · 4-LEG DRAGON GATE', barX + 30, HD_CH - 114);
    ctx.fillStyle = pal.magicHi;
    ctx.font = 'bold 22px "Noto Sans JP", sans-serif';
    ctx.fillText(`${skill.kanji} ${skill.name.toUpperCase()}`, barX + 30, HD_CH - 82);
  }

  // =========================================================================
  // PANEL I (1.40s – 3.40s): INCANTATION — Themed Dragon Grimoire Opens
  // =========================================================================
  else if (t < 3.4) {
    const p = (t - 1.4) / 2.0;

    if (pet) {
      ctx.save();
      ctx.translate(104, HD_GROUND_Y - 26);
      ctx.scale(2.1, 2.1);
      drawPetSprite(ctx, 0, 0, pet, t, 1);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(195, HD_GROUND_Y - 48);
    ctx.scale(2.45, 2.45);
    drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 1 + Math.sin(t * 7) * 0.6,
      bodyLean: -0.1,
      headTilt: -0.18,
      backShoulder: -2.4,
      backElbow: 0.25,
      frontShoulder: -1.6 + easeOutCubic(p) * 0.4,
      frontElbow: 0.35,
      backHip: -0.25,
      backKnee: -0.2,
      frontHip: 0.3,
      frontKnee: -0.15,
      t,
      scarfIntensity: 1.5,
      auraColor: pal.magicMain,
      hideEquipment: true,
      handGlow: pal.magicHi,
    });
    ctx.restore();

    ctx.save();
    ctx.translate(770, HD_GROUND_Y - 62);
    ctx.scale(2.35, 2.35);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, {
      scale: enemy.isBoss ? 1.3 : 1.05,
    });
    ctx.restore();

    const bandH = lerp(24, 156, easeOutCubic(Math.min(1, p * 1.45)));
    ctx.fillStyle = pal.magicGlow;
    ctx.fillRect(0, Math.round(HD_CH * 0.45 - bandH / 2), HD_CW, Math.round(bandH));
    pRect(ctx, 0, Math.round(HD_CH * 0.45 - bandH * 0.48), HD_CW, 3, '#FFFFFF');
    pRect(ctx, 0, Math.round(HD_CH * 0.45 + bandH * 0.48), HD_CW, 3, '#FFFFFF');

    drawPixelGrimoire(ctx, HD_CW * 0.5, HD_CH * 0.45, Math.min(1, p * 1.15), t, pal);

    if (p > 0.45) {
      const rp = (p - 0.45) / 0.55;
      for (let i = 0; i < 6; i++) {
        const rx = HD_CW * 0.5 + Math.sin(t * 2 + i * 1.2) * 95;
        const ry = HD_CH * 0.45 - 20 - rp * 90 - (i % 3) * 24;
        ctx.globalAlpha = clamp01(1 - rp * 0.65);
        pRect(ctx, rx, ry, 8, 8, i % 2 === 0 ? pal.magicHi : pal.bellyHi);
      }
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`I · ${cfg.bookTitle}`, HD_CW * 0.5, 68);
  }

  // =========================================================================
  // PANEL II (3.40s – 5.60s): DIMENSIONAL PORTAL OPENS
  // =========================================================================
  else if (t < 5.6) {
    const p = (t - 3.4) / 2.2;
    const openScale = easeOutCubic(Math.min(1, p * 1.18));

    ctx.save();
    ctx.translate(825, HD_GROUND_Y - 58);
    ctx.scale(2.15, 2.15);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, {
      scale: enemy.isBoss ? 1.25 : 1.0,
    });
    ctx.restore();

    ctx.save();
    ctx.translate(168, HD_GROUND_Y - 48);
    ctx.scale(2.4, 2.4);
    const rig = drawRiggedRider(ctx, 0, 0, skin, {
      hipY: 2 + Math.sin(t * 6) * 0.5,
      bodyLean: 0.24,
      headTilt: -0.1,
      backShoulder: -0.45,
      backElbow: 0.9,
      frontShoulder: 1.52,
      frontElbow: 0.08,
      backHip: -0.35,
      backKnee: -0.25,
      frontHip: 0.42,
      frontKnee: -0.22,
      t,
      scarfIntensity: 1.85,
      auraColor: pal.magicMain,
      hideEquipment: true,
      handGlow: '#FFFFFF',
    });
    ctx.restore();

    const palmX = 168 + rig.rightHand.x * 2.4;
    const palmY = HD_GROUND_Y - 48 + rig.rightHand.y * 2.4;
    drawPixelLightningHD(ctx, palmX, palmY, 540, 236, Math.floor(t * 16), pal.magicMain, 6, 22, 6);

    for (let w = 0; w < 2; w++) {
      const rp = (t * 0.75 + w * 0.5) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - rp) * 0.55 * openScale;
      ctx.strokeStyle = w === 0 ? pal.magicMain : pal.magicHi;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(540, 236, 120 + rp * 180, 150 + rp * 210, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawRunicPortal(ctx, 540, 236, 156, 196, t * 0.9, openScale, pal);

    ctx.fillStyle = pal.magicHi;
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('II · DIMENSIONAL PORTAL OPENS', HD_CW * 0.5, 68);
  }

  // =========================================================================
  // PANEL III (5.60s – 8.80s): EXACT 4-LEGGED HD DRAGON EMERGES CLEANLY!
  // =========================================================================
  else if (t < 8.8) {
    const p = (t - 5.6) / 3.2;
    const emerge = easeInOutQuad(p);

    // Same majestic runic portal on center-left as Portal Dragon Annihilation
    drawRunicPortal(ctx, 355, 238, 174, 214, t * 1.15, 1, pal);

    ctx.save();
    ctx.translate(855, HD_GROUND_Y - 52);
    ctx.scale(2.0, 2.0);
    drawMonsterSprite(ctx, 0, 0, enemy, t * 0.5, {
      scale: enemy.isBoss ? 1.2 : 0.95,
    });
    ctx.restore();

    const dragX = lerp(225, 515, emerge);
    const dragY = lerp(262, 248, emerge) + Math.sin(t * 2.4) * 5;
    const wingOpen = clamp01((p - 0.18) / 0.65);
    const roarCycle = clamp01((p - 0.62) / 0.38);

    ctx.save();
    if (p < 0.52) {
      ctx.beginPath();
      ctx.rect(250, 0, HD_CW - 250, HD_CH);
      ctx.clip();
    }
    drawHdPixelDragon(
      ctx,
      {
        x: dragX,
        y: dragY,
        scale: lerp(0.84, 1.32, emerge),
        bodyLean: lerp(0.22, 0.02, emerge),
        neckCurve: lerp(0.45, 0.78, emerge),
        headAngle: lerp(-0.08, -0.18 * roarCycle + 0.04, emerge),
        jawOpen: lerp(0.2, 0.85, roarCycle) + Math.sin(t * 9) * 0.08,
        wingSpread: lerp(0.15, 1.0, easeOutCubic(wingOpen)),
        wingFlap: -0.12 + Math.sin(t * 3.1) * 0.16,
        tailCoil: lerp(0.5, 0.95, emerge),
        glowIntensity: lerp(0.65, 1.25, emerge),
        emergeClip: true,
        headCount,
      },
      t,
      pal
    );
    ctx.restore();

    for (let m = 0; m < 8; m++) {
      const ma = t * 1.8 + (Math.PI * 2 * m) / 8;
      const mx = 355 + Math.cos(ma) * 155;
      const my = 238 + Math.sin(ma) * 185;
      ctx.globalAlpha = 0.25 + Math.sin(t * 4 + m) * 0.12;
      pRect(ctx, mx - 14, my - 8, 28, 14, m % 2 === 0 ? pal.magicMain : pal.magicHi);
    }
    ctx.globalAlpha = 1;

    drawPixelLightningHD(ctx, 250, 145, dragX + 60, dragY - 70, Math.floor(t * 14), pal.magicMain, 6, 30);
    drawPixelLightningHD(ctx, 265, 345, dragX + 115, dragY + 35, Math.floor(t * 14) + 3, pal.magicHi, 5, 26);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      headCount === 3 ? 'III · 3-HEADED HYDRA EMERGES...' : 'III · ANCIENT DRAGON EMERGES...',
      HD_CW * 0.5,
      68
    );
  }

  // =========================================================================
  // PANEL IV (8.80s – 11.00s): MACRO EYE CLOSE-UP (EXACT SCALE ART + UNIQUE EYE COLOR!)
  // =========================================================================
  else if (t < 11.0) {
    const p = (t - 8.8) / 2.2;
    pRect(ctx, -20, -20, HD_CW + 40, HD_CH + 40, pal.skyFloor);

    const eyeCanvas = getEyeCloseUpCanvas(pal);
    const bandY = Math.round(HD_CH * 0.5 - 138);
    const zoomScale = lerp(0.92, 1.48, easeInOutQuad(p));

    ctx.save();
    ctx.translate(HD_CW * 0.5, HD_CH * 0.5);
    ctx.scale(zoomScale, zoomScale);
    ctx.translate(Math.sin(t * 2.5) * 3, Math.cos(t * 3.1) * 2);
    ctx.drawImage(eyeCanvas, -480, -130);

    const pupilW = lerp(16, 7.5, easeOutCubic(Math.min(1, p * 1.4)));
    pPoly(
      ctx,
      [[5, -54], [5 + pupilW, 2], [5, 58], [5 - pupilW, 2]],
      pal.eyePupil,
      pal.eyePupilRim,
      2
    );
    pRect(ctx, -32, -26, 20, 12, '#FFFFFF');
    pRect(ctx, 28, 14, 10, 8, pal.eyeCore);

    const eyeGlow = ctx.createRadialGradient(5, 2, 4, 5, 2, 155);
    eyeGlow.addColorStop(0, `rgba(255, 250, 220, ${0.28 + Math.sin(t * 8) * 0.1})`);
    eyeGlow.addColorStop(0.45, pal.magicGlow);
    eyeGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eyeGlow;
    ctx.fillRect(-200, -120, 400, 240);
    ctx.restore();

    pRect(ctx, 0, bandY - 10, HD_CW, 12, pal.magicMain);
    pRect(ctx, 0, bandY - 6, HD_CW, 4, '#FFFFFF');
    pRect(ctx, 0, bandY + 266, HD_CW, 12, pal.magicMain);
    pRect(ctx, 0, bandY + 270, HD_CW, 4, '#FFFFFF');

    ctx.fillStyle = pal.magicHi;
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('IV · DRAGON GAZE LOCKS ON TARGET', HD_CW * 0.5, bandY - 26);
  }

  // =========================================================================
  // PANEL V & VI (11.00s – 14.00s): UNIQUE SKILL FINISHER ON THE 4-LEG DRAGON!
  // =========================================================================
  else {
    const p = (t - 11.0) / (totalSec - 11.0);
    const beamShoot = easeOutCubic(Math.min(1, p * 4.5));

    // Anchor portal & glorious 4-legged dragon exactly like Portal Dragon Annihilation
    drawRunicPortal(ctx, 245, 245, 168, 208, t * 1.35, 1, pal);

    drawHdPixelDragon(
      ctx,
      {
        x: 345,
        y: 300,
        scale: 1.3,
        bodyLean: 0.14,
        neckCurve: 0.92,
        headAngle: 0.44,
        jawOpen: 0.96,
        wingSpread: 1.0,
        wingFlap: -0.22 + Math.sin(t * 22) * 0.08,
        tailCoil: 0.95,
        glowIntensity: 1.7,
        headCount,
      },
      t,
      pal
    );

    const beamOriginX = 486;
    const beamOriginY = 232;
    const impactX = 772;
    const impactY = HD_GROUND_Y - 26;
    const endX = lerp(beamOriginX, impactX + 55, beamShoot);
    const endY = lerp(beamOriginY, impactY + 22, beamShoot);

    // Draw enemy reaction (chopped for Emerald, crystalized for Glacier, scorched/exploded for others)
    if (kind === 'pdragon_emerald_tempest' && p > 0.35) {
      drawChoppedMonster(
        ctx,
        impactX,
        impactY - 38,
        enemy,
        t,
        { scale: (enemy.isBoss ? 1.35 : 1.05) * 2.25, hurt: true },
        4,
        clamp01((p - 0.35) / 0.65),
        '#6EE7B7'
      );
    } else if (p < 0.32) {
      ctx.save();
      ctx.translate(impactX + Math.sin(t * 95) * 4, impactY - 38);
      ctx.scale(2.35, 2.35);
      drawMonsterSprite(ctx, 0, 0, enemy, t, {
        scale: enemy.isBoss ? 1.35 : 1.05,
        hurt: true,
        silhouette: p > 0.14,
      });
      ctx.restore();
    } else if (kind !== 'pdragon_glacier_seraph' || p > 0.62) {
      const sp = (p - 0.32) / 0.68;
      for (let k = 0; k < 42; k++) {
        const ang = -Math.PI * 0.12 - (Math.PI * 0.76 * ((k * 37) % 100)) / 100;
        const spd = 135 + ((k * 61) % 270);
        const fx = impactX + Math.cos(ang) * spd * sp;
        const fy = impactY - 20 + Math.sin(ang) * spd * sp + sp * sp * 155;
        const sz = k % 4 === 0 ? 15 : k % 2 === 0 ? 10 : 6;
        ctx.globalAlpha = Math.max(0, 1 - sp * 0.9);
        pRect(
          ctx,
          fx,
          fy,
          sz,
          sz,
          k % 5 === 0 ? '#FFFFFF' : k % 3 === 0 ? pal.beamMid : pal.magicMain
        );
      }
      ctx.globalAlpha = 1;
    }

    // Core triple-layer dragon beam helper
    const drawMainBeam = (ox: number, oy: number, wMult = 1.0) => {
      const bw =
        (p < 0.85 ? 54 + Math.sin(t * 72) * 8 : lerp(56, 12, (p - 0.85) / 0.15)) * wMult;
      const ex = lerp(ox, impactX + 45, beamShoot);
      const ey = lerp(oy, impactY + 18, beamShoot);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.strokeStyle = pal.beamOuter;
      ctx.lineWidth = bw * 1.65;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = pal.beamMid;
      ctx.lineWidth = bw;
      ctx.stroke();

      ctx.strokeStyle = pal.beamCore;
      ctx.lineWidth = bw * 0.45;
      ctx.stroke();
      ctx.restore();
    };

    // ---- UNIQUE FINISHER VFX PER DRAGON ----
    // Note: Some dragons fire themed-color beams; others execute distinct NON-BEAM cinematic attacks!
    const drawBeamRings = () => {
      const beamAng = Math.atan2(endY - beamOriginY, endX - beamOriginX);
      for (let r = 0; r < 5; r++) {
        const f = (t * 2.5 + r * 0.2) % 1;
        const rx = lerp(beamOriginX, impactX, f);
        const ry = lerp(beamOriginY, impactY, f);
        ctx.save();
        ctx.globalAlpha = 0.85 * (1 - f * 0.35);
        ctx.strokeStyle = r % 2 === 0 ? '#FFFFFF' : pal.beamMid;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 14, 48, beamAng, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };

    if (kind === 'pdragon_solar_wyvern') {
      // NON-BEAM: Giant descending Solar Supernova Meteor + expanding sun-ring shockwaves!
      const dropP = easeOutCubic(Math.min(1, p * 2.2));
      const mx = lerp(610, impactX, dropP);
      const my = lerp(-110, impactY - 12, dropP);
      const mr = p < 0.45 ? lerp(58, 92, dropP) : lerp(92, 165, (p - 0.45) / 0.55);

      // Fiery meteor tail & solar streaks from sky
      for (let s = 0; s < 10; s++) {
        const sx = mx - 60 + s * 14;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = s % 2 === 0 ? '#F97316' : '#FEF08A';
        ctx.lineWidth = s % 3 === 0 ? 12 : 6;
        ctx.beginPath();
        ctx.moveTo(sx - 95, Math.max(-20, my - 210));
        ctx.lineTo(sx, my);
        ctx.stroke();
        ctx.restore();
      }
      // Blazing pixel sun-meteor core
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createRadialGradient(mx, my, 12, mx, my, mr * 1.45);
      sg.addColorStop(0, '#FFFFFF');
      sg.addColorStop(0.32, '#FEF08A');
      sg.addColorStop(0.68, '#F97316');
      sg.addColorStop(1, 'rgba(194,65,12,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(mx, my, mr * 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      pRect(ctx, mx - 34, my - 34, 68, 68, '#FACC15');
      pRect(ctx, mx - 20, my - 20, 40, 40, '#FFFFFF');
      // Expanding solar shockwave rings on impact
      if (p > 0.36) {
        for (let r = 0; r < 3; r++) {
          const rp = clamp01((p - 0.36 - r * 0.1) / 0.54);
          ctx.save();
          ctx.globalAlpha = 1 - rp;
          ctx.strokeStyle = r % 2 === 0 ? '#FEF08A' : '#F97316';
          ctx.lineWidth = 10 * (1 - rp * 0.6);
          ctx.beginPath();
          ctx.ellipse(impactX, impactY + 6, 40 + rp * 255, 16 + rp * 64, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      // Dragon mouth roar spark ring (no beam)
      drawPixelLightningHD(ctx, beamOriginX, beamOriginY, mx, my, Math.floor(t * 20), '#FDE047', 6, 18);
    } else if (kind === 'pdragon_abyss_leviathan') {
      // THEMED BEAM: Teal-aqua Hydro Helix Geyser Beam + crashing tsunami wave crests!
      drawMainBeam(beamOriginX, beamOriginY, 0.92);
      drawBeamRings();
      for (const sgn of [-1, 1]) {
        ctx.save();
        ctx.strokeStyle = sgn > 0 ? '#5EEAD4' : '#38BDF8';
        ctx.lineWidth = 10;
        ctx.beginPath();
        for (let k = 0; k <= 18; k++) {
          const f = k / 18;
          const bx = lerp(beamOriginX, endX, f);
          const by = lerp(beamOriginY, endY, f) + Math.sin(f * 14 - t * 18) * 32 * sgn;
          if (k === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.stroke();
        ctx.restore();
      }
      // Crashing pixel tsunami wall behind enemy
      for (let w = 0; w < 3; w++) {
        const wp = (p * 1.9 + w * 0.25) % 1;
        const wx = lerp(impactX - 180, impactX + 120, wp);
        const wh = 75 + Math.sin(t * 14 + w) * 18;
        pPoly(ctx, [[wx - 34, HD_GROUND_Y + 20], [wx - 8, HD_GROUND_Y - wh], [wx + 24, HD_GROUND_Y - wh * 0.65], [wx + 36, HD_GROUND_Y + 20]], 'rgba(6,182,212,0.58)', '#CCFBF1', 2);
      }
    } else if (kind === 'pdragon_storm_sovereign') {
      // NON-BEAM: 3-Headed Hydra Lightning Judgment — 3 colossal sky-to-ground bolts + mouth arcs!
      const boltX = [impactX - 66, impactX, impactX + 68];
      const boltCols = ['#FACC15', '#FFFFFF', '#A5B4FC'];
      for (let b = 0; b < 3; b++) {
        const flash = Math.sin(t * 36 + b * 2.1) > -0.35;
        if (flash) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = b === 1 ? 'rgba(255,255,255,0.22)' : 'rgba(250,204,21,0.22)';
          ctx.fillRect(boltX[b] - 24, 0, 48, impactY + 28);
          ctx.restore();
          drawPixelLightningHD(ctx, boltX[b] + Math.sin(t * 30 + b) * 18, 0, boltX[b], impactY + 12, Math.floor(t * 28) + b * 5, boltCols[b], 9, 28);
        }
      }
      // Three hydra heads channel crackling chain-lightning arcs directly into the storm pillar
      drawPixelLightningHD(ctx, 458, 174, impactX - 30, impactY - 52, Math.floor(t * 26), '#FACC15', 7, 22);
      drawPixelLightningHD(ctx, 505, 250, impactX + 30, impactY - 18, Math.floor(t * 26) + 3, '#A5B4FC', 7, 22);
      drawPixelLightningHD(ctx, 486, 224, impactX, impactY - 34, Math.floor(t * 26) + 7, '#FFFFFF', 7, 20);
      // Ground electrified shock rings
      for (let r = 0; r < 3; r++) {
        const rp = (t * 2.8 + r * 0.33) % 1;
        ctx.save();
        ctx.globalAlpha = 1 - rp;
        ctx.strokeStyle = r % 2 === 0 ? '#FACC15' : '#A5B4FC';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(impactX, impactY + 10, 30 + rp * 195, 10 + rp * 38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (kind === 'pdragon_emerald_tempest') {
      // NON-BEAM: Giant spinning Emerald Tornado Cyclone + razor wind crescents chopping enemy!
      for (let ring = 0; ring < 14; ring++) {
        const frac = ring / 13;
        const ry = lerp(impactY + 18, 42, frac);
        const rw = lerp(32, 148, frac) + Math.sin(t * 18 + ring * 0.7) * 14;
        const ox = Math.sin(t * 16 + ring * 0.65) * (10 + frac * 16);
        ctx.save();
        ctx.globalAlpha = lerp(0.88, 0.32, frac);
        ctx.strokeStyle = ring % 3 === 0 ? '#D1FAE5' : ring % 2 === 0 ? '#34D399' : '#059669';
        ctx.lineWidth = lerp(12, 5, frac);
        ctx.beginPath();
        ctx.ellipse(impactX + ox, ry, rw, 14 + frac * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // Razor wind crescents orbiting inward to slice target into 4 pieces
      for (let s = 0; s < 10; s++) {
        const sp = (p * 3.8 + s * 0.1) % 1;
        const sa = s * 0.63 + t * 5.2;
        const sx = impactX + Math.cos(sa) * lerp(230, 18, sp);
        const sy = impactY - 40 + Math.sin(sa) * lerp(150, 10, sp);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sa + Math.PI * 0.5);
        pPoly(ctx, [[-68, -6], [0, -24], [68, -6], [0, 6]], '#6EE7B7', '#FFFFFF', 2);
        ctx.restore();
      }
      // Gust trails flying out of dragon jaws
      for (let g = 0; g < 6; g++) {
        const gy = beamOriginY - 24 + g * 12;
        ctx.save();
        ctx.strokeStyle = g % 2 === 0 ? '#A7F3D0' : '#10B981';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(beamOriginX, gy);
        ctx.quadraticCurveTo((beamOriginX + impactX) * 0.5, gy + Math.sin(t * 22 + g) * 28, impactX - 30, impactY - 50 + g * 16);
        ctx.stroke();
        ctx.restore();
      }
    } else if (kind === 'pdragon_titan_behemoth') {
      // NON-BEAM: Lava fissures erupting + 7 colossal basalt monoliths slamming down!
      // Glowing magma ground fissure directly under enemy
      pRect(ctx, impactX - 180, impactY + 14, 360, 14, '#7C2D12');
      pRect(ctx, impactX - 155, impactY + 17, 310, 6, '#F97316');
      pRect(ctx, impactX - 110, impactY + 19, 220, 3, '#FEF08A');
      for (let f = 0; f < 5; f++) {
        const fx = impactX - 120 + f * 60;
        const fh = (36 + (f % 2) * 32) * easeOutCubic(Math.min(1, p * 2.5));
        pPoly(ctx, [[fx - 12, impactY + 18], [fx, impactY - fh], [fx + 12, impactY + 18]], '#F97316', '#FEF08A', 2);
      }
      // Colossal basalt monolith pillars smashing down sequentially from orbit
      for (let m = 0; m < 7; m++) {
        const dropP = clamp01((p - m * 0.055) / 0.30);
        const mx = impactX - 118 + m * 39;
        const my = lerp(-150, impactY + 18, easeOutCubic(dropP));
        pPoly(ctx, [[mx - 24, my - 68], [mx + 19, my - 74], [mx + 28, my + 24], [mx - 16, my + 30]], '#44403C', '#09090B', 3);
        pRect(ctx, mx - 10, my - 46, 16, 6, '#F97316');
        pRect(ctx, mx - 6, my - 22, 12, 4, '#FEF08A');
        if (dropP > 0.85) {
          pRect(ctx, mx - 34, impactY + 14, 68, 8, '#A8A29E');
        }
      }
    } else if (kind === 'pdragon_glacier_seraph') {
      // THEMED BEAM: Ice-cyan Frost Beam encasing enemy in crystal prism → shatters into 16 ice shards!
      drawMainBeam(beamOriginX, beamOriginY, 0.9);
      drawBeamRings();
      if (p < 0.60) {
        ctx.save();
        ctx.globalAlpha = 0.78;
        pPoly(
          ctx,
          [[impactX, impactY - 150], [impactX + 74, impactY - 62], [impactX + 52, impactY + 28], [impactX - 52, impactY + 28], [impactX - 74, impactY - 62]],
          '#38BDF8',
          '#FFFFFF',
          4
        );
        pPoly(ctx, [[impactX, impactY - 150], [impactX + 20, impactY - 52], [impactX - 30, impactY + 28]], '#E0F2FE');
        ctx.restore();
      } else {
        const sp = (p - 0.60) / 0.40;
        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * 2 * i) / 16;
          const dist = lerp(20, 260, sp);
          const ix = impactX + Math.cos(a) * dist;
          const iy = impactY - 35 + Math.sin(a) * dist;
          pPoly(ctx, [[ix, iy - 30], [ix + 14, iy], [ix, iy + 30], [ix - 14, iy]], i % 2 === 0 ? '#BAE6FD' : '#E0F2FE', '#FFFFFF', 2);
        }
      }
    } else if (kind === 'pdragon_void_specter') {
      // NON-BEAM: Collapsing Black Hole Singularity dragging debris inward → crimson-violet shockwave!
      const isCollapse = p < 0.56;
      const holeR = isCollapse ? lerp(115, 22, p / 0.56) : lerp(22, 245, (p - 0.56) / 0.44);
      // Swirling accretion disk rings pulling in dark-matter debris
      for (let i = 0; i < 22; i++) {
        const a = t * 5.2 + (Math.PI * 2 * i) / 22;
        const dist = isCollapse ? lerp(250, 28, (p * 1.8 + (i % 5) * 0.14) % 1) : lerp(28, 300, (p - 0.56) / 0.44);
        const dx = impactX + Math.cos(a) * dist;
        const dy = impactY - 32 + Math.sin(a) * dist * 0.55;
        pRect(ctx, dx - 6, dy - 6, 12, 12, i % 3 === 0 ? '#DC2626' : i % 2 === 0 ? '#E879F9' : '#9333EA');
      }
      ctx.save();
      ctx.strokeStyle = isCollapse ? '#E879F9' : '#EF4444';
      ctx.lineWidth = isCollapse ? 10 : 14 * (1 - (p - 0.56) / 0.44);
      ctx.beginPath();
      ctx.arc(impactX, impactY - 32, Math.max(8, holeR), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = isCollapse ? '#05010A' : 'rgba(232,121,249,0.42)';
      ctx.fill();
      ctx.restore();
      if (isCollapse) {
        drawPixelLightningHD(ctx, beamOriginX, beamOriginY, impactX, impactY - 32, Math.floor(t * 22), '#E879F9', 6, 20);
      }
    } else if (kind === 'pdragon_mecha_nova') {
      // THEMED BEAM: Cyan-pink Orbital Railgun Beam + twin satellite laser pillars + cyber reticle!
      drawMainBeam(beamOriginX, beamOriginY, 1.15);
      drawBeamRings();
      // Twin satellite orbital lasers
      for (const ox of [impactX - 78, impactX + 78]) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(34,211,238,0.45)';
        ctx.fillRect(ox - 10, 0, 20, impactY + 28);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(ox - 3, 0, 6, impactY + 28);
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(impactX, impactY - 30, 74 + Math.sin(t * 20) * 6, t * 3, t * 3 + Math.PI * 1.6);
      ctx.stroke();
      ctx.strokeStyle = '#EC4899';
      ctx.beginPath();
      ctx.arc(impactX, impactY - 30, 48, -t * 4, -t * 4 + Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    } else if (kind === 'pdragon_sakura_ryujin') {
      // NON-BEAM: Swirling Sakura Petal Hurricane + rapid pink katana slash scars across enemy!
      for (let i = 0; i < 64; i++) {
        const ang = t * 4.5 + i * 0.42;
        const rad = 24 + (i % 8) * 34;
        const px = impactX + Math.cos(ang) * rad * 1.35 + Math.sin(t * 3 + i) * 32;
        const py = impactY - 40 + Math.sin(ang * 1.3) * rad * 0.72;
        pPoly(ctx, [[px, py], [px + 12, py - 5], [px + 17, py + 4], [px + 4, py + 9]], i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#FBCFE8' : '#F472B6');
      }
      // Rapid crisp sakura petal slash scars crossing over the enemy
      const slashAngs = [-0.45, 0.38, -0.95, 0.85, -0.15];
      for (let s = 0; s < slashAngs.length; s++) {
        const sp = clamp01((p - s * 0.12) / 0.28);
        if (sp <= 0) continue;
        ctx.save();
        ctx.translate(impactX + (s - 2) * 18, impactY - 34 + (s % 2 === 0 ? -18 : 16));
        ctx.rotate(slashAngs[s]);
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, sp - 0.5) * 1.6);
        const len = 180 * easeOutCubic(Math.min(1, sp * 2.2));
        pPoly(ctx, [[-len, -3], [0, -10], [len, -3], [0, 8]], '#F472B6', '#FFFFFF', 2.5);
        ctx.restore();
      }
      // Dragon stream of drifting petals from jaws
      for (let j = 0; j < 20; j++) {
        const jf = (t * 2.2 + j * 0.05) % 1;
        const jx = lerp(beamOriginX, impactX, jf);
        const jy = lerp(beamOriginY, impactY - 35, jf) + Math.sin(jf * 12 + t * 8) * 24;
        pPoly(ctx, [[jx, jy], [jx + 10, jy - 4], [jx + 14, jy + 3], [jx + 4, jy + 7]], j % 2 === 0 ? '#FFFFFF' : '#FBCFE8');
      }
    } else {
      // THEMED BEAM (Prismatic Omega): Rainbow Prism Beam + 7 orbiting spectrum dragon spears diving!
      drawMainBeam(beamOriginX, beamOriginY, 1.0);
      drawBeamRings();
      const prismCols = ['#EF4444', '#F97316', '#FACC15', '#10B981', '#06B6D4', '#6366F1', '#EC4899'];
      for (let s = 0; s < 7; s++) {
        const sp = clamp01((p - s * 0.04) / 0.32);
        const startX = 430 + (s - 3) * 44;
        const startY = 76 + Math.abs(s - 3) * 18;
        ctx.save();
        ctx.strokeStyle = prismCols[s];
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(lerp(startX, impactX, easeOutCubic(sp)), lerp(startY, impactY - 25, easeOutCubic(sp)));
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
      }
    }

    if (beamShoot > 0.65) {
      const dr = 48 + p * 220;
      const dome = ctx.createRadialGradient(impactX, impactY, 8, impactX, impactY, dr);
      dome.addColorStop(0, `rgba(255,255,255,${Math.max(0, 1 - p * 0.45)})`);
      dome.addColorStop(0.4, pal.magicGlow);
      dome.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.arc(impactX, impactY, dr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cfg.finisherLabel, HD_CW * 0.5, 72);

    if (t > totalSec - 0.35) {
      ctx.fillStyle = `rgba(0,0,0,${(t - (totalSec - 0.35)) / 0.35})`;
      ctx.fillRect(-20, -20, HD_CW + 40, HD_CH + 40);
    }
  }

  ctx.restore();

  // Arcade letterbox matching Portal Dragon Annihilation
  const barH = Math.round(
    t < 0.25 ? lerp(0, 38, easeOutCubic(t / 0.25)) : t > totalSec - 0.3 ? lerp(38, 0, (t - (totalSec - 0.3)) / 0.3) : 38
  );
  pRect(ctx, 0, 0, HD_CW, barH, '#000000');
  pRect(ctx, 0, HD_CH - barH, HD_CW, barH, '#000000');
  if (barH >= 28) {
    pRect(ctx, 0, barH, HD_CW, 3, pal.magicMain);
    pRect(ctx, 0, HD_CH - barH - 3, HD_CW, 3, pal.magicMain);
  }
}
