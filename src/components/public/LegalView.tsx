/**
 * @file LegalView.tsx
 * صفحة الشروط وسياسة الخصوصية المتوافقة مع الوضع الفاتح والداكن
 */

import React from 'react';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, ArrowRight } from 'lucide-react';

interface LegalViewProps {
  type: 'terms' | 'privacy';
}

export const LegalView: React.FC<LegalViewProps> = ({ type }) => {
  const { navigateTo } = useApp();

  return (
    <div className="py-12 bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen transition-colors text-right">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>

        <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-10 border border-[var(--border-subtle)] shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-[var(--text-primary)]">
                {type === 'terms' ? 'شروط وأحكام استخدام المنصة' : 'سياسة الخصوصية وحماية بيانات الطلاب'}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                منصة {siteConfig.teacher.name} التعليمية المعتمدة
              </p>
            </div>
          </div>

          <div className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed space-y-4">
            {type === 'terms' ? (
              <>
                <p>
                  مرحباً بك في منصة {siteConfig.teacher.name}. استخدامك للمنصة أو اشتراكك في أي من الكورسات والبرامج التعليمية يعني موافقتك الكاملة على هذه الشروط:
                </p>
                <h3 className="font-bold text-[var(--text-primary)] text-sm pt-2">1. حقوق الملكية الفكرية</h3>
                <p>
                  كافة الفيديوهات، والمذكرات، وبنوك الأسئلة، والأكواد التدريبية المعروضة على المنصة هي ملك حصري لـ {siteConfig.teacher.name} ومحمية بقوانين حماية الملكية الفكرية.
                </p>
                <h3 className="font-bold text-[var(--text-primary)] text-sm pt-2">2. كود التفعيل وحساب الطالب</h3>
                <p>
                  كود التفعيل شخصي وخاص بالطالب المسجل فقط ويرتبط برقم هاتفه ولا يجوز مشاركته مع أي طرف آخر.
                </p>
                <h3 className="font-bold text-[var(--text-primary)] text-sm pt-2">3. المدفوعات وتفعيل الكورسات</h3>
                <p>
                  يتم التحويل عبر الوسائل اليدوية المعتمدة (فودافون كاش أو إنستاباي أو الحساب البنكي)، ويتم تفعيل الوصول للكورس فور التحقق من الطلب وإصدار كود التفعيل.
                </p>
              </>
            ) : (
              <>
                <p>
                  نحن في منصة {siteConfig.teacher.name} نولي خصوصية طلابنا وأولياء أمورهم أهمية قصوى:
                </p>
                <h3 className="font-bold text-[var(--text-primary)] text-sm pt-2">1. البيانات التي نجمعها</h3>
                <p>
                  نجمع فقط البيانات الضرورية لتفعيل الكورس والتواصل الأكاديمي، وتشمل: اسم الطالب، رقم هاتف الواتساب، رقم هاتف ولي الأمر للمتابعة، والمرحلة الدراسية.
                </p>
                <h3 className="font-bold text-[var(--text-primary)] text-sm pt-2">2. أمان المعاملات المالية</h3>
                <p>
                  لا نقوم بتخزين أي أرقام بطاقات بنكية أو بيانات سرية للمحافظ. التحويل يتم عبر فودافون كاش أو إنستاباي.
                </p>
                <h3 className="font-bold text-[var(--text-primary)] text-sm pt-2">3. حماية بيانات الطلاب</h3>
                <p>
                  بيانات الطلاب لا تُباع ولا تُشارك مع أي طرف ثالث على الإطلاق، وتُستخدم حصراً لمتابعة التقدم الدراسي والدرجات.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
