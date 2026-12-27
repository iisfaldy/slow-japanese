import type {
  ArmorStyle,
  ItemRarity,
  RiderElement,
  RiderShield,
  RiderSkill,
  RiderSkin,
  RiderWeapon,
  UltimateKind,
  WeaponStyle,
} from './riderRpgData';

interface ArmorSeed {
  id: string;
  name: string;
  sub: string;
  style: ArmorStyle;
  main: string;
  shade: string;
  hi: string;
  dark: string;
  stripe: string;
  trim: string;
  visor: string;
  glow: string;
  scarf: string;
  hp: number;
  atk: number;
  cape?: string;
  wings?: string;
  horn?: string;
  aura?: string;
}

const ARMOR_SEEDS: ArmorSeed[] = [
  { id: 'arm2-dark-lord-obsidian', name: 'Obsidian Dark Lord', sub: 'Dread Sovereign plate forged from abyssal blacksteel & crimson runes.', style: 'dark_lord', main: '#18181B', shade: '#09090B', hi: '#52525B', dark: '#020617', stripe: '#DC2626', trim: '#EF4444', visor: '#EF4444', glow: '#FCA5A5', scarf: '#7F1D1D', cape: '#450A0A', horn: '#FACC15', aura: '#DC2626', hp: 145, atk: 54 },
  { id: 'arm2-dark-lord-abyss', name: 'Void Emperor Armor', sub: 'Crowned obsidian battleplate pulsing with purple singularity cores.', style: 'dark_lord', main: '#2E1065', shade: '#1E1B4B', hi: '#7E22CE', dark: '#09051A', stripe: '#E879F9', trim: '#C084FC', visor: '#F0ABFC', glow: '#FFFFFF', scarf: '#581C87', cape: '#3B0764', horn: '#E879F9', aura: '#A855F7', hp: 152, atk: 58 },
  { id: 'arm2-dragon-crimson', name: 'Ignis Wyrm Plate', sub: 'Scaled red dragon-knight mail radiating volcanic magma heat.', style: 'dragon_knight', main: '#DC2626', shade: '#7F1D1D', hi: '#FB923C', dark: '#18181B', stripe: '#FACC15', trim: '#FEF08A', visor: '#FACC15', glow: '#FFFFFF', scarf: '#EA580C', wings: '#991B1B', horn: '#FACC15', hp: 138, atk: 52 },
  { id: 'arm2-dragon-leviathan', name: 'Tidal Leviathan Mail', sub: 'Bioluminescent sea-dragon scales gleaming in deep ocean hues.', style: 'dragon_knight', main: '#0284C7', shade: '#0C4A6E', hi: '#2DD4BF', dark: '#04121E', stripe: '#67E8F9', trim: '#99F6E4', visor: '#2DD4BF', glow: '#FFFFFF', scarf: '#0E7490', wings: '#0369A1', horn: '#5EEAD4', hp: 140, atk: 50 },
  { id: 'arm2-cyber-gundam', name: 'V-Nova Prime Mech', sub: 'High-mobility V-fin orbital frame with twin plasma thrusters.', style: 'cyber_mech', main: '#F8FAFC', shade: '#94A3B8', hi: '#FFFFFF', dark: '#1E3A8A', stripe: '#EF4444', trim: '#FACC15', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#DC2626', horn: '#FACC15', aura: '#38BDF8', hp: 135, atk: 55 },
  { id: 'arm2-cyber-stealth', name: 'Shadow Frame Zero', sub: 'Matte carbon stealth exoskeleton built for supersonic slashes.', style: 'cyber_mech', main: '#1E293B', shade: '#0F172A', hi: '#475569', dark: '#020617', stripe: '#EC4899', trim: '#22D3EE', visor: '#EC4899', glow: '#FBCFE8', scarf: '#06B6D4', horn: '#22D3EE', hp: 128, atk: 57 },
  { id: 'arm2-seraph-dawn', name: 'Dawn Archangel Mail', sub: 'Haloed celestial armor unfurling radiant golden-white pinions.', style: 'angel_seraph', main: '#FEF9C3', shade: '#EAB308', hi: '#FFFFFF', dark: '#451A03', stripe: '#FACC15', trim: '#FFFFFF', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#FACC15', wings: '#FEF08A', aura: '#FDE047', hp: 160, atk: 53 },
  { id: 'arm2-seraph-fallen', name: 'Fallen Lucifer Wings', sub: 'Six-winged twilight seraph armor stained with crimson eclipse fire.', style: 'angel_seraph', main: '#312E81', shade: '#1E1B4B', hi: '#818CF8', dark: '#09090B', stripe: '#F43F5E', trim: '#E2E8F0', visor: '#F43F5E', glow: '#FFE4E6', scarf: '#9F1239', wings: '#18181B', aura: '#F43F5E', hp: 155, atk: 60 },
  { id: 'arm2-pharaoh-ra', name: 'Sun Pharaoh Ra Plate', sub: 'Royal Egyptian gold-lapis armor crowned with the solar disk.', style: 'pharaoh_sun', main: '#EAB308', shade: '#A16207', hi: '#FEF08A', dark: '#1E3A8A', stripe: '#38BDF8', trim: '#FFFFFF', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#1D4ED8', cape: '#1E40AF', horn: '#FACC15', hp: 142, atk: 51 },
  { id: 'arm2-pharaoh-anubis', name: 'Anubis Jackal Guard', sub: 'Obsidian desert guardian plate trimmed in sacred tomb gold.', style: 'pharaoh_sun', main: '#18181B', shade: '#09090B', hi: '#3F3F46', dark: '#000000', stripe: '#FACC15', trim: '#FDE047', visor: '#A855F7', glow: '#F0ABFC', scarf: '#581C87', cape: '#3B0764', horn: '#FACC15', hp: 136, atk: 54 },
  { id: 'arm2-lich-glacier', name: 'Permafrost Lich King', sub: 'Cryo-crowned bone armor frozen in eternal northern blizzard.', style: 'frost_lich', main: '#BAE6FD', shade: '#0284C7', hi: '#FFFFFF', dark: '#082F49', stripe: '#67E8F9', trim: '#E0F2FE', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#0369A1', cape: '#0C4A6E', aura: '#38BDF8', hp: 148, atk: 55 },
  { id: 'arm2-lich-necro', name: 'Necro Sovereign', sub: 'Skeletal void-lord vestments channeling emerald soulfire.', style: 'frost_lich', main: '#334155', shade: '#0F172A', hi: '#CBD5E1', dark: '#020617', stripe: '#10B981', trim: '#6EE7B7', visor: '#10B981', glow: '#A7F3D0', scarf: '#065F46', cape: '#064E3B', aura: '#10B981', hp: 144, atk: 56 },
  { id: 'arm2-vampire-dracula', name: 'Nosferatu Count', sub: 'Aristocratic blood-velvet armor with nocturnal crimson bat wings.', style: 'bat_wing', main: '#450A0A', shade: '#18181B', hi: '#DC2626', dark: '#09090B', stripe: '#F43F5E', trim: '#E2E8F0', visor: '#EF4444', glow: '#FFFFFF', scarf: '#991B1B', wings: '#7F1D1D', horn: '#DC2626', hp: 134, atk: 55 },
  { id: 'arm2-bat-nightwing', name: 'Midnight Bat Sentinel', sub: 'Jet-indigo winged vigilante armor forged for rooftop raids.', style: 'bat_wing', main: '#1E1B4B', shade: '#0F172A', hi: '#38BDF8', dark: '#020617', stripe: '#38BDF8', trim: '#94A3B8', visor: '#38BDF8', glow: '#E0F2FE', scarf: '#0284C7', wings: '#1E293B', horn: '#312E81', hp: 130, atk: 52 },
  { id: 'arm2-demon-ifrit', name: 'Ifrit Hell-Horn', sub: 'Blazing magma demon plate crowned with twin lava bull-horns.', style: 'horned_knight', main: '#991B1B', shade: '#450A0A', hi: '#F97316', dark: '#18181B', stripe: '#FACC15', trim: '#FDBA74', visor: '#FACC15', glow: '#FFFFFF', scarf: '#DC2626', cape: '#7F1D1D', horn: '#F97316', hp: 146, atk: 54 },
  { id: 'arm2-horn-taurus', name: 'Golden Taurus Bulwark', sub: 'Heavy brass-plated berserker armor built to break fortresses.', style: 'horned_knight', main: '#D97706', shade: '#78350F', hi: '#FEF08A', dark: '#1C1917', stripe: '#FFFFFF', trim: '#FDE047', visor: '#EF4444', glow: '#FCA5A5', scarf: '#B45309', cape: '#78350F', horn: '#FEF08A', hp: 162, atk: 48 },
  { id: 'arm2-reaper-thanatos', name: 'Thanatos Death Coat', sub: 'Silent obsidian reaper cloak trimmed with silver scythe-ribs.', style: 'skull_reaper', main: '#18181B', shade: '#09090B', hi: '#E2E8F0', dark: '#000000', stripe: '#94A3B8', trim: '#F8FAFC', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#334155', cape: '#0F172A', horn: '#E2E8F0', hp: 132, atk: 58 },
  { id: 'arm2-reaper-crimson', name: 'Blood Moon Reaper', sub: 'Scarlet skull-crowned mantle worn under the crimson eclipse.', style: 'skull_reaper', main: '#7F1D1D', shade: '#450A0A', hi: '#F43F5E', dark: '#09090B', stripe: '#FACC15', trim: '#FECDD3', visor: '#FDE047', glow: '#FFFFFF', scarf: '#9F1239', cape: '#4C0519', horn: '#FACC15', hp: 134, atk: 59 },
  { id: 'arm2-royal-arthur', name: 'Pendragon King Plate', sub: 'Regal sapphire-gold royal mail with an imperial scarlet mantle.', style: 'royal_cape', main: '#1D4ED8', shade: '#1E3A8A', hi: '#60A5FA', dark: '#0F172A', stripe: '#FACC15', trim: '#FFFFFF', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#DC2626', cape: '#991B1B', hp: 150, atk: 52 },
  { id: 'arm2-royal-valkyrie', name: 'Astral Rose Valkyrie', sub: 'Rose-gold royal battle armor woven with radiant stardust.', style: 'royal_cape', main: '#BE185D', shade: '#831843', hi: '#F9A8D4', dark: '#1F0817', stripe: '#FDE047', trim: '#FFFFFF', visor: '#FDE047', glow: '#FFFFFF', scarf: '#EC4899', cape: '#9D174D', hp: 138, atk: 55 },
  { id: 'arm2-rider-crimson', name: 'Crimson Mach Rider', sub: 'Twin-scarfed supersonic scarlet armor charged with spark coils.', style: 'cape_rider', main: '#DC2626', shade: '#991B1B', hi: '#FCA5A5', dark: '#18181B', stripe: '#FFFFFF', trim: '#FACC15', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#FFFFFF', cape: '#7F1D1D', hp: 126, atk: 56 },
  { id: 'arm2-rider-gold', name: 'Hyper Clock-Up Gold', sub: 'Blinding gold hyper-form rider suit moving faster than light.', style: 'cape_rider', main: '#FACC15', shade: '#CA8A04', hi: '#FEF9C3', dark: '#18181B', stripe: '#EF4444', trim: '#FFFFFF', visor: '#EF4444', glow: '#FFFFFF', scarf: '#DC2626', cape: '#854D0E', aura: '#FACC15', hp: 138, atk: 62 },
  { id: 'arm2-templar-emerald', name: 'Emerald Sanctuary Guard', sub: 'Hooded jade templar robe humming with ancient wind seals.', style: 'templar_cyan', main: '#059669', shade: '#064E3B', hi: '#6EE7B7', dark: '#022C22', stripe: '#FACC15', trim: '#D1FAE5', visor: '#A7F3D0', glow: '#FFFFFF', scarf: '#047857', cape: '#065F46', hp: 134, atk: 49 },
  { id: 'arm2-templar-violet', name: 'Amethyst Oracle Monk', sub: 'Mystic hooded sanctuary armor channeling astral barrier runes.', style: 'templar_cyan', main: '#7E22CE', shade: '#4C1D95', hi: '#E879F9', dark: '#1E0836', stripe: '#FDE047', trim: '#F5D0FE', visor: '#F0ABFC', glow: '#FFFFFF', scarf: '#6B21A8', cape: '#3B0764', hp: 136, atk: 51 },
  { id: 'arm2-samurai-thunder', name: 'Raijin Shogun Kabuto', sub: 'Electric-violet shogun armor trimmed in crackling gold horns.', style: 'samurai_red', main: '#4338CA', shade: '#1E1B4B', hi: '#818CF8', dark: '#09090B', stripe: '#FACC15', trim: '#FEF08A', visor: '#FACC15', glow: '#FFFFFF', scarf: '#3730A3', hp: 144, atk: 53 },
  { id: 'arm2-samurai-sakura', name: 'Sakura Ronin Kabuto', sub: 'Blossom-pink lacquered bushido armor adorned with gold crest.', style: 'samurai_red', main: '#DB2777', shade: '#831843', hi: '#FBCFE8', dark: '#18181B', stripe: '#FFFFFF', trim: '#FDE047', visor: '#FDE047', glow: '#FFFFFF', scarf: '#F472B6', hp: 130, atk: 54 },
  { id: 'arm2-samurai-oni', name: 'Oni Ashura Shogun', sub: 'Jet-obsidian warlord armor stained in fiery battle vermilion.', style: 'samurai_red', main: '#27272A', shade: '#09090B', hi: '#EF4444', dark: '#000000', stripe: '#DC2626', trim: '#FACC15', visor: '#EF4444', glow: '#FCA5A5', scarf: '#B91C1C', hp: 148, atk: 57 },
  { id: 'arm2-shadow-kage', name: 'Hokage Shadow Cloak', sub: 'Flame-hemmed ninja battle mantle built for instant flash-steps.', style: 'shadow_hood', main: '#0F172A', shade: '#020617', hi: '#F97316', dark: '#000000', stripe: '#FACC15', trim: '#FFFFFF', visor: '#EF4444', glow: '#FCA5A5', scarf: '#EA580C', cape: '#1E293B', hp: 124, atk: 58 },
  { id: 'arm2-shadow-akatsuki', name: 'Crimson Cloud Mantle', sub: 'Midnight shinobi trenchcoat embroidered with scarlet clouds.', style: 'shadow_hood', main: '#18181B', shade: '#09090B', hi: '#DC2626', dark: '#000000', stripe: '#EF4444', trim: '#F8FAFC', visor: '#A855F7', glow: '#F0ABFC', scarf: '#991B1B', cape: '#09090B', hp: 130, atk: 59 },
  { id: 'arm2-kitsune-nine', name: 'Nine-Tail Spirit Robe', sub: 'Sacred white shrine vestment blessed with golden foxfire.', style: 'kitsune_robe', main: '#FFFFFF', shade: '#F1F5F9', hi: '#FACC15', dark: '#7F1D1D', stripe: '#EF4444', trim: '#DC2626', visor: '#EF4444', glow: '#FFFFFF', scarf: '#DC2626', hp: 138, atk: 50 },
  { id: 'arm2-paladin-aurora', name: 'Aurora Prism Paladin', sub: 'Iridescent silver-teal crusader plate reflecting northern lights.', style: 'paladin_cobalt', main: '#0D9488', shade: '#115E59', hi: '#5EEAD4', dark: '#042F2E', stripe: '#FDE047', trim: '#FFFFFF', visor: '#2DD4BF', glow: '#FFFFFF', scarf: '#0F766E', cape: '#134E4A', hp: 152, atk: 49 },
  { id: 'arm2-paladin-ruby', name: 'Scarlet Templar Plate', sub: 'Heavy crimson crusader full-plate etched with solar crosses.', style: 'paladin_cobalt', main: '#B91C1C', shade: '#7F1D1D', hi: '#FCA5A5', dark: '#18181B', stripe: '#FACC15', trim: '#FEF9C3', visor: '#FACC15', glow: '#FFFFFF', scarf: '#991B1B', cape: '#450A0A', hp: 156, atk: 50 },
  { id: 'arm2-knight-titanium', name: 'Titanium Aegis Plate', sub: 'Mirror-polished silver knight armor forged for frontline defense.', style: 'knight_plate', main: '#CBD5E1', shade: '#64748B', hi: '#FFFFFF', dark: '#1E293B', stripe: '#38BDF8', trim: '#F8FAFC', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#475569', hp: 164, atk: 46 },
  { id: 'arm2-knight-bronze', name: 'Spartan Bronze Plate', sub: 'Ancient battle-scarred bronze hoplite plate with scarlet crest.', style: 'knight_plate', main: '#B45309', shade: '#78350F', hi: '#FCD34D', dark: '#1C1917', stripe: '#DC2626', trim: '#FEF3C7', visor: '#EF4444', glow: '#FFFFFF', scarf: '#991B1B', hp: 154, atk: 49 },
  { id: 'arm2-mage-chrono', name: 'Chrono Time-Mage', sub: 'Starlight indigo trenchcoat embroidered with golden clockwork gears.', style: 'mage_coat', main: '#312E81', shade: '#1E1B4B', hi: '#A5B4FC', dark: '#09090B', stripe: '#FACC15', trim: '#FEF08A', visor: '#FACC15', glow: '#FFFFFF', scarf: '#4338CA', cape: '#1E1B4B', hp: 126, atk: 56 },
  { id: 'arm2-mage-pyro', name: 'Inferno Archmage Coat', sub: 'Ember-woven crimson warlock coat radiating constant firelight.', style: 'mage_coat', main: '#9A3412', shade: '#431407', hi: '#FB923C', dark: '#18181B', stripe: '#FEF08A', trim: '#FDBA74', visor: '#F97316', glow: '#FFFFFF', scarf: '#EA580C', cape: '#7C2D12', hp: 122, atk: 58 },
  { id: 'arm2-cleric-astral', name: 'Astral Saint Vestment', sub: 'Pure pearl vestments blessed with sapphire healing miracles.', style: 'cleric_white', main: '#F8FAFC', shade: '#CBD5E1', hi: '#FFFFFF', dark: '#1E3A8A', stripe: '#38BDF8', trim: '#BAE6FD', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#0284C7', cape: '#E0F2FE', hp: 158, atk: 44 },
  { id: 'arm2-dragon-emerald', name: 'Jade Tempest Wyrm', sub: 'Winged emerald wind-dragon armor soaring cleanly through storms.', style: 'dragon_knight', main: '#10B981', shade: '#047857', hi: '#A7F3D0', dark: '#022C22', stripe: '#FACC15', trim: '#ECFDF5', visor: '#FEF08A', glow: '#FFFFFF', scarf: '#059669', wings: '#065F46', horn: '#A7F3D0', hp: 140, atk: 54 },
  { id: 'arm2-dragon-void', name: 'Void Bahamut Plate', sub: 'Armored celestial black-dragon plate gleaming with magenta plasma.', style: 'dragon_knight', main: '#18181B', shade: '#09090B', hi: '#A855F7', dark: '#000000', stripe: '#E879F9', trim: '#F0ABFC', visor: '#E879F9', glow: '#FFFFFF', scarf: '#7E22CE', wings: '#3B0764', horn: '#E879F9', aura: '#A855F7', hp: 155, atk: 60 },
  { id: 'arm2-dark-lord-frost', name: 'Arthas Frost Lord', sub: 'Cursed dark-blue runic king armor wrapped in biting frost mist.', style: 'dark_lord', main: '#1E3A8A', shade: '#0F172A', hi: '#60A5FA', dark: '#020617', stripe: '#38BDF8', trim: '#BAE6FD', visor: '#67E8F9', glow: '#FFFFFF', scarf: '#0369A1', cape: '#0C4A6E', horn: '#93C5FD', aura: '#38BDF8', hp: 158, atk: 56 },
  { id: 'arm2-dark-lord-golden', name: 'Tyrant Gold Overlord', sub: 'Heavy gilded black-gold demon king armor radiating royal dread.', style: 'dark_lord', main: '#27272A', shade: '#09090B', hi: '#FACC15', dark: '#000000', stripe: '#FDE047', trim: '#FEF08A', visor: '#FACC15', glow: '#FFFFFF', scarf: '#CA8A04', cape: '#78350F', horn: '#FACC15', hp: 160, atk: 57 },
  { id: 'arm2-cyber-eva', name: 'Unit-01 Violet Mech', sub: 'Neon-green trimmed violet biomechanical assault frame.', style: 'cyber_mech', main: '#6B21A8', shade: '#3B0764', hi: '#C084FC', dark: '#09090B', stripe: '#4ADE80', trim: '#86EFAC', visor: '#4ADE80', glow: '#FFFFFF', scarf: '#22C55E', horn: '#4ADE80', aura: '#A855F7', hp: 142, atk: 59 },
  { id: 'arm2-cyber-crimson', name: 'Red Comet Frame', sub: 'Custom three-times-faster crimson mecha armor with gold vents.', style: 'cyber_mech', main: '#DC2626', shade: '#7F1D1D', hi: '#F87171', dark: '#18181B', stripe: '#FACC15', trim: '#FEF08A', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#FACC15', horn: '#FACC15', hp: 136, atk: 58 },
  { id: 'arm2-pharaoh-solar', name: 'Solar Horus Plate', sub: 'Winged falcon-sun bronze-gold armor channeling desert lightning.', style: 'pharaoh_sun', main: '#F59E0B', shade: '#92400E', hi: '#FEF3C7', dark: '#1E1B4B', stripe: '#EF4444', trim: '#FFFFFF', visor: '#EF4444', glow: '#FEF08A', scarf: '#DC2626', cape: '#991B1B', horn: '#FDE047', hp: 140, atk: 55 },
  { id: 'arm2-lich-crimson', name: 'Blood Lich Sovereign', sub: 'Crimson bone warlock robes humming with cursed sanguine orbs.', style: 'frost_lich', main: '#881337', shade: '#4C0519', hi: '#FDA4AF', dark: '#09090B', stripe: '#F43F5E', trim: '#FECDD3', visor: '#F43F5E', glow: '#FFFFFF', scarf: '#BE123C', cape: '#4C0519', hp: 140, atk: 57 },
  { id: 'arm2-seraph-emerald', name: 'Verdant Eden Seraph', sub: 'Nature-blessed radiant angel armor woven with living emerald light.', style: 'angel_seraph', main: '#A7F3D0', shade: '#059669', hi: '#FFFFFF', dark: '#022C22', stripe: '#FACC15', trim: '#ECFDF5', visor: '#FACC15', glow: '#FFFFFF', scarf: '#10B981', wings: '#6EE7B7', hp: 152, atk: 51 },
  { id: 'arm2-chain-silver', name: 'Mithril Chain Vanguard', sub: 'Lightweight enchanted silver links forged in the sky smithy.', style: 'chainmail', main: '#94A3B8', shade: '#475569', hi: '#F8FAFC', dark: '#1E293B', stripe: '#38BDF8', trim: '#FFFFFF', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#0284C7', hp: 138, atk: 46 },
  { id: 'arm2-leather-ranger', name: 'Gale Hunter Brigandine', sub: 'Supple forest-green ranger leather reinforced with rune buckles.', style: 'leather', main: '#15803D', shade: '#14532D', hi: '#4ADE80', dark: '#1C1917', stripe: '#FACC15', trim: '#FEF3C7', visor: '#FACC15', glow: '#FFFFFF', scarf: '#22C55E', hp: 124, atk: 52 },
  { id: 'arm2-rider-eclipse', name: 'Eclipse Decade Rider', sub: 'Magenta-black dimension-hopper rider armor with barcode crest.', style: 'rider', main: '#DB2777', shade: '#831843', hi: '#F472B6', dark: '#09090B', stripe: '#FFFFFF', trim: '#E2E8F0', visor: '#22C55E', glow: '#FFFFFF', scarf: '#EC4899', aura: '#EC4899', hp: 138, atk: 60 },
  { id: 'arm2-dark-lord-omega', name: 'Omega Chaos Overlord', sub: 'Ultimate prismatic-black Dark Lord plate born beyond the Dragon Gate.', style: 'dark_lord', main: '#09090B', shade: '#020617', hi: '#38BDF8', dark: '#000000', stripe: '#EC4899', trim: '#FACC15', visor: '#FACC15', glow: '#FFFFFF', scarf: '#A855F7', cape: '#4C1D95', horn: '#38BDF8', aura: '#FACC15', hp: 175, atk: 65 },
];

export const EXTRA_ARMORS_50: RiderSkin[] = ARMOR_SEEDS.map((a) => ({
  id: a.id,
  name: a.name,
  subtitle: a.sub,
  unlockHint: 'Playable now',
  armorStyle: a.style,
  capeColor: a.cape,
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
    scarfShade: a.shade,
    beltBand: a.stripe,
    ...(a.aura ? { aura: a.aura } : {}),
  },
}));

// 100 CREATIVE ANIMATED WEAPONS (Matching the 50 new armors + Dark Lord swords, hammers, staffs, cannons, whips, claws, tridents, chakrams, katanas, pistols, bows, scythes!)
interface WeaponSeed {
  id: string;
  name: string;
  style: WeaponStyle;
  mode: RiderWeapon['mode'];
  rarity: ItemRarity;
  atk: number;
  crit: number;
  lCol: string;
  rCol: string;
  sub: string;
  twoH?: boolean;
  eye?: boolean;
  eyeCol?: string;
}

const WEAPON_SEEDS: WeaponSeed[] = [
  { id: 'wpn2-dl-obsidian', name: 'Dark Lord Obsidian Claymore', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 128, crit: 0.34, lCol: '#DC2626', rCol: '#FEF08A', sub: 'Massive Dark Lord runeblade glowing with abyssal crimson veins.', twoH: true },
  { id: 'wpn2-dl-void-emperor', name: 'Void Emperor Soulblade', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 132, crit: 0.36, lCol: '#9333EA', rCol: '#F0ABFC', sub: 'Crowned dark-emperor sword humming with purple void fire.', twoH: true, eye: true, eyeCol: '#FACC15' },
  { id: 'wpn2-dl-frostmourne', name: 'Frost Lord Runeblade', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 126, crit: 0.33, lCol: '#0284C7', rCol: '#BAE6FD', sub: 'Rime-etched Dark Lord greatsword that freezes souls on contact.', twoH: true },
  { id: 'wpn2-dl-tyrant-gold', name: 'Tyrant Gold Greatsword', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 125, crit: 0.32, lCol: '#CA8A04', rCol: '#FEF9C3', sub: 'Gilded overlord claymore forged for the Tyrant Gold armor.', twoH: true },
  { id: 'wpn2-dl-omega-chaos', name: 'Omega Chaos Calibur', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 138, crit: 0.38, lCol: '#EC4899', rCol: '#38BDF8', sub: 'Ultimate Dark Lord sword pulsing with rainbow chaos energy.', twoH: true, eye: true, eyeCol: '#38BDF8' },
  { id: 'wpn2-drg-ignis-fang', name: 'Ignis Wyrm Greatsword', style: 'greatsword_2h', mode: 'hiragana', rarity: 'epic', atk: 112, crit: 0.28, lCol: '#EA580C', rCol: '#FEF08A', sub: 'Searing volcanic greatsword matching Ignis Wyrm Plate.', twoH: true },
  { id: 'wpn2-drg-leviathan-trident', name: 'Abyssal Leviathan Trident', style: 'trident', mode: 'hiragana', rarity: 'epic', atk: 98, crit: 0.29, lCol: '#0284C7', rCol: '#99F6E4', sub: 'Three-pronged bioluminescent sea-king trident.' },
  { id: 'wpn2-cyber-beam-saber', name: 'V-Nova Twin Beam Sabers', style: 'dual', mode: 'dual', rarity: 'epic', atk: 96, crit: 0.33, lCol: '#22D3EE', rCol: '#EC4899', sub: 'High-output twin plasma sabers for V-Nova Prime Mech.' },
  { id: 'wpn2-cyber-buster-cannon', name: 'Hyper Nova Buster Cannon', style: 'cannon', mode: 'katakana', rarity: 'legendary', atk: 116, crit: 0.31, lCol: '#38BDF8', rCol: '#FEF08A', sub: 'Arm-mounted heavy orbital rail-cannon for mecha units.' },
  { id: 'wpn2-seraph-halo-lance', name: 'Archangel Dawn Spear', style: 'spear', mode: 'hiragana', rarity: 'legendary', atk: 108, crit: 0.3, lCol: '#FACC15', rCol: '#FFFFFF', sub: 'Radiant winged spear forged for Dawn Archangel Mail.' },
  { id: 'wpn2-lucifer-blood-scythe', name: 'Lucifer Eclipse Scythe', style: 'scythe', mode: 'thunder', rarity: 'legendary', atk: 118, crit: 0.35, lCol: '#F43F5E', rCol: '#E879F9', sub: 'Six-winged twilight crescent scythe reaping dark souls.', eye: true, eyeCol: '#F43F5E' },
  { id: 'wpn2-pharaoh-sun-chakram', name: 'Solar Ra Sun-Chakram', style: 'chakram', mode: 'hiragana', rarity: 'epic', atk: 94, crit: 0.32, lCol: '#FACC15', rCol: '#38BDF8', sub: 'Spinning golden sun-disk ring matching Sun Pharaoh Plate.' },
  { id: 'wpn2-anubis-tomb-staff', name: 'Anubis Jackal Staff', style: 'staff', mode: 'katakana', rarity: 'epic', atk: 92, crit: 0.29, lCol: '#A855F7', rCol: '#FACC15', sub: 'Sacred obsidian crook crowned with an orbiting amethyst orb.' },
  { id: 'wpn2-lich-permafrost-staff', name: 'Glacier Lich Scepter', style: 'staff', mode: 'katakana', rarity: 'legendary', atk: 106, crit: 0.3, lCol: '#38BDF8', rCol: '#E0F2FE', sub: 'Frozen crystal scepter channeling eternal Arctic storms.' },
  { id: 'wpn2-necro-soul-scythe', name: 'Necro Emerald Scythe', style: 'scythe', mode: 'thunder', rarity: 'epic', atk: 104, crit: 0.31, lCol: '#10B981', rCol: '#A7F3D0', sub: 'Soulfire-dripping bone reaper scythe.' },
  { id: 'wpn2-vampire-whip', name: 'Nosferatu Blood Whip', style: 'whip_blade', mode: 'hiragana', rarity: 'epic', atk: 95, crit: 0.33, lCol: '#DC2626', rCol: '#FDA4AF', sub: 'Animated segmented crimson chain-blade for Vampire Lords.' },
  { id: 'wpn2-nightwing-daggers', name: 'Nightwing Twin Kris', style: 'twin_dagger', mode: 'dual', rarity: 'epic', atk: 90, crit: 0.35, lCol: '#38BDF8', rCol: '#1E1B4B', sub: 'Silent bat-forged dual daggers made for rapid strikes.' },
  { id: 'wpn2-ifrit-lava-hammer', name: 'Ifrit Magma Warhammer', style: 'hammer', mode: 'hiragana', rarity: 'epic', atk: 114, crit: 0.26, lCol: '#EA580C', rCol: '#FEF08A', sub: 'Colossal molten demon hammer cracking the battlefield.' },
  { id: 'wpn2-taurus-mjolnir', name: 'Taurus Thunder Mjolnir', style: 'hammer', mode: 'thunder', rarity: 'legendary', atk: 120, crit: 0.28, lCol: '#FACC15', rCol: '#38BDF8', sub: 'Crackling brass-gold lightning warhammer.' },
  { id: 'wpn2-thanatos-dread-scythe', name: 'Thanatos Obsidian Scythe', style: 'scythe', mode: 'thunder', rarity: 'legendary', atk: 122, crit: 0.34, lCol: '#64748B', rCol: '#22D3EE', sub: 'Razor death-scythe paired with the Thanatos Death Coat.' },
  { id: 'wpn2-crimson-moon-glaive', name: 'Blood Moon Naginata', style: 'spear', mode: 'katakana', rarity: 'epic', atk: 102, crit: 0.3, lCol: '#F43F5E', rCol: '#FACC15', sub: 'Sweeping scarlet war-glaive dripping crimson sparks.' },
  { id: 'wpn2-arthur-excalibur', name: 'Pendragon Royal Sword', style: 'sword_1h', mode: 'hiragana', rarity: 'legendary', atk: 110, crit: 0.31, lCol: '#FACC15', rCol: '#60A5FA', sub: 'Golden royal broadsword built for Pendragon King Plate.' },
  { id: 'wpn2-valkyrie-rose-rapier', name: 'Astral Rose Rapier', style: 'katana_iaido', mode: 'hiragana', rarity: 'epic', atk: 96, crit: 0.34, lCol: '#F472B6', rCol: '#FDE047', sub: 'Feather-light rose-gold blade trailing stardust ribbons.' },
  { id: 'wpn2-mach-rider-edge', name: 'Crimson Mach Saber', style: 'katana_iaido', mode: 'katakana', rarity: 'epic', atk: 98, crit: 0.33, lCol: '#EF4444', rCol: '#22D3EE', sub: 'Supersonic red-cyan rider saber with twin spark trails.' },
  { id: 'wpn2-hyper-gold-blade', name: 'Clock-Up Hyper Claymore', style: 'greatsword_2h', mode: 'thunder', rarity: 'legendary', atk: 130, crit: 0.35, lCol: '#FACC15', rCol: '#EF4444', sub: 'Blinding gold hyper-accelerator greatsword.', twoH: true },
  { id: 'wpn2-emerald-wind-bow', name: 'Sanctuary Gale Bow', style: 'bow', mode: 'hiragana', rarity: 'epic', atk: 92, crit: 0.33, lCol: '#10B981', rCol: '#A7F3D0', sub: 'Longbow firing compressed emerald tornado arrows.' },
  { id: 'wpn2-amethyst-oracle-staff', name: 'Amethyst Oracle Rod', style: 'staff', mode: 'katakana', rarity: 'epic', atk: 90, crit: 0.3, lCol: '#C084FC', rCol: '#FDE047', sub: 'Floating crystal staff channeling violet barrier spells.' },
  { id: 'wpn2-raijin-katana', name: 'Raijin Volt Katana', style: 'katana_iaido', mode: 'thunder', rarity: 'epic', atk: 105, crit: 0.34, lCol: '#818CF8', rCol: '#FACC15', sub: 'Thunder-infused samurai blade crackling with violet arcs.' },
  { id: 'wpn2-sakura-petal-blade', name: 'Sakura Blossom Katana', style: 'katana_iaido', mode: 'hiragana', rarity: 'epic', atk: 97, crit: 0.33, lCol: '#F472B6', rCol: '#FFFFFF', sub: 'Sleek pink-steel katana scattering cherry blossoms.' },
  { id: 'wpn2-oni-muramasa', name: 'Oni Ashura Odachi', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 124, crit: 0.34, lCol: '#EF4444', rCol: '#18181B', sub: 'Cursed demon odachi burning with black-red battle aura.', twoH: true },
  { id: 'wpn2-kage-kunai-twins', name: 'Hokage Flash Kunai', style: 'twin_dagger', mode: 'dual', rarity: 'epic', atk: 94, crit: 0.37, lCol: '#FACC15', rCol: '#F97316', sub: 'Three-pronged flying thunder kunai built for instant warp.' },
  { id: 'wpn2-akatsuki-blood-claw', name: 'Scarlet Cloud Claws', style: 'claw', mode: 'dual', rarity: 'epic', atk: 99, crit: 0.35, lCol: '#18181B', rCol: '#EF4444', sub: 'Triple-bladed midnight demon claws drenched in scarlet ink.' },
  { id: 'wpn2-kitsune-shrine-fan', name: 'Kitsune Foxfire Chakram', style: 'chakram', mode: 'hiragana', rarity: 'rare', atk: 88, crit: 0.31, lCol: '#FFFFFF', rCol: '#EF4444', sub: 'Spinning shrine-seal ring trailing golden foxfire sparks.' },
  { id: 'wpn2-aurora-prism-axe', name: 'Aurora Prism Battleaxe', style: 'axe', mode: 'katakana', rarity: 'epic', atk: 103, crit: 0.29, lCol: '#2DD4BF', rCol: '#FDE047', sub: 'Double-headed northern-lights war axe.' },
  { id: 'wpn2-templar-solar-axe', name: 'Crimson Templar Halberd', style: 'axe', mode: 'hiragana', rarity: 'epic', atk: 106, crit: 0.28, lCol: '#DC2626', rCol: '#FACC15', sub: 'Heavy crimson-gold crusader executioner axe.' },
  { id: 'wpn2-titanium-knight-lance', name: 'Titanium Aegis Lance', style: 'spear', mode: 'katakana', rarity: 'rare', atk: 91, crit: 0.27, lCol: '#CBD5E1', rCol: '#38BDF8', sub: 'Silver jousting lance forged for Titanium Aegis Plate.' },
  { id: 'wpn2-spartan-bronze-spear', name: 'Spartan Hoplite Dory', style: 'spear', mode: 'hiragana', rarity: 'rare', atk: 89, crit: 0.28, lCol: '#D97706', rCol: '#EF4444', sub: 'Classic bronze war-spear tipped with crimson feather.' },
  { id: 'wpn2-chrono-clock-staff', name: 'Chrono Astrolabe Staff', style: 'staff', mode: 'thunder', rarity: 'legendary', atk: 112, crit: 0.33, lCol: '#818CF8', rCol: '#FACC15', sub: 'Golden clockwork astral staff bending battle tempo.' },
  { id: 'wpn2-pyro-dragon-cannon', name: 'Ignis Dragon Cannon', style: 'cannon', mode: 'hiragana', rarity: 'epic', atk: 109, crit: 0.29, lCol: '#EA580C', rCol: '#FACC15', sub: 'Dragon-mawed hand cannon firing compressed fireballs.' },
  { id: 'wpn2-saint-miracle-staff', name: 'Astral Saint Crosier', style: 'staff', mode: 'hiragana', rarity: 'rare', atk: 82, crit: 0.26, lCol: '#38BDF8', rCol: '#FFFFFF', sub: 'Blessed sapphire staff radiating serene healing light.' },
  { id: 'wpn2-emerald-wyrm-claw', name: 'Jade Tempest Claws', style: 'claw', mode: 'dual', rarity: 'epic', atk: 97, crit: 0.34, lCol: '#10B981', rCol: '#A7F3D0', sub: 'Wind-dragon gauntlets slicing air pressure blades.' },
  { id: 'wpn2-bahamut-void-cannon', name: 'Void Bahamut Cannon', style: 'cannon', mode: 'thunder', rarity: 'legendary', atk: 124, crit: 0.34, lCol: '#A855F7', rCol: '#F0ABFC', sub: 'Plasma annihilation cannon molded from Bahamut armor.' },
  { id: 'wpn2-eva-progressive-knife', name: 'Unit-01 Neon Dual Blades', style: 'dual', mode: 'dual', rarity: 'epic', atk: 104, crit: 0.35, lCol: '#A855F7', rCol: '#4ADE80', sub: 'High-frequency vibrating neon-green & violet twin knives.' },
  { id: 'wpn2-red-comet-pistols', name: 'Red Comet Twin Blasters', style: 'dual_pistol', mode: 'katakana', rarity: 'epic', atk: 99, crit: 0.34, lCol: '#DC2626', rCol: '#FACC15', sub: 'Rapid-fire crimson beam pistols for supersonic ace pilots.' },
  { id: 'wpn2-horus-falcon-bow', name: 'Solar Horus Falcon Bow', style: 'bow', mode: 'hiragana', rarity: 'epic', atk: 95, crit: 0.32, lCol: '#F59E0B', rCol: '#EF4444', sub: 'Sun-winged desert war bow firing flaming arrows.' },
  { id: 'wpn2-blood-lich-whip', name: 'Crimson Vein Whip', style: 'whip_blade', mode: 'thunder', rarity: 'epic', atk: 101, crit: 0.32, lCol: '#9F1239', rCol: '#FDA4AF', sub: 'Sanguine bone-whip snapping like a crimson viper.' },
  { id: 'wpn2-eden-seraph-bow', name: 'Verdant Eden Harp-Bow', style: 'bow', mode: 'hiragana', rarity: 'epic', atk: 93, crit: 0.31, lCol: '#6EE7B7', rCol: '#FACC15', sub: 'Living emerald seraph bow firing radiant light bolts.' },
  { id: 'wpn2-mithril-broadsword', name: 'Sky-Smith Mithril Edge', style: 'sword_1h', mode: 'hiragana', rarity: 'rare', atk: 84, crit: 0.25, lCol: '#E2E8F0', rCol: '#38BDF8', sub: 'Feather-light shining mithril blade.' },
  { id: 'wpn2-ranger-gale-daggers', name: 'Gale Hunter Twin Knives', style: 'twin_dagger', mode: 'dual', rarity: 'rare', atk: 85, crit: 0.33, lCol: '#22C55E', rCol: '#FEF08A', sub: 'Forest ranger twin hunting daggers.' },
  { id: 'wpn2-decade-barcode-blade', name: 'Dimension Ride Saber', style: 'sword_1h', mode: 'katakana', rarity: 'legendary', atk: 115, crit: 0.34, lCol: '#EC4899', rCol: '#22C55E', sub: 'Dimensional rider card-saber glowing bright magenta.' },
  // 50 MORE CREATIVE WEAPONS (Unique concepts, elements, guns, hammers, whips, eye variants, duals, claws!)
  { id: 'wpn2-leviathan-anchor', name: 'Abyssal Kraken Hammer', style: 'hammer', mode: 'hiragana', rarity: 'epic', atk: 111, crit: 0.26, lCol: '#0369A1', rCol: '#67E8F9', sub: 'Sunken sea-anchor warhammer drenched in tidal foam.' },
  { id: 'wpn2-hellfire-chainsaw', name: 'Inferno Saw Greatsword', style: 'greatsword_2h', mode: 'thunder', rarity: 'legendary', atk: 123, crit: 0.31, lCol: '#EF4444', rCol: '#FACC15', sub: 'Motorized dragon-tooth crimson greatsword.', twoH: true },
  { id: 'wpn2-cyber-rail-sniper', name: 'Valkyrie Rail Pistol', style: 'pistol', mode: 'katakana', rarity: 'epic', atk: 96, crit: 0.36, lCol: '#06B6D4', rCol: '#FFFFFF', sub: 'Precision electromagnetic pistol firing blue laser bolts.' },
  { id: 'wpn2-golden-eye-halberd', name: 'All-Seeing Eye Axe', style: 'eye_axe', mode: 'thunder', rarity: 'legendary', atk: 116, crit: 0.33, lCol: '#F59E0B', rCol: '#FEF08A', sub: 'Golden war-axe embedded with a prophetic blinking watcher eye.', eye: true, eyeCol: '#38BDF8' },
  { id: 'wpn2-shadow-katana-muramasa', name: 'Cursed Moon Muramasa', style: 'katana_iaido', mode: 'thunder', rarity: 'legendary', atk: 114, crit: 0.36, lCol: '#7E22CE', rCol: '#E879F9', sub: 'Violet demon katana trailing crescent moonbeams.' },
  { id: 'wpn2-storm-trident-poseidon', name: 'Poseidon Storm Trident', style: 'trident', mode: 'thunder', rarity: 'legendary', atk: 118, crit: 0.31, lCol: '#2DD4BF', rCol: '#FACC15', sub: 'Ocean god trident calling down lightning typhoons.' },
  { id: 'wpn2-crimson-eye-bow', name: 'Blood Eye Longbow', style: 'eye_bow', mode: 'katakana', rarity: 'epic', atk: 100, crit: 0.37, lCol: '#DC2626', rCol: '#FACC15', sub: 'Cursed hunter bow that locks onto enemy vitals.', eye: true, eyeCol: '#EF4444' },
  { id: 'wpn2-solar-flare-whip', name: 'Solar Whip-Blade', style: 'whip_blade', mode: 'hiragana', rarity: 'epic', atk: 98, crit: 0.32, lCol: '#F97316', rCol: '#FEF08A', sub: 'Blazing sun-flame chain sword snapping at supersonic speed.' },
  { id: 'wpn2-wolverine-adamant-claws', name: 'Adamantite Fury Claws', style: 'claw', mode: 'dual', rarity: 'epic', atk: 102, crit: 0.36, lCol: '#94A3B8', rCol: '#FFFFFF', sub: 'Indestructible silver triple-claws sparkling white-hot.' },
  { id: 'wpn2-void-chakram-eclipse', name: 'Black Hole Chakram', style: 'chakram', mode: 'thunder', rarity: 'legendary', atk: 115, crit: 0.35, lCol: '#6B21A8', rCol: '#F0ABFC', sub: 'Spinning gravitational singularity ring.' },
  { id: 'wpn2-mecha-gatling', name: 'Heavy Dragon Cannon', style: 'cannon', mode: 'katakana', rarity: 'epic', atk: 108, crit: 0.28, lCol: '#475569', rCol: '#FB923C', sub: 'Armor-piercing plasma cannon with incandescent muzzle.' },
  { id: 'wpn2-paladin-silver-mace', name: 'Judgment Day Hammer', style: 'hammer', mode: 'hiragana', rarity: 'epic', atk: 107, crit: 0.27, lCol: '#E2E8F0', rCol: '#FACC15', sub: 'Holy silver warhammer crushing dark barriers.' },
  { id: 'wpn2-celestial-star-wand', name: 'Starlight Galaxy Staff', style: 'staff', mode: 'hiragana', rarity: 'legendary', atk: 109, crit: 0.33, lCol: '#EC4899', rCol: '#38BDF8', sub: 'Celestial staff orbiting a miniature glowing nebula.' },
  { id: 'wpn2-venom-fang-daggers', name: 'Hydra Venom Daggers', style: 'twin_dagger', mode: 'dual', rarity: 'rare', atk: 88, crit: 0.34, lCol: '#10B981', rCol: '#A855F7', sub: 'Twin curved serpent fangs dripping neon venom.' },
  { id: 'wpn2-dante-ebony-ivory', name: 'Ebony & Ivory Twins', style: 'dual_pistol', mode: 'katakana', rarity: 'legendary', atk: 112, crit: 0.36, lCol: '#18181B', rCol: '#F8FAFC', sub: 'Stylish black-and-white twin demon hunter pistols.' },
  { id: 'wpn2-crimson-ganjang-twin', name: 'Blazing Twin Scimitars', style: 'dual', mode: 'dual', rarity: 'epic', atk: 101, crit: 0.32, lCol: '#F97316', rCol: '#DC2626', sub: 'Dual curved desert scimitars burning bright orange.' },
  { id: 'wpn2-ice-dragon-lance', name: 'Glacier Wyrm Lance', style: 'spear', mode: 'katakana', rarity: 'epic', atk: 99, crit: 0.29, lCol: '#38BDF8', rCol: '#FFFFFF', sub: 'Razor crystal ice spear forged from glacier dragon scales.' },
  { id: 'wpn2-demon-king-rebellion', name: 'Rebellion Skull Blade', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 129, crit: 0.35, lCol: '#64748B', rCol: '#EF4444', sub: 'Twin-horned demon hunter greatsword awakening blood-red.', twoH: true },
  { id: 'wpn2-oni-kanabo-club', name: 'Iron Oni Kanabo', style: 'hammer', mode: 'hiragana', rarity: 'rare', atk: 96, crit: 0.24, lCol: '#3F3F46', rCol: '#F97316', sub: 'Heavy studded demon iron war-club.' },
  { id: 'wpn2-phoenix-feather-bow', name: 'Phoenix Rebirth Bow', style: 'bow', mode: 'hiragana', rarity: 'legendary', atk: 110, crit: 0.35, lCol: '#EF4444', rCol: '#FEF08A', sub: 'Flaming immortal phoenix bow shooting sunbeams.' },
  { id: 'wpn2-abyss-eye-sword', name: 'Abyss Watcher Eye Sword', style: 'eye_sword', mode: 'thunder', rarity: 'legendary', atk: 117, crit: 0.35, lCol: '#1E1B4B', rCol: '#38BDF8', sub: 'Midnight blade with a vigilant glowing cyan iris.', eye: true, eyeCol: '#38BDF8' },
  { id: 'wpn2-cyber-laser-whip', name: 'Neon Holo-Whip', style: 'whip_blade', mode: 'katakana', rarity: 'epic', atk: 97, crit: 0.34, lCol: '#06B6D4', rCol: '#EC4899', sub: 'Rippling cyber-plasma energy whip slicing through steel.' },
  { id: 'wpn2-shogun-lightning-spear', name: 'Lightning God Yari', style: 'spear', mode: 'thunder', rarity: 'legendary', atk: 112, crit: 0.32, lCol: '#FACC15', rCol: '#6366F1', sub: 'Imperial storm spear crackling with thunderbolts.' },
  { id: 'wpn2-reaper-soul-pistol', name: 'Soul Caliber Pistol', style: 'pistol', mode: 'thunder', rarity: 'epic', atk: 94, crit: 0.35, lCol: '#7E22CE', rCol: '#67E8F9', sub: 'Arcane revolver firing condensed soul-light rounds.', eye: true, eyeCol: '#67E8F9' },
  { id: 'wpn2-dragon-buster-2h', name: 'Colossus Dragon Buster', style: 'greatsword_2h', mode: 'hiragana', rarity: 'legendary', atk: 134, crit: 0.3, lCol: '#334155', rCol: '#F97316', sub: 'Enormous slab of iron tempered to cleave colossal dragons.', twoH: true },
  { id: 'wpn2-emerald-mantis-scythe', name: 'Mantis Gale Scythe', style: 'scythe', mode: 'hiragana', rarity: 'rare', atk: 90, crit: 0.32, lCol: '#10B981', rCol: '#FEF08A', sub: 'Razor green wind-scythe spinning through enemy ranks.' },
  { id: 'wpn2-gold-sun-chakram', name: 'Celestial Halo Disc', style: 'chakram', mode: 'hiragana', rarity: 'epic', atk: 98, crit: 0.33, lCol: '#FDE047', rCol: '#FFFFFF', sub: 'Orbiting radiant ring of pure solar energy.' },
  { id: 'wpn2-frost-tiger-claws', name: 'White Tiger Cryo Claws', style: 'claw', mode: 'dual', rarity: 'epic', atk: 96, crit: 0.35, lCol: '#E0F2FE', rCol: '#38BDF8', sub: 'Glacial twin gauntlets slashing sub-zero arcs.' },
  { id: 'wpn2-inferno-trident', name: 'Lucifer Hellfire Trident', style: 'trident', mode: 'hiragana', rarity: 'legendary', atk: 116, crit: 0.32, lCol: '#DC2626', rCol: '#FACC15', sub: 'Blazing devil-fork trident born in magma pits.' },
  { id: 'wpn2-starlight-dual-pistols', name: 'Astral Dual Magnums', style: 'dual_pistol', mode: 'katakana', rarity: 'epic', atk: 100, crit: 0.34, lCol: '#818CF8', rCol: '#F472B6', sub: 'Twin stardust pistols unleashing rapid cosmic volleys.' },
  { id: 'wpn2-crimson-samurai-2h', name: 'Shogun Flame Nodachi', style: 'katana_iaido', mode: 'hiragana', rarity: 'epic', atk: 108, crit: 0.33, lCol: '#B91C1C', rCol: '#FDE047', sub: 'Extra-long red samurai nodachi trailing golden embers.' },
  { id: 'wpn2-emerald-eye-sword', name: 'Serpent Gaze Claymore', style: 'eye_sword', mode: 'thunder', rarity: 'epic', atk: 106, crit: 0.32, lCol: '#059669', rCol: '#A7F3D0', sub: 'Living jade blade watching prey with an emerald eye.', eye: true, eyeCol: '#10B981' },
  { id: 'wpn2-thunder-cannon', name: 'Raijin Rail Cannon', style: 'cannon', mode: 'thunder', rarity: 'legendary', atk: 121, crit: 0.32, lCol: '#4F46E5', rCol: '#FACC15', sub: 'Heavy storm cannon blasting golden lightning beams.' },
  { id: 'wpn2-obsidian-battleaxe', name: 'Blacksteel Cleaver Axe', style: 'axe', mode: 'katakana', rarity: 'rare', atk: 93, crit: 0.27, lCol: '#27272A', rCol: '#F43F5E', sub: 'Menacing dark iron war-axe edged in glowing ruby.' },
  { id: 'wpn2-lunar-crescent-staff', name: 'Moonlight Crescent Rod', style: 'staff', mode: 'katakana', rarity: 'epic', atk: 95, crit: 0.3, lCol: '#60A5FA', rCol: '#FEF08A', sub: 'Lunar sorcery staff orbited by twinkling starlight.' },
  { id: 'wpn2-phantom-twin-blades', name: 'Phantom Mirage Twins', style: 'dual', mode: 'dual', rarity: 'epic', atk: 103, crit: 0.35, lCol: '#2DD4BF', rCol: '#A855F7', sub: 'Ghostly teal & violet twin sabers shifting like mirages.' },
  { id: 'wpn2-dark-lord-apocalypse', name: 'Apocalypse Dark Edge', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 136, crit: 0.37, lCol: '#450A0A', rCol: '#F43F5E', sub: 'Colossal Dark Lord blade roaring with crimson eclipse lightning.', twoH: true },
  { id: 'wpn2-jade-dragon-halberd', name: 'Azure Dragon Guan Dao', style: 'spear', mode: 'hiragana', rarity: 'legendary', atk: 114, crit: 0.31, lCol: '#10B981', rCol: '#FACC15', sub: 'Legendary eastern dragon polearm gleaming bright jade.' },
  { id: 'wpn2-magma-eye-axe', name: 'Balrog Eye Battleaxe', style: 'eye_axe', mode: 'thunder', rarity: 'legendary', atk: 119, crit: 0.31, lCol: '#7C2D12', rCol: '#FB923C', sub: 'Molten demon axe pulsing with a fiery amber eye.', eye: true, eyeCol: '#F97316' },
  { id: 'wpn2-galaxy-chakram', name: 'Nebula Orbit Chakram', style: 'chakram', mode: 'thunder', rarity: 'epic', atk: 101, crit: 0.34, lCol: '#38BDF8', rCol: '#EC4899', sub: 'High-speed spinning cosmic disk leaving neon trails.' },
  { id: 'wpn2-shadow-fang-whip', name: 'Shadow Viper Whip', style: 'whip_blade', mode: 'dual', rarity: 'rare', atk: 91, crit: 0.32, lCol: '#3B0764', rCol: '#C084FC', sub: 'Flexible purple shadow-steel lash.' },
  { id: 'wpn2-crimson-valkyrie-lance', name: 'Blood Valkyrie Lance', style: 'spear', mode: 'katakana', rarity: 'epic', atk: 104, crit: 0.3, lCol: '#BE123C', rCol: '#FFFFFF', sub: 'Winged crimson knight lance piercing armor.' },
  { id: 'wpn2-cyber-laser-bow', name: 'Holo-Photon Bow', style: 'bow', mode: 'katakana', rarity: 'epic', atk: 97, crit: 0.34, lCol: '#06B6D4', rCol: '#F472B6', sub: 'Hard-light holographic bow firing pure photon arrows.' },
  { id: 'wpn2-titan-earth-hammer', name: 'Terra Quake Crusher', style: 'hammer', mode: 'hiragana', rarity: 'legendary', atk: 122, crit: 0.27, lCol: '#78350F', rCol: '#F97316', sub: 'Tectonic granite warhammer sending shockwaves underground.' },
  { id: 'wpn2-silver-assassin-kris', name: 'Moonshadow Twin Kris', style: 'twin_dagger', mode: 'dual', rarity: 'epic', atk: 95, crit: 0.38, lCol: '#E2E8F0', rCol: '#818CF8', sub: 'Wavy-bladed assassin daggers built for lethal crits.' },
  { id: 'wpn2-gold-seraph-sword', name: 'Seraphim Light Blade', style: 'sword_1h', mode: 'hiragana', rarity: 'legendary', atk: 113, crit: 0.32, lCol: '#FEF08A', rCol: '#FFFFFF', sub: 'Dazzling heavenly 1H sword forged from condensed dawn.' },
  { id: 'wpn2-void-reaper-claws', name: 'Nightmare Void Claws', style: 'claw', mode: 'thunder', rarity: 'legendary', atk: 111, crit: 0.37, lCol: '#4C1D95', rCol: '#E879F9', sub: 'Rending shadow claws tearing rifts in space.' },
  { id: 'wpn2-cyber-plasma-pistol', name: 'Pulse Blaster Mark-X', style: 'pistol', mode: 'katakana', rarity: 'rare', atk: 87, crit: 0.32, lCol: '#2563EB', rCol: '#67E8F9', sub: 'Rapid-cycling blue plasma sidearm.' },
  { id: 'wpn2-eclipse-eye-scythe', name: 'Chrono Eye Scythe', style: 'scythe', mode: 'thunder', rarity: 'legendary', atk: 120, crit: 0.35, lCol: '#1E1B4B', rCol: '#FACC15', sub: 'Time-reaping scythe embedded with an all-seeing gold eye.', eye: true, eyeCol: '#FACC15' },
  { id: 'wpn2-omega-prismatic-edge', name: 'Omega Prismatic Emperor', style: 'dark_lord_sword', mode: 'thunder', rarity: 'legendary', atk: 142, crit: 0.4, lCol: '#38BDF8', rCol: '#FACC15', sub: 'Pinnacle sword uniting all 10 Dragon Portals into one blade.', twoH: true, eye: true, eyeCol: '#EC4899' },
];

export const EXTRA_WEAPONS_100: RiderWeapon[] = WEAPON_SEEDS.map((w) => ({
  id: w.id,
  name: w.name,
  mode: w.mode,
  weaponStyle: w.style,
  ...(w.twoH ? { isTwoHanded: true } : {}),
  ...(w.eye ? { hasEye: true, eyeColor: w.eyeCol || '#EF4444' } : {}),
  animated: true,
  source: 'starter',
  rarity: w.rarity,
  subtitle: w.sub,
  unlockHint: w.twoH ? '2-Handed (stows shield)' : 'Playable now',
  atkBonus: w.atk,
  critBonus: w.crit,
  bladeLeftColor: w.lCol,
  bladeRightColor: w.rCol,
}));

// 30 NEW ANIMATED SHIELDS (All animated with spinning cores, blinking eyes, flapping wings, rising flames, or pulse runes!)
interface ShieldSeed {
  id: string;
  name: string;
  jp: string;
  rarity: ItemRarity;
  sub: string;
  blk: number;
  hp: number;
  pri: string;
  trim: string;
  emb: string;
  shape: RiderShield['shape'];
}

const SHIELD_SEEDS: ShieldSeed[] = [
  { id: 'shd2-dark-lord-skull', name: 'Dark Lord Dread Ward', jp: '魔王の骸盾', rarity: 'legendary', sub: 'Animated horned skull shield glaring with crimson soulfire.', blk: 0.28, hp: 62, pri: '#18181B', trim: '#DC2626', emb: '#EF4444', shape: 'skull_ward' },
  { id: 'shd2-void-vortex', name: 'Singularity Vortex Aegis', jp: '虚空渦盾', rarity: 'legendary', sub: 'Spinning purple black-hole shield warping incoming hits.', blk: 0.29, hp: 58, pri: '#2E1065', trim: '#A855F7', emb: '#F0ABFC', shape: 'vortex' },
  { id: 'shd2-phoenix-crest', name: 'Immortal Phoenix Crest', jp: '不死鳥の炎盾', rarity: 'legendary', sub: 'Living flame barrier surging with rising golden fire.', blk: 0.27, hp: 60, pri: '#7F1D1D', trim: '#F97316', emb: '#FEF08A', shape: 'phoenix' },
  { id: 'shd2-seraph-aegis', name: 'Celestial Halo Aegis', jp: '熾天使の光盾', rarity: 'legendary', sub: 'Radiant winged-cross shield pulsing with holy dawn.', blk: 0.3, hp: 66, pri: '#F8FAFC', trim: '#FACC15', emb: '#38BDF8', shape: 'aegis' },
  { id: 'shd2-cyber-mech-core', name: 'V-Nova Reactor Matrix', jp: '機甲核盾', rarity: 'epic', sub: 'Scanning hexagonal plasma reactor shield for mech units.', blk: 0.25, hp: 50, pri: '#0F172A', trim: '#22D3EE', emb: '#EC4899', shape: 'mech_core' },
  { id: 'shd2-ignis-dragon', name: 'Ignis Wyrm Scale Wall', jp: '炎竜鱗盾', rarity: 'epic', sub: 'Horned volcanic dragon scale shield crackling with embers.', blk: 0.25, hp: 54, pri: '#991B1B', trim: '#FACC15', emb: '#FB923C', shape: 'dragon' },
  { id: 'shd2-leviathan-scale', name: 'Leviathan Coral Shield', jp: '海竜珊瑚盾', rarity: 'epic', sub: 'Bioluminescent sea-dragon buckler shimmering aquamarine.', blk: 0.24, hp: 52, pri: '#0C4A6E', trim: '#2DD4BF', emb: '#99F6E4', shape: 'dragon' },
  { id: 'shd2-dracula-batwing', name: 'Nosferatu Bat Wing', jp: '吸血鬼翼盾', rarity: 'epic', sub: 'Flapping crimson-black vampire crest shield.', blk: 0.24, hp: 48, pri: '#450A0A', trim: '#F43F5E', emb: '#FFFFFF', shape: 'wing' },
  { id: 'shd2-thanatos-skull', name: 'Thanatos Bone Ward', jp: '死神の骨盾', rarity: 'epic', sub: 'Blinking cyan-eyed obsidian reaper ward.', blk: 0.25, hp: 50, pri: '#09090B', trim: '#94A3B8', emb: '#22D3EE', shape: 'skull_ward' },
  { id: 'shd2-watcher-crimson', name: 'Crimson Eye Sentinel', jp: '紅眼の魔盾', rarity: 'epic', sub: 'Tracking demon eyeball embedded in dark-purple steel.', blk: 0.26, hp: 52, pri: '#3B0764', trim: '#FACC15', emb: '#EF4444', shape: 'eye' },
  { id: 'shd2-pharaoh-sun', name: 'Solar Ra Sun-Disc', jp: '太陽神円盾', rarity: 'epic', sub: 'Orbiting golden sun-glint shield blessed by Ra.', blk: 0.24, hp: 54, pri: '#CA8A04', trim: '#FEF08A', emb: '#38BDF8', shape: 'aegis' },
  { id: 'shd2-glacier-lich', name: 'Permafrost Frost Ward', jp: '氷王の結界盾', rarity: 'epic', sub: 'Shimmering sub-zero ice crystal rune wall.', blk: 0.26, hp: 56, pri: '#0369A1', trim: '#BAE6FD', emb: '#FFFFFF', shape: 'rune' },
  { id: 'shd2-chrono-vortex', name: 'Chrono Clockwork Vortex', jp: '時空螺旋盾', rarity: 'legendary', sub: 'Spinning time-gear barrier bending enemy velocity.', blk: 0.28, hp: 56, pri: '#1E1B4B', trim: '#FACC15', emb: '#818CF8', shape: 'vortex' },
  { id: 'shd2-stealth-holo', name: 'Phantom Holo Projector', jp: 'ホロ投影盾', rarity: 'epic', sub: 'Flickering neon-pink cyber barrier projected from wrist.', blk: 0.24, hp: 46, pri: '#020617', trim: '#EC4899', emb: '#22D3EE', shape: 'holo' },
  { id: 'shd2-taurus-spiked', name: 'Taurus Horned Bulwark', jp: '金牛角盾', rarity: 'epic', sub: 'Pulsing bronze-gold spiked juggernaut shield.', blk: 0.27, hp: 60, pri: '#78350F', trim: '#FACC15', emb: '#EF4444', shape: 'spiked' },
  { id: 'shd2-arthur-tower', name: 'Pendragon Royal Tower', jp: '王家の大盾', rarity: 'legendary', sub: 'Shimmering sapphire-gold fortress tower shield.', blk: 0.28, hp: 64, pri: '#1E3A8A', trim: '#FACC15', emb: '#FFFFFF', shape: 'tower' },
  { id: 'shd2-sakura-wing', name: 'Sakura Blossom Wing', jp: '桜花翼盾', rarity: 'rare', sub: 'Animated pink-gold feathered wing buckler.', blk: 0.21, hp: 44, pri: '#831843', trim: '#F472B6', emb: '#FEF08A', shape: 'wing' },
  { id: 'shd2-raijin-core', name: 'Raijin Thunder Core', jp: '雷神核盾', rarity: 'epic', sub: 'Crackling violet-gold storm reactor shield.', blk: 0.25, hp: 50, pri: '#312E81', trim: '#FACC15', emb: '#FFFFFF', shape: 'mech_core' },
  { id: 'shd2-emerald-kite', name: 'Emerald Zephyr Kite', jp: '翠風カイト盾', rarity: 'rare', sub: 'Gleaming jade kite shield swept by wind glints.', blk: 0.22, hp: 46, pri: '#065F46', trim: '#6EE7B7', emb: '#FEF08A', shape: 'kite' },
  { id: 'shd2-magma-phoenix', name: 'Magma Caldera Crest', jp: '溶岩鳳凰盾', rarity: 'epic', sub: 'Erupting obsidian-orange flame barrier.', blk: 0.25, hp: 54, pri: '#1C1917', trim: '#EA580C', emb: '#FEF08A', shape: 'phoenix' },
  { id: 'shd2-abyss-eye', name: 'Deep Sea Kraken Eye', jp: '深海魔眼盾', rarity: 'epic', sub: 'Bioluminescent teal watcher eye peering from abyssal steel.', blk: 0.24, hp: 50, pri: '#042F2E', trim: '#2DD4BF', emb: '#38BDF8', shape: 'eye' },
  { id: 'shd2-silver-buckler', name: 'Mithril Orbit Buckler', jp: 'ミスリル円盾', rarity: 'rare', sub: 'Quick-parry mithril buckler orbited by silver sparks.', blk: 0.2, hp: 42, pri: '#94A3B8', trim: '#FFFFFF', emb: '#38BDF8', shape: 'buckler' },
  { id: 'shd2-oni-spiked', name: 'Oni Ashura Iron Wall', jp: '鬼修羅棘盾', rarity: 'epic', sub: 'Black-iron demon spike bulwark throbbing red.', blk: 0.26, hp: 58, pri: '#18181B', trim: '#EF4444', emb: '#FACC15', shape: 'spiked' },
  { id: 'shd2-jade-dragon', name: 'Jade Tempest Dragon', jp: '翠龍の盾', rarity: 'epic', sub: 'Wind-dragon crest shield radiating emerald breath sparks.', blk: 0.24, hp: 50, pri: '#047857', trim: '#A7F3D0', emb: '#FEF08A', shape: 'dragon' },
  { id: 'shd2-eva-mech', name: 'Unit-01 AT Field', jp: '紫号機障壁', rarity: 'legendary', sub: 'Octagonal neon-green & violet AT projection shield.', blk: 0.28, hp: 56, pri: '#4C1D95', trim: '#4ADE80', emb: '#FFFFFF', shape: 'holo' },
  { id: 'shd2-blood-rune', name: 'Nosferatu Rune Crest', jp: '紅月紋章盾', rarity: 'epic', sub: 'Pulsing blood-rune barrier sustained by crimson wisps.', blk: 0.24, hp: 48, pri: '#4C0519', trim: '#F43F5E', emb: '#FECDD3', shape: 'rune' },
  { id: 'shd2-spartan-aegis', name: 'Spartan Golden Aegis', jp: 'スパルタ神盾', rarity: 'epic', sub: 'Bronze-gold hoplite aegis flashing battle sunlight.', blk: 0.25, hp: 55, pri: '#B45309', trim: '#FEF08A', emb: '#EF4444', shape: 'aegis' },
  { id: 'shd2-clock-tower', name: 'Hyper Clock-Up Shield', jp: '黄金超加速盾', rarity: 'legendary', sub: 'Dazzling gold hyper-armor shield sweeping blinding light.', blk: 0.29, hp: 62, pri: '#EAB308', trim: '#FFFFFF', emb: '#EF4444', shape: 'tower' },
  { id: 'shd2-bahamut-vortex', name: 'Bahamut Void Barrier', jp: 'バハムート渦盾', rarity: 'legendary', sub: 'Orbiting dragon-void gravitational shield.', blk: 0.29, hp: 60, pri: '#09090B', trim: '#E879F9', emb: '#FFFFFF', shape: 'vortex' },
  { id: 'shd2-omega-prism', name: 'Omega Prismatic Aegis', jp: 'オメガ虹光盾', rarity: 'legendary', sub: 'Ultimate animated rainbow-gold barrier of the Dragon Emperor.', blk: 0.32, hp: 72, pri: '#1E1B4B', trim: '#FACC15', emb: '#38BDF8', shape: 'aegis' },
];

export const EXTRA_SHIELDS_30: RiderShield[] = SHIELD_SEEDS.map((s) => ({
  id: s.id,
  name: s.name,
  jpName: s.jp,
  rarity: s.rarity,
  subtitle: s.sub,
  blockPct: s.blk,
  bonusHp: s.hp,
  primaryColor: s.pri,
  trimColor: s.trim,
  emblemColor: s.emb,
  animated: true,
  shape: s.shape,
}));

// 10 BRAND-NEW 3D PORTAL DRAGON OVERDRIVE SKILLS!
interface PortalDragonSkillSeed {
  id: string;
  kanji: string;
  reading: string;
  meaning: string;
  name: string;
  element: RiderElement;
  power: number;
  hits: number;
  effectLabel: string;
  color: string;
  sec: string;
  accent: string;
  ult: UltimateKind;
}

const PORTAL_DRAGON_SKILL_SEEDS: PortalDragonSkillSeed[] = [
  { id: 'ult-pdragon-solar', kanji: '陽龍門', reading: 'youryuumon', meaning: 'solar dragon portal', name: 'Solar Wyvern Gate (3D)', element: 'fire', power: 5.5, hits: 6, effectLabel: '3D Sky Portal · Dive-Bomb Solar Beam', color: '#EA580C', sec: '#7C2D12', accent: '#FEF08A', ult: 'pdragon_solar_wyvern' },
  { id: 'ult-pdragon-abyss', kanji: '海龍門', reading: 'kairyuumon', meaning: 'abyss dragon portal', name: 'Abyss Leviathan Gate (3D)', element: 'water', power: 5.4, hits: 7, effectLabel: '3D Whirlpool Portal · Hydro Helix Geyser', color: '#0284C7', sec: '#0C4A6E', accent: '#99F6E4', ult: 'pdragon_abyss_leviathan' },
  { id: 'ult-pdragon-storm', kanji: '雷龍門', reading: 'rairyuumon', meaning: 'storm hydra portal', name: 'Volt Hydra Gate (3D)', element: 'lightning', power: 5.6, hits: 9, effectLabel: '3D Hex Gate · 3-Headed Hydra Convergence', color: '#4F46E5', sec: '#1E1B4B', accent: '#FACC15', ult: 'pdragon_storm_sovereign' },
  { id: 'ult-pdragon-emerald', kanji: '風龍門', reading: 'fuuryuumon', meaning: 'zephyr dragon portal', name: 'Emerald Zephyr Gate (3D)', element: 'wind', power: 5.3, hits: 8, effectLabel: '3D Wind Eye · 360° Feathered Wyrm Slash', color: '#10B981', sec: '#064E3B', accent: '#D1FAE5', ult: 'pdragon_emerald_tempest' },
  { id: 'ult-pdragon-titan', kanji: '岩龍門', reading: 'ganryuumon', meaning: 'titan dragon portal', name: 'Terra Behemoth Gate (3D)', element: 'earth', power: 5.7, hits: 5, effectLabel: '3D Magma Rift · Tectonic Monolith Slam', color: '#78716C', sec: '#1C1917', accent: '#FB923C', ult: 'pdragon_titan_behemoth' },
  { id: 'ult-pdragon-glacier', kanji: '氷龍門', reading: 'hyouryuumon', meaning: 'frost seraph portal', name: 'Glacier Seraph Gate (3D)', element: 'water', power: 5.5, hits: 6, effectLabel: '3D Snowflake Mandala · 6-Wing Ice Shatter', color: '#38BDF8', sec: '#0369A1', accent: '#FFFFFF', ult: 'pdragon_glacier_seraph' },
  { id: 'ult-pdragon-void', kanji: '骸龍門', reading: 'gairyuumon', meaning: 'void bone dragon portal', name: 'Void Bone-Dragon Gate (3D)', element: 'none', power: 5.8, hits: 6, effectLabel: '3D Black Hole Gate · Skeletal Soul Implosion', color: '#7E22CE', sec: '#09090B', accent: '#E879F9', ult: 'pdragon_void_specter' },
  { id: 'ult-pdragon-mecha', kanji: '機龍門', reading: 'kiryuumon', meaning: 'mecha dragon portal', name: 'Mecha Bahamut Gate (3D)', element: 'lightning', power: 5.7, hits: 10, effectLabel: '3D Wireframe Matrix · Orbital Railgun', color: '#06B6D4', sec: '#0F172A', accent: '#EC4899', ult: 'pdragon_mecha_nova' },
  { id: 'ult-pdragon-sakura', kanji: '桜龍門', reading: 'ouryuumon', meaning: 'sakura ryujin portal', name: 'Sakura Ryujin Gate (3D)', element: 'wood', power: 5.4, hits: 9, effectLabel: '3D Torii Scroll · Winding Petal Dragon', color: '#F472B6', sec: '#831843', accent: '#FEF08A', ult: 'pdragon_sakura_ryujin' },
  { id: 'ult-pdragon-omega', kanji: '覇龍門', reading: 'haryuumon', meaning: 'omega emperor portal', name: 'Prismatic Omega Gate (3D)', element: 'fire', power: 6.2, hits: 12, effectLabel: '3D Galaxy Astrolabe · 7 Prism Dragon Spears', color: '#F59E0B', sec: '#312E81', accent: '#38BDF8', ult: 'pdragon_chromatic_omega' },
  { id: 'ult-zolda-artillery', kanji: '機鋼砲王', reading: 'kikouhouou', meaning: 'heavy artillery mech king', name: 'Giga Arsenal Mk-Z (3D)', element: 'fire', power: 6.4, hits: 20, effectLabel: '3D Artillery Mech · Missiles, Gatling, Railguns & Omega Buster', color: '#16A34A', sec: '#052E16', accent: '#FACC15', ult: 'zolda_artillery_3d' },
];

export const EXTRA_PORTAL_DRAGON_SKILLS_10: RiderSkill[] = PORTAL_DRAGON_SKILL_SEEDS.map((s) => ({
  id: s.id,
  kanji: s.kanji,
  reading: s.reading,
  meaning: s.meaning,
  name: s.name,
  element: s.element,
  spCost: 0,
  power: s.power,
  hits: s.hits,
  effectLabel: s.effectLabel,
  color: s.color,
  secondaryColor: s.sec,
  accent: s.accent,
  unlockHint: 'Overdrive Gauge 100% · 3D Dragon Portal',
  requiresN5Chapter: false,
  isExclusive: true,
  ultimateKind: s.ult,
}));
