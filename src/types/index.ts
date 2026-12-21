/**
 * @file index.ts
 * تعريف كافة النماذج والأنواع الخاصة بالمنصة التعليمية ونظام أكواد التفعيل
 */

export type UserRole = 'guest' | 'student' | 'teacher';

export type PaymentMethod = 'vodafone_cash' | 'instapay' | 'bank_transfer';

export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: string;
  type: 'pdf' | 'zip' | 'code' | 'doc';
}

export interface Lesson {
  id: string;
  moduleId: string;
  courseId: string;
  title: string;
  order: number;
  durationMinutes: number;
  videoUrl: string;
  videoProvider: 'youtube' | 'vimeo' | 'direct';
  notesText: string;
  codeSnippet?: string;
  codeLanguage?: 'python' | 'javascript' | 'html';
  attachments: Attachment[];
  isFreePreview: boolean;
  quizId?: string;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  order: number;
  description?: string;
  lessons: Lesson[];
}

export type CourseDripMode = 'all' | 'sequential' | 'days_after_enroll';

export interface CourseCoupon {
  id: string;
  code: string;
  courseId: string; // معرف الكورس أو 'all' لكل الكورسات
  type: 'percent' | 'fixed';
  value: number;
  maxUses: number; // 0 = غير محدود
  usedCount: number;
  expiresAt?: string; // ISO datetime string
  isActive: boolean;
  note?: string;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  grade: string;
  gradeLabel: string;
  level: 'مبتدئ' | 'متوسط' | 'متقدم';
  price: number;
  originalPrice?: number;
  discountPrice?: number;
  discountEndsAt?: string;
  discountLabel?: string;
  isFree: boolean;
  thumbnail: string;
  videoPreviewUrl?: string;
  description: string;
  requirements: string[];
  whatYouWillLearn: string[];
  certificateEnabled?: boolean;
  accessDurationDays?: number; // 0 أو غير محدد = وصول مدى الحياة
  dripMode?: CourseDripMode;
  allowGifting?: boolean;
  featuredBadge?: string;
  published: boolean;
  modules: Module[];
  totalDurationHours: number;
  enrolledCount: number;
  rating: number;
  createdAt: string;
}

export interface Question {
  id: string;
  text: string;
  type: 'mcq' | 'true_false' | 'code_snippet';
  codeBlock?: string;
  options: string[];
  correctOptionIndex: number;
  points: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  courseId?: string;
  lessonId?: string;
  title: string;
  grade: string;
  durationMinutes: number;
  passingPercentage: number;
  maxAttempts: number;
  questions: Question[];
  createdAt: string;
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  quizTitle: string;
  studentId: string;
  studentName: string;
  answers: Record<string, number>;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  submittedAt: string;
}

export interface ActivationCode {
  id: string;
  code: string;
  courseId: string;
  courseTitle: string;
  assignedStudentName?: string;
  assignedStudentPhone?: string;
  isGift?: boolean;
  giftMessage?: string;
  giftFromName?: string;
  isUsed: boolean;
  usedByStudentId?: string;
  usedByStudentName?: string;
  usedByStudentPhone?: string;
  createdAt: string;
  usedAt?: string;
}

export interface PaymentStatusEvent {
  status: PaymentStatus;
  at: string;
  actor: 'student' | 'teacher' | 'system';
  note?: string;
}

export interface PaymentRequest {
  id: string;
  orderNumber: string; // رقم الطلب الفريد للطالب مثل ORD-94821
  studentId: string;
  studentName: string;
  studentPhone: string;
  parentPhone?: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  originalAmount?: number;
  discountAmount?: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  senderIdentifier: string;
  transactionReference: string;
  receiptImageUrl?: string;
  generatedCode?: string; // الكود الذي ولّده المدرس لهذا الطلب
  status: PaymentStatus;
  rejectReason?: string;
  statusHistory?: PaymentStatusEvent[];
  submittedAt: string;
  reviewedAt?: string;
}

export interface CourseEnrollmentRecord {
  enrolledAt: string;
  expiresAt?: string;
  sourceCode?: string;
}

export interface StudentGroup {
  id: string;
  name: string;
  grade: string;
  description?: string;
  schedule?: string;
  studentIds: string[];
  courseIds: string[];
  createdAt: string;
}

export interface Student {
  id: string;
  studentCode: string; // كود الطالب التعريفي الفريد مثل STU-482910
  name: string;
  email: string;
  phone: string;
  parentPhone: string;
  grade: string;
  groupIds?: string[];
  joinedAt: string;
  enrolledCourseIds: string[];
  courseEnrollments?: Record<string, CourseEnrollmentRecord>;
  completedLessonIds: string[];
  activatedCodes: string[];
  quizSubmissions: QuizSubmission[];
  avatar?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  targetGrade: string;
  targetCourseId?: string;
  targetGroupId?: string;
  createdAt: string;
  priority: 'normal' | 'urgent';
}

export interface AuditEvent {
  id: string;
  action: string;
  category: 'theme' | 'course' | 'payment' | 'code' | 'group' | 'announcement' | 'config' | 'backup' | 'auth';
  summary: string;
  actor: 'teacher' | 'student' | 'system';
  createdAt: string;
}

export type ActiveView =
  | 'home'
  | 'courses'
  | 'course-details'
  | 'course-player'
  | 'exam-taker'
  | 'student-dashboard'
  | 'teacher-dashboard'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'faq';
