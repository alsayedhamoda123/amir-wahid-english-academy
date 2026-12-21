/**
 * @file StudentDashboard.tsx
 * لوحة الطالب المتجاوبة (Mobile-First) بمتغيرات Ustaz Design System
 * تدعم تصفية الإعلانات حسب الصف / الكورس / المجموعة الدراسية، ونسبة التقدم والاختبارات المنفصلة.
 */

import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { studyAllStorage } from '../../services/studyAllStorage';
import {
  GraduationCap,
  PlayCircle,
  BookOpen,
  Award,
  Bell,
  ArrowLeft,
  KeyRound,
  LogOut,
  TrendingUp,
  CheckCircle2,
  Clock,
  Users,
  AlertCircle,
} from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const {
    currentStudent,
    courses,
    groups,
    announcements,
    featureFlags,
    navigateToCoursePlayer,
    navigateTo,
    navigateToQuiz,
    openPaymentModal,
    logoutStudent,
  } = useApp();

  const publishedStandaloneExams = useMemo(
    () => (featureFlags.exams ? studyAllStorage.getExams().filter((e) => e.isPublished) : []),
    [featureFlags.exams]
  );

  const studentGroups = useMemo(() => {
    if (!currentStudent) return [];
    return groups.filter(
      (g) =>
        g.studentIds.includes(currentStudent.id) ||
        (currentStudent.groupIds || []).includes(g.id)
    );
  }, [groups, currentStudent]);

  const visibleAnnouncements = useMemo(() => {
    if (!featureFlags.announcements) return [];
    if (!currentStudent) return announcements.filter((a) => a.targetGrade === 'all' && !a.targetCourseId && !a.targetGroupId);
    const myGroupIds = new Set(studentGroups.map((g) => g.id));
    return announcements.filter((a) => {
      if (a.targetGroupId) return myGroupIds.has(a.targetGroupId);
      if (a.targetCourseId) return currentStudent.enrolledCourseIds.includes(a.targetCourseId);
      return a.targetGrade === 'all' || a.targetGrade === currentStudent.grade;
    });
  }, [announcements, currentStudent, studentGroups, featureFlags.announcements]);

  if (!currentStudent) {
    return (
      <section className="relative overflow-hidden py-10 sm:py-16 px-4 pb-24 lg:pb-16 min-h-[75vh] flex items-center justify-center text-right">
        <div
          aria-hidden="true"
          className="ambient-orb-a absolute -top-24 right-[10%] w-72 h-72 rounded-full blur-[110px] opacity-20 pointer-events-none"
          style={{ background: 'var(--th-primary)' }}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative th-card-lg max-w-4xl w-full p-5 sm:p-10 space-y-7"
        >
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[var(--th-primary)]">
              <TrendingUp className="w-4 h-4" />
              <span>بوابة متابعة التعلم والإنجاز</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-[var(--th-text)] leading-tight">
              تابع رحلتك في {siteConfig.teacher.subject} من مكان واحد
            </h1>
            <p className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed max-w-2xl">
              تصفح الحصص المجانية متاح بدون تسجيل دخول. عند الاشتراك مع{' '}
              <span className="font-extrabold text-[var(--th-text)]">{siteConfig.teacher.name}</span>
              ، افتح كورساتك، نتائج امتحاناتك، ونسبة إنجازك بكود التفعيل أو برقم الهاتف + كود الطالب.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {[
              { icon: KeyRound, title: 'تفعيل فوري', desc: 'بكود الكورس أو كود الطالب' },
              { icon: TrendingUp, title: 'تتبع الإنجاز', desc: 'نسبة إكمال كل وحدة ودرس' },
              { icon: Award, title: 'سجل الدرجات', desc: 'نتائج امتحاناتك مباشرة' },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="th-surface-variant p-4 space-y-1.5">
                  <Icon className="w-5 h-5 text-[var(--th-primary)]" />
                  <div className="text-sm font-black text-[var(--th-text)]">{feat.title}</div>
                  <div className="text-xs text-[var(--th-text-muted)]">{feat.desc}</div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => openPaymentModal(null, 'code')}
              className="th-btn-primary text-sm px-7"
            >
              <KeyRound className="w-4 h-4" />
              <span>تفعيل كود الكورس أو الدخول</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('courses')}
              className="th-btn-outline text-sm px-6"
            >
              <span>تصفح الكورسات</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </section>
    );
  }

  const enrolledCourses = courses.filter((c) =>
    currentStudent.enrolledCourseIds.includes(c.id)
  );

  return (
    <div className="py-6 sm:py-8 pb-24 lg:pb-16 min-h-screen text-right">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* رأس لوحة الطالب */}
        <div className="th-card-lg p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold" style={{ color: 'var(--th-success)' }}>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                حساب طالب مشترك
                {currentStudent.studentCode ? ` · ${currentStudent.studentCode}` : ''}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--th-text)]">
              أهلاً بك يا {currentStudent.name}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--th-text-muted)] break-all">
              الهاتف: <span className="font-mono font-bold text-[var(--th-text)]" dir="ltr">{currentStudent.phone}</span>
              {studentGroups.length > 0 && (
                <span className="inline-flex items-center gap-1 mr-3 text-[var(--th-primary)] font-bold">
                  <Users className="w-3.5 h-3.5" />
                  {studentGroups.map((g) => g.name).join('، ')}
                </span>
              )}
            </p>
          </div>

          <div className="space-y-3 w-full lg:w-auto lg:min-w-[300px]">
            <div className="grid grid-cols-3 gap-2.5 th-surface-variant p-3.5 text-center">
              <div>
                <span className="text-xl font-black font-mono tabular-nums text-[var(--th-text)]">
                  {enrolledCourses.length}
                </span>
                <span className="block text-[10px] sm:text-[11px] font-bold text-[var(--th-text-muted)]">
                  كورسات مفعلة
                </span>
              </div>
              <div className="border-x border-[var(--th-outline)] px-1">
                <span
                  className="text-xl font-black font-mono tabular-nums"
                  style={{ color: 'var(--th-success)' }}
                >
                  {currentStudent.completedLessonIds?.length || 0}
                </span>
                <span className="block text-[10px] sm:text-[11px] font-bold text-[var(--th-text-muted)]">
                  دروس مكتملة
                </span>
              </div>
              <div>
                <span className="text-xl font-black font-mono tabular-nums text-[var(--th-primary)]">
                  {currentStudent.quizSubmissions?.length || 0}
                </span>
                <span className="block text-[10px] sm:text-[11px] font-bold text-[var(--th-text-muted)]">
                  امتحانات
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openPaymentModal(null, 'code')}
                className="flex-1 th-btn-primary text-xs"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>تفعيل كود إضافي</span>
              </button>
              <button
                type="button"
                onClick={logoutStudent}
                title="تسجيل الخروج"
                aria-label="تسجيل الخروج"
                className="min-w-[44px] min-h-[44px] th-btn-outline p-0 text-[var(--th-error)]"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* الإعلانات الموجهة للطالب */}
        {visibleAnnouncements.length > 0 && (
          <div className="th-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-[var(--th-primary)]">
              <Bell className="w-4 h-4" />
              <span>إعلانات وتنبيهات {siteConfig.teacher.name}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {visibleAnnouncements.map((ann) => (
                <div
                  key={ann.id}
                  className="th-surface-variant p-4 text-xs flex flex-col justify-between gap-2"
                  style={
                    ann.priority === 'urgent'
                      ? { borderColor: 'var(--th-warning)' }
                      : undefined
                  }
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-black text-[var(--th-text)] text-sm">{ann.title}</h4>
                      {ann.priority === 'urgent' && (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-black shrink-0"
                          style={{ color: 'var(--th-warning)' }}
                        >
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>مهم</span>
                        </span>
                      )}
                    </div>
                    <p className="text-[var(--th-text-muted)] leading-relaxed">{ann.content}</p>
                  </div>
                  <span className="text-[11px] text-[var(--th-text-muted)] font-mono">
                    {new Date(ann.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* الكورسات المفعلة */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-black text-[var(--th-text)] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--th-primary)]" />
              <span>كورساتي المفعلة ونسبة الإنجاز</span>
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('courses')}
              className="text-xs font-extrabold text-[var(--th-primary)] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>تصفح الكورسات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="th-card text-center py-12 px-6 space-y-3">
              <GraduationCap className="w-12 h-12 text-[var(--th-text-muted)] mx-auto opacity-60" />
              <h3 className="text-base font-black text-[var(--th-text)]">
                لا توجد كورسات مفعلة في حسابك حتى الآن
              </h3>
              <p className="text-xs text-[var(--th-text-muted)]">
                أدخل كود التفعيل المرسل لك من المدرس أو اطلب كوداً جديداً.
              </p>
              <button
                type="button"
                onClick={() => openPaymentModal(null, 'code')}
                className="th-btn-primary text-xs px-6"
              >
                إدخال كود التفعيل الآن
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {enrolledCourses.map((course) => {
                const totalCourseLessons = course.modules.reduce((a, m) => a + m.lessons.length, 0);
                const completedInThisCourse = course.modules.reduce((acc, m) => {
                  return (
                    acc +
                    m.lessons.filter((l) => currentStudent.completedLessonIds?.includes(l.id))
                      .length
                  );
                }, 0);
                const progressPercent =
                  totalCourseLessons > 0
                    ? Math.round((completedInThisCourse / totalCourseLessons) * 100)
                    : 0;

                return (
                  <div key={course.id} className="th-card overflow-hidden flex flex-col justify-between">
                    <div className="relative h-40 overflow-hidden bg-slate-900">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-85"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                      <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-xs text-white">
                        <span className="font-bold truncate">
                          {(course.gradeLabel || '').trim() || 'كورس مشترك'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono shrink-0">
                          <Clock className="w-3.5 h-3.5" />
                          {course.totalDurationHours} ساعة
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-base sm:text-lg font-black text-[var(--th-text)] line-clamp-1">
                            {course.title}
                          </h3>
                          <p className="text-xs text-[var(--th-text-muted)] line-clamp-2 mt-1">
                            {course.subtitle || course.description}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[var(--th-text-muted)]">نسبة الإنجاز</span>
                            <span className="font-mono tabular-nums text-[var(--th-text)]">
                              %{progressPercent} · {completedInThisCourse}/{totalCourseLessons}
                            </span>
                          </div>
                          <div className="th-progress-track">
                            <div
                              className="th-progress-fill"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[var(--th-outline)] flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigateToCoursePlayer(course.id)}
                          className="flex-1 th-btn-primary text-xs"
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>متابعة التعلم</span>
                        </button>

                        {course.modules[0]?.lessons[0]?.quizId && (
                          <button
                            type="button"
                            onClick={() =>
                              navigateToQuiz(course.modules[0].lessons[0].quizId!, course.id)
                            }
                            className="th-btn-outline text-xs px-3.5"
                          >
                            حل الامتحان
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* الاختبارات المنفصلة */}
        {publishedStandaloneExams.length > 0 && (
          <div className="th-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base sm:text-lg font-black text-[var(--th-text)] flex items-center gap-2">
              <Award className="w-5 h-5 text-[var(--th-primary)]" />
              <span>الاختبارات المنفصلة المتاحة ({publishedStandaloneExams.length})</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {publishedStandaloneExams.map((exam) => (
                <div
                  key={exam.globalId}
                  className="th-surface-variant p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="text-[11px] font-bold text-[var(--th-primary)]">
                      {exam.subject} · {exam.durationMinutes} دقيقة
                    </span>
                    <h3 className="text-sm font-black text-[var(--th-text)] truncate">
                      {exam.title}
                    </h3>
                    <span className="text-[11px] text-[var(--th-text-muted)] font-mono">
                      {exam.questionGlobalIds.length} سؤال · {exam.totalScore} درجة
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToQuiz(exam.globalId)}
                    className="th-btn-primary text-xs px-4 shrink-0"
                  >
                    بدء
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* سجل النتائج */}
        <div className="th-card p-5 sm:p-6 space-y-4">
          <h2 className="text-base sm:text-lg font-black text-[var(--th-text)] flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--th-secondary)]" />
            <span>سجل نتائج الامتحانات</span>
          </h2>

          {!currentStudent.quizSubmissions || currentStudent.quizSubmissions.length === 0 ? (
            <div className="text-center py-8 text-xs text-[var(--th-text-muted)]">
              لم تقم بحل أي امتحانات حتى الآن.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right min-w-[480px]">
                <thead>
                  <tr className="border-b border-[var(--th-outline)] text-[var(--th-text-muted)]">
                    <th className="py-3 px-3 font-bold">اسم الاختبار</th>
                    <th className="py-3 px-3 font-bold">التاريخ</th>
                    <th className="py-3 px-3 font-bold">الدرجة</th>
                    <th className="py-3 px-3 font-bold">النسبة</th>
                    <th className="py-3 px-3 font-bold">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--th-outline)]">
                  {currentStudent.quizSubmissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-[var(--th-surface-variant)] transition-colors">
                      <td className="py-3 px-3 font-bold text-[var(--th-text)]">{sub.quizTitle}</td>
                      <td className="py-3 px-3 text-[var(--th-text-muted)] font-mono">
                        {new Date(sub.submittedAt).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="py-3 px-3 font-bold font-mono tabular-nums text-[var(--th-text)]">
                        {sub.score} / {sub.maxScore}
                      </td>
                      <td
                        className="py-3 px-3 font-black font-mono tabular-nums"
                        style={{ color: sub.passed ? 'var(--th-success)' : 'var(--th-error)' }}
                      >
                        %{sub.percentage}
                      </td>
                      <td className="py-3 px-3 font-extrabold">
                        <span style={{ color: sub.passed ? 'var(--th-success)' : 'var(--th-error)' }}>
                          {sub.passed ? 'ناجح' : 'إعادة المحاولة'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
