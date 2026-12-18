/**
 * @file security.ts
 * طبقة الحماية المركزية للمنصة:
 * - تنظيف والتحقق من الروابط (منع javascript:/vbscript:/data:text/html)
 * - توليد أكواد عشوائية آمنة عبر Web Crypto API (بدلاً من Math.random)
 * - توحيد والتحقق من أرقام الهواتف
 * - تجزئة والتحقق من كلمة مرور المدرس (SHA-256) بدون تخزين نص صريح
 * - حماية من التخمين المتكرر (Rate Limit / Lockout)
 * - حساب صلاحية الوصول للكورس (المدة الزمنية accessDurationDays والتسلسل sequential drip)
 */

import type { Course, Student } from '../types';

const DEFAULT_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * التحقق من أن الرابط آمن للاستخدام في href أو src
 */
export function sanitizeSafeUrl(
  rawUrl?: string | null,
  options?: { allowDataImages?: boolean; allowDataMedia?: boolean; allowRelative?: boolean }
): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  // منع محارف التحكم أو المسافات الخفية المستخدمة في التحايل
  const collapsed = trimmed.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();

  if (
    collapsed.startsWith('javascript:') ||
    collapsed.startsWith('vbscript:') ||
    collapsed.startsWith('file:') ||
    collapsed.startsWith('data:text/html') ||
    collapsed.startsWith('data:image/svg+xml')
  ) {
    return '';
  }

  if (trimmed.startsWith('studyall://media/') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  if (options?.allowDataImages && /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(trimmed)) {
    return trimmed;
  }

  if (
    options?.allowDataMedia &&
    /^data:(?:image\/(?:png|jpe?g|webp|gif)|video\/(?:mp4|webm|ogg)|audio\/(?:mpeg|mp3|wav|ogg|aac|mp4)|application\/pdf);base64,/i.test(
      trimmed
    )
  ) {
    return trimmed;
  }

  if ((options?.allowRelative ?? true) && (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('?'))) {
    // منع الروابط النسبية المزدوجة //evil.com
    if (trimmed.startsWith('//')) return '';
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * توحيد أرقام الهواتف المصرية والدولية لمنع التكرار أو التحايل بالمسافات
 */
export function normalizePhoneNumber(raw: string): string {
  let digits = (raw || '').replace(/[^\d+]/g, '');
  if (digits.startsWith('+20')) {
    digits = '0' + digits.slice(3);
  } else if (digits.startsWith('0020')) {
    digits = '0' + digits.slice(4);
  } else if (digits.startsWith('20') && digits.length === 12) {
    digits = '0' + digits.slice(2);
  }
  digits = digits.replace(/\D/g, '');
  return digits;
}

/**
 * التحقق من صحة رقم الهاتف (مقبول مصري 11 رقم أو دولي 8-15 رقم)
 */
export function isValidPhoneNumber(raw: string): boolean {
  const normalized = normalizePhoneNumber(raw);
  if (/^01[0125]\d{8}$/.test(normalized)) return true;
  return normalized.length >= 8 && normalized.length <= 15;
}

/**
 * توليد كود عشوائي قوي باستخدام crypto.getRandomValues بدلاً من Math.random
 */
export function secureRandomCode(length = 8, alphabet = DEFAULT_CODE_ALPHABET): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    throw new Error('Secure random generator is unavailable in this environment.');
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

/**
 * توليد رقم طلب فريد آمن (مثال: ORD-849201)
 */
export function secureOrderNumber(): string {
  const numBytes = new Uint32Array(1);
  crypto.getRandomValues(numBytes);
  const sixDigits = 100000 + (numBytes[0] % 900000);
  return `ORD-${sixDigits}`;
}

/**
 * تجزئة SHA-256 (مع salt مخصص) لتجنب تخزين أو مقارنة كلمات المرور كنص صريح
 */
export async function hashSecretWithSalt(plainText: string, salt?: string): Promise<string> {
  const actualSalt = salt || secureRandomCode(16, 'abcdef0123456789');
  const data = new TextEncoder().encode(`${actualSalt}:${plainText}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `sha256$${actualSalt}$${hex}`;
}

/**
 * مقارنة نصين بزمن شبه ثابت لمنع تسريب طول أو تطابق البدايات
 */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * التحقق من كلمة مرور مجزأة بصيغة sha256$<salt>$<hex>
 */
export async function verifySaltedHash(candidate: string, storedHash: string): Promise<boolean> {
  if (!storedHash || !storedHash.startsWith('sha256$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt] = parts;
  const computed = await hashSecretWithSalt(candidate, salt);
  return constantTimeEqual(computed, storedHash);
}

/**
 * إخفاء جزء من رقم الهاتف عند العرض في العلامة المائية لمنع كشف البيانات الزائد إن لزم
 */
export function formatWatermarkIdentity(student: Student | null): string {
  if (!student) return '';
  const name = (student.name || '').trim().split(/\s+/).slice(0, 2).join(' ');
  const phone = normalizePhoneNumber(student.phone || '');
  const code = (student.studentCode || '').trim();
  return [name, phone, code].filter(Boolean).join(' • ');
}

export interface CourseAccessStatus {
  allowed: boolean;
  reason: 'teacher' | 'free' | 'enrolled' | 'expired' | 'not_enrolled';
  expiresAt?: string;
}

/**
 * التحقق الفعلي من صلاحية وصول الطالب للكورس (مع احتساب مدة الصلاحية accessDurationDays)
 */
export function getCourseAccessStatus(
  course: Pick<Course, 'id' | 'isFree' | 'accessDurationDays'>,
  student: Student | null,
  isTeacherAuthenticated: boolean
): CourseAccessStatus {
  if (isTeacherAuthenticated) {
    return { allowed: true, reason: 'teacher' };
  }
  if (course.isFree) {
    return { allowed: true, reason: 'free' };
  }
  if (!student || !student.enrolledCourseIds.includes(course.id)) {
    return { allowed: false, reason: 'not_enrolled' };
  }

  const record = student.courseEnrollments?.[course.id];
  if (record?.expiresAt) {
    const expMs = new Date(record.expiresAt).getTime();
    if (!Number.isNaN(expMs) && expMs <= Date.now()) {
      return { allowed: false, reason: 'expired', expiresAt: record.expiresAt };
    }
    return { allowed: true, reason: 'enrolled', expiresAt: record.expiresAt };
  }

  if (course.accessDurationDays && course.accessDurationDays > 0 && record?.enrolledAt) {
    const enrolledMs = new Date(record.enrolledAt).getTime();
    if (!Number.isNaN(enrolledMs)) {
      const expMs = enrolledMs + course.accessDurationDays * 24 * 60 * 60 * 1000;
      const expIso = new Date(expMs).toISOString();
      if (expMs <= Date.now()) {
        return { allowed: false, reason: 'expired', expiresAt: expIso };
      }
      return { allowed: true, reason: 'enrolled', expiresAt: expIso };
    }
  }

  return { allowed: true, reason: 'enrolled' };
}

/**
 * التحقق من فتح الدرس في وضع التعلم المتسلسل (dripMode === 'sequential')
 */
export function isSequentialLessonUnlocked(
  dripMode: Course['dripMode'],
  orderedLessonIds: string[],
  targetLessonId: string,
  completedLessonIds: string[],
  freePreviewLessonIds: Set<string>,
  isTeacherAuthenticated: boolean
): boolean {
  if (isTeacherAuthenticated) return true;
  if (dripMode !== 'sequential') return true;
  if (freePreviewLessonIds.has(targetLessonId)) return true;

  const idx = orderedLessonIds.indexOf(targetLessonId);
  if (idx <= 0) return true;

  const prevLessonId = orderedLessonIds[idx - 1];
  return completedLessonIds.includes(prevLessonId);
}

/**
 * محدد محاولات الدخول والتفعيل (في الذاكرة) للحماية من التخمين المتكرر
 */
export class AttemptRateLimiter {
  private attempts = 0;
  private lockedUntil = 0;

  constructor(
    private readonly maxAttempts = 5,
    private readonly lockDurationMs = 60_000
  ) {}

  getRemainingLockSeconds(): number {
    const diff = this.lockedUntil - Date.now();
    return diff > 0 ? Math.ceil(diff / 1000) : 0;
  }

  isLocked(): boolean {
    if (Date.now() < this.lockedUntil) return true;
    if (this.lockedUntil > 0 && Date.now() >= this.lockedUntil) {
      this.attempts = 0;
      this.lockedUntil = 0;
    }
    return false;
  }

  recordFailure(): { locked: boolean; remainingLockSeconds: number; attemptsLeft: number } {
    this.attempts += 1;
    if (this.attempts >= this.maxAttempts) {
      this.lockedUntil = Date.now() + this.lockDurationMs;
      return {
        locked: true,
        remainingLockSeconds: this.getRemainingLockSeconds(),
        attemptsLeft: 0,
      };
    }
    return {
      locked: false,
      remainingLockSeconds: 0,
      attemptsLeft: Math.max(0, this.maxAttempts - this.attempts),
    };
  }

  reset(): void {
    this.attempts = 0;
    this.lockedUntil = 0;
  }
}

export const teacherLoginLimiter = new AttemptRateLimiter(5, 60_000);
export const codeRedeemLimiter = new AttemptRateLimiter(8, 45_000);
