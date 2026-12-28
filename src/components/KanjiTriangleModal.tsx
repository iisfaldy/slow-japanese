import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import type { BattlePrompt, PromptDetailInfo } from '../data/riderRpgData';
import { speakJapanese } from '../utils/japanese';
import { SentenceRomaji } from './SentenceRomaji';

const KANJI_RE = /[\u3400-\u4dbf\u4e00-\u9faf]/;

export interface KanjiTriangleModalProps {
  prompt: BattlePrompt;
  picked: string | null; // null on timeout
  isCorrect: boolean;
  reason?: string;
  onContinue: () => void;
}

function getDetailForOption(prompt: BattlePrompt, opt: string): PromptDetailInfo {
  const fromMap = prompt.optionDetails?.[opt];
  if (fromMap) return fromMap;
  if (opt === prompt.answer) {
    return {
      kanji: prompt.question,
      reading: prompt.answer,
      meaningId: 'Jawaban benar untuk soal ini.',
    };
  }
  return {
    kanji: opt,
    reading: opt,
    meaningId: 'Pilihan lain pada soal ini.',
  };
}

export const KanjiTriangleModal: React.FC<KanjiTriangleModalProps> = ({
  prompt,
  picked,
  isCorrect,
  reason,
  onContinue,
}) => {
  const options = prompt.options;
  const initialIdx = Math.max(
    0,
    picked ? options.indexOf(picked) : options.indexOf(prompt.answer)
  );
  const [activeIdx, setActiveIdx] = useState(initialIdx);

  useEffect(() => {
    setActiveIdx(initialIdx);
  }, [initialIdx, prompt.question]);

  const count = options.length;
  const goPrev = () => setActiveIdx((i) => (i - 1 + count) % count);
  const goNext = () => setActiveIdx((i) => (i + 1) % count);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'ArrowLeft') goPrev();
      else if (ev.key === 'ArrowRight') goNext();
      else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const leftIdx = (activeIdx - 1 + count) % count;
  const rightIdx = (activeIdx + 1) % count;

  const getStatusMeta = (opt: string) => {
    if (opt === prompt.answer) {
      return {
        label: picked === opt ? 'BENAR' : 'JAWABAN BENAR',
        badgeClass: 'bg-emerald-500 text-zinc-950 border-emerald-300',
        frameClass: 'border-emerald-400 shadow-[0_0_28px_rgba(16,185,129,0.45)]',
        accentText: 'text-emerald-300',
      };
    }
    if (picked === opt) {
      return {
        label: 'PILIHANMU (SALAH)',
        badgeClass: 'bg-rose-500 text-white border-rose-300',
        frameClass: 'border-rose-400 shadow-[0_0_28px_rgba(244,63,94,0.45)]',
        accentText: 'text-rose-300',
      };
    }
    return {
      label: 'PILIHAN LAIN',
      badgeClass: 'bg-zinc-700 text-zinc-200 border-zinc-500',
      frameClass: 'border-zinc-600 shadow-lg',
      accentText: 'text-amber-300',
    };
  };

  const renderCard = (idx: number, slot: 'center' | 'left' | 'right') => {
    const opt = options[idx];
    if (!opt) return null;
    const info = getDetailForOption(prompt, opt);
    const meta = getStatusMeta(opt);
    const isCenter = slot === 'center';

    const positionClass = isCenter
      ? 'relative z-20 w-[82%] sm:w-[330px] scale-100 brightness-100 opacity-100'
      : slot === 'left'
      ? 'absolute left-1 sm:left-4 top-6 z-10 w-[56%] sm:w-[235px] scale-[0.84] -rotate-3 brightness-50 opacity-75 hover:opacity-90 cursor-pointer'
      : 'absolute right-1 sm:right-4 top-6 z-10 w-[56%] sm:w-[235px] scale-[0.84] rotate-3 brightness-50 opacity-75 hover:opacity-90 cursor-pointer';

    return (
      <div
        key={`${slot}-${opt}`}
        role={isCenter ? undefined : 'button'}
        tabIndex={isCenter ? undefined : 0}
        onClick={isCenter ? undefined : () => setActiveIdx(idx)}
        onKeyDown={
          isCenter
            ? undefined
            : (e) => {
                if (e.key === 'Enter' || e.key === ' ') setActiveIdx(idx);
              }
        }
        className={`rounded-3xl bg-[#161613] border-2 p-4 text-white transition-all duration-300 select-none ${meta.frameClass} ${positionClass}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold border uppercase tracking-wide ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          <div className="flex items-center gap-1.5">
            {info.jlpt && (
              <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[9px] font-bold text-[#FFD21E]">
                {info.jlpt}
              </span>
            )}
            {isCenter && (
              <button
                type="button"
                onClick={() => speakJapanese(info.reading || info.kanji)}
                aria-label="Putar pengucapan"
                className="w-7 h-7 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-[#FFD21E] flex items-center justify-center"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="text-center py-2 border-y border-zinc-800/90 space-y-1">
          <div className="jp-font text-4xl sm:text-5xl font-extrabold tracking-wide leading-tight text-white">
            {info.kanji}
          </div>
          <div className={`jp-font text-sm sm:text-base font-bold ${meta.accentText}`}>
            {info.reading}
          </div>
          {info.romaji && (
            <div className="text-[11px] font-mono text-zinc-400">{info.romaji}</div>
          )}
        </div>

        <div className="pt-3 space-y-2 text-left">
          <div>
            <div className="text-[9px] uppercase tracking-wider font-extrabold text-zinc-500">
              Arti
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-white leading-snug">
              {info.meaningId}
            </div>
          </div>

          {info.usage && (
            <div>
              <div className="text-[9px] uppercase tracking-wider font-extrabold text-zinc-500">
                Penggunaan
              </div>
              <div className="text-[11px] text-zinc-300 leading-snug">{info.usage}</div>
            </div>
          )}

          {(info.exampleJp || info.exampleId) && (
            <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 p-2.5 space-y-0.5">
              <div className="text-[9px] uppercase tracking-wider font-extrabold text-[#FFD21E]">
                Contoh Kalimat
              </div>
              {info.exampleJp && (
                <div className="jp-font text-xs font-bold text-white leading-snug">
                  {info.exampleJp}
                </div>
              )}
              {info.exampleRomaji && !KANJI_RE.test(info.exampleRomaji) ? (
                <div className="text-[10.5px] font-mono italic text-zinc-300/90 leading-snug">
                  {info.exampleRomaji}
                </div>
              ) : info.exampleJp ? (
                <SentenceRomaji
                  text={info.exampleJp}
                  className="text-[10.5px] font-mono italic !text-zinc-300/90 leading-snug"
                />
              ) : null}
              {info.exampleId && (
                <div className="text-[11px] text-zinc-400 leading-snug">{info.exampleId}</div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-2xl space-y-4">
        <div className="text-center space-y-1">
          <div
            className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold border ${
              isCorrect
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-rose-500/20 border-rose-400 text-rose-300'
            }`}
          >
            {isCorrect
              ? `TEPAT! ${prompt.question} = ${prompt.answer}`
              : `${reason || 'SALAH!'} · ${prompt.question} = ${prompt.answer}`}
          </div>
          <div className="text-[11px] text-zinc-300">
            Geser panah kiri / kanan atau klik kartu samping untuk melihat ketiga kanji
          </div>
        </div>

        {/* Triangle 3-Card Showcase */}
        <div className="relative flex items-center justify-center min-h-[340px] sm:min-h-[365px]">
          {count >= 3 && renderCard(leftIdx, 'left')}
          {count >= 2 && renderCard(rightIdx, 'right')}
          {renderCard(activeIdx, 'center')}

          <button
            type="button"
            onClick={goPrev}
            aria-label="Kartu sebelumnya"
            className="absolute left-0 sm:-left-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-zinc-950/90 hover:bg-[#FFD21E] text-white hover:text-zinc-950 border-2 border-[#FFD21E] flex items-center justify-center shadow-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Kartu berikutnya"
            className="absolute right-0 sm:-right-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-zinc-950/90 hover:bg-[#FFD21E] text-white hover:text-zinc-950 border-2 border-[#FFD21E] flex items-center justify-center shadow-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            {options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                aria-label={`Lihat pilihan ${idx + 1}`}
                onClick={() => setActiveIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIdx ? 'w-6 bg-[#FFD21E]' : 'w-2 bg-zinc-600 hover:bg-zinc-400'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onContinue}
            className="min-w-[200px] min-h-[46px] px-6 rounded-2xl bg-[#FFD21E] hover:bg-amber-400 border-b-4 border-amber-700 text-zinc-950 font-extrabold text-sm active:translate-y-[1px] transition-colors"
          >
            Lanjut
          </button>
        </div>
      </div>
    </div>
  );
};
