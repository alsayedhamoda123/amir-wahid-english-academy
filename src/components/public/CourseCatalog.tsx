/**
 * @file CourseCatalog.tsx
 * معرض الكورسات بتصميم تقني حديث (Modern Tech Cards) مع فلترة سلسة وأنيميشن
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { getEffectiveCoursePrice } from '../../services/studyAllStorage';
import { ASSETS_3D, Banner3DHeader, PerspectiveCard } from '../common/TechVisuals';
import {
  Search,
  PlayCircle,
  Clock,
  Layers,
  CheckCircle2,
  ArrowLeft,
  Terminal,
  Users,
  Award,
  Tag,
  Sparkles,
  BookOpen,
} from 'lucide-react';

interface CourseCatalogProps {
  limit?: number;
  showTitle?: boolean;
  compactMode?: boolean;
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({
  limit,
  showTitle = true,
  compactMode = false,
}) => {
  const {
    courses,
    currentStudent,
    navigateToCourseDetails,
    navigateToCoursePlayer,
    openPaymentModal,
    navigateTo,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');

  const publishedCourses = useMemo(() => courses.filter((c) => c.published), [courses]);

  // فلاتر المراحل ديناميكية: تجمع المراحل المعرفة وأي مرحلة مخصصة أضافها المدرس
  const dynamicGradeFilters = useMemo(() => {
    const items: Array<{ id: string; title: string; shortTitle: string }> = [
      { id: 'all', title: 'كل الكورسات', shortTitle: 'الكل' },
    ];
    const seen = new Set<string>(['all']);
    siteConfig.grades
      .filter((g) => g.id !== 'all')
      .forEach((g) => {
        if (!seen.has(g.id)) {
          seen.add(g.id);
          items.push({ id: g.id, title: g.title, shortTitle: g.shortTitle });
        }
      });
    publishedCourses.forEach((c) => {
      const label = (c.gradeLabel || '').trim();
      const key = (c.grade || label).trim();
      if (label && key && !seen.has(key)) {
        seen.add(key);
        items.push({ id: key, title: label, shortTitle: label });
      }
    });
    return items;
  }, [publishedCourses]);

  const filteredCourses = useMemo(() => {
    return publishedCourses.filter((c) => {
      const matchesSearch =
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesGrade =
        selectedGrade === 'all' ||
        c.grade === selectedGrade ||
        (c.gradeLabel || '').trim() === selectedGrade;

      const matchesPrice =
        priceFilter === 'all' ||
        (priceFilter === 'free' && c.isFree) ||
        (priceFilter === 'paid' && !c.isFree);

      return matchesSearch && matchesGrade && matchesPrice;
    });
  }, [publishedCourses, searchQuery, selectedGrade, priceFilter]);

  const displayedCourses = limit ? filteredCourses.slice(0, limit) : filteredCourses;

  const freeCount = useMemo(
    () => publishedCourses.filter((c) => c.isFree).length,
    [publishedCourses]
  );

  return (
    <section className={compactMode ? 'py-16 transition-colors' : 'py-10 pb-20 transition-colors'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* رأس الصفحة ثلاثي الأبعاد في صفحة الكورسات الكاملة */}
        {!compactMode && showTitle && (
          <div className="mb-10">
            <Banner3DHeader
              imageSrc={ASSETS_3D.coursesWorkspace}
              imageAlt={`مساحة عمل وكورسات ${siteConfig.teacher.subject}`}
              eyebrowIcon={<Terminal className="w-4 h-4" />}
              eyebrowText="المسارات الدراسية والتدريب العملي"
              title={`كورسات ${siteConfig.teacher.subject} والذكاء الاصطناعي`}
              subtitle={`استكشف كافة المسارات المعتمدة مع ${siteConfig.teacher.name} — شرح عملي بالأكواد، امتحانات تفاعلية، وتفعيل فوري.`}
              aside={
                <div className="grid grid-cols-2 gap-4 sm:gap-6 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 text-right min-w-[230px]">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white flex items-center gap-1.5">
                      <BookOpen className="w-5 h-5 text-blue-300" />
                      <span>{publishedCourses.length}</span>
                    </div>
                    <span className="text-[11px] text-slate-300 font-semibold">كورس منشور</span>
                  </div>
                  <div className="border-r border-white/15 pr-4">
                    <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-emerald-300">
                      {freeCount}
                    </div>
                    <span className="text-[11px] text-slate-300 font-semibold">متاح مجاناً</span>
                  </div>
                </div>
              }
            >
              <div className="relative max-w-md pt-1">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 mt-0.5 w-4 h-4 text-slate-300" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم الكورس أو الموضوع..."
                  className="w-full pr-11 pl-4 py-3.5 rounded-2xl bg-slate-950/65 backdrop-blur-md border border-white/20 text-sm text-white placeholder:text-slate-300/80 focus:outline-none focus:border-blue-400 transition-colors"
                />
              </div>
            </Banner3DHeader>
          </div>
        )}

        {/* رأس القسم المختصر في الصفحة الرئيسية */}
        {compactMode && showTitle && (
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 text-right">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] mb-2">
                <Terminal className="w-4 h-4" />
                <span>المسارات الدراسية المعتمدة</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
                كورسات {siteConfig.teacher.subject} المميزة
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xl">
                اختر مسارك الدراسي وابدأ التطبيق العملي مع {siteConfig.teacher.name}.
              </p>
            </div>

            <button
              onClick={() => navigateTo('courses')}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--color-primary)] hover:underline shrink-0"
            >
              <span>عرض جميع الكورسات ({publishedCourses.length})</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* شريط البحث والفلترة يظهر بالكامل في صفحة الكورسات أو بشكل مختصر في الرئيسية */}
        {!compactMode ? (
          <div className="mb-8 space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              {!showTitle ? (
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث باسم الكورس أو الموضوع..."
                    className="w-full pr-10 pl-4 py-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--color-primary)] transition-colors"
                  />
                </div>
              ) : (
                <div className="text-xs sm:text-sm font-bold text-[var(--text-muted)]">
                  عرض <span className="font-mono text-[var(--text-primary)]">{displayedCourses.length}</span> من{' '}
                  <span className="font-mono text-[var(--text-primary)]">{publishedCourses.length}</span> كورس
                </div>
              )}

              <div className="flex items-center gap-1 p-1 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] shrink-0">
                <button
                  onClick={() => setPriceFilter('all')}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    priceFilter === 'all'
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  الكل
                </button>
                <button
                  onClick={() => setPriceFilter('free')}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    priceFilter === 'free'
                      ? 'bg-[var(--color-accent)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  مجاني
                </button>
                <button
                  onClick={() => setPriceFilter('paid')}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    priceFilter === 'paid'
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  مدفوع
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {dynamicGradeFilters.map((grade) => (
                <button
                  key={grade.id}
                  onClick={() => setSelectedGrade(grade.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                    selectedGrade === grade.id
                      ? 'text-white border-transparent shadow-sm'
                      : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                  style={
                    selectedGrade === grade.id
                      ? {
                          background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                        }
                      : undefined
                  }
                >
                  {grade.title}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* فلتر سريع خفيف في الصفحة الرئيسية */
          <div className="flex items-center gap-2 overflow-x-auto pb-6 scrollbar-none">
            {dynamicGradeFilters.map((grade) => (
              <button
                key={grade.id}
                onClick={() => setSelectedGrade(grade.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  selectedGrade === grade.id
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
                style={
                  selectedGrade === grade.id
                    ? {
                        background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                      }
                    : undefined
                }
              >
                {grade.shortTitle}
              </button>
            ))}
          </div>
        )}

        {/* شبكة البطاقات */}
        {displayedCourses.length === 0 ? (
          <div className="text-center py-16 bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-subtle)] p-8">
            <Layers className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3 opacity-60" />
            <h3 className="text-base font-extrabold text-[var(--text-primary)]">
              {courses.length === 0 ? 'لا يوجد كورسات حتى الآن' : 'لا توجد كورسات مطابقة للبحث'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {courses.length === 0
                ? 'سيقوم البشمهندس برفع وإتاحة الكورسات الدراسية قريباً.'
                : 'جرب اختيار مرحلة دراسية أخرى أو مسح كلمة البحث.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayedCourses.map((course, idx) => {
              const isEnrolled = currentStudent?.enrolledCourseIds.includes(course.id) || false;
              const priceInfo = getEffectiveCoursePrice(course);
              const metaItems = [course.gradeLabel, course.level]
                .map((v) => (v || '').trim())
                .filter(Boolean);

              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="h-full"
                >
                  <PerspectiveCard
                    maxTilt={4.5}
                    className="h-full rounded-[1.75rem]"
                  >
                    <article className="group relative h-full flex flex-col bg-[var(--bg-surface)] rounded-[1.75rem] overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--color-primary)]/70 transition-all duration-300 shadow-sm hover:shadow-2xl">
                  {/* صورة الغلاف العصرية */}
                  <div
                    onClick={() => navigateToCourseDetails(course.id)}
                    className="relative aspect-[16/10] overflow-hidden bg-slate-950 cursor-pointer"
                  >
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/15" />

                    {/* شارات علوية أنيقة */}
                    <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {course.featuredBadge && (
                          <span className="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950 text-[10px] font-black flex items-center gap-1 shadow-sm">
                            <Sparkles className="w-3 h-3" />
                            <span>{course.featuredBadge}</span>
                          </span>
                        )}
                      </div>

                      {!course.isFree && priceInfo.isDiscountActive && (
                        <span className="px-2.5 py-1 rounded-xl bg-rose-500 text-white text-[10px] font-black flex items-center gap-1 shadow-sm">
                          <Tag className="w-3 h-3" />
                          <span>خصم {priceInfo.discountPercent}%</span>
                        </span>
                      )}
                    </div>

                    {/* المرحلة والسعر أسفل الغلاف */}
                    <div className="absolute bottom-3.5 inset-x-4 flex items-end justify-between gap-2 text-white">
                      <div className="text-[11px] font-bold text-slate-200 truncate">
                        {metaItems.length > 0 ? metaItems.join(' · ') : 'كورس شامل'}
                      </div>

                      {isEnrolled ? (
                        <span
                          className="px-2.5 py-1 rounded-xl bg-slate-950/65 backdrop-blur-md text-[11px] font-extrabold flex items-center gap-1 border border-emerald-400/30 shrink-0"
                          style={{ color: 'var(--color-accent)' }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>مُفعّل</span>
                        </span>
                      ) : course.isFree ? (
                        <span className="px-3 py-1 rounded-xl bg-emerald-500/95 text-white text-xs font-black shrink-0 shadow-sm">
                          مجاني
                        </span>
                      ) : (
                        <div className="flex items-baseline gap-1.5 bg-slate-950/65 backdrop-blur-md px-3 py-1 rounded-xl border border-white/15 shrink-0">
                          {priceInfo.originalPrice && (
                            <span className="text-[10px] text-slate-300 line-through font-mono">
                              {priceInfo.originalPrice}
                            </span>
                          )}
                          <span className="font-mono tabular-nums text-base font-black text-white">
                            {priceInfo.currentPrice}{' '}
                            <span className="text-[10px] font-bold text-slate-200">
                              {siteConfig.payments.currencySymbol}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* جسم البطاقة */}
                  <div className="p-6 flex-1 flex flex-col justify-between text-right gap-5">
                    <div className="space-y-2.5">
                      <h3
                        onClick={() => navigateToCourseDetails(course.id)}
                        className="text-lg font-black text-[var(--text-primary)] leading-snug group-hover:text-[var(--color-primary)] cursor-pointer transition-colors line-clamp-2"
                      >
                        {course.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                        {course.subtitle || course.description}
                      </p>

                      {/* شريط المعلومات المختصر */}
                      <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] font-bold text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                          {course.totalDurationHours} ساعة
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                          {course.modules.length} وحدات
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Users className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                          {course.enrolledCount}
                        </span>
                        {course.certificateEnabled && (
                          <span className="inline-flex items-center gap-1 text-amber-500">
                            <Award className="w-3.5 h-3.5" />
                            <span>شهادة</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* أزرار الإجراءات */}
                    <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center gap-2.5">
                      <button
                        onClick={() => navigateToCourseDetails(course.id)}
                        className="py-2.5 px-4 text-xs font-bold rounded-xl bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors whitespace-nowrap"
                      >
                        التفاصيل
                      </button>

                      {isEnrolled || course.isFree ? (
                        <button
                          onClick={() => navigateToCoursePlayer(course.id)}
                          className="flex-1 py-2.5 px-4 text-xs font-extrabold rounded-xl text-white text-center shadow-sm transition-transform active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
                          style={{ backgroundColor: 'var(--color-accent)' }}
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>{isEnrolled ? 'متابعة التعلم' : 'ابدأ مجاناً'}</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => openPaymentModal(course)}
                          className="flex-1 py-2.5 px-4 text-xs font-extrabold rounded-xl text-white text-center shadow-md transition-transform active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
                          style={{
                            background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                          }}
                        >
                          <span>اشترك الآن</span>
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                    </article>
                  </PerspectiveCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
