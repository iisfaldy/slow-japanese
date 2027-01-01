import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type ArticleCommentStatus = 'pending' | 'approved' | 'rejected';

export interface ArticleComment {
  commentId: string;
  articleId: string;
  articleTitle: string;
  authorAlias: string;
  body: string;
  status: ArticleCommentStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export const COMMENT_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const COMMENT_MAX_ALIAS = 60;
export const COMMENT_MAX_ARTICLE_TITLE = 200;
export const COMMENT_MIN_BODY = 2;
export const COMMENT_MAX_BODY = 1000;
export const ADMIN_EMAIL = 'mlwithfrost@gmail.com';

const COLLECTION_NAME = 'articleComments';

function sanitizeId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  return cleaned || 'unknown-article';
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    const sec = Number((value as { seconds?: number }).seconds);
    if (Number.isFinite(sec)) return sec * 1000;
  }
  return Date.now();
}

function mapCommentDoc(id: string, data: Record<string, unknown>): ArticleComment {
  const rawStatus = data.status;
  const status: ArticleCommentStatus =
    rawStatus === 'approved' || rawStatus === 'rejected' ? rawStatus : 'pending';
  return {
    commentId: typeof data.commentId === 'string' ? data.commentId : id,
    articleId: typeof data.articleId === 'string' ? data.articleId : '',
    articleTitle: typeof data.articleTitle === 'string' ? data.articleTitle : '',
    authorAlias: typeof data.authorAlias === 'string' ? data.authorAlias : 'Anonim',
    body: typeof data.body === 'string' ? data.body : '',
    status,
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export async function fetchApprovedArticleComments(articleId: string): Promise<ArticleComment[]> {
  const safeArticleId = sanitizeId(articleId);
  if (!COMMENT_ID_PATTERN.test(safeArticleId)) return [];
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('articleId', '==', safeArticleId),
      where('status', '==', 'approved'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapCommentDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function submitAnonymousArticleComment(input: {
  articleId: string;
  articleTitle: string;
  authorAlias?: string;
  body: string;
}): Promise<ArticleComment> {
  const articleId = sanitizeId(input.articleId);
  const articleTitle = (input.articleTitle || articleId).trim().slice(0, COMMENT_MAX_ARTICLE_TITLE) || articleId;
  const authorAlias = (input.authorAlias || '').trim().slice(0, COMMENT_MAX_ALIAS) || 'Anonim';
  const body = (input.body || '').trim().slice(0, COMMENT_MAX_BODY);

  if (body.length < COMMENT_MIN_BODY) {
    throw new Error('Komentar minimal 2 karakter ya.');
  }

  const commentId = `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const ref = doc(db, COLLECTION_NAME, commentId);

  try {
    await setDoc(ref, {
      commentId,
      articleId,
      articleTitle,
      authorAlias,
      body,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_NAME}/${commentId}`);
  }

  const now = Date.now();
  return {
    commentId,
    articleId,
    articleTitle,
    authorAlias,
    body,
    status: 'pending',
    createdAtMs: now,
    updatedAtMs: now,
  };
}

export async function fetchAllArticleCommentsForAdmin(
  statusFilter: ArticleCommentStatus | 'all' = 'all'
): Promise<ArticleComment[]> {
  try {
    const q =
      statusFilter === 'all'
        ? query(collection(db, COLLECTION_NAME), limit(100))
        : query(
            collection(db, COLLECTION_NAME),
            where('status', '==', statusFilter),
            limit(100)
          );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapCommentDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function updateArticleCommentStatus(
  commentId: string,
  status: ArticleCommentStatus
): Promise<void> {
  const safeId = sanitizeId(commentId);
  try {
    await updateDoc(doc(db, COLLECTION_NAME, safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${safeId}`);
  }
}

export async function deleteArticleComment(commentId: string): Promise<void> {
  const safeId = sanitizeId(commentId);
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${safeId}`);
  }
}

export function isCommentAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.toLowerCase() === ADMIN_EMAIL);
}
