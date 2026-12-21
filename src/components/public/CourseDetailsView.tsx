/**
 * @file CourseDetailsView.tsx
 * صفحة تفاصيل الكورس بتصميم Ref 3 (Brand Gradient Hero + Curriculum Accordion + Teacher Card + Sticky Enrollment Card)
 * متكيفة بالكامل مع جميع الـ 100 ثيم (داكن وفاتح) عبر متغيرات Ustaz Design System
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { normalizeVideoUrl } from '../../services/storage';
import { getEffectiveCoursePrice } from '../../services/studyAllStorage';
import { getCourseAccessStatus } from '../../lib/security';
import {
  Clock,
  Layers,
  Users,
  CheckCircle2,
  PlayCircle,
  Lock,
  ChevronDown,
  Award,
  ExternalLink,
  ShieldCheck,
  Tag,
  Gift,
  ListChecks,
  FileText,
  Sparkles,
  BookOpen,
} from 'lucide-react';

export const CourseDetailsView: React.FC = () => {
  const {
    courses,
    activeCourseId,
    navigateTo,
    navigateToCoursePlayer,
    navigateToQuiz,
    openPaymentModal,
    currentStudent,
    isTeacherAuthenticated,
  } = useApp();

  const course = courses.find((c) => c.id === activeCourseId) || courses[0];
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    [course?.modules?.[0]?.id || '']: true,
  });
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    if (!course?.discountEndsAt) return;
    const timer = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [course?.discountEndsAt]);

  if (!course) {
    return (
      <div className="py-20 text-center min-h-[70vh] flex flex-col items-center justify-center px-4 gap-4">
        <BookOpen className="w-10 h-10 text-[var(--th-text-muted)] opacity-60" />
        <p className="text-sm font-bold text-[var(--th-text-muted)]">لا يوجد كورس محدد حالياً.</p>
        <button
          type="button"
          onClick={() => navigateTo('courses')}
          className="th-btn-primary text-xs px-6"
        >
          العودة للكورسات
        </button>
      </div>
    );
  }

  const access = getCourseAccessStatus(course, currentStudent, isTeacherAuthenticated);
  const isEnrolled = access.allowed;

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [modId]: !prev[modId],
    }));
  };

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const firstFreeLesson = course.modules
    .flatMap((m) => m.lessons)
    .find((l) => l.isFreePreview);
  const previewVideo = normalizeVideoUrl(course.videoPreviewUrl || '');
  const priceInfo = getEffectiveCoursePrice(course);

  const formatCountdown = (endIso?: string): string | null => {
    if (!endIso) return null;
    const diff = new Date(endIso).getTime() - nowTs;
    if (Number.isNaN(diff) || diff <= 0) return null;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    const pad = (n: number) => String(n).padStart(2, '0');
    return days > 0
      ? `${days}ي ${pad(hours)}:${pad(mins)}:${pad(secs)}`
      : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  };
  const countdownText = priceInfo.isDiscountActive ? formatCountdown(priceInfo.discountEndsAt) : null;
  const giftWhatsappUrl = `https://wa.me/${siteConfig.contact.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `السلام عليكم يا ${siteConfig.teacher.name}، أرغب في شراء كورس "${course.title}" كهدية لطالب آخر وإرسال كود هدية له.`
  )}`;

  return (
    <div className="min-h-screen pb-24 lg:pb-16 text-right">
      {/* 1. Full-Width Brand Gradient Hero Banner (Ref 3) */}
      <section
        className="relative overflow-hidden py-9 sm:py-12 lg:py-14"
        style={{
          background: 'var(--th-gradient-brand)',
          color: 'var(--th-on-primary)',
        }}
      >
        <div
          aria-hidden="true"
          className="ambient-orb-a absolute -top-20 -left-16 w-72 h-72 rounded-full bg-white/15 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="ambient-orb-b absolute -bottom-24 right-[10%] w-64 h-64 rounded-full bg-black/10 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {/* مسار التنقل (Breadcrumbs) */}
          <nav
            aria-label="مسار التنقل"
            className="flex flex-wrap items-center gap-2 text-xs font-bold opacity-90"
          >
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="hover:underline"
            >
              الرئيسية
            </button>
            <span className="opacity-60">/</span>
            <button
              type="button"
              onClick={() => navigateTo('courses')}
              className="hover:underline"
            >
              الكورسات
            </button>
            <span className="opacity-60">/</span>
            <span className="font-black truncate max-w-[200px] sm:max-w-md">
              {course.title}
            </span>
          </nav>

          {/* شارات الفئة والمستوى */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-black">
            {course.gradeLabel && (
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm">
                {course.gradeLabel}
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm">
              المستوى: {course.level}
            </span>
            {course.featuredBadge && (
              <span className="px-3 py-1 rounded-full bg-white/25 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{course.featuredBadge}</span>
              </span>
            )}
            {course.isFree && (
              <span className="px-3 py-1 rounded-full bg-black/20">
                مجاني للجميع
              </span>
            )}
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-2xl sm:text-4xl lg:text-[2.6rem] font-extrabold leading-[1.45]">
              {course.title}
            </h1>
            <p className="text-xs sm:text-base opacity-90 leading-relaxed font-medium">
              {course.subtitle || course.description}
            </p>
          </div>

          {/* شرائح المعلومات الشفافة */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-extrabold">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/15 backdrop-blur-sm">
              <Layers className="w-4 h-4 shrink-0" />
              <span>{course.modules.length} وحدات · {totalLessons} درس</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/15 backdrop-blur-sm">
              <Clock className="w-4 h-4 shrink-0" />
              <span>{course.totalDurationHours} ساعة تعليمية</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/15 backdrop-blur-sm">
              <Users className="w-4 h-4 shrink-0" />
              <span>{course.enrolledCount.toLocaleString('ar-EG')} طالب</span>
            </span>
          </div>
        </div>
      </section>

      {/* 2. الجسم الرئيسي (عمودان: المحتوى والمنهج + بطاقة الاشتراك الثابتة) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* العمود الأيمن: ماذا ستتعلم + المنهج + بطاقة المدرس */}
          <div className="lg:col-span-8 space-y-6 order-2 lg:order-1 min-w-0">
            {/* ماذا ستتعلم؟ */}
            {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="th-card p-5 sm:p-7 space-y-4"
              >
                <h2 className="text-base sm:text-lg font-black text-[var(--th-text)] flex items-center gap-2">
                  <Award className="w-5 h-5 text-[var(--th-primary)] shrink-0" />
                  <span>ماذا ستتعلم؟</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[var(--th-text)]">
                  {course.whatYouWillLearn.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[var(--th-surface-variant)]/60"
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--th-success)' }}
                      />
                      <span className="leading-snug font-semibold">{item}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* المتطلبات المسبقة */}
            {course.requirements && course.requirements.length > 0 && (
              <div className="th-card p-5 sm:p-7 space-y-3.5">
                <h2 className="text-base sm:text-lg font-black text-[var(--th-text)] flex items-center gap-2">
                  <ListChecks className="w-5 h-5 text-[var(--th-secondary)] shrink-0" />
                  <span>المتطلبات المسبقة قبل البدء</span>
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-[var(--th-text-muted)]">
                  {course.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0 mt-2"
                        style={{ backgroundColor: 'var(--th-secondary)' }}
                      />
                      <span className="leading-relaxed">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* المنهج القابل للطي (Curriculum Accordion) */}
            <div className="th-card p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-black text-[var(--th-text)] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[var(--th-primary)] shrink-0" />
                  <span>محتوى المنهج والوحدات</span>
                </h2>
                <span className="text-xs font-mono font-bold text-[var(--th-text-muted)]">
                  {course.modules.length} وحدات · {totalLessons} درس
                </span>
              </div>

              {course.modules.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--th-text-muted)] th-surface-variant">
                  لم يتم إضافة وحدات دراسية في هذا الكورس حتى الآن.
                </div>
              ) : (
                <div className="space-y-3">
                  {course.modules.map((mod, modIdx) => {
                    const isExpanded = expandedModules[mod.id] ?? modIdx === 0;

                    return (
                      <div
                        key={mod.id}
                        className="overflow-hidden border border-[var(--th-outline)]"
                        style={{ borderRadius: 'var(--th-radius-md)' }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleModule(mod.id)}
                          aria-expanded={isExpanded}
                          className="w-full p-4 bg-[var(--th-surface-variant)] hover:brightness-105 flex items-center justify-between gap-3 text-right transition-all"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-black font-mono shadow-sm"
                              style={{
                                background: 'var(--th-gradient-brand)',
                                color: 'var(--th-on-primary)',
                              }}
                            >
                              {modIdx + 1}
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-sm font-black text-[var(--th-text)] truncate">
                                {mod.title}
                              </h3>
                              <p className="text-[11px] text-[var(--th-text-muted)] truncate mt-0.5">
                                {mod.description || `${mod.lessons.length} دروس`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-xs font-bold text-[var(--th-text-muted)] shrink-0">
                            <span className="hidden sm:inline">{mod.lessons.length} دروس</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isExpanded ? 'rotate-180 text-[var(--th-primary)]' : ''
                              }`}
                            />
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="divide-y divide-[var(--th-outline)] bg-[var(--th-surface)]">
                            {mod.lessons.length === 0 ? (
                              <div className="p-4 text-xs text-[var(--th-text-muted)]">
                                لا توجد دروس مضافة داخل هذه الوحدة بعد.
                              </div>
                            ) : (
                              mod.lessons.map((lesson) => {
                                const canPlay = isEnrolled || course.isFree || lesson.isFreePreview;
                                return (
                                  <div
                                    key={lesson.id}
                                    className="p-3.5 sm:px-5 flex items-center justify-between gap-3 text-xs hover:bg-[var(--th-surface-variant)]/50 transition-colors"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      {canPlay ? (
                                        <button
                                          type="button"
                                          onClick={() => navigateToCoursePlayer(course.id, lesson.id)}
                                          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105"
                                          style={{
                                            backgroundColor: 'var(--th-primary-container)',
                                            color: 'var(--th-primary)',
                                          }}
                                          title="تشغيل الدرس"
                                        >
                                          <PlayCircle className="w-4 h-4" />
                                        </button>
                                      ) : (
                                        <div className="w-8 h-8 rounded-full bg-[var(--th-surface-variant)] text-[var(--th-text-muted)] flex items-center justify-center shrink-0">
                                          <Lock className="w-3.5 h-3.5" />
                                        </div>
                                      )}

                                      <div className="min-w-0">
                                        <h4 className="font-bold text-[var(--th-text)] truncate">
                                          {lesson.title}
                                        </h4>
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--th-text-muted)] mt-0.5">
                                          <span>{lesson.durationMinutes} د</span>
                                          {lesson.attachments?.length > 0 && (
                                            <span className="inline-flex items-center gap-1">
                                              <FileText className="w-3 h-3" />
                                              <span>ملفات</span>
                                            </span>
                                          )}
                                          {lesson.quizId && (
                                            <span className="text-[var(--th-secondary)] font-bold">
                                              + امتحان
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="shrink-0 flex items-center gap-2">
                                      {lesson.isFreePreview && !isEnrolled && !course.isFree && (
                                        <button
                                          type="button"
                                          onClick={() => navigateToCoursePlayer(course.id, lesson.id)}
                                          className="px-2.5 py-1 rounded-full text-[10px] font-black text-white"
                                          style={{ backgroundColor: 'var(--th-success)', color: '#062815' }}
                                        >
                                          معاينة مجانية
                                        </button>
                                      )}

                                      {canPlay && (
                                        <button
                                          type="button"
                                          onClick={() => navigateToCoursePlayer(course.id, lesson.id)}
                                          className="text-[var(--th-primary)] hover:underline font-extrabold"
                                        >
                                          فتح
                                        </button>
                                      )}

                                      {canPlay && lesson.quizId && (
                                        <button
                                          type="button"
                                          onClick={() => navigateToQuiz(lesson.quizId!, course.id)}
                                          className="text-[var(--th-secondary)] hover:underline font-extrabold"
                                        >
                                          امتحان
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* بطاقة المدرس (Teacher Card - Ref 3) */}
            <div className="th-card p-5 sm:p-7 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-right">
              <div
                className="w-20 h-20 rounded-full overflow-hidden shrink-0 border-2"
                style={{ borderColor: 'var(--th-primary)' }}
              >
                <img
                  src={siteConfig.teacher.avatarUrl}
                  alt={siteConfig.teacher.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="space-y-2 min-w-0">
                <div>
                  <span className="text-[11px] font-extrabold text-[var(--th-primary)]">
                    مقدم الكورس
                  </span>
                  <h3 className="text-lg font-black text-[var(--th-text)]">
                    {siteConfig.teacher.name}
                  </h3>
                  <p className="text-xs font-bold text-[var(--th-text-muted)]">
                    {siteConfig.teacher.title}
                  </p>
                </div>
                <p className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed">
                  {siteConfig.teacher.bio}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigateTo('about')}
                    className="text-xs font-extrabold text-[var(--th-primary)] hover:underline"
                  >
                    اقرأ المزيد عن {siteConfig.teacher.shortName}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* العمود الأيسر الثابت: بطاقة الاشتراك (Ref 3) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4 order-1 lg:order-2 min-w-0">
            <div className="th-card-lg overflow-hidden">
              {/* الفيديو التعريفي أو صورة الغلاف */}
              <div className="aspect-video bg-slate-950 relative overflow-hidden">
                {previewVideo.url ? (
                  previewVideo.provider === 'youtube' || previewVideo.provider === 'vimeo' ? (
                    <iframe
                      src={previewVideo.url}
                      title="معاينة الكورس"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      controls
                      controlsList="nodownload noplaybackrate"
                      disablePictureInPicture
                      disableRemotePlayback
                      onContextMenu={(e) => e.preventDefault()}
                      className="w-full h-full object-contain bg-black"
                      src={previewVideo.url}
                    />
                  )
                ) : (
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* السعر وحالة التوفر */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-[var(--th-text-muted)]">قيمة الاشتراك</span>
                    <span
                      className="inline-flex items-center gap-1.5 font-black"
                      style={{ color: 'var(--th-success)' }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: 'var(--th-success)' }}
                      />
                      متاح الآن
                    </span>
                  </div>

                  {course.isFree ? (
                    <div
                      className="text-3xl font-black"
                      style={{ color: 'var(--th-success)' }}
                    >
                      مجاني بالكامل
                    </div>
                  ) : (
                    <>
                      {priceInfo.isDiscountActive && (
                        <div className="p-2.5 rounded-xl bg-amber-500/12 border border-amber-500/30 flex items-center justify-between gap-2 text-xs font-extrabold text-amber-500">
                          <span className="flex items-center gap-1.5 min-w-0">
                            <Tag className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {priceInfo.discountLabel || 'عرض لفترة محدودة'}
                            </span>
                          </span>
                          {countdownText && (
                            <span className="font-mono shrink-0" dir="ltr">
                              {countdownText}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-3xl sm:text-4xl font-black font-mono text-[var(--th-text)]">
                          {priceInfo.currentPrice}
                        </span>
                        <span className="text-sm font-black text-[var(--th-primary)]">
                          {siteConfig.payments.currencySymbol}
                        </span>
                        {priceInfo.originalPrice && (
                          <>
                            <span className="text-sm text-[var(--th-text-muted)] line-through font-mono">
                              {priceInfo.originalPrice}
                            </span>
                            <span
                              className="text-xs font-black"
                              style={{ color: 'var(--th-success)' }}
                            >
                              وفر {priceInfo.discountPercent}%
                            </span>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* أزرار الإجراء الرئيسية */}
                {isEnrolled ? (
                  <button
                    type="button"
                    onClick={() => navigateToCoursePlayer(course.id)}
                    className="th-btn-primary w-full text-sm py-3.5"
                  >
                    <PlayCircle className="w-5 h-5" />
                    <span>دخول لمشاهدة دروس الكورس</span>
                  </button>
                ) : course.isFree ? (
                  <button
                    type="button"
                    onClick={() => navigateToCoursePlayer(course.id)}
                    className="th-btn-primary w-full text-sm py-3.5"
                  >
                    <PlayCircle className="w-5 h-5" />
                    <span>ابدأ التعلم الآن مجاناً</span>
                  </button>
                ) : (
                  <div className="space-y-2.5">
                    {access.reason === 'expired' && (
                      <div className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/30 text-xs font-bold text-rose-500 text-center">
                        انتهت صلاحية اشتراكك السابق — جدد الاشتراك للمتابعة
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => openPaymentModal(course, 'code')}
                      className="th-btn-primary w-full text-sm py-3.5"
                    >
                      {access.reason === 'expired'
                        ? 'تجديد الاشتراك بكود جديد'
                        : 'تفعيل الكود أو طلب اشتراك'}
                    </button>

                    {firstFreeLesson && (
                      <button
                        type="button"
                        onClick={() => navigateToCoursePlayer(course.id, firstFreeLesson.id)}
                        className="th-btn-outline w-full text-xs py-3"
                      >
                        <PlayCircle className="w-4 h-4 text-[var(--th-primary)]" />
                        <span>مشاهدة حصة مجانية أولاً</span>
                      </button>
                    )}

                    {(course.allowGifting ?? true) && (
                      <a
                        href={giftWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="th-btn-outline w-full text-xs py-2.5"
                      >
                        <Gift className="w-4 h-4 text-rose-500" />
                        <span>أهدِ هذا الكورس لصديق</span>
                      </a>
                    )}
                  </div>
                )}

                {/* مميزات الكورس */}
                <div className="pt-4 border-t border-[var(--th-outline)] space-y-2.5 text-xs text-[var(--th-text-muted)] font-semibold">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--th-success)' }}
                    />
                    <span>
                      {course.accessDurationDays && course.accessDurationDays > 0
                        ? `صلاحية الوصول لمدة ${course.accessDurationDays} يوماً`
                        : 'وصول كامل مدى الحياة لكافة المحاضرات'}
                    </span>
                  </div>
                  {course.certificateEnabled && (
                    <div className="flex items-center gap-2.5">
                      <Award className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>شهادة إتمام عند إنهاء المحتوى</span>
                    </div>
                  )}
                  {course.dripMode === 'sequential' && (
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
                      <span>فتح الدروس بالتتابع لضمان أفضل تحصيل</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--th-success)' }}
                    />
                    <span>محرر أكواد تفاعلي داخل الدروس</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--th-success)' }}
                    />
                    <span>امتحانات إلكترونية وتصحيح تلقائي</span>
                  </div>
                </div>

                <div className="p-3 th-surface-variant text-[11px] text-[var(--th-text-muted)] flex items-center gap-2 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
                  <span>تفعيل فوري بكود التفعيل الشخصي أو كود الهدية</span>
                </div>
              </div>
            </div>

            <div className="th-card p-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-xs font-black text-[var(--th-text)]">تحتاج مساعدة؟</h4>
                <p className="text-[11px] text-[var(--th-text-muted)] truncate">
                  تواصل مباشرة مع {siteConfig.teacher.shortName}
                </p>
              </div>
              <a
                href={siteConfig.contact.whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="th-btn-secondary text-xs px-4 py-2 shrink-0"
              >
                <span>واتساب</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
