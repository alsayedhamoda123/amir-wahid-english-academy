/**
 * @file StudentDashboard.tsx
 * لوحة الطالب لمتابعة التعلم والكورسات والتقدم والامتحانات والإعلانات بتصميم تقني ثلاثي الأبعاد
 * بدون أي حسابات وهمية — تعتمد بالكامل على تفعيل كود الطالب الحقيقي أو رقم هاتفه
 */

import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { storage } from '../../services/storage';
import { studyAllStorage } from '../../services/studyAllStorage';
import {
  ASSETS_3D,
  Banner3DHeader,
  PerspectiveCard,
  ShowcaseImage3D,
} from '../common/TechVisuals';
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
  Terminal,
} from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const {
    currentStudent,
    courses,
    navigateToCoursePlayer,
    navigateTo,
    navigateToQuiz,
    openPaymentModal,
    logoutStudent,
  } = useApp();

  const announcements = storage.getAnnouncements();
  const publishedStandaloneExams = studyAllStorage.getExams().filter((e) => e.isPublished);

  if (!currentStudent) {
    return (
      <section className="py-12 sm:py-16 bg-[var(--bg-canvas)] bg-tech-grid min-h-[78vh] flex items-center justify-center px-4 text-right">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-[2rem] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
        >
          {/* العمود الأيمن: بوابة التفعيل والمتابعة */}
          <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-between gap-7">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--color-primary)]">
                <TrendingUp className="w-4 h-4" />
                <span>بوابة متابعة التعلم والإنجاز</span>
              </div>

              <h1
                className="text-2xl sm:text-4xl font-black text-[var(--text-primary)] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                تابع رحلتك في {siteConfig.teacher.subject} من مكان واحد
              </h1>

              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-lg">
                تصفح المنصة والحصص المجانية متاح بدون تسجيل دخول. إذا اشتركت في كورس مع{' '}
                <span className="font-bold text-[var(--text-primary)]">
                  {siteConfig.teacher.name}
                </span>
                ، افتح كورساتك، نتائج امتحاناتك، ونسبة إنجازك فوراً بكود التفعيل أو رقم هاتفك المسجل.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { icon: KeyRound, title: 'تفعيل فوري', desc: 'بكود الكورس أو رقم الهاتف' },
                { icon: TrendingUp, title: 'تتبع الإنجاز', desc: 'نسبة إكمال كل وحدة ودرس' },
                { icon: Award, title: 'سجل الدرجات', desc: 'نتائج امتحاناتك مباشرة' },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5"
                  >
                    <Icon className="w-5 h-5 text-[var(--color-primary)]" />
                    <div className="text-xs font-extrabold text-[var(--text-primary)]">
                      {feat.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] leading-snug">
                      {feat.desc}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => openPaymentModal(null, 'code')}
                className="flex-1 sm:flex-initial py-3.5 px-7 rounded-2xl text-white font-extrabold text-sm shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2"
                style={{
                  background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                }}
              >
                <KeyRound className="w-4 h-4" />
                <span>تفعيل كود الكورس أو الدخول برقم الهاتف</span>
              </button>

              <button
                onClick={() => navigateTo('courses')}
                className="py-3.5 px-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--color-primary)] transition-colors flex items-center gap-1.5"
              >
                <span>تصفح الكورسات</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* العمود الأيسر: مشهد ثلاثي الأبعاد لرحلة الإنجاز */}
          <div className="lg:col-span-5 relative min-h-[280px] bg-[#090D16] flex flex-col justify-end p-7 overflow-hidden">
            <ShowcaseImage3D
              src={ASSETS_3D.learningProgress}
              alt="مسار متابعة التعلم والإنجاز ثلاثي الأبعاد"
              className="absolute inset-0 w-full h-full"
              imgClassName="opacity-90 object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#090D16]/95 via-[#090D16]/35 to-transparent"
            />
            <div className="relative z-10 text-white space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-300" dir="ltr">
                <Terminal className="w-3.5 h-3.5" />
                <span>progress.track()</span>
              </div>
              <h2 className="text-lg font-black">خطوة بخطوة نحو التفوق</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                كل درس تنهيه وكل امتحان تجتازه يُحفظ تلقائياً في ملفك الدراسي.
              </p>
            </div>
          </div>
        </motion.div>
      </section>
    );
  }

  const enrolledCourses = courses.filter((c) =>
    currentStudent.enrolledCourseIds.includes(c.id)
  );

  return (
    <div className="py-8 pb-20 bg-[var(--bg-canvas)] min-h-screen transition-colors text-right">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* رأس لوحة الطالب ثلاثي الأبعاد */}
        <Banner3DHeader
          imageSrc={ASSETS_3D.learningProgress}
          imageAlt="مساحة متابعة الطالب والإنجاز"
          eyebrowIcon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          eyebrowText={
            currentStudent.studentCode
              ? `حساب طالب مشترك · ${currentStudent.studentCode}`
              : 'حساب طالب مشترك'
          }
          title={`أهلاً بك يا ${currentStudent.name}`}
          subtitle={`رقم الهاتف المرتبط: ${currentStudent.phone}${
            currentStudent.activatedCodes && currentStudent.activatedCodes.length > 0
              ? ` · الأكواد المفعلة: ${currentStudent.activatedCodes.join(', ')}`
              : ''
          }`}
          aside={
            <div className="space-y-3 min-w-[270px]">
              <div className="grid grid-cols-3 gap-3 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 text-center">
                <div>
                  <span className="text-xl sm:text-2xl font-black text-white font-mono tabular-nums">
                    {enrolledCourses.length}
                  </span>
                  <span className="block text-[11px] text-slate-300">كورسات مفعلة</span>
                </div>
                <div className="border-x border-white/15 px-2">
                  <span className="text-xl sm:text-2xl font-black text-emerald-300 font-mono tabular-nums">
                    {currentStudent.completedLessonIds?.length || 0}
                  </span>
                  <span className="block text-[11px] text-slate-300">دروس مكتملة</span>
                </div>
                <div>
                  <span className="text-xl sm:text-2xl font-black text-blue-300 font-mono tabular-nums">
                    {currentStudent.quizSubmissions?.length || 0}
                  </span>
                  <span className="block text-[11px] text-slate-300">امتحانات</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => openPaymentModal(null, 'code')}
                  className="flex-1 px-4 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-lg transition-transform hover:-translate-y-0.5"
                  style={{
                    background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                  }}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>تفعيل كود إضافي</span>
                </button>
                <button
                  onClick={logoutStudent}
                  title="تسجيل الخروج"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-rose-500/80 border border-white/20 text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          }
        />

        {/* إعلانات المدرس والتنبيهات */}
        {announcements.length > 0 && (
          <div className="bg-[var(--bg-surface)] p-6 rounded-3xl border border-[var(--border-subtle)] shadow-sm">
            <div className="flex items-center gap-2 text-[var(--color-primary)] font-extrabold text-sm mb-4">
              <Bell className="w-4 h-4" />
              <span>إعلانات وتنبيهات {siteConfig.teacher.name}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="bg-[var(--bg-canvas)] p-4 rounded-2xl border border-[var(--border-subtle)] text-xs flex flex-col justify-between gap-2"
                >
                  <div>
                    <h4 className="font-extrabold text-[var(--text-primary)] mb-1 text-sm">
                      {ann.title}
                    </h4>
                    <p className="text-[var(--text-muted)] leading-relaxed">{ann.content}</p>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] font-mono">
                    {new Date(ann.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* قسم كورساتي المشترك بها */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--color-primary)]" />
              <span>كورساتي المفعلة ونسبة الإنجاز</span>
            </h2>
            <button
              onClick={() => navigateTo('courses')}
              className="text-xs font-bold text-[var(--color-primary)] hover:underline flex items-center gap-1"
            >
              <span>تصفح باقي الكورسات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="text-center py-14 bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-subtle)] p-6">
              <GraduationCap className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3 opacity-60" />
              <h3 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
                لا توجد كورسات مفعلة في حسابك حتى الآن
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1 mb-5">
                أدخل كود التفعيل المرسل لك من البشمهندس أو اطلب كود جديد.
              </p>
              <button
                onClick={() => openPaymentModal(null, 'code')}
                className="px-6 py-3 text-white rounded-2xl text-xs font-extrabold shadow-lg"
                style={{
                  background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                }}
              >
                إدخال كود التفعيل الآن
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                  <PerspectiveCard
                    key={course.id}
                    maxTilt={4}
                    className="rounded-[1.75rem]"
                  >
                    <div className="h-full bg-[var(--bg-surface)] rounded-[1.75rem] border border-[var(--border-subtle)] hover:border-[var(--color-primary)]/60 transition-colors overflow-hidden shadow-sm flex flex-col justify-between">
                      {/* غلاف الكورس */}
                      <div className="relative h-40 overflow-hidden bg-slate-950">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-[#090D16]/30 to-transparent" />
                        <div className="absolute bottom-3 inset-x-5 flex items-center justify-between text-xs text-white">
                          <span className="font-bold text-slate-200 truncate">
                            {(course.gradeLabel || '').trim() || 'كورس مشترك'}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-slate-200 shrink-0">
                            <Clock className="w-3.5 h-3.5 text-blue-300" />
                            {course.totalDurationHours} ساعة
                          </span>
                        </div>
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                        <div>
                          <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)] mb-1.5 line-clamp-1">
                            {course.title}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)] line-clamp-2 mb-5 leading-relaxed">
                            {course.subtitle || course.description}
                          </p>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[var(--text-muted)] font-semibold">
                                نسبة الإنجاز
                              </span>
                              <span className="font-extrabold text-[var(--text-primary)] font-mono tabular-nums">
                                %{progressPercent} · {completedInThisCourse}/{totalCourseLessons}
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-[var(--bg-canvas)] overflow-hidden border border-[var(--border-subtle)]">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${progressPercent}%`,
                                  background: `linear-gradient(90deg, var(--color-primary), var(--color-accent))`,
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center gap-2.5">
                          <button
                            onClick={() => navigateToCoursePlayer(course.id)}
                            className="flex-1 py-2.5 px-4 rounded-xl text-white text-xs font-extrabold shadow-sm transition-transform active:scale-95 flex items-center justify-center gap-1.5"
                            style={{
                              background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                            }}
                          >
                            <PlayCircle className="w-4 h-4" />
                            <span>متابعة المشاهدة والتطبيق</span>
                          </button>

                          {course.modules[0]?.lessons[0]?.quizId && (
                            <button
                              onClick={() =>
                                navigateToQuiz(course.modules[0].lessons[0].quizId!, course.id)
                              }
                              className="py-2.5 px-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold hover:border-[var(--color-primary)] transition-colors"
                            >
                              حل الامتحان
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </PerspectiveCard>
                );
              })}
            </div>
          )}
        </div>

        {/* قسم الاختبارات المنفصلة المتاحة */}
        {publishedStandaloneExams.length > 0 && (
          <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
              <Award className="w-5 h-5 text-[var(--color-primary)]" />
              <span>الاختبارات المنفصلة المتاحة ({publishedStandaloneExams.length})</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {publishedStandaloneExams.map((exam) => (
                <div
                  key={exam.globalId}
                  className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)]/50 transition-colors flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="text-[11px] font-bold text-[var(--color-primary)]">
                      {exam.subject} · {exam.durationMinutes} دقيقة
                    </span>
                    <h3 className="text-sm font-extrabold text-[var(--text-primary)] truncate">
                      {exam.title}
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)] font-mono">
                      {exam.questionGlobalIds.length} سؤال · {exam.totalScore} درجة
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToQuiz(exam.globalId)}
                    className="px-4 py-2.5 rounded-xl text-white text-xs font-extrabold shrink-0 shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                    }}
                  >
                    بدء الاختبار
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* قسم نتائج الامتحانات */}
        <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] shadow-sm">
          <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--color-secondary)]" />
            <span>سجل نتائج الامتحانات والاختبارات التفاعلية</span>
          </h2>

          {!currentStudent.quizSubmissions || currentStudent.quizSubmissions.length === 0 ? (
            <div className="text-center py-8 text-xs text-[var(--text-muted)]">
              لم تقم بحل أي امتحانات حتى الآن.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th className="py-3 px-3 font-bold">اسم الاختبار / الامتحان</th>
                    <th className="py-3 px-3 font-bold">تاريخ التقديم</th>
                    <th className="py-3 px-3 font-bold">الدرجة</th>
                    <th className="py-3 px-3 font-bold">النسبة المئوية</th>
                    <th className="py-3 px-3 font-bold">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {currentStudent.quizSubmissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                      <td className="py-3.5 px-3 font-bold text-[var(--text-primary)]">
                        {sub.quizTitle}
                      </td>
                      <td className="py-3.5 px-3 text-[var(--text-muted)] font-mono">
                        {new Date(sub.submittedAt).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="py-3.5 px-3 font-bold font-mono tabular-nums text-[var(--text-primary)]">
                        {sub.score} / {sub.maxScore}
                      </td>
                      <td
                        className="py-3.5 px-3 font-bold font-mono tabular-nums"
                        style={{ color: 'var(--color-accent)' }}
                      >
                        %{sub.percentage}
                      </td>
                      <td className="py-3.5 px-3">
                        {sub.passed ? (
                          <span
                            className="font-bold"
                            style={{ color: 'var(--color-accent)' }}
                          >
                            ناجح
                          </span>
                        ) : (
                          <span className="text-rose-500 font-bold">إعادة المحاولة</span>
                        )}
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
