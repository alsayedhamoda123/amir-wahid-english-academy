/**
 * @file studyall.ts
 * نماذج البيانات المتوافقة 100% مع Study All Android والويب:
 * - ContentBlock.kt + 10 Core ContentBlockTypes (TEXT, IMAGE, VIDEO, AUDIO, PDF, QUESTION, EXAM, FORM, HTML, FILE)
 * - CourseEngine.ts (CourseExportPayload)
 * - ImtFileEngine.ts (ExamExportDTO المسطح + صيغة الويب المتداخلة)
 */

export type ContentDirection = 'AUTO' | 'RTL' | 'LTR';

export type ContentBlock =
  | TextBlock
  | ImageBlock
  | VideoBlock
  | AudioBlock
  | PdfBlock
  | QuestionBlock
  | QuizBlock
  | ExamBlock
  | FormBlock
  | FileBlock
  | SlideBreakBlock
  | DividerBlock
  | NoteBlock
  | WarningBlock
  | QuranBlock
  | QuoteBlock
  | HtmlPageBlock;

export type ContentBlockType = ContentBlock['type'];

export interface TextBlock {
  id: string;
  type: 'text';
  text: string;
  direction: ContentDirection;
  isHidden: boolean;
}

export interface ImageBlock {
  id: string;
  type: 'image';
  url: string; // Supports https://, data:, or studyall://media/<fileName>
  caption?: string | null;
  fileName?: string | null;
  isHidden: boolean;
}

export interface VideoBlock {
  id: string;
  type: 'video';
  url: string; // YouTube / Vimeo / direct MP4 / studyall://media/<fileName>
  description?: string | null;
  isHidden: boolean;
}

export interface AudioBlock {
  id: string;
  type: 'audio';
  url: string;
  description?: string | null;
  fileName?: string | null;
  isHidden: boolean;
}

export interface PdfBlock {
  id: string;
  type: 'pdf';
  url: string;
  title?: string | null;
  fileName?: string | null;
  isHidden: boolean;
}

export interface QuestionBlock {
  id: string;
  type: 'question';
  questionGlobalId: string;
  isHidden: boolean;
}

export interface QuizBlock {
  id: string;
  type: 'quiz';
  title: string;
  passingScore: number;
  questionGlobalIds: string[];
  randomizeQuestions: boolean;
  showResultImmediately: boolean;
  isHidden: boolean;
}

export interface ExamBlock {
  id: string;
  type: 'exam';
  examGlobalId: string;
  title?: string;
  description?: string;
  isHidden: boolean;
}

export type FormFieldType = 'text' | 'textarea' | 'select' | 'radio' | 'checkbox';

export interface FormField {
  id: string;
  label: string;
  fieldType: FormFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export interface FormBlock {
  id: string;
  type: 'form';
  title: string;
  description?: string;
  submitLabel?: string;
  fields: FormField[];
  isHidden: boolean;
}

export interface FileBlock {
  id: string;
  type: 'file';
  url: string; // Supports https://, data:, or studyall://media/<fileName>
  fileName: string;
  fileSize?: number;
  mimeType?: string;
  description?: string;
  isHidden: boolean;
}

export interface SlideBreakBlock {
  id: string;
  type: 'slide_break';
  isHidden: boolean;
}

export interface DividerBlock {
  id: string;
  type: 'divider';
  isHidden: boolean;
}

export interface NoteBlock {
  id: string;
  type: 'note';
  text: string;
  isHidden: boolean;
}

export interface WarningBlock {
  id: string;
  type: 'warning';
  text: string;
  isHidden: boolean;
}

export interface QuranBlock {
  id: string;
  type: 'quran';
  text: string;
  isHidden: boolean;
}

export interface QuoteBlock {
  id: string;
  type: 'quote';
  text: string;
  author?: string | null;
  isHidden: boolean;
}

export interface HtmlPageBlock {
  id: string;
  type: 'html_page';
  title: string;
  htmlContent: string;
  isHidden: boolean;
}

// ============================================================================
// CourseAsset (studyall://media/<fileName>)
// ============================================================================

export interface CourseAsset {
  globalId: string;
  courseGlobalId: string;
  fileName: string;
  mimeType: string;
  size?: number;
  data: Blob | ArrayBuffer;
  createdAt: number;
}

export interface FormSubmissionRecord {
  id: string;
  courseId: string;
  pageId: string;
  formBlockId: string;
  formTitle: string;
  studentId: string;
  studentName: string;
  values: Record<string, string | string[]>;
  submittedAt: string;
}

// ============================================================================
// IMT Contracts (ImtFileEngine.ts + ImtContracts.kt)
// ============================================================================

export interface ImtManifest {
  version: number;
  containerType: 'EXAM' | 'NOTEBOOK' | 'COURSE';
  contentType: string;
  title: string;
  description: string;
  authorId: string;
  authorName: string;
  createdAt: number;
  updatedAt: number;
  language: 'ar' | 'en' | 'auto';
  contentId: string;
  parentContentId?: string | null;
  tags: string[];
  thumbnail?: string | null;
  studyAllVersion: string;
  assetCount: number;
  blockCount: number;
}

export interface ImtQuestion {
  globalId: string;
  blocks: ContentBlock[];
  options: ContentBlock[][];
  correctOptionIndex: number;
  explanation?: ContentBlock[] | null;
  isRtl: boolean;
  orderIndex: number;
  points?: number;
  subject?: string;
}

export type ExamMode = 'EXAM' | 'PRACTICE' | 'TIMED_QUIZ';
export type ReviewUnlockMode = 'IMMEDIATE' | 'AFTER_DATE' | 'AFTER_DAYS' | 'MANUAL' | 'NEVER';

export interface StudyAllExamEntity {
  id: string;
  globalId: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  folderName?: string;
  authorName: string;
  durationMinutes: number;
  totalScore: number;
  passingPercentage: number;
  mode: ExamMode;
  isOfficial?: boolean;
  availableFrom?: string | null;
  availableUntil?: string | null;
  maxAttempts: number;
  reviewUnlockMode?: ReviewUnlockMode;
  reviewUnlockValue?: number;
  showScoreImmediately?: boolean;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  showResultImmediately: boolean;
  passwordHash?: string | null;
  isPublished: boolean;
  tags: string[];
  questionGlobalIds: string[];
  createdAt: number;
  updatedAt: number;
}

/**
 * الصيغة المسطحة المتوافقة 100% مع Study All Android & ImtFileEngine.ts
 */
export interface QuestionExportDTO {
  globalId: string;
  blocks: ContentBlock[];
  options: ContentBlock[][];
  correctOptionIndex: number;
  explanation: ContentBlock[] | null;
  orderIndex: number;
}

export interface AndroidExamExportDTO {
  globalId: string;
  title: string;
  subject: string;
  description?: string;
  folderName: string | null;
  mode: ExamMode;
  durationMinutes: number | null;
  totalScore: number | null;
  createdAt: number;
  isOfficial: boolean;
  availableFrom: number;
  availableUntil: number;
  maxAttempts: number;
  reviewUnlockMode: ReviewUnlockMode;
  reviewUnlockValue: number;
  showScoreImmediately: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  passwordHash: string;
  questions: QuestionExportDTO[];
}

export interface ExamExportDTO {
  manifest: ImtManifest;
  exam: StudyAllExamEntity;
  questions: ImtQuestion[];
}

export interface ExamAttemptRecord {
  id: string;
  examGlobalId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  answers: Record<string, number>;
  score: number;
  totalScore: number;
  percentage: number;
  passed: boolean;
  submittedAt: string;
  attemptNumber: number;
}

// ============================================================================
// Course Hierarchy (CourseEngine.ts + CourseDao.kt)
// ============================================================================

export type CourseVisibility = 'DRAFT' | 'PRIVATE' | 'PUBLIC';

import type { CourseDripMode } from './index';

export interface StudyAllCourseEntity {
  id: string;
  globalId?: string;
  title: string;
  subtitle?: string;
  shortDescription?: string;
  description: string;
  subject: string;
  grade: string;
  gradeLabel: string;
  level: 'مبتدئ' | 'متوسط' | 'متقدم';
  colorHex?: string;
  coverUrl: string;
  coverImageUrl?: string;
  videoPreviewUrl?: string;
  authorName: string;
  ownerId: string;
  visibility: CourseVisibility;
  isPublished?: boolean;
  isFree: boolean;
  price: number;
  originalPrice?: number;
  discountPrice?: number;
  discountEndsAt?: string;
  discountLabel?: string;
  whatYouWillLearn?: string[];
  requirements?: string[];
  certificateEnabled?: boolean;
  accessDurationDays?: number;
  dripMode?: CourseDripMode;
  allowGifting?: boolean;
  featuredBadge?: string;
  folderId?: number | null;
  folderName?: string;
  enrolledCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface CourseSectionEntity {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  orderIndex: number;
}

export type LessonType = 'STANDARD' | 'VIDEO' | 'QUIZ' | 'PDF';

export interface CourseLessonEntity {
  id: string;
  sectionId: string;
  courseId: string;
  title: string;
  lessonType: LessonType;
  durationMinutes: number;
  isFreePreview: boolean;
  isLocked?: boolean;
  contentJson: string;
  orderIndex: number;
}

export interface CourseLessonPageEntity {
  id: string;
  lessonId: string;
  title: string;
  orderIndex: number;
  contentJson: string; // Serialized ContentBlock[]
}

export interface LessonWithPages {
  lesson: CourseLessonEntity;
  pages: CourseLessonPageEntity[];
}

export interface SectionWithLessons {
  section: CourseSectionEntity;
  lessons: LessonWithPages[];
}

export interface CourseWithSectionsAndLessons {
  course: StudyAllCourseEntity;
  sections: SectionWithLessons[];
  questions?: ImtQuestion[];
}

/**
 * بنية التصدير الرسمية المطابقة لـ CourseEngine.ts (course.json داخل .crs)
 */
export interface CourseExportPayload {
  course: {
    globalId: string;
    title: string;
    description: string;
    subject: string;
    thumbnailUri?: string;
    createdAt: number;
  };
  sections: Array<{
    section: {
      globalId: string;
      title: string;
      orderIndex: number;
    };
    lessons: Array<{
      lesson: {
        globalId: string;
        title: string;
        orderIndex: number;
        isLocked: boolean;
      };
      pages: Array<{
        globalId: string;
        title: string;
        orderIndex: number;
        contentJson: string; // JSON.stringify(blocks)
      }>;
    }>;
  }>;
  metadata: {
    exportDate: number;
    appVersion: string;
    platform: string;
  };
}

export interface StudyAllCourseProgress {
  studentId: string;
  courseId: string;
  completedPageIds: string[];
  completedLessonIds: string[];
  lastPageId?: string;
  lastLessonId?: string;
  updatedAt: number;
}

// ============================================================================
// Helpers & Normalizers
// ============================================================================

export function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * توحيد أسماء أنواع البلوكات القادمة من Android أو Web (TEXT -> text، HTML -> html_page، إلخ)
 */
export function normalizeContentBlock(raw: any): ContentBlock {
  const id = raw?.id || makeUuid();
  const isHidden = Boolean(raw?.isHidden);
  const t = String(raw?.type || 'text').trim().toLowerCase();

  switch (t) {
    case 'text':
      return {
        id,
        type: 'text',
        text: typeof raw?.text === 'string' ? raw.text : typeof raw?.content === 'string' ? raw.content : '',
        direction:
          raw?.direction === 'RTL' || raw?.direction === 'LTR' || raw?.direction === 'AUTO'
            ? raw.direction
            : 'AUTO',
        isHidden,
      };
    case 'image':
      return {
        id,
        type: 'image',
        url: raw?.url || raw?.src || '',
        caption: raw?.caption ?? raw?.alt ?? '',
        fileName: raw?.fileName ?? null,
        isHidden,
      };
    case 'video':
      return {
        id,
        type: 'video',
        url: raw?.url || raw?.src || '',
        description: raw?.description ?? raw?.title ?? '',
        isHidden,
      };
    case 'audio':
      return {
        id,
        type: 'audio',
        url: raw?.url || raw?.src || '',
        description: raw?.description ?? raw?.title ?? '',
        fileName: raw?.fileName ?? null,
        isHidden,
      };
    case 'pdf':
      return {
        id,
        type: 'pdf',
        url: raw?.url || raw?.src || '',
        title: raw?.title ?? raw?.fileName ?? '',
        fileName: raw?.fileName ?? null,
        isHidden,
      };
    case 'question':
      return {
        id,
        type: 'question',
        questionGlobalId: raw?.questionGlobalId || raw?.questionId || '',
        isHidden,
      };
    case 'quiz':
      return {
        id,
        type: 'quiz',
        title: raw?.title || 'اختبار سريع على الصفحة',
        passingScore: Number(raw?.passingScore) || 50,
        questionGlobalIds: Array.isArray(raw?.questionGlobalIds) ? raw.questionGlobalIds : [],
        randomizeQuestions: Boolean(raw?.randomizeQuestions),
        showResultImmediately: raw?.showResultImmediately ?? true,
        isHidden,
      };
    case 'exam':
      return {
        id,
        type: 'exam',
        examGlobalId: raw?.examGlobalId || raw?.examId || '',
        title: raw?.title || '',
        description: raw?.description || '',
        isHidden,
      };
    case 'form':
      return {
        id,
        type: 'form',
        title: raw?.title || 'نموذج تفاعلي / استبيان',
        description: raw?.description || '',
        submitLabel: raw?.submitLabel || 'إرسال الإجابات',
        fields: Array.isArray(raw?.fields)
          ? raw.fields.map((f: any) => ({
              id: f?.id || makeUuid(),
              label: f?.label || 'سؤال',
              fieldType: f?.fieldType || f?.type || 'text',
              required: Boolean(f?.required),
              placeholder: f?.placeholder || '',
              options: Array.isArray(f?.options) ? f.options : [],
            }))
          : [],
        isHidden,
      };
    case 'file':
      return {
        id,
        type: 'file',
        url: raw?.url || raw?.src || '',
        fileName: raw?.fileName || raw?.title || 'ملف مرفق',
        fileSize: typeof raw?.fileSize === 'number' ? raw.fileSize : undefined,
        mimeType: raw?.mimeType || undefined,
        description: raw?.description || '',
        isHidden,
      };
    case 'html':
    case 'html_page':
      return {
        id,
        type: 'html_page',
        title: raw?.title || 'نشاط تفاعلي HTML',
        htmlContent: raw?.htmlContent ?? raw?.html ?? raw?.content ?? '',
        isHidden,
      };
    case 'note':
      return { id, type: 'note', text: raw?.text || '', isHidden };
    case 'warning':
      return { id, type: 'warning', text: raw?.text || '', isHidden };
    case 'quran':
      return { id, type: 'quran', text: raw?.text || '', isHidden };
    case 'quote':
      return { id, type: 'quote', text: raw?.text || '', author: raw?.author ?? '', isHidden };
    case 'divider':
      return { id, type: 'divider', isHidden };
    case 'slide_break':
      return { id, type: 'slide_break', isHidden };
    default:
      return {
        id,
        type: 'text',
        text: typeof raw?.text === 'string' ? raw.text : JSON.stringify(raw),
        direction: 'AUTO',
        isHidden,
      };
  }
}

export function parseContentBlocks(contentJson?: string | null): ContentBlock[] {
  if (!contentJson || !contentJson.trim()) return [];
  try {
    const parsed = JSON.parse(contentJson);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeContentBlock);
  } catch {
    return [];
  }
}

export function serializeContentBlocks(blocks: ContentBlock[]): string {
  return JSON.stringify(blocks);
}

export function createEmptyBlock(type: ContentBlockType): ContentBlock {
  const id = makeUuid();
  switch (type) {
    case 'text':
      return { id, type: 'text', text: '', direction: 'AUTO', isHidden: false };
    case 'image':
      return { id, type: 'image', url: '', caption: '', fileName: null, isHidden: false };
    case 'video':
      return { id, type: 'video', url: '', description: '', isHidden: false };
    case 'audio':
      return { id, type: 'audio', url: '', description: '', fileName: null, isHidden: false };
    case 'pdf':
      return { id, type: 'pdf', url: '', title: '', fileName: null, isHidden: false };
    case 'question':
      return { id, type: 'question', questionGlobalId: '', isHidden: false };
    case 'quiz':
      return {
        id,
        type: 'quiz',
        title: 'اختبار سريع على الصفحة',
        passingScore: 50,
        questionGlobalIds: [],
        randomizeQuestions: false,
        showResultImmediately: true,
        isHidden: false,
      };
    case 'exam':
      return { id, type: 'exam', examGlobalId: '', title: '', description: '', isHidden: false };
    case 'form':
      return {
        id,
        type: 'form',
        title: 'نموذج تقييم / نشاط تفاعلي',
        description: '',
        submitLabel: 'إرسال الإجابات',
        fields: [
          {
            id: makeUuid(),
            label: 'ما رأيك في هذا الدرس أو إجابتك عن التحدي؟',
            fieldType: 'textarea',
            required: true,
            placeholder: 'اكتب إجابتك هنا...',
          },
        ],
        isHidden: false,
      };
    case 'file':
      return {
        id,
        type: 'file',
        url: '',
        fileName: '',
        description: '',
        isHidden: false,
      };
    case 'slide_break':
      return { id, type: 'slide_break', isHidden: false };
    case 'divider':
      return { id, type: 'divider', isHidden: false };
    case 'note':
      return { id, type: 'note', text: '', isHidden: false };
    case 'warning':
      return { id, type: 'warning', text: '', isHidden: false };
    case 'quran':
      return { id, type: 'quran', text: '', isHidden: false };
    case 'quote':
      return { id, type: 'quote', text: '', author: '', isHidden: false };
    case 'html_page':
      return { id, type: 'html_page', title: 'نشاط تفاعلي HTML', htmlContent: '', isHidden: false };
  }
}

export const BLOCK_TYPE_LABELS: Record<ContentBlockType, string> = {
  text: 'نص شرح',
  image: 'صورة',
  video: 'فيديو (YouTube / MP4)',
  audio: 'مقطع صوتي',
  pdf: 'ملف PDF',
  question: 'سؤال تفاعلي فردي',
  quiz: 'كويز / اختبار مصغر',
  exam: 'امتحان كامل (.imt)',
  form: 'نموذج تفاعلي / استبيان',
  file: 'ملف قابل للتحميل',
  note: 'ملاحظة مهمة',
  warning: 'تنبيه / تحذير',
  quote: 'اقتباس / قاعدة',
  quran: 'آية قرآنية',
  divider: 'خط فاصل',
  slide_break: 'فاصل شرائح',
  html_page: 'كود HTML تفاعلي',
};
