/**
 * @file StudyAllCoursePlayer.tsx
 * مشغل الكورس المتجاوب للطالب والمعاينة (Mobile-first RTL):
 * - شريط علوي ثابت: العودة / إغلاق المعاينة + زر «محتوى الكورس» + عنوان الدرس والصفحة + شريط التقدم
 * - Drawer منزلق على الموبايل + Sidebar قابل للطي على الديسكتوب مع علامات الإكمال (✓)
 * - عارض ContentBlockRenderer لكافة البلوكات الـ 10 (بما فيها EXAM و FORM و FILE)
 * - شريط تنقل سفلي ثابت: «السابق»، «إكمال الصفحة»، «التالي» (ينتقل تلقائياً بين الدروس والوحدات)
 */

import React, { useMemo, useState } from 'react';
import {
  CourseWithSectionsAndLessons,
  ImtQuestion,
  StudyAllExamEntity,
  parseContentBlocks,
} from '../../types/studyall';
import { studyAllStorage } from '../../services/studyAllStorage';
import { ContentBlockRenderer } from './ContentBlockRenderer';
import { DynamicWatermark } from '../common/DynamicWatermark';
import { isSequentialLessonUnlocked } from '../../lib/security';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Lock,
  Menu,
  PlayCircle,
  X,
} from 'lucide-react';

interface StudyAllCoursePlayerProps {
  bundle: CourseWithSectionsAndLessons;
  questions: ImtQuestion[];
  isPreview?: boolean;
  canAccessAll?: boolean;
  isAccessExpired?: boolean;
  studentId?: string | null;
  studentName?: string;
  watermarkLabel?: string;
  completedLessonIds?: string[];
  initialLessonId?: string | null;
  onRequireEnroll?: () => void;
  onClose?: () => void;
}

interface FlatPageRef {
  sectionIndex: number;
  sectionId: string;
  sectionTitle: string;
  lessonIndex: number;
  lessonId: string;
  lessonTitle: string;
  isFreePreview: boolean;
  pageIndex: number;
  pageId: string;
  pageTitle: string;
  contentJson: string;
}

export const StudyAllCoursePlayer: React.FC<StudyAllCoursePlayerProps> = ({
  bundle,
  questions,
  isPreview = false,
  canAccessAll = false,
  isAccessExpired = false,
  studentId = null,
  studentName = 'طالب',
  watermarkLabel = '',
  completedLessonIds = [],
  initialLessonId = null,
  onRequireEnroll,
  onClose,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  const questionsMap = useMemo(() => {
    const map: Record<string, ImtQuestion> = {};
    questions.forEach((q) => {
      map[q.globalId] = q;
    });
    return map;
  }, [questions]);

  const examsMap = useMemo(() => {
    const map: Record<string, StudyAllExamEntity> = {};
    studyAllStorage.getExams().forEach((ex) => {
      map[ex.globalId] = ex;
    });
    return map;
  }, [bundle.course.id]);

  const sortedSections = useMemo(
    () =>
      [...bundle.sections]
        .sort((a, b) => a.section.orderIndex - b.section.orderIndex)
        .map((swl) => ({
          ...swl,
          lessons: [...swl.lessons]
            .sort((a, b) => a.lesson.orderIndex - b.lesson.orderIndex)
            .map((lwp) => ({
              ...lwp,
              pages: [...lwp.pages].sort((a, b) => a.orderIndex - b.orderIndex),
            })),
        })),
    [bundle]
  );

  const flatPages = useMemo<FlatPageRef[]>(() => {
    const arr: FlatPageRef[] = [];
    sortedSections.forEach((swl, sIdx) => {
      swl.lessons.forEach((lwp, lIdx) => {
        if (lwp.pages.length === 0) {
          arr.push({
            sectionIndex: sIdx,
            sectionId: swl.section.id,
            sectionTitle: swl.section.title,
            lessonIndex: lIdx,
            lessonId: lwp.lesson.id,
            lessonTitle: lwp.lesson.title,
            isFreePreview: lwp.lesson.isFreePreview,
            pageIndex: 0,
            pageId: `${lwp.lesson.id}-default`,
            pageTitle: lwp.lesson.title,
            contentJson: lwp.lesson.contentJson,
          });
        } else {
          lwp.pages.forEach((p, pIdx) => {
            arr.push({
              sectionIndex: sIdx,
              sectionId: swl.section.id,
              sectionTitle: swl.section.title,
              lessonIndex: lIdx,
              lessonId: lwp.lesson.id,
              lessonTitle: lwp.lesson.title,
              isFreePreview: lwp.lesson.isFreePreview,
              pageIndex: pIdx,
              pageId: p.id,
              pageTitle: p.title,
              contentJson: p.contentJson,
            });
          });
        }
      });
    });
    return arr;
  }, [sortedSections]);

  const initialIdx = useMemo(() => {
    if (!initialLessonId) return 0;
    const found = flatPages.findIndex((p) => p.lessonId === initialLessonId);
    return found >= 0 ? found : 0;
  }, [flatPages, initialLessonId]);

  const [activePageIndex, setActivePageIndex] = useState<number>(initialIdx);
  const [completedPageIds, setCompletedPageIds] = useState<string[]>(() => {
    if (!studentId || isPreview) return [];
    return studyAllStorage.getProgress(studentId, bundle.course.id)?.completedPageIds || [];
  });

  const activePage = flatPages[activePageIndex] || null;
  const activeBlocks = useMemo(
    () => (activePage ? parseContentBlocks(activePage.contentJson) : []),
    [activePage]
  );

  const orderedLessonIds = useMemo(() => {
    const seen = new Set<string>();
    const ids: string[] = [];
    flatPages.forEach((p) => {
      if (!seen.has(p.lessonId)) {
        seen.add(p.lessonId);
        ids.push(p.lessonId);
      }
    });
    return ids;
  }, [flatPages]);

  const freePreviewLessonIds = useMemo(
    () => new Set(flatPages.filter((p) => p.isFreePreview).map((p) => p.lessonId)),
    [flatPages]
  );

  const completedLessonsDerived = useMemo(() => {
    const set = new Set<string>(completedLessonIds);
    orderedLessonIds.forEach((lid) => {
      const lessonPages = flatPages.filter((fp) => fp.lessonId === lid);
      if (lessonPages.length > 0 && lessonPages.every((fp) => completedPageIds.includes(fp.pageId))) {
        set.add(lid);
      }
    });
    return Array.from(set);
  }, [completedLessonIds, completedPageIds, flatPages, orderedLessonIds]);

  const isActiveLessonSeqUnlocked = activePage
    ? isSequentialLessonUnlocked(
        bundle.course.dripMode,
        orderedLessonIds,
        activePage.lessonId,
        completedLessonsDerived,
        freePreviewLessonIds,
        isPreview
      )
    : true;

  const canViewActivePage =
    (isPreview ||
      canAccessAll ||
      bundle.course.isFree ||
      Boolean(activePage?.isFreePreview)) &&
    isActiveLessonSeqUnlocked;

  const progressPercent =
    flatPages.length > 0
      ? Math.round(
          ((isPreview ? activePageIndex + 1 : completedPageIds.length) / flatPages.length) * 100
        )
      : 0;

  const markPageComplete = (page: FlatPageRef) => {
    if (isPreview) {
      if (!completedPageIds.includes(page.pageId)) {
        setCompletedPageIds((prev) => [...prev, page.pageId]);
      }
      return;
    }
    if (studentId) {
      const updated = studyAllStorage.markPageCompleted(
        studentId,
        bundle.course.id,
        page.lessonId,
        page.pageId
      );
      setCompletedPageIds([...updated.completedPageIds]);
    } else if (!completedPageIds.includes(page.pageId)) {
      setCompletedPageIds((prev) => [...prev, page.pageId]);
    }
  };

  const goToPage = (nextIdx: number, markCurrent = false) => {
    if (markCurrent && activePage) {
      markPageComplete(activePage);
    }
    const clamped = Math.max(0, Math.min(flatPages.length - 1, nextIdx));
    setActivePageIndex(clamped);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSyllabusContent = () => (
    <div className="space-y-3">
      {sortedSections.map((swl, sIdx) => (
        <div
          key={swl.section.id}
          className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden"
        >
          <div className="px-3.5 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-primary)]">
            الوحدة {sIdx + 1}: {swl.section.title}
          </div>
          <div className="p-2 space-y-2">
            {swl.lessons.map((lwp) => (
              <div key={lwp.lesson.id} className="space-y-1">
                <div className="px-2 py-1 text-[11px] font-extrabold text-[var(--text-muted)] flex items-center justify-between gap-2">
                  <span className="truncate">{lwp.lesson.title}</span>
                  {lwp.lesson.isFreePreview && !canAccessAll && !bundle.course.isFree && (
                    <span className="text-[10px] text-emerald-500 font-bold shrink-0">
                      مجاني
                    </span>
                  )}
                </div>
                <div className="space-y-1 pr-2">
                  {flatPages
                    .map((fp, globalIdx) => ({ fp, globalIdx }))
                    .filter(({ fp }) => fp.lessonId === lwp.lesson.id)
                    .map(({ fp, globalIdx }) => {
                      const isCurrent = globalIdx === activePageIndex;
                      const isDone = completedPageIds.includes(fp.pageId);
                      const lessonOpen = isSequentialLessonUnlocked(
                        bundle.course.dripMode,
                        orderedLessonIds,
                        fp.lessonId,
                        completedLessonsDerived,
                        freePreviewLessonIds,
                        isPreview
                      );
                      const isLocked =
                        (!isPreview &&
                          !canAccessAll &&
                          !bundle.course.isFree &&
                          !fp.isFreePreview) ||
                        !lessonOpen;

                      return (
                        <button
                          key={fp.pageId}
                          type="button"
                          onClick={() => goToPage(globalIdx)}
                          className={`w-full px-3 py-2 rounded-xl text-right text-xs flex items-center gap-2 transition-colors ${
                            isCurrent
                              ? 'bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-extrabold'
                              : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          ) : isLocked ? (
                            <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                          ) : (
                            <PlayCircle className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                          )}
                          <span className="truncate">{fp.pageTitle}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col text-right">
      {/* الشريط العلوي الثابت */}
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)]">
        <div className="px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-2.5 sm:px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--color-primary)] flex items-center gap-1.5 shrink-0"
              >
                {isPreview ? <X className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                <span className="hidden sm:inline">{isPreview ? 'إغلاق المعاينة' : 'العودة'}</span>
              </button>
            )}

            {/* زر فتح Drawer محتوى الكورس على الموبايل وطي القائمة على الديسكتوب */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden px-3 py-2 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-extrabold flex items-center gap-1.5 shrink-0"
            >
              <Menu className="w-4 h-4" />
              <span>محتوى الكورس</span>
            </button>
            <button
              type="button"
              onClick={() => setDesktopSidebarOpen((v) => !v)}
              className="hidden lg:inline-flex px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--color-primary)] items-center gap-1.5 shrink-0"
            >
              <Layers className="w-4 h-4 text-[var(--color-primary)]" />
              <span>{desktopSidebarOpen ? 'إخفاء المحتوى' : 'محتوى الكورس'}</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {isPreview && (
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 text-[10px] font-extrabold shrink-0">
                    معاينة
                  </span>
                )}
                <span className="text-[11px] font-bold text-[var(--color-primary)] truncate">
                  {bundle.course.title}
                </span>
              </div>
              {activePage && (
                <h1 className="text-xs sm:text-sm font-black text-[var(--text-primary)] truncate">
                  {activePage.lessonTitle} · {activePage.pageTitle}
                </h1>
              )}
            </div>
          </div>

          {/* شريط التقدم والنسبة */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-24 md:w-32 h-2 rounded-full bg-[var(--bg-canvas)] overflow-hidden border border-[var(--border-subtle)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progressPercent}%`,
                    background: `linear-gradient(90deg, var(--color-primary), var(--color-accent))`,
                  }}
                />
              </div>
              <span className="text-xs font-mono font-bold text-[var(--text-muted)]">
                {progressPercent}%
              </span>
            </div>
            <span className="text-[11px] sm:text-xs font-mono font-bold text-[var(--text-muted)]">
              {flatPages.length > 0 ? activePageIndex + 1 : 0}/{flatPages.length}
            </span>
          </div>
        </div>
        {/* خط تقدم رفيع أسفل الشريط العلوي على الموبايل */}
        <div className="h-0.5 w-full bg-[var(--bg-canvas)] sm:hidden">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${progressPercent}%`,
              background: `linear-gradient(90deg, var(--color-primary), var(--color-accent))`,
            }}
          />
        </div>
      </header>

      {/* المحتوى + الشريط الجانبي للديسكتوب */}
      <div className="flex-1 flex flex-col lg:flex-row relative">
        {/* القائمة الجانبية على الديسكتوب */}
        {desktopSidebarOpen && (
          <aside className="hidden lg:block w-80 xl:w-96 shrink-0 bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] p-4 overflow-y-auto max-h-[calc(100vh-64px)] sticky top-16">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--border-subtle)]">
              <h3 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--color-primary)]" />
                <span>محتوى الكورس</span>
              </h3>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                {sortedSections.length} وحدات
              </span>
            </div>
            {renderSyllabusContent()}
          </aside>
        )}

        {/* مساحة العرض الرئيسية */}
        <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10 pb-28">
          {!activePage ? (
            <div className="py-16 text-center rounded-3xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] max-w-xl mx-auto">
              <Layers className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-2 opacity-60" />
              <h2 className="text-base font-extrabold text-[var(--text-primary)]">
                لا توجد صفحات مضافة في هذا الكورس بعد
              </h2>
            </div>
          ) : !canViewActivePage ? (
            <div className="py-16 px-6 text-center rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-4 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-amber-500 flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-black text-[var(--text-primary)]">
                {isAccessExpired
                  ? 'انتهت صلاحية اشتراكك في هذا الكورس'
                  : !isActiveLessonSeqUnlocked
                  ? 'أكمل الدرس السابق لفتح هذا المحتوى'
                  : 'هذا المحتوى متاح للمشتركين في الكورس'}
              </h2>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {isAccessExpired
                  ? 'انتهت مدة الوصول المحددة لاشتراكك. يمكنك تجديد الاشتراك بكود جديد لمواصلة المشاهدة.'
                  : !isActiveLessonSeqUnlocked
                  ? 'يعمل هذا الكورس بنظام التتابع — أكمل جميع صفحات الدرس السابق لفتح هذا الدرس تلقائياً.'
                  : 'قم بتفعيل كود الاشتراك الخاص بك لفتح جميع وحدات ودروس وصفحات الكورس.'}
              </p>
              {isActiveLessonSeqUnlocked && onRequireEnroll && (
                <button
                  type="button"
                  onClick={onRequireEnroll}
                  className="px-6 py-3 rounded-2xl text-white text-xs font-extrabold shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                  }}
                >
                  {isAccessExpired
                    ? 'تجديد الاشتراك بكود جديد'
                    : 'تفعيل كود الكورس أو الاشتراك الآن'}
                </button>
              )}
            </div>
          ) : (
            <div
              onContextMenu={(e) => {
                if (!isPreview && !bundle.course.isFree && !activePage.isFreePreview) {
                  e.preventDefault();
                }
              }}
              className={`max-w-3xl mx-auto space-y-6 relative ${
                !isPreview && !bundle.course.isFree && !activePage.isFreePreview
                  ? 'select-none'
                  : ''
              }`}
            >
              <div className="space-y-1 border-b border-[var(--border-subtle)] pb-4">
                <div className="text-xs font-bold text-[var(--color-primary)]">
                  {activePage.sectionTitle} · {activePage.lessonTitle}
                </div>
                <h2 dir="auto" className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                  {activePage.pageTitle}
                </h2>
              </div>

              <div className="relative">
                <ContentBlockRenderer
                  blocks={activeBlocks}
                  questionsMap={questionsMap}
                  examsMap={examsMap}
                  courseId={bundle.course.id}
                  pageId={activePage.pageId}
                  studentId={studentId}
                  studentName={studentName}
                  isPreview={isPreview}
                  showHidden={false}
                />
                {!isPreview &&
                  !bundle.course.isFree &&
                  !activePage.isFreePreview &&
                  watermarkLabel && (
                    <DynamicWatermark label={watermarkLabel} subtle />
                  )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* شريط التنقل السفلي الثابت */}
      {activePage && canViewActivePage && (
        <footer className="sticky bottom-0 z-20 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] px-3 sm:px-6 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <button
              type="button"
              disabled={activePageIndex === 0}
              onClick={() => goToPage(activePageIndex - 1)}
              className="px-3 sm:px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 flex items-center gap-1"
            >
              <ChevronRight className="w-4 h-4" />
              <span>السابق</span>
            </button>

            <button
              type="button"
              onClick={() => markPageComplete(activePage)}
              className={`px-3.5 sm:px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
                completedPageIds.includes(activePage.pageId)
                  ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                  : 'bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-emerald-500'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {completedPageIds.includes(activePage.pageId) ? 'مكتملة ✓' : 'إكمال الصفحة'}
              </span>
            </button>

            <button
              type="button"
              disabled={activePageIndex >= flatPages.length - 1}
              onClick={() => goToPage(activePageIndex + 1, true)}
              className="px-4 sm:px-5 py-2.5 rounded-xl text-white text-xs font-extrabold disabled:opacity-40 flex items-center gap-1 shadow-sm"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <span>التالي</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </footer>
      )}

      {/* Mobile Drawer لمحتوى الكورس */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-sm flex"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[86%] max-w-sm bg-[var(--bg-surface)] h-full shadow-2xl p-4 overflow-y-auto flex flex-col gap-3"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h3 className="text-sm font-black text-[var(--text-primary)]">محتوى الكورس</h3>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  التقدم: {progressPercent}% ({completedPageIds.length}/{flatPages.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-xl bg-[var(--bg-canvas)] text-[var(--text-muted)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSyllabusContent()}
          </div>
        </div>
      )}
    </div>
  );
};
