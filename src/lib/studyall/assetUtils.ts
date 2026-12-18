/**
 * @file assetUtils.ts
 * أدوات تجميع وإعادة ربط ملفات الوسائط (assets/<filename>) داخل حزم .imt و .crs
 * لتعمل بسلاسة مع CourseImporter.kt و ImtImporter في Study All Android.
 */

import JSZip from 'jszip';

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'application/pdf': 'pdf',
};

const EXT_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  pdf: 'application/pdf',
};

function sanitizeFileName(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export function extFromMime(mime: string): string {
  return MIME_TO_EXT[mime.toLowerCase()] || 'bin';
}

export function mimeFromFilename(filename: string): string {
  const parts = filename.toLowerCase().split('.');
  const ext = parts.length > 1 ? parts[parts.length - 1] : '';
  return EXT_TO_MIME[ext] || 'application/octet-stream';
}

export function dataUrlToBytes(dataUrl: string): { bytes: Uint8Array; mime: string } {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('صيغة ملف data URL غير صالحة');
  }
  const header = dataUrl.slice(0, commaIdx);
  const base64 = dataUrl.slice(commaIdx + 1);
  const mimeMatch = header.match(/data:([^;]+)/i);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { bytes, mime };
}

export function bytesToDataUrl(bytes: Uint8Array, mime: string): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}

/**
 * قراءة ملف مرفوع وتحويله إلى Data URL للاستخدام الدائم والتصدير المباشر داخل ZIP
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('تعذر قراءة الملف'));
      }
    };
    reader.onerror = () => reject(new Error('حدث خطأ أثناء قراءة الملف'));
    reader.readAsDataURL(file);
  });
}

/**
 * جامع وسائط يضيف data: و blob: URLs إلى مجلد assets/ داخل JSZip
 * ويعيد مساراً نسبياً بصيغة "assets/<filename>"
 */
export class ZipAssetPacker {
  private urlToAssetPath = new Map<string, string>();
  private counter = 0;
  private zip: JSZip;

  constructor(zip: JSZip) {
    this.zip = zip;
  }

  get assetCount(): number {
    return this.urlToAssetPath.size;
  }

  async packUrl(url?: string | null): Promise<string | undefined | null> {
    if (!url) return url;
    if (url.startsWith('assets/')) return url;
    if (!url.startsWith('data:') && !url.startsWith('blob:')) {
      // روابط خارجية مثل YouTube أو https:// تُترك كما هي
      return url;
    }

    const existing = this.urlToAssetPath.get(url);
    if (existing) return existing;

    try {
      let bytes: Uint8Array;
      let mime = 'application/octet-stream';

      if (url.startsWith('data:')) {
        const res = dataUrlToBytes(url);
        bytes = res.bytes;
        mime = res.mime;
      } else {
        const response = await fetch(url);
        const blob = await response.blob();
        mime = blob.type || mime;
        bytes = new Uint8Array(await blob.arrayBuffer());
      }

      this.counter += 1;
      const ext = extFromMime(mime);
      const filename = sanitizeFileName(`media_${this.counter}_${Date.now()}.${ext}`);
      const relativePath = `assets/${filename}`;
      this.zip.file(relativePath, bytes);
      this.urlToAssetPath.set(url, relativePath);
      return relativePath;
    } catch {
      return url;
    }
  }
}

/**
 * استخراج كافة ملفات مجلد assets/ من أرشيف ZIP وتحويلها لخريطة { filename -> dataUrl }
 */
export async function extractAssetsFromZip(zip: JSZip): Promise<Map<string, string>> {
  const assetsMap = new Map<string, string>();
  const entries = Object.keys(zip.files);

  for (const entryPath of entries) {
    const file = zip.files[entryPath];
    if (file.dir) continue;
    if (entryPath.startsWith('assets/')) {
      const filename = entryPath.slice('assets/'.length);
      if (!filename) continue;
      const bytes = await file.async('uint8array');
      const mime = mimeFromFilename(filename);
      const dataUrl = bytesToDataUrl(bytes, mime);
      assetsMap.set(filename, dataUrl);
    }
  }

  return assetsMap;
}

/**
 * استبدال كافة مسارات assets/<filename> في نص JSON بالروابط المستخرجة
 */
export function remapAssetPathsInJson(jsonStr: string, assetsMap: Map<string, string>): string {
  let result = jsonStr;
  assetsMap.forEach((dataUrl, filename) => {
    const escaped = filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`assets/${escaped}`, 'g');
    result = result.replace(regex, dataUrl);
  });
  return result;
}

/**
 * تنزيل Blob كملف إلى جهاز المستخدم (يعمل بدون window.open)
 */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function safeFileSlug(title: string): string {
  const cleaned = title
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_');
  return cleaned || 'studyall_export';
}
