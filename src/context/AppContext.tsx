/**
 * @file AppContext.tsx
 * السياق المركزي لإدارة حالة المنصة، الثيم (Dark/Light)، تطبيق متغيرات الألوان من siteConfig،
 * وحماية لوحة المدرس بكلمة مرور، ونظام تفعيل الأكواد وجلسة الطالب بدون إجبار على تسجيل الدخول المسبق.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  UserRole,
  ActiveView,
  Course,
  Student,
  PaymentRequest,
  Quiz,
  ActivationCode,
  StudentGroup,
  Announcement,
} from '../types';
import { storage } from '../services/storage';
import { seedEnglishPlatformIfNeeded } from '../data/englishCurriculum/seedEnglishPlatform';
import { siteConfig, updateSiteConfig, FeatureFlags } from '../config/site';
import {
  ThemePack,
  ThemeOverrides,
  THEMES_100,
  DEFAULT_THEME_ID,
  DEFAULT_LIGHT_THEME_ID,
  getThemeById,
  applyThemeToDocument,
} from '../lib/themeEngine';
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
  activeThemeId: string;
  activeTheme: ThemePack;
  themeOverrides: ThemeOverrides | undefined;
  customThemes: ThemePack[];
  allThemes: ThemePack[];
  selectTheme: (themeId: string, persistAsDefault?: boolean) => void;
  updateThemeOverrides: (overrides: ThemeOverrides | undefined, persistAsDefault?: boolean) => void;
  resetThemeOverrides: () => void;
  addCustomTheme: (theme: ThemePack, applyNow?: boolean) => void;
  themeDrawerOpen: boolean;
  openThemeDrawer: () => void;
  closeThemeDrawer: () => void;
  featureFlags: FeatureFlags;
  groups: StudentGroup[];
  refreshGroups: () => void;
  announcements: Announcement[];
  refreshAnnouncements: () => void;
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

const THEME_STORAGE_KEY = 'anir_theme_v1';
const ACTIVE_THEME_ID_KEY = 'anir_active_theme_id_v1';
const LAST_DARK_THEME_KEY = 'anir_last_dark_theme_v1';
const LAST_LIGHT_THEME_KEY = 'anir_last_light_theme_v1';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<UserRole>('guest');
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [configVersion, setConfigVersion] = useState(0);

  // الثيم النشط من مكتبة 100 ثيم + الثيمات المخصصة المستوردة
  const [customThemes, setCustomThemes] = useState<ThemePack[]>(() => storage.getCustomThemes());
  const allThemes = [...customThemes, ...THEMES_100];

  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem(ACTIVE_THEME_ID_KEY);
      if (savedId) return savedId;
    } catch {
      // ignore
    }
    return siteConfig.theme?.activeThemeId || DEFAULT_THEME_ID;
  });

  const [themeOverrides, setThemeOverrides] = useState<ThemeOverrides | undefined>(
    () => siteConfig.theme?.customOverrides
  );
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);

  const activeTheme = getThemeById(activeThemeId, customThemes);
  const theme: 'light' | 'dark' = activeTheme.mode;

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
  const [groups, setGroups] = useState<StudentGroup[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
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

  const refreshGroups = useCallback(() => {
    setGroups(storage.getGroups());
  }, []);

  const refreshAnnouncements = useCallback(() => {
    setAnnouncements(storage.getAnnouncements());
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
    setThemeOverrides(siteConfig.theme?.customOverrides);
  }, []);

  // تطبيق الثيم النشط (Ustaz Tokens + Legacy Vars + Dynamic Google Font)
  useEffect(() => {
    applyThemeToDocument(activeTheme, themeOverrides);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, activeTheme.mode);
      localStorage.setItem(ACTIVE_THEME_ID_KEY, activeTheme.id);
      if (activeTheme.mode === 'dark') {
        localStorage.setItem(LAST_DARK_THEME_KEY, activeTheme.id);
      } else {
        localStorage.setItem(LAST_LIGHT_THEME_KEY, activeTheme.id);
      }
    } catch {
      // ignore
    }

    document.title = `منصة ${siteConfig.teacher.name} – ${siteConfig.teacher.title}`;
  }, [activeTheme, themeOverrides, configVersion]);

  useEffect(() => {
    seedEnglishPlatformIfNeeded();
    refreshCourses();
    refreshQuizzes();
    refreshStudents();
    refreshGroups();
    refreshAnnouncements();
    refreshPayments();
    refreshActivationCodes();
  }, [
    refreshCourses,
    refreshQuizzes,
    refreshStudents,
    refreshGroups,
    refreshAnnouncements,
    refreshPayments,
    refreshActivationCodes,
  ]);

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

  const selectTheme = useCallback(
    (themeId: string, persistAsDefault = false) => {
      const target = getThemeById(themeId, customThemes);
      setActiveThemeId(target.id);
      if (persistAsDefault) {
        updateSiteConfig({
          theme: {
            ...siteConfig.theme,
            activeThemeId: target.id,
          },
        });
        storage.logAuditEvent('تغيير الثيم الافتراضي', 'theme', `تم تطبيق ثيم ${target.name} (${target.mode})`, 'teacher');
        setConfigVersion((v) => v + 1);
      }
    },
    [customThemes]
  );

  const updateThemeOverrides = useCallback(
    (overrides: ThemeOverrides | undefined, persistAsDefault = false) => {
      setThemeOverrides(overrides);
      if (persistAsDefault) {
        updateSiteConfig({
          theme: {
            ...siteConfig.theme,
            activeThemeId,
            customOverrides: overrides,
          },
        });
        storage.logAuditEvent('تخصيص متغيرات الثيم', 'theme', 'تم تحديث الألوان/الحواف المخصصة للثيم', 'teacher');
        setConfigVersion((v) => v + 1);
      }
    },
    [activeThemeId]
  );

  const resetThemeOverrides = useCallback(() => {
    setThemeOverrides(undefined);
    updateSiteConfig({
      theme: {
        activeThemeId,
        customOverrides: undefined,
      },
    });
    setConfigVersion((v) => v + 1);
  }, [activeThemeId]);

  const addCustomTheme = useCallback(
    (newTheme: ThemePack, applyNow = true) => {
      storage.saveCustomTheme(newTheme);
      setCustomThemes(storage.getCustomThemes());
      if (applyNow) {
        setActiveThemeId(newTheme.id);
        setThemeOverrides(undefined);
        updateSiteConfig({
          theme: {
            activeThemeId: newTheme.id,
            customOverrides: undefined,
          },
        });
        storage.logAuditEvent('استيراد ثيم مخصص', 'theme', `تم استيراد وتطبيق ثيم ${newTheme.name}`, 'teacher');
        setConfigVersion((v) => v + 1);
      }
    },
    []
  );

  const toggleTheme = useCallback(() => {
    if (activeTheme.mode === 'dark') {
      let nextLight = DEFAULT_LIGHT_THEME_ID;
      try {
        const saved = localStorage.getItem(LAST_LIGHT_THEME_KEY);
        if (saved && getThemeById(saved, customThemes).mode === 'light') {
          nextLight = saved;
        }
      } catch {
        // ignore
      }
      setActiveThemeId(nextLight);
      setThemeOverrides(undefined);
    } else {
      let nextDark = DEFAULT_THEME_ID;
      try {
        const saved = localStorage.getItem(LAST_DARK_THEME_KEY);
        if (saved && getThemeById(saved, customThemes).mode === 'dark') {
          nextDark = saved;
        }
      } catch {
        // ignore
      }
      setActiveThemeId(nextDark);
      setThemeOverrides(undefined);
    }
  }, [activeTheme.mode, customThemes]);

  const openThemeDrawer = useCallback(() => setThemeDrawerOpen(true), []);
  const closeThemeDrawer = useCallback(() => setThemeDrawerOpen(false), []);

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
        activeThemeId,
        activeTheme,
        themeOverrides,
        customThemes,
        allThemes,
        selectTheme,
        updateThemeOverrides,
        resetThemeOverrides,
        addCustomTheme,
        themeDrawerOpen,
        openThemeDrawer,
        closeThemeDrawer,
        featureFlags: siteConfig.featureFlags,
        groups,
        refreshGroups,
        announcements,
        refreshAnnouncements,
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
