import type {
  BladeVariant,
  ItemRarity,
  RiderSkin,
  RiderWeapon,
  WeaponStyle,
} from './riderRpgData';

interface BahamutSeed {
  id: string;
  name: string;
  sub: string;
  main: string;
  shade: string;
  hi: string;
  dark: string;
  stripe: string;
  trim: string;
  visor: string;
  glow: string;
  scarf: string;
  wings: string;
  horn: string;
  aura: string;
  hp: number;
  atk: number;
}

const BAHAMUT_SEEDS: BahamutSeed[] = [
  { id: 'arm4-bahamut-azure', name: 'Azure Void Bahamut', sub: 'Black-obsidian dragon king plate surging with electric sapphire plasma.', main: '#18181B', shade: '#09090B', hi: '#3B82F6', dark: '#020617', stripe: '#60A5FA', trim: '#93C5FD', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#1D4ED8', wings: '#1E3A8A', horn: '#38BDF8', aura: '#2563EB', hp: 170, atk: 63 },
  { id: 'arm4-bahamut-crimson', name: 'Crimson Void Bahamut', sub: 'Abyssal onyx armor splitting the sky with blood-ruby dragon wings.', main: '#18181B', shade: '#09090B', hi: '#EF4444', dark: '#000000', stripe: '#F87171', trim: '#FCA5A5', visor: '#EF4444', glow: '#FFFFFF', scarf: '#991B1B', wings: '#7F1D1D', horn: '#EF4444', aura: '#DC2626', hp: 172, atk: 65 },
  { id: 'arm4-bahamut-sovereign', name: 'Sovereign Gold Bahamut', sub: 'Imperial black dragon armor inlaid with blazing celestial gold.', main: '#18181B', shade: '#09090B', hi: '#FACC15', dark: '#000000', stripe: '#FEF08A', trim: '#FDE047', visor: '#FACC15', glow: '#FFFFFF', scarf: '#B45309', wings: '#78350F', horn: '#FACC15', aura: '#EAB308', hp: 176, atk: 64 },
  { id: 'arm4-bahamut-cryo', name: 'Cryo Zero Bahamut', sub: 'Midnight glacier plate crowned with razor sub-zero crystal horns.', main: '#0F172A', shade: '#020617', hi: '#22D3EE', dark: '#020617', stripe: '#67E8F9', trim: '#CFFAFE', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#0E7490', wings: '#155E75', horn: '#A5F3FC', aura: '#06B6D4', hp: 168, atk: 62 },
  { id: 'arm4-bahamut-venom', name: 'Venom Abyss Bahamut', sub: 'Charcoal wyrm scale armor dripping luminous toxic emerald fire.', main: '#18181B', shade: '#052E16', hi: '#22C55E', dark: '#000000', stripe: '#4ADE80', trim: '#86EFAC', visor: '#4ADE80', glow: '#FFFFFF', scarf: '#15803D', wings: '#14532D', horn: '#4ADE80', aura: '#10B981', hp: 166, atk: 64 },
  { id: 'arm4-bahamut-celestia', name: 'Celestia White Bahamut', sub: 'Alabaster-and-obsidian twin-crest Bahamut shining like starlight.', main: '#F8FAFC', shade: '#475569', hi: '#38BDF8', dark: '#0F172A', stripe: '#38BDF8', trim: '#FFFFFF', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#0284C7', wings: '#BAE6FD', horn: '#38BDF8', aura: '#60A5FA', hp: 178, atk: 63 },
  { id: 'arm4-bahamut-eclipse', name: 'Eclipse Rose Bahamut', sub: 'Twilight black dragon armor flaring vivid rose-magenta wings.', main: '#1F0817', shade: '#09090B', hi: '#F43F5E', dark: '#000000', stripe: '#FB7185', trim: '#FECDD3', visor: '#F43F5E', glow: '#FFFFFF', scarf: '#BE123C', wings: '#881337', horn: '#FB7185', aura: '#E11D48', hp: 170, atk: 65 },
  { id: 'arm4-bahamut-inferno', name: 'Inferno Onyx Bahamut', sub: 'Basalt magma wyrm plate venting incandescent solar flare flames.', main: '#1C1917', shade: '#0C0A09', hi: '#F97316', dark: '#000000', stripe: '#FB923C', trim: '#FDE047', visor: '#F97316', glow: '#FEF08A', scarf: '#C2410C', wings: '#7C2D12', horn: '#FB923C', aura: '#EA580C', hp: 174, atk: 66 },
  { id: 'arm4-bahamut-cyber', name: 'Mecha Neon Bahamut', sub: 'Stealth cyber-dragon exoskeleton wired with cyan & neon pink.', main: '#0F172A', shade: '#020617', hi: '#EC4899', dark: '#000000', stripe: '#22D3EE', trim: '#F472B6', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#DB2777', wings: '#164E63', horn: '#EC4899', aura: '#06B6D4', hp: 168, atk: 66 },
  { id: 'arm4-bahamut-amethyst', name: 'Amethyst Nebula Bahamut', sub: 'Deep void indigo Bahamut burning with royal lilac stardust.', main: '#1E1B4B', shade: '#09051A', hi: '#C084FC', dark: '#02010A', stripe: '#E879F9', trim: '#F5D0FE', visor: '#E879F9', glow: '#FFFFFF', scarf: '#7E22CE', wings: '#4C1D95', horn: '#E879F9', aura: '#A855F7', hp: 172, atk: 64 },
  { id: 'arm4-bahamut-platinum', name: 'Platinum Sky Bahamut', sub: 'Mirror-silver armored wyrm king gleaming with pure diamond aura.', main: '#CBD5E1', shade: '#334155', hi: '#FFFFFF', dark: '#0F172A', stripe: '#38BDF8', trim: '#FFFFFF', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#475569', wings: '#94A3B8', horn: '#FFFFFF', aura: '#E2E8F0', hp: 180, atk: 62 },
  { id: 'arm4-bahamut-bloodmoon', name: 'Bloodmoon Dread Bahamut', sub: 'Pitch-black night dragon raised beneath a scarlet eclipse.', main: '#09090B', shade: '#000000', hi: '#DC2626', dark: '#000000', stripe: '#EF4444', trim: '#FACC15', visor: '#FACC15', glow: '#FFFFFF', scarf: '#7F1D1D', wings: '#450A0A', horn: '#DC2626', aura: '#991B1B', hp: 175, atk: 67 },
  { id: 'arm4-bahamut-tempest', name: 'Tempest Volt Bahamut', sub: 'Storm-indigo Bahamut armor snapping golden lightning arcs.', main: '#2E1065', shade: '#09051A', hi: '#FACC15', dark: '#000000', stripe: '#FEF08A', trim: '#FDE047', visor: '#FACC15', glow: '#FFFFFF', scarf: '#4F46E5', wings: '#312E81', horn: '#FACC15', aura: '#EAB308', hp: 169, atk: 65 },
  { id: 'arm4-bahamut-jade', name: 'Imperial Jade Bahamut', sub: 'Eastern obsidian-jade dragon mail etched with golden filigree.', main: '#064E3B', shade: '#022C22', hi: '#34D399', dark: '#000000', stripe: '#FACC15', trim: '#A7F3D0', visor: '#FACC15', glow: '#FFFFFF', scarf: '#059669', wings: '#065F46', horn: '#FACC15', aura: '#10B981', hp: 174, atk: 63 },
  { id: 'arm4-bahamut-sakura', name: 'Night Sakura Bahamut', sub: 'Shadow plum dragon plate scattering glowing pink petal embers.', main: '#271226', shade: '#09090B', hi: '#F472B6', dark: '#000000', stripe: '#FBCFE8', trim: '#FFFFFF', visor: '#F472B6', glow: '#FFFFFF', scarf: '#BE185D', wings: '#831843', horn: '#F9A8D4', aura: '#EC4899', hp: 167, atk: 64 },
  { id: 'arm4-bahamut-bronze', name: 'Titan Bronze Bahamut', sub: 'Ancient burnished bronze-black dragon armor forged in volcano cores.', main: '#451A03', shade: '#1C1917', hi: '#F59E0B', dark: '#000000', stripe: '#FBBF24', trim: '#FEF3C7', visor: '#F59E0B', glow: '#FFFFFF', scarf: '#B45309', wings: '#78350F', horn: '#FBBF24', aura: '#D97706', hp: 182, atk: 61 },
  { id: 'arm4-bahamut-astral', name: 'Astral Starlight Bahamut', sub: 'Cosmic midnight dragon plate woven from nebula gold & cyan.', main: '#172554', shade: '#020617', hi: '#38BDF8', dark: '#000000', stripe: '#FACC15', trim: '#E0F2FE', visor: '#FEF08A', glow: '#FFFFFF', scarf: '#1D4ED8', wings: '#1E3A8A', horn: '#FACC15', aura: '#38BDF8', hp: 176, atk: 66 },
  { id: 'arm4-bahamut-phantom', name: 'Phantom Soul Bahamut', sub: 'Spectral charcoal-and-mint dragon armor phasing through blades.', main: '#1E293B', shade: '#09090B', hi: '#2DD4BF', dark: '#000000', stripe: '#5EEAD4', trim: '#CCFBF1', visor: '#2DD4BF', glow: '#FFFFFF', scarf: '#0F766E', wings: '#134E4A', horn: '#5EEAD4', aura: '#14B8A6', hp: 168, atk: 65 },
  { id: 'arm4-bahamut-solar', name: 'Helios Corona Bahamut', sub: 'Blinding onyx-and-gold dragon plate burning like a solar corona.', main: '#18181B', shade: '#09090B', hi: '#FEF08A', dark: '#000000', stripe: '#F97316', trim: '#FFFFFF', visor: '#FFFFFF', glow: '#FEF08A', scarf: '#EA580C', wings: '#F59E0B', horn: '#FFFFFF', aura: '#FACC15', hp: 179, atk: 68 },
  { id: 'arm4-bahamut-omega', name: 'Omega Prime Bahamut', sub: 'Apex Void Bahamut armor uniting blacksteel, magenta & cyan overdrive.', main: '#09090B', shade: '#020617', hi: '#E879F9', dark: '#000000', stripe: '#22D3EE', trim: '#FACC15', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#9333EA', wings: '#581C87', horn: '#F0ABFC', aura: '#E879F9', hp: 190, atk: 72 },
];

export const EXTRA_ARMORS_PACK4: RiderSkin[] = BAHAMUT_SEEDS.map((a) => ({
  id: a.id,
  name: a.name,
  subtitle: a.sub,
  unlockHint: 'Playable now',
  armorStyle: 'dragon_knight',
  capeColor: a.wings,
  wingsColor: a.wings,
  hornColor: a.horn,
  requiredStageCleared: 0,
  bonusHp: a.hp,
  bonusAtk: a.atk,
  palette: {
    armorMain: a.main,
    armorShade: a.shade,
    armorHighlight: a.hi,
    suitDark: a.dark,
    suitStripe: a.stripe,
    whiteTrim: a.trim,
    visor: a.visor,
    visorGlow: a.glow,
    scarf: a.scarf,
    scarfShade: a.dark,
    beltBand: a.trim,
    aura: a.aura,
  },
}));

interface Pack4WeaponSeed {
  id: string;
  name: string;
  style: WeaponStyle;
  variant: BladeVariant;
  mode: RiderWeapon['mode'];
  rarity: ItemRarity;
  atk: number;
  crit: number;
  left: string;
  right: string;
  sub: string;
  twoHand?: boolean;
  eye?: boolean;
  eyeCol?: string;
}

const WEAPON_PACK4_SEEDS: Pack4WeaponSeed[] = [
  // 20 NEW SWORDS (Bringing total swords well past 50+ with distinct silhouettes!)
  { id: 'wp4-crystal-twin-prong', name: 'Cryo Twin-Prong Crystal', style: 'sword_1h', variant: 'crystal_fork', mode: 'katakana', rarity: 'legendary', atk: 128, crit: 0.34, left: '#0EA5E9', right: '#A5F3FC', sub: 'Double-pointed cyan crystal split-blade framed in gold-azure steel.' },
  { id: 'wp4-prismatic-spectrum-gs', name: 'Chromatic Spectrum Sword', style: 'greatsword_2h', variant: 'rainbow', mode: 'thunder', rarity: 'legendary', atk: 140, crit: 0.37, left: '#EC4899', right: '#22D3EE', sub: 'Beveled steel greatsword radiating all seven rainbow spectrum hues.', twoHand: true },
  { id: 'wp4-royal-jewel-broadsword', name: 'Royal Jewel Imperial Sword', style: 'sword_1h', variant: 'royal_jewel', mode: 'hiragana', rarity: 'legendary', atk: 126, crit: 0.33, left: '#38BDF8', right: '#F43F5E', sub: 'Faceted royal broadsword inlaid with sapphire & crimson gems.' },
  { id: 'wp4-crimson-curved-sabre', name: 'Crimson Flame Scimitar', style: 'katana_iaido', variant: 'sabre', mode: 'hiragana', rarity: 'epic', atk: 120, crit: 0.34, left: '#DC2626', right: '#FACC15', sub: 'Sweeping curved scarlet scimitar narrowing to a razor needle tip.' },
  { id: 'wp4-serrated-abyss-blade', name: 'Abyssal Serrated Runeblade', style: 'dark_lord_sword', variant: 'serrated_void', mode: 'thunder', rarity: 'legendary', atk: 136, crit: 0.36, left: '#6B21A8', right: '#E879F9', sub: 'Jagged saw-spined dark void blade pulsing with violet fire.', twoHand: true },
  { id: 'wp4-emerald-thorn-claymore', name: 'Verdant Thorn Claymore', style: 'greatsword_2h', variant: 'thorn_emerald', mode: 'hiragana', rarity: 'epic', atk: 129, crit: 0.32, left: '#10B981', right: '#BEF264', sub: 'Notched emerald forest blade forged with razor thorn serrations.', twoHand: true },
  { id: 'wp4-silver-knight-claymore', name: 'Templar Silver Longsword', style: 'sword_1h', variant: 'claymore', mode: 'katakana', rarity: 'rare', atk: 112, crit: 0.28, left: '#CBD5E1', right: '#F8FAFC', sub: 'Pure tempered silver knight blade with a razor triangular tip.' },
  { id: 'wp4-azure-bevel-frostblade', name: 'Azure Sovereign Frostblade', style: 'greatsword_2h', variant: 'frost_runeblade', mode: 'katakana', rarity: 'legendary', atk: 133, crit: 0.33, left: '#0284C7', right: '#BAE6FD', sub: 'Wide azure beveled greatsword humming with arctic wind.', twoHand: true },
  { id: 'wp4-gold-imperial-greatsword', name: 'Sovereign Gold Claymore', style: 'sword_1h', variant: 'royal_jewel', mode: 'hiragana', rarity: 'legendary', atk: 131, crit: 0.34, left: '#EAB308', right: '#FEF08A', sub: 'Crisp gilded knight sword with sharp faceted triangular blade point.' },
  { id: 'wp4-frostmourne-skull-rune', name: 'Rimefang Skull Runeblade', style: 'dark_lord_sword', variant: 'frost_runeblade', mode: 'thunder', rarity: 'legendary', atk: 138, crit: 0.35, left: '#0369A1', right: '#67E8F9', sub: 'Horned skull runeblade etched in luminous glacial ice runes.', twoHand: true, eye: true, eyeCol: '#22D3EE' },
  { id: 'wp4-toxic-notched-edge', name: 'Venom Core Jagged Blade', style: 'sword_1h', variant: 'jagged_energy', mode: 'thunder', rarity: 'epic', atk: 123, crit: 0.33, left: '#22C55E', right: '#D9F99D', sub: 'Segmented neon-venom energy blade slicing with notched plasma teeth.' },
  { id: 'wp4-twin-fork-magma', name: 'Helios Twin-Prong Fang', style: 'greatsword_2h', variant: 'crystal_fork', mode: 'hiragana', rarity: 'legendary', atk: 135, crit: 0.34, left: '#DC2626', right: '#FDE047', sub: 'Forked crimson-gold sunblade burning bright at both sharp tips.', twoHand: true },
  { id: 'wp4-twin-fork-amethyst', name: 'Void Twin-Prong Splitter', style: 'dark_lord_sword', variant: 'crystal_fork', mode: 'thunder', rarity: 'legendary', atk: 137, crit: 0.36, left: '#7E22CE', right: '#F0ABFC', sub: 'Twin-tipped abyssal amethyst blade tearing dimensional rifts.', twoHand: true },
  { id: 'wp4-ruby-flamberge', name: 'Scarlet Flame Flamberge', style: 'greatsword_2h', variant: 'flamberge', mode: 'hiragana', rarity: 'epic', atk: 130, crit: 0.32, left: '#E11D48', right: '#FDBA74', sub: 'Undulating flame-wave flamberge radiating licking ember fire.', twoHand: true },
  { id: 'wp4-celestial-rapier', name: 'Astral Starlight Rapier', style: 'katana_iaido', variant: 'rapier', mode: 'katakana', rarity: 'epic', atk: 119, crit: 0.38, left: '#818CF8', right: '#FFFFFF', sub: 'Razor-slender dueling rapier tipped with blinding starlight.' },
  { id: 'wp4-shadow-falchion', name: 'Nocturne Obsidian Falchion', style: 'sword_1h', variant: 'sabre', mode: 'thunder', rarity: 'epic', atk: 124, crit: 0.33, left: '#312E81', right: '#F43F5E', sub: 'Heavy curved executioner falchion burning with crimson shadowfire.' },
  { id: 'wp4-solar-kris-sword', name: 'Golden Sun Waveblade', style: 'sword_1h', variant: 'flamberge', mode: 'hiragana', rarity: 'epic', atk: 122, crit: 0.32, left: '#F59E0B', right: '#FEF08A', sub: 'Serpentine solar kris sword glowing like molten sunlight.' },
  { id: 'wp4-cobalt-paladin-edge', name: 'Cobalt Aegis Longsword', style: 'sword_1h', variant: 'claymore', mode: 'katakana', rarity: 'epic', atk: 118, crit: 0.30, left: '#2563EB', right: '#93C5FD', sub: 'Refined cobalt knight longsword burning with azure sword-chi.' },
  { id: 'wp4-sakura-nodachi', name: 'Blossom Moon Nodachi', style: 'katana_iaido', variant: 'katana', mode: 'hiragana', rarity: 'epic', atk: 125, crit: 0.35, left: '#EC4899', right: '#FBCFE8', sub: 'Extra-long rose-steel nodachi trailing sakura aura embers.' },
  { id: 'wp4-void-bahamut-blade', name: 'Void Bahamut Soulblade', style: 'dark_lord_sword', variant: 'eclipse_triangle', mode: 'thunder', rarity: 'legendary', atk: 145, crit: 0.39, left: '#1E1B4B', right: '#E879F9', sub: 'Signature black-and-magenta Bahamut greatsword with razor triangle tip.', twoHand: true, eye: true, eyeCol: '#E879F9' },

  // 7 PIXEL WAR-AXES (Inspired by the 16-axe reference sheet!) + 1 RECURVE BOW
  { id: 'wp4-axe-viking-cleaver', name: 'Nordic Iron Cleaver', style: 'axe', variant: 'axe_single', mode: 'hiragana', rarity: 'rare', atk: 98, crit: 0.25, left: '#94A3B8', right: '#F8FAFC', sub: 'Clean bearded single-bit steel woodman war-axe.' },
  { id: 'wp4-axe-golden-seraph', name: 'Winged Seraph Greataxe', style: 'axe', variant: 'axe_winged', mode: 'hiragana', rarity: 'legendary', atk: 128, crit: 0.31, left: '#EAB308', right: '#FEF08A', sub: 'Ornate twin-winged golden battleaxe crowned with a ruby hub.' },
  { id: 'wp4-axe-frost-skull', name: 'Glacier Skull Crescent Axe', style: 'axe', variant: 'axe_skull', mode: 'katakana', rarity: 'legendary', atk: 126, crit: 0.30, left: '#0284C7', right: '#E0F2FE', sub: 'Horned frost war-axe bearing an icy skull core & razor crescent.' },
  { id: 'wp4-axe-magma-jagged', name: 'Magma Jagged Flame Axe', style: 'axe', variant: 'axe_flame', mode: 'hiragana', rarity: 'legendary', atk: 130, crit: 0.31, left: '#DC2626', right: '#FDE047', sub: 'Asymmetric jagged magma-forged axe roaring with furnace fire.' },
  { id: 'wp4-axe-crystal-cyan', name: 'Crystal Double Crescent Axe', style: 'axe', variant: 'axe_crystal', mode: 'katakana', rarity: 'epic', atk: 121, crit: 0.29, left: '#06B6D4', right: '#CCFBF1', sub: 'Faceted twin-crescent aqua crystal axe blazing with frost-light.' },
  { id: 'wp4-axe-obsidian-saw', name: 'Abyssal Serrated Saw-Axe', style: 'axe', variant: 'axe_saw', mode: 'thunder', rarity: 'epic', atk: 124, crit: 0.30, left: '#1E293B', right: '#38BDF8', sub: 'Jagged sawtooth obsidian double-axe tearing heavy armor apart.' },
  { id: 'wp4-axe-toxic-crescent', name: 'Venom Twin-Horn Axe', style: 'axe', variant: 'axe_double', mode: 'thunder', rarity: 'epic', atk: 122, crit: 0.29, left: '#16A34A', right: '#BEF264', sub: 'Symmetrical crescent emerald war-axe spitting neon toxin embers.' },
  { id: 'wp4-bow-celestial-recurve', name: 'Celestial Star Recurve', style: 'bow', variant: 'bow_recurve', mode: 'katakana', rarity: 'legendary', atk: 118, crit: 0.36, left: '#FACC15', right: '#38BDF8', sub: 'Sculpted golden-cyan recurve bow firing supersonic starlight arrows.' },
];

export const EXTRA_WEAPONS_PACK4: RiderWeapon[] = WEAPON_PACK4_SEEDS.map((w) => ({
  id: w.id,
  name: w.name,
  mode: w.mode,
  weaponStyle: w.style,
  bladeVariant: w.variant,
  ...(w.twoHand ? { isTwoHanded: true } : {}),
  ...(w.eye ? { hasEye: true, eyeColor: w.eyeCol || '#EF4444' } : {}),
  animated: true,
  source: 'starter',
  rarity: w.rarity,
  subtitle: w.sub,
  unlockHint: w.twoHand ? '2-Handed (stows shield)' : 'Playable now',
  atkBonus: w.atk,
  critBonus: w.crit,
  bladeLeftColor: w.left,
  bladeRightColor: w.right,
}));

EXTRA_WEAPONS_PACK4.push(
  {
    id: 'cursed-eye-sword-classic',
    name: 'Cursed Eye Blade (Classic)',
    mode: 'thunder',
    weaponStyle: 'cursed_eye_classic',
    supportsModes: true,
    hasEye: true,
    eyeColor: '#EF4444',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Original retro pixel Cursed Eye Blade design preserved with classic violet aura modes.',
    unlockHint: 'Playable now',
    atkBonus: 44,
    critBonus: 0.24,
    bladeLeftColor: '#9333EA',
    bladeRightColor: '#EF4444',
  },
  {
    id: 'wp4-eclipse-dark-classic',
    name: 'Eclipse Darkblade (Classic)',
    mode: 'thunder',
    weaponStyle: 'dark_lord_sword',
    bladeVariant: 'eclipse_classic',
    isTwoHanded: true,
    hasEye: true,
    eyeColor: '#E879F9',
    animated: true,
    source: 'starter',
    rarity: 'legendary',
    subtitle: 'Original classic Eclipse Darkblade silhouette preserved with glowing magenta tip & runes.',
    unlockHint: '2-Handed (stows shield)',
    atkBonus: 124,
    critBonus: 0.31,
    bladeLeftColor: '#312E81',
    bladeRightColor: '#E879F9',
  }
);
