import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  MapPin,
  RotateCcw,
  User,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  JAPANESE_NAMES,
  JAPANESE_PREFECTURES,
  type JapaneseNameItem,
  type PrefectureItem,
} from '../data/japaneseLibraryGamesData';
import { speakJapanese } from '../utils/japanese';

interface JapaneseRomajiGuessGameProps {
  mode: 'names' | 'prefectures';
  onLogStudyMinutes?: (mins: number) => void;
}

type QuizItem = {
  id: string;
  kanji: string;
  reading: string;
  romaji: string;
  accepted: string[];
  badge: string;
  subtitle: string;
  hint: string;
};

function normalizeRomaji(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[\s\-_'.]+/g, '')
    .replace(/ō/g, 'ou')
    .replace(/ū/g, 'uu')
    .replace(/ē/g, 'ee')
    .replace(/ā/g, 'aa');
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const JapaneseRomajiGuessGame: React.FC<JapaneseRomajiGuessGameProps> = ({
  mode,
  onLogStudyMinutes,
}) => {
  const isNames = mode === 'names';
  const [filter, setFilter] = useState<string>('Semua');
  const [roundSeed, setRoundSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showReading, setShowReading] = useState(false);
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filterOptions = isNames
    ? ['Semua', 'Marga', 'Laki-laki', 'Perempuan']
    : ['Semua', 'Hokkaido', 'Tohoku', 'Kanto', 'Chubu', 'Kansai', 'Chugoku', 'Shikoku', 'Kyushu'];

  const items: QuizItem[] = useMemo(() => {
    const base: QuizItem[] = isNames
      ? JAPANESE_NAMES.filter((n) => filter === 'Semua' || n.kind === filter).map(
          (n: JapaneseNameItem) => ({
            id: n.id,
            kanji: n.kanji,
            reading: n.reading,
            romaji: n.romaji,
            accepted: n.accepted,
            badge: n.kind,
            subtitle: n.meaning,
            hint: n.hint,
          })
        )
      : JAPANESE_PREFECTURES.filter((p) => filter === 'Semua' || p.region === filter).map(
          (p: PrefectureItem) => ({
            id: p.id,
            kanji: p.kanji,
            reading: p.reading,
            romaji: p.romaji,
            accepted: p.accepted,
            badge: p.region,
            subtitle: `Ibu kota: ${p.capital}`,
            hint: p.hint,
          })
        );
    return shuffle(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNames, filter, roundSeed]);

  const current = items[idx] || items[0];

  const resetGame = (nextFilter?: string) => {
    if (nextFilter) setFilter(nextFilter);
    setRoundSeed((s) => s + 1);
    setIdx(0);
    setInput('');
    setShowHint(false);
    setShowReading(false);
    setResult('idle');
    setScore(0);
    setStreak(0);
    setAnsweredCount(0);
    setDone(false);
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || result !== 'idle') {
      handleNext();
      return;
    }
    const clean = normalizeRomaji(input);
    if (!clean) return;
    const ok =
      current.accepted.some((a) => normalizeRomaji(a) === clean) ||
      normalizeRomaji(current.romaji) === clean ||
      clean === current.reading;

    setAnsweredCount((c) => c + 1);
    if (ok) {
      setResult('correct');
      setScore((s) => s + 10 + streak * 2);
      setStreak((st) => {
        const nxt = st + 1;
        setBestStreak((b) => Math.max(b, nxt));
        return nxt;
      });
      speakJapanese(current.reading);
    } else {
      setResult('wrong');
      setStreak(0);
      speakJapanese(current.reading);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= items.length) {
      setDone(true);
      onLogStudyMinutes?.(Math.max(1, Math.round(items.length * 0.25)));
      return;
    }
    setIdx((i) => i + 1);
    setInput('');
    setShowHint(false);
    setShowReading(false);
    setResult('idle');
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-3xl bg-[#0F172A] border-2 border-zinc-950 p-4 sm:p-5 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#FFD21E] border-2 border-zinc-950 text-zinc-950 flex items-center justify-center shrink-0">
            {isNames ? <User className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#FFD21E]">
              {isNames ? 'Tebak Nama Orang Jepang' : 'Tebak Nama Prefektur Jepang'}
            </h2>
            <p className="text-xs text-slate-300">
              Ketik cara baca kanji dengan keyboard romaji · {items.length} soal aktif
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
          <span className="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-[#FFD21E]">
            Skor {score}
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400">
            Streak {streak}
          </span>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {filterOptions.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => resetGame(opt)}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold transition-all ${
              filter === opt
                ? 'bg-[#FFD21E] border-zinc-950 text-zinc-950 shadow-[0_2px_0_#09090B]'
                : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-950'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {done ? (
        <div className="rounded-3xl bg-white border-2 border-zinc-950 p-6 text-center space-y-3 shadow-sm">
          <div className="text-2xl font-extrabold text-zinc-950">Selesai! お疲れ様でした!</div>
          <div className="flex items-center justify-center gap-4 text-sm font-extrabold">
            <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900">
              Skor Akhir: {score}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900">
              Best Streak: {bestStreak}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-900">
              Terjawab: {answeredCount}/{items.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => resetGame()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FFD21E] border-2 border-zinc-950 font-extrabold text-sm text-zinc-950 shadow-[0_3px_0_#09090B] active:translate-y-0.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Main Lagi (Acak)</span>
          </button>
        </div>
      ) : (
        current && (
          <div className="rounded-3xl bg-white border-2 border-zinc-950 p-5 sm:p-6 space-y-4 shadow-sm">
            {/* Progress & Category */}
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="px-2.5 py-1 rounded-lg bg-zinc-950 text-[#FFD21E]">
                {current.badge}
              </span>
              <span className="text-zinc-500 tabular-nums">
                Soal {idx + 1} / {items.length}
              </span>
            </div>

            {/* Giant Kanji Prompt */}
            <div className="rounded-2xl bg-gradient-to-b from-slate-900 to-slate-800 border-2 border-zinc-950 py-8 px-4 text-center space-y-2 text-white">
              <div className="jp-font text-5xl sm:text-6xl font-black tracking-wider text-white">
                {current.kanji}
              </div>
              {showReading && (
                <div className="jp-font text-lg font-bold text-[#FFD21E]">
                  {current.reading}
                </div>
              )}
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-bold"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[#FFD21E]" />
                  <span>{showHint ? 'Tutup Hint' : 'Hint'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReading((r) => !r)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-bold"
                >
                  <Eye className="w-3.5 h-3.5 text-sky-300" />
                  <span>{showReading ? 'Sembunyi Kana' : 'Lihat Kana'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakJapanese(current.reading)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-bold"
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Audio</span>
                </button>
              </div>
              {showHint && (
                <p className="text-xs text-amber-200 pt-1 max-w-md mx-auto">
                  Hint: {current.hint}
                </p>
              )}
            </div>

            {/* Romaji Keyboard Input Form */}
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={result !== 'idle'}
                placeholder={
                  isNames
                    ? 'Ketik romaji (contoh: tanaka, satou, haruto)...'
                    : 'Ketik romaji (contoh: tokyo, osaka, hokkaido)...'
                }
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="flex-1 px-4 py-3 rounded-2xl border-2 border-zinc-950 text-base font-bold text-zinc-950 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
              />
              {result === 'idle' ? (
                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-[#FFD21E] border-2 border-zinc-950 text-zinc-950 font-extrabold text-sm shadow-[0_3px_0_#09090B] active:translate-y-0.5 whitespace-nowrap"
                >
                  Cek Jawaban
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-3 rounded-2xl bg-zinc-950 border-2 border-zinc-950 text-[#FFD21E] font-extrabold text-sm shadow-[0_3px_0_#52525B] active:translate-y-0.5 whitespace-nowrap"
                >
                  {idx + 1 >= items.length ? 'Lihat Skor' : 'Soal Berikutnya →'}
                </button>
              )}
            </form>

            {/* Instant Answer Feedback */}
            {result !== 'idle' && (
              <div
                className={`rounded-2xl border-2 p-3.5 flex items-start gap-3 ${
                  result === 'correct'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : 'bg-rose-50 border-rose-500 text-rose-950'
                }`}
              >
                {result === 'correct' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="font-extrabold text-sm">
                    {result === 'correct' ? 'Benar! 正解!' : `Belum tepat — Jawaban: ${current.romaji}`}
                  </div>
                  <div className="text-xs font-bold">
                    <span className="jp-font">{current.kanji} ({current.reading})</span> · {current.accepted.join(' / ')}
                  </div>
                  <div className="text-xs opacity-80">{current.subtitle}</div>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};
