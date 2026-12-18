/**
 * @file storage.ts
 * محرك قاعدة البيانات الحقيقية والمنظمة للمنصة (متوافق مع LocalStorage وCloudflare D1 SQL)
 * لا يحتوي على أي بيانات وهمية مسبقة — كل الكورسات والطلاب والأكواد والامتحانات حقيقية ويتم إنشاؤها وإدارتها فعلياً.
 */

import {
  Course,
  Quiz,
  Student,
  PaymentRequest,
  QuizSubmission,
  Announcement,
  ActivationCode,
} from '../types';
import { siteConfig } from '../config/site';
import { parseVideoUrl } from '../lib/studyall/videoUtils';
import {
  codeRedeemLimiter,
  isValidPhoneNumber,
  normalizePhoneNumber,
  secureRandomCode,
} from '../lib/security';
import { studyAllStorage } from './studyAllStorage';

const STORAGE_KEYS = {
  COURSES: 'hamouda_courses_v4',
  QUIZZES: 'hamouda_quizzes_v4',
  STUDENTS: 'hamouda_students_v4',
  PAYMENTS: 'hamouda_payments_v4',
  ANNOUNCEMENTS: 'hamouda_announcements_v4',
  ACTIVATION_CODES: 'hamouda_codes_v4',
  ACTIVE_STUDENT_ID: 'hamouda_active_student_id_v4',
};

/**
 * تحويل روابط يوتيوب العادية أو المختصرة تلقائياً إلى روابط Embed صالحة للتشغيل داخل المشغل
 */
export function normalizeVideoUrl(rawUrl: string): {
  url: string;
  provider: 'youtube' | 'vimeo' | 'direct';
} {
  const parsed = parseVideoUrl(rawUrl || '');
  if (parsed.provider === 'invalid') {
    return { url: '', provider: 'direct' };
  }
  return {
    url: parsed.embedUrl,
    provider: parsed.provider,
  };
}

class StorageService {
  private get<T>(key: string, fallback: T): T {
    try {
      const item = localStorage.getItem(key);
      if (!item) {
        return fallback;
      }
      return JSON.parse(item) as T;
    } catch {
      return fallback;
    }
  }

  private set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }

  // --- الكورسات (بداية حقيقية نظيفة بدون كورسات وهمية) ---
  getCourses(): Course[] {
    return this.get<Course[]>(STORAGE_KEYS.COURSES, []);
  }

  getCourseById(id: string): Course | undefined {
    return this.getCourses().find((c) => c.id === id);
  }

  saveCourse(course: Course): void {
    const courses = this.getCourses();
    const index = courses.findIndex((c) => c.id === course.id);
    if (index >= 0) {
      courses[index] = course;
    } else {
      courses.unshift(course);
    }
    this.set(STORAGE_KEYS.COURSES, courses);
  }

  deleteCourse(id: string): void {
    const courses = this.getCourses().filter((c) => c.id !== id);
    this.set(STORAGE_KEYS.COURSES, courses);
  }

  // --- الامتحانات وبنك الأسئلة ---
  getQuizzes(): Quiz[] {
    return this.get<Quiz[]>(STORAGE_KEYS.QUIZZES, []);
  }

  getQuizById(id: string): Quiz | undefined {
    return this.getQuizzes().find((q) => q.id === id);
  }

  saveQuiz(quiz: Quiz): void {
    const quizzes = this.getQuizzes();
    const idx = quizzes.findIndex((q) => q.id === quiz.id);
    if (idx >= 0) {
      quizzes[idx] = quiz;
    } else {
      quizzes.unshift(quiz);
    }
    this.set(STORAGE_KEYS.QUIZZES, quizzes);
  }

  deleteQuiz(id: string): void {
    const quizzes = this.getQuizzes().filter((q) => q.id !== id);
    this.set(STORAGE_KEYS.QUIZZES, quizzes);
  }

  // --- الطلاب وجلسة الطالب النشط ---
  getStudents(): Student[] {
    return this.get<Student[]>(STORAGE_KEYS.STUDENTS, []);
  }

  getActiveStudentId(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_STUDENT_ID);
    } catch {
      return null;
    }
  }

  setActiveStudentId(id: string | null): void {
    try {
      if (id) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_STUDENT_ID, id);
      } else {
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_STUDENT_ID);
      }
    } catch {
      // ignore
    }
  }

  getStudentById(id: string): Student | undefined {
    return this.getStudents().find((s) => s.id === id);
  }

  saveStudent(student: Student): void {
    const students = this.getStudents();
    const idx = students.findIndex((s) => s.id === student.id);
    if (idx >= 0) {
      students[idx] = student;
    } else {
      students.unshift(student);
    }
    this.set(STORAGE_KEYS.STUDENTS, students);
  }

  deleteStudent(id: string): void {
    const students = this.getStudents().filter((s) => s.id !== id);
    this.set(STORAGE_KEYS.STUDENTS, students);
  }

  toggleLessonProgress(studentId: string, lessonId: string): boolean {
    const student = this.getStudentById(studentId);
    if (!student) return false;

    const completed = student.completedLessonIds || [];
    const exists = completed.includes(lessonId);
    if (exists) {
      student.completedLessonIds = completed.filter((id) => id !== lessonId);
    } else {
      student.completedLessonIds = [...completed, lessonId];
    }
    this.saveStudent(student);
    return !exists;
  }

  recordQuizSubmission(submission: QuizSubmission): void {
    const student = this.getStudentById(submission.studentId);
    if (!student) return;
    student.quizSubmissions = [submission, ...(student.quizSubmissions || [])];
    this.saveStudent(student);
  }

  private buildEnrollmentRecord(courseId: string, sourceCode?: string) {
    const course = this.getCourseById(courseId);
    const enrolledAt = new Date().toISOString();
    const expiresAt =
      course?.accessDurationDays && course.accessDurationDays > 0
        ? new Date(Date.now() + course.accessDurationDays * 24 * 60 * 60 * 1000).toISOString()
        : undefined;
    return { enrolledAt, expiresAt, sourceCode };
  }

  enrollStudentInCourse(studentId: string, courseId: string, sourceCode?: string): void {
    const student = this.getStudentById(studentId);
    if (!student) return;
    if (!student.enrolledCourseIds.includes(courseId)) {
      student.enrolledCourseIds.push(courseId);
    }
    student.courseEnrollments = student.courseEnrollments || {};
    student.courseEnrollments[courseId] = this.buildEnrollmentRecord(courseId, sourceCode);
    this.saveStudent(student);
    const course = this.getCourseById(courseId);
    if (course) {
      course.enrolledCount = (course.enrolledCount || 0) + 1;
      this.saveCourse(course);
    }
  }

  revokeStudentAccess(studentId: string, courseId: string): void {
    const student = this.getStudentById(studentId);
    if (!student) return;
    student.enrolledCourseIds = student.enrolledCourseIds.filter((id) => id !== courseId);
    this.saveStudent(student);
  }

  // --- محرك أكواد التفعيل الذكي ---
  getActivationCodes(): ActivationCode[] {
    return this.get<ActivationCode[]>(STORAGE_KEYS.ACTIVATION_CODES, []);
  }

  generateActivationCodes(params: {
    courseId: string;
    courseTitle: string;
    count: number;
    assignedStudentName?: string;
    assignedStudentPhone?: string;
    isGift?: boolean;
    giftMessage?: string;
    giftFromName?: string;
  }): ActivationCode[] {
    const existing = this.getActivationCodes();
    const created: ActivationCode[] = [];
    const prefix = siteConfig.security.codePrefix || 'HM';
    const year = new Date().getFullYear();
    const existingSet = new Set(existing.map((c) => c.code.toUpperCase()));
    const normalizedAssignedPhone = params.assignedStudentPhone
      ? normalizePhoneNumber(params.assignedStudentPhone)
      : undefined;

    for (let i = 0; i < params.count; i++) {
      let codeStr = '';
      do {
        const randomPart = secureRandomCode(8);
        codeStr = params.isGift
          ? `${prefix}-GIFT-${randomPart}`
          : `${prefix}-${year}-${randomPart}`;
      } while (existingSet.has(codeStr.toUpperCase()));
      existingSet.add(codeStr.toUpperCase());

      const newCode: ActivationCode = {
        id: `code-${Date.now()}-${i}-${secureRandomCode(6)}`,
        code: codeStr,
        courseId: params.courseId,
        courseTitle: params.courseTitle,
        assignedStudentName: params.assignedStudentName?.trim() || undefined,
        assignedStudentPhone: normalizedAssignedPhone || undefined,
        isGift: params.isGift || undefined,
        giftMessage: params.giftMessage?.trim() || undefined,
        giftFromName: params.giftFromName?.trim() || undefined,
        isUsed: false,
        createdAt: new Date().toISOString(),
      };
      created.push(newCode);
    }

    const updated = [...created, ...existing];
    this.set(STORAGE_KEYS.ACTIVATION_CODES, updated);
    return created;
  }

  deleteActivationCode(id: string): void {
    const codes = this.getActivationCodes().filter((c) => c.id !== id);
    this.set(STORAGE_KEYS.ACTIVATION_CODES, codes);
  }

  redeemActivationCode(params: {
    code: string;
    studentName: string;
    studentPhone: string;
    parentPhone?: string;
    grade?: string;
  }): {
    success: boolean;
    message: string;
    student?: Student;
    courseId?: string;
  } {
    if (codeRedeemLimiter.isLocked()) {
      return {
        success: false,
        message: `تم إيقاف محاولات التفعيل مؤقتاً لحماية الأكواد. انتظر ${codeRedeemLimiter.getRemainingLockSeconds()} ثانية.`,
      };
    }

    const cleanCode = params.code.trim().toUpperCase();
    const cleanPhone = normalizePhoneNumber(params.studentPhone);
    const cleanName = params.studentName.trim();

    if (!cleanPhone || !isValidPhoneNumber(cleanPhone)) {
      return {
        success: false,
        message: 'يرجى إدخال رقم هاتف صحيح (مثال: 01012345678).',
      };
    }

    const codes = this.getActivationCodes();
    const targetCode = codes.find((c) => c.code.toUpperCase() === cleanCode);

    if (!targetCode) {
      const lim = codeRedeemLimiter.recordFailure();
      return {
        success: false,
        message: lim.locked
          ? `تم تجاوز عدد المحاولات المسموحة. انتظر ${lim.remainingLockSeconds} ثانية ثم أعد المحاولة.`
          : 'كود التفعيل غير صحيح، تأكد من كتابة الكود كما وصلك من البشمهندس.',
      };
    }

    if (
      targetCode.assignedStudentPhone &&
      targetCode.assignedStudentPhone.trim() !== '' &&
      normalizePhoneNumber(targetCode.assignedStudentPhone) !== cleanPhone
    ) {
      codeRedeemLimiter.recordFailure();
      return {
        success: false,
        message: 'هذا الكود مخصص لرقم هاتف طالب آخر ولا يمكن تفعيله بهذا الرقم.',
      };
    }

    if (targetCode.isUsed) {
      const usedPhone = normalizePhoneNumber(targetCode.usedByStudentPhone || '');
      if (usedPhone && usedPhone === cleanPhone) {
        const existingStudent = this.getStudents().find(
          (s) => normalizePhoneNumber(s.phone) === cleanPhone
        );
        if (existingStudent) {
          codeRedeemLimiter.reset();
          this.setActiveStudentId(existingStudent.id);
          return {
            success: true,
            message: `أهلاً بعودتك يا ${existingStudent.name}! تم فتح الكورس الخاص بك.`,
            student: existingStudent,
            courseId: targetCode.courseId,
          };
        }
      }
      codeRedeemLimiter.recordFailure();
      return {
        success: false,
        message: 'هذا الكود تم استخدامه وتفعيله مسبقاً لطالب آخر ولا يمكن مشاركته.',
      };
    }

    codeRedeemLimiter.reset();

    const students = this.getStudents();
    let student = students.find((s) => normalizePhoneNumber(s.phone) === cleanPhone);
    const enrollmentRecord = this.buildEnrollmentRecord(targetCode.courseId, targetCode.code);

    if (!student) {
      const randomStuNum = secureRandomCode(6, '0123456789');
      student = {
        id: `student-${Date.now()}-${secureRandomCode(4)}`,
        studentCode: `STU-${randomStuNum}`,
        name: cleanName || targetCode.assignedStudentName || 'طالب بالمنصة',
        email: `${cleanPhone}@student.eg`,
        phone: cleanPhone,
        parentPhone: normalizePhoneNumber(params.parentPhone || cleanPhone) || cleanPhone,
        grade: params.grade || 'sec1',
        joinedAt: new Date().toISOString(),
        enrolledCourseIds: [targetCode.courseId],
        courseEnrollments: {
          [targetCode.courseId]: enrollmentRecord,
        },
        completedLessonIds: [],
        activatedCodes: [targetCode.code],
        quizSubmissions: [],
      };
      students.unshift(student);
    } else {
      if (cleanName) student.name = cleanName;
      if (!student.enrolledCourseIds.includes(targetCode.courseId)) {
        student.enrolledCourseIds.push(targetCode.courseId);
      }
      student.courseEnrollments = student.courseEnrollments || {};
      student.courseEnrollments[targetCode.courseId] = enrollmentRecord;
      student.activatedCodes = student.activatedCodes || [];
      if (!student.activatedCodes.includes(targetCode.code)) {
        student.activatedCodes.push(targetCode.code);
      }
    }

    targetCode.isUsed = true;
    targetCode.usedByStudentId = student.id;
    targetCode.usedByStudentName = student.name;
    targetCode.usedByStudentPhone = student.phone;
    targetCode.usedAt = new Date().toISOString();

    this.set(STORAGE_KEYS.STUDENTS, students);
    this.set(STORAGE_KEYS.ACTIVATION_CODES, codes);
    this.setActiveStudentId(student.id);

    const course = this.getCourseById(targetCode.courseId);
    if (course) {
      course.enrolledCount = (course.enrolledCount || 0) + 1;
      this.saveCourse(course);
    }

    return {
      success: true,
      message: `تم تفعيل الكود بنجاح وفتح كورس "${targetCode.courseTitle}" في حسابك! (كود الطالب الخاص بك: ${student.studentCode})`,
      student,
      courseId: targetCode.courseId,
    };
  }

  /**
   * دخول الطالب المشترك سابقاً: يتطلب مطابقة رقم الهاتف المسجل + كود الطالب أو أحد أكواد التفعيل
   * (لمنع أي شخص من فتح حساب طالب آخر بمجرد معرفة رقم هاتفه فقط)
   */
  loginStudentWithVerification(phone: string, accessCode: string): {
    success: boolean;
    student?: Student;
    message?: string;
  } {
    if (codeRedeemLimiter.isLocked()) {
      return {
        success: false,
        message: `تم إيقاف محاولات الدخول مؤقتاً. انتظر ${codeRedeemLimiter.getRemainingLockSeconds()} ثانية.`,
      };
    }

    const cleanPhone = normalizePhoneNumber(phone);
    const upperCode = accessCode.trim().toUpperCase();

    if (!cleanPhone || !upperCode) {
      return {
        success: false,
        message: 'يرجى إدخال رقم هاتفك المسجل بالإضافة إلى كود الطالب أو كود التفعيل الخاص بك.',
      };
    }

    const student = this.getStudents().find((s) => {
      if (normalizePhoneNumber(s.phone) !== cleanPhone) return false;
      const matchesStudentCode = (s.studentCode || '').toUpperCase() === upperCode;
      const matchesCourseCode = (s.activatedCodes || []).some(
        (c) => c.toUpperCase() === upperCode
      );
      return matchesStudentCode || matchesCourseCode;
    });

    if (student) {
      codeRedeemLimiter.reset();
      this.setActiveStudentId(student.id);
      return { success: true, student };
    }

    const lim = codeRedeemLimiter.recordFailure();
    return {
      success: false,
      message: lim.locked
        ? `تم تجاوز عدد المحاولات المسموحة. انتظر ${lim.remainingLockSeconds} ثانية.`
        : 'بيانات الدخول غير متطابقة. تأكد من إدخال رقم هاتفك المسجل مع كود التفعيل أو كود الطالب (STU-...).',
    };
  }

  // --- طلبات الدفع والاشتراك ---
  getPaymentRequests(): PaymentRequest[] {
    return this.get<PaymentRequest[]>(STORAGE_KEYS.PAYMENTS, []);
  }

  savePaymentRequest(payment: PaymentRequest): void {
    const payments = this.getPaymentRequests();
    payments.unshift(payment);
    this.set(STORAGE_KEYS.PAYMENTS, payments);
  }

  hasPendingPaymentFor(phone: string, courseId: string): boolean {
    const cleanPhone = normalizePhoneNumber(phone);
    return this.getPaymentRequests().some(
      (p) =>
        p.status === 'pending' &&
        p.courseId === courseId &&
        normalizePhoneNumber(p.studentPhone) === cleanPhone
    );
  }

  generateCodeForPaymentRequest(paymentId: string): ActivationCode | null {
    const payments = this.getPaymentRequests();
    const req = payments.find((p) => p.id === paymentId);
    if (!req) return null;

    const alreadyApproved = req.status === 'approved';
    const generated = this.generateActivationCodes({
      courseId: req.courseId,
      courseTitle: req.courseTitle,
      count: 1,
      assignedStudentName: req.studentName,
      assignedStudentPhone: req.studentPhone,
    })[0];

    req.generatedCode = generated.code;
    req.status = 'approved';
    req.reviewedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.PAYMENTS, payments);

    // زيادة عداد استخدام الكوبون تتم فقط عند موافقة المدرس الفعلية لمنع استنفاده بطلبات وهمية
    if (!alreadyApproved && req.couponCode) {
      studyAllStorage.incrementCouponUsage(req.couponCode);
    }

    return generated;
  }

  approvePayment(paymentId: string): void {
    const payments = this.getPaymentRequests();
    const req = payments.find((p) => p.id === paymentId);
    if (req) {
      const alreadyApproved = req.status === 'approved';
      req.status = 'approved';
      req.reviewedAt = new Date().toISOString();
      if (!req.generatedCode) {
        const gen = this.generateActivationCodes({
          courseId: req.courseId,
          courseTitle: req.courseTitle,
          count: 1,
          assignedStudentName: req.studentName,
          assignedStudentPhone: req.studentPhone,
        })[0];
        req.generatedCode = gen.code;
      }
      this.set(STORAGE_KEYS.PAYMENTS, payments);

      if (!alreadyApproved && req.couponCode) {
        studyAllStorage.incrementCouponUsage(req.couponCode);
      }

      const cleanPhone = normalizePhoneNumber(req.studentPhone);
      let student = this.getStudents().find((s) => normalizePhoneNumber(s.phone) === cleanPhone);
      if (!student) {
        const randomStuNum = secureRandomCode(6, '0123456789');
        const enrollmentRecord = this.buildEnrollmentRecord(req.courseId, req.generatedCode);
        student = {
          id: req.studentId || `student-${Date.now()}-${secureRandomCode(4)}`,
          studentCode: `STU-${randomStuNum}`,
          name: req.studentName,
          email: `${cleanPhone}@student.eg`,
          phone: cleanPhone,
          parentPhone: normalizePhoneNumber(req.parentPhone || cleanPhone) || cleanPhone,
          grade: 'sec1',
          joinedAt: new Date().toISOString(),
          enrolledCourseIds: [req.courseId],
          courseEnrollments: {
            [req.courseId]: enrollmentRecord,
          },
          completedLessonIds: [],
          activatedCodes: req.generatedCode ? [req.generatedCode] : [],
          quizSubmissions: [],
        };
        this.saveStudent(student);
      } else {
        this.enrollStudentInCourse(student.id, req.courseId, req.generatedCode);
        if (req.generatedCode && !student.activatedCodes?.includes(req.generatedCode)) {
          student.activatedCodes = [...(student.activatedCodes || []), req.generatedCode];
          this.saveStudent(student);
        }
      }
    }
  }

  rejectPayment(paymentId: string, reason?: string): void {
    const payments = this.getPaymentRequests();
    const req = payments.find((p) => p.id === paymentId);
    if (req) {
      req.status = 'rejected';
      req.rejectReason = reason || 'بيانات العملية غير متطابقة أو لم يصل التحويل';
      req.reviewedAt = new Date().toISOString();
      this.set(STORAGE_KEYS.PAYMENTS, payments);
    }
  }

  // --- الإعلانات ---
  getAnnouncements(): Announcement[] {
    return this.get<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
  }

  saveAnnouncement(ann: Announcement): void {
    const list = this.getAnnouncements();
    list.unshift(ann);
    this.set(STORAGE_KEYS.ANNOUNCEMENTS, list);
  }

  deleteAnnouncement(id: string): void {
    const list = this.getAnnouncements().filter((a) => a.id !== id);
    this.set(STORAGE_KEYS.ANNOUNCEMENTS, list);
  }

  // --- تصدير واستيراد قاعدة البيانات و Cloudflare D1 Schema ---
  exportData(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        platform: siteConfig.brand.name,
        teacher: siteConfig.teacher.name,
        courses: this.getCourses(),
        quizzes: this.getQuizzes(),
        students: this.getStudents(),
        payments: this.getPaymentRequests(),
        activationCodes: this.getActivationCodes(),
        announcements: this.getAnnouncements(),
      },
      null,
      2
    );
  }

  getCloudflareD1SchemaSql(): string {
    return `-- Cloudflare D1 (SQLite) Schema for ${siteConfig.brand.name}
-- Teacher: ${siteConfig.teacher.name}

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  grade TEXT NOT NULL,
  grade_label TEXT,
  level TEXT,
  price INTEGER DEFAULT 0,
  original_price INTEGER,
  is_free BOOLEAN DEFAULT 0,
  thumbnail TEXT,
  video_preview_url TEXT,
  description TEXT,
  modules_json TEXT NOT NULL,
  published BOOLEAN DEFAULT 1,
  enrolled_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  student_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  parent_phone TEXT,
  grade TEXT,
  enrolled_course_ids_json TEXT NOT NULL,
  completed_lesson_ids_json TEXT NOT NULL,
  activated_codes_json TEXT NOT NULL,
  quiz_submissions_json TEXT NOT NULL,
  joined_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activation_codes (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  course_id TEXT NOT NULL,
  course_title TEXT NOT NULL,
  assigned_student_name TEXT,
  assigned_student_phone TEXT,
  is_used BOOLEAN DEFAULT 0,
  used_by_student_id TEXT,
  used_by_student_name TEXT,
  used_by_student_phone TEXT,
  created_at TEXT NOT NULL,
  used_at TEXT
);

CREATE TABLE IF NOT EXISTS payment_requests (
  id TEXT PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  student_name TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  course_id TEXT NOT NULL,
  course_title TEXT NOT NULL,
  amount INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  sender_identifier TEXT NOT NULL,
  generated_code TEXT,
  status TEXT DEFAULT 'pending',
  submitted_at TEXT NOT NULL
);
`;
  }
}

export const storage = new StorageService();
