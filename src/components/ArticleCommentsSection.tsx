import React, { useCallback, useEffect, useState } from 'react';
import { Clock, MessageSquare, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  COMMENT_MAX_ALIAS,
  COMMENT_MAX_BODY,
  COMMENT_MIN_BODY,
  fetchApprovedArticleComments,
  submitAnonymousArticleComment,
  type ArticleComment,
} from '../services/articleCommentsStore';

interface ArticleCommentsSectionProps {
  articleId: string;
  articleTitle: string;
}

function formatCommentTime(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export const ArticleCommentsSection: React.FC<ArticleCommentsSectionProps> = ({
  articleId,
  articleTitle,
}) => {
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [alias, setAlias] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const loadComments = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await fetchApprovedArticleComments(articleId);
      setComments(list);
    } catch {
      setLoadError('Komentar belum bisa dimuat sekarang. Coba lagi bentar ya.');
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    setSubmittedNotice(false);
    setSubmitError(null);
    void loadComments();
  }, [loadComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmittedNotice(false);

    const trimmedBody = body.trim();
    if (trimmedBody.length < COMMENT_MIN_BODY) {
      setSubmitError(`Komentarnya minimal ${COMMENT_MIN_BODY} karakter ya.`);
      return;
    }

    setSubmitting(true);
    try {
      await submitAnonymousArticleComment({
        articleId,
        articleTitle,
        authorAlias: alias,
        body: trimmedBody,
      });
      setBody('');
      setSubmittedNotice(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setSubmitError(
        msg.includes('minimal')
          ? msg
          : 'Gagal ngirim komentar ke database. Coba beberapa saat lagi ya.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl bg-[#FAF9F5] border border-zinc-200/90 p-5 sm:p-6 space-y-5 mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-zinc-700" />
          <h3 className="text-sm sm:text-base font-extrabold text-zinc-900">
            Komentar Pembaca
            {comments.length > 0 && (
              <span className="ml-1.5 text-xs font-semibold text-zinc-500 tabular-nums">
                ({comments.length})
              </span>
            )}
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
          <Clock className="w-3 h-3 shrink-0" />
          <span>Estimasi approval admin ±12 jam</span>
        </span>
      </div>

      {/* Anonymous Comment Form */}
      <form onSubmit={handleSubmit} className="space-y-3 bg-white rounded-2xl border border-zinc-200 p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor={`alias-${articleId}`} className="block text-[11px] font-bold text-zinc-700">
              Nama samaran (opsional)
            </label>
            <input
              id={`alias-${articleId}`}
              type="text"
              maxLength={COMMENT_MAX_ALIAS}
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="Anonim"
              className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 outline-none focus:border-zinc-900"
            />
          </div>
          <div className="flex items-end">
            <p className="text-[11px] leading-relaxed text-zinc-500">
              Gak perlu login buat komentar. Demi kenyamanan bareng, komentar bakal tampil setelah disetujui admin (estimasi ±12 jam).
            </p>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor={`comment-${articleId}`} className="block text-[11px] font-bold text-zinc-700">
            Tulis komentar anonim
          </label>
          <textarea
            id={`comment-${articleId}`}
            rows={3}
            maxLength={COMMENT_MAX_BODY}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share pendapat, pengalaman, atau tanya apa aja soal artikel ini..."
            className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs sm:text-sm text-zinc-900 outline-none focus:border-zinc-900 resize-y"
          />
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>Disimpan aman ke database · Waiting for admin approval</span>
            <span className="tabular-nums">
              {body.length}/{COMMENT_MAX_BODY}
            </span>
          </div>
        </div>

        {submitError && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        {submittedNotice && (
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-xs text-emerald-900">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
            <div>
              <span className="font-bold">Komentar terkirim!</span>{' '}
              <span>
                Statusnya sekarang <strong>menunggu persetujuan admin</strong> (estimasi ±12 jam sebelum tampil di sini).
              </span>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-[#FFD21E] text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Mengirim...' : 'Kirim Komentar'}</span>
          </button>
        </div>
      </form>

      {/* Approved Comments List */}
      <div className="space-y-2.5">
        {loading ? (
          <div className="text-xs text-zinc-500 py-3">Memuat komentar...</div>
        ) : loadError ? (
          <div className="flex flex-wrap items-center gap-2 text-xs text-rose-700 py-2">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => void loadComments()}
              className="underline font-bold hover:text-rose-900"
            >
              Coba lagi
            </button>
          </div>
        ) : comments.length === 0 ? (
          <div className="text-xs text-zinc-500 py-3">
            Belum ada komentar yang tayang di artikel ini. Jadi yang pertama yuk!
          </div>
        ) : (
          comments.map((cmt) => {
            const initial = (cmt.authorAlias || 'A').trim().charAt(0).toUpperCase() || 'A';
            return (
              <div
                key={cmt.commentId}
                className="rounded-xl bg-white border border-zinc-200 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                      {initial}
                    </div>
                    <span className="text-xs font-bold text-zinc-900 truncate">
                      {cmt.authorAlias}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400 whitespace-nowrap shrink-0">
                    {formatCommentTime(cmt.createdAtMs)}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-zinc-700 whitespace-pre-wrap break-words pl-9">
                  {cmt.body}
                </p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
