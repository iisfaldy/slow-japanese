import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  Gamepad2,
  Pencil,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import {
  JAPAN_ARTICLES,
  type JapanArticle,
} from '../data/japanArticles';
import {
  loadAchievementLocal,
  recordArticleFeedback,
  recordArticleRead,
} from '../utils/achievements';
import {
  deleteMediaBlob,
  loadArticleStore,
  loadMediaBlob,
  mergeArticles,
  normalizeSafeHttpUrl,
  parseYouTubeEmbedUrl,
  saveArticleStore,
  type ArticleStoreData,
} from '../utils/customArticlesStore';
import { speakJapanese } from '../utils/japanese';
import { ArticleEditorModal } from './ArticleEditorModal';
import { ArticleCommentsSection } from './ArticleCommentsSection';

interface ArticlesLibraryProps {
  onOpenShogi?: () => void;
  layoutMode?: 'mobile' | 'desktop';
  initialArticleId?: string | null;
  initialArticleNonce?: number;
}

type ReactionKey = 'suka' | 'bermanfaat' | 'sugoi' | 'lucu' | 'terharu';

interface ArticleEngagement {
  reads: number;
  selectedReaction: ReactionKey | null;
  counts: Record<ReactionKey, number>;
  countedFeedback?: boolean;
}

const REACTIONS_STORAGE_KEY = 'kiiro_article_reactions_v1';

const REACTION_OPTIONS: { key: ReactionKey; emoji: string; label: string }[] = [
  { key: 'suka', emoji: '👍', label: 'Suka' },
  { key: 'bermanfaat', emoji: '💡', label: 'Bermanfaat' },
  { key: 'sugoi', emoji: '🤩', label: 'すごい!' },
  { key: 'lucu', emoji: '😂', label: 'Lucu' },
  { key: 'terharu', emoji: '🥹', label: 'Terharu' },
];

const EMPTY_COUNTS: Record<ReactionKey, number> = {
  suka: 0,
  bermanfaat: 0,
  sugoi: 0,
  lucu: 0,
  terharu: 0,
};

function loadEngagementMap(): Record<string, ArticleEngagement> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(REACTIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ArticleEngagement>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveEngagementMap(map: Record<string, ArticleEngagement>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REACTIONS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}


const FallbackEditorialBanner: React.FC<{ article: JapanArticle }> = ({ article }) => (
  <div
    className="relative w-full aspect-[16/7] max-h-[240px] overflow-hidden flex items-center justify-center border-b border-zinc-200"
    style={{
      background: `linear-gradient(135deg, ${article.coverBg}22 0%, #FAF9F5 55%, ${article.coverBg}30 100%)`,
    }}
  >
    <svg
      viewBox="0 0 800 320"
      className="absolute inset-0 w-full h-full opacity-25"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <circle cx="140" cy="160" r="110" fill={article.coverBg} opacity="0.22" />
      <circle cx="660" cy="120" r="140" fill={article.coverBg} opacity="0.16" />
      <path
        d="M0 250 Q 200 180 400 240 T 800 210 L 800 320 L 0 320 Z"
        fill={article.coverBg}
        opacity="0.18"
      />
      <rect x="60" y="60" width="90" height="90" rx="18" fill="none" stroke={article.coverBg} strokeWidth="6" opacity="0.3" />
      <rect x="650" y="190" width="76" height="76" rx="16" fill="none" stroke={article.coverBg} strokeWidth="6" opacity="0.28" />
    </svg>
    <div className="relative z-10 text-center px-4 space-y-1">
      <div
        className="jp-font text-6xl sm:text-7xl font-black leading-none select-none"
        style={{ color: article.coverBg }}
      >
        {article.coverGlyph}
      </div>
      <div className="jp-font text-xs sm:text-sm font-bold text-zinc-700 tracking-wide">
        {article.jpTitle}
      </div>
    </div>
  </div>
);

const ResolvedMediaImage: React.FC<{
  src?: string;
  uploadedId?: string;
  alt: string;
  className: string;
  onError?: () => void;
}> = ({ src, uploadedId, alt, className, onError }) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let created = '';
    if (!uploadedId) {
      setBlobUrl(null);
      return;
    }
    loadMediaBlob(uploadedId).then((blob) => {
      if (!active || !blob) return;
      created = URL.createObjectURL(blob);
      setBlobUrl(created);
    });
    return () => {
      active = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [uploadedId]);

  const finalSrc = blobUrl || src;
  if (!finalSrc) return null;

  return (
    <img
      src={finalSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={onError}
      className={className}
    />
  );
};

const ResolvedMediaVideo: React.FC<{
  uploadedId: string;
  caption?: string;
}> = ({ uploadedId, caption }) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let created = '';
    loadMediaBlob(uploadedId).then((blob) => {
      if (!active || !blob) return;
      created = URL.createObjectURL(blob);
      setBlobUrl(created);
    });
    return () => {
      active = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [uploadedId]);

  if (!blobUrl) return null;
  return (
    <figure className="m-0 pt-1">
      <video
        src={blobUrl}
        controls
        className="w-full max-h-[380px] rounded-2xl border border-zinc-200 bg-black block"
      />
      {caption && (
        <figcaption className="mt-1.5 text-[11px] text-zinc-500">{caption}</figcaption>
      )}
    </figure>
  );
};

export const ArticlesLibrary: React.FC<ArticlesLibraryProps> = ({
  onOpenShogi,
  layoutMode = 'desktop',
  initialArticleId = null,
  initialArticleNonce = 0,
}) => {
  const isMobile = layoutMode === 'mobile';
  const [search, setSearch] = useState('');
  const [articleStore, setArticleStore] = useState<ArticleStoreData>(() => loadArticleStore());
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<JapanArticle | null>(null);
  const [activeArticle, setActiveArticle] = useState<JapanArticle | null>(null);
  const [readIds, setReadIds] = useState<string[]>(() => loadAchievementLocal().articlesRead);
  const [engagementMap, setEngagementMap] = useState<Record<string, ArticleEngagement>>(() =>
    loadEngagementMap()
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lastSpoken, setLastSpoken] = useState<string | null>(null);
  const containerTopRef = useRef<HTMLDivElement | null>(null);

  const scrollToTop = useCallback((behavior: ScrollBehavior = 'auto') => {
    const run = () => {
      if (containerTopRef.current) {
        containerTopRef.current.scrollIntoView({ behavior, block: 'start' });
        let parent: HTMLElement | null = containerTopRef.current.parentElement;
        while (parent) {
          if (parent.scrollHeight > parent.clientHeight && parent.scrollTop > 0) {
            parent.scrollTo({ top: 0, behavior });
          }
          parent = parent.parentElement;
        }
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior });
      }
      if (typeof document !== 'undefined') {
        if (document.documentElement) document.documentElement.scrollTop = 0;
        if (document.body) document.body.scrollTop = 0;
      }
    };
    run();
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(run);
    }
  }, []);

  const allArticles = useMemo(
    () => mergeArticles(JAPAN_ARTICLES, articleStore),
    [articleStore]
  );

  useEffect(() => {
    scrollToTop('auto');
  }, [activeArticle?.id, scrollToTop]);

  useEffect(() => {
    if (!initialArticleId) return;
    const found = allArticles.find((a) => a.id === initialArticleId);
    if (found) {
      setActiveArticle(found);
      recordArticleRead(found.id);
      setReadIds((prev) => (prev.includes(found.id) ? prev : [...prev, found.id]));
      scrollToTop('auto');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialArticleId, initialArticleNonce]);

  const handleSaveArticle = (
    saved: JapanArticle,
    isNew: boolean
  ): { ok: boolean; error?: string } => {
    const next: ArticleStoreData = isNew
      ? { ...articleStore, created: [saved, ...articleStore.created] }
      : saved.isCustom
      ? {
          ...articleStore,
          created: articleStore.created.map((a) => (a.id === saved.id ? saved : a)),
        }
      : {
          ...articleStore,
          overrides: { ...articleStore.overrides, [saved.id]: saved },
        };
    const saveRes = saveArticleStore(next);
    if (!saveRes.ok) {
      return saveRes;
    }
    setArticleStore(next);
    setActiveArticle(saved);
    setEditorOpen(false);
    setEditingArticle(null);
    return { ok: true };
  };

  const handleResetBuiltIn = (id: string) => {
    setArticleStore((prev) => {
      const nextOverrides = { ...prev.overrides };
      delete nextOverrides[id];
      const next: ArticleStoreData = { ...prev, overrides: nextOverrides };
      saveArticleStore(next);
      return next;
    });
    const orig = JAPAN_ARTICLES.find((a) => a.id === id) || null;
    setActiveArticle(orig);
    setEditorOpen(false);
    setEditingArticle(null);
  };

  const handleDeleteCustom = async (id: string) => {
    const target = articleStore.created.find((a) => a.id === id);
    if (target) {
      if (target.uploadedHeroImageId) await deleteMediaBlob(target.uploadedHeroImageId);
      for (const s of target.sections) {
        if (s.uploadedImageId) await deleteMediaBlob(s.uploadedImageId);
        if (s.uploadedVideoId) await deleteMediaBlob(s.uploadedVideoId);
      }
    }
    setArticleStore((prev) => {
      const next: ArticleStoreData = {
        ...prev,
        created: prev.created.filter((a) => a.id !== id),
      };
      saveArticleStore(next);
      return next;
    });
    setActiveArticle(null);
    setEditorOpen(false);
    setEditingArticle(null);
  };

  const openArticle = (article: JapanArticle) => {
    setActiveArticle(article);
    scrollToTop('auto');
    recordArticleRead(article.id);
    setReadIds((prev) => (prev.includes(article.id) ? prev : [...prev, article.id]));
    setEngagementMap((prev) => {
      const existing = prev[article.id] || {
        reads: 0,
        selectedReaction: null,
        counts: { ...EMPTY_COUNTS },
      };
      const next = {
        ...prev,
        [article.id]: {
          ...existing,
          reads: existing.reads + 1,
        },
      };
      saveEngagementMap(next);
      return next;
    });
  };

  const handleReact = (articleId: string, key: ReactionKey) => {
    setEngagementMap((prev) => {
      const existing = prev[articleId] || {
        reads: 1,
        selectedReaction: null,
        counts: { ...EMPTY_COUNTS },
      };
      const nextCounts = { ...existing.counts };
      const prevKey = existing.selectedReaction;

      if (prevKey === key) {
        nextCounts[key] = Math.max(0, (nextCounts[key] || 0) - 1);
      } else {
        if (prevKey) {
          nextCounts[prevKey] = Math.max(0, (nextCounts[prevKey] || 0) - 1);
        }
        nextCounts[key] = (nextCounts[key] || 0) + 1;
      }

      const shouldAwardAchievement = !existing.countedFeedback && prevKey !== key;
      if (shouldAwardAchievement) {
        recordArticleFeedback();
      }

      const next: Record<string, ArticleEngagement> = {
        ...prev,
        [articleId]: {
          ...existing,
          selectedReaction: prevKey === key ? null : key,
          counts: nextCounts,
          countedFeedback: existing.countedFeedback || shouldAwardAchievement,
        },
      };
      saveEngagementMap(next);
      return next;
    });
  };

  const handleSpeakKanji = (text: string) => {
    setLastSpoken(text);
    speakJapanese(text, 0.88);
    window.setTimeout(() => {
      setLastSpoken((cur) => (cur === text ? null : cur));
    }, 900);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allArticles.filter((a) => {
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.jpTitle.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.categoryLabel.toLowerCase().includes(q) ||
        a.relatedKanji.some(
          (k) =>
            k.kanji.includes(q) ||
            k.reading.includes(q) ||
            k.romaji.toLowerCase().includes(q) ||
            k.meaning.toLowerCase().includes(q)
        )
      );
    });
  }, [allArticles, search]);

  const editorModalNode = editorOpen ? (
    <ArticleEditorModal
      key={editingArticle?.id || 'new'}
      initialArticle={editingArticle}
      onSave={handleSaveArticle}
      onResetBuiltIn={handleResetBuiltIn}
      onDeleteCustom={handleDeleteCustom}
      onClose={() => {
        setEditorOpen(false);
        setEditingArticle(null);
      }}
    />
  ) : null;

  if (activeArticle) {
    const eng = engagementMap[activeArticle.id] || {
      reads: 1,
      selectedReaction: null,
      counts: { ...EMPTY_COUNTS },
    };
    const showPhoto = Boolean(
      (activeArticle.heroImage || activeArticle.uploadedHeroImageId) &&
        !failedImages[activeArticle.id]
    );

    return (
      <>
        <div ref={containerTopRef} className="space-y-4 pb-8 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveArticle(null)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 text-xs font-bold text-zinc-900 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Artikel</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingArticle(activeArticle);
                setEditorOpen(true);
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-zinc-200 hover:border-zinc-900 text-xs font-bold text-zinc-900 flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Artikel</span>
            </button>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              <span className="hidden sm:inline">Tercatat sudah dibaca</span>
            </div>
          </div>
        </div>

        <article className="rounded-3xl bg-white border border-zinc-200 overflow-hidden">
          {/* Preserved Colored Header Banner (including Matsuri red accent) */}
          <div
            className="p-6 sm:p-8 flex items-end justify-between gap-4"
            style={{ backgroundColor: activeArticle.coverBg, color: activeArticle.coverAccent }}
          >
            <div className="space-y-2 max-w-xl">
              <div className="text-xs font-semibold opacity-90">
                {activeArticle.categoryLabel} · {activeArticle.readMinutes} menit baca ·{' '}
                <span className="jp-font">{activeArticle.jpTitle}</span>
              </div>
              <h1 className="text-xl sm:text-3xl font-extrabold leading-tight tracking-tight text-balance">
                {activeArticle.title}
              </h1>
            </div>
            <div className="jp-font text-5xl sm:text-6xl font-black opacity-25 select-none shrink-0 leading-none">
              {activeArticle.coverGlyph}
            </div>
          </div>

          {/* Copyright-free / Attributed Editorial Image Placed Directly Below the Colored Header */}
          {showPhoto ? (() => {
            const heroLink = normalizeSafeHttpUrl(activeArticle.heroSourceUrl);
            const heroImgEl = (
              <ResolvedMediaImage
                src={activeArticle.heroImage}
                uploadedId={activeArticle.uploadedHeroImageId}
                alt={activeArticle.heroImageAlt || activeArticle.title}
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [activeArticle.id]: true }))
                }
                className="w-full aspect-[16/9] max-h-[380px] object-cover block"
              />
            );
            return (
              <figure className="m-0 bg-zinc-950/5 border-b border-zinc-200">
                {heroLink ? (
                  <a
                    href={heroLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={activeArticle.heroSourceLabel || 'Buka sumber foto'}
                    className="block hover:opacity-95 transition-opacity"
                  >
                    {heroImgEl}
                  </a>
                ) : (
                  heroImgEl
                )}
                {(activeArticle.heroCaption || heroLink || activeArticle.heroSourceLabel) && (
                  <figcaption className="px-6 py-2.5 text-[11px] text-zinc-500 bg-zinc-50 border-t border-zinc-100 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {activeArticle.heroCaption && <span>{activeArticle.heroCaption}</span>}
                    {heroLink ? (
                      <a
                        href={heroLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sky-700 hover:underline font-medium"
                      >
                        <span>
                          Sumber: {activeArticle.heroSourceLabel || 'Redaksi / Lihat Sumber'}
                        </span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ) : activeArticle.heroSourceLabel ? (
                      <span className="text-zinc-500">
                        Sumber: {activeArticle.heroSourceLabel}
                      </span>
                    ) : null}
                  </figcaption>
                )}
              </figure>
            );
          })() : (
            <FallbackEditorialBanner article={activeArticle} />
          )}

          <div className="p-6 sm:p-8 space-y-6 text-zinc-800">
            {activeArticle.abstract && activeArticle.abstract.length > 0 ? (
              <div className="space-y-3">
                {activeArticle.abstract.map((para, pi) => (
                  <p key={pi} className="text-sm leading-7 text-zinc-700">
                    {para}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-7 text-zinc-700">
                {activeArticle.summary}
              </p>
            )}

            {activeArticle.ctaGame === 'shogi' && onOpenShogi && (
              <div className="rounded-2xl bg-[#FAF6ED] border border-amber-300 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-extrabold text-zinc-950">
                    Ingin langsung mencoba Shogi?
                  </div>
                  <div className="text-xs text-zinc-600">
                    Main lawan komputer atau pelajari seluruh 15 bidak lewat Tutorial Interaktif.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenShogi}
                  className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-[#FFD21E] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>Main Shogi</span>
                </button>
              </div>
            )}

            {activeArticle.sections.map((sec, idx) => {
              const ytEmbed = sec.youtubeUrl ? parseYouTubeEmbedUrl(sec.youtubeUrl) : null;
              const renderImageFigure = (
                imgSrc: string | undefined,
                uploadedId: string | undefined,
                alt: string,
                caption?: string,
                sourceLabel?: string,
                sourceUrl?: string,
                key?: string | number
              ) => {
                const secLink = normalizeSafeHttpUrl(sourceUrl);
                const secImgEl = (
                  <ResolvedMediaImage
                    src={imgSrc}
                    uploadedId={uploadedId}
                    alt={alt}
                    className="w-full max-h-[420px] object-cover rounded-2xl border border-zinc-200 block"
                  />
                );
                return (
                  <figure key={key} className="m-0 pt-1">
                    {secLink ? (
                      <a
                        href={secLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={sourceLabel || 'Buka sumber foto'}
                        className="block rounded-2xl overflow-hidden hover:opacity-95 transition-opacity"
                      >
                        {secImgEl}
                      </a>
                    ) : (
                      secImgEl
                    )}
                    {(caption || secLink || sourceLabel) && (
                      <figcaption className="mt-1.5 text-[11px] text-zinc-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {caption && <span>{caption}</span>}
                        {secLink ? (
                          <a
                            href={secLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sky-700 hover:underline font-medium"
                          >
                            <span>Sumber: {sourceLabel || 'Redaksi / Lihat Sumber'}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : sourceLabel ? (
                          <span className="text-zinc-500">Sumber: {sourceLabel}</span>
                        ) : null}
                      </figcaption>
                    )}
                  </figure>
                );
              };

              return (
                <section key={idx} className="space-y-3 pt-3 border-t border-zinc-100 first:border-t-0 first:pt-0">
                  <h2 className="text-base sm:text-lg font-extrabold text-zinc-950">
                    {sec.heading}
                  </h2>

                  {sec.blocks && sec.blocks.length > 0 ? (
                    sec.blocks.map((blk, bi) => {
                      if (blk.type === 'paragraph') {
                        return (
                          <p key={bi} className="text-sm leading-7 text-zinc-700">
                            {blk.text}
                          </p>
                        );
                      }
                      if (blk.type === 'image') {
                        return renderImageFigure(
                          blk.src,
                          undefined,
                          blk.alt || sec.heading,
                          blk.caption,
                          blk.sourceLabel,
                          blk.sourceUrl,
                          bi
                        );
                      }
                      if (blk.type === 'bullets') {
                        return (
                          <ul key={bi} className="list-disc pl-5 space-y-1.5 text-sm leading-6 text-zinc-700">
                            {blk.items.map((item, ii) => (
                              <li key={ii}>{item}</li>
                            ))}
                          </ul>
                        );
                      }
                      return (
                        <div key={bi} className="overflow-x-auto pt-1">
                          <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="bg-zinc-100 text-zinc-900">
                                {blk.headers.map((h) => (
                                  <th key={h} className="px-3 py-2.5 font-bold border-b border-zinc-200 whitespace-nowrap">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {blk.rows.map((row, ri) => (
                                <tr key={ri} className="border-b border-zinc-100">
                                  {row.map((cell, ci) => (
                                    <td key={ci} className="px-3 py-2.5 text-zinc-700 align-top">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })
                  ) : (
                    <>
                      {sec.body.map((p, pi) => (
                        <p key={pi} className="text-sm leading-7 text-zinc-700">
                          {p}
                        </p>
                      ))}
                      {(sec.image || sec.uploadedImageId) &&
                        renderImageFigure(
                          sec.image,
                          sec.uploadedImageId,
                          sec.imageAlt || sec.heading,
                          sec.imageCaption,
                          sec.imageSourceLabel,
                          sec.imageSourceUrl
                        )}
                      {ytEmbed && (
                        <figure className="m-0 pt-1">
                          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-zinc-200 bg-black">
                            <iframe
                              src={ytEmbed}
                              title={`YouTube ${sec.heading}`}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                          {sec.videoCaption && (
                            <figcaption className="mt-1.5 text-[11px] text-zinc-500">
                              {sec.videoCaption}
                            </figcaption>
                          )}
                        </figure>
                      )}
                      {sec.uploadedVideoId && (
                        <ResolvedMediaVideo
                          uploadedId={sec.uploadedVideoId}
                          caption={sec.videoCaption}
                        />
                      )}
                      {sec.bullets && (
                        <ul className="list-disc pl-5 space-y-1.5 text-sm leading-6 text-zinc-700">
                          {sec.bullets.map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      )}
                      {sec.table && (
                        <div className="overflow-x-auto pt-1">
                          <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="bg-zinc-100 text-zinc-900">
                                {sec.table.headers.map((h) => (
                                  <th key={h} className="px-3 py-2.5 font-bold border-b border-zinc-200 whitespace-nowrap">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {sec.table.rows.map((row, ri) => (
                                <tr key={ri} className="border-b border-zinc-100">
                                  {row.map((cell, ci) => (
                                    <td key={ci} className="px-3 py-2.5 text-zinc-700 align-top">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  )}
                </section>
              );
            })}

            {activeArticle.ctaPrompt && (
              <p className="text-sm leading-7 font-normal text-zinc-700 pt-2">
                {activeArticle.ctaPrompt}
              </p>
            )}

            {/* Kanji & Kosakata Terkait Section */}
            <section className="space-y-3 pt-4 border-t border-zinc-200">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-zinc-950">
                  Kanji &amp; Kosakata Terkait
                </h2>
                <span className="text-[11px] text-zinc-500">
                  Ketuk baris atau tombol audio untuk mendengar pelafalan
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-zinc-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-zinc-50 text-zinc-900">
                      <th className="px-3.5 py-2.5 font-bold border-b border-zinc-200">Kosakata</th>
                      <th className="px-3.5 py-2.5 font-bold border-b border-zinc-200">Cara baca</th>
                      <th className="px-3.5 py-2.5 font-bold border-b border-zinc-200">Arti</th>
                      <th className="px-3.5 py-2.5 font-bold border-b border-zinc-200 text-right w-16">Audio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeArticle.relatedKanji.map((item) => {
                      const speakText = item.reading || item.kanji;
                      const isActive = lastSpoken === speakText;
                      return (
                        <tr
                          key={item.kanji}
                          onClick={() => handleSpeakKanji(speakText)}
                          className="border-b border-zinc-100 last:border-b-0 hover:bg-amber-50/60 cursor-pointer transition-colors"
                        >
                          <td className="px-3.5 py-2.5">
                            <span className="jp-font text-base sm:text-lg font-black text-zinc-950">
                              {item.kanji}
                            </span>
                            {item.level && (
                              <span className="ml-2 text-[10px] font-semibold text-zinc-400">
                                {item.level}
                              </span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5">
                            <div className="jp-font font-semibold text-zinc-800">{item.reading}</div>
                            <div className="text-[11px] text-zinc-500">{item.romaji}</div>
                          </td>
                          <td className="px-3.5 py-2.5 text-zinc-700">{item.meaning}</td>
                          <td className="px-3.5 py-2.5 text-right">
                            <button
                              type="button"
                              aria-label={`Dengarkan ${item.kanji}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSpeakKanji(speakText);
                              }}
                              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors ${
                                isActive
                                  ? 'bg-zinc-950 text-[#FFD21E] border-zinc-950'
                                  : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-900 hover:text-zinc-950'
                              }`}
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Simple Emoji Reaction Feedback Card matching reference screenshot */}
            <section className="rounded-2xl bg-[#FAF9F5] border border-zinc-200/90 p-5 sm:p-6 space-y-3.5 mt-4">
              <div className="flex items-center gap-1.5 text-xs text-zinc-500 tabular-nums">
                <Eye className="w-4 h-4 text-zinc-400" />
                <span>
                  <strong className="font-bold text-zinc-800">{eng.reads}</strong> kali dibaca
                </span>
              </div>

              <h3 className="text-sm sm:text-base font-extrabold text-zinc-900">
                Bagaimana menurutmu artikel ini?
              </h3>

              <div className="flex flex-wrap gap-2">
                {REACTION_OPTIONS.map((opt) => {
                  const selected = eng.selectedReaction === opt.key;
                  const count = eng.counts[opt.key] || 0;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleReact(activeArticle.id, opt.key)}
                      aria-pressed={selected}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-all active:scale-95 ${
                        selected
                          ? 'bg-amber-50 border-amber-400 text-amber-950 shadow-sm'
                          : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50'
                      }`}
                    >
                      <span className="text-sm leading-none" aria-hidden="true">
                        {opt.emoji}
                      </span>
                      <span>{opt.label}</span>
                      <span
                        className={`ml-0.5 tabular-nums text-xs ${
                          selected ? 'font-bold text-amber-900' : 'text-zinc-500'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {eng.selectedReaction && (
                <p className="text-[11px] font-medium text-emerald-700 pt-0.5">
                  Terima kasih atas reaksimu! Reaksimu tersimpan di perangkat ini.
                </p>
              )}
            </section>

            {/* Anonymous Reader Comments (Stored in Firestore, Pending Admin Approval) */}
            <ArticleCommentsSection
              articleId={activeArticle.id}
              articleTitle={activeArticle.title}
            />
          </div>
        </article>
      </div>
      {editorModalNode}
      </>
    );
  }

  return (
    <div ref={containerTopRef} className="space-y-3.5 pb-8">
      {/* Clean Header: Big Title + Search Button Only */}
      <div className="rounded-3xl bg-white border border-zinc-200 px-5 py-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight leading-tight">
            Artikel &amp; Panduan Jepang
          </h1>
          <button
            type="button"
            onClick={() => {
              setSearchOpen((prev) => {
                if (prev) setSearch('');
                return !prev;
              });
            }}
            aria-label={searchOpen ? 'Tutup pencarian' : 'Cari artikel'}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
              searchOpen || search
                ? 'bg-zinc-950 border-zinc-950 text-[#FFD21E]'
                : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-900'
            }`}
          >
            {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>
        </div>

        {(searchOpen || search) && (
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari matsuri, visa, SSW, shogi..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-medium outline-none focus:border-zinc-900"
            />
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-zinc-200 p-10 text-center text-xs text-zinc-500">
          Gak ada artikel yang cocok sama pencarianmu nih.
        </div>
      ) : isMobile ? (
        /* Mobile: Compact vertical 4-row slicing list */
        <div className="bg-white rounded-3xl border border-zinc-200 divide-y divide-zinc-100 overflow-hidden">
          {filtered.map((art) => {
            const isRead = readIds.includes(art.id);
            const hasCardImg = Boolean(
              (art.heroImage || art.uploadedHeroImageId) && !failedImages[art.id]
            );
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => openArticle(art)}
                className="w-full text-left px-3.5 py-3 flex items-center gap-3 hover:bg-zinc-50 active:bg-amber-50/50 transition-colors"
              >
                <div
                  className="w-[84px] h-[64px] rounded-2xl overflow-hidden shrink-0 border border-zinc-200/80 flex items-center justify-center relative"
                  style={{ backgroundColor: art.coverBg, color: art.coverAccent }}
                >
                  {hasCardImg ? (
                    <ResolvedMediaImage
                      src={art.heroImage}
                      uploadedId={art.uploadedHeroImageId}
                      alt={art.heroImageAlt || art.title}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [art.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="jp-font text-2xl font-black leading-none">
                      {art.coverGlyph}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: art.coverBg }}
                    />
                    <span className="text-zinc-500 truncate">{art.categoryLabel}</span>
                    {isRead && (
                      <span className="text-emerald-700 shrink-0">· Dibaca</span>
                    )}
                  </div>
                  <h2 className="text-[13px] font-extrabold text-zinc-950 leading-snug line-clamp-2">
                    {art.title}
                  </h2>
                  <div className="text-[10px] font-medium text-zinc-400">
                    {art.readMinutes} menit · {art.relatedKanji.length} kanji
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((art) => {
            const isRead = readIds.includes(art.id);
            const hasCardImg = Boolean(
              (art.heroImage || art.uploadedHeroImageId) && !failedImages[art.id]
            );
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => openArticle(art)}
                className="group text-left rounded-3xl bg-white border border-zinc-200 hover:border-zinc-950 overflow-hidden flex flex-col transition-all active:scale-[0.99]"
              >
                <div
                  className="px-5 py-3 flex items-center justify-between gap-2"
                  style={{ backgroundColor: art.coverBg, color: art.coverAccent }}
                >
                  <div className="text-xs font-semibold leading-tight opacity-95">
                    {art.categoryLabel}
                    <div className="jp-font text-[11px] opacity-85">{art.jpTitle}</div>
                  </div>
                  <span className="jp-font text-3xl font-black opacity-35 group-hover:opacity-55 transition-opacity select-none leading-none">
                    {art.coverGlyph}
                  </span>
                </div>

                {hasCardImg ? (
                  <div className="h-28 w-full overflow-hidden bg-zinc-100 border-b border-zinc-100">
                    <ResolvedMediaImage
                      src={art.heroImage}
                      uploadedId={art.uploadedHeroImageId}
                      alt={art.heroImageAlt || art.title}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [art.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div
                    className="h-14 w-full flex items-center px-5 border-b border-zinc-100 text-[11px] text-zinc-600"
                    style={{ background: `${art.coverBg}14` }}
                  >
                    <span className="jp-font truncate font-semibold text-zinc-700">
                      {art.relatedKanji
                        .slice(0, 5)
                        .map((k) => k.kanji)
                        .join(' · ')}
                    </span>
                  </div>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <h2 className="text-sm font-extrabold text-zinc-950 leading-snug line-clamp-2">
                      {art.title}
                    </h2>
                    <p className="text-xs text-zinc-600 line-clamp-3 leading-relaxed">
                      {art.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-2 border-t border-zinc-100">
                    <span>
                      {art.readMinutes} menit · {art.relatedKanji.length} kanji
                    </span>
                    <span className={`font-bold ${isRead ? 'text-emerald-700' : 'text-zinc-900'}`}>
                      {isRead ? 'Sudah dibaca' : 'Baca →'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {editorModalNode}
    </div>
  );
};
