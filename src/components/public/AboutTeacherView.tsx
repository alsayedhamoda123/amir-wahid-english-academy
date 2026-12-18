/**
 * @file AboutTeacherView.tsx
 * صفحة "عن البشمهندس" بتصميم تحريري ثلاثي الأبعاد وهوية برمجية واضحة
 */

import React from 'react';
import { motion } from 'motion/react';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import { ASSETS_3D, PerspectiveCard, ShowcaseImage3D } from '../common/TechVisuals';
import {
  CheckCircle2,
  Terminal,
  Sparkles,
  ExternalLink,
  Cpu,
  Code2,
  ArrowLeft,
  Braces,
  FileCheck2,
  Smartphone,
} from 'lucide-react';

export const AboutTeacherView: React.FC = () => {
  const { navigateTo } = useApp();

  const renderWhyIcon = (iconName: string) => {
    switch (iconName) {
      case 'Code2':
        return <Code2 className="w-5 h-5 text-[var(--color-primary)]" />;
      case 'FileCheck2':
        return <FileCheck2 className="w-5 h-5 text-[var(--color-secondary)]" />;
      default:
        return <Smartphone className="w-5 h-5 text-[var(--color-accent)]" />;
    }
  };

  return (
    <div className="py-10 sm:py-14 pb-20 bg-[var(--bg-canvas)] bg-tech-grid min-h-screen transition-colors text-right">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* البطاقة التعريفية الرئيسية مع صورة ثلاثية الأبعاد */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="bg-[var(--bg-surface)] rounded-[2rem] p-6 sm:p-10 lg:p-12 border border-[var(--border-subtle)] shadow-xl relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="absolute -top-24 -left-24 w-72 h-72 rounded-full blur-[110px] opacity-15 pointer-events-none"
            style={{ backgroundColor: 'var(--color-primary)' }}
          />

          <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* إطار الصورة الشخصية التفاعلي */}
            <div className="md:col-span-5 flex justify-center perspective-stage">
              <div className="relative w-full max-w-[300px]">
                <div
                  aria-hidden="true"
                  className="hidden sm:flex absolute -top-4 -right-4 z-20 w-11 h-11 rounded-2xl bg-[#0B1120] border border-blue-400/35 shadow-xl items-center justify-center text-blue-400 float-slow"
                >
                  <Braces className="w-5 h-5" />
                </div>

                <PerspectiveCard
                  maxTilt={5}
                  className="rounded-[1.75rem] bg-[#0B1120] p-2.5 border border-slate-700/70 shadow-2xl"
                >
                  <div className="flex items-center justify-between px-3 py-1.5 mb-2 rounded-xl bg-slate-900/90 text-[10px] font-mono text-slate-400">
                    <div className="flex items-center gap-1" dir="ltr">
                      <span className="w-2 h-2 rounded-full bg-rose-400/80" />
                      <span className="w-2 h-2 rounded-full bg-amber-400/80" />
                      <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="text-blue-400 font-bold" dir="ltr">
                      mentor.profile
                    </span>
                  </div>
                  <div className="relative aspect-[4/4.5] rounded-2xl overflow-hidden bg-slate-900">
                    <img
                      src={siteConfig.teacher.avatarUrl}
                      alt={siteConfig.teacher.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/75 via-transparent to-transparent" />
                    <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-white text-xs font-bold">
                      <span className="truncate">{siteConfig.teacher.shortName}</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    </div>
                  </div>
                </PerspectiveCard>
              </div>
            </div>

            {/* السيرة المهنية والأرقام */}
            <div className="md:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--color-primary)]">
                <Terminal className="w-4 h-4" />
                <span>الهوية المهنية والأكاديمية</span>
              </div>

              <div className="space-y-1.5">
                <h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] font-black text-[var(--text-primary)] leading-tight">
                  {siteConfig.teacher.name}
                </h1>
                <h2 className="text-sm sm:text-lg font-extrabold text-[var(--color-primary)]">
                  {siteConfig.teacher.title}
                </h2>
              </div>

              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {siteConfig.teacher.bio}
              </p>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--border-subtle)]">
                <div>
                  <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-primary)]">
                    +{siteConfig.teacher.experienceYears}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] font-semibold mt-0.5">
                    سنوات خبرة
                  </div>
                </div>
                <div className="border-r border-[var(--border-subtle)] pr-4">
                  <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-primary)]">
                    +{siteConfig.teacher.studentsCount.toLocaleString('ar-EG')}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] font-semibold mt-0.5">
                    طالب وطالبة
                  </div>
                </div>
                <div className="border-r border-[var(--border-subtle)] pr-4">
                  <div
                    className="text-2xl sm:text-3xl font-black font-mono tabular-nums"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    %{siteConfig.teacher.successRate}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] font-semibold mt-0.5">
                    نسبة التفوق
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* قسم الرؤية وهندسة الذكاء الاصطناعي */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 lg:grid-cols-12 rounded-[2rem] overflow-hidden border border-slate-700/70 bg-[#090D16] text-white shadow-2xl"
        >
          <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-300">
              <Cpu className="w-4 h-4" />
              <span>الرؤية التعليمية</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black leading-snug text-white">
              {siteConfig.teacher.tagline}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              نركز على بناء العقلية الهندسية للطالب منذ الخطوة الأولى — لا نكتفي بشرح نظري عابر، بل نربط كل قاعدة برمجية ومفهوم في الذكاء الاصطناعي بتطبيقات عملية وأمثلة امتحانية واقعية.
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-bold text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-blue-400" />
                <span>تأسيس برمجي عملي</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-violet-400" />
                <span>مفاهيم الذكاء الاصطناعي</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px]">
            <ShowcaseImage3D
              src={ASSETS_3D.teacherAiCore}
              alt="نواة هندسة البرمجة والذكاء الاصطناعي"
              className="w-full h-full"
              imgClassName="opacity-90 object-center transition-transform duration-700 hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#090D16] to-transparent"
            />
          </div>
        </motion.div>

        {/* منهجية التدريس */}
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--color-primary)]" />
            <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
              منهجية تدريس {siteConfig.teacher.subject} مع {siteConfig.teacher.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {siteConfig.copy.whyUs.map((item, idx) => (
              <PerspectiveCard
                key={item.id}
                maxTilt={4.5}
                className="rounded-[1.75rem]"
              >
                <div className="h-full p-6 sm:p-7 rounded-[1.75rem] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)]/60 transition-colors shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-center">
                      {renderWhyIcon(item.icon)}
                    </div>
                    <span className="text-xs font-mono font-bold text-[var(--text-muted)]">
                      0{idx + 1} · {item.metric}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-black text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </PerspectiveCard>
            ))}
          </div>
        </div>

        {/* دعوة للبدء */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={() => navigateTo('courses')}
            className="px-8 py-4 rounded-2xl text-white font-extrabold text-xs sm:text-sm shadow-xl transition-transform hover:-translate-y-0.5 active:scale-95 flex items-center gap-2"
            style={{
              background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
            }}
          >
            <span>استعراض الكورسات المتاحة</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <a
            href={siteConfig.contact.whatsappDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-7 py-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--color-accent)] text-[var(--text-primary)] font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors"
          >
            <span>تواصل عبر واتساب</span>
            <ExternalLink className="w-4 h-4 text-[var(--color-accent)]" />
          </a>
        </div>
      </div>
    </div>
  );
};
