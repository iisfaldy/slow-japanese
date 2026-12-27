import type {
  ArmorStyle,
  ItemRarity,
  RiderElement,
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

const ARMOR_PACK3_SEEDS: ArmorSeed[] = [
  // 1-10: Dark Knight / Shadow Sovereign Variants
  { id: 'arm3-dark-knight-eclipse', name: 'Eclipse Dark Knight', sub: 'Heavy obsidian crusade plate edged with blood-ember runes.', style: 'dark_lord', main: '#18181B', shade: '#09090B', hi: '#71717A', dark: '#020617', stripe: '#EF4444', trim: '#DC2626', visor: '#EF4444', glow: '#FECACA', scarf: '#991B1B', cape: '#450A0A', horn: '#991B1B', aura: '#EF4444', hp: 158, atk: 58 },
  { id: 'arm3-dark-knight-dread', name: 'Dread Sovereign Mail', sub: 'Towering blacksteel helm forged with blazing crimson eye-slits.', style: 'horned_knight', main: '#27272A', shade: '#09090B', hi: '#A1A1AA', dark: '#000000', stripe: '#F97316', trim: '#FACC15', visor: '#F97316', glow: '#FEF08A', scarf: '#7F1D1D', cape: '#18181B', horn: '#F59E0B', hp: 162, atk: 56 },
  { id: 'arm3-dark-knight-abyssal', name: 'Abyssal Dreadblade', sub: 'Spiked midnight armor coursing with violet void lightning.', style: 'dark_lord', main: '#1E1B4B', shade: '#09051A', hi: '#6366F1', dark: '#02010A', stripe: '#A855F7', trim: '#C084FC', visor: '#E879F9', glow: '#FFFFFF', scarf: '#4C1D95', wings: '#31105E', horn: '#C084FC', aura: '#A855F7', hp: 164, atk: 60 },
  { id: 'arm3-dark-knight-ashen', name: 'Ashen Sepulchre Knight', sub: 'Soot-stained iron full-plate humming with ember fissures.', style: 'knight_plate', main: '#3F3F46', shade: '#18181B', hi: '#94A3B8', dark: '#09090B', stripe: '#EA580C', trim: '#FB923C', visor: '#FB923C', glow: '#FEF08A', scarf: '#7C2D12', cape: '#27272A', hp: 156, atk: 55 },
  { id: 'arm3-dark-knight-void-tail', name: 'Void Purple Wyrm Knight', sub: 'Black-and-neon-violet horned dragon plate with glowing spine.', style: 'dragon_knight', main: '#18181B', shade: '#09090B', hi: '#A855F7', dark: '#000000', stripe: '#E879F9', trim: '#C084FC', visor: '#F0ABFC', glow: '#FFFFFF', scarf: '#6B21A8', wings: '#581C87', horn: '#E879F9', aura: '#D946EF', hp: 168, atk: 62 },
  { id: 'arm3-dark-knight-cinder', name: 'Cinder Crown Paladin', sub: 'Charred steel knight wreathed in crimson greatsword flames.', style: 'horned_knight', main: '#1C1917', shade: '#0C0A09', hi: '#DC2626', dark: '#000000', stripe: '#EF4444', trim: '#F97316', visor: '#FACC15', glow: '#FFFFFF', scarf: '#B91C1C', cape: '#7F1D1D', horn: '#EF4444', aura: '#F97316', hp: 160, atk: 61 },
  { id: 'arm3-dark-knight-nightfall', name: 'Nightfall Templar', sub: 'Stealth cobalt-black plate armored with twin crescent shoulders.', style: 'paladin_cobalt', main: '#0F172A', shade: '#020617', hi: '#475569', dark: '#000000', stripe: '#38BDF8', trim: '#94A3B8', visor: '#38BDF8', glow: '#E0F2FE', scarf: '#1E3A8A', cape: '#0F172A', horn: '#38BDF8', hp: 155, atk: 57 },
  { id: 'arm3-dark-knight-obsidian-wing', name: 'Black Winged Inquisitor', sub: 'Broad raven-feathered dark knight forged for aerial raids.', style: 'angel_seraph', main: '#27272A', shade: '#09090B', hi: '#52525B', dark: '#000000', stripe: '#E2E8F0', trim: '#F8FAFC', visor: '#F43F5E', glow: '#FFFFFF', scarf: '#18181B', wings: '#09090B', horn: '#E2E8F0', hp: 162, atk: 59 },
  { id: 'arm3-dark-knight-phantom', name: 'Phantom Mourner Armor', sub: 'Pale spectral blue-black armor radiating chilling dread mist.', style: 'skull_reaper', main: '#1E293B', shade: '#0F172A', hi: '#38BDF8', dark: '#020617', stripe: '#22D3EE', trim: '#BAE6FD', visor: '#67E8F9', glow: '#FFFFFF', scarf: '#0E7490', cape: '#082F49', aura: '#22D3EE', hp: 154, atk: 60 },
  { id: 'arm3-dark-knight-gorgon', name: 'Blight Iron Juggernaut', sub: 'Thick forged gunmetal dragon-scale plate impervious to arrows.', style: 'dark_lord', main: '#27272A', shade: '#18181B', hi: '#4ADE80', dark: '#052E16', stripe: '#22C55E', trim: '#86EFAC', visor: '#4ADE80', glow: '#FFFFFF', scarf: '#15803D', horn: '#22C55E', hp: 170, atk: 54 },

  // 11-20: Light Knight / Holy Crusader Variants
  { id: 'arm3-light-knight-dawn', name: 'Dawnlight Paladin', sub: 'Gleaming ivory-gold holy plate reflecting sacred morning sun.', style: 'paladin_cobalt', main: '#F8FAFC', shade: '#CBD5E1', hi: '#FFFFFF', dark: '#1E293B', stripe: '#FACC15', trim: '#FDE047', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#0284C7', cape: '#1D4ED8', horn: '#FACC15', aura: '#FEF08A', hp: 165, atk: 55 },
  { id: 'arm3-light-knight-seraphim', name: 'Celestial Seraph Knight', sub: 'Six-wing alabaster warplate radiating pure heavenly brilliance.', style: 'angel_seraph', main: '#FFFFFF', shade: '#E2E8F0', hi: '#FEF9C3', dark: '#1E3A8A', stripe: '#38BDF8', trim: '#FACC15', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#FACC15', wings: '#F8FAFC', aura: '#38BDF8', hp: 172, atk: 58 },
  { id: 'arm3-light-knight-ivory', name: 'Ivory Crusade Plate', sub: 'Steel-white full armor accented with royal crimson mantle.', style: 'royal_cape', main: '#E2E8F0', shade: '#94A3B8', hi: '#FFFFFF', dark: '#0F172A', stripe: '#DC2626', trim: '#FACC15', visor: '#FACC15', glow: '#FFFFFF', scarf: '#DC2626', cape: '#991B1B', hp: 160, atk: 53 },
  { id: 'arm3-light-knight-aegis', name: 'Aegis Silver Sentinel', sub: 'Mirror-silver paladin armor adorned with azure shield crest.', style: 'knight_plate', main: '#CBD5E1', shade: '#64748B', hi: '#FFFFFF', dark: '#1E3A8A', stripe: '#2563EB', trim: '#93C5FD', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#1D4ED8', cape: '#1E40AF', hp: 168, atk: 52 },
  { id: 'arm3-light-knight-pearl', name: 'Pearl Sanctum Guard', sub: 'Pearlescent ceremonial knight plate blessed with healing runes.', style: 'cleric_white', main: '#F1F5F9', shade: '#CBD5E1', hi: '#FFFFFF', dark: '#0F766E', stripe: '#14B8A6', trim: '#FACC15', visor: '#2DD4BF', glow: '#FFFFFF', scarf: '#0D9488', cape: '#0F766E', wings: '#E0F2FE', hp: 174, atk: 51 },
  { id: 'arm3-light-knight-valkyrie', name: 'Silver Wing Valkyrie', sub: 'Graceful winged silver battleplate forged in sky citadels.', style: 'angel_seraph', main: '#E2E8F0', shade: '#64748B', hi: '#FFFFFF', dark: '#1E1B4B', stripe: '#FACC15', trim: '#FFFFFF', visor: '#60A5FA', glow: '#FFFFFF', scarf: '#38BDF8', wings: '#BAE6FD', horn: '#FACC15', hp: 162, atk: 57 },
  { id: 'arm3-light-knight-sapphire', name: 'Steel Crusade Blue', sub: 'Classic blue-steel knight with gleaming gold trim & crimson cape.', style: 'royal_cape', main: '#475569', shade: '#1E293B', hi: '#CBD5E1', dark: '#0F172A', stripe: '#FACC15', trim: '#FDE047', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#DC2626', cape: '#B91C1C', hp: 158, atk: 54 },
  { id: 'arm3-light-knight-radiant', name: 'Radiant Banner Bearer', sub: 'Golden-rimmed cream armor carrying the sacred dawn oath.', style: 'paladin_cobalt', main: '#FEF9C3', shade: '#D4D4D8', hi: '#FFFFFF', dark: '#78350F', stripe: '#F59E0B', trim: '#FACC15', visor: '#FACC15', glow: '#FFFFFF', scarf: '#EA580C', cape: '#B45309', hp: 160, atk: 55 },
  { id: 'arm3-light-knight-prism', name: 'Prism Crystal Knight', sub: 'Opalescent crystalline mail shimmering across rainbow rays.', style: 'templar_cyan', main: '#E0F2FE', shade: '#7DD3FC', hi: '#FFFFFF', dark: '#1E3A8A', stripe: '#F472B6', trim: '#FDE047', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#EC4899', wings: '#FBCFE8', aura: '#67E8F9', hp: 166, atk: 58 },
  { id: 'arm3-light-knight-halo', name: 'Haloed Sovereign', sub: 'White-gold mythic armor encircled by a spinning astral halo.', style: 'angel_seraph', main: '#FEFCE8', shade: '#EAB308', hi: '#FFFFFF', dark: '#451A03', stripe: '#FACC15', trim: '#FFFFFF', visor: '#FFFFFF', glow: '#FEF08A', scarf: '#F59E0B', wings: '#FEF08A', aura: '#FDE047', hp: 175, atk: 60 },

  // 21-30: Solar Knight / Flame-Horned Paladin Variants
  { id: 'arm3-solar-knight-sunfire', name: 'Solar Knight Prime', sub: 'Blazing amber-gold armor modeled after the sacred ring sword.', style: 'pharaoh_sun', main: '#F59E0B', shade: '#92400E', hi: '#FEF08A', dark: '#451A03', stripe: '#EF4444', trim: '#FFFFFF', visor: '#FEF08A', glow: '#FFFFFF', scarf: '#DC2626', cape: '#B91C1C', horn: '#FACC15', aura: '#F97316', hp: 166, atk: 62 },
  { id: 'arm3-solar-knight-helios', name: 'Helios Dawnbreaker', sub: 'Radiant sun-bronze full plate glowing like a miniature star.', style: 'horned_knight', main: '#EA580C', shade: '#7C2D12', hi: '#FDE047', dark: '#1C1917', stripe: '#FACC15', trim: '#FEF9C3', visor: '#FFFFFF', glow: '#FEF08A', scarf: '#F97316', wings: '#FACC15', horn: '#FEF08A', aura: '#F59E0B', hp: 168, atk: 61 },
  { id: 'arm3-solar-knight-celtic', name: 'Sacred Ring Crusader', sub: 'Gilded silver-and-orange mail etched with sun-wheel emblems.', style: 'royal_cape', main: '#FACC15', shade: '#A16207', hi: '#FFFFFF', dark: '#451A03', stripe: '#EA580C', trim: '#FEF08A', visor: '#F97316', glow: '#FFFFFF', scarf: '#EA580C', cape: '#9A3412', hp: 162, atk: 58 },
  { id: 'arm3-solar-knight-flamehorn', name: 'Flame-Tip Horned Knight', sub: 'Silver-and-gold bull-horned knight with blazing horn tips.', style: 'horned_knight', main: '#CBD5E1', shade: '#475569', hi: '#FACC15', dark: '#18181B', stripe: '#F97316', trim: '#FACC15', visor: '#EF4444', glow: '#FEF08A', scarf: '#EA580C', horn: '#F97316', aura: '#FB923C', hp: 164, atk: 59 },
  { id: 'arm3-solar-knight-phoenix', name: 'Phoenix Sun-Wing', sub: 'Scarlet-gold phoenix crest armor flaring fiery wing plumes.', style: 'angel_seraph', main: '#DC2626', shade: '#7F1D1D', hi: '#FACC15', dark: '#1C1917', stripe: '#F97316', trim: '#FEF08A', visor: '#FEF08A', glow: '#FFFFFF', scarf: '#F59E0B', wings: '#F97316', aura: '#EF4444', hp: 160, atk: 62 },
  { id: 'arm3-solar-knight-aurora', name: 'Solstice Gold Emperor', sub: 'Imperial sun-forged cuirass crowned with blazing golden antlers.', style: 'dark_lord', main: '#D97706', shade: '#78350F', hi: '#FEF9C3', dark: '#1C1917', stripe: '#FFFFFF', trim: '#FACC15', visor: '#FACC15', glow: '#FFFFFF', scarf: '#F59E0B', cape: '#78350F', horn: '#FEF08A', hp: 170, atk: 59 },
  { id: 'arm3-solar-knight-magma', name: 'Magma Vanguard Plate', sub: 'Molten volcanic knight leaking bright amber furnace light.', style: 'horned_knight', main: '#7C2D12', shade: '#431407', hi: '#FB923C', dark: '#09090B', stripe: '#FACC15', trim: '#FDBA74', visor: '#FACC15', glow: '#FFFFFF', scarf: '#EA580C', horn: '#FACC15', aura: '#F97316', hp: 166, atk: 60 },
  { id: 'arm3-solar-knight-brass', name: 'Gilded Lionheart', sub: 'Warm polished brass plate sporting a regal scarlet plume.', style: 'royal_cape', main: '#EAB308', shade: '#854D0E', hi: '#FEF08A', dark: '#1C1917', stripe: '#DC2626', trim: '#FFFFFF', visor: '#EF4444', glow: '#FEF08A', scarf: '#B91C1C', cape: '#7F1D1D', hp: 160, atk: 55 },
  { id: 'arm3-solar-knight-flare', name: 'Supernova Lancer Mail', sub: 'White-hot solar plate built for blistering spear charges.', style: 'cape_rider', main: '#F97316', shade: '#9A3412', hi: '#FEF08A', dark: '#18181B', stripe: '#FFFFFF', trim: '#FDE047', visor: '#FFFFFF', glow: '#FACC15', scarf: '#FEF08A', cape: '#DC2626', aura: '#FACC15', hp: 158, atk: 63 },
  { id: 'arm3-solar-knight-zenith', name: 'Zenith Crown Paladin', sub: 'Mythic twin-haloed sun champion armored in liquid gold.', style: 'angel_seraph', main: '#FACC15', shade: '#CA8A04', hi: '#FFFFFF', dark: '#422006', stripe: '#F97316', trim: '#FFFFFF', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#DC2626', wings: '#FDE047', horn: '#FFFFFF', aura: '#FACC15', hp: 176, atk: 64 },

  // 31-40: Dragon Knight & Scale Plate Variants
  { id: 'arm3-dragon-golden-titan', name: 'Golden Dragon Knight', sub: 'Towering gilded horned dragon armor with majestic wing crest.', style: 'dragon_knight', main: '#EAB308', shade: '#854D0E', hi: '#FEF08A', dark: '#1C1917', stripe: '#FFFFFF', trim: '#FDE047', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#CA8A04', wings: '#D97706', horn: '#FEF08A', aura: '#FACC15', hp: 175, atk: 63 },
  { id: 'arm3-dragon-crimson-scale', name: 'Crimson Scale Breaker', sub: 'Spiky red-and-emerald dragon mail with fiery chest jewel.', style: 'dragon_knight', main: '#DC2626', shade: '#7F1D1D', hi: '#4ADE80', dark: '#09090B', stripe: '#22C55E', trim: '#FACC15', visor: '#4ADE80', glow: '#FFFFFF', scarf: '#991B1B', wings: '#15803D', horn: '#FACC15', aura: '#EF4444', hp: 170, atk: 62 },
  { id: 'arm3-dragon-azure-zero', name: 'Azure Dragon Sovereign', sub: 'Cobalt sea-dragon battleplate gleaming with icy wing fins.', style: 'dragon_knight', main: '#2563EB', shade: '#1E3A8A', hi: '#60A5FA', dark: '#020617', stripe: '#38BDF8', trim: '#E0F2FE', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#1D4ED8', wings: '#0EA5E9', horn: '#93C5FD', aura: '#38BDF8', hp: 166, atk: 60 },
  { id: 'arm3-dragon-emerald-wyrm', name: 'Emerald Gale Drake Mail', sub: 'Verdant dragon-wing armor built to ride hurricane winds.', style: 'dragon_knight', main: '#059669', shade: '#064E3B', hi: '#6EE7B7', dark: '#022C22', stripe: '#FACC15', trim: '#A7F3D0', visor: '#FEF08A', glow: '#FFFFFF', scarf: '#10B981', wings: '#047857', horn: '#FDE047', aura: '#34D399', hp: 164, atk: 59 },
  { id: 'arm3-dragon-frost-wyvern', name: 'Glacier Wyvern Plate', sub: 'Crystalline frost-dragon mail exhaling sub-zero mist.', style: 'frost_lich', main: '#E0F2FE', shade: '#0284C7', hi: '#FFFFFF', dark: '#082F49', stripe: '#38BDF8', trim: '#BAE6FD', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#0369A1', wings: '#7DD3FC', horn: '#FFFFFF', aura: '#67E8F9', hp: 168, atk: 58 },
  { id: 'arm3-dragon-ivory-divine', name: 'White Dragon Emperor', sub: 'Gleaming alabaster-blue armored wings modeled after Divine Dividing.', style: 'dragon_knight', main: '#F8FAFC', shade: '#94A3B8', hi: '#38BDF8', dark: '#0F172A', stripe: '#2563EB', trim: '#38BDF8', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#0284C7', wings: '#38BDF8', horn: '#FFFFFF', aura: '#60A5FA', hp: 174, atk: 62 },
  { id: 'arm3-dragon-ruby-boost', name: 'Red Dragon Emperor', sub: 'Scarlet-gold boosted dragon armor with glowing emerald cores.', style: 'dragon_knight', main: '#B91C1C', shade: '#450A0A', hi: '#FACC15', dark: '#18181B', stripe: '#22C55E', trim: '#FACC15', visor: '#4ADE80', glow: '#FFFFFF', scarf: '#DC2626', wings: '#991B1B', horn: '#FACC15', aura: '#EF4444', hp: 174, atk: 64 },
  { id: 'arm3-dragon-storm-drake', name: 'Tempest Volt Wyvern', sub: 'Lightning-charged indigo dragon mail sparking golden arcs.', style: 'dragon_knight', main: '#4338CA', shade: '#1E1B4B', hi: '#FACC15', dark: '#09090B', stripe: '#FACC15', trim: '#818CF8', visor: '#FDE047', glow: '#FFFFFF', scarf: '#312E81', wings: '#3730A3', horn: '#FACC15', aura: '#818CF8', hp: 165, atk: 61 },
  { id: 'arm3-dragon-obsidian-king', name: 'Obsidian Bahamut', sub: 'Jet-black horned dragon king plate edged in molten rose gold.', style: 'dragon_knight', main: '#18181B', shade: '#09090B', hi: '#F43F5E', dark: '#000000', stripe: '#FB7185', trim: '#FACC15', visor: '#F43F5E', glow: '#FFFFFF', scarf: '#881337', wings: '#4C0519', horn: '#FACC15', aura: '#F43F5E', hp: 178, atk: 65 },
  { id: 'arm3-dragon-sakura-ryu', name: 'Sakura Spirit Wyrm', sub: 'Blossom-pink lacquered eastern dragon armor with jade trim.', style: 'dragon_knight', main: '#EC4899', shade: '#9D174D', hi: '#FBCFE8', dark: '#1F0817', stripe: '#FDE047', trim: '#FFFFFF', visor: '#FFFFFF', glow: '#FBCFE8', scarf: '#DB2777', wings: '#F472B6', horn: '#FDE047', hp: 162, atk: 58 },

  // 41-50: Elemental / Winged / Mythic Knight Variants
  { id: 'arm3-storm-knight-thor', name: 'Thunderbolt Valkyrie', sub: 'Crackling sapphire-gold storm plate forged in sky tempests.', style: 'paladin_cobalt', main: '#1D4ED8', shade: '#1E3A8A', hi: '#FACC15', dark: '#09090B', stripe: '#FDE047', trim: '#FFFFFF', visor: '#FDE047', glow: '#FFFFFF', scarf: '#2563EB', wings: '#60A5FA', horn: '#FACC15', aura: '#38BDF8', hp: 164, atk: 60 },
  { id: 'arm3-verdant-forest-knight', name: 'Sylvan Emerald Knight', sub: 'Leaf-engraved emerald paladin mail with golden antler helm.', style: 'royal_cape', main: '#16A34A', shade: '#14532D', hi: '#86EFAC', dark: '#052E16', stripe: '#FACC15', trim: '#D9F99D', visor: '#FEF08A', glow: '#FFFFFF', scarf: '#15803D', cape: '#14532D', horn: '#FACC15', hp: 160, atk: 55 },
  { id: 'arm3-crimson-rose-knight', name: 'Scarlet Rose Lancer', sub: 'Ornate burgundy-and-silver knight built for graceful duels.', style: 'royal_cape', main: '#9F1239', shade: '#4C0519', hi: '#FDA4AF', dark: '#09090B', stripe: '#FFFFFF', trim: '#FDE047', visor: '#FFE4E6', glow: '#FFFFFF', scarf: '#E11D48', cape: '#881337', hp: 156, atk: 57 },
  { id: 'arm3-astral-galaxy-knight', name: 'Nebula Astral Knight', sub: 'Deep starfield armor shimmering with cyan & magenta nebulae.', style: 'angel_seraph', main: '#312E81', shade: '#09051A', hi: '#E879F9', dark: '#02010A', stripe: '#22D3EE', trim: '#F5D0FE', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#7E22CE', wings: '#4F46E5', horn: '#22D3EE', aura: '#A855F7', hp: 170, atk: 62 },
  { id: 'arm3-ocean-tide-knight', name: 'Abyssal Tide Guard', sub: 'Barnacle-free atlantean teal plate paired with gold trident trim.', style: 'knight_plate', main: '#0891B2', shade: '#155E75', hi: '#67E8F9', dark: '#042F2E', stripe: '#FACC15', trim: '#A5F3FC', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#0E7490', cape: '#0C4A6E', hp: 162, atk: 56 },
  { id: 'arm3-sand-pharaoh-knight', name: 'Dune Sovereign Plate', sub: 'Burnished desert gold & lapis armor hardened against sandstorms.', style: 'pharaoh_sun', main: '#B45309', shade: '#78350F', hi: '#FDE68A', dark: '#1E1B4B', stripe: '#2563EB', trim: '#FEF08A', visor: '#38BDF8', glow: '#FFFFFF', scarf: '#1D4ED8', cape: '#1E3A8A', hp: 164, atk: 56 },
  { id: 'arm3-blood-vampire-lord', name: 'Crimson Count Knight', sub: 'Gothic high-collared scarlet knight sporting leathery bat wings.', style: 'bat_wing', main: '#7F1D1D', shade: '#18181B', hi: '#F43F5E', dark: '#000000', stripe: '#FACC15', trim: '#FECDD3', visor: '#F43F5E', glow: '#FFFFFF', scarf: '#991B1B', wings: '#450A0A', horn: '#EF4444', hp: 160, atk: 61 },
  { id: 'arm3-chrono-gear-knight', name: 'Chronos Clockwork Plate', sub: 'Brass-and-cobalt armored knight regulated by glowing time gears.', style: 'cyber_mech', main: '#1E3A8A', shade: '#0F172A', hi: '#FACC15', dark: '#020617', stripe: '#F59E0B', trim: '#FEF08A', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#D97706', cape: '#172554', hp: 166, atk: 59 },
  { id: 'arm3-mecha-aegis-prime', name: 'Aegis Cyber Paladin', sub: 'Sleek white-cyan futuristic mecha armor with plasma thruster cape.', style: 'cyber_mech', main: '#F1F5F9', shade: '#64748B', hi: '#FFFFFF', dark: '#0F172A', stripe: '#06B6D4', trim: '#22D3EE', visor: '#22D3EE', glow: '#FFFFFF', scarf: '#0284C7', wings: '#38BDF8', aura: '#06B6D4', hp: 168, atk: 61 },
  { id: 'arm3-rainbow-mythic-knight', name: 'Sovereign Prism Lord', sub: 'Ultimate mythic winged champion clad in diamond-gold regalia.', style: 'angel_seraph', main: '#FFFFFF', shade: '#A855F7', hi: '#FEF08A', dark: '#1E1B4B', stripe: '#22D3EE', trim: '#FACC15', visor: '#F472B6', glow: '#FFFFFF', scarf: '#EC4899', wings: '#38BDF8', horn: '#FACC15', aura: '#FDE047', hp: 185, atk: 68 },
];

export const EXTRA_ARMORS_PACK3: RiderSkin[] = ARMOR_PACK3_SEEDS.map((a) => ({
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
    scarfShade: a.dark,
    beltBand: a.trim,
    aura: a.aura,
  },
}));

interface WeaponSeed {
  id: string;
  name: string;
  style: WeaponStyle;
  sub: string;
  left: string;
  right: string;
  atk: number;
  crit: number;
  rarity: ItemRarity;
  twoHand?: boolean;
  eye?: boolean;
  eyeCol?: string;
}

const WEAPON_PACK3_SEEDS: WeaponSeed[] = [
  // 1-8: Elemental & Lightning Spears (Vortex Vanquisher & blue/yellow crystal spear!)
  { id: 'wp3-spear-volt-core', name: 'Arc Core Lightning Spear', style: 'spear', sub: 'Blue-steel spear crackling around a glowing yellow crystal core.', left: '#0284C7', right: '#FEF08A', atk: 122, crit: 0.30, rarity: 'legendary' },
  { id: 'wp3-spear-vortex-gold', name: 'Vortex Sovereign Lance', style: 'spear', sub: 'Black-and-gold geo polearm pulsing with imperial amber shields.', left: '#18181B', right: '#FACC15', atk: 128, crit: 0.31, rarity: 'legendary' },
  { id: 'wp3-spear-crimson-fang', name: 'Crimson Wyrm Spear', style: 'spear', sub: 'Razor scarlet fantasy lance dripping magma-ember trails.', left: '#DC2626', right: '#FACC15', atk: 118, crit: 0.28, rarity: 'epic' },
  { id: 'wp3-spear-abyss-blue', name: 'Abyssal Tide Pike', style: 'spear', sub: 'Dark sapphire steel spear surging with crashing ocean foam.', left: '#1D4ED8', right: '#38BDF8', atk: 116, crit: 0.27, rarity: 'epic' },
  { id: 'wp3-spear-sun-halo', name: 'Solaris Halberd Lance', style: 'spear', sub: 'Ornate sun-forged golden spear shining with noon radiance.', left: '#F59E0B', right: '#FFFFFF', atk: 120, crit: 0.29, rarity: 'legendary' },
  { id: 'wp3-spear-emerald-gale', name: 'Tempest Jade Lance', style: 'spear', sub: 'Feather-light emerald lance spiraling green wind ribbons.', left: '#10B981', right: '#A7F3D0', atk: 114, crit: 0.30, rarity: 'epic' },
  { id: 'wp3-spear-void-eye', name: 'Beholder Void Spear', style: 'spear', sub: 'Animated obsidian pike sporting a tracking purple abyss eye.', left: '#2E1065', right: '#E879F9', atk: 124, crit: 0.32, rarity: 'legendary', eye: true, eyeCol: '#E879F9' },
  { id: 'wp3-spear-frost-spire', name: 'Permafrost Icicle Lance', style: 'spear', sub: 'Pure carved glacier spire freezing targets on every thrust.', left: '#38BDF8', right: '#FFFFFF', atk: 117, crit: 0.28, rarity: 'epic' },

  // 9-14: Animated Elemental Tridents
  { id: 'wp3-trident-poseidon', name: 'Poseidon Storm Trident', style: 'trident', sub: 'Gleaming gold-and-azure trident calling oceanic thunderbolts.', left: '#0284C7', right: '#FACC15', atk: 126, crit: 0.30, rarity: 'legendary' },
  { id: 'wp3-trident-hellfire', name: 'Hellfire Devil Trident', style: 'trident', sub: 'Three-pronged infernal crimson trident burning nonstop.', left: '#B91C1C', right: '#F97316', atk: 124, crit: 0.29, rarity: 'legendary' },
  { id: 'wp3-trident-solar', name: 'Gold Sun-Wheel Trident', style: 'trident', sub: 'Ceremonial triple-blade solar staff radiating pure gold light.', left: '#EAB308', right: '#FFFFFF', atk: 125, crit: 0.31, rarity: 'legendary' },
  { id: 'wp3-trident-void', name: 'Abyssal Eclipse Trident', style: 'trident', sub: 'Midnight purple three-tined lance bending starlight arcs.', left: '#6B21A8', right: '#22D3EE', atk: 123, crit: 0.30, rarity: 'epic' },
  { id: 'wp3-trident-jade', name: 'Emerald Dragon Trident', style: 'trident', sub: 'Jade-bladed sea dragon trident crackling mint lightning.', left: '#059669', right: '#FDE047', atk: 119, crit: 0.28, rarity: 'epic' },
  { id: 'wp3-trident-ice', name: 'Cryo Queen Trident', style: 'trident', sub: 'Sharp ice-crystal three-prong spear gleaming with frost sparks.', left: '#7DD3FC', right: '#FFFFFF', atk: 121, crit: 0.29, rarity: 'epic' },

  // 15-20: Animated Spiked Maces (medieval iron mace reference!)
  { id: 'wp3-mace-iron-spiked', name: 'Crusader Spiked Mace', style: 'mace', sub: 'Heavy medieval flanged iron mace with gleaming steel spikes.', left: '#64748B', right: '#FFFFFF', atk: 118, crit: 0.25, rarity: 'epic' },
  { id: 'wp3-mace-solar-morningstar', name: 'Solar Morningstar', style: 'mace', sub: 'Blazing amber spiked head swinging arcs of radiant fire.', left: '#F59E0B', right: '#FEF08A', atk: 122, crit: 0.27, rarity: 'legendary' },
  { id: 'wp3-mace-dread-black', name: 'Dread Iron Flail-Mace', style: 'mace', sub: 'Obsidian war-mace crowned with glowing crimson spikes.', left: '#18181B', right: '#EF4444', atk: 124, crit: 0.26, rarity: 'legendary', eye: true, eyeCol: '#EF4444' },
  { id: 'wp3-mace-thunder-orb', name: 'Raijin Volt Mace', style: 'mace', sub: 'Magnetized steel mace discharging electric arcs between spikes.', left: '#2563EB', right: '#FACC15', atk: 121, crit: 0.28, rarity: 'epic' },
  { id: 'wp3-mace-frost-star', name: 'Glacier Star Mace', style: 'mace', sub: 'Rime-encrusted crystal morningstar shattering armor plates.', left: '#0EA5E9', right: '#E0F2FE', atk: 119, crit: 0.26, rarity: 'epic' },
  { id: 'wp3-mace-void-crush', name: 'Void Singularity Mace', style: 'mace', sub: 'Gravity-warping purple spiked sphere crushing all foes.', left: '#581C87', right: '#E879F9', atk: 126, crit: 0.28, rarity: 'legendary' },

  // 21-28: Dragon Gauntlets (Boosted Gear, Divine Dividing, Void Eye Claw!)
  { id: 'wp3-gauntlet-boosted-red', name: 'Boosted Dragon Gauntlet', style: 'gauntlet', sub: 'Crimson-gold armored gauntlet sporting a pulsing emerald gem.', left: '#DC2626', right: '#4ADE80', atk: 132, crit: 0.34, rarity: 'legendary' },
  { id: 'wp3-gauntlet-divine-white', name: 'Divine Dividing Gauntlet', style: 'gauntlet', sub: 'Alabaster-gold dragon claw blazing with electric azure jewels.', left: '#F8FAFC', right: '#38BDF8', atk: 132, crit: 0.34, rarity: 'legendary' },
  { id: 'wp3-gauntlet-void-eye', name: 'Abyssal Eye Gauntlet', style: 'gauntlet', sub: 'Black-obsidian clawed gauntlet housing a glaring violet eye.', left: '#18181B', right: '#C084FC', atk: 130, crit: 0.35, rarity: 'legendary', eye: true, eyeCol: '#A855F7' },
  { id: 'wp3-gauntlet-solar-gold', name: 'Solar Emperor Gauntlet', style: 'gauntlet', sub: 'Blazing amber fist-blade forged for meteor-strength uppercuts.', left: '#EAB308', right: '#FEF08A', atk: 128, crit: 0.32, rarity: 'legendary' },
  { id: 'wp3-gauntlet-emerald-claw', name: 'Emerald Gale Gauntlet', style: 'gauntlet', sub: 'Jade-scaled wyvern gauntlet launching emerald sonic punches.', left: '#10B981', right: '#FEF08A', atk: 124, crit: 0.31, rarity: 'epic' },
  { id: 'wp3-gauntlet-frost-fang', name: 'Frostbite Dragon Fist', style: 'gauntlet', sub: 'Crystalline sub-zero gauntlet shattering shields on contact.', left: '#0284C7', right: '#E0F2FE', atk: 125, crit: 0.31, rarity: 'epic' },
  { id: 'wp3-gauntlet-magma-knuckle', name: 'Volcanic Titan Fist', style: 'gauntlet', sub: 'Cracked basalt fist pouring bright molten lava with every swing.', left: '#9A3412', right: '#FACC15', atk: 127, crit: 0.30, rarity: 'epic' },
  { id: 'wp3-gauntlet-cyber-plasma', name: 'V-Nova Plasma Fist', style: 'gauntlet', sub: 'Neon-cyan cyber dragon gauntlet overcharged with plasma coils.', left: '#0F172A', right: '#22D3EE', atk: 126, crit: 0.33, rarity: 'epic' },

  // 29-38: Pixel Magic Staves (Crystal, Crescent Moon, Purple Orb, Flame, Dark Void, Ice!)
  { id: 'wp3-staff-crescent-moon', name: 'Lunar Crescent Staff', style: 'staff', sub: 'Silver archmage staff cradling a glowing golden crescent moon.', left: '#38BDF8', right: '#FACC15', atk: 122, crit: 0.31, rarity: 'legendary' },
  { id: 'wp3-staff-purple-orb', name: 'Astral Void Orb Staff', style: 'staff', sub: 'Ebony staff suspending a swirling violet galaxy crystal orb.', left: '#A855F7', right: '#F0ABFC', atk: 124, crit: 0.32, rarity: 'legendary' },
  { id: 'wp3-staff-crimson-flame', name: 'Pyromancer Flame Staff', style: 'staff', sub: 'Obsidian spire igniting a living phoenix fireball above its crown.', left: '#EF4444', right: '#FEF08A', atk: 123, crit: 0.30, rarity: 'epic' },
  { id: 'wp3-staff-ice-crystal', name: 'Glacier Prism Staff', style: 'staff', sub: 'Frost-silver staff floating a spinning diamond ice crystal.', left: '#67E8F9', right: '#FFFFFF', atk: 120, crit: 0.30, rarity: 'epic' },
  { id: 'wp3-staff-solar-ring', name: 'Sunburst Relic Staff', style: 'staff', sub: 'Sacred golden staff crowned by an orbiting solar halo.', left: '#FACC15', right: '#FFFFFF', atk: 126, crit: 0.32, rarity: 'legendary' },
  { id: 'wp3-staff-emerald-druid', name: 'Worldtree Emerald Staff', style: 'staff', sub: 'Living ancient wood staff blooming glowing green mana orbs.', left: '#10B981', right: '#D9F99D', atk: 118, crit: 0.29, rarity: 'epic' },
  { id: 'wp3-staff-dark-eye', name: 'Necro Grimoire Staff', style: 'staff', sub: 'Cursed dark-violet staff topped with a blinking scarlet eye.', left: '#18181B', right: '#F43F5E', atk: 125, crit: 0.33, rarity: 'legendary', eye: true, eyeCol: '#F43F5E' },
  { id: 'wp3-staff-storm-coil', name: 'Tempest Coil Staff', style: 'staff', sub: 'Copper-blue conductor staff whipping high-voltage lightning arcs.', left: '#2563EB', right: '#FDE047', atk: 122, crit: 0.31, rarity: 'epic' },
  { id: 'wp3-staff-sakura-fan', name: 'Sakura Shrine Staff', style: 'staff', sub: 'Blossom-pink priestess wand showering drifting cherry petals.', left: '#EC4899', right: '#FBCFE8', atk: 119, crit: 0.30, rarity: 'epic' },
  { id: 'wp3-staff-omega-prism', name: 'Chromatic Sovereign Staff', style: 'staff', sub: 'Diamond-framed mythic staff pulsing through rainbow starlight.', left: '#22D3EE', right: '#F472B6', atk: 130, crit: 0.35, rarity: 'legendary' },

  // 39-46: Flaming Greatswords, Solar Ring Sword & Dark Lord Blades
  { id: 'wp3-gs-solar-ring', name: 'Sacred Ring Solar Sword', style: 'greatsword_2h', sub: 'Blazing golden-orange sword inspired by the Celtic sun emblem.', left: '#F59E0B', right: '#FEF08A', atk: 136, crit: 0.35, rarity: 'legendary', twoHand: true },
  { id: 'wp3-gs-hellfire-crimson', name: 'Cinder Knight Greatsword', style: 'greatsword_2h', sub: 'Colossal crimson blade engulfed in roaring scarlet fire.', left: '#DC2626', right: '#FACC15', atk: 134, crit: 0.33, rarity: 'legendary', twoHand: true },
  { id: 'wp3-gs-dragon-golden', name: 'Gilded Dragon Buster', style: 'greatsword_2h', sub: 'Royal horned dragon greatsword cleaving shields effortlessly.', left: '#EAB308', right: '#FFFFFF', atk: 133, crit: 0.32, rarity: 'legendary', twoHand: true },
  { id: 'wp3-sword-eclipse-dark', name: 'Eclipse Darkblade', style: 'dark_lord_sword', sub: 'Midnight-black knight sword veined with glowing violet runes.', left: '#312E81', right: '#E879F9', atk: 124, crit: 0.31, rarity: 'legendary', eye: true, eyeCol: '#E879F9' },
  { id: 'wp3-sword-dawn-paladin', name: 'Dawnlight Broadsword', style: 'sword_1h', sub: 'Pure alabaster-and-gold holy sword beaming skyward streaks.', left: '#F8FAFC', right: '#FACC15', atk: 122, crit: 0.30, rarity: 'epic' },
  { id: 'wp3-sword-azure-frost', name: 'Rimefrost Saber', style: 'sword_1h', sub: 'Gleaming ice-blue knight blade trailing sharp snow crystals.', left: '#38BDF8', right: '#FFFFFF', atk: 120, crit: 0.31, rarity: 'epic' },
  { id: 'wp3-sword-emerald-wyrm', name: 'Emerald Dragon Katana', style: 'katana_iaido', sub: 'Swift jade katana slicing sonic green wind crescents.', left: '#10B981', right: '#FEF08A', atk: 121, crit: 0.33, rarity: 'epic' },
  { id: 'wp3-sword-blood-count', name: 'Crimson Count Claymore', style: 'sword_1h', sub: 'Gothic red-silver vampiric blade pulsing with ruby sparks.', left: '#9F1239', right: '#FDA4AF', atk: 125, crit: 0.31, rarity: 'epic' },

  // 47-50: Animated Guns, Dual Pistols & Dragon Cannon
  { id: 'wp3-dual-pistol-angel-devil', name: 'Ebony & Ivory Celestia', style: 'dual_pistol', sub: 'Twin white-and-obsidian rapid pistols flashing cyan & rose fire.', left: '#F8FAFC', right: '#F43F5E', atk: 124, crit: 0.34, rarity: 'legendary' },
  { id: 'wp3-dual-pistol-solar', name: 'Twin Solar Revolvers', style: 'dual_pistol', sub: 'Golden dual guns launching blazing plasma sunbolts every beat.', left: '#FACC15', right: '#F97316', atk: 122, crit: 0.32, rarity: 'epic' },
  { id: 'wp3-pistol-void-eye', name: 'Beholder Rail Pistol', style: 'pistol', sub: 'Animated dark-purple railgun housing an aim-tracking eye lens.', left: '#2E1065', right: '#22D3EE', atk: 120, crit: 0.33, rarity: 'epic', eye: true, eyeCol: '#22D3EE' },
  { id: 'wp3-cannon-bahamut', name: 'Bahamut Beam Cannon', style: 'cannon', sub: 'Colossal dragon-jaw arm cannon firing condensed prism beams.', left: '#1D4ED8', right: '#FEF08A', atk: 135, crit: 0.33, rarity: 'legendary' },
];

export const EXTRA_WEAPONS_PACK3: RiderWeapon[] = WEAPON_PACK3_SEEDS.map((w) => ({
  id: w.id,
  name: w.name,
  mode: w.style === 'gauntlet' ? 'fist' : w.style === 'dual_pistol' ? 'dual' : 'thunder',
  weaponStyle: w.style,
  isTwoHanded: w.twoHand,
  hasEye: w.eye,
  eyeColor: w.eyeCol,
  animated: true,
  source: 'starter',
  rarity: w.rarity,
  subtitle: w.sub,
  unlockHint: w.twoHand ? '2-Handed (stows shield)' : 'Animated · Playable now',
  atkBonus: w.atk,
  critBonus: w.crit,
  bladeLeftColor: w.left,
  bladeRightColor: w.right,
}));

export const EXTRA_OVERRIDES_3: RiderSkill[] = [
  {
    id: 'ult-solar-ring-slash',
    kanji: '日輪焔斬',
    reading: 'nichirin enzan',
    meaning: 'giant sacred ring flaming sword cleaves and chars the enemy',
    name: 'Solar Ring Execution',
    element: 'fire',
    spCost: 28,
    power: 3.1,
    hits: 6,
    effectLabel: 'Cleave & Char ALL',
    color: '#D97706',
    secondaryColor: '#EF4444',
    accent: '#FEF08A',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'solar_ring_slash' as UltimateKind,
  },
  {
    id: 'ult-azure-icicle-13',
    kanji: '二十六氷龍',
    reading: 'nijuuroku hyouryuu',
    meaning: '26 icicles shatter on hit then a flying frost dragon shatters the frozen foes',
    name: '26 Azure Icicle Dragon',
    element: 'water',
    spCost: 28,
    power: 3.18,
    hits: 26,
    effectLabel: '26 Icicles + Dragon',
    color: '#0284C7',
    secondaryColor: '#38BDF8',
    accent: '#E0F2FE',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'azure_icicle_13' as UltimateKind,
  },
  {
    id: 'ult-phantom-trio-blink',
    kanji: '幻影三閃・黒焔',
    reading: 'genei sansen kokuen',
    meaning: 'teleport behind 3 foes severing them cleanly before a shadow-fire explosion',
    name: 'Phantom Trio Sever',
    element: 'wind' as RiderElement,
    spCost: 28,
    power: 3.22,
    hits: 6,
    effectLabel: 'Sever & Shadow-Fire',
    color: '#312E81',
    secondaryColor: '#E879F9',
    accent: '#FFFFFF',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'phantom_trio_blink' as UltimateKind,
  },
  {
    id: 'ult-obsidian-bull-dragon',
    kanji: '黒曜牛龍',
    reading: 'kokuyou gyuuryuu',
    meaning: 'summon a black purple-bellied bull-horned dragon to launch foes into space and blast purple-black flames',
    name: 'Obsidian Bull Dragon',
    element: 'fire',
    spCost: 30,
    power: 3.45,
    hits: 12,
    effectLabel: 'Orbit Launch + Beam',
    color: '#09070D',
    secondaryColor: '#9333EA',
    accent: '#E879F9',
    unlockHint: 'Belt 100%',
    requiresN5Chapter: false,
    isExclusive: true,
    ultimateKind: 'obsidian_bull_dragon' as UltimateKind,
  },
];
