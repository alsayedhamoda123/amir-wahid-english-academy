/**
 * @file Hero.tsx
 * الواجهة الرئيسية (Hero) بتصميم Academy Landing Page + Ustaz Design System
 * متكيفة 100% مع جميع الـ 100 ثيم (داكن، فاتح، ناعم، حاد، زجاجي، بروتاليست، كبسولي...)
 */

import React from 'react';
import { motion } from 'motion/react';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  Terminal,
  KeyRound,
  PlayCircle,
  CheckCircle2,
  BookOpen,
  Users,
  Award,
  FileCheck2,
  ExternalLink,
} from 'lucide-react';

export const Hero: React.FC = () => {
  const { navigateTo, openPaymentModal, courses, students, quizzes, activeTheme } = useApp();

  const totalLessonsCount = courses.reduce(
    (sum, c) => sum + c.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
    0
  );

  const stats = [
    {
      label: 'كورس متاح',
      value: courses.length,
      icon: BookOpen,
    },
    {
      label: 'درس تفاعلي',
      value: totalLessonsCount,
      icon: PlayCircle,
    },
    {
      label: 'امتحان إلكتروني',
      value: quizzes.length,
      icon: FileCheck2,
    },
    {
      label: 'طالب مسجل',
      value: students.length,
      icon: Users,
    },
  ];

  return (
    <section className="relative overflow-hidden pt-9 pb-14 sm:pt-14 sm:pb-20 lg:py-20 border-b border-[var(--th-outline)]">
      {/* خلفيات ضوئية ناعمة متحركة بدلاً من الشبكة */}
      <div
        aria-hidden="true"
        className="ambient-orb-a absolute -top-24 right-[6%] w-72 h-72 sm:w-[26rem] sm:h-[26rem] rounded-full blur-[95px] opacity-25 pointer-events-none"
        style={{ background: 'var(--th-primary)' }}
      />
      <div
        aria-hidden="true"
        className="ambient-orb-b absolute -bottom-24 left-[4%] w-64 h-64 sm:w-[24rem] sm:h-[24rem] rounded-full blur-[100px] opacity-20 pointer-events-none"
        style={{ background: 'var(--th-secondary)' }}
      />
      <div
        aria-hidden="true"
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full blur-[110px] opacity-12 pointer-events-none"
        style={{ background: 'var(--th-gradient-brand)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
          {/* العمود الأيمن: النص والموشن جرافيك والأزرار */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5 sm:space-y-6 text-right min-w-0"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-extrabold th-surface-variant max-w-full">
              <span
                className="w-2 h-2 rounded-full shrink-0 animate-pulse"
                style={{ backgroundColor: 'var(--th-success)' }}
              />
              <Terminal className="w-3.5 h-3.5 text-[var(--th-primary)] shrink-0" />
              <span className="text-[var(--th-text)] truncate">{siteConfig.copy.hero.badge}</span>
            </div>

            <h1 className="hero-headline text-[1.75rem] sm:text-[2.6rem] lg:text-[3.1rem] font-extrabold text-[var(--th-text)] flex flex-col items-start gap-y-2.5 sm:gap-y-3.5">
              <span>{siteConfig.copy.hero.title}</span>
              <span className="hero-name-highlight">{siteConfig.copy.hero.highlight}</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[var(--th-text-muted)] leading-relaxed max-w-2xl font-medium">
              {siteConfig.copy.hero.subtitle}
            </p>

            {/* أزرار الإجراء الرئيسية */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigateTo('courses')}
                className="th-btn-primary text-sm px-7 py-3.5 group w-full sm:w-auto"
              >
                <span>{siteConfig.copy.hero.primaryCta}</span>
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => openPaymentModal(null, 'code')}
                className="th-btn-outline text-sm px-6 py-3.5 w-full sm:w-auto"
              >
                <KeyRound className="w-4 h-4 text-[var(--th-primary)]" />
                <span>{siteConfig.copy.hero.activateCodeCta}</span>
              </button>

              <a
                href={siteConfig.contact.whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs sm:text-sm font-bold text-[var(--th-text-muted)] hover:text-[var(--th-primary)] transition-colors"
              >
                <span>{siteConfig.copy.hero.secondaryCta}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>

          {/* العمود الأيسر: البطاقة المائلة التفاعلية (مطابقة لمرجع Academy Landing Page) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 min-w-0"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="th-card-lg p-3 sm:p-4 rotate-0 lg:rotate-[-2deg] hover:rotate-0 transition-transform duration-300 space-y-3">
                {/* شريط علوي أنيق */}
                <div className="flex items-center justify-between gap-2 px-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: 'var(--th-success)' }}
                    />
                    <span className="text-xs font-extrabold text-[var(--th-text)] truncate">
                      {siteConfig.teacher.subject} · درس تعريفي
                    </span>
                  </div>
                  <span
                    className="px-2.5 py-0.5 text-[10px] font-black rounded-full shrink-0"
                    style={{
                      backgroundColor: 'var(--th-primary-container)',
                      color: 'var(--th-text)',
                    }}
                  >
                    {activeTheme.name}
                  </span>
                </div>

                {/* صورة البشمهندس بتكوين نظيف */}
                <div
                  className="relative aspect-[16/11] overflow-hidden bg-slate-900"
                  style={{ borderRadius: 'var(--th-radius-md)' }}
                >
                  <img
                    src={siteConfig.teacher.avatarUrl}
                    alt={`${siteConfig.teacher.name} - ${siteConfig.teacher.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-3 right-3 left-3 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-black truncate">
                        {siteConfig.teacher.name}
                      </h2>
                      <p className="text-[11px] text-white/85 truncate">
                        {siteConfig.teacher.title}
                      </p>
                    </div>
                    <CheckCircle2
                      className="w-5 h-5 shrink-0"
                      style={{ color: 'var(--th-success)' }}
                    />
                  </div>
                </div>

                {/* صف الكود المختصر */}
                <div
                  className="p-3 text-left font-mono text-[11px] leading-relaxed overflow-x-auto th-surface-variant max-w-full"
                  dir="ltr"
                >
                  <div className="flex items-center justify-between text-[10px] text-[var(--th-text-muted)] mb-1.5 pb-1.5 border-b border-[var(--th-outline)]">
                    <span className="font-bold">academy_lab.py</span>
                    <span style={{ color: 'var(--th-success)' }}>● ready</span>
                  </div>
                  <pre className="whitespace-pre text-[var(--th-text)]">
                    {siteConfig.teacher.codePreviewSnippet}
                  </pre>
                </div>

                {/* صف الحالة والإجراء مطابق للمرجع */}
                <div className="flex items-center justify-between gap-2 pt-1 px-1 flex-wrap">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--th-text-muted)]">
                    <Award className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
                    <span>+{siteConfig.teacher.experienceYears} سنوات خبرة</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex items-center gap-1 text-[11px] font-black"
                      style={{ color: 'var(--th-success)' }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: 'var(--th-success)' }}
                      />
                      متاح
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateTo('courses')}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--th-primary)] hover:underline"
                    >
                      <span>ابدأ الآن</span>
                      <PlayCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* صف الإحصائيات الـ 4 المتمركزة (مطابق لمرجع Academy Landing Page) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-10 sm:mt-14">
          {stats.map((st, idx) => {
            const Icon = st.icon;
            return (
              <motion.div
                key={st.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.12 + idx * 0.06 }}
                className="th-card p-4 sm:p-5 text-center flex flex-col items-center gap-2 hover:-translate-y-0.5 min-w-0"
              >
                <div
                  className="w-10 h-10 flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--th-primary-container)',
                    borderRadius: 'var(--th-radius-sm)',
                    color: 'var(--th-primary)',
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--th-text)]">
                  {st.value}
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-[var(--th-text-muted)]">
                  {st.label}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
