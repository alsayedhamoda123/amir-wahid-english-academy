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
  StudentGroup,
  AuditEvent,
} from '../types';
import { siteConfig, updateSiteConfig } from '../config/site';
import { parseVideoUrl } from '../lib/studyall/videoUtils';
import type { ThemePack } from '../lib/themeEngine';
import {
  codeRedeemLimiter,
  isValidPhoneNumber,
  normalizePhoneNumber,
  secureRandomCode,
} from '../lib/security';
import { studyAllStorage } from './studyAllStorage';

const STORAGE_KEYS = {
  COURSES: 'amir_english_courses_v1',
  QUIZZES: 'amir_english_quizzes_v1',
  STUDENTS: 'amir_english_students_v1',
  PAYMENTS: 'amir_english_payments_v1',
  ANNOUNCEMENTS: 'amir_english_announcements_v1',
  ACTIVATION_CODES: 'amir_english_codes_v1',
  ACTIVE_STUDENT_ID: 'amir_english_active_student_id_v1',
  GROUPS: 'amir_english_groups_v1',
  AUDIT_LOG: 'amir_english_audit_log_v1',
  CUSTOM_THEMES: 'amir_english_custom_themes_v1',
};

export const STORAGE_SCHEMA_VERSION = 4;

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
    const prefix = siteConfig.security.codePrefix || 'AW';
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
    const withHistory: PaymentRequest = {
      ...payment,
      statusHistory: payment.statusHistory?.length
        ? payment.statusHistory
        : [
            {
              status: payment.status,
              at: payment.submittedAt || new Date().toISOString(),
              actor: 'student',
              note: 'تم إنشاء طلب الاشتراك وإرساله للمراجعة',
            },
          ],
    };
    payments.unshift(withHistory);
    this.set(STORAGE_KEYS.PAYMENTS, payments);
    this.logAuditEvent('إنشاء طلب اشتراك', 'payment', `طلب ${payment.orderNumber} لكورس ${payment.courseTitle}`, 'student');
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
    req.statusHistory = [
      ...(req.statusHistory || [{ status: 'pending', at: req.submittedAt, actor: 'student', note: 'تم إرسال الطلب' }]),
      {
        status: 'approved',
        at: req.reviewedAt,
        actor: 'teacher',
        note: `تم توليد كود تفعيل (${generated.code}) وتأكيد الطلب`,
      },
    ];
    this.set(STORAGE_KEYS.PAYMENTS, payments);
    this.logAuditEvent('تأكيد دفع وتوليد كود', 'payment', `طلب ${req.orderNumber} ← كود ${generated.code}`, 'teacher');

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
      const now = new Date().toISOString();
      req.status = 'approved';
      req.reviewedAt = now;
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
      req.statusHistory = [
        ...(req.statusHistory || [{ status: 'pending', at: req.submittedAt, actor: 'student', note: 'تم إرسال الطلب' }]),
        {
          status: 'approved',
          at: now,
          actor: 'teacher',
          note: `تم اعتماد الدفع وتفعيل كورس ${req.courseTitle}`,
        },
      ];
      this.set(STORAGE_KEYS.PAYMENTS, payments);
      this.logAuditEvent('اعتماد طلب دفع', 'payment', `تم اعتماد الطلب ${req.orderNumber} للطالب ${req.studentName}`, 'teacher');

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
      const now = new Date().toISOString();
      const rejectNote = reason || 'بيانات العملية غير متطابقة أو لم يصل التحويل';
      req.status = 'rejected';
      req.rejectReason = rejectNote;
      req.reviewedAt = now;
      req.statusHistory = [
        ...(req.statusHistory || [{ status: 'pending', at: req.submittedAt, actor: 'student', note: 'تم إرسال الطلب' }]),
        {
          status: 'rejected',
          at: now,
          actor: 'teacher',
          note: `مرفوض: ${rejectNote}`,
        },
      ];
      this.set(STORAGE_KEYS.PAYMENTS, payments);
      this.logAuditEvent('رفض طلب دفع', 'payment', `طلب ${req.orderNumber} — ${rejectNote}`, 'teacher');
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
    this.logAuditEvent('نشر إعلان', 'announcement', ann.title, 'teacher');
  }

  deleteAnnouncement(id: string): void {
    const list = this.getAnnouncements().filter((a) => a.id !== id);
    this.set(STORAGE_KEYS.ANNOUNCEMENTS, list);
  }

  // --- المجموعات والفصول الدراسية ---
  getGroups(): StudentGroup[] {
    return this.get<StudentGroup[]>(STORAGE_KEYS.GROUPS, []);
  }

  saveGroup(group: StudentGroup): void {
    const list = this.getGroups();
    const idx = list.findIndex((g) => g.id === group.id);
    if (idx >= 0) {
      list[idx] = group;
    } else {
      list.unshift(group);
    }
    this.set(STORAGE_KEYS.GROUPS, list);
    this.logAuditEvent('حفظ مجموعة دراسية', 'group', `${group.name} (${group.studentIds.length} طالب)`, 'teacher');
  }

  deleteGroup(id: string): void {
    const list = this.getGroups().filter((g) => g.id !== id);
    this.set(STORAGE_KEYS.GROUPS, list);
    this.logAuditEvent('حذف مجموعة دراسية', 'group', `تم حذف المجموعة ${id}`, 'teacher');
  }

  // --- الثيمات المخصصة المستوردة ---
  getCustomThemes(): ThemePack[] {
    return this.get<ThemePack[]>(STORAGE_KEYS.CUSTOM_THEMES, []);
  }

  saveCustomTheme(theme: ThemePack): void {
    const list = this.getCustomThemes().filter((t) => t.id !== theme.id);
    list.unshift(theme);
    this.set(STORAGE_KEYS.CUSTOM_THEMES, list.slice(0, 25));
  }

  // --- سجل العمليات (Audit Log) ---
  getAuditLog(): AuditEvent[] {
    return this.get<AuditEvent[]>(STORAGE_KEYS.AUDIT_LOG, []);
  }

  logAuditEvent(
    action: string,
    category: AuditEvent['category'],
    summary: string,
    actor: AuditEvent['actor'] = 'teacher'
  ): void {
    const list = this.getAuditLog();
    const ev: AuditEvent = {
      id: `aud-${Date.now()}-${secureRandomCode(4)}`,
      action,
      category,
      summary,
      actor,
      createdAt: new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.AUDIT_LOG, [ev, ...list].slice(0, 150));
  }

  clearAuditLog(): void {
    this.set(STORAGE_KEYS.AUDIT_LOG, []);
  }

  // --- تصدير واستيراد إعدادات المنصة (Tenant Config بدون أسرار) ---
  exportTenantConfigJson(): string {
    const safeConfig = {
      ...siteConfig,
      security: {
        codePrefix: siteConfig.security.codePrefix,
        adminPortalLabel: siteConfig.security.adminPortalLabel,
      },
    };
    return JSON.stringify(
      {
        schemaVersion: STORAGE_SCHEMA_VERSION,
        type: 'tenant-config',
        exportedAt: new Date().toISOString(),
        config: safeConfig,
      },
      null,
      2
    );
  }

  previewTenantConfigImport(raw: string): {
    valid: boolean;
    error?: string;
    diffs?: Array<{ key: string; before: string; after: string }>;
    config?: Record<string, any>;
  } {
    try {
      const parsed = JSON.parse(raw);
      const cfg = parsed?.config || parsed;
      if (!cfg || typeof cfg !== 'object' || (!cfg.teacher && !cfg.brand && !cfg.theme)) {
        return { valid: false, error: 'الملف لا يحتوي على إعدادات منصة صالحة.' };
      }
      const diffs: Array<{ key: string; before: string; after: string }> = [];
      if (cfg.teacher?.name && cfg.teacher.name !== siteConfig.teacher.name) {
        diffs.push({ key: 'اسم المدرس', before: siteConfig.teacher.name, after: String(cfg.teacher.name) });
      }
      if (cfg.teacher?.subject && cfg.teacher.subject !== siteConfig.teacher.subject) {
        diffs.push({ key: 'المادة', before: siteConfig.teacher.subject, after: String(cfg.teacher.subject) });
      }
      if (cfg.brand?.name && cfg.brand.name !== siteConfig.brand.name) {
        diffs.push({ key: 'اسم الأكاديمية', before: siteConfig.brand.name, after: String(cfg.brand.name) });
      }
      if (cfg.theme?.activeThemeId && cfg.theme.activeThemeId !== siteConfig.theme.activeThemeId) {
        diffs.push({ key: 'الثيم النشط', before: siteConfig.theme.activeThemeId, after: String(cfg.theme.activeThemeId) });
      }
      if (cfg.contact?.whatsapp && cfg.contact.whatsapp !== siteConfig.contact.whatsapp) {
        diffs.push({ key: 'رقم الواتساب', before: siteConfig.contact.whatsapp, after: String(cfg.contact.whatsapp) });
      }
      return { valid: true, diffs, config: cfg };
    } catch {
      return { valid: false, error: 'تعذر قراءة ملف JSON.' };
    }
  }

  applyTenantConfigImport(cfg: Record<string, any>): void {
    // لا نسمح باستبدال hash كلمة مرور المدرس عبر استيراد الإعدادات
    const safeSecurity = {
      ...siteConfig.security,
      codePrefix: typeof cfg.security?.codePrefix === 'string' ? cfg.security.codePrefix.slice(0, 6) : siteConfig.security.codePrefix,
      adminPortalLabel:
        typeof cfg.security?.adminPortalLabel === 'string'
          ? cfg.security.adminPortalLabel.slice(0, 30)
          : siteConfig.security.adminPortalLabel,
    };
    updateSiteConfig({
      operationMode: cfg.operationMode || siteConfig.operationMode,
      theme: cfg.theme ? { ...siteConfig.theme, ...cfg.theme } : siteConfig.theme,
      featureFlags: cfg.featureFlags ? { ...siteConfig.featureFlags, ...cfg.featureFlags } : siteConfig.featureFlags,
      teacher: cfg.teacher ? { ...siteConfig.teacher, ...cfg.teacher } : siteConfig.teacher,
      brand: cfg.brand ? { ...siteConfig.brand, ...cfg.brand } : siteConfig.brand,
      payments: cfg.payments ? { ...siteConfig.payments, ...cfg.payments } : siteConfig.payments,
      contact: cfg.contact ? { ...siteConfig.contact, ...cfg.contact } : siteConfig.contact,
      security: safeSecurity,
    });
    this.logAuditEvent('استيراد إعدادات المنصة', 'config', 'تم تطبيق ملف إعدادات هوية وميزات جديد', 'teacher');
  }

  // --- النسخ الاحتياطي الكامل والاستعادة الآمنة (بدون أسرار) ---
  exportData(): string {
    const payload = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      type: 'full-backup',
      exportedAt: new Date().toISOString(),
      platform: siteConfig.brand.name,
      teacher: siteConfig.teacher.name,
      note: 'نسخة احتياطية بدون كلمة مرور الإدارة (teacherPasscodeHash مستثنى لأسباب أمنية).',
      courses: this.getCourses(),
      quizzes: this.getQuizzes(),
      students: this.getStudents(),
      groups: this.getGroups(),
      payments: this.getPaymentRequests(),
      activationCodes: this.getActivationCodes(),
      announcements: this.getAnnouncements(),
      customThemes: this.getCustomThemes(),
      config: {
        ...siteConfig,
        security: {
          codePrefix: siteConfig.security.codePrefix,
          adminPortalLabel: siteConfig.security.adminPortalLabel,
        },
      },
    };
    this.logAuditEvent('تصدير نسخة احتياطية', 'backup', `تم تصدير ${payload.courses.length} كورس و ${payload.students.length} طالب`, 'teacher');
    return JSON.stringify(payload, null, 2);
  }

  previewBackup(raw: string): {
    valid: boolean;
    error?: string;
    summary?: {
      exportedAt: string;
      schemaVersion: number;
      courses: number;
      quizzes: number;
      students: number;
      groups: number;
      payments: number;
      codes: number;
      announcements: number;
    };
    payload?: Record<string, any>;
  } {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.courses)) {
        return { valid: false, error: 'صيغة النسخة الاحتياطية غير صالحة أو مفقودة.' };
      }
      return {
        valid: true,
        payload: parsed,
        summary: {
          exportedAt: String(parsed.exportedAt || ''),
          schemaVersion: Number(parsed.schemaVersion || 1),
          courses: Array.isArray(parsed.courses) ? parsed.courses.length : 0,
          quizzes: Array.isArray(parsed.quizzes) ? parsed.quizzes.length : 0,
          students: Array.isArray(parsed.students) ? parsed.students.length : 0,
          groups: Array.isArray(parsed.groups) ? parsed.groups.length : 0,
          payments: Array.isArray(parsed.payments) ? parsed.payments.length : 0,
          codes: Array.isArray(parsed.activationCodes) ? parsed.activationCodes.length : 0,
          announcements: Array.isArray(parsed.announcements) ? parsed.announcements.length : 0,
        },
      };
    } catch {
      return { valid: false, error: 'تعذر تحليل ملف JSON للنسخة الاحتياطية.' };
    }
  }

  restoreBackup(payload: Record<string, any>): void {
    if (Array.isArray(payload.courses)) this.set(STORAGE_KEYS.COURSES, payload.courses);
    if (Array.isArray(payload.quizzes)) this.set(STORAGE_KEYS.QUIZZES, payload.quizzes);
    if (Array.isArray(payload.students)) this.set(STORAGE_KEYS.STUDENTS, payload.students);
    if (Array.isArray(payload.groups)) this.set(STORAGE_KEYS.GROUPS, payload.groups);
    if (Array.isArray(payload.payments)) this.set(STORAGE_KEYS.PAYMENTS, payload.payments);
    if (Array.isArray(payload.activationCodes)) this.set(STORAGE_KEYS.ACTIVATION_CODES, payload.activationCodes);
    if (Array.isArray(payload.announcements)) this.set(STORAGE_KEYS.ANNOUNCEMENTS, payload.announcements);
    if (Array.isArray(payload.customThemes)) this.set(STORAGE_KEYS.CUSTOM_THEMES, payload.customThemes);
    if (payload.config && typeof payload.config === 'object') {
      this.applyTenantConfigImport(payload.config);
    }
    this.logAuditEvent('استعادة نسخة احتياطية', 'backup', `تم استعادة البيانات بنجاح (إصدار ${payload.schemaVersion || 1})`, 'teacher');
  }

  getStorageDiagnostics(): {
    schemaVersion: number;
    totalBytes: number;
    keysCount: number;
    quotaEstimateBytes: number;
    records: {
      courses: number;
      quizzes: number;
      students: number;
      groups: number;
      payments: number;
      codes: number;
      announcements: number;
      auditEvents: number;
      customThemes: number;
    };
  } {
    let totalBytes = 0;
    let keysCount = 0;
    try {
      keysCount = localStorage.length;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) {
          const v = localStorage.getItem(k) || '';
          totalBytes += (k.length + v.length) * 2;
        }
      }
    } catch {
      // ignore
    }
    return {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      totalBytes,
      keysCount,
      quotaEstimateBytes: 5 * 1024 * 1024,
      records: {
        courses: this.getCourses().length,
        quizzes: this.getQuizzes().length,
        students: this.getStudents().length,
        groups: this.getGroups().length,
        payments: this.getPaymentRequests().length,
        codes: this.getActivationCodes().length,
        announcements: this.getAnnouncements().length,
        auditEvents: this.getAuditLog().length,
        customThemes: this.getCustomThemes().length,
      },
    };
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
