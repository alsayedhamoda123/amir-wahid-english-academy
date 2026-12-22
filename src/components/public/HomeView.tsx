/**
 * @file HomeView.tsx
 * الصفحة الرئيسية لأكاديمية المستر أمير وحيد للغة الإنجليزية
 * تعرض: الواجهة الرئيسية + المراحل الثلاث + المميزات + أحدث الكورسات + خطوات البدء + آراء الطلاب + CTA.
 */

import React from 'react';
import { motion } from 'motion/react';
import { Hero } from './Hero';
import { CourseCatalog } from './CourseCatalog';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import {
  Headphones,
  FileCheck2,
  BookOpen,
  Star,
  ArrowLeft,
  ExternalLink,
  Quote,
  KeyRound,
  Trophy,
  Palette,
  GraduationCap,
  Layers,
} from 'lucide-react';

export const HomeView: React.FC = () => {
  const { navigateTo, openThemeDrawer, featureFlags } = useApp();

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Headphones':
        return <Headphones className="w-5 h-5 text-[var(--th-primary)]" />;
      case 'FileCheck2':
        return <FileCheck2 className="w-5 h-5 text-[var(--th-secondary)]" />;
      default:
        return <BookOpen className="w-5 h-5" style={{ color: 'var(--th-success)' }} />;
    }
  };

  const stages = [
    {
      id: 'primary',
      title: 'المرحلة الابتدائية',
      enTitle: 'Primary Stage · G1–G6',
      desc: 'تأسيس الحروف والأصوات (Phonics)، الكلمات اليومية، القواعد الأساسية، والقصص القصيرة.',
      count: '6 كورسات',
      cover: './assets/english/cover-primary-english.jpg',
    },
    {
      id: 'prep',
      title: 'المرحلة الإعدادية',
      enTitle: 'Preparatory · Prep 1–3',
      desc: 'تطوير المحادثة، القواعد المتوسطة، كتابة الإيميل والفقرة، وتأهيل الشهادة الإعدادية.',
      count: '3 كورسات',
      cover: './assets/english/cover-prep-english.jpg',
    },
    {
      id: 'secondary',
      title: 'المرحلة الثانوية',
      enTitle: 'Secondary · Sec 1–3',
      desc: 'تغطية شاملة لوحدات المنهج الجديد، القواعد المتقدمة، المقالات، والروايات المقررة.',
      count: '3 كورسات',
      cover: './assets/english/cover-secondary-english.jpg',
    },
  ];

  const journeySteps = [
    {
      step: '01',
      title: 'اختر صفك الدراسي',
      desc: 'تصفح 12 كورساً من أولى ابتدائي حتى تالتة ثانوي وجرّب أول درس مجاناً.',
      icon: GraduationCap,
    },
    {
      step: '02',
      title: 'فعّل كود الكورس',
      desc: 'استلم كود التفعيل الخاص بك وافتح وحدات الصف بالكامل خلال ثوانٍ.',
      icon: KeyRound,
    },
    {
      step: '03',
      title: 'ذاكر صفحة بصفحة',
      desc: 'مفردات بالنطق الصوتي ← شرح القاعدة ← قراءة وكتابة ← كويز تفاعلي.',
      icon: Layers,
    },
    {
      step: '04',
      title: 'اختبر وتفوق',
      desc: 'امتحان إلكتروني شامل لكل صف مع تصحيح تلقائي وشرح كل إجابة.',
      icon: Trophy,
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-14 pb-20 lg:pb-16">
      {/* 1. الواجهة الرئيسية + بطاقة كلمة اليوم + الإحصائيات */}
      <Hero />

      {/* 2. المراحل الدراسية الثلاث */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-right space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--th-text)] leading-[1.4]">
              المراحل الدراسية (12 صفاً كاملاً)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--th-text-muted)]">
              منهج اللغة الإنجليزية المصري المحدّث 2025/2026 مقسّم بدقة حسب كل مرحلة وسنة دراسية.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('courses')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[var(--th-primary)] hover:underline shrink-0 self-start sm:self-auto"
          >
            <span>تصفح جميع الكورسات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {stages.map((st, idx) => (
            <motion.button
              key={st.id}
              type="button"
              onClick={() => navigateTo('courses')}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: idx * 0.06 }}
              className="th-card group overflow-hidden text-right flex flex-col hover:-translate-y-1"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-emerald-950">
                <img
                  src={st.cover}
                  alt={st.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-3 inset-x-4 flex items-end justify-between text-white">
                  <div>
                    <div className="text-[11px] font-bold text-white/85 font-en" dir="ltr">
                      {st.enTitle}
                    </div>
                    <div className="text-lg font-black">{st.title}</div>
                  </div>
                  <span
                    className="px-2.5 py-1 text-[11px] font-black rounded-lg shrink-0"
                    style={{ backgroundColor: 'var(--th-primary)', color: 'var(--th-on-primary)' }}
                  >
                    {st.count}
                  </span>
                </div>
              </div>
              <div className="p-4 sm:p-5 space-y-2">
                <p className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed">
                  {st.desc}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--th-primary)]">
                  <span>استعرض كورسات المرحلة</span>
                  <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* 3. لماذا أكاديمية المستر أمير وحيد؟ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-right space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--th-text)] leading-[1.45]">
              لماذا أكاديمية {siteConfig.teacher.shortName}؟
            </h2>
            <p className="text-xs sm:text-sm text-[var(--th-text-muted)]">
              تجربة تعلم إنجليزية منظمة تجمع بين التأسيس الصوتي المتقن، فهم القواعد، والامتحانات الإلكترونية.
            </p>
          </div>
          {featureFlags.themeSwitcher && (
            <button
              type="button"
              onClick={openThemeDrawer}
              className="th-btn-outline text-xs px-4 self-start sm:self-auto"
            >
              <Palette className="w-4 h-4 text-[var(--th-primary)]" />
              <span>جرّب 100 ثيم</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {siteConfig.copy.whyUs.slice(0, 3).map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: idx * 0.06 }}
              className="th-card p-6 space-y-4 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className="w-11 h-11 flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--th-primary-container)',
                    borderRadius: 'var(--th-radius-sm)',
                  }}
                >
                  {renderIcon(item.icon)}
                </div>
                <span className="text-[11px] font-mono font-bold text-[var(--th-text-muted)]">
                  0{idx + 1} · {item.metric}
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-black text-[var(--th-text)]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. أحدث الكورسات */}
      {featureFlags.courses && <CourseCatalog limit={6} compactMode={true} />}

      {/* 5. رحلة الطالب في 4 خطوات */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-right space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-[var(--th-text)]">
            كيف تبدأ رحلتك خلال دقيقة؟
          </h2>
          <p className="text-xs sm:text-sm text-[var(--th-text-muted)]">
            أربع خطوات واضحة ومناسبة لجميع الأعمار من الابتدائي حتى الثانوي.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {journeySteps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="th-card p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5 text-[var(--th-primary)]" />
                  <span className="text-xs font-mono font-black text-[var(--th-text-muted)]">
                    {s.step}
                  </span>
                </div>
                <h3 className="text-sm font-black text-[var(--th-text)]">{s.title}</h3>
                <p className="text-[11px] sm:text-xs text-[var(--th-text-muted)] leading-relaxed">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. آراء الطلاب */}
      <section className="relative overflow-hidden py-12 sm:py-16 bg-[var(--th-surface-variant)] border-y border-[var(--th-outline)] text-right">
        <div
          aria-hidden="true"
          className="ambient-orb-b absolute -top-20 right-[15%] w-64 h-64 rounded-full blur-[110px] opacity-15 pointer-events-none"
          style={{ background: 'var(--th-primary)' }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--th-text)] leading-[1.45]">
              آراء ونتائج طلابنا
            </h2>
            <p className="text-xs sm:text-sm text-[var(--th-text-muted)]">
              تجارب طلاب وأولياء أمور مشتركين مع {siteConfig.teacher.name} في مختلف المراحل.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {siteConfig.copy.testimonials.slice(0, 3).map((test, idx) => (
              <motion.div
                key={test.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                className="th-card p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <span className="font-mono font-extrabold" style={{ color: 'var(--th-success)' }}>
                      {test.score}
                    </span>
                  </div>

                  <Quote className="w-5 h-5 text-[var(--th-primary)] opacity-45" />

                  <p className="text-xs sm:text-sm text-[var(--th-text)] leading-relaxed font-semibold">
                    {test.quote}
                  </p>
                </div>

                <div className="pt-4 border-t border-[var(--th-outline)]">
                  <h3 className="text-sm font-black text-[var(--th-text)]">{test.studentName}</h3>
                  <div className="text-xs text-[var(--th-text-muted)] mt-0.5">
                    {test.grade} · {test.school}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="p-6 sm:p-12 lg:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 text-right relative overflow-hidden"
          style={{
            background: 'var(--th-gradient-brand)',
            color: 'var(--th-on-primary)',
            borderRadius: 'var(--th-radius-lg)',
            border: 'var(--th-btn-border)',
            boxShadow: 'var(--th-shadow)',
          }}
        >
          <div
            aria-hidden="true"
            className="ambient-orb-a absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-white/15 blur-3xl pointer-events-none"
          />
          <div className="relative space-y-2.5 max-w-xl min-w-0">
            <span className="text-xs font-extrabold opacity-85 block">
              {siteConfig.copy.ctaBanner.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black leading-tight">
              {siteConfig.copy.ctaBanner.title}
            </h2>
            <p className="text-xs sm:text-base opacity-90 leading-relaxed font-medium">
              {siteConfig.copy.ctaBanner.subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('courses')}
              className="min-h-[48px] px-7 font-black text-sm inline-flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 active:scale-95"
              style={{
                backgroundColor: 'var(--th-on-primary)',
                color: 'var(--th-primary)',
                borderRadius: 'var(--th-radius-btn)',
              }}
            >
              <span>{siteConfig.copy.ctaBanner.primaryBtn}</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <a
              href={siteConfig.contact.whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-6 font-extrabold text-sm inline-flex items-center justify-center gap-2 border-2 border-current/40 hover:bg-black/10 transition-colors"
              style={{ borderRadius: 'var(--th-radius-btn)' }}
            >
              <span>{siteConfig.copy.ctaBanner.secondaryBtn}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
