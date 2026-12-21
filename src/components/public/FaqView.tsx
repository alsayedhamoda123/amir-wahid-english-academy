/**
 * @file FaqView.tsx
 * صفحة الأسئلة الشائعة الموحدة بمتغيرات Ustaz Design System مع بحث فوري وأكورديون انسيابي
 */

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { siteConfig } from '../../config/site';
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
    <div className="relative overflow-hidden py-8 sm:py-12 pb-24 lg:pb-16 min-h-screen text-right">
      <div
        aria-hidden="true"
        className="ambient-orb-a absolute -top-20 left-[10%] w-64 h-64 rounded-full blur-[110px] opacity-20 pointer-events-none"
        style={{ background: 'var(--th-primary)' }}
      />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        {/* رأس الصفحة المتدرج بالثيم النشط */}
        <section
          className="relative overflow-hidden p-6 sm:p-10 space-y-5"
          style={{
            background: 'var(--th-gradient-brand)',
            color: 'var(--th-on-primary)',
            borderRadius: 'var(--th-radius-lg)',
            boxShadow: 'var(--th-shadow)',
          }}
        >
          <div
            aria-hidden="true"
            className="ambient-orb-b absolute -bottom-16 -right-12 w-52 h-52 rounded-full bg-white/15 blur-3xl pointer-events-none"
          />
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 max-w-xl min-w-0">
              <div className="inline-flex items-center gap-2 text-xs font-black opacity-90">
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>مركز المساعدة والإرشادات</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black leading-tight">
                الأسئلة الشائعة
              </h1>
              <p className="text-xs sm:text-sm opacity-90 leading-relaxed font-medium">
                إجابات واضحة ومباشرة عن الاشتراك، تفعيل الأكواد، ومشاهدة المحاضرات مع {siteConfig.teacher.name}.
              </p>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-black/15 backdrop-blur-sm text-center shrink-0 self-start sm:self-center">
              <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums">
                {siteConfig.copy.faqs.length}
              </div>
              <span className="text-[11px] font-bold opacity-90">سؤال وإجابة</span>
            </div>
          </div>

          <div className="relative max-w-md">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--th-text-muted)] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في الأسئلة (مثال: كود، واتساب، موبايل)..."
              className="w-full min-h-[46px] pr-10 pl-4 rounded-full bg-[var(--th-surface)] text-[var(--th-text)] placeholder:text-[var(--th-text-muted)] text-xs sm:text-sm font-semibold focus:outline-none shadow-sm"
            />
          </div>
        </section>

        {/* قائمة الأسئلة */}
        {filteredFaqs.length === 0 ? (
          <div className="th-card text-center py-14 p-6 space-y-2">
            <Terminal className="w-9 h-9 text-[var(--th-text-muted)] mx-auto opacity-60" />
            <h2 className="text-sm sm:text-base font-black text-[var(--th-text)]">
              لم يتم العثور على نتائج مطابقة لبحثك
            </h2>
            <p className="text-xs text-[var(--th-text-muted)]">
              جرب كلمة بحث مختلفة أو تواصل معنا مباشرة عبر واتساب.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFaqs.map((faq, idx) => {
              const isOpen = openItems[faq.id] || false;

              return (
                <div
                  key={faq.id}
                  className="th-card overflow-hidden"
                  style={isOpen ? { borderColor: 'var(--th-primary)' } : undefined}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(faq.id)}
                    aria-expanded={isOpen}
                    className="w-full p-4 sm:p-5 text-right flex items-center justify-between gap-3 hover:bg-[var(--th-surface-variant)]/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-mono font-black"
                        style={
                          isOpen
                            ? {
                                background: 'var(--th-gradient-brand)',
                                color: 'var(--th-on-primary)',
                              }
                            : {
                                backgroundColor: 'var(--th-primary-container)',
                                color: 'var(--th-primary)',
                              }
                        }
                      >
                        {idx + 1}
                      </span>
                      <span className="font-black text-xs sm:text-base text-[var(--th-text)] leading-snug">
                        {faq.question}
                      </span>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[var(--th-text-muted)] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[var(--th-primary)]' : ''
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
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 sm:px-6 pb-5 pt-3 text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed border-t border-[var(--th-outline)] bg-[var(--th-surface-variant)]/35">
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
        <div className="th-card p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--th-success)',
                color: '#062815',
              }}
            >
              <MessageCircle className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-[var(--th-text)]">
                هل لديك سؤال آخر؟
              </h2>
              <p className="text-xs sm:text-sm text-[var(--th-text-muted)] mt-0.5">
                تواصل مباشرة مع {siteConfig.teacher.name} · {siteConfig.contact.supportHours}
              </p>
            </div>
          </div>

          <a
            href={siteConfig.contact.whatsappDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="th-btn-primary text-xs sm:text-sm px-6 shrink-0 w-full sm:w-auto"
          >
            <span>تواصل واتساب</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
