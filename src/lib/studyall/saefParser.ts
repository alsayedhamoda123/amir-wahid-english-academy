/**
 * @file saefParser.ts
 * محرك استيراد الاختبارات النصية بصيغة SAEF (Study All Exam Format):
 * EXAM: عنوان الامتحان
 * SUBJECT: اللغة الإنجليزية
 * QUESTION: نص السؤال
 * OPTION: الخيار الأول
 * OPTION: الخيار الثاني
 * ANSWER: 1   (أو حرف A/B/C/D)
 * EXPLANATION: الشرح التوضيحي
 * END_QUESTION
 */

import { ImtQuestion, StudyAllExamEntity, makeUuid } from '../../types/studyall';

export interface SaefParseResult {
  exam: StudyAllExamEntity;
  questions: ImtQuestion[];
}

function parseAnswerIndex(raw: string, optionCount: number): number {
  const clean = raw.trim().toUpperCase();
  if (/^[A-Z]$/.test(clean)) {
    const idx = clean.charCodeAt(0) - 65;
    return idx >= 0 && idx < optionCount ? idx : 0;
  }
  const arabicLetters = ['أ', 'ب', 'ج', 'د', 'هـ', 'ه'];
  const arIdx = arabicLetters.indexOf(raw.trim());
  if (arIdx >= 0 && arIdx < Math.max(optionCount, 4)) {
    return arIdx;
  }
  const num = parseInt(clean, 10);
  if (!Number.isNaN(num)) {
    if (num >= 1 && num <= optionCount) return num - 1;
    if (num >= 0 && num < optionCount) return num;
  }
  return 0;
}

export function parseSaefText(rawText: string, authorName = ''): SaefParseResult {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  let title = 'اختبار مستورد (SAEF)';
  let subject = 'اللغة الإنجليزية';
  let durationMinutes = 30;

  const questions: ImtQuestion[] = [];
  let currentStem: string[] = [];
  let currentOptions: string[] = [];
  let currentAnswer = '';
  let currentExplanation: string[] = [];
  let inQuestion = false;
  let activeField: 'question' | 'option' | 'explanation' | null = null;

  const flushQuestion = () => {
    const stemText = currentStem.join('\n').trim();
    if (!stemText && currentOptions.length === 0) {
      inQuestion = false;
      activeField = null;
      return;
    }

    const opts = currentOptions.map((o) => o.trim()).filter(Boolean);
    const correctIdx = parseAnswerIndex(currentAnswer, opts.length || 4);
    const expText = currentExplanation.join('\n').trim();

    questions.push({
      globalId: makeUuid(),
      blocks: [{ id: makeUuid(), type: 'text', text: stemText, direction: 'AUTO', isHidden: false }],
      options: opts.map((optText) => [
        { id: makeUuid(), type: 'text', text: optText, direction: 'AUTO', isHidden: false },
      ]),
      correctOptionIndex: Math.min(correctIdx, Math.max(0, opts.length - 1)),
      explanation: expText
        ? [{ id: makeUuid(), type: 'text', text: expText, direction: 'AUTO', isHidden: false }]
        : null,
      isRtl: true,
      orderIndex: questions.length,
      points: 1,
      subject,
    });

    currentStem = [];
    currentOptions = [];
    currentAnswer = '';
    currentExplanation = [];
    inQuestion = false;
    activeField = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inQuestion && activeField === 'question') currentStem.push('');
      if (inQuestion && activeField === 'explanation') currentExplanation.push('');
      continue;
    }

    if (/^EXAM:/i.test(line)) {
      title = line.replace(/^EXAM:/i, '').trim() || title;
      continue;
    }
    if (/^SUBJECT:/i.test(line)) {
      subject = line.replace(/^SUBJECT:/i, '').trim() || subject;
      continue;
    }
    if (/^DURATION:/i.test(line)) {
      const n = parseInt(line.replace(/^DURATION:/i, '').trim(), 10);
      if (!Number.isNaN(n) && n > 0) durationMinutes = n;
      continue;
    }
    if (/^QUESTION:/i.test(line)) {
      if (inQuestion) flushQuestion();
      inQuestion = true;
      activeField = 'question';
      currentStem.push(line.replace(/^QUESTION:/i, '').trim());
      continue;
    }
    if (/^OPTION:/i.test(line)) {
      inQuestion = true;
      activeField = 'option';
      currentOptions.push(line.replace(/^OPTION:/i, '').trim());
      continue;
    }
    if (/^ANSWER:/i.test(line)) {
      inQuestion = true;
      activeField = null;
      currentAnswer = line.replace(/^ANSWER:/i, '').trim();
      continue;
    }
    if (/^EXPLANATION:/i.test(line)) {
      inQuestion = true;
      activeField = 'explanation';
      currentExplanation.push(line.replace(/^EXPLANATION:/i, '').trim());
      continue;
    }
    if (/^END_QUESTION/i.test(line)) {
      flushQuestion();
      continue;
    }

    // أسطر مكملة للحقل النشط
    if (inQuestion) {
      if (activeField === 'question') currentStem.push(rawLine);
      else if (activeField === 'explanation') currentExplanation.push(rawLine);
      else if (activeField === 'option' && currentOptions.length > 0) {
        currentOptions[currentOptions.length - 1] += `\n${rawLine}`;
      }
    }
  }

  if (inQuestion) {
    flushQuestion();
  }

  if (questions.length === 0) {
    throw new Error('لم يتم العثور على أسئلة صالحة بصيغة SAEF. تأكد من استخدام الوسوم QUESTION: / OPTION: / ANSWER: / END_QUESTION.');
  }

  const now = Date.now();
  const exam: StudyAllExamEntity = {
    id: `exam-${now}`,
    globalId: makeUuid(),
    title,
    description: 'تم الاستيراد من نص SAEF',
    subject,
    grade: 'sec1',
    authorName,
    durationMinutes,
    totalScore: questions.length,
    passingPercentage: 50,
    mode: 'PRACTICE',
    isOfficial: false,
    availableFrom: null,
    availableUntil: null,
    maxAttempts: 0,
    reviewUnlockMode: 'IMMEDIATE',
    reviewUnlockValue: 0,
    showScoreImmediately: true,
    randomizeQuestions: false,
    randomizeOptions: false,
    showResultImmediately: true,
    passwordHash: null,
    isPublished: false,
    tags: ['SAEF'],
    questionGlobalIds: questions.map((q) => q.globalId),
    createdAt: now,
    updatedAt: now,
  };

  return { exam, questions };
}
