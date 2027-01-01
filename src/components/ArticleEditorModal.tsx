import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Image as ImageIcon,
  Link as LinkIcon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import type {
  ArticleBlock,
  ArticleCategory,
  ArticleKanji,
  ArticleSection,
  JapanArticle,
} from '../data/japanArticles';
import {
  loadMediaBlob,
  parseYouTubeEmbedUrl,
  saveMediaBlob,
} from '../utils/customArticlesStore';

function extractEditableParagraphs(sec: ArticleSection): string[] {
  if (Array.isArray(sec.body) && sec.body.length > 0) {
    return [...sec.body];
  }
  if (Array.isArray(sec.blocks) && sec.blocks.length > 0) {
    return sec.blocks
      .filter((b): b is Extract<ArticleBlock, { type: 'paragraph' }> => b.type === 'paragraph')
      .map((b) => b.text);
  }
  return [''];
}

function extractEditableBullets(sec: ArticleSection): string[] | undefined {
  if (Array.isArray(sec.bullets) && sec.bullets.length > 0) {
    return [...sec.bullets];
  }
  if (Array.isArray(sec.blocks) && sec.blocks.length > 0) {
    const bulletBlock = sec.blocks.find(
      (b): b is Extract<ArticleBlock, { type: 'bullets' }> => b.type === 'bullets'
    );
    if (bulletBlock && bulletBlock.items.length > 0) {
      return [...bulletBlock.items];
    }
  }
  return undefined;
}

/**
 * Sync edited paragraph/bullet text back into interleaved `sec.blocks`
 * while preserving every `image` and `table` block in its original slot.
 */
function syncSectionBlocks(
  sec: ArticleSection,
  cleanBody: string[],
  cleanBullets?: string[]
): ArticleBlock[] | undefined {
  if (!Array.isArray(sec.blocks) || sec.blocks.length === 0) {
    return undefined;
  }

  let pIdx = 0;
  let lastParagraphOutputIdx = -1;
  let bulletHandled = false;
  const result: ArticleBlock[] = [];

  for (const blk of sec.blocks) {
    if (blk.type === 'paragraph') {
      if (pIdx < cleanBody.length) {
        result.push({ type: 'paragraph', text: cleanBody[pIdx] });
        lastParagraphOutputIdx = result.length - 1;
        pIdx++;
      }
      // If user deleted paragraphs, omit surplus old paragraph blocks.
    } else if (blk.type === 'bullets') {
      bulletHandled = true;
      if (cleanBullets && cleanBullets.length > 0) {
        result.push({ type: 'bullets', items: cleanBullets });
      }
    } else {
      // Preserve image and table blocks untouched in their exact position.
      result.push(blk);
    }
  }

  // Insert any extra newly added paragraphs right after the last paragraph block
  // (or append cleanly if the section had no paragraph blocks before).
  if (pIdx < cleanBody.length) {
    const extras: ArticleBlock[] = cleanBody
      .slice(pIdx)
      .map((text) => ({ type: 'paragraph', text }));
    if (lastParagraphOutputIdx >= 0) {
      result.splice(lastParagraphOutputIdx + 1, 0, ...extras);
    } else {
      result.push(...extras);
    }
  }

  // Append bullets if user added bullets where there wasn't a bullets block before.
  if (!bulletHandled && cleanBullets && cleanBullets.length > 0) {
    result.push({ type: 'bullets', items: cleanBullets });
  }

  return result;
}

interface ArticleEditorModalProps {
  initialArticle: JapanArticle | null;
  onSave: (article: JapanArticle, isNew: boolean) => { ok: boolean; error?: string } | void;
  onResetBuiltIn?: (id: string) => void;
  onDeleteCustom?: (id: string) => void;
  onClose: () => void;
}

const CATEGORY_OPTIONS: { id: Exclude<ArticleCategory, 'all'>; label: string; color: string; accent: string; glyph: string }[] = [
  { id: 'budaya', label: 'Budaya & Shogi', color: '#DC2626', accent: '#FEF08A', glyph: '祭' },
  { id: 'visa_kerja', label: 'Visa & Kerja', color: '#0EA5E9', accent: '#FFFFFF', glyph: '証' },
  { id: 'ujian', label: 'JLPT / JFT / SSW', color: '#4F46E5', accent: '#FFD21E', glyph: '試' },
  { id: 'event', label: 'Event & Musim', color: '#EC4899', accent: '#FFFFFF', glyph: '桜' },
  { id: 'kehidupan', label: 'Kehidupan', color: '#15803D', accent: '#FFFFFF', glyph: '暮' },
];

const MediaPreview: React.FC<{
  url?: string;
  uploadedId?: string;
  kind: 'image' | 'video';
  alt?: string;
}> = ({ url, uploadedId, kind, alt }) => {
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

  const src = blobUrl || url;
  if (!src) return null;

  if (kind === 'video') {
    return (
      <video
        src={src}
        controls
        className="w-full max-h-56 rounded-xl border border-zinc-200 bg-black"
      />
    );
  }
  return (
    <img
      src={src}
      alt={alt || 'Preview gambar'}
      referrerPolicy="no-referrer"
      className="w-full max-h-52 object-cover rounded-xl border border-zinc-200 bg-zinc-100"
    />
  );
};

export const ArticleEditorModal: React.FC<ArticleEditorModalProps> = ({
  initialArticle,
  onSave,
  onResetBuiltIn,
  onDeleteCustom,
  onClose,
}) => {
  const isNew = !initialArticle;
  const [title, setTitle] = useState(initialArticle?.title || '');
  const [jpTitle, setJpTitle] = useState(initialArticle?.jpTitle || '');
  const [category, setCategory] = useState<Exclude<ArticleCategory, 'all'>>(
    initialArticle?.category || 'kehidupan'
  );
  const [categoryLabel, setCategoryLabel] = useState(
    initialArticle?.categoryLabel || 'Artikel NihongoFlash'
  );
  const [readMinutes, setReadMinutes] = useState(initialArticle?.readMinutes || 5);
  const [summary, setSummary] = useState(initialArticle?.summary || '');
  const [abstractText, setAbstractText] = useState(
    initialArticle?.abstract?.join('\n\n') ||
      'Hallo minna-san~\n\nSelamat datang di artikel NihongoFlash di NewsFlash! ⚡\n\nTulis pembuka seru dan latar belakang artikelmu di sini...'
  );
  const [ctaPrompt, setCtaPrompt] = useState(
    initialArticle?.ctaPrompt ||
      'Gimana menurutmu artikel ini? Tinggalkan reaksi dan bagikan ke teman belajarmu ya!'
  );
  const [heroImage, setHeroImage] = useState(initialArticle?.heroImage || '');
  const [uploadedHeroImageId, setUploadedHeroImageId] = useState<string | undefined>(
    initialArticle?.uploadedHeroImageId
  );
  const [heroCaption, setHeroCaption] = useState(initialArticle?.heroCaption || '');
  const [heroSourceLabel, setHeroSourceLabel] = useState(initialArticle?.heroSourceLabel || '');
  const [heroSourceUrl, setHeroSourceUrl] = useState(initialArticle?.heroSourceUrl || '');
  const [sections, setSections] = useState<ArticleSection[]>(
    initialArticle?.sections?.length
      ? initialArticle.sections.map((s) => ({
          ...s,
          body: extractEditableParagraphs(s),
          bullets: extractEditableBullets(s),
          blocks: s.blocks ? s.blocks.map((b) => ({ ...b })) : undefined,
        }))
      : [
          {
            heading: 'Pembahasan Utama',
            body: ['Tulis isi lengkap artikel kamu di sini...'],
          },
        ]
  );
  const [relatedKanji, setRelatedKanji] = useState<ArticleKanji[]>(
    initialArticle?.relatedKanji?.length
      ? initialArticle.relatedKanji.map((k) => ({ ...k }))
      : []
  );
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleHeroImageUpload = async (file: File | undefined) => {
    if (!file) return;
    const id = `hero-img-${Date.now()}`;
    await saveMediaBlob(id, file);
    setUploadedHeroImageId(id);
    setHeroImage('');
    setUploadNotice(`Gambar sampul "${file.name}" berhasil diunggah!`);
    window.setTimeout(() => setUploadNotice(null), 2600);
  };

  const handleSectionImageUpload = async (idx: number, file: File | undefined) => {
    if (!file) return;
    const id = `sec-img-${Date.now()}-${idx}`;
    await saveMediaBlob(id, file);
    setSections((prev) =>
      prev.map((s, i) =>
        i === idx ? { ...s, uploadedImageId: id, image: '' } : s
      )
    );
    setUploadNotice(`Gambar "${file.name}" ditambahkan ke bagian #${idx + 1}.`);
    window.setTimeout(() => setUploadNotice(null), 2600);
  };

  const handleSectionVideoUpload = async (idx: number, file: File | undefined) => {
    if (!file) return;
    const id = `sec-vid-${Date.now()}-${idx}`;
    await saveMediaBlob(id, file);
    setSections((prev) =>
      prev.map((s, i) =>
        i === idx ? { ...s, uploadedVideoId: id } : s
      )
    );
    setUploadNotice(`Video "${file.name}" ditambahkan ke bagian #${idx + 1}.`);
    window.setTimeout(() => setUploadNotice(null), 2600);
  };

  const updateSection = (idx: number, patch: Partial<ArticleSection>) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const addSection = () => {
    setSections((prev) => [
      ...prev,
      { heading: 'Bagian Baru', body: [''] },
    ]);
  };

  const removeSection = (idx: number) => {
    setSections((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  };

  const addKanjiRow = () => {
    setRelatedKanji((prev) => [
      ...prev,
      { kanji: '', reading: '', romaji: '', meaning: '', level: 'N4' },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Judul artikel wajib diisi.');
      return;
    }
    const catMeta = CATEGORY_OPTIONS.find((c) => c.id === category) || CATEGORY_OPTIONS[4];
    const cleanAbstract = abstractText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const built: JapanArticle = {
      id: initialArticle?.id || `custom-${Date.now()}`,
      title: title.trim(),
      jpTitle: jpTitle.trim() || title.trim(),
      category,
      categoryLabel: categoryLabel.trim() || catMeta.label,
      readMinutes: Math.max(1, Number(readMinutes) || 5),
      summary: summary.trim() || cleanAbstract.slice(2, 3).join(' ') || title.trim(),
      abstract: cleanAbstract,
      ctaPrompt: ctaPrompt.trim() || undefined,
      coverBg: initialArticle?.coverBg || catMeta.color,
      coverAccent: initialArticle?.coverAccent || catMeta.accent,
      coverGlyph: initialArticle?.coverGlyph || catMeta.glyph,
      heroImage: heroImage.trim() || (uploadedHeroImageId ? undefined : initialArticle?.heroImage),
      heroImageAlt: title.trim(),
      heroCaption: heroCaption.trim() || undefined,
      heroSourceLabel: heroSourceLabel.trim() || undefined,
      heroSourceUrl: heroSourceUrl.trim() || undefined,
      uploadedHeroImageId,
      ctaGame: initialArticle?.ctaGame,
      isCustom: isNew ? true : initialArticle?.isCustom,
      isEdited: !isNew && !initialArticle?.isCustom ? true : initialArticle?.isEdited,
      relatedKanji: relatedKanji.filter((k) => k.kanji.trim() || k.meaning.trim()),
      sections: sections.map((s) => {
        const cleanBody = s.body.map((p) => p.trim()).filter(Boolean);
        const cleanBullets = s.bullets ? s.bullets.map((b) => b.trim()).filter(Boolean) : undefined;
        const syncedBlocks = syncSectionBlocks(s, cleanBody, cleanBullets);
        return {
          ...s,
          heading: s.heading.trim() || 'Pembahasan',
          body: cleanBody,
          bullets: cleanBullets,
          blocks: syncedBlocks,
          youtubeUrl: s.youtubeUrl?.trim() || undefined,
          image: s.image?.trim() || undefined,
          imageCaption: s.imageCaption?.trim() || undefined,
          imageSourceLabel: s.imageSourceLabel?.trim() || undefined,
          imageSourceUrl: s.imageSourceUrl?.trim() || undefined,
          videoCaption: s.videoCaption?.trim() || undefined,
        };
      }),
    };

    const result = onSave(built, isNew);
    if (result && result.ok === false) {
      setErrorMsg(result.error || 'Gagal menyimpan perubahan artikel.');
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-3"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-white border-2 border-zinc-950 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between gap-3 bg-[#FFFDF2] shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-black text-zinc-950">
              {isNew ? 'Tulis Artikel Baru' : 'Edit Artikel'}
            </h2>
            <p className="text-[11px] text-zinc-600">
              Tambahkan teks, link gambar, upload gambar, link YouTube, maupun upload video langsung.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor"
            className="w-9 h-9 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}
          {uploadNotice && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-700">
              {uploadNotice}
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-bold text-zinc-700 sm:col-span-2">
              <span>Judul Artikel</span>
              <input
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="Contoh: Panduan Lengkap CoE Jepang..."
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-sm font-semibold outline-none focus:border-zinc-950"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-zinc-700">
              <span>Judul Jepang (Opsional)</span>
              <input
                value={jpTitle}
                onChange={(e) => setJpTitle(e.target.value)}
                placeholder="在留資格認定証明書ガイド"
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs jp-font outline-none focus:border-zinc-950"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1 text-xs font-bold text-zinc-700">
                <span>Kategori</span>
                <select
                  value={category}
                  onChange={(e) => {
                    const next = e.target.value as Exclude<ArticleCategory, 'all'>;
                    setCategory(next);
                    const meta = CATEGORY_OPTIONS.find((c) => c.id === next);
                    if (meta) setCategoryLabel(meta.label);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl border border-zinc-300 text-xs bg-white outline-none focus:border-zinc-950"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-xs font-bold text-zinc-700">
                <span>Menit Baca</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={readMinutes}
                  onChange={(e) => setReadMinutes(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl border border-zinc-300 text-xs outline-none focus:border-zinc-950"
                />
              </label>
            </div>
          </div>

          {/* Hero Image (URL or Upload) */}
          <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-4 space-y-3">
            <div className="text-xs font-extrabold text-zinc-900 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-zinc-600" />
              <span>Gambar Utama (Sampul Artikel)</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <LinkIcon className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={heroImage}
                  onChange={(e) => {
                    setHeroImage(e.target.value);
                    if (e.target.value.trim()) setUploadedHeroImageId(undefined);
                  }}
                  placeholder="Tempel link gambar (https://...)"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-zinc-300 bg-white text-xs outline-none focus:border-zinc-950"
                />
              </div>
              <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-950 text-[#FFD21E] text-xs font-bold cursor-pointer hover:bg-zinc-800 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Gambar</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleHeroImageUpload(e.target.files?.[0])}
                />
              </label>
            </div>
            <input
              value={heroCaption}
              onChange={(e) => setHeroCaption(e.target.value)}
              placeholder="Deskripsi / caption gambar sampul..."
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-zinc-950"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                value={heroSourceLabel}
                onChange={(e) => setHeroSourceLabel(e.target.value)}
                placeholder="Nama sumber / redaksi foto (mis. JNTO / Wikimedia)"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-zinc-950"
              />
              <input
                value={heroSourceUrl}
                onChange={(e) => setHeroSourceUrl(e.target.value)}
                placeholder="Link sumber foto (https://...) — foto & teks bisa diklik"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-zinc-950"
              />
            </div>
            <MediaPreview url={heroImage} uploadedId={uploadedHeroImageId} kind="image" alt={title} />
          </div>

          {/* Summary & Opening Story */}
          <label className="block space-y-1 text-xs font-bold text-zinc-700">
            <span>Ringkasan Singkat (Tampil di Kartu Artikel)</span>
            <input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Ringkasan 1–2 kalimat untuk tampilan kartu depan..."
              className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs outline-none focus:border-zinc-950"
            />
          </label>

          <label className="block space-y-1 text-xs font-bold text-zinc-700">
            <span>Pembuka &amp; Cerita Latar Belakang (Pisahkan paragraf dengan baris kosong)</span>
            <textarea
              rows={6}
              value={abstractText}
              onChange={(e) => setAbstractText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs leading-6 outline-none focus:border-zinc-950"
            />
          </label>

          {/* Sections with Media Tools */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                Bagian Isi Artikel ({sections.length})
              </h3>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Bagian</span>
              </button>
            </div>

            {sections.map((sec, idx) => {
              const ytEmbed = sec.youtubeUrl ? parseYouTubeEmbedUrl(sec.youtubeUrl) : null;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-zinc-500">
                      Bagian #{idx + 1}
                    </span>
                    {sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSection(idx)}
                        className="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>

                  <input
                    value={sec.heading}
                    onChange={(e) => updateSection(idx, { heading: e.target.value })}
                    placeholder="Subjudul bagian..."
                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 bg-white text-sm font-bold outline-none focus:border-zinc-950"
                  />

                  <textarea
                    rows={4}
                    value={sec.body.join('\n\n')}
                    onChange={(e) =>
                      updateSection(idx, {
                        body: e.target.value.split(/\n{2,}/),
                      })
                    }
                    placeholder="Isi paragraf bagian ini (pisahkan paragraf dengan Enter 2x)..."
                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 bg-white text-xs leading-6 outline-none focus:border-zinc-950"
                  />

                  <textarea
                    rows={2}
                    value={(sec.bullets || []).join('\n')}
                    onChange={(e) =>
                      updateSection(idx, {
                        bullets: e.target.value ? e.target.value.split('\n') : undefined,
                      })
                    }
                    placeholder="Poin-poin list opsional (1 poin per baris)..."
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs leading-5 outline-none focus:border-zinc-950"
                  />

                  {/* Rich Media Attach Panel */}
                  <div className="rounded-xl bg-white border border-zinc-200 p-3 space-y-2.5">
                    <div className="text-[11px] font-bold text-zinc-700">
                      Lampiran Media (Gambar / YouTube / Upload Video)
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="relative">
                        <ImageIcon className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          value={sec.image || ''}
                          onChange={(e) =>
                            updateSection(idx, {
                              image: e.target.value,
                              uploadedImageId: e.target.value.trim() ? undefined : sec.uploadedImageId,
                            })
                          }
                          placeholder="Link gambar (https://...)"
                          className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs outline-none focus:border-zinc-950"
                        />
                      </div>
                      <label className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Gambar</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleSectionImageUpload(idx, e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    {(sec.image || sec.uploadedImageId) && (
                      <div className="space-y-1.5">
                        <input
                          value={sec.imageCaption || ''}
                          onChange={(e) => updateSection(idx, { imageCaption: e.target.value })}
                          placeholder="Deskripsi / caption gambar bagian ini..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            value={sec.imageSourceLabel || ''}
                            onChange={(e) =>
                              updateSection(idx, { imageSourceLabel: e.target.value })
                            }
                            placeholder="Nama sumber / redaksi foto..."
                            className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs"
                          />
                          <input
                            value={sec.imageSourceUrl || ''}
                            onChange={(e) =>
                              updateSection(idx, { imageSourceUrl: e.target.value })
                            }
                            placeholder="Link sumber foto (https://...)"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs"
                          />
                        </div>
                        <MediaPreview
                          url={sec.image}
                          uploadedId={sec.uploadedImageId}
                          kind="image"
                          alt={sec.heading}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(idx, {
                              image: undefined,
                              uploadedImageId: undefined,
                              imageCaption: undefined,
                              imageSourceLabel: undefined,
                              imageSourceUrl: undefined,
                            })
                          }
                          className="text-[11px] font-semibold text-rose-600 hover:underline"
                        >
                          Hapus gambar bagian ini
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-zinc-100">
                      <div className="relative">
                        <Youtube className="w-3.5 h-3.5 text-rose-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          value={sec.youtubeUrl || ''}
                          onChange={(e) => updateSection(idx, { youtubeUrl: e.target.value })}
                          placeholder="Link YouTube (youtube.com / youtu.be)"
                          className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs outline-none focus:border-zinc-950"
                        />
                      </div>
                      <label className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold cursor-pointer">
                        <Video className="w-3.5 h-3.5" />
                        <span>Upload Video (MP4/WebM)</span>
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={(e) => handleSectionVideoUpload(idx, e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    {ytEmbed && (
                      <div className="space-y-1">
                        <div className="aspect-video w-full rounded-xl overflow-hidden border border-zinc-200 bg-black">
                          <iframe
                            src={ytEmbed}
                            title={`YouTube ${sec.heading}`}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      </div>
                    )}

                    {sec.uploadedVideoId && (
                      <div className="space-y-1.5">
                        <MediaPreview uploadedId={sec.uploadedVideoId} kind="video" />
                        <button
                          type="button"
                          onClick={() => updateSection(idx, { uploadedVideoId: undefined })}
                          className="text-[11px] font-semibold text-rose-600 hover:underline"
                        >
                          Hapus video yang diunggah
                        </button>
                      </div>
                    )}

                    {(ytEmbed || sec.uploadedVideoId) && (
                      <input
                        value={sec.videoCaption || ''}
                        onChange={(e) => updateSection(idx, { videoCaption: e.target.value })}
                        placeholder="Caption video (opsional)..."
                        className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA Prompt */}
          <label className="block space-y-1 text-xs font-bold text-zinc-700">
            <span>Call to Action (Ajakan Interaksi di Akhir Artikel)</span>
            <textarea
              rows={2}
              value={ctaPrompt}
              onChange={(e) => setCtaPrompt(e.target.value)}
              placeholder="Contoh: Kalo kamu mau ikut festival apa nih di Jepang?"
              className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs outline-none focus:border-zinc-950"
            />
          </label>

          {/* Kanji Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                Kanji &amp; Kosakata Terkait ({relatedKanji.length})
              </span>
              <button
                type="button"
                onClick={addKanjiRow}
                className="text-xs font-bold text-amber-800 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kanji</span>
              </button>
            </div>
            {relatedKanji.map((k, ki) => (
              <div key={ki} className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 items-center">
                <input
                  value={k.kanji}
                  onChange={(e) =>
                    setRelatedKanji((prev) =>
                      prev.map((row, idx) => (idx === ki ? { ...row, kanji: e.target.value } : row))
                    )
                  }
                  placeholder="Kanji"
                  className="px-2 py-1.5 rounded-lg border border-zinc-200 text-xs jp-font"
                />
                <input
                  value={k.reading}
                  onChange={(e) =>
                    setRelatedKanji((prev) =>
                      prev.map((row, idx) => (idx === ki ? { ...row, reading: e.target.value } : row))
                    )
                  }
                  placeholder="Cara baca"
                  className="px-2 py-1.5 rounded-lg border border-zinc-200 text-xs jp-font"
                />
                <input
                  value={k.romaji}
                  onChange={(e) =>
                    setRelatedKanji((prev) =>
                      prev.map((row, idx) => (idx === ki ? { ...row, romaji: e.target.value } : row))
                    )
                  }
                  placeholder="Romaji"
                  className="px-2 py-1.5 rounded-lg border border-zinc-200 text-xs"
                />
                <input
                  value={k.meaning}
                  onChange={(e) =>
                    setRelatedKanji((prev) =>
                      prev.map((row, idx) => (idx === ki ? { ...row, meaning: e.target.value } : row))
                    )
                  }
                  placeholder="Arti"
                  className="px-2 py-1.5 rounded-lg border border-zinc-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setRelatedKanji((prev) => prev.filter((_, idx) => idx !== ki))}
                  className="px-2 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-zinc-200 bg-zinc-50 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {!isNew && initialArticle?.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustom(initialArticle.id)}
                className="px-3 py-2 rounded-xl border border-rose-300 text-rose-700 bg-white hover:bg-rose-50 text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Artikel</span>
              </button>
            )}
            {!isNew && initialArticle?.isEdited && !initialArticle?.isCustom && onResetBuiltIn && (
              <button
                type="button"
                onClick={() => onResetBuiltIn(initialArticle.id)}
                className="px-3 py-2 rounded-xl border border-zinc-300 text-zinc-700 bg-white hover:bg-zinc-100 text-xs font-bold flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Default</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-zinc-300 bg-white text-zinc-700 text-xs font-bold hover:bg-zinc-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-zinc-950 text-[#FFD21E] text-xs font-extrabold hover:bg-zinc-800 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Artikel</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
};
