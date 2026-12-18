/**
 * @file HomeView.tsx
 * الصفحة الرئيسية الحديثة بعمارة Bento ثلاثية الأبعاد وهوية برمجية قوية
 */

import React from 'react';
import { motion } from 'motion/react';
import { Hero } from './Hero';
import { CourseCatalog } from './CourseCatalog';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import { ASSETS_3D, PerspectiveCard, ShowcaseImage3D } from '../common/TechVisuals';
import {
  Code2,
  FileCheck2,
  Smartphone,
  Star,
  ArrowLeft,
  ExternalLink,
  Cpu,
  Quote,
  KeyRound,
  Trophy,
  BookOpen,
  Terminal,
} from 'lucide-react';

export const HomeView: React.FC = () => {
  const { navigateTo } = useApp();

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Code2':
        return <Code2 className="w-6 h-6 text-[var(--color-primary)]" />;
      case 'FileCheck2':
        return <FileCheck2 className="w-6 h-6 text-[var(--color-secondary)]" />;
      default:
        return <Smartphone className="w-6 h-6 text-[var(--color-accent)]" />;
    }
  };

  const journeySteps = [
    {
      step: '01',
      title: 'اختر مسارك',
      desc: 'تصفح الكورسات والحصص المجانية مباشرة.',
      icon: BookOpen,
    },
    {
      step: '02',
      title: 'فعّل بالكود',
      desc: 'استلم كود التفعيل وافتح الكورس في ثوانٍ.',
      icon: KeyRound,
    },
    {
      step: '03',
      title: 'طبّق عملياً',
      desc: 'اكتب الكود وجرب الحل داخل الدرس.',
      icon: Terminal,
    },
    {
      step: '04',
      title: 'اختبر وتفوق',
      desc: 'امتحانات إلكترونية وتصحيح فوري لنتائجك.',
      icon: Trophy,
    },
  ];

  return (
    <div className="space-y-12 pb-20">
      {/* 1. الواجهة الرئيسية ثلاثية الأبعاد */}
      <Hero />

      {/* 2. الكورسات المميزة */}
      <CourseCatalog limit={3} compactMode={true} />

      {/* 3. معمارية التعلم والبرمجة (Bento Grid + 3D AI Core) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-right">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--color-primary)]">
              <Cpu className="w-4 h-4" />
              <span>بيئة تعلم هندسية متكاملة</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-[var(--text-primary)] tracking-tight leading-tight">
              ليه تتعلم {siteConfig.teacher.subject} مع {siteConfig.teacher.name}؟
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              نظام رقمي حديث يجمع بين الشرح العملي بالأكواد، الامتحانات الذكية، والمتابعة المستمرة.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* قطعة العرض ثلاثية الأبعاد (معالج الذكاء الاصطناعي) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5"
          >
            <PerspectiveCard
              maxTilt={4}
              className="h-full min-h-[340px] rounded-[2rem] overflow-hidden border border-slate-700/60 bg-[#090D16] shadow-2xl flex flex-col justify-end"
            >
              <ShowcaseImage3D
                src={ASSETS_3D.teacherAiCore}
                alt={`نواة تعلم ${siteConfig.teacher.subject} والذكاء الاصطناعي`}
                className="absolute inset-0 w-full h-full"
                imgClassName="opacity-85 transition-transform duration-700 hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/45 to-transparent"
              />
              <div className="relative z-10 p-7 sm:p-8 text-white space-y-2.5">
                <span className="text-xs font-mono font-bold text-blue-300" dir="ltr">
                  AI &amp; Code Architecture
                </span>
                <h3 className="text-2xl font-black leading-snug">
                  {siteConfig.teacher.tagline}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  من فهم أساسيات التفكير المنطقي حتى بناء مشاريع حقيقية والاستعداد الكامل للامتحانات.
                </p>
              </div>
            </PerspectiveCard>
          </motion.div>

          {/* بطاقات المميزات التفاعلية */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {siteConfig.copy.whyUs.slice(0, 3).map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className={idx === 2 ? 'sm:col-span-2' : ''}
              >
                <PerspectiveCard
                  maxTilt={5}
                  className="h-full bg-[var(--bg-surface)] rounded-[1.75rem] p-6 sm:p-7 border border-[var(--border-subtle)] hover:border-[var(--color-primary)]/60 transition-colors shadow-sm"
                >
                  <div className="flex flex-col justify-between h-full gap-5">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-center shadow-inner">
                        {renderIcon(item.icon)}
                      </div>
                      <span className="text-xs font-mono font-bold text-[var(--text-muted)]">
                        0{idx + 1} · {item.metric}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-black text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </PerspectiveCard>
              </motion.div>
            ))}
          </div>
        </div>

        {/* شريط رحلة الطالب المكونة من 4 خطوات */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {journeySteps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-subtle)] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5 text-[var(--color-primary)]" />
                  <span className="text-xs font-mono font-black text-[var(--text-muted)]">
                    {s.step}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-[var(--text-primary)]">{s.title}</h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. آراء الطلاب الموثقة */}
      <section className="py-16 bg-[var(--bg-surface)] border-y border-[var(--border-subtle)] bg-dot-matrix text-right">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              آراء ونتائج طلابنا في الامتحانات
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              تجارب حقيقية لطلاب المرحلة الثانوية المشتركين بالمنصة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {siteConfig.copy.testimonials.slice(0, 3).map((test, idx) => (
              <motion.div
                key={test.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
              >
                <PerspectiveCard
                  maxTilt={4}
                  className="h-full bg-[var(--bg-canvas)] rounded-[1.75rem] p-6 sm:p-7 border border-[var(--border-subtle)] hover:border-[var(--color-primary)]/50 transition-colors flex flex-col justify-between shadow-sm"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <span
                        className="font-mono font-bold"
                        style={{ color: 'var(--color-accent)' }}
                      >
                        {test.score}
                      </span>
                    </div>

                    <Quote className="w-6 h-6 text-[var(--color-primary)] opacity-35" />

                    <p className="text-sm text-[var(--text-primary)] leading-relaxed font-medium">
                      {test.quote}
                    </p>
                  </div>

                  <div className="pt-4 mt-6 border-t border-[var(--border-subtle)]">
                    <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                      {test.studentName}
                    </h3>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      {test.grade} · {test.school}
                    </div>
                  </div>
                </PerspectiveCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. قسم CTA النهائي ثلاثي الأبعاد */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-700/70 bg-[#090D16] text-white shadow-2xl">
          <ShowcaseImage3D
            src={ASSETS_3D.coursesWorkspace}
            alt="مساحة عمل البرمجة والكورسات"
            className="absolute inset-0 w-full h-full"
            imgClassName="opacity-45 object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#090D16]/95 via-[#090D16]/80 to-blue-950/50"
          />

          <div className="relative z-10 p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 text-right">
            <div className="space-y-3 max-w-xl">
              <span className="text-xs font-bold text-blue-300 block">
                {siteConfig.copy.ctaBanner.badge}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black leading-tight text-white">
                {siteConfig.copy.ctaBanner.title}
              </h2>
              <p className="text-xs sm:text-base text-slate-200/90 leading-relaxed">
                {siteConfig.copy.ctaBanner.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <button
                onClick={() => navigateTo('courses')}
                className="px-7 py-4 rounded-2xl text-white font-extrabold text-xs sm:text-sm shadow-xl transition-transform hover:-translate-y-0.5 active:scale-95 flex items-center gap-2"
                style={{
                  background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                }}
              >
                <span>{siteConfig.copy.ctaBanner.primaryBtn}</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <a
                href={siteConfig.contact.whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors"
              >
                <span>{siteConfig.copy.ctaBanner.secondaryBtn}</span>
                <ExternalLink className="w-4 h-4 text-emerald-400" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
