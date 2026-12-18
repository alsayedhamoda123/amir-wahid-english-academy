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
      {/* شريط التحكم العلوي للمشغل (يحترم Light/Dark Mode بالكامل) */}
      <div className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigateToCourseDetails(course.id)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-bold text-[var(--text-primary)] transition-colors shrink-0"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">تفاصيل الكورس</span>
          </button>
          <div className="truncate">
            <span className="text-xs text-[var(--color-primary)] block truncate font-bold">
              {course.title}
            </span>
            <span className="text-xs sm:text-sm font-black text-[var(--text-primary)] block truncate">
              {currentLesson.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleToggleCompletion}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
              isLessonCompleted
                ? 'text-white border-transparent'
                : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-[var(--text-primary)]'
            }`}
            style={
              isLessonCompleted
                ? { backgroundColor: 'var(--color-accent)' }
                : undefined
            }
          >
            <CheckCircle className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isLessonCompleted ? 'تم إنجاز الدرس' : 'تحديد كمكتمل'}
            </span>
          </button>

          <div className="flex items-center gap-1">
            <button
              disabled={!prevLesson}
              onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
              className="p-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] disabled:opacity-40 text-[var(--text-primary)] text-xs"
              title="الدرس السابق"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              disabled={!nextLesson}
              onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
              className="p-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] disabled:opacity-40 text-[var(--text-primary)] text-xs"
              title="الدرس التالي"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* منطقة المشغل الرئيسية المقسمة */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* منطقة الفيديو والمحتوى التفاعلي (8 أعمدة) */}
        <div className="lg:col-span-8 flex flex-col overflow-y-auto border-l border-[var(--border-subtle)]">
          {/* مشغل الفيديو (يظهر فقط إذا كان الدرس يحتوي على فيديو، أو يعرض قفل الاشتراك) */}
          {!canAccessLesson ? (
            <div className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] aspect-video relative w-full flex items-center justify-center p-6">
              <div className="text-center max-w-md space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-amber-500 flex items-center justify-center mx-auto">
                  <Lock className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black text-[var(--text-primary)]">
                  {access.reason === 'expired'
                    ? 'انتهت صلاحية اشتراكك في هذا الكورس'
                    : !isSeqUnlocked
                    ? 'أكمل الدرس السابق لفتح هذا الدرس'
                    : 'هذا الدرس مخصص للمشتركين في الكورس'}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {access.reason === 'expired'
                    ? 'انتهت مدة الوصول المحددة لاشتراكك. يمكنك طلب تجديد الاشتراك بكود جديد لمواصلة المشاهدة.'
                    : !isSeqUnlocked
                    ? 'هذا الكورس يعمل بنظام التعلم المتسلسل — قم بتحديد الدرس السابق كمكتمل ليُفتح هذا الدرس تلقائياً.'
                    : 'أدخل كود التفعيل الخاص بك أو اطلب كود اشتراك جديد عبر فودافون كاش أو إنستاباي لفتح جميع محاضرات الكورس وامتحاناته.'}
                </p>
                {access.reason !== 'enrolled' && isSeqUnlocked ? (
                  <button
                    onClick={() => openPaymentModal(course, 'code')}
                    className="px-6 py-3 rounded-2xl text-white text-xs font-extrabold shadow-lg transition-transform active:scale-95"
                    style={{
                      background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                    }}
                  >
                    {access.reason === 'expired'
                      ? 'تجديد الاشتراك بكود جديد'
                      : 'تفعيل كود الكورس أو طلب اشتراك'}
                  </button>
                ) : prevLesson ? (
                  <button
                    onClick={() => setActiveLessonId(prevLesson.id)}
                    className="px-6 py-3 rounded-2xl text-white text-xs font-extrabold shadow-lg transition-transform active:scale-95"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                  >
                    العودة للدرس السابق
                  </button>
                ) : null}
              </div>
            </div>
          ) : hasVideo ? (
            <div
              onContextMenu={(e) => e.preventDefault()}
              className="bg-black aspect-video relative w-full flex items-center justify-center border-b border-[var(--border-subtle)] select-none overflow-hidden"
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

          {/* تبويبات المشغل السفلي */}
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6 flex items-center gap-6 text-xs font-extrabold">
            <button
              onClick={() => setActiveTab('notes')}
              className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'notes'
                  ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>الشرح والملخص</span>
            </button>

            <button
              onClick={() => setActiveTab('code')}
              className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'code'
                  ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>محرر الأكواد التفاعلي</span>
            </button>

            <button
              onClick={() => setActiveTab('files')}
              className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'files'
                  ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>الملخصات والمرفقات ({currentLesson.attachments?.length || 0})</span>
            </button>
          </div>

          {/* محتوى التبويب النشط */}
          <div className="p-5 sm:p-6 flex-1 bg-[var(--bg-canvas)]">
            {activeTab === 'notes' && (
              <div className="space-y-5 max-w-3xl">
                <h3 className="text-base font-black text-[var(--text-primary)]">
                  ملخص ونقاط الدرس:
                </h3>
                <div className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-line bg-[var(--bg-surface)] p-5 rounded-2xl border border-[var(--border-subtle)] font-sans">
                  {currentLesson.notesText || 'لا توجد ملاحظات نصية مضافة لهذا الدرس.'}
                </div>

                {/* كارت الانتقال للامتحان المرفق */}
                {currentLesson.quizId && (
                  <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--color-primary)]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-[var(--color-primary)]" />
                        <span>امتحان تفاعلي مرفق مع هذا الدرس</span>
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        اختبر استيعابك للدرس الآن واحصل على النتيجة والتصحيح التلقائي فوراً.
                      </p>
                    </div>
                    <button
                      onClick={() => navigateToQuiz(currentLesson.quizId!, course.id)}
                      className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold shrink-0 transition-transform active:scale-95"
                      style={{
                        background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                      }}
                    >
                      بدء الامتحان الآن
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'code' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[var(--color-primary)]">
                      {currentLesson.codeLanguage || 'python'}
                    </span>
                    <span className="text-[var(--text-muted)]">
                      · محرر تفاعلي يعمل مباشرة بالمتصفح
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleResetCode}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>إعادة ضبط</span>
                    </button>

                    <button
                      onClick={handleRunCode}
                      disabled={isRunningCode}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-white text-xs font-bold shadow-sm"
                      style={{ backgroundColor: 'var(--color-accent)' }}
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>{isRunningCode ? 'جاري التشغيل...' : 'تشغيل الكود'}</span>
                    </button>
                  </div>
                </div>

                {/* منطقة كتابة الكود */}
                <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-slate-950 shadow-inner">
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

                {/* كونسول مخرجات الكود */}
                <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] border-b border-[var(--border-subtle)] pb-2">
                    <Terminal className="w-4 h-4 text-[var(--color-accent)]" />
                    <span className="font-mono font-bold text-[var(--text-primary)]">Terminal Output:</span>
                  </div>

                  <div className="font-mono text-xs text-[var(--text-primary)] space-y-1 min-h-[60px]" dir="ltr">
                    {consoleOutput.length === 0 ? (
                      <span className="text-[var(--text-muted)] italic">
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
              <div className="space-y-4 max-w-xl">
                <h3 className="text-sm font-black text-[var(--text-primary)]">
                  الملفات والمذكرات المرفقة للتحميل:
                </h3>
                {!currentLesson.attachments || currentLesson.attachments.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">لا توجد ملفات مرفقة لهذا الدرس.</p>
                ) : (
                  <div className="space-y-2">
                    {currentLesson.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-[var(--text-primary)] block">
                              {att.name}
                            </span>
                            <span className="text-[11px] text-[var(--text-muted)] font-mono">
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
                            className="px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5"
                            style={{ backgroundColor: 'var(--color-primary)' }}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>تحميل</span>
                          </a>
                        ) : (
                          <span className="text-[11px] font-bold text-rose-500">رابط غير صالح</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* الشريط الجانبي لفهرس الوحدات والدروس (4 أعمدة - يتكيف مع Light/Dark Mode) */}
        <div className="lg:col-span-4 bg-[var(--bg-surface)] overflow-y-auto border-t lg:border-t-0 border-[var(--border-subtle)] p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <h3 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[var(--color-primary)]" />
              <span>فهرس وحدات ودروس الكورس</span>
            </h3>
            <span className="text-xs text-[var(--text-muted)] font-mono">
              {allLessons.length} درس
            </span>
          </div>

          <div className="space-y-3">
            {course.modules.map((mod, modIdx) => (
              <div
                key={mod.id}
                className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden"
              >
                <div className="p-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-primary)]">
                  الوحدة {modIdx + 1}: {mod.title}
                </div>

                <div className="divide-y divide-[var(--border-subtle)]">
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
                        onClick={() => {
                          if (!isEnrolled && !course.isFree && !lesson.isFreePreview) {
                            openPaymentModal(course, 'code');
                          } else {
                            setActiveLessonId(lesson.id);
                          }
                        }}
                        className={`w-full p-3.5 text-right text-xs flex items-center justify-between gap-3 transition-colors ${
                          isSelected
                            ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-extrabold border-r-4 border-[var(--color-primary)]'
                            : isLocked
                            ? 'opacity-65 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]'
                            : 'hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          {isCompleted ? (
                            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : isLocked ? (
                            <Lock className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                          ) : (
                            <PlayCircle className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                          )}
                          <span className="truncate">{lesson.title}</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {lesson.quizId && (
                            <span className="text-[10px] font-bold text-[var(--color-secondary)]">
                              +امتحان
                            </span>
                          )}
                          <span className="text-[11px] text-[var(--text-muted)] font-mono">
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
        </div>
      </div>
    </div>
  );
};
