/**
 * @file Footer.tsx
 * فوتر المنصة الموحد باستخدام متغيرات Ustaz Design System
 * مع بوابة دخول المدرس المحمية بالرمز السري في الشريط السفلي (غير ظاهرة في الهيدر العام).
 */

import React from 'react';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import {
  Terminal,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  Shield,
  Lock,
  KeyRound,
  Palette,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const {
    navigateTo,
    openPaymentModal,
    openTeacherLoginModal,
    openThemeDrawer,
    activeTheme,
    featureFlags,
  } = useApp();

  return (
    <footer className="bg-[var(--th-surface)] border-t border-[var(--th-outline)] pt-12 pb-24 lg:pb-10 transition-colors text-right">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-10">
          {/* العمود الأول: هوية الأكاديمية */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 th-brand-bg flex items-center justify-center shadow-sm shrink-0"
                style={{ borderRadius: 'var(--th-radius-sm)' }}
              >
                <Terminal className="w-5 h-5" />
              </div>
              <span className="text-base sm:text-lg font-black text-[var(--th-text)]">
                {siteConfig.teacher.name}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed">
              {siteConfig.teacher.bio}
            </p>
            <div className="pt-1 text-xs font-bold text-[var(--th-primary)] flex items-center gap-1.5">
              <Shield className="w-4 h-4 shrink-0" />
              <span>{siteConfig.brand.footerNote}</span>
            </div>
          </div>

          {/* العمود الثاني: روابط سريعة */}
          <div>
            <h3 className="text-sm font-black text-[var(--th-text)] mb-4">روابط المنصة</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--th-text-muted)] font-semibold">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="hover:text-[var(--th-primary)] transition-colors"
                >
                  الصفحة الرئيسية
                </button>
              </li>
              {featureFlags.courses && (
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('courses')}
                    className="hover:text-[var(--th-primary)] transition-colors"
                  >
                    الكورسات المتاحة
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => openPaymentModal(null, 'code')}
                  className="hover:opacity-85 transition-opacity inline-flex items-center gap-1.5 font-extrabold text-[var(--th-primary)]"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>تفعيل كود الكورس</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('student-dashboard')}
                  className="hover:text-[var(--th-primary)] transition-colors"
                >
                  متابعة التعلم وكورساتي
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('faq')}
                  className="hover:text-[var(--th-primary)] transition-colors"
                >
                  الأسئلة الشائعة
                </button>
              </li>
            </ul>
          </div>

          {/* العمود الثالث: التواصل والدعم */}
          <div>
            <h3 className="text-sm font-black text-[var(--th-text)] mb-4">
              التواصل والدعم المباشر
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[var(--th-text-muted)]">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
                <span className="font-mono font-bold text-[var(--th-text)]" dir="ltr">
                  {siteConfig.contact.whatsapp}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
                <span className="truncate">{siteConfig.contact.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
                <span>{siteConfig.contact.supportHours}</span>
              </li>
              <li className="pt-1">
                <a
                  href={siteConfig.contact.whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-white text-xs font-extrabold shadow-sm transition-all hover:brightness-110 active:scale-95"
                  style={{
                    backgroundColor: '#15803D',
                    color: '#FFFFFF',
                    borderRadius: 'var(--th-radius-btn)',
                  }}
                >
                  <span>تواصل واتساب مباشر</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* العمود الرابع: وسائل الاشتراك + المظهر الحالي */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-[var(--th-text)] mb-4">
              وسائل الاشتراك المعتمدة
            </h3>
            <div className="space-y-2 text-xs font-bold">
              <div className="th-surface-variant p-3 flex items-center justify-between">
                <span className="text-[var(--th-text)]">فودافون كاش</span>
                <span className="font-mono text-[var(--th-primary)]" dir="ltr">
                  {siteConfig.payments.vodafoneCash.number}
                </span>
              </div>
              <div className="th-surface-variant p-3 flex items-center justify-between">
                <span className="text-[var(--th-text)]">InstaPay</span>
                <span className="font-mono text-[var(--th-secondary)]" dir="ltr">
                  {siteConfig.payments.instapay.identifier}
                </span>
              </div>
            </div>

            {featureFlags.themeSwitcher && (
              <button
                type="button"
                onClick={openThemeDrawer}
                className="w-full th-btn-outline text-xs justify-between px-3.5"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-[var(--th-primary)]" />
                  <span>تغيير المظهر (100 ثيم)</span>
                </span>
                <span className="font-mono text-[10px] text-[var(--th-text-muted)]" dir="ltr">
                  {activeTheme.name}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-[var(--th-outline)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--th-text-muted)]">
          <div className="text-center sm:text-right">
            جميع الحقوق محفوظة © {new Date().getFullYear()} {siteConfig.teacher.name} –{' '}
            {siteConfig.teacher.title}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('privacy')}
              className="hover:text-[var(--th-text)] transition-colors"
            >
              سياسة الخصوصية
            </button>
            <button
              type="button"
              onClick={() => navigateTo('terms')}
              className="hover:text-[var(--th-text)] transition-colors"
            >
              شروط الاستخدام
            </button>
            <button
              type="button"
              onClick={() => navigateTo('contact')}
              className="hover:text-[var(--th-text)] transition-colors"
            >
              اتصل بنا
            </button>
            {/* بوابة الإدارة السرية للمدرس فقط */}
            <button
              type="button"
              onClick={openTeacherLoginModal}
              title="الدخول المحمي للإدارة"
              className="inline-flex items-center gap-1 text-[11px] opacity-60 hover:opacity-100 hover:text-[var(--th-primary)] transition-all"
            >
              <Lock className="w-3 h-3" />
              <span>{siteConfig.security.adminPortalLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
