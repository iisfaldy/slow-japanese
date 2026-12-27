import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Grid, Layers, RotateCw, Volume2 } from 'lucide-react';
import {
  KANJI_CARD_THEMES,
  type KanjiCardTheme,
  type KanjiFlashcardItem,
} from '../data/japaneseLibraryGamesData';
import { drawPixelFlashcardScene } from '../utils/pixelFlashcardArt';
import { speakJapanese } from '../utils/japanese';

const PixelSceneCanvas: React.FC<{ scene: string; className?: string }> = ({
  scene,
  className = '',
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    drawPixelFlashcardScene(ref.current, scene);
  }, [scene]);
  return (
    <canvas
      ref={ref}
      className={className}
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

// Authentic Pokemon-style + Fishing-game pixelated card frame!
const PokemonPixelKanjiCard: React.FC<{
  card: KanjiFlashcardItem;
  theme: KanjiCardTheme;
  flipped?: boolean;
  compact?: boolean;
  onClick?: () => void;
}> = ({ card, theme, flipped = false, compact = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-[12px] border-[4px] border-zinc-950 p-1.5 shadow-[4px_4px_0_#09090B] transition-transform active:translate-y-0.5 select-none w-full ${
        compact ? 'max-w-[200px]' : 'max-w-[330px]'
      }`}
      style={{
        background: `linear-gradient(145deg, ${theme.borderHex}, ${theme.color} 55%, #0F172A)`,
        fontFamily: '"Courier New", "Noto Sans JP", monospace',
      }}
    >
      {/* Inner dark slate card mat matching fishing game card aesthetic */}
      <div className="rounded-[8px] border-[3px] border-[#09090B] bg-[#1E293B] p-2 space-y-1.5 text-white">
        {/* Top Pokemon-style header: Kanji Title + JLPT + HP */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="px-1.5 py-0.5 rounded bg-black/50 border border-white/25 text-[8px] font-black uppercase tracking-wider shrink-0"
              style={{ color: theme.accent }}
            >
              {card.jlpt}
            </span>
            <span
              className={`jp-font font-black truncate ${
                compact ? 'text-base' : 'text-xl'
              } text-white drop-shadow-[1px_1px_0_#000]`}
            >
              {card.kanji}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[9px] font-black text-amber-300">HP</span>
            <span className={`font-black text-[#FACC15] ${compact ? 'text-xs' : 'text-sm'}`}>
              {card.hp}
            </span>
          </div>
        </div>

        {/* Full-bleed Pixel Art Scene Window (NO plain emoji!) */}
        <div className="relative rounded-[4px] border-[3px] border-[#FACC15] overflow-hidden bg-[#0F172A] aspect-[16/10]">
          <PixelSceneCanvas scene={card.scene} className="w-full h-full block object-cover" />
          <span
            className="absolute top-1 right-1 px-1.5 py-0.5 text-[8px] font-black uppercase bg-black/75 border border-white/30"
            style={{ color: theme.accent }}
          >
            {card.typeLabel}
          </span>
          {flipped && !compact && (
            <div className="absolute inset-0 bg-[#0F172A]/85 flex flex-col items-center justify-center p-3 text-center gap-1">
              <div className="jp-font text-3xl font-black text-[#FACC15]">{card.kanji}</div>
              <div className="jp-font text-base font-bold text-white">{card.reading}</div>
              <div className="text-xs font-extrabold text-emerald-300 uppercase">
                {card.romaji}
              </div>
              <div className="text-sm font-black text-white mt-1">{card.meaningId}</div>
            </div>
          )}
        </div>

        {/* Silver/Gold Holographic Caption Strip */}
        <div className="px-2 py-0.5 bg-gradient-to-r from-slate-700 via-slate-500 to-slate-700 border border-black text-[9px] font-black text-white flex items-center justify-between uppercase">
          <span className="truncate">NO.{card.id.toUpperCase()} · {theme.label}</span>
          <span className="shrink-0 text-[#FACC15]">{theme.jpLabel}</span>
        </div>

        {/* Bottom Pokemon Move / Kanji Info Box */}
        <div className="rounded-[4px] bg-[#0F172A] border-2 border-slate-700 p-2 space-y-1">
          {!flipped ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-300">
                  ★ {compact ? card.meaningId : 'Tap kartu untuk balik'}
                </span>
                <span className="text-[10px] font-black text-[#FACC15]">
                  {compact ? card.romaji : 'FLIP'}
                </span>
              </div>
              {!compact && (
                <div className="text-[11px] text-slate-300 font-bold">
                  Tebak bacaan & artinya dulu, lalu tap kartu untuk cek!
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="jp-font text-xs font-black text-[#FACC15]">
                  {card.reading} ({card.romaji})
                </span>
                <span className="text-xs font-black text-emerald-300">{card.meaningId}</span>
              </div>
              {!compact && (
                <div className="border-t border-slate-700 pt-1 space-y-0.5">
                  <div className="jp-font text-[11px] font-bold text-white leading-snug">
                    {card.exampleJp}
                  </div>
                  <div className="text-[10px] text-slate-300 leading-snug">
                    {card.exampleId}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </button>
  );
};

export const PixelKanjiFlashcards: React.FC = () => {
  const [themeId, setThemeId] = useState(KANJI_CARD_THEMES[6].id); // Default to Alam & Lanskap (Volcano & Beach!)
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');

  const theme = KANJI_CARD_THEMES.find((t) => t.id === themeId) || KANJI_CARD_THEMES[0];
  const card = theme.cards[cardIdx] || theme.cards[0];

  const selectTheme = (id: string) => {
    setThemeId(id);
    setCardIdx(0);
    setFlipped(false);
  };

  const prevCard = () => {
    setCardIdx((i) => (i - 1 + theme.cards.length) % theme.cards.length);
    setFlipped(false);
  };

  const nextCard = () => {
    setCardIdx((i) => (i + 1) % theme.cards.length);
    setFlipped(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-3xl bg-[#0F172A] border-2 border-zinc-950 p-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#FFD21E]">
            Pixel Kanji Flashcards · 10 Tema (60 Kartu)
          </h2>
          <p className="text-xs text-slate-300">
            Kartu bergaya pixelated & tata letak ala kartu koleksi dengan ilustrasi scene penuh
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode('single')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold ${
              viewMode === 'single'
                ? 'bg-[#FFD21E] border-zinc-950 text-zinc-950'
                : 'bg-slate-800 border-slate-700 text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Deck</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold ${
              viewMode === 'grid'
                ? 'bg-[#FFD21E] border-zinc-950 text-zinc-950'
                : 'bg-slate-800 border-slate-700 text-white'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Grid</span>
          </button>
        </div>
      </div>

      {/* 10 Theme Picker Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {KANJI_CARD_THEMES.map((th) => {
          const active = th.id === theme.id;
          return (
            <button
              key={th.id}
              type="button"
              onClick={() => selectTheme(th.id)}
              className={`rounded-2xl border-2 p-2.5 text-left transition-all ${
                active
                  ? 'border-zinc-950 bg-[#FFD21E] text-zinc-950 shadow-[0_3px_0_#09090B]'
                  : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-950'
              }`}
            >
              <div className="text-[11px] font-extrabold truncate">{th.label}</div>
              <div className="jp-font text-[10px] opacity-75">
                {th.jpLabel} · {th.cards.length} kartu
              </div>
            </button>
          );
        })}
      </div>

      {/* Deck Single Card View */}
      {viewMode === 'single' ? (
        <div className="rounded-3xl bg-[#111827] border-2 border-zinc-950 p-5 flex flex-col items-center gap-4">
          <div className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
            {theme.label} · Kartu {cardIdx + 1} / {theme.cards.length}
          </div>

          <PokemonPixelKanjiCard
            card={card}
            theme={theme}
            flipped={flipped}
            onClick={() => {
              setFlipped((f) => !f);
              if (!flipped) speakJapanese(card.reading);
            }}
          />

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={prevCard}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border-2 border-black text-white text-xs font-extrabold"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#FFD21E] border-2 border-black text-zinc-950 text-xs font-extrabold"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{flipped ? 'Tutup Jawaban' : 'Balik Kartu'}</span>
            </button>
            <button
              type="button"
              onClick={() => speakJapanese(card.reading)}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 border-2 border-black text-white text-xs font-extrabold"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Suara</span>
            </button>
            <button
              type="button"
              onClick={nextCard}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border-2 border-black text-white text-xs font-extrabold"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Grid Collection View */
        <div className="rounded-3xl bg-[#111827] border-2 border-zinc-950 p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 justify-items-center">
          {theme.cards.map((c, i) => (
            <PokemonPixelKanjiCard
              key={c.id}
              card={c}
              theme={theme}
              flipped={true}
              compact={true}
              onClick={() => {
                setCardIdx(i);
                setFlipped(true);
                setViewMode('single');
                speakJapanese(c.reading);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
