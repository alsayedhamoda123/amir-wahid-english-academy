/**
 * @file CourseCatalog.tsx
 * معرض الكورسات المتجاوب الموحد بمتغيرات Ustaz Design System
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { getEffectiveCoursePrice } from '../../services/studyAllStorage';
import {
  Search,
  PlayCircle,
  Clock,
  Layers,
  CheckCircle2,
  ArrowLeft,
  Languages,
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

type StageFilter = 'all' | 'primary' | 'prep' | 'secondary';

function detectGradeStage(gradeId: string): StageFilter {
  if (gradeId.startsWith('prim')) return 'primary';
  if (gradeId.startsWith('prep')) return 'prep';
  if (gradeId.startsWith('sec')) return 'secondary';
  return 'all';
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
  const [selectedStage, setSelectedStage] = useState<StageFilter>('all');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');

  const publishedCourses = useMemo(() => courses.filter((c) => c.published), [courses]);

  const stageCounts = useMemo(() => {
    const counts = { all: publishedCourses.length, primary: 0, prep: 0, secondary: 0 };
    publishedCourses.forEach((c) => {
      const st = detectGradeStage(c.grade);
      if (st !== 'all') counts[st] += 1;
    });
    return counts;
  }, [publishedCourses]);

  const stageTabs: Array<{ id: StageFilter; label: string; count: number }> = [
    { id: 'all', label: 'كل المراحل', count: stageCounts.all },
    { id: 'primary', label: 'الابتدائية (1–6)', count: stageCounts.primary },
    { id: 'prep', label: 'الإعدادية (1–3)', count: stageCounts.prep },
    { id: 'secondary', label: 'الثانوية (1–3)', count: stageCounts.secondary },
  ];

  const dynamicGradeFilters = useMemo(() => {
    const items: Array<{ id: string; title: string; shortTitle: string; stage?: string }> = [];
    const seen = new Set<string>(['all']);
    siteConfig.grades
      .filter((g) => g.id !== 'all')
      .forEach((g) => {
        if (selectedStage === 'all' || g.stage === selectedStage || detectGradeStage(g.id) === selectedStage) {
          if (!seen.has(g.id)) {
            seen.add(g.id);
            items.push({ id: g.id, title: g.title, shortTitle: g.shortTitle, stage: g.stage });
          }
        }
      });
    publishedCourses.forEach((c) => {
      const label = (c.gradeLabel || '').trim();
      const key = (c.grade || label).trim();
      const st = detectGradeStage(key);
      if (selectedStage === 'all' || st === selectedStage) {
        if (label && key && !seen.has(key)) {
          seen.add(key);
          items.push({ id: key, title: label, shortTitle: label, stage: st });
        }
      }
    });
    return items;
  }, [publishedCourses, selectedStage]);

  const handleStageSelect = (stage: StageFilter) => {
    setSelectedStage(stage);
    setSelectedGrade('all');
  };

  const filteredCourses = useMemo(() => {
    return publishedCourses.filter((c) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.gradeLabel || '').toLowerCase().includes(q);

      const courseStage = detectGradeStage(c.grade);
      const matchesStage = selectedStage === 'all' || courseStage === selectedStage;

      const matchesGrade =
        selectedGrade === 'all' ||
        c.grade === selectedGrade ||
        (c.gradeLabel || '').trim() === selectedGrade;

      const matchesPrice =
        priceFilter === 'all' ||
        (priceFilter === 'free' && c.isFree) ||
        (priceFilter === 'paid' && !c.isFree);

      return matchesSearch && matchesStage && matchesGrade && matchesPrice;
    });
  }, [publishedCourses, searchQuery, selectedStage, selectedGrade, priceFilter]);

  const displayedCourses = limit ? filteredCourses.slice(0, limit) : filteredCourses;

  const freeCount = useMemo(
    () => publishedCourses.filter((c) => c.isFree).length,
    [publishedCourses]
  );

  const totalUnitsCount = useMemo(
    () => publishedCourses.reduce((sum, c) => sum + c.modules.length, 0),
    [publishedCourses]
  );

  return (
    <section className={compactMode ? 'py-4 transition-colors' : 'py-8 pb-24 lg:pb-20 transition-colors'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* رأس صفحة الكورسات الكاملة */}
        {!compactMode && showTitle && (
          <div className="th-card-lg p-6 sm:p-8 lg:p-10 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="ambient-orb-a absolute -top-20 -left-16 w-64 h-64 rounded-full blur-[95px] opacity-20 pointer-events-none"
              style={{ background: 'var(--th-primary)' }}
            />
            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl text-right min-w-0">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[var(--th-primary)]">
                  <Languages className="w-4 h-4 shrink-0" />
                  <span>المنهج المصري المحدّث 2025/2026</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--th-text)] leading-[1.45]">
                  كورسات {siteConfig.teacher.subject} (من 1 ابتدائي إلى 3 ثانوي)
                </h1>
                <p className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed">
                  اختر صفك الدراسي مع {siteConfig.teacher.name} — كل كورس منظم إلى وحدات ودروس وصفحات (مفردات + قواعد + قراءة وكتابة + كويز تفاعلي بتصحيح فوري).
                </p>

                <div className="relative max-w-md pt-2">
                  <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 mt-1 w-4 h-4 text-[var(--th-text-muted)] pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بالصف الدراسي أو اسم الوحدة (مثال: تالتة ثانوي، Gen Alpha)..."
                    className="th-input text-xs sm:text-sm"
                    style={{ paddingRight: '2.6rem' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 shrink-0 w-full sm:w-auto sm:min-w-[230px]">
                <div className="th-surface-variant p-4 text-center">
                  <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--th-text)] flex items-center justify-center gap-1.5">
                    <BookOpen className="w-5 h-5 text-[var(--th-primary)]" />
                    <span>{publishedCourses.length}</span>
                  </div>
                  <span className="text-[11px] font-bold text-[var(--th-text-muted)]">كورس كامل</span>
                </div>
                <div className="th-surface-variant p-4 text-center">
                  <div
                    className="text-2xl sm:text-3xl font-black font-mono tabular-nums"
                    style={{ color: 'var(--th-success)' }}
                  >
                    {freeCount > 0 ? freeCount : totalUnitsCount}
                  </div>
                  <span className="text-[11px] font-bold text-[var(--th-text-muted)]">
                    {freeCount > 0 ? 'متاح مجاناً' : 'وحدة تعليمية'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* رأس القسم المختصر في الصفحة الرئيسية */}
        {compactMode && showTitle && (
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-right">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--th-text)] leading-[1.45]">
                استكشف كورساتنا الـ {publishedCourses.length}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--th-text-muted)]">
                اختر المرحلة والصف الدراسي وابدأ الدرس التجريبي المجاني مع {siteConfig.teacher.name}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('courses')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[var(--th-primary)] hover:underline shrink-0 self-start sm:self-auto"
            >
              <span>عرض الكل ({publishedCourses.length})</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* شريط الفلترة بمستويين: المرحلة ثم الصف الدراسي */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {stageTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleStageSelect(tab.id)}
                  className={`th-chip whitespace-nowrap ${selectedStage === tab.id ? 'th-chip-active' : ''}`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            {!compactMode && (
              <div className="flex items-center gap-1 p-1 th-surface-variant shrink-0 self-start sm:self-auto">
                {(
                  [
                    { id: 'all', label: 'الكل' },
                    { id: 'free', label: 'مجاني' },
                    { id: 'paid', label: 'مدفوع' },
                  ] as const
                ).map((pf) => (
                  <button
                    key={pf.id}
                    type="button"
                    onClick={() => setPriceFilter(pf.id)}
                    className={`px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      priceFilter === pf.id
                        ? 'th-chip-active'
                        : 'text-[var(--th-text-muted)] hover:text-[var(--th-text)]'
                    }`}
                    style={{ borderRadius: 'var(--th-radius-sm)' }}
                  >
                    {pf.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedStage !== 'all' && dynamicGradeFilters.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                type="button"
                onClick={() => setSelectedGrade('all')}
                className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-colors whitespace-nowrap ${
                  selectedGrade === 'all'
                    ? 'border-[var(--th-primary)] bg-[var(--th-primary-container)] text-[var(--th-text)]'
                    : 'border-[var(--th-outline)] text-[var(--th-text-muted)] hover:text-[var(--th-text)]'
                }`}
              >
                كل صفوف المرحلة
              </button>
              {dynamicGradeFilters.map((grade) => (
                <button
                  key={grade.id}
                  type="button"
                  onClick={() => setSelectedGrade(grade.id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-colors whitespace-nowrap ${
                    selectedGrade === grade.id
                      ? 'border-[var(--th-primary)] bg-[var(--th-primary-container)] text-[var(--th-text)]'
                      : 'border-[var(--th-outline)] text-[var(--th-text-muted)] hover:text-[var(--th-text)]'
                  }`}
                >
                  {grade.shortTitle}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* شبكة البطاقات */}
        {displayedCourses.length === 0 ? (
          <div className="th-card text-center py-14 px-6 space-y-2">
            <Layers className="w-10 h-10 text-[var(--th-text-muted)] mx-auto opacity-60" />
            <h3 className="text-base font-black text-[var(--th-text)]">
              {courses.length === 0 ? 'لا يوجد كورسات حتى الآن' : 'لا توجد كورسات مطابقة للبحث'}
            </h3>
            <p className="text-xs text-[var(--th-text-muted)]">
              {courses.length === 0
                ? 'سيقوم المدرس برفع وإتاحة الكورسات الدراسية قريباً.'
                : 'جرب اختيار مرحلة دراسية أخرى أو مسح كلمة البحث.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {displayedCourses.map((course, idx) => {
              const isEnrolled = currentStudent?.enrolledCourseIds.includes(course.id) || false;
              const priceInfo = getEffectiveCoursePrice(course);
              const metaItems = [course.gradeLabel, course.level]
                .map((v) => (v || '').trim())
                .filter(Boolean);

              return (
                <motion.article
                  key={course.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="th-card group h-full flex flex-col overflow-hidden hover:-translate-y-1"
                >
                  {/* الغلاف */}
                  <div
                    onClick={() => navigateToCourseDetails(course.id)}
                    className="relative aspect-[16/10] overflow-hidden bg-slate-900 cursor-pointer"
                  >
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                    {/* شارات علوية */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      <div>
                        {course.featuredBadge && (
                          <span
                            className="px-2.5 py-1 text-[10px] font-black inline-flex items-center gap-1 shadow-sm"
                            style={{
                              backgroundColor: 'var(--th-warning)',
                              color: '#1A1100',
                              borderRadius: 'var(--th-radius-sm)',
                            }}
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>{course.featuredBadge}</span>
                          </span>
                        )}
                      </div>

                      {!course.isFree && priceInfo.isDiscountActive && (
                        <span
                          className="px-2.5 py-1 text-[10px] font-black inline-flex items-center gap-1 shadow-sm"
                          style={{
                            backgroundColor: 'var(--th-error)',
                            color: '#FFFFFF',
                            borderRadius: 'var(--th-radius-sm)',
                          }}
                        >
                          <Tag className="w-3 h-3" />
                          <span>خصم {priceInfo.discountPercent}%</span>
                        </span>
                      )}
                    </div>

                    {/* المرحلة والسعر */}
                    <div className="absolute bottom-3 inset-x-3.5 flex items-end justify-between gap-2 text-white">
                      <span className="text-[11px] font-bold text-white/90 truncate">
                        {metaItems.length > 0 ? metaItems.join(' · ') : 'كورس شامل'}
                      </span>

                      {isEnrolled ? (
                        <span
                          className="px-2.5 py-1 bg-black/65 backdrop-blur-md text-[11px] font-black inline-flex items-center gap-1 shrink-0"
                          style={{ color: 'var(--th-success)', borderRadius: 'var(--th-radius-sm)' }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>مُفعّل</span>
                        </span>
                      ) : course.isFree ? (
                        <span
                          className="px-3 py-1 text-xs font-black shrink-0"
                          style={{
                            backgroundColor: 'var(--th-success)',
                            color: '#062814',
                            borderRadius: 'var(--th-radius-sm)',
                          }}
                        >
                          مجاني
                        </span>
                      ) : (
                        <div
                          className="flex items-baseline gap-1.5 bg-black/65 backdrop-blur-md px-3 py-1 shrink-0"
                          style={{ borderRadius: 'var(--th-radius-sm)' }}
                        >
                          {priceInfo.originalPrice && (
                            <span className="text-[10px] text-white/70 line-through font-mono">
                              {priceInfo.originalPrice}
                            </span>
                          )}
                          <span className="font-mono tabular-nums text-sm sm:text-base font-black text-white">
                            {priceInfo.currentPrice}{' '}
                            <span className="text-[10px] font-bold text-white/80">
                              {siteConfig.payments.currencySymbol}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* محتوى البطاقة */}
                  <div className="p-5 flex-1 flex flex-col justify-between text-right gap-4">
                    <div className="space-y-2">
                      <h3
                        onClick={() => navigateToCourseDetails(course.id)}
                        className="text-base sm:text-lg font-black text-[var(--th-text)] leading-snug group-hover:text-[var(--th-primary)] cursor-pointer transition-colors line-clamp-2"
                      >
                        {course.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--th-text-muted)] line-clamp-2 leading-relaxed">
                        {course.subtitle || course.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1.5 text-[11px] font-bold text-[var(--th-text-muted)]">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[var(--th-primary)]" />
                          {course.totalDurationHours} ساعة
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-[var(--th-primary)]" />
                          {course.modules.length} وحدات
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Users className="w-3.5 h-3.5 text-[var(--th-primary)]" />
                          {course.enrolledCount}
                        </span>
                        {course.certificateEnabled && (
                          <span
                            className="inline-flex items-center gap-1"
                            style={{ color: 'var(--th-warning)' }}
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>شهادة</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* أزرار البطاقة */}
                    <div className="pt-3.5 border-t border-[var(--th-outline)] flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigateToCourseDetails(course.id)}
                        className="th-btn-outline text-xs px-4 whitespace-nowrap"
                      >
                        التفاصيل
                      </button>

                      {isEnrolled || course.isFree ? (
                        <button
                          type="button"
                          onClick={() => navigateToCoursePlayer(course.id)}
                          className="flex-1 th-btn-secondary text-xs whitespace-nowrap"
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>{isEnrolled ? 'متابعة التعلم' : 'ابدأ مجاناً'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openPaymentModal(course)}
                          className="flex-1 th-btn-primary text-xs whitespace-nowrap"
                        >
                          <span>اشترك الآن</span>
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
