/**
 * @file Hero.tsx
 * الواجهة الرئيسية (Hero) لأكاديمية المستر أمير وحيد للغة الإنجليزية
 * تتضمن بطاقة تفاعلية «Word & Idiom of the Day» مع نطق صوتي حقيقي (UK / US) عبر Web Speech API.
 * متكيفة 100% مع جميع الـ 100 ثيم (داكن وفاتح).
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { siteConfig, defaultDailyEnglishCards } from '../../config/site';
import { useApp } from '../../context/AppContext';
import { speakEnglish, EnglishAccent } from '../../lib/englishSpeech';
import {
  ArrowLeft,
  Languages,
  KeyRound,
  PlayCircle,
  CheckCircle2,
  BookOpen,
  Users,
  Award,
  FileCheck2,
  ExternalLink,
  Volume2,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';

export const Hero: React.FC = () => {
  const { navigateTo, openPaymentModal, courses, students, quizzes, activeTheme, showToast } = useApp();

  const dailyCards =
    siteConfig.teacher.dailyEnglishCards && siteConfig.teacher.dailyEnglishCards.length > 0
      ? siteConfig.teacher.dailyEnglishCards
      : defaultDailyEnglishCards;

  const [cardIndex, setCardIndex] = useState(0);
  const [accent, setAccent] = useState<EnglishAccent>('en-GB');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const currentCard = dailyCards[cardIndex % dailyCards.length];

  const handleSpeak = (text: string) => {
    setIsSpeaking(true);
    const ok = speakEnglish(text, accent, 0.9, () => setIsSpeaking(false));
    if (!ok) {
      setIsSpeaking(false);
      showToast('متصفحك لا يدعم النطق الصوتي التلقائي حالياً', 'info');
    }
  };

  const totalLessonsCount = courses.reduce(
    (sum, c) => sum + c.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
    0
  );

  const stats = [
    {
      label: 'كورس دراسي كامل',
      value: courses.length,
      icon: BookOpen,
    },
    {
      label: 'درس تفاعلي منظم',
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
      value: students.length > 0 ? students.length : siteConfig.teacher.studentsCount.toLocaleString('en-US') + '+',
      icon: Users,
    },
  ];

  return (
    <section className="relative overflow-hidden pt-9 pb-14 sm:pt-14 sm:pb-20 lg:py-20 border-b border-[var(--th-outline)]">
      {/* خلفيات ضوئية ناعمة متحركة */}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
          {/* العمود الأيمن: النص والأزرار */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5 sm:space-y-6 text-right min-w-0"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-extrabold th-surface-variant max-w-full">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--th-success)' }}
              />
              <Languages className="w-3.5 h-3.5 text-[var(--th-primary)] shrink-0" />
              <span className="text-[var(--th-text)] truncate">{siteConfig.copy.hero.badge}</span>
            </div>

            <h1 className="hero-headline text-[1.75rem] sm:text-[2.6rem] lg:text-[3.1rem] font-extrabold text-[var(--th-text)] flex flex-col items-start gap-y-2.5 sm:gap-y-3.5">
              <span>{siteConfig.copy.hero.title}</span>
              <span className="hero-name-highlight">{siteConfig.copy.hero.highlight}</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[var(--th-text-muted)] leading-relaxed max-w-2xl font-medium">
              {siteConfig.copy.hero.subtitle}
            </p>

            {/* شارات المراحل الثلاث السريعة */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1.5 th-surface-variant text-[var(--th-text)]">
                الابتدائية · 6 كورسات
              </span>
              <span className="px-3 py-1.5 th-surface-variant text-[var(--th-text)]">
                الإعدادية · 3 كورسات
              </span>
              <span className="px-3 py-1.5 th-surface-variant text-[var(--th-text)]">
                الثانوية · 3 كورسات + الروايات
              </span>
            </div>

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

          {/* العمود الأيسر: البطاقة الأكاديمية + بطاقة كلمة اليوم الصوتية */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 min-w-0"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="th-card-lg p-3 sm:p-4 rotate-0 lg:rotate-[-1.5deg] hover:rotate-0 transition-transform duration-300 space-y-3">
                {/* شريط علوي */}
                <div className="flex items-center justify-between gap-2 px-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--th-primary)] shrink-0" />
                    <span className="text-xs font-extrabold text-[var(--th-text)] truncate">
                      {siteConfig.teacher.subject} · Interactive Studio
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

                {/* صورة الأكاديمية الإنجليزية */}
                <div
                  className="relative aspect-[16/10] overflow-hidden bg-emerald-950"
                  style={{ borderRadius: 'var(--th-radius-md)' }}
                >
                  <img
                    src={siteConfig.teacher.coverUrl || './assets/english/hero-english-academy.jpg'}
                    alt={`${siteConfig.teacher.name} - ${siteConfig.teacher.title}`}
                    className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 right-3 left-3 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-black truncate">
                        {siteConfig.teacher.name}
                      </h2>
                      <p className="text-[11px] text-white/90 truncate">
                        {siteConfig.teacher.title} · المنهج المصري 2025/2026
                      </p>
                    </div>
                    <CheckCircle2
                      className="w-5 h-5 shrink-0"
                      style={{ color: 'var(--th-success)' }}
                    />
                  </div>
                </div>

                {/* بطاقة كلمة اليوم التفاعلية */}
                <div
                  className="p-3.5 th-surface-variant space-y-2.5 text-left"
                  dir="ltr"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--th-outline)]">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[var(--th-primary)] font-en">
                      Word of the Day · {cardIndex + 1}/{dailyCards.length}
                    </span>
                    <div className="flex items-center gap-1">
                      {(['en-GB', 'en-US'] as EnglishAccent[]).map((acc) => (
                        <button
                          key={acc}
                          type="button"
                          onClick={() => setAccent(acc)}
                          className={`px-2 py-0.5 text-[10px] font-black rounded-md transition-colors ${
                            accent === acc
                              ? 'bg-[var(--th-primary)] text-[var(--th-on-primary)]'
                              : 'text-[var(--th-text-muted)] hover:text-[var(--th-text)]'
                          }`}
                        >
                          {acc === 'en-GB' ? 'UK' : 'US'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-xl sm:text-2xl font-bold text-[var(--th-text)] font-en-serif">
                          {currentCard.word}
                        </span>
                        <span className="text-[11px] italic text-[var(--th-text-muted)] font-en">
                          {currentCard.partOfSpeech}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-[var(--th-primary)] mt-0.5">
                        {currentCard.ipa}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSpeak(currentCard.word)}
                      aria-label={`استمع لنطق ${currentCard.word}`}
                      title="استمع للنطق الصوتي"
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 border border-[var(--th-outline)] ${
                        isSpeaking
                          ? 'bg-[var(--th-primary)] text-[var(--th-on-primary)] scale-105'
                          : 'bg-[var(--th-surface)] text-[var(--th-primary)] hover:border-[var(--th-primary)]'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-right text-xs font-black text-[var(--th-text)]" dir="rtl">
                    المعنى: {currentCard.arabicMeaning}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSpeak(currentCard.example)}
                    className="w-full text-left text-xs leading-relaxed text-[var(--th-text-muted)] hover:text-[var(--th-text)] font-en transition-colors flex items-start gap-1.5"
                    title="اضغط للاستماع للجملة كاملة"
                  >
                    <Volume2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--th-primary)] opacity-80" />
                    <span>“{currentCard.example}”</span>
                  </button>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--th-outline)]">
                    <span className="text-[11px] text-[var(--th-text-muted)] font-medium truncate text-right" dir="rtl">
                      {currentCard.tip}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="الكلمة السابقة"
                        onClick={() => setCardIndex((i) => (i - 1 + dailyCards.length) % dailyCards.length)}
                        className="w-7 h-7 rounded-lg border border-[var(--th-outline)] bg-[var(--th-surface)] flex items-center justify-center hover:border-[var(--th-primary)] text-[var(--th-text)]"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="الكلمة التالية"
                        onClick={() => setCardIndex((i) => (i + 1) % dailyCards.length)}
                        className="w-7 h-7 rounded-lg border border-[var(--th-outline)] bg-[var(--th-surface)] flex items-center justify-center hover:border-[var(--th-primary)] text-[var(--th-text)]"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* صف الحالة والإجراء */}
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
                      12 صفاً متاحاً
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

        {/* صف الإحصائيات */}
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
