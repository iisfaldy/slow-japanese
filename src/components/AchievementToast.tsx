import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  subscribeAchievements,
  type AchievementDef,
} from '../utils/achievements';
import { AchievementBadgeSvg } from './AchievementBadgeSvg';

export const AchievementToast: React.FC = () => {
  const [queue, setQueue] = useState<AchievementDef[]>([]);

  useEffect(() => {
    return subscribeAchievements((newlyUnlocked) => {
      if (!newlyUnlocked || newlyUnlocked.length === 0) return;
      setQueue((prev) => {
        const existing = new Set(prev.map((a) => a.id));
        const additions = newlyUnlocked.filter((a) => !existing.has(a.id));
        return [...prev, ...additions].slice(0, 5);
      });
    });
  }, []);

  const current = queue[0] || null;

  useEffect(() => {
    if (!current) return;
    const timer = window.setTimeout(() => {
      setQueue((prev) => prev.slice(1));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [current]);

  if (!current) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 right-4 z-[90] w-[300px] sm:w-[330px] max-w-[calc(100vw-2rem)] bg-[#1F1E1B] text-white border border-zinc-700 rounded-2xl p-3.5 shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-3 duration-200"
    >
      <AchievementBadgeSvg
        icon={current.icon}
        bgColor={current.bgColor}
        borderColor={current.borderColor}
        tier={current.tier}
        unlocked
        size="sm"
      />
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-bold text-[#FFD21E] tracking-wide">
          Achievement Terbuka!
        </div>
        <div className="text-sm font-extrabold text-white truncate">
          {current.title}
        </div>
        <div className="text-[11px] text-zinc-300 line-clamp-2 leading-snug">
          {current.description}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setQueue((prev) => prev.slice(1))}
        aria-label="Tutup notifikasi"
        className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
