import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Flame, Lock, Share2, Trophy, X } from 'lucide-react';
import type { CourseItem, UserStatsData } from '../types/lms';
import {
  buildAchievementShareCaption,
  buildAchievementSnapshot,
  evaluateAchievements,
  loadAchievementLocal,
  recordDailyLogin,
  subscribeAchievements,
  type AchievementCategory,
  type EvaluatedAchievement,
} from '../utils/achievements';
import { AchievementBadgeSvg } from './AchievementBadgeSvg';

interface AchievementsViewProps {
  stats: UserStatsData;
  masteredKanji: string[];
  completedLessons: Record<string, boolean>;
  allCourses: CourseItem[];
  layoutMode?: 'mobile' | 'desktop';
}

const CATEGORIES: { id: AchievementCategory; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'streak', label: 'Login Streak' },
  { id: 'flash_rider', label: 'Flash Rider' },
  { id: 'games', label: 'Duck Hunt' },
  { id: 'study', label: 'Kursus & Ujian' },
  { id: 'tools', label: 'Library & Alat' },
  { id: 'shogi', label: 'Shogi' },
  { id: 'articles', label: 'Artikel' },
];

function downloadAchievementCardPng(item: EvaluatedAchievement, caption: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#18181B');
  grad.addColorStop(1, '#262421');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  // Subtle accent border
  ctx.strokeStyle = item.borderColor;
  ctx.lineWidth = 22;
  ctx.strokeRect(48, 48, 984, 984);

  // Brand top
  ctx.fillStyle = '#FFD21E';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚡ NIHONGOFLASH', 540, 148);

  // Emblem card center
  ctx.fillStyle = item.borderColor;
  ctx.beginPath();
  ctx.roundRect(350, 210, 380, 380, 68);
  ctx.fill();
  ctx.fillStyle = item.bgColor;
  ctx.beginPath();
  ctx.roundRect(376, 236, 328, 328, 52);
  ctx.fill();

  // Center icon glyph
  ctx.fillStyle = item.icon === 'first_step' ? '#FFD21E' : '#FFFFFF';
  ctx.font = 'bold 148px sans-serif';
  const glyph =
    item.icon === 'first_step'
      ? '⚡'
      : item.icon === 'login_streak'
      ? '🔥'
      : item.icon === 'dragon'
      ? '🐉'
      : item.icon === 'shogi_win' || item.icon === 'shogi_master' || item.icon === 'shogi_tutorial'
      ? '王'
      : '🏆';
  ctx.fillText(glyph, 540, 450);

  // Tier pill
  ctx.fillStyle = '#09090B';
  ctx.beginPath();
  ctx.roundRect(450, 550, 180, 58, 16);
  ctx.fill();
  ctx.strokeStyle = '#FFD21E';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#FFD21E';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(item.tier, 540, 590);

  // Title & description
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText(item.title, 540, 700);

  ctx.fillStyle = '#D4D4D8';
  ctx.font = '32px sans-serif';
  const words = caption.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (test.length > 42) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  lines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, 540, 780 + idx * 46);
  });

  ctx.fillStyle = '#A1A1AA';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(item.unlocked ? 'ACHIEVEMENT UNLOCKED' : `PROGRES: ${item.progressText}`, 540, 965);

  const link = document.createElement('a');
  link.download = `nihongoflash-${item.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  stats,
  masteredKanji,
  completedLessons,
  allCourses,
  layoutMode = 'desktop',
}) => {
  const isMobile = layoutMode === 'mobile';
  const [category, setCategory] = useState<AchievementCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [selected, setSelected] = useState<EvaluatedAchievement | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    recordDailyLogin();
    setRefreshNonce((n) => n + 1);
    return subscribeAchievements(() => {
      setRefreshNonce((n) => n + 1);
    });
  }, []);

  const streakDays = useMemo(() => {
    void refreshNonce;
    const local = loadAchievementLocal();
    return Math.max(1, local.loginStreakDays || 1);
  }, [refreshNonce]);

  const evaluated = useMemo(() => {
    void refreshNonce;
    const snap = buildAchievementSnapshot({
      stats,
      masteredKanji,
      completedLessons,
      allCourses,
    });
    return evaluateAchievements(snap, true);
  }, [stats, masteredKanji, completedLessons, allCourses, refreshNonce]);

  const unlockedCount = useMemo(
    () => evaluated.filter((a) => a.unlocked).length,
    [evaluated]
  );

  const filtered = useMemo(() => {
    return evaluated.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (statusFilter === 'unlocked' && !item.unlocked) return false;
      if (statusFilter === 'locked' && item.unlocked) return false;
      return true;
    });
  }, [evaluated, category, statusFilter]);

  const overallPct = evaluated.length
    ? Math.round((unlockedCount / evaluated.length) * 100)
    : 0;

  const selectedCaption = selected
    ? buildAchievementShareCaption(selected, streakDays)
    : '';

  const handleCopyCaption = async () => {
    if (!selected || !selectedCaption) return;
    try {
      await navigator.clipboard.writeText(selectedCaption);
      setCopiedId(selected.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleNativeShare = async () => {
    if (!selected || !selectedCaption || typeof navigator === 'undefined') return;
    if ('share' in navigator) {
      try {
        await navigator.share({
          title: `NihongoFlash — ${selected.title}`,
          text: selectedCaption,
        });
      } catch {
        // user canceled share sheet
      }
    } else {
      void handleCopyCaption();
    }
  };

  return (
    <div className="space-y-4">
      {/* Dark Chess.com-inspired Showcase Header */}
      <div className="rounded-3xl bg-[#262421] text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-[#FFD21E]">
                <Trophy className="w-4 h-4" />
                <span>Koleksi Badge &amp; Pencapaian</span>
              </span>
              <span className="flex items-center gap-1 text-orange-400">
                <Flame className="w-4 h-4" />
                <span>Streak {streakDays} hari</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Achievements
            </h2>
            <p className="text-xs text-zinc-400">
              Terbuka {unlockedCount} dari {evaluated.length} pencapaian · {overallPct}% selesai
            </p>
          </div>

          <div className="w-full sm:w-56 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-zinc-300 tabular-nums">
              <span>Progres Total</span>
              <span className="font-bold text-[#FFD21E]">{overallPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-[#FFD21E] transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5 max-w-full">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  category === c.id
                    ? 'bg-[#FFD21E] text-zinc-950'
                    : 'bg-zinc-800/90 text-zinc-300 hover:bg-zinc-700 hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-800 shrink-0">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'unlocked', label: 'Terbuka' },
                { id: 'locked', label: 'Terkunci' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === st.id
                    ? 'bg-zinc-950 text-[#FFD21E]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chess.com-style Flat Rounded-Square Badge Grid */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-400">
            Belum ada achievement pada filter ini.
          </div>
        ) : (
          <div
            className={`grid ${
              isMobile ? 'grid-cols-3 gap-x-2 gap-y-5' : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-x-4 gap-y-6'
            } pt-2`}
          >
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="group flex flex-col items-center text-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD21E] rounded-xl p-1.5 transition-transform hover:-translate-y-0.5 active:scale-95"
              >
                <div className="relative">
                  <AchievementBadgeSvg
                    icon={item.icon}
                    bgColor={item.bgColor}
                    borderColor={item.borderColor}
                    tier={item.tier}
                    unlocked={item.unlocked}
                    size={isMobile ? 'sm' : 'md'}
                  />
                  {!item.unlocked && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-zinc-900 border border-zinc-600 flex items-center justify-center text-zinc-300">
                      <Lock className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                <div className="w-full min-w-0 space-y-0.5 mt-0.5">
                  <div
                    className={`text-[11px] sm:text-xs font-bold leading-tight line-clamp-2 ${
                      item.unlocked ? 'text-zinc-100' : 'text-zinc-500'
                    }`}
                  >
                    {item.title}
                  </div>
                  <div className="text-[10px] text-zinc-400 tabular-nums">
                    {item.unlocked ? 'Selesai' : item.progressText}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Achievement Detail & Social Share Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[80] bg-zinc-950/65 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#262421] text-white border border-zinc-700 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-semibold text-zinc-400">
                {selected.unlocked ? 'Pencapaian Terbuka' : 'Belum Terbuka'}
                {selected.jpTitle ? ` · ${selected.jpTitle}` : ''}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup"
                className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center gap-3">
              <AchievementBadgeSvg
                icon={selected.icon}
                bgColor={selected.bgColor}
                borderColor={selected.borderColor}
                tier={selected.tier}
                unlocked={selected.unlocked}
                size="lg"
              />
              <div className="space-y-1 pt-1">
                <h3 className="text-lg font-extrabold text-white">{selected.title}</h3>
                <p className="text-xs text-zinc-300 leading-relaxed max-w-xs">
                  {selected.description}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-zinc-300 tabular-nums">
                <span>Progres</span>
                <span className="font-bold text-[#FFD21E]">{selected.progressText}</span>
              </div>
              <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    selected.unlocked ? 'bg-emerald-400' : 'bg-[#FFD21E]'
                  }`}
                  style={{ width: `${selected.pct}%` }}
                />
              </div>
              {selected.unlocked && selected.unlockedAt && (
                <div className="text-[11px] text-zinc-400 text-center pt-1">
                  Diraih pada {new Date(selected.unlockedAt).toLocaleDateString('id-ID')}
                </div>
              )}
            </div>

            {/* Shareable Social Media Card Controls */}
            <div className="rounded-2xl bg-zinc-900/90 border border-zinc-700/80 p-3.5 space-y-2.5">
              <div className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-[#FFD21E]" />
                <span>Bagikan ke Media Sosial</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed bg-zinc-950/70 rounded-xl p-2.5 border border-zinc-800">
                {selectedCaption}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyCaption()}
                  className="py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white flex items-center justify-center gap-1.5"
                >
                  {copiedId === selected.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Caption</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadAchievementCardPng(selected, selectedCaption)}
                  className="py-2 px-3 rounded-xl bg-[#FFD21E] hover:bg-amber-300 text-xs font-bold text-zinc-950 flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Kartu PNG</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(selectedCaption)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 text-center"
                >
                  WhatsApp
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(selectedCaption)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 rounded-lg bg-sky-600/20 border border-sky-500/40 text-sky-300 hover:bg-sky-600/30 text-center"
                >
                  X / Twitter
                </a>
                <button
                  type="button"
                  onClick={() => void handleNativeShare()}
                  className="py-1.5 rounded-lg bg-zinc-800 border border-zinc-600 text-zinc-200 hover:bg-zinc-700 text-center"
                >
                  Share Lain
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
