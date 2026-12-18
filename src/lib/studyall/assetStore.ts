/**
 * @file assetStore.ts
 * مخزن وسائط Study All (courseAssets) داخل IndexedDB
 * يدعم حفظ ملفات الكورس والامتحانات كـ Blob ومشاركتها عبر المخطط الموحد:
 * studyall://media/<fileName>
 * مما يتجنب حد 5MB في localStorage ويتطابق 100% مع CourseEngine.ts و ImtFileEngine.ts
 */

import { CourseAsset, makeUuid } from '../../types/studyall';

const DB_NAME = 'studyall_assets_db_v1';
const DB_VERSION = 1;
const STORE_NAME = 'courseAssets';

const STUDYALL_MEDIA_PREFIX = 'studyall://media/';

const objectUrlCache = new Map<string, string>();
const memoryFallback = new Map<string, CourseAsset>();

let dbPromise: Promise<IDBDatabase> | null = null;

function openAssetsDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not available'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'fileName' });
        store.createIndex('courseGlobalId', 'courseGlobalId', { unique: false });
        store.createIndex('globalId', 'globalId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
  return dbPromise;
}

export function makeStudyAllMediaUrl(fileName: string): string {
  return `${STUDYALL_MEDIA_PREFIX}${fileName}`;
}

export function isStudyAllMediaUrl(url?: string | null): boolean {
  return Boolean(url && url.startsWith(STUDYALL_MEDIA_PREFIX));
}

export function extractMediaFileName(url: string): string {
  return url.slice(STUDYALL_MEDIA_PREFIX.length);
}

export function sanitizeAssetFileName(originalName: string): string {
  const parts = originalName.split('.');
  const ext = parts.length > 1 ? `.${parts.pop()!.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}` : '';
  const base = parts
    .join('.')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40) || 'media';
  return `${base}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${ext}`;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const courseAssetStore = {
  async saveAsset(asset: CourseAsset): Promise<CourseAsset> {
    const normalized: CourseAsset = {
      ...asset,
      globalId: asset.globalId || makeUuid(),
      createdAt: asset.createdAt || Date.now(),
    };
    memoryFallback.set(normalized.fileName, normalized);

    // Clear old cached URL if overwritten
    const oldUrl = objectUrlCache.get(normalized.fileName);
    if (oldUrl) {
      URL.revokeObjectURL(oldUrl);
      objectUrlCache.delete(normalized.fileName);
    }

    try {
      const db = await openAssetsDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(normalized);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // memoryFallback already populated
    }
    return normalized;
  },

  async saveFileAsMedia(
    file: File,
    courseGlobalId: string
  ): Promise<{ mediaUrl: string; asset: CourseAsset }> {
    const fileName = sanitizeAssetFileName(file.name);
    const mimeType = file.type || 'application/octet-stream';
    const asset: CourseAsset = {
      globalId: makeUuid(),
      courseGlobalId,
      fileName,
      mimeType,
      size: file.size,
      data: file,
      createdAt: Date.now(),
    };
    await this.saveAsset(asset);
    return { mediaUrl: makeStudyAllMediaUrl(fileName), asset };
  },

  async getByFileName(fileName: string): Promise<CourseAsset | null> {
    const mem = memoryFallback.get(fileName);
    if (mem) return mem;

    try {
      const db = await openAssetsDb();
      const found = await new Promise<CourseAsset | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(fileName);
        req.onsuccess = () => resolve((req.result as CourseAsset) || null);
        req.onerror = () => reject(req.error);
      });
      if (found) {
        memoryFallback.set(found.fileName, found);
      }
      return found;
    } catch {
      return null;
    }
  },

  async getAssetsForCourse(courseGlobalId: string): Promise<CourseAsset[]> {
    try {
      const db = await openAssetsDb();
      const items = await new Promise<CourseAsset[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const idx = tx.objectStore(STORE_NAME).index('courseGlobalId');
        const req = idx.getAll(courseGlobalId);
        req.onsuccess = () => resolve((req.result as CourseAsset[]) || []);
        req.onerror = () => reject(req.error);
      });
      items.forEach((it) => memoryFallback.set(it.fileName, it));
      return items;
    } catch {
      return Array.from(memoryFallback.values()).filter(
        (a) => a.courseGlobalId === courseGlobalId
      );
    }
  },

  async replaceCourseAssets(courseGlobalId: string, nextAssets: CourseAsset[]): Promise<void> {
    const existing = await this.getAssetsForCourse(courseGlobalId);
    for (const old of existing) {
      memoryFallback.delete(old.fileName);
      const cached = objectUrlCache.get(old.fileName);
      if (cached) {
        URL.revokeObjectURL(cached);
        objectUrlCache.delete(old.fileName);
      }
    }

    try {
      const db = await openAssetsDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const old of existing) {
          store.delete(old.fileName);
        }
        for (const next of nextAssets) {
          store.put(next);
          memoryFallback.set(next.fileName, next);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      for (const next of nextAssets) {
        memoryFallback.set(next.fileName, next);
      }
    }
  },

  async resolveMediaToObjectUrl(url?: string | null): Promise<string> {
    if (!url) return '';
    if (!isStudyAllMediaUrl(url)) return url;

    const fileName = extractMediaFileName(url);
    const cached = objectUrlCache.get(fileName);
    if (cached) return cached;

    const asset = await this.getByFileName(fileName);
    if (!asset || !asset.data) return '';

    const blob =
      asset.data instanceof Blob
        ? asset.data
        : new Blob([asset.data], { type: asset.mimeType || 'application/octet-stream' });
    const objUrl = URL.createObjectURL(blob);
    objectUrlCache.set(fileName, objUrl);
    return objUrl;
  },

  async resolveMediaToDataUrl(url?: string | null): Promise<string> {
    if (!url) return '';
    if (!isStudyAllMediaUrl(url)) return url;

    const fileName = extractMediaFileName(url);
    const asset = await this.getByFileName(fileName);
    if (!asset || !asset.data) return url;

    if (asset.data instanceof Blob) {
      return new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ''));
        r.onerror = () => reject(r.error);
        r.readAsDataURL(asset.data as Blob);
      });
    }

    const bytes = new Uint8Array(asset.data);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.byteLength; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, Array.from(slice));
    }
    return `data:${asset.mimeType || 'application/octet-stream'};base64,${btoa(binary)}`;
  },
};
