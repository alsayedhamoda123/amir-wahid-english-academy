/**
 * @file Header.tsx
 * الشريط العلوي الموحد (Academy Landing Page + Ustaz Design System)
 * - لا يحتوي نهائياً على زر للوحة المدرس (الدخول للوحة المدرس حصراً من بوابة الإدارة السرية في أسفل الفوتر).
 * - يتضمن زر مكتبة الـ 100 ثيم + زر تبديل سريع فاتح/داكن + زر تفعيل كود الكورس.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import {
  BookOpen,
  Sun,
  Moon,
  Palette,
  KeyRound,
  GraduationCap,
  Menu,
  X,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeView,
    navigateTo,
    theme,
    toggleTheme,
    openThemeDrawer,
    featureFlags,
    currentStudent,
    openPaymentModal,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'الرئيسية', show: true },
    { id: 'courses', label: 'الكورسات', show: featureFlags.courses },
    { id: 'student-dashboard', label: 'تقدمي', show: true },
    { id: 'about', label: 'عن المستر', show: true },
    { id: 'faq', label: 'الأسئلة الشائعة', show: true },
    { id: 'contact', label: 'تواصل معنا', show: true },
  ].filter((item) => item.show);

  const handleNavClick = (id: string) => {
    navigateTo(id as any);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full th-header-surface transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 text-right group focus:outline-none whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <span
              className="w-9 h-9 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105 th-brand-bg shrink-0"
              style={{ borderRadius: 'var(--th-radius-sm)' }}
            >
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm sm:text-base font-extrabold text-[var(--th-text)]">
                {siteConfig.teacher.name}
              </span>
              <span className="hidden sm:block text-[10px] font-bold tracking-wide text-[var(--th-primary)] font-en" dir="ltr">
                English Academy
              </span>
            </span>
          </button>

          {/* Zone 2: Concise Single-Line Nav Links (Desktop >= 1024px) */}
          <nav className="hidden lg:flex items-center gap-3 xl:gap-5 text-xs xl:text-sm font-bold text-[var(--th-text-muted)]">
            {navLinks.map((link) => {
              const isActive =
                activeView === link.id ||
                (link.id === 'courses' && activeView === 'course-details');
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 relative ${
                    isActive
                      ? 'text-[var(--th-primary)] font-extrabold'
                      : 'hover:text-[var(--th-text)]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span
                      className="absolute bottom-0 right-0 left-0 h-0.5 rounded-full"
                      style={{ background: 'var(--th-gradient-brand)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Palette + Light/Dark Toggle + Student Action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {featureFlags.themeSwitcher && (
              <button
                type="button"
                onClick={openThemeDrawer}
                aria-label="اختيار من 100 ثيم"
                title="مكتبة الـ 100 ثيم"
                className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] px-2.5 inline-flex items-center justify-center gap-1.5 border border-[var(--th-outline)] bg-[var(--th-surface)] text-[var(--th-text)] hover:border-[var(--th-primary)] transition-colors text-xs font-bold"
                style={{ borderRadius: 'var(--th-radius-sm)' }}
              >
                <Palette className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
                <span className="hidden lg:inline whitespace-nowrap">الثيمات</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="تبديل المظهر الفاتح والداكن"
              title={theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
              className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center border border-[var(--th-outline)] bg-[var(--th-surface)] text-[var(--th-text)] hover:border-[var(--th-primary)] transition-colors"
              style={{ borderRadius: 'var(--th-radius-sm)' }}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--th-primary)]" />
              )}
            </button>

            {currentStudent ? (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('student-dashboard')}
                  className="th-btn-outline text-xs px-3.5 min-h-[42px] whitespace-nowrap"
                >
                  <GraduationCap className="w-4 h-4" style={{ color: 'var(--th-success)' }} />
                  <span>{currentStudent.name.split(' ')[0]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openPaymentModal(null, 'code')}
                  className="th-btn-primary text-xs px-4 min-h-[42px] whitespace-nowrap"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>تفعيل كود</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openPaymentModal(null, 'code')}
                className="hidden sm:inline-flex th-btn-primary text-xs px-3.5 xl:px-4 min-h-[42px] whitespace-nowrap shrink-0"
              >
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>تفعيل كود</span>
              </button>
            )}

            {/* Mobile Hamburger Button (for secondary links) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="القائمة"
              className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center border border-[var(--th-outline)] bg-[var(--th-surface)] text-[var(--th-text)]"
              style={{ borderRadius: 'var(--th-radius-sm)' }}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Down Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[var(--th-surface)] border-t border-[var(--th-outline)] px-4 pt-3 pb-4 space-y-1.5 shadow-xl">
          {navLinks.map((link) => {
            const isActive =
              activeView === link.id ||
              (link.id === 'courses' && activeView === 'course-details');
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`flex items-center justify-between w-full text-right px-4 min-h-[44px] text-sm font-bold transition-colors ${
                  isActive
                    ? 'th-chip-active'
                    : 'text-[var(--th-text)] hover:bg-[var(--th-surface-variant)]'
                }`}
                style={{ borderRadius: 'var(--th-radius-sm)' }}
              >
                <span>{link.label}</span>
              </button>
            );
          })}

          <div className="pt-3 mt-2 border-t border-[var(--th-outline)] grid grid-cols-2 gap-2">
            {featureFlags.themeSwitcher && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openThemeDrawer();
                }}
                className="th-btn-outline text-xs px-3"
              >
                <Palette className="w-4 h-4 text-[var(--th-primary)]" />
                <span>100 ثيم</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openPaymentModal(null, 'code');
              }}
              className="th-btn-primary text-xs px-3"
            >
              <KeyRound className="w-4 h-4" />
              <span>تفعيل كود</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
