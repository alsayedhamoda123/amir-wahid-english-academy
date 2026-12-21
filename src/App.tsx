/**
 * @file App.tsx
 * المكون الرئيسي والموجّه لتطبيقات المنصة التعليمية
 * يتضمن حماية لوحة المدرس ببوابة دخول سرية (TeacherLoginModal) ونظام تفعيل الأكواد للطلاب
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { Toast } from './components/common/Toast';
import { PaymentModal } from './components/public/PaymentModal';
import { TeacherLoginModal } from './components/common/TeacherLoginModal';
import { ThemeQuickDrawer } from './components/theme/ThemeQuickDrawer';

import { HomeView } from './components/public/HomeView';
import { CourseCatalog } from './components/public/CourseCatalog';
import { CourseDetailsView } from './components/public/CourseDetailsView';
import { AboutTeacherView } from './components/public/AboutTeacherView';
import { ContactView } from './components/public/ContactView';
import { FaqView } from './components/public/FaqView';
import { LegalView } from './components/public/LegalView';

import { StudentDashboard } from './components/student/StudentDashboard';
import { CoursePlayer } from './components/student/CoursePlayer';
import { ExamTaker } from './components/student/ExamTaker';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';

const MainContent: React.FC = () => {
  const { activeView, isTeacherAuthenticated } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--th-bg)] text-[var(--th-text)] transition-colors duration-200 overflow-x-clip">
      {/* الشريط العلوي الدائم */}
      <Header />

      {/* منطقة المحتوى النشط */}
      <main className="flex-1">
        {activeView === 'home' && <HomeView />}
        {activeView === 'courses' && <CourseCatalog showTitle={true} />}
        {activeView === 'course-details' && <CourseDetailsView />}
        {activeView === 'course-player' && <CoursePlayer />}
        {activeView === 'exam-taker' && <ExamTaker />}
        {activeView === 'student-dashboard' && <StudentDashboard />}
        {activeView === 'teacher-dashboard' && (isTeacherAuthenticated ? <TeacherDashboard /> : <HomeView />)}
        {activeView === 'about' && <AboutTeacherView />}
        {activeView === 'contact' && <ContactView />}
        {activeView === 'faq' && <FaqView />}
        {activeView === 'terms' && <LegalView type="terms" />}
        {activeView === 'privacy' && <LegalView type="privacy" />}
      </main>

      {/* الفوتر العام (يخفى فقط في مشغل الكورس السينمائي ولوحة المدرس) */}
      {activeView !== 'course-player' && activeView !== 'teacher-dashboard' && <Footer />}

      {/* شريط التنقل السفلي للموبايل والتابلت */}
      <MobileBottomNav />

      {/* نافذة اختيار سريع من 100 ثيم */}
      <ThemeQuickDrawer />

      {/* بوابة تفعيل الكود وطلب الاشتراك للطالب */}
      <PaymentModal />

      {/* بوابة الدخول المحمية للمدرس فقط */}
      <TeacherLoginModal />

      {/* التنبيهات العائمة */}
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
