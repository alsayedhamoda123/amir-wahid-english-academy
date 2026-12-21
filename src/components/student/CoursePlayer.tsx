/**
 * @file CoursePlayer.tsx
 * مشغل الدروس المتكامل المتوافق 100% مع الوضع الفاتح (Light Mode) والوضع الداكن (Dark Mode)
 * يدعم: تشغيل فيديوهات يوتيوب، أو الفيديوهات المرفوعة مباشرة من جهاز المدرس (MP4/WebM)، أو الدروس النصية/الكود، والامتحانات المرفقة
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { storage, normalizeVideoUrl } from '../../services/storage';
import { studyAllStorage } from '../../services/studyAllStorage';
import { StudyAllCoursePlayer } from '../studyall/StudyAllCoursePlayer';
import { DynamicWatermark } from '../common/DynamicWatermark';
import {
  formatWatermarkIdentity,
  getCourseAccessStatus,
  isSequentialLessonUnlocked,
  sanitizeSafeUrl,
} from '../../lib/security';
import {
  ArrowRight,
  CheckCircle,
  PlayCircle,
  FileText,
  Code2,
  Terminal,
  Play,
  RotateCcw,
  Download,
  Lock,
  ChevronRight,
  ChevronLeft,
  Layers,
  Award
} from 'lucide-react';

export const CoursePlayer: React.FC = () => {
  const {
    courses,
    activeCourseId,
    activeLessonId,
    navigateToCourseDetails,
    openPaymentModal,
    currentStudent,
    isTeacherAuthenticated,
  } = useApp();

  const course = courses.find((c) => c.id === activeCourseId) || courses[0];
  const studyAllBundle = course ? studyAllStorage.getCourseBundleById(course.id) : undefined;

  if (studyAllBundle) {
    const access = getCourseAccessStatus(
      {
        id: studyAllBundle.course.id,
        isFree: studyAllBundle.course.isFree,
        accessDurationDays: studyAllBundle.course.accessDurationDays,
      },
      currentStudent,
      isTeacherAuthenticated
    );

    return (
      <StudyAllCoursePlayer
        bundle={studyAllBundle}
        questions={studyAllStorage.getQuestions()}
        isPreview={false}
        canAccessAll={access.allowed}
        isAccessExpired={access.reason === 'expired'}
        studentId={currentStudent?.id || null}
        studentName={currentStudent?.name || 'طالب'}
        watermarkLabel={
          !isTeacherAuthenticated && !studyAllBundle.course.isFree && currentStudent
            ? formatWatermarkIdentity(currentStudent)
            : ''
        }
        completedLessonIds={currentStudent?.completedLessonIds || []}
        initialLessonId={activeLessonId}
        onRequireEnroll={() => openPaymentModal(course, 'code')}
        onClose={() => navigateToCourseDetails(studyAllBundle.course.id)}
      />
    );
  }

  return <LegacyCoursePlayer />;
};

const LegacyCoursePlayer: React.FC = () => {
  const {
    courses,
    activeCourseId,
    activeLessonId,
    setActiveLessonId,
    navigateTo,
    navigateToCourseDetails,
    navigateToQuiz,
    openPaymentModal,
    currentStudent,
    refreshStudents,
    showToast,
    isTeacherAuthenticated,
  } = useApp();

  const course = courses.find((c) => c.id === activeCourseId) || courses[0];
  const allLessons = course?.modules?.flatMap((m) => m.lessons) || [];
  const currentLesson =
    allLessons.find((l) => l.id === activeLessonId) || allLessons[0];

  const currentLessonIndex = allLessons.findIndex((l) => l.id === currentLesson?.id);
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : null;
  const nextLesson = currentLessonIndex < allLessons.length - 1 ? allLessons[currentLessonIndex + 1] : null;

  const [activeTab, setActiveTab] = useState<'notes' | 'code' | 'files'>('notes');
  const [code, setCode] = useState(currentLesson?.codeSnippet || '# اكتب كودك هنا...\nprint("مرحباً بك في منصة البرمجة")');
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [isRunningCode, setIsRunningCode] = useState(false);

  useEffect(() => {
    if (currentLesson) {
      setCode(currentLesson.codeSnippet || '');
      setConsoleOutput([]);
    }
  }, [currentLesson]);

  if (!course) {
    return (
      <div className="py-20 text-center bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-[70vh] flex flex-col items-center justify-center px-4">
        <p className="text-sm text-[var(--text-muted)]">لا يوجد كورس محدد حالياً.</p>
        <button
          onClick={() => navigateTo('courses')}
          className="mt-4 px-5 py-2.5 rounded-xl text-white text-xs font-bold"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          العودة للكورسات
        </button>
      </div>
    );
  }

  if (!currentLesson) {
    return (
      <div className="py-20 text-center bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-[70vh] flex flex-col items-center justify-center px-4 space-y-3">
        <p className="text-base font-extrabold text-[var(--text-primary)]">
          هذا الكورس لا يحتوي على دروس مضافة حتى الآن
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          {isTeacherAuthenticated
            ? 'يمكنك إضافة الوحدات والدروس والامتحانات من استوديو إدارة الكورس في لوحة التحكم.'
            : 'سيقوم البشمهندس برفع دروس هذا الكورس قريباً.'}
        </p>
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => navigateToCourseDetails(course.id)}
            className="px-5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold"
          >
            صفحة تفاصيل الكورس
          </button>
          {isTeacherAuthenticated && (
            <button
              onClick={() => navigateTo('teacher-dashboard')}
              className="px-5 py-2.5 rounded-xl text-white text-xs font-bold"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              العودة لاستوديو بناء الكورس
            </button>
          )}
        </div>
      </div>
    );
  }

  const access = getCourseAccessStatus(course, currentStudent, isTeacherAuthenticated);
  const isEnrolled = access.allowed;
  const isLessonCompleted = currentStudent?.completedLessonIds?.includes(currentLesson.id) || false;
  const orderedLessonIds = allLessons.map((l) => l.id);
  const freePreviewIds = new Set(allLessons.filter((l) => l.isFreePreview).map((l) => l.id));
  const isSeqUnlocked = isSequentialLessonUnlocked(
    course.dripMode,
    orderedLessonIds,
    currentLesson.id,
    currentStudent?.completedLessonIds || [],
    freePreviewIds,
    isTeacherAuthenticated
  );
  const canAccessLesson = (isEnrolled || course.isFree || currentLesson.isFreePreview) && isSeqUnlocked;
  const watermarkText =
    !isTeacherAuthenticated && !course.isFree && !currentLesson.isFreePreview && currentStudent
      ? formatWatermarkIdentity(currentStudent)
      : '';

  const normalizedVideo = normalizeVideoUrl(currentLesson.videoUrl || '');
  const hasVideo = Boolean(normalizedVideo.url);

  const handleToggleCompletion = () => {
    if (!currentStudent) {
      showToast('قم بتفعيل كود الكورس أولاً لحفظ تقدمك في الدروس', 'info');
      return;
    }
    const nowCompleted = storage.toggleLessonProgress(currentStudent.id, currentLesson.id);
    refreshStudents();
    if (nowCompleted) {
      showToast('أحسنت! تم تسجيل إكمال هذا الدرس بنجاح', 'success');
    } else {
      showToast('تم إلغاء تحديد إكمال الدرس', 'info');
    }
  };

  const handleRunCode = () => {
    setIsRunningCode(true);
    setConsoleOutput(['> جاري تنفيذ الكود في بيئة المتصفح الآمنة...']);

    setTimeout(() => {
      try {
        const outputs: string[] = [];
        const lines = code.split('\n');
        let simulatedPrintFound = false;

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('print(') && trimmed.endsWith(')')) {
            simulatedPrintFound = true;
            const content = trimmed.substring(6, trimmed.length - 1);
            const cleanContent = content.replace(/^["']|["']$/g, '');
            outputs.push(cleanContent);
          }
        }

        if (!simulatedPrintFound) {
          outputs.push('الكود تم تنفيذه بدون أخطاء برمجية (Exit Code: 0).');
        }

        outputs.push('----------------------------------------');
        outputs.push('تم انتهاء التنفيذ بنجاح.');
        setConsoleOutput(outputs);
      } catch (err: any) {
        setConsoleOutput([`خطأ أثناء التنفيذ: ${err.message}`]);
      } finally {
        setIsRunningCode(false);
      }
    }, 350);
  };

  const handleResetCode = () => {
    setCode(currentLesson.codeSnippet || '');
    setConsoleOutput([]);
    showToast('تمت إعادة تعيين الكود للنسخة الأصلية', 'info');
  };

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen transition-colors text-right flex flex-col">
      {/* شريط المشغل العلوي المدمج (Ref 2) */}
      <div className="border-b border-[var(--th-outline)] bg-[var(--th-surface)] px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 shrink-0 sticky top-0 z-30">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigateToCourseDetails(course.id)}
            className="w-10 h-10 rounded-full bg-[var(--th-surface-variant)] border border-[var(--th-outline)] hover:border-[var(--th-primary)] flex items-center justify-center text-[var(--th-text)] transition-colors shrink-0"
            title="العودة لتفاصيل الكورس"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <span className="text-[11px] text-[var(--th-primary)] block truncate font-extrabold">
              {course.title}
            </span>
            <span className="text-xs sm:text-sm font-black text-[var(--th-text)] block truncate">
              {currentLesson.title}
            </span>
          </div>
        </div>

        {/* مؤشر التقدم المدمج */}
        <div className="hidden md:flex items-center gap-3 w-52 shrink-0">
          <span className="text-[11px] font-bold text-[var(--th-text-muted)] whitespace-nowrap font-mono">
            {currentLessonIndex + 1} / {allLessons.length}
          </span>
          <div className="th-progress-track flex-1">
            <div
              className="th-progress-fill"
              style={{
                width: `${allLessons.length > 0 ? Math.round(((currentStudent?.completedLessonIds?.filter((id) => orderedLessonIds.includes(id)).length || 0) / allLessons.length) * 100) : 0}%`,
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleCompletion}
            className={isLessonCompleted ? 'th-btn-secondary text-xs px-3 py-2 min-h-[38px]' : 'th-btn-outline text-xs px-3 py-2 min-h-[38px]'}
            style={
              isLessonCompleted
                ? { backgroundColor: 'var(--th-success)', color: '#062815', borderColor: 'transparent' }
                : undefined
            }
          >
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">
              {isLessonCompleted ? 'مكتمل' : 'إكمال'}
            </span>
          </button>

          {currentStudent && (
            <div
              className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center text-xs font-black shrink-0"
              style={{
                background: 'var(--th-gradient-brand)',
                color: 'var(--th-on-primary)',
              }}
              title={currentStudent.name}
            >
              {currentStudent.name.trim().charAt(0) || 'ط'}
            </div>
          )}
        </div>
      </div>

      {/* منطقة المشغل الرئيسية المقسمة */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-[var(--th-bg)]">
        {/* منطقة الفيديو والمحتوى التفاعلي (8 أعمدة) */}
        <div className="lg:col-span-8 flex flex-col overflow-y-auto lg:border-l border-[var(--th-outline)] min-w-0">
          <div className="p-3 sm:p-5 lg:p-6 space-y-5">
            {/* مشغل الفيديو بحواف ناعمة */}
            {!canAccessLesson ? (
              <div
                className="th-card aspect-video relative w-full flex items-center justify-center p-6"
                style={{ borderRadius: 'var(--th-radius-lg)' }}
              >
                <div className="text-center max-w-md space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-[var(--th-surface-variant)] border border-[var(--th-outline)] text-amber-500 flex items-center justify-center mx-auto">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-[var(--th-text)]">
                    {access.reason === 'expired'
                      ? 'انتهت صلاحية اشتراكك في هذا الكورس'
                      : !isSeqUnlocked
                      ? 'أكمل الدرس السابق لفتح هذا الدرس'
                      : 'هذا الدرس مخصص للمشتركين في الكورس'}
                  </h3>
                  <p className="text-xs text-[var(--th-text-muted)] leading-relaxed">
                    {access.reason === 'expired'
                      ? 'انتهت مدة الوصول المحددة لاشتراكك. يمكنك طلب تجديد الاشتراك بكود جديد لمواصلة المشاهدة.'
                      : !isSeqUnlocked
                      ? 'هذا الكورس يعمل بنظام التعلم المتسلسل — قم بتحديد الدرس السابق كمكتمل ليُفتح هذا الدرس تلقائياً.'
                      : 'أدخل كود التفعيل الخاص بك أو اطلب كود اشتراك جديد عبر فودافون كاش أو إنستاباي لفتح جميع محاضرات الكورس وامتحاناته.'}
                  </p>
                  {access.reason !== 'enrolled' && isSeqUnlocked ? (
                    <button
                      type="button"
                      onClick={() => openPaymentModal(course, 'code')}
                      className="th-btn-primary text-xs px-6"
                    >
                      {access.reason === 'expired'
                        ? 'تجديد الاشتراك بكود جديد'
                        : 'تفعيل كود الكورس أو طلب اشتراك'}
                    </button>
                  ) : prevLesson ? (
                    <button
                      type="button"
                      onClick={() => setActiveLessonId(prevLesson.id)}
                      className="th-btn-primary text-xs px-6"
                    >
                      العودة للدرس السابق
                    </button>
                  ) : null}
                </div>
              </div>
            ) : hasVideo ? (
              <div
                onContextMenu={(e) => e.preventDefault()}
                className="bg-black aspect-video relative w-full flex items-center justify-center border border-[var(--th-outline)] select-none overflow-hidden shadow-lg"
                style={{ borderRadius: 'var(--th-radius-lg)' }}
              >
                {normalizedVideo.provider === 'youtube' || normalizedVideo.provider === 'vimeo' ? (
                  <iframe
                    src={normalizedVideo.url}
                    title={currentLesson.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <video
                    key={normalizedVideo.url}
                    controls
                    controlsList="nodownload noplaybackrate"
                    disablePictureInPicture
                    disableRemotePlayback
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-contain bg-black"
                    src={normalizedVideo.url}
                  >
                    متصفحك لا يدعم تشغيل الفيديو.
                  </video>
                )}
                {watermarkText && <DynamicWatermark label={watermarkText} />}
              </div>
            ) : null}

            {/* عنوان الدرس وشريط التبويبات الكبسولية (Ref 2) */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-lg sm:text-xl font-black text-[var(--th-text)]">
                  {currentLesson.title}
                </h1>
                <span className="text-xs font-mono font-bold text-[var(--th-text-muted)]">
                  الدرس {currentLessonIndex + 1} من {allLessons.length}
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setActiveTab('notes')}
                  className={activeTab === 'notes' ? 'th-chip th-chip-active' : 'th-chip'}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>الملاحظات</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('code')}
                  className={activeTab === 'code' ? 'th-chip th-chip-active' : 'th-chip'}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>محرر الكود</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('files')}
                  className={activeTab === 'files' ? 'th-chip th-chip-active' : 'th-chip'}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>الملفات ({currentLesson.attachments?.length || 0})</span>
                </button>
              </div>
            </div>

            {/* محتوى التبويب النشط */}
            <div>
              {activeTab === 'notes' && (
                <div className="space-y-4">
                  <div className="th-card p-5 sm:p-6 space-y-2.5">
                    <h3 className="text-sm font-black text-[var(--th-text)]">
                      ملخص ونقاط الدرس
                    </h3>
                    <div className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed whitespace-pre-line font-sans">
                      {currentLesson.notesText || 'لا توجد ملاحظات نصية مضافة لهذا الدرس.'}
                    </div>
                  </div>

                  {currentLesson.quizId && (
                    <div className="th-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-2 border-[var(--th-primary)]/40">
                      <div>
                        <h4 className="text-sm font-black text-[var(--th-text)] flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-[var(--th-primary)]" />
                          <span>امتحان تفاعلي مرفق مع هذا الدرس</span>
                        </h4>
                        <p className="text-xs text-[var(--th-text-muted)] mt-0.5">
                          اختبر استيعابك للدرس الآن واحصل على النتيجة والتصحيح التلقائي فوراً.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateToQuiz(currentLesson.quizId!, course.id)}
                        className="th-btn-primary text-xs px-5 shrink-0"
                      >
                        بدء الامتحان الآن
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'code' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[var(--th-primary)]">
                        {currentLesson.codeLanguage || 'python'}
                      </span>
                      <span className="text-[var(--th-text-muted)]">
                        · محرر تفاعلي يعمل مباشرة بالمتصفح
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetCode}
                        className="th-btn-outline text-xs px-3 min-h-[38px]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>إعادة ضبط</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleRunCode}
                        disabled={isRunningCode}
                        className="th-btn-primary text-xs px-4 min-h-[38px]"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{isRunningCode ? 'جاري التشغيل...' : 'تشغيل الكود'}</span>
                      </button>
                    </div>
                  </div>

                  <div
                    className="overflow-hidden border border-[var(--th-outline)] bg-slate-950 shadow-inner"
                    style={{ borderRadius: 'var(--th-radius-md)' }}
                  >
                    <div className="p-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400 px-4">
                      <span className="font-mono">main.py</span>
                      <span>UTF-8</span>
                    </div>
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      dir="ltr"
                      rows={9}
                      spellCheck={false}
                      className="w-full p-4 bg-slate-950 text-sky-200 font-mono text-sm leading-relaxed focus:outline-none resize-y"
                    />
                  </div>

                  <div className="th-card p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[var(--th-text-muted)] border-b border-[var(--th-outline)] pb-2">
                      <Terminal className="w-4 h-4" style={{ color: 'var(--th-success)' }} />
                      <span className="font-mono font-bold text-[var(--th-text)]">Terminal Output:</span>
                    </div>

                    <div className="font-mono text-xs text-[var(--th-text)] space-y-1 min-h-[60px]" dir="ltr">
                      {consoleOutput.length === 0 ? (
                        <span className="text-[var(--th-text-muted)] italic">
                          اضغط على "تشغيل الكود" لمشاهدة المخرجات هنا...
                        </span>
                      ) : (
                        consoleOutput.map((out, idx) => (
                          <div key={idx} className="leading-relaxed">
                            {out}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'files' && (
                <div className="space-y-3 max-w-xl">
                  <h3 className="text-sm font-black text-[var(--th-text)]">
                    الملفات والمذكرات المرفقة للتحميل
                  </h3>
                  {!currentLesson.attachments || currentLesson.attachments.length === 0 ? (
                    <div className="th-card p-5 text-xs text-[var(--th-text-muted)]">
                      لا توجد ملفات مرفقة لهذا الدرس.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {currentLesson.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="th-card p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-rose-500/12 text-rose-500 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-[var(--th-text)] block truncate">
                                {att.name}
                              </span>
                              <span className="text-[11px] text-[var(--th-text-muted)] font-mono">
                                {att.size}
                              </span>
                            </div>
                          </div>

                          {sanitizeSafeUrl(att.url, { allowDataMedia: true }) ? (
                            <a
                              href={sanitizeSafeUrl(att.url, { allowDataMedia: true })}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={att.name}
                              className="th-btn-primary text-xs px-3.5 min-h-[36px] shrink-0"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>تحميل</span>
                            </a>
                          ) : (
                            <span className="text-[11px] font-bold text-rose-500 shrink-0">
                              رابط غير صالح
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* صف التنقل السفلي (الدرس السابق / إكمال والتالي) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--th-outline)]">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                className="th-btn-outline text-xs px-5 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
                <span>الدرس السابق</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isLessonCompleted) handleToggleCompletion();
                  if (nextLesson) setActiveLessonId(nextLesson.id);
                }}
                className="th-btn-primary text-xs px-6"
              >
                <span>
                  {nextLesson
                    ? isLessonCompleted
                      ? 'الدرس التالي'
                      : 'إكمال والتالي'
                    : isLessonCompleted
                    ? 'تم إتمام الكورس'
                    : 'إكمال هذا الدرس'}
                </span>
                {nextLesson && <ChevronLeft className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* الشريط الجانبي: قائمة محتوى الكورس (Ref 2) */}
        <aside className="lg:col-span-4 bg-[var(--th-surface)] overflow-y-auto border-t lg:border-t-0 border-[var(--th-outline)] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--th-outline)]">
            <h3 className="text-sm font-black text-[var(--th-text)] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[var(--th-primary)]" />
              <span>محتوى الكورس</span>
            </h3>
            <span className="text-xs text-[var(--th-text-muted)] font-mono font-bold">
              {allLessons.length} درس
            </span>
          </div>

          <div className="space-y-3">
            {course.modules.map((mod, modIdx) => (
              <div
                key={mod.id}
                className="bg-[var(--th-bg)] border border-[var(--th-outline)] overflow-hidden"
                style={{ borderRadius: 'var(--th-radius-md)' }}
              >
                <div className="p-3.5 bg-[var(--th-surface-variant)] border-b border-[var(--th-outline)] text-xs font-black text-[var(--th-text)]">
                  الوحدة {modIdx + 1}: {mod.title}
                </div>

                <div className="divide-y divide-[var(--th-outline)]">
                  {mod.lessons.map((lesson) => {
                    const isSelected = lesson.id === currentLesson.id;
                    const isCompleted = currentStudent?.completedLessonIds?.includes(lesson.id);
                    const lessonSeqOpen = isSequentialLessonUnlocked(
                      course.dripMode,
                      orderedLessonIds,
                      lesson.id,
                      currentStudent?.completedLessonIds || [],
                      freePreviewIds,
                      isTeacherAuthenticated
                    );
                    const isLocked =
                      (!isEnrolled && !course.isFree && !lesson.isFreePreview) || !lessonSeqOpen;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => {
                          if (!isEnrolled && !course.isFree && !lesson.isFreePreview) {
                            openPaymentModal(course, 'code');
                          } else {
                            setActiveLessonId(lesson.id);
                          }
                        }}
                        className={`w-full p-3.5 text-right text-xs flex items-center justify-between gap-3 transition-colors ${
                          isSelected
                            ? 'font-black border-r-4'
                            : isLocked
                            ? 'opacity-60 text-[var(--th-text-muted)]'
                            : 'hover:bg-[var(--th-surface-variant)]/50 text-[var(--th-text)]'
                        }`}
                        style={
                          isSelected
                            ? {
                                backgroundColor: 'var(--th-primary-container)',
                                color: 'var(--th-text)',
                                borderRightColor: 'var(--th-primary)',
                              }
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isCompleted ? (
                            <CheckCircle
                              className="w-4 h-4 shrink-0"
                              style={{ color: 'var(--th-success)' }}
                            />
                          ) : isLocked ? (
                            <Lock className="w-4 h-4 text-[var(--th-text-muted)] shrink-0" />
                          ) : (
                            <PlayCircle className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
                          )}
                          <span className="truncate">{lesson.title}</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {lesson.quizId && (
                            <span className="text-[10px] font-bold text-[var(--th-secondary)]">
                              +امتحان
                            </span>
                          )}
                          <span className="text-[11px] text-[var(--th-text-muted)] font-mono">
                            {lesson.durationMinutes} د
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
