/**
 * @file CourseImporter.ts
 * استيراد حزمة كورس كاملة بصيغة .crs المطابقة 100% لـ CourseEngine.ts في Study All:
 * - يفك ضغط ZIP
 * - يقرأ course.json ويفك تشفيره عبر ExamCrypto.decrypt
 * - يدعم بنية CourseExportPayload الرسمية (مع JSON.parse(pg.contentJson)) وكذلك البنية السابقة
 * - يستخرج الوسائط من مجلد assets/media/ (أو assets/ القديم) ويحفظها داخل IndexedDB courseAssetStore
 */

import JSZip from 'jszip';
import {
  CourseAsset,
  CourseExportPayload,
  CourseWithSectionsAndLessons,
  ImtQuestion,
  makeUuid,
  parseContentBlocks,
  serializeContentBlocks,
} from '../../types/studyall';
import { ExamCrypto } from './ExamCrypto';
import { courseAssetStore } from './assetStore';
import { mimeFromFilename } from './assetUtils';

export interface ImportedCourseResult {
  courseBundle: CourseWithSectionsAndLessons;
  questions: ImtQuestion[];
  assetCount: number;
}

export async function importCourseFromCrs(
  file: File,
  secretOverride?: string
): Promise<ImportedCourseResult> {
  const zip = await JSZip.loadAsync(file);

  const courseEntry = zip.file('course.json');
  if (!courseEntry) {
    throw new Error('ملف .crs غير صالح: مفقود ملف course.json');
  }

  const encryptedStr = await courseEntry.async('string');
  let decryptedStr: string;
  try {
    decryptedStr = await ExamCrypto.decrypt(encryptedStr.trim(), secretOverride);
  } catch {
    throw new Error(
      'فشل فك تشفير الكورس. تأكد من أن الملف سليم وأن مفتاح التشفير في الإعدادات مطابق لـ Study All.'
    );
  }

  let parsed: any;
  try {
    parsed = JSON.parse(decryptedStr);
  } catch {
    throw new Error('تعذر تحليل بيانات course.json بعد فك التشفير.');
  }

  if (!parsed?.course || !Array.isArray(parsed.sections)) {
    throw new Error('بنية ملف الكورس غير صالحة أو ناقصة.');
  }

  const now = Date.now();
  const rawCourse = parsed.course;
  const courseGlobalId = rawCourse.globalId || rawCourse.id || makeUuid();

  // استخراج وحفظ ملفات الوسائط داخل courseAssetStore من assets/media/ (مع دعم assets/ القديم)
  const newAssets: CourseAsset[] = [];
  for (const fullPath of Object.keys(zip.files)) {
    const f = zip.files[fullPath];
    if (f.dir) continue;

    let fileName = '';
    if (fullPath.startsWith('assets/media/')) {
      fileName = fullPath.slice('assets/media/'.length);
    } else if (fullPath.startsWith('assets/')) {
      fileName = fullPath.slice('assets/'.length);
    }

    if (!fileName || fileName.includes('/')) continue;

    const arrayBuffer = await f.async('arraybuffer');
    const mimeType = mimeFromFilename(fileName);
    newAssets.push({
      globalId: makeUuid(),
      courseGlobalId,
      fileName,
      mimeType,
      size: arrayBuffer.byteLength,
      data: new Blob([arrayBuffer], { type: mimeType }),
      createdAt: now,
    });
  }

  await courseAssetStore.replaceCourseAssets(courseGlobalId, newAssets);

  // بناء هيكل الكورس سواء من CourseExportPayload أو من CourseWithSectionsAndLessons
  const payload = parsed as CourseExportPayload;
  const normalizedSections = (payload.sections || []).map((swl: any, sIdx: number) => {
    const secRaw = swl.section || {};
    const sectionId = secRaw.globalId || secRaw.id || makeUuid();

    const lessons = (swl.lessons || []).map((lwp: any, lIdx: number) => {
      const lesRaw = lwp.lesson || {};
      const lessonId = lesRaw.globalId || lesRaw.id || makeUuid();
      const pagesRaw = Array.isArray(lwp.pages) ? lwp.pages : [];

      const pages =
        pagesRaw.length > 0
          ? pagesRaw.map((pg: any, pIdx: number) => {
              const pageId = pg.globalId || pg.id || makeUuid();
              const blocks = pg.blocks
                ? Array.isArray(pg.blocks)
                  ? pg.blocks
                  : []
                : parseContentBlocks(pg.contentJson);
              return {
                id: pageId,
                lessonId,
                title: pg.title || `صفحة ${pIdx + 1}`,
                orderIndex: typeof pg.orderIndex === 'number' ? pg.orderIndex : pIdx,
                contentJson: serializeContentBlocks(blocks),
              };
            })
          : [
              {
                id: makeUuid(),
                lessonId,
                title: 'الصفحة الأولى',
                orderIndex: 0,
                contentJson: serializeContentBlocks(parseContentBlocks(lesRaw.contentJson)),
              },
            ];

      return {
        lesson: {
          id: lessonId,
          sectionId,
          courseId: courseGlobalId,
          title: lesRaw.title || `درس ${lIdx + 1}`,
          lessonType: lesRaw.lessonType || 'STANDARD',
          durationMinutes: Number(lesRaw.durationMinutes) || 15,
          isFreePreview: Boolean(lesRaw.isFreePreview),
          isLocked: Boolean(lesRaw.isLocked),
          contentJson: pages[0]?.contentJson || serializeContentBlocks([]),
          orderIndex: typeof lesRaw.orderIndex === 'number' ? lesRaw.orderIndex : lIdx,
        },
        pages,
      };
    });

    return {
      section: {
        id: sectionId,
        courseId: courseGlobalId,
        title: secRaw.title || `الوحدة ${sIdx + 1}`,
        description: secRaw.description || '',
        orderIndex: typeof secRaw.orderIndex === 'number' ? secRaw.orderIndex : sIdx,
      },
      lessons,
    };
  });

  // قراءة الأسئلة الاختيارية إن وُجدت في ملف أرشيفي قديم
  let questions: ImtQuestion[] = Array.isArray(parsed.questions) ? parsed.questions : [];
  const questionsEntry = zip.file('questions.json');
  if (questionsEntry && questions.length === 0) {
    try {
      const encQ = await questionsEntry.async('text');
      const decQ = await ExamCrypto.decrypt(encQ.trim(), secretOverride);
      const parsedQ = JSON.parse(decQ);
      if (Array.isArray(parsedQ)) questions = parsedQ;
    } catch {
      // ignore optional questions file failure
    }
  }

  const cover = rawCourse.thumbnailUri || rawCourse.coverImageUrl || rawCourse.coverUrl || '';
  const courseBundle: CourseWithSectionsAndLessons = {
    course: {
      id: courseGlobalId,
      globalId: courseGlobalId,
      title: rawCourse.title || file.name.replace(/\.crs$/i, ''),
      description: rawCourse.description || '',
      shortDescription: rawCourse.shortDescription || rawCourse.description || '',
      subtitle: rawCourse.subtitle || rawCourse.description || '',
      subject: rawCourse.subject || 'اللغة الإنجليزية',
      grade: rawCourse.grade || 'sec1',
      gradeLabel: rawCourse.gradeLabel || 'أولى ثانوي',
      level: rawCourse.level || 'مبتدئ',
      colorHex: rawCourse.colorHex || '#2563EB',
      coverUrl: cover,
      coverImageUrl: cover,
      authorName: rawCourse.authorName || '',
      ownerId: rawCourse.ownerId || 'teacher-main',
      visibility: rawCourse.visibility || 'DRAFT',
      isPublished: rawCourse.visibility === 'PUBLIC' || Boolean(rawCourse.isPublished),
      isFree: rawCourse.isFree ?? false,
      price: rawCourse.price ?? 0,
      originalPrice: rawCourse.originalPrice,
      folderName: rawCourse.folderName,
      enrolledCount: rawCourse.enrolledCount || 0,
      createdAt: Number(rawCourse.createdAt) || now,
      updatedAt: now,
    },
    sections: normalizedSections,
  };

  return {
    courseBundle,
    questions,
    assetCount: newAssets.length,
  };
}
