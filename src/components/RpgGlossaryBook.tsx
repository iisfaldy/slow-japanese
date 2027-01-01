import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronsDown,
  ChevronsUp,
  Heart,
  Lock,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  BOSS_STAGES,
  RIDER_AURAS,
  RIDER_PETS,
  RIDER_SHIELDS,
  RIDER_SKILLS,
  RIDER_SKINS,
  RIDER_WEAPONS,
  type AuraId,
  type RiderAura,
  type RiderPet,
  type RiderShield,
  type RiderSkill,
  type RiderSkin,
  type RiderWeapon,
  type RpgSaveData,
} from '../data/riderRpgData';
import {
  RPG_H,
  RPG_W,
  drawArmorIcon,
  drawPetSprite,
  drawRiderSprite,
  drawShieldIcon,
  drawSkillPixelIcon,
  drawStageBackground,
  drawWeaponIcon,
} from '../utils/riderSprites';
import { drawWayangFlashRider } from '../utils/wayangFlashRig';

type BookTab = 'armors' | 'swords' | 'shields' | 'skills' | 'pets' | 'auras';

const MiniCanvas: React.FC<{
  size?: number;
  draw: (ctx: CanvasRenderingContext2D, size: number) => void;
  className?: string;
}> = ({ size = 48, draw, className = '' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    draw(ctx, size);
  }, [draw, size]);
  return (
    <canvas
      ref={ref}
      className={className}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
    />
  );
};

interface RpgGlossaryBookProps {
  save: RpgSaveData;
  activeSkin: RiderSkin;
  activeWeapon: RiderWeapon;
  activeShield: RiderShield;
  activePet: RiderPet;
  equippedAura: RiderAura;
  computedAtk: number;
  computedMaxHp: number;
  onEquipSkin: (id: string) => void;
  onEquipWeapon: (id: string) => void;
  onEquipShield: (id: string) => void;
  onEquipPet: (id: string) => void;
  onEquipAura: (id: AuraId) => void;
  onSetEyeMode: (mode: 0 | 1 | 2) => void;
  onPreviewAuraZoom: (skill?: RiderSkill) => void;
  characterStyle?: 'pixel' | 'wayang';
  onChangeCharacterStyle?: (style: 'pixel' | 'wayang') => void;
  layoutMode?: 'mobile' | 'desktop';
}

const RARITY_RING: Record<string, string> = {
  common: 'border-zinc-500/70',
  uncommon: 'border-emerald-400/80',
  rare: 'border-sky-400/85',
  epic: 'border-purple-400/90',
  legendary: 'border-[#FFD21E]',
};

export const RpgGlossaryBook: React.FC<RpgGlossaryBookProps> = ({
  save,
  activeSkin,
  activeWeapon,
  activeShield,
  activePet,
  equippedAura,
  computedAtk,
  computedMaxHp,
  onEquipSkin,
  onEquipWeapon,
  onEquipShield,
  onEquipPet,
  onEquipAura,
  onSetEyeMode,
  onPreviewAuraZoom,
  characterStyle = 'wayang',
  onChangeCharacterStyle,
  layoutMode = 'desktop',
}) => {
  const [tab, setTab] = useState<BookTab>('swords');
  const [selectedSkill, setSelectedSkill] = useState<RiderSkill>(RIDER_SKILLS[0]);
  const [animTime, setAnimTime] = useState(0.8);
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const n5Cleared = save.clearedStages.includes(35);
  const isMobile = layoutMode === 'mobile';

  const scrollListBy = (delta: number) => {
    const el = listScrollRef.current;
    if (!el) return;
    el.scrollBy({ top: delta, behavior: 'smooth' });
  };

  const scrollListTo = (pos: 'top' | 'bottom') => {
    const el = listScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: pos === 'top' ? 0 : el.scrollHeight, behavior: 'smooth' });
  };

  useEffect(() => {
    if (listScrollRef.current) listScrollRef.current.scrollTop = 0;
  }, [tab]);

  // Drive live ~12fps animation for Shield Armory & Weaponry Grimoire thumbnails
  useEffect(() => {
    if (tab !== 'shields' && tab !== 'swords') return;
    const t0 = performance.now();
    const id = window.setInterval(() => {
      setAnimTime((performance.now() - t0) / 1000);
    }, 85);
    return () => window.clearInterval(id);
  }, [tab]);

  // Live animated hero + shield + weapon + pet + aura preview (supports BOTH Wayang & Pixel!)
  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const isWayang = characterStyle === 'wayang';
    const hd = isWayang ? 4 : 1;
    canvas.width = RPG_W * hd;
    canvas.height = RPG_H * hd;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.save();
      ctx.scale(hd, hd);
      ctx.imageSmoothingEnabled = false;
      drawStageBackground(
        ctx,
        BOSS_STAGES[tab === 'auras' ? 20 : 10],
        t,
        save.selectedBackgroundId && save.selectedBackgroundId !== 'auto'
          ? save.selectedBackgroundId
          : 'city_skyscrapers'
      );
      drawPetSprite(ctx, 72, 74, activePet, t, 1.15);
      if (isWayang) {
        ctx.imageSmoothingEnabled = true;
        drawWayangFlashRider(ctx, 132, 110, activeSkin, activeWeapon, t, {
          scale: 0.48,
          aura: tab === 'auras' || save.eyeSwordMode >= 1 ? equippedAura : null,
          shield: activeShield,
        });
      } else {
        drawRiderSprite(ctx, 128, 56, activeSkin, activeWeapon, t, {
          aura: tab === 'auras' || save.eyeSwordMode >= 1 ? equippedAura : null,
          shield: activeShield,
          eyeSwordMode: save.eyeSwordMode,
        });
      }
      ctx.restore();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activePet, activeShield, activeSkin, activeWeapon, characterStyle, equippedAura, save.eyeSwordMode, save.selectedBackgroundId, tab]);

  const totalBlock = Math.round(
    ((activeWeapon.isTwoHanded ? 0 : activeShield.blockPct) + activePet.blockBonus) * 100
  );

  const tabs: { id: BookTab; label: string; icon: React.ReactNode }[] = [
    { id: 'armors', label: 'Armory', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'swords', label: 'Swords', icon: <Swords className="w-3.5 h-3.5" /> },
    { id: 'shields', label: 'Shields', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'skills', label: 'Skills', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'pets', label: 'Pets', icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'auras', label: 'Auras', icon: <Zap className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-3 pb-6">
      {/* Live Compendium Hero Showcase */}
      <div className="rounded-3xl bg-[#11110E] border-2 border-zinc-950 p-3 space-y-2.5 text-white">
        <div className="rounded-2xl overflow-hidden border border-[#FFD21E]/60 relative">
          <canvas
            ref={previewRef}
            className="w-full h-auto block"
            style={{ imageRendering: characterStyle === 'pixel' ? 'pixelated' : 'auto' }}
          />
          {onChangeCharacterStyle && (
            <div className="absolute top-2 left-2 flex items-center rounded-xl bg-zinc-950/85 border border-zinc-700 p-0.5 shadow-md backdrop-blur-xs">
              <button
                type="button"
                onClick={() => onChangeCharacterStyle('wayang')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ${
                  characterStyle === 'wayang'
                    ? 'bg-[#FFD21E] text-zinc-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Wayang
              </button>
              <button
                type="button"
                onClick={() => onChangeCharacterStyle('pixel')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ${
                  characterStyle === 'pixel'
                    ? 'bg-[#FFD21E] text-zinc-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Pixel
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => onPreviewAuraZoom()}
            className="absolute bottom-2 right-2 px-2.5 py-1 rounded-xl bg-[#FFD21E] border border-zinc-950 text-zinc-950 text-[10px] font-extrabold inline-flex items-center gap-1 shadow-md hover:bg-amber-300"
          >
            <Zap className="w-3 h-3 fill-current" />
            <span>Preview Overdrive</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-2 py-1.5 truncate">
            <span className="text-zinc-400">ATK </span>
            <span className="text-[#FFD21E] font-mono tabular-nums">{computedAtk}</span>
          </div>
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-2 py-1.5 truncate">
            <span className="text-zinc-400">HP </span>
            <span className="text-emerald-400 font-mono tabular-nums">{computedMaxHp}</span>
          </div>
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-2 py-1.5 truncate">
            <span className="text-zinc-400">BLK </span>
            <span className="text-sky-400 font-mono tabular-nums">{totalBlock}%</span>
          </div>
        </div>
      </div>

      {/* Grimoire Tab Bar */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-2 py-2 rounded-xl border-2 text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition-all ${
              tab === t.id
                ? 'bg-[#FFD21E] border-zinc-950 text-zinc-950 shadow-[0_2px_0_#18181B]'
                : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-950'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Sticky Scroll Up / Down Control Bar for Armory, Swords, Shields, Skills, Pets & Auras */}
      <div className="flex items-center justify-between gap-1.5 rounded-2xl bg-[#11110E] border-2 border-zinc-950 px-2.5 py-1.5 text-white">
        <span className="text-[10px] font-extrabold text-zinc-300 uppercase tracking-wider truncate">
          Scroll {tab}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => scrollListTo('top')}
            aria-label="Scroll to top"
            title="Top"
            className="h-8 px-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-100 text-[10px] font-extrabold inline-flex items-center gap-0.5 active:scale-95"
          >
            <ChevronsUp className="w-3.5 h-3.5 text-[#FFD21E]" />
            <span className="hidden sm:inline">Top</span>
          </button>
          <button
            type="button"
            onClick={() => scrollListBy(-280)}
            aria-label="Scroll up"
            className="h-8 px-2.5 rounded-xl bg-[#FFD21E] hover:bg-amber-300 border border-zinc-950 text-zinc-950 text-[10px] font-extrabold inline-flex items-center gap-1 active:scale-95"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Up</span>
          </button>
          <button
            type="button"
            onClick={() => scrollListBy(280)}
            aria-label="Scroll down"
            className="h-8 px-2.5 rounded-xl bg-[#FFD21E] hover:bg-amber-300 border border-zinc-950 text-zinc-950 text-[10px] font-extrabold inline-flex items-center gap-1 active:scale-95"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Down</span>
          </button>
          <button
            type="button"
            onClick={() => scrollListTo('bottom')}
            aria-label="Scroll to bottom"
            title="Bottom"
            className="h-8 px-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-100 text-[10px] font-extrabold inline-flex items-center gap-0.5 active:scale-95"
          >
            <ChevronsDown className="w-3.5 h-3.5 text-[#FFD21E]" />
            <span className="hidden sm:inline">End</span>
          </button>
        </div>
      </div>

      {/* TAB: ARMORY (Pixel Armor Suits) */}
      {tab === 'armors' && (
        <div className="rounded-3xl bg-[#1A1625] border-2 border-zinc-950 p-3 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-extrabold text-[#FFD21E] uppercase tracking-wider">
              Armory Book · {RIDER_SKINS.length} Suits
            </h3>
            <span className="text-[10px] font-bold text-zinc-300">{activeSkin.name}</span>
          </div>
          <div
            ref={listScrollRef}
            className={`${isMobile ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-3 gap-2'} max-h-[54vh] overflow-y-auto scroll-smooth pr-1`}
          >
            {RIDER_SKINS.map((sk) => {
              const eq = save.equippedSkinId === sk.id;
              return (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => onEquipSkin(sk.id)}
                  className={`rounded-2xl border-2 p-2.5 text-left transition-all flex flex-col gap-1.5 ${
                    eq
                      ? 'bg-[#2C2412] border-[#FFD21E] shadow-[0_0_12px_rgba(255,210,30,0.3)]'
                      : 'bg-[#231E30] border-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-zinc-950/70 border border-zinc-700 flex items-center justify-center">
                      <MiniCanvas size={42} draw={(ctx, sz) => drawArmorIcon(ctx, sk, sz)} />
                    </div>
                    {eq && (
                      <span className="w-5 h-5 rounded-full bg-[#FFD21E] text-zinc-950 flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-extrabold text-white leading-tight truncate">
                    {sk.name}
                  </div>
                  <div className="text-[10px] font-bold text-emerald-300 tabular-nums">
                    +{sk.bonusHp} HP · +{sk.bonusAtk} ATK
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: SWORDS (1H / 2H / Animated Ganjang / 3-Mode Cursed Eye Blade) */}
      {tab === 'swords' && (
        <div className="rounded-3xl bg-[#1A1625] border-2 border-zinc-950 p-3 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-extrabold text-[#FFD21E] uppercase tracking-wider">
              Weaponry Grimoire · {RIDER_WEAPONS.length} Blades
            </h3>
            <span className="text-[10px] font-bold text-zinc-300 truncate max-w-[140px]">
              {activeWeapon.isTwoHanded ? '2-Handed' : '1-Handed'}
            </span>
          </div>

          {/* 3-Mode Switcher for the Red-Eye Purple Cursed Sword! */}
          <div className="rounded-2xl bg-[#27143D] border-2 border-purple-500/80 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <MiniCanvas
                  size={44}
                  draw={(ctx, sz) =>
                    drawWeaponIcon(
                      ctx,
                      RIDER_WEAPONS.find((w) => w.id === 'cursed-eye-sword') || RIDER_WEAPONS[0],
                      sz,
                      save.eyeSwordMode,
                      animTime
                    )
                  }
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-white truncate">
                    Cursed Eye Blade · 鬼眼紫煌剣
                  </div>
                  <div className="text-[10px] text-purple-200">
                    {n5Cleared
                      ? 'N5 Boss Cleared — All 3 Modes Unlocked!'
                      : 'Clear N5 Final Boss (Lv.35) to unlock Extra Aura'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onEquipWeapon('cursed-eye-sword')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold shrink-0 ${
                  save.equippedWeaponId === 'cursed-eye-sword'
                    ? 'bg-[#FFD21E] text-zinc-950'
                    : 'bg-purple-600 text-white'
                }`}
              >
                {save.equippedWeaponId === 'cursed-eye-sword' ? 'On' : 'Equip'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {([0, 1, 2] as const).map((m) => {
                const locked = m === 2 && !n5Cleared;
                const label = m === 0 ? 'No Aura' : m === 1 ? 'Aura' : 'Extra Aura';
                return (
                  <button
                    key={m}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      onEquipWeapon('cursed-eye-sword');
                      onSetEyeMode(m);
                    }}
                    className={`py-1.5 px-2 rounded-xl border text-[10px] font-extrabold inline-flex items-center justify-center gap-1 ${
                      save.eyeSwordMode === m
                        ? 'bg-[#FFD21E] border-white text-zinc-950'
                        : locked
                        ? 'bg-zinc-900/70 border-zinc-700 text-zinc-500 cursor-not-allowed'
                        : 'bg-purple-950/80 border-purple-400/50 text-purple-100 hover:border-[#FFD21E]'
                    }`}
                  >
                    {locked && <Lock className="w-2.5 h-2.5" />}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            ref={listScrollRef}
            className={`${isMobile ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-2 gap-2'} max-h-[52vh] overflow-y-auto scroll-smooth pr-1`}
          >
            {RIDER_WEAPONS.map((w) => {
              const eq = save.equippedWeaponId === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onEquipWeapon(w.id)}
                  className={`rounded-2xl border-2 p-2.5 text-left flex items-center gap-2.5 transition-all ${
                    eq
                      ? 'bg-[#2C2412] border-[#FFD21E]'
                      : `bg-[#231E30] ${RARITY_RING[w.rarity] || 'border-zinc-700'} hover:border-white`
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-zinc-950/80 border border-zinc-700 flex items-center justify-center shrink-0">
                    <MiniCanvas
                      size={44}
                      draw={(ctx, sz) =>
                        drawWeaponIcon(
                          ctx,
                          w,
                          sz,
                          w.id === 'cursed-eye-sword' ? save.eyeSwordMode : 1,
                          animTime
                        )
                      }
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-extrabold text-white truncate">{w.name}</span>
                      {w.isTwoHanded && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 text-[8px] font-extrabold shrink-0">
                          2H
                        </span>
                      )}
                      {(w.weaponStyle === 'ganjang_flame' || w.bladeAura === 'slow_fire') && (
                        <span className="px-1.5 py-0.5 rounded bg-orange-500/20 border border-orange-400/60 text-orange-300 text-[8px] font-extrabold shrink-0">
                          FIRE
                        </span>
                      )}
                      {w.bladeAura === 'cursed_lightning' && (
                        <span className="px-1.5 py-0.5 rounded bg-violet-500/20 border border-violet-400/60 text-violet-300 text-[8px] font-extrabold shrink-0">
                          VOLT
                        </span>
                      )}
                      {w.bladeAura === 'both' && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-300 text-[8px] font-extrabold shrink-0">
                          FIRE+VOLT
                        </span>
                      )}
                      {w.hasEye && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/60 text-rose-300 text-[8px] font-extrabold shrink-0">
                          EYE
                        </span>
                      )}
                      {w.animated && !w.hasEye && !w.bladeAura && (
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/60 text-cyan-300 text-[8px] font-extrabold shrink-0">
                          ANIM
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-zinc-300 line-clamp-1">{w.subtitle}</div>
                    <div className="text-[10px] font-bold text-[#FFD21E] mt-0.5 tabular-nums">
                      +{w.atkBonus} ATK · +{Math.round(w.critBonus * 100)}% CRIT
                    </div>
                  </div>
                  {eq && (
                    <span className="px-2 py-0.5 rounded-lg bg-[#FFD21E] text-zinc-950 text-[9px] font-extrabold shrink-0">
                      ON
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: SHIELDS */}
      {tab === 'shields' && (
        <div className="rounded-3xl bg-[#1A1625] border-2 border-zinc-950 p-3 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-extrabold text-[#FFD21E] uppercase tracking-wider">
              Shield Armory · {RIDER_SHIELDS.length} Shields
            </h3>
            {activeWeapon.isTwoHanded && (
              <span className="text-[10px] font-bold text-amber-300">
                Stowed while wielding 2H sword
              </span>
            )}
          </div>
          <div
            ref={listScrollRef}
            className={`${isMobile ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-3 gap-2'} max-h-[54vh] overflow-y-auto scroll-smooth pr-1`}
          >
            {RIDER_SHIELDS.map((sh) => {
              const eq = save.equippedShieldId === sh.id;
              return (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => onEquipShield(sh.id)}
                  className={`rounded-2xl border-2 p-2.5 text-left flex flex-col gap-1.5 transition-all ${
                    eq
                      ? 'bg-[#2C2412] border-[#FFD21E]'
                      : `bg-[#231E30] ${RARITY_RING[sh.rarity] || 'border-zinc-700'} hover:border-white`
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-zinc-950/75 border border-zinc-700 flex items-center justify-center">
                      <MiniCanvas size={40} draw={(ctx, sz) => drawShieldIcon(ctx, sh, sz, animTime)} />
                    </div>
                    <div className="flex items-center gap-1">
                      {sh.shape !== 'none' && (
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/60 text-cyan-300 text-[8px] font-extrabold">
                          ANIM
                        </span>
                      )}
                      {eq && (
                        <span className="w-5 h-5 rounded-full bg-[#FFD21E] text-zinc-950 flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-[11px] font-extrabold text-white leading-tight truncate">
                    {sh.name}
                  </div>
                  <div className="text-[10px] font-bold text-sky-300 tabular-nums">
                    -{Math.round(sh.blockPct * 100)}% DMG · +{sh.bonusHp} HP
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: SKILLS (Authentic Pixel RPG Skill Icon Grid!) */}
      {tab === 'skills' && (
        <div className="rounded-3xl bg-[#1A1625] border-2 border-zinc-950 p-3 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-extrabold text-[#FFD21E] uppercase tracking-wider">
              Skill Glossary · {RIDER_SKILLS.length} Moves
            </h3>
            <span className="text-[10px] font-bold text-zinc-300">Tap any icon to inspect</span>
          </div>

          <div
            ref={listScrollRef}
            className="grid grid-cols-5 sm:grid-cols-8 gap-1.5 max-h-[46vh] overflow-y-auto scroll-smooth pr-1"
          >
            {RIDER_SKILLS.map((sk) => {
              const sel = selectedSkill.id === sk.id;
              return (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => setSelectedSkill(sk)}
                  className={`rounded-xl p-0.5 border-2 transition-transform active:scale-95 flex items-center justify-center ${
                    sel
                      ? 'border-[#FFD21E] scale-105 shadow-[0_0_12px_rgba(255,210,30,0.6)]'
                      : 'border-zinc-800 hover:border-white/70'
                  }`}
                  title={sk.name}
                >
                  <MiniCanvas size={42} draw={(ctx, sz) => drawSkillPixelIcon(ctx, sk, sz)} />
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#11110E] border-2 border-[#FFD21E]/60 p-3 flex items-center gap-3 text-white">
            <MiniCanvas
              size={52}
              draw={(ctx, sz) => drawSkillPixelIcon(ctx, selectedSkill, sz)}
              className="shrink-0 rounded-lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-extrabold text-[#FFD21E]">{selectedSkill.name}</span>
                <span className="jp-font text-xs text-zinc-300">
                  {selectedSkill.kanji} ({selectedSkill.reading})
                </span>
                {selectedSkill.isExclusive && (
                  <span className="px-1.5 py-0.5 rounded bg-purple-600 text-white text-[9px] font-extrabold">
                    OVERDRIVE
                  </span>
                )}
                {selectedSkill.isCombo && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-extrabold">
                    COMBO
                  </span>
                )}
              </div>
              <div className="text-[11px] text-zinc-200 mt-0.5">
                {selectedSkill.effectLabel} · Power {selectedSkill.power}× · {selectedSkill.hits}{' '}
                {selectedSkill.hits === 1 ? 'hit' : 'hits'}
              </div>
              <div className="text-[10px] text-zinc-400">
                {selectedSkill.isExclusive ? 'Uses 100% Belt Gauge · Unique 4s Cutscene' : `Cost: ${selectedSkill.spCost} SP`}
              </div>
            </div>
            {selectedSkill.isExclusive && (
              <button
                type="button"
                onClick={() => onPreviewAuraZoom(selectedSkill)}
                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#FFD21E] border border-zinc-950 text-zinc-950 text-[10px] font-extrabold inline-flex items-center gap-1 hover:bg-amber-300"
              >
                <Zap className="w-3 h-3 fill-current" />
                <span>Play</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB: CUTE PIXEL PETS */}
      {tab === 'pets' && (
        <div className="rounded-3xl bg-[#1A1625] border-2 border-zinc-950 p-3 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-extrabold text-[#FFD21E] uppercase tracking-wider">
              Cute Companions · {RIDER_PETS.length} Pets
            </h3>
            <span className="text-[10px] font-bold text-emerald-300">{activePet.perkLabel}</span>
          </div>
          <div
            ref={listScrollRef}
            className={`${isMobile ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-3 gap-2'} max-h-[54vh] overflow-y-auto scroll-smooth pr-1`}
          >
            {RIDER_PETS.map((pet) => {
              const eq = save.equippedPetId === pet.id;
              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => onEquipPet(pet.id)}
                  className={`rounded-2xl border-2 p-2.5 text-left flex flex-col gap-1.5 transition-all ${
                    eq
                      ? 'bg-[#2C2412] border-[#FFD21E]'
                      : `bg-[#231E30] ${RARITY_RING[pet.rarity] || 'border-zinc-700'} hover:border-white`
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-[#FAF9F5]/95 border border-zinc-600 flex items-center justify-center">
                      <MiniCanvas
                        size={42}
                        draw={(ctx, sz) => {
                          ctx.clearRect(0, 0, sz, sz);
                          ctx.imageSmoothingEnabled = false;
                          drawPetSprite(ctx, sz / 2, sz / 2 + 2, pet, 0.3, 1.45);
                        }}
                      />
                    </div>
                    {eq && (
                      <span className="w-5 h-5 rounded-full bg-[#FFD21E] text-zinc-950 flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold text-white truncate">{pet.name}</div>
                    <div className="jp-font text-[9px] text-zinc-400">{pet.jpName}</div>
                  </div>
                  <div className="text-[10px] font-extrabold text-emerald-300 leading-tight">
                    {pet.perkLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: AURAS (10 Goku-style Auras + 3D Zoom Test!) */}
      {tab === 'auras' && (
        <div className="rounded-3xl bg-[#1A1625] border-2 border-zinc-950 p-3 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-extrabold text-[#FFD21E] uppercase tracking-wider">
              Aura Forms · {RIDER_AURAS.length} Colors
            </h3>
            <span className="text-[10px] font-bold text-amber-300">{equippedAura.jpName}</span>
          </div>
          <div
            ref={listScrollRef}
            className={`${isMobile ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-2 gap-2'} max-h-[54vh] overflow-y-auto scroll-smooth pr-1`}
          >
            {RIDER_AURAS.map((au) => {
              const eq = save.equippedAuraId === au.id;
              return (
                <button
                  key={au.id}
                  type="button"
                  onClick={() => onEquipAura(au.id)}
                  className={`rounded-2xl border-2 p-2.5 text-left flex items-center gap-2.5 transition-all ${
                    eq
                      ? 'bg-[#2C2412] border-[#FFD21E]'
                      : 'bg-[#231E30] border-zinc-700 hover:border-white'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl border-2 border-zinc-950 flex items-center justify-center font-extrabold text-sm text-zinc-950 shrink-0"
                    style={{
                      background: `radial-gradient(circle, ${au.secondaryColor} 20%, ${au.primaryColor} 85%)`,
                    }}
                  >
                    気
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-white truncate">{au.name}</div>
                    <div className="text-[10px] text-zinc-300 line-clamp-1">{au.subtitle}</div>
                  </div>
                  {eq && (
                    <span className="px-2 py-0.5 rounded-lg bg-[#FFD21E] text-zinc-950 text-[9px] font-extrabold shrink-0">
                      ON
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
