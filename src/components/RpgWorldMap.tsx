import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crown, Play, RotateCcw, Trophy } from 'lucide-react';
import {
  BOSS_STAGES,
  ISLANDS,
  MONSTER_ROSTER,
  TIER_ORDER,
  getWaveForArea,
  type BossStage,
  type RpgSaveData,
  type RpgTier,
} from '../data/riderRpgData';

interface RpgWorldMapProps {
  save: RpgSaveData;
  onStartStage: (stage: BossStage, waveNumber: number) => void;
}

const ELEMENT_TAG: Record<string, string> = {
  fire: '火 Fire',
  water: '水 Water',
  river: '川 River',
  wood: '木 Wood',
  wind: '風 Wind',
  lightning: '電 Lightning',
};

const TIER_LABEL: Record<RpgTier, string> = {
  KANA: 'Kana (2)',
  N5: 'N5 (5)',
  N4: 'N4 (7)',
  N3: 'N3 (7)',
  N2: 'N2 (7)',
  N1: 'N1 (7)',
};

export const RpgWorldMap: React.FC<RpgWorldMapProps> = ({ save, onStartStage }) => {
  const initialStage = useMemo(() => {
    const firstUncleared = BOSS_STAGES.find((s) => !save.clearedStages.includes(s.id));
    return firstUncleared || BOSS_STAGES[0];
  }, []);

  const [selectedTier, setSelectedTier] = useState<RpgTier>(initialStage.tier);
  const [selectedChapter, setSelectedChapter] = useState<1 | 2 | 3>(initialStage.chapter || 1);

  const effectiveChapter: 1 | 2 | 3 = selectedTier === 'KANA' ? 1 : selectedChapter;

  const tierStages = useMemo(
    () => BOSS_STAGES.filter((s) => s.tier === selectedTier && (s.chapter || 1) === effectiveChapter),
    [selectedTier, effectiveChapter]
  );
  const tierIslands = useMemo(
    () => ISLANDS.filter((i) => i.tier === selectedTier && (i.chapter || 1) === effectiveChapter),
    [selectedTier, effectiveChapter]
  );

  const [selectedId, setSelectedId] = useState<number>(initialStage.id);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(
    () => tierStages.find((s) => s.id === selectedId) || tierStages[0] || BOSS_STAGES[0],
    [tierStages, selectedId]
  );

  const islandMonsters = useMemo(
    () => MONSTER_ROSTER.filter((m) => !m.isBoss && m.islandId === selected.islandId),
    [selected.islandId]
  );

  const isCleared = save.clearedStages.includes(selected.id);
  const nextWave = getWaveForArea(save, selected);
  const isBossWave = nextWave >= selected.totalWaves;
  const mapViewWidth = Math.max(1, tierIslands.length) * 48 + 8;
  const mapPxWidth = tierIslands.length === 2 ? 460 : Math.max(980, tierIslands.length * 195);
  const tierClearedCount = tierStages.filter((s) => save.clearedStages.includes(s.id)).length;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const pct = selected.mapPos.x / mapViewWidth;
    el.scrollTo({
      left: Math.max(0, pct * el.scrollWidth - el.clientWidth / 2),
      behavior: 'smooth',
    });
  }, [selected.id, selected.mapPos.x, mapViewWidth]);

  const handleSelectTier = (tier: RpgTier) => {
    setSelectedTier(tier);
    const ch: 1 | 2 | 3 = tier === 'KANA' ? 1 : selectedChapter;
    if (tier === 'KANA') setSelectedChapter(1);
    const firstInTier = BOSS_STAGES.filter((s) => s.tier === tier && (s.chapter || 1) === ch);
    const nextUncleared = firstInTier.find((s) => !save.clearedStages.includes(s.id));
    if (nextUncleared) {
      setSelectedId(nextUncleared.id);
    } else if (firstInTier[0]) {
      setSelectedId(firstInTier[0].id);
    }
  };

  const handleSelectChapter = (ch: 1 | 2 | 3) => {
    setSelectedChapter(ch);
    const inChapter = BOSS_STAGES.filter((s) => s.tier === selectedTier && (s.chapter || 1) === ch);
    const nextUncleared = inChapter.find((s) => !save.clearedStages.includes(s.id));
    if (nextUncleared) {
      setSelectedId(nextUncleared.id);
    } else if (inChapter[0]) {
      setSelectedId(inChapter[0].id);
    }
  };

  return (
    <div className="space-y-3">
      {/* 0 → N1 Proficiency Tier Selector */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {TIER_ORDER.map((tier) => {
          const active = selectedTier === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => handleSelectTier(tier)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold border whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-zinc-950 border-zinc-950 text-[#FFD21E]'
                  : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-950'
              }`}
            >
              {TIER_LABEL[tier]}
            </button>
          );
        })}
      </div>

      {/* Chapter I / II / III Selector (N5–N1 each have 3 full Chapters with distinct Kanji & Monsters) */}
      {selectedTier !== 'KANA' && (
        <div className="grid grid-cols-3 gap-1.5">
          {([1, 2, 3] as const).map((ch) => {
            const active = effectiveChapter === ch;
            const chStages = BOSS_STAGES.filter((s) => s.tier === selectedTier && (s.chapter || 1) === ch);
            const chCleared = chStages.filter((s) => save.clearedStages.includes(s.id)).length;
            const roman = ch === 1 ? 'I' : ch === 2 ? 'II' : 'III';
            return (
              <button
                key={ch}
                type="button"
                onClick={() => handleSelectChapter(ch)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border flex items-center justify-between transition-colors ${
                  active
                    ? 'bg-[#FFD21E] border-zinc-950 text-zinc-950 shadow-[0_2px_0_#18181B]'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-950'
                }`}
              >
                <span>Chapter {roman}</span>
                <span className={`text-[10px] font-mono ${active ? 'text-zinc-900' : 'text-zinc-500'}`}>
                  {chCleared}/{chStages.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Wide Scrollable Tier Archipelago */}
      <div className="rounded-3xl overflow-hidden border-2 border-zinc-950 bg-[#165B8D] shadow-[0_5px_0_#18181B]">
        <div
          ref={scrollRef}
          className="overflow-x-auto no-scrollbar relative bg-[#165B8D]"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {/* Full-width ocean horizon stripes behind centered 2-island KANA or wide 5-island tiers */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-0 right-0 top-[20%] h-1.5 bg-[#2980B9]/40" />
            <div className="absolute left-0 right-0 top-[50%] h-1.5 bg-[#2980B9]/35" />
            <div className="absolute left-0 right-0 top-[80%] h-1.5 bg-[#2980B9]/40" />
          </div>

          <div
            className="relative h-[220px] mx-auto"
            style={{ width: `${mapPxWidth}px`, minWidth: tierIslands.length === 2 ? undefined : '100%' }}
          >
            <svg
              viewBox={`0 0 ${mapViewWidth} 68`}
              className="w-full h-full block"
              preserveAspectRatio="none"
            >
              <rect x="0" y="0" width={mapViewWidth} height="68" fill="transparent" />

              {/* Isolated Islands (symmetrically centered around pin midpoints idx*48 + 28) */}
              {tierIslands.map((isl, idx) => {
                const startX = idx * 48 + 6;
                const d = `M${startX},44 L${startX + 7},16 L${startX + 35},14 L${startX + 44},34 L${startX + 39},54 L${startX + 9},56 Z`;
                return (
                  <path
                    key={isl.id}
                    d={d}
                    fill={isl.islandColor}
                    stroke={isl.islandStroke}
                    strokeWidth="1.3"
                  />
                );
              })}

              {/* Golden Dashed Path Connecting Every Level */}
              <polyline
                points={tierStages.map((s) => `${s.mapPos.x},${s.mapPos.y * 0.68}`).join(' ')}
                fill="none"
                stroke="#FEF08A"
                strokeWidth="0.9"
                strokeDasharray="2 1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Island Banner Labels */}
            {tierIslands.map((isl, idx) => {
              const cx = idx * 48 + 28;
              return (
                <div
                  key={isl.id}
                  style={{
                    left: `${(cx / mapViewWidth) * 100}%`,
                    top: '87%',
                    fontFamily: '"Silkscreen", monospace',
                  }}
                  className="-translate-x-1/2 -translate-y-1/2 absolute px-2 py-0.5 rounded bg-black/65 text-[#FFD21E] text-[9px] font-bold pointer-events-none whitespace-nowrap"
                >
                  {isl.name}
                  {isl.promptMode === 'jukugo' ? ' · JUKUGO' : ''}
                </div>
              );
            })}

            {/* Level Pins */}
            {tierStages.map((st) => {
              const active = st.id === selected.id;
              const cleared = save.clearedStages.includes(st.id);
              const isIslandBoss = st.levelInTier % 5 === 0;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedId(st.id)}
                  style={{
                    left: `${(st.mapPos.x / mapViewWidth) * 100}%`,
                    top: `${st.mapPos.y}%`,
                  }}
                  aria-label={`Select Level ${st.id}: ${st.name}`}
                  className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-xl border-2 flex items-center justify-center font-extrabold text-[10px] transition-transform ${
                    isIslandBoss ? 'w-9 h-9' : 'w-8 h-8'
                  } ${
                    active
                      ? 'scale-125 bg-[#FFD21E] border-zinc-950 text-zinc-950 shadow-lg z-20'
                      : cleared
                      ? 'bg-emerald-500 border-white text-white shadow z-10'
                      : isIslandBoss
                      ? 'bg-rose-700 border-[#FFD21E] text-[#FFD21E] shadow z-10 hover:scale-110'
                      : 'bg-zinc-950/90 border-[#FFD21E] text-[#FFD21E] shadow z-10 hover:scale-110'
                  }`}
                >
                  {cleared ? (
                    <Trophy className="w-3.5 h-3.5" />
                  ) : isIslandBoss ? (
                    <Crown className="w-3.5 h-3.5" />
                  ) : (
                    st.levelInTier
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-3 py-1.5 bg-black/65 flex items-center justify-between text-[10px] font-bold text-[#FFD21E]">
          <span style={{ fontFamily: '"Silkscreen", monospace' }}>
            {selectedTier}
            {selectedTier !== 'KANA' ? ` CH.${effectiveChapter === 1 ? 'I' : effectiveChapter === 2 ? 'II' : 'III'}` : ''} · {tierClearedCount}/{tierStages.length} CLEARED (TOTAL {save.clearedStages.length}/{BOSS_STAGES.length})
          </span>
          {tierIslands.length > 2 && <span className="text-zinc-300">Swipe ↔</span>}
        </div>
      </div>

      {/* Selected Level Launch & Grind Card */}
      <div className="rounded-3xl bg-white border-2 border-zinc-950 p-4 space-y-3 shadow-[0_4px_0_#18181B]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-amber-700">
              {selected.tier}
              {selected.tier !== 'KANA' ? ` Ch.${selected.chapter || 1}` : ''} Lv.{selected.levelInTier} ·{' '}
              {selected.promptMode === 'jukugo' ? 'Jukugo Compounds' : selected.promptMode.toUpperCase()} · Weak:{' '}
              {ELEMENT_TAG[selected.weakness]}
            </div>
            <h3 className="text-base font-extrabold text-zinc-950 mt-0.5">
              {selected.name}{' '}
              <span className="jp-font text-xs font-bold text-zinc-500">({selected.jpName})</span>
            </h3>
            <p className="text-xs text-zinc-600 mt-0.5">
              {selected.totalWaves} waves (W1: 1 foe · W2: 2 foes · W3+: 3 foes · always replayable!)
            </p>
          </div>
          <span className="text-[11px] font-extrabold text-emerald-700 tabular-nums shrink-0">
            {isCleared ? 'Cleared ✓' : `W${nextWave}/${selected.totalWaves}`}
          </span>
        </div>

        {/* Always-Clickable Replayable Wave Buttons */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: selected.totalWaves }, (_, i) => i + 1).map((wn) => {
            const done = isCleared || wn < nextWave;
            const current = !isCleared && wn === nextWave;
            const boss = wn === selected.totalWaves;
            return (
              <button
                key={wn}
                type="button"
                onClick={() => onStartStage(selected, wn)}
                className={`flex-1 py-1.5 rounded-xl text-[10px] font-extrabold border transition-colors ${
                  current
                    ? boss
                      ? 'bg-rose-600 border-zinc-950 text-white'
                      : 'bg-[#FFD21E] border-zinc-950 text-zinc-950'
                    : done
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:border-zinc-950'
                }`}
              >
                {boss ? 'BOSS' : `W${wn}`}
              </button>
            );
          })}
        </div>

        <div className="text-[11px] text-zinc-600 leading-relaxed">
          <span className="font-bold text-zinc-900">Enemies here: </span>
          {islandMonsters.map((m) => m.name).join(' · ')}
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-100">
          <span className="text-[11px] font-bold text-amber-800 truncate">
            Reward: +{selected.xpReward} XP · {selected.promptMode.toUpperCase()}
          </span>
          <button
            type="button"
            onClick={() => onStartStage(selected, nextWave)}
            className={`min-h-[42px] px-4 rounded-2xl border-2 border-zinc-950 border-b-4 font-extrabold text-xs inline-flex items-center gap-1.5 shrink-0 active:translate-y-[1px] ${
              isBossWave
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-[#FFD21E] hover:bg-amber-400 text-zinc-950'
            }`}
          >
            {isCleared ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>
              {isCleared
                ? `Replay W${nextWave}`
                : isBossWave
                ? 'Fight Boss!'
                : `Start Wave ${nextWave}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
