/**
 * @file CourseDetailsView.tsx
 * صفحة تفاصيل الكورس الكاملة مع المنهج والوحدات والدروس التجريبية
 * متوافقة بالكامل مع الثيم الفاتح (Light Mode) والداكن (Dark Mode) عبر متغيرات siteConfig
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { normalizeVideoUrl } from '../../services/storage';
import { getEffectiveCoursePrice } from '../../services/studyAllStorage';
import { getCourseAccessStatus } from '../../lib/security';
import {
  Clock,
  Layers,
  Users,
  CheckCircle,
  PlayCircle,
  Lock,
  ChevronDown,
  ChevronUp,
  Award,
  ExternalLink,
  ShieldCheck,
  Tag,
  Gift,
  ListChecks,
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
      <div className="py-20 text-center bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-[70vh] flex flex-col items-center justify-center px-4">
        <p className="text-sm font-bold text-[var(--text-muted)]">لا يوجد كورس محدد حالياً.</p>
        <button
          onClick={() => navigateTo('courses')}
          className="mt-4 px-5 py-2.5 text-white rounded-xl text-xs font-bold"
          style={{ backgroundColor: 'var(--color-primary)' }}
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
    <div className="py-8 bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen transition-colors text-right">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* مسار التنقل (Breadcrumbs) */}
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-6">
          <button onClick={() => navigateTo('home')} className="hover:text-[var(--color-primary)]">
            الرئيسية
          </button>
          <span>/</span>
          <button onClick={() => navigateTo('courses')} className="hover:text-[var(--color-primary)]">
            الكورسات
          </button>
          <span>/</span>
          <span className="text-[var(--text-primary)] font-bold truncate max-w-xs">
            {course.title}
          </span>
        </div>

        {/* رأس الكورس التعريفي */}
        <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] shadow-sm mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--color-primary)]">
                {course.gradeLabel && (
                  <>
                    <span>{course.gradeLabel}</span>
                    <span>·</span>
                  </>
                )}
                <span className="text-[var(--text-muted)]">المستوى: {course.level}</span>
                {course.featuredBadge && (
                  <>
                    <span>·</span>
                    <span className="text-amber-500 font-extrabold">{course.featuredBadge}</span>
                  </>
                )}
                {course.isFree && (
                  <>
                    <span>·</span>
                    <span style={{ color: 'var(--color-accent)' }}>كورس مجاني مفتوح للجميع</span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[var(--text-primary)] leading-tight">
                {course.title}
              </h1>

              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {course.subtitle || course.description}
              </p>

              {/* بيانات الإحصائيات الفورية */}
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs sm:text-sm text-[var(--text-muted)]">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>{course.totalDurationHours} ساعة تعليمية</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>{course.modules.length} وحدات ({totalLessons} درس)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>{course.enrolledCount.toLocaleString('ar-EG')} طالب مشترك</span>
                </div>
              </div>

              <div className="text-xs text-[var(--text-muted)] pt-1">
                إعداد وتقديم:{' '}
                <span className="font-bold text-[var(--text-primary)]">
                  {siteConfig.teacher.name}
                </span>{' '}
                ({siteConfig.teacher.title})
              </div>
            </div>

            {/* بطاقة الفيديو التعريفي أو الغلاف */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl overflow-hidden aspect-video bg-[var(--bg-canvas)] relative shadow-md border border-[var(--border-subtle)]">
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
            </div>
          </div>
        </div>

        {/* المنهج وتفاصيل المحتوى */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* العمود الرئيسي (8 أعمدة) */}
          <div className="lg:col-span-8 space-y-8">
            {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
              <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] shadow-sm">
                <h2 className="text-lg font-black text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-[var(--color-primary)]" />
                  <span>ماذا ستتعلم في هذا الكورس:</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[var(--text-primary)]">
                  {course.whatYouWillLearn.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--color-accent)' }}
                      />
                      <span className="leading-snug">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {course.requirements && course.requirements.length > 0 && (
              <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] shadow-sm">
                <h2 className="text-lg font-black text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <ListChecks className="w-5 h-5 text-[var(--color-secondary)]" />
                  <span>المتطلبات المسبقة قبل البدء:</span>
                </h2>
                <ul className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  {course.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-secondary)] shrink-0 mt-2" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* تفاصيل المنهج والوحدات والدروس */}
            <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[var(--color-primary)]" />
                  <span>محتويات المنهج والوحدات الدراسية</span>
                </h2>
                <span className="text-xs text-[var(--text-muted)] font-mono">
                  {course.modules.length} وحدات · {totalLessons} درس
                </span>
              </div>

              {course.modules.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--text-muted)]">
                  لم يتم إضافة وحدات دراسية في هذا الكورس حتى الآن.
                </div>
              ) : (
                <div className="space-y-4">
                  {course.modules.map((mod, modIdx) => {
                    const isExpanded = expandedModules[mod.id] ?? true;

                    return (
                      <div
                        key={mod.id}
                        className="rounded-2xl border border-[var(--border-subtle)] overflow-hidden"
                      >
                        <button
                          onClick={() => toggleModule(mod.id)}
                          className="w-full p-4 bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-between text-right transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-black flex items-center justify-center font-mono">
                              {modIdx + 1}
                            </span>
                            <div>
                              <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                                {mod.title}
                              </h3>
                              {mod.description && (
                                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                                  {mod.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] shrink-0">
                            <span>{mod.lessons.length} دروس</span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
                            {mod.lessons.length === 0 ? (
                              <div className="p-4 text-xs text-[var(--text-muted)]">
                                لا توجد دروس مضافة داخل هذه الوحدة بعد.
                              </div>
                            ) : (
                              mod.lessons.map((lesson) => {
                                const canPlay = isEnrolled || course.isFree || lesson.isFreePreview;

                                return (
                                  <div
                                    key={lesson.id}
                                    className="p-3.5 sm:px-4 flex items-center justify-between gap-4 text-xs hover:bg-[var(--bg-surface-hover)] transition-colors"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      {canPlay ? (
                                        <button
                                          onClick={() => navigateToCoursePlayer(course.id, lesson.id)}
                                          className="w-8 h-8 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white transition-colors flex items-center justify-center shrink-0"
                                          title="تشغيل الدرس"
                                        >
                                          <PlayCircle className="w-4 h-4" />
                                        </button>
                                      ) : (
                                        <div className="w-8 h-8 rounded-xl bg-[var(--bg-canvas)] text-[var(--text-muted)] flex items-center justify-center shrink-0">
                                          <Lock className="w-3.5 h-3.5" />
                                        </div>
                                      )}

                                      <div className="min-w-0">
                                        <h4 className="font-bold text-[var(--text-primary)] truncate">
                                          {lesson.title}
                                        </h4>
                                        <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] mt-0.5">
                                          <span>{lesson.durationMinutes} دقيقة</span>
                                          {lesson.attachments?.length > 0 && (
                                            <>
                                              <span>·</span>
                                              <span>مرفق ملفات</span>
                                            </>
                                          )}
                                          {lesson.quizId && (
                                            <>
                                              <span>·</span>
                                              <span className="text-[var(--color-secondary)] font-bold">
                                                يتضمن امتحان
                                              </span>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="shrink-0 flex items-center gap-2">
                                      {lesson.isFreePreview && !isEnrolled && !course.isFree && (
                                        <button
                                          onClick={() => navigateToCoursePlayer(course.id, lesson.id)}
                                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-white"
                                          style={{ backgroundColor: 'var(--color-accent)' }}
                                        >
                                          حصة مجانية
                                        </button>
                                      )}

                                      {canPlay && (
                                        <button
                                          onClick={() => navigateToCoursePlayer(course.id, lesson.id)}
                                          className="text-[var(--color-primary)] hover:underline font-bold"
                                        >
                                          فتح الدرس
                                        </button>
                                      )}

                                      {canPlay && lesson.quizId && (
                                        <button
                                          onClick={() => navigateToQuiz(lesson.quizId!, course.id)}
                                          className="text-[var(--color-secondary)] hover:underline font-bold"
                                        >
                                          الامتحان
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
          </div>

          {/* العمود الجانبي الثابت للاشتراك (4 أعمدة) */}
          <div className="lg:col-span-4 sticky top-24 space-y-6">
            <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] shadow-xl">
              <div className="mb-4">
                <span className="text-xs text-[var(--text-muted)] block mb-1">
                  حالة الاشتراك في الكورس
                </span>
                {course.isFree ? (
                  <div
                    className="text-2xl font-black"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    مجاني بالكامل
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {priceInfo.isDiscountActive && (
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2 text-xs font-extrabold text-amber-500">
                        <span className="flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5" />
                          <span>{priceInfo.discountLabel || 'عرض لفترة محدودة'}</span>
                        </span>
                        {countdownText && (
                          <span className="font-mono" dir="ltr">
                            {countdownText}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-3xl font-black text-[var(--text-primary)] font-mono">
                        {priceInfo.currentPrice}
                      </span>
                      <span className="text-sm font-bold text-[var(--color-primary)]">
                        {siteConfig.payments.currencySymbol}
                      </span>
                      {priceInfo.originalPrice && (
                        <>
                          <span className="text-sm text-[var(--text-muted)] line-through font-mono">
                            {priceInfo.originalPrice} {siteConfig.payments.currencySymbol}
                          </span>
                          <span className="text-xs font-extrabold text-emerald-500">
                            وفر {priceInfo.discountPercent}%
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {isEnrolled ? (
                <button
                  onClick={() => navigateToCoursePlayer(course.id)}
                  className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2"
                  style={{ backgroundColor: 'var(--color-accent)' }}
                >
                  <PlayCircle className="w-5 h-5" />
                  <span>دخول لمشاهدة دروس الكورس</span>
                </button>
              ) : course.isFree ? (
                <button
                  onClick={() => navigateToCoursePlayer(course.id)}
                  className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  <PlayCircle className="w-5 h-5" />
                  <span>ابدأ التعلم الآن مجاناً</span>
                </button>
              ) : (
                <div className="space-y-2.5">
                  {access.reason === 'expired' && (
                    <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-500 text-center">
                      انتهت صلاحية اشتراكك السابق في هذا الكورس — جدد الاشتراك للمتابعة
                    </div>
                  )}
                  <button
                    onClick={() => openPaymentModal(course, 'code')}
                    className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm shadow-lg transition-transform active:scale-95"
                    style={{
                      background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                    }}
                  >
                    {access.reason === 'expired'
                      ? 'تجديد الاشتراك بكود جديد'
                      : 'تفعيل الكود أو طلب اشتراك جديد'}
                  </button>
                  {(course.allowGifting ?? true) && (
                    <a
                      href={giftWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-rose-500 text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-2 transition-colors"
                    >
                      <Gift className="w-4 h-4 text-rose-500" />
                      <span>أهدِ هذا الكورس لصديق</span>
                    </a>
                  )}
                </div>
              )}

              <div className="pt-6 mt-6 border-t border-[var(--border-subtle)] space-y-3 text-xs text-[var(--text-muted)]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {course.accessDurationDays && course.accessDurationDays > 0
                      ? `صلاحية الوصول لمدة ${course.accessDurationDays} يوماً`
                      : 'وصول كامل مدى الحياة لكافة المحاضرات والتحديثات'}
                  </span>
                </div>
                {course.certificateEnabled && (
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>شهادة إتمام عند إنهاء محتوى الكورس</span>
                  </div>
                )}
                {course.dripMode === 'sequential' && (
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                    <span>فتح الدروس بالتتابع لضمان أفضل تحصيل</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>محرر أكواد تفاعلي لتطبيق التمارين</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>امتحانات إلكترونية وتصحيح تلقائي</span>
                </div>
              </div>

              <div className="mt-6 p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                <span>تفعيل فوري للكورس باستخدام كود التفعيل أو كود الهدية</span>
              </div>
            </div>

            <div className="bg-[var(--bg-surface)] rounded-3xl p-5 border border-[var(--border-subtle)]">
              <h4 className="text-xs font-extrabold text-[var(--text-primary)] mb-1">
                تحتاج مساعدة في الاشتراك؟
              </h4>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                تواصل مع {siteConfig.teacher.name} مباشرة على الواتساب.
              </p>
              <a
                href={siteConfig.contact.whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2"
                style={{ backgroundColor: 'var(--color-accent)' }}
              >
                <span>تواصل واتساب الآن</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
