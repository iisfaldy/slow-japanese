import type { CourseItem } from '../types/lms';
import {
  EXTRA_ARMORS_50,
  EXTRA_PORTAL_DRAGON_SKILLS_10,
  EXTRA_SHIELDS_30,
  EXTRA_WEAPONS_100,
} from './riderExpansionPack2';
import {
  EXTRA_ARMORS_PACK3,
  EXTRA_OVERRIDES_3,
  EXTRA_WEAPONS_PACK3,
} from './riderExpansionPack3';
import {
  EXTRA_ARMORS_PACK4,
  EXTRA_WEAPONS_PACK4,
} from './riderExpansionPack4';
import {
  EXTRA_ARMORS_BRAND_30,
  EXTRA_AURAS_20,
  EXTRA_ITCH_SWORD_WEAPONS,
} from './riderExpansionPack5';
import {
  EXTRA_OVERRIDES_20,
  EXTRA_SHIELDS_20,
} from './riderExpansionPack6';
import {
  EXTRA_ARMORS_PACK7,
  EXTRA_OVERRIDES_DARK_20,
} from './riderExpansionPack7';

export type RiderElement = 'none' | 'fire' | 'water' | 'river' | 'wood' | 'wind' | 'lightning' | 'earth';
export type RpgTier = 'KANA' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type PromptMode = 'hiragana' | 'katakana' | 'kanji' | 'jukugo';

export type MonsterSpriteKind =
  | 'jelly'
  | 'goblin'
  | 'dino'
  | 'tentacle'
  | 'shroom'
  | 'bot'
  | 'drone'
  | 'crab'
  | 'crow'
  | 'ghost'
  | 'golem'
  | 'dragon'
  | 'oni'
  | 'tengu'
  | 'shogun'
  | 'humanoid_slime'
  | 'humanoid_ghost'
  | 'humanoid_elemental'
  | 'another_rider'
  | 'spider'
  | 'big_fly'
  | 'dragonfly'
  | 'moth'
  | 'jp_yurei'
  | 'skeleton'
  | 'boss_arachne'
  | 'boss_beelzebub'
  | 'boss_dragonfly_lord'
  | 'boss_moth_seraph'
  | 'boss_yurei_empress'
  | 'boss_bone_shogun'
  | 'boss_lich_king'
  | 'boss_slime_colossus'
  | 'boss_daitengu'
  | 'boss_oni_warlord'
  | 'boss_kitsune_empress'
  | 'boss_hydra'
  | 'boss_mech_titan'
  | 'boss_scarab_emperor'
  | 'boss_thunder_raijin'
  | 'boss_void_emperor'
  | 'boss_seraph_warden'
  | 'boss_ghost_phantom';

export type AuraId =
  | 'aura-yellow'
  | 'aura-green'
  | 'aura-purple'
  | 'aura-red'
  | 'aura-blue'
  | 'aura-silver'
  | 'aura-rose'
  | 'aura-orange'
  | 'aura-cyan'
  | 'aura-void'
  | 'aura-black-purple'
  | 'aura-purple-black'
  | 'aura-ssj-crimson'
  | 'aura-ssj-broly'
  | 'aura-ssj-god-red'
  | 'aura-ssj-rose-dark'
  | 'aura-ssj-ego'
  | 'aura-ssj-blue-kaioken'
  | 'aura-ssj-gold-white'
  | 'aura-ssj-mint-teal'
  | 'aura-ssj-amber-flare'
  | 'aura-ssj-cobalt-thunder'
  | 'aura-ssj-eclipse-white'
  | 'aura-ssj-emerald-gold'
  | 'aura-ssj-magma-black'
  | 'aura-ssj-ice-crystal'
  | 'aura-ssj-neon-lime'
  | 'aura-ssj-sakura-gold'
  | 'aura-ssj-indigo-lightning'
  | 'aura-ssj-yellow-black';

export type ArenaBackgroundId =
  | 'auto'
  | 'savana'
  | 'city_overturned'
  | 'city_abandoned'
  | 'city_skyscrapers'
  | 'city_freeway'
  | 'city_neon_ruin';

export interface ArenaBackgroundOption {
  id: ArenaBackgroundId;
  name: string;
  jpName: string;
  subtitle: string;
  swatchTop: string;
  swatchBottom: string;
}

export const ARENA_BACKGROUNDS: ArenaBackgroundOption[] = [
  {
    id: 'savana',
    name: 'Savana Hills',
    jpName: '大草原',
    subtitle: 'Original bright Savana meadow hills',
    swatchTop: '#60A5FA',
    swatchBottom: '#65A30D',
  },
  {
    id: 'city_overturned',
    name: 'Flipped Cars',
    jpName: '廃車街',
    subtitle: 'Destroyed avenue with overturned cars',
    swatchTop: '#EA580C',
    swatchBottom: '#334155',
  },
  {
    id: 'city_abandoned',
    name: 'Dead Suburb',
    jpName: '廃屋区',
    subtitle: 'Abandoned houses & overgrown ruins',
    swatchTop: '#475569',
    swatchBottom: '#3F6212',
  },
  {
    id: 'city_skyscrapers',
    name: 'Shattered Towers',
    jpName: '崩壊ビル群',
    subtitle: 'Broken skyscrapers & smoke plumes',
    swatchTop: '#7F1D1D',
    swatchBottom: '#18181B',
  },
  {
    id: 'city_freeway',
    name: 'Wrecked Road',
    jpName: '崩落高速',
    subtitle: 'Collapsed overpass & cracked messy road',
    swatchTop: '#92400E',
    swatchBottom: '#44403C',
  },
  {
    id: 'city_neon_ruin',
    name: 'Broken Neon City',
    jpName: '廃墟霓虹街',
    subtitle: 'Tilted poles, puddles & shattered Tokyo neon',
    swatchTop: '#1E1B4B',
    swatchBottom: '#0F172A',
  },
];

export const DESTROYED_CITY_BG_CYCLE: Exclude<ArenaBackgroundId, 'auto'>[] = [
  'city_overturned',
  'city_abandoned',
  'city_skyscrapers',
  'city_freeway',
  'city_neon_ruin',
  'savana',
];

export function resolveMonsterArenaBg(
  speciesIdOrIndex: string | number,
  stageId = 1
): Exclude<ArenaBackgroundId, 'auto'> {
  if (typeof speciesIdOrIndex === 'number') {
    const idx = Math.abs(speciesIdOrIndex) % DESTROYED_CITY_BG_CYCLE.length;
    return DESTROYED_CITY_BG_CYCLE[idx];
  }
  let h = stageId * 17;
  for (let i = 0; i < speciesIdOrIndex.length; i++) {
    h = (h * 31 + speciesIdOrIndex.charCodeAt(i)) >>> 0;
  }
  return DESTROYED_CITY_BG_CYCLE[h % DESTROYED_CITY_BG_CYCLE.length];
}

export type UltimateKind =
  | 'exclusive'
  | 'darkness'
  | 'moon'
  | 'sun'
  | 'flame_breath'
  | 'thunder_breath'
  | 'flash_breath'
  | 'quirk'
  | 'kamehame'
  | 'meteor'
  | 'ice'
  | 'ryuki_vent'
  | 'inferno_palm'
  | 'white_dragon'
  | 'twin_rasengan'
  | 'genjutsu'
  | 'acid_cloud'
  | 'shrine'
  | 'hollow_purple'
  | 'cyclone'
  | 'blade_storm'
  | 'magma_punch'
  | 'chidori'
  | 'susanoo'
  | 'ultimate_dragon'
  | 'lightning_barrage'
  | 'rai_summon'
  | 'flash_bisect'
  | 'thunder_pillar'
  | 'volt_chariot'
  | 'twin_palm_crush'
  | 'earth_smash'
  | 'golem_charge'
  | 'boulder_rain'
  | 'earth_spikes'
  | 'dragon_rider_slash'
  | 'tsunami'
  | 'great_wind_chop'
  | 'hellfire_ash'
  | 'rock_orbit_barrage'
  | 'glacier_dragon_slash'
  | 'kirin'
  | 'portal_dragon'
  | 'planetary_devastation'
  | 'final_flash_3d'
  | 'starburst_gate'
  | 'getsuga_tensho'
  | 'ishida_arrow'
  | 'shinji_bankai'
  | 'ora_barrage'
  | 'subzero_fatality'
  | 'united_states_smash'
  | 'unlimited_void_3d'
  | 'thunder_god_flash'
  | 'excalibur_caliburn'
  | 'matrix_bullet_time'
  | 'five_dragon_wing_slash'
  | 'cero_espada'
  | 'kage_bunshin_barrage'
  | 'byakugan_twister'
  | 'compass_demon_fist'
  | 'spirit_bomb_galaxy'
  | 'king_crimson_erase'
  | 'gum_gum_bajrang'
  | 'orbital_icbm_swarm'
  | 'shadow_monarch_arise'
  | 'atomic_purple_flare'
  | 'celestial_meteor_sword'
  | 'chain_judgement_gate'
  | 'sonic_boom_overdrive'
  | 'crimson_flare_eclipse'
  | 'pdragon_solar_wyvern'
  | 'pdragon_abyss_leviathan'
  | 'pdragon_storm_sovereign'
  | 'pdragon_emerald_tempest'
  | 'pdragon_titan_behemoth'
  | 'pdragon_glacier_seraph'
  | 'pdragon_void_specter'
  | 'pdragon_mecha_nova'
  | 'pdragon_sakura_ryujin'
  | 'pdragon_chromatic_omega'
  | 'zolda_artillery_3d'
  | 'solar_ring_slash'
  | 'azure_icicle_13'
  | 'phantom_trio_blink'
  | 'obsidian_bull_dragon'
  | 'blackhole_singularity'
  | 'chrono_timestop'
  | 'supernova_flare'
  | 'leviathan_maelstrom'
  | 'asura_hundred_arms'
  | 'tectonic_cataclysm'
  | 'mirror_dimension_shatter'
  | 'cyber_orbital_barrage'
  | 'valkyrie_tempest_dive'
  | 'bloodmoon_crimson_rain'
  | 'prism_refraction_burst'
  | 'thunder_qilin_descent'
  | 'sakura_blossom_storm'
  | 'void_chains_execution'
  | 'phoenix_rebirth_dive'
  | 'shuriken_hurricane'
  | 'absolute_zero_coffin'
  | 'mach_golden_afterimage'
  | 'necro_soul_harvest'
  | 'cosmic_big_bang'
  | 'tsukuyomi_crimson_eye'
  | 'amaterasu_black_flames'
  | 'noir_ink_eclipse'
  | 'mirror_genjutsu_labyrinth'
  | 'shadow_puppet_dominion'
  | 'kaleido_mangekyo_vortex'
  | 'silent_crow_dispersion'
  | 'abyss_monochrome_void'
  | 'nightmare_clock_illusion'
  | 'eclipse_zero_fang'
  | 'zolda_giga_cannon_mk2'
  | 'dimension_rift_collapse'
  | 'gaia_world_tree_wrath'
  | 'colossal_titan_palm'
  | 'colossal_meteor_stomp'
  | 'dragon3d_crimson_bahamut'
  | 'dragon3d_frost_sovereign'
  | 'orbital_mecha_drop'
  | 'volcanic_gaia_eruption'
  | 'astral_portal_armada'
  | 'hands_of_nightmare'
  | 'chain_of_prison_realm'
  | 'water_refresh_jutsu';

export interface RiderAura {
  id: AuraId;
  name: string;
  jpName: string;
  subtitle: string;
  unlockHint: string;
  primaryColor: string;
  secondaryColor: string;
  lightningColor: string;
  auraStyle?: 'saiyan_flame' | 'dark_core_saiyan';
  atkMult: number;
  critBonus: number;
  defMult: number; // < 1 means take less damage
  skillMult: number;
  spRegenBonus: number;
  timerBonusMs: number;
  requiredStageCleared: number;
  requiredN5Complete?: boolean;
  requiredExamTaken?: boolean;
  unlockedByDefault?: boolean;
}

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type ItemCategory = 'stone' | 'gem' | 'relic' | 'core' | 'scroll';

export interface RpgItem {
  id: string;
  name: string;
  jpName: string;
  category: ItemCategory;
  rarity: ItemRarity;
  color: string;
  glyph: string;
  description: string;
  regionHint: string;
}

export type ArmorStyle =
  | 'rider'
  | 'leather'
  | 'chainmail'
  | 'knight_plate'
  | 'paladin_cobalt'
  | 'mage_coat'
  | 'cleric_white'
  | 'shadow_hood'
  | 'samurai_red'
  | 'kitsune_robe'
  | 'bat_wing'
  | 'horned_knight'
  | 'skull_reaper'
  | 'royal_cape'
  | 'cape_rider'
  | 'templar_cyan'
  | 'dark_lord'
  | 'dragon_knight'
  | 'cyber_mech'
  | 'angel_seraph'
  | 'pharaoh_sun'
  | 'frost_lich'
  | 'superior_four_horn'
  | 'dragon_wings'
  | 'angel_wings';

export type WeaponStyle =
  | 'fist'
  | 'sword_1h'
  | 'dual'
  | 'greatsword_2h'
  | 'ganjang_flame'
  | 'cursed_eye'
  | 'cursed_eye_classic'
  | 'bow'
  | 'axe'
  | 'pistol'
  | 'dual_pistol'
  | 'spear'
  | 'scythe'
  | 'eye_sword'
  | 'eye_axe'
  | 'eye_bow'
  | 'dark_lord_sword'
  | 'hammer'
  | 'katana_iaido'
  | 'staff'
  | 'whip_blade'
  | 'cannon'
  | 'claw'
  | 'trident'
  | 'chakram'
  | 'twin_dagger'
  | 'mace'
  | 'gauntlet';

export type BladeVariant =
  | 'eclipse_triangle'
  | 'eclipse_classic'
  | 'crystal_fork'
  | 'sabre'
  | 'serrated_void'
  | 'thorn_emerald'
  | 'frost_runeblade'
  | 'royal_jewel'
  | 'rainbow'
  | 'jagged_energy'
  | 'flamberge'
  | 'rapier'
  | 'katana'
  | 'claymore'
  | 'gear_greatsword'
  | 'axe_single'
  | 'axe_double'
  | 'axe_winged'
  | 'axe_skull'
  | 'axe_flame'
  | 'axe_crystal'
  | 'axe_saw'
  | 'bow_recurve'
  | 'spear_vortex'
  | 'spear_volt'
  | 'spear_glaive'
  | 'spear_diamond';

export type DragonVariant = 'cosmic' | 'cute' | 'castle' | 'horned' | 'wyvern' | 'frost';
export type HornStyle = 'twin_curved' | 'crown_tall' | 'stubby' | 'spiked';

export type PetSpecies =
  | 'shiba'
  | 'tabby'
  | 'golden'
  | 'poodle'
  | 'blue_cat'
  | 'pug'
  | 'terrier'
  | 'brown_pup'
  | 'mini_drake'
  | 'dragon_azure'
  | 'dragon_ember'
  | 'dragon_tempest'
  | 'dragon_obsidian'
  | 'dragon_emerald';

export interface RiderSkin {
  id: string;
  name: string;
  subtitle: string;
  unlockHint: string;
  armorStyle?: ArmorStyle;
  capeColor?: string;
  wingsColor?: string;
  hornColor?: string;
  requiredStageCleared: number;
  requiredKanaBoth?: boolean;
  requiredN5Complete?: boolean;
  requiredExamTaken?: boolean;
  bonusHp: number;
  bonusAtk: number;
  palette: {
    armorMain: string;
    armorShade: string;
    armorHighlight: string;
    suitDark: string;
    suitStripe: string;
    whiteTrim: string;
    visor: string;
    visorGlow: string;
    scarf: string;
    scarfShade: string;
    beltBand: string;
    aura?: string;
  };
}

export interface ForgeRecipe {
  gold: number;
  materials: Record<string, number>;
}

export type BladeAuraKind = 'slow_fire' | 'cursed_lightning' | 'both' | 'none';

export interface SpriteSheetWeaponMeta {
  src: string;
  cols: number;
  rows: number;
  col: number;
  row: number;
  cellW: number;
  cellH: number;
  frames?: number;
  angleOffset: number;
  tint?: string;
}

export interface RiderWeapon {
  id: string;
  name: string;
  mode: 'fist' | 'hiragana' | 'katakana' | 'bait_dual' | 'dual' | 'thunder';
  weaponStyle?: WeaponStyle;
  bladeVariant?: BladeVariant;
  bladeAura?: BladeAuraKind;
  spriteSheet?: SpriteSheetWeaponMeta;
  hasEye?: boolean;
  eyeColor?: string;
  animated?: boolean;
  isTwoHanded?: boolean;
  supportsModes?: boolean;
  source: 'starter' | 'trial' | 'course' | 'forge';
  rarity: ItemRarity;
  subtitle: string;
  unlockHint: string;
  requiredHiraganaWave1?: boolean;
  requiredHiraganaComplete?: boolean;
  requiredKatakanaComplete?: boolean;
  requiredBothKana?: boolean;
  recipe?: ForgeRecipe;
  atkBonus: number;
  critBonus: number;
  bladeLeftColor: string;
  bladeRightColor: string;
}

export interface RiderShield {
  id: string;
  name: string;
  jpName: string;
  rarity: ItemRarity;
  subtitle: string;
  blockPct: number; // e.g. 0.12 = 12% incoming damage reduction
  bonusHp: number;
  primaryColor: string;
  trimColor: string;
  emblemColor: string;
  animated?: boolean;
  shape:
    | 'none'
    | 'buckler'
    | 'kite'
    | 'tower'
    | 'rune'
    | 'wing'
    | 'dragon'
    | 'eye'
    | 'holo'
    | 'spiked'
    | 'aegis'
    | 'vortex'
    | 'phoenix'
    | 'mech_core'
    | 'skull_ward'
    | 'round_orb'
    | 'round_buckler'
    | 'huge_fortress'
    | 'huge_titan'
    | 'hand_gauntlet'
    | 'hand_claw';
}

export interface RiderPet {
  id: string;
  name: string;
  jpName: string;
  species: PetSpecies;
  rarity: ItemRarity;
  perkLabel: string;
  subtitle: string;
  healPerTurn: number;
  healOnCorrect: number;
  critBonus: number;
  blockBonus: number;
  gaugeBonus: number;
  atkBonus: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  isDragonPet?: boolean;
  beamColor?: string;
  beamAtk?: number;
}

export interface RiderSkill {
  id: string;
  kanji: string;
  reading: string;
  meaning: string;
  name: string;
  element: RiderElement;
  spCost: number;
  power: number;
  hits: number;
  effectLabel: string;
  color: string;
  accent: string;
  unlockHint: string;
  requiresN5Chapter: boolean;
  isExclusive?: boolean;
  ultimateKind?: UltimateKind;
  isCombo?: boolean;
  comboKind?: 'enpuu' | 'raiu' | 'shinryu' | 'jouki';
  secondaryColor?: string;
  cooldown?: number;
  statusEffect?: 'burn' | 'blind' | 'stun' | 'confusion' | 'drain' | 'heal_full';
  statusValue?: number;
  statusTurns?: number;
}

export interface MonsterSpecies {
  id: string;
  kind: MonsterSpriteKind;
  name: string;
  jpName: string;
  romaji: string;
  meaning: string;
  tier: RpgTier;
  islandId: number;
  areaId: number;
  regionIndex: number;
  isBoss?: boolean;
  hpBase: number;
  atkBase: number;
  weakness: RiderElement;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  badgeChar?: string;
  dragonVariant?: DragonVariant;
  hornStyle?: HornStyle;
  boss3dVariant?: 'skull' | 'obsidia';
  usesBeamAttack?: boolean;
  lore: string;
  guaranteedDropId?: string;
}

export interface BossStage {
  id: number;
  tier: RpgTier;
  chapter?: 1 | 2 | 3;
  islandId: number;
  islandIndexInTier: number;
  levelInTier: number;
  regionIndex: number;
  regionName: string;
  name: string;
  jpName: string;
  subtitle: string;
  theme: 'meadow' | 'foundry' | 'shrine' | 'torii' | 'castle';
  bossSpeciesId: string;
  totalWaves: number; // 3 for KANA/N5/N4, 5 for N3/N2/N1
  promptMode: PromptMode;
  weakness: RiderElement;
  promptPool: 'hiragana' | 'katakana' | 'elements' | 'mixed' | 'boss';
  rewardText: string;
  xpReward: number;
  goldReward: number;
  hpScale: number;
  atkScale: number;
  skyTop: string;
  skyBottom: string;
  groundTop: string;
  groundBottom: string;
  mapPos: { x: number; y: number };
}

export interface PromptDetailInfo {
  kanji: string;
  reading: string;
  romaji?: string;
  meaningId: string;
  jlpt?: string;
  usage?: string;
  exampleJp?: string;
  exampleRomaji?: string;
  exampleId?: string;
}

export interface BattlePrompt {
  question: string;
  hint: string;
  answer: string;
  options: string[];
  speakText: string;
  optionDetails?: Record<string, PromptDetailInfo>;
}

export interface CourseProgressSummary {
  totalDone: number;
  hiraganaDone: number;
  hiraganaTotal: number;
  hiraganaComplete: boolean;
  katakanaDone: number;
  katakanaTotal: number;
  katakanaComplete: boolean;
  bothKanaComplete: boolean;
  n5Done: number;
  n5Total: number;
  n5Complete: boolean;
  examTaken: boolean;
  exclusiveUnlocked: boolean;
}

export interface RpgSaveData {
  level: number;
  xp: number;
  gold: number;
  clearedStages: number[];
  areaWaveProgress: Record<number, number>;
  equippedSkinId: string;
  equippedWeaponId: string;
  equippedShieldId: string;
  equippedPetId: string;
  eyeSwordMode: 0 | 1 | 2;
  equippedAuraId: AuraId;
  selectedBackgroundId?: ArenaBackgroundId;
  unlockedTrialDual: boolean;
  craftedWeapons: string[];
  weaponUpgrades: Record<string, number>;
  inventory: Record<string, number>;
  bestCombo: number;
  totalWins: number;
  encounteredMonsters: string[];
  defeatedCounts: Record<string, number>;
}

export const TIER_ORDER: RpgTier[] = ['KANA', 'N5', 'N4', 'N3', 'N2', 'N1'];
export const RPG_SAVE_KEY = 'nihongoflash_rider_rpg_v2';

export const DEFAULT_RPG_SAVE: RpgSaveData = {
  level: 1,
  xp: 0,
  gold: 40,
  clearedStages: [],
  areaWaveProgress: {},
  equippedSkinId: 'paladin-cobalt',
  equippedWeaponId: 'cursed-eye-sword',
  equippedShieldId: 'shield-paladin',
  equippedPetId: 'pet-shiba',
  eyeSwordMode: 1,
  equippedAuraId: 'aura-yellow',
  selectedBackgroundId: 'auto',
  unlockedTrialDual: false,
  craftedWeapons: [],
  weaponUpgrades: {},
  inventory: {},
  bestCombo: 0,
  totalWins: 0,
  encounteredMonsters: [],
  defeatedCounts: {},
};

// ---------------------------------------------------------------------------
// 54 COLLECTIBLE RELICS, STONES, GEMS, SCROLLS & CORES (Deep Grinding!)
// ---------------------------------------------------------------------------
export const RPG_ITEMS: RpgItem[] = [
  // Common Stones & Monster Drops
  { id: 'pebble-iron', name: 'Iron Pebble', jpName: '鉄石', category: 'stone', rarity: 'common', color: '#94A3B8', glyph: '◆', description: 'Basic forging ore dropped by wild creatures.', regionHint: 'All Tiers' },
  { id: 'gel-slime', name: 'Slime Gel', jpName: 'スライム液', category: 'relic', rarity: 'common', color: '#38BDF8', glyph: '●', description: 'Springy jelly used to temper light blades.', regionHint: 'Kana / N5' },
  { id: 'fang-goblin', name: 'Goblin Fang', jpName: 'ゴブリンの牙', category: 'relic', rarity: 'common', color: '#84CC16', glyph: '▲', description: 'Sharp green tooth prized by apprentice smiths.', regionHint: 'Kana / N5' },
  { id: 'cap-shroom', name: 'Spore Cap', jpName: 'キノコの傘', category: 'relic', rarity: 'common', color: '#FB7185', glyph: '✿', description: 'Soft crimson cap glowing faintly with pollen.', regionHint: 'Kana / N5' },
  { id: 'stone-amber', name: 'Amber Stone', jpName: '琥珀石', category: 'stone', rarity: 'common', color: '#F59E0B', glyph: '◆', description: 'Warm golden mineral resonating with Kana power.', regionHint: 'Kana Isles' },
  { id: 'scrap-copper', name: 'Copper Scrap', jpName: '銅くず', category: 'stone', rarity: 'common', color: '#D97706', glyph: '▪', description: 'Industrial plating salvaged from factory bots.', regionHint: 'Katakana / N4' },
  { id: 'gear-mecha', name: 'Mecha Gear', jpName: '歯車', category: 'relic', rarity: 'common', color: '#64748B', glyph: '⚙', description: 'Precision cog still ticking inside your pack.', regionHint: 'Katakana / N4' },
  { id: 'shell-crab', name: 'Steel Shell', jpName: '鉄の殻', category: 'relic', rarity: 'common', color: '#EA580C', glyph: '◈', description: 'Riveted carapace segment from armored crabs.', regionHint: 'N4' },
  { id: 'stone-ash', name: 'Cinder Stone', jpName: '灰石', category: 'stone', rarity: 'common', color: '#78716C', glyph: '◆', description: 'Warm volcanic rock found around shrine paths.', regionHint: 'N5 / N3' },
  { id: 'feather-crow', name: 'Gale Feather', jpName: '風羽', category: 'relic', rarity: 'common', color: '#10B981', glyph: '❦', description: 'Weightless plume slicing gently through air.', regionHint: 'N4 / N3' },

  // New Kana & N5 Grind Relics
  { id: 'charm-vowel', name: 'Vowel Charm', jpName: '母音のお守り', category: 'relic', rarity: 'common', color: '#FDE047', glyph: '◎', description: 'Tiny woven amulet hummed with あいうえお.', regionHint: 'Hiragana Isle' },
  { id: 'brush-ink', name: 'Sumi Inkstick', jpName: '墨', category: 'relic', rarity: 'common', color: '#3F3F46', glyph: '▮', description: 'Fragrant calligraphy ink for Kana scrolls.', regionHint: 'Kana Isles' },
  { id: 'tag-katakana', name: 'Steel Tag', jpName: '片仮名札', category: 'relic', rarity: 'common', color: '#38BDF8', glyph: '▰', description: 'Engraved alloy plate from Katakana Isle.', regionHint: 'Katakana Isle' },
  { id: 'petal-sakura', name: 'Sakura Relic', jpName: '桜の花弁', category: 'relic', rarity: 'uncommon', color: '#F472B6', glyph: '❀', description: 'Ever-fresh blossom swept across N5 shrines.', regionHint: 'N5' },
  { id: 'scroll-n5', name: 'N5 Scroll', jpName: '五級巻物', category: 'scroll', rarity: 'uncommon', color: '#84CC16', glyph: '卷', description: 'Ancient brush scroll inscribed with N5 kanji.', regionHint: 'N5' },
  { id: 'beads-prayer', name: 'Shrine Beads', jpName: '数珠', category: 'relic', rarity: 'uncommon', color: '#F59E0B', glyph: '●', description: 'Warm wooden beads humming with focus.', regionHint: 'N5 / N4' },

  // Uncommon Gems & Relics
  { id: 'scale-dino', name: 'Dino Scale', jpName: '恐竜の鱗', category: 'relic', rarity: 'uncommon', color: '#65A30D', glyph: '◈', description: 'Tough ridged scale from fierce mini-dinosaurs.', regionHint: 'N5+' },
  { id: 'ink-kraken', name: 'Kraken Ink', jpName: 'タコ墨', category: 'relic', rarity: 'uncommon', color: '#3B82F6', glyph: '◉', description: 'Shimmering midnight ink brimming with tide force.', regionHint: 'N4+' },
  { id: 'ectoplasm', name: 'Spirit Mist', jpName: '霊の霧', category: 'relic', rarity: 'uncommon', color: '#A78BFA', glyph: '✦', description: 'Chilly glowing wisp left by wandering ghosts.', regionHint: 'N3+' },
  { id: 'rock-golem', name: 'Runed Brick', jpName: '符石', category: 'stone', rarity: 'uncommon', color: '#57534E', glyph: '■', description: 'Heavy carved slab bearing ancient elemental runes.', regionHint: 'N4+' },
  { id: 'gem-quartz', name: 'Kana Quartz', jpName: '仮名水晶', category: 'gem', rarity: 'uncommon', color: '#E2E8F0', glyph: '◇', description: 'Clear prism used in every weapon upgrade.', regionHint: 'All Tiers' },
  { id: 'shard-spark', name: 'Spark Shard', jpName: '雷片', category: 'stone', rarity: 'uncommon', color: '#FACC15', glyph: '⚡', description: 'Crackling yellow shard from coastal drones.', regionHint: 'N4+' },
  { id: 'ore-mithril', name: 'Silver Ore', jpName: '銀鉱石', category: 'stone', rarity: 'uncommon', color: '#CBD5E1', glyph: '◆', description: 'Mirror-bright ore forged into sharp edges.', regionHint: 'N4+' },
  { id: 'ember-dust', name: 'Ember Dust', jpName: '炎粉', category: 'stone', rarity: 'uncommon', color: '#FB923C', glyph: '✧', description: 'Sizzling ash that refuses to cool down.', regionHint: 'N3+' },

  // New N4–N2 Grind Relics & Scrolls
  { id: 'scroll-n4', name: 'N4 Scroll', jpName: '四級巻物', category: 'scroll', rarity: 'uncommon', color: '#38BDF8', glyph: '卷', description: 'Blue-ribbon scroll packed with N4 readings.', regionHint: 'N4' },
  { id: 'coin-koban', name: 'Old Koban', jpName: '古小判', category: 'relic', rarity: 'uncommon', color: '#EAB308', glyph: '⬬', description: 'Golden oval coin cherished by collectors.', regionHint: 'N4 / N3' },
  { id: 'mask-fox', name: 'Kitsune Mask', jpName: '狐面', category: 'relic', rarity: 'rare', color: '#F43F5E', glyph: '◈', description: 'Painted shrine mask granting razor focus.', regionHint: 'N4 / N3' },
  { id: 'fan-iron', name: 'Tessen War Fan', jpName: '鉄扇', category: 'relic', rarity: 'rare', color: '#64748B', glyph: '◗', description: 'Folded steel war fan carried by commanders.', regionHint: 'N3' },
  { id: 'scroll-n3', name: 'N3 Scroll', jpName: '三級巻物', category: 'scroll', rarity: 'rare', color: '#F97316', glyph: '卷', description: 'Crimson scroll unlocking intermediate Jukugo.', regionHint: 'N3' },
  { id: 'bell-suzu', name: 'Golden Suzu', jpName: '金鈴', category: 'relic', rarity: 'rare', color: '#FACC15', glyph: '◉', description: 'Chimes softly whenever a monster is weak.', regionHint: 'N3' },
  { id: 'pearl-tide', name: 'Abyss Pearl', jpName: '深海真珠', category: 'gem', rarity: 'rare', color: '#67E8F9', glyph: '●', description: 'Luminous pearl born beneath Storm Isles.', regionHint: 'N3 / N2' },
  { id: 'jade-magatama', name: 'Jade Magatama', jpName: '翡翠勾玉', category: 'relic', rarity: 'rare', color: '#22C55E', glyph: 'Comma', description: 'Sacred curved jewel of speed & wind.', regionHint: 'N3 / N2' },
  { id: 'scroll-n2', name: 'N2 Scroll', jpName: '二級巻物', category: 'scroll', rarity: 'epic', color: '#10B981', glyph: '卷', description: 'Emerald scroll packed with fierce N2 compounds.', regionHint: 'N2' },
  { id: 'orb-tempest', name: 'Tempest Orb', jpName: '嵐の宝珠', category: 'core', rarity: 'epic', color: '#14B8A6', glyph: '◎', description: 'Swirling wind sphere crackling with lightning.', regionHint: 'N2' },
  { id: 'talisman-ward', name: 'Ofuda Talisman', jpName: '御札', category: 'relic', rarity: 'rare', color: '#FEF3C7', glyph: '札', description: 'Paper ward inscribed against shadow curses.', regionHint: 'N2 / N1' },
  { id: 'mirror-bronze', name: 'Sacred Mirror', jpName: '神鏡', category: 'relic', rarity: 'epic', color: '#D97706', glyph: '◯', description: 'Ancient mirror reflecting hidden meanings.', regionHint: 'N2 / N1' },

  // Rare Elemental Gems
  { id: 'gem-ruby', name: 'Ember Ruby', jpName: '火紅玉', category: 'gem', rarity: 'rare', color: '#EF4444', glyph: '♦', description: 'Blazing red gem containing the essence of 火.', regionHint: 'N3+' },
  { id: 'gem-sapphire', name: 'Tide Sapphire', jpName: '水蒼玉', category: 'gem', rarity: 'rare', color: '#0EA5E9', glyph: '♦', description: 'Deep ocean sapphire resonating with 水 & 川.', regionHint: 'N4+' },
  { id: 'gem-emerald', name: 'Gale Emerald', jpName: '風翠玉', category: 'gem', rarity: 'rare', color: '#22C55E', glyph: '♦', description: 'Crisp forest emerald pulsing with 木 & 風.', regionHint: 'N2+' },
  { id: 'gem-topaz', name: 'Volt Topaz', jpName: '電黄玉', category: 'gem', rarity: 'rare', color: '#FFD21E', glyph: '♦', description: 'High-voltage golden gem tuned for N-Bolt gear.', regionHint: 'N4+' },
  { id: 'horn-oni', name: 'Oni Horn', jpName: '鬼の角', category: 'relic', rarity: 'rare', color: '#DC2626', glyph: '▲', description: 'Broken horn from a fierce Ember Oni boss.', regionHint: 'N3 Bosses' },
  { id: 'plume-tengu', name: 'Tengu Crest', jpName: '天狗の羽', category: 'relic', rarity: 'rare', color: '#059669', glyph: '❧', description: 'Sacred wind-commanding feather.', regionHint: 'N2 Bosses' },

  // Epic N2–N1 Cores & Gems
  { id: 'gem-amethyst', name: 'Void Amethyst', jpName: '闇紫玉', category: 'gem', rarity: 'epic', color: '#9333EA', glyph: '◆', description: 'Shadow-infused crystal from N1 realms.', regionHint: 'N1' },
  { id: 'gem-moon', name: 'Moon Crystal', jpName: '月結晶', category: 'gem', rarity: 'epic', color: '#C084FC', glyph: '☾', description: 'Pale silver crystal reflecting forgotten kanji.', regionHint: 'N2 / N1' },
  { id: 'heart-dragon', name: 'Dragon Heart', jpName: '竜の心核', category: 'core', rarity: 'epic', color: '#F97316', glyph: '❤', description: 'Fiercely warm core harvested from apex dragons.', regionHint: 'N2 / N1 Bosses' },
  { id: 'core-obsidian', name: 'Obsidian Core', jpName: '黒曜核', category: 'core', rarity: 'epic', color: '#3F3F46', glyph: '⬢', description: 'Ultra-dense dark mineral for final-tier blades.', regionHint: 'N1' },
  { id: 'scroll-n1', name: 'N1 Grand Scroll', jpName: '一級秘伝書', category: 'scroll', rarity: 'legendary', color: '#C084FC', glyph: '極', description: 'Master secret scroll holding N1 Jukugo lore.', regionHint: 'N1' },
  { id: 'ash-phoenix', name: 'Phoenix Ash', jpName: '鳳凰の灰', category: 'relic', rarity: 'epic', color: '#FB7185', glyph: '✧', description: 'Warm scarlet embers of endless rebirth.', regionHint: 'N1' },
  { id: 'crown-eclipse', name: 'Eclipse Shard', jpName: '蝕の破片', category: 'core', rarity: 'epic', color: '#7E22CE', glyph: '◐', description: 'Dark metallic sliver chipped off the Crown.', regionHint: 'N1' },
  { id: 'sigil-kanji', name: 'Kanji Sigil', jpName: '漢字紋章', category: 'relic', rarity: 'legendary', color: '#FFD21E', glyph: '漢', description: 'Golden emblem granted to true reading masters.', regionHint: 'N1 Bosses' },

  // Legendary End-game Relics
  { id: 'seal-shogun', name: 'Shogun Seal', jpName: '将軍の印', category: 'core', rarity: 'legendary', color: '#FACC15', glyph: '♛', description: 'Imperial crest surrendered by the N1 Kanji Shogun.', regionHint: 'Lv.135 Boss' },
  { id: 'gem-star', name: 'Star Diamond', jpName: '星金剛石', category: 'gem', rarity: 'legendary', color: '#FEF08A', glyph: '★', description: 'Radiant prism forged from pure N-Bolt stardust.', regionHint: 'N1 Bosses' },
  { id: 'core-nbolt', name: 'Prime N-Bolt', jpName: '雷極コア', category: 'core', rarity: 'legendary', color: '#F59E0B', glyph: '⚡', description: 'Infinite energy relic resonating with the Rider Belt.', regionHint: 'N1 Final Island' },
  { id: 'chalice-dawn', name: 'Dawn Relic', jpName: '暁の聖杯', category: 'relic', rarity: 'legendary', color: '#FB923C', glyph: '❖', description: 'Mythic trophy celebrating 0→N1 mastery.', regionHint: 'N1 Bosses' },
];

export const ITEM_BY_ID: Record<string, RpgItem> = Object.fromEntries(
  RPG_ITEMS.map((item) => [item.id, item])
);

// Fix glyph cleanly for Jade Magatama
if (ITEM_BY_ID['jade-magatama']) ITEM_BY_ID['jade-magatama'].glyph = '☯';

// ---------------------------------------------------------------------------
// RIDER SKINS
// ---------------------------------------------------------------------------
export const RIDER_SKINS: RiderSkin[] = [
  {
    id: 'flash-base',
    name: 'Flash Rider',
    subtitle: 'Basic yellow-black honeycomb armor & crimson visor.',
    unlockHint: 'Default suit',
    requiredStageCleared: 0,
    bonusHp: 0,
    bonusAtk: 0,
    palette: {
      armorMain: '#FFD21E',
      armorShade: '#D98E04',
      armorHighlight: '#FFF2A6',
      suitDark: '#171717',
      suitStripe: '#F4F4F5',
      whiteTrim: '#FFFFFF',
      visor: '#DC2626',
      visorGlow: '#FCA5A5',
      scarf: '#FACC15',
      scarfShade: '#CA8A04',
      beltBand: '#DC2626',
    },
  },
  {
    id: 'azure-katakana',
    name: 'Torrent Form',
    subtitle: 'Cyan-silver plating unlocked after mastering both Kana scripts.',
    unlockHint: 'Complete Hiragana + Katakana chapters (or Clear Kana Lv.10)',
    requiredStageCleared: 10,
    requiredKanaBoth: true,
    bonusHp: 32,
    bonusAtk: 10,
    palette: {
      armorMain: '#38BDF8',
      armorShade: '#0369A1',
      armorHighlight: '#E0F2FE',
      suitDark: '#0F172A',
      suitStripe: '#E2E8F0',
      whiteTrim: '#F8FAFC',
      visor: '#FACC15',
      visorGlow: '#FEF08A',
      scarf: '#22D3EE',
      scarfShade: '#0E7490',
      beltBand: '#0EA5E9',
      aura: '#38BDF8',
    },
  },
  {
    id: 'crimson-blaze',
    name: 'Blaze Form',
    subtitle: 'Fiery red-gold armor forged across N5 & N4 realms.',
    unlockHint: 'Clear N5 (Lv.35)',
    requiredStageCleared: 35,
    bonusHp: 68,
    bonusAtk: 22,
    palette: {
      armorMain: '#F97316',
      armorShade: '#B91C1C',
      armorHighlight: '#FED7AA',
      suitDark: '#1C1917',
      suitStripe: '#FFD21E',
      whiteTrim: '#FFFBEB',
      visor: '#22D3EE',
      visorGlow: '#A5F3FC',
      scarf: '#EF4444',
      scarfShade: '#991B1B',
      beltBand: '#FFD21E',
      aura: '#FB923C',
    },
  },
  {
    id: 'gale-emerald',
    name: 'Gale Form',
    subtitle: 'Swift emerald-gold armor attuned to N5/N3 mastery.',
    unlockHint: 'Complete N5 chapter (or Clear N3 Lv.85)',
    requiredStageCleared: 85,
    requiredN5Complete: true,
    bonusHp: 110,
    bonusAtk: 36,
    palette: {
      armorMain: '#22C55E',
      armorShade: '#15803D',
      armorHighlight: '#DCFCE7',
      suitDark: '#111827',
      suitStripe: '#FEF08A',
      whiteTrim: '#FFFFFF',
      visor: '#F59E0B',
      visorGlow: '#FDE68A',
      scarf: '#4ADE80',
      scarfShade: '#166534',
      beltBand: '#FACC15',
      aura: '#4ADE80',
    },
  },
  {
    id: 'paladin-cobalt',
    name: 'Paladin Plate',
    subtitle: 'Silver-blue knight armor with gold pauldrons & tower-shield poise.',
    unlockHint: 'Playable now',
    armorStyle: 'paladin_cobalt',
    requiredStageCleared: 0,
    bonusHp: 55,
    bonusAtk: 16,
    palette: {
      armorMain: '#93C5FD',
      armorShade: '#1D4ED8',
      armorHighlight: '#F8FAFC',
      suitDark: '#1E293B',
      suitStripe: '#FACC15',
      whiteTrim: '#E2E8F0',
      visor: '#FACC15',
      visorGlow: '#FEF08A',
      scarf: '#3B82F6',
      scarfShade: '#1E3A8A',
      beltBand: '#EAB308',
    },
  },
  {
    id: 'knight-steel',
    name: 'Silver Knight',
    subtitle: 'Crisp full-plate steel helm & tabard ready for sword-and-shield duels.',
    unlockHint: 'Playable now',
    armorStyle: 'knight_plate',
    requiredStageCleared: 0,
    bonusHp: 48,
    bonusAtk: 14,
    palette: {
      armorMain: '#CBD5E1',
      armorShade: '#475569',
      armorHighlight: '#FFFFFF',
      suitDark: '#1E293B',
      suitStripe: '#F59E0B',
      whiteTrim: '#F1F5F9',
      visor: '#0EA5E9',
      visorGlow: '#BAE6FD',
      scarf: '#64748B',
      scarfShade: '#334155',
      beltBand: '#D97706',
    },
  },
  {
    id: 'leather-ranger',
    name: 'Ranger Leather',
    subtitle: 'Rugged fur-lined brown leather vest with cross-strap belt.',
    unlockHint: 'Playable now',
    armorStyle: 'leather',
    requiredStageCleared: 0,
    bonusHp: 22,
    bonusAtk: 10,
    palette: {
      armorMain: '#92400E',
      armorShade: '#451A03',
      armorHighlight: '#FDE68A',
      suitDark: '#292524',
      suitStripe: '#D6D3D1',
      whiteTrim: '#FEF3C7',
      visor: '#4ADE80',
      visorGlow: '#DCFCE7',
      scarf: '#B45309',
      scarfShade: '#78350F',
      beltBand: '#EAB308',
    },
  },
  {
    id: 'chainmail-guard',
    name: 'Chainmail Guard',
    subtitle: 'Woven steel rings buckled tight over agile scouting tunics.',
    unlockHint: 'Playable now',
    armorStyle: 'chainmail',
    requiredStageCleared: 0,
    bonusHp: 30,
    bonusAtk: 12,
    palette: {
      armorMain: '#94A3B8',
      armorShade: '#334155',
      armorHighlight: '#E2E8F0',
      suitDark: '#18181B',
      suitStripe: '#A1A1AA',
      whiteTrim: '#F4F4F5',
      visor: '#F59E0B',
      visorGlow: '#FDE68A',
      scarf: '#78716C',
      scarfShade: '#44403C',
      beltBand: '#78350F',
    },
  },
  {
    id: 'samurai-crimson',
    name: 'Crimson Samurai',
    subtitle: 'Lacquered red-gold lamellar armor & horned kabuto crest.',
    unlockHint: 'Playable now',
    armorStyle: 'samurai_red',
    requiredStageCleared: 0,
    bonusHp: 62,
    bonusAtk: 24,
    palette: {
      armorMain: '#DC2626',
      armorShade: '#7F1D1D',
      armorHighlight: '#FACC15',
      suitDark: '#1C1917',
      suitStripe: '#FDE047',
      whiteTrim: '#FEF3C7',
      visor: '#FACC15',
      visorGlow: '#FFFFFF',
      scarf: '#B91C1C',
      scarfShade: '#450A0A',
      beltBand: '#FACC15',
      aura: '#FB923C',
    },
  },
  {
    id: 'shadow-hood',
    name: 'Blood Hood',
    subtitle: 'Obsidian hooded cloak trimmed in crimson & forged gold.',
    unlockHint: 'Playable now',
    armorStyle: 'shadow_hood',
    requiredStageCleared: 0,
    bonusHp: 50,
    bonusAtk: 28,
    palette: {
      armorMain: '#27272A',
      armorShade: '#09090B',
      armorHighlight: '#EF4444',
      suitDark: '#09090B',
      suitStripe: '#DC2626',
      whiteTrim: '#FACC15',
      visor: '#EF4444',
      visorGlow: '#FCA5A5',
      scarf: '#DC2626',
      scarfShade: '#450A0A',
      beltBand: '#DC2626',
      aura: '#9333EA',
    },
  },
  {
    id: 'mage-arcane',
    name: 'Arcane Battlemage',
    subtitle: 'Sapphire rune-woven longcoat stitched for high-speed casts.',
    unlockHint: 'Playable now',
    armorStyle: 'mage_coat',
    requiredStageCleared: 0,
    bonusHp: 38,
    bonusAtk: 25,
    palette: {
      armorMain: '#2563EB',
      armorShade: '#1E3A8A',
      armorHighlight: '#67E8F9',
      suitDark: '#0F172A',
      suitStripe: '#93C5FD',
      whiteTrim: '#E0F2FE',
      visor: '#38BDF8',
      visorGlow: '#FFFFFF',
      scarf: '#1D4ED8',
      scarfShade: '#172554',
      beltBand: '#0EA5E9',
    },
  },
  {
    id: 'cleric-dawn',
    name: 'Dawn Cleric',
    subtitle: 'Radiant ivory & teal sanctuary robe blessed with healing grace.',
    unlockHint: 'Playable now',
    armorStyle: 'cleric_white',
    requiredStageCleared: 0,
    bonusHp: 72,
    bonusAtk: 14,
    palette: {
      armorMain: '#E0F2FE',
      armorShade: '#0284C7',
      armorHighlight: '#FFFFFF',
      suitDark: '#1E3A8A',
      suitStripe: '#2DD4BF',
      whiteTrim: '#FFFFFF',
      visor: '#2DD4BF',
      visorGlow: '#CCFBF1',
      scarf: '#38BDF8',
      scarfShade: '#0369A1',
      beltBand: '#B45309',
    },
  },
  {
    id: 'kitsune-mystic',
    name: 'Kitsune Mask',
    subtitle: 'Spirit shrine fox mask paired with flowing crimson-gold robes.',
    unlockHint: 'Playable now',
    armorStyle: 'kitsune_robe',
    requiredStageCleared: 0,
    bonusHp: 46,
    bonusAtk: 26,
    palette: {
      armorMain: '#F1F5F9',
      armorShade: '#94A3B8',
      armorHighlight: '#FFFFFF',
      suitDark: '#7F1D1D',
      suitStripe: '#FACC15',
      whiteTrim: '#FFFFFF',
      visor: '#EF4444',
      visorGlow: '#FECACA',
      scarf: '#DC2626',
      scarfShade: '#7F1D1D',
      beltBand: '#FACC15',
    },
  },
  {
    id: 'overdrive-gold',
    name: 'Overdrive Gold',
    subtitle: 'Radiant gold-white exclusive form of a true JLPT challenger.',
    unlockHint: 'Playable now',
    armorStyle: 'rider',
    requiredStageCleared: 135,
    requiredExamTaken: true,
    bonusHp: 120,
    bonusAtk: 42,
    palette: {
      armorMain: '#FDE047',
      armorShade: '#B45309',
      armorHighlight: '#FFFFFF',
      suitDark: '#FFFFFF',
      suitStripe: '#FFD21E',
      whiteTrim: '#18181B',
      visor: '#EF4444',
      visorGlow: '#FECACA',
      scarf: '#FFD21E',
      scarfShade: '#A16207',
      beltBand: '#18181B',
      aura: '#FDE047',
    },
  },
  // --- 20 NEW ARMOR SUITS ---
  {
    id: 'bat-dark-knight',
    name: 'Nightwing Dread',
    subtitle: 'Obsidian bat-winged dark knight with silver cross crest.',
    unlockHint: 'Playable now',
    armorStyle: 'bat_wing',
    wingsColor: '#0F172A',
    hornColor: '#1E293B',
    requiredStageCleared: 0,
    bonusHp: 96,
    bonusAtk: 38,
    palette: {
      armorMain: '#1E293B',
      armorShade: '#09090B',
      armorHighlight: '#94A3B8',
      suitDark: '#020617',
      suitStripe: '#38BDF8',
      whiteTrim: '#BAE6FD',
      visor: '#38BDF8',
      visorGlow: '#FFFFFF',
      scarf: '#0F172A',
      scarfShade: '#020617',
      beltBand: '#78350F',
      aura: '#38BDF8',
    },
  },
  {
    id: 'azure-templar',
    name: 'Azure Halberdier',
    subtitle: 'Teal-clad masked sanctuary knight carrying mystic balance.',
    unlockHint: 'Playable now',
    armorStyle: 'templar_cyan',
    capeColor: '#0F766E',
    requiredStageCleared: 0,
    bonusHp: 74,
    bonusAtk: 28,
    palette: {
      armorMain: '#14B8A6',
      armorShade: '#115E59',
      armorHighlight: '#CCFBF1',
      suitDark: '#1E293B',
      suitStripe: '#5EEAD4',
      whiteTrim: '#F8FAFC',
      visor: '#0F172A',
      visorGlow: '#5EEAD4',
      scarf: '#0F766E',
      scarfShade: '#042F2E',
      beltBand: '#D97706',
    },
  },
  {
    id: 'violet-bat-knight',
    name: 'Twilight Bat Sentinel',
    subtitle: 'Pointed twin-ear obsidian helm with deep indigo twilight cloak.',
    unlockHint: 'Playable now',
    armorStyle: 'bat_wing',
    wingsColor: '#1E1B4B',
    hornColor: '#312E81',
    requiredStageCleared: 0,
    bonusHp: 82,
    bonusAtk: 32,
    palette: {
      armorMain: '#334155',
      armorShade: '#0F172A',
      armorHighlight: '#A5B4FC',
      suitDark: '#09090B',
      suitStripe: '#67E8F9',
      whiteTrim: '#E0E7FF',
      visor: '#38BDF8',
      visorGlow: '#BAE6FD',
      scarf: '#1E1B4B',
      scarfShade: '#09051A',
      beltBand: '#B45309',
    },
  },
  {
    id: 'golden-horn-sentinel',
    name: 'Gilded Horn Warden',
    subtitle: 'Midnight armor crowned by twin curved golden bull horns.',
    unlockHint: 'Playable now',
    armorStyle: 'horned_knight',
    capeColor: '#312E81',
    hornColor: '#FACC15',
    requiredStageCleared: 0,
    bonusHp: 88,
    bonusAtk: 30,
    palette: {
      armorMain: '#1E293B',
      armorShade: '#0F172A',
      armorHighlight: '#FDE047',
      suitDark: '#09090B',
      suitStripe: '#FACC15',
      whiteTrim: '#FEF08A',
      visor: '#FACC15',
      visorGlow: '#FFFFFF',
      scarf: '#312E81',
      scarfShade: '#1E1B4B',
      beltBand: '#EAB308',
    },
  },
  {
    id: 'ivory-cloak-monk',
    name: 'Silent Ivory Hood',
    subtitle: 'Porcelain mask hidden inside a deep emerald-teal mantle.',
    unlockHint: 'Playable now',
    armorStyle: 'shadow_hood',
    capeColor: '#115E59',
    requiredStageCleared: 0,
    bonusHp: 78,
    bonusAtk: 26,
    palette: {
      armorMain: '#E2E8F0',
      armorShade: '#64748B',
      armorHighlight: '#FFFFFF',
      suitDark: '#134E4A',
      suitStripe: '#FACC15',
      whiteTrim: '#F1F5F9',
      visor: '#0F172A',
      visorGlow: '#99F6E4',
      scarf: '#115E59',
      scarfShade: '#042F2E',
      beltBand: '#B45309',
    },
  },
  {
    id: 'cobalt-mask-marshal',
    name: 'Cobalt Visage Marshal',
    subtitle: 'Luminous blue faceplate & gold-trimmed midnight mantle.',
    unlockHint: 'Playable now',
    armorStyle: 'templar_cyan',
    capeColor: '#1E1B4B',
    requiredStageCleared: 0,
    bonusHp: 84,
    bonusAtk: 31,
    palette: {
      armorMain: '#38BDF8',
      armorShade: '#0369A1',
      armorHighlight: '#E0F2FE',
      suitDark: '#0F172A',
      suitStripe: '#FACC15',
      whiteTrim: '#FACC15',
      visor: '#0284C7',
      visorGlow: '#E0F2FE',
      scarf: '#1E1B4B',
      scarfShade: '#09090B',
      beltBand: '#FACC15',
    },
  },
  {
    id: 'amethyst-warden',
    name: 'Amethyst Duelist',
    subtitle: 'Lavender mask armor draped in regal twilight purple.',
    unlockHint: 'Playable now',
    armorStyle: 'templar_cyan',
    capeColor: '#581C87',
    requiredStageCleared: 0,
    bonusHp: 76,
    bonusAtk: 34,
    palette: {
      armorMain: '#A78BFA',
      armorShade: '#4C1D95',
      armorHighlight: '#EDE9FE',
      suitDark: '#18181B',
      suitStripe: '#FACC15',
      whiteTrim: '#DDD6FE',
      visor: '#1E1B4B',
      visorGlow: '#C4B5FD',
      scarf: '#6B21A8',
      scarfShade: '#3B0764',
      beltBand: '#CA8A04',
    },
  },
  {
    id: 'obsidian-horn-lord',
    name: 'Crimsonhorn Dreadlord',
    subtitle: 'Heavy horned black-iron plate with torn blood-red cloak.',
    unlockHint: 'Playable now',
    armorStyle: 'horned_knight',
    capeColor: '#B91C1C',
    hornColor: '#94A3B8',
    requiredStageCleared: 0,
    bonusHp: 108,
    bonusAtk: 40,
    palette: {
      armorMain: '#3F3F46',
      armorShade: '#18181B',
      armorHighlight: '#D4D4D8',
      suitDark: '#09090B',
      suitStripe: '#EF4444',
      whiteTrim: '#F8FAFC',
      visor: '#EF4444',
      visorGlow: '#FCA5A5',
      scarf: '#B91C1C',
      scarfShade: '#450A0A',
      beltBand: '#B45309',
      aura: '#EF4444',
    },
  },
  {
    id: 'royal-cape-hero',
    name: 'Azure Vanguard Knight',
    subtitle: 'Shining steel knight with golden trims & flowing royal blue cape.',
    unlockHint: 'Playable now',
    armorStyle: 'royal_cape',
    capeColor: '#1D4ED8',
    requiredStageCleared: 0,
    bonusHp: 94,
    bonusAtk: 35,
    palette: {
      armorMain: '#94A3B8',
      armorShade: '#334155',
      armorHighlight: '#FFFFFF',
      suitDark: '#0F172A',
      suitStripe: '#FACC15',
      whiteTrim: '#E2E8F0',
      visor: '#0EA5E9',
      visorGlow: '#E0F2FE',
      scarf: '#1D4ED8',
      scarfShade: '#1E3A8A',
      beltBand: '#EAB308',
    },
  },
  {
    id: 'cyan-reaper-skull',
    name: 'Soulflare Cyan Reaper',
    subtitle: 'Glowing cyan skull visage & obsidian gold-bordered robes.',
    unlockHint: 'Playable now',
    armorStyle: 'skull_reaper',
    capeColor: '#0F172A',
    hornColor: '#22D3EE',
    requiredStageCleared: 0,
    bonusHp: 86,
    bonusAtk: 42,
    palette: {
      armorMain: '#0F172A',
      armorShade: '#020617',
      armorHighlight: '#22D3EE',
      suitDark: '#020617',
      suitStripe: '#FACC15',
      whiteTrim: '#EAB308',
      visor: '#22D3EE',
      visorGlow: '#CFFAFE',
      scarf: '#0F172A',
      scarfShade: '#020617',
      beltBand: '#FACC15',
      aura: '#22D3EE',
    },
  },
  {
    id: 'hooded-gold-demon',
    name: 'Aurelia Horn Sovereign',
    subtitle: 'Hooded shadow overlord with blazing amber eyes & gold horns.',
    unlockHint: 'Playable now',
    armorStyle: 'horned_knight',
    capeColor: '#18181B',
    hornColor: '#FBBF24',
    requiredStageCleared: 0,
    bonusHp: 98,
    bonusAtk: 44,
    palette: {
      armorMain: '#27272A',
      armorShade: '#09090B',
      armorHighlight: '#FBBF24',
      suitDark: '#09090B',
      suitStripe: '#F97316',
      whiteTrim: '#FACC15',
      visor: '#F97316',
      visorGlow: '#FEF08A',
      scarf: '#18181B',
      scarfShade: '#09090B',
      beltBand: '#F59E0B',
      aura: '#F97316',
    },
  },
  {
    id: 'crimson-crown-warlord',
    name: 'Crown Skull Tyrant',
    subtitle: 'Crowned undead skull warlord wrapped in deep violet cloak.',
    unlockHint: 'Playable now',
    armorStyle: 'skull_reaper',
    capeColor: '#581C87',
    hornColor: '#D97706',
    requiredStageCleared: 0,
    bonusHp: 112,
    bonusAtk: 39,
    palette: {
      armorMain: '#52525B',
      armorShade: '#18181B',
      armorHighlight: '#F8FAFC',
      suitDark: '#09090B',
      suitStripe: '#DC2626',
      whiteTrim: '#D97706',
      visor: '#EF4444',
      visorGlow: '#FECACA',
      scarf: '#6B21A8',
      scarfShade: '#3B0764',
      beltBand: '#B45309',
    },
  },
  {
    id: 'crimson-horn-mecha',
    name: 'Scarlet Mecha Sovereign',
    subtitle: 'Crimson alloy chassis with twin sweeping gold horns & cyan reactor.',
    unlockHint: 'Playable now',
    armorStyle: 'horned_knight',
    capeColor: '#450A0A',
    hornColor: '#FDE047',
    requiredStageCleared: 0,
    bonusHp: 105,
    bonusAtk: 41,
    palette: {
      armorMain: '#DC2626',
      armorShade: '#7F1D1D',
      armorHighlight: '#FCA5A5',
      suitDark: '#1C1917',
      suitStripe: '#22D3EE',
      whiteTrim: '#FACC15',
      visor: '#22D3EE',
      visorGlow: '#FFFFFF',
      scarf: '#991B1B',
      scarfShade: '#450A0A',
      beltBand: '#FACC15',
      aura: '#DC2626',
    },
  },
  {
    id: 'flash-golden-cape',
    name: 'Imperial Flash Cape',
    subtitle: 'Iconic Flash Rider upgraded with regal flowing gold-amber cape.',
    unlockHint: 'Playable now',
    armorStyle: 'cape_rider',
    capeColor: '#EA580C',
    requiredStageCleared: 0,
    bonusHp: 118,
    bonusAtk: 45,
    palette: {
      armorMain: '#FACC15',
      armorShade: '#CA8A04',
      armorHighlight: '#FEF9C3',
      suitDark: '#18181B',
      suitStripe: '#FFFFFF',
      whiteTrim: '#FFFFFF',
      visor: '#DC2626',
      visorGlow: '#FCA5A5',
      scarf: '#F59E0B',
      scarfShade: '#9A3412',
      beltBand: '#DC2626',
      aura: '#FACC15',
    },
  },
  {
    id: 'flash-chibi-nova',
    name: 'Supernova Gold Rider',
    subtitle: 'Blazing gold flared pauldrons, crimson compound eyes & heroic white belt.',
    unlockHint: 'Playable now',
    armorStyle: 'cape_rider',
    capeColor: '#DC2626',
    requiredStageCleared: 0,
    bonusHp: 114,
    bonusAtk: 43,
    palette: {
      armorMain: '#FDE047',
      armorShade: '#B45309',
      armorHighlight: '#FFFFFF',
      suitDark: '#27272A',
      suitStripe: '#EF4444',
      whiteTrim: '#F8FAFC',
      visor: '#EF4444',
      visorGlow: '#FFFFFF',
      scarf: '#DC2626',
      scarfShade: '#7F1D1D',
      beltBand: '#FFFFFF',
    },
  },
  {
    id: 'spellblade-shadow-hood',
    name: 'Dusk Spellblade Mage',
    subtitle: 'Indigo hooded spellsword cloak with piercing amber-ruby gaze.',
    unlockHint: 'Playable now',
    armorStyle: 'shadow_hood',
    capeColor: '#1E1B4B',
    requiredStageCleared: 0,
    bonusHp: 78,
    bonusAtk: 37,
    palette: {
      armorMain: '#312E81',
      armorShade: '#1E1B4B',
      armorHighlight: '#818CF8',
      suitDark: '#09090B',
      suitStripe: '#F59E0B',
      whiteTrim: '#C7D2FE',
      visor: '#F59E0B',
      visorGlow: '#FEF08A',
      scarf: '#1E1B4B',
      scarfShade: '#09051A',
      beltBand: '#EA580C',
    },
  },
  {
    id: 'celestial-wing-seraph',
    name: 'Seraph Wing Paladin',
    subtitle: 'Radiant ivory-gold armor unfurling colossal celestial pinions.',
    unlockHint: 'Playable now',
    armorStyle: 'bat_wing',
    wingsColor: '#FDE047',
    hornColor: '#FFFFFF',
    requiredStageCleared: 0,
    bonusHp: 110,
    bonusAtk: 36,
    palette: {
      armorMain: '#F8FAFC',
      armorShade: '#CBD5E1',
      armorHighlight: '#FFFFFF',
      suitDark: '#1E3A8A',
      suitStripe: '#FACC15',
      whiteTrim: '#FDE047',
      visor: '#38BDF8',
      visorGlow: '#FFFFFF',
      scarf: '#FACC15',
      scarfShade: '#B45309',
      beltBand: '#FACC15',
      aura: '#FDE047',
    },
  },
  {
    id: 'cyber-phantom-visor',
    name: 'Cyber Neon Rider',
    subtitle: 'Sleek future-spec armor pulsing with magenta-cyan holo energy.',
    unlockHint: 'Playable now',
    armorStyle: 'cape_rider',
    capeColor: '#06B6D4',
    requiredStageCleared: 0,
    bonusHp: 90,
    bonusAtk: 40,
    palette: {
      armorMain: '#09090B',
      armorShade: '#18181B',
      armorHighlight: '#22D3EE',
      suitDark: '#020617',
      suitStripe: '#EC4899',
      whiteTrim: '#67E8F9',
      visor: '#EC4899',
      visorGlow: '#FBCFE8',
      scarf: '#06B6D4',
      scarfShade: '#164E63',
      beltBand: '#EC4899',
      aura: '#EC4899',
    },
  },
  {
    id: 'emerald-dragon-plate',
    name: 'Emerald Wyrm Knight',
    subtitle: 'Jade draconic scales forged with curved emerald sky-horns.',
    unlockHint: 'Playable now',
    armorStyle: 'horned_knight',
    capeColor: '#065F46',
    hornColor: '#6EE7B7',
    requiredStageCleared: 0,
    bonusHp: 102,
    bonusAtk: 37,
    palette: {
      armorMain: '#10B981',
      armorShade: '#047857',
      armorHighlight: '#A7F3D0',
      suitDark: '#022C22',
      suitStripe: '#FACC15',
      whiteTrim: '#ECFDF5',
      visor: '#FDE047',
      visorGlow: '#FFFFFF',
      scarf: '#065F46',
      scarfShade: '#022C22',
      beltBand: '#FACC15',
    },
  },
  {
    id: 'eclipse-valkyrie',
    name: 'Eclipse Valkyrie',
    subtitle: 'Silver-crimson regal armor built for high-altitude strikes.',
    unlockHint: 'Playable now',
    armorStyle: 'royal_cape',
    capeColor: '#881337',
    requiredStageCleared: 0,
    bonusHp: 96,
    bonusAtk: 41,
    palette: {
      armorMain: '#E2E8F0',
      armorShade: '#64748B',
      armorHighlight: '#FFFFFF',
      suitDark: '#311022',
      suitStripe: '#F43F5E',
      whiteTrim: '#FDE047',
      visor: '#F43F5E',
      visorGlow: '#FFE4E6',
      scarf: '#9F1239',
      scarfShade: '#4C0519',
      beltBand: '#FACC15',
    },
  },
  ...EXTRA_ARMORS_50,
  ...EXTRA_ARMORS_PACK3,
  ...EXTRA_ARMORS_PACK4,
  ...EXTRA_ARMORS_BRAND_30,
  ...EXTRA_ARMORS_PACK7,
];

// ---------------------------------------------------------------------------
// WEAPONS (Starter + 3 Course Rewards + 12 Blacksmith Forged Blades)
// ---------------------------------------------------------------------------
export const RIDER_WEAPONS: RiderWeapon[] = [
  {
    id: 'cursed-eye-sword',
    name: 'Cursed Eye Blade',
    mode: 'thunder',
    weaponStyle: 'cursed_eye',
    supportsModes: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: '3 Modes: Dormant, Violet Aura, & Extra Aura (clears N5 boss for full storm!).',
    unlockHint: 'Extra Aura unlocks after N5 Boss (Lv.35)',
    atkBonus: 44,
    critBonus: 0.24,
    bladeLeftColor: '#9333EA',
    bladeRightColor: '#EF4444',
  },
  {
    id: 'ganjang-flame',
    name: 'Ganjang (干将)',
    mode: 'hiragana',
    weaponStyle: 'ganjang_flame',
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Animated fiery flame sword imbued with living embers! Inspired by Life in Adventure.',
    unlockHint: 'Playable now',
    atkBonus: 38,
    critBonus: 0.22,
    bladeLeftColor: '#F97316',
    bladeRightColor: '#FEF08A',
  },
  {
    id: 'gear-greatsword-2h',
    name: 'Chrono Gear 2H',
    mode: 'katakana',
    weaponStyle: 'greatsword_2h',
    isTwoHanded: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Massive 2-handed emerald gear greatsword! Heavy enough to require both hands.',
    unlockHint: '2-Handed (stows shield)',
    atkBonus: 54,
    critBonus: 0.2,
    bladeLeftColor: '#10B981',
    bladeRightColor: '#6EE7B7',
  },
  {
    id: 'dragon-claymore-2h',
    name: 'Dragonbone 2H',
    mode: 'hiragana',
    weaponStyle: 'greatsword_2h',
    isTwoHanded: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Colossal 2-handed crimson greatsword built to cleave giant dragons.',
    unlockHint: '2-Handed (stows shield)',
    atkBonus: 62,
    critBonus: 0.22,
    bladeLeftColor: '#DC2626',
    bladeRightColor: '#FDE047',
  },
  {
    id: 'starter-fist',
    name: 'Basic Knuckles',
    mode: 'fist',
    weaponStyle: 'fist',
    source: 'starter',
    rarity: 'common',
    subtitle: 'Plain padded training gloves. Everyone starts at zero!',
    unlockHint: 'Starter gear',
    atkBonus: 0,
    critBonus: 0,
    bladeLeftColor: '#E4E4E7',
    bladeRightColor: '#E4E4E7',
  },
  {
    id: 'hiragana-trial-dual',
    name: 'Twin Kana Edge',
    mode: 'bait_dual',
    source: 'trial',
    rarity: 'uncommon',
    subtitle: 'Cool static dual blades! Clear courses & forge to awaken animated blades.',
    unlockHint: 'Clear Wave 1 on any Hiragana level',
    requiredHiraganaWave1: true,
    atkBonus: 11,
    critBonus: 0.06,
    bladeLeftColor: '#E2E8F0',
    bladeRightColor: '#94A3B8',
  },
  {
    id: 'hiragana-blade',
    name: 'Hiragana Blade',
    mode: 'hiragana',
    source: 'course',
    rarity: 'uncommon',
    subtitle: 'Curved golden blade earned by finishing the Hiragana chapter.',
    unlockHint: 'Complete Hiragana chapter (12/12 lessons)',
    requiredHiraganaComplete: true,
    atkBonus: 14,
    critBonus: 0.08,
    bladeLeftColor: '#FFD21E',
    bladeRightColor: '#FFFFFF',
  },
  {
    id: 'katakana-edge',
    name: 'Katakana Edge',
    mode: 'katakana',
    source: 'course',
    rarity: 'uncommon',
    subtitle: 'Sharp cyan blade earned by finishing the Katakana chapter.',
    unlockHint: 'Complete Katakana chapter (12/12 lessons)',
    requiredKatakanaComplete: true,
    atkBonus: 16,
    critBonus: 0.1,
    bladeLeftColor: '#38BDF8',
    bladeRightColor: '#E0F2FE',
  },
  {
    id: 'kana-dual-blades',
    name: 'Dual Kana Blades',
    mode: 'dual',
    source: 'course',
    rarity: 'rare',
    subtitle: 'Left: Hiragana curve. Right: Katakana edge. Master both!',
    unlockHint: 'Complete BOTH Hiragana & Katakana chapters',
    requiredBothKana: true,
    atkBonus: 32,
    critBonus: 0.16,
    bladeLeftColor: '#FFD21E',
    bladeRightColor: '#38BDF8',
  },
  {
    id: 'forge-slime-dagger',
    name: 'Jelly Fang Dagger',
    mode: 'hiragana',
    source: 'forge',
    rarity: 'common',
    subtitle: 'Light bouncy blade forged from Slime Gel & Iron Pebbles.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 45, materials: { 'gel-slime': 3, 'pebble-iron': 2 } },
    atkBonus: 8,
    critBonus: 0.06,
    bladeLeftColor: '#38BDF8',
    bladeRightColor: '#BAE6FD',
  },
  {
    id: 'forge-goblin-cleaver',
    name: 'Goblin Fang Cleaver',
    mode: 'hiragana',
    source: 'forge',
    rarity: 'common',
    subtitle: 'Chipped forest sword honed with Goblin Fangs & Spore Caps.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 70, materials: { 'fang-goblin': 3, 'cap-shroom': 2, 'stone-amber': 1 } },
    atkBonus: 13,
    critBonus: 0.08,
    bladeLeftColor: '#84CC16',
    bladeRightColor: '#BEF264',
  },
  {
    id: 'forge-iron-katana',
    name: 'Foundry Iron Katana',
    mode: 'katakana',
    source: 'forge',
    rarity: 'uncommon',
    subtitle: 'Balanced steel blade riveted with Copper Scrap & Mecha Gears.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 110, materials: { 'scrap-copper': 3, 'gear-mecha': 2, 'ore-mithril': 2 } },
    atkBonus: 20,
    critBonus: 0.11,
    bladeLeftColor: '#94A3B8',
    bladeRightColor: '#F8FAFC',
  },
  {
    id: 'forge-dino-greatsword',
    name: 'Dino Scale Greatsword',
    mode: 'hiragana',
    source: 'forge',
    rarity: 'uncommon',
    subtitle: 'Heavy serrated blade lined with fierce Dino Scales.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 150, materials: { 'scale-dino': 3, 'gem-quartz': 2, 'scroll-n5': 1 } },
    atkBonus: 28,
    critBonus: 0.13,
    bladeLeftColor: '#65A30D',
    bladeRightColor: '#FDE047',
  },
  {
    id: 'forge-tide-saber',
    name: 'Sapphire Tide Saber',
    mode: 'katakana',
    source: 'forge',
    rarity: 'rare',
    subtitle: 'Flowing ocean blade fueled by Tide Sapphire & N4 Scroll.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 210, materials: { 'gem-sapphire': 2, 'ink-kraken': 3, 'scroll-n4': 1 } },
    atkBonus: 36,
    critBonus: 0.15,
    bladeLeftColor: '#0EA5E9',
    bladeRightColor: '#67E8F9',
  },
  {
    id: 'forge-ember-katana',
    name: 'Ruby Ember Katana',
    mode: 'hiragana',
    source: 'forge',
    rarity: 'rare',
    subtitle: 'Scorching crimson blade smithed with Ember Rubies & Oni Horn.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 270, materials: { 'gem-ruby': 2, 'horn-oni': 1, 'ember-dust': 3 } },
    atkBonus: 46,
    critBonus: 0.18,
    bladeLeftColor: '#F97316',
    bladeRightColor: '#FEF08A',
  },
  {
    id: 'forge-gale-sickles',
    name: 'Gale Emerald Twins',
    mode: 'dual',
    source: 'forge',
    rarity: 'rare',
    subtitle: 'Paired wind blades forged with Tengu Crest & N3 Scroll.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 340, materials: { 'gem-emerald': 2, 'plume-tengu': 1, 'scroll-n3': 1 } },
    atkBonus: 58,
    critBonus: 0.2,
    bladeLeftColor: '#22C55E',
    bladeRightColor: '#A7F3D0',
  },
  {
    id: 'forge-volt-rapier',
    name: 'Volt Topaz Blades',
    mode: 'thunder',
    source: 'forge',
    rarity: 'rare',
    subtitle: 'Crackling dual spark blades powered by Volt Topaz.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 410, materials: { 'gem-topaz': 2, 'shard-spark': 4, 'coin-koban': 2 } },
    atkBonus: 68,
    critBonus: 0.22,
    bladeLeftColor: '#FACC15',
    bladeRightColor: '#38BDF8',
  },
  {
    id: 'forge-kraken-whip',
    name: 'Abyssal Kraken Sabers',
    mode: 'dual',
    source: 'forge',
    rarity: 'epic',
    subtitle: 'Spectral twin blades drenched in Abyss Pearls & N2 Scroll.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 520, materials: { 'pearl-tide': 2, 'ectoplasm': 3, 'scroll-n2': 1 } },
    atkBonus: 82,
    critBonus: 0.25,
    bladeLeftColor: '#2563EB',
    bladeRightColor: '#C084FC',
  },
  {
    id: 'forge-dragon-claymore',
    name: 'Dragon Heart Edge',
    mode: 'thunder',
    source: 'forge',
    rarity: 'epic',
    subtitle: 'Blazing apex blade pulsing with a real Dragon Heart.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 660, materials: { 'heart-dragon': 2, 'orb-tempest': 1, 'gem-ruby': 3 } },
    atkBonus: 98,
    critBonus: 0.27,
    bladeLeftColor: '#DC2626',
    bladeRightColor: '#FDE047',
  },
  {
    id: 'forge-obsidian-twins',
    name: 'Obsidian Eclipse Sabers',
    mode: 'thunder',
    source: 'forge',
    rarity: 'epic',
    subtitle: 'Shadow-forged twin sabers crafted from Void Amethyst & Cores.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 820, materials: { 'core-obsidian': 2, 'gem-amethyst': 3, 'crown-eclipse': 1 } },
    atkBonus: 118,
    critBonus: 0.3,
    bladeLeftColor: '#7E22CE',
    bladeRightColor: '#FACC15',
  },
  {
    id: 'forge-starlight-nblade',
    name: 'Starlight N-Blade',
    mode: 'thunder',
    source: 'forge',
    rarity: 'legendary',
    subtitle: 'Ultimate celestial blades celebrating 0→N1 mastery.',
    unlockHint: 'Smith at Blacksmith',
    recipe: { gold: 1200, materials: { 'seal-shogun': 1, 'gem-star': 2, 'core-nbolt': 1, 'scroll-n1': 1 } },
    atkBonus: 150,
    critBonus: 0.38,
    bladeLeftColor: '#FEF08A',
    bladeRightColor: '#FB7185',
  },
  // --- 30 NEW ANIMATED WEAPONS (Living Eyes, Bows, Axes, Pistols, Dual Pistols, Spears & Scythes) ---
  {
    id: 'anim-crimson-eye-claymore',
    name: 'Magma Gaze Claymore',
    mode: 'hiragana',
    weaponStyle: 'eye_sword',
    hasEye: true,
    eyeColor: '#FEF08A',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Living golden demonic eye tracks foes along a blazing obsidian edge.',
    unlockHint: 'Playable now',
    atkBonus: 88,
    critBonus: 0.28,
    bladeLeftColor: '#DC2626',
    bladeRightColor: '#FDE047',
  },
  {
    id: 'anim-abyss-eye-bow',
    name: 'Cyclops Void Bow',
    mode: 'katakana',
    weaponStyle: 'eye_bow',
    hasEye: true,
    eyeColor: '#EF4444',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Eldritch purple bow with a blinking scarlet eye that aims plasma arrows.',
    unlockHint: 'Playable now',
    atkBonus: 84,
    critBonus: 0.32,
    bladeLeftColor: '#9333EA',
    bladeRightColor: '#F472B6',
  },
  {
    id: 'anim-hellgaze-axe',
    name: 'All-Seeing Cleaver Axe',
    mode: 'thunder',
    weaponStyle: 'eye_axe',
    hasEye: true,
    eyeColor: '#F97316',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Heavy volcanic battleaxe housing a blazing blinking fire eye core.',
    unlockHint: 'Playable now',
    atkBonus: 92,
    critBonus: 0.25,
    bladeLeftColor: '#B91C1C',
    bladeRightColor: '#FACC15',
  },
  {
    id: 'anim-chrono-eye-rapier',
    name: 'Chronos Iris Saber',
    mode: 'katakana',
    weaponStyle: 'eye_sword',
    hasEye: true,
    eyeColor: '#22D3EE',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Glowing cyan clockwork eye blade shimmering with time shards.',
    unlockHint: 'Playable now',
    atkBonus: 79,
    critBonus: 0.3,
    bladeLeftColor: '#0284C7',
    bladeRightColor: '#67E8F9',
  },
  {
    id: 'anim-reaper-eye-scythe',
    name: 'Watcher Soul Scythe',
    mode: 'thunder',
    weaponStyle: 'scythe',
    hasEye: true,
    eyeColor: '#34D399',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Grim phantom scythe with a glowing emerald eye orb & trailing mist.',
    unlockHint: 'Playable now',
    atkBonus: 96,
    critBonus: 0.31,
    bladeLeftColor: '#1E293B',
    bladeRightColor: '#22D3EE',
  },
  {
    id: 'anim-void-eye-pistol',
    name: 'Demon Eye Handcannon',
    mode: 'thunder',
    weaponStyle: 'pistol',
    hasEye: true,
    eyeColor: '#EF4444',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Cursed pistol with a pulsing red eye sight that fires sparks.',
    unlockHint: 'Playable now',
    atkBonus: 80,
    critBonus: 0.33,
    bladeLeftColor: '#581C87',
    bladeRightColor: '#EF4444',
  },
  {
    id: 'anim-storm-longbow',
    name: 'Volt Tempest Bow',
    mode: 'thunder',
    weaponStyle: 'bow',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Crackling golden lightning bowstring drawing surging thunder arrows.',
    unlockHint: 'Playable now',
    atkBonus: 76,
    critBonus: 0.28,
    bladeLeftColor: '#EAB308',
    bladeRightColor: '#FEF08A',
  },
  {
    id: 'anim-phoenix-recurve',
    name: 'Solar Phoenix Bow',
    mode: 'hiragana',
    weaponStyle: 'bow',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Flaming wing limbs nock incandescent solar fire arrows.',
    unlockHint: 'Playable now',
    atkBonus: 78,
    critBonus: 0.27,
    bladeLeftColor: '#EA580C',
    bladeRightColor: '#FDE047',
  },
  {
    id: 'anim-frostbite-bow',
    name: 'Glacier Crystal Bow',
    mode: 'katakana',
    weaponStyle: 'bow',
    animated: true,
    source: 'starter',
    rarity: 'rare',
    subtitle: 'Crystalline frost bow radiating icy particles on its drawn arrow.',
    unlockHint: 'Playable now',
    atkBonus: 66,
    critBonus: 0.24,
    bladeLeftColor: '#0284C7',
    bladeRightColor: '#A5F3FC',
  },
  {
    id: 'anim-moonlight-bow',
    name: 'Artemis Crescent Bow',
    mode: 'katakana',
    weaponStyle: 'bow',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Glowing silver moon-bow pulsing starlight energy.',
    unlockHint: 'Playable now',
    atkBonus: 82,
    critBonus: 0.29,
    bladeLeftColor: '#818CF8',
    bladeRightColor: '#FFFFFF',
  },
  {
    id: 'anim-emerald-windbow',
    name: 'Zephyr Gale Bow',
    mode: 'hiragana',
    weaponStyle: 'bow',
    animated: true,
    source: 'starter',
    rarity: 'rare',
    subtitle: 'Emerald wind bow spinning luminous breeze rings.',
    unlockHint: 'Playable now',
    atkBonus: 68,
    critBonus: 0.26,
    bladeLeftColor: '#10B981',
    bladeRightColor: '#A7F3D0',
  },
  {
    id: 'anim-quincy-spiritbow',
    name: 'Licht Photon Bow',
    mode: 'thunder',
    weaponStyle: 'bow',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Pure radiant cyan energy spirit bow nocking Heilig Pfeil.',
    unlockHint: 'Playable now',
    atkBonus: 94,
    critBonus: 0.34,
    bladeLeftColor: '#0EA5E9',
    bladeRightColor: '#E0F2FE',
  },
  {
    id: 'anim-inferno-battleaxe',
    name: 'Hellfire Executioner Axe',
    mode: 'hiragana',
    weaponStyle: 'axe',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Glowing magma-edged heavy axe dripping molten sparks.',
    unlockHint: 'Playable now',
    atkBonus: 86,
    critBonus: 0.22,
    bladeLeftColor: '#DC2626',
    bladeRightColor: '#FB923C',
  },
  {
    id: 'anim-thunder-halberd-axe',
    name: 'Raijin Storm Axe',
    mode: 'thunder',
    weaponStyle: 'axe',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Dual-crescent storm axe snapping blue-gold lightning arcs.',
    unlockHint: 'Playable now',
    atkBonus: 88,
    critBonus: 0.24,
    bladeLeftColor: '#2563EB',
    bladeRightColor: '#FDE047',
  },
  {
    id: 'anim-crimson-crescent-axe',
    name: 'Bloodmoon Greataxe',
    mode: 'hiragana',
    weaponStyle: 'axe',
    animated: true,
    source: 'starter',
    rarity: 'rare',
    subtitle: 'Crimson crescent war axe pulsing crimson combat waves.',
    unlockHint: 'Playable now',
    atkBonus: 72,
    critBonus: 0.2,
    bladeLeftColor: '#991B1B',
    bladeRightColor: '#FCA5A5',
  },
  {
    id: 'anim-emerald-tech-axe',
    name: 'Reactor Plasma Axe',
    mode: 'katakana',
    weaponStyle: 'axe',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Spinning neon emerald energy core inside a cybernetic axe head.',
    unlockHint: 'Playable now',
    atkBonus: 85,
    critBonus: 0.25,
    bladeLeftColor: '#059669',
    bladeRightColor: '#6EE7B7',
  },
  {
    id: 'anim-titan-earth-axe',
    name: 'Obsidian Tremor Axe',
    mode: 'hiragana',
    weaponStyle: 'axe',
    animated: true,
    source: 'starter',
    rarity: 'rare',
    subtitle: 'Jagged basalt stone axe glowing with shifting amber magma veins.',
    unlockHint: 'Playable now',
    atkBonus: 75,
    critBonus: 0.19,
    bladeLeftColor: '#78350F',
    bladeRightColor: '#F59E0B',
  },
  {
    id: 'anim-frost-leviathan-axe',
    name: 'Leviathan Frost Axe',
    mode: 'katakana',
    weaponStyle: 'axe',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Runed ice war axe emitting swirling freezing mist.',
    unlockHint: 'Playable now',
    atkBonus: 95,
    critBonus: 0.27,
    bladeLeftColor: '#0369A1',
    bladeRightColor: '#BAE6FD',
  },
  {
    id: 'anim-plasma-revolver',
    name: 'Azure Coil Pistol',
    mode: 'katakana',
    weaponStyle: 'pistol',
    animated: true,
    source: 'starter',
    rarity: 'rare',
    subtitle: 'Sleek plasma pistol pulsing muzzle flashes & cyan barrel coils.',
    unlockHint: 'Playable now',
    atkBonus: 64,
    critBonus: 0.28,
    bladeLeftColor: '#0EA5E9',
    bladeRightColor: '#E0F2FE',
  },
  {
    id: 'anim-crimson-hellgun',
    name: 'Inferno Magnum',
    mode: 'hiragana',
    weaponStyle: 'pistol',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Crimson-gold handcannon bursting ember sparks from its muzzle.',
    unlockHint: 'Playable now',
    atkBonus: 77,
    critBonus: 0.31,
    bladeLeftColor: '#DC2626',
    bladeRightColor: '#FACC15',
  },
  {
    id: 'anim-ebony-ivory-duals',
    name: 'Ebony & Ivory Duals',
    mode: 'dual',
    weaponStyle: 'dual_pistol',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Twin black-and-silver rapid pistols flashing synchronized gunfire!',
    unlockHint: 'Playable now',
    atkBonus: 98,
    critBonus: 0.36,
    bladeLeftColor: '#F8FAFC',
    bladeRightColor: '#334155',
  },
  {
    id: 'anim-volt-twin-blasters',
    name: 'Volt Twin Blasters',
    mode: 'thunder',
    weaponStyle: 'dual_pistol',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Dual lightning pistols spitting cyan-gold electric muzzle arcs.',
    unlockHint: 'Playable now',
    atkBonus: 86,
    critBonus: 0.32,
    bladeLeftColor: '#FACC15',
    bladeRightColor: '#38BDF8',
  },
  {
    id: 'anim-phantom-rose-duals',
    name: 'Neon Rose Twin Guns',
    mode: 'dual',
    weaponStyle: 'dual_pistol',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Twin cyberpunk magenta pistols with pulsing laser flashes.',
    unlockHint: 'Playable now',
    atkBonus: 84,
    critBonus: 0.33,
    bladeLeftColor: '#EC4899',
    bladeRightColor: '#67E8F9',
  },
  {
    id: 'anim-solar-rail-pistol',
    name: 'Solar Rail Sidearm',
    mode: 'thunder',
    weaponStyle: 'pistol',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Golden railgun pistol charging radiant starfire rounds.',
    unlockHint: 'Playable now',
    atkBonus: 79,
    critBonus: 0.3,
    bladeLeftColor: '#EAB308',
    bladeRightColor: '#FFFFFF',
  },
  {
    id: 'anim-crimson-dragon-spear',
    name: 'Dragonfang Flame Lance',
    mode: 'hiragana',
    weaponStyle: 'spear',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Spiraling fire spear with a glowing dragon-crest spearhead.',
    unlockHint: 'Playable now',
    atkBonus: 83,
    critBonus: 0.25,
    bladeLeftColor: '#EF4444',
    bladeRightColor: '#FDE047',
  },
  {
    id: 'anim-cyan-rune-halberd',
    name: 'Sanctuary Cyan Halberd',
    mode: 'katakana',
    weaponStyle: 'spear',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Luminous turquoise rune halberd inspired by the Azure Halberdier!',
    unlockHint: 'Playable now',
    atkBonus: 92,
    critBonus: 0.28,
    bladeLeftColor: '#22D3EE',
    bladeRightColor: '#CCFBF1',
  },
  {
    id: 'anim-soul-violet-scythe',
    name: 'Astral Eclipse Scythe',
    mode: 'thunder',
    weaponStyle: 'scythe',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Sweeping violet crescent scythe dripping phantom sparks.',
    unlockHint: 'Playable now',
    atkBonus: 89,
    critBonus: 0.29,
    bladeLeftColor: '#9333EA',
    bladeRightColor: '#F472B6',
  },
  {
    id: 'anim-eclipse-twin-swords',
    name: 'Sol & Eclipse Twins',
    mode: 'dual',
    weaponStyle: 'dual',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Dual animated sabers burning with golden sunlight & void flame.',
    unlockHint: 'Playable now',
    atkBonus: 102,
    critBonus: 0.34,
    bladeLeftColor: '#FACC15',
    bladeRightColor: '#9333EA',
  },
  {
    id: 'anim-holo-cyber-katana',
    name: 'Neon Cyber Katana',
    mode: 'katakana',
    weaponStyle: 'sword_1h',
    animated: true,
    source: 'starter',
    rarity: 'epic',
    subtitle: 'Flickering holographic neon-cyan plasma edge.',
    unlockHint: 'Playable now',
    atkBonus: 81,
    critBonus: 0.29,
    bladeLeftColor: '#06B6D4',
    bladeRightColor: '#F472B6',
  },
  {
    id: 'anim-seraph-flame-greatsword',
    name: 'Seraph Sun Greatsword',
    mode: 'thunder',
    weaponStyle: 'greatsword_2h',
    isTwoHanded: true,
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Colossal animated 2H golden-wing sword blazing with holy light.',
    unlockHint: '2-Handed (stows shield)',
    atkBonus: 124,
    critBonus: 0.32,
    bladeLeftColor: '#FACC15',
    bladeRightColor: '#FFFFFF',
  },
  ...EXTRA_WEAPONS_100,
  ...EXTRA_WEAPONS_PACK3,
  ...EXTRA_WEAPONS_PACK4,
  ...EXTRA_ITCH_SWORD_WEAPONS,
];

export function getUpgradeCost(_weaponId: string, currentPlus: number): ForgeRecipe {
  const next = currentPlus + 1;
  return {
    gold: 40 * next + 25,
    materials: {
      'pebble-iron': next + 1,
      'gem-quartz': Math.max(1, next - 1),
      ...(next >= 4 ? { 'gem-topaz': 1 } : {}),
    },
  };
}

// ---------------------------------------------------------------------------
// SHIELDS (Paired with 1H Swords; automatically stowed for 2H Greatswords!)
// ---------------------------------------------------------------------------
export const RIDER_SHIELDS: RiderShield[] = [
  {
    id: 'shield-paladin',
    name: 'Paladin Tower Shield',
    jpName: '聖騎士の大盾',
    rarity: 'epic',
    subtitle: 'Silver-gold tower shield inspired by the Royal Guard.',
    blockPct: 0.2,
    bonusHp: 35,
    primaryColor: '#CBD5E1',
    trimColor: '#EAB308',
    emblemColor: '#3B82F6',
    shape: 'tower',
  },
  {
    id: 'shield-wood',
    name: 'Oak Buckler',
    jpName: '木の丸盾',
    rarity: 'common',
    subtitle: 'Light handy wooden shield for quick parries.',
    blockPct: 0.08,
    bonusHp: 12,
    primaryColor: '#92400E',
    trimColor: '#94A3B8',
    emblemColor: '#FDE68A',
    shape: 'buckler',
  },
  {
    id: 'shield-iron',
    name: 'Steel Kite Shield',
    jpName: '鋼のカイト盾',
    rarity: 'uncommon',
    subtitle: 'Dependable steel crest forged for frontline duels.',
    blockPct: 0.14,
    bonusHp: 22,
    primaryColor: '#64748B',
    trimColor: '#E2E8F0',
    emblemColor: '#38BDF8',
    shape: 'kite',
  },
  {
    id: 'shield-dragon',
    name: 'Crimson Dragon Ward',
    jpName: '紅竜の盾',
    rarity: 'rare',
    subtitle: 'Fire-resistant scale kite shield that shrugs off breath blasts.',
    blockPct: 0.22,
    bonusHp: 42,
    primaryColor: '#B91C1C',
    trimColor: '#FACC15',
    emblemColor: '#FEF08A',
    shape: 'kite',
  },
  {
    id: 'shield-emerald',
    name: 'Emerald Rune Aegis',
    jpName: '翠紋の盾',
    rarity: 'rare',
    subtitle: 'Etched jade barrier pulsing with wind-speed wards.',
    blockPct: 0.19,
    bonusHp: 38,
    primaryColor: '#059669',
    trimColor: '#A7F3D0',
    emblemColor: '#34D399',
    shape: 'rune',
  },
  {
    id: 'shield-solar',
    name: 'Solar Bulwark',
    jpName: '太陽の大盾',
    rarity: 'legendary',
    subtitle: 'Blazing golden tower shield forged for N1 bosses.',
    blockPct: 0.26,
    bonusHp: 60,
    primaryColor: '#EAB308',
    trimColor: '#FFFFFF',
    emblemColor: '#EF4444',
    shape: 'tower',
  },
  {
    id: 'shield-void',
    name: 'Obsidian Void Aegis',
    jpName: '黒曜の邪盾',
    rarity: 'legendary',
    subtitle: 'Dark purple rune barrier humming alongside the Cursed Eye Blade.',
    blockPct: 0.25,
    bonusHp: 52,
    primaryColor: '#581C87',
    trimColor: '#C084FC',
    emblemColor: '#EF4444',
    shape: 'rune',
  },
  {
    id: 'shield-none',
    name: 'No Shield',
    jpName: '盾なし',
    rarity: 'common',
    subtitle: 'Fight unencumbered with bare off-hand.',
    blockPct: 0,
    bonusHp: 0,
    primaryColor: '#52525B',
    trimColor: '#A1A1AA',
    emblemColor: '#71717A',
    shape: 'none',
  },
  // --- 20 NEW SHIELDS ---
  {
    id: 'shield-crimson-dragon-wing',
    name: 'Wyvern Crest Aegis',
    jpName: '飛竜翼の盾',
    rarity: 'legendary',
    subtitle: 'Winged dragon scale shield deflecting elemental blasts.',
    blockPct: 0.28,
    bonusHp: 68,
    primaryColor: '#991B1B',
    trimColor: '#FACC15',
    emblemColor: '#FEF08A',
    shape: 'dragon',
  },
  {
    id: 'shield-seraph-wings',
    name: 'Seraphim Wing Shield',
    jpName: '熾天使の翼盾',
    rarity: 'legendary',
    subtitle: 'Radiant feathered sanctuary shield blessed with heavenly ward.',
    blockPct: 0.27,
    bonusHp: 70,
    primaryColor: '#F8FAFC',
    trimColor: '#FACC15',
    emblemColor: '#38BDF8',
    shape: 'wing',
  },
  {
    id: 'shield-cursed-watcher',
    name: 'Crimson Watcher Eye Shield',
    jpName: '邪眼の魔盾',
    rarity: 'epic',
    subtitle: 'Living demonic eyeball embedded in cursed obsidian iron.',
    blockPct: 0.25,
    bonusHp: 56,
    primaryColor: '#1E1B4B',
    trimColor: '#A855F7',
    emblemColor: '#EF4444',
    shape: 'eye',
  },
  {
    id: 'shield-cyber-holo',
    name: 'Holo Barrier Matrix',
    jpName: 'ホロ防壁',
    rarity: 'epic',
    subtitle: 'Projected hexagonal neon-cyan energy barrier.',
    blockPct: 0.26,
    bonusHp: 52,
    primaryColor: '#0284C7',
    trimColor: '#22D3EE',
    emblemColor: '#FFFFFF',
    shape: 'holo',
  },
  {
    id: 'shield-iron-spiked',
    name: 'Juggernaut Spiked Wall',
    jpName: '棘鉄の大盾',
    rarity: 'rare',
    subtitle: 'Brutal spiked iron bulwark built to smash charging beasts.',
    blockPct: 0.24,
    bonusHp: 62,
    primaryColor: '#3F3F46',
    trimColor: '#D4D4D8',
    emblemColor: '#EF4444',
    shape: 'spiked',
  },
  {
    id: 'shield-cyan-templar',
    name: 'Sanctuary Cyan Tower',
    jpName: '蒼穹の聖盾',
    rarity: 'epic',
    subtitle: 'Teal-gold guardian bulwark matching the Azure Halberdier.',
    blockPct: 0.24,
    bonusHp: 58,
    primaryColor: '#0F766E',
    trimColor: '#5EEAD4',
    emblemColor: '#FDE047',
    shape: 'tower',
  },
  {
    id: 'shield-bat-darkness',
    name: 'Nightwing Bat Bulwark',
    jpName: '蝙蝠騎士の闇盾',
    rarity: 'epic',
    subtitle: 'Jagged bat-wing obsidian shield forged for shadow knights.',
    blockPct: 0.25,
    bonusHp: 60,
    primaryColor: '#0F172A',
    trimColor: '#94A3B8',
    emblemColor: '#38BDF8',
    shape: 'wing',
  },
  {
    id: 'shield-phoenix-crest',
    name: 'Phoenix Plume Aegis',
    jpName: '鳳凰紋の盾',
    rarity: 'epic',
    subtitle: 'Blazing amber-scarlet phoenix shield shrugging off embers.',
    blockPct: 0.23,
    bonusHp: 54,
    primaryColor: '#EA580C',
    trimColor: '#FDE047',
    emblemColor: '#FFFFFF',
    shape: 'dragon',
  },
  {
    id: 'shield-thunder-aegis',
    name: 'Raijin Volt Aegis',
    jpName: '雷神の紋盾',
    rarity: 'epic',
    subtitle: 'Etched lightning seal that discharges counter-sparks.',
    blockPct: 0.22,
    bonusHp: 48,
    primaryColor: '#1E3A8A',
    trimColor: '#FACC15',
    emblemColor: '#67E8F9',
    shape: 'rune',
  },
  {
    id: 'shield-glacier-wall',
    name: 'Glacier Mirror Wall',
    jpName: '氷壁の大盾',
    rarity: 'rare',
    subtitle: 'Transparent frost crystal shield forged in permafrost.',
    blockPct: 0.22,
    bonusHp: 50,
    primaryColor: '#0369A1',
    trimColor: '#E0F2FE',
    emblemColor: '#67E8F9',
    shape: 'tower',
  },
  {
    id: 'shield-hellfire-eye',
    name: 'Inferno Basilisk Eye',
    jpName: '業火瞳の盾',
    rarity: 'legendary',
    subtitle: 'Fiery golden-slit dragon eye set inside molten iron.',
    blockPct: 0.27,
    bonusHp: 64,
    primaryColor: '#7F1D1D',
    trimColor: '#F97316',
    emblemColor: '#FDE047',
    shape: 'eye',
  },
  {
    id: 'shield-emerald-vortex',
    name: 'Jade Wind Matrix',
    jpName: '翠風防壁',
    rarity: 'rare',
    subtitle: 'Spinning holographic emerald barrier deflecting arrows.',
    blockPct: 0.21,
    bonusHp: 46,
    primaryColor: '#047857',
    trimColor: '#6EE7B7',
    emblemColor: '#ECFDF5',
    shape: 'holo',
  },
  {
    id: 'shield-onyx-skull',
    name: 'Dread Skull Spiked Buckler',
    jpName: '髑髏棘盾',
    rarity: 'epic',
    subtitle: 'Horned spiked grim skull shield of underworld commanders.',
    blockPct: 0.24,
    bonusHp: 55,
    primaryColor: '#27272A',
    trimColor: '#FACC15',
    emblemColor: '#F8FAFC',
    shape: 'spiked',
  },
  {
    id: 'shield-royal-lion',
    name: 'Sovereign Lion Kite',
    jpName: '獅子王の盾',
    rarity: 'epic',
    subtitle: 'Gleaming royal blue & gold crest worn by champion vanguards.',
    blockPct: 0.24,
    bonusHp: 60,
    primaryColor: '#1D4ED8',
    trimColor: '#FACC15',
    emblemColor: '#FEF08A',
    shape: 'kite',
  },
  {
    id: 'shield-moonlight-mirror',
    name: 'Crescent Moon Mirror',
    jpName: '月鏡の丸盾',
    rarity: 'rare',
    subtitle: 'Reflective silver buckler etched with lunar blessings.',
    blockPct: 0.2,
    bonusHp: 44,
    primaryColor: '#312E81',
    trimColor: '#C7D2FE',
    emblemColor: '#FEF08A',
    shape: 'buckler',
  },
  {
    id: 'shield-samurai-sode',
    name: 'Oni Kabuto Sode',
    jpName: '鬼兜の盾',
    rarity: 'epic',
    subtitle: 'Lacquered red-gold samurai spike plate engineered for parrying.',
    blockPct: 0.23,
    bonusHp: 58,
    primaryColor: '#B91C1C',
    trimColor: '#FACC15',
    emblemColor: '#1C1917',
    shape: 'spiked',
  },
  {
    id: 'shield-void-prism',
    name: 'Amethyst Void Prism',
    jpName: '虚無晶の防壁',
    rarity: 'legendary',
    subtitle: 'Hard-light amethyst barrier bending enemy blows aside.',
    blockPct: 0.28,
    bonusHp: 65,
    primaryColor: '#6B21A8',
    trimColor: '#F472B6',
    emblemColor: '#FFFFFF',
    shape: 'holo',
  },
  {
    id: 'shield-golden-valkyrie',
    name: 'Valkyrie Wing Guard',
    jpName: '戦乙女の翼盾',
    rarity: 'epic',
    subtitle: 'Soaring scarlet & gold winged shield of sky knights.',
    blockPct: 0.25,
    bonusHp: 60,
    primaryColor: '#DC2626',
    trimColor: '#FDE047',
    emblemColor: '#FFFFFF',
    shape: 'wing',
  },
  {
    id: 'shield-magma-core',
    name: 'Molten Geode Buckler',
    jpName: '熔岩核の丸盾',
    rarity: 'rare',
    subtitle: 'Thick obsidian disc humming with incandescent magma veins.',
    blockPct: 0.21,
    bonusHp: 49,
    primaryColor: '#451A03',
    trimColor: '#FB923C',
    emblemColor: '#FEF08A',
    shape: 'buckler',
  },
  {
    id: 'shield-hydra-scales',
    name: 'Hydra Emerald Scales',
    jpName: '九頭竜鱗盾',
    rarity: 'legendary',
    subtitle: 'Living jade dragon-scale shield regenerating defensive wards.',
    blockPct: 0.29,
    bonusHp: 74,
    primaryColor: '#065F46',
    trimColor: '#34D399',
    emblemColor: '#FDE047',
    shape: 'dragon',
  },
  ...EXTRA_SHIELDS_30,
  ...EXTRA_SHIELDS_20,
];

// ---------------------------------------------------------------------------
// CUTE PIXEL PETS (Auto-Heal, Block, Crit & Gauge Companions!)
// ---------------------------------------------------------------------------
export const RIDER_PETS: RiderPet[] = [
  {
    id: 'pet-shiba',
    name: 'Mochi Pup',
    jpName: '柴犬モチ',
    species: 'shiba',
    rarity: 'rare',
    perkLabel: 'Auto-Heal +5 HP / turn',
    subtitle: 'Cheerful pixel pup that licks your wounds for +5 HP every turn!',
    healPerTurn: 5,
    healOnCorrect: 0,
    critBonus: 0.04,
    blockBonus: 0,
    gaugeBonus: 2,
    atkBonus: 0,
    primaryColor: '#E2E8F0',
    secondaryColor: '#94A3B8',
    accentColor: '#EF4444',
  },
  {
    id: 'pet-tabby',
    name: 'Mikan Cat',
    jpName: '茶トラみかん',
    species: 'tabby',
    rarity: 'rare',
    perkLabel: 'Heal +7 HP on correct',
    subtitle: 'Sunny orange kitty that purrs +7 HP every time you nail a Japanese prompt.',
    healPerTurn: 2,
    healOnCorrect: 7,
    critBonus: 0.06,
    blockBonus: 0,
    gaugeBonus: 0,
    atkBonus: 2,
    primaryColor: '#EA580C',
    secondaryColor: '#FDBA74',
    accentColor: '#DC2626',
  },
  {
    id: 'pet-golden',
    name: 'Kibo Golden',
    jpName: '黄金ワンコ',
    species: 'golden',
    rarity: 'epic',
    perkLabel: 'Auto-Heal +8 HP / turn',
    subtitle: 'Loyal golden retriever radiating cozy warmth for strong sustain.',
    healPerTurn: 8,
    healOnCorrect: 0,
    critBonus: 0.03,
    blockBonus: 0.05,
    gaugeBonus: 4,
    atkBonus: 0,
    primaryColor: '#FACC15',
    secondaryColor: '#F97316',
    accentColor: '#78350F',
  },
  {
    id: 'pet-blue-cat',
    name: 'Sora Kitty',
    jpName: 'そらネコ',
    species: 'blue_cat',
    rarity: 'rare',
    perkLabel: '+12% Crit · +5 Gauge',
    subtitle: 'Calm silver-blue cat that sharpens your reading reflexes.',
    healPerTurn: 3,
    healOnCorrect: 0,
    critBonus: 0.12,
    blockBonus: 0,
    gaugeBonus: 5,
    atkBonus: 4,
    primaryColor: '#CBD5E1',
    secondaryColor: '#94A3B8',
    accentColor: '#38BDF8',
  },
  {
    id: 'pet-pug',
    name: 'Bubu Pug',
    jpName: 'パグのぶぶ',
    species: 'pug',
    rarity: 'uncommon',
    perkLabel: '+10% Block · +4 HP/turn',
    subtitle: 'Round brave pug that stubbornly intercepts stray hits.',
    healPerTurn: 4,
    healOnCorrect: 0,
    critBonus: 0,
    blockBonus: 0.1,
    gaugeBonus: 2,
    atkBonus: 0,
    primaryColor: '#E7D5C0',
    secondaryColor: '#9A7B5C',
    accentColor: '#F97316',
  },
  {
    id: 'pet-poodle',
    name: 'Latte Pup',
    jpName: 'ラテプードル',
    species: 'poodle',
    rarity: 'uncommon',
    perkLabel: 'Heal +6 HP/turn · +3 ATK',
    subtitle: 'Fluffy cream pup sporting a crisp red bow.',
    healPerTurn: 6,
    healOnCorrect: 3,
    critBonus: 0.02,
    blockBonus: 0.02,
    gaugeBonus: 2,
    atkBonus: 3,
    primaryColor: '#F5E6D3',
    secondaryColor: '#D6BFA8',
    accentColor: '#DC2626',
  },
  {
    id: 'pet-terrier',
    name: 'Choco Hound',
    jpName: 'チョコ犬',
    species: 'terrier',
    rarity: 'rare',
    perkLabel: '+10 ATK · +6% Crit',
    subtitle: 'Tough spiked-collar terrier built for fierce boss raids.',
    healPerTurn: 2,
    healOnCorrect: 2,
    critBonus: 0.06,
    blockBonus: 0.04,
    gaugeBonus: 3,
    atkBonus: 10,
    primaryColor: '#9C7E66',
    secondaryColor: '#5C4433',
    accentColor: '#18181B',
  },
  {
    id: 'pet-mini-drake',
    name: 'Ember Hatchling',
    jpName: 'ちび火竜',
    species: 'mini_drake',
    rarity: 'legendary',
    perkLabel: '+6 HP/turn · +8 ATK · +6 Gauge',
    subtitle: 'Tiny adorable pixel dragon cheering on your Overdrive combo!',
    healPerTurn: 6,
    healOnCorrect: 5,
    critBonus: 0.08,
    blockBonus: 0.06,
    gaugeBonus: 6,
    atkBonus: 8,
    primaryColor: '#F97316',
    secondaryColor: '#FED7AA',
    accentColor: '#FACC15',
  },
  // 5 Mode Naga Dragon Pets (fires elemental beam at enemies EVERY turn!)
  {
    id: 'pet-dragon-azure',
    name: 'Azure Cero',
    jpName: '蒼零竜',
    species: 'dragon_azure',
    rarity: 'legendary',
    perkLabel: 'Beam 24 DMG / turn · +10 ATK',
    subtitle: 'Dragon Mode companion firing piercing cyan Cero beams every turn!',
    healPerTurn: 4,
    healOnCorrect: 0,
    critBonus: 0.1,
    blockBonus: 0.05,
    gaugeBonus: 6,
    atkBonus: 10,
    primaryColor: '#3B82F6',
    secondaryColor: '#1E1B4B',
    accentColor: '#38BDF8',
    isDragonPet: true,
    beamColor: '#38BDF8',
    beamAtk: 24,
  },
  {
    id: 'pet-dragon-ember',
    name: 'Ember Drake',
    jpName: '炎竜',
    species: 'dragon_ember',
    rarity: 'legendary',
    perkLabel: 'Beam 28 DMG / turn · +12 ATK',
    subtitle: 'Dragon Mode fire drake blasting Solar Flare beams every turn!',
    healPerTurn: 3,
    healOnCorrect: 4,
    critBonus: 0.08,
    blockBonus: 0.04,
    gaugeBonus: 6,
    atkBonus: 12,
    primaryColor: '#EA580C',
    secondaryColor: '#FDBA74',
    accentColor: '#FACC15',
    isDragonPet: true,
    beamColor: '#F97316',
    beamAtk: 28,
  },
  {
    id: 'pet-dragon-tempest',
    name: 'Tempest Wyvern',
    jpName: '嵐翼竜',
    species: 'dragon_tempest',
    rarity: 'legendary',
    perkLabel: 'Beam 26 DMG / turn · +10% Crit',
    subtitle: 'White-and-orange storm wyvern scorching foes with Plasma beams!',
    healPerTurn: 4,
    healOnCorrect: 0,
    critBonus: 0.12,
    blockBonus: 0.06,
    gaugeBonus: 7,
    atkBonus: 11,
    primaryColor: '#E2E8F0',
    secondaryColor: '#F97316',
    accentColor: '#38BDF8',
    isDragonPet: true,
    beamColor: '#F43F5E',
    beamAtk: 26,
  },
  {
    id: 'pet-dragon-obsidian',
    name: 'Obsidian Shadow',
    jpName: '黒影竜',
    species: 'dragon_obsidian',
    rarity: 'legendary',
    perkLabel: 'Beam 30 DMG / turn · +14 ATK',
    subtitle: 'Abyssal dark-crimson dragon firing Void Eclipse beams every turn!',
    healPerTurn: 2,
    healOnCorrect: 5,
    critBonus: 0.14,
    blockBonus: 0.05,
    gaugeBonus: 8,
    atkBonus: 14,
    primaryColor: '#27272A',
    secondaryColor: '#7F1D1D',
    accentColor: '#F43F5E',
    isDragonPet: true,
    beamColor: '#E11D48',
    beamAtk: 30,
  },
  {
    id: 'pet-dragon-emerald',
    name: 'Emerald Blaze',
    jpName: '翠炎竜',
    species: 'dragon_emerald',
    rarity: 'legendary',
    perkLabel: 'Beam 25 DMG / turn · +6 HP/turn',
    subtitle: 'Jade-scaled fire dragon breathing Emerald Fire beams every turn!',
    healPerTurn: 6,
    healOnCorrect: 4,
    critBonus: 0.1,
    blockBonus: 0.08,
    gaugeBonus: 7,
    atkBonus: 11,
    primaryColor: '#16A34A',
    secondaryColor: '#92400E',
    accentColor: '#4ADE80',
    isDragonPet: true,
    beamColor: '#4ADE80',
    beamAtk: 25,
  },
];

// ---------------------------------------------------------------------------
// SKILLS (Voice-activatable via Speech Recognition!)
// ---------------------------------------------------------------------------
export const RIDER_SKILLS: RiderSkill[] = [
  {
    id: 'skill-hi',
    kanji: '火',
    reading: 'hi',
    meaning: 'fire',
    name: 'Flame Slash',
    element: 'fire',
    spCost: 14,
    power: 1.25,
    hits: 1,
    effectLabel: 'Splash burn',
    color: '#F97316',
    accent: '#FEF08A',
    unlockHint: 'Playable now',
    requiresN5Chapter: false,
  },
  {
    id: 'skill-mizu',
    kanji: '水',
    reading: 'mizu',
    meaning: 'water',
    name: 'Tidal Wave',
    element: 'water',
    spCost: 16,
    power: 1.15,
    hits: 1,
    effectLabel: 'Hits ALL foes',
    color: '#0EA5E9',
    accent: '#E0F2FE',
    unlockHint: 'Playable now',
    requiresN5Chapter: false,
  },
  {
    id: 'skill-kawa',
    kanji: '川',
    reading: 'kawa',
    meaning: 'river',
    name: 'River Rush',
    element: 'river',
    spCost: 18,
    power: 0.55,
    hits: 3,
    effectLabel: '3-hit cascade',
    color: '#2563EB',
    accent: '#93C5FD',
    unlockHint: 'Playable now',
    requiresN5Chapter: false,
  },
  {
    id: 'skill-ki',
    kanji: '木',
    reading: 'ki',
    meaning: 'wood',
    name: 'Root Bind',
    element: 'wood',
    spCost: 16,
    power: 1.1,
    hits: 1,
    effectLabel: 'Roots foe & +18 HP',
    color: '#16A34A',
    accent: '#BBF7D0',
    unlockHint: 'Playable now',
    requiresN5Chapter: false,
  },
  {
    id: 'skill-kaze',
    kanji: '風',
    reading: 'kaze',
    meaning: 'wind',
    name: 'Gale Twin Cut',
    element: 'wind',
    spCost: 18,
    power: 1.1,
    hits: 2,
    effectLabel: '2-hit wind ALL',
    color: '#10B981',
    accent: '#D1FAE5',
    unlockHint: 'Playable now',
    requiresN5Chapter: false,
  },
  // 4 COMBINATIONAL DUAL-ELEMENT SKILLS (with epic animated canvas effects!)
  {
    id: 'skill-combo-enpuu',
    kanji: '炎風',
    reading: 'enpuu',
    meaning: 'fire + wind cyclone',
    name: 'Inferno Gale',
    element: 'fire',
    spCost: 26,
    power: 1.55,
    hits: 2,
    effectLabel: 'Fire×Wind cyclone ALL',
    color: '#EA580C',
    secondaryColor: '#10B981',
    accent: '#FEF08A',
    unlockHint: 'Combo ready!',
    requiresN5Chapter: false,
    isCombo: true,
    comboKind: 'enpuu',
  },
  {
    id: 'skill-combo-raiu',
    kanji: '嵐雷',
    reading: 'raiu',
    meaning: 'water + lightning storm',
    name: 'Storm Surge',
    element: 'lightning',
    spCost: 28,
    power: 1.65,
    hits: 3,
    effectLabel: 'Water×Bolt wave ALL',
    color: '#0284C7',
    secondaryColor: '#FACC15',
    accent: '#E0F2FE',
    unlockHint: 'Combo ready!',
    requiresN5Chapter: false,
    isCombo: true,
    comboKind: 'raiu',
  },
  {
    id: 'skill-combo-shinryu',
    kanji: '森川',
    reading: 'shinryu',
    meaning: 'wood + river bloom',
    name: 'Verdant Cascade',
    element: 'wood',
    spCost: 26,
    power: 1.4,
    hits: 3,
    effectLabel: 'Roots ALL & +24 HP',
    color: '#15803D',
    secondaryColor: '#3B82F6',
    accent: '#BBF7D0',
    unlockHint: 'Combo ready!',
    requiresN5Chapter: false,
    isCombo: true,
    comboKind: 'shinryu',
  },
  {
    id: 'skill-combo-jouki',
    kanji: '蒸気',
    reading: 'jouki',
    meaning: 'fire + water nova',
    name: 'Steam Mirage',
    element: 'water',
    spCost: 24,
    power: 1.5,
    hits: 2,
    effectLabel: 'Vapor shockwave ALL',
    color: '#DC2626',
    secondaryColor: '#38BDF8',
    accent: '#F8FAFC',
    unlockHint: 'Combo ready!',
    requiresN5Chapter: false,
    isCombo: true,
    comboKind: 'jouki',
  },
  {
    id: 'skill-exclusive-nbolt',
    kanji: '雷極',
    reading: 'ikazuchi',
    meaning: 'thunder overdrive',
    name: 'EX: N-Bolt Overdrive',
    element: 'lightning',
    spCost: 24,
    power: 2.0,
    hits: 5,
    effectLabel: 'Full cutscene ALL',
    color: '#B91C1C',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'exclusive',
  },
  // 10 THEMED FULL-SCREEN OVERDRIVE ULTIMATES
  {
    id: 'ult-darkness',
    kanji: '闇滅',
    reading: 'yami',
    meaning: 'abyssal darkness',
    name: 'Abyssal Eclipse',
    element: 'none',
    spCost: 20,
    power: 2.05,
    hits: 4,
    effectLabel: 'Void vortex ALL',
    color: '#1E1B4B',
    secondaryColor: '#9333EA',
    accent: '#E9D5FF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'darkness',
  },
  {
    id: 'ult-moon',
    kanji: '月牙',
    reading: 'tsuki',
    meaning: 'crescent moon slash',
    name: 'Crescent Fang',
    element: 'wind',
    spCost: 20,
    power: 2.0,
    hits: 3,
    effectLabel: 'Moon wave ALL',
    color: '#1E3A8A',
    secondaryColor: '#38BDF8',
    accent: '#F0F9FF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'moon',
  },
  {
    id: 'ult-sun',
    kanji: '日輪',
    reading: 'taiyou',
    meaning: 'solar flare',
    name: 'Solar Halo',
    element: 'fire',
    spCost: 20,
    power: 2.1,
    hits: 4,
    effectLabel: 'Sunburst ALL',
    color: '#EA580C',
    secondaryColor: '#FACC15',
    accent: '#FEF9C3',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'sun',
  },
  {
    id: 'ult-flame-breath',
    kanji: '炎呼',
    reading: 'honoo',
    meaning: 'flame breathing',
    name: 'Flame Breathing',
    element: 'fire',
    spCost: 20,
    power: 2.05,
    hits: 4,
    effectLabel: 'Fire dragon ALL',
    color: '#DC2626',
    secondaryColor: '#F97316',
    accent: '#FDE047',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'flame_breath',
  },
  {
    id: 'ult-thunder-breath',
    kanji: '雷呼',
    reading: 'raikoku',
    meaning: 'thunder breathing',
    name: 'Thunder Breathing',
    element: 'lightning',
    spCost: 20,
    power: 2.05,
    hits: 4,
    effectLabel: 'Bolt dome ALL',
    color: '#CA8A04',
    secondaryColor: '#38BDF8',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'thunder_breath',
  },
  {
    id: 'ult-flash-breath',
    kanji: '閃呼',
    reading: 'senkou',
    meaning: 'godspeed flash',
    name: 'Flash Breathing',
    element: 'lightning',
    spCost: 20,
    power: 2.0,
    hits: 6,
    effectLabel: 'Light X-cuts ALL',
    color: '#EAB308',
    secondaryColor: '#FFFFFF',
    accent: '#FEF9C3',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'flash_breath',
  },
  {
    id: 'ult-quirk',
    kanji: '個性',
    reading: 'kosei',
    meaning: 'heroic smash quirk',
    name: 'Quirk Smash',
    element: 'wind',
    spCost: 20,
    power: 2.1,
    hits: 3,
    effectLabel: 'Shockwave ALL',
    color: '#059669',
    secondaryColor: '#EF4444',
    accent: '#A7F3D0',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'quirk',
  },
  {
    id: 'ult-kamehame',
    kanji: '亀波',
    reading: 'kamehame',
    meaning: 'energy wave beam',
    name: 'Kame Energy Wave',
    element: 'water',
    spCost: 22,
    power: 2.15,
    hits: 5,
    effectLabel: 'Mega beam ALL',
    color: '#0284C7',
    secondaryColor: '#38BDF8',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'kamehame',
  },
  {
    id: 'ult-meteor',
    kanji: '星墜',
    reading: 'ryuusei',
    meaning: 'falling meteor shower',
    name: 'Meteor Fall',
    element: 'fire',
    spCost: 20,
    power: 2.05,
    hits: 5,
    effectLabel: 'Star rain ALL',
    color: '#7C2D12',
    secondaryColor: '#F59E0B',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'meteor',
  },
  {
    id: 'ult-ice',
    kanji: '氷龍',
    reading: 'hyouryuu',
    meaning: 'ice dragon blizzard',
    name: 'Frost Dragon',
    element: 'water',
    spCost: 20,
    power: 2.0,
    hits: 4,
    effectLabel: 'Blizzard ALL',
    color: '#0891B2',
    secondaryColor: '#67E8F9',
    accent: '#ECFEFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'ice',
  },
  // 14 NEW ANIME & TOKUSATSU OVERDRIVE ULTIMATES!
  {
    id: 'ult-ryuki-vent',
    kanji: '龍騎',
    reading: 'ryuuki',
    meaning: 'dragon rider kick',
    name: 'Ryuki Final Vent',
    element: 'fire',
    spCost: 22,
    power: 2.25,
    hits: 5,
    effectLabel: 'Dragon kick ALL',
    color: '#B91C1C',
    secondaryColor: '#F59E0B',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'ryuki_vent',
  },
  {
    id: 'ult-inferno-palm',
    kanji: '業火',
    reading: 'gouka',
    meaning: 'hellfire hand blaze',
    name: 'Inferno Palm',
    element: 'fire',
    spCost: 20,
    power: 2.1,
    hits: 4,
    effectLabel: 'Fire cone ALL',
    color: '#C2410C',
    secondaryColor: '#FACC15',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'inferno_palm',
  },
  {
    id: 'ult-white-dragon',
    kanji: '白龍',
    reading: 'hakuryuu',
    meaning: 'blue-eyes white dragon',
    name: 'White Dragon Burst',
    element: 'lightning',
    spCost: 22,
    power: 2.25,
    hits: 4,
    effectLabel: 'Neutron blast ALL',
    color: '#1E3A8A',
    secondaryColor: '#E0F2FE',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'white_dragon',
  },
  {
    id: 'ult-twin-rasengan',
    kanji: '双螺',
    reading: 'rasen',
    meaning: 'twin clone spiral orb',
    name: 'Twin Spiral Orb',
    element: 'wind',
    spCost: 20,
    power: 2.15,
    hits: 5,
    effectLabel: 'Clone rush ALL',
    color: '#0369A1',
    secondaryColor: '#38BDF8',
    accent: '#F0F9FF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'twin_rasengan',
  },
  {
    id: 'ult-genjutsu',
    kanji: '幻瞳',
    reading: 'genjutsu',
    meaning: 'crimson eye illusion',
    name: 'Crimson Genjutsu',
    element: 'none',
    spCost: 20,
    power: 2.1,
    hits: 3,
    effectLabel: 'Mind shatter ALL',
    color: '#7F1D1D',
    secondaryColor: '#DC2626',
    accent: '#FCA5A5',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'genjutsu',
  },
  {
    id: 'ult-acid-cloud',
    kanji: '毒雲',
    reading: 'dokuun',
    meaning: 'toxic acid storm',
    name: 'Acid Cloud',
    element: 'water',
    spCost: 20,
    power: 2.05,
    hits: 6,
    effectLabel: 'Acid rain ALL',
    color: '#581C87',
    secondaryColor: '#C026D3',
    accent: '#F5D0FE',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'acid_cloud',
  },
  {
    id: 'ult-shrine',
    kanji: '伏魔',
    reading: 'fukuma',
    meaning: 'malevolent shrine',
    name: 'Crimson Shrine',
    element: 'none',
    spCost: 24,
    power: 2.3,
    hits: 8,
    effectLabel: 'Domain slash ALL',
    color: '#450A0A',
    secondaryColor: '#EF4444',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'shrine',
  },
  {
    id: 'ult-hollow-purple',
    kanji: '虚紫',
    reading: 'murasaki',
    meaning: 'blue plus red purple',
    name: 'Void Purple',
    element: 'none',
    spCost: 24,
    power: 2.35,
    hits: 1,
    effectLabel: 'Erase beam ALL',
    color: '#4C1D95',
    secondaryColor: '#C084FC',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'hollow_purple',
  },
  {
    id: 'ult-cyclone',
    kanji: '竜巻',
    reading: 'tatsumaki',
    meaning: 'super cyclone storm',
    name: 'Super Cyclone',
    element: 'wind',
    spCost: 20,
    power: 2.1,
    hits: 6,
    effectLabel: 'Tornado lift ALL',
    color: '#0F766E',
    secondaryColor: '#5EEAD4',
    accent: '#F0FDFA',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'cyclone',
  },
  {
    id: 'ult-blade-storm',
    kanji: '千刃',
    reading: 'senjin',
    meaning: 'thousand thrown blades',
    name: 'Thousand Blades',
    element: 'wind',
    spCost: 20,
    power: 2.15,
    hits: 10,
    effectLabel: 'Knife barrage ALL',
    color: '#155E75',
    secondaryColor: '#22D3EE',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'blade_storm',
  },
  {
    id: 'ult-magma-punch',
    kanji: '熔拳',
    reading: 'youken',
    meaning: 'giant magma fist',
    name: 'Magma Fist',
    element: 'fire',
    spCost: 22,
    power: 2.25,
    hits: 1,
    effectLabel: 'Volcano smash ALL',
    color: '#7C2D12',
    secondaryColor: '#EF4444',
    accent: '#FDE047',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'magma_punch',
  },
  {
    id: 'ult-chidori',
    kanji: '千鳥',
    reading: 'chidori',
    meaning: 'thousand birds bolt',
    name: 'Lightning Blade',
    element: 'lightning',
    spCost: 20,
    power: 2.2,
    hits: 5,
    effectLabel: 'Volt thrust ALL',
    color: '#1D4ED8',
    secondaryColor: '#38BDF8',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'chidori',
  },
  {
    id: 'ult-susanoo',
    kanji: '守護',
    reading: 'susanoo',
    meaning: 'armored spectral titan',
    name: 'Armored Susanoo',
    element: 'lightning',
    spCost: 24,
    power: 2.35,
    hits: 3,
    effectLabel: 'Titan cleave ALL',
    color: '#5B21B6',
    secondaryColor: '#A855F7',
    accent: '#F5D0FE',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'susanoo',
  },
  {
    id: 'ult-ultimate-dragon',
    kanji: '究極',
    reading: 'kyuukyoku',
    meaning: 'triple white dragon',
    name: 'Ultimate Dragon',
    element: 'lightning',
    spCost: 26,
    power: 2.5,
    hits: 3,
    effectLabel: 'Triple burst ALL',
    color: '#1E40AF',
    secondaryColor: '#93C5FD',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'ultimate_dragon',
  },
  // --- 5 NEW LIGHTNING (PETIR) OVERDRIVES ---
  {
    id: 'ult-lightning-barrage',
    kanji: '迅雷嵐',
    reading: 'jinrai arashi',
    meaning: 'floating lightning barrage',
    name: 'Volt Tempest',
    element: 'lightning',
    spCost: 22,
    power: 2.35,
    hits: 6,
    effectLabel: 'Hovering bolt storm ALL',
    color: '#CA8A04',
    secondaryColor: '#FACC15',
    accent: '#FEF9C3',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'lightning_barrage',
  },
  {
    id: 'ult-rai-summon',
    kanji: '雷神降',
    reading: 'raijin kou',
    meaning: 'summon thunder god rai',
    name: 'Call of Rai',
    element: 'lightning',
    spCost: 25,
    power: 2.5,
    hits: 3,
    effectLabel: 'Raijin judgement ALL',
    color: '#A16207',
    secondaryColor: '#FDE047',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'rai_summon',
  },
  {
    id: 'ult-flash-bisect',
    kanji: '閃断',
    reading: 'sendan',
    meaning: 'lightning cleave bisect',
    name: 'Flash Bisect',
    element: 'lightning',
    spCost: 24,
    power: 2.48,
    hits: 2,
    effectLabel: 'Split enemy in two ALL',
    color: '#EAB308',
    secondaryColor: '#FEF08A',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'flash_bisect',
  },
  {
    id: 'ult-thunder-pillar',
    kanji: '雷柱',
    reading: 'raichuu',
    meaning: 'judgement thunder pillars',
    name: 'Thunder Pillars',
    element: 'lightning',
    spCost: 23,
    power: 2.4,
    hits: 5,
    effectLabel: '5 sky pillars ALL',
    color: '#0284C7',
    secondaryColor: '#FACC15',
    accent: '#FEF9C3',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'thunder_pillar',
  },
  {
    id: 'ult-volt-chariot',
    kanji: '電光撃',
    reading: 'denkou geki',
    meaning: 'voltaic zigzag rail dash',
    name: 'Voltaic Dash',
    element: 'lightning',
    spCost: 22,
    power: 2.38,
    hits: 5,
    effectLabel: 'Plasma zigzag ALL',
    color: '#D97706',
    secondaryColor: '#FDE047',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'volt_chariot',
  },
  // --- 5 NEW EARTH (TANAH) OVERDRIVES ---
  {
    id: 'ult-twin-palm-crush',
    kanji: '双掌圧',
    reading: 'soushou atsu',
    meaning: 'twin palm clap crush',
    name: 'Twin Palm Crush',
    element: 'earth',
    spCost: 22,
    power: 2.36,
    hits: 2,
    effectLabel: 'Giant palms clap ALL',
    color: '#92400E',
    secondaryColor: '#D97706',
    accent: '#FDE68A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'twin_palm_crush',
  },
  {
    id: 'ult-earth-smash',
    kanji: '地裂撃',
    reading: 'chiretsu geki',
    meaning: 'earth smash fissure blast',
    name: 'Earth Smash',
    element: 'earth',
    spCost: 24,
    power: 2.46,
    hits: 2,
    effectLabel: 'Split ground blast ALL',
    color: '#B45309',
    secondaryColor: '#F59E0B',
    accent: '#FEF9C3',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'earth_smash',
  },
  {
    id: 'ult-golem-charge',
    kanji: '巨岩像',
    reading: 'kyogan zou',
    meaning: 'titan stone golem charge',
    name: 'Golem Rush',
    element: 'earth',
    spCost: 25,
    power: 2.5,
    hits: 3,
    effectLabel: 'Stone golem ram ALL',
    color: '#78350F',
    secondaryColor: '#A16207',
    accent: '#FDE68A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'golem_charge',
  },
  {
    id: 'ult-boulder-rain',
    kanji: '落石嵐',
    reading: 'rakuseki arashi',
    meaning: 'vertical boulder rain',
    name: 'Boulder Rain',
    element: 'earth',
    spCost: 23,
    power: 2.4,
    hits: 6,
    effectLabel: 'Vertical rockfall ALL',
    color: '#713F12',
    secondaryColor: '#CA8A04',
    accent: '#FEF3C7',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'boulder_rain',
  },
  {
    id: 'ult-earth-spikes',
    kanji: '地槍陣',
    reading: 'chisou jin',
    meaning: 'rising earthen spikes',
    name: 'Terra Spikes',
    element: 'earth',
    spCost: 23,
    power: 2.42,
    hits: 4,
    effectLabel: '4 rock spears ALL',
    color: '#7C2D12',
    secondaryColor: '#B45309',
    accent: '#FCD34D',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'earth_spikes',
  },
  {
    id: 'ult-dragon-rider-slash',
    kanji: '龍騎斬',
    reading: 'ryuuki zan',
    meaning: 'mount giant dragon & flying slash',
    name: 'Sky Dragon Slash',
    element: 'wind',
    spCost: 26,
    power: 2.55,
    hits: 3,
    effectLabel: 'Dragon fly-cleave ALL',
    color: '#0369A1',
    secondaryColor: '#F59E0B',
    accent: '#FEF9C3',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'dragon_rider_slash',
  },
  {
    id: 'ult-tsunami',
    kanji: '大津波',
    reading: 'ootsunami',
    meaning: 'colossal tidal wave sweep off-screen',
    name: 'Abyssal Tsunami',
    element: 'water',
    spCost: 24,
    power: 2.48,
    hits: 2,
    effectLabel: 'Tidal sweep ALL',
    color: '#0369A1',
    secondaryColor: '#0EA5E9',
    accent: '#E0F2FE',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'tsunami',
  },
  {
    id: 'ult-great-wind-chop',
    kanji: '大風斬',
    reading: 'taifuuzan',
    meaning: 'giant gale blade chops enemy in half',
    name: 'Great Wind Chop',
    element: 'wind',
    spCost: 24,
    power: 2.52,
    hits: 2,
    effectLabel: 'Split cleave ALL',
    color: '#047857',
    secondaryColor: '#34D399',
    accent: '#ECFDF5',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'great_wind_chop',
  },
  {
    id: 'ult-hellfire-ash',
    kanji: '業火灰',
    reading: 'goukakai',
    meaning: 'hellfire reduces foe to ash and charcoal',
    name: 'Hellfire Cinder',
    element: 'fire',
    spCost: 25,
    power: 2.6,
    hits: 3,
    effectLabel: 'Incinerate ALL',
    color: '#7F1D1D',
    secondaryColor: '#EA580C',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'hellfire_ash',
  },
  {
    id: 'ult-rock-orbit-barrage',
    kanji: '旋岩雨',
    reading: 'sengan u',
    meaning: 'orbiting stones fire from every direction',
    name: 'Orbit Stone Barrage',
    element: 'earth',
    spCost: 24,
    power: 2.5,
    hits: 6,
    effectLabel: '6-way rock rain ALL',
    color: '#78350F',
    secondaryColor: '#D97706',
    accent: '#FEF3C7',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'rock_orbit_barrage',
  },
  {
    id: 'ult-glacier-dragon-slash',
    kanji: '氷龍断',
    reading: 'hyouryuudan',
    meaning: 'frost dragon freezes then one blue slash shatters',
    name: 'Glacier Dragon Shatter',
    element: 'water',
    spCost: 26,
    power: 2.62,
    hits: 2,
    effectLabel: 'Freeze + shatter ALL',
    color: '#0284C7',
    secondaryColor: '#67E8F9',
    accent: '#F0F9FF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'glacier_dragon_slash',
  },
  {
    id: 'ult-kirin',
    kanji: '麒麟雷',
    reading: 'kirin rai',
    meaning: 'holographic lightning dragon strikes from clouds',
    name: 'Kirin Thunder Dragon',
    element: 'lightning',
    spCost: 27,
    power: 2.7,
    hits: 1,
    effectLabel: 'Sky dragon bolt ALL',
    color: '#0284C7',
    secondaryColor: '#38BDF8',
    accent: '#E0F2FE',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'kirin',
  },
  {
    id: 'ult-portal-dragon',
    kanji: '龍門砲',
    reading: 'ryuumonhou',
    meaning: 'dimensional portal dragon annihilation',
    name: 'Portal Dragon Annihilation',
    element: 'lightning',
    spCost: 28,
    power: 2.85,
    hits: 6,
    effectLabel: '20s 6-Panel HD ALL',
    color: '#4C1D95',
    secondaryColor: '#D946EF',
    accent: '#7DD3FC',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'portal_dragon',
  },
  {
    id: 'ult-planetary-devastation',
    kanji: '地爆天星',
    reading: 'chibaku tensei',
    meaning: '3D gravity sphere planetary crush',
    name: 'Planetary Devastation 3D',
    element: 'wood',
    spCost: 28,
    power: 2.9,
    hits: 5,
    effectLabel: '3D Gravity Planet ALL',
    color: '#581C87',
    secondaryColor: '#F43F5E',
    accent: '#FDE047',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'planetary_devastation',
  },
  {
    id: 'ult-final-flash-3d',
    kanji: '終極閃光',
    reading: 'fainaru furasshu',
    meaning: 'celestial 3D space planet-breaker beam',
    name: 'Celestial Final Flash 3D',
    element: 'lightning',
    spCost: 28,
    power: 2.9,
    hits: 1,
    effectLabel: '3D Space Beam ALL',
    color: '#CA8A04',
    secondaryColor: '#FACC15',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'final_flash_3d',
  },
  {
    id: 'ult-starburst-gate',
    kanji: '星爆連斬',
    reading: 'seibaku renzan',
    meaning: '3D sword horizon 16-hit dual blade blitz',
    name: 'Dimension Blade Gate 3D',
    element: 'wind',
    spCost: 28,
    power: 2.9,
    hits: 16,
    effectLabel: '3D 16-Hit Blades ALL',
    color: '#0284C7',
    secondaryColor: '#F43F5E',
    accent: '#FACC15',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'starburst_gate',
  },
  {
    id: 'ult-getsuga-tensho',
    kanji: '月牙天衝',
    reading: 'getsuga tenshou',
    meaning: 'black crimson moon fang wave with face highlight',
    name: 'Black Getsuga Tensho',
    element: 'fire',
    spCost: 27,
    power: 2.85,
    hits: 3,
    effectLabel: 'Face Cut-In Moon ALL',
    color: '#7F1D1D',
    secondaryColor: '#EF4444',
    accent: '#FCA5A5',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'getsuga_tensho',
  },
  {
    id: 'ult-ishida-arrow',
    kanji: '光之雨矢',
    reading: 'hikari no ameya',
    meaning: 'quincy 3D sky sacred cyan arrow rain',
    name: 'Licht Regen Sacred Arrow',
    element: 'lightning',
    spCost: 27,
    power: 2.85,
    hits: 12,
    effectLabel: '3D Arrow Storm ALL',
    color: '#0369A1',
    secondaryColor: '#38BDF8',
    accent: '#E0F2FE',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'ishida_arrow',
  },
  {
    id: 'ult-shinji-bankai',
    kanji: '逆様邪八宝塞',
    reading: 'sakashima yokoshima',
    meaning: '3D inverted bankai lotus makes enemies attack allies',
    name: 'Inverted Bankai: Shinji 3D',
    element: 'wind',
    spCost: 29,
    power: 3.0,
    hits: 6,
    effectLabel: '3D Friendly Fire ALL',
    color: '#881337',
    secondaryColor: '#FBBF24',
    accent: '#FB7185',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'shinji_bankai',
  },
  {
    id: 'ult-ora-barrage',
    kanji: '星塵連打',
    reading: 'seijin renda',
    meaning: 'bare-hand supersonic fist barrage and uppercut',
    name: 'Starlight Fist Barrage',
    element: 'lightning',
    spCost: 27,
    power: 2.85,
    hits: 24,
    effectLabel: 'Bare-Hand Rush ALL',
    color: '#581C87',
    secondaryColor: '#C084FC',
    accent: '#FDE047',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'ora_barrage',
  },
  {
    id: 'ult-subzero-fatality',
    kanji: '極寒処刑',
    reading: 'gokkan shokei',
    meaning: 'cryo freeze and shatter fatality execution',
    name: 'Cryo Shatter Fatality',
    element: 'water',
    spCost: 28,
    power: 2.95,
    hits: 2,
    effectLabel: 'Fatality Shatter ALL',
    color: '#0C4A6E',
    secondaryColor: '#38BDF8',
    accent: '#EF4444',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'subzero_fatality',
  },
  {
    id: 'ult-united-states-smash',
    kanji: '合衆国粉砕',
    reading: 'gasshuukoku funsai',
    meaning: 'bare-hand 3D tornado dive smash impact',
    name: 'United States of Smash 3D',
    element: 'wind',
    spCost: 28,
    power: 2.95,
    hits: 1,
    effectLabel: '3D Cyclone Punch ALL',
    color: '#1E3A8A',
    secondaryColor: '#FACC15',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'united_states_smash',
  },
  {
    id: 'ult-unlimited-void',
    kanji: '無量空処',
    reading: 'muryoukuusho',
    meaning: '3D infinite cosmos domain void paralysis',
    name: 'Unlimited Void 3D',
    element: 'lightning',
    spCost: 29,
    power: 3.0,
    hits: 4,
    effectLabel: '3D Cosmic Domain ALL',
    color: '#1E1B4B',
    secondaryColor: '#7DD3FC',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'unlimited_void_3d',
  },
  {
    id: 'ult-thunder-god-flash',
    kanji: '飛雷神二段',
    reading: 'hiraishin nidan',
    meaning: '3D kunai teleport blitz and azure rasengan slam',
    name: 'Flying Raijin Flash 3D',
    element: 'lightning',
    spCost: 28,
    power: 2.9,
    hits: 4,
    effectLabel: '3D Kunai Teleport ALL',
    color: '#CA8A04',
    secondaryColor: '#FACC15',
    accent: '#38BDF8',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'thunder_god_flash',
  },
  {
    id: 'ult-excalibur-caliburn',
    kanji: '誓約勝利剣',
    reading: 'seiyaku shouriken',
    meaning: 'sacred golden starlight horizon pillar',
    name: 'Excalibur Horizon 3D',
    element: 'fire',
    spCost: 28,
    power: 2.9,
    hits: 1,
    effectLabel: 'Golden Pillar ALL',
    color: '#1E3A5F',
    secondaryColor: '#FACC15',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'excalibur_caliburn',
  },
  {
    id: 'ult-matrix-bullet-time',
    kanji: '弾丸時間連撃',
    reading: 'dangan jikan rengeki',
    meaning: '360-degree 3D slow-mo dodge and shockwave counter',
    name: 'Bullet-Time 360° Blitz 3D',
    element: 'wind',
    spCost: 28,
    power: 2.9,
    hits: 8,
    effectLabel: '3D Bullet Time ALL',
    color: '#14532D',
    secondaryColor: '#22C55E',
    accent: '#DCFCE7',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'matrix_bullet_time',
  },
  // --- 15 NEW ANIMATED-SKY OVERDRIVES (Clean Horizon, Zero Checkerboard Grids!) ---
  {
    id: 'ult-five-dragon-wing-slash',
    kanji: '五龍翼閃',
    reading: 'goryuu yokusen',
    meaning: 'summon 5 elemental dragons slashing with wings from every direction',
    name: 'Five Dragon Wing Slash',
    element: 'wind',
    spCost: 29,
    power: 3.05,
    hits: 5,
    effectLabel: '5 Flying Dragons ALL',
    color: '#1D4ED8',
    secondaryColor: '#F472B6',
    accent: '#FDE047',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'five_dragon_wing_slash',
  },
  {
    id: 'ult-cero-espada',
    kanji: '虚閃十刃',
    reading: 'sero esupada',
    meaning: 'hollow fingertip emerald-black warp beam under crescent moon',
    name: 'Cero Oscuras Beam',
    element: 'fire',
    spCost: 28,
    power: 2.95,
    hits: 1,
    effectLabel: 'Espada Cero ALL',
    color: '#065F46',
    secondaryColor: '#10B981',
    accent: '#A7F3D0',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'cero_espada',
  },
  {
    id: 'ult-kage-bunshin-barrage',
    kanji: '影分身連弾',
    reading: 'kagebunshin rendan',
    meaning: '8 shadow clones juggle and slam enemy one by one',
    name: 'Shadow Clone Barrage',
    element: 'wind',
    spCost: 27,
    power: 2.88,
    hits: 8,
    effectLabel: '8-Clone Combo ALL',
    color: '#9A3412',
    secondaryColor: '#F59E0B',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'kage_bunshin_barrage',
  },
  {
    id: 'ult-byakugan-twister',
    kanji: '八卦回天',
    reading: 'hakke kaiten',
    meaning: 'trigram seal spinning chakra vortex dome',
    name: 'Byakugan Twister',
    element: 'wind',
    spCost: 28,
    power: 2.92,
    hits: 12,
    effectLabel: 'Vortex Dome ALL',
    color: '#0E7490',
    secondaryColor: '#22D3EE',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'byakugan_twister',
  },
  {
    id: 'ult-compass-demon-fist',
    kanji: '破壊殺羅針',
    reading: 'hakaisatsu rashin',
    meaning: 'blood moon compass snowflake omni-directional punches',
    name: 'Compass Demon Fist',
    element: 'fire',
    spCost: 28,
    power: 2.94,
    hits: 9,
    effectLabel: 'Compass Rush ALL',
    color: '#9F1239',
    secondaryColor: '#F43F5E',
    accent: '#38BDF8',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'compass_demon_fist',
  },
  {
    id: 'ult-spirit-bomb-galaxy',
    kanji: '銀河元気玉',
    reading: 'ginga genkidama',
    meaning: 'aurora sky feeds colossal glowing star sphere',
    name: 'Galaxy Spirit Bomb',
    element: 'lightning',
    spCost: 29,
    power: 3.05,
    hits: 1,
    effectLabel: 'Aurora Bomb ALL',
    color: '#1E3A8A',
    secondaryColor: '#38BDF8',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'spirit_bomb_galaxy',
  },
  {
    id: 'ult-king-crimson-erase',
    kanji: '時間消去撃',
    reading: 'jikan shoukyo geki',
    meaning: 'erased time teleports behind enemy for fatal crimson strike',
    name: 'Time Erase Crimson Strike',
    element: 'fire',
    spCost: 28,
    power: 2.96,
    hits: 1,
    effectLabel: 'Time Skip Fatal ALL',
    color: '#7F1D1D',
    secondaryColor: '#EF4444',
    accent: '#C084FC',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'king_crimson_erase',
  },
  {
    id: 'ult-gum-gum-bajrang',
    kanji: '猿神覇王拳',
    reading: 'enjin haouken',
    meaning: 'colossal black-crimson sky haki fist descends from clouds',
    name: 'Bajrang Colossus Fist',
    element: 'earth',
    spCost: 29,
    power: 3.02,
    hits: 1,
    effectLabel: 'Sky Giant Fist ALL',
    color: '#4C1D95',
    secondaryColor: '#EF4444',
    accent: '#FACC15',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'gum_gum_bajrang',
  },
  {
    id: 'ult-orbital-icbm-swarm',
    kanji: '軌道衛星砲',
    reading: 'kidou eiseihou',
    meaning: '24 arcing micro missiles and orbital ion satellite beam',
    name: 'Orbital ICBM Swarm',
    element: 'fire',
    spCost: 28,
    power: 2.94,
    hits: 14,
    effectLabel: 'Missile + Ion Beam ALL',
    color: '#9A3412',
    secondaryColor: '#FB923C',
    accent: '#38BDF8',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'orbital_icbm_swarm',
  },
  {
    id: 'ult-shadow-monarch-arise',
    kanji: '影軍団召喚',
    reading: 'kage gundan shoukan',
    meaning: 'violet aurora summons shadow knights and wyvern',
    name: 'Shadow Monarch: Arise',
    element: 'lightning',
    spCost: 29,
    power: 3.04,
    hits: 6,
    effectLabel: 'Shadow Army ALL',
    color: '#3B0764',
    secondaryColor: '#A855F7',
    accent: '#38BDF8',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'shadow_monarch_arise',
  },
  {
    id: 'ult-atomic-purple-flare',
    kanji: '紫紺原子砲',
    reading: 'shikon genshihou',
    meaning: 'face cut-in triggers expanding cerulean-violet atomic dome',
    name: 'I Am Atomic: Nightfall',
    element: 'lightning',
    spCost: 29,
    power: 3.06,
    hits: 1,
    effectLabel: 'Atomic Dome ALL',
    color: '#312E81',
    secondaryColor: '#818CF8',
    accent: '#22D3EE',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'atomic_purple_flare',
  },
  {
    id: 'ult-celestial-meteor-sword',
    kanji: '天星聖剣',
    reading: 'tensei seiken',
    meaning: 'meteor shower sky drops colossal starlight greatsword',
    name: 'Celestial Starblade Fall',
    element: 'earth',
    spCost: 28,
    power: 2.95,
    hits: 1,
    effectLabel: 'Giant Star Sword ALL',
    color: '#1E1B4B',
    secondaryColor: '#38BDF8',
    accent: '#FACC15',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'celestial_meteor_sword',
  },
  {
    id: 'ult-chain-judgement-gate',
    kanji: '黄金鎖槍陣',
    reading: 'ougon sasoujin',
    meaning: 'golden sunset gates fire binding chains and holy lances',
    name: 'Gate of Golden Judgement',
    element: 'earth',
    spCost: 28,
    power: 2.92,
    hits: 6,
    effectLabel: 'Golden Gates ALL',
    color: '#78350F',
    secondaryColor: '#F59E0B',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'chain_judgement_gate',
  },
  {
    id: 'ult-sonic-boom-overdrive',
    kanji: '音速突破撃',
    reading: 'onsoku toppageki',
    meaning: 'mach-10 golden lightning orbit creates sonic implosion',
    name: 'Mach-10 Sonic Overdrive',
    element: 'lightning',
    spCost: 28,
    power: 2.94,
    hits: 5,
    effectLabel: 'Mach Sonic Boom ALL',
    color: '#1D4ED8',
    secondaryColor: '#FACC15',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'sonic_boom_overdrive',
  },
  {
    id: 'ult-crimson-flare-eclipse',
    kanji: '紅蓮蝕剣嵐',
    reading: 'guren shoku kenran',
    meaning: 'bleeding eclipse sky unleashes scarlet feather blade storm',
    name: 'Crimson Eclipse Phantom',
    element: 'fire',
    spCost: 29,
    power: 3.0,
    hits: 10,
    effectLabel: 'Eclipse Blades ALL',
    color: '#7F1D1D',
    secondaryColor: '#EF4444',
    accent: '#FACC15',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'crimson_flare_eclipse',
  },
  ...EXTRA_PORTAL_DRAGON_SKILLS_10,
  ...EXTRA_OVERRIDES_3,
  ...EXTRA_OVERRIDES_20,
  ...EXTRA_OVERRIDES_DARK_20,
];

// ---------------------------------------------------------------------------
// 10 GOKU-STYLE ANIME "AURA" BUFF SKILLS (Active until end of battle!)
// ---------------------------------------------------------------------------
export const RIDER_AURAS: RiderAura[] = [
  {
    id: 'aura-yellow',
    name: 'Golden Flash Aura',
    jpName: '黄金閃光オーラ',
    subtitle: 'Super golden flame spires & cyan sparks. +12% ATK & +5% Crit.',
    unlockHint: 'Playable now',
    primaryColor: '#FACC15',
    secondaryColor: '#FEF08A',
    lightningColor: '#38BDF8',
    atkMult: 1.12,
    critBonus: 0.05,
    defMult: 1,
    skillMult: 1.06,
    spRegenBonus: 4,
    timerBonusMs: 0,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-blue',
    name: 'God Blue Aura',
    jpName: '蒼神オーラ',
    subtitle: 'Sapphire blazing ki flames & white-blue sparks. +14% ATK & +8% Skill.',
    unlockHint: 'Playable now',
    primaryColor: '#2563EB',
    secondaryColor: '#7DD3FC',
    lightningColor: '#E0F2FE',
    atkMult: 1.14,
    critBonus: 0.05,
    defMult: 0.94,
    skillMult: 1.08,
    spRegenBonus: 5,
    timerBonusMs: 0,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-silver',
    name: 'Ultra Silver Aura',
    jpName: '極銀オーラ',
    subtitle: 'Shimmering silver-white heatwave & starlight specks. -16% DMG & +0.4s timer.',
    unlockHint: 'Playable now',
    primaryColor: '#CBD5E1',
    secondaryColor: '#FFFFFF',
    lightningColor: '#67E8F9',
    atkMult: 1.1,
    critBonus: 0.06,
    defMult: 0.84,
    skillMult: 1.1,
    spRegenBonus: 6,
    timerBonusMs: 400,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-rose',
    name: 'Rosé Flame Aura',
    jpName: '薔薇炎オーラ',
    subtitle: 'Vivid pink-magenta divine ki flames & dark edge. +15% Skill DMG.',
    unlockHint: 'Playable now',
    primaryColor: '#EC4899',
    secondaryColor: '#FBCFE8',
    lightningColor: '#A855F7',
    atkMult: 1.1,
    critBonus: 0.06,
    defMult: 0.95,
    skillMult: 1.15,
    spRegenBonus: 6,
    timerBonusMs: 0,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-orange',
    name: 'Solar Orange Aura',
    jpName: '太陽橙オーラ',
    subtitle: 'Roaring tangerine-gold flame spikes & bright embers. +16% ATK.',
    unlockHint: 'Playable now',
    primaryColor: '#F97316',
    secondaryColor: '#FDE047',
    lightningColor: '#FFF7ED',
    atkMult: 1.16,
    critBonus: 0.06,
    defMult: 0.97,
    skillMult: 1.09,
    spRegenBonus: 4,
    timerBonusMs: 0,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-cyan',
    name: 'Plasma Cyan Aura',
    jpName: '電蒼オーラ',
    subtitle: 'High-voltage teal-cyan flame crown & lightning. +10% Skill & +7 SP/turn.',
    unlockHint: 'Playable now',
    primaryColor: '#06B6D4',
    secondaryColor: '#CFFAFE',
    lightningColor: '#FDE047',
    atkMult: 1.08,
    critBonus: 0.05,
    defMult: 0.92,
    skillMult: 1.1,
    spRegenBonus: 7,
    timerBonusMs: 250,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-green',
    name: 'Emerald Gale Aura',
    jpName: '翠風旋オーラ',
    subtitle: 'Swirling jade wind flame spirals. -20% DMG taken & +0.6s prompt timer.',
    unlockHint: 'Playable now',
    primaryColor: '#10B981',
    secondaryColor: '#A7F3D0',
    lightningColor: '#FFFFFF',
    atkMult: 1.05,
    critBonus: 0.03,
    defMult: 0.8,
    skillMult: 1.05,
    spRegenBonus: 5,
    timerBonusMs: 600,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-purple',
    name: 'Violet Phantom Aura',
    jpName: '紫幻炎オーラ',
    subtitle: 'Twisting void plasma flames. +18% Skill DMG & +7 SP/turn.',
    unlockHint: 'Playable now',
    primaryColor: '#A855F7',
    secondaryColor: '#F0ABFC',
    lightningColor: '#E9D5FF',
    atkMult: 1.06,
    critBonus: 0.04,
    defMult: 0.94,
    skillMult: 1.18,
    spRegenBonus: 7,
    timerBonusMs: 0,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-red',
    name: 'Crimson Tempest Aura',
    jpName: '紅蓮雷オーラ',
    subtitle: 'Roaring scarlet vortex & purple lightning. +18% ATK & +8% Crit.',
    unlockHint: 'Playable now',
    primaryColor: '#EF4444',
    secondaryColor: '#FDA4AF',
    lightningColor: '#C4B5FD',
    atkMult: 1.18,
    critBonus: 0.08,
    defMult: 0.96,
    skillMult: 1.12,
    spRegenBonus: 5,
    timerBonusMs: 0,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  {
    id: 'aura-void',
    name: 'Obsidian Gold Aura',
    jpName: '黒金覇オーラ',
    subtitle: 'Shadow-black flames crowned with blazing gold arcs. +16% ATK & +12% Skill.',
    unlockHint: 'Playable now',
    primaryColor: '#18181B',
    secondaryColor: '#FACC15',
    lightningColor: '#FDE047',
    atkMult: 1.16,
    critBonus: 0.07,
    defMult: 0.9,
    skillMult: 1.12,
    spRegenBonus: 6,
    timerBonusMs: 0,
    requiredStageCleared: 0,
    unlockedByDefault: true,
  },
  ...EXTRA_AURAS_20,
];

// ---------------------------------------------------------------------------
// 0 → N1 GRAND ARCHIPELAGO: 27 ISLANDS · 135 LEVELS!
// - KANA: 2 isolated islands (10 levels, 3 waves/level)
// - N5:   5 islands (25 levels, 3 waves/level; Island 5 = JUKUGO)
// - N4:   5 islands (25 levels, 3 waves/level; Island 5 = JUKUGO)
// - N3:   5 islands (25 levels, 5 waves/level; Island 5 = JUKUGO)
// - N2:   5 islands (25 levels, 5 waves/level; Island 5 = JUKUGO)
// - N1:   5 islands (25 levels, 5 waves/level; Island 5 = JUKUGO)
// ---------------------------------------------------------------------------
export interface IslandDef {
  id: number;
  tier: RpgTier;
  chapter?: 1 | 2 | 3;
  indexInTier: number;
  name: string;
  jpName: string;
  theme: BossStage['theme'];
  promptMode: PromptMode;
  totalWaves: number;
  skyTop: string;
  skyBottom: string;
  groundTop: string;
  groundBottom: string;
  islandColor: string;
  islandStroke: string;
  bossName: string;
  bossJp: string;
  bossRomaji: string;
  bossKind: MonsterSpriteKind;
  weakness: RiderElement;
  dropId: string;
}

const TIER_PALETTES: Record<
  RpgTier,
  { theme: BossStage['theme']; skyTop: string; skyBottom: string; groundTop: string; groundBottom: string; land: string; stroke: string; waves: number }
> = {
  KANA: { theme: 'meadow', skyTop: '#60A5FA', skyBottom: '#DBEAFE', groundTop: '#65A30D', groundBottom: '#3F6212', land: '#65A30D', stroke: '#365314', waves: 5 },
  N5: { theme: 'meadow', skyTop: '#38BDF8', skyBottom: '#E0F2FE', groundTop: '#4D7C0F', groundBottom: '#365314', land: '#4D7C0F', stroke: '#1A2E05', waves: 3 },
  N4: { theme: 'foundry', skyTop: '#334155', skyBottom: '#64748B', groundTop: '#475569', groundBottom: '#1E293B', land: '#64748B', stroke: '#0F172A', waves: 3 },
  N3: { theme: 'shrine', skyTop: '#7C2D12', skyBottom: '#EA580C', groundTop: '#57534E', groundBottom: '#292524', land: '#C2410C', stroke: '#7C2D12', waves: 5 },
  N2: { theme: 'torii', skyTop: '#064E3B', skyBottom: '#0D9488', groundTop: '#374151', groundBottom: '#111827', land: '#059669', stroke: '#064E3B', waves: 5 },
  N1: { theme: 'castle', skyTop: '#18181B', skyBottom: '#581C87', groundTop: '#27272A', groundBottom: '#09090B', land: '#5B21B6', stroke: '#18181B', waves: 5 },
};

const TIER_PALETTES_CH2: Record<
  RpgTier,
  { theme: BossStage['theme']; skyTop: string; skyBottom: string; groundTop: string; groundBottom: string; land: string; stroke: string; waves: number }
> = {
  KANA: TIER_PALETTES.KANA,
  N5: { theme: 'torii', skyTop: '#0F766E', skyBottom: '#99F6E4', groundTop: '#15803D', groundBottom: '#14532D', land: '#10B981', stroke: '#064E3B', waves: 3 },
  N4: { theme: 'shrine', skyTop: '#312E81', skyBottom: '#818CF8', groundTop: '#3F3F46', groundBottom: '#18181B', land: '#4F46E5', stroke: '#1E1B4B', waves: 3 },
  N3: { theme: 'castle', skyTop: '#881337', skyBottom: '#FB7185', groundTop: '#44403C', groundBottom: '#1C1917', land: '#E11D48', stroke: '#4C0519', waves: 5 },
  N2: { theme: 'foundry', skyTop: '#1E293B', skyBottom: '#0EA5E9', groundTop: '#334155', groundBottom: '#0F172A', land: '#0284C7', stroke: '#0C4A6E', waves: 5 },
  N1: { theme: 'castle', skyTop: '#3B0764', skyBottom: '#C026D3', groundTop: '#18181B', groundBottom: '#09090B', land: '#9333EA', stroke: '#2E1065', waves: 5 },
};

const TIER_PALETTES_CH3: Record<
  RpgTier,
  { theme: BossStage['theme']; skyTop: string; skyBottom: string; groundTop: string; groundBottom: string; land: string; stroke: string; waves: number }
> = {
  KANA: TIER_PALETTES.KANA,
  N5: { theme: 'shrine', skyTop: '#B45309', skyBottom: '#FDE68A', groundTop: '#3F6212', groundBottom: '#1A2E05', land: '#CA8A04', stroke: '#713F12', waves: 3 },
  N4: { theme: 'torii', skyTop: '#065F46', skyBottom: '#6EE7B7', groundTop: '#374151', groundBottom: '#111827', land: '#0D9488', stroke: '#042F2E', waves: 3 },
  N3: { theme: 'foundry', skyTop: '#4C1D95', skyBottom: '#A78BFA', groundTop: '#292524', groundBottom: '#09090B', land: '#7C3AED', stroke: '#2E1065', waves: 5 },
  N2: { theme: 'shrine', skyTop: '#7C2D12', skyBottom: '#FBBF24', groundTop: '#451A03', groundBottom: '#1C1917', land: '#D97706', stroke: '#451A03', waves: 5 },
  N1: { theme: 'castle', skyTop: '#09090B', skyBottom: '#DC2626', groundTop: '#18181B', groundBottom: '#000000', land: '#B91C1C', stroke: '#450A0A', waves: 5 },
};

interface RawIslandSeed {
  tier: RpgTier;
  chapter?: 1 | 2 | 3;
  name: string;
  jp: string;
  promptMode: PromptMode;
  bossName: string;
  bossJp: string;
  bossRomaji: string;
  bossKind: MonsterSpriteKind;
  weak: RiderElement;
  drop: string;
}

const RAW_ISLANDS: RawIslandSeed[] = [
  // KANA: 2 Isolated Islands (10 levels total)
  { tier: 'KANA', name: 'Hiragana Isle', jp: 'ひらがな島', promptMode: 'hiragana', bossName: 'King A-Slime', bossJp: 'あスライム王', bossRomaji: 'a suraimu-ou', bossKind: 'jelly', weak: 'fire', drop: 'charm-vowel' },
  { tier: 'KANA', name: 'Katakana Isle', jp: 'カタカナ島', promptMode: 'katakana', bossName: 'Glitch Bot Shi', bossJp: 'ロボ・シ', bossRomaji: 'robo shi', bossKind: 'bot', weak: 'water', drop: 'tag-katakana' },

  // N5: 5 Islands (25 levels, 3 waves/level, Island 5 = Jukugo!)
  { tier: 'N5', name: 'Dawn Meadow', jp: '朝の草原', promptMode: 'kanji', bossName: 'Goblin Chief', bossJp: '草ゴブリン長', bossRomaji: 'kusa goburin', bossKind: 'goblin', weak: 'fire', drop: 'fang-goblin' },
  { tier: 'N5', name: 'Sakura Shrine', jp: '桜の社', promptMode: 'kanji', bossName: 'Sakura Shroom', bossJp: '大桜キノコ', bossRomaji: 'oosakura kinoko', bossKind: 'shroom', weak: 'wind', drop: 'petal-sakura' },
  { tier: 'N5', name: 'River Valley', jp: '川の渓谷', promptMode: 'kanji', bossName: 'River Kraken', bossJp: '川タコ王', bossRomaji: 'kawa tako-ou', bossKind: 'tentacle', weak: 'wood', drop: 'ink-kraken' },
  { tier: 'N5', name: 'Bamboo Ridge', jp: '竹の尾根', promptMode: 'kanji', bossName: 'Jade Leaf Rex', bossJp: '緑リュウ帝', bossRomaji: 'midori ryuu', bossKind: 'dino', weak: 'fire', drop: 'scale-dino' },
  { tier: 'N5', name: 'Jukugo Gate', jp: '熟語門 N5', promptMode: 'jukugo', bossName: 'Amber Golem', bossJp: '琥珀ゴーレム', bossRomaji: 'kohaku gooremu', bossKind: 'golem', weak: 'water', drop: 'scroll-n5' },

  // N4: 7 Islands (35 levels, 3 waves/level, distinct kanji buckets per island!)
  { tier: 'N4', name: 'Rust Pier', jp: '錆び桟橋', promptMode: 'kanji', bossName: 'Admiral Crab', bossJp: '鉄カニ将軍', bossRomaji: 'tetsu kani', bossKind: 'crab', weak: 'lightning', drop: 'shell-crab' },
  { tier: 'N4', name: 'Static Tower', jp: '静電の塔', promptMode: 'kanji', bossName: 'Omega Drone', bossJp: 'オメガ機', bossRomaji: 'omega-ki', bossKind: 'drone', weak: 'water', drop: 'shard-spark' },
  { tier: 'N4', name: 'Chrome Dock', jp: '銀の港', promptMode: 'kanji', bossName: 'Silver Warden', bossJp: '銀機甲神', bossRomaji: 'gin kikoushin', bossKind: 'golem', weak: 'lightning', drop: 'ore-mithril' },
  { tier: 'N4', name: 'Sapphire Reef', jp: '蒼の岩礁', promptMode: 'kanji', bossName: 'Mecha Kraken', bossJp: '鋼クラーケン', bossRomaji: 'hagane kuraaken', bossKind: 'tentacle', weak: 'lightning', drop: 'gem-sapphire' },
  { tier: 'N4', name: 'Jukugo Harbor', jp: '熟語港 N4', promptMode: 'jukugo', bossName: 'Koban Oni', bossJp: '小判の鬼', bossRomaji: 'koban oni', bossKind: 'oni', weak: 'water', drop: 'scroll-n4' },
  { tier: 'N4', name: 'Coral Lighthouse', jp: '珊瑚灯台', promptMode: 'kanji', bossName: 'Coral Automaton', bossJp: '珊瑚機兵', bossRomaji: 'sango kihei', bossKind: 'bot', weak: 'lightning', drop: 'shell-crab' },
  { tier: 'N4', name: 'Typhoon Strait', jp: '台風海峡', promptMode: 'jukugo', bossName: 'Tempest Wyrm', bossJp: '嵐竜王', bossRomaji: 'arashi ryuu-ou', bossKind: 'dragon', weak: 'wind', drop: 'shard-spark' },

  // N3: 7 Islands (35 levels, 5 waves/level, distinct kanji buckets per island!)
  { tier: 'N3', name: 'Ember Shrine', jp: '火の神殿', promptMode: 'kanji', bossName: 'Ember Oni', bossJp: '火の鬼', bossRomaji: 'hi no oni', bossKind: 'oni', weak: 'river', drop: 'horn-oni' },
  { tier: 'N3', name: 'Magma Caldera', jp: '溶岩火口', promptMode: 'kanji', bossName: 'Magma Slime', bossJp: '溶岩ゼリー帝', bossRomaji: 'yougan zerii', bossKind: 'jelly', weak: 'water', drop: 'gem-ruby' },
  { tier: 'N3', name: 'Ashen Bridge', jp: '灰の大橋', promptMode: 'kanji', bossName: 'Ash Titan', bossJp: '灰ゴーレム王', bossRomaji: 'hai gooremu', bossKind: 'golem', weak: 'river', drop: 'fan-iron' },
  { tier: 'N3', name: 'Kitsune Cavern', jp: '狐の洞', promptMode: 'kanji', bossName: 'Mask Phantom', bossJp: '狐面の亡霊', bossRomaji: 'kitsune bourei', bossKind: 'ghost', weak: 'fire', drop: 'mask-fox' },
  { tier: 'N3', name: 'Jukugo Volcano', jp: '熟語火山 N3', promptMode: 'jukugo', bossName: 'Inferno Drake', bossJp: '炎竜王', bossRomaji: 'enryuu-ou', bossKind: 'dragon', weak: 'river', drop: 'scroll-n3' },
  { tier: 'N3', name: 'Cinder Keep', jp: '灰燼の城', promptMode: 'kanji', bossName: 'Cinder Tengu', bossJp: '燼天狗', bossRomaji: 'jin tengu', bossKind: 'tengu', weak: 'water', drop: 'horn-oni' },
  { tier: 'N3', name: 'Basalt Forge', jp: '玄武鍛冶場', promptMode: 'jukugo', bossName: 'Forge Sovereign', bossJp: '鍛冶魔神', bossRomaji: 'kaji majin', bossKind: 'another_rider', weak: 'river', drop: 'gem-ruby' },

  // N2: 7 Islands (35 levels, 5 waves/level, distinct kanji buckets per island!)
  { tier: 'N2', name: 'Storm Torii', jp: '嵐の鳥居', promptMode: 'kanji', bossName: 'Tengu Gale', bossJp: '風の天狗', bossRomaji: 'kaze no tengu', bossKind: 'tengu', weak: 'wood', drop: 'plume-tengu' },
  { tier: 'N2', name: 'Whispering Grove', jp: '霊木の林', promptMode: 'kanji', bossName: 'Phantom Crow', bossJp: '幻カラス王', bossRomaji: 'maboroshi karasu', bossKind: 'crow', weak: 'lightning', drop: 'jade-magatama' },
  { tier: 'N2', name: 'Mist Lagoon', jp: '霧の入江', promptMode: 'kanji', bossName: 'Tide Kraken', bossJp: '大川タコ帝', bossRomaji: 'ookawa tako', bossKind: 'tentacle', weak: 'wood', drop: 'pearl-tide' },
  { tier: 'N2', name: 'Jade Sanctuary', jp: '翠の聖域', promptMode: 'kanji', bossName: 'Thunder Tengu', bossJp: '雷天狗', bossRomaji: 'kaminari tengu', bossKind: 'tengu', weak: 'wood', drop: 'orb-tempest' },
  { tier: 'N2', name: 'Jukugo Spire', jp: '熟語尖塔 N2', promptMode: 'jukugo', bossName: 'Mirror Golem', bossJp: '神鏡の巨人', bossRomaji: 'shinkyou kyojin', bossKind: 'golem', weak: 'lightning', drop: 'scroll-n2' },
  { tier: 'N2', name: 'Cloud Pagoda', jp: '雲上の五重塔', promptMode: 'kanji', bossName: 'Cloud Avatar', bossJp: '雲精霊帝', bossRomaji: 'kumo seirei', bossKind: 'humanoid_elemental', weak: 'lightning', drop: 'plume-tengu' },
  { tier: 'N2', name: 'Emerald Canyon', jp: '翡翠渓谷', promptMode: 'jukugo', bossName: 'Jade Wyrm', bossJp: '翠竜王', bossRomaji: 'sui ryuu-ou', bossKind: 'dragon', weak: 'wood', drop: 'pearl-tide' },

  // N1: 7 Islands (35 levels, 5 waves/level, distinct kanji buckets per island!)
  { tier: 'N1', name: 'Shadow Moat', jp: '闇の堀', promptMode: 'kanji', bossName: 'Void Kraken', bossJp: '闇クラーケン', bossRomaji: 'yami kuraaken', bossKind: 'tentacle', weak: 'lightning', drop: 'core-obsidian' },
  { tier: 'N1', name: 'Eclipse Stairs', jp: '月蝕の階段', promptMode: 'kanji', bossName: 'Lunar Phantom', bossJp: '月影の亡霊', bossRomaji: 'tsukikage bourei', bossKind: 'ghost', weak: 'lightning', drop: 'gem-moon' },
  { tier: 'N1', name: 'Void Courtyard', jp: '虚無の中庭', promptMode: 'kanji', bossName: 'Obsidian Rex', bossJp: '黒曜リュウ帝', bossRomaji: 'kokuyou ryuu', bossKind: 'dino', weak: 'lightning', drop: 'crown-eclipse' },
  { tier: 'N1', name: 'Astral Keep', jp: '星辰の砦', promptMode: 'kanji', bossName: 'Star Wyvern', bossJp: '星竜王', bossRomaji: 'hoshi ryuu-ou', bossKind: 'dragon', weak: 'lightning', drop: 'gem-star' },
  { tier: 'N1', name: 'Obsidian Crown', jp: '漢字城本丸 N1', promptMode: 'jukugo', bossName: 'Kanji Shogun', bossJp: '漢字将軍', bossRomaji: 'kanji shougun', bossKind: 'shogun', weak: 'lightning', drop: 'seal-shogun' },
  { tier: 'N1', name: 'Abyssal Sanctum', jp: '深淵聖堂', promptMode: 'kanji', bossName: 'Abyss Wraith', bossJp: '深淵の幽帝', bossRomaji: 'shinen yuutei', bossKind: 'humanoid_ghost', weak: 'fire', drop: 'core-obsidian' },
  { tier: 'N1', name: 'Emperor Horizon', jp: '覇王の地平 N1', promptMode: 'jukugo', bossName: 'Null Sovereign', bossJp: '虚空覇王', bossRomaji: 'kokuu haou', bossKind: 'dragon', weak: 'lightning', drop: 'gem-moon' },
];

// Chapter II & Chapter III Islands across EVERY JLPT Tier N5–N1 (20+ Brand-New Boss Variants & New Monsters!)
const RAW_ISLANDS_CHAPTERS_2_3: RawIslandSeed[] = [
  // ---------- CHAPTER II ----------
  // N5 Ch.II (5 Islands, 25 Levels)
  { tier: 'N5', chapter: 2, name: 'Cobweb Canopy', jp: '蜘蛛の樹海', promptMode: 'kanji', bossName: 'Arachne Matriarch', bossJp: '大蜘蛛女王', bossRomaji: 'oogumo joou', bossKind: 'boss_arachne', weak: 'fire', drop: 'fang-goblin' },
  { tier: 'N5', chapter: 2, name: 'Boggy Lantern', jp: '幽霊沼', promptMode: 'kanji', bossName: 'Yurei Empress', bossJp: '白衣幽霊姫', bossRomaji: 'hakui yuurei-hime', bossKind: 'boss_yurei_empress', weak: 'fire', drop: 'petal-sakura' },
  { tier: 'N5', chapter: 2, name: 'Azure Goo Marsh', jp: '碧粘液湿原', promptMode: 'kanji', bossName: 'Slime Colossus', bossJp: '泡粘巨神', bossRomaji: 'awanen kyojin', bossKind: 'boss_slime_colossus', weak: 'lightning', drop: 'gel-slime' },
  { tier: 'N5', chapter: 2, name: 'Twilight Reedbed', jp: '蜻蛉の葦原', promptMode: 'kanji', bossName: 'Yanma Emperor', bossJp: '大鬼蜻蜓帝', bossRomaji: 'oniyanma-tei', bossKind: 'boss_dragonfly_lord', weak: 'wind', drop: 'scale-dino' },
  { tier: 'N5', chapter: 2, name: 'Tengu Crest II', jp: '熟語大天狗 N5', promptMode: 'jukugo', bossName: 'Daitengu Sensei', bossJp: '大天狗導師', bossRomaji: 'daitengu doushi', bossKind: 'boss_daitengu', weak: 'lightning', drop: 'scroll-n5' },

  // N4 Ch.II (7 Islands, 35 Levels)
  { tier: 'N4', chapter: 2, name: 'Buzzing Trench', jp: '大蠅の渓谷', promptMode: 'kanji', bossName: 'Beelzebub Swarm', bossJp: '蒼蠅魔王', bossRomaji: 'souyou maou', bossKind: 'boss_beelzebub', weak: 'fire', drop: 'shard-spark' },
  { tier: 'N4', chapter: 2, name: 'Moonmoth Hollow', jp: '月蛾の洞穴', promptMode: 'kanji', bossName: 'Moth Seraph', bossJp: '聖光蛾王', bossRomaji: 'seikou ga-ou', bossKind: 'boss_moth_seraph', weak: 'fire', drop: 'gem-sapphire' },
  { tier: 'N4', chapter: 2, name: 'Bone Dry Harbor', jp: '骸骨埠頭', promptMode: 'kanji', bossName: 'Bone Shogun', bossJp: '骸骨大将軍', bossRomaji: 'gaikotsu taishougun', bossKind: 'boss_bone_shogun', weak: 'fire', drop: 'ore-mithril' },
  { tier: 'N4', chapter: 2, name: 'Golden Scarab Sand', jp: '黄金甲虫砂漠', promptMode: 'kanji', bossName: 'Scarab Emperor', bossJp: '黄金甲虫帝', bossRomaji: 'ougon kouchuu-tei', bossKind: 'boss_scarab_emperor', weak: 'water', drop: 'shell-crab' },
  { tier: 'N4', chapter: 2, name: 'Jukugo Citadel II', jp: '熟語城砦 N4', promptMode: 'jukugo', bossName: 'Mech Titan', bossJp: '重装機甲神', bossRomaji: 'juusou kikoushin', bossKind: 'boss_mech_titan', weak: 'lightning', drop: 'scroll-n4' },
  { tier: 'N4', chapter: 2, name: 'Spectral Cemetery', jp: '妖霊墓地', promptMode: 'kanji', bossName: 'Ghost Phantom', bossJp: '冥府大亡霊', bossRomaji: 'meifu daibourei', bossKind: 'boss_ghost_phantom', weak: 'fire', drop: 'gem-sapphire' },
  { tier: 'N4', chapter: 2, name: 'Kitsune Pagoda II', jp: '九尾熟語塔 N4', promptMode: 'jukugo', bossName: 'Kitsune Empress', bossJp: '九尾狐女帝', bossRomaji: 'kyuubi jotei', bossKind: 'boss_kitsune_empress', weak: 'water', drop: 'scroll-n4' },

  // N3 Ch.II (7 Islands, 35 Levels)
  { tier: 'N3', chapter: 2, name: 'Oni Blood Bastion', jp: '鬼神血砦', promptMode: 'kanji', bossName: 'Oni Warlord', bossJp: '紅蓮大鬼王', bossRomaji: 'guren daiki-ou', bossKind: 'boss_oni_warlord', weak: 'water', drop: 'horn-oni' },
  { tier: 'N3', chapter: 2, name: 'Three-Head Marsh', jp: '九頭竜湿地', promptMode: 'kanji', bossName: 'Venom Hydra', bossJp: '三頭毒竜', bossRomaji: 'santou dokuryuu', bossKind: 'boss_hydra', weak: 'fire', drop: 'gem-ruby' },
  { tier: 'N3', chapter: 2, name: 'Thunder Shrine II', jp: '雷神の祠', promptMode: 'kanji', bossName: 'Raijin Thunder', bossJp: '雷神太鼓王', bossRomaji: 'raijin taiko-ou', bossKind: 'boss_thunder_raijin', weak: 'wood', drop: 'fan-iron' },
  { tier: 'N3', chapter: 2, name: 'Cursed Lich Crypt', jp: '死霊王の墓所', promptMode: 'kanji', bossName: 'Frost Lich King', bossJp: '死霊大魔帝', bossRomaji: 'shiryou daimatei', bossKind: 'boss_lich_king', weak: 'fire', drop: 'mask-fox' },
  { tier: 'N3', chapter: 2, name: 'Jukugo Abyss II', jp: '熟語深淵 N3', promptMode: 'jukugo', bossName: 'Void Emperor', bossJp: '虚空暗黒帝', bossRomaji: 'kokuu ankokutei', bossKind: 'boss_void_emperor', weak: 'lightning', drop: 'scroll-n3' },
  { tier: 'N3', chapter: 2, name: 'Seraph Ruin', jp: '堕天聖域', promptMode: 'kanji', bossName: 'Seraph Warden', bossJp: '六翼熾天使', bossRomaji: 'rokuyoku shitenshi', bossKind: 'boss_seraph_warden', weak: 'fire', drop: 'gem-ruby' },
  { tier: 'N3', chapter: 2, name: 'Widow Web Caldera', jp: '毒蜘蛛火口', promptMode: 'jukugo', bossName: 'Widow Arachne', bossJp: '黒寡婦女王', bossRomaji: 'kurogoke joou', bossKind: 'boss_arachne', weak: 'fire', drop: 'scroll-n3' },

  // N2 Ch.II (7 Islands, 35 Levels)
  { tier: 'N2', chapter: 2, name: 'Plague Fly Mire', jp: '瘴気蠅沼', promptMode: 'kanji', bossName: 'Blight Beelzebub', bossJp: '瘴気蠅魔帝', bossRomaji: 'shouki youmatei', bossKind: 'boss_beelzebub', weak: 'fire', drop: 'plume-tengu' },
  { tier: 'N2', chapter: 2, name: 'Prism Dragonfly Ridge', jp: '虹蜻蛉尾根', promptMode: 'kanji', bossName: 'Azure Dragonfly', bossJp: '蒼穹蜻蛉王', bossRomaji: 'soukyuu tonbo-ou', bossKind: 'boss_dragonfly_lord', weak: 'lightning', drop: 'jade-magatama' },
  { tier: 'N2', chapter: 2, name: 'White Kimono Bridge', jp: '幽霊白橋', promptMode: 'kanji', bossName: 'Yurei Shogunate', bossJp: '怨霊女皇', bossRomaji: 'onryou jokou', bossKind: 'boss_yurei_empress', weak: 'lightning', drop: 'pearl-tide' },
  { tier: 'N2', chapter: 2, name: 'Rotting Ossuary', jp: '白骨霊廟', promptMode: 'kanji', bossName: 'Samurai Lich', bossJp: '骨武者大王', bossRomaji: 'honemusha daiou', bossKind: 'boss_bone_shogun', weak: 'fire', drop: 'orb-tempest' },
  { tier: 'N2', chapter: 2, name: 'Jukugo Gel Spire', jp: '熟語粘塔 N2', promptMode: 'jukugo', bossName: 'Bubbled Colossus', bossJp: '泡スライム神', bossRomaji: 'awa suraimu-shin', bossKind: 'boss_slime_colossus', weak: 'lightning', drop: 'scroll-n2' },
  { tier: 'N2', chapter: 2, name: 'Kurama Tengu Peak', jp: '鞍馬天狗峰', promptMode: 'kanji', bossName: 'Kurama Daitengu', bossJp: '鞍馬大天狗', bossRomaji: 'kurama daitengu', bossKind: 'boss_daitengu', weak: 'lightning', drop: 'plume-tengu' },
  { tier: 'N2', chapter: 2, name: 'Lunar Moth Terrace', jp: '熟語月蛾壇 N2', promptMode: 'jukugo', bossName: 'Eclipse Moth', bossJp: '月蝕鱗粉王', bossRomaji: 'gesshoku rinpun-ou', bossKind: 'boss_moth_seraph', weak: 'fire', drop: 'pearl-tide' },

  // N1 Ch.II (7 Islands, 35 Levels)
  { tier: 'N1', chapter: 2, name: 'Raijin Sky Citadel', jp: '雷帝天空城', promptMode: 'kanji', bossName: 'Supreme Raijin', bossJp: '天界大雷神', bossRomaji: 'tenkai dairaizin', bossKind: 'boss_thunder_raijin', weak: 'wood', drop: 'core-obsidian' },
  { tier: 'N1', chapter: 2, name: 'Kyuubi Crimson Hall', jp: '九尾紅殿', promptMode: 'kanji', bossName: 'Nine-Tail Sovereign', bossJp: '妖狐神皇', bossRomaji: 'youko shinkou', bossKind: 'boss_kitsune_empress', weak: 'water', drop: 'gem-moon' },
  { tier: 'N1', chapter: 2, name: 'Tri-Hydra Rift', jp: '冥界三頭裂', promptMode: 'kanji', bossName: 'Abyss Hydra', bossJp: '深淵九頭竜', bossRomaji: 'shinen kuzuryuu', bossKind: 'boss_hydra', weak: 'lightning', drop: 'crown-eclipse' },
  { tier: 'N1', chapter: 2, name: 'Omega Steel Gate', jp: '超機神門', promptMode: 'kanji', bossName: 'Aegis Mech Titan', bossJp: '超機甲皇帝', bossRomaji: 'chou kikou koutei', bossKind: 'boss_mech_titan', weak: 'lightning', drop: 'gem-star' },
  { tier: 'N1', chapter: 2, name: 'Jukugo Throne II', jp: '熟語玉座 N1', promptMode: 'jukugo', bossName: 'Grand Lich Emperor', bossJp: '不死大魔王', bossRomaji: 'fushi daimaou', bossKind: 'boss_lich_king', weak: 'fire', drop: 'seal-shogun' },
  { tier: 'N1', chapter: 2, name: 'Imperial Scarab Vault', jp: '聖甲虫宝庫', promptMode: 'kanji', bossName: 'Pharaoh Scarab', bossJp: '太陽甲虫王', bossRomaji: 'taiyou kouchuu-ou', bossKind: 'boss_scarab_emperor', weak: 'water', drop: 'core-obsidian' },
  { tier: 'N1', chapter: 2, name: 'Astral Seraph Apex', jp: '熾天使頂 N1', promptMode: 'jukugo', bossName: 'True Seraph Warden', bossJp: '天輪熾天使', bossRomaji: 'tenrin shitenshi', bossKind: 'boss_seraph_warden', weak: 'lightning', drop: 'gem-moon' },

  // ---------- CHAPTER III ----------
  // N5 Ch.III (5 Islands, 25 Levels)
  { tier: 'N5', chapter: 3, name: 'Amber Hornet Glade', jp: '黄金昆虫森', promptMode: 'kanji', bossName: 'Jewel Scarab', bossJp: '琥珀甲虫', bossRomaji: 'kohaku kouchuu', bossKind: 'boss_scarab_emperor', weak: 'fire', drop: 'fang-goblin' },
  { tier: 'N5', chapter: 3, name: 'Lantern Yurei Well', jp: '古井戸の霊', promptMode: 'kanji', bossName: 'Well Ghost Spirit', bossJp: '古井戸怨霊', bossRomaji: 'furuido onryou', bossKind: 'boss_ghost_phantom', weak: 'fire', drop: 'petal-sakura' },
  { tier: 'N5', chapter: 3, name: 'Skeleton Bamboo', jp: '竹林骸骨砦', promptMode: 'kanji', bossName: 'Rattle Skeleton', bossJp: '竹骸骨将', bossRomaji: 'take gaikotsu', bossKind: 'boss_bone_shogun', weak: 'wind', drop: 'scale-dino' },
  { tier: 'N5', chapter: 3, name: 'Green Bubble Pond', jp: '翠泡スライム池', promptMode: 'kanji', bossName: 'Emerald Gel Lord', bossJp: '翠泡粘帝', bossRomaji: 'suiho nentei', bossKind: 'boss_slime_colossus', weak: 'fire', drop: 'gel-slime' },
  { tier: 'N5', chapter: 3, name: 'Jukugo Peak III', jp: '熟語頂上 N5', promptMode: 'jukugo', bossName: 'Ruby Oni Chief', bossJp: '紅鬼大将', bossRomaji: 'akaoni taishou', bossKind: 'boss_oni_warlord', weak: 'water', drop: 'scroll-n5' },

  // N4 Ch.III (7 Islands, 35 Levels)
  { tier: 'N4', chapter: 3, name: 'Silk Cocoon Cave', jp: '白繭の洞窟', promptMode: 'kanji', bossName: 'Silk Arachne', bossJp: '銀糸大蜘蛛', bossRomaji: 'ginshi oogumo', bossKind: 'boss_arachne', weak: 'fire', drop: 'shell-crab' },
  { tier: 'N4', chapter: 3, name: 'Neon Fly Factory', jp: '電蠅工場', promptMode: 'kanji', bossName: 'Cyber Fly King', bossJp: '機甲大蠅王', bossRomaji: 'kikou oobae-ou', bossKind: 'boss_beelzebub', weak: 'lightning', drop: 'shard-spark' },
  { tier: 'N4', chapter: 3, name: 'Gale Dragonfly Bay', jp: '烈風蜻蛉湾', promptMode: 'kanji', bossName: 'Crimson Dragonfly', bossJp: '紅蓮蜻蛉王', bossRomaji: 'guren tonbo-ou', bossKind: 'boss_dragonfly_lord', weak: 'lightning', drop: 'ore-mithril' },
  { tier: 'N4', chapter: 3, name: 'Obon Yurei Harbor', jp: 'お盆幽霊港', promptMode: 'kanji', bossName: 'Obon Yurei Queen', bossJp: 'お盆白幽霊', bossRomaji: 'obon shiro-yuurei', bossKind: 'boss_yurei_empress', weak: 'fire', drop: 'gem-sapphire' },
  { tier: 'N4', chapter: 3, name: 'Jukugo Foundry III', jp: '熟語鉄壁 N4', promptMode: 'jukugo', bossName: 'Giga Mech Titan', bossJp: '鋼鉄巨神兵', bossRomaji: 'koutetsu kyojinhei', bossKind: 'boss_mech_titan', weak: 'water', drop: 'scroll-n4' },
  { tier: 'N4', chapter: 3, name: 'Pollen Moth Grove', jp: '光鱗蛾の森', promptMode: 'kanji', bossName: 'Gilded Moth', bossJp: '黄金毒蛾帝', bossRomaji: 'ougon dokuga-tei', bossKind: 'boss_moth_seraph', weak: 'wind', drop: 'shell-crab' },
  { tier: 'N4', chapter: 3, name: 'Thunder Drum Reef', jp: '雷鼓の岩礁', promptMode: 'jukugo', bossName: 'Storm Raijin', bossJp: '嵐雷太鼓神', bossRomaji: 'aranrai taikoshin', bossKind: 'boss_thunder_raijin', weak: 'wood', drop: 'scroll-n4' },

  // N3 Ch.III (7 Islands, 35 Levels)
  { tier: 'N3', chapter: 3, name: 'Shrine of Bones', jp: '髑髏の神社', promptMode: 'kanji', bossName: 'Necro Bone Shogun', bossJp: '冥界骸骨王', bossRomaji: 'meikai gaikotsu-ou', bossKind: 'boss_bone_shogun', weak: 'fire', drop: 'horn-oni' },
  { tier: 'N3', chapter: 3, name: 'Nine-Tail Torii', jp: '妖狐千本鳥居', promptMode: 'kanji', bossName: 'Solar Kitsune', bossJp: '陽炎九尾姫', bossRomaji: 'kagerou kyuubihime', bossKind: 'boss_kitsune_empress', weak: 'water', drop: 'gem-ruby' },
  { tier: 'N3', chapter: 3, name: 'Cursed Lich Furnace', jp: '氷炎死霊炉', promptMode: 'kanji', bossName: 'Magma Lich King', bossJp: '煉獄死霊王', bossRomaji: 'rengoku shiryou-ou', bossKind: 'boss_lich_king', weak: 'river', drop: 'fan-iron' },
  { tier: 'N3', chapter: 3, name: 'Tengu Red Canyon', jp: '赤天狗峡谷', promptMode: 'kanji', bossName: 'Sky Daitengu', bossJp: '空王大天狗', bossRomaji: 'kuuou daitengu', bossKind: 'boss_daitengu', weak: 'lightning', drop: 'mask-fox' },
  { tier: 'N3', chapter: 3, name: 'Jukugo Hydra Nest', jp: '熟語竜巣 N3', promptMode: 'jukugo', bossName: 'Magma Hydra', bossJp: '灼熱三頭竜', bossRomaji: 'shakunetsu santouryuu', bossKind: 'boss_hydra', weak: 'water', drop: 'scroll-n3' },
  { tier: 'N3', chapter: 3, name: 'Violet Goo Trench', jp: '紫泡粘液渓谷', promptMode: 'kanji', bossName: 'Violet Bubble King', bossJp: '紫泡粘液帝', bossRomaji: 'shihou nentai', bossKind: 'boss_slime_colossus', weak: 'lightning', drop: 'gem-ruby' },
  { tier: 'N3', chapter: 3, name: 'Shattered Rider Gate', jp: '熟語異形門 N3', promptMode: 'jukugo', bossName: 'Phantom Oni', bossJp: '修羅大鬼王', bossRomaji: 'shura daiki-ou', bossKind: 'boss_oni_warlord', weak: 'river', drop: 'scroll-n3' },

  // N2 Ch.III (7 Islands, 35 Levels)
  { tier: 'N2', chapter: 3, name: 'Void Crown Bridge', jp: '虚無王の大橋', promptMode: 'kanji', bossName: 'Null Void Emperor', bossJp: '虚無大皇帝', bossRomaji: 'kyomu daikoutei', bossKind: 'boss_void_emperor', weak: 'lightning', drop: 'plume-tengu' },
  { tier: 'N2', chapter: 3, name: 'Ghost Lantern Mist', jp: '鬼火霧の里', promptMode: 'kanji', bossName: 'Specter Ghost King', bossJp: '鬼火大亡霊', bossRomaji: 'onibi daibourei', bossKind: 'boss_ghost_phantom', weak: 'fire', drop: 'jade-magatama' },
  { tier: 'N2', chapter: 3, name: 'Halo Seraph Garden', jp: '熾天使聖園', promptMode: 'kanji', bossName: 'Emerald Seraph', bossJp: '翠光熾天使', bossRomaji: 'suikou shitenshi', bossKind: 'boss_seraph_warden', weak: 'fire', drop: 'pearl-tide' },
  { tier: 'N2', chapter: 3, name: 'Kitsune Shrine Moon', jp: '満月九尾社', promptMode: 'kanji', bossName: 'Moon Kitsune', bossJp: '満月九尾女帝', bossRomaji: 'mangetsu kyuubi', bossKind: 'boss_kitsune_empress', weak: 'lightning', drop: 'orb-tempest' },
  { tier: 'N2', chapter: 3, name: 'Jukugo Arachnid', jp: '熟語蜘蛛塔 N2', promptMode: 'jukugo', bossName: 'Crimson Arachne', bossJp: '紅蓮蜘蛛女王', bossRomaji: 'guren kumo-joou', bossKind: 'boss_arachne', weak: 'water', drop: 'scroll-n2' },
  { tier: 'N2', chapter: 3, name: 'Chrono Mech Spire', jp: '機甲尖塔', promptMode: 'kanji', bossName: 'Vortex Mech Titan', bossJp: '蒼穹機甲神', bossRomaji: 'soukyuu kikoushin', bossKind: 'boss_mech_titan', weak: 'lightning', drop: 'plume-tengu' },
  { tier: 'N2', chapter: 3, name: 'Dragonfly Tempest', jp: '熟語暴風蜻蛉 N2', promptMode: 'jukugo', bossName: 'Gale Dragonfly Lord', bossJp: '烈風蜻蛉皇', bossRomaji: 'reppuu tonbo-kou', bossKind: 'boss_dragonfly_lord', weak: 'wood', drop: 'pearl-tide' },

  // N1 Ch.III (7 Islands, 35 Levels)
  { tier: 'N1', chapter: 3, name: 'Endless Abyss Moat', jp: '無間深淵堀', promptMode: 'kanji', bossName: 'Abyssal Void Emperor', bossJp: '無限虚無皇', bossRomaji: 'mugen kyomukou', bossKind: 'boss_void_emperor', weak: 'lightning', drop: 'core-obsidian' },
  { tier: 'N1', chapter: 3, name: 'Yurei Palace Ruins', jp: '怨霊宮殿跡', promptMode: 'kanji', bossName: 'Empress of Shadows', bossJp: '冥皇白幽霊', bossRomaji: 'meikou shiro-yuurei', bossKind: 'boss_yurei_empress', weak: 'fire', drop: 'gem-moon' },
  { tier: 'N1', chapter: 3, name: 'Blood Oni Citadel', jp: '修羅鬼神城', promptMode: 'kanji', bossName: 'Apocalypse Oni', bossJp: '終焉大鬼神', bossRomaji: 'shuuen daikijin', bossKind: 'boss_oni_warlord', weak: 'river', drop: 'crown-eclipse' },
  { tier: 'N1', chapter: 3, name: 'Daitengu Star Peak', jp: '星辰天狗岳', promptMode: 'kanji', bossName: 'Astral Daitengu', bossJp: '星辰大天狗', bossRomaji: 'seishin daitengu', bossKind: 'boss_daitengu', weak: 'lightning', drop: 'gem-star' },
  { tier: 'N1', chapter: 3, name: 'Jukugo Finale Gate', jp: '熟語終焉門 N1', promptMode: 'jukugo', bossName: 'Eternal Lich Sovereign', bossJp: '永劫死霊帝', bossRomaji: 'eigou shiryou-tei', bossKind: 'boss_lich_king', weak: 'fire', drop: 'seal-shogun' },
  { tier: 'N1', chapter: 3, name: 'Sovereign Moth Sanctum', jp: '神光蛾聖堂', promptMode: 'kanji', bossName: 'Celestial Moth Seraph', bossJp: '神光聖蛾王', bossRomaji: 'shinkou seiga-ou', bossKind: 'boss_moth_seraph', weak: 'fire', drop: 'core-obsidian' },
  { tier: 'N1', chapter: 3, name: 'Genesis Dragon Crown', jp: '創世覇竜頂 N1', promptMode: 'jukugo', bossName: 'Genesis Hydra Overlord', bossJp: '創世九頭覇竜', bossRomaji: 'sousei kuzuharyuu', bossKind: 'boss_hydra', weak: 'lightning', drop: 'gem-moon' },
];

const ALL_RAW_ISLANDS: RawIslandSeed[] = [...RAW_ISLANDS, ...RAW_ISLANDS_CHAPTERS_2_3];

export const ISLANDS: IslandDef[] = [];
export const BOSS_STAGES: BossStage[] = [];
const GENERATED_BOSSES: MonsterSpecies[] = [];
const GENERATED_MOBS: MonsterSpecies[] = [];

const MOB_ARCHETYPES: { kind: MonsterSpriteKind; en: string; jp: string; rom: string; weak: RiderElement; pri?: string; sec?: string; acc?: string }[] = [
  { kind: 'jelly', en: 'Slime', jp: 'ゼリー', rom: 'zerii', weak: 'fire' },
  { kind: 'goblin', en: 'Goblin', jp: 'ゴブリン', rom: 'goburin', weak: 'fire' },
  { kind: 'dino', en: 'Dino', jp: 'リュウ', rom: 'ryuu', weak: 'river' },
  { kind: 'tentacle', en: 'Kraken', jp: 'タコ', rom: 'tako', weak: 'wood' },
  { kind: 'shroom', en: 'Shroom', jp: 'キノコ', rom: 'kinoko', weak: 'wind' },
  { kind: 'bot', en: 'Bot', jp: 'ロボ', rom: 'robo', weak: 'water' },
  { kind: 'drone', en: 'Drone', jp: 'ドローン', rom: 'doroon', weak: 'water' },
  { kind: 'crab', en: 'Crab', jp: 'カニ', rom: 'kani', weak: 'lightning' },
  { kind: 'crow', en: 'Crow', jp: 'カラス', rom: 'karasu', weak: 'lightning' },
  { kind: 'ghost', en: 'Wisp', jp: 'オバケ', rom: 'obake', weak: 'fire' },
  { kind: 'golem', en: 'Golem', jp: 'ゴーレム', rom: 'gooremu', weak: 'river' },
  { kind: 'dragon', en: 'Wyrm', jp: 'ワイバーン', rom: 'waibaan', weak: 'lightning' },
  { kind: 'humanoid_slime', en: 'Azure Bubble Slime', jp: '蒼泡粘人', rom: 'aohou nenjin', weak: 'fire', pri: '#38BDF8', sec: '#0284C7', acc: '#E0F2FE' },
  { kind: 'humanoid_ghost', en: 'Wraith', jp: '幽人', rom: 'yuujin', weak: 'fire' },
  { kind: 'humanoid_elemental', en: 'Elem Avatar', jp: '精霊人', rom: 'seireijin', weak: 'river' },
  { kind: 'another_rider', en: 'Another Rider', jp: '異形ライダー', rom: 'igyou raidaa', weak: 'lightning' },
  { kind: 'spider', en: 'Venom Spider', jp: '大蜘蛛', rom: 'oogumo', weak: 'fire', pri: '#312E81', sec: '#1E1B4B', acc: '#F43F5E' },
  { kind: 'big_fly', en: 'Giant Fly', jp: '大蠅', rom: 'oobae', weak: 'wind', pri: '#475569', sec: '#1E293B', acc: '#EF4444' },
  { kind: 'dragonfly', en: 'Sky Dragonfly', jp: '大蜻蛉', rom: 'ootonbo', weak: 'lightning', pri: '#0EA5E9', sec: '#0369A1', acc: '#FEF08A' },
  { kind: 'moth', en: 'Lunar Moth', jp: '月蛾', rom: 'tsukiga', weak: 'fire', pri: '#C084FC', sec: '#6B21A8', acc: '#FDE047' },
  { kind: 'jp_yurei', en: 'Yurei Spirit', jp: '白衣幽霊', rom: 'yuurei', weak: 'fire', pri: '#F8FAFC', sec: '#CBD5E1', acc: '#38BDF8' },
  { kind: 'skeleton', en: 'Bone Warrior', jp: '骸骨剣士', rom: 'gaikotsu', weak: 'fire', pri: '#F1F5F9', sec: '#94A3B8', acc: '#EF4444' },
  { kind: 'humanoid_slime', en: 'Jade Bubble Slime', jp: '翠泡粘人', rom: 'suihou nenjin', weak: 'fire', pri: '#4ADE80', sec: '#15803D', acc: '#DCFCE7' },
  { kind: 'humanoid_slime', en: 'Violet Bubble Slime', jp: '紫泡粘人', rom: 'shihou nenjin', weak: 'lightning', pri: '#C084FC', sec: '#6B21A8', acc: '#F5D0FE' },
  { kind: 'tengu', en: 'Karasu Tengu', jp: '烏天狗', rom: 'karasu tengu', weak: 'lightning', pri: '#DC2626', sec: '#18181B', acc: '#FACC15' },
];

const TIER_IDX_COUNTER: Record<string, number> = {};
const TIER_LV_COUNTER: Record<string, number> = {};
let stageIdCounter = 1;

ALL_RAW_ISLANDS.forEach((raw, idx) => {
  const islandId = idx + 1;
  const chapter: 1 | 2 | 3 = raw.chapter || 1;
  const paletteSet =
    chapter === 2 ? TIER_PALETTES_CH2 : chapter === 3 ? TIER_PALETTES_CH3 : TIER_PALETTES;
  const tp = paletteSet[raw.tier];
  const tierKey = `${raw.tier}_c${chapter}`;
  const indexInTier = TIER_IDX_COUNTER[tierKey] || 0;
  TIER_IDX_COUNTER[tierKey] = indexInTier + 1;
  const regionIndex = TIER_ORDER.indexOf(raw.tier);

  ISLANDS.push({
    id: islandId,
    tier: raw.tier,
    chapter,
    indexInTier,
    name: raw.name,
    jpName: raw.jp,
    theme: tp.theme,
    promptMode: raw.promptMode,
    totalWaves: tp.waves,
    skyTop: tp.skyTop,
    skyBottom: tp.skyBottom,
    groundTop: tp.groundTop,
    groundBottom: tp.groundBottom,
    islandColor: tp.land,
    islandStroke: tp.stroke,
    bossName: raw.bossName,
    bossJp: raw.bossJp,
    bossRomaji: raw.bossRomaji,
    bossKind: raw.bossKind,
    weakness: raw.weak,
    dropId: raw.drop,
  });

  // 4 distinct normal monsters per island!
  const DRAGON_VARIANTS: DragonVariant[] = ['cosmic', 'cute', 'castle', 'horned', 'wyvern', 'frost'];
  const HORN_STYLES: HornStyle[] = ['twin_curved', 'crown_tall', 'stubby', 'spiked'];
  const DRAGON_PALETTES: { pri: string; sec: string; acc: string }[] = [
    { pri: '#6D28D9', sec: '#312E81', acc: '#FDE047' },
    { pri: '#EA580C', sec: '#7C2D12', acc: '#FED7AA' },
    { pri: '#65A30D', sec: '#9D174D', acc: '#F59E0B' },
    { pri: '#DC2626', sec: '#7F1D1D', acc: '#FACC15' },
    { pri: '#0D9488', sec: '#581C87', acc: '#FDE68A' },
    { pri: '#3B82F6', sec: '#9A3412', acc: '#FDBA74' },
  ];
  const NEW_ARCH_INDICES = [16, 17, 18, 19, 20, 21, 12, 22, 23, 24, 9, 11];

  for (let s = 0; s < 4; s++) {
    // Chapter II & III showcase the new spiders, flies, dragonflies, moths, yurei, skeletons, colored bubble slimes & tengu!
    const arch =
      chapter >= 2
        ? MOB_ARCHETYPES[NEW_ARCH_INDICES[(islandId * 3 + s) % NEW_ARCH_INDICES.length]]
        : s === 3 && islandId % 2 === 0
        ? MOB_ARCHETYPES[11]
        : MOB_ARCHETYPES[(islandId * 2 + s * 3) % 16];
    const isDragon = arch.kind === 'dragon';
    const dIdx = (islandId + s) % DRAGON_VARIANTS.length;
    const dPal = DRAGON_PALETTES[dIdx];
    const dVar = DRAGON_VARIANTS[dIdx];
    GENERATED_MOBS.push({
      id: `mob-i${islandId}-${s}`,
      kind: arch.kind,
      name: isDragon
        ? `${dVar.charAt(0).toUpperCase() + dVar.slice(1)} Drake`
        : `${raw.name.split(' ')[0]} ${arch.en}`,
      jpName: `${raw.jp[0]}${arch.jp}`,
      romaji: `${raw.tier.toLowerCase()} ${arch.rom}`,
      meaning: `${raw.tier} ${arch.en}`,
      tier: raw.tier,
      islandId,
      areaId: stageIdCounter,
      regionIndex,
      hpBase: Math.round(28 + (regionIndex * 7 + indexInTier + chapter * 3) * 9 + s * 5),
      atkBase: Math.round(5 + (regionIndex * 6 + indexInTier + chapter * 2) * 1.45),
      weakness: arch.weak,
      primaryColor: isDragon ? dPal.pri : arch.pri || (s % 2 === 0 ? tp.land : tp.skyTop),
      secondaryColor: isDragon ? dPal.sec : arch.sec || tp.stroke,
      accentColor: isDragon ? dPal.acc : arch.acc || '#FFD21E',
      badgeChar: raw.jp[0],
      ...(isDragon
        ? {
            dragonVariant: dVar,
            hornStyle: HORN_STYLES[(islandId + s) % HORN_STYLES.length],
          }
        : {}),
      lore: `Native ${arch.en.toLowerCase()} guarding ${raw.name} (${raw.tier} Ch.${chapter}).`,
    });
  }

  // 1 iconic Boss per Island! Keep custom boss_* variants untouched; Chapter 1 maintains existing dragon boss rule.
  const bossId = `boss-i${islandId}`;
  const isCustomBossKind = raw.bossKind.startsWith('boss_');
  const isBossDragon =
    raw.bossKind === 'dragon' || (chapter === 1 && !isCustomBossKind && raw.bossKind !== 'shogun' && islandId % 5 === 0);
  const bdIdx = islandId % DRAGON_VARIANTS.length;
  const bdPal = DRAGON_PALETTES[bdIdx];
  GENERATED_BOSSES.push({
    id: bossId,
    kind: isCustomBossKind ? raw.bossKind : raw.bossKind === 'shogun' ? 'shogun' : isBossDragon ? 'dragon' : raw.bossKind,
    name: raw.bossName,
    jpName: raw.bossJp,
    romaji: raw.bossRomaji,
    meaning: `${raw.name} Boss`,
    tier: raw.tier,
    islandId,
    areaId: stageIdCounter + 4,
    regionIndex,
    isBoss: true,
    hpBase: Math.round(240 + (regionIndex * 7 + indexInTier + chapter * 3) * 44),
    atkBase: Math.round(10 + (regionIndex * 6 + indexInTier + chapter * 2) * 2.1),
    weakness: raw.weak,
    primaryColor: isBossDragon ? bdPal.pri : tp.land,
    secondaryColor: isBossDragon ? bdPal.sec : tp.stroke,
    accentColor: isBossDragon ? bdPal.acc : '#FFD21E',
    badgeChar: raw.bossJp[0],
    ...(isBossDragon
      ? {
          dragonVariant: DRAGON_VARIANTS[bdIdx],
          hornStyle: HORN_STYLES[(islandId * 3) % HORN_STYLES.length],
        }
      : {}),
    lore: `Sovereign boss of ${raw.name} (${raw.tier} Ch.${chapter}). Drops ${ITEM_BY_ID[raw.drop]?.name || 'rare relics'}.`,
    guaranteedDropId: raw.drop,
  });

  // 5 levels per island!
  const yPattern = [68, 36, 62, 30, 48];
  for (let l = 0; l < 5; l++) {
    const id = stageIdCounter++;
    const prevLv = TIER_LV_COUNTER[tierKey] || 0;
    const levelInTier = prevLv + 1;
    TIER_LV_COUNTER[tierKey] = levelInTier;
    const xBase = indexInTier * 48 + 10 + l * 9;
    const isJukugo = raw.promptMode === 'jukugo';
    const promptPool: BossStage['promptPool'] =
      raw.promptMode === 'hiragana'
        ? 'hiragana'
        : raw.promptMode === 'katakana'
        ? 'katakana'
        : isJukugo
        ? 'boss'
        : 'elements';

    const xpReward = 35 + ((regionIndex * 35 + levelInTier + (chapter - 1) * 10) * 8);
    const goldReward = 20 + ((regionIndex * 35 + levelInTier + (chapter - 1) * 10) * 5);

    BOSS_STAGES.push({
      id,
      tier: raw.tier,
      chapter,
      islandId,
      islandIndexInTier: indexInTier,
      levelInTier,
      regionIndex,
      regionName: raw.name,
      name: `${raw.name} ${l + 1}`,
      jpName: `${raw.jp}・${l + 1}`,
      subtitle: `${raw.tier} Ch.${chapter} · ${isJukugo ? 'Jukugo Compounds' : raw.promptMode.toUpperCase()} · ${tp.waves} Waves`,
      theme: tp.theme,
      bossSpeciesId: bossId,
      totalWaves: tp.waves,
      promptMode: raw.promptMode,
      weakness: raw.weak,
      promptPool,
      rewardText: `${ITEM_BY_ID[raw.drop]?.name || 'Relic'} + ${goldReward}g`,
      xpReward,
      goldReward,
      hpScale: 0.72 + l * 0.14 + (chapter - 1) * 0.12,
      atkScale: 0.8 + l * 0.08 + (chapter - 1) * 0.08,
      skyTop: tp.skyTop,
      skyBottom: tp.skyBottom,
      groundTop: tp.groundTop,
      groundBottom: tp.groundBottom,
      mapPos: { x: xBase, y: yPattern[l] },
    });
  }
});

// Per-tier Dragon Boss HP multipliers requested by the player:
// N5: 1.2x, N4: 1.9x, N3: 2.2x, N2: 3x, N1: 6x
export function getDragonBossHpMultiplier(tier: RpgTier): number {
  switch (tier) {
    case 'N5':
      return 1.2;
    case 'N4':
      return 1.9;
    case 'N3':
      return 2.2;
    case 'N2':
      return 3.0;
    case 'N1':
      return 6.0;
    default:
      return 1.2;
  }
}

// Colossal Ancient Bone / Skull Dragon Boss (full-size HD skeletal dragon facing Rider 1-on-1!)
export const SKULL_DRAGON_3D_BOSS: MonsterSpecies = {
  id: 'boss-skull-dragon-3d',
  kind: 'dragon',
  name: 'Ancient Bone Dragon',
  jpName: '白骨古龍・極',
  romaji: 'hakkotsu koryuu kiwami',
  meaning: 'Colossal Skeletal Ancient Dragon Boss',
  tier: 'N1',
  islandId: 99,
  areaId: 999,
  regionIndex: 5,
  isBoss: true,
  hpBase: 2200,
  atkBase: 74,
  weakness: 'lightning',
  primaryColor: '#E9DEC8',
  secondaryColor: '#9E8D70',
  accentColor: '#38BDF8',
  badgeChar: '骨',
  dragonVariant: 'frost',
  hornStyle: 'twin_curved',
  boss3dVariant: 'skull',
  usesBeamAttack: true,
  lore: 'Colossal ancient skeletal dragon with ringed lyre horns, exposed thoracic ribcage, bony bat wings, and spectral beam breath.',
  guaranteedDropId: 'heart-dragon',
};

// Final Stage Level 25 Wave 5 Boss: Scaled Obsidian Bull Dragon (NOT skeletal!)
export const OBSIDIA_DRAGON_3D_BOSS: MonsterSpecies = {
  id: 'boss-obsidia-dragon-3d',
  kind: 'dragon',
  name: 'Obsidia Dragon',
  jpName: '黒曜牛龍・極',
  romaji: 'kokuyou gyuuryuu kiwami',
  meaning: 'Obsidian Bull Dragon Boss',
  tier: 'N1',
  islandId: 100,
  areaId: 1000,
  regionIndex: 5,
  isBoss: true,
  hpBase: 1800,
  atkBase: 64,
  weakness: 'lightning',
  primaryColor: '#221436',
  secondaryColor: '#0E061A',
  accentColor: '#C026D3',
  badgeChar: '黒',
  dragonVariant: 'horned',
  hornStyle: 'twin_curved',
  boss3dVariant: 'obsidia',
  usesBeamAttack: true,
  lore: 'Final Stage Level 25 Wave 5 sovereign. Scaled obsidian bull dragon unleashing devastating beams that hit both Rider and Pet.',
  guaranteedDropId: 'heart-dragon',
};

// Expanded Bestiary Roster across KANA → N1 (Chapters I, II & III) + 3D Dragon Bosses!
export const MONSTER_ROSTER: MonsterSpecies[] = [
  ...GENERATED_MOBS,
  ...GENERATED_BOSSES,
  OBSIDIA_DRAGON_3D_BOSS,
  SKULL_DRAGON_3D_BOSS,
];

export const GLOSSARY_KANJI: { char: string; reading: string; meaning: string; color: string }[] = [
  { char: '火', reading: 'hi / ka', meaning: 'Fire', color: '#F97316' },
  { char: '水', reading: 'mizu / sui', meaning: 'Water', color: '#0EA5E9' },
  { char: '川', reading: 'kawa / sen', meaning: 'River', color: '#2563EB' },
  { char: '木', reading: 'ki / moku', meaning: 'Tree / Wood', color: '#16A34A' },
  { char: '風', reading: 'kaze / fuu', meaning: 'Wind', color: '#10B981' },
  { char: '電', reading: 'den', meaning: 'Lightning', color: '#EAB308' },
  { char: '山', reading: 'yama / san', meaning: 'Mountain', color: '#78716C' },
  { char: '土', reading: 'tsuchi / do', meaning: 'Earth', color: '#B45309' },
  { char: '雨', reading: 'ame / u', meaning: 'Rain', color: '#0284C7' },
  { char: '空', reading: 'sora / kuu', meaning: 'Sky', color: '#6366F1' },
  { char: '日', reading: 'hi / nichi', meaning: 'Sun / Day', color: '#DC2626' },
  { char: '月', reading: 'tsuki / getsu', meaning: 'Moon', color: '#9333EA' },
];

// Wave 1 spawns 1 monster, Wave 2 spawns 2 monsters, Wave 3+ spawns 3 monsters!
export function shuffleWaveEnemies(stage: BossStage, waveNumber = 1): MonsterSpecies[] {
  const pool = MONSTER_ROSTER.filter((m) => !m.isBoss && m.islandId === stage.islandId);
  const src = pool.length > 0 ? pool : GENERATED_MOBS;
  const count = waveNumber <= 1 ? 1 : waveNumber === 2 ? 2 : 3;
  const picked: MonsterSpecies[] = [];
  for (let i = 0; i < count; i++) {
    // 18% chance on Wave 2+ to ambush with a random humanoid/Another Rider rival!
    const useHumanoid = waveNumber >= 2 && Math.random() < 0.18;
    const humanoidPool = MONSTER_ROSTER.filter(
      (m) =>
        !m.isBoss &&
        (m.kind === 'humanoid_slime' ||
          m.kind === 'humanoid_ghost' ||
          m.kind === 'humanoid_elemental' ||
          m.kind === 'another_rider')
    );
    const chosenPool = useHumanoid && humanoidPool.length > 0 ? humanoidPool : src;
    const base = chosenPool[Math.floor(Math.random() * chosenPool.length)];
    picked.push({
      ...base,
      hpBase: Math.round(base.hpBase * stage.hpScale),
      atkBase: Math.round(base.atkBase * stage.atkScale),
    });
  }
  return picked;
}

export function getBossSpecies(stage: BossStage): MonsterSpecies {
  const base =
    MONSTER_ROSTER.find((m) => m.id === stage.bossSpeciesId) ||
    MONSTER_ROSTER.find((m) => m.isBoss && m.islandId === stage.islandId) ||
    GENERATED_BOSSES[0];

  // Final stage Level 25 Wave 5 boss fight spawns Obsidia Bull Dragon with per-tier HP multiplier
  // (N5: 1.2x, N4: 1.9x, N3: 2.2x, N2: 3x, N1: 6x) + Beam attack hitting Rider & Pet!
  if (stage.levelInTier === 25) {
    const hpMult = getDragonBossHpMultiplier(stage.tier);
    return {
      ...OBSIDIA_DRAGON_3D_BOSS,
      id: `obsidia-lv25-${stage.id}`,
      tier: stage.tier,
      islandId: stage.islandId,
      areaId: stage.id,
      regionIndex: stage.regionIndex,
      hpBase: Math.round(base.hpBase * stage.hpScale * hpMult),
      atkBase: Math.round(base.atkBase * stage.atkScale * 1.4),
    };
  }

  return {
    ...base,
    hpBase: Math.round(base.hpBase * stage.hpScale),
    atkBase: Math.round(base.atkBase * stage.atkScale),
  };
}

// Generous Relic/Stone/Gem loot rolling to reward grinding & replaying!
export function rollBattleLoot(
  stage: BossStage,
  defeatedSpecies: MonsterSpecies[],
  isBossWave: boolean
): Record<string, number> {
  const loot: Record<string, number> = {};
  const add = (id: string, qty = 1) => {
    if (!ITEM_BY_ID[id]) return;
    loot[id] = (loot[id] || 0) + qty;
  };

  for (const sp of defeatedSpecies) {
    if (sp.guaranteedDropId) {
      add(sp.guaranteedDropId, 1);
      add('gem-quartz', 1);
      continue;
    }
    if (sp.kind === 'jelly') add('gel-slime', 1);
    else if (sp.kind === 'goblin') add('fang-goblin', 1);
    else if (sp.kind === 'shroom') add('cap-shroom', 1);
    else if (sp.kind === 'dino') add(Math.random() < 0.65 ? 'scale-dino' : 'pebble-iron', 1);
    else if (sp.kind === 'bot') add(Math.random() < 0.6 ? 'gear-mecha' : 'scrap-copper', 1);
    else if (sp.kind === 'drone') add(Math.random() < 0.55 ? 'shard-spark' : 'scrap-copper', 1);
    else if (sp.kind === 'crab') add('shell-crab', 1);
    else if (sp.kind === 'crow') add('feather-crow', 1);
    else if (sp.kind === 'tentacle') add('ink-kraken', 1);
    else if (sp.kind === 'ghost' || sp.kind === 'humanoid_ghost' || sp.kind === 'jp_yurei') add('ectoplasm', 1);
    else if (sp.kind === 'golem' || sp.kind === 'skeleton') add('rock-golem', 1);
    else if (sp.kind === 'dragon') add(Math.random() < 0.25 ? 'heart-dragon' : 'scale-dino', 1);
    else if (sp.kind === 'humanoid_slime') add('gel-slime', 2);
    else if (sp.kind === 'humanoid_elemental') add('gem-quartz', 1);
    else if (sp.kind === 'another_rider') add(Math.random() < 0.45 ? 'shard-spark' : 'stone-amber', 1);
    else if (sp.kind === 'spider' || sp.kind === 'big_fly' || sp.kind === 'dragonfly' || sp.kind === 'moth') {
      add(Math.random() < 0.5 ? 'feather-crow' : 'petal-sakura', 1);
    } else if (sp.kind.startsWith('boss_')) {
      add('gem-quartz', 2);
    }
  }

  // Tier-specific relic & scroll farming drops!
  if (stage.tier === 'KANA') {
    if (Math.random() < 0.65) add(stage.promptMode === 'hiragana' ? 'charm-vowel' : 'tag-katakana', 1);
    if (Math.random() < 0.45) add('brush-ink', 1);
  } else if (stage.tier === 'N5') {
    if (Math.random() < 0.55) add('petal-sakura', 1);
    if (isBossWave || Math.random() < 0.35) add('scroll-n5', 1);
    if (Math.random() < 0.45) add('beads-prayer', 1);
  } else if (stage.tier === 'N4') {
    if (Math.random() < 0.5) add('coin-koban', 1);
    if (isBossWave || Math.random() < 0.35) add('scroll-n4', 1);
    if (Math.random() < 0.4) add('gem-sapphire', 1);
  } else if (stage.tier === 'N3') {
    if (Math.random() < 0.45) add('fan-iron', 1);
    if (Math.random() < 0.35) add('bell-suzu', 1);
    if (isBossWave || Math.random() < 0.35) add('scroll-n3', 1);
    if (Math.random() < 0.35) add('gem-ruby', 1);
  } else if (stage.tier === 'N2') {
    if (Math.random() < 0.45) add('talisman-ward', 1);
    if (Math.random() < 0.35) add('mirror-bronze', 1);
    if (isBossWave || Math.random() < 0.35) add('scroll-n2', 1);
    if (Math.random() < 0.35) add('gem-emerald', 1);
  } else {
    if (Math.random() < 0.4) add('ash-phoenix', 1);
    if (Math.random() < 0.35) add('sigil-kanji', 1);
    if (isBossWave || Math.random() < 0.3) add('scroll-n1', 1);
    if (isBossWave && Math.random() < 0.35) add('core-nbolt', 1);
    if (isBossWave && Math.random() < 0.35) add('chalice-dawn', 1);
  }

  if (Math.random() < 0.5) add('gem-quartz', 1);
  return loot;
}

export function loadRpgSave(): RpgSaveData {
  try {
    const raw = window.localStorage.getItem(RPG_SAVE_KEY);
    if (!raw) return DEFAULT_RPG_SAVE;
    const parsed = JSON.parse(raw) as Partial<RpgSaveData>;
    return {
      ...DEFAULT_RPG_SAVE,
      ...parsed,
      equippedShieldId:
        typeof parsed.equippedShieldId === 'string'
          ? parsed.equippedShieldId
          : DEFAULT_RPG_SAVE.equippedShieldId,
      equippedPetId:
        typeof parsed.equippedPetId === 'string'
          ? parsed.equippedPetId
          : DEFAULT_RPG_SAVE.equippedPetId,
      eyeSwordMode:
        parsed.eyeSwordMode === 0 || parsed.eyeSwordMode === 1 || parsed.eyeSwordMode === 2
          ? parsed.eyeSwordMode
          : DEFAULT_RPG_SAVE.eyeSwordMode,
      selectedBackgroundId:
        typeof parsed.selectedBackgroundId === 'string'
          ? (parsed.selectedBackgroundId as ArenaBackgroundId)
          : DEFAULT_RPG_SAVE.selectedBackgroundId,
      clearedStages: Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [],
      areaWaveProgress:
        parsed.areaWaveProgress && typeof parsed.areaWaveProgress === 'object'
          ? parsed.areaWaveProgress
          : {},
      craftedWeapons: Array.isArray(parsed.craftedWeapons) ? parsed.craftedWeapons : [],
      weaponUpgrades:
        parsed.weaponUpgrades && typeof parsed.weaponUpgrades === 'object'
          ? parsed.weaponUpgrades
          : {},
      inventory:
        parsed.inventory && typeof parsed.inventory === 'object' ? parsed.inventory : {},
      encounteredMonsters: Array.isArray(parsed.encounteredMonsters)
        ? parsed.encounteredMonsters
        : [],
      defeatedCounts:
        parsed.defeatedCounts && typeof parsed.defeatedCounts === 'object'
          ? parsed.defeatedCounts
          : {},
    };
  } catch {
    return DEFAULT_RPG_SAVE;
  }
}

export function persistRpgSave(save: RpgSaveData): void {
  try {
    window.localStorage.setItem(RPG_SAVE_KEY, JSON.stringify(save));
  } catch {
    // ignore storage errors
  }
}

export function countCourseProgress(
  completedLessons: Record<string, boolean>,
  allCourses: CourseItem[],
  quizzesCompleted: number
): CourseProgressSummary {
  const keys = Object.keys(completedLessons).filter((k) => completedLessons[k]);
  const hiraganaTotal = 12;
  const katakanaTotal = 12;
  const hiraganaDone = keys.filter((k) => k.startsWith('kana-h-')).length;
  const katakanaDone = keys.filter((k) => k.startsWith('kana-k-')).length;
  const hiraganaComplete = hiraganaDone >= hiraganaTotal;
  const katakanaComplete = katakanaDone >= katakanaTotal;

  const n5Courses = allCourses.filter(
    (c) =>
      c.level === 'N5' &&
      c.lessons.length > 0 &&
      !c.id.includes('kana') &&
      !c.title.toLowerCase().includes('hiragana')
  );
  const n5Total = n5Courses.reduce((sum, c) => sum + c.lessons.length, 0);
  const n5Done = n5Courses.reduce(
    (sum, c) => sum + c.lessons.filter((l) => completedLessons[l.id]).length,
    0
  );
  const n5Complete = n5Total > 0 ? n5Done >= n5Total : false;
  const examTaken = quizzesCompleted > 0;

  return {
    totalDone: keys.length,
    hiraganaDone,
    hiraganaTotal,
    hiraganaComplete,
    katakanaDone,
    katakanaTotal,
    katakanaComplete,
    bothKanaComplete: hiraganaComplete && katakanaComplete,
    n5Done,
    n5Total,
    n5Complete,
    examTaken,
    exclusiveUnlocked: n5Complete && examTaken,
  };
}

export function isSkinUnlocked(
  _skin: RiderSkin,
  _save: RpgSaveData,
  _prog: CourseProgressSummary
): boolean {
  return true;
}

export function isWeaponUnlocked(
  _weapon: RiderWeapon,
  _save: RpgSaveData,
  _prog: CourseProgressSummary
): boolean {
  return true;
}

export function isAuraUnlocked(
  _aura: RiderAura,
  _save: RpgSaveData,
  _prog: CourseProgressSummary
): boolean {
  return true;
}

export function isSkillUnlocked(_skill: RiderSkill, _prog: CourseProgressSummary): boolean {
  return true;
}

export function canAffordRecipe(save: RpgSaveData, recipe: ForgeRecipe): boolean {
  if (save.gold < recipe.gold) return false;
  for (const [itemId, need] of Object.entries(recipe.materials)) {
    if ((save.inventory[itemId] || 0) < need) return false;
  }
  return true;
}

export function xpNeededForLevel(level: number): number {
  return 70 + (level - 1) * 40;
}

export function getWaveForArea(save: RpgSaveData, stage: BossStage): number {
  return Math.max(1, Math.min(stage.totalWaves, save.areaWaveProgress[stage.id] || 1));
}
