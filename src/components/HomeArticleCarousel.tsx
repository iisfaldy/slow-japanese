import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { JAPAN_ARTICLES, type JapanArticle } from '../data/japanArticles';
import { loadArticleStore, mergeArticles } from '../utils/customArticlesStore';

interface HomeArticleCarouselProps {
  onOpenArticle: (articleId: string) => void;
  onViewAll?: () => void;
  compact?: boolean;
}

function pickRandomArticles(list: JapanArticle[], maxCount = 5): JapanArticle[] {
  const pool = [...list];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(maxCount, pool.length));
}

export const HomeArticleCarousel: React.FC<HomeArticleCarouselProps> = ({
  onOpenArticle,
  onViewAll,
  compact = false,
}) => {
  const slides = useMemo(() => {
    const merged = mergeArticles(JAPAN_ARTICLES, loadArticleStore());
    const withPhotos = merged.filter((a) => Boolean(a.heroImage));
    return pickRandomArticles(withPhotos.length > 0 ? withPhotos : merged, 5);
  }, []);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((cur) => (cur + 1) % slides.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused, slides.length]);

  if (slides.length === 0) return null;

  const active = slides[index % slides.length];

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((cur) => (cur - 1 + slides.length) % slides.length);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((cur) => (cur + 1) % slides.length);
  };

  return (
    <div
      className="space-y-2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="flex items-center justify-between px-0.5">
        <div className="text-xs font-extrabold text-zinc-900">
          Artikel Pilihan
        </div>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-[11px] font-bold text-rose-700 hover:underline"
          >
            Semua Artikel →
          </button>
        )}
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenArticle(active.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenArticle(active.id);
          }
        }}
        className={`group relative w-full ${
          compact ? 'h-44' : 'h-52 sm:h-56'
        } rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-900 cursor-pointer shadow-xs transition-all hover:border-zinc-950`}
      >
        {/* Sliding Track */}
        <div
          className="flex h-full transition-transform duration-500 ease-out"
          style={{
            width: `${slides.length * 100}%`,
            transform: `translateX(-${(index * 100) / slides.length}%)`,
          }}
        >
          {slides.map((art) => (
            <div
              key={art.id}
              className="relative h-full shrink-0"
              style={{ width: `${100 / slides.length}%` }}
            >
              {art.heroImage ? (
                <img
                  src={art.heroImage}
                  alt={art.heroImageAlt || art.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center jp-font text-6xl font-black text-white/30"
                  style={{ backgroundColor: art.coverBg }}
                >
                  {art.coverGlyph}
                </div>
              )}

              {/* Legibility Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

              {/* Content Overlay */}
              <div className="absolute inset-x-0 bottom-0 p-4 pr-12 text-white space-y-1">
                <div className="flex items-center gap-2 text-[10px] font-semibold text-[#FFD21E]">
                  <span>{art.categoryLabel}</span>
                  <span className="text-white/60">·</span>
                  <span className="text-white/85">{art.readMinutes} menit baca</span>
                </div>
                <h3 className="text-sm sm:text-base font-extrabold leading-snug line-clamp-2 drop-shadow-xs">
                  {art.title}
                </h3>
              </div>
            </div>
          ))}
        </div>

        {/* Left / Right Rounded Nav Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Artikel sebelumnya"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Artikel berikutnya"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Dots Indicator */}
        {slides.length > 1 && (
          <div className="absolute bottom-3 right-3.5 flex items-center gap-1.5">
            {slides.map((s, si) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${si + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(si);
                }}
                className={`h-1.5 rounded-full transition-all ${
                  si === index ? 'w-5 bg-[#FFD21E]' : 'w-1.5 bg-white/60 hover:bg-white'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
