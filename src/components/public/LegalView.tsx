/**
 * @file LegalView.tsx
 * صفحة الشروط وسياسة الخصوصية الموحدة بمتغيرات Ustaz Design System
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
    <div className="py-8 sm:py-12 pb-24 lg:pb-16 min-h-screen text-right">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="th-btn-outline text-xs px-4 min-h-[38px]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>

        <div className="th-card-lg p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3.5 border-b border-[var(--th-outline)] pb-5">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                background: 'var(--th-gradient-brand)',
                color: 'var(--th-on-primary)',
              }}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-black text-[var(--th-text)]">
                {type === 'terms'
                  ? 'شروط وأحكام استخدام المنصة'
                  : 'سياسة الخصوصية وحماية بيانات الطلاب'}
              </h1>
              <p className="text-xs text-[var(--th-text-muted)]">
                منصة {siteConfig.teacher.name} التعليمية المعتمدة
              </p>
            </div>
          </div>

          <div className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed space-y-4">
            {type === 'terms' ? (
              <>
                <p>
                  مرحباً بك في منصة {siteConfig.teacher.name}. استخدامك للمنصة أو اشتراكك في أي من الكورسات والبرامج التعليمية يعني موافقتك الكاملة على هذه الشروط:
                </p>
                <h2 className="font-black text-[var(--th-text)] text-sm sm:text-base pt-2">
                  1. حقوق الملكية الفكرية
                </h2>
                <p>
                  كافة الفيديوهات، والمذكرات، وبنوك الأسئلة، والأكواد التدريبية المعروضة على المنصة هي ملك حصري لـ {siteConfig.teacher.name} ومحمية بقوانين حماية الملكية الفكرية.
                </p>
                <h2 className="font-black text-[var(--th-text)] text-sm sm:text-base pt-2">
                  2. كود التفعيل وحساب الطالب
                </h2>
                <p>
                  كود التفعيل شخصي وخاص بالطالب المسجل فقط ويرتبط برقم هاتفه ولا يجوز مشاركته مع أي طرف آخر.
                </p>
                <h2 className="font-black text-[var(--th-text)] text-sm sm:text-base pt-2">
                  3. المدفوعات وتفعيل الكورسات
                </h2>
                <p>
                  يتم التحويل عبر الوسائل اليدوية المعتمدة (فودافون كاش أو إنستاباي أو الحساب البنكي)، ويتم تفعيل الوصول للكورس فور التحقق من الطلب وإصدار كود التفعيل.
                </p>
              </>
            ) : (
              <>
                <p>
                  نحن في منصة {siteConfig.teacher.name} نولي خصوصية طلابنا وأولياء أمورهم أهمية قصوى:
                </p>
                <h2 className="font-black text-[var(--th-text)] text-sm sm:text-base pt-2">
                  1. البيانات التي نجمعها
                </h2>
                <p>
                  نجمع فقط البيانات الضرورية لتفعيل الكورس والتواصل الأكاديمي، وتشمل: اسم الطالب، رقم هاتف الواتساب، رقم هاتف ولي الأمر للمتابعة، والمرحلة الدراسية.
                </p>
                <h2 className="font-black text-[var(--th-text)] text-sm sm:text-base pt-2">
                  2. أمان المعاملات المالية
                </h2>
                <p>
                  لا نقوم بتخزين أي أرقام بطاقات بنكية أو بيانات سرية للمحافظ. التحويل يتم عبر فودافون كاش أو إنستاباي.
                </p>
                <h2 className="font-black text-[var(--th-text)] text-sm sm:text-base pt-2">
                  3. حماية بيانات الطلاب
                </h2>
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
