/**
 * @file Hero.tsx
 * قسم الواجهة الرئيسي (Hero) بتصميم تقني ثلاثي الأبعاد وهوية برمجية قوية
 * جميع البيانات والألوان والصور تأتي حصراً من siteConfig
 */

import React from 'react';
import { motion } from 'motion/react';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import { ASSETS_3D, PerspectiveCard, ShowcaseImage3D } from '../common/TechVisuals';
import {
  ArrowLeft,
  Terminal,
  Star,
  ExternalLink,
  Code2,
  CheckCircle2,
  KeyRound,
  Cpu,
  Braces,
  BookOpen,
} from 'lucide-react';

function renderHighlightedPython(snippet: string) {
  const lines = snippet.split('\n');
  return lines.map((line, idx) => {
    const isDef = line.trim().startsWith('def ');
    const isFor = line.trim().startsWith('for ');
    const isReturn = line.trim().startsWith('return ');
    const lineColor = isDef
      ? 'text-sky-300'
      : isFor
      ? 'text-violet-300'
      : isReturn
      ? 'text-emerald-300'
      : 'text-slate-200';
    return (
      <div key={idx} className="flex gap-3">
        <span className="select-none text-slate-600 w-4 text-right shrink-0">
          {idx + 1}
        </span>
        <span className={`${lineColor} whitespace-pre`}>{line}</span>
      </div>
    );
  });
}

export const Hero: React.FC = () => {
  const { navigateTo, openPaymentModal, courses, students } = useApp();

  return (
    <section className="relative overflow-hidden pt-10 pb-20 lg:py-24 bg-tech-grid border-b border-[var(--border-subtle)]">
      {/* توهجات هندسية خلفية متناغمة مع الوضعين الفاتح والداكن */}
      <div
        aria-hidden="true"
        className="absolute -top-32 right-[15%] w-[32rem] h-[32rem] rounded-full blur-[130px] opacity-[0.18] dark:opacity-[0.24] pointer-events-none"
        style={{ backgroundColor: 'var(--color-primary)' }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 left-[10%] w-[28rem] h-[28rem] rounded-full blur-[130px] opacity-[0.16] dark:opacity-[0.22] pointer-events-none"
        style={{ backgroundColor: 'var(--color-secondary)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* العمود الأيمن: المحتوى التحريري والأزرار (7 أعمدة) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6 text-right"
          >
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--color-primary)]">
              <Terminal className="w-4 h-4 shrink-0" />
              <span>{siteConfig.copy.hero.badge}</span>
            </div>

            <h1
              className="text-3xl sm:text-5xl lg:text-[3.5rem] font-black text-[var(--text-primary)] leading-[1.18] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {siteConfig.copy.hero.title}{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                }}
              >
                {siteConfig.copy.hero.highlight}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-2xl font-medium">
              {siteConfig.copy.hero.subtitle}
            </p>

            {/* أزرار الإجراء الواضحة للطالب */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={() => navigateTo('courses')}
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl text-white font-extrabold text-sm shadow-xl transition-all hover:-translate-y-0.5 active:scale-95 group"
                style={{
                  background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                }}
              >
                <span>{siteConfig.copy.hero.primaryCta}</span>
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => openPaymentModal(null, 'code')}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-[var(--bg-surface)] text-[var(--text-primary)] font-extrabold text-sm border border-[var(--border-subtle)] hover:border-[var(--color-primary)] shadow-sm transition-all hover:-translate-y-0.5"
              >
                <KeyRound className="w-4 h-4 text-[var(--color-primary)]" />
                <span>{siteConfig.copy.hero.activateCodeCta}</span>
              </button>

              <a
                href={siteConfig.contact.whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold text-xs sm:text-sm transition-colors"
              >
                <span>{siteConfig.copy.hero.secondaryCta}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              </a>
            </div>

            {/* شريط الأرقام الحقيقية من المنصة */}
            <div className="pt-8 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-4 sm:gap-8 max-w-xl">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-mono tabular-nums">
                  <BookOpen className="w-5 h-5 text-[var(--color-primary)] hidden sm:block" />
                  <span>{courses.length}</span>
                </div>
                <div className="text-[11px] sm:text-xs text-[var(--text-muted)] font-semibold">
                  {courses.length === 0 ? 'لا يوجد كورسات حتى الآن' : 'كورسات متاحة حالياً'}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-mono tabular-nums">
                  <span>{students.length}</span>
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                </div>
                <div className="text-[11px] sm:text-xs text-[var(--text-muted)] font-semibold">
                  {students.length === 0 ? 'لا يوجد طلاب حتى الآن' : 'طالب مسجل بالمنصة'}
                </div>
              </div>

              <div className="space-y-1">
                <div
                  className="text-2xl sm:text-3xl font-black font-mono tabular-nums"
                  style={{ color: 'var(--color-accent)' }}
                >
                  +{siteConfig.teacher.experienceYears}
                </div>
                <div className="text-[11px] sm:text-xs text-[var(--text-muted)] font-semibold">
                  سنوات خبرة تدريسية
                </div>
              </div>
            </div>
          </motion.div>

          {/* العمود الأيسر: منصة العرض ثلاثية الأبعاد (5 أعمدة) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative perspective-stage"
          >
            <div className="relative mx-auto max-w-sm lg:max-w-[27rem]">
              {/* منحوتة الأكواد ثلاثية الأبعاد كطبقة عمق خلف الإطار */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -top-7 -left-7 w-48 h-48 rounded-[2rem] overflow-hidden border border-white/15 shadow-2xl opacity-90 float-alt pointer-events-none"
              >
                <ShowcaseImage3D
                  src={ASSETS_3D.heroSculpture}
                  alt=""
                  className="w-full h-full"
                  imgClassName="scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-[#090D16]/60 via-transparent to-blue-500/15" />
              </div>

              {/* أيقونات برمجية ثلاثية الأبعاد طافية */}
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute -top-4 right-8 z-20 w-12 h-12 rounded-2xl bg-[#0F172A]/90 backdrop-blur-md border border-blue-400/30 shadow-xl items-center justify-center text-blue-400 float-slow"
              >
                <Braces className="w-5 h-5" />
              </div>

              <div
                aria-hidden="true"
                className="hidden sm:flex absolute bottom-28 -right-6 z-20 w-12 h-12 rounded-2xl bg-[#0F172A]/90 backdrop-blur-md border border-violet-400/30 shadow-xl items-center justify-center text-violet-400 float-alt"
              >
                <Cpu className="w-5 h-5" />
              </div>

              {/* البطاقة الرئيسية للبشمهندس مع منظور 3D تفاعلي */}
              <PerspectiveCard
                maxTilt={5}
                className="relative z-10 rounded-[2rem] bg-[#0B1120] border border-slate-700/70 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.65)] p-3"
              >
                {/* شريط المحرر العلوي */}
                <div className="flex items-center justify-between px-3.5 py-2 mb-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] font-mono text-slate-300">
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span className="text-blue-400 font-bold" dir="ltr">
                    python3 · ai_lab
                  </span>
                </div>

                {/* الصورة الشخصية للبشمهندس السيد حموده */}
                <div className="relative rounded-2xl overflow-hidden aspect-[4/4.2] bg-slate-900">
                  <img
                    src={siteConfig.teacher.avatarUrl}
                    alt={`${siteConfig.teacher.name} - ${siteConfig.teacher.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/25 to-transparent" />

                  {/* بطاقة تعريف البشمهندس */}
                  <div className="absolute bottom-3.5 right-3.5 left-3.5 p-3.5 rounded-2xl bg-[#090D16]/80 backdrop-blur-md border border-white/15 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="text-base sm:text-lg font-extrabold text-white truncate">
                          {siteConfig.teacher.name}
                        </h2>
                        <p className="text-xs text-slate-300 mt-0.5 truncate">
                          {siteConfig.teacher.title}
                        </p>
                      </div>
                      <CheckCircle2
                        className="w-5 h-5 shrink-0"
                        style={{ color: 'var(--color-accent)' }}
                      />
                    </div>
                  </div>
                </div>

                {/* كود بايثون تفاعلي مضيء أسفل الصورة */}
                <div
                  className="mt-3 p-3.5 rounded-2xl bg-[#070B14] border border-slate-800/90 text-left font-mono text-[11px] sm:text-xs leading-relaxed overflow-x-auto"
                  dir="ltr"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 pb-1.5 border-b border-slate-800/70">
                    <span className="flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5 text-blue-400" />
                      <span>hamouda_academy.py</span>
                    </span>
                    <span className="text-emerald-400">ready</span>
                  </div>
                  <div className="space-y-0.5">
                    {renderHighlightedPython(siteConfig.teacher.codePreviewSnippet)}
                  </div>
                </div>
              </PerspectiveCard>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
