/**
 * @file ImtImporter.ts
 * استيراد اختبارات بصيغة .imt المتوافقة 100% مع ImtFileEngine.ts في Study All:
 * - يدعم الصيغة الرسمية (نص Base64 مشفّر بـ AES-256-CBC مباشرة)
 * - ويدعم أيضاً الصيغة الأرشيفية ZIP القديمة كخطة احتياطية
 * - يتعرف تلقائياً على الصيغة المسطحة (Android DTO) أو المتداخلة (data.exam / data.settings)
 * - يوحّد كل أنواع البلوكات (TEXT/IMAGE/...) عبر normalizeContentBlock
 */

import JSZip from 'jszip';
import {
  ContentBlock,
  ExamMode,
  ImtManifest,
  ImtQuestion,
  ReviewUnlockMode,
  StudyAllExamEntity,
  makeUuid,
  normalizeContentBlock,
} from '../../types/studyall';
import { ExamCrypto } from './ExamCrypto';
import { extractAssetsFromZip, remapAssetPathsInJson } from './assetUtils';

export interface ImportedImtResult {
  manifest: ImtManifest;
  exam: StudyAllExamEntity;
  questions: ImtQuestion[];
  assetCount: number;
}

function toDatetimeLocalString(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value.trim() || null;
  if (typeof value === 'number' && value > 0) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return null;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  return null;
}

function normalizeQuestionBlocks(raw: any): ContentBlock[] {
  if (Array.isArray(raw)) {
    return raw.map(normalizeContentBlock);
  }
  if (typeof raw === 'string' && raw.trim()) {
    return [{ id: makeUuid(), type: 'text', text: raw, direction: 'AUTO', isHidden: false }];
  }
  return [];
}

function normalizeRawQuestion(q: any, idx: number): ImtQuestion {
  const blocksRaw = q.blocks || q.contentBlocking || (q.questionText || q.text ? [{ type: 'text', text: q.questionText || q.text }] : []);
  const blocks = normalizeQuestionBlocks(blocksRaw);

  let options: ContentBlock[][] = [];
  if (Array.isArray(q.options) && q.options.length > 0) {
    if (Array.isArray(q.options[0])) {
      options = q.options.map((arr: any[]) => arr.map(normalizeContentBlock));
    } else {
      options = q.options.map((optStr: any) =>
        normalizeQuestionBlocks(typeof optStr === 'string' ? optStr : String(optStr ?? ''))
      );
    }
  } else if (Array.isArray(q.optionsBlocks) && q.optionsBlocks.length > 0) {
    options = q.optionsBlocks.map((arr: any[]) =>
      Array.isArray(arr) ? arr.map(normalizeContentBlock) : []
    );
  }

  let explanation: ContentBlock[] | null = null;
  if (Array.isArray(q.explanation)) {
    explanation = q.explanation.map(normalizeContentBlock);
  } else if (typeof q.explanation === 'string' && q.explanation.trim()) {
    explanation = [{ id: makeUuid(), type: 'text', text: q.explanation, direction: 'AUTO', isHidden: false }];
  }

  return {
    globalId: q.globalId || makeUuid(),
    blocks,
    options,
    correctOptionIndex: typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0,
    explanation,
    isRtl: q.isRtl ?? true,
    orderIndex: typeof q.orderIndex === 'number' ? q.orderIndex : idx,
    points: typeof q.points === 'number' ? q.points : 1,
    subject: q.subject || '',
  };
}

export async function importExamFromImt(
  file: File,
  secretOverride?: string
): Promise<ImportedImtResult> {
  const now = Date.now();
  const fallbackTitle = file.name.replace(/\.(exam\.)?imt$/i, '').replace(/_/g, ' ') || 'اختبار مستورد';

  let decryptedText = '';
  let assetCount = 0;
  let manifestFromFile: Partial<ImtManifest> | null = null;

  // فحص ما إذا كان الملف أرشيف ZIP (تبدأ بايتاته بـ PK = 0x50 0x4B) أم نص Base64 مشفّر (الصيغة الرسمية)
  const headerBytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const isZip = headerBytes[0] === 0x50 && headerBytes[1] === 0x4b;

  if (isZip) {
    const zip = await JSZip.loadAsync(file);
    const questionsEntry = zip.file('questions.json');
    if (!questionsEntry) {
      throw new Error('ملف .imt غير صالح: لا يحتوي على questions.json');
    }
    const encryptedText = await questionsEntry.async('text');
    try {
      decryptedText = await ExamCrypto.decrypt(encryptedText.trim(), secretOverride);
    } catch {
      throw new Error('فشل فك تشفير ملف .imt. تأكد أن مفتاح التشفير مطابق لمفتاح Study All.');
    }

    const assetsMap = await extractAssetsFromZip(zip);
    assetCount = assetsMap.size;
    decryptedText = remapAssetPathsInJson(decryptedText, assetsMap);

    const manifestEntry = zip.file('manifest.json');
    if (manifestEntry) {
      try {
        manifestFromFile = JSON.parse(await manifestEntry.async('text'));
      } catch {
        manifestFromFile = null;
      }
    }
  } else {
    // الصيغة الرسمية في Study All Web & Android: Base64 مشفّر مباشرة
    const rawBase64 = (await file.text()).trim();
    if (!rawBase64) {
      throw new Error('ملف .imt فارغ.');
    }
    try {
      decryptedText = await ExamCrypto.decrypt(rawBase64, secretOverride);
    } catch {
      throw new Error(
        'فشل فك تشفير ملف .imt. تأكد أن الملف سليم وأن مفتاح التشفير في الإعدادات مطابق لـ Study All.'
      );
    }
  }

  let parsed: any;
  try {
    parsed = JSON.parse(decryptedText);
  } catch {
    throw new Error('تعذر تحليل محتوى الاختبار بعد فك التشفير.');
  }

  let exam: StudyAllExamEntity;
  let questions: ImtQuestion[] = [];
  let manifest: ImtManifest;

  if (Array.isArray(parsed)) {
    questions = parsed.map((q, i) => normalizeRawQuestion(q, i));
    const globalId = manifestFromFile?.contentId || makeUuid();
    exam = {
      id: `exam-${now}`,
      globalId,
      title: manifestFromFile?.title || fallbackTitle,
      description: manifestFromFile?.description || '',
      subject: 'اللغة الإنجليزية',
      grade: 'sec1',
      authorName: manifestFromFile?.authorName || '',
      durationMinutes: Math.max(10, questions.length * 2),
      totalScore: questions.reduce((s, q) => s + (q.points || 1), 0) || questions.length,
      passingPercentage: 50,
      mode: 'EXAM',
      isOfficial: false,
      availableFrom: null,
      availableUntil: null,
      maxAttempts: 3,
      reviewUnlockMode: 'IMMEDIATE',
      reviewUnlockValue: 0,
      showScoreImmediately: true,
      randomizeQuestions: false,
      randomizeOptions: false,
      showResultImmediately: true,
      passwordHash: null,
      isPublished: false,
      tags: manifestFromFile?.tags || [],
      questionGlobalIds: questions.map((q) => q.globalId),
      createdAt: now,
      updatedAt: now,
    };
  } else {
    // كشف الصيغة المسطحة (Android DTO) مقابل الصيغة المتداخلة (Web format)
    const isAndroidFormat = !parsed.exam && Boolean(parsed.globalId);
    const examData = isAndroidFormat ? parsed : parsed.exam || {};
    const settingsData = isAndroidFormat ? parsed : parsed.settings || {};
    const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];

    questions = rawQuestions.map((q: any, i: number) => normalizeRawQuestion(q, i));
    const globalId = examData.globalId || parsed.manifest?.contentId || manifestFromFile?.contentId || makeUuid();
    const rawMode = String(examData.mode || settingsData?.type || 'EXAM').toUpperCase();
    const mode: ExamMode =
      rawMode === 'PRACTICE' ? 'PRACTICE' : rawMode === 'TIMED_QUIZ' ? 'TIMED_QUIZ' : 'EXAM';

    const showImmediate =
      examData.showScoreImmediately ??
      examData.showResultImmediately ??
      examData.showResult ??
      settingsData?.showResult ??
      true;

    const passHash =
      examData.passwordHash ||
      (typeof examData.password === 'string' && examData.password.length === 64 ? examData.password : null) ||
      null;

    exam = {
      id: examData.id || `exam-${now}`,
      globalId,
      title: examData.title || parsed.manifest?.title || manifestFromFile?.title || fallbackTitle,
      description: examData.description || parsed.manifest?.description || '',
      subject: examData.subject || 'اللغة الإنجليزية',
      grade: examData.grade || 'sec1',
      folderName: examData.folderName || undefined,
      authorName: examData.authorName || parsed.manifest?.authorName || '',
      durationMinutes: Number(examData.durationMinutes || settingsData?.duration) || Math.max(10, questions.length * 2),
      totalScore:
        Number(examData.totalScore) ||
        questions.reduce((s, q) => s + (q.points || 1), 0) ||
        questions.length,
      passingPercentage: Number(examData.passingPercentage) || 50,
      mode,
      isOfficial: Boolean(examData.isOfficial),
      availableFrom: toDatetimeLocalString(examData.availableFrom),
      availableUntil: toDatetimeLocalString(examData.availableUntil),
      maxAttempts: Number(examData.maxAttempts ?? settingsData?.maxAttempts ?? 0),
      reviewUnlockMode: (examData.reviewUnlockMode as ReviewUnlockMode) || 'IMMEDIATE',
      reviewUnlockValue: Number(examData.reviewUnlockValue) || 0,
      showScoreImmediately: Boolean(showImmediate),
      randomizeQuestions: Boolean(examData.shuffleQuestions ?? examData.randomizeQuestions ?? settingsData?.shuffleQuestions),
      randomizeOptions: Boolean(examData.shuffleOptions ?? examData.shuffleAnswers ?? examData.randomizeOptions ?? settingsData?.shuffleAnswers),
      showResultImmediately: Boolean(showImmediate),
      passwordHash: passHash,
      isPublished: false,
      tags: examData.tags || parsed.manifest?.tags || [],
      questionGlobalIds: questions.map((q) => q.globalId),
      createdAt: Number(examData.createdAt) || now,
      updatedAt: now,
    };
  }

  manifest = {
    version: manifestFromFile?.version || 2,
    containerType: 'EXAM',
    contentType: 'application/imt-exam',
    title: exam.title,
    description: exam.description,
    authorId: manifestFromFile?.authorId || '',
    authorName: exam.authorName,
    createdAt: exam.createdAt,
    updatedAt: now,
    language: 'ar',
    contentId: exam.globalId,
    tags: exam.tags,
    studyAllVersion: manifestFromFile?.studyAllVersion || '2.0.0',
    assetCount,
    blockCount: questions.reduce((acc, q) => acc + (q.blocks?.length || 0), 0),
  };

  return {
    manifest,
    exam,
    questions,
    assetCount,
  };
}
