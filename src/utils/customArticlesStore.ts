import type { JapanArticle } from '../data/japanArticles';

const CUSTOM_ARTICLES_KEY = 'kiiro_custom_articles_v1';
const MEDIA_DB_NAME = 'kiiro_article_media_db';
const MEDIA_STORE_NAME = 'media';

export interface ArticleStoreData {
  /** Custom user-created articles */
  created: JapanArticle[];
  /** Edits overriding built-in articles keyed by article id */
  overrides: Record<string, JapanArticle>;
}

export function loadArticleStore(): ArticleStoreData {
  if (typeof window === 'undefined') {
    return { created: [], overrides: {} };
  }
  try {
    const raw = window.localStorage.getItem(CUSTOM_ARTICLES_KEY);
    if (!raw) return { created: [], overrides: {} };
    const parsed = JSON.parse(raw) as Partial<ArticleStoreData>;
    return {
      created: Array.isArray(parsed.created) ? parsed.created : [],
      overrides:
        parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {},
    };
  } catch {
    return { created: [], overrides: {} };
  }
}

export function saveArticleStore(data: ArticleStoreData): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Penyimpanan browser tidak tersedia.' };
  }
  try {
    window.localStorage.setItem(CUSTOM_ARTICLES_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Kapasitas penyimpanan browser (localStorage) penuh. Coba kurangi gambar link/data besar atau hapus artikel lama.'
        : 'Gagal menyimpan artikel ke penyimpanan browser.';
    return { ok: false, error: msg };
  }
}

export function mergeArticles(builtIn: JapanArticle[], store: ArticleStoreData): JapanArticle[] {
  const mergedBuiltIn = builtIn.map((art) => {
    const ov = store.overrides[art.id];
    if (!ov) return art;
    return {
      ...art,
      ...ov,
      // Keep original ES-imported bundled hero photo if override didn't replace it
      heroImage: ov.heroImage || art.heroImage,
      isEdited: true,
    };
  });
  return [...store.created, ...mergedBuiltIn];
}

export function parseYouTubeEmbedUrl(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  try {
    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    let id = '';
    if (host === 'youtu.be') {
      id = url.pathname.replace(/^\//, '').split('/')[0];
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname.startsWith('/watch')) {
        id = url.searchParams.get('v') || '';
      } else if (url.pathname.startsWith('/shorts/')) {
        id = url.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      } else if (url.pathname.startsWith('/embed/')) {
        id = url.pathname.split('/embed/')[1]?.split('/')[0] || '';
      }
    }
    if (!id || !/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    // Also allow plain 11-char video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
      return `https://www.youtube-nocookie.com/embed/${input}`;
    }
    return null;
  }
}

export function normalizeSafeHttpUrl(raw?: string): string | null {
  const input = (raw || '').trim();
  if (!input) return null;
  try {
    const parsed = new URL(input);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(MEDIA_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
        db.createObjectStore(MEDIA_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open media DB'));
  });
}

export async function saveMediaBlob(id: string, blob: Blob): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
    tx.objectStore(MEDIA_STORE_NAME).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save media'));
  });
}

export async function loadMediaBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openMediaDb();
    return new Promise((resolve) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readonly');
      const req = tx.objectStore(MEDIA_STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(id: string): Promise<void> {
  try {
    const db = await openMediaDb();
    return new Promise((resolve) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
      tx.objectStore(MEDIA_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore cleanup failures
  }
}
