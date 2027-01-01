import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Flame,
  FlaskConical,
  Map as MapIcon,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { CourseItem, JlptLevel } from '../types/lms';
import {
  ARENA_BACKGROUNDS,
  BOSS_STAGES,
  DEFAULT_RPG_SAVE,
  DESTROYED_CITY_BG_CYCLE,
  MONSTER_ROSTER,
  OBSIDIA_DRAGON_3D_BOSS,
  SKULL_DRAGON_3D_BOSS,
  RIDER_AURAS,
  RIDER_PETS,
  RIDER_SHIELDS,
  RIDER_SKILLS,
  RIDER_SKINS,
  RIDER_WEAPONS,
  countCourseProgress,
  getBossSpecies,
  getDragonBossHpMultiplier,
  isSkillUnlocked,
  loadRpgSave,
  persistRpgSave,
  resolveMonsterArenaBg,
  shuffleWaveEnemies,
  xpNeededForLevel,
  type ArenaBackgroundId,
  type BattlePrompt,
  type BossStage,
  type MonsterSpecies,
  type RiderAura,
  type RiderPet,
  type RiderShield,
  type RiderSkill,
  type RpgSaveData,
} from '../data/riderRpgData';
import { buildStagePrompt, preloadTierLibrary } from '../utils/rpgPromptPool';
import {
  RPG_H,
  RPG_W,
  drawPetSprite,
  drawRiderSprite,
  drawStageBackground,
  getEnemySlotPositions,
  renderBattleScene,
  type ActiveEnemyVisual,
  type BattleSceneState,
  type RpgParticle,
} from '../utils/riderSprites';
import { playRpgSfx } from '../utils/rpgAudio';
import { recordFlashRiderPlay, recordFlashRiderSeconds } from '../utils/achievements';
import { speakJapanese } from '../utils/japanese';
import { RpgWorldMap } from './RpgWorldMap';
import { RpgCodex } from './RpgCodex';
import { RpgGlossaryBook } from './RpgGlossaryBook';
import { FinalVentCutscene } from './FinalVentCutscene';
import { KanjiTriangleModal } from './KanjiTriangleModal';
import { WayangRigPreviewModal } from './WayangRigPreviewModal';
import { drawWayangFlashRider } from '../utils/wayangFlashRig';
import {
  playBuffPowerupAudio,
  preloadBuffPowerupAudio,
  stopBuffPowerupAudio,
} from '../utils/buffAudioPlayer';
import {
  DragonTransformArena,
  TRANSFORM_DRAGONS,
  type DragonTransformResult,
} from './DragonTransformArena';

type RpgScreen =
  | 'title'
  | 'map'
  | 'bestiary'
  | 'glossary'
  | 'armory'
  | 'battle'
  | 'victory'
  | 'defeat';

interface PendingAction {
  kind: 'basic' | 'skill' | 'ultimate' | 'exclusive';
  skill?: RiderSkill;
  prompt: BattlePrompt;
  step: number;
  totalSteps: number;
}

interface FlashRiderRpgProps {
  completedLessons: Record<string, boolean>;
  allCourses?: CourseItem[];
  quizzesCompleted?: number;
  masteredKanjiCount: number;
  isVisible?: boolean;
  layoutMode?: 'mobile' | 'desktop';
  onLogStudyMinutes?: (mins: number) => void;
  onSaveHighScore?: (score: number) => void;
}

interface SpeechRecognitionAlt {
  transcript: string;
}
interface SpeechRecognitionRes {
  [index: number]: SpeechRecognitionAlt;
}
interface SpeechRecognitionEv {
  resultIndex: number;
  results: { length: number; [index: number]: SpeechRecognitionRes };
}
interface SpeechRecognitionInst {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEv) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechCtor = new () => SpeechRecognitionInst;

function getSpeechCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

const PROMPT_DURATION_MS = 8000;

function spawnParticles(
  x: number,
  y: number,
  colors: string[],
  count: number,
  spread = 70
): RpgParticle[] {
  const list: RpgParticle[] = [];
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const spd = 24 + Math.random() * spread;
    list.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 14,
      color: colors[i % colors.length],
      size: Math.random() > 0.5 ? 3 : 2,
      life: 0.42 + Math.random() * 0.28,
      maxLife: 0.7,
    });
  }
  return list;
}

const ELEMENT_LABEL: Record<string, string> = {
  fire: '火 Fire',
  water: '水 Water',
  river: '川 River',
  wood: '木 Wood',
  wind: '風 Wind',
  lightning: '電 Lightning',
  none: 'Neutral',
};

const EQUIPPED_ULTS_KEY = 'kiiro_rpg_equipped_ults_v1';
const MAX_EQUIPPED_ULTS = 8;
const DEFAULT_EQUIPPED_ULTS: string[] = [
  'ult-hands-of-nightmare',
  'ult-chain-of-prison-realm',
  'ult-water-refresh',
  'ult-astral-portal-armada',
  'ult-zolda-artillery',
  'ult-shinji-bankai',
  'ult-kamehame',
  'ult-obsidian-bull-dragon',
];

type EffectiveStatusEffect = 'burn' | 'blind' | 'stun' | 'confusion' | 'drain' | 'heal_full';

interface EffectiveSkillMeta {
  cooldown: number;
  statusEffect?: EffectiveStatusEffect;
  statusValue?: number;
  statusTurns?: number;
  badge?: string;
}

function getEffectiveSkillMeta(sk: RiderSkill): EffectiveSkillMeta {
  if (sk.statusEffect || typeof sk.cooldown === 'number') {
    const se = sk.statusEffect as EffectiveStatusEffect | undefined;
    const badge =
      se === 'heal_full'
        ? 'HEAL 70-100%'
        : se === 'drain'
        ? `DRAIN ${sk.statusValue || 4}%`
        : se === 'burn'
        ? `BURN ${sk.statusValue || 1}%`
        : se === 'blind'
        ? `BLIND -${sk.statusValue || 20}%`
        : se === 'stun'
        ? `STUN ${sk.statusTurns || 2}T`
        : se === 'confusion'
        ? `CONF ${sk.statusTurns || 2}T`
        : undefined;
    return {
      cooldown: sk.cooldown ?? (sk.isExclusive ? 7 : 0),
      statusEffect: se,
      statusValue: sk.statusValue,
      statusTurns: sk.statusTurns,
      badge,
    };
  }
  if (sk.id === 'ult-water-refresh') {
    return { cooldown: 10, statusEffect: 'heal_full', statusValue: 70, badge: 'HEAL 70-100%' };
  }
  if (sk.id.startsWith('ult-zolda')) {
    return { cooldown: 9, statusEffect: 'drain', statusValue: 4, badge: 'DRAIN 4%' };
  }
  if (sk.id === 'ult-shinji-bankai') {
    return { cooldown: 8, statusEffect: 'confusion', statusTurns: 2, badge: 'CONF 2T' };
  }
  if (sk.id === 'ult-chain-of-prison-realm') {
    return { cooldown: 8, statusEffect: 'stun', statusTurns: 2, badge: 'STUN 2T' };
  }
  if (sk.id === 'ult-hands-of-nightmare') {
    return { cooldown: 9, statusEffect: 'blind', statusValue: 20, statusTurns: 3, badge: 'BLIND -20%' };
  }
  if (sk.id === 'ult-astral-portal-armada') {
    return { cooldown: 9, statusEffect: 'blind', statusValue: 20, statusTurns: 2, badge: 'BLIND -20%' };
  }
  if (sk.element === 'fire' && !sk.isExclusive) {
    return { cooldown: 6, statusEffect: 'burn', statusValue: 1, statusTurns: 3, badge: 'BURN 1%' };
  }
  if (sk.isExclusive) {
    return { cooldown: 6 };
  }
  return { cooldown: 0 };
}

function loadEquippedUltIds(): string[] {
  const validIds = new Set(RIDER_SKILLS.filter((s) => s.isExclusive).map((s) => s.id));
  if (typeof window === 'undefined') return DEFAULT_EQUIPPED_ULTS.filter((id) => validIds.has(id)).slice(0, MAX_EQUIPPED_ULTS);
  try {
    const raw = window.localStorage.getItem(EQUIPPED_ULTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleaned = Array.from(new Set(parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id)))).slice(0, MAX_EQUIPPED_ULTS);
        if (cleaned.length > 0) return cleaned;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_EQUIPPED_ULTS.filter((id) => validIds.has(id)).slice(0, MAX_EQUIPPED_ULTS);
}

function normalizeVoicePhrase(s: string): string {
  return s
    .toLowerCase()
    .replace(/[-_/+]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\bzero\b/g, 'cero')
    .replace(/\bjolda\b|\bsolda\b/g, 'zolda')
    .replace(/\bsusano\b/g, 'susanoo')
    .replace(/\bkamehameha\b/g, 'kamehame')
    .replace(/\s+/g, ' ')
    .trim();
}

function findOverdriveSkillByVoice(rawQuery: string): RiderSkill | null {
  const q = normalizeVoicePhrase(rawQuery);
  if (!q) return null;
  const ults = RIDER_SKILLS.filter((s) => s.isExclusive);
  // 1) Exact match or direct substring against normalized name / reading / kanji
  for (const sk of ults) {
    const nName = normalizeVoicePhrase(sk.name);
    const nRead = normalizeVoicePhrase(sk.reading);
    if (nName === q || nRead === q || sk.kanji === rawQuery.trim()) return sk;
  }
  for (const sk of ults) {
    const nName = normalizeVoicePhrase(sk.name);
    const nRead = normalizeVoicePhrase(sk.reading);
    if (nName.includes(q) || q.includes(nName) || nRead.includes(q) || rawQuery.includes(sk.kanji)) {
      return sk;
    }
  }
  // 2) Best word-overlap match (tolerates minor speech-to-text misses)
  const qWords = q.split(' ').filter((w) => w.length >= 2);
  let bestSkill: RiderSkill | null = null;
  let bestScore = 0;
  for (const sk of ults) {
    const hay = `${normalizeVoicePhrase(sk.name)} ${normalizeVoicePhrase(sk.reading)} ${sk.id.replace('ult-', '').replace(/-/g, ' ')}`;
    const hayWords = hay.split(' ');
    let hits = 0;
    for (const w of qWords) {
      if (hayWords.some((hw) => hw.includes(w) || w.includes(hw))) hits += 1;
    }
    const score = hits > 0 ? hits / Math.max(1, qWords.length) + hits * 0.1 : 0;
    if (hits >= 1 && score > bestScore) {
      bestScore = score;
      bestSkill = sk;
    }
  }
  return bestScore >= 0.6 ? bestSkill : null;
}

function buildWaveVisuals(list: MonsterSpecies[], isBossWave: boolean): ActiveEnemyVisual[] {
  const slots = getEnemySlotPositions(list.length);
  return list.map((sp, i) => ({
    uid: `${sp.id}-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
    species: sp,
    hp: sp.hpBase,
    maxHp: sp.hpBase,
    x: slots[i]?.x ?? 180,
    y: isBossWave ? 62 : slots[i]?.y ?? 70,
    hurt: 0,
    lunge: 0,
    rooted: false,
    defeated: false,
    deathProgress: 0,
  }));
}

export const FlashRiderRpg: React.FC<FlashRiderRpgProps> = ({
  completedLessons,
  allCourses = [],
  quizzesCompleted = 0,
  isVisible = true,
  layoutMode = 'desktop',
  onLogStudyMinutes,
  onSaveHighScore,
}) => {
  const isMobile = layoutMode === 'mobile';
  const [screen, setScreen] = useState<RpgScreen>('title');
  const [save, setSave] = useState<RpgSaveData>(() =>
    typeof window !== 'undefined' ? loadRpgSave() : DEFAULT_RPG_SAVE
  );
  const [muted, setMuted] = useState(false);
  const [heroPortraitFailed, setHeroPortraitFailed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Battle state
  const [activeStage, setActiveStage] = useState<BossStage>(BOSS_STAGES[0]);
  const [wave, setWave] = useState<number>(1);
  const [riderHp, setRiderHp] = useState(110);
  const [riderMaxHp, setRiderMaxHp] = useState(110);
  const [petHp, setPetHp] = useState(80);
  const [petMaxHp, setPetMaxHp] = useState(80);
  const [riderSp, setRiderSp] = useState(70);
  const [riderMaxSp] = useState(70);
  const [gauge, setGauge] = useState(20);
  const [vulnerable, setVulnerable] = useState(false); // 2.5x damage taken on miss/timeout!
  const [auraActive, setAuraActive] = useState(false); // stays ON until wave/battle ends!
  const [dragonModeOpen, setDragonModeOpen] = useState(false);
  const [selectedDragonIdx, setSelectedDragonIdx] = useState(0);
  const [finalVent, setFinalVent] = useState<{
    skill: RiderSkill;
    enemy: MonsterSpecies;
  } | null>(null);
  const battleBgmRef = useRef<HTMLAudioElement | null>(null);
  const overdriveAudiosRef = useRef<HTMLAudioElement[] | null>(null);
  const [unlockedBaitBanner, setUnlockedBaitBanner] = useState(false);
  const [enemiesUi, setEnemiesUi] = useState<ActiveEnemyVisual[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [turn, setTurn] = useState<'player' | 'prompt' | 'review' | 'anim' | 'enemy'>('player');
  const [battleLog, setBattleLog] = useState('Pick an action or speak a command!');
  const [commandTab, setCommandTab] = useState<'main' | 'skills'>('main');
  const [selectedUltId, setSelectedUltId] = useState<string>('ult-hands-of-nightmare');
  const [randomOverdrive, setRandomOverdrive] = useState(true);
  const [potions, setPotions] = useState(3);
  const [skillCooldowns, setSkillCooldowns] = useState<Record<string, number>>({});
  const [equippedUltIds, setEquippedUltIds] = useState<string[]>(() => loadEquippedUltIds());
  const [showAllUlts, setShowAllUlts] = useState(false);
  const [characterStyle, setCharacterStyle] = useState<'pixel' | 'wayang'>(() => {
    if (typeof window === 'undefined') return 'wayang';
    try {
      const v = window.localStorage.getItem('kiiro_rpg_char_style_v1');
      return v === 'pixel' ? 'pixel' : 'wayang';
    } catch {
      return 'wayang';
    }
  });
  const [rigLabOpen, setRigLabOpen] = useState(false);
  const updateCharacterStyle = useCallback((style: 'pixel' | 'wayang') => {
    setCharacterStyle(style);
    try {
      window.localStorage.setItem('kiiro_rpg_char_style_v1', style);
    } catch {
      // ignore storage errors
    }
  }, []);
  const lastRandomUltIdRef = useRef<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [quizReview, setQuizReview] = useState<{
    prompt: BattlePrompt;
    picked: string | null;
    isCorrect: boolean;
    reason?: string;
    action: PendingAction;
  } | null>(null);
  const [autoEquipNotice, setAutoEquipNotice] = useState<string | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState<number>(PROMPT_DURATION_MS);
  const [lastAnswerNote, setLastAnswerNote] = useState<{ text: string; ok: boolean } | null>(null);
  const [xpEarned, setXpEarned] = useState(0);
  const [leveledUp, setLeveledUp] = useState(false);
  const [waveBanner, setWaveBanner] = useState<string | null>(null);
  const [stageClearOverlay, setStageClearOverlay] = useState<'none' | 'tv_clear'>('none');

  // Voice skills state (Web Speech API)
  const speechSupported = useMemo(() => Boolean(getSpeechCtor()), []);
  const [micActive, setMicActive] = useState(false);
  const [lastSpoken, setLastSpoken] = useState('');
  const recognitionRef = useRef<SpeechRecognitionInst | null>(null);
  const micDesiredRef = useRef(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const finalVentAfterRef = useRef<(() => void) | null>(null);
  const killSlowMoRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const timeoutsRef = useRef<number[]>([]);
  const vulnerableRef = useRef(false);
  vulnerableRef.current = vulnerable;
  const petHpRef = useRef(80);
  petHpRef.current = petHp;
  const activeStageRef = useRef(activeStage);
  activeStageRef.current = activeStage;
  const waveRef = useRef(wave);
  waveRef.current = wave;
  const comboRef = useRef(combo);
  comboRef.current = combo;
  const finishWaveRef = useRef<
    (stage: BossStage, waveNumber: number, defeatedSpecies: MonsterSpecies[], finalCombo: number, delayMs?: number) => void
  >(() => {});

  const courseProg = useMemo(
    () => countCourseProgress(completedLessons, allCourses, quizzesCompleted),
    [completedLessons, allCourses, quizzesCompleted]
  );

  const activeSkin = useMemo(
    () => RIDER_SKINS.find((s) => s.id === save.equippedSkinId) || RIDER_SKINS[0],
    [save.equippedSkinId]
  );

  const activeWeapon = useMemo(
    () => RIDER_WEAPONS.find((w) => w.id === save.equippedWeaponId) || RIDER_WEAPONS[0],
    [save.equippedWeaponId]
  );

  const activeShield: RiderShield = useMemo(
    () => RIDER_SHIELDS.find((sh) => sh.id === save.equippedShieldId) || RIDER_SHIELDS[0],
    [save.equippedShieldId]
  );

  const activePet: RiderPet = useMemo(
    () => RIDER_PETS.find((p) => p.id === save.equippedPetId) || RIDER_PETS[0],
    [save.equippedPetId]
  );

  const equippedAura: RiderAura = useMemo(
    () => RIDER_AURAS.find((a) => a.id === save.equippedAuraId) || RIDER_AURAS[0],
    [save.equippedAuraId]
  );

  const n5BossCleared = save.clearedStages.includes(35);
  const effectiveEyeMode: 0 | 1 | 2 = useMemo(() => {
    if (activeWeapon.id !== 'cursed-eye-sword') return save.eyeSwordMode;
    let mode: 0 | 1 | 2 = save.eyeSwordMode;
    if (mode === 2 && !n5BossCleared) mode = 1;
    if (auraActive && mode === 0) mode = 1;
    return mode;
  }, [activeWeapon.id, auraActive, n5BossCleared, save.eyeSwordMode]);

  const auraActiveRef = useRef(false);
  auraActiveRef.current = auraActive;

  const activeWeaponPlus = save.weaponUpgrades[activeWeapon.id] || 0;
  const shieldEquippedActive = !activeWeapon.isTwoHanded && activeShield.shape !== 'none';
  const activeShieldBlockPct = shieldEquippedActive ? activeShield.blockPct : 0;
  const activeShieldHp = shieldEquippedActive ? activeShield.bonusHp : 0;
  const activePromptDurationMs = PROMPT_DURATION_MS + (auraActive ? equippedAura.timerBonusMs : 0);
  const computedMaxHp =
    110 +
    (save.level - 1) * 16 +
    activeSkin.bonusHp +
    activeShieldHp +
    Math.min(60, courseProg.totalDone * 2);
  const computedAtk =
    18 +
    (save.level - 1) * 4 +
    activeSkin.bonusAtk +
    activeWeapon.atkBonus +
    activeWeaponPlus * 4 +
    activePet.atkBonus +
    Math.min(25, Math.floor(courseProg.totalDone * 0.6));

  const sceneRef = useRef<BattleSceneState>({
    stage: BOSS_STAGES[0],
    skin: activeSkin,
    weapon: activeWeapon,
    shield: activeShield,
    pet: activePet,
    eyeSwordMode: effectiveEyeMode,
    enemies: [],
    selectedUid: null,
    time: 0,
    riderLunge: 0,
    riderLungeX: 140,
    riderHurt: 0,
    riderGuard: false,
    riderDefeated: false,
    riderDeathProgress: 0,
    petHurt: 0,
    petDefeated: false,
    activeAura: null,
    shake: 0,
    flash: 0,
    flashColor: '#FFFFFF',
    fx: null,
    particles: [],
    popups: [],
  });

  useEffect(() => {
    sceneRef.current.skin = activeSkin;
    sceneRef.current.weapon = activeWeapon;
    sceneRef.current.shield = shieldEquippedActive ? activeShield : null;
    sceneRef.current.pet = activePet;
    sceneRef.current.eyeSwordMode = effectiveEyeMode;
    sceneRef.current.stage = activeStage;
    sceneRef.current.activeAura = auraActive ? equippedAura : null;
    sceneRef.current.characterStyle = characterStyle;
  }, [
    activeSkin,
    activeWeapon,
    activeShield,
    activePet,
    shieldEquippedActive,
    effectiveEyeMode,
    activeStage,
    auraActive,
    equippedAura,
    characterStyle,
  ]);

  useEffect(() => {
    sceneRef.current.selectedUid = selectedUid;
  }, [selectedUid]);

  useEffect(() => {
    const chosenBg = save.selectedBackgroundId || 'auto';
    if (chosenBg !== 'auto') {
      sceneRef.current.bgOverride = chosenBg;
    } else {
      sceneRef.current.bgOverride = resolveMonsterArenaBg(activeStage.id, activeStage.id);
    }
  }, [save.selectedBackgroundId, activeStage.id]);

  useEffect(() => {
    persistRpgSave(save);
  }, [save]);

  const clearScheduledTimers = useCallback(() => {
    for (const id of timeoutsRef.current) window.clearTimeout(id);
    timeoutsRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => () => clearScheduledTimers(), [clearScheduledTimers]);

  // Preload custom battle BGM & 3 simultaneous Overdrive audio tracks once
  useEffect(() => {
    const bgm = new Audio(
      '/assets/aistudio/audio-suara-musik-bertarung-melawan-musuh-di-area-savana_0025ef41.mp3'
    );
    bgm.loop = true;
    bgm.volume = 0.42;
    bgm.preload = 'auto';
    battleBgmRef.current = bgm;

    const odTracks = [
      '/assets/aistudio/audio-suara-hero-jurus-kemenangan-instrumen-prefer-gitar_hyLoIl5j_8dff6943.mp3',
      '/assets/aistudio/audio-suara-kamen-rider_Sdyk7Sia_8c1064e9.mp3',
      '/assets/aistudio/audio-nada-notifikasi-tanda-akan-menang-notifikasi-jurus_e62cb93f.mp3',
    ].map((src, i) => {
      const a = new Audio(src);
      a.preload = 'auto';
      a.loop = i === 0; // Loop only the prefer-gitar backing track; play ikuzo-heya voice & win-chime once
      a.volume = i === 0 ? 0.65 : i === 1 ? 0.92 : 0.78;
      return a;
    });
    overdriveAudiosRef.current = odTracks;

    return () => {
      bgm.pause();
      bgm.currentTime = 0;
      battleBgmRef.current = null;
      for (const a of odTracks) {
        a.pause();
        a.currentTime = 0;
      }
      overdriveAudiosRef.current = null;
    };
  }, []);

  // Stop battle BGM & fire all 3 Overdrive tracks together when Overdrive begins;
  // resume looping battle BGM whenever fighting enemies outside Overdrive.
  useEffect(() => {
    const bgm = battleBgmRef.current;
    const odTracks = overdriveAudiosRef.current;
    if (!bgm || !odTracks) return;

    const isOverdrive = Boolean(finalVent);
    const allDefeated = enemiesUi.length > 0 && enemiesUi.every((e) => e.defeated);
    const battleWon = allDefeated || stageClearOverlay !== 'none';

    if (isOverdrive) {
      bgm.pause();
      if (isVisible && !muted) {
        for (const a of odTracks) {
          a.pause();
          a.currentTime = 0;
          a.play().catch(() => {});
        }
      } else {
        for (const a of odTracks) {
          a.pause();
        }
      }
      return;
    }

    // Stop any lingering overdrive tracks when cutscene ends / is muted
    for (const a of odTracks) {
      a.pause();
      a.currentTime = 0;
    }

    if (isVisible && screen === 'battle' && !muted && !battleWon) {
      bgm.play().catch(() => {});
    } else {
      bgm.pause();
      if (screen !== 'battle' || battleWon) bgm.currentTime = 0;
    }
  }, [finalVent, isVisible, muted, screen, enemiesUi, stageClearOverlay]);

  const recordEncounter = useCallback((speciesIds: string[]) => {
    setSave((prev) => {
      const merged = Array.from(new Set([...prev.encounteredMonsters, ...speciesIds]));
      if (merged.length === prev.encounteredMonsters.length) return prev;
      return { ...prev, encounteredMonsters: merged };
    });
  }, []);

  const recordDefeats = useCallback((speciesIds: string[]) => {
    setSave((prev) => {
      const counts = { ...prev.defeatedCounts };
      for (const id of speciesIds) counts[id] = (counts[id] || 0) + 1;
      return { ...prev, defeatedCounts: counts };
    });
  }, []);

  // Preview canvas loop (Title screen hero + shield + pet + chosen background or Auto city cycle)
  useEffect(() => {
    if (!isVisible || screen !== 'title') return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scaleMult = characterStyle === 'wayang' ? 4 : 1;
    canvas.width = RPG_W * scaleMult;
    canvas.height = RPG_H * scaleMult;

    let id = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (scaleMult > 1) ctx.scale(scaleMult, scaleMult);
      ctx.imageSmoothingEnabled = false;
      const chosenBg = save.selectedBackgroundId || 'auto';
      const activePreviewBg =
        chosenBg === 'auto'
          ? DESTROYED_CITY_BG_CYCLE[Math.floor(t / 3.5) % DESTROYED_CITY_BG_CYCLE.length]
          : chosenBg;
      drawStageBackground(ctx, BOSS_STAGES[0], t, activePreviewBg);
      drawPetSprite(ctx, 88, 84, activePet, t, 1.05);
      if (characterStyle === 'wayang') {
        ctx.imageSmoothingEnabled = true;
        drawWayangFlashRider(ctx, 134, 110, activeSkin, activeWeapon, t, {
          scale: 0.48,
          aura: equippedAura,
          shield: shieldEquippedActive ? activeShield : null,
        });
      } else {
        drawRiderSprite(ctx, 128, 56, activeSkin, activeWeapon, t, {
          aura: equippedAura,
          shield: shieldEquippedActive ? activeShield : null,
          eyeSwordMode: effectiveEyeMode,
        });
      }
      ctx.restore();
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [
    isVisible,
    screen,
    activeSkin,
    activeWeapon,
    activeShield,
    activePet,
    shieldEquippedActive,
    effectiveEyeMode,
    equippedAura,
    characterStyle,
    save.selectedBackgroundId,
  ]);

  // Main 60fps Battle Canvas loop
  useEffect(() => {
    if (!isVisible || screen !== 'battle') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = RPG_W;
    canvas.height = RPG_H;

    let last = performance.now();
    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const slowMo = killSlowMoRef.current;
      const dt = slowMo ? rawDt * 0.08 : rawDt;
      const s = sceneRef.current;
      s.time += dt;

      s.riderLunge = Math.max(0, s.riderLunge - dt * 3.8);
      s.riderHurt = Math.max(0, s.riderHurt - dt * 2.5);
      s.petHurt = Math.max(0, (s.petHurt || 0) - dt * 2.5);
      if (s.riderDefeated) {
        s.riderDeathProgress = Math.min(1, s.riderDeathProgress + dt * 0.9);
      }
      s.shake = Math.max(0, s.shake - dt * 4.2);
      s.flash = Math.max(0, s.flash - dt * 3.6);
      if ((s.buffPowerupTimer || 0) > 0) {
        s.buffPowerupTimer = Math.max(0, (s.buffPowerupTimer || 0) - rawDt);
      }

      for (const en of s.enemies) {
        en.lunge = Math.max(0, en.lunge - dt * 3.8);
        en.hurt = Math.max(0, en.hurt - dt * 2.6);
        if (en.defeated) {
          const dp = en.deathProgress ?? 0;
          if (dp < 1) {
            en.deathProgress = Math.min(1, dp + (slowMo ? rawDt * 0.38 : rawDt * 2.8));
          }
        }
      }

      if (s.fx) {
        s.fx.timer -= dt;
        if (s.fx.timer <= 0) s.fx = null;
      }

      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 120 * dt;
        pt.life -= dt;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }

      for (let i = s.popups.length - 1; i >= 0; i--) {
        const pop = s.popups[i];
        pop.y += pop.vy * dt;
        pop.vy *= slowMo ? 0.992 : 0.94;
        pop.life -= dt;
        if (pop.life <= 0) s.popups.splice(i, 1);
      }

      const isGiant = s.enemies.some((en) => Boolean(en.species.boss3dVariant));
      const isWayang = s.characterStyle === 'wayang';
      const targetW = isGiant || isWayang ? RPG_W * 4 : RPG_W;
      const targetH = isGiant || isWayang ? RPG_H * 4 : RPG_H;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      renderBattleScene(ctx, s);
      rafRef.current = requestAnimationFrame(tick);
    };

    preloadBuffPowerupAudio();
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopBuffPowerupAudio();
    };
  }, [isVisible, screen]);

  // Track active Flash Rider playtime for Marathon I–IX / MAX achievements
  useEffect(() => {
    if (!isVisible) return;
    recordFlashRiderPlay();
    const timer = window.setInterval(() => {
      recordFlashRiderSeconds(15);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [isVisible]);

  const startWaveBattle = (stage: BossStage, waveNumber: number, overrideBoss?: MonsterSpecies) => {
    clearScheduledTimers();
    if (stage.tier !== 'KANA') {
      void preloadTierLibrary(stage.tier as JlptLevel);
    }

    const isBossWave = Boolean(overrideBoss) || waveNumber >= stage.totalWaves;
    const list = overrideBoss
      ? [overrideBoss]
      : isBossWave
      ? [getBossSpecies(stage)]
      : shuffleWaveEnemies(stage, waveNumber);
    const visuals = buildWaveVisuals(list, isBossWave);

    playRpgSfx('henshin', muted);
    killSlowMoRef.current = false;
    setStageClearOverlay('none');
    setActiveStage(stage);
    setWave(waveNumber);
    setRiderMaxHp(computedMaxHp);
    setRiderHp(computedMaxHp);
    const calcPetMax = Math.max(85, Math.round(computedMaxHp * 0.72));
    setPetMaxHp(calcPetMax);
    setPetHp(calcPetMax);
    petHpRef.current = calcPetMax;
    setRiderSp(riderMaxSp);
    setGauge(25);
    setPotions(3);
    setSkillCooldowns({});
    setVulnerable(false);
    setAuraActive(false);
    auraActiveRef.current = false;
    setUnlockedBaitBanner(false);
    setCombo(0);
    setTurn('player');
    setCommandTab('main');
    setPendingAction(null);
    setQuizReview(null);
    setLastAnswerNote(null);
    setLeveledUp(false);

    const s = sceneRef.current;
    s.stage = stage;
    const chosenBg = save.selectedBackgroundId || 'auto';
    s.bgOverride =
      chosenBg === 'auto'
        ? resolveMonsterArenaBg(stage.id, stage.id)
        : chosenBg;
    s.enemies = visuals;
    s.selectedUid = visuals[0]?.uid || null;
    s.riderLunge = 0;
    s.riderHurt = 0;
    s.riderGuard = false;
    s.riderDefeated = false;
    s.riderDeathProgress = 0;
    s.petHurt = 0;
    s.petDefeated = false;
    s.activeAura = null;
    s.fx = null;
    s.shake = 0;
    s.flash = 0;
    s.particles = [];
    s.popups = [];

    if (isBossWave) {
      s.shake = 0.85;
      s.flash = 0.45;
      s.flashColor = '#FEE2E2';
      setWaveBanner(`BOSS: ${list[0].jpName}!`);
      setBattleLog(`BOSS ${list[0].jpName}! Weak: ${ELEMENT_LABEL[stage.weakness]}.`);
    } else {
      setWaveBanner(`${stage.tier} W${waveNumber} · ${list.length} foe${list.length > 1 ? 's' : ''}!`);
      setBattleLog(`Wave ${waveNumber}/${stage.totalWaves}: ${list.length} wild monster${list.length > 1 ? 's' : ''}!`);
    }
    schedule(() => setWaveBanner(null), 1200);

    setEnemiesUi([...visuals]);
    setSelectedUid(visuals[0]?.uid || null);
    recordEncounter(list.map((sp) => sp.id));
    setScreen('battle');
  };

  const finishSingleWaveVictory = (
    stage: BossStage,
    waveNumber: number,
    defeatedSpecies: MonsterSpecies[],
    finalCombo: number,
    _delayMs = 2500
  ) => {
    // Trigger exact 2.5s ultra slow-motion defeat freeze-drift before sudden TV-on STAGE CLEAR!
    killSlowMoRef.current = true;
    setTurn('anim');
    setBattleLog('FINAL BLOW! Ultra slow-motion...');

    const isBossWave = waveNumber >= stage.totalWaves;
    const xEarned = isBossWave
      ? stage.xpReward
      : Math.round(stage.xpReward * 0.45 + defeatedSpecies.length * 10);

    setXpEarned(xEarned);

    const equippedChanges: string[] = [];
    let autoSelectedUltId: string | null = null;

    setSave((prev) => {
      let nextXp = prev.xp + xEarned;
      let nextLv = prev.level;
      let didLv = false;
      while (nextXp >= xpNeededForLevel(nextLv)) {
        nextXp -= xpNeededForLevel(nextLv);
        nextLv += 1;
        didLv = true;
      }
      setLeveledUp(didLv);

      const isNewStageClear = isBossWave && !prev.clearedStages.includes(stage.id);
      const nextCleared = isNewStageClear
        ? [...prev.clearedStages, stage.id]
        : prev.clearedStages;

      let nextSkinId = prev.equippedSkinId;
      let nextWeaponId = prev.equippedWeaponId;
      let nextAuraId = prev.equippedAuraId;

      if (isNewStageClear || didLv) {
        const milestoneCount = nextCleared.length;
        const stageSkin = RIDER_SKINS.find((sk) => sk.requiredStageCleared === stage.id);
        const targetSkin = stageSkin || RIDER_SKINS[(milestoneCount + nextLv) % RIDER_SKINS.length];
        if (targetSkin && targetSkin.id !== nextSkinId) {
          nextSkinId = targetSkin.id;
          equippedChanges.push(`Armor: ${targetSkin.name}`);
        }

        const stageAura = RIDER_AURAS.find((au) => au.requiredStageCleared === stage.id);
        const targetAura = stageAura || RIDER_AURAS[(milestoneCount + nextLv) % RIDER_AURAS.length];
        if (targetAura && targetAura.id !== nextAuraId) {
          nextAuraId = targetAura.id;
          equippedChanges.push(`Aura: ${targetAura.name}`);
        }

        const targetWeapon = RIDER_WEAPONS[(milestoneCount * 2 + nextLv) % RIDER_WEAPONS.length];
        if (targetWeapon && targetWeapon.id !== nextWeaponId) {
          nextWeaponId = targetWeapon.id;
          equippedChanges.push(`Senjata: ${targetWeapon.name}`);
        }

        const ults = RIDER_SKILLS.filter((s) => s.isExclusive);
        if (ults.length > 0) {
          const targetUlt = ults[(milestoneCount + nextLv) % ults.length];
          autoSelectedUltId = targetUlt.id;
          equippedChanges.push(`Skill EX: ${targetUlt.name}`);
        }
      }

      const curProg = prev.areaWaveProgress[stage.id] || 1;
      const nextWaveNum = isBossWave
        ? 1
        : Math.min(stage.totalWaves, Math.max(curProg, waveNumber + 1));

      return {
        ...prev,
        level: nextLv,
        xp: nextXp,
        equippedSkinId: nextSkinId,
        equippedWeaponId: nextWeaponId,
        equippedAuraId: nextAuraId,
        clearedStages: nextCleared,
        areaWaveProgress: { ...prev.areaWaveProgress, [stage.id]: nextWaveNum },
        bestCombo: Math.max(prev.bestCombo, finalCombo),
        totalWins: prev.totalWins + 1,
      };
    });

    if (autoSelectedUltId) {
      setSelectedUltId(autoSelectedUltId);
    }
    if (equippedChanges.length > 0) {
      setAutoEquipNotice(`Auto-Equip: ${equippedChanges.join(' · ')}`);
      schedule(() => setAutoEquipNotice(null), 6500);
    }

    onLogStudyMinutes?.(3);
    onSaveHighScore?.(stage.id * 30 + waveNumber * 20 + finalCombo * 15);
    // Exact 2.5s slow-motion -> sudden TV Turn-On "STAGE CLEAR" highlight!
    schedule(() => {
      killSlowMoRef.current = false;
      sceneRef.current.fx = null;
      sceneRef.current.shake = 0;
      sceneRef.current.flash = 0.55;
      sceneRef.current.flashColor = '#FFFFFF';
      playRpgSfx('victory', muted);
      playRpgSfx('crit', muted);
      setStageClearOverlay('tv_clear');
      setBattleLog(`STAGE CLEAR! +${xEarned} XP!`);
    }, 2500);
  };
  finishWaveRef.current = finishSingleWaveVictory;

  const runEnemyTeamTurn = useCallback(
    (startingRiderHp: number, guarding: boolean, forceVuln?: boolean) => {
      setTurn('enemy');
      sceneRef.current.riderGuard = guarding;

      const living = sceneRef.current.enemies.filter((e) => !e.defeated);
      if (living.length === 0) {
        sceneRef.current.riderGuard = false;
        setTurn('player');
        return;
      }

      const isVuln = forceVuln ?? vulnerableRef.current;
      let runningHp = startingRiderHp;

      const stepAttack = (idx: number) => {
        if (idx >= living.length) {
          schedule(() => {
            sceneRef.current.riderGuard = false;
            // Cute Pet Auto-Heal at the start of every player turn! (only while Pet is alive)
            if (petHpRef.current > 0 && activePet.healPerTurn > 0 && runningHp > 0 && runningHp < riderMaxHp) {
              const healed = Math.min(riderMaxHp - runningHp, activePet.healPerTurn);
              runningHp += healed;
              setRiderHp(runningHp);
              sceneRef.current.popups.push({
                x: 28,
                y: 56,
                vy: -28,
                text: `+${healed} HP`,
                color: '#4ADE80',
                life: 0.95,
                maxLife: 0.95,
              });
              setBattleLog(`${activePet.name} healed you +${healed} HP!`);
            }

            // Dragon Pet Beam Attack EVERY turn! (only while Pet is alive)
            if (petHpRef.current > 0 && activePet.isDragonPet && activePet.beamAtk && runningHp > 0) {
              const beamTarget = sceneRef.current.enemies.find((e) => !e.defeated);
              if (beamTarget) {
                const bDmg = activePet.beamAtk;
                beamTarget.hp = Math.max(0, beamTarget.hp - bDmg);
                beamTarget.hurt = 1;
                sceneRef.current.fx = {
                  element: 'pet_beam',
                  color: activePet.beamColor || activePet.accentColor,
                  accent: '#FFFFFF',
                  timer: 0.72,
                  duration: 0.72,
                  targets: [{ x: beamTarget.x, y: beamTarget.y }],
                };
                sceneRef.current.shake = Math.max(sceneRef.current.shake, 0.6);
                sceneRef.current.particles.push(
                  ...spawnParticles(
                    beamTarget.x,
                    beamTarget.y,
                    [activePet.beamColor || activePet.accentColor, '#FFFFFF'],
                    14,
                    68
                  )
                );
                sceneRef.current.popups.push({
                  x: beamTarget.x,
                  y: beamTarget.y - 26,
                  vy: -38,
                  text: `PET -${bDmg}`,
                  color: activePet.beamColor || activePet.accentColor,
                  life: 0.98,
                  maxLife: 0.98,
                  big: true,
                });
                playRpgSfx('fire', muted);
                setBattleLog(
                  `${activePet.name} menembakkan beam ke ${beamTarget.species.jpName} (-${bDmg} DMG)!`
                );

                if (beamTarget.hp <= 0 && !beamTarget.defeated) {
                  beamTarget.defeated = true;
                  recordDefeats([beamTarget.species.id]);
                }
                const afterLeft = sceneRef.current.enemies.filter((e) => !e.defeated);
                setEnemiesUi([...sceneRef.current.enemies]);
                setSelectedUid(afterLeft[0]?.uid || null);
                if (afterLeft.length === 0) {
                  finishWaveRef.current(
                    activeStageRef.current,
                    waveRef.current,
                    sceneRef.current.enemies.map((e) => e.species),
                    comboRef.current,
                    820
                  );
                  return;
                }
                schedule(() => setTurn('player'), 680);
                return;
              }
            }

            setSkillCooldowns((prev) => {
              let changed = false;
              const next: Record<string, number> = {};
              for (const [k, v] of Object.entries(prev)) {
                if (v > 1) {
                  next[k] = v - 1;
                  changed = true;
                } else {
                  changed = true;
                }
              }
              return changed ? next : prev;
            });
            setTurn('player');
          }, 320);
          return;
        }
        const foe = living[idx];
        if (foe.defeated) {
          stepAttack(idx + 1);
          return;
        }
        if ((foe.burnTurns || 0) > 0) {
          const burnDmg = Math.max(1, Math.round(foe.maxHp * 0.01));
          foe.hp = Math.max(0, foe.hp - burnDmg);
          foe.burnTurns = Math.max(0, (foe.burnTurns || 0) - 1);
          foe.hurt = 0.7;
          sceneRef.current.popups.push({
            x: foe.x,
            y: foe.y - 28,
            vy: -34,
            text: `BURN -${burnDmg}`,
            color: '#FB923C',
            life: 0.9,
            maxLife: 0.9,
          });
          sceneRef.current.particles.push(
            ...spawnParticles(foe.x, foe.y, ['#F97316', '#FEF08A'], 8, 42)
          );
          if (foe.hp <= 0) {
            foe.defeated = true;
            recordDefeats([foe.species.id]);
            const afterBurnLeft = sceneRef.current.enemies.filter((e) => !e.defeated);
            setEnemiesUi([...sceneRef.current.enemies]);
            setSelectedUid(afterBurnLeft[0]?.uid || null);
            setBattleLog(`${foe.species.jpName} tumbang terbakar (-${burnDmg} BURN)!`);
            if (afterBurnLeft.length === 0) {
              finishWaveRef.current(
                activeStageRef.current,
                waveRef.current,
                sceneRef.current.enemies.map((e) => e.species),
                comboRef.current,
                820
              );
              return;
            }
            schedule(() => stepAttack(idx + 1), 420);
            return;
          }
          setEnemiesUi([...sceneRef.current.enemies]);
        }
        if ((foe.stunTurns || 0) > 0) {
          foe.stunTurns = Math.max(0, (foe.stunTurns || 0) - 1);
          sceneRef.current.popups.push({
            x: foe.x,
            y: foe.y - 24,
            vy: -28,
            text: 'STUNNED!',
            color: '#C084FC',
            life: 0.9,
            maxLife: 0.9,
          });
          setEnemiesUi([...sceneRef.current.enemies]);
          setBattleLog(`${foe.species.jpName} terantai STUN! Giliran dilewati.`);
          schedule(() => stepAttack(idx + 1), 460);
          return;
        }
        if ((foe.confusionTurns || 0) > 0) {
          foe.confusionTurns = Math.max(0, (foe.confusionTurns || 0) - 1);
          sceneRef.current.popups.push({
            x: foe.x,
            y: foe.y - 24,
            vy: -28,
            text: 'CONFUSED!',
            color: '#F472B6',
            life: 0.9,
            maxLife: 0.9,
          });
          setEnemiesUi([...sceneRef.current.enemies]);
          setBattleLog(`${foe.species.jpName} kebingungan! Tidak bisa menyerang.`);
          schedule(() => stepAttack(idx + 1), 460);
          return;
        }
        if (foe.rooted) {
          foe.rooted = false;
          setEnemiesUi([...sceneRef.current.enemies]);
          setBattleLog(`${foe.species.jpName} is rooted by 木! Turn skipped.`);
          schedule(() => stepAttack(idx + 1), 420);
          return;
        }
        if ((foe.blindTurns || 0) > 0) {
          foe.blindTurns = Math.max(0, (foe.blindTurns || 0) - 1);
          if (Math.random() < 0.2) {
            foe.lunge = 0.6;
            sceneRef.current.popups.push({
              x: 56,
              y: 44,
              vy: -32,
              text: 'MISS!',
              color: '#38BDF8',
              life: 0.9,
              maxLife: 0.9,
              big: true,
            });
            setEnemiesUi([...sceneRef.current.enemies]);
            setBattleLog(`${foe.species.jpName} terkena BLIND — serangannya MELESET!`);
            schedule(() => stepAttack(idx + 1), 460);
            return;
          }
          setEnemiesUi([...sceneRef.current.enemies]);
        }

        const isBeamBoss = Boolean(foe.species.usesBeamAttack);
        foe.lunge = 1;
        const rawDmg = foe.species.atkBase + Math.floor(Math.random() * 4);
        const vulnMult = isVuln ? 2.5 : 1;
        const guardMult = guarding ? 0.42 : 1;
        const auraDefMult = auraActiveRef.current ? equippedAura.defMult : 1;
        const shieldPetMult = Math.max(
          0.45,
          1 - activeShieldBlockPct - (petHpRef.current > 0 ? activePet.blockBonus : 0)
        );
        const dmg = Math.max(
          2,
          Math.round(rawDmg * vulnMult * guardMult * auraDefMult * shieldPetMult)
        );

        runningHp = Math.max(0, runningHp - dmg);
        sceneRef.current.riderHurt = 1;
        sceneRef.current.shake = isBeamBoss ? 1.5 : isVuln ? 1.25 : guarding ? 0.25 : 0.65;
        const isGiantDragon = Boolean(foe.species.boss3dVariant);
        const riderFxX = isGiantDragon ? 48 : 56;
        const riderFxY = isGiantDragon ? 79 : 72;
        const riderPopY = isGiantDragon ? 54 : 44;
        const petFxX = isGiantDragon ? 18 : 22;
        const petFxY = isGiantDragon ? 84 : 74;
        const petPopY = isGiantDragon ? 64 : 52;
        if (isBeamBoss) {
          sceneRef.current.fx = {
            element: 'boss_beam',
            color: foe.species.accentColor || '#C026D3',
            accent: '#FFFFFF',
            timer: 0.95,
            duration: 0.95,
            targets: isGiantDragon
              ? [{ x: 132, y: 58 }]
              : [{ x: foe.x - 16, y: foe.y }],
          };
          sceneRef.current.flash = 0.35;
          sceneRef.current.flashColor = foe.species.accentColor || '#C026D3';
        }
        sceneRef.current.particles.push(
          ...spawnParticles(riderFxX, riderFxY, isBeamBoss ? [foe.species.accentColor, '#FFFFFF'] : isVuln ? ['#DC2626', '#FEF08A', '#FFFFFF'] : ['#EF4444', '#FFFFFF'], isBeamBoss ? 18 : 10, 58)
        );
        sceneRef.current.popups.push({
          x: riderFxX,
          y: riderPopY,
          vy: -38,
          text: isBeamBoss ? `BEAM -${dmg}!` : isVuln ? `2.5x -${dmg}!` : guarding ? `BLK -${dmg}` : `-${dmg}`,
          color: isBeamBoss ? '#E879F9' : isVuln ? '#EF4444' : guarding ? '#38BDF8' : '#FDA4AF',
          life: 0.95,
          maxLife: 0.95,
          big: isVuln || isBeamBoss,
        });

        // Beam attack ALSO hits the equipped Pet companion!
        let petLog = '';
        if (isBeamBoss && petHpRef.current > 0) {
          const petDmg = Math.max(4, Math.round(rawDmg * 0.65 * guardMult));
          const nextPetHp = Math.max(0, petHpRef.current - petDmg);
          petHpRef.current = nextPetHp;
          setPetHp(nextPetHp);
          sceneRef.current.petHurt = 1;
          sceneRef.current.petDefeated = nextPetHp <= 0;
          sceneRef.current.particles.push(
            ...spawnParticles(petFxX, petFxY, [foe.species.accentColor, '#FDA4AF', '#FFFFFF'], 12, 48)
          );
          sceneRef.current.popups.push({
            x: petFxX,
            y: petPopY,
            vy: -34,
            text: nextPetHp <= 0 ? 'PET KO!' : `PET -${petDmg}`,
            color: nextPetHp <= 0 ? '#EF4444' : '#F472B6',
            life: 1.05,
            maxLife: 1.05,
            big: nextPetHp <= 0,
          });
          petLog = nextPetHp <= 0
            ? ` ${activePet.name} knocked out!`
            : ` ${activePet.name} took -${petDmg} DMG!`;
        }

        playRpgSfx(isBeamBoss ? 'lightning' : guarding ? 'guard' : 'hurt', muted);
        setRiderHp(runningHp);
        setGauge((g) => Math.min(100, g + 10));
        setBattleLog(
          isBeamBoss
            ? `${foe.species.jpName} fired BEAM (-${dmg} DMG)!${petLog}`
            : isVuln
            ? `PENALTY 2.5×! ${foe.species.jpName} slammed you for ${dmg} DMG!`
            : guarding
            ? `Blocked ${foe.species.jpName}! (-${dmg})`
            : `${foe.species.jpName} hit for ${dmg} DMG!`
        );

        if (runningHp <= 0) {
          sceneRef.current.riderDefeated = true;
          sceneRef.current.riderDeathProgress = 0.02;
          sceneRef.current.activeAura = null;
          sceneRef.current.shake = 1.4;
          sceneRef.current.flash = 0.55;
          sceneRef.current.flashColor = '#DC2626';
          sceneRef.current.particles.push(
            ...spawnParticles(56, 74, ['#FFD21E', '#EF4444', '#FFFFFF'], 22, 85)
          );
          playRpgSfx('defeat', muted);
          schedule(() => setScreen('defeat'), 1550);
          return;
        }
        schedule(() => stepAttack(idx + 1), 380);
      };

      schedule(() => stepAttack(0), 380);
    },
    [
      activePet.accentColor,
      activePet.beamAtk,
      activePet.beamColor,
      activePet.blockBonus,
      activePet.healPerTurn,
      activePet.isDragonPet,
      activePet.name,
      activeShieldBlockPct,
      equippedAura.defMult,
      muted,
      recordDefeats,
      riderMaxHp,
      schedule,
    ]
  );

  const applyFailedPenalty = useCallback(
    (reason: string, action: PendingAction) => {
      speakJapanese(action.prompt.speakText);
      setCombo(0);
      setVulnerable(true);
      vulnerableRef.current = true;
      setLastAnswerNote({
        ok: false,
        text: `${reason} Answer: ${action.prompt.answer} · Attack FAILED · 2.5× DMG taken!`,
      });
      sceneRef.current.popups.push({
        x: 56,
        y: 36,
        vy: -30,
        text: 'FAIL! 2.5x',
        color: '#EF4444',
        life: 1.0,
        maxLife: 1.0,
        big: true,
      });
      sceneRef.current.shake = 0.7;
      playRpgSfx('hurt', muted);
      setPendingAction(null);
      setCommandTab('main');
      setTurn('anim');
      setBattleLog(`${reason} Attack failed! Monsters now deal 2.5× DMG this wave!`);
      schedule(() => runEnemyTeamTurn(riderHp, false, true), 750);
    },
    [muted, riderHp, runEnemyTeamTurn, schedule]
  );

  const handleFailedPrompt = useCallback(
    (reason: string, action: PendingAction) => {
      speakJapanese(action.prompt.speakText);
      setTurn('review');
      setQuizReview({
        prompt: action.prompt,
        picked: null,
        isCorrect: false,
        reason,
        action,
      });
    },
    []
  );

  // Countdown timer on every question prompt (3.0s base + Emerald Gale Aura bonus!)
  useEffect(() => {
    if (screen !== 'battle' || turn !== 'prompt' || !pendingAction) return;
    setTimeLeftMs(activePromptDurationMs);
    const start = performance.now();
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, activePromptDurationMs - (performance.now() - start));
      setTimeLeftMs(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        handleFailedPrompt("TIME'S UP!", pendingAction);
      }
    }, 50);
    return () => window.clearInterval(interval);
  }, [screen, turn, pendingAction, handleFailedPrompt, activePromptDurationMs]);

  const triggerActionPrompt = useCallback(
    (kind: PendingAction['kind'], skill?: RiderSkill) => {
      if (turn !== 'player') return;
      playRpgSfx('select', muted);
      if (skill) {
        const cd = skillCooldowns[skill.id] || 0;
        if (cd > 0) {
          setBattleLog(`${skill.kanji} ${skill.name} masih Cooldown (${cd} giliran)!`);
          return;
        }
      }
      if (kind === 'skill' && skill && riderSp < skill.spCost) {
        setBattleLog(`Need ${skill.spCost} SP for ${skill.kanji} ${skill.name}!`);
        return;
      }
      if ((kind === 'ultimate' || kind === 'exclusive') && gauge < 100) {
        setBattleLog('Charge your Belt Gauge to 100% first!');
        return;
      }
      const isBossPrompt =
        waveRef.current >= activeStage.totalWaves ||
        sceneRef.current.enemies.some((e) => e.species.isBoss);
      const prompt = buildStagePrompt(activeStage, isBossPrompt);
      const totalSteps = kind === 'exclusive' || kind === 'ultimate' ? 2 : 1;
      setPendingAction({ kind, skill, prompt, step: 1, totalSteps });
      setTimeLeftMs(activePromptDurationMs);
      setLastAnswerNote(null);
      setTurn('prompt');
    },
    [activePromptDurationMs, activeStage, gauge, muted, riderSp, skillCooldowns, turn]
  );

  // Preview the 4-second pixelated Final Vent / Overdrive cutscene from the Glossary Book!
  const handlePreviewFinalVent = useCallback(
    (skillOverride?: RiderSkill) => {
      const ult =
        (skillOverride?.isExclusive ? skillOverride : null) ||
        RIDER_SKILLS.find((s) => s.id === selectedUltId) ||
        RIDER_SKILLS.find((s) => s.isExclusive) ||
        RIDER_SKILLS[0];
      const useSkull = /skull|void|nightmare|prison|tsukuyomi|noir|abyss|crow|shadow/i.test(
        `${ult.id} ${ult.name}`
      );
      const showcaseDragon = useSkull ? SKULL_DRAGON_3D_BOSS : OBSIDIA_DRAGON_3D_BOSS;
      finalVentAfterRef.current = null;
      setFinalVent({ skill: ult, enemy: showcaseDragon });
    },
    [selectedUltId]
  );

  // Epic in-arena full-body zoom-in Aura / Power-Up Buff (same arena background + 4.90s–9.30s audio!)
  const handleActivateAura = useCallback(() => {
    if (turn !== 'player' || auraActiveRef.current) return;
    setAuraActive(true);
    auraActiveRef.current = true;
    sceneRef.current.activeAura = equippedAura;
    sceneRef.current.buffPowerupDuration = 4.4;
    sceneRef.current.buffPowerupTimer = 4.4;
    sceneRef.current.shake = 1.0;
    sceneRef.current.flash = 0.52;
    sceneRef.current.flashColor = equippedAura.secondaryColor;
    sceneRef.current.particles.push(
      ...spawnParticles(
        56,
        74,
        [equippedAura.primaryColor, equippedAura.secondaryColor, equippedAura.lightningColor],
        36,
        118
      )
    );
    sceneRef.current.popups.push({
      x: 56,
      y: 34,
      vy: -24,
      text: 'POWER UP!',
      color: equippedAura.primaryColor,
      life: 1.5,
      maxLife: 1.5,
      big: true,
    });
    playBuffPowerupAudio(muted);
    playRpgSfx('lightning', muted);
    setBattleLog(`${equippedAura.name} ON until battle ends! ${equippedAura.jpName}`);
  }, [equippedAura, muted, turn]);

  const handleOpenDragonTransform = useCallback(() => {
    if (turn !== 'player' || dragonModeOpen) return;
    const living = sceneRef.current.enemies.filter((e) => !e.defeated);
    if (living.length === 0) return;
    playRpgSfx('henshin', muted);
    setDragonModeOpen(true);
    setBattleLog(
      `DRAGON FORM! Fly & stack ${TRANSFORM_DRAGONS[selectedDragonIdx].name} Cero (1→1000 DMG)!`
    );
  }, [dragonModeOpen, muted, selectedDragonIdx, turn]);

  const handleDragonTransformFinish = useCallback(
    (res: DragonTransformResult) => {
      setDragonModeOpen(false);
      setSelectedDragonIdx(res.activeDragonIndex);
      setRiderHp(res.playerHp);

      const newlyDefeated: MonsterSpecies[] = [];
      for (const updated of res.enemies) {
        const foe = sceneRef.current.enemies.find((e) => e.uid === updated.uid);
        if (!foe) continue;
        const wasAlive = !foe.defeated;
        foe.hp = updated.hp;
        if (updated.defeated && wasAlive) {
          foe.defeated = true;
          newlyDefeated.push(foe.species);
        }
      }
      setEnemiesUi([...sceneRef.current.enemies]);
      if (newlyDefeated.length > 0) {
        setSave((prev) => {
          const nextCounts = { ...prev.defeatedCounts };
          for (const sp of newlyDefeated) {
            nextCounts[sp.id] = (nextCounts[sp.id] || 0) + 1;
          }
          return { ...prev, defeatedCounts: nextCounts };
        });
      }

      const aliveAfter = sceneRef.current.enemies.filter((e) => !e.defeated);
      if (aliveAfter.length > 0 && (!sceneRef.current.selectedUid || !aliveAfter.some((a) => a.uid === sceneRef.current.selectedUid))) {
        sceneRef.current.selectedUid = aliveAfter[0].uid;
        setSelectedUid(aliveAfter[0].uid);
      }

      if (res.playerHp <= 0) {
        sceneRef.current.riderDefeated = true;
        sceneRef.current.riderDeathProgress = 0.02;
        sceneRef.current.activeAura = null;
        playRpgSfx('defeat', muted);
        setBattleLog('Defeated in Dragon Form...');
        schedule(() => setScreen('defeat'), 950);
        return;
      }

      if (aliveAfter.length === 0) {
        setBattleLog(
          `Dragon KO! Max Stack ${res.maxStackReached}/1000 · ${res.totalDamageDealt.toLocaleString()} DMG!`
        );
        finishSingleWaveVictory(
          activeStage,
          wave,
          sceneRef.current.enemies.map((e) => e.species),
          combo,
          750
        );
        return;
      }

      const dName = TRANSFORM_DRAGONS[res.activeDragonIndex].name;
      setBattleLog(
        `${dName} ended! Max Stack ${res.maxStackReached}/1000 · ${res.totalDamageDealt.toLocaleString()} DMG dealt.`
      );
      setTurn('player');
    },
    [activeStage, combo, muted, wave]
  );

  const handleGuard = useCallback(() => {
    if (turn !== 'player') return;
    playRpgSfx('guard', muted);
    const spGain = 24;
    const heal = Math.round(riderMaxHp * 0.14);
    const nextHp = Math.min(riderMaxHp, riderHp + heal);
    setRiderSp((s) => Math.min(riderMaxSp, s + spGain));
    setRiderHp(nextHp);
    setGauge((g) => Math.min(100, g + 18));
    sceneRef.current.riderGuard = true;
    sceneRef.current.popups.push({
      x: 56,
      y: 44,
      vy: -32,
      text: `+${heal} HP / +SP`,
      color: '#4ADE80',
      life: 0.85,
      maxLife: 0.85,
    });
    setBattleLog(`Guard! Recovered ${heal} HP & ${spGain} SP.`);
    runEnemyTeamTurn(nextHp, true);
  }, [muted, riderHp, riderMaxHp, riderMaxSp, runEnemyTeamTurn, turn]);

  const handleUsePotion = useCallback(() => {
    if (turn !== 'player' || potions <= 0) return;
    if (riderHp >= riderMaxHp) {
      setBattleLog('HP sudah penuh! Simpan Healing Potion untuk saat darurat.');
      return;
    }
    const heal = Math.max(20, Math.round(riderMaxHp * 0.45));
    const nextHp = Math.min(riderMaxHp, riderHp + heal);
    setPotions((p) => Math.max(0, p - 1));
    setRiderHp(nextHp);
    playRpgSfx('water', muted);
    sceneRef.current.flash = 0.25;
    sceneRef.current.flashColor = '#4ADE80';
    sceneRef.current.particles.push(
      ...spawnParticles(56, 72, ['#4ADE80', '#38BDF8', '#FFFFFF'], 16, 62)
    );
    sceneRef.current.popups.push({
      x: 56,
      y: 38,
      vy: -36,
      text: `POTION +${heal}!`,
      color: '#4ADE80',
      life: 1.05,
      maxLife: 1.05,
      big: true,
    });
    setBattleLog(`Healing Potion digunakan! Memulihkan +${heal} HP (sisa ${potions - 1}).`);
    runEnemyTeamTurn(nextHp, false);
  }, [muted, potions, riderHp, riderMaxHp, runEnemyTeamTurn, turn]);

  const toggleEquipUlt = useCallback(
    (ultId: string) => {
      playRpgSfx('select', muted);
      setEquippedUltIds((prev) => {
        let next: string[];
        if (prev.includes(ultId)) {
          if (prev.length <= 1) {
            setBattleLog('Minimal 1 Overdrive harus terpasang!');
            return prev;
          }
          next = prev.filter((id) => id !== ultId);
        } else {
          if (prev.length >= MAX_EQUIPPED_ULTS) {
            setBattleLog(`Slot penuh (${MAX_EQUIPPED_ULTS}/${MAX_EQUIPPED_ULTS})! Lepas salah satu dulu.`);
            return prev;
          }
          next = [...prev, ultId];
        }
        try {
          window.localStorage.setItem(EQUIPPED_ULTS_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
    },
    [muted]
  );

  const executeResolvedCorrect = useCallback(
    (action: PendingAction) => {
      // Overdrive requires 2 consecutive correct Jukugo answers!
      if (action.step < action.totalSteps) {
        playRpgSfx('crit', muted);
        const isBossPrompt =
          waveRef.current >= activeStage.totalWaves ||
          sceneRef.current.enemies.some((e) => e.species.isBoss);
        let nextPrompt = buildStagePrompt(activeStage, isBossPrompt);
        for (let tries = 0; tries < 5 && nextPrompt.question === action.prompt.question; tries++) {
          nextPrompt = buildStagePrompt(activeStage, isBossPrompt);
        }
        setLastAnswerNote({
          ok: true,
          text: `CHECK ${action.step}/${action.totalSteps} OK! ${action.prompt.question} = ${action.prompt.answer} — Next!`,
        });
        setPendingAction({
          ...action,
          prompt: nextPrompt,
          step: action.step + 1,
        });
        setTimeLeftMs(activePromptDurationMs);
        setTurn('prompt');
        setBattleLog(`OVERDRIVE LOCK ${action.step}/${action.totalSteps}! Answer question ${action.step + 1}/${action.totalSteps}!`);
        return;
      }

      setLastAnswerNote({
        ok: true,
        text: `CRITICAL! ${action.prompt.question} = ${action.prompt.answer}`,
      });

      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const auraOn = auraActiveRef.current;
      const critMult =
        1.25 +
        activeWeapon.critBonus * 0.6 +
        activePet.critBonus * 0.5 +
        (auraOn ? equippedAura.critBonus : 0);
      const auraAtkMult = auraOn ? equippedAura.atkMult : 1;
      const auraSkillMult = auraOn ? equippedAura.skillMult : 1;
      const effectiveAtk = Math.round(computedAtk * auraAtkMult);
      const s = sceneRef.current;

      const living = s.enemies.filter((e) => !e.defeated);
      const primaryTarget = living.find((e) => e.uid === selectedUid) || living[0];
      if (!primaryTarget) return;

      let nextRiderHp = riderHp;
      if (activePet.healOnCorrect > 0 && nextRiderHp < riderMaxHp) {
        const petHeal = Math.min(riderMaxHp - nextRiderHp, activePet.healOnCorrect);
        nextRiderHp += petHeal;
        setRiderHp(nextRiderHp);
        s.popups.push({
          x: 28,
          y: 56,
          vy: -26,
          text: `+${petHeal} HP`,
          color: '#4ADE80',
          life: 0.85,
          maxLife: 0.85,
        });
      }
      const defeatedThisHit: string[] = [];

      const applyHit = (enemy: ActiveEnemyVisual, dmgAmount: number, color: string, big = false) => {
        enemy.hp = Math.max(0, enemy.hp - dmgAmount);
        enemy.hurt = 1;
        s.popups.push({
          x: enemy.x,
          y: enemy.y - 26,
          vy: -42,
          text: big ? `CRIT ${dmgAmount}!` : `${dmgAmount}`,
          color,
          life: 0.92,
          maxLife: 0.92,
          big,
        });
        if (enemy.hp <= 0 && !enemy.defeated) {
          enemy.defeated = true;
          defeatedThisHit.push(enemy.species.id);
          s.particles.push(
            ...spawnParticles(
              enemy.x,
              enemy.y,
              [enemy.species.primaryColor, '#FFD21E', '#FFFFFF'],
              14,
              72
            )
          );
        }
      };

      const wStyle = activeWeapon.weaponStyle || 'sword_1h';
      const isBow = wStyle === 'bow' || wStyle === 'eye_bow';
      const isSpear = wStyle === 'spear' || wStyle === 'trident';

      s.riderLunge = isBow ? 0 : 1;
      s.riderLungeX = primaryTarget.x;
      s.shake = isBow ? 0.65 : 1.0;
      s.flash = isBow ? 0.22 : 0.36;

      if (action.kind === 'basic') {
        const isDual =
          !isBow &&
          !isSpear &&
          (activeWeapon.mode === 'dual' ||
            activeWeapon.mode === 'thunder' ||
            activeWeapon.mode === 'bait_dual');
        const dmg = Math.round(effectiveAtk * critMult * (isDual ? 1.12 : isBow ? 1.08 : 1));
        s.flashColor = isBow
          ? activeWeapon.bladeRightColor
          : isDual
          ? '#38BDF8'
          : '#FFD21E';
        s.fx = {
          element: isBow ? 'arrow' : isSpear ? 'spear_thrust' : isDual ? 'dual' : 'slash',
          kanji: isBow ? '矢' : isSpear ? '槍' : isDual ? '双' : undefined,
          color: isBow || isSpear ? activeWeapon.bladeLeftColor : '#D97706',
          accent: isBow || isSpear ? activeWeapon.bladeRightColor : '#FEF08A',
          timer: isBow ? 0.48 : 0.44,
          duration: isBow ? 0.48 : 0.44,
          targets: [{ x: primaryTarget.x, y: primaryTarget.y }],
        };
        applyHit(primaryTarget, dmg, isBow ? activeWeapon.bladeRightColor : '#FFD21E', true);
        playRpgSfx(isDual ? 'dualSlash' : 'slash', muted);
        playRpgSfx('crit', muted);
        const spPlus = 12 + (auraOn ? equippedAura.spRegenBonus : 0);
        setRiderSp((sp) => Math.min(riderMaxSp, sp + spPlus));
        setGauge((g) => Math.min(100, g + 25 + activePet.gaugeBonus));
        setBattleLog(
          isBow
            ? `${activeWeapon.name} fires an arrow! ${dmg} DMG to ${primaryTarget.species.jpName}.`
            : `${activeWeapon.name}! ${dmg} DMG to ${primaryTarget.species.jpName}.`
        );
      } else if (action.kind === 'skill' && action.skill) {
        const sk = action.skill;
        setRiderSp((sp) => Math.max(0, sp - sk.spCost + (auraOn ? equippedAura.spRegenBonus : 0)));
        s.flashColor = sk.accent;

        if (sk.isCombo && sk.comboKind) {
          s.shake = 1.45;
          s.flash = 0.5;
          s.fx = {
            element: sk.comboKind,
            kanji: sk.kanji,
            color: sk.color,
            accent: sk.accent,
            timer: 0.92,
            duration: 0.92,
            targets: living.map((e) => ({ x: e.x, y: e.y })),
          };
          for (const en of living) {
            const weakMult = en.species.weakness === sk.element ? 1.32 : 1;
            const dmg = Math.round(effectiveAtk * auraSkillMult * sk.power * critMult * weakMult);
            applyHit(en, dmg, weakMult > 1 ? '#FFD21E' : sk.accent, true);
            if (sk.comboKind === 'shinryu') {
              en.rooted = true;
            }
            s.particles.push(
              ...spawnParticles(
                en.x,
                en.y,
                [sk.color, sk.secondaryColor || sk.accent, '#FFFFFF'],
                12,
                78
              )
            );
          }
          if (sk.comboKind === 'shinryu') {
            nextRiderHp = Math.min(riderMaxHp, riderHp + 24);
            setRiderHp(nextRiderHp);
            setBattleLog(`${sk.kanji} ${sk.name}! Rooted all ${living.length} foes & +24 HP!`);
          } else {
            setBattleLog(`COMBO ${sk.kanji} ${sk.name}! Swept all ${living.length} foes!`);
          }
          playRpgSfx(
            sk.comboKind === 'enpuu'
              ? 'fire'
              : sk.comboKind === 'raiu'
              ? 'lightning'
              : sk.comboKind === 'shinryu'
              ? 'wood'
              : 'water',
            muted
          );
          playRpgSfx('crit', muted);
        } else if (sk.element === 'water' || sk.element === 'wind') {
          s.fx = {
            element: sk.element,
            kanji: sk.kanji,
            color: sk.color,
            accent: sk.accent,
            timer: 0.65,
            duration: 0.65,
            targets: living.map((e) => ({ x: e.x, y: e.y })),
          };
          for (const en of living) {
            const weakMult = sk.element === en.species.weakness ? 1.32 : 1;
            const dmg = Math.round(effectiveAtk * auraSkillMult * sk.power * critMult * weakMult);
            applyHit(en, dmg, weakMult > 1 ? '#FFD21E' : sk.accent, true);
          }
          setBattleLog(`${sk.kanji} ${sk.name}! Swept ALL ${living.length} foes!`);
        } else if (sk.element === 'river') {
          const hitTargets: { x: number; y: number }[] = [];
          for (let h = 0; h < 3; h++) {
            const alive = s.enemies.filter((e) => !e.defeated);
            if (alive.length === 0) break;
            const pick = alive[h % alive.length];
            const weakMult = pick.species.weakness === 'river' ? 1.32 : 1;
            applyHit(
              pick,
              Math.round(effectiveAtk * auraSkillMult * sk.power * 0.62 * critMult * weakMult),
              '#93C5FD',
              true
            );
            hitTargets.push({ x: pick.x, y: pick.y });
          }
          s.fx = {
            element: 'river',
            kanji: '川',
            color: sk.color,
            accent: sk.accent,
            timer: 0.65,
            duration: 0.65,
            targets: hitTargets,
          };
          setBattleLog('川 River Rush! 3 rushing current strikes!');
        } else if (sk.element === 'fire') {
          const weakMain = primaryTarget.species.weakness === 'fire' ? 1.32 : 1;
          const mainDmg = Math.round(effectiveAtk * auraSkillMult * sk.power * critMult * weakMain);
          applyHit(primaryTarget, mainDmg, '#FEF08A', true);
          for (const sp of living.filter((e) => e.uid !== primaryTarget.uid)) {
            applyHit(sp, Math.round(mainDmg * 0.45), '#FB923C', false);
          }
          s.fx = {
            element: 'fire',
            kanji: '火',
            color: sk.color,
            accent: sk.accent,
            timer: 0.65,
            duration: 0.65,
            targets: living.map((e) => ({ x: e.x, y: e.y })),
          };
          setBattleLog(`火 Flame Slash! ${mainDmg} DMG + ember splash!`);
        } else {
          const weakMult = primaryTarget.species.weakness === 'wood' ? 1.32 : 1;
          const dmg = Math.round(effectiveAtk * auraSkillMult * sk.power * critMult * weakMult);
          primaryTarget.rooted = true;
          applyHit(primaryTarget, dmg, '#86EFAC', true);
          nextRiderHp = Math.min(riderMaxHp, riderHp + 20);
          setRiderHp(nextRiderHp);
          s.fx = {
            element: 'wood',
            kanji: '木',
            color: sk.color,
            accent: sk.accent,
            timer: 0.65,
            duration: 0.65,
            targets: [{ x: primaryTarget.x, y: primaryTarget.y }],
          };
          setBattleLog(`木 Root Bind! ${dmg} DMG · rooted foe & +20 HP!`);
        }
        // Apply skill status effect & cooldown
        const skMeta = getEffectiveSkillMeta(sk);
        if (skMeta.cooldown > 0) {
          setSkillCooldowns((prev) => ({ ...prev, [sk.id]: skMeta.cooldown }));
        }
        if (skMeta.statusEffect === 'burn') {
          const turns = skMeta.statusTurns || 3;
          const targetsHit = sk.element === 'fire' ? living : [primaryTarget];
          for (const en of targetsHit) {
            if (!en.defeated) {
              en.burnTurns = Math.max(en.burnTurns || 0, turns);
            }
          }
        } else if (skMeta.statusEffect === 'blind') {
          const turns = skMeta.statusTurns || 2;
          for (const en of living) {
            if (!en.defeated) en.blindTurns = Math.max(en.blindTurns || 0, turns);
          }
        } else if (skMeta.statusEffect === 'stun') {
          const turns = skMeta.statusTurns || 2;
          primaryTarget.stunTurns = Math.max(primaryTarget.stunTurns || 0, turns);
        } else if (skMeta.statusEffect === 'confusion') {
          const turns = skMeta.statusTurns || 2;
          primaryTarget.confusionTurns = Math.max(primaryTarget.confusionTurns || 0, turns);
        } else if (skMeta.statusEffect === 'drain') {
          const drainAmt = Math.max(4, Math.round(riderMaxHp * ((skMeta.statusValue || 4) / 100)));
          nextRiderHp = Math.min(riderMaxHp, nextRiderHp + drainAmt);
          setRiderHp(nextRiderHp);
          s.popups.push({
            x: 56,
            y: 38,
            vy: -32,
            text: `DRAIN +${drainAmt}`,
            color: '#4ADE80',
            life: 0.95,
            maxLife: 0.95,
          });
        }
        if (!sk.isCombo) {
          playRpgSfx(
            sk.element === 'fire'
              ? 'fire'
              : sk.element === 'water'
              ? 'water'
              : sk.element === 'river'
              ? 'river'
              : sk.element === 'wood'
              ? 'wood'
              : 'wind',
            muted
          );
        }
        setGauge((g) => Math.min(100, g + 26 + activePet.gaugeBonus));
      } else if (action.kind === 'exclusive' || action.kind === 'ultimate') {
        const equippedPool = RIDER_SKILLS.filter(
          (x) => x.isExclusive && equippedUltIds.includes(x.id)
        );
        const allUlts = equippedPool.length > 0 ? equippedPool : RIDER_SKILLS.filter((x) => x.isExclusive);
        const readyUlts = allUlts.filter((x) => (skillCooldowns[x.id] || 0) <= 0);
        const usablePool = readyUlts.length > 0 ? readyUlts : allUlts;
        let ult = action.skill;
        if (!ult && randomOverdrive && usablePool.length > 0) {
          const pool =
            usablePool.length > 1
              ? usablePool.filter((x) => x.id !== lastRandomUltIdRef.current)
              : usablePool;
          ult = pool[Math.floor(Math.random() * pool.length)];
          lastRandomUltIdRef.current = ult.id;
          setSelectedUltId(ult.id);
        }
        if (!ult) {
          ult =
            RIDER_SKILLS.find((x) => x.id === selectedUltId) ||
            RIDER_SKILLS.find((x) => x.id === 'skill-exclusive-nbolt')!;
        }
        const ultMeta = getEffectiveSkillMeta(ult);
        if (ultMeta.cooldown > 0) {
          setSkillCooldowns((prev) => ({ ...prev, [ult.id]: ultMeta.cooldown }));
        }
        setGauge(0);
        setRiderSp((sp) => Math.max(0, sp - (action.kind === 'exclusive' ? 16 : 0)));
        setPendingAction(null);
        setCommandTab('main');
        setTurn('anim');
        setBattleLog(`FINAL VENT!! ${ult.kanji} ${ult.name.toUpperCase()}!!`);

        // Play the full 4-second unique pixelated Overdrive cutscene FIRST, then apply damage & status aftermath!
        finalVentAfterRef.current = () => {
          s.fx = null;
          s.shake = 0.85;
          s.flash = 0.42;
          s.flashColor = ult.accent;
          const hitsDefeated: string[] = [];
          let updatedRiderHp = nextRiderHp;

          if (ultMeta.statusEffect === 'heal_full') {
            const pct = 0.7 + Math.random() * 0.3;
            const healAmt = Math.max(25, Math.round(riderMaxHp * pct));
            updatedRiderHp = Math.min(riderMaxHp, updatedRiderHp + healAmt);
            setRiderHp(updatedRiderHp);
            s.particles.push(
              ...spawnParticles(56, 72, ['#38BDF8', '#7DD3FC', '#E0F2FE', '#FFFFFF'], 24, 78)
            );
            s.popups.push({
              x: 56,
              y: 34,
              vy: -36,
              text: `REFRESH +${healAmt}!`,
              color: '#38BDF8',
              life: 1.15,
              maxLife: 1.15,
              big: true,
            });
            setBattleLog(`${ult.kanji} ${ult.name}! Memulihkan +${healAmt} HP (${Math.round(pct * 100)}%)!`);
          } else if (ultMeta.statusEffect === 'drain') {
            const drainAmt = Math.max(6, Math.round(riderMaxHp * ((ultMeta.statusValue || 4) / 100)));
            updatedRiderHp = Math.min(riderMaxHp, updatedRiderHp + drainAmt);
            setRiderHp(updatedRiderHp);
            s.particles.push(
              ...spawnParticles(56, 72, ['#4ADE80', '#FEF08A', '#FFFFFF'], 16, 60)
            );
            s.popups.push({
              x: 56,
              y: 36,
              vy: -34,
              text: `DRAIN +${drainAmt}!`,
              color: '#4ADE80',
              life: 1.05,
              maxLife: 1.05,
              big: true,
            });
          }

          for (const en of living) {
            const weakBoost =
              ult.element !== 'none' && en.species.weakness === ult.element ? 1.32 : 1.0;
            const dmg = Math.round(
              effectiveAtk * auraSkillMult * ult.power * critMult * weakBoost
            );
            en.hp = Math.max(0, en.hp - dmg);
            en.hurt = 1;
            if (ultMeta.statusEffect === 'blind') {
              en.blindTurns = Math.max(en.blindTurns || 0, ultMeta.statusTurns || 2);
              s.popups.push({
                x: en.x,
                y: en.y - 42,
                vy: -26,
                text: `BLIND -${ultMeta.statusValue || 20}%`,
                color: '#C084FC',
                life: 1.05,
                maxLife: 1.05,
              });
            } else if (ultMeta.statusEffect === 'stun') {
              en.stunTurns = Math.max(en.stunTurns || 0, ultMeta.statusTurns || 2);
              s.popups.push({
                x: en.x,
                y: en.y - 42,
                vy: -26,
                text: 'STUNNED!',
                color: '#E879F9',
                life: 1.05,
                maxLife: 1.05,
              });
            } else if (ultMeta.statusEffect === 'confusion') {
              en.confusionTurns = Math.max(en.confusionTurns || 0, ultMeta.statusTurns || 2);
              s.popups.push({
                x: en.x,
                y: en.y - 42,
                vy: -26,
                text: 'CONFUSED!',
                color: '#F472B6',
                life: 1.05,
                maxLife: 1.05,
              });
            } else if (ultMeta.statusEffect === 'burn') {
              en.burnTurns = Math.max(en.burnTurns || 0, ultMeta.statusTurns || 3);
            }
            s.popups.push({
              x: en.x,
              y: en.y - 26,
              vy: -42,
              text: `CRIT ${dmg}!`,
              color: ult.accent,
              life: 1.0,
              maxLife: 1.0,
              big: true,
            });
            if (en.hp <= 0 && !en.defeated) {
              en.defeated = true;
              hitsDefeated.push(en.species.id);
            }
            s.particles.push(
              ...spawnParticles(
                en.x,
                en.y,
                [ult.color, ult.secondaryColor || ult.accent, '#FFFFFF'],
                18,
                84
              )
            );
          }
          if (hitsDefeated.length > 0) recordDefeats(hitsDefeated);
          playRpgSfx('crit', muted);

          const left = s.enemies.filter((e) => !e.defeated);
          setEnemiesUi([...s.enemies]);
          setSelectedUid(left[0]?.uid || null);
          if (left.length === 0) {
            finishSingleWaveVictory(
              activeStage,
              wave,
              s.enemies.map((e) => e.species),
              nextCombo,
              720
            );
          } else {
            schedule(() => runEnemyTeamTurn(updatedRiderHp, false), 720);
          }
        };

        setFinalVent({ skill: ult, enemy: primaryTarget.species });
        return;
      } else {
        setGauge(0);
        s.flashColor = '#FEF08A';
        s.fx = {
          element: 'kick',
          kanji: '電',
          color: '#D97706',
          accent: '#FFFFFF',
          timer: 0.75,
          duration: 0.75,
          targets: [{ x: primaryTarget.x, y: primaryTarget.y }],
        };
        const dmg = Math.round(effectiveAtk * auraSkillMult * 1.75 * critMult);
        applyHit(primaryTarget, dmg, '#FFD21E', true);
        playRpgSfx('lightning', muted);
        setBattleLog(`Spark Kick! ${dmg} DMG!`);
      }

      if (defeatedThisHit.length > 0) recordDefeats(defeatedThisHit);

      const remaining = s.enemies.filter((e) => !e.defeated);
      setEnemiesUi([...s.enemies]);
      setSelectedUid(remaining[0]?.uid || null);
      setPendingAction(null);
      setCommandTab('main');
      setTurn('anim');

      const waitMs = action.skill?.isCombo ? 1050 : 820;
      if (remaining.length === 0) {
        finishSingleWaveVictory(
          activeStage,
          wave,
          s.enemies.map((e) => e.species),
          nextCombo,
          waitMs
        );
      } else {
        schedule(() => runEnemyTeamTurn(nextRiderHp, false), waitMs);
      }
    },
    [
      activePet.critBonus,
      activePet.gaugeBonus,
      activePet.healOnCorrect,
      activePromptDurationMs,
      activeStage,
      activeWeapon.critBonus,
      activeWeapon.mode,
      activeWeapon.name,
      combo,
      computedAtk,
      equippedAura.atkMult,
      equippedAura.critBonus,
      equippedAura.skillMult,
      equippedAura.spRegenBonus,
      equippedUltIds,
      muted,
      randomOverdrive,
      recordDefeats,
      riderHp,
      riderMaxHp,
      riderMaxSp,
      runEnemyTeamTurn,
      schedule,
      selectedUid,
      selectedUltId,
      skillCooldowns,
      wave,
    ]
  );

  const resolvePlayerAnswer = useCallback(
    (picked: string) => {
      if (!pendingAction || turn !== 'prompt') return;
      const isCorrect = picked === pendingAction.prompt.answer;
      speakJapanese(pendingAction.prompt.speakText);
      setTurn('review');
      setQuizReview({
        prompt: pendingAction.prompt,
        picked,
        isCorrect,
        reason: isCorrect ? undefined : 'SALAH!',
        action: pendingAction,
      });
    },
    [pendingAction, turn]
  );

  const handleContinueQuizReview = useCallback(() => {
    if (!quizReview) return;
    const rev = quizReview;
    setQuizReview(null);
    if (!rev.isCorrect) {
      applyFailedPenalty(rev.reason || 'SALAH!', rev.action);
    } else {
      executeResolvedCorrect(rev.action);
    }
  }, [applyFailedPenalty, executeResolvedCorrect, quizReview]);

  // Hands-free Voice Command Parser!
  const handleVoiceTranscript = useCallback(
    (raw: string) => {
      const text = raw.trim().toLowerCase();
      if (!text) return;
      setLastSpoken(raw.trim());

      if (turn === 'prompt' && pendingAction) {
        const hit = pendingAction.prompt.options.find(
          (opt) => text.includes(opt.toLowerCase()) || opt.toLowerCase() === text
        );
        if (hit) resolvePlayerAnswer(hit);
        return;
      }

      if (turn !== 'player') return;

      const castSkillById = (id: string) => {
        const sk = RIDER_SKILLS.find((s) => s.id === id);
        if (!sk) return;
        if (sk.isExclusive) {
          setRandomOverdrive(false);
          setSelectedUltId(sk.id);
          if (gauge < 100) {
            playRpgSfx('select', muted);
            setBattleLog(`Selected Overdrive: ${sk.kanji} ${sk.name} (Random OFF · Belt ${gauge}%/100%).`);
            return;
          }
        }
        triggerActionPrompt(sk.isExclusive ? 'exclusive' : 'skill', sk);
      };

      // 1) Explicit "overdrive + [judul nama overdrive]" — direct selection, NO randomization!
      const odPrefixMatch = text.match(/^(?:over\s*drive|overdrive|final\s*vent|ultimate)\s+(.+)$/i);
      if (odPrefixMatch) {
        const directUlt = findOverdriveSkillByVoice(odPrefixMatch[1]);
        if (directUlt) {
          castSkillById(directUlt.id);
          return;
        }
      }

      // 2) Explicit "aura" voice command
      if (/^(?:aura|aura on|aura buff|activate aura|nyalakan aura|aktifkan aura|buff aura)\b|\baura\b|オーラ/.test(text)) {
        handleActivateAura();
        return;
      }

      if (/hands of nightmare|akumu no te|悪夢の手|nightmare hand/.test(text)) castSkillById('ult-hands-of-nightmare');
      else if (/chain of prison|prison realm|gokumon|獄門鎖陣/.test(text)) castSkillById('ult-chain-of-prison-realm');
      else if (/water refresh|suiyu|水癒覚醒|heal water/.test(text)) castSkillById('ult-water-refresh');
      else if (/portal armada|seimon kantai|星門艦隊/.test(text)) castSkillById('ult-astral-portal-armada');
      else if (/solar ring|nichirin enzan|日輪焔斬/.test(text)) castSkillById('ult-solar-ring-slash');
      else if (/azure icicle|13 icicle|26 icicle|juusan hyouchuu|nijuuroku hyouryuu|十三氷柱|二十六氷龍/.test(text)) castSkillById('ult-azure-icicle-13');
      else if (/phantom trio|genei sansen|幻影三閃/.test(text)) castSkillById('ult-phantom-trio-blink');
      else if (/obsidian bull|bull dragon|obsidian dragon|kokuyou gyuuryuu|黒曜牛龍/.test(text)) castSkillById('ult-obsidian-bull-dragon');
      else if (/solar wyvern|youryuumon|陽龍門/.test(text)) castSkillById('ult-pdragon-solar');
      else if (/abyss leviathan|kairyuumon|海龍門/.test(text)) castSkillById('ult-pdragon-abyss');
      else if (/volt hydra|rairyuumon|雷龍門/.test(text)) castSkillById('ult-pdragon-storm');
      else if (/emerald zephyr|fuuryuumon|風龍門/.test(text)) castSkillById('ult-pdragon-emerald');
      else if (/terra behemoth|ganryuumon|岩龍門/.test(text)) castSkillById('ult-pdragon-titan');
      else if (/glacier seraph|hyouryuumon|氷龍門/.test(text)) castSkillById('ult-pdragon-glacier');
      else if (/void bone|gairyuumon|骸龍門/.test(text)) castSkillById('ult-pdragon-void');
      else if (/mecha bahamut|kiryuumon|機龍門/.test(text)) castSkillById('ult-pdragon-mecha');
      else if (/sakura ryujin|ouryuumon|桜龍門/.test(text)) castSkillById('ult-pdragon-sakura');
      else if (/prismatic omega|haryuumon|覇龍門/.test(text)) castSkillById('ult-pdragon-omega');
      else if (/zolda|giga arsenal|artillery|kikouhouou|機鋼砲王|robot/.test(text)) castSkillById('ult-zolda-artillery');
      else if (/portal dragon|dragon portal|grimoire|ryuumonhou|龍門砲/.test(text)) castSkillById('ult-portal-dragon');
      else if (/five dragon|wing slash|goryuu|5 naga|lima naga|五龍翼閃/.test(text)) castSkillById('ult-five-dragon-wing-slash');
      else if (/cero|zero espada|espada|oscuras|虚閃/.test(text)) castSkillById('ult-cero-espada');
      else if (/kage bunshin|shadow clone|bunshin|影分身/.test(text)) castSkillById('ult-kage-bunshin-barrage');
      else if (/byakugan|kaiten|twister|八卦回天/.test(text)) castSkillById('ult-byakugan-twister');
      else if (/compass|akaza|demon fist|破壊殺/.test(text)) castSkillById('ult-compass-demon-fist');
      else if (/spirit bomb|genkidama|元気玉/.test(text)) castSkillById('ult-spirit-bomb-galaxy');
      else if (/king crimson|time erase|時間消去/.test(text)) castSkillById('ult-king-crimson-erase');
      else if (/bajrang|colossus fist|猿神/.test(text)) castSkillById('ult-gum-gum-bajrang');
      else if (/orbital|icbm|missile swarm|軌道衛星/.test(text)) castSkillById('ult-orbital-icbm-swarm');
      else if (/arise|shadow monarch|影軍団/.test(text)) castSkillById('ult-shadow-monarch-arise');
      else if (/atomic|nightfall|紫紺原子/.test(text)) castSkillById('ult-atomic-purple-flare');
      else if (/celestial|starblade|天星聖剣/.test(text)) castSkillById('ult-celestial-meteor-sword');
      else if (/judgement|babylon|golden gate|黄金鎖/.test(text)) castSkillById('ult-chain-judgement-gate');
      else if (/sonic boom|mach 10|音速/.test(text)) castSkillById('ult-sonic-boom-overdrive');
      else if (/crimson eclipse|eclipse phantom|紅蓮蝕/.test(text)) castSkillById('ult-crimson-flare-eclipse');
      else if (/planetary|chibaku|地爆天星/.test(text)) castSkillById('ult-planetary-devastation');
      else if (/final flash|終極閃光/.test(text)) castSkillById('ult-final-flash-3d');
      else if (/starburst|blade gate|星爆連斬|dimension blade/.test(text)) castSkillById('ult-starburst-gate');
      else if (/getsuga|月牙天衝/.test(text)) castSkillById('ult-getsuga-tensho');
      else if (/ishida|licht regen|quincy|光之雨矢/.test(text)) castSkillById('ult-ishida-arrow');
      else if (/shinji|hirako|sakashima|逆様/.test(text)) castSkillById('ult-shinji-bankai');
      else if (/ora|starlight fist|星塵連打/.test(text)) castSkillById('ult-ora-barrage');
      else if (/fatality|subzero|cryo shatter|極寒処刑/.test(text)) castSkillById('ult-subzero-fatality');
      else if (/united states|plus ultra|all might|合衆国粉砕/.test(text)) castSkillById('ult-united-states-smash');
      else if (/unlimited void|gojo|muryou|無量空処/.test(text)) castSkillById('ult-unlimited-void');
      else if (/flying raijin|hiraishin|minato|飛雷神/.test(text)) castSkillById('ult-thunder-god-flash');
      else if (/excalibur|caliburn|saber|誓約勝利剣/.test(text)) castSkillById('ult-excalibur-caliburn');
      else if (/matrix|bullet time|弾丸時間/.test(text)) castSkillById('ult-matrix-bullet-time');
      else if (/tsunami|ootsunami|大津波|ombak/.test(text)) castSkillById('ult-tsunami');
      else if (/wind chop|great wind|taifuuzan|大風斬/.test(text)) castSkillById('ult-great-wind-chop');
      else if (/hellfire|cinder|goukakai|業火灰|abu/.test(text)) castSkillById('ult-hellfire-ash');
      else if (/orbit stone|sengan|旋岩雨|batu berputar/.test(text)) castSkillById('ult-rock-orbit-barrage');
      else if (/glacier dragon|hyouryuudan|氷龍断/.test(text)) castSkillById('ult-glacier-dragon-slash');
      else if (/kirin|麒麟雷/.test(text)) castSkillById('ult-kirin');
      else if (/dragon rider|sky dragon|naik naga|龍騎斬|ryuuki zan/.test(text)) castSkillById('ult-dragon-rider-slash');
      else if (/volt tempest|lightning barrage|jinrai|迅雷嵐/.test(text)) castSkillById('ult-lightning-barrage');
      else if (/call of rai|raijin|雷神降/.test(text)) castSkillById('ult-rai-summon');
      else if (/flash bisect|sendan|閃断|bisect/.test(text)) castSkillById('ult-flash-bisect');
      else if (/thunder pillar|raichuu|雷柱/.test(text)) castSkillById('ult-thunder-pillar');
      else if (/voltaic|rail dash|denkou geki|電光撃/.test(text)) castSkillById('ult-volt-chariot');
      else if (/twin palm|palm crush|soushou|双掌圧/.test(text)) castSkillById('ult-twin-palm-crush');
      else if (/earth smash|chiretsu|地裂撃|fissure/.test(text)) castSkillById('ult-earth-smash');
      else if (/golem|kyogan|巨岩像/.test(text)) castSkillById('ult-golem-charge');
      else if (/boulder rain|rakuseki|落石嵐|rock rain/.test(text)) castSkillById('ult-boulder-rain');
      else if (/terra spike|earth spike|chisou|地槍陣/.test(text)) castSkillById('ult-earth-spikes');
      else if (/ultimate dragon|kyuukyoku|究極/.test(text)) castSkillById('ult-ultimate-dragon');
      else if (/susanoo|守護/.test(text)) castSkillById('ult-susanoo');
      else if (/chidori|千鳥|lightning blade/.test(text)) castSkillById('ult-chidori');
      else if (/magma|youken|熔拳/.test(text)) castSkillById('ult-magma-punch');
      else if (/senjin|千刃|blade storm|thousand blade/.test(text)) castSkillById('ult-blade-storm');
      else if (/tatsumaki|竜巻|cyclone|tornado/.test(text)) castSkillById('ult-cyclone');
      else if (/purple|murasaki|虚紫|hollow/.test(text)) castSkillById('ult-hollow-purple');
      else if (/shrine|fukuma|伏魔|malevolent/.test(text)) castSkillById('ult-shrine');
      else if (/acid|dokuun|毒雲/.test(text)) castSkillById('ult-acid-cloud');
      else if (/genjutsu|幻瞳/.test(text)) castSkillById('ult-genjutsu');
      else if (/rasen|双螺|spiral orb/.test(text)) castSkillById('ult-twin-rasengan');
      else if (/white dragon|hakuryuu|白龍/.test(text)) castSkillById('ult-white-dragon');
      else if (/inferno palm|gouka|業火/.test(text)) castSkillById('ult-inferno-palm');
      else if (/ryuki|ryuuki|龍騎|dragon kick/.test(text)) castSkillById('ult-ryuki-vent');
      else if (/yami|やみ|闇|dark|eclipse|kegelapan/.test(text)) castSkillById('ult-darkness');
      else if (/tsuki|つき|月|moon|sabit/.test(text)) castSkillById('ult-moon');
      else if (/taiyou|たいよう|日輪|sun|matahari|solar/.test(text)) castSkillById('ult-sun');
      else if (/honoo|ほのお|炎呼|flame breath|nafas api/.test(text)) castSkillById('ult-flame-breath');
      else if (/raikoku|らいこく|雷呼|thunder breath|nafas petir/.test(text)) castSkillById('ult-thunder-breath');
      else if (/senkou|せんこう|閃呼|flash breath|nafas kilat/.test(text)) castSkillById('ult-flash-breath');
      else if (/kosei|こせい|個性|quirk|smash/.test(text)) castSkillById('ult-quirk');
      else if (/kame|かめ|亀波|wave beam/.test(text)) castSkillById('ult-kamehame');
      else if (/meteor|ryuusei|りゅうせい|星墜|bintang/.test(text)) castSkillById('ult-meteor');
      else if (/hyouryuu|ひょうりゅう|氷龍|ice|frost|blizzard/.test(text)) castSkillById('ult-ice');
      else if (/enpuu|えんぷう|炎風|inferno|gale/.test(text)) castSkillById('skill-combo-enpuu');
      else if (/raiu|らいう|嵐雷|storm/.test(text)) castSkillById('skill-combo-raiu');
      else if (/shinryu|しんりゅう|森川|verdant|bloom/.test(text)) castSkillById('skill-combo-shinryu');
      else if (/jouki|じょうき|蒸気|steam|mirage/.test(text)) castSkillById('skill-combo-jouki');
      else if (/kawa|かわ|川|river/.test(text)) castSkillById('skill-kawa');
      else if (/mizu|みず|水|water/.test(text)) castSkillById('skill-mizu');
      else if (/kaze|かぜ|風|wind/.test(text)) castSkillById('skill-kaze');
      else if (/(^|\s)hi(\s|$)|ひ|火|fire|flame/.test(text)) castSkillById('skill-hi');
      else if (/(^|\s)ki(\s|$)|き|木|wood|tree/.test(text)) castSkillById('skill-ki');
      else if (/ikazuchi|いかずち|雷|thunder|bolt|overdrive|den/.test(text)) {
        if (gauge >= 100) {
          triggerActionPrompt('exclusive');
        } else {
          setBattleLog(`Belt ${gauge}% — need 100% for Overdrive!`);
        }
      } else if (/super|power up|henshin/.test(text)) handleActivateAura();
      else if (/dragon|transform|ドラゴン|変身|へんしん/.test(text)) handleOpenDragonTransform();
      else if (/guard|defend|block|まも|ガード/.test(text)) handleGuard();
      else if (/slash|attack|strike|斬|スラッシュ|こうげき/.test(text)) {
        triggerActionPrompt('basic');
      } else {
        const fuzzyUlt = findOverdriveSkillByVoice(text);
        if (fuzzyUlt) castSkillById(fuzzyUlt.id);
      }
    },
    [gauge, handleActivateAura, handleGuard, handleOpenDragonTransform, muted, pendingAction, resolvePlayerAnswer, triggerActionPrompt, turn]
  );

  const voiceHandlerRef = useRef(handleVoiceTranscript);
  voiceHandlerRef.current = handleVoiceTranscript;

  const stopVoiceMic = useCallback(() => {
    micDesiredRef.current = false;
    setMicActive(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore stop errors
    }
    recognitionRef.current = null;
  }, []);

  const toggleVoiceMic = useCallback(() => {
    if (micActive) {
      stopVoiceMic();
      return;
    }
    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setBattleLog('Voice mic not supported in this browser.');
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = 'ja-JP';
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const phrase = ev.results[i]?.[0]?.transcript || '';
          if (phrase) voiceHandlerRef.current(phrase);
        }
      };
      rec.onerror = () => {
        // non-fatal; keep button state graceful
      };
      rec.onend = () => {
        if (micDesiredRef.current) {
          try {
            rec.start();
          } catch {
            setMicActive(false);
            micDesiredRef.current = false;
          }
        }
      };
      micDesiredRef.current = true;
      recognitionRef.current = rec;
      rec.start();
      setMicActive(true);
      setBattleLog('Voice Mic ON! Say "KAWA", "HI", "MIZU", "SLASH" or "GUARD"!');
    } catch {
      setBattleLog('Could not access microphone.');
    }
  }, [micActive, stopVoiceMic]);

  useEffect(() => {
    if (screen !== 'battle' && micActive) stopVoiceMic();
  }, [screen, micActive, stopVoiceMic]);

  useEffect(() => () => stopVoiceMic(), [stopVoiceMic]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (turn !== 'player' && turn !== 'prompt') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * RPG_W;
    const clickY = ((e.clientY - rect.top) / rect.height) * RPG_H;
    const living = sceneRef.current.enemies.filter((en) => !en.defeated);
    let closest: ActiveEnemyVisual | null = null;
    let bestDist = 42;
    for (const en of living) {
      const d = Math.hypot(en.x - clickX, en.y - clickY);
      if (d < bestDist) {
        bestDist = d;
        closest = en;
      }
    }
    if (closest) {
      setSelectedUid(closest.uid);
      playRpgSfx('select', muted);
    }
  };

  const pixelFont = { fontFamily: '"Silkscreen", "JetBrains Mono", monospace' };
  const discoveredCount = MONSTER_ROSTER.filter(
    (m) => save.encounteredMonsters.includes(m.id) || (save.defeatedCounts[m.id] || 0) > 0
  ).length;
  const standardSkills = RIDER_SKILLS.filter((s) => !s.isExclusive && !s.isCombo);
  const comboSkills = RIDER_SKILLS.filter((s) => s.isCombo);
  const ultimateSkills = RIDER_SKILLS.filter((s) => s.isExclusive);
  const equippedUltimateSkills = ultimateSkills.filter((s) => equippedUltIds.includes(s.id));
  const displayedUltimateSkills = showAllUlts
    ? ultimateSkills
    : equippedUltimateSkills.length > 0
    ? equippedUltimateSkills
    : ultimateSkills.slice(0, MAX_EQUIPPED_ULTS);
  const activeUlt =
    equippedUltimateSkills.find((s) => s.id === selectedUltId) ||
    ultimateSkills.find((s) => s.id === selectedUltId) ||
    equippedUltimateSkills[0] ||
    ultimateSkills[0];

  const auraCutinOverlay = finalVent ? (
    <FinalVentCutscene
      skin={activeSkin}
      weapon={activeWeapon}
      shield={shieldEquippedActive ? activeShield : null}
      pet={activePet}
      aura={equippedAura}
      skill={finalVent.skill}
      enemy={finalVent.enemy}
      eyeSwordMode={effectiveEyeMode}
      characterStyle={characterStyle}
      muted={muted}
      onComplete={() => {
        setFinalVent(null);
        const cb = finalVentAfterRef.current;
        finalVentAfterRef.current = null;
        if (cb) cb();
      }}
    />
  ) : null;

  const dragonTransformOverlay = dragonModeOpen ? (
    <DragonTransformArena
      enemies={sceneRef.current.enemies}
      initialDragonIndex={selectedDragonIdx}
      playerHp={riderHp}
      playerMaxHp={riderMaxHp}
      defenseMult={Math.max(
        0.45,
        (auraActive ? equippedAura.defMult : 1) *
          Math.max(0.45, 1 - activeShieldBlockPct - activePet.blockBonus)
      )}
      muted={muted}
      onSelectDragon={(idx) => setSelectedDragonIdx(idx)}
      onFinish={handleDragonTransformFinish}
    />
  ) : null;

  const headerBar = (
    <div className="space-y-2 pb-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {screen !== 'title' && (
            <button
              type="button"
              onClick={() => {
                clearScheduledTimers();
                sceneRef.current.fx = null;
                sceneRef.current.particles = [];
                sceneRef.current.popups = [];
                sceneRef.current.shake = 0;
                sceneRef.current.flash = 0;
                setScreen(screen === 'battle' ? 'map' : 'title');
              }}
              aria-label="Back"
              className="w-9 h-9 rounded-xl bg-white border border-zinc-200 hover:border-zinc-950 text-zinc-900 flex items-center justify-center shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <div style={pixelFont} className="text-xs sm:text-sm font-bold text-zinc-950 truncate">
              FLASH RIDER 0→N1
            </div>
            <div className="text-[11px] text-zinc-500 tabular-nums truncate">
              Lv.{save.level} · {save.clearedStages.length}/{BOSS_STAGES.length} cleared · Zukan {discoveredCount}/{MONSTER_ROSTER.length}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 max-w-[210px]">
              <div className="flex-1 h-1.5 rounded-full bg-zinc-200 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((save.xp / xpNeededForLevel(save.level)) * 100))}%`,
                  }}
                />
              </div>
              <span className="text-[9px] font-mono font-bold text-zinc-500 tabular-nums shrink-0">
                {save.xp}/{xpNeededForLevel(save.level)} XP
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              playRpgSfx('select', muted);
              setRigLabOpen(true);
            }}
            className="h-9 px-2.5 rounded-xl bg-amber-100 border border-amber-400 hover:border-zinc-950 text-zinc-950 text-[10px] font-extrabold whitespace-nowrap shrink-0"
          >
            {characterStyle === 'wayang' ? 'Wayang Rig' : 'Pixel'}
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="w-9 h-9 rounded-xl bg-white border border-zinc-200 hover:border-zinc-950 text-zinc-800 flex items-center justify-center shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
      {rigLabOpen && (
        <WayangRigPreviewModal
          skin={activeSkin}
          weapon={activeWeapon}
          shield={shieldEquippedActive ? activeShield : null}
          aura={equippedAura}
          characterStyle={characterStyle}
          onChangeStyle={updateCharacterStyle}
          onClose={() => setRigLabOpen(false)}
        />
      )}

      {screen !== 'battle' && (
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'map' as const, label: 'Map', icon: <MapIcon className="w-3.5 h-3.5" /> },
            { id: 'armory' as const, label: 'Armory', icon: <Swords className="w-3.5 h-3.5" /> },
            { id: 'bestiary' as const, label: 'Book', icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'glossary' as const, label: 'Kanji', icon: <Sparkles className="w-3.5 h-3.5" /> },
          ].map((nav) => {
            const active = screen === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  playRpgSfx('select', muted);
                  setScreen(nav.id);
                }}
                className={`min-h-[40px] rounded-xl text-[10px] font-extrabold border flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'bg-zinc-950 border-zinc-950 text-[#FFD21E]'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-950'
                }`}
              >
                {nav.icon}
                <span>{nav.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  // TITLE SCREEN
  if (screen === 'title') {
    return (
      <div className="space-y-3 pb-4">
        {headerBar}

        <div className="rounded-3xl bg-[#11110E] border-2 border-zinc-950 p-4 space-y-4 text-white overflow-hidden">
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-12'} gap-4 items-center`}>
            <div className={isMobile ? '' : 'col-span-7'}>
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#FFD21E]/70 bg-zinc-900">
                <canvas
                  ref={previewCanvasRef}
                  className="w-full h-auto block"
                  style={{ imageRendering: characterStyle === 'wayang' ? 'auto' : 'pixelated' }}
                />
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] font-bold bg-black/65 px-2.5 py-1 rounded-lg text-[#FFD21E]">
                  <span style={pixelFont}>{activeSkin.name}</span>
                  <span className="text-white/90">
                    {activeWeapon.name} {activeWeaponPlus > 0 ? `+${activeWeaponPlus}` : ''}
                  </span>
                </div>
              </div>
            </div>

            <div className={`${isMobile ? 'flex items-center gap-3' : 'col-span-5 flex flex-col justify-center gap-3'}`}>
              <div className={`${isMobile ? 'flex items-center gap-3 w-full' : 'flex items-center gap-3.5'}`}>
                {!heroPortraitFailed && (
                  <div
                    className={`${
                      isMobile ? 'w-20 h-24' : 'w-24 h-28'
                    } rounded-2xl bg-white overflow-hidden border-2 border-[#FFD21E] shrink-0`}
                  >
                    <img
                      src="/assets/aistudio/image_787da845_2abbac01.jpg"
                      alt="Flash Rider hero"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroPortraitFailed(true)}
                      className="w-full h-full object-contain object-top bg-white"
                    />
                  </div>
                )}

                <div className="space-y-1.5 min-w-0">
                  <div style={pixelFont} className="text-base sm:text-lg font-bold text-[#FFD21E] leading-tight">
                    0 → N1 Odyssey
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    <strong className="text-white">27 Islands · 135 Levels</strong> (Kana → N5 → N1). All blades, armor, Auras, and <strong className="text-[#FFD21E]">Combinational Skills</strong> are unlocked and ready to play!
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                playRpgSfx('select', muted);
                setScreen('map');
              }}
              className="min-h-[46px] rounded-2xl bg-[#FFD21E] hover:bg-amber-400 border-b-4 border-amber-700 text-zinc-950 font-extrabold text-xs flex items-center justify-center gap-1.5 active:translate-y-[1px]"
            >
              <MapIcon className="w-4 h-4" />
              <span>World Map (135)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playRpgSfx('select', muted);
                setScreen('armory');
              }}
              className="min-h-[46px] rounded-2xl bg-zinc-800 hover:bg-zinc-700 border-b-4 border-zinc-950 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <Swords className="w-4 h-4 text-[#FFD21E]" />
              <span>All Gear &amp; Auras</span>
            </button>
          </div>

          {/* Character Style Toggle (Wayang 2D Rig Prototype vs Preserved Classic Pixel) */}
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] font-bold text-zinc-200">
              Model Karakter:{' '}
              <span className="text-[#FFD21E]">
                {characterStyle === 'wayang' ? 'Wayang 2D Rig (Beta)' : 'Pixel Klasik'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateCharacterStyle(characterStyle === 'wayang' ? 'pixel' : 'wayang')}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-[10px] font-extrabold text-white"
              >
                {characterStyle === 'wayang' ? 'Ganti ke Pixel Klasik' : 'Coba Wayang 2D Rig'}
              </button>
              <button
                type="button"
                onClick={() => setRigLabOpen(true)}
                className="px-2.5 py-1.5 rounded-lg bg-[#FFD21E] hover:bg-amber-400 text-zinc-950 text-[10px] font-extrabold"
              >
                Uji Sendi Putar
              </button>
            </div>
          </div>

          {/* Direct Giant Dragon Boss Challenges (1-on-1 inside the battle arena!) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                const n1Lv25 =
                  BOSS_STAGES.find((s) => s.tier === 'N1' && s.levelInTier === 25 && s.totalWaves === 5) ||
                  BOSS_STAGES.find((s) => s.levelInTier === 25 && s.totalWaves === 5) ||
                  BOSS_STAGES[BOSS_STAGES.length - 1];
                startWaveBattle(n1Lv25, n1Lv25.totalWaves, {
                  ...SKULL_DRAGON_3D_BOSS,
                  hpBase: Math.round(
                    SKULL_DRAGON_3D_BOSS.hpBase * getDragonBossHpMultiplier(n1Lv25.tier)
                  ),
                });
              }}
              className="min-h-[42px] px-2.5 rounded-2xl bg-gradient-to-r from-slate-900 to-cyan-950 hover:from-slate-800 hover:to-cyan-900 border-2 border-cyan-400/75 text-cyan-100 font-extrabold text-[11px] flex items-center justify-center gap-1.5 shadow-md"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span className="truncate">Ancient Bone Dragon</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const lv25 =
                  BOSS_STAGES.find((s) => s.tier === 'N1' && s.levelInTier === 25 && s.totalWaves === 5) ||
                  BOSS_STAGES.find((s) => s.levelInTier === 25 && s.totalWaves === 5) ||
                  BOSS_STAGES[BOSS_STAGES.length - 1];
                startWaveBattle(lv25, lv25.totalWaves, {
                  ...OBSIDIA_DRAGON_3D_BOSS,
                  hpBase: Math.round(
                    OBSIDIA_DRAGON_3D_BOSS.hpBase * getDragonBossHpMultiplier(lv25.tier)
                  ),
                });
              }}
              className="min-h-[42px] px-2.5 rounded-2xl bg-gradient-to-r from-purple-950 to-fuchsia-950 hover:from-purple-900 hover:to-fuchsia-900 border-2 border-fuchsia-400/80 text-fuchsia-100 font-extrabold text-[11px] flex items-center justify-center gap-1.5 shadow-md"
            >
              <Flame className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
              <span className="truncate">Obsidia Dragon (Lv.25)</span>
            </button>
          </div>

          {/* Standby Main Menu Background Picker: 5 Destroyed Cities + Savana + Per-Monster Auto */}
          <div className="rounded-2xl bg-zinc-900/90 border border-zinc-800 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[#FFD21E]">
                Battle Arena Background
              </span>
              <button
                type="button"
                onClick={() => {
                  playRpgSfx('select', muted);
                  setSave((prev) => ({ ...prev, selectedBackgroundId: 'auto' }));
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border transition-all ${
                  (save.selectedBackgroundId || 'auto') === 'auto'
                    ? 'bg-[#FFD21E] border-zinc-950 text-zinc-950'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-white'
                }`}
              >
                Auto (Per Monster)
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {ARENA_BACKGROUNDS.map((bg) => {
                const activeBg = save.selectedBackgroundId === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => {
                      playRpgSfx('select', muted);
                      setSave((prev) => ({ ...prev, selectedBackgroundId: bg.id as ArenaBackgroundId }));
                    }}
                    className={`rounded-xl border p-1.5 text-left flex items-center gap-2 transition-all ${
                      activeBg
                        ? 'bg-[#2C2412] border-[#FFD21E] text-white'
                        : 'bg-zinc-950/80 border-zinc-800 text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-md border border-zinc-950 shrink-0 block overflow-hidden"
                      style={{
                        background: `linear-gradient(to bottom, ${bg.swatchTop} 55%, ${bg.swatchBottom} 55%)`,
                      }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-extrabold truncate">{bg.name}</span>
                      <span className="block text-[9px] text-zinc-400 truncate">{bg.jpName}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-zinc-200 p-3.5 space-y-2">
          <div className="text-xs font-extrabold text-zinc-950">Ready to Play Immediately</div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-xl p-2 border bg-emerald-50 border-emerald-300 text-emerald-900">
              <div className="font-extrabold">{RIDER_WEAPONS.length} Blades &amp; Weapons</div>
              <div>Animated Pixel + Aura FX</div>
            </div>
            <div className="rounded-xl p-2 border bg-amber-50 border-amber-300 text-amber-950">
              <div className="font-extrabold">{RIDER_AURAS.length} Dragon Ball Auras</div>
              <div>Saiyan / God / Black-Purple</div>
            </div>
            <div className="rounded-xl p-2 border bg-sky-50 border-sky-300 text-sky-950">
              <div className="font-extrabold">{RIDER_SKINS.length} Armor Suits</div>
              <div>Includes Yellow-Black-White</div>
            </div>
            <div className="rounded-xl p-2 border bg-rose-50 border-rose-300 text-rose-950">
              <div className="font-extrabold">{ultimateSkills.length} Overdrive Themes</div>
              <div>闇滅 · 月牙 · 日輪 · 亀波…</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // WORLD MAP
  if (screen === 'map') {
    return (
      <div className="space-y-3 pb-4">
        {headerBar}
        <RpgWorldMap save={save} onStartStage={startWaveBattle} />
      </div>
    );
  }

  // BESTIARY & GLOSSARY
  if (screen === 'bestiary' || screen === 'glossary') {
    return (
      <div className="space-y-3 pb-4">
        {headerBar}
        <RpgCodex
          key={screen}
          encounteredIds={save.encounteredMonsters}
          defeatedCounts={save.defeatedCounts}
          initialTab={screen}
          layoutMode={layoutMode}
        />
      </div>
    );
  }

  // ARMORY / GLOSSARY BOOK (Armors, Swords, Shields, Pixel Skills, Cute Pets, Auras)
  if (screen === 'armory') {
    return (
      <div className="space-y-4 pb-6">
        {auraCutinOverlay}
        {headerBar}
        <RpgGlossaryBook
          save={save}
          activeSkin={activeSkin}
          activeWeapon={activeWeapon}
          activeShield={activeShield}
          activePet={activePet}
          equippedAura={equippedAura}
          computedAtk={computedAtk}
          computedMaxHp={computedMaxHp}
          onEquipSkin={(id) => {
            playRpgSfx('henshin', muted);
            setSave((p) => ({ ...p, equippedSkinId: id }));
          }}
          onEquipWeapon={(id) => {
            playRpgSfx('henshin', muted);
            setSave((p) => ({ ...p, equippedWeaponId: id }));
          }}
          onEquipShield={(id) => {
            playRpgSfx('select', muted);
            setSave((p) => ({ ...p, equippedShieldId: id }));
          }}
          onEquipPet={(id) => {
            playRpgSfx('select', muted);
            setSave((p) => ({ ...p, equippedPetId: id }));
          }}
          onEquipAura={(id) => {
            playRpgSfx('henshin', muted);
            setSave((p) => ({ ...p, equippedAuraId: id }));
          }}
          onSetEyeMode={(mode) => {
            playRpgSfx('lightning', muted);
            setSave((p) => ({ ...p, eyeSwordMode: mode }));
          }}
          onPreviewAuraZoom={handlePreviewFinalVent}
          characterStyle={characterStyle}
          onChangeCharacterStyle={updateCharacterStyle}
          layoutMode={layoutMode}
        />

        <div className="pt-2 border-t border-zinc-200 flex items-center justify-between gap-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 underline"
            >
              Reset RPG Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rose-700">Reset to Lv.1 basic?</span>
              <button
                type="button"
                onClick={() => {
                  setSave(DEFAULT_RPG_SAVE);
                  setConfirmReset(false);
                }}
                className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-extrabold"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded-lg bg-zinc-200 text-zinc-800 text-xs font-bold"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // VICTORY / DEFEAT
  if (screen === 'victory' || screen === 'defeat') {
    const won = screen === 'victory';
    const isBossWave = wave >= activeStage.totalWaves;
    const nextWave = wave + 1;
    const nextStage =
      BOSS_STAGES.find(
        (s) =>
          s.tier === activeStage.tier &&
          (s.chapter || 1) === (activeStage.chapter || 1) &&
          s.levelInTier === activeStage.levelInTier + 1
      ) ||
      BOSS_STAGES.find(
        (s) =>
          s.tier === activeStage.tier &&
          (s.chapter || 1) === (activeStage.chapter || 1) + 1 &&
          s.levelInTier === 1
      ) ||
      BOSS_STAGES.find((s) => s.id === activeStage.id + 1);

    return (
      <div className="space-y-4 pb-6">
        {headerBar}

        <div className="rounded-3xl bg-[#11110E] border-2 border-zinc-950 p-5 text-center text-white space-y-4">
          <div style={pixelFont} className={`text-xl font-bold ${won ? 'text-[#FFD21E]' : 'text-rose-400'}`}>
            {won ? (isBossWave ? 'BOSS CLEARED!' : `WAVE ${wave} DONE!`) : 'DEFEATED'}
          </div>
          <div className="text-xs sm:text-sm text-zinc-300">
            {won
              ? `+${xpEarned} XP${leveledUp ? ` · LEVEL UP to Lv.${save.level}!` : ''}`
              : `Knocked out on ${activeStage.name} W${wave}. Swap gear or activate your Aura and try again!`}
          </div>

          {won && (
            <div className="max-w-xs mx-auto space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                <span>Lv.{save.level}</span>
                <span>{save.xp}/{xpNeededForLevel(save.level)} XP</span>
              </div>
              <div className="h-2 rounded-full bg-zinc-800 overflow-hidden border border-zinc-700">
                <div
                  className="h-full bg-[#FFD21E] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((save.xp / xpNeededForLevel(save.level)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          )}

          {won && autoEquipNotice && (
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400 px-3 py-2 text-emerald-200 text-[11px] font-bold">
              {autoEquipNotice}
            </div>
          )}

          {won && unlockedBaitBanner && (
            <div className="rounded-2xl bg-[#FFD21E] border-2 border-white p-3 text-zinc-950 text-center space-y-0.5">
              <div style={pixelFont} className="text-xs font-bold">
                STAGE CLEARED!
              </div>
              <div className="text-[11px] font-extrabold">
                All blades, forms, Auras, and combo skills are ready in the Armory!
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {won && !isBossWave ? (
              <button
                type="button"
                onClick={() => startWaveBattle(activeStage, nextWave)}
                className="min-h-[46px] rounded-2xl bg-[#FFD21E] hover:bg-amber-400 border-b-4 border-amber-700 text-zinc-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{nextWave >= activeStage.totalWaves ? 'Fight BOSS!' : `Wave ${nextWave} →`}</span>
              </button>
            ) : won && nextStage ? (
              <button
                type="button"
                onClick={() => startWaveBattle(nextStage, 1)}
                className="min-h-[46px] rounded-2xl bg-[#FFD21E] hover:bg-amber-400 border-b-4 border-amber-700 text-zinc-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Next Level →</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startWaveBattle(activeStage, wave)}
                className="min-h-[46px] rounded-2xl bg-[#FFD21E] hover:bg-amber-400 border-b-4 border-amber-700 text-zinc-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Wave</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => startWaveBattle(activeStage, wave)}
              className="min-h-[46px] rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4 text-[#FFD21E]" />
              <span>Replay Wave {wave}</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-4 text-xs">
            <button type="button" onClick={() => setScreen('armory')} className="text-[#FFD21E] font-bold hover:underline">
              Armory &amp; Auras
            </button>
            <button type="button" onClick={() => setScreen('map')} className="text-zinc-400 hover:text-white underline">
              World Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE BATTLE
  const riderHpPct = Math.max(0, Math.round((riderHp / riderMaxHp) * 100));
  const livingEnemies = enemiesUi.filter((e) => !e.defeated);
  const isBossWave = wave >= activeStage.totalWaves;
  const timerPct = Math.max(0, Math.min(100, (timeLeftMs / activePromptDurationMs) * 100));

  return (
    <div className="space-y-2 pb-4">
      {auraCutinOverlay}
      {dragonTransformOverlay}
      {quizReview && (
        <KanjiTriangleModal
          prompt={quizReview.prompt}
          picked={quizReview.picked}
          isCorrect={quizReview.isCorrect}
          reason={quizReview.reason}
          onContinue={handleContinueQuizReview}
        />
      )}
      {autoEquipNotice && (
        <div className="rounded-xl bg-emerald-600 border border-emerald-300 text-white px-3 py-1.5 text-[11px] font-bold text-center">
          {autoEquipNotice}
        </div>
      )}
      {headerBar}

      <div className="rounded-2xl bg-[#11110E] border-2 border-zinc-950 p-2.5 space-y-2 text-white">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex-1 space-y-1 min-w-0">
            <div className="flex items-center justify-between font-bold gap-2">
              <span className="text-[#FFD21E] flex items-center gap-1.5 flex-wrap">
                <span>Rider</span>
                {auraActive && (
                  <span
                    className="px-1.5 py-0.5 rounded text-[9px] font-extrabold text-zinc-950"
                    style={{ backgroundColor: equippedAura.primaryColor }}
                  >
                    AURA ON
                  </span>
                )}
                {vulnerable && (
                  <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold animate-pulse">
                    2.5× DMG
                  </span>
                )}
              </span>
              <span className="font-mono tabular-nums text-white">
                {riderHp}/{riderMaxHp}
              </span>
            </div>
            <div className="h-2.5 rounded-sm bg-zinc-800 overflow-hidden border border-zinc-700">
              <div
                className={`h-full transition-all duration-200 ${
                  riderHpPct > 35 ? 'bg-emerald-400' : 'bg-rose-500'
                }`}
                style={{ width: `${riderHpPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-zinc-300 gap-1">
              <span>SP {riderSp}/{riderMaxSp}</span>
              <span className={petHp > 0 ? 'text-emerald-300 truncate' : 'text-rose-400 truncate'}>
                {activePet.name} {petHp > 0 ? `${petHp}/${petMaxHp}` : 'KO'} · {activeWeapon.isTwoHanded ? '2H' : shieldEquippedActive ? `-${Math.round(activeShieldBlockPct * 100)}%` : '1H'}
              </span>
              <span className={gauge >= 100 ? 'text-[#FFD21E] font-bold' : ''}>
                BELT {gauge}%
              </span>
            </div>
            {/* Compact Pet HP bar visible when facing a 3D beam boss or after Pet takes damage */}
            {(petHp < petMaxHp || enemiesUi.some((e) => e.species.usesBeamAttack)) && (
              <div className="h-1.5 rounded-sm bg-zinc-800 overflow-hidden border border-zinc-700/80">
                <div
                  className={`h-full transition-all duration-200 ${petHp > 0 ? 'bg-pink-400' : 'bg-zinc-600'}`}
                  style={{ width: `${Math.max(0, Math.min(100, (petHp / Math.max(1, petMaxHp)) * 100))}%` }}
                />
              </div>
            )}
          </div>

          <div className="text-right shrink-0 pl-2 border-l border-zinc-800 flex flex-col items-end gap-1">
            <div
              style={pixelFont}
              className={`text-[10px] font-bold ${isBossWave ? 'text-rose-400' : 'text-[#FFD21E]'}`}
            >
              {activeStage.tier} {isBossWave ? 'BOSS!' : `W${wave}/${activeStage.totalWaves}`}
            </div>
            {speechSupported && (
              <button
                type="button"
                onClick={toggleVoiceMic}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold inline-flex items-center gap-1 border ${
                  micActive
                    ? 'bg-rose-600 border-[#FFD21E] text-white animate-pulse'
                    : 'bg-zinc-800 border-zinc-600 text-zinc-200 hover:border-[#FFD21E]'
                }`}
              >
                {micActive ? <Mic className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
                <span>{micActive ? 'MIC ON' : 'Voice'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="relative rounded-xl overflow-hidden border-2 border-zinc-700 bg-black">
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="w-full h-auto block cursor-pointer"
            style={{ imageRendering: characterStyle === 'wayang' ? 'auto' : 'pixelated' }}
          />
          {waveBanner && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
              <div
                style={pixelFont}
                className={`px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold shadow-lg ${
                  isBossWave
                    ? 'bg-rose-600 border-[#FFD21E] text-white'
                    : 'bg-zinc-950 border-[#FFD21E] text-[#FFD21E]'
                }`}
              >
                {waveBanner}
              </div>
            </div>
          )}

          {/* Retro CRT TV Turn-On Highlight Overlay: partial 50%-opacity black band + pure white STAGE CLEAR! */}
          {stageClearOverlay === 'tv_clear' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 px-2 pointer-events-auto">
              <div className="relative w-[92%] sm:w-[86%] flex items-center justify-center">
                {/* Harmonized pixel popup burst ring */}
                <div className="pointer-events-none absolute inset-0 border-2 border-[#FFD21E]/80 stage-clear-burst" />

                {/* 50%-opacity black rectangle highlight only (does not cover full screen!) */}
                <div className="tv-clear-band relative w-full bg-black/50 py-2.5 sm:py-4 px-4 flex items-center justify-center overflow-hidden border-y border-white/25">
                  {/* Bright white CRT horizontal power-on flash beam */}
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] bg-white tv-clear-flash-line" />

                  {/* Crisp 4-point twinkling pixel stars around STAGE CLEAR */}
                  <span
                    aria-hidden="true"
                    className="stage-clear-star absolute left-4 sm:left-8 top-2 w-2.5 h-2.5 sm:w-3 sm:h-3"
                  >
                    <svg viewBox="0 0 8 8" className="w-full h-full fill-white">
                      <rect x="3" y="0" width="2" height="8" />
                      <rect x="0" y="3" width="8" height="2" />
                    </svg>
                  </span>
                  <span
                    aria-hidden="true"
                    className="stage-clear-star absolute right-5 sm:right-10 top-1.5 w-2 h-2 sm:w-2.5 sm:h-2.5"
                    style={{ animationDelay: '0.28s' }}
                  >
                    <svg viewBox="0 0 8 8" className="w-full h-full fill-[#FFD21E]">
                      <rect x="3" y="0" width="2" height="8" />
                      <rect x="0" y="3" width="8" height="2" />
                    </svg>
                  </span>
                  <span
                    aria-hidden="true"
                    className="stage-clear-star absolute left-10 sm:left-16 bottom-1.5 w-2 h-2"
                    style={{ animationDelay: '0.52s' }}
                  >
                    <svg viewBox="0 0 8 8" className="w-full h-full fill-[#FFD21E]">
                      <rect x="3" y="0" width="2" height="8" />
                      <rect x="0" y="3" width="8" height="2" />
                    </svg>
                  </span>
                  <span
                    aria-hidden="true"
                    className="stage-clear-star absolute right-10 sm:right-20 bottom-2 w-2.5 h-2.5 sm:w-3 sm:h-3"
                    style={{ animationDelay: '0.16s' }}
                  >
                    <svg viewBox="0 0 8 8" className="w-full h-full fill-white">
                      <rect x="3" y="0" width="2" height="8" />
                      <rect x="0" y="3" width="8" height="2" />
                    </svg>
                  </span>

                  {/* ONLY crisp pure white "STAGE CLEAR" text */}
                  <div
                    style={pixelFont}
                    className="relative z-10 text-white text-lg sm:text-3xl font-bold tracking-[0.14em] drop-shadow-[0_3px_0_rgba(0,0,0,0.85)] select-none"
                  >
                    STAGE CLEAR
                  </div>
                </div>
              </div>

              {/* Next Stage / Next Wave Button appearing right after the TV popup */}
              <div className="stage-clear-actions flex items-center justify-center gap-2">
                {wave < activeStage.totalWaves ? (
                  <button
                    type="button"
                    onClick={() => startWaveBattle(activeStage, wave + 1)}
                    className="min-h-[34px] sm:min-h-[40px] px-3.5 sm:px-5 rounded-xl bg-[#FFD21E] hover:bg-amber-400 border-2 border-zinc-950 border-b-4 text-zinc-950 font-extrabold text-[11px] sm:text-xs flex items-center gap-1.5 shadow-lg active:translate-y-[1px]"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{wave + 1 >= activeStage.totalWaves ? 'Fight BOSS!' : `Wave ${wave + 1} →`}</span>
                  </button>
                ) : (() => {
                  const nextStage =
                    BOSS_STAGES.find(
                      (st) =>
                        st.tier === activeStage.tier &&
                        (st.chapter || 1) === (activeStage.chapter || 1) &&
                        st.levelInTier === activeStage.levelInTier + 1
                    ) ||
                    BOSS_STAGES.find(
                      (st) =>
                        st.tier === activeStage.tier &&
                        (st.chapter || 1) === (activeStage.chapter || 1) + 1 &&
                        st.levelInTier === 1
                    ) ||
                    BOSS_STAGES.find((st) => st.id === activeStage.id + 1);
                  return nextStage ? (
                    <button
                      type="button"
                      onClick={() => startWaveBattle(nextStage, 1)}
                      className="min-h-[34px] sm:min-h-[40px] px-3.5 sm:px-5 rounded-xl bg-[#FFD21E] hover:bg-amber-400 border-2 border-zinc-950 border-b-4 text-zinc-950 font-extrabold text-[11px] sm:text-xs flex items-center gap-1.5 shadow-lg active:translate-y-[1px]"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Next Stage →</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setStageClearOverlay('none');
                        setScreen('victory');
                      }}
                      className="min-h-[34px] sm:min-h-[40px] px-3.5 sm:px-5 rounded-xl bg-[#FFD21E] hover:bg-amber-400 border-2 border-zinc-950 border-b-4 text-zinc-950 font-extrabold text-[11px] sm:text-xs flex items-center gap-1.5 shadow-lg active:translate-y-[1px]"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Victory Summary →</span>
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => {
                    setStageClearOverlay('none');
                    setScreen('victory');
                  }}
                  className="min-h-[34px] sm:min-h-[40px] px-3 rounded-xl bg-black/75 hover:bg-zinc-900 border border-white/40 text-white font-bold text-[11px] sm:text-xs"
                >
                  Summary
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {livingEnemies.map((en) => {
              const active = en.uid === selectedUid;
              return (
                <button
                  key={en.uid}
                  type="button"
                  onClick={() => {
                    setSelectedUid(en.uid);
                    playRpgSfx('select', muted);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#FFD21E] border-white text-zinc-950'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-200'
                  }`}
                >
                  <span className="jp-font">{en.species.jpName}</span>
                  <span className="font-mono tabular-nums opacity-80">{en.hp}</span>
                  {(en.burnTurns || 0) > 0 && (
                    <span className="px-1 rounded bg-orange-500 text-white text-[8px] font-black">
                      🔥{en.burnTurns}
                    </span>
                  )}
                  {(en.blindTurns || 0) > 0 && (
                    <span className="px-1 rounded bg-purple-600 text-white text-[8px] font-black">
                      👁{en.blindTurns}
                    </span>
                  )}
                  {(en.stunTurns || 0) > 0 && (
                    <span className="px-1 rounded bg-fuchsia-600 text-white text-[8px] font-black">
                      ⛓{en.stunTurns}
                    </span>
                  )}
                  {(en.confusionTurns || 0) > 0 && (
                    <span className="px-1 rounded bg-pink-600 text-white text-[8px] font-black">
                      😵{en.confusionTurns}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {micActive && lastSpoken && (
            <span className="text-[10px] text-[#FFD21E] font-bold truncate max-w-[110px]">
              &ldquo;{lastSpoken}&rdquo;
            </span>
          )}
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-1.5 text-[11px] font-semibold text-zinc-100 min-h-[34px] flex items-center justify-between gap-2">
          <span className="leading-snug">{battleLog}</span>
          {combo >= 2 && (
            <span style={pixelFont} className="text-[10px] text-[#FFD21E] shrink-0">
              {combo}x
            </span>
          )}
        </div>
      </div>

      {/* 8-SECOND COUNTDOWN PROMPT (2 QUESTIONS FOR OVERDRIVE!) */}
      {turn === 'prompt' && pendingAction ? (
        <div className="rounded-3xl bg-white border-2 border-zinc-950 p-3.5 space-y-2.5 shadow-[0_4px_0_#18181B]">
          {/* Countdown bar + exact seconds */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
              <div className="flex items-center gap-1.5 min-w-0">
                {pendingAction.totalSteps > 1 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-950 text-[#FFD21E] text-[10px] font-extrabold shrink-0">
                    OVERDRIVE {pendingAction.step}/{pendingAction.totalSteps}
                  </span>
                )}
                <span className="text-amber-800 truncate">{pendingAction.prompt.hint}</span>
              </div>
              <span
                className={`font-mono tabular-nums shrink-0 ${
                  timeLeftMs < 2200 ? 'text-rose-600 animate-pulse' : 'text-zinc-950'
                }`}
              >
                {(timeLeftMs / 1000).toFixed(1)}s
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-zinc-200 overflow-hidden">
              <div
                className={`h-full transition-all duration-75 ${
                  timerPct > 55 ? 'bg-emerald-500' : timerPct > 30 ? 'bg-amber-500' : 'bg-rose-600'
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>

          <div className="jp-font text-center text-4xl font-extrabold text-zinc-950 leading-none py-1">
            {pendingAction.prompt.question}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {pendingAction.prompt.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => resolvePlayerAnswer(opt)}
                className="jp-font min-h-[48px] px-2 rounded-2xl bg-[#FFFDF2] hover:bg-[#FFD21E] border-2 border-zinc-950 border-b-4 text-zinc-950 font-extrabold text-sm sm:text-[15px] leading-tight active:translate-y-[1px]"
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="text-[10px] text-center text-rose-600 font-bold">
            Wrong or timeout = attack fails &amp; 2.5× damage taken this wave!
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border-2 border-zinc-950 p-2.5 space-y-2">
          {lastAnswerNote && (
            <div
              className={`rounded-xl px-3 py-1 text-[11px] font-bold text-center ${
                lastAnswerNote.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
              }`}
            >
              {lastAnswerNote.text}
            </div>
          )}

          {commandTab === 'main' ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={turn !== 'player'}
                onClick={() => triggerActionPrompt('basic')}
                className="min-h-[50px] rounded-2xl bg-[#FFD21E] hover:bg-amber-400 disabled:opacity-50 border-2 border-zinc-950 border-b-4 text-zinc-950 font-extrabold text-xs sm:text-sm flex flex-col items-center justify-center leading-tight active:translate-y-[1px]"
              >
                <span className="flex items-center gap-1.5">
                  <Swords className="w-4 h-4" />
                  <span>{activeWeapon.mode === 'fist' ? 'Strike' : 'Slash'}</span>
                </span>
                <span className="text-[10px] font-bold opacity-80">+12 SP</span>
              </button>

              <button
                type="button"
                disabled={turn !== 'player'}
                onClick={() => {
                  playRpgSfx('select', muted);
                  setCommandTab('skills');
                }}
                className="min-h-[50px] rounded-2xl bg-sky-50 hover:bg-sky-100 disabled:opacity-50 border-2 border-sky-700 border-b-4 text-sky-950 font-extrabold text-xs sm:text-sm flex flex-col items-center justify-center leading-tight active:translate-y-[1px]"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Skills &amp; Combos</span>
                </span>
                <span className="text-[10px] font-bold text-sky-700">
                  5 Elements + 4 Fusions!
                </span>
              </button>

              <button
                type="button"
                disabled={turn !== 'player'}
                onClick={handleGuard}
                className="min-h-[46px] rounded-2xl bg-zinc-100 hover:bg-zinc-200 disabled:opacity-50 border-2 border-zinc-400 border-b-4 text-zinc-900 font-extrabold text-xs flex items-center justify-center gap-1.5 active:translate-y-[1px]"
              >
                <Shield className="w-4 h-4" />
                <span>Defend (+HP/SP)</span>
              </button>

              <button
                type="button"
                disabled={turn !== 'player' || gauge < 100}
                onClick={() => triggerActionPrompt('exclusive', randomOverdrive ? undefined : activeUlt)}
                className={`min-h-[46px] rounded-2xl border-2 border-b-4 font-extrabold text-xs flex items-center justify-center gap-1.5 active:translate-y-[1px] ${
                  gauge >= 100
                    ? 'bg-rose-600 border-[#FFD21E] text-[#FFD21E] hover:bg-rose-500'
                    : 'bg-zinc-100 border-zinc-200 text-zinc-400'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span className="truncate">
                  {gauge >= 100
                    ? randomOverdrive
                      ? '🎲 Random EX'
                      : `EX: ${activeUlt.kanji} ${activeUlt.name}`
                    : `Belt (${gauge}%)`}
                </span>
              </button>

              <button
                type="button"
                disabled={turn !== 'player' || potions <= 0 || riderHp >= riderMaxHp}
                onClick={handleUsePotion}
                className={`col-span-2 min-h-[42px] px-3 rounded-2xl border-2 border-b-4 font-extrabold text-xs flex items-center justify-center gap-1.5 active:translate-y-[1px] transition-all ${
                  potions > 0 && riderHp < riderMaxHp && turn === 'player'
                    ? 'bg-emerald-500 hover:bg-emerald-400 border-zinc-950 text-white'
                    : 'bg-zinc-100 border-zinc-200 text-zinc-400'
                }`}
              >
                <FlaskConical className="w-4 h-4 shrink-0" />
                <span>
                  Healing Potion (+45% HP) · ×{potions}
                </span>
              </button>

              <button
                type="button"
                disabled={turn !== 'player' || auraActive}
                onClick={handleActivateAura}
                className={`min-h-[44px] px-2 rounded-2xl border-2 border-b-4 font-extrabold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 active:translate-y-[1px] transition-all ${
                  auraActive
                    ? 'bg-zinc-950 border-[#FFD21E] text-[#FFD21E]'
                    : 'bg-[#FFF7D6] hover:bg-[#FFD21E] border-zinc-950 text-zinc-950'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {auraActive ? `${equippedAura.name} ON` : 'Aura Buff'}
                </span>
              </button>

              <button
                type="button"
                disabled={turn !== 'player' || dragonModeOpen}
                onClick={handleOpenDragonTransform}
                className="min-h-[44px] px-2 rounded-2xl border-2 border-b-4 font-extrabold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 active:translate-y-[1px] transition-all disabled:opacity-50 text-white border-zinc-950 hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${TRANSFORM_DRAGONS[selectedDragonIdx].bodyDark}, ${TRANSFORM_DRAGONS[selectedDragonIdx].burstMid})`,
                }}
              >
                <Flame className="w-4 h-4 shrink-0 text-[#fef08a]" />
                <span className="truncate">
                  Dragon Form (6s)
                </span>
              </button>

              {/* Compact Ninja-Legends-style 8-Slot Jutsu / Overdrive Quick Bar */}
              <div className="col-span-2 pt-1 space-y-1">
                <div className="flex items-center justify-between px-0.5 text-[10px] font-extrabold text-zinc-600">
                  <span>Jutsu / Overdrive Slots ({equippedUltimateSkills.length}/{MAX_EQUIPPED_ULTS})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllUlts(true);
                      setCommandTab('skills');
                    }}
                    className="text-rose-700 hover:underline"
                  >
                    Atur 8 Slot →
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {Array.from({ length: MAX_EQUIPPED_ULTS }).map((_, idx) => {
                    const ult = equippedUltimateSkills[idx];
                    if (!ult) {
                      return (
                        <button
                          key={`empty-${idx}`}
                          type="button"
                          onClick={() => {
                            setShowAllUlts(true);
                            setCommandTab('skills');
                          }}
                          className="h-11 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 text-[9px] font-bold text-zinc-400"
                        >
                          + Slot {idx + 1}
                        </button>
                      );
                    }
                    const cd = skillCooldowns[ult.id] || 0;
                    const ready = gauge >= 100 && turn === 'player' && cd <= 0;
                    return (
                      <button
                        key={ult.id}
                        type="button"
                        onClick={() => {
                          setSelectedUltId(ult.id);
                          playRpgSfx('select', muted);
                          if (cd > 0) {
                            setBattleLog(`${ult.kanji} ${ult.name} Cooldown ${cd} giliran lagi.`);
                          } else if (ready) {
                            triggerActionPrompt('exclusive', ult);
                          } else {
                            setBattleLog(`Jutsu: ${ult.kanji} ${ult.name} (Belt ${gauge}%/100%).`);
                          }
                        }}
                        className={`relative h-11 px-1 rounded-xl border-2 text-center flex flex-col items-center justify-center leading-none transition-all active:translate-y-[1px] ${
                          cd > 0
                            ? 'bg-zinc-100 border-zinc-300 opacity-65'
                            : ready
                            ? 'bg-zinc-950 border-[#FFD21E] text-white'
                            : selectedUltId === ult.id
                            ? 'bg-amber-50 border-zinc-950 text-zinc-950'
                            : 'bg-white border-zinc-200 text-zinc-800 hover:border-zinc-500'
                        }`}
                      >
                        <span
                          className="jp-font text-[10px] font-black truncate max-w-full"
                          style={{ color: ready ? '#FFD21E' : ult.color }}
                        >
                          {ult.kanji.slice(0, 2)}
                        </span>
                        <span className={`text-[8px] font-bold truncate max-w-full mt-0.5 ${ready ? 'text-white/90' : 'text-zinc-500'}`}>
                          {cd > 0 ? `CD ${cd}` : ult.name.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {comboSkills.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600 px-0.5">
                    Combinational Fusions (ALL Foes)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {comboSkills.map((sk) => {
                      const canCast = riderSp >= sk.spCost && turn === 'player';
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          disabled={!canCast}
                          onClick={() => triggerActionPrompt('skill', sk)}
                          className={`min-h-[46px] px-2.5 rounded-2xl border-2 border-b-4 text-left flex items-center gap-2 transition-all active:translate-y-[1px] ${
                            canCast
                              ? 'bg-[#FFFBF0] border-zinc-950 hover:bg-[#FFD21E]/25'
                              : 'bg-zinc-50 border-zinc-200 opacity-55'
                          }`}
                        >
                          <span
                            className="jp-font w-9 h-8 rounded-lg text-white font-extrabold text-xs flex items-center justify-center shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${sk.color}, ${sk.secondaryColor || sk.accent})`,
                            }}
                          >
                            {sk.kanji}
                          </span>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[11px] font-extrabold text-zinc-950 truncate">
                              {sk.name}
                            </div>
                            <div className="text-[10px] font-bold text-zinc-500">
                              {sk.spCost} SP · &ldquo;{sk.reading.toUpperCase()}&rdquo;
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 px-0.5">
                  Elemental Skills
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {standardSkills.map((sk) => {
                    const unlocked = isSkillUnlocked(sk, courseProg);
                    const cd = skillCooldowns[sk.id] || 0;
                    const meta = getEffectiveSkillMeta(sk);
                    const canCast = unlocked && riderSp >= sk.spCost && turn === 'player' && cd <= 0;
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        disabled={!canCast}
                        onClick={() => triggerActionPrompt('skill', sk)}
                        className={`min-h-[46px] px-2.5 rounded-2xl border-2 border-b-4 text-left flex items-center gap-2 transition-all active:translate-y-[1px] ${
                          canCast
                            ? 'bg-white border-zinc-950 hover:bg-[#FFFDF2]'
                            : 'bg-zinc-50 border-zinc-200 opacity-60'
                        }`}
                      >
                        <span
                          className="jp-font w-8 h-8 rounded-lg text-white font-extrabold text-base flex items-center justify-center shrink-0"
                          style={{ backgroundColor: sk.color }}
                        >
                          {sk.kanji}
                        </span>
                        <div className="min-w-0 leading-tight">
                          <div className="text-[11px] font-extrabold text-zinc-950 truncate flex items-center gap-1">
                            <span className="truncate">{sk.name}</span>
                            {cd > 0 && (
                              <span className="px-1 rounded bg-rose-600 text-white text-[8px] font-black shrink-0">
                                CD {cd}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] font-bold text-zinc-500 truncate">
                            {sk.spCost} SP{meta.badge ? ` · ${meta.badge}` : ` · "${sk.reading.toUpperCase()}"`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5 px-0.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-700">
                    Overdrives ({equippedUltIds.length}/{MAX_EQUIPPED_ULTS} Slot)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllUlts((v) => !v);
                        playRpgSfx('select', muted);
                      }}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border transition-all ${
                        showAllUlts
                          ? 'bg-zinc-950 border-[#FFD21E] text-[#FFD21E]'
                          : 'bg-amber-50 border-zinc-300 text-zinc-800'
                      }`}
                    >
                      {showAllUlts ? '✓ Selesai Atur' : 'Atur 8 Slot'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRandomOverdrive((v) => !v);
                        playRpgSfx('select', muted);
                      }}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border transition-all ${
                        randomOverdrive
                          ? 'bg-rose-600 border-zinc-950 text-[#FFD21E]'
                          : 'bg-zinc-100 border-zinc-300 text-zinc-600'
                      }`}
                    >
                      🎲 {randomOverdrive ? 'ON' : 'OFF'}
                    </button>
                    <span className="text-[10px] font-mono font-bold text-zinc-500">
                      {gauge}%
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-0.5">
                  {displayedUltimateSkills.map((ult) => {
                    const cd = skillCooldowns[ult.id] || 0;
                    const meta = getEffectiveSkillMeta(ult);
                    const isEquipped = equippedUltIds.includes(ult.id);
                    const ready = gauge >= 100 && turn === 'player' && cd <= 0;
                    const isPicked = selectedUltId === ult.id;
                    return (
                      <button
                        key={ult.id}
                        type="button"
                        onClick={() => {
                          if (showAllUlts) {
                            toggleEquipUlt(ult.id);
                            return;
                          }
                          setSelectedUltId(ult.id);
                          playRpgSfx('select', muted);
                          if (cd > 0) {
                            setBattleLog(`${ult.kanji} ${ult.name} Cooldown ${cd} giliran lagi.`);
                          } else if (ready) {
                            triggerActionPrompt('exclusive', ult);
                          } else {
                            setBattleLog(`Selected ${ult.kanji} ${ult.name}! Charge Belt to 100%.`);
                          }
                        }}
                        className={`min-h-[46px] px-2 rounded-xl border-2 border-b-4 text-left flex items-center gap-2 transition-all active:translate-y-[1px] ${
                          showAllUlts
                            ? isEquipped
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                              : 'bg-zinc-50 border-zinc-200 text-zinc-500 opacity-75'
                            : cd > 0
                            ? 'bg-zinc-100 border-zinc-300 text-zinc-500 opacity-70'
                            : ready
                            ? 'bg-zinc-950 border-[#FFD21E] text-white hover:bg-zinc-800'
                            : isPicked
                            ? 'bg-amber-50 border-zinc-950 text-zinc-950'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                        }`}
                      >
                        <span
                          className="jp-font w-8 h-7 rounded-md text-white font-extrabold text-[11px] flex items-center justify-center shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${ult.color}, ${ult.secondaryColor || ult.accent})`,
                          }}
                        >
                          {ult.kanji}
                        </span>
                        <div className="min-w-0 leading-tight flex-1">
                          <div className="text-[10px] font-extrabold truncate flex items-center gap-1">
                            <span className="truncate">{ult.name}</span>
                            {!showAllUlts && cd > 0 && (
                              <span className="px-1 rounded bg-rose-600 text-white text-[8px] font-black shrink-0">
                                CD {cd}
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-[9px] font-bold truncate ${
                              showAllUlts
                                ? isEquipped
                                  ? 'text-emerald-700'
                                  : 'text-zinc-400'
                                : ready
                                ? 'text-[#FFD21E]'
                                : 'text-zinc-500'
                            }`}
                          >
                            {showAllUlts
                              ? isEquipped
                                ? '✓ Terpasang (tap lepas)'
                                : '+ Pasang ke slot'
                              : cd > 0
                              ? `Cooldown ${cd}T`
                              : meta.badge
                              ? meta.badge
                              : ready
                              ? 'TAP TO FIRE!'
                              : isPicked
                              ? 'Equipped EX'
                              : 'Tap to equip'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCommandTab('main')}
                className="w-full min-h-[36px] rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-800"
              >
                Back to Actions
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
