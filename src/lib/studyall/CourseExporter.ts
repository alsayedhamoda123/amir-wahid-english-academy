/**
 * @file CourseExporter.ts
 * تصدير حزمة الكورس بصيغة .crs المطابقة 100% لـ CourseEngine.ts في Study All:
 * - ملف ZIP يحتوي على:
 *   1) course.json (مشفر بـ AES-256-CBC ويحتوي على CourseExportPayload، مع contentJson = JSON.stringify(blocks))
 *   2) مجلد assets/media/<fileName> يحتوي على كل ملفات الوسائط المرتبطة بـ studyall://media/<fileName>
 */

import JSZip from 'jszip';
import {
  ContentBlock,
  CourseExportPayload,
  CourseWithSectionsAndLessons,
  ImtQuestion,
  parseContentBlocks,
} from '../../types/studyall';
import { ExamCrypto } from './ExamCrypto';
import {
  courseAssetStore,
  extractMediaFileName,
  isStudyAllMediaUrl,
  makeStudyAllMediaUrl,
  sanitizeAssetFileName,
} from './assetStore';
import { dataUrlToBytes, extFromMime, safeFileSlug, triggerBlobDownload } from './assetUtils';

export async function buildCrsZipBlob(
  courseBundle: CourseWithSectionsAndLessons,
  _allQuestions: ImtQuestion[],
  secretOverride?: string
): Promise<{ blob: Blob; filename: string; assetCount: number; questionCount: number }> {
  const zip = new JSZip();
  const assetsFolder = zip.folder('assets/media');
  const courseGlobalId = courseBundle.course.globalId || courseBundle.course.id;

  // جمع كافة الوسائط المحفوظة مسبقاً لهذا الكورس داخل IndexedDB
  const packedFileNames = new Set<string>();
  const storedAssets = await courseAssetStore.getAssetsForCourse(courseGlobalId);
  if (assetsFolder) {
    for (const asset of storedAssets) {
      assetsFolder.file(asset.fileName, asset.data);
      packedFileNames.add(asset.fileName);
    }
  }

  // مساعد لضمان إدراج أي ملف data:/blob: أو studyall://media/ داخل assets/media/
  const ensureMediaPacked = async (url?: string | null): Promise<string | undefined | null> => {
    if (!url || !assetsFolder) return url;

    if (isStudyAllMediaUrl(url)) {
      const fileName = extractMediaFileName(url);
      if (!packedFileNames.has(fileName)) {
        const asset = await courseAssetStore.getByFileName(fileName);
        if (asset?.data) {
          assetsFolder.file(asset.fileName, asset.data);
          packedFileNames.add(asset.fileName);
        }
      }
      return url;
    }

    if (url.startsWith('data:')) {
      try {
        const { bytes, mime } = dataUrlToBytes(url);
        const fileName = sanitizeAssetFileName(`media.${extFromMime(mime)}`);
        assetsFolder.file(fileName, bytes);
        packedFileNames.add(fileName);
        return makeStudyAllMediaUrl(fileName);
      } catch {
        return url;
      }
    }

    if (url.startsWith('blob:')) {
      try {
        const resp = await fetch(url);
        const blob = await resp.blob();
        const fileName = sanitizeAssetFileName(`media.${extFromMime(blob.type || 'application/octet-stream')}`);
        assetsFolder.file(fileName, blob);
        packedFileNames.add(fileName);
        return makeStudyAllMediaUrl(fileName);
      } catch {
        return url;
      }
    }

    return url;
  };

  const packBlocksMedia = async (blocks: ContentBlock[]): Promise<ContentBlock[]> => {
    const out: ContentBlock[] = [];
    for (const b of blocks) {
      if (
        b.type === 'image' ||
        b.type === 'video' ||
        b.type === 'audio' ||
        b.type === 'pdf' ||
        b.type === 'file'
      ) {
        const nextUrl = await ensureMediaPacked(b.url);
        out.push({ ...b, url: nextUrl || '' });
      } else {
        out.push({ ...b });
      }
    }
    return out;
  };

  // تجميع غلاف الكورس إن كان data: أو studyall://media/
  const coverSource = courseBundle.course.coverImageUrl || courseBundle.course.coverUrl || '';
  const packedThumbnail = coverSource ? (await ensureMediaPacked(coverSource)) || undefined : undefined;

  let questionCount = 0;
  const sortedSections = [...courseBundle.sections].sort(
    (a, b) => a.section.orderIndex - b.section.orderIndex
  );

  const exportedSections: CourseExportPayload['sections'] = [];
  for (const swl of sortedSections) {
    const sortedLessons = [...swl.lessons].sort(
      (a, b) => a.lesson.orderIndex - b.lesson.orderIndex
    );
    const exportedLessons = [];

    for (const lwp of sortedLessons) {
      const sortedPages = [...lwp.pages].sort((a, b) => a.orderIndex - b.orderIndex);
      const exportedPages = [];

      for (let pIdx = 0; pIdx < sortedPages.length; pIdx++) {
        const pg = sortedPages[pIdx];
        const rawBlocks = parseContentBlocks(pg.contentJson);
        const packedBlocks = await packBlocksMedia(rawBlocks);
        for (const blk of packedBlocks) {
          if (blk.type === 'question' && blk.questionGlobalId) questionCount += 1;
          if (blk.type === 'quiz') questionCount += blk.questionGlobalIds.length;
        }
        exportedPages.push({
          globalId: pg.id,
          title: pg.title,
          orderIndex: pg.orderIndex ?? pIdx,
          contentJson: JSON.stringify(packedBlocks),
        });
      }

      exportedLessons.push({
        lesson: {
          globalId: lwp.lesson.id,
          title: lwp.lesson.title,
          orderIndex: lwp.lesson.orderIndex,
          isLocked: Boolean(lwp.lesson.isLocked),
        },
        pages: exportedPages,
      });
    }

    exportedSections.push({
      section: {
        globalId: swl.section.id,
        title: swl.section.title,
        orderIndex: swl.section.orderIndex,
      },
      lessons: exportedLessons,
    });
  }

  const payload: CourseExportPayload = {
    course: {
      globalId: courseGlobalId,
      title: courseBundle.course.title,
      description: courseBundle.course.description || '',
      subject: courseBundle.course.subject || 'عام',
      thumbnailUri: packedThumbnail,
      createdAt: courseBundle.course.createdAt || Date.now(),
    },
    sections: exportedSections,
    metadata: {
      exportDate: Date.now(),
      appVersion: '1.0.0',
      platform: 'Web',
    },
  };

  const encryptedStr = await ExamCrypto.encrypt(JSON.stringify(payload), secretOverride);
  zip.file('course.json', encryptedStr);

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `${safeFileSlug(courseBundle.course.title)}.crs`;
  return {
    blob,
    filename,
    assetCount: packedFileNames.size,
    questionCount,
  };
}

export async function exportAndDownloadCourseCrs(
  courseBundle: CourseWithSectionsAndLessons,
  allQuestions: ImtQuestion[],
  secretOverride?: string
): Promise<{ filename: string; assetCount: number; questionCount: number }> {
  const res = await buildCrsZipBlob(courseBundle, allQuestions, secretOverride);
  triggerBlobDownload(res.blob, res.filename);
  return {
    filename: res.filename,
    assetCount: res.assetCount,
    questionCount: res.questionCount,
  };
}
