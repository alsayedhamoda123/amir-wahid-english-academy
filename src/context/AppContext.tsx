/**
 * @file AppContext.tsx
 * السياق المركزي لإدارة حالة المنصة، الثيم (Dark/Light)، تطبيق متغيرات الألوان من siteConfig،
 * وحماية لوحة المدرس بكلمة مرور، ونظام تفعيل الأكواد وجلسة الطالب بدون إجبار على تسجيل الدخول المسبق.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { UserRole, ActiveView, Course, Student, PaymentRequest, Quiz, ActivationCode } from '../types';
import { storage } from '../services/storage';
import { siteConfig, updateSiteConfig } from '../config/site';
import {
  hashSecretWithSalt,
  teacherLoginLimiter,
  verifySaltedHash,
} from '../lib/security';

interface ToastInfo {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  activeCourseId: string | null;
  setActiveCourseId: (id: string | null) => void;
  activeLessonId: string | null;
  setActiveLessonId: (id: string | null) => void;
  activeQuizId: string | null;
  setActiveQuizId: (id: string | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  currentStudent: Student | null;
  updateCurrentStudent: (student: Student) => void;
  logoutStudent: () => void;
  courses: Course[];
  refreshCourses: () => void;
  quizzes: Quiz[];
  refreshQuizzes: () => void;
  students: Student[];
  refreshStudents: () => void;
  payments: PaymentRequest[];
  refreshPayments: () => void;
  activationCodes: ActivationCode[];
  refreshActivationCodes: () => void;
  configVersion: number;
  refreshConfig: () => void;
  paymentModalOpen: boolean;
  paymentModalInitialTab: 'code' | 'payment';
  selectedCourseForPayment: Course | null;
  openPaymentModal: (course?: Course | null, initialTab?: 'code' | 'payment') => void;
  closePaymentModal: () => void;
  isTeacherAuthenticated: boolean;
  hasTeacherPasscodeConfigured: boolean;
  teacherLoginModalOpen: boolean;
  openTeacherLoginModal: () => void;
  closeTeacherLoginModal: () => void;
  authenticateTeacher: (passcode: string) => Promise<boolean>;
  setupInitialTeacherPasscode: (passcode: string) => Promise<boolean>;
  logoutTeacher: () => void;
  toast: ToastInfo | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  navigateToCourseDetails: (courseId: string) => void;
  navigateToCoursePlayer: (courseId: string, lessonId?: string) => void;
  navigateToQuiz: (quizId: string, courseId?: string) => void;
  navigateTo: (view: ActiveView) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'educode_theme_v2';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<UserRole>('guest');
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [configVersion, setConfigVersion] = useState(0);

  // استرجاع الثيم المحفوظ بدون وميض (الافتراضي: dark كما يناسب هوية البرمجة)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  // حالة مصادقة المدرس تُحفظ في الذاكرة فقط لمنع التلاعب عبر sessionStorage/localStorage
  const [isTeacherAuthenticated, setIsTeacherAuthenticated] = useState<boolean>(false);
  const [teacherLoginModalOpen, setTeacherLoginModalOpen] = useState(false);
  const hasTeacherPasscodeConfigured = Boolean(
    siteConfig.security.teacherPasscodeHash &&
      siteConfig.security.teacherPasscodeHash.startsWith('sha256$')
  );

  const [courses, setCourses] = useState<Course[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [activationCodes, setActivationCodes] = useState<ActivationCode[]>([]);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentModalInitialTab, setPaymentModalInitialTab] = useState<'code' | 'payment'>('code');
  const [selectedCourseForPayment, setSelectedCourseForPayment] = useState<Course | null>(null);
  const [toast, setToast] = useState<ToastInfo | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  }, []);

  const refreshCourses = useCallback(() => {
    setCourses(storage.getCourses());
  }, []);

  const refreshQuizzes = useCallback(() => {
    setQuizzes(storage.getQuizzes());
  }, []);

  const refreshStudents = useCallback(() => {
    const list = storage.getStudents();
    setStudents(list);
    const savedStudentId = storage.getActiveStudentId();
    if (savedStudentId) {
      const found = list.find((s) => s.id === savedStudentId);
      if (found) {
        setCurrentStudent(found);
        return;
      }
    }
    setCurrentStudent((prev) => (prev ? list.find((s) => s.id === prev.id) || null : null));
  }, []);

  const refreshPayments = useCallback(() => {
    setPayments(storage.getPaymentRequests());
  }, []);

  const refreshActivationCodes = useCallback(() => {
    setActivationCodes(storage.getActivationCodes());
  }, []);

  const refreshConfig = useCallback(() => {
    setConfigVersion((v) => v + 1);
  }, []);

  // تطبيق الثيم ومتغيرات CSS من siteConfig مباشرة
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }

    const palette = theme === 'dark' ? siteConfig.colors.dark : siteConfig.colors.light;
    root.style.setProperty('--color-primary', palette.primary);
    root.style.setProperty('--color-primary-hover', palette.primaryHover);
    root.style.setProperty('--color-secondary', palette.secondary);
    root.style.setProperty('--color-accent', palette.accent);
    root.style.setProperty('--bg-canvas', palette.background);
    root.style.setProperty('--bg-surface', palette.surface);
    root.style.setProperty('--bg-surface-hover', palette.surfaceHover);
    root.style.setProperty('--border-subtle', palette.border);
    root.style.setProperty('--text-primary', palette.text);
    root.style.setProperty('--text-muted', palette.textMuted);

    // تحديث عنوان الصفحة ديناميكياً من siteConfig
    document.title = `منصة ${siteConfig.teacher.name} – ${siteConfig.teacher.title}`;
  }, [theme, configVersion]);

  useEffect(() => {
    refreshCourses();
    refreshQuizzes();
    refreshStudents();
    refreshPayments();
    refreshActivationCodes();
  }, [refreshCourses, refreshQuizzes, refreshStudents, refreshPayments, refreshActivationCodes]);

  // اختصار لوحة المفاتيح السري للمدرس (Ctrl + Shift + A) أو الرابط (#admin)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a' || e.key === 'ش')) {
        e.preventDefault();
        if (isTeacherAuthenticated) {
          setRoleState('teacher');
          setActiveView('teacher-dashboard');
        } else {
          setTeacherLoginModalOpen(true);
        }
      }
    };

    const handleHashChange = () => {
      if (window.location.hash === '#admin' || window.location.hash === '#teacher') {
        if (isTeacherAuthenticated) {
          setRoleState('teacher');
          setActiveView('teacher-dashboard');
        } else {
          setTeacherLoginModalOpen(true);
        }
        window.history.replaceState(null, '', window.location.pathname);
      }
    };

    handleHashChange();
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [isTeacherAuthenticated]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const openTeacherLoginModal = () => {
    if (isTeacherAuthenticated) {
      setRoleState('teacher');
      setActiveView('teacher-dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTeacherLoginModalOpen(true);
    }
  };

  const closeTeacherLoginModal = () => {
    setTeacherLoginModalOpen(false);
  };

  const setupInitialTeacherPasscode = async (passcode: string): Promise<boolean> => {
    const clean = passcode.trim();
    if (clean.length < 6) {
      showToast('يجب أن تتكون كلمة المرور من 6 أحرف أو أرقام على الأقل', 'error');
      return false;
    }
    if (hasTeacherPasscodeConfigured) {
      showToast('تم إعداد كلمة المرور بالفعل — يرجى تسجيل الدخول بها', 'error');
      return false;
    }
    const hashed = await hashSecretWithSalt(clean);
    updateSiteConfig({
      security: {
        ...siteConfig.security,
        teacherPasscodeHash: hashed,
      },
    });
    refreshConfig();
    teacherLoginLimiter.reset();
    setIsTeacherAuthenticated(true);
    setRoleState('teacher');
    setActiveView('teacher-dashboard');
    setTeacherLoginModalOpen(false);
    showToast('تم تعيين كلمة المرور بنجاح وحماية لوحة الإدارة!', 'success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  };

  const authenticateTeacher = async (passcode: string): Promise<boolean> => {
    if (teacherLoginLimiter.isLocked()) {
      showToast(
        `تم إيقاف محاولات الدخول مؤقتاً. انتظر ${teacherLoginLimiter.getRemainingLockSeconds()} ثانية.`,
        'error'
      );
      return false;
    }

    const storedHash = siteConfig.security.teacherPasscodeHash;
    if (!storedHash || !storedHash.startsWith('sha256$')) {
      showToast('يرجى تعيين كلمة مرور جديدة للوحة الإدارة أولاً', 'info');
      return false;
    }

    const ok = await verifySaltedHash(passcode.trim(), storedHash);
    if (ok) {
      teacherLoginLimiter.reset();
      setIsTeacherAuthenticated(true);
      setRoleState('teacher');
      setActiveView('teacher-dashboard');
      setTeacherLoginModalOpen(false);
      showToast(`مرحباً بك يا ${siteConfig.teacher.name} في لوحة الإدارة`, 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }

    const lim = teacherLoginLimiter.recordFailure();
    if (lim.locked) {
      showToast(
        `تم قفل المحاولات لمدة ${lim.remainingLockSeconds} ثانية بعد عدة محاولات خاطئة.`,
        'error'
      );
    } else {
      showToast(
        `رمز الدخول غير صحيح (المتبقي قبل الإيقاف المؤقت: ${lim.attemptsLeft} محاولات)`,
        'error'
      );
    }
    return false;
  };

  const logoutTeacher = () => {
    setIsTeacherAuthenticated(false);
    setRoleState(currentStudent ? 'student' : 'guest');
    setActiveView('home');
    showToast('تم قفل لوحة المدرس والعودة لواجهة المنصة', 'info');
  };

  const setRole = (newRole: UserRole) => {
    if (newRole === 'teacher') {
      if (!isTeacherAuthenticated) {
        setTeacherLoginModalOpen(true);
        return;
      }
      setRoleState('teacher');
      setActiveView('teacher-dashboard');
      return;
    }

    setRoleState(newRole);
    if (newRole === 'student') {
      setActiveView('student-dashboard');
    } else {
      setActiveView('home');
    }
  };

  const updateCurrentStudent = (student: Student) => {
    storage.saveStudent(student);
    storage.setActiveStudentId(student.id);
    setCurrentStudent(student);
    setRoleState('student');
    refreshStudents();
  };

  const logoutStudent = () => {
    storage.setActiveStudentId(null);
    setCurrentStudent(null);
    if (role === 'student') {
      setRoleState('guest');
      setActiveView('home');
    }
    showToast('تم تسجيل الخروج من حساب الطالب', 'info');
  };

  const openPaymentModal = (course?: Course | null, initialTab: 'code' | 'payment' = 'code') => {
    setSelectedCourseForPayment(course || courses.find((c) => !c.isFree) || courses[0] || null);
    setPaymentModalInitialTab(initialTab);
    setPaymentModalOpen(true);
  };

  const closePaymentModal = () => {
    setPaymentModalOpen(false);
  };

  const navigateToCourseDetails = (courseId: string) => {
    setActiveCourseId(courseId);
    setActiveView('course-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCoursePlayer = (courseId: string, lessonId?: string) => {
    setActiveCourseId(courseId);
    if (lessonId) {
      setActiveLessonId(lessonId);
    } else {
      const course = storage.getCourseById(courseId);
      const firstLesson = course?.modules?.[0]?.lessons?.[0]?.id;
      setActiveLessonId(firstLesson || null);
    }
    setActiveView('course-player');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToQuiz = (quizId: string, courseId?: string) => {
    setActiveQuizId(quizId);
    if (courseId) setActiveCourseId(courseId);
    setActiveView('exam-taker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (view: ActiveView) => {
    if (view === 'teacher-dashboard' && !isTeacherAuthenticated) {
      setTeacherLoginModalOpen(true);
      return;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        activeView,
        setActiveView,
        activeCourseId,
        setActiveCourseId,
        activeLessonId,
        setActiveLessonId,
        activeQuizId,
        setActiveQuizId,
        theme,
        toggleTheme,
        currentStudent,
        updateCurrentStudent,
        logoutStudent,
        courses,
        refreshCourses,
        quizzes,
        refreshQuizzes,
        students,
        refreshStudents,
        payments,
        refreshPayments,
        activationCodes,
        refreshActivationCodes,
        configVersion,
        refreshConfig,
        paymentModalOpen,
        paymentModalInitialTab,
        selectedCourseForPayment,
        openPaymentModal,
        closePaymentModal,
        isTeacherAuthenticated,
        hasTeacherPasscodeConfigured,
        teacherLoginModalOpen,
        openTeacherLoginModal,
        closeTeacherLoginModal,
        authenticateTeacher,
        setupInitialTeacherPasscode,
        logoutTeacher,
        toast,
        showToast,
        navigateToCourseDetails,
        navigateToCoursePlayer,
        navigateToQuiz,
        navigateTo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
