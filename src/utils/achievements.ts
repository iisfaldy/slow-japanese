import { MONSTER_ROSTER, loadRpgSave } from '../data/riderRpgData';
import type { CourseItem, JlptLevel, UserStatsData } from '../types/lms';

export type AchievementCategory =
  | 'all'
  | 'flash_rider'
  | 'games'
  | 'study'
  | 'tools'
  | 'shogi'
  | 'articles'
  | 'streak';

export type AchievementTierLabel =
  | 'I'
  | 'II'
  | 'III'
  | 'IV'
  | 'V'
  | 'VI'
  | 'VII'
  | 'VIII'
  | 'IX'
  | 'MAX'
  | 'KAYU'
  | 'BRONZE'
  | 'SILVER'
  | 'GOLD'
  | 'PLATINUM'
  | 'LEGEND'
  | 'SPECIAL';

export type AchievementIconKey =
  | 'dragon'
  | 'rider_first'
  | 'clock_run'
  | 'duck_wood'
  | 'duck_bronze'
  | 'duck_silver'
  | 'duck_gold'
  | 'duck_platinum'
  | 'duck_legend'
  | 'kana_pair'
  | 'course_n5'
  | 'course_n4'
  | 'course_n3'
  | 'course_n2'
  | 'course_n1'
  | 'mock_perfect'
  | 'mock_challenger'
  | 'scanner'
  | 'detective'
  | 'tools_unstoppable'
  | 'tools_hardworking'
  | 'brush'
  | 'shogi_tutorial'
  | 'shogi_win'
  | 'shogi_master'
  | 'article_reader'
  | 'article_insider'
  | 'feedback_heart'
  | 'kanji_stack'
  | 'quiz_bolt'
  | 'lesson_scroll'
  | 'shogi_veteran'
  | 'login_streak'
  | 'first_step';

export interface AchievementDef {
  id: string;
  seriesId?: string;
  title: string;
  jpTitle?: string;
  tier: AchievementTierLabel;
  category: Exclude<AchievementCategory, 'all'>;
  description: string;
  target: number;
  unitLabel: string;
  icon: AchievementIconKey;
  bgColor: string;
  borderColor: string;
  accentColor: string;
  darkBg?: boolean;
  /** Function returning current progress count from combined snapshot */
  getProgress: (snap: AchievementSnapshot) => number;
  /** Optional custom formatting for current/target text */
  formatProgress?: (current: number, target: number) => string;
}

export interface AchievementLocalData {
  flashRiderPlays: number;
  flashRiderSeconds: number;
  perfectMockCount: number;
  mockExamsCompleted: number;
  kanjiScans: number;
  arScans: number;
  tracingAttempts: number;
  libraryToolsUsed: string[];
  shogiTutorialDone: boolean;
  shogiWins: number;
  shogiGamesPlayed: number;
  articlesRead: string[];
  feedbacksGiven: number;
  loginStreakDays: number;
  bestLoginStreakDays: number;
  lastLoginDate: string;
  firstStepUnlocked: boolean;
  unlockedIds: string[];
  unlockedAt: Record<string, string>;
}

export interface AchievementSnapshot {
  local: AchievementLocalData;
  dragonsDefeated: number;
  duckHighScore: number;
  quizzesCompleted: number;
  masteredKanjiCount: number;
  completedLessons: Record<string, boolean>;
  allCourses: CourseItem[];
  hasCompletedKanaCourse: boolean;
  completedJlptLevels: Set<JlptLevel>;
  totalLibraryTools: number;
  totalArticles: number;
}

export interface EvaluatedAchievement extends AchievementDef {
  current: number;
  unlocked: boolean;
  unlockedAt?: string;
  pct: number;
  progressText: string;
}

const STORAGE_KEY = 'kiiro_achievements_state_v1';
const EVENT_NAME = 'kiiro-achievements-updated';

export const ALL_LIBRARY_TOOLS = [
  'hiragana',
  'katakana',
  'kanji',
  'finder',
  'tracing',
  'dictionary',
  'names',
  'prefectures',
  'pixel_cards',
  'articles',
] as const;

export const TOTAL_JAPAN_ARTICLES = 61;

const DEFAULT_LOCAL: AchievementLocalData = {
  flashRiderPlays: 0,
  flashRiderSeconds: 0,
  perfectMockCount: 0,
  mockExamsCompleted: 0,
  kanjiScans: 0,
  arScans: 0,
  tracingAttempts: 0,
  libraryToolsUsed: [],
  shogiTutorialDone: false,
  shogiWins: 0,
  shogiGamesPlayed: 0,
  articlesRead: [],
  feedbacksGiven: 0,
  loginStreakDays: 1,
  bestLoginStreakDays: 1,
  lastLoginDate: '',
  firstStepUnlocked: true,
  unlockedIds: [],
  unlockedAt: {},
};

export function loadAchievementLocal(): AchievementLocalData {
  if (typeof window === 'undefined') return { ...DEFAULT_LOCAL };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_LOCAL };
    const parsed = JSON.parse(raw) as Partial<AchievementLocalData>;
    return {
      ...DEFAULT_LOCAL,
      ...parsed,
      libraryToolsUsed: Array.isArray(parsed.libraryToolsUsed) ? parsed.libraryToolsUsed : [],
      articlesRead: Array.isArray(parsed.articlesRead) ? parsed.articlesRead : [],
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
      unlockedAt: parsed.unlockedAt && typeof parsed.unlockedAt === 'object' ? parsed.unlockedAt : {},
    };
  } catch {
    return { ...DEFAULT_LOCAL };
  }
}

export function saveAchievementLocal(data: AchievementLocalData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

function emitAchievementUpdate(newlyUnlocked: AchievementDef[]) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(EVENT_NAME, { detail: { newlyUnlocked } })
  );
}

export function subscribeAchievements(
  handler: (newlyUnlocked: AchievementDef[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (e: Event) => {
    const custom = e as CustomEvent<{ newlyUnlocked?: AchievementDef[] }>;
    handler(custom.detail?.newlyUnlocked || []);
  };
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}

function formatDuration(seconds: number): string {
  if (seconds < 3600) {
    return `${Math.floor(seconds / 60)}m`;
  }
  if (seconds < 86400) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return m > 0 ? `${h}j ${m}m` : `${h}j`;
  }
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  return h > 0 ? `${d}h ${h}j` : `${d}h`;
}

function countDragonsDefeated(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const save = loadRpgSave();
    const dragonIds = new Set(
      MONSTER_ROSTER.filter((m) => m.kind === 'dragon').map((m) => m.id)
    );
    dragonIds.add('boss-skull-dragon-3d');
    dragonIds.add('boss-obsidia-dragon-3d');
    dragonIds.add('ancient-bone-dragon');
    dragonIds.add('obsidia-dragon');
    let total = 0;
    for (const [id, count] of Object.entries(save.defeatedCounts || {})) {
      if (dragonIds.has(id) || id.toLowerCase().includes('dragon')) {
        total += Number(count) || 0;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // First step — NihongoFlash Lightning Bolt logo with Roman numeral "I" at bottom-left!
  {
    id: 'first_steps',
    title: 'First Steps',
    jpTitle: '第一歩',
    tier: 'I',
    category: 'study',
    description: 'Membuka dan mulai perjalanan belajar bahasa Jepang di NihongoFlash.',
    target: 1,
    unitLabel: 'kali',
    icon: 'first_step',
    bgColor: '#18181B',
    borderColor: '#FFD21E',
    accentColor: '#FFD21E',
    darkBg: true,
    getProgress: (s) => (s.local.firstStepUnlocked ? 1 : 0),
  },

  // Duolingo-style Login Streak Series (3 -> 365 hari MAX!)
  ...(
    [
      { id: 'login_streak_1', tier: 'I', target: 3, bg: '#FDE68A', border: '#B45309' },
      { id: 'login_streak_2', tier: 'II', target: 7, bg: '#FBBF24', border: '#92400E' },
      { id: 'login_streak_3', tier: 'III', target: 14, bg: '#FB923C', border: '#9A3412' },
      { id: 'login_streak_4', tier: 'IV', target: 30, bg: '#F97316', border: '#7C2D12' },
      { id: 'login_streak_5', tier: 'V', target: 60, bg: '#EF4444', border: '#7F1D1D' },
      { id: 'login_streak_6', tier: 'VI', target: 100, bg: '#EC4899', border: '#831843' },
      { id: 'login_streak_7', tier: 'VII', target: 180, bg: '#A855F7', border: '#581C87' },
      { id: 'login_streak_max', tier: 'MAX', target: 365, bg: '#09090B', border: '#FFD21E', dark: true },
    ] as const
  ).map((t) => ({
    id: t.id,
    seriesId: 'login_streak',
    title: `Login Streak ${t.target} Hari`,
    jpTitle: '連続記録',
    tier: t.tier,
    category: 'streak' as const,
    description: `Login dan belajar berturut-turut selama ${t.target} hari di NihongoFlash.`,
    target: t.target,
    unitLabel: 'hari',
    icon: 'login_streak' as const,
    bgColor: t.bg,
    borderColor: t.border,
    accentColor: '#FFFFFF',
    darkBg: 'dark' in t ? t.dark : false,
    getProgress: (s: AchievementSnapshot) =>
      Math.max(s.local.loginStreakDays || 0, s.local.bestLoginStreakDays || 0),
  })),

  // Flash Rider First Play
  {
    id: 'flash_rider_debut',
    title: 'Flash Rider Debut',
    jpTitle: '初陣',
    tier: 'SPECIAL',
    category: 'flash_rider',
    description: 'Bermain Flash Rider: Kana & Kanji Quest untuk pertama kali.',
    target: 1,
    unitLabel: 'sesi',
    icon: 'rider_first',
    bgColor: '#FFD21E',
    borderColor: '#92400E',
    accentColor: '#18181B',
    getProgress: (s) => s.local.flashRiderPlays,
  },

  // Dragon Slayer Series I - V + MAX
  ...(
    [
      { id: 'dragon_slayer_1', tier: 'I', target: 1, bg: '#56B4E9', border: '#1B5E86' },
      { id: 'dragon_slayer_2', tier: 'II', target: 5, bg: '#26A69A', border: '#0E5C54' },
      { id: 'dragon_slayer_3', tier: 'III', target: 15, bg: '#F4A261', border: '#9C4D15' },
      { id: 'dragon_slayer_4', tier: 'IV', target: 30, bg: '#EF5350', border: '#8E1D1B' },
      { id: 'dragon_slayer_5', tier: 'V', target: 50, bg: '#AB47BC', border: '#581C6B' },
      { id: 'dragon_slayer_max', tier: 'MAX', target: 100, bg: '#1F2937', border: '#FFD21E', dark: true },
    ] as const
  ).map((t) => ({
    id: t.id,
    seriesId: 'dragon_slayer',
    title: `Dragon Slayer ${t.tier}`,
    jpTitle: '竜殺し',
    tier: t.tier,
    category: 'flash_rider' as const,
    description: `Berhasil mengalahkan ${t.target} naga di dalam game Flash Rider.`,
    target: t.target,
    unitLabel: 'naga',
    icon: 'dragon' as const,
    bgColor: t.bg,
    borderColor: t.border,
    accentColor: '#FFFFFF',
    darkBg: 'dark' in t ? t.dark : false,
    getProgress: (s: AchievementSnapshot) => s.dragonsDefeated,
  })),

  // Flash Rider Playtime Marathon Series (30m -> 30 days MAX)
  ...(
    [
      { id: 'rider_time_1', tier: 'I', label: '30 Menit', target: 30 * 60, bg: '#A7F3D0', border: '#047857' },
      { id: 'rider_time_2', tier: 'II', label: '1 Jam', target: 3600, bg: '#6EE7B7', border: '#065F46' },
      { id: 'rider_time_3', tier: 'III', label: '2 Jam', target: 2 * 3600, bg: '#34D399', border: '#064E3B' },
      { id: 'rider_time_4', tier: 'IV', label: '5 Jam', target: 5 * 3600, bg: '#38BDF8', border: '#075985' },
      { id: 'rider_time_5', tier: 'V', label: '10 Jam', target: 10 * 3600, bg: '#818CF8', border: '#3730A3' },
      { id: 'rider_time_6', tier: 'VI', label: '1 Hari', target: 24 * 3600, bg: '#FBBF24', border: '#92400E' },
      { id: 'rider_time_7', tier: 'VII', label: '7 Hari', target: 7 * 24 * 3600, bg: '#FB923C', border: '#9A3412' },
      { id: 'rider_time_8', tier: 'VIII', label: '10 Hari', target: 10 * 24 * 3600, bg: '#F87171', border: '#991B1B' },
      { id: 'rider_time_9', tier: 'IX', label: '15 Hari', target: 15 * 24 * 3600, bg: '#E879F9', border: '#86198F' },
      { id: 'rider_time_max', tier: 'MAX', label: '30 Hari', target: 30 * 24 * 3600, bg: '#111827', border: '#FFD21E', dark: true },
    ] as const
  ).map((t) => ({
    id: t.id,
    seriesId: 'rider_marathon',
    title: `Rider Marathon ${t.tier}`,
    jpTitle: '修行時間',
    tier: t.tier,
    category: 'flash_rider' as const,
    description: `Bermain Flash Rider dengan total durasi ${t.label}.`,
    target: t.target,
    unitLabel: '',
    icon: 'clock_run' as const,
    bgColor: t.bg,
    borderColor: t.border,
    accentColor: '#18181B',
    darkBg: 'dark' in t ? t.dark : false,
    getProgress: (s: AchievementSnapshot) => s.local.flashRiderSeconds,
    formatProgress: (cur: number, tgt: number) => `${formatDuration(cur)} / ${formatDuration(tgt)}`,
  })),

  // Duck Hunt Score Tiers
  {
    id: 'duck_wood',
    seriesId: 'duck_hunt',
    title: 'Duck Hunt Kayu',
    tier: 'KAYU',
    category: 'games',
    description: 'Meraih skor minimal 1.000 di Kanji Duck Hunt.',
    target: 1000,
    unitLabel: 'pts',
    icon: 'duck_wood',
    bgColor: '#C59A6B',
    borderColor: '#6B4226',
    accentColor: '#3E2723',
    getProgress: (s) => s.duckHighScore,
  },
  {
    id: 'duck_bronze',
    seriesId: 'duck_hunt',
    title: 'Duck Hunt Bronze',
    tier: 'BRONZE',
    category: 'games',
    description: 'Meraih skor minimal 2.000 di Kanji Duck Hunt.',
    target: 2000,
    unitLabel: 'pts',
    icon: 'duck_bronze',
    bgColor: '#DF9564',
    borderColor: '#8C431C',
    accentColor: '#3E1C0A',
    getProgress: (s) => s.duckHighScore,
  },
  {
    id: 'duck_silver',
    seriesId: 'duck_hunt',
    title: 'Duck Hunt Silver',
    tier: 'SILVER',
    category: 'games',
    description: 'Meraih skor minimal 2.500 di Kanji Duck Hunt.',
    target: 2500,
    unitLabel: 'pts',
    icon: 'duck_silver',
    bgColor: '#CBD5E1',
    borderColor: '#475569',
    accentColor: '#0F172A',
    getProgress: (s) => s.duckHighScore,
  },
  {
    id: 'duck_gold',
    seriesId: 'duck_hunt',
    title: 'Duck Hunt Gold',
    tier: 'GOLD',
    category: 'games',
    description: 'Meraih skor minimal 3.000 di Kanji Duck Hunt.',
    target: 3000,
    unitLabel: 'pts',
    icon: 'duck_gold',
    bgColor: '#FFD21E',
    borderColor: '#A16207',
    accentColor: '#422006',
    getProgress: (s) => s.duckHighScore,
  },
  {
    id: 'duck_platinum',
    seriesId: 'duck_hunt',
    title: 'Duck Hunt Platinum',
    tier: 'PLATINUM',
    category: 'games',
    description: 'Meraih skor di atas 5.000 di Kanji Duck Hunt.',
    target: 5000,
    unitLabel: 'pts',
    icon: 'duck_platinum',
    bgColor: '#67E8F9',
    borderColor: '#0E7490',
    accentColor: '#083344',
    getProgress: (s) => s.duckHighScore,
  },
  {
    id: 'duck_legend',
    seriesId: 'duck_hunt',
    title: 'Duck Hunt Legend',
    tier: 'LEGEND',
    category: 'games',
    description: 'Meraih skor di atas 10.000 di Kanji Duck Hunt.',
    target: 10000,
    unitLabel: 'pts',
    icon: 'duck_legend',
    bgColor: '#1E1B4B',
    borderColor: '#FACC15',
    accentColor: '#FEF08A',
    darkBg: true,
    getProgress: (s) => s.duckHighScore,
  },

  // Course Completion Badges
  {
    id: 'course_kana_complete',
    title: 'Kana Master',
    jpTitle: '仮名達人',
    tier: 'SPECIAL',
    category: 'study',
    description: 'Menyelesaikan seluruh course Hiragana & Katakana.',
    target: 1,
    unitLabel: 'course',
    icon: 'kana_pair',
    bgColor: '#60A5FA',
    borderColor: '#1D4ED8',
    accentColor: '#FFFFFF',
    getProgress: (s) => (s.hasCompletedKanaCourse ? 1 : 0),
  },
  ...(
    [
      { lv: 'N5' as JlptLevel, bg: '#86EFAC', border: '#15803D', icon: 'course_n5' as const },
      { lv: 'N4' as JlptLevel, bg: '#7DD3FC', border: '#0369A1', icon: 'course_n4' as const },
      { lv: 'N3' as JlptLevel, bg: '#FDE047', border: '#A16207', icon: 'course_n3' as const },
      { lv: 'N2' as JlptLevel, bg: '#FDBA74', border: '#C2410C', icon: 'course_n2' as const },
      { lv: 'N1' as JlptLevel, bg: '#FCA5A5', border: '#B91C1C', icon: 'course_n1' as const },
    ]
  ).map((c) => ({
    id: `course_${c.lv.toLowerCase()}_complete`,
    seriesId: 'jlpt_courses',
    title: `JLPT ${c.lv} Graduate`,
    jpTitle: `${c.lv}修了`,
    tier: 'SPECIAL' as const,
    category: 'study' as const,
    description: `Menyelesaikan minimal satu course lengkap tingkat JLPT ${c.lv}.`,
    target: 1,
    unitLabel: 'course',
    icon: c.icon,
    bgColor: c.bg,
    borderColor: c.border,
    accentColor: '#18181B',
    getProgress: (s: AchievementSnapshot) => (s.completedJlptLevels.has(c.lv) ? 1 : 0),
  })),

  // Mock Exam Achievements
  {
    id: 'mock_challenger_1',
    seriesId: 'mock_exam',
    title: 'Exam Challenger I',
    tier: 'I',
    category: 'study',
    description: 'Menyelesaikan 1 kali simulasi JLPT Mock Test.',
    target: 1,
    unitLabel: 'ujian',
    icon: 'mock_challenger',
    bgColor: '#93C5FD',
    borderColor: '#1E40AF',
    accentColor: '#172554',
    getProgress: (s) => Math.max(s.quizzesCompleted, s.local.mockExamsCompleted),
  },
  {
    id: 'mock_challenger_2',
    seriesId: 'mock_exam',
    title: 'Exam Challenger II',
    tier: 'II',
    category: 'study',
    description: 'Menyelesaikan 5 kali simulasi JLPT Mock Test.',
    target: 5,
    unitLabel: 'ujian',
    icon: 'mock_challenger',
    bgColor: '#60A5FA',
    borderColor: '#1E3A8A',
    accentColor: '#FFFFFF',
    getProgress: (s) => Math.max(s.quizzesCompleted, s.local.mockExamsCompleted),
  },
  {
    id: 'mock_perfect',
    title: 'Perfect Score',
    jpTitle: '満点達成',
    tier: 'MAX',
    category: 'study',
    description: 'Meraih nilai sempurna 100% pada simulasi Mock Test JLPT.',
    target: 1,
    unitLabel: 'kali',
    icon: 'mock_perfect',
    bgColor: '#F43F5E',
    borderColor: '#881337',
    accentColor: '#FFFFFF',
    getProgress: (s) => s.local.perfectMockCount,
  },

  // Kanji Scanner & Detective
  {
    id: 'the_scanner',
    title: 'The Scanner',
    jpTitle: 'スキャナー',
    tier: 'I',
    category: 'tools',
    description: 'Memindai kanji menggunakan Kanji Snapshot / AR Camera Lens.',
    target: 1,
    unitLabel: 'scan',
    icon: 'scanner',
    bgColor: '#38BDF8',
    borderColor: '#0369A1',
    accentColor: '#FFFFFF',
    getProgress: (s) => s.local.kanjiScans + s.local.arScans,
  },
  {
    id: 'the_detective',
    title: 'The Detective',
    jpTitle: '探偵・示',
    tier: 'II',
    category: 'tools',
    description: 'Mengungkap petunjuk kanji 5 kali via Kanji Finder / AR Scanner.',
    target: 5,
    unitLabel: 'petunjuk',
    icon: 'detective',
    bgColor: '#F59E0B',
    borderColor: '#78350F',
    accentColor: '#18181B',
    getProgress: (s) => s.local.kanjiScans + s.local.arScans,
  },

  // Library Tools Mastery
  {
    id: 'unstoppable_learner',
    seriesId: 'library_tools',
    title: 'Unstoppable Learner',
    jpTitle: '探求者',
    tier: 'I',
    category: 'tools',
    description: 'Mencoba lebih dari 3 alat berbeda di Japanese Library.',
    target: 4,
    unitLabel: 'alat',
    icon: 'tools_unstoppable',
    bgColor: '#2DD4BF',
    borderColor: '#115E59',
    accentColor: '#134E4A',
    getProgress: (s) => s.local.libraryToolsUsed.length,
  },
  {
    id: 'hardworking_student',
    seriesId: 'library_tools',
    title: 'Hardworking Student',
    jpTitle: '努力家',
    tier: 'MAX',
    category: 'tools',
    description: 'Menggunakan seluruh alat yang tersedia di Japanese Library.',
    target: ALL_LIBRARY_TOOLS.length,
    unitLabel: 'alat',
    icon: 'tools_hardworking',
    bgColor: '#4F46E5',
    borderColor: '#1E1B4B',
    accentColor: '#FFD21E',
    darkBg: true,
    getProgress: (s) => s.local.libraryToolsUsed.length,
  },

  // Tracing Brush Achievement
  {
    id: 'calligrapher_brush',
    title: 'Calligrapher Brush',
    jpTitle: '筆の道',
    tier: 'I',
    category: 'tools',
    description: 'Mencoba menggambar / tracing kana atau kanji sebanyak 3 kali.',
    target: 3,
    unitLabel: 'goresan',
    icon: 'brush',
    bgColor: '#FB7185',
    borderColor: '#9F1239',
    accentColor: '#FFFFFF',
    getProgress: (s) => s.local.tracingAttempts,
  },

  // Shogi Achievements
  {
    id: 'shogi_apprentice',
    title: 'Shogi Apprentice',
    jpTitle: '将棋入門',
    tier: 'I',
    category: 'shogi',
    description: 'Mempelajari seluruh aturan dasar di Tutorial Shogi.',
    target: 1,
    unitLabel: 'selesai',
    icon: 'shogi_tutorial',
    bgColor: '#E6BE7A',
    borderColor: '#7C4A1D',
    accentColor: '#3E2723',
    getProgress: (s) => (s.local.shogiTutorialDone ? 1 : 0),
  },
  {
    id: 'shogi_first_win',
    seriesId: 'shogi_wins',
    title: 'Shogi Tactician I',
    jpTitle: '初勝利',
    tier: 'I',
    category: 'shogi',
    description: 'Memenangkan 1 pertandingan Shogi melawan komputer.',
    target: 1,
    unitLabel: 'menang',
    icon: 'shogi_win',
    bgColor: '#A3E635',
    borderColor: '#3F6212',
    accentColor: '#1A2E05',
    getProgress: (s) => s.local.shogiWins,
  },
  {
    id: 'shogi_master',
    seriesId: 'shogi_wins',
    title: 'Shogi Strategist II',
    jpTitle: '棋士',
    tier: 'II',
    category: 'shogi',
    description: 'Memenangkan 5 pertandingan Shogi melawan komputer.',
    target: 5,
    unitLabel: 'menang',
    icon: 'shogi_master',
    bgColor: '#1F2937',
    borderColor: '#E6BE7A',
    accentColor: '#FDE68A',
    darkBg: true,
    getProgress: (s) => s.local.shogiWins,
  },

  // Articles Achievements
  {
    id: 'cultural_reader',
    seriesId: 'articles',
    title: 'Cultural Reader',
    jpTitle: '読書家',
    tier: 'I',
    category: 'articles',
    description: 'Membaca 3 artikel budaya, visa, kerja, atau ujian Jepang.',
    target: 3,
    unitLabel: 'artikel',
    icon: 'article_reader',
    bgColor: '#FDE68A',
    borderColor: '#B45309',
    accentColor: '#78350F',
    getProgress: (s) => s.local.articlesRead.length,
  },
  {
    id: 'cultural_reader_2',
    seriesId: 'articles',
    title: 'Cultural Reader II',
    jpTitle: '博識',
    tier: 'II',
    category: 'articles',
    description: 'Membaca 6 artikel panduan Jepang di Reading Hub.',
    target: 6,
    unitLabel: 'artikel',
    icon: 'article_reader',
    bgColor: '#F59E0B',
    borderColor: '#78350F',
    accentColor: '#18181B',
    getProgress: (s) => s.local.articlesRead.length,
  },
  {
    id: 'japan_insider',
    seriesId: 'articles',
    title: 'Japan Insider',
    jpTitle: '日本通',
    tier: 'MAX',
    category: 'articles',
    description: 'Membaca seluruh artikel panduan Jepang di Reading Hub.',
    target: TOTAL_JAPAN_ARTICLES,
    unitLabel: 'artikel',
    icon: 'article_insider',
    bgColor: '#DC2626',
    borderColor: '#7F1D1D',
    accentColor: '#FFFFFF',
    getProgress: (s) => s.local.articlesRead.length,
  },

  // Article Feedback / Reaction Achievements
  {
    id: 'helpful_reader_1',
    seriesId: 'article_feedback',
    title: 'Voice of Reader I',
    jpTitle: '感想',
    tier: 'I',
    category: 'articles',
    description: 'Memberikan reaksi atau feedback pada 1 artikel.',
    target: 1,
    unitLabel: 'reaksi',
    icon: 'feedback_heart',
    bgColor: '#FB7185',
    borderColor: '#881337',
    accentColor: '#FFFFFF',
    getProgress: (s) => s.local.feedbacksGiven,
  },
  {
    id: 'helpful_reader_2',
    seriesId: 'article_feedback',
    title: 'Community Critic II',
    jpTitle: '批評家',
    tier: 'II',
    category: 'articles',
    description: 'Memberikan reaksi atau feedback pada 5 artikel berbeda.',
    target: 5,
    unitLabel: 'reaksi',
    icon: 'feedback_heart',
    bgColor: '#F43F5E',
    borderColor: '#4C0519',
    accentColor: '#FFE4E6',
    getProgress: (s) => s.local.feedbacksGiven,
  },

  // Kanji Collector Series I - V + MAX
  ...(
    [
      { id: 'kanji_collector_1', tier: 'I', target: 10, bg: '#FDE68A', border: '#B45309' },
      { id: 'kanji_collector_2', tier: 'II', target: 30, bg: '#FBBF24', border: '#92400E' },
      { id: 'kanji_collector_3', tier: 'III', target: 75, bg: '#FB923C', border: '#9A3412' },
      { id: 'kanji_collector_4', tier: 'IV', target: 150, bg: '#F87171', border: '#991B1B' },
      { id: 'kanji_collector_5', tier: 'V', target: 300, bg: '#C084FC', border: '#581C87' },
      { id: 'kanji_collector_max', tier: 'MAX', target: 500, bg: '#18181B', border: '#FFD21E', dark: true },
    ] as const
  ).map((t) => ({
    id: t.id,
    seriesId: 'kanji_collector',
    title: `Kanji Collector ${t.tier}`,
    jpTitle: '漢字収集',
    tier: t.tier,
    category: 'study' as const,
    description: `Menguasai ${t.target} karakter kanji di dalam progres belajar.`,
    target: t.target,
    unitLabel: 'kanji',
    icon: 'kanji_stack' as const,
    bgColor: t.bg,
    borderColor: t.border,
    accentColor: '#18181B',
    darkBg: 'dark' in t ? t.dark : false,
    getProgress: (s: AchievementSnapshot) => s.masteredKanjiCount,
  })),

  // Quiz Grinder Series I - V + MAX
  ...(
    [
      { id: 'quiz_grinder_1', tier: 'I', target: 3, bg: '#A5F3FC', border: '#0E7490' },
      { id: 'quiz_grinder_2', tier: 'II', target: 10, bg: '#38BDF8', border: '#075985' },
      { id: 'quiz_grinder_3', tier: 'III', target: 25, bg: '#60A5FA', border: '#1E40AF' },
      { id: 'quiz_grinder_4', tier: 'IV', target: 50, bg: '#818CF8', border: '#3730A3' },
      { id: 'quiz_grinder_5', tier: 'V', target: 100, bg: '#A78BFA', border: '#5B21B6' },
      { id: 'quiz_grinder_max', tier: 'MAX', target: 200, bg: '#0F172A', border: '#38BDF8', dark: true },
    ] as const
  ).map((t) => ({
    id: t.id,
    seriesId: 'quiz_grinder',
    title: `Quiz Grinder ${t.tier}`,
    jpTitle: '練習問題',
    tier: t.tier,
    category: 'study' as const,
    description: `Menyelesaikan total ${t.target} sesi kuis bahasa Jepang.`,
    target: t.target,
    unitLabel: 'kuis',
    icon: 'quiz_bolt' as const,
    bgColor: t.bg,
    borderColor: t.border,
    accentColor: '#18181B',
    darkBg: 'dark' in t ? t.dark : false,
    getProgress: (s: AchievementSnapshot) => s.quizzesCompleted,
  })),

  // Lesson Finisher Series I - III + MAX
  ...(
    [
      { id: 'lesson_finisher_1', tier: 'I', target: 5, bg: '#BBF7D0', border: '#15803D' },
      { id: 'lesson_finisher_2', tier: 'II', target: 20, bg: '#4ADE80', border: '#166534' },
      { id: 'lesson_finisher_3', tier: 'III', target: 50, bg: '#10B981', border: '#065F46' },
      { id: 'lesson_finisher_max', tier: 'MAX', target: 100, bg: '#064E3B', border: '#FFD21E', dark: true },
    ] as const
  ).map((t) => ({
    id: t.id,
    seriesId: 'lesson_finisher',
    title: `Lesson Finisher ${t.tier}`,
    jpTitle: '修了証',
    tier: t.tier,
    category: 'study' as const,
    description: `Menyelesaikan ${t.target} unit pelajaran di seluruh course.`,
    target: t.target,
    unitLabel: 'unit',
    icon: 'lesson_scroll' as const,
    bgColor: t.bg,
    borderColor: t.border,
    accentColor: '#18181B',
    darkBg: 'dark' in t ? t.dark : false,
    getProgress: (s: AchievementSnapshot) =>
      Object.values(s.completedLessons || {}).filter(Boolean).length,
  })),

  // Expanded Brush Series (II, III, MAX)
  ...(
    [
      { id: 'calligrapher_brush_2', tier: 'II', target: 10, bg: '#F43F5E', border: '#881337' },
      { id: 'calligrapher_brush_3', tier: 'III', target: 25, bg: '#E11D48', border: '#4C0519' },
      { id: 'calligrapher_brush_max', tier: 'MAX', target: 50, bg: '#1F2937', border: '#FB7185', dark: true },
    ] as const
  ).map((t) => ({
    id: t.id,
    seriesId: 'calligrapher_brush',
    title: `Calligrapher Brush ${t.tier}`,
    jpTitle: '書道家',
    tier: t.tier,
    category: 'tools' as const,
    description: `Berlatih menggambar / tracing kana atau kanji sebanyak ${t.target} kali.`,
    target: t.target,
    unitLabel: 'goresan',
    icon: 'brush' as const,
    bgColor: t.bg,
    borderColor: t.border,
    accentColor: '#FFFFFF',
    darkBg: 'dark' in t ? t.dark : false,
    getProgress: (s: AchievementSnapshot) => s.local.tracingAttempts,
  })),

  // Expanded Detective Series (III, MAX)
  {
    id: 'the_detective_3',
    seriesId: 'detective',
    title: 'Detective Master III',
    jpTitle: '名探偵',
    tier: 'III',
    category: 'tools',
    description: 'Memindai kanji 15 kali via Kanji Finder / AR Scanner.',
    target: 15,
    unitLabel: 'petunjuk',
    icon: 'detective',
    bgColor: '#EA580C',
    borderColor: '#7C2D12',
    accentColor: '#FFFFFF',
    getProgress: (s) => s.local.kanjiScans + s.local.arScans,
  },
  {
    id: 'the_detective_max',
    seriesId: 'detective',
    title: 'Sherlock Kanji MAX',
    jpTitle: '神眼',
    tier: 'MAX',
    category: 'tools',
    description: 'Memindai kanji 40 kali via Kanji Finder / AR Scanner.',
    target: 40,
    unitLabel: 'petunjuk',
    icon: 'detective',
    bgColor: '#18181B',
    borderColor: '#F59E0B',
    accentColor: '#FEF08A',
    darkBg: true,
    getProgress: (s) => s.local.kanjiScans + s.local.arScans,
  },

  // Expanded Shogi Series (III, MAX, Veteran)
  {
    id: 'shogi_veteran',
    title: 'Shogi Veteran',
    jpTitle: '対局数',
    tier: 'I',
    category: 'shogi',
    description: 'Bermain 10 pertandingan Shogi melawan komputer.',
    target: 10,
    unitLabel: 'main',
    icon: 'shogi_veteran',
    bgColor: '#D97706',
    borderColor: '#451A03',
    accentColor: '#FEF3C7',
    getProgress: (s) => s.local.shogiGamesPlayed,
  },
  {
    id: 'shogi_grandmaster_3',
    seriesId: 'shogi_wins',
    title: 'Shogi Tactician III',
    jpTitle: '名人',
    tier: 'III',
    category: 'shogi',
    description: 'Memenangkan 15 pertandingan Shogi melawan komputer.',
    target: 15,
    unitLabel: 'menang',
    icon: 'shogi_master',
    bgColor: '#7C2D12',
    borderColor: '#FDE68A',
    accentColor: '#FEF3C7',
    darkBg: true,
    getProgress: (s) => s.local.shogiWins,
  },
  {
    id: 'shogi_grandmaster_max',
    seriesId: 'shogi_wins',
    title: 'Shogi Ryuo MAX',
    jpTitle: '竜王',
    tier: 'MAX',
    category: 'shogi',
    description: 'Memenangkan 30 pertandingan Shogi melawan komputer.',
    target: 30,
    unitLabel: 'menang',
    icon: 'shogi_master',
    bgColor: '#09090B',
    borderColor: '#FFD21E',
    accentColor: '#FFD21E',
    darkBg: true,
    getProgress: (s) => s.local.shogiWins,
  },
];

export function buildAchievementSnapshot(params: {
  stats: UserStatsData;
  masteredKanji: string[];
  completedLessons: Record<string, boolean>;
  allCourses: CourseItem[];
}): AchievementSnapshot {
  const local = loadAchievementLocal();
  const completedJlptLevels = new Set<JlptLevel>();
  let hasCompletedKanaCourse = false;

  for (const course of params.allCourses) {
    if (!course.lessons || course.lessons.length === 0) continue;
    const allDone = course.lessons.every((l) => params.completedLessons[l.id]);
    if (allDone) {
      const idLower = course.id.toLowerCase();
      const titleLower = course.title.toLowerCase();
      if (
        idLower.includes('kana') ||
        titleLower.includes('hiragana') ||
        titleLower.includes('katakana')
      ) {
        hasCompletedKanaCourse = true;
      }
      if (course.level) completedJlptLevels.add(course.level);
    }
  }

  return {
    local,
    dragonsDefeated: countDragonsDefeated(),
    duckHighScore: params.stats.duckHighScore || 0,
    quizzesCompleted: params.stats.quizzesCompleted || 0,
    masteredKanjiCount: params.masteredKanji.length,
    completedLessons: params.completedLessons,
    allCourses: params.allCourses,
    hasCompletedKanaCourse,
    completedJlptLevels,
    totalLibraryTools: ALL_LIBRARY_TOOLS.length,
    totalArticles: TOTAL_JAPAN_ARTICLES,
  };
}

export function evaluateAchievements(
  snapshot: AchievementSnapshot,
  persistNewUnlocks = false
): EvaluatedAchievement[] {
  const unlockedSet = new Set(snapshot.local.unlockedIds);
  const unlockedAtMap = { ...snapshot.local.unlockedAt };
  const newlyUnlocked: AchievementDef[] = [];

  const result: EvaluatedAchievement[] = ACHIEVEMENTS.map((def) => {
    const rawCurrent = Math.max(0, def.getProgress(snapshot));
    const alreadyUnlocked = unlockedSet.has(def.id);
    const unlocked = alreadyUnlocked || rawCurrent >= def.target;
    if (unlocked && !alreadyUnlocked) {
      unlockedSet.add(def.id);
      unlockedAtMap[def.id] = new Date().toISOString();
      newlyUnlocked.push(def);
    }
    const clamped = Math.min(rawCurrent, def.target);
    const pct = Math.min(100, Math.round((clamped / Math.max(1, def.target)) * 100));
    const progressText = def.formatProgress
      ? def.formatProgress(rawCurrent, def.target)
      : `${Math.min(rawCurrent, def.target).toLocaleString()} / ${def.target.toLocaleString()}${def.unitLabel ? ` ${def.unitLabel}` : ''}`;

    return {
      ...def,
      current: rawCurrent,
      unlocked,
      unlockedAt: unlockedAtMap[def.id],
      pct: unlocked ? 100 : pct,
      progressText,
    };
  });

  if (persistNewUnlocks && newlyUnlocked.length > 0) {
    saveAchievementLocal({
      ...snapshot.local,
      unlockedIds: Array.from(unlockedSet),
      unlockedAt: unlockedAtMap,
    });
    emitAchievementUpdate(newlyUnlocked);
  }

  return result;
}

// ---------------------------------------------------------------------------
// Lightweight Event Mutators (call from anywhere in the app!)
// ---------------------------------------------------------------------------
function mutateLocal(updater: (prev: AchievementLocalData) => AchievementLocalData): void {
  if (typeof window === 'undefined') return;
  const prev = loadAchievementLocal();
  const next = updater(prev);
  saveAchievementLocal(next);
  // Emit subtle refresh so Achievement UI stays live
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { newlyUnlocked: [] } }));
}

export function recordFlashRiderPlay(): void {
  mutateLocal((d) => ({ ...d, flashRiderPlays: d.flashRiderPlays + 1 }));
}

export function recordFlashRiderSeconds(deltaSec: number): void {
  if (deltaSec <= 0) return;
  mutateLocal((d) => ({ ...d, flashRiderSeconds: d.flashRiderSeconds + deltaSec }));
}

export function recordMockExamResult(correct: number, total: number): void {
  if (total <= 0) return;
  mutateLocal((d) => ({
    ...d,
    mockExamsCompleted: d.mockExamsCompleted + 1,
    perfectMockCount: correct === total ? d.perfectMockCount + 1 : d.perfectMockCount,
  }));
}

export function recordKanjiScan(): void {
  mutateLocal((d) => ({ ...d, kanjiScans: d.kanjiScans + 1 }));
}

export function recordArScan(): void {
  mutateLocal((d) => ({ ...d, arScans: d.arScans + 1 }));
}

export function recordTracingAttempt(): void {
  mutateLocal((d) => ({ ...d, tracingAttempts: d.tracingAttempts + 1 }));
}

export function recordLibraryToolUsed(toolId: string): void {
  if (!toolId || toolId === 'hub') return;
  mutateLocal((d) => {
    if (d.libraryToolsUsed.includes(toolId)) return d;
    return { ...d, libraryToolsUsed: [...d.libraryToolsUsed, toolId] };
  });
}

export function recordShogiTutorialComplete(): void {
  mutateLocal((d) => ({ ...d, shogiTutorialDone: true }));
}

export function recordShogiResult(won: boolean): void {
  mutateLocal((d) => ({
    ...d,
    shogiGamesPlayed: d.shogiGamesPlayed + 1,
    shogiWins: won ? d.shogiWins + 1 : d.shogiWins,
  }));
}

export function recordArticleRead(articleId: string): void {
  if (!articleId) return;
  mutateLocal((d) => {
    if (d.articlesRead.includes(articleId)) return d;
    return { ...d, articlesRead: [...d.articlesRead, articleId] };
  });
}

export function recordArticleFeedback(): void {
  mutateLocal((d) => ({ ...d, feedbacksGiven: (d.feedbacksGiven || 0) + 1 }));
}

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - 1);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function recordDailyLogin(): void {
  if (typeof window === 'undefined') return;
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const prev = loadAchievementLocal();
  if (prev.lastLoginDate === today && prev.loginStreakDays >= 1) return;

  let nextStreak = 1;
  if (prev.lastLoginDate === yesterday) {
    nextStreak = (prev.loginStreakDays || 0) + 1;
  }
  const nextBest = Math.max(prev.bestLoginStreakDays || 0, nextStreak);
  saveAchievementLocal({
    ...prev,
    loginStreakDays: nextStreak,
    bestLoginStreakDays: nextBest,
    lastLoginDate: today,
  });
}

export function buildAchievementShareCaption(
  item: { id: string; title: string; category: string; target: number },
  streakDays: number
): string {
  if (item.category === 'streak') {
    const days = Math.max(streakDays, item.target);
    return `Saya sudah login streak ${days} hari di NihongoFlash! Ayo belajar bahasa Jepang bareng setiap hari ⚡🔥 #NihongoFlash #BelajarBahasaJepang`;
  }
  if (item.category === 'flash_rider') {
    return `Hey! Saya main game Flash Rider di NihongoFlash dan baru membuka badge "${item.title}"! 🐉⚡ #NihongoFlash #FlashRider`;
  }
  if (item.category === 'shogi') {
    return `Saya baru membuka badge "${item.title}" saat main Shogi di NihongoFlash! Berani tanding? ♟️⚡ #NihongoFlash #Shogi`;
  }
  if (item.category === 'games') {
    return `Hey! Saya main game seru di NihongoFlash dan meraih badge "${item.title}"! 🎯⚡ #NihongoFlash`;
  }
  return `Baru saja membuka achievement "${item.title}" di NihongoFlash! Belajar bahasa Jepang jadi makin seru ⚡🇯🇵 #NihongoFlash`;
}
