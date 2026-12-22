/**
 * @file seedEnglishPlatform.ts
 * محرك التهيئة الذكي (Idempotent Seed) لتحميل الـ 12 كورساً كاملةً + بنك الأسئلة العالمي + الـ 12 امتحاناً
 * مرة واحدة فقط عند أول تشغيل (بمفتاح إصدار `amir_english_seed_v1`) دون المساس بتعديلات المدرس لاحقاً.
 */

import { studyAllStorage } from '../../services/studyAllStorage';
import { primaryCourses } from './primaryCourses';
import { prepCourses } from './prepCourses';
import { secondaryCourses } from './secondaryCourses';
import type { BuiltEnglishCourse } from './builders';

export const ENGLISH_SEED_VERSION_KEY = 'amir_english_seed_version_v1';
export const CURRENT_ENGLISH_SEED_VERSION = '2026.2';

export const ALL_ENGLISH_COURSES: BuiltEnglishCourse[] = [
  ...primaryCourses,
  ...prepCourses,
  ...secondaryCourses,
];

export function seedEnglishPlatformIfNeeded(force = false): boolean {
  try {
    const installedVersion = localStorage.getItem(ENGLISH_SEED_VERSION_KEY);
    const existingBundles = studyAllStorage.getCourseBundles();
    if (!force && installedVersion === CURRENT_ENGLISH_SEED_VERSION && existingBundles.length > 0) {
      return false;
    }

    const allQuestions = ALL_ENGLISH_COURSES.flatMap((c) => c.questions);
    studyAllStorage.saveQuestionsBulk(allQuestions);

    // Save courses in reverse order so Prim 1 -> Sec 3 or Sec 3 -> Prim 1 displays cleanly (unshift puts newest first)
    const orderedForDisplay = [...ALL_ENGLISH_COURSES].reverse();
    orderedForDisplay.forEach((built) => {
      studyAllStorage.saveCourseBundle(built.bundle);
      studyAllStorage.saveExam(built.exam);
    });

    localStorage.setItem(ENGLISH_SEED_VERSION_KEY, CURRENT_ENGLISH_SEED_VERSION);
    return true;
  } catch {
    return false;
  }
}
