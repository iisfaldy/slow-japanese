import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  LogIn,
  MessageSquare,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  deleteArticleComment,
  fetchAllArticleCommentsForAdmin,
  isCommentAdminEmail,
  updateArticleCommentStatus,
  type ArticleComment,
  type ArticleCommentStatus,
} from '../services/articleCommentsStore';

interface AdminCommentsModerationPanelProps {
  user: User | null;
  onSignIn: () => Promise<unknown>;
}

const FILTER_TABS: { id: ArticleCommentStatus | 'all'; label: string }[] = [
  { id: 'pending', label: 'Menunggu' },
  { id: 'approved', label: 'Disetujui' },
  { id: 'rejected', label: 'Ditolak' },
  { id: 'all', label: 'Semua' },
];

function formatDateTime(ms: number): string {
  try {
    return new Date(ms).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const AdminCommentsModerationPanel: React.FC<AdminCommentsModerationPanelProps> = ({
  user,
  onSignIn,
}) => {
  const [filter, setFilter] = useState<ArticleCommentStatus | 'all'>('pending');
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isAdmin = isCommentAdminEmail(user?.email);

  const loadList = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAllArticleCommentsForAdmin(filter);
      setComments(list);
    } catch {
      setError('Gagal memuat daftar komentar dari database.');
    } finally {
      setLoading(false);
    }
  }, [filter, isAdmin]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const handleSetStatus = async (commentId: string, status: ArticleCommentStatus) => {
    setBusyId(commentId);
    setNotice(null);
    setError(null);
    try {
      await updateArticleCommentStatus(commentId, status);
      setNotice(
        status === 'approved'
          ? 'Komentar disetujui dan sekarang tampil di artikel.'
          : status === 'rejected'
          ? 'Komentar ditolak dan disembunyikan dari publik.'
          : 'Status komentar dikembalikan ke menunggu.'
      );
      await loadList();
    } catch {
      setError('Gagal mengubah status komentar.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (commentId: string) => {
    setBusyId(commentId);
    setNotice(null);
    setError(null);
    try {
      await deleteArticleComment(commentId);
      setNotice('Komentar berhasil dihapus permanen.');
      setComments((prev) => prev.filter((c) => c.commentId !== commentId));
    } catch {
      setError('Gagal menghapus komentar.');
    } finally {
      setBusyId(null);
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-2xl border border-zinc-200 p-8 text-center space-y-3">
        <MessageSquare className="w-8 h-8 text-zinc-400 mx-auto" />
        <h2 className="text-base font-bold text-zinc-900">Moderasi Komentar Artikel</h2>
        <p className="text-xs text-zinc-500 max-w-md mx-auto">
          Login dengan akun admin untuk menyetujui, menolak, atau menghapus komentar anonim pembaca.
        </p>
        <button
          type="button"
          onClick={() => void onSignIn()}
          className="px-4 py-2 rounded-xl bg-zinc-950 text-[#FFD21E] text-xs font-bold inline-flex items-center gap-1.5"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign in with Google</span>
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-amber-200 p-6 text-center space-y-2">
        <h2 className="text-sm font-bold text-zinc-900">Akses Khusus Admin</h2>
        <p className="text-xs text-zinc-600">
          Akun <strong>{user.email}</strong> tidak memiliki izin moderasi komentar artikel.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-zinc-700" />
            <span>Moderasi Komentar Artikel</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Setujui komentar anonim pembaca agar tampil di artikel (estimasi yang diinformasikan ke user: ±12 jam).
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadList()}
          disabled={loading}
          className="px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-800 inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              filter === tab.id
                ? 'bg-zinc-950 text-[#FFD21E] border-zinc-950'
                : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="py-8 text-center text-xs text-zinc-500">Memuat antrean komentar...</div>
      ) : comments.length === 0 ? (
        <div className="py-10 text-center text-xs text-zinc-500 rounded-xl bg-zinc-50 border border-zinc-100">
          Belum ada komentar pada kategori ini.
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((cmt) => {
            const busy = busyId === cmt.commentId;
            return (
              <div
                key={cmt.commentId}
                className="rounded-xl border border-zinc-200 p-4 space-y-2.5 bg-zinc-50/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-zinc-950">
                        {cmt.authorAlias}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          cmt.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : cmt.status === 'rejected'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {cmt.status === 'pending' && <Clock className="w-3 h-3" />}
                        {cmt.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                        {cmt.status === 'rejected' && <XCircle className="w-3 h-3" />}
                        <span>
                          {cmt.status === 'pending'
                            ? 'Menunggu Approval'
                            : cmt.status === 'approved'
                            ? 'Disetujui'
                            : 'Ditolak'}
                        </span>
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500 truncate">
                      Artikel: <strong className="text-zinc-700">{cmt.articleTitle}</strong>
                    </div>
                  </div>
                  <span className="text-[10px] text-zinc-400 whitespace-nowrap">
                    {formatDateTime(cmt.createdAtMs)}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed whitespace-pre-wrap break-words bg-white rounded-lg border border-zinc-200/80 px-3 py-2.5">
                  {cmt.body}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {cmt.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSetStatus(cmt.commentId, 'approved')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Setujui</span>
                    </button>
                  )}
                  {cmt.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSetStatus(cmt.commentId, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-amber-50 text-amber-900 border border-amber-300 text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Tolak</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDelete(cmt.commentId)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1 ml-auto disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
