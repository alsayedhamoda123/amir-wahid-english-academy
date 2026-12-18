/**
 * @file studyAllStorage.ts
 * طبقة تخزين بيانات Study All (الكورسات الهرمية، بنك الأسئلة العالمي، الاختبارات المنفصلة، التقدم، المحاولات، ردود النماذج)
 * بدون أي بيانات وهمية مسبقة — تبدأ نظيفة 100%.
 * متزامنة تلقائياً مع storage.ts حتى تظهر الكورسات والامتحانات المنشورة للطلاب فوراً.
 */

import {
  CourseWithSectionsAndLessons,
  ExamAttemptRecord,
  FormSubmissionRecord,
  ImtQuestion,
  StudyAllCourseProgress,
  StudyAllExamEntity,
  parseContentBlocks,
} from '../types/studyall';
import { Course, CourseCoupon, Lesson, Module, Quiz } from '../types';
import { storage } from './storage';

const KEYS = {
  COURSES: 'studyall_courses_v1',
  QUESTIONS: 'studyall_questions_v1',
  EXAMS: 'studyall_exams_v1',
  ATTEMPTS: 'studyall_exam_attempts_v1',
  PROGRESS: 'studyall_course_progress_v1',
  FORM_SUBMISSIONS: 'studyall_form_submissions_v1',
  COUPONS: 'hamouda_coupons_v1',
};

export interface EffectiveCoursePrice {
  currentPrice: number;
  originalPrice?: number;
  isDiscountActive: boolean;
  discountPercent: number;
  discountEndsAt?: string;
  discountLabel?: string;
}

/**
 * حساب السعر الفعلي للكورس مع مراعاة الخصم المؤقت وتاريخ انتهائه
 */
export function getEffectiveCoursePrice(course: {
  isFree?: boolean;
  price: number;
  originalPrice?: number;
  discountPrice?: number;
  discountEndsAt?: string;
  discountLabel?: string;
}): EffectiveCoursePrice {
  if (course.isFree) {
    return {
      currentPrice: 0,
      isDiscountActive: false,
      discountPercent: 0,
    };
  }

  const basePrice = Math.max(0, Number(course.price) || 0);
  const hasTimedDiscount =
    typeof course.discountPrice === 'number' &&
    course.discountPrice >= 0 &&
    course.discountPrice < basePrice;

  let notExpired = true;
  if (course.discountEndsAt) {
    const endTime = new Date(course.discountEndsAt).getTime();
    if (!Number.isNaN(endTime)) {
      notExpired = endTime > Date.now();
    }
  }

  if (hasTimedDiscount && notExpired) {
    const pct = basePrice > 0 ? Math.round(((basePrice - course.discountPrice!) / basePrice) * 100) : 0;
    return {
      currentPrice: course.discountPrice!,
      originalPrice: basePrice,
      isDiscountActive: true,
      discountPercent: pct,
      discountEndsAt: course.discountEndsAt,
      discountLabel: course.discountLabel || 'عرض لفترة محدودة',
    };
  }

  const hasStaticOriginal =
    typeof course.originalPrice === 'number' && course.originalPrice > basePrice;
  const staticPct = hasStaticOriginal
    ? Math.round(((course.originalPrice! - basePrice) / course.originalPrice!) * 100)
    : 0;

  return {
    currentPrice: basePrice,
    originalPrice: hasStaticOriginal ? course.originalPrice : undefined,
    isDiscountActive: false,
    discountPercent: staticPct,
  };
}

export interface CouponValidationResult {
  valid: boolean;
  coupon?: CourseCoupon;
  discountAmount: number;
  finalPrice: number;
  error?: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

/**
 * تحويل كورس Study All إلى نموذج Course المستخدم في واجهة المتجر العام وكروت الكورسات
 */
export function mapStudyAllCourseToPublicCourse(bundle: CourseWithSectionsAndLessons): Course {
  const { course, sections } = bundle;
  let totalMinutes = 0;

  const modules: Module[] = [...sections]
    .sort((a, b) => a.section.orderIndex - b.section.orderIndex)
    .map((swl) => {
      const lessons: Lesson[] = [...swl.lessons]
        .sort((a, b) => a.lesson.orderIndex - b.lesson.orderIndex)
        .map((lwp) => {
          totalMinutes += lwp.lesson.durationMinutes || 0;
          const allBlocks = lwp.pages.flatMap((p) => parseContentBlocks(p.contentJson));
          const firstVideo = allBlocks.find((b) => b.type === 'video' && !b.isHidden);
          const firstText = allBlocks.find((b) => b.type === 'text' && !b.isHidden);
          const pdfBlocks = allBlocks.filter((b) => b.type === 'pdf' && !b.isHidden);

          return {
            id: lwp.lesson.id,
            moduleId: swl.section.id,
            courseId: course.id,
            title: lwp.lesson.title,
            order: lwp.lesson.orderIndex + 1,
            durationMinutes: lwp.lesson.durationMinutes || 10,
            videoUrl: firstVideo && firstVideo.type === 'video' ? firstVideo.url : '',
            videoProvider:
              firstVideo && firstVideo.type === 'video' && firstVideo.url.includes('youtu')
                ? 'youtube'
                : 'direct',
            notesText: firstText && firstText.type === 'text' ? firstText.text : '',
            attachments: pdfBlocks.map((p, i) => ({
              id: p.id || `att-${i}`,
              name: (p.type === 'pdf' && p.title) || `ملف PDF ${i + 1}`,
              url: p.type === 'pdf' ? p.url : '',
              size: 'PDF',
              type: 'pdf' as const,
            })),
            isFreePreview: lwp.lesson.isFreePreview,
          };
        });

      return {
        id: swl.section.id,
        courseId: course.id,
        title: swl.section.title,
        order: swl.section.orderIndex + 1,
        description: swl.section.description,
        lessons,
      };
    });

  const isPub = course.visibility === 'PUBLIC' || Boolean(course.isPublished);
  const cover = course.coverImageUrl || course.coverUrl || '';

  return {
    id: course.id,
    title: course.title,
    subtitle: course.shortDescription || course.subtitle || course.description || '',
    grade: course.grade || '',
    gradeLabel: course.gradeLabel || '',
    level: course.level || 'مبتدئ',
    price: course.isFree ? 0 : course.price || 0,
    originalPrice: course.isFree ? undefined : course.originalPrice,
    discountPrice: course.isFree ? undefined : course.discountPrice,
    discountEndsAt: course.isFree ? undefined : course.discountEndsAt,
    discountLabel: course.isFree ? undefined : course.discountLabel,
    isFree: course.isFree,
    thumbnail:
      cover && !cover.startsWith('studyall://media/')
        ? cover
        : 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=900&q=80',
    videoPreviewUrl: course.videoPreviewUrl || undefined,
    description: course.description || '',
    requirements: Array.isArray(course.requirements) ? course.requirements : [],
    whatYouWillLearn: Array.isArray(course.whatYouWillLearn) ? course.whatYouWillLearn : [],
    certificateEnabled: course.certificateEnabled ?? false,
    accessDurationDays: course.accessDurationDays ?? 0,
    dripMode: course.dripMode || 'all',
    allowGifting: course.allowGifting ?? true,
    featuredBadge: course.featuredBadge || undefined,
    published: isPub,
    modules,
    totalDurationHours: Math.max(1, Math.round((totalMinutes / 60) * 10) / 10),
    enrolledCount: course.enrolledCount || 0,
    rating: 5.0,
    createdAt: new Date(course.createdAt || Date.now()).toISOString().split('T')[0],
  };
}

export const studyAllStorage = {
  // --- الكورسات الهرمية ---
  getCourseBundles(): CourseWithSectionsAndLessons[] {
    return readJson<CourseWithSectionsAndLessons[]>(KEYS.COURSES, []);
  },

  getCourseBundleById(courseId: string): CourseWithSectionsAndLessons | undefined {
    return this.getCourseBundles().find(
      (c) => c.course.id === courseId || c.course.globalId === courseId
    );
  },

  saveCourseBundle(bundle: CourseWithSectionsAndLessons): void {
    const list = this.getCourseBundles();
    const globalId = bundle.course.globalId || bundle.course.id;
    const isPub = bundle.course.visibility === 'PUBLIC';
    const updatedBundle: CourseWithSectionsAndLessons = {
      ...bundle,
      course: {
        ...bundle.course,
        globalId,
        coverImageUrl: bundle.course.coverImageUrl || bundle.course.coverUrl,
        shortDescription: bundle.course.shortDescription ?? bundle.course.subtitle,
        isPublished: isPub,
        updatedAt: Date.now(),
      },
    };
    const idx = list.findIndex(
      (c) => c.course.id === bundle.course.id || (c.course.globalId && c.course.globalId === globalId)
    );
    if (idx >= 0) {
      list[idx] = updatedBundle;
    } else {
      list.unshift(updatedBundle);
    }
    writeJson(KEYS.COURSES, list);

    storage.saveCourse(mapStudyAllCourseToPublicCourse(updatedBundle));
  },

  deleteCourseBundle(courseId: string): void {
    const list = this.getCourseBundles().filter(
      (c) => c.course.id !== courseId && c.course.globalId !== courseId
    );
    writeJson(KEYS.COURSES, list);
    storage.deleteCourse(courseId);
  },

  // --- بنك الأسئلة العالمي (QuestionEntity / ImtQuestion) ---
  getQuestions(): ImtQuestion[] {
    return readJson<ImtQuestion[]>(KEYS.QUESTIONS, []);
  },

  getQuestionByGlobalId(globalId: string): ImtQuestion | undefined {
    return this.getQuestions().find((q) => q.globalId === globalId);
  },

  saveQuestion(question: ImtQuestion): void {
    const list = this.getQuestions();
    const idx = list.findIndex((q) => q.globalId === question.globalId);
    if (idx >= 0) {
      list[idx] = question;
    } else {
      list.unshift(question);
    }
    writeJson(KEYS.QUESTIONS, list);
  },

  saveQuestionsBulk(questions: ImtQuestion[]): void {
    if (questions.length === 0) return;
    const list = this.getQuestions();
    const map = new Map(list.map((q) => [q.globalId, q]));
    for (const q of questions) {
      map.set(q.globalId, q);
    }
    writeJson(KEYS.QUESTIONS, Array.from(map.values()));
  },

  deleteQuestion(globalId: string): void {
    const list = this.getQuestions().filter((q) => q.globalId !== globalId);
    writeJson(KEYS.QUESTIONS, list);
  },

  // --- الاختبارات المنفصلة (Standalone Exams) ---
  getExams(): StudyAllExamEntity[] {
    return readJson<StudyAllExamEntity[]>(KEYS.EXAMS, []);
  },

  getExamById(idOrGlobalId: string): StudyAllExamEntity | undefined {
    return this.getExams().find((e) => e.id === idOrGlobalId || e.globalId === idOrGlobalId);
  },

  saveExam(exam: StudyAllExamEntity): void {
    const list = this.getExams();
    const existingIdx = list.findIndex(
      (e) => e.globalId === exam.globalId || e.id === exam.id
    );
    const updated: StudyAllExamEntity = {
      ...exam,
      id: existingIdx >= 0 ? list[existingIdx].id : exam.id,
      updatedAt: Date.now(),
    };
    if (existingIdx >= 0) {
      list[existingIdx] = updated;
    } else {
      list.unshift(updated);
    }
    writeJson(KEYS.EXAMS, list);

    if (updated.isPublished) {
      const qs = updated.questionGlobalIds
        .map((id) => this.getQuestionByGlobalId(id))
        .filter((x): x is ImtQuestion => Boolean(x));

      const legacyQuiz: Quiz = {
        id: updated.globalId,
        title: updated.title,
        grade: updated.grade,
        durationMinutes: updated.durationMinutes,
        passingPercentage: updated.passingPercentage,
        maxAttempts: updated.maxAttempts,
        questions: qs.map((q) => {
          const textBlock = q.blocks.find((b) => b.type === 'text');
          return {
            id: q.globalId,
            text: textBlock && textBlock.type === 'text' ? textBlock.text : 'سؤال تفاعلي',
            type: 'mcq' as const,
            options: q.options.map((ob) => {
              const t = ob.find((b) => b.type === 'text');
              return t && t.type === 'text' ? t.text : 'خيار';
            }),
            correctOptionIndex: q.correctOptionIndex,
            points: q.points || 1,
            explanation: (() => {
              const ex = q.explanation?.find((b) => b.type === 'text');
              return ex && ex.type === 'text' ? ex.text : '';
            })(),
          };
        }),
        createdAt: new Date(updated.createdAt || Date.now()).toISOString().split('T')[0],
      };
      storage.saveQuiz(legacyQuiz);
    } else {
      storage.deleteQuiz(updated.globalId);
    }
  },

  deleteExam(globalId: string): void {
    const list = this.getExams().filter((e) => e.globalId !== globalId && e.id !== globalId);
    writeJson(KEYS.EXAMS, list);
    storage.deleteQuiz(globalId);
  },

  // --- محاولات الاختبارات المنفصلة ---
  getAttempts(): ExamAttemptRecord[] {
    return readJson<ExamAttemptRecord[]>(KEYS.ATTEMPTS, []);
  },

  getAttemptsForExam(examGlobalId: string, studentId?: string): ExamAttemptRecord[] {
    return this.getAttempts().filter(
      (a) => a.examGlobalId === examGlobalId && (!studentId || a.studentId === studentId)
    );
  },

  saveAttempt(attempt: ExamAttemptRecord): void {
    const list = this.getAttempts();
    list.unshift(attempt);
    writeJson(KEYS.ATTEMPTS, list);
  },

  // --- ردود النماذج التفاعلية (FormBlock) ---
  getFormSubmissions(): FormSubmissionRecord[] {
    return readJson<FormSubmissionRecord[]>(KEYS.FORM_SUBMISSIONS, []);
  },

  saveFormSubmission(record: FormSubmissionRecord): void {
    const list = this.getFormSubmissions();
    list.unshift(record);
    writeJson(KEYS.FORM_SUBMISSIONS, list);
  },

  // --- تقدم الطالب داخل صفحات الكورس ---
  getProgress(studentId: string, courseId: string): StudyAllCourseProgress | null {
    const all = readJson<StudyAllCourseProgress[]>(KEYS.PROGRESS, []);
    return all.find((p) => p.studentId === studentId && p.courseId === courseId) || null;
  },

  markPageCompleted(
    studentId: string,
    courseId: string,
    lessonId: string,
    pageId: string
  ): StudyAllCourseProgress {
    const all = readJson<StudyAllCourseProgress[]>(KEYS.PROGRESS, []);
    let entry = all.find((p) => p.studentId === studentId && p.courseId === courseId);
    if (!entry) {
      entry = {
        studentId,
        courseId,
        completedPageIds: [],
        completedLessonIds: [],
        updatedAt: Date.now(),
      };
      all.push(entry);
    }
    if (!entry.completedPageIds.includes(pageId)) {
      entry.completedPageIds.push(pageId);
    }
    entry.lastLessonId = lessonId;
    entry.lastPageId = pageId;
    entry.updatedAt = Date.now();
    writeJson(KEYS.PROGRESS, all);
    return entry;
  },

  // --- كوبونات الخصم (Promo Coupons) ---
  getCoupons(): CourseCoupon[] {
    return readJson<CourseCoupon[]>(KEYS.COUPONS, []);
  },

  getCouponsForCourse(courseId: string): CourseCoupon[] {
    return this.getCoupons().filter((c) => c.courseId === courseId || c.courseId === 'all');
  },

  saveCoupon(coupon: CourseCoupon): void {
    const normalized: CourseCoupon = {
      ...coupon,
      code: coupon.code.trim().toUpperCase(),
      value: Math.max(0, Number(coupon.value) || 0),
      maxUses: Math.max(0, Number(coupon.maxUses) || 0),
      usedCount: Math.max(0, Number(coupon.usedCount) || 0),
    };
    const list = this.getCoupons();
    const idx = list.findIndex(
      (c) => c.id === normalized.id || c.code.toUpperCase() === normalized.code
    );
    if (idx >= 0) {
      list[idx] = normalized;
    } else {
      list.unshift(normalized);
    }
    writeJson(KEYS.COUPONS, list);
  },

  deleteCoupon(couponId: string): void {
    const list = this.getCoupons().filter((c) => c.id !== couponId);
    writeJson(KEYS.COUPONS, list);
  },

  validateCoupon(rawCode: string, courseId: string, basePrice: number): CouponValidationResult {
    const cleanCode = rawCode.trim().toUpperCase();
    const safePrice = Math.max(0, Number(basePrice) || 0);
    if (!cleanCode) {
      return { valid: false, discountAmount: 0, finalPrice: safePrice, error: 'أدخل كود الكوبون أولاً' };
    }

    const coupon = this.getCoupons().find((c) => c.code.toUpperCase() === cleanCode);
    if (!coupon) {
      return { valid: false, discountAmount: 0, finalPrice: safePrice, error: 'كود الكوبون غير صحيح' };
    }
    if (!coupon.isActive) {
      return { valid: false, discountAmount: 0, finalPrice: safePrice, error: 'هذا الكوبون موقوف حالياً' };
    }
    if (coupon.courseId !== 'all' && coupon.courseId !== courseId) {
      return {
        valid: false,
        discountAmount: 0,
        finalPrice: safePrice,
        error: 'هذا الكوبون غير مخصص لهذا الكورس',
      };
    }
    if (coupon.expiresAt) {
      const exp = new Date(coupon.expiresAt).getTime();
      if (!Number.isNaN(exp) && exp < Date.now()) {
        return { valid: false, discountAmount: 0, finalPrice: safePrice, error: 'انتهت صلاحية هذا الكوبون' };
      }
    }
    if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      return {
        valid: false,
        discountAmount: 0,
        finalPrice: safePrice,
        error: 'تم استنفاد الحد الأقصى لاستخدام هذا الكوبون',
      };
    }

    const rawDiscount =
      coupon.type === 'percent'
        ? Math.round((safePrice * Math.min(100, coupon.value)) / 100)
        : Math.round(coupon.value);
    const discountAmount = Math.min(safePrice, Math.max(0, rawDiscount));
    const finalPrice = Math.max(0, safePrice - discountAmount);

    return {
      valid: true,
      coupon,
      discountAmount,
      finalPrice,
    };
  },

  incrementCouponUsage(rawCode: string): void {
    const cleanCode = rawCode.trim().toUpperCase();
    const list = this.getCoupons();
    const target = list.find((c) => c.code.toUpperCase() === cleanCode);
    if (!target) return;
    target.usedCount = (target.usedCount || 0) + 1;
    writeJson(KEYS.COUPONS, list);
  },
};
