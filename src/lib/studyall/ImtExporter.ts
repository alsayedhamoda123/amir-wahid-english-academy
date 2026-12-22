/**
 * @file ImtExporter.ts
 * تصدير الاختبارات المنفصلة بصيغة .imt المطابقة 100% لملف ImtFileEngine.ts في Study All:
 * - ملف نصي يحتوي على Base64( AES-256-CBC( IV[16] + CipherText ) ) مباشرة بدون ZIP
 * - البنية المسطحة AndroidExamExportDTO مطابقة حرفياً لـ buildImt()
 * - تحويل أي صور بصيغة studyall://media/<fileName> إلى data:<mimeType>;base64,... مضمّنة داخل البلوكات
 */

import {
  AndroidExamExportDTO,
  ContentBlock,
  ImtQuestion,
  QuestionExportDTO,
  StudyAllExamEntity,
} from '../../types/studyall';
import { ExamCrypto } from './ExamCrypto';
import { courseAssetStore, isStudyAllMediaUrl } from './assetStore';
import { safeFileSlug, triggerBlobDownload } from './assetUtils';

async function inlineImageBlocks(blocks: ContentBlock[]): Promise<{ blocks: ContentBlock[]; inlinedCount: number }> {
  const result: ContentBlock[] = [];
  let inlinedCount = 0;

  for (const b of blocks) {
    if (b.type === 'image' && isStudyAllMediaUrl(b.url)) {
      try {
        const dataUrl = await courseAssetStore.resolveMediaToDataUrl(b.url);
        if (dataUrl && dataUrl.startsWith('data:')) {
          inlinedCount += 1;
          result.push({ ...b, url: dataUrl });
          continue;
        }
      } catch {
        // keep original URL on failure
      }
    }
    if (b.type === 'image' && b.url?.startsWith('data:')) {
      inlinedCount += 1;
    }
    result.push({ ...b });
  }

  return { blocks: result, inlinedCount };
}

function toTimestamp(val?: string | number | null): number {
  if (!val) return 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const parsed = new Date(val).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function buildImtExportPayload(
  exam: StudyAllExamEntity,
  questions: ImtQuestion[],
  secretOverride?: string
): Promise<{ blob: Blob; base64: string; filename: string; assetCount: number; questionCount: number }> {
  const orderedQuestions = [...questions].sort((a, b) => a.orderIndex - b.orderIndex);
  let assetCount = 0;

  const qsExport: QuestionExportDTO[] = [];
  for (let i = 0; i < orderedQuestions.length; i++) {
    const q = orderedQuestions[i];

    const qRes = await inlineImageBlocks(q.blocks || []);
    assetCount += qRes.inlinedCount;

    const optionsExport: ContentBlock[][] = [];
    for (const optBlocks of q.options || []) {
      const oRes = await inlineImageBlocks(optBlocks || []);
      assetCount += oRes.inlinedCount;
      optionsExport.push(oRes.blocks);
    }

    let expExport: ContentBlock[] | null = null;
    if (q.explanation && q.explanation.length > 0) {
      const eRes = await inlineImageBlocks(q.explanation);
      assetCount += eRes.inlinedCount;
      expExport = eRes.blocks;
    }

    qsExport.push({
      globalId: q.globalId,
      blocks: qRes.blocks,
      options: optionsExport,
      correctOptionIndex: q.correctOptionIndex,
      explanation: expExport,
      orderIndex: i,
    });
  }

  const dto: AndroidExamExportDTO = {
    globalId: exam.globalId,
    title: exam.title,
    subject: exam.subject || 'اللغة الإنجليزية',
    description: exam.description || '',
    folderName: exam.folderName || null,
    mode: exam.mode === 'PRACTICE' ? 'PRACTICE' : 'EXAM',
    durationMinutes: exam.durationMinutes ?? null,
    totalScore: exam.totalScore ?? null,
    createdAt: exam.createdAt || Date.now(),
    isOfficial: Boolean(exam.isOfficial),
    availableFrom: toTimestamp(exam.availableFrom),
    availableUntil: toTimestamp(exam.availableUntil),
    maxAttempts: exam.maxAttempts ?? 0,
    reviewUnlockMode: exam.reviewUnlockMode ?? 'IMMEDIATE',
    reviewUnlockValue: exam.reviewUnlockValue ?? 0,
    showScoreImmediately: exam.showScoreImmediately ?? exam.showResultImmediately ?? true,
    shuffleQuestions: Boolean(exam.randomizeQuestions),
    shuffleOptions: Boolean(exam.randomizeOptions),
    passwordHash: exam.passwordHash ? (exam.passwordHash.length === 64 ? exam.passwordHash : '') : '',
    questions: qsExport,
  };

  const b64 = await ExamCrypto.encrypt(JSON.stringify(dto), secretOverride);
  const filename = `${safeFileSlug(exam.title)}.imt`;
  const blob = new Blob([b64], { type: 'text/plain;charset=utf-8' });

  return {
    blob,
    base64: b64,
    filename,
    assetCount,
    questionCount: qsExport.length,
  };
}

export async function exportAndDownloadExamImt(
  exam: StudyAllExamEntity,
  questions: ImtQuestion[],
  secretOverride?: string
): Promise<{ filename: string; assetCount: number; questionCount: number }> {
  const res = await buildImtExportPayload(exam, questions, secretOverride);
  triggerBlobDownload(res.blob, res.filename);
  return {
    filename: res.filename,
    assetCount: res.assetCount,
    questionCount: res.questionCount,
  };
}
