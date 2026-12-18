/**
 * @file FaqView.tsx
 * صفحة الأسئلة الشائعة بتصميم ثلاثي الأبعاد مع بحث فوري وأنيميشن سلسة للأجوبة
 */

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { siteConfig } from '../../config/site';
import { ASSETS_3D, Banner3DHeader, PerspectiveCard } from '../common/TechVisuals';
import {
  HelpCircle,
  ChevronDown,
  ExternalLink,
  Search,
  MessageCircle,
  Terminal,
} from 'lucide-react';

export const FaqView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({
    '1': true,
    '2': true,
  });

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return siteConfig.copy.faqs;
    return siteConfig.copy.faqs.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const toggleItem = (id: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="py-10 pb-20 bg-[var(--bg-canvas)] min-h-screen transition-colors text-right">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        {/* رأس الصفحة ثلاثي الأبعاد مع بحث فوري */}
        <Banner3DHeader
          imageSrc={ASSETS_3D.faqKnowledge}
          imageAlt="مركز المساعدة والأسئلة الشائعة"
          eyebrowIcon={<HelpCircle className="w-4 h-4" />}
          eyebrowText="إرشادات الطلاب وأولياء الأمور"
          title="الأسئلة الشائعة حول المنصة والكورسات"
          subtitle={`إجابات واضحة ومباشرة عن خطوات الاشتراك، تفعيل الأكواد، ومشاهدة المحاضرات مع ${siteConfig.teacher.name}.`}
          aside={
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 text-right min-w-[180px]">
              <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white">
                {siteConfig.copy.faqs.length}
              </div>
              <span className="text-xs text-slate-300 font-semibold">سؤال وإجابة موثقة</span>
            </div>
          }
        >
          <div className="relative max-w-md pt-1">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 mt-0.5 w-4 h-4 text-slate-300" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في الأسئلة (مثال: كود، واتساب، موبايل)..."
              className="w-full pr-11 pl-4 py-3.5 rounded-2xl bg-slate-950/65 backdrop-blur-md border border-white/20 text-sm text-white placeholder:text-slate-300/80 focus:outline-none focus:border-blue-400 transition-colors"
            />
          </div>
        </Banner3DHeader>

        {/* قائمة الأسئلة */}
        {filteredFaqs.length === 0 ? (
          <div className="text-center py-14 bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-subtle)] p-6 space-y-2">
            <Terminal className="w-9 h-9 text-[var(--text-muted)] mx-auto opacity-60" />
            <h2 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
              لم يتم العثور على نتائج مطابقة لبحثك
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              جرب كلمة بحث مختلفة أو تواصل معنا مباشرة عبر واتساب.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredFaqs.map((faq, idx) => {
              const isOpen = openItems[faq.id] || false;

              return (
                <div
                  key={faq.id}
                  className={`bg-[var(--bg-surface)] rounded-2xl border overflow-hidden transition-colors shadow-sm ${
                    isOpen
                      ? 'border-[var(--color-primary)]/60'
                      : 'border-[var(--border-subtle)] hover:border-[var(--color-primary)]/35'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(faq.id)}
                    aria-expanded={isOpen}
                    className="w-full p-5 sm:p-6 text-right flex items-center justify-between gap-4 hover:bg-[var(--bg-surface-hover)]/60 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs font-mono font-black border"
                        style={
                          isOpen
                            ? {
                                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                                color: '#FFFFFF',
                                borderColor: 'transparent',
                              }
                            : {
                                backgroundColor: 'var(--bg-canvas)',
                                color: 'var(--color-primary)',
                                borderColor: 'var(--border-subtle)',
                              }
                        }
                      >
                        0{idx + 1}
                      </span>
                      <span className="font-extrabold text-sm sm:text-base text-[var(--text-primary)] leading-snug">
                        {faq.question}
                      </span>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[var(--text-muted)] transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[var(--color-primary)]' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-3 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}

        {/* بطاقة التواصل المباشر */}
        <PerspectiveCard maxTilt={3} className="rounded-3xl">
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-md"
                style={{ backgroundColor: 'var(--color-accent)' }}
              >
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-black text-[var(--text-primary)]">
                  هل لديك سؤال آخر؟
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                  تواصل مباشرة مع {siteConfig.teacher.name} عبر الواتساب · {siteConfig.contact.supportHours}.
                </p>
              </div>
            </div>

            <a
              href={siteConfig.contact.whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-2xl text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shrink-0 shadow-lg transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: 'var(--color-accent)' }}
            >
              <span>تواصل معنا على واتساب</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </PerspectiveCard>
      </div>
    </div>
  );
};
