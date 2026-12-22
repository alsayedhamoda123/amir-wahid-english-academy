/**
 * @file builders.ts
 * دوال مساعدة نظيفة لبناء كورسات اللغة الإنجليزية الـ 12 بهيكل StudyAll الكامل:
 * كورس ← وحدات (Units) ← دروس (Lessons) ← 4 صفحات داخل كل درس:
 * (1) المفردات والنطق  (2) شرح القواعد/الصوتيات  (3) القراءة/المحادثة والكتابة  (4) كويز تفاعلي
 * بالإضافة إلى امتحان إلكتروني شامل مستقل لكل صف.
 */

import {
  ContentBlock,
  CourseLessonEntity,
  CourseLessonPageEntity,
  CourseSectionEntity,
  CourseWithSectionsAndLessons,
  ImtQuestion,
  LessonWithPages,
  SectionWithLessons,
  StudyAllExamEntity,
  serializeContentBlocks,
} from '../../types/studyall';

export interface VocabRow {
  word: string;
  meaning: string;
  pos: string;
  example: string;
}

export interface QuestionSpec {
  id: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  points?: number;
}

export interface LessonSpec {
  id: string;
  title: string;
  durationMinutes?: number;
  isFreePreview?: boolean;
  vocabIntro: string;
  vocab: VocabRow[];
  vocabNote?: string;
  grammarTitle: string;
  grammarExplanation: string;
  grammarFormula: string;
  grammarExamples: string[];
  commonMistake?: string;
  grammarRuleQuote?: string;
  readingTitle: string;
  readingText: string;
  writingTip: string;
  questions: QuestionSpec[];
}

export interface UnitSpec {
  id: string;
  title: string;
  term: 'Term 1' | 'Term 2' | 'Novel & Skills';
  description: string;
  lessons: LessonSpec[];
}

export interface CourseSpec {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  grade: string;
  gradeLabel: string;
  level: 'مبتدئ' | 'متوسط' | 'متقدم';
  price: number;
  originalPrice?: number;
  discountPrice?: number;
  discountLabel?: string;
  featuredBadge?: string;
  coverUrl: string;
  whatYouWillLearn: string[];
  requirements: string[];
  enrolledCount: number;
  examTitle: string;
  examDurationMinutes: number;
  units: UnitSpec[];
}

export interface BuiltEnglishCourse {
  bundle: CourseWithSectionsAndLessons;
  questions: ImtQuestion[];
  exam: StudyAllExamEntity;
}

const AUTHOR = 'المستر أمير وحيد';
const SUBJECT = 'اللغة الإنجليزية';
const BASE_TS = 1766000000000;

function makeTextBlock(id: string, text: string, direction: 'RTL' | 'LTR' | 'AUTO' = 'RTL'): ContentBlock {
  return { id, type: 'text', text, direction, isHidden: false };
}

function makeNoteBlock(id: string, text: string): ContentBlock {
  return { id, type: 'note', text, isHidden: false };
}

function makeWarningBlock(id: string, text: string): ContentBlock {
  return { id, type: 'warning', text, isHidden: false };
}

function makeQuoteBlock(id: string, text: string, author = AUTHOR): ContentBlock {
  return { id, type: 'quote', text, author, isHidden: false };
}

function makeVocabTableMarkdown(rows: VocabRow[]): string {
  const header = '| Word (الكلمة) | المعنى | النوع / الملاحظة | Example (مثال) |\n| :--- | :--- | :--- | :--- |';
  const body = rows
    .map((r) => `| ${r.word} | ${r.meaning} | ${r.pos} | ${r.example} |`)
    .join('\n');
  return `${header}\n${body}`;
}

export function buildEnglishCourse(spec: CourseSpec): BuiltEnglishCourse {
  const allQuestions: ImtQuestion[] = [];
  const sections: SectionWithLessons[] = [];
  let qOrder = 0;

  spec.units.forEach((unit, sIdx) => {
    const sectionEntity: CourseSectionEntity = {
      id: `${spec.id}-${unit.id}`,
      courseId: spec.id,
      title: `${unit.term} · ${unit.title}`,
      description: unit.description,
      orderIndex: sIdx,
    };

    const lessons: LessonWithPages[] = unit.lessons.map((lesson, lIdx) => {
      const lessonId = `${spec.id}-${unit.id}-${lesson.id}`;
      const lessonQuestionIds: string[] = [];

      lesson.questions.forEach((q) => {
        const gid = `${lessonId}-${q.id}`;
        lessonQuestionIds.push(gid);
        allQuestions.push({
          globalId: gid,
          blocks: [makeTextBlock(`${gid}-b`, q.text, 'LTR')],
          options: q.options.map((opt, oIdx) => [makeTextBlock(`${gid}-o${oIdx}`, opt, 'LTR')]),
          correctOptionIndex: q.correctIndex,
          explanation: [makeTextBlock(`${gid}-exp`, q.explanation, 'RTL')],
          isRtl: false,
          orderIndex: qOrder++,
          points: q.points ?? 2,
          subject: `${SUBJECT} - ${spec.gradeLabel}`,
        });
      });

      // Page 1: Vocabulary & Pronunciation
      const p1Blocks: ContentBlock[] = [
        makeTextBlock(
          `${lessonId}-p1-intro`,
          `## 1. المفردات والنطق (${lesson.title})\n${lesson.vocabIntro}\nاضغط على أيقونة السماعة بجانب أي كلمة للاستماع إلى النطق الصحيح.`,
          'RTL'
        ),
        makeTextBlock(`${lessonId}-p1-table`, makeVocabTableMarkdown(lesson.vocab), 'RTL'),
      ];
      if (lesson.vocabNote) {
        p1Blocks.push(makeNoteBlock(`${lessonId}-p1-note`, lesson.vocabNote));
      }

      // Page 2: Grammar / Phonics Explanation
      const p2Blocks: ContentBlock[] = [
        makeTextBlock(
          `${lessonId}-p2-gram`,
          `## 2. ${lesson.grammarTitle}\n${lesson.grammarExplanation}`,
          'RTL'
        ),
        makeTextBlock(
          `${lessonId}-p2-formula`,
          `\`\`\`text\n${lesson.grammarFormula}\n\`\`\``,
          'LTR'
        ),
        makeTextBlock(
          `${lessonId}-p2-examples`,
          `### أمثلة تطبيقية\n${lesson.grammarExamples.map((ex) => `- ${ex}`).join('\n')}`,
          'RTL'
        ),
      ];
      if (lesson.commonMistake) {
        p2Blocks.push(makeWarningBlock(`${lessonId}-p2-warn`, lesson.commonMistake));
      }
      if (lesson.grammarRuleQuote) {
        p2Blocks.push(makeQuoteBlock(`${lessonId}-p2-quote`, lesson.grammarRuleQuote));
      }

      // Page 3: Reading / Dialogue / Writing
      const p3Blocks: ContentBlock[] = [
        makeTextBlock(
          `${lessonId}-p3-read-title`,
          `## 3. ${lesson.readingTitle}\nاقرأ النص التالي جيداً أو اضغط زر **Listen** للاستماع إليه:`,
          'RTL'
        ),
        makeTextBlock(
          `${lessonId}-p3-read-text`,
          `\`\`\`text\n${lesson.readingText}\n\`\`\``,
          'LTR'
        ),
        makeNoteBlock(`${lessonId}-p3-write`, lesson.writingTip),
      ];

      // Page 4: Interactive Practice Quiz
      const p4Blocks: ContentBlock[] = [
        makeTextBlock(
          `${lessonId}-p4-intro`,
          `## 4. تدريبات تفاعلية على الدرس\nأجب عن الأسئلة التالية للتأكد من إتقان المفردات والقواعد قبل الانتقال للدرس التالي. ستظهر لك النتيجة وشرح كل إجابة فوراً.`,
          'RTL'
        ),
        {
          id: `${lessonId}-p4-quiz`,
          type: 'quiz',
          title: `كويز: ${lesson.title}`,
          passingScore: 60,
          questionGlobalIds: lessonQuestionIds,
          randomizeQuestions: false,
          showResultImmediately: true,
          isHidden: false,
        },
      ];

      const pages: CourseLessonPageEntity[] = [
        {
          id: `${lessonId}-page-1`,
          lessonId,
          title: 'المفردات والنطق',
          orderIndex: 0,
          contentJson: serializeContentBlocks(p1Blocks),
        },
        {
          id: `${lessonId}-page-2`,
          lessonId,
          title: 'شرح القاعدة',
          orderIndex: 1,
          contentJson: serializeContentBlocks(p2Blocks),
        },
        {
          id: `${lessonId}-page-3`,
          lessonId,
          title: 'القراءة والتطبيق',
          orderIndex: 2,
          contentJson: serializeContentBlocks(p3Blocks),
        },
        {
          id: `${lessonId}-page-4`,
          lessonId,
          title: 'كويز وتدريبات',
          orderIndex: 3,
          contentJson: serializeContentBlocks(p4Blocks),
        },
      ];

      const lessonEntity: CourseLessonEntity = {
        id: lessonId,
        sectionId: sectionEntity.id,
        courseId: spec.id,
        title: lesson.title,
        lessonType: 'STANDARD',
        durationMinutes: lesson.durationMinutes ?? 25,
        isFreePreview: spec.price === 0 || Boolean(lesson.isFreePreview ?? (sIdx === 0 && lIdx === 0)),
        isLocked: false,
        contentJson: serializeContentBlocks(p1Blocks),
        orderIndex: lIdx,
      };

      return { lesson: lessonEntity, pages };
    });

    sections.push({ section: sectionEntity, lessons });
  });

  const examId = `exam-${spec.id}-comprehensive`;
  const examQuestionIds = allQuestions.slice(0, Math.min(allQuestions.length, 12)).map((q) => q.globalId);
  const exam: StudyAllExamEntity = {
    id: examId,
    globalId: examId,
    title: spec.examTitle,
    description: `امتحان إلكتروني شامل لصف ${spec.gradeLabel} يغطي المفردات والقواعد والفهم مع تصحيح تلقائي وتفسير الإجابات.`,
    subject: SUBJECT,
    grade: spec.grade,
    folderName: spec.gradeLabel,
    authorName: AUTHOR,
    durationMinutes: spec.examDurationMinutes,
    totalScore: examQuestionIds.length * 2,
    passingPercentage: 60,
    mode: 'EXAM',
    isOfficial: true,
    maxAttempts: 3,
    reviewUnlockMode: 'IMMEDIATE',
    showScoreImmediately: true,
    randomizeQuestions: false,
    randomizeOptions: false,
    showResultImmediately: true,
    isPublished: true,
    tags: [spec.grade, 'إنجليزي', '2026'],
    questionGlobalIds: examQuestionIds,
    createdAt: BASE_TS,
    updatedAt: BASE_TS,
  };

  // Attach exam link page to the final lesson of the last unit
  if (sections.length > 0) {
    const lastSection = sections[sections.length - 1];
    if (lastSection.lessons.length > 0) {
      const lastLesson = lastSection.lessons[lastSection.lessons.length - 1];
      lastLesson.pages.push({
        id: `${lastLesson.lesson.id}-page-exam`,
        lessonId: lastLesson.lesson.id,
        title: 'الامتحان الشامل',
        orderIndex: lastLesson.pages.length,
        contentJson: serializeContentBlocks([
          makeTextBlock(
            `${lastLesson.lesson.id}-exam-intro`,
            `## الامتحان الشامل للمرحلة\nأحسنت بوصولك إلى نهاية الكورس! ابدأ الامتحان الإلكتروني الآن لقياس مستواك النهائي في منهج **${spec.gradeLabel}**.`,
            'RTL'
          ),
          {
            id: `${lastLesson.lesson.id}-exam-block`,
            type: 'exam',
            examGlobalId: exam.globalId,
            title: exam.title,
            description: exam.description,
            isHidden: false,
          },
        ]),
      });
    }
  }

  const bundle: CourseWithSectionsAndLessons = {
    course: {
      id: spec.id,
      globalId: spec.id,
      title: spec.title,
      subtitle: spec.subtitle,
      shortDescription: spec.subtitle,
      description: spec.description,
      subject: SUBJECT,
      grade: spec.grade,
      gradeLabel: spec.gradeLabel,
      level: spec.level,
      colorHex: '#0E7C5A',
      coverUrl: spec.coverUrl,
      coverImageUrl: spec.coverUrl,
      authorName: AUTHOR,
      ownerId: 'teacher-amir-wahid',
      visibility: 'PUBLIC',
      isPublished: true,
      isFree: spec.price === 0,
      price: spec.price,
      originalPrice: spec.originalPrice,
      discountPrice: spec.discountPrice,
      discountLabel: spec.discountLabel,
      featuredBadge: spec.featuredBadge,
      whatYouWillLearn: spec.whatYouWillLearn,
      requirements: spec.requirements,
      certificateEnabled: true,
      accessDurationDays: 0,
      dripMode: 'all',
      allowGifting: true,
      enrolledCount: spec.enrolledCount,
      createdAt: BASE_TS,
      updatedAt: BASE_TS,
    },
    sections,
    questions: allQuestions,
  };

  return { bundle, questions: allQuestions, exam };
}
