/**
 * @file Header.tsx
 * الشريط العلوي الحديث بهوية المطورين:
 * - لا يحتوي نهائياً على أي زر للوحة المدرس (الدخول للوحة المدرس يتم حصراً من بوابة الإدارة السرية في أسفل الفوتر بكلمة المرور).
 * - يدعم تبديل الثيم الفوري (Light / Dark) وتفعيل كود الكورس للطالب.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import {
  Terminal,
  Sun,
  Moon,
  KeyRound,
  GraduationCap,
  Menu,
  X
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeView,
    navigateTo,
    theme,
    toggleTheme,
    currentStudent,
    openPaymentModal,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'courses', label: 'الكورسات' },
    { id: 'student-dashboard', label: currentStudent ? 'كورساتي المشتركة' : 'متابعة التعلم' },
    { id: 'about', label: 'عن البشمهندس' },
    { id: 'faq', label: 'الأسئلة الشائعة' },
  ];

  const handleNavClick = (id: string) => {
    navigateTo(id as any);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[var(--bg-surface)]/90 border-b border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 text-right group focus:outline-none whitespace-nowrap shrink-0"
          >
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-105"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              <Terminal className="w-5 h-5" />
            </span>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
              {siteConfig.teacher.name}
            </span>
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[var(--text-muted)]">
            {navLinks.map((link) => {
              const isActive = activeView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 relative ${
                    isActive
                      ? 'text-[var(--color-primary)] font-bold'
                      : 'hover:text-[var(--text-primary)]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span
                      className="absolute bottom-0 right-0 left-0 h-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Student Code Activation */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={toggleTheme}
              aria-label="تبديل المظهر الفاتح والداكن"
              className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--color-primary)] transition-colors"
              title={theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {currentStudent ? (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => handleNavClick('student-dashboard')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--color-primary)] whitespace-nowrap"
                >
                  <GraduationCap className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>{currentStudent.name.split(' ')[0]}</span>
                </button>
                <button
                  onClick={() => openPaymentModal(null, 'code')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white rounded-xl shadow-md transition-transform active:scale-95 whitespace-nowrap"
                  style={{
                    background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                  }}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>تفعيل كود جديد</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => openPaymentModal(null, 'code')}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white rounded-xl shadow-md transition-transform active:scale-95 whitespace-nowrap shrink-0"
                style={{
                  background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                }}
              >
                <KeyRound className="w-4 h-4" />
                <span>تفعيل كود الكورس</span>
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl border border-[var(--border-subtle)] text-[var(--text-primary)]"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-4 pt-3 pb-5 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`block w-full text-right px-3.5 py-2.5 text-sm rounded-xl font-bold transition-colors ${
                activeView === link.id
                  ? 'bg-blue-500/10 text-[var(--color-primary)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              {link.label}
            </button>
          ))}

          <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleNavClick('student-dashboard');
              }}
              className="py-2.5 px-3 rounded-xl text-xs font-bold border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center gap-1.5"
            >
              <GraduationCap className="w-4 h-4 text-[var(--color-accent)]" />
              <span>{currentStudent ? currentStudent.name.split(' ')[0] : 'متابعة التعلم'}</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openPaymentModal(null, 'code');
              }}
              className="py-2.5 px-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              <KeyRound className="w-4 h-4" />
              <span>تفعيل كود الكورس</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
