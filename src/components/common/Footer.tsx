/**
 * @file Footer.tsx
 * فوتر المنصة المعتمد على siteConfig ومتغيرات الثيم (Dark/Light)
 * مع بوابة دخول المدرس المحمية بالرمز السري في الشريط السفلي (غير ظاهرة كزر عام للطلاب)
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
  KeyRound
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { navigateTo, openPaymentModal, openTeacherLoginModal } = useApp();

  return (
    <footer className="bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] pt-14 pb-10 transition-colors text-right">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          {/* العمود الأول: هوية البشمهندس */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm"
                style={{
                  background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                }}
              >
                <Terminal className="w-5 h-5" />
              </div>
              <span className="text-lg font-extrabold text-[var(--text-primary)]">
                {siteConfig.teacher.name}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              {siteConfig.teacher.bio}
            </p>
            <div className="pt-1 text-xs font-bold text-[var(--color-primary)] flex items-center gap-1.5">
              <Shield className="w-4 h-4" />
              <span>{siteConfig.brand.footerNote}</span>
            </div>
          </div>

          {/* العمود الثاني: روابط سريعة للطالب */}
          <div>
            <h3 className="text-sm font-extrabold text-[var(--text-primary)] mb-4">
              روابط المنصة
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--text-muted)] font-medium">
              <li>
                <button
                  onClick={() => navigateTo('home')}
                  className="hover:text-[var(--color-primary)] transition-colors"
                >
                  الصفحة الرئيسية
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('courses')}
                  className="hover:text-[var(--color-primary)] transition-colors"
                >
                  الكورسات المتاحة
                </button>
              </li>
              <li>
                <button
                  onClick={() => openPaymentModal(null, 'code')}
                  className="hover:text-[var(--color-primary)] transition-colors inline-flex items-center gap-1.5 font-bold text-[var(--color-primary)]"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>تفعيل كود الكورس</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('student-dashboard')}
                  className="hover:text-[var(--color-primary)] transition-colors"
                >
                  متابعة التعلم وكورساتي
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('faq')}
                  className="hover:text-[var(--color-primary)] transition-colors"
                >
                  الأسئلة الشائعة
                </button>
              </li>
            </ul>
          </div>

          {/* العمود الثالث: التواصل والدعم */}
          <div>
            <h3 className="text-sm font-extrabold text-[var(--text-primary)] mb-4">
              التواصل والدعم المباشر
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[var(--text-muted)]">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                <span className="font-mono font-bold text-[var(--text-primary)]" dir="ltr">
                  {siteConfig.contact.whatsapp}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                <span>{siteConfig.contact.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                <span>{siteConfig.contact.supportHours}</span>
              </li>
              <li className="pt-1">
                <a
                  href={siteConfig.contact.whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm transition-transform active:scale-95"
                  style={{ backgroundColor: 'var(--color-accent)' }}
                >
                  <span>تواصل واتساب مع {siteConfig.teacher.name}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* العمود الرابع: وسائل الاشتراك */}
          <div>
            <h3 className="text-sm font-extrabold text-[var(--text-primary)] mb-4">
              وسائل الاشتراك المعتمدة
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-3 leading-relaxed">
              تفعيل فوري للكورسات عبر المحافظ الإلكترونية وأكواد التفعيل المباشرة:
            </p>
            <div className="space-y-2 text-xs text-[var(--text-primary)] font-bold">
              <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span>فودافون كاش</span>
                <span className="font-mono text-[var(--color-primary)]" dir="ltr">
                  {siteConfig.payments.vodafoneCash.number}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span>InstaPay</span>
                <span className="font-mono text-[var(--color-secondary)]" dir="ltr">
                  {siteConfig.payments.instapay.identifier}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div>
            جميع الحقوق محفوظة © {new Date().getFullYear()} {siteConfig.teacher.name} – {siteConfig.teacher.title}
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              onClick={() => navigateTo('privacy')}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              سياسة الخصوصية
            </button>
            <button
              onClick={() => navigateTo('terms')}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              شروط الاستخدام
            </button>
            <button
              onClick={() => navigateTo('contact')}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              اتصل بنا
            </button>
            {/* بوابة الإدارة السرية للمدرس فقط */}
            <button
              onClick={openTeacherLoginModal}
              title="الدخول المحمي للإدارة"
              className="inline-flex items-center gap-1 text-[11px] opacity-60 hover:opacity-100 hover:text-[var(--color-primary)] transition-all"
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
