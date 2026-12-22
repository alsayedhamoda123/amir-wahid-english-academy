/**
 * @file aiCourseImport.ts
 * محرك توليد البرومبت الاحترافي للذكاء الاصطناعي + استيراد وبناء الكورسات والامتحانات تلقائياً من JSON.
 * لا يستخدم أي API خارجي — يولّد برومبت جاهز ينسخه المدرس لأي ذكاء اصطناعي (ChatGPT / Gemini / Claude)
 * ثم يلصق أو يرفع ملف الـ JSON الناتج ليتم بناء الكورس كاملاً مع الوحدات والدروس والصفحات والبلوكات
 * والامتحانات والأسئلة والكوبونات والخصومات المؤقتة فوراً.
 */

import {
  ContentBlock,
  CourseLessonEntity,
  CourseLessonPageEntity,
  CourseSectionEntity,
  CourseWithSectionsAndLessons,
  ExamMode,
  ImtQuestion,
  LessonType,
  ReviewUnlockMode,
  SectionWithLessons,
  StudyAllExamEntity,
  makeUuid,
  normalizeContentBlock,
  serializeContentBlocks,
} from '../../types/studyall';
import type { CourseCoupon, CourseDripMode } from '../../types';
import { siteConfig } from '../../config/site';
import { studyAllStorage } from '../../services/studyAllStorage';

export type AiBuilderMode = 'course' | 'exam';

export interface AiPromptConfig {
  mode: AiBuilderMode;
  topic: string;
  subject: string;
  grade: string;
  gradeLabel: string;
  level: 'مبتدئ' | 'متوسط' | 'متقدم';
  teacherName: string;
  isFree: boolean;
  priceSuggestion: number;
  sectionsCount: number;
  lessonsPerSection: number;
  questionsCount: number;
  examMode: ExamMode;
  examDurationMinutes: number;
  includeDiscount: boolean;
  includeCoupons: boolean;
  includeExam: boolean;
  includeForm: boolean;
  certificateEnabled: boolean;
  dripMode: CourseDripMode;
  extraInstructions: string;
}

export interface ParsedAiImportStats {
  sectionsCount: number;
  lessonsCount: number;
  pagesCount: number;
  blocksCount: number;
  questionsCount: number;
  examsCount: number;
  couponsCount: number;
}

export interface ParsedAiImportResult {
  valid: boolean;
  mode: AiBuilderMode;
  courseBundle?: CourseWithSectionsAndLessons;
  exams: StudyAllExamEntity[];
  questions: ImtQuestion[];
  coupons: CourseCoupon[];
  stats: ParsedAiImportStats;
  warnings: string[];
  errors: string[];
}

export interface CommittedAiImportSummary {
  courseId?: string;
  courseTitle?: string;
  examGlobalId?: string;
  examTitle?: string;
  stats: ParsedAiImportStats;
}

/**
 * توليد برومبت احترافي شامل موجّه لأي نموذج ذكاء اصطناعي لإرجاع JSON صالح فقط
 */
export function generateAiPrompt(config: AiPromptConfig): string {
  const teacher = config.teacherName || siteConfig.teacher.name;
  const currency = siteConfig.payments.currencySymbol;
  const hasTopic = Boolean(config.topic && config.topic.trim());
  const topicText = hasTopic ? config.topic.trim() : '';
  const hasSubject = Boolean(config.subject && config.subject.trim());
  const hasGrade = Boolean(config.gradeLabel && config.gradeLabel.trim());

  if (config.mode === 'exam') {
    const schema = {
      type: 'exam',
      exam: {
        title: 'عنوان احترافي وجذاب للاختبار تقترحه أنت بناءً على المحتوى',
        description: 'وصف واضح ومختصر للاختبار وما يقيسه من مهارات',
        subject: hasSubject ? config.subject.trim() : 'اسم المادة المناسبة',
        grade: hasGrade ? config.grade.trim() || config.gradeLabel.trim() : '',
        folderName: 'امتحانات بالذكاء الاصطناعي',
        mode: config.examMode,
        durationMinutes: config.examDurationMinutes,
        totalScore: config.questionsCount * 2,
        passingPercentage: 50,
        maxAttempts: config.examMode === 'PRACTICE' ? 0 : 2,
        randomizeQuestions: true,
        randomizeOptions: true,
        showScoreImmediately: true,
        showResultImmediately: true,
        reviewUnlockMode: 'IMMEDIATE',
        isPublished: false,
        tags: [hasSubject ? config.subject.trim() : '', hasGrade ? config.gradeLabel.trim() : ''].filter(Boolean),
      },
      questions: [
        {
          id: 'q1',
          text: 'نص السؤال هنا (يدعم الكود والتنسيق)',
          options: ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث', 'الخيار الرابع'],
          correctOptionIndex: 0,
          points: 2,
          explanation: 'شرح مبسط لسبب صحة الإجابة',
        },
      ],
    };

    return [
      `أنت خبير تصميم اختبارات تعليمية عربية متوافقة مع منصة Study All (.imt) لصالح ${teacher}.`,
      `المطلوب: أنشئ اختباراً كاملاً ومنظماً بصيغة JSON فقط، واختر أنت عنواناً جذاباً ودقيقاً للاختبار داخل حقل exam.title.`,
      hasTopic ? `- فكرة/نطاق الاختبار: ${topicText}` : '',
      hasSubject ? `- المادة: ${config.subject.trim()}` : `- المادة: اقترح مادة مناسبة أو استنتجها من التعليمات.`,
      hasGrade ? `- المرحلة / الفئة المستهدفة: ${config.gradeLabel.trim()}` : `- المرحلة / الفئة المستهدفة: عام (اترك grade فارغاً "" أو اكتب الفئة المناسبة).`,
      `- المستوى: ${config.level}`,
      `- نوع الاختبار: ${config.examMode} (EXAM أو PRACTICE أو TIMED_QUIZ)`,
      `- عدد الأسئلة المطلوب بدقة: ${config.questionsCount} سؤال اختيار من متعدد (4 خيارات لكل سؤال)`,
      `- مدة الاختبار: ${config.examDurationMinutes} دقيقة`,
      config.extraInstructions.trim()
        ? `- فكرة الاختبار وتعليمات المدرس: ${config.extraInstructions.trim()}`
        : '',
      ``,
      `شروط صارمة جداً للرد:`,
      `1. أعد كائن JSON صالح 100% فقط داخل code block من نوع \`\`\`json ... \`\`\` بدون أي كلام قبله أو بعده.`,
      `2. تأكد أن correctOptionIndex رقم من 0 إلى 3 ويشير للإجابة الصحيحة فعلياً.`,
      `3. نوّع مستوى الأسئلة (فهم، تطبيق، تحليل)، وأضف شرحاً واضحاً (explanation) لكل سؤال.`,
      `4. التزم بنفس المفاتيح الموجودة في القالب التالي تماماً:`,
      ``,
      '```json',
      JSON.stringify(schema, null, 2),
      '```',
    ]
      .filter((line) => line !== '')
      .join('\n');
  }

  const courseSchema = {
    type: 'course',
    course: {
      title: 'اختر عنواناً تسويقياً قوياً وواضحاً للكورس هنا',
      shortDescription: 'سطر تسويقي جذاب يلخص فائدة الكورس للطالب',
      description: 'وصف تفصيلي للكورس ومنهجيته ونتائجه المتوقعة',
      subject: hasSubject ? config.subject.trim() : 'اسم المادة أو التخصص',
      grade: hasGrade ? config.grade.trim() || config.gradeLabel.trim() : '',
      gradeLabel: hasGrade ? config.gradeLabel.trim() : '',
      level: config.level,
      colorHex: '#2563EB',
      folderName: hasGrade ? config.gradeLabel.trim() : hasSubject ? config.subject.trim() : 'عام',
      isFree: config.isFree,
      price: config.isFree ? 0 : config.priceSuggestion,
      originalPrice: config.isFree ? undefined : Math.round(config.priceSuggestion * 1.4),
      ...(config.includeDiscount && !config.isFree
        ? {
            discountPrice: Math.round(config.priceSuggestion * 0.75),
            discountEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            discountLabel: 'خصم الإطلاق لمدة 7 أيام',
          }
        : {}),
      featuredBadge: 'الأكثر طلباً',
      certificateEnabled: config.certificateEnabled,
      accessDurationDays: 0,
      dripMode: config.dripMode,
      allowGifting: true,
      videoPreviewUrl: '',
      whatYouWillLearn: [
        'مهارة عملية أولى يتقنها الطالب',
        'مهارة عملية ثانية وتطبيقات واقعية',
        'مشروع ختامي وحل اختبارات شاملة',
      ],
      requirements: ['حاسوب أو هاتف ذكي', 'لا يشترط خبرة مسبقة'],
      visibility: 'DRAFT',
    },
    ...(config.includeCoupons && !config.isFree
      ? {
          coupons: [
            {
              code: 'WELCOME20',
              type: 'percent',
              value: 20,
              maxUses: 50,
              isActive: true,
              note: 'خصم ترحيبي لأول 50 طالب',
            },
          ],
        }
      : {}),
    sections: [
      {
        title: 'الوحدة الأولى: المدخل والأساسيات',
        description: 'تعريف موجز بأهداف الوحدة',
        lessons: [
          {
            title: 'الدرس الأول: مقدمة شاملة',
            lessonType: 'STANDARD',
            durationMinutes: 20,
            isFreePreview: true,
            pages: [
              {
                title: 'الشرح والتأسيس',
                blocks: [
                  {
                    type: 'text',
                    text: '## عنوان رئيسي\nشرح منظم وواضح باستخدام Markdown مع أمثلة عملية وكود برمجي عند الحاجة.',
                    direction: 'RTL',
                  },
                  {
                    type: 'note',
                    text: 'ملاحظة مهمة أو خلاصة مركزة يتذكرها الطالب.',
                  },
                  {
                    type: 'warning',
                    text: 'خطأ شائع يجب تجنبه أثناء التطبيق.',
                  },
                  {
                    type: 'quote',
                    text: 'قاعدة ذهبية مختصرة.',
                    author: teacher,
                  },
                  {
                    type: 'question',
                    questionRef: 'q1',
                  },
                  ...(config.includeForm
                    ? [
                        {
                          type: 'form',
                          title: 'تحدي وتقييم الدرس',
                          description: 'أرسل إجابتك وملاحظاتك للمدرس',
                          submitLabel: 'إرسال الإجابة',
                          fields: [
                            {
                              label: 'اكتب حلك أو سؤالك عن هذا الدرس',
                              fieldType: 'textarea',
                              required: true,
                              placeholder: 'اكتب إجابتك هنا...',
                            },
                          ],
                        },
                      ]
                    : []),
                ],
              },
            ],
          },
        ],
      },
    ],
    questions: [
      {
        id: 'q1',
        text: 'نص سؤال تفاعلي يقيس فهم الطالب للدرس الأول',
        options: ['خيار أ', 'خيار ب', 'خيار ج', 'خيار د'],
        correctOptionIndex: 0,
        points: 2,
        explanation: 'سبب صحة الخيار الأول.',
      },
    ],
    ...(config.includeExam
      ? {
          exams: [
            {
              title: 'الامتحان الشامل للكورس',
              description: 'امتحان تقييمي نهائي على محتوى الكورس',
              mode: 'EXAM',
              durationMinutes: 30,
              passingPercentage: 60,
              maxAttempts: 2,
              questionRefs: ['q1'],
            },
          ],
        }
      : {}),
  };

  return [
    `أنت مهندس مناهج تعليمية عربي خبير في منصة Study All (.crs / .imt) تعمل لصالح ${teacher}.`,
    `المطلوب: أنشئ **كورساً تعليمياً متكاملاً** بالكامل: اقترح أنت عنوان الكورس (course.title) والوصف التسويقي والتسعير والإعدادات والخصومات والوحدات والدروس والصفحات والبلوكات والأسئلة والامتحان النهائي، بصيغة JSON صالحة 100% فقط.`,
    ``,
    `مواصفات الكورس المطلوبة:`,
    hasTopic ? `- فكرة/مجال الكورس: ${topicText}` : '',
    hasSubject ? `- المادة / التخصص: ${config.subject.trim()}` : `- المادة / التخصص: اختر أنت التخصص المناسب أو استنتجه من وصف المدرس.`,
    hasGrade ? `- المرحلة / الفئة المستهدفة: ${config.gradeLabel.trim()}` : `- المرحلة / الفئة المستهدفة: بدون مرحلة محددة (كورس عام — اترك grade و gradeLabel فارغين "" أو حددهما بوضوح).`,
    `- المستوى: ${config.level}`,
    `- التسعير: ${config.isFree ? 'كورس مجاني (isFree: true, price: 0)' : `مدفوع بسعر مقترح حوالي ${config.priceSuggestion} ${currency}`}`,
    `- عدد الوحدات (sections): ${config.sectionsCount} وحدات`,
    `- عدد الدروس في كل وحدة (lessons): ${config.lessonsPerSection} دروس (اجعل الدرس الأول فقط isFreePreview: true)`,
    `- عدد الصفحات لكل درس: 1 إلى 2 صفحة غنية بالمحتوى التعليمي الفعلي وليس نصوصاً وهمية`,
    `- عدد الأسئلة التفاعلية في مصفوفة questions: ${config.questionsCount} سؤال (اربطها داخل الدروس بـ {"type":"question","questionRef":"q1"} وفي الامتحان بـ questionRefs)`,
    config.includeDiscount && !config.isFree
      ? `- أضف خصماً مؤقتاً جذاباً (discountPrice أقل من price، وdiscountEndsAt بصيغة ISO مستقبلية، وdiscountLabel باللغة العربية).`
      : '',
    config.includeCoupons && !config.isFree
      ? `- أضف من 1 إلى 2 كوبون خصم احترافي في مصفوفة coupons (نوع percent أو fixed).`
      : '',
    config.includeExam
      ? `- أضف امتحاناً ختامياً في مصفوفة exams يربط الأسئلة عبر questionRefs.`
      : '',
    config.includeForm
      ? `- أضف بلوك form (نموذج تفاعلي/واجب) داخل أحد الدروس على الأقل.`
      : '',
    config.extraInstructions.trim()
      ? `- تعليمات إضافية خاصة من المدرس: ${config.extraInstructions.trim()}`
      : '',
    ``,
    `أنواع البلوكات المسموحة داخل pages[].blocks[]:`,
    `- "text" (مفتاح text بصيغة Markdown، direction: "RTL" أو "AUTO")`,
    `- "note" / "warning" / "quote" (مفتاح text، وauthor للاقتباس)`,
    `- "video" (مفتاح url و description — اترك url فارغاً "" ليضيف المدرس رابط يوتيوب لاحقاً مع كتابة وصف واضح لما يشرحه الفيديو)`,
    `- "question" (مفتاح questionRef يطابق id داخل مصفوفة questions)`,
    `- "form" (مفتاح title, description, submitLabel, fields[])`,
    `- "divider"`,
    ``,
    `شروط صارمة جداً:`,
    `1. أعد كائن JSON فقط داخل \`\`\`json ... \`\`\` دون أي مقدمة أو خاتمة نصية.`,
    `2. كل المحتوى باللغة العربية الواضحة والاحترافية، وأمثلة الكود الإنجليزية سليمة داخل \`\`\`.`,
    `3. التزم حرفياً بهيكل القالب التالي:`,
    ``,
    '```json',
    JSON.stringify(courseSchema, null, 2),
    '```',
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

/**
 * استخراج كائن JSON صافٍ من رد الذكاء الاصطناعي (حتى لو كان محاطاً بـ ```json أو نص عربي)
 */
function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function buildQuestionFromRaw(
  raw: any,
  index: number,
  fallbackSubject: string
): { refKey: string; question: ImtQuestion } | null {
  if (!raw || typeof raw !== 'object') return null;

  const refKey = String(raw.id || raw.globalId || `q${index + 1}`);
  const globalId = makeUuid();

  let blocks: ContentBlock[] = [];
  if (Array.isArray(raw.blocks) && raw.blocks.length > 0) {
    blocks = raw.blocks.map(normalizeContentBlock);
  } else if (typeof raw.text === 'string' && raw.text.trim()) {
    blocks = [
      {
        id: makeUuid(),
        type: 'text',
        text: raw.text.trim(),
        direction: 'AUTO',
        isHidden: false,
      },
    ];
  } else {
    return null;
  }

  let options: ContentBlock[][] = [];
  if (Array.isArray(raw.options)) {
    options = raw.options.map((opt: any) => {
      if (Array.isArray(opt)) return opt.map(normalizeContentBlock);
      return [
        {
          id: makeUuid(),
          type: 'text',
          text: String(opt ?? ''),
          direction: 'AUTO',
          isHidden: false,
        },
      ];
    });
  }
  if (options.length < 2) return null;

  const maxIdx = Math.max(0, options.length - 1);
  const rawIdx = Number(raw.correctOptionIndex);
  const correctOptionIndex = Number.isFinite(rawIdx)
    ? Math.min(maxIdx, Math.max(0, Math.round(rawIdx)))
    : 0;

  let explanation: ContentBlock[] | null = null;
  if (Array.isArray(raw.explanation) && raw.explanation.length > 0) {
    explanation = raw.explanation.map(normalizeContentBlock);
  } else if (typeof raw.explanation === 'string' && raw.explanation.trim()) {
    explanation = [
      {
        id: makeUuid(),
        type: 'text',
        text: raw.explanation.trim(),
        direction: 'AUTO',
        isHidden: false,
      },
    ];
  }

  return {
    refKey,
    question: {
      globalId,
      blocks,
      options,
      correctOptionIndex,
      explanation,
      isRtl: raw.isRtl ?? true,
      orderIndex: index,
      points: Math.max(1, Number(raw.points) || 1),
      subject: raw.subject || fallbackSubject,
    },
  };
}

function normalizeExamMode(val: any): ExamMode {
  const s = String(val || 'EXAM').toUpperCase();
  if (s === 'PRACTICE') return 'PRACTICE';
  if (s === 'TIMED_QUIZ') return 'TIMED_QUIZ';
  return 'EXAM';
}

function normalizeReviewUnlockMode(val: any): ReviewUnlockMode {
  const s = String(val || 'IMMEDIATE').toUpperCase();
  if (s === 'AFTER_DATE' || s === 'AFTER_DAYS' || s === 'MANUAL' || s === 'NEVER') {
    return s;
  }
  return 'IMMEDIATE';
}

function normalizeLessonType(val: any): LessonType {
  const s = String(val || 'STANDARD').toUpperCase();
  if (s === 'VIDEO' || s === 'QUIZ' || s === 'PDF') return s;
  return 'STANDARD';
}

function normalizeDripMode(val: any): CourseDripMode {
  const s = String(val || 'all').toLowerCase();
  if (s === 'sequential' || s === 'days_after_enroll') return s;
  return 'all';
}

/**
 * تحليل وفحص كود الـ JSON الناتج من الذكاء الاصطناعي وبناء معاينة جاهزة للحفظ
 */
export function parseAndValidateAiJson(rawText: string): ParsedAiImportResult {
  const warnings: string[] = [];
  const errors: string[] = [];
  const emptyStats: ParsedAiImportStats = {
    sectionsCount: 0,
    lessonsCount: 0,
    pagesCount: 0,
    blocksCount: 0,
    questionsCount: 0,
    examsCount: 0,
    couponsCount: 0,
  };

  if (!rawText || !rawText.trim()) {
    return {
      valid: false,
      mode: 'course',
      exams: [],
      questions: [],
      coupons: [],
      stats: emptyStats,
      warnings,
      errors: ['يرجى لصق كود JSON أو رفع ملف .json أولاً.'],
    };
  }

  let data: any;
  try {
    const cleanJson = extractJsonString(rawText);
    data = JSON.parse(cleanJson);
  } catch (err: any) {
    return {
      valid: false,
      mode: 'course',
      exams: [],
      questions: [],
      coupons: [],
      stats: emptyStats,
      warnings,
      errors: [
        `تعذر قراءة كود JSON (${err?.message || 'صيغة غير صالحة'}). تأكد من نسخ الكود بالكامل من الذكاء الاصطناعي بدون قصّ الأقواس.`,
      ],
    };
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      valid: false,
      mode: 'course',
      exams: [],
      questions: [],
      coupons: [],
      stats: emptyStats,
      warnings,
      errors: ['يجب أن يكون المحتوى كائن JSON رئيسي يبدأ بـ { وينتهي بـ }.'],
    };
  }

  const detectedMode: AiBuilderMode =
    String(data.type || '').toLowerCase() === 'exam' || (!data.course && !data.sections && !data.modules && data.exam)
      ? 'exam'
      : 'course';

  const subjectFallback =
    data.course?.subject || data.exam?.subject || '';
  const gradeFallback = data.course?.grade || data.exam?.grade || '';
  const gradeObj = gradeFallback
    ? siteConfig.grades.find((g) => g.id === gradeFallback)
    : undefined;

  // 1. بناء بنك الأسئلة وخريطة المراجع (q1 -> UUID)
  const rawQuestions: any[] = Array.isArray(data.questions) ? data.questions : [];
  const questions: ImtQuestion[] = [];
  const questionRefMap = new Map<string, string>();

  rawQuestions.forEach((rq, idx) => {
    const built = buildQuestionFromRaw(rq, idx, subjectFallback);
    if (!built) {
      warnings.push(`تم تجاهل السؤال رقم ${idx + 1} لعدم اكتمال النص أو الخيارات.`);
      return;
    }
    questions.push(built.question);
    questionRefMap.set(built.refKey, built.question.globalId);
    if (rq?.globalId) questionRefMap.set(String(rq.globalId), built.question.globalId);
  });

  // وضع الاختبار المستقل
  if (detectedMode === 'exam') {
    const rawExam = data.exam || data;
    const title = String(rawExam?.title || '').trim();
    if (!title) {
      errors.push('عنوان الاختبار (exam.title) مفقود.');
    }
    if (questions.length === 0) {
      errors.push('لم يتم العثور على أسئلة صالحة داخل مصفوفة questions.');
    }
    if (errors.length > 0) {
      return {
        valid: false,
        mode: 'exam',
        exams: [],
        questions,
        coupons: [],
        stats: { ...emptyStats, questionsCount: questions.length },
        warnings,
        errors,
      };
    }

    const now = Date.now();
    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 1), 0);
    const examEntity: StudyAllExamEntity = {
      id: `exam-${now}`,
      globalId: makeUuid(),
      title,
      description: String(rawExam?.description || ''),
      subject: String(rawExam?.subject || subjectFallback),
      grade: String(rawExam?.grade || gradeFallback),
      folderName: rawExam?.folderName ? String(rawExam.folderName) : 'امتحانات الذكاء الاصطناعي',
      authorName: String(rawExam?.authorName || siteConfig.teacher.name),
      durationMinutes: Math.max(1, Number(rawExam?.durationMinutes) || 30),
      totalScore: Math.max(1, Number(rawExam?.totalScore) || totalPoints),
      passingPercentage: Math.min(100, Math.max(1, Number(rawExam?.passingPercentage) || 50)),
      mode: normalizeExamMode(rawExam?.mode),
      isOfficial: normalizeExamMode(rawExam?.mode) === 'EXAM',
      availableFrom: null,
      availableUntil: null,
      maxAttempts: Math.max(0, Number(rawExam?.maxAttempts) || 0),
      reviewUnlockMode: normalizeReviewUnlockMode(rawExam?.reviewUnlockMode),
      reviewUnlockValue: 0,
      showScoreImmediately: rawExam?.showScoreImmediately ?? true,
      randomizeQuestions: Boolean(rawExam?.randomizeQuestions),
      randomizeOptions: Boolean(rawExam?.randomizeOptions),
      showResultImmediately: rawExam?.showResultImmediately ?? true,
      passwordHash: null,
      isPublished: Boolean(rawExam?.isPublished),
      tags: Array.isArray(rawExam?.tags) ? rawExam.tags.map(String) : [],
      questionGlobalIds: questions.map((q) => q.globalId),
      createdAt: now,
      updatedAt: now,
    };

    return {
      valid: true,
      mode: 'exam',
      exams: [examEntity],
      questions,
      coupons: [],
      stats: {
        ...emptyStats,
        questionsCount: questions.length,
        examsCount: 1,
      },
      warnings,
      errors: [],
    };
  }

  // وضع الكورس الكامل
  const rawCourse = data.course || data;
  const courseTitle = String(rawCourse?.title || '').trim();
  if (!courseTitle) {
    errors.push('عنوان الكورس (course.title) مفقود.');
  }

  const rawSections: any[] = Array.isArray(data.sections)
    ? data.sections
    : Array.isArray(data.modules)
    ? data.modules
    : [];

  if (rawSections.length === 0) {
    warnings.push('لا توجد وحدات (sections) في الملف — سيتم إنشاء وحدة مبدئية فارغة.');
  }

  const now = Date.now();
  const courseId = makeUuid();
  const isFree = Boolean(rawCourse?.isFree);
  const price = isFree ? 0 : Math.max(0, Number(rawCourse?.price) || 0);
  const rawOriginalPrice = Number(rawCourse?.originalPrice);
  const originalPrice =
    !isFree && Number.isFinite(rawOriginalPrice) && rawOriginalPrice > price
      ? rawOriginalPrice
      : undefined;

  const rawDiscountPrice = Number(rawCourse?.discountPrice);
  const discountPrice =
    !isFree &&
    Number.isFinite(rawDiscountPrice) &&
    rawDiscountPrice >= 0 &&
    rawDiscountPrice < price
      ? rawDiscountPrice
      : undefined;

  // 2. الامتحانات المرتبطة بالكورس
  const rawExams: any[] = Array.isArray(data.exams) ? data.exams : [];
  const exams: StudyAllExamEntity[] = [];
  rawExams.forEach((re, idx) => {
    const eTitle = String(re?.title || `امتحان ${courseTitle} (${idx + 1})`).trim();
    const refs: string[] = Array.isArray(re?.questionRefs)
      ? re.questionRefs.map(String)
      : Array.isArray(re?.questionGlobalIds)
      ? re.questionGlobalIds.map(String)
      : [];
    const mappedQIds = refs
      .map((r) => questionRefMap.get(r))
      .filter((id): id is string => Boolean(id));
    const finalQIds =
      mappedQIds.length > 0 ? mappedQIds : questions.map((q) => q.globalId);
    const totalPts = finalQIds.reduce((sum, gid) => {
      const qObj = questions.find((q) => q.globalId === gid);
      return sum + (qObj?.points || 1);
    }, 0);

    exams.push({
      id: `exam-${now}-${idx}`,
      globalId: makeUuid(),
      title: eTitle,
      description: String(re?.description || ''),
      subject: String(re?.subject || rawCourse?.subject || subjectFallback),
      grade: String(re?.grade || rawCourse?.grade || gradeFallback),
      folderName: courseTitle,
      authorName: String(re?.authorName || siteConfig.teacher.name),
      durationMinutes: Math.max(1, Number(re?.durationMinutes) || 30),
      totalScore: Math.max(1, Number(re?.totalScore) || Math.max(1, totalPts)),
      passingPercentage: Math.min(100, Math.max(1, Number(re?.passingPercentage) || 50)),
      mode: normalizeExamMode(re?.mode),
      isOfficial: normalizeExamMode(re?.mode) === 'EXAM',
      availableFrom: null,
      availableUntil: null,
      maxAttempts: Math.max(0, Number(re?.maxAttempts) || 2),
      reviewUnlockMode: normalizeReviewUnlockMode(re?.reviewUnlockMode),
      reviewUnlockValue: 0,
      showScoreImmediately: re?.showScoreImmediately ?? true,
      randomizeQuestions: Boolean(re?.randomizeQuestions),
      randomizeOptions: Boolean(re?.randomizeOptions),
      showResultImmediately: re?.showResultImmediately ?? true,
      passwordHash: null,
      isPublished: Boolean(re?.isPublished),
      tags: Array.isArray(re?.tags) ? re.tags.map(String) : [courseTitle],
      questionGlobalIds: finalQIds,
      createdAt: now + idx,
      updatedAt: now + idx,
    });
  });

  // 3. الكوبونات
  const rawCoupons: any[] = Array.isArray(data.coupons) ? data.coupons : [];
  const coupons: CourseCoupon[] = [];
  rawCoupons.forEach((rc, idx) => {
    const code = String(rc?.code || '').trim().toUpperCase();
    const val = Number(rc?.value);
    if (!code || !Number.isFinite(val) || val <= 0) return;
    coupons.push({
      id: `coupon-${now}-${idx}`,
      code,
      courseId,
      type: rc?.type === 'fixed' ? 'fixed' : 'percent',
      value: rc?.type === 'fixed' ? Math.round(val) : Math.min(100, Math.round(val)),
      maxUses: Math.max(0, Number(rc?.maxUses) || 0),
      usedCount: 0,
      expiresAt: rc?.expiresAt ? String(rc.expiresAt) : undefined,
      isActive: rc?.isActive ?? true,
      note: rc?.note ? String(rc.note) : undefined,
      createdAt: new Date().toISOString(),
    });
  });

  // 4. بناء الشجرة الهرمية: Sections -> Lessons -> Pages -> Blocks
  let lessonsCount = 0;
  let pagesCount = 0;
  let blocksCount = 0;

  const sections: SectionWithLessons[] = rawSections.map((rs, sIdx) => {
    const sectionId = makeUuid();
    const section: CourseSectionEntity = {
      id: sectionId,
      courseId,
      title: String(rs?.title || rs?.name || `الوحدة ${sIdx + 1}`),
      description: rs?.description ? String(rs.description) : undefined,
      orderIndex: sIdx,
    };

    const rawLessons: any[] = Array.isArray(rs?.lessons) ? rs.lessons : [];
    const lessons = rawLessons.map((rl, lIdx) => {
      lessonsCount += 1;
      const lessonId = makeUuid();
      const rawPages: any[] = Array.isArray(rl?.pages) ? rl.pages : [];

      const effectivePages =
        rawPages.length > 0
          ? rawPages
          : [
              {
                title: rl?.title || 'صفحة الدرس',
                blocks: Array.isArray(rl?.blocks)
                  ? rl.blocks
                  : rl?.content
                  ? [{ type: 'text', text: String(rl.content), direction: 'RTL' }]
                  : [],
              },
            ];

      const pages: CourseLessonPageEntity[] = effectivePages.map((rp, pIdx) => {
        pagesCount += 1;
        const rawBlocks: any[] = Array.isArray(rp?.blocks) ? rp.blocks : [];
        const blocks: ContentBlock[] = rawBlocks.map((rb) => {
          blocksCount += 1;
          const bType = String(rb?.type || 'text').toLowerCase();
          if (bType === 'question') {
            const ref = String(rb?.questionRef || rb?.questionGlobalId || rb?.questionId || '');
            const mapped = questionRefMap.get(ref) || ref;
            return normalizeContentBlock({
              ...rb,
              type: 'question',
              questionGlobalId: mapped,
            });
          }
          if (bType === 'quiz' && Array.isArray(rb?.questionRefs)) {
            const mappedIds = rb.questionRefs
              .map((r: any) => questionRefMap.get(String(r)))
              .filter((x: string | undefined): x is string => Boolean(x));
            return normalizeContentBlock({
              ...rb,
              type: 'quiz',
              questionGlobalIds: mappedIds,
            });
          }
          if (bType === 'exam') {
            const examRefIdx = Number(rb?.examIndex);
            const linkedExam =
              Number.isInteger(examRefIdx) && exams[examRefIdx]
                ? exams[examRefIdx]
                : exams[0];
            return normalizeContentBlock({
              ...rb,
              type: 'exam',
              examGlobalId: rb?.examGlobalId || linkedExam?.globalId || '',
              title: rb?.title || linkedExam?.title || 'امتحان مرتبط',
            });
          }
          return normalizeContentBlock(rb);
        });

        return {
          id: makeUuid(),
          lessonId,
          title: String(rp?.title || `صفحة ${pIdx + 1}`),
          orderIndex: pIdx,
          contentJson: serializeContentBlocks(blocks),
        };
      });

      const lesson: CourseLessonEntity = {
        id: lessonId,
        sectionId,
        courseId,
        title: String(rl?.title || rl?.name || `الدرس ${lIdx + 1}`),
        lessonType: normalizeLessonType(rl?.lessonType),
        durationMinutes: Math.max(1, Number(rl?.durationMinutes) || 15),
        isFreePreview: Boolean(rl?.isFreePreview),
        isLocked: Boolean(rl?.isLocked),
        contentJson: pages[0]?.contentJson || '[]',
        orderIndex: lIdx,
      };

      return { lesson, pages };
    });

    return { section, lessons };
  });

  if (sections.length === 0) {
    const secId = makeUuid();
    const lesId = makeUuid();
    const pgId = makeUuid();
    sections.push({
      section: { id: secId, courseId, title: 'الوحدة الأولى', orderIndex: 0 },
      lessons: [
        {
          lesson: {
            id: lesId,
            sectionId: secId,
            courseId,
            title: 'مقدمة الكورس',
            lessonType: 'STANDARD',
            durationMinutes: 15,
            isFreePreview: true,
            contentJson: '[]',
            orderIndex: 0,
          },
          pages: [
            {
              id: pgId,
              lessonId: lesId,
              title: 'الصفحة الأولى',
              orderIndex: 0,
              contentJson: serializeContentBlocks([
                {
                  id: makeUuid(),
                  type: 'text',
                  text: `## مرحباً بك في ${courseTitle}`,
                  direction: 'RTL',
                  isHidden: false,
                },
              ]),
            },
          ],
        },
      ],
    });
    lessonsCount = 1;
    pagesCount = 1;
    blocksCount = 1;
  }

  if (errors.length > 0) {
    return {
      valid: false,
      mode: 'course',
      exams,
      questions,
      coupons,
      stats: {
        sectionsCount: sections.length,
        lessonsCount,
        pagesCount,
        blocksCount,
        questionsCount: questions.length,
        examsCount: exams.length,
        couponsCount: coupons.length,
      },
      warnings,
      errors,
    };
  }

  const courseBundle: CourseWithSectionsAndLessons = {
    course: {
      id: courseId,
      globalId: courseId,
      title: courseTitle,
      subtitle: String(rawCourse?.shortDescription || rawCourse?.subtitle || rawCourse?.description || ''),
      shortDescription: String(rawCourse?.shortDescription || rawCourse?.subtitle || ''),
      description: String(rawCourse?.description || ''),
      subject: String(rawCourse?.subject || subjectFallback),
      grade: String(rawCourse?.grade || gradeFallback || ''),
      gradeLabel: String(
        rawCourse?.gradeLabel || gradeObj?.shortTitle || rawCourse?.grade || ''
      ),
      level:
        rawCourse?.level === 'متوسط' || rawCourse?.level === 'متقدم' ? rawCourse.level : 'مبتدئ',
      colorHex: typeof rawCourse?.colorHex === 'string' ? rawCourse.colorHex : '#2563EB',
      coverUrl:
        typeof rawCourse?.coverUrl === 'string' && rawCourse.coverUrl.trim()
          ? rawCourse.coverUrl.trim()
          : 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=900&q=80',
      coverImageUrl:
        typeof rawCourse?.coverUrl === 'string' && rawCourse.coverUrl.trim()
          ? rawCourse.coverUrl.trim()
          : 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=900&q=80',
      videoPreviewUrl: rawCourse?.videoPreviewUrl ? String(rawCourse.videoPreviewUrl) : undefined,
      authorName: String(rawCourse?.authorName || siteConfig.teacher.name),
      ownerId: 'teacher-main',
      visibility: rawCourse?.visibility === 'PUBLIC' ? 'PUBLIC' : 'DRAFT',
      isPublished: rawCourse?.visibility === 'PUBLIC',
      isFree,
      price,
      originalPrice,
      discountPrice,
      discountEndsAt: rawCourse?.discountEndsAt ? String(rawCourse.discountEndsAt) : undefined,
      discountLabel: rawCourse?.discountLabel ? String(rawCourse.discountLabel) : undefined,
      whatYouWillLearn: Array.isArray(rawCourse?.whatYouWillLearn)
        ? rawCourse.whatYouWillLearn.map(String).filter(Boolean)
        : [],
      requirements: Array.isArray(rawCourse?.requirements)
        ? rawCourse.requirements.map(String).filter(Boolean)
        : [],
      certificateEnabled: Boolean(rawCourse?.certificateEnabled),
      accessDurationDays: Math.max(0, Number(rawCourse?.accessDurationDays) || 0),
      dripMode: normalizeDripMode(rawCourse?.dripMode),
      allowGifting: rawCourse?.allowGifting ?? true,
      featuredBadge: rawCourse?.featuredBadge ? String(rawCourse.featuredBadge) : undefined,
      folderName: rawCourse?.folderName ? String(rawCourse.folderName) : undefined,
      enrolledCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    sections,
  };

  return {
    valid: true,
    mode: 'course',
    courseBundle,
    exams,
    questions,
    coupons,
    stats: {
      sectionsCount: sections.length,
      lessonsCount,
      pagesCount,
      blocksCount,
      questionsCount: questions.length,
      examsCount: exams.length,
      couponsCount: coupons.length,
    },
    warnings,
    errors: [],
  };
}

/**
 * حفظ نتيجة الاستيراد كاملة داخل قاعدة البيانات المحلية Study All
 */
export function commitAiImportResult(parsed: ParsedAiImportResult): CommittedAiImportSummary {
  if (!parsed.valid) {
    throw new Error(parsed.errors[0] || 'البيانات غير صالحة للاستيراد.');
  }

  if (parsed.questions.length > 0) {
    studyAllStorage.saveQuestionsBulk(parsed.questions);
  }

  for (const exam of parsed.exams) {
    studyAllStorage.saveExam(exam);
  }

  for (const coupon of parsed.coupons) {
    studyAllStorage.saveCoupon(coupon);
  }

  if (parsed.courseBundle) {
    studyAllStorage.saveCourseBundle(parsed.courseBundle);
  }

  return {
    courseId: parsed.courseBundle?.course.id,
    courseTitle: parsed.courseBundle?.course.title,
    examGlobalId: parsed.exams[0]?.globalId,
    examTitle: parsed.exams[0]?.title,
    stats: parsed.stats,
  };
}

/**
 * توليد قالب JSON تجريبي واضح يمكن للمدرس تحميله أو فحصه
 */
export function buildSampleTemplateJson(mode: AiBuilderMode): string {
  if (mode === 'exam') {
    return JSON.stringify(
      {
        type: 'exam',
        exam: {
          title: 'اختبار سريع — قواعد اللغة الإنجليزية',
          description: 'اختبار تقييمي على الأزمنة والمفردات.',
          subject: siteConfig.teacher.subject || 'اللغة الإنجليزية',
          grade: 'sec1',
          mode: 'EXAM',
          durationMinutes: 15,
          totalScore: 4,
          passingPercentage: 50,
          maxAttempts: 2,
          randomizeQuestions: true,
          randomizeOptions: true,
          showScoreImmediately: true,
          showResultImmediately: true,
          reviewUnlockMode: 'IMMEDIATE',
          isPublished: false,
        },
        questions: [
          {
            id: 'q1',
            text: 'Choose the correct answer: She ___ English every day.',
            options: ['study', 'studies', 'studying', 'studied'],
            correctOptionIndex: 1,
            points: 2,
            explanation: 'مع الفاعل المفرد الغائب She في المضارع البسيط نضيف ies بعد حذف y المسبوقة بساكن.',
          },
          {
            id: 'q2',
            text: 'What is the synonym of "achieve"?',
            options: ['fail', 'accomplish', 'ignore', 'forget'],
            correctOptionIndex: 1,
            points: 2,
            explanation: 'achieve تعني يُحقق وترادف accomplish.',
          },
        ],
      },
      null,
      2
    );
  }

  return JSON.stringify(
    {
      type: 'course',
      course: {
        title: 'اللغة الإنجليزية — الصف الأول الثانوي',
        shortDescription: 'شرح مبسط للمفردات والقواعد والرواية مع تدريبات تفاعلية.',
        description: 'كورس متكامل يشمل مفردات الوحدات، القواعد اللغوية، القراءة، واختبارات تفاعلية.',
        subject: siteConfig.teacher.subject || 'اللغة الإنجليزية',
        grade: 'sec1',
        gradeLabel: '1 ثانوي',
        level: 'متوسط',
        colorHex: '#0E7C5A',
        isFree: false,
        price: 250,
        originalPrice: 350,
        discountPrice: 200,
        discountEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        discountLabel: 'خصم الإطلاق',
        certificateEnabled: true,
        accessDurationDays: 0,
        dripMode: 'all',
        allowGifting: true,
        whatYouWillLearn: [
          'إتقان مفردات الوحدات بالنطق الصحيح',
          'فهم القواعد اللغوية وحل أسئلة النظام الجديد',
        ],
        requirements: ['هاتف أو حاسوب', 'لا يشترط خبرة سابقة'],
        visibility: 'DRAFT',
      },
      coupons: [
        {
          code: 'ENGLISH20',
          type: 'percent',
          value: 20,
          maxUses: 30,
          isActive: true,
          note: 'خصم البداية لأول 30 طالب',
        },
      ],
      sections: [
        {
          title: 'Unit 1: Egypt\'s Heritage',
          description: 'المفردات الأساسية وزمن الماضي البسيط والمستمر.',
          lessons: [
            {
              title: 'Lesson 1: Vocabulary & Past Simple',
              lessonType: 'STANDARD',
              durationMinutes: 20,
              isFreePreview: true,
              pages: [
                {
                  title: 'شرح القاعدة والمفردات',
                  blocks: [
                    {
                      type: 'text',
                      text: '## Past Simple Tense\nنستخدم الماضي البسيط للتعبير عن حدث انتهى في الماضي، مثل: `We visited Luxor last year.`',
                      direction: 'RTL',
                    },
                    {
                      type: 'note',
                      text: 'انتبه للكلمات الدالة مثل yesterday و last و ago.',
                    },
                    {
                      type: 'question',
                      questionRef: 'q1',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
      questions: [
        {
          id: 'q1',
          text: 'They ___ the pyramids last Friday.',
          options: ['visit', 'visited', 'visiting', 'will visit'],
          correctOptionIndex: 1,
          points: 2,
          explanation: 'وجود last Friday يدل على الماضي البسيط لذلك نختار visited.',
        },
      ],
      exams: [
        {
          title: 'امتحان الوحدة الأولى',
          description: 'اختبار سريع للتأكد من فهم الأساسيات.',
          mode: 'EXAM',
          durationMinutes: 15,
          passingPercentage: 50,
          maxAttempts: 2,
          questionRefs: ['q1'],
        },
      ],
    },
    null,
    2
  );
}
