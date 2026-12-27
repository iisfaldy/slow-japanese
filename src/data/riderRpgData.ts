import type { CourseItem } from '../types/lms';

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
  | 'another_rider';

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
  | 'aura-void';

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
  | 'kirin';

export interface RiderAura {
  id: AuraId;
  name: string;
  jpName: string;
  subtitle: string;
  unlockHint: string;
  primaryColor: string;
  secondaryColor: string;
  lightningColor: string;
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
  | 'kitsune_robe';

export type WeaponStyle =
  | 'fist'
  | 'sword_1h'
  | 'dual'
  | 'greatsword_2h'
  | 'ganjang_flame'
  | 'cursed_eye';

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
  | 'mini_drake';

export interface RiderSkin {
  id: string;
  name: string;
  subtitle: string;
  unlockHint: string;
  armorStyle?: ArmorStyle;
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

export interface RiderWeapon {
  id: string;
  name: string;
  mode: 'fist' | 'hiragana' | 'katakana' | 'bait_dual' | 'dual' | 'thunder';
  weaponStyle?: WeaponStyle;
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
  shape: 'none' | 'buckler' | 'kite' | 'tower' | 'rune';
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
  lore: string;
  guaranteedDropId?: string;
}

export interface BossStage {
  id: number; // 1..135
  tier: RpgTier;
  islandId: number; // 1..27
  islandIndexInTier: number; // 0..1 (Kana) or 0..4 (N5-N1)
  levelInTier: number; // 1..10 (Kana) or 1..25 (N5-N1)
  regionIndex: number; // 0..5
  regionName: string; // island name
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

export interface BattlePrompt {
  question: string;
  hint: string;
  answer: string;
  options: string[];
  speakText: string;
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

const RAW_ISLANDS: {
  tier: RpgTier;
  name: string;
  jp: string;
  promptMode: PromptMode;
  bossName: string;
  bossJp: string;
  bossRomaji: string;
  bossKind: MonsterSpriteKind;
  weak: RiderElement;
  drop: string;
}[] = [
  // KANA: 2 Isolated Islands (10 levels total)
  { tier: 'KANA', name: 'Hiragana Isle', jp: 'ひらがな島', promptMode: 'hiragana', bossName: 'King A-Slime', bossJp: 'あスライム王', bossRomaji: 'a suraimu-ou', bossKind: 'jelly', weak: 'fire', drop: 'charm-vowel' },
  { tier: 'KANA', name: 'Katakana Isle', jp: 'カタカナ島', promptMode: 'katakana', bossName: 'Glitch Bot Shi', bossJp: 'ロボ・シ', bossRomaji: 'robo shi', bossKind: 'bot', weak: 'water', drop: 'tag-katakana' },

  // N5: 5 Islands (25 levels, 3 waves/level, Island 5 = Jukugo!)
  { tier: 'N5', name: 'Dawn Meadow', jp: '朝の草原', promptMode: 'kanji', bossName: 'Goblin Chief', bossJp: '草ゴブリン長', bossRomaji: 'kusa goburin', bossKind: 'goblin', weak: 'fire', drop: 'fang-goblin' },
  { tier: 'N5', name: 'Sakura Shrine', jp: '桜の社', promptMode: 'kanji', bossName: 'Sakura Shroom', bossJp: '大桜キノコ', bossRomaji: 'oosakura kinoko', bossKind: 'shroom', weak: 'wind', drop: 'petal-sakura' },
  { tier: 'N5', name: 'River Valley', jp: '川の渓谷', promptMode: 'kanji', bossName: 'River Kraken', bossJp: '川タコ王', bossRomaji: 'kawa tako-ou', bossKind: 'tentacle', weak: 'wood', drop: 'ink-kraken' },
  { tier: 'N5', name: 'Bamboo Ridge', jp: '竹の尾根', promptMode: 'kanji', bossName: 'Jade Leaf Rex', bossJp: '緑リュウ帝', bossRomaji: 'midori ryuu', bossKind: 'dino', weak: 'fire', drop: 'scale-dino' },
  { tier: 'N5', name: 'Jukugo Gate', jp: '熟語門 N5', promptMode: 'jukugo', bossName: 'Amber Golem', bossJp: '琥珀ゴーレム', bossRomaji: 'kohaku gooremu', bossKind: 'golem', weak: 'water', drop: 'scroll-n5' },

  // N4: 5 Islands (25 levels, 3 waves/level, Island 5 = Jukugo!)
  { tier: 'N4', name: 'Rust Pier', jp: '錆び桟橋', promptMode: 'kanji', bossName: 'Admiral Crab', bossJp: '鉄カニ将軍', bossRomaji: 'tetsu kani', bossKind: 'crab', weak: 'lightning', drop: 'shell-crab' },
  { tier: 'N4', name: 'Static Tower', jp: '静電の塔', promptMode: 'kanji', bossName: 'Omega Drone', bossJp: 'オメガ機', bossRomaji: 'omega-ki', bossKind: 'drone', weak: 'water', drop: 'shard-spark' },
  { tier: 'N4', name: 'Chrome Dock', jp: '銀の港', promptMode: 'kanji', bossName: 'Silver Warden', bossJp: '銀機甲神', bossRomaji: 'gin kikoushin', bossKind: 'golem', weak: 'lightning', drop: 'ore-mithril' },
  { tier: 'N4', name: 'Sapphire Reef', jp: '蒼の岩礁', promptMode: 'kanji', bossName: 'Mecha Kraken', bossJp: '鋼クラーケン', bossRomaji: 'hagane kuraaken', bossKind: 'tentacle', weak: 'lightning', drop: 'gem-sapphire' },
  { tier: 'N4', name: 'Jukugo Harbor', jp: '熟語港 N4', promptMode: 'jukugo', bossName: 'Koban Oni', bossJp: '小判の鬼', bossRomaji: 'koban oni', bossKind: 'oni', weak: 'water', drop: 'scroll-n4' },

  // N3: 5 Islands (25 levels, 5 waves/level, Island 5 = Jukugo!)
  { tier: 'N3', name: 'Ember Shrine', jp: '火の神殿', promptMode: 'kanji', bossName: 'Ember Oni', bossJp: '火の鬼', bossRomaji: 'hi no oni', bossKind: 'oni', weak: 'river', drop: 'horn-oni' },
  { tier: 'N3', name: 'Magma Caldera', jp: '溶岩火口', promptMode: 'kanji', bossName: 'Magma Slime', bossJp: '溶岩ゼリー帝', bossRomaji: 'yougan zerii', bossKind: 'jelly', weak: 'water', drop: 'gem-ruby' },
  { tier: 'N3', name: 'Ashen Bridge', jp: '灰の大橋', promptMode: 'kanji', bossName: 'Ash Titan', bossJp: '灰ゴーレム王', bossRomaji: 'hai gooremu', bossKind: 'golem', weak: 'river', drop: 'fan-iron' },
  { tier: 'N3', name: 'Kitsune Cavern', jp: '狐の洞', promptMode: 'kanji', bossName: 'Mask Phantom', bossJp: '狐面の亡霊', bossRomaji: 'kitsune bourei', bossKind: 'ghost', weak: 'fire', drop: 'mask-fox' },
  { tier: 'N3', name: 'Jukugo Volcano', jp: '熟語火山 N3', promptMode: 'jukugo', bossName: 'Inferno Drake', bossJp: '炎竜王', bossRomaji: 'enryuu-ou', bossKind: 'dragon', weak: 'river', drop: 'scroll-n3' },

  // N2: 5 Islands (25 levels, 5 waves/level, Island 5 = Jukugo!)
  { tier: 'N2', name: 'Storm Torii', jp: '嵐の鳥居', promptMode: 'kanji', bossName: 'Tengu Gale', bossJp: '風の天狗', bossRomaji: 'kaze no tengu', bossKind: 'tengu', weak: 'wood', drop: 'plume-tengu' },
  { tier: 'N2', name: 'Whispering Grove', jp: '霊木の林', promptMode: 'kanji', bossName: 'Phantom Crow', bossJp: '幻カラス王', bossRomaji: 'maboroshi karasu', bossKind: 'crow', weak: 'lightning', drop: 'jade-magatama' },
  { tier: 'N2', name: 'Mist Lagoon', jp: '霧の入江', promptMode: 'kanji', bossName: 'Tide Kraken', bossJp: '大川タコ帝', bossRomaji: 'ookawa tako', bossKind: 'tentacle', weak: 'wood', drop: 'pearl-tide' },
  { tier: 'N2', name: 'Jade Sanctuary', jp: '翠の聖域', promptMode: 'kanji', bossName: 'Thunder Tengu', bossJp: '雷天狗', bossRomaji: 'kaminari tengu', bossKind: 'tengu', weak: 'wood', drop: 'orb-tempest' },
  { tier: 'N2', name: 'Jukugo Spire', jp: '熟語尖塔 N2', promptMode: 'jukugo', bossName: 'Mirror Golem', bossJp: '神鏡の巨人', bossRomaji: 'shinkyou kyojin', bossKind: 'golem', weak: 'lightning', drop: 'scroll-n2' },

  // N1: 5 Islands (25 levels, 5 waves/level, Island 5 = Jukugo!)
  { tier: 'N1', name: 'Shadow Moat', jp: '闇の堀', promptMode: 'kanji', bossName: 'Void Kraken', bossJp: '闇クラーケン', bossRomaji: 'yami kuraaken', bossKind: 'tentacle', weak: 'lightning', drop: 'core-obsidian' },
  { tier: 'N1', name: 'Eclipse Stairs', jp: '月蝕の階段', promptMode: 'kanji', bossName: 'Lunar Phantom', bossJp: '月影の亡霊', bossRomaji: 'tsukikage bourei', bossKind: 'ghost', weak: 'lightning', drop: 'gem-moon' },
  { tier: 'N1', name: 'Void Courtyard', jp: '虚無の中庭', promptMode: 'kanji', bossName: 'Obsidian Rex', bossJp: '黒曜リュウ帝', bossRomaji: 'kokuyou ryuu', bossKind: 'dino', weak: 'lightning', drop: 'crown-eclipse' },
  { tier: 'N1', name: 'Astral Keep', jp: '星辰の砦', promptMode: 'kanji', bossName: 'Star Wyvern', bossJp: '星竜王', bossRomaji: 'hoshi ryuu-ou', bossKind: 'dragon', weak: 'lightning', drop: 'gem-star' },
  { tier: 'N1', name: 'Obsidian Crown', jp: '漢字城本丸 N1', promptMode: 'jukugo', bossName: 'Kanji Shogun', bossJp: '漢字将軍', bossRomaji: 'kanji shougun', bossKind: 'shogun', weak: 'lightning', drop: 'seal-shogun' },
];

export const ISLANDS: IslandDef[] = [];
export const BOSS_STAGES: BossStage[] = [];
const GENERATED_BOSSES: MonsterSpecies[] = [];
const GENERATED_MOBS: MonsterSpecies[] = [];

const MOB_ARCHETYPES: { kind: MonsterSpriteKind; en: string; jp: string; rom: string; weak: RiderElement }[] = [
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
  { kind: 'humanoid_slime', en: 'Ooze Knight', jp: '粘人', rom: 'nenjin', weak: 'fire' },
  { kind: 'humanoid_ghost', en: 'Wraith', jp: '幽人', rom: 'yuujin', weak: 'fire' },
  { kind: 'humanoid_elemental', en: 'Elem Avatar', jp: '精霊人', rom: 'seireijin', weak: 'river' },
  { kind: 'another_rider', en: 'Another Rider', jp: '異形ライダー', rom: 'igyou raidaa', weak: 'lightning' },
];

const TIER_IDX_COUNTER: Record<RpgTier, number> = { KANA: 0, N5: 0, N4: 0, N3: 0, N2: 0, N1: 0 };
const TIER_LV_COUNTER: Record<RpgTier, number> = { KANA: 0, N5: 0, N4: 0, N3: 0, N2: 0, N1: 0 };
let stageIdCounter = 1;

RAW_ISLANDS.forEach((raw, idx) => {
  const islandId = idx + 1;
  const tp = TIER_PALETTES[raw.tier];
  const indexInTier = TIER_IDX_COUNTER[raw.tier]++;
  const regionIndex = TIER_ORDER.indexOf(raw.tier);

  ISLANDS.push({
    id: islandId,
    tier: raw.tier,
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

  // 4 distinct normal monsters per island (108 normal species!) with 4+ Dragon archetypes!
  const DRAGON_VARIANTS: DragonVariant[] = ['cosmic', 'cute', 'castle', 'horned', 'wyvern', 'frost'];
  const HORN_STYLES: HornStyle[] = ['twin_curved', 'crown_tall', 'stubby', 'spiked'];
  const DRAGON_PALETTES: { pri: string; sec: string; acc: string }[] = [
    { pri: '#6D28D9', sec: '#312E81', acc: '#FDE047' }, // Cosmic Purple-Gold
    { pri: '#EA580C', sec: '#7C2D12', acc: '#FED7AA' }, // Cute Ember Orange
    { pri: '#65A30D', sec: '#9D174D', acc: '#F59E0B' }, // Castle Green / Rose-wing
    { pri: '#DC2626', sec: '#7F1D1D', acc: '#FACC15' }, // Crimson Horned Fire
    { pri: '#0D9488', sec: '#581C87', acc: '#FDE68A' }, // Teal-Purple Wyvern
    { pri: '#3B82F6', sec: '#9A3412', acc: '#FDBA74' }, // Frost Sunset-wing
  ];

  for (let s = 0; s < 4; s++) {
    // Guarantee dragons appear richly across every tier (especially slot 3)!
    const baseArch = MOB_ARCHETYPES[(islandId * 2 + s * 3) % MOB_ARCHETYPES.length];
    const arch = s === 3 && islandId % 2 === 0 ? MOB_ARCHETYPES[11] : baseArch;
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
      hpBase: Math.round(28 + islandId * 9 + s * 5),
      atkBase: Math.round(5 + islandId * 1.45),
      weakness: arch.weak,
      primaryColor: isDragon ? dPal.pri : s % 2 === 0 ? tp.land : tp.skyTop,
      secondaryColor: isDragon ? dPal.sec : tp.stroke,
      accentColor: isDragon ? dPal.acc : '#FFD21E',
      badgeChar: raw.jp[0],
      ...(isDragon
        ? {
            dragonVariant: dVar,
            hornStyle: HORN_STYLES[(islandId + s) % HORN_STYLES.length],
          }
        : {}),
      lore: `Native ${arch.en.toLowerCase()} guarding ${raw.name} (${raw.tier}).`,
    });
  }

  // 1 iconic Boss per Island (27 bosses!) — big Dragon Sovereign bosses with unique color/horn mixes!
  const bossId = `boss-i${islandId}`;
  const isBossDragon = raw.bossKind === 'dragon' || islandId % 5 === 0;
  const bdIdx = islandId % DRAGON_VARIANTS.length;
  const bdPal = DRAGON_PALETTES[bdIdx];
  GENERATED_BOSSES.push({
    id: bossId,
    kind: raw.bossKind === 'shogun' ? 'shogun' : isBossDragon ? 'dragon' : raw.bossKind,
    name: raw.bossName,
    jpName: raw.bossJp,
    romaji: raw.bossRomaji,
    meaning: `${raw.name} Boss`,
    tier: raw.tier,
    islandId,
    areaId: stageIdCounter + 4,
    regionIndex,
    isBoss: true,
    hpBase: Math.round(240 + islandId * 48),
    atkBase: Math.round(10 + islandId * 2.2),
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
    lore: `Sovereign boss of ${raw.name} (${raw.tier}). Drops ${ITEM_BY_ID[raw.drop]?.name || 'rare relics'}.`,
    guaranteedDropId: raw.drop,
  });

  // 5 levels per island!
  const yPattern = [68, 36, 62, 30, 48];
  for (let l = 0; l < 5; l++) {
    const id = stageIdCounter++;
    const levelInTier = ++TIER_LV_COUNTER[raw.tier];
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

    const xpReward = 35 + id * 8;
    const goldReward = 20 + id * 5;

    BOSS_STAGES.push({
      id,
      tier: raw.tier,
      islandId,
      islandIndexInTier: indexInTier,
      levelInTier,
      regionIndex,
      regionName: raw.name,
      name: `${raw.name} ${l + 1}`,
      jpName: `${raw.jp}・${l + 1}`,
      subtitle: `${raw.tier} · ${isJukugo ? 'Jukugo Compounds' : raw.promptMode.toUpperCase()} · ${tp.waves} Waves`,
      theme: tp.theme,
      bossSpeciesId: bossId,
      totalWaves: tp.waves,
      promptMode: raw.promptMode,
      weakness: raw.weak,
      promptPool,
      rewardText: `${ITEM_BY_ID[raw.drop]?.name || 'Relic'} + ${goldReward}g`,
      xpReward,
      goldReward,
      hpScale: 0.72 + l * 0.14,
      atkScale: 0.8 + l * 0.08,
      skyTop: tp.skyTop,
      skyBottom: tp.skyBottom,
      groundTop: tp.groundTop,
      groundBottom: tp.groundBottom,
      mapPos: { x: xBase, y: yPattern[l] },
    });
  }
});

// 108 unique normal monsters + 27 Island Bosses = 135 Bestiary entries across 0 → N1!
export const MONSTER_ROSTER: MonsterSpecies[] = [...GENERATED_MOBS, ...GENERATED_BOSSES];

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
    else if (sp.kind === 'ghost' || sp.kind === 'humanoid_ghost') add('ectoplasm', 1);
    else if (sp.kind === 'golem') add('rock-golem', 1);
    else if (sp.kind === 'dragon') add(Math.random() < 0.25 ? 'heart-dragon' : 'scale-dino', 1);
    else if (sp.kind === 'humanoid_slime') add('gel-slime', 2);
    else if (sp.kind === 'humanoid_elemental') add('gem-quartz', 1);
    else if (sp.kind === 'another_rider') add(Math.random() < 0.45 ? 'shard-spark' : 'stone-amber', 1);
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
