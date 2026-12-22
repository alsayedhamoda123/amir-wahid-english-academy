/**
 * @file AboutTeacherView.tsx
 * صفحة "عن البشمهندس" الموحدة بمتغيرات Ustaz Design System (متكيفة 100% مع الـ 100 ثيم الفاتح والداكن)
 */

import React from 'react';
import { motion } from 'motion/react';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  BookOpen,
  Sparkles,
  ExternalLink,
  Languages,
  Headphones,
  ArrowLeft,
  FileCheck2,
  Award,
} from 'lucide-react';

export const AboutTeacherView: React.FC = () => {
  const { navigateTo } = useApp();

  const renderWhyIcon = (iconName: string) => {
    switch (iconName) {
      case 'Headphones':
        return <Headphones className="w-5 h-5 text-[var(--th-primary)]" />;
      case 'FileCheck2':
        return <FileCheck2 className="w-5 h-5 text-[var(--th-secondary)]" />;
      default:
        return <BookOpen className="w-5 h-5" style={{ color: 'var(--th-success)' }} />;
    }
  };

  return (
    <div className="relative overflow-hidden py-8 sm:py-12 pb-24 lg:pb-16 min-h-screen text-right">
      {/* خلفيات ضوئية ناعمة بدون شبكات */}
      <div
        aria-hidden="true"
        className="ambient-orb-a absolute -top-24 right-[8%] w-72 h-72 rounded-full blur-[110px] opacity-20 pointer-events-none"
        style={{ background: 'var(--th-primary)' }}
      />
      <div
        aria-hidden="true"
        className="ambient-orb-b absolute top-1/2 -left-24 w-72 h-72 rounded-full blur-[110px] opacity-15 pointer-events-none"
        style={{ background: 'var(--th-secondary)' }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* البطاقة التعريفية الرئيسية */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="th-card-lg p-6 sm:p-10 lg:p-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* صورة/شعار المدرس */}
            <div className="md:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[290px]">
                <div
                  className="p-2.5 th-surface-variant shadow-xl"
                  style={{ borderRadius: 'var(--th-radius-lg)' }}
                >
                  <div
                    className="relative aspect-[4/4.5] overflow-hidden bg-emerald-950"
                    style={{ borderRadius: 'var(--th-radius-md)' }}
                  >
                    <img
                      src={siteConfig.teacher.avatarUrl}
                      alt={siteConfig.teacher.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-white text-xs font-extrabold">
                      <span className="truncate">{siteConfig.teacher.shortName}</span>
                      <CheckCircle2
                        className="w-4 h-4 shrink-0"
                        style={{ color: 'var(--th-success)' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* السيرة والأرقام */}
            <div className="md:col-span-7 space-y-5 min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 th-surface-variant text-xs font-extrabold text-[var(--th-primary)]">
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span>الهوية المهنية والأكاديمية</span>
              </div>

              <div className="space-y-2">
                <h1 className="hero-headline text-2xl sm:text-4xl lg:text-[2.5rem] font-extrabold text-[var(--th-text)]">
                  <span className="hero-name-highlight">{siteConfig.teacher.name}</span>
                </h1>
                <h2 className="text-sm sm:text-lg font-extrabold text-[var(--th-primary)]">
                  {siteConfig.teacher.title} · من 1 ابتدائي حتى 3 ثانوي
                </h2>
              </div>

              <p className="text-xs sm:text-base text-[var(--th-text-muted)] leading-relaxed font-medium">
                {siteConfig.teacher.bio}
              </p>

              <div className="grid grid-cols-3 gap-3 pt-5 border-t border-[var(--th-outline)]">
                <div className="th-surface-variant p-3 sm:p-4 text-center">
                  <div className="text-xl sm:text-3xl font-black font-mono tabular-nums text-[var(--th-text)]">
                    +{siteConfig.teacher.experienceYears}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[var(--th-text-muted)] font-bold mt-0.5">
                    سنوات خبرة
                  </div>
                </div>
                <div className="th-surface-variant p-3 sm:p-4 text-center">
                  <div className="text-xl sm:text-3xl font-black font-mono tabular-nums text-[var(--th-text)]">
                    +{siteConfig.teacher.studentsCount.toLocaleString('ar-EG')}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[var(--th-text-muted)] font-bold mt-0.5">
                    طالب
                  </div>
                </div>
                <div className="th-surface-variant p-3 sm:p-4 text-center">
                  <div
                    className="text-xl sm:text-3xl font-black font-mono tabular-nums"
                    style={{ color: 'var(--th-success)' }}
                  >
                    %{siteConfig.teacher.successRate}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[var(--th-text-muted)] font-bold mt-0.5">
                    التفوق
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* بانر الرؤية التعليمية المتدرج بالثيم النشط */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
          style={{
            background: 'var(--th-gradient-brand)',
            color: 'var(--th-on-primary)',
            borderRadius: 'var(--th-radius-lg)',
            boxShadow: 'var(--th-shadow)',
          }}
        >
          <div
            aria-hidden="true"
            className="ambient-orb-b absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-white/15 blur-3xl pointer-events-none"
          />
          <div className="relative space-y-3 max-w-2xl min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-black opacity-90">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>الرؤية التعليمية</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-black leading-snug">
              {siteConfig.teacher.tagline}
            </h2>
            <p className="text-xs sm:text-sm opacity-90 leading-relaxed font-medium">
              نركّز على بناء مهارات اللغة الأربعة للطالب (Listening · Speaking · Reading · Writing) منذ الصف الأول الابتدائي وحتى إتقان منهج الثانوية العامة والروايات المقررة.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/15">
                <Headphones className="w-4 h-4 shrink-0" />
                <span>نطق صوتي وصوتيات (Phonics)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/15">
                <Award className="w-4 h-4 shrink-0" />
                <span>تأهيل كامل لامتحان الوزارة</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('courses')}
            className="relative min-h-[48px] px-7 font-black text-sm inline-flex items-center gap-2 shrink-0 transition-transform hover:-translate-y-0.5 active:scale-95"
            style={{
              backgroundColor: 'var(--th-on-primary)',
              color: 'var(--th-primary)',
              borderRadius: 'var(--th-radius-btn)',
            }}
          >
            <span>تصفح الكورسات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </motion.div>

        {/* منهجية التدريس */}
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--th-primary)] shrink-0" />
            <h2 className="text-lg sm:text-2xl font-black text-[var(--th-text)]">
              منهجية تدريس {siteConfig.teacher.subject}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {siteConfig.copy.whyUs.map((item, idx) => (
              <div
                key={item.id}
                className="th-card p-6 space-y-4 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="w-11 h-11 flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--th-primary-container)',
                      borderRadius: 'var(--th-radius-sm)',
                    }}
                  >
                    {renderWhyIcon(item.icon)}
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[var(--th-text-muted)]">
                    0{idx + 1} · {item.metric}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-black text-[var(--th-text)]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* دعوة للتواصل */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigateTo('courses')}
            className="th-btn-primary text-sm px-8 py-3.5"
          >
            <span>استعراض الكورسات المتاحة</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <a
            href={siteConfig.contact.whatsappDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="th-btn-outline text-sm px-7 py-3.5"
          >
            <span>تواصل عبر واتساب</span>
            <ExternalLink className="w-4 h-4" style={{ color: 'var(--th-success)' }} />
          </a>
        </div>
      </div>
    </div>
  );
};
