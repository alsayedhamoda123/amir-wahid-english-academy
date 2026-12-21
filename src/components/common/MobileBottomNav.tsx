/**
 * @file MobileBottomNav.tsx
 * شريط تنقل سفلي ثابت للموبايل والتابلت فقط (lg:hidden)
 * يراعي منطقة الإبهام وأبعاد اللمس >=44px وهامش الأمان السفلي (safe-area)
 */

import React from 'react';
import { useApp } from '../../context/AppContext';
import { Home, BookOpen, GraduationCap, KeyRound, Palette } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const {
    activeView,
    navigateTo,
    openPaymentModal,
    openThemeDrawer,
    featureFlags,
  } = useApp();

  // إخفاء شريط الطلاب في شاشات المدرس ومشغل الفيديو والامتحان
  if (
    activeView === 'teacher-dashboard' ||
    activeView === 'course-player' ||
    activeView === 'exam-taker'
  ) {
    return null;
  }

  const tabs = [
    {
      id: 'home',
      label: 'الرئيسية',
      icon: Home,
      active: activeView === 'home',
      onClick: () => navigateTo('home'),
    },
    ...(featureFlags.courses
      ? [
          {
            id: 'courses',
            label: 'الكورسات',
            icon: BookOpen,
            active: activeView === 'courses' || activeView === 'course-details',
            onClick: () => navigateTo('courses'),
          },
        ]
      : []),
    {
      id: 'student-dashboard',
      label: 'تقدمي',
      icon: GraduationCap,
      active: activeView === 'student-dashboard',
      onClick: () => navigateTo('student-dashboard'),
    },
    {
      id: 'activate',
      label: 'تفعيل كود',
      icon: KeyRound,
      active: false,
      onClick: () => openPaymentModal(null, 'code'),
    },
    ...(featureFlags.themeSwitcher
      ? [
          {
            id: 'themes',
            label: 'الثيمات',
            icon: Palette,
            active: false,
            onClick: () => openThemeDrawer(),
          },
        ]
      : []),
  ];

  return (
    <nav
      aria-label="التنقل السريع"
      className="lg:hidden mobile-tablet-nav fixed bottom-0 inset-x-0 z-40 th-bottom-nav"
    >
      <div
        className="grid items-center h-16 px-1"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              className="relative flex flex-col items-center justify-center gap-1 min-h-[48px] text-[10px] font-bold transition-colors focus:outline-none"
              style={{
                color: tab.active ? 'var(--th-primary)' : 'var(--th-text-muted)',
              }}
            >
              {tab.active && (
                <span
                  className="absolute top-0 w-7 h-0.5 rounded-full"
                  style={{ background: 'var(--th-gradient-brand)' }}
                />
              )}
              <Icon className={`w-5 h-5 ${tab.active ? 'stroke-[2.5]' : 'stroke-[1.9]'}`} />
              <span className="truncate max-w-full px-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
