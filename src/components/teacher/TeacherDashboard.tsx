/**
 * @file TeacherDashboard.tsx
 * لوحة تحكم البشمهندس الشاملة + استوديو بناء وإدارة الكورسات المتكامل (Course Studio)
 * كل البيانات حقيقية 100% بدون أي بيانات وهمية:
 * - الضغط على أي كرت كورس أو زر "إدارة الوحدات والدروس" يفتح استوديو الكورس الكامل فوراً
 * - داخل الاستوديو: إنشاء وحدات، إضافة وتعديل دروس (رفع فيديو من الجهاز أو رابط يوتيوب أو كود/ملفات)، إنشاء امتحانات داخل الوحدة، وتعديل إعدادات الكورس وسعره (مجاني/مدفوع) في أي وقت.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig, updateSiteConfig, resetSiteConfig } from '../../config/site';
import { storage, normalizeVideoUrl } from '../../services/storage';
import { hashSecretWithSalt } from '../../lib/security';
import { Course, Module, Lesson, Quiz, Question } from '../../types';
import { StudyAllCourseStudio } from '../studyall/StudyAllCourseStudio';
import { StudyAllExamStudio } from '../studyall/StudyAllExamStudio';
import { ThemeStudio } from '../theme/ThemeStudio';
import { GroupsAndAnnouncementsPanel } from './GroupsAndAnnouncementsPanel';
import { FeatureFlagsAndDiagnosticsPanel } from './FeatureFlagsAndDiagnosticsPanel';
import { ActivityAreaChart } from './ActivityAreaChart';
import {
  getActiveSecretKeyString,
  setActiveSecretKeyString,
} from '../../lib/studyall/ExamCrypto';
import {
  LayoutDashboard,
  BookOpen,
  FileQuestion,
  CreditCard,
  Users,
  Bell,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Video,
  Layers,
  Eye,
  Palette,
  RotateCcw,
  Save,
  KeyRound,
  Copy,
  Cloud,
  Download,
  Lock,
  MessageSquare,
  Search,
  Settings,
  ArrowRight,
  Upload,
  Youtube,
  Edit3,
  DollarSign,
  Globe,
  EyeOff,
  FileText,
  Code2,
  Sparkles,
  Check
} from 'lucide-react';

type TeacherTab =
  | 'overview'
  | 'courses'
  | 'codes'
  | 'payments'
  | 'students'
  | 'quizzes'
  | 'announcements'
  | 'themes'
  | 'diagnostics'
  | 'branding';

type StudioSubTab = 'curriculum' | 'settings' | 'course-codes';

export const TeacherDashboard: React.FC = () => {
  const {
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
    refreshConfig,
    showToast,
    navigateToCoursePlayer,
    logoutTeacher,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TeacherTab>('overview');

  // --- حالة إنشاء كورس جديد ---
  const [showNewCourseForm, setShowNewCourseForm] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseSubtitle, setNewCourseSubtitle] = useState('');
  const [newCourseGrade, setNewCourseGrade] = useState('sec1');
  const [newCourseLevel, setNewCourseLevel] = useState<'مبتدئ' | 'متوسط' | 'متقدم'>('مبتدئ');
  const [newCoursePrice, setNewCoursePrice] = useState('250');
  const [newCourseOriginalPrice, setNewCourseOriginalPrice] = useState('350');
  const [newCourseIsFree, setNewCourseIsFree] = useState(false);
  const [newCourseThumb, setNewCourseThumb] = useState(
    'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=900&q=80'
  );
  const [newCourseDesc, setNewCourseDesc] = useState('');

  // --- استوديو إدارة الكورس الكامل (Course Studio) ---
  const [studioCourseId, setStudioCourseId] = useState<string | null>(null);
  const [studioTab, setStudioTab] = useState<StudioSubTab>('curriculum');

  // إضافة/تعديل وحدة داخل الاستوديو
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleDesc, setNewModuleDesc] = useState('');
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [editingModuleTitle, setEditingModuleTitle] = useState('');

  // إضافة/تعديل درس داخل وحدة معينة
  const [activeLessonFormModuleId, setActiveLessonFormModuleId] = useState<string | null>(null);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('25');
  const [lessonVideoSourceType, setLessonVideoSourceType] = useState<'youtube' | 'upload' | 'direct'>('youtube');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [uploadedVideoFileName, setUploadedVideoFileName] = useState('');
  const [lessonNotes, setLessonNotes] = useState('');
  const [lessonCode, setLessonCode] = useState('');
  const [lessonCodeLang, setLessonCodeLang] = useState<'python' | 'javascript' | 'html'>('python');
  const [lessonAttachmentName, setLessonAttachmentName] = useState('');
  const [lessonAttachmentUrl, setLessonAttachmentUrl] = useState('');
  const [lessonIsFree, setLessonIsFree] = useState(false);
  const [lessonQuizId, setLessonQuizId] = useState<string>('');

  // إنشاء امتحان سريع داخل الوحدة مباشرة
  const [activeQuizFormModuleId, setActiveQuizFormModuleId] = useState<string | null>(null);
  const [moduleQuizTitle, setModuleQuizTitle] = useState('');
  const [moduleQuizDuration, setModuleQuizDuration] = useState('20');
  const [moduleQuizPass, setModuleQuizPass] = useState('60');
  const [moduleQuizQuestions, setModuleQuizQuestions] = useState<Question[]>([]);
  const [mqText, setMqText] = useState('');
  const [mqCode, setMqCode] = useState('');
  const [mqOpt0, setMqOpt0] = useState('');
  const [mqOpt1, setMqOpt1] = useState('');
  const [mqOpt2, setMqOpt2] = useState('');
  const [mqOpt3, setMqOpt3] = useState('');
  const [mqCorrect, setMqCorrect] = useState(0);
  const [mqExp, setMqExp] = useState('');

  // إعدادات الكورس والتسعير داخل الاستوديو
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editGrade, setEditGrade] = useState('sec1');
  const [editLevel, setEditLevel] = useState<'مبتدئ' | 'متوسط' | 'متقدم'>('مبتدئ');
  const [editIsFree, setEditIsFree] = useState(false);
  const [editPrice, setEditPrice] = useState('0');
  const [editOriginalPrice, setEditOriginalPrice] = useState('');
  const [editThumb, setEditThumb] = useState('');
  const [editPublished, setEditPublished] = useState(true);

  // --- حالة مولد أكواد التفعيل ---
  const [codeCourseId, setCodeCourseId] = useState<string>('');
  const [codeCount, setCodeCount] = useState<string>('1');
  const [codeStudentName, setCodeStudentName] = useState('');
  const [codeStudentPhone, setCodeStudentPhone] = useState('');
  const [codeSearchQuery, setCodeSearchQuery] = useState('');
  const [codeStatusFilter, setCodeStatusFilter] = useState<'all' | 'unused' | 'used'>('all');
  const [lastGeneratedCodes, setLastGeneratedCodes] = useState<string[]>([]);

  // --- حالة إنشاء امتحان جديد في بنك الامتحانات العام ---
  const [quizTitle, setQuizTitle] = useState('');
  const [quizGrade, setQuizGrade] = useState('sec1');
  const [quizCourseId, setQuizCourseId] = useState('');
  const [quizDuration, setQuizDuration] = useState('20');
  const [quizPass, setQuizPass] = useState('60');
  const [questionsDraft, setQuestionsDraft] = useState<Question[]>([]);
  const [qText, setQText] = useState('');
  const [qCode, setQCode] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplanation, setQExplanation] = useState('');

  // --- حالة الإعلانات ---
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annGrade, setAnnGrade] = useState('all');
  const [annPriority, setAnnPriority] = useState<'normal' | 'urgent'>('normal');
  const [announcements, setAnnouncements] = useState(() => storage.getAnnouncements());

  // --- حالة تخصيص الهوية (SiteConfig Live Editor) ---
  const [cfgTeacherName, setCfgTeacherName] = useState(siteConfig.teacher.name);
  const [cfgTeacherTitle, setCfgTeacherTitle] = useState(siteConfig.teacher.title);
  const [cfgSubject, setCfgSubject] = useState(siteConfig.teacher.subject);
  const [cfgAvatarUrl, setCfgAvatarUrl] = useState(siteConfig.teacher.avatarUrl);
  const [cfgWhatsapp, setCfgWhatsapp] = useState(siteConfig.contact.whatsapp);
  const [cfgVodafone, setCfgVodafone] = useState(siteConfig.payments.vodafoneCash.number);
  const [cfgInstapay, setCfgInstapay] = useState(siteConfig.payments.instapay.identifier);
  const [cfgPasscode, setCfgPasscode] = useState('');
  const [cfgCodePrefix, setCfgCodePrefix] = useState(siteConfig.security.codePrefix);
  const [cfgLightPrimary, setCfgLightPrimary] = useState(siteConfig.colors.light.primary);
  const [cfgDarkPrimary, setCfgDarkPrimary] = useState(siteConfig.colors.dark.primary);
  const [cfgStudyAllKey, setCfgStudyAllKey] = useState(() => getActiveSecretKeyString());
  const [showSqlSchemaModal, setShowSqlSchemaModal] = useState(false);
  const [overviewSearch, setOverviewSearch] = useState('');

  const studioCourse = courses.find((c) => c.id === studioCourseId) || null;
  const pendingPayments = payments.filter((p) => p.status === 'pending');
  const unusedCodesCount = activationCodes.filter((c) => !c.isUsed).length;
  const filteredOverviewCourses = courses.filter((c) => {
    const q = overviewSearch.trim().toLowerCase();
    if (!q) return true;
    return c.title.toLowerCase().includes(q) || (c.gradeLabel || '').toLowerCase().includes(q);
  });
  const filteredOverviewStudents = students.filter((s) => {
    const q = overviewSearch.trim().toLowerCase();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.phone.includes(q);
  });

  // فتح استوديو الكورس وتحميل بيانات الإعدادات
  const openCourseStudio = (course: Course, initialSubTab: StudioSubTab = 'curriculum') => {
    setStudioCourseId(course.id);
    setStudioTab(initialSubTab);
    setEditTitle(course.title);
    setEditSubtitle(course.subtitle || '');
    setEditDesc(course.description || '');
    setEditGrade(course.grade);
    setEditLevel(course.level);
    setEditIsFree(course.isFree);
    setEditPrice(String(course.price || 0));
    setEditOriginalPrice(course.originalPrice ? String(course.originalPrice) : '');
    setEditThumb(course.thumbnail);
    setEditPublished(course.published);
    setActiveLessonFormModuleId(null);
    setEditingLessonId(null);
    setActiveQuizFormModuleId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- دوال إنشاء وحذف الكورسات ---
  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) {
      showToast('يرجى كتابة عنوان الكورس أولاً', 'error');
      return;
    }

    const gradeObj = siteConfig.grades.find((g) => g.id === newCourseGrade);
    const createdCourseId = `course-${Date.now()}`;
    const newCourse: Course = {
      id: createdCourseId,
      title: newCourseTitle.trim(),
      subtitle: newCourseSubtitle.trim() || 'منهج تطبيقي شامل مع مشاريع عملية وامتحانات دورية',
      grade: newCourseGrade,
      gradeLabel: gradeObj?.shortTitle || 'المرحلة الثانوية',
      level: newCourseLevel,
      price: newCourseIsFree ? 0 : Number(newCoursePrice) || 250,
      originalPrice: newCourseIsFree ? undefined : Number(newCourseOriginalPrice) || undefined,
      isFree: newCourseIsFree,
      thumbnail:
        newCourseThumb.trim() ||
        './assets/english/cover-secondary-english.jpg',
      description:
        newCourseDesc.trim() ||
        'كورس متكامل يغطي كافة وحدات المنهج بأسلوب مبسط مع نطق صوتي وتدريبات تفاعلية.',
      requirements: ['لا يشترط خبرة سابقة', 'جهاز موبايل أو كمبيوتر للتطبيق والمذاكرة'],
      whatYouWillLearn: [
        'إتقان المفردات والتعبيرات الرئيسية بالنطق الصحيح',
        'فهم القواعد اللغوية وحل أسئلة الفهم والتطبيق',
        'التدريب على القراءة والكتابة وامتحانات الوزارة',
      ],
      published: true,
      modules: [
        {
          id: `mod-${Date.now()}`,
          courseId: createdCourseId,
          title: 'الوحدة الأولى: التأسيس والبداية العملية',
          order: 1,
          description: 'مدخل تطبيقي شامل مع شرح الأساسيات خطوة بخطوة',
          lessons: [],
        },
      ],
      totalDurationHours: 1,
      enrolledCount: 0,
      rating: 5.0,
      createdAt: new Date().toISOString().split('T')[0],
    };

    storage.saveCourse(newCourse);
    refreshCourses();
    setNewCourseTitle('');
    setNewCourseSubtitle('');
    setNewCourseDesc('');
    setShowNewCourseForm(false);
    showToast('تم إنشاء الكورس بنجاح! يمكنك الآن إضافة الوحدات والدروس والامتحانات.', 'success');
    openCourseStudio(newCourse, 'curriculum');
  };

  const handleDeleteCourse = (courseId: string) => {
    storage.deleteCourse(courseId);
    refreshCourses();
    if (studioCourseId === courseId) {
      setStudioCourseId(null);
    }
    showToast('تم حذف الكورس نهائياً', 'info');
  };

  // --- حفظ إعدادات الكورس والتسعير (مجاني / مدفوع / تغيير السعر) ---
  const handleSaveCourseSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studioCourse) return;
    if (!editTitle.trim()) {
      showToast('عنوان الكورس لا يمكن أن يكون فارغاً', 'error');
      return;
    }

    const gradeObj = siteConfig.grades.find((g) => g.id === editGrade);
    const updated: Course = {
      ...studioCourse,
      title: editTitle.trim(),
      subtitle: editSubtitle.trim(),
      description: editDesc.trim(),
      grade: editGrade,
      gradeLabel: gradeObj?.shortTitle || studioCourse.gradeLabel,
      level: editLevel,
      isFree: editIsFree,
      price: editIsFree ? 0 : Math.max(0, Number(editPrice) || 0),
      originalPrice:
        !editIsFree && editOriginalPrice && Number(editOriginalPrice) > 0
          ? Number(editOriginalPrice)
          : undefined,
      thumbnail: editThumb.trim() || studioCourse.thumbnail,
      published: editPublished,
    };

    storage.saveCourse(updated);
    refreshCourses();
    showToast('تم حفظ إعدادات الكورس والتسعير بنجاح!', 'success');
  };

  // رفع صورة غلاف الكورس من الجهاز
  const handleThumbnailFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'new' | 'edit'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (target === 'new') {
          setNewCourseThumb(reader.result);
        } else {
          setEditThumb(reader.result);
        }
        showToast('تم تحميل صورة غلاف الكورس من جهازك', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  // --- إدارة الوحدات (Modules) داخل الاستوديو ---
  const handleAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studioCourse || !newModuleTitle.trim()) {
      showToast('يرجى كتابة اسم الوحدة الدراسية', 'error');
      return;
    }

    const newMod: Module = {
      id: `mod-${Date.now()}`,
      courseId: studioCourse.id,
      title: newModuleTitle.trim(),
      description: newModuleDesc.trim() || undefined,
      order: studioCourse.modules.length + 1,
      lessons: [],
    };

    const updatedCourse: Course = {
      ...studioCourse,
      modules: [...studioCourse.modules, newMod],
    };

    storage.saveCourse(updatedCourse);
    refreshCourses();
    setNewModuleTitle('');
    setNewModuleDesc('');
    showToast('تمت إضافة الوحدة الدراسية للكورس', 'success');
  };

  const handleSaveModuleRename = (moduleId: string) => {
    if (!studioCourse || !editingModuleTitle.trim()) return;
    const updatedCourse: Course = {
      ...studioCourse,
      modules: studioCourse.modules.map((m) =>
        m.id === moduleId ? { ...m, title: editingModuleTitle.trim() } : m
      ),
    };
    storage.saveCourse(updatedCourse);
    refreshCourses();
    setEditingModuleId(null);
    showToast('تم تعديل اسم الوحدة', 'success');
  };

  const handleDeleteModule = (moduleId: string) => {
    if (!studioCourse) return;
    const updatedCourse: Course = {
      ...studioCourse,
      modules: studioCourse.modules.filter((m) => m.id !== moduleId),
    };
    storage.saveCourse(updatedCourse);
    refreshCourses();
    showToast('تم حذف الوحدة الدراسية', 'info');
  };

  // --- إدارة الدروس (إضافة أو تعديل درس + رفع فيديو من الجهاز أو يوتيوب) ---
  const openAddLessonForm = (moduleId: string) => {
    setActiveQuizFormModuleId(null);
    setActiveLessonFormModuleId(moduleId);
    setEditingLessonId(null);
    setLessonTitle('');
    setLessonDuration('25');
    setLessonVideoSourceType('youtube');
    setLessonVideoUrl('');
    setUploadedVideoFileName('');
    setLessonNotes('');
    setLessonCode('');
    setLessonCodeLang('python');
    setLessonAttachmentName('');
    setLessonAttachmentUrl('');
    setLessonIsFree(false);
    setLessonQuizId('');
  };

  const openEditLessonForm = (moduleId: string, lesson: Lesson) => {
    setActiveQuizFormModuleId(null);
    setActiveLessonFormModuleId(moduleId);
    setEditingLessonId(lesson.id);
    setLessonTitle(lesson.title);
    setLessonDuration(String(lesson.durationMinutes || 20));
    setLessonVideoSourceType(lesson.videoProvider === 'youtube' ? 'youtube' : 'direct');
    setLessonVideoUrl(lesson.videoUrl || '');
    setUploadedVideoFileName('');
    setLessonNotes(lesson.notesText || '');
    setLessonCode(lesson.codeSnippet || '');
    setLessonCodeLang(lesson.codeLanguage || 'python');
    setLessonAttachmentName(lesson.attachments?.[0]?.name || '');
    setLessonAttachmentUrl(lesson.attachments?.[0]?.url || '');
    setLessonIsFree(lesson.isFreePreview);
    setLessonQuizId(lesson.quizId || '');
  };

  // رفع ملف فيديو من جهاز المدرس مباشرة
  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setLessonVideoUrl(objectUrl);
    setUploadedVideoFileName(file.name);
    setLessonVideoSourceType('upload');
    showToast(`تم تجهيز ملف الفيديو "${file.name}" للدرس بنجاح`, 'success');
  };

  // رفع ملف مرفق PDF/ZIP من جهاز المدرس
  const handleAttachmentFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setLessonAttachmentName(file.name);
    setLessonAttachmentUrl(objectUrl);
    showToast(`تم إرفاق الملف "${file.name}" بالدرس`, 'success');
  };

  const handleSaveLesson = (e: React.FormEvent, moduleId: string) => {
    e.preventDefault();
    if (!studioCourse || !lessonTitle.trim()) {
      showToast('يرجى إدخال عنوان الدرس', 'error');
      return;
    }

    const normalized =
      lessonVideoSourceType === 'upload'
        ? { url: lessonVideoUrl, provider: 'direct' as const }
        : normalizeVideoUrl(lessonVideoUrl);

    const updatedModules = studioCourse.modules.map((mod) => {
      if (mod.id !== moduleId) return mod;

      const attachments = lessonAttachmentName.trim()
        ? [
            {
              id: `att-${Date.now()}`,
              name: lessonAttachmentName.trim(),
              url: lessonAttachmentUrl.trim() || '#',
              size: 'ملف الدرس',
              type: 'pdf' as const,
            },
          ]
        : [];

      if (editingLessonId) {
        return {
          ...mod,
          lessons: mod.lessons.map((l) =>
            l.id === editingLessonId
              ? {
                  ...l,
                  title: lessonTitle.trim(),
                  durationMinutes: Number(lessonDuration) || 20,
                  videoUrl: normalized.url,
                  videoProvider: normalized.provider,
                  notesText: lessonNotes.trim() || 'ملخص وملاحظات الدرس.',
                  codeSnippet: lessonCode.trim() || undefined,
                  codeLanguage: lessonCode.trim() ? lessonCodeLang : undefined,
                  attachments,
                  isFreePreview: lessonIsFree,
                  quizId: lessonQuizId || undefined,
                }
              : l
          ),
        };
      }

      const newLesson: Lesson = {
        id: `les-${Date.now()}`,
        moduleId: mod.id,
        courseId: studioCourse.id,
        title: lessonTitle.trim(),
        order: mod.lessons.length + 1,
        durationMinutes: Number(lessonDuration) || 20,
        videoUrl: normalized.url,
        videoProvider: normalized.provider,
        notesText: lessonNotes.trim() || 'ملخص وملاحظات الدرس العملية.',
        codeSnippet: lessonCode.trim() || undefined,
        codeLanguage: lessonCode.trim() ? lessonCodeLang : undefined,
        attachments,
        isFreePreview: lessonIsFree,
        quizId: lessonQuizId || undefined,
      };

      return {
        ...mod,
        lessons: [...mod.lessons, newLesson],
      };
    });

    // حساب إجمالي ساعات الكورس تلقائياً
    const totalMinutes = updatedModules.reduce(
      (acc, m) => acc + m.lessons.reduce((sum, l) => sum + (l.durationMinutes || 0), 0),
      0
    );

    const updatedCourse: Course = {
      ...studioCourse,
      modules: updatedModules,
      totalDurationHours: Math.max(1, Math.round((totalMinutes / 60) * 10) / 10),
    };

    storage.saveCourse(updatedCourse);
    refreshCourses();
    setActiveLessonFormModuleId(null);
    setEditingLessonId(null);
    showToast(editingLessonId ? 'تم حفظ تعديلات الدرس بنجاح' : 'تمت إضافة الدرس للوحدة بنجاح!', 'success');
  };

  const handleDeleteLesson = (moduleId: string, lessonId: string) => {
    if (!studioCourse) return;
    const updatedCourse: Course = {
      ...studioCourse,
      modules: studioCourse.modules.map((m) =>
        m.id === moduleId ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) } : m
      ),
    };
    storage.saveCourse(updatedCourse);
    refreshCourses();
    showToast('تم حذف الدرس من الوحدة', 'info');
  };

  // --- إنشاء امتحان مباشرة داخل الوحدة في استوديو الكورس ---
  const openInModuleQuizForm = (moduleId: string) => {
    setActiveLessonFormModuleId(null);
    setActiveQuizFormModuleId(moduleId);
    setModuleQuizTitle('');
    setModuleQuizDuration('20');
    setModuleQuizPass('60');
    setModuleQuizQuestions([]);
    setMqText('');
    setMqCode('');
    setMqOpt0('');
    setMqOpt1('');
    setMqOpt2('');
    setMqOpt3('');
    setMqCorrect(0);
    setMqExp('');
  };

  const handleAddModuleQuizQuestion = () => {
    if (!mqText.trim() || !mqOpt0.trim() || !mqOpt1.trim()) {
      showToast('يرجى كتابة نص السؤال وخيارين على الأقل', 'error');
      return;
    }
    const newQ: Question = {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      text: mqText.trim(),
      type: mqCode.trim() ? 'code_snippet' : 'mcq',
      codeBlock: mqCode.trim() || undefined,
      options: [mqOpt0, mqOpt1, mqOpt2, mqOpt3].filter((o) => o.trim() !== ''),
      correctOptionIndex: mqCorrect,
      points: 10,
      explanation: mqExp.trim() || 'راجع شرح الوحدة للتأكد من خطوات الحل.',
    };
    setModuleQuizQuestions((prev) => [...prev, newQ]);
    setMqText('');
    setMqCode('');
    setMqOpt0('');
    setMqOpt1('');
    setMqOpt2('');
    setMqOpt3('');
    setMqExp('');
    showToast('تم إرفاق السؤال بالامتحان', 'info');
  };

  const handleSaveModuleQuiz = (moduleId: string) => {
    if (!studioCourse) return;
    if (!moduleQuizTitle.trim() || moduleQuizQuestions.length === 0) {
      showToast('يرجى كتابة عنوان الامتحان وإضافة سؤال واحد على الأقل', 'error');
      return;
    }

    const newQuizId = `quiz-${Date.now()}`;
    const newQuiz: Quiz = {
      id: newQuizId,
      courseId: studioCourse.id,
      title: moduleQuizTitle.trim(),
      grade: studioCourse.grade,
      durationMinutes: Number(moduleQuizDuration) || 20,
      passingPercentage: Number(moduleQuizPass) || 60,
      maxAttempts: 3,
      questions: moduleQuizQuestions,
      createdAt: new Date().toISOString(),
    };

    storage.saveQuiz(newQuiz);
    refreshQuizzes();

    // إضافة عنصر الامتحان داخل الوحدة حتى يظهر للطالب مباشرة في المنهج
    const updatedModules = studioCourse.modules.map((mod) => {
      if (mod.id !== moduleId) return mod;
      const quizLessonItem: Lesson = {
        id: `les-quiz-${Date.now()}`,
        moduleId: mod.id,
        courseId: studioCourse.id,
        title: `امتحان تفاعلي: ${newQuiz.title}`,
        order: mod.lessons.length + 1,
        durationMinutes: newQuiz.durationMinutes,
        videoUrl: '',
        videoProvider: 'direct',
        notesText: `اختبار إلكتروني مكون من ${newQuiz.questions.length} أسئلة لقياس استيعابك لهذه الوحدة.`,
        attachments: [],
        isFreePreview: false,
        quizId: newQuiz.id,
      };
      return {
        ...mod,
        lessons: [...mod.lessons, quizLessonItem],
      };
    });

    storage.saveCourse({
      ...studioCourse,
      modules: updatedModules,
    });
    refreshCourses();
    setActiveQuizFormModuleId(null);
    showToast('تم إنشاء الامتحان وإضافته داخل الوحدة بنجاح!', 'success');
  };

  // --- توليد أكواد التفعيل ---
  const handleGenerateCodes = (e: React.FormEvent, overrideCourse?: Course) => {
    e.preventDefault();
    const targetCourse =
      overrideCourse || courses.find((c) => c.id === codeCourseId) || courses[0];
    if (!targetCourse) {
      showToast('يرجى إنشاء كورس أولاً قبل توليد الأكواد', 'error');
      return;
    }

    const count = Math.min(100, Math.max(1, Number(codeCount) || 1));
    const created = storage.generateActivationCodes({
      courseId: targetCourse.id,
      courseTitle: targetCourse.title,
      count,
      assignedStudentName: count === 1 ? codeStudentName : undefined,
      assignedStudentPhone: count === 1 ? codeStudentPhone : undefined,
    });

    refreshActivationCodes();
    setLastGeneratedCodes(created.map((c) => c.code));
    setCodeStudentName('');
    setCodeStudentPhone('');
    showToast(`تم توليد ${created.length} كود تفعيل بنجاح!`, 'success');
  };

  const copyToClipboard = (text: string, label = 'تم نسخ الكود بنجاح') => {
    navigator.clipboard.writeText(text);
    showToast(label, 'info');
  };

  const sendCodeViaWhatsApp = (phone: string, studentName: string, code: string, courseTitle: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const intlPhone = cleanPhone.startsWith('0') ? `2${cleanPhone}` : cleanPhone;
    const message = [
      `أهلاً بك يا ${studentName || 'بطل'} في ${siteConfig.brand.name} 🚀`,
      `تم تفعيل اشتراكك في كورس: *${courseTitle}*`,
      ``,
      `🔑 *كود التفعيل الخاص بك هو:*`,
      `${code}`,
      ``,
      `انسخ الكود وادخل على المنصة واضغط على "تفعيل كود" ليفتح معك الكورس فوراً بالتوفيق!`,
    ].join('\n');

    window.open(
      `https://wa.me/${intlPhone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  // --- بنك الامتحانات العام ---
  const handleAddQuestionDraft = () => {
    if (!qText.trim() || !qOpt0.trim() || !qOpt1.trim()) {
      showToast('يرجى ملء نص السؤال وخيارين على الأقل', 'error');
      return;
    }

    const newQ: Question = {
      id: `q-${Date.now()}`,
      text: qText.trim(),
      type: qCode.trim() ? 'code_snippet' : 'mcq',
      codeBlock: qCode.trim() || undefined,
      options: [qOpt0, qOpt1, qOpt2, qOpt3].filter((o) => o.trim() !== ''),
      correctOptionIndex: qCorrect,
      points: 10,
      explanation: qExplanation.trim() || 'راجع الدرس للتأكد من القاعدة البرمجية.',
    };

    setQuestionsDraft([...questionsDraft, newQ]);
    setQText('');
    setQCode('');
    setQOpt0('');
    setQOpt1('');
    setQOpt2('');
    setQOpt3('');
    setQExplanation('');
    showToast('تم إرفاق السؤال في مسودة الامتحان', 'info');
  };

  const handleSaveQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizTitle.trim() || questionsDraft.length === 0) {
      showToast('يرجى إدخال عنوان الامتحان وإضافة سؤال واحد على الأقل', 'error');
      return;
    }

    const newQuiz: Quiz = {
      id: `quiz-${Date.now()}`,
      courseId: quizCourseId || undefined,
      title: quizTitle.trim(),
      grade: quizGrade,
      durationMinutes: Number(quizDuration) || 20,
      passingPercentage: Number(quizPass) || 60,
      maxAttempts: 3,
      questions: questionsDraft,
      createdAt: new Date().toISOString().split('T')[0],
    };

    storage.saveQuiz(newQuiz);
    refreshQuizzes();
    setQuizTitle('');
    setQuestionsDraft([]);
    showToast('تم حفظ ونشر الامتحان الإلكتروني بنجاح!', 'success');
  };

  // --- المدفوعات ---
  const handleApprovePayment = (id: string) => {
    storage.approvePayment(id);
    refreshPayments();
    refreshStudents();
    refreshCourses();
    refreshActivationCodes();
    showToast('تمت الموافقة على الطلب وتوليد كود التفعيل وتفعيل الكورس للطالب!', 'success');
  };

  const handleRejectPayment = (id: string) => {
    storage.rejectPayment(id, 'بيانات التحويل غير مطابقة، يرجى مراجعة الدعم عبر واتساب');
    refreshPayments();
    showToast('تم رفض طلب الدفع', 'info');
  };

  // --- الإعلانات ---
  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    const newAnn = {
      id: `ann-${Date.now()}`,
      title: annTitle.trim(),
      content: annContent.trim(),
      targetGrade: annGrade,
      priority: annPriority,
      createdAt: new Date().toISOString().split('T')[0],
    };

    storage.saveAnnouncement(newAnn);
    setAnnouncements(storage.getAnnouncements());
    setAnnTitle('');
    setAnnContent('');
    showToast('تم نشر الإعلان لجميع الطلاب بنجاح', 'success');
  };

  // --- إعدادات الهوية ---
  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = cfgWhatsapp.replace(/[^0-9]/g, '');
    let nextPasscodeHash = siteConfig.security.teacherPasscodeHash;
    if (cfgPasscode.trim()) {
      if (cfgPasscode.trim().length < 6) {
        showToast('كلمة المرور الجديدة يجب أن تكون 6 أحرف أو أرقام على الأقل', 'error');
        return;
      }
      nextPasscodeHash = await hashSecretWithSalt(cfgPasscode.trim());
    }
    updateSiteConfig({
      teacher: {
        ...siteConfig.teacher,
        name: cfgTeacherName,
        title: cfgTeacherTitle,
        subject: cfgSubject,
        avatarUrl: cfgAvatarUrl,
      },
      security: {
        ...siteConfig.security,
        teacherPasscodeHash: nextPasscodeHash,
        codePrefix: (cfgCodePrefix.trim() || 'HM').toUpperCase(),
      },
      contact: {
        ...siteConfig.contact,
        whatsapp: cfgWhatsapp,
        phone: cfgWhatsapp,
        whatsappDirectUrl: `https://wa.me/${cleanPhone}`,
      },
      payments: {
        ...siteConfig.payments,
        vodafoneCash: {
          ...siteConfig.payments.vodafoneCash,
          number: cfgVodafone,
          accountName: cfgTeacherName,
        },
        instapay: {
          ...siteConfig.payments.instapay,
          identifier: cfgInstapay,
        },
      },
      colors: {
        light: {
          ...siteConfig.colors.light,
          primary: cfgLightPrimary,
        },
        dark: {
          ...siteConfig.colors.dark,
          primary: cfgDarkPrimary,
        },
      },
    });
    setCfgPasscode('');
    refreshConfig();
    showToast('تم حفظ وتحديث هوية المنصة وإعدادات الأمان فوراً!', 'success');
  };

  const handleResetBranding = () => {
    const def = resetSiteConfig();
    setCfgTeacherName(def.teacher.name);
    setCfgTeacherTitle(def.teacher.title);
    setCfgSubject(def.teacher.subject);
    setCfgAvatarUrl(def.teacher.avatarUrl);
    setCfgWhatsapp(def.contact.whatsapp);
    setCfgVodafone(def.payments.vodafoneCash.number);
    setCfgInstapay(def.payments.instapay.identifier);
    setCfgPasscode('');
    setCfgCodePrefix(def.security.codePrefix);
    setCfgLightPrimary(def.colors.light.primary);
    setCfgDarkPrimary(def.colors.dark.primary);
    refreshConfig();
    showToast('تمت استعادة الإعدادات الافتراضية للمنصة', 'info');
  };

  const handleDownloadBackupJson = () => {
    const dataStr = storage.exportData();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amir-english-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تحميل نسخة احتياطية كاملة من قاعدة البيانات (JSON)', 'success');
  };

  const filteredActivationCodes = activationCodes.filter((c) => {
    const matchesSearch =
      c.code.toLowerCase().includes(codeSearchQuery.toLowerCase()) ||
      c.courseTitle.toLowerCase().includes(codeSearchQuery.toLowerCase()) ||
      (c.usedByStudentName || '').toLowerCase().includes(codeSearchQuery.toLowerCase()) ||
      (c.usedByStudentPhone || '').includes(codeSearchQuery) ||
      (c.assignedStudentName || '').toLowerCase().includes(codeSearchQuery.toLowerCase());

    const matchesStatus =
      codeStatusFilter === 'all' ||
      (codeStatusFilter === 'unused' && !c.isUsed) ||
      (codeStatusFilter === 'used' && c.isUsed);

    return matchesSearch && matchesStatus;
  });

  const navItems: Array<{ id: TeacherTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'courses',
      label: 'إدارة الكورسات والمنهج',
      icon: <BookOpen className="w-4 h-4" />,
      badge: courses.length || undefined,
    },
    {
      id: 'codes',
      label: 'أكواد التفعيل الذكية',
      icon: <KeyRound className="w-4 h-4" />,
      badge: unusedCodesCount || undefined,
    },
    {
      id: 'payments',
      label: 'طلبات الاشتراك',
      icon: <CreditCard className="w-4 h-4" />,
      badge: pendingPayments.length || undefined,
    },
    {
      id: 'students',
      label: 'الطلاب والمتابعة',
      icon: <Users className="w-4 h-4" />,
      badge: students.length || undefined,
    },
    { id: 'quizzes', label: 'بنك الامتحانات', icon: <FileQuestion className="w-4 h-4" /> },
    { id: 'announcements', label: 'المجموعات والإعلانات', icon: <Bell className="w-4 h-4" /> },
    { id: 'themes', label: 'استوديو الثيمات (100 ثيم)', icon: <Palette className="w-4 h-4" /> },
    { id: 'diagnostics', label: 'الوحدات والنسخ والتشخيص', icon: <Cloud className="w-4 h-4" /> },
    { id: 'branding', label: 'إعدادات الهوية والأمان', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[var(--th-bg)] py-5 sm:py-8 pb-24 lg:pb-10 transition-colors text-right">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-6">
        {/* الشريط العلوي الحديث (Ref 1) */}
        <header className="th-card-lg p-4 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={siteConfig.teacher.avatarUrl}
              alt={siteConfig.teacher.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover object-top border-2 shrink-0"
              style={{ borderColor: 'var(--th-primary)' }}
            />
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold text-[var(--th-primary)] block truncate">
                لوحة الإدارة والتحكم
              </span>
              <h1 className="text-lg sm:text-2xl font-black text-[var(--th-text)] truncate">
                مرحباً، {siteConfig.teacher.name}
              </h1>
              <p className="text-[11px] sm:text-xs text-[var(--th-text-muted)] truncate">
                إدارة الكورسات، الوحدات، الامتحانات، الطلبات والأكواد من مكان واحد
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* شريط البحث الكبسولي */}
            <div className="relative flex-1 sm:flex-none sm:w-56 min-w-[160px]">
              <Search className="w-4 h-4 text-[var(--th-text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={overviewSearch}
                onChange={(e) => setOverviewSearch(e.target.value)}
                placeholder="بحث في الكورسات والطلاب..."
                className="w-full min-h-[40px] pr-9 pl-3.5 rounded-full bg-[var(--th-surface-variant)] border border-[var(--th-outline)] text-xs text-[var(--th-text)] placeholder:text-[var(--th-text-muted)] focus:outline-none focus:border-[var(--th-primary)]"
              />
            </div>

            {/* زر إشعارات الطلبات */}
            <button
              type="button"
              onClick={() => setActiveTab('payments')}
              className="relative w-10 h-10 rounded-full bg-[var(--th-surface-variant)] border border-[var(--th-outline)] hover:border-[var(--th-primary)] flex items-center justify-center text-[var(--th-text)] transition-colors shrink-0"
              title="طلبات الاشتراك المعلقة"
            >
              <Bell className="w-4 h-4" />
              {pendingPayments.length > 0 && (
                <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black font-mono flex items-center justify-center">
                  {pendingPayments.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setStudioCourseId(null);
                setActiveTab('courses');
                setShowNewCourseForm(true);
              }}
              className="th-btn-primary text-xs px-4 min-h-[40px] py-2"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>كورس جديد</span>
            </button>

            <button
              type="button"
              onClick={logoutTeacher}
              className="min-h-[40px] px-3.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/25 hover:bg-rose-500 hover:text-white flex items-center gap-1.5 transition-colors"
              title="قفل لوحة المدرس والخروج لواجهة الطلاب"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">قفل اللوحة</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* القائمة الجانبية الثابتة على الديسكتوب (250px تقريباً - Ref 1) */}
          <aside className="lg:col-span-3 th-card p-2.5 sm:p-3 lg:sticky lg:top-20 min-w-0">
            <div className="hidden lg:flex items-center gap-2.5 px-3 pb-3 mb-2 border-b border-[var(--th-outline)]">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0"
                style={{
                  background: 'var(--th-gradient-brand)',
                  color: 'var(--th-on-primary)',
                }}
              >
                {siteConfig.teacher.shortName.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-[var(--th-text)] truncate">
                  {siteConfig.teacher.shortName}
                </div>
                <div className="text-[10px] text-[var(--th-text-muted)] truncate">
                  {siteConfig.teacher.subject}
                </div>
              </div>
            </div>

            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 scrollbar-none">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id !== 'courses') {
                        setStudioCourseId(null);
                      }
                    }}
                    className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 lg:shrink ${
                      isActive
                        ? 'shadow-sm'
                        : 'text-[var(--th-text-muted)] hover:text-[var(--th-text)] hover:bg-[var(--th-surface-variant)]'
                    }`}
                    style={{
                      borderRadius: 'var(--th-radius-sm)',
                      ...(isActive
                        ? {
                            background: 'var(--th-gradient-brand)',
                            color: 'var(--th-on-primary)',
                          }
                        : {}),
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && (
                      <span
                        className="px-2 py-0.5 text-[10px] font-black rounded-full font-mono"
                        style={
                          isActive
                            ? { backgroundColor: 'var(--th-on-primary)', color: 'var(--th-primary)' }
                            : { backgroundColor: 'var(--th-primary-container)', color: 'var(--th-primary)' }
                        }
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* مساحة العمل الرئيسية */}
          <div className="lg:col-span-9 space-y-6 min-w-0">
            {/* =====================================================================
                1. نظرة عامة (Overview - Ref 1) - بيانات حقيقية 100%
               ===================================================================== */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* صف بطاقات الإحصائيات الـ 4 */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('students')}
                    className="th-card p-4 sm:p-5 text-right space-y-3 hover:-translate-y-0.5 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] sm:text-xs font-bold text-[var(--th-text-muted)] truncate">
                        الطلاب المسجلون
                      </span>
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--th-primary-container)',
                          color: 'var(--th-primary)',
                        }}
                      >
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--th-text)]">
                      {students.length}
                    </div>
                    <span
                      className="text-[11px] font-bold block truncate"
                      style={{ color: 'var(--th-success)' }}
                    >
                      {students.length === 0 ? 'لا يوجد طلاب حتى الآن' : 'طالب مفعل بالمنصة'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    className="th-card p-4 sm:p-5 text-right space-y-3 hover:-translate-y-0.5 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] sm:text-xs font-bold text-[var(--th-text-muted)] truncate">
                        إجمالي الكورسات
                      </span>
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--th-primary-container)',
                          color: 'var(--th-secondary)',
                        }}
                      >
                        <BookOpen className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--th-text)]">
                      {courses.length}
                    </div>
                    <span className="text-[11px] font-bold text-[var(--th-primary)] block truncate">
                      {courses.filter((c) => c.published).length} منشور للطلاب
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('payments')}
                    className="th-card p-4 sm:p-5 text-right space-y-3 hover:-translate-y-0.5 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] sm:text-xs font-bold text-[var(--th-text-muted)] truncate">
                        طلبات قيد المراجعة
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                        <CreditCard className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-amber-500">
                      {pendingPayments.length}
                    </div>
                    <span className="text-[11px] font-bold text-[var(--th-text-muted)] block truncate">
                      {pendingPayments.length === 0 ? 'لا يوجد طلبات معلقة' : 'تحتاج مراجعة وتفعيل'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('codes')}
                    className="th-card p-4 sm:p-5 text-right space-y-3 hover:-translate-y-0.5 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] sm:text-xs font-bold text-[var(--th-text-muted)] truncate">
                        الأكواد المتاحة
                      </span>
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--th-primary-container)',
                          color: 'var(--th-primary)',
                        }}
                      >
                        <KeyRound className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--th-text)]">
                      {unusedCodesCount}
                    </div>
                    <span className="text-[11px] font-bold text-[var(--th-text-muted)] block truncate">
                      من إجمالي {activationCodes.length} كود
                    </span>
                  </button>
                </div>

                {/* صف الرسم البياني للنشاط + أحدث الطلاب (Ref 1) */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                  <div className="xl:col-span-7 min-w-0">
                    <ActivityAreaChart students={students} payments={payments} />
                  </div>

                  {/* بطاقة أحدث الطلاب */}
                  <div className="xl:col-span-5 th-card p-5 sm:p-6 flex flex-col justify-between gap-4 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm sm:text-base font-black text-[var(--th-text)]">
                        أحدث الطلاب ({filteredOverviewStudents.length})
                      </h2>
                      {students.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('students')}
                          className="text-xs font-extrabold text-[var(--th-primary)] hover:underline shrink-0"
                        >
                          عرض الكل
                        </button>
                      )}
                    </div>

                    {filteredOverviewStudents.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center py-8 th-surface-variant px-4">
                        <Users className="w-8 h-8 text-[var(--th-text-muted)] mb-2 opacity-60" />
                        <p className="text-xs font-black text-[var(--th-text)]">
                          {overviewSearch.trim() ? 'لا توجد نتائج مطابقة' : 'لا يوجد طلاب حتى الآن'}
                        </p>
                        <p className="text-[11px] text-[var(--th-text-muted)] mt-1">
                          بمجرد تفعيل أي طالب لكود الاشتراك سيظهر اسمه هنا فوراً.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {filteredOverviewStudents.slice(0, 5).map((st) => (
                          <div
                            key={st.id}
                            className="p-3 th-surface-variant flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black shrink-0"
                                style={{
                                  background: 'var(--th-gradient-brand)',
                                  color: 'var(--th-on-primary)',
                                }}
                              >
                                {st.name.trim().charAt(0) || 'ط'}
                              </div>
                              <div className="min-w-0">
                                <span className="text-xs font-black text-[var(--th-text)] block truncate">
                                  {st.name}
                                </span>
                                <span className="text-[10px] text-[var(--th-text-muted)] font-mono block truncate" dir="ltr">
                                  {st.phone}
                                </span>
                              </div>
                            </div>

                            <span
                              className="inline-flex items-center gap-1.5 text-[10px] font-black shrink-0 px-2.5 py-1 rounded-full"
                              style={{
                                backgroundColor: 'var(--th-primary-container)',
                                color: 'var(--th-text)',
                              }}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: 'var(--th-success)' }}
                              />
                              <span>{st.enrolledCourseIds.length} كورس</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* قائمة الكورسات السريعة */}
                <div className="th-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm sm:text-base font-black text-[var(--th-text)]">
                        الكورسات الحالية في المنصة ({filteredOverviewCourses.length})
                      </h2>
                      <p className="text-[11px] text-[var(--th-text-muted)]">
                        اضغط على أي كورس لفتح استوديو إدارة الوحدات والدروس والامتحانات والتسعير
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('courses');
                        setShowNewCourseForm(true);
                      }}
                      className="th-btn-secondary text-xs px-4 min-h-[38px]"
                    >
                      <Plus className="w-4 h-4" />
                      <span>كورس جديد</span>
                    </button>
                  </div>

                  {filteredOverviewCourses.length === 0 ? (
                    <div className="text-center py-10 th-surface-variant p-6 space-y-2.5">
                      <BookOpen className="w-9 h-9 text-[var(--th-text-muted)] mx-auto opacity-60" />
                      <h3 className="text-sm font-black text-[var(--th-text)]">
                        {overviewSearch.trim() ? 'لا توجد كورسات مطابقة لبحثك' : 'لا يوجد كورسات حتى الآن'}
                      </h3>
                      {!overviewSearch.trim() && (
                        <>
                          <p className="text-xs text-[var(--th-text-muted)]">
                            ابدأ بإنشاء أول كورس دراسي، ثم أضف الوحدات والفيديوهات والامتحانات.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('courses');
                              setShowNewCourseForm(true);
                            }}
                            className="th-btn-primary text-xs px-5 mt-1"
                          >
                            <Plus className="w-4 h-4" />
                            <span>إنشاء أول كورس الآن</span>
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {filteredOverviewCourses.map((course) => {
                        const lessonsCount = course.modules.reduce(
                          (acc, m) => acc + m.lessons.length,
                          0
                        );
                        return (
                          <button
                            key={course.id}
                            type="button"
                            onClick={() => {
                              setActiveTab('courses');
                              openCourseStudio(course, 'curriculum');
                            }}
                            className="text-right group p-3.5 th-surface-variant hover:border-[var(--th-primary)] transition-all flex items-center justify-between gap-3 min-w-0"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={course.thumbnail}
                                alt={course.title}
                                referrerPolicy="no-referrer"
                                className="w-14 h-11 rounded-xl object-cover shrink-0 border border-[var(--th-outline)]"
                              />
                              <div className="min-w-0">
                                <h3 className="text-xs sm:text-sm font-black text-[var(--th-text)] group-hover:text-[var(--th-primary)] truncate">
                                  {course.title}
                                </h3>
                                <p className="text-[11px] text-[var(--th-text-muted)] mt-0.5 truncate">
                                  {course.gradeLabel} · {course.modules.length} وحدات · {lessonsCount} درس ·{' '}
                                  {course.isFree
                                    ? 'مجاني'
                                    : `${course.price} ${siteConfig.payments.currencySymbol}`}
                                </p>
                              </div>
                            </div>
                            <span
                              className="px-2.5 py-1 rounded-full text-[10px] font-black shrink-0"
                              style={{
                                backgroundColor: 'var(--th-primary-container)',
                                color: 'var(--th-primary)',
                              }}
                            >
                              إدارة
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =====================================================================
                2. إدارة الكورسات واستوديو بناء الكورس الكامل (Course Studio)
               ===================================================================== */}
            {activeTab === 'courses' && (
              <StudyAllCourseStudio
                onCoursesSynced={refreshCourses}
                showToast={showToast}
              />
            )}

            {/* =====================================================================
                3. محرك أكواد التفعيل الذكية (Smart Activation Codes Generator)
               ===================================================================== */}
            {activeTab === 'codes' && (
              <div className="space-y-6">
                <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] space-y-6">
                  <div>
                    <h2 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2">
                      <KeyRound className="w-5 h-5 text-[var(--color-primary)]" />
                      <span>أداة توليد أكواد التفعيل الذكية للطلاب</span>
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      ولّد كوداً لطالب محدد (مرتبط برقم هاتفه لمنع مشاركة الكود مع طالب آخر) أو ولّد دفعة أكواد جاهزة.
                    </p>
                  </div>

                  {courses.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-[var(--bg-canvas)] border border-dashed border-[var(--border-subtle)] text-center">
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        لا يوجد كورسات حتى الآن لتوليد أكواد لها
                      </p>
                      <button
                        onClick={() => {
                          setActiveTab('courses');
                          setShowNewCourseForm(true);
                        }}
                        className="mt-3 px-5 py-2.5 rounded-xl text-xs font-extrabold text-white"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                      >
                        إنشاء كورس أولاً
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => handleGenerateCodes(e)}
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2"
                    >
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                          اختر الكورس المراد تفعيله *
                        </label>
                        <select
                          value={codeCourseId || courses[0]?.id || ''}
                          onChange={(e) => setCodeCourseId(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-bold"
                        >
                          {courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title} (
                              {c.isFree
                                ? 'مجاني'
                                : `${c.price} ${siteConfig.payments.currencySymbol}`}
                              )
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                          عدد الأكواد المطلوبة
                        </label>
                        <select
                          value={codeCount}
                          onChange={(e) => setCodeCount(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono font-bold"
                        >
                          <option value="1">كود واحد لطالب (1)</option>
                          <option value="5">5 أكواد</option>
                          <option value="10">10 أكواد</option>
                          <option value="25">25 كود</option>
                          <option value="50">50 كود</option>
                        </select>
                      </div>

                      <div className="flex items-end">
                        <button
                          type="submit"
                          className="w-full py-3 px-4 rounded-xl text-white font-extrabold text-xs shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95"
                          style={{
                            background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                          }}
                        >
                          <Plus className="w-4 h-4" />
                          <span>توليد الأكواد الآن</span>
                        </button>
                      </div>

                      {codeCount === '1' && (
                        <>
                          <div>
                            <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                              اسم الطالب (اختياري للتوثيق)
                            </label>
                            <input
                              type="text"
                              value={codeStudentName}
                              onChange={(e) => setCodeStudentName(e.target.value)}
                              placeholder="مثال: عمر خالد"
                              className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                              ربط الكود برقم هاتف الطالب (اختياري للحماية)
                            </label>
                            <input
                              type="tel"
                              value={codeStudentPhone}
                              onChange={(e) => setCodeStudentPhone(e.target.value)}
                              placeholder="01012345678"
                              className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono"
                              dir="ltr"
                            />
                          </div>
                        </>
                      )}
                    </form>
                  )}

                  {/* الأكواد المولدة للتو */}
                  {lastGeneratedCodes.length > 0 && (
                    <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-emerald-500 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>أحدث الأكواد التي قمت بتوليدها الآن ({lastGeneratedCodes.length}):</span>
                        </span>
                        <button
                          onClick={() =>
                            copyToClipboard(lastGeneratedCodes.join('\n'), 'تم نسخ جميع الأكواد!')
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ الكل</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {lastGeneratedCodes.map((code) => (
                          <button
                            key={code}
                            onClick={() => copyToClipboard(code)}
                            className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-emerald-500/40 font-mono text-xs font-black text-[var(--text-primary)] hover:border-emerald-500 flex items-center gap-2"
                          >
                            <span>{code}</span>
                            <Copy className="w-3 h-3 text-emerald-500" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* جدول وسجل كافة الأكواد */}
                <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                      سجل أكواد التفعيل ({filteredActivationCodes.length})
                    </h3>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={codeSearchQuery}
                          onChange={(e) => setCodeSearchQuery(e.target.value)}
                          placeholder="ابحث بالكود أو اسم الطالب..."
                          className="pr-8 pl-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                        />
                      </div>

                      <select
                        value={codeStatusFilter}
                        onChange={(e) =>
                          setCodeStatusFilter(e.target.value as 'all' | 'unused' | 'used')
                        }
                        className="px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                      >
                        <option value="all">جميع الأكواد</option>
                        <option value="unused">غير مستخدم (متاح)</option>
                        <option value="used">تم تفعيله</option>
                      </select>
                    </div>
                  </div>

                  {filteredActivationCodes.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] py-8 text-center">
                      لا توجد أكواد تفعيل حتى الآن.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                      {filteredActivationCodes.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                onClick={() => copyToClipboard(item.code)}
                                className="cursor-pointer font-mono text-sm font-black px-3 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--color-primary)] flex items-center gap-1.5"
                              >
                                <span>{item.code}</span>
                                <Copy className="w-3 h-3" />
                              </span>
                              <span
                                className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-md ${
                                  item.isUsed
                                    ? 'bg-emerald-500/15 text-emerald-500'
                                    : 'bg-amber-500/15 text-amber-500'
                                }`}
                              >
                                {item.isUsed ? 'مُفعّل ومستخدم' : 'جاهز للتفعيل'}
                              </span>
                              <span className="text-xs font-bold text-[var(--text-primary)]">
                                {item.courseTitle}
                              </span>
                            </div>

                            <div className="text-[11px] text-[var(--text-muted)] flex flex-wrap items-center gap-3">
                              {item.isUsed ? (
                                <span>
                                  فعّله الطالب:{' '}
                                  <strong className="text-[var(--text-primary)]">
                                    {item.usedByStudentName}
                                  </strong>{' '}
                                  ({item.usedByStudentPhone})
                                </span>
                              ) : item.assignedStudentName || item.assignedStudentPhone ? (
                                <span>
                                  مخصص للطالب: {item.assignedStudentName || '—'} (
                                  {item.assignedStudentPhone || 'أي رقم'})
                                </span>
                              ) : (
                                <span>صالح للتفعيل لأي طالب مرة واحدة</span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {(item.assignedStudentPhone || item.usedByStudentPhone) && (
                              <button
                                onClick={() =>
                                  sendCodeViaWhatsApp(
                                    item.assignedStudentPhone || item.usedByStudentPhone || '',
                                    item.assignedStudentName || item.usedByStudentName || '',
                                    item.code,
                                    item.courseTitle
                                  )
                                }
                                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>إرسال واتساب</span>
                              </button>
                            )}

                            <button
                              onClick={() => copyToClipboard(item.code)}
                              className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--color-primary)]"
                            >
                              نسخ
                            </button>

                            <button
                              onClick={() => {
                                storage.deleteActivationCode(item.id);
                                refreshActivationCodes();
                                showToast('تم حذف الكود', 'info');
                              }}
                              className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10"
                              title="حذف الكود"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =====================================================================
                4. مراجعة طلبات الدفع وتوليد كود بضغطة واحدة
               ===================================================================== */}
            {activeTab === 'payments' && (
              <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] space-y-6">
                <div>
                  <h2 className="text-xl font-black text-[var(--text-primary)]">
                    طلبات الاشتراك والتحويلات المالية ({payments.length})
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    عند قبول الطلب يتم توليد كود تفعيل خاص بالطالب وتفعيل الكورس في حسابه، ويمكنك إرسال الكود له عبر واتساب بضغطة زر.
                  </p>
                </div>

                {payments.length === 0 ? (
                  <div className="text-center py-12 bg-[var(--bg-canvas)] rounded-2xl border border-dashed border-[var(--border-subtle)]">
                    <CreditCard className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-2 opacity-60" />
                    <p className="text-sm font-extrabold text-[var(--text-primary)]">
                      لا يوجد طلبات اشتراك حتى الآن
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      عندما يرسل أي طالب طلب اشتراك في كورس مدفوع سيظهر لك هنا للموافقة عليه.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {payments.map((pay) => (
                      <div
                        key={pay.id}
                        className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                              {pay.orderNumber || pay.id}
                            </span>
                            <span
                              className={`text-xs font-extrabold ${
                                pay.status === 'approved'
                                  ? 'text-emerald-500'
                                  : pay.status === 'rejected'
                                  ? 'text-rose-500'
                                  : 'text-amber-500'
                              }`}
                            >
                              {pay.status === 'approved'
                                ? 'تم التفعيل وتوليد الكود'
                                : pay.status === 'rejected'
                                ? 'مرفوض'
                                : 'قيد المراجعة'}
                            </span>
                            <span className="text-xs text-[var(--text-muted)]">·</span>
                            <span className="text-xs font-bold text-[var(--text-primary)]">
                              {pay.studentName} ({pay.studentPhone})
                            </span>
                          </div>

                          <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                            {pay.courseTitle} —{' '}
                            <span className="font-mono">
                              {pay.amount} {siteConfig.payments.currencySymbol}
                            </span>
                          </h3>

                          <div className="text-xs text-[var(--text-muted)] font-mono">
                            الوسيلة: {pay.paymentMethod} | المحول منه: {pay.senderIdentifier}
                          </div>

                          {pay.generatedCode && (
                            <div className="pt-1 flex items-center gap-2">
                              <span className="text-xs font-bold text-emerald-500">
                                الكود المولد للطلب:
                              </span>
                              <span className="font-mono text-xs font-black px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-500">
                                {pay.generatedCode}
                              </span>
                            </div>
                          )}

                          {pay.statusHistory && pay.statusHistory.length > 0 && (
                            <div className="pt-2 mt-2 border-t border-[var(--border-subtle)] space-y-1">
                              <span className="text-[10px] font-bold text-[var(--text-muted)] block">
                                سجل حالات الطلب:
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {pay.statusHistory.map((ev, i) => (
                                  <span
                                    key={i}
                                    className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
                                  >
                                    {ev.status === 'pending'
                                      ? 'قيد المراجعة'
                                      : ev.status === 'approved'
                                      ? 'تم الاعتماد'
                                      : 'مرفوض'}{' '}
                                    · {new Date(ev.at).toLocaleDateString('ar-EG')}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {pay.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprovePayment(pay.id)}
                                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>تأكيد وتوليد كود</span>
                              </button>
                              <button
                                onClick={() => handleRejectPayment(pay.id)}
                                className="px-4 py-2.5 rounded-xl bg-rose-600/10 hover:bg-rose-600/20 text-rose-500 text-xs font-bold flex items-center gap-1.5"
                              >
                                <XCircle className="w-4 h-4" />
                                <span>رفض</span>
                              </button>
                            </>
                          )}

                          {pay.generatedCode && (
                            <button
                              onClick={() =>
                                sendCodeViaWhatsApp(
                                  pay.studentPhone,
                                  pay.studentName,
                                  pay.generatedCode!,
                                  pay.courseTitle
                                )
                              }
                              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>إرسال الكود واتساب</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* =====================================================================
                5. الطلاب والمتابعة
               ===================================================================== */}
            {activeTab === 'students' && (
              <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] space-y-6">
                <div>
                  <h2 className="text-xl font-black text-[var(--text-primary)]">
                    سجل الطلاب المشتركين وتقدمهم ({students.length})
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    كل طالب يقوم بتفعيل كود يظهر هنا تلقائياً مع كوده التعريفي ونتائجه في الامتحانات.
                  </p>
                </div>

                {students.length === 0 ? (
                  <div className="text-center py-12 bg-[var(--bg-canvas)] rounded-2xl border border-dashed border-[var(--border-subtle)]">
                    <Users className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-2 opacity-60" />
                    <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                      لا يوجد طلاب حتى الآن
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      بمجرد تفعيل أي طالب لكود الاشتراك الخاص به سيظهر سجل متابعته هنا.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {students.map((st) => (
                      <div
                        key={st.id}
                        className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                                {st.studentCode || 'STU'}
                              </span>
                              <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                                {st.name}
                              </h3>
                            </div>
                            <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">
                              هاتف الطالب: {st.phone} · ولي الأمر: {st.parentPhone}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-bold text-[var(--color-primary)]">
                            <span>
                              {st.enrolledCourseIds.length} كورسات · {st.completedLessonIds.length} درس مكتمل
                            </span>
                            <button
                              onClick={() => {
                                storage.deleteStudent(st.id);
                                refreshStudents();
                                showToast('تم حذف سجل الطالب', 'info');
                              }}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                              title="حذف الطالب"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {st.quizSubmissions.length > 0 && (
                          <div className="pt-3 border-t border-[var(--border-subtle)]">
                            <span className="text-xs font-bold text-[var(--text-muted)] block mb-2">
                              سجل درجات الاختبارات:
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {st.quizSubmissions.map((sub) => (
                                <span
                                  key={sub.id}
                                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                                >
                                  {sub.quizTitle}:{' '}
                                  <strong
                                    className={
                                      sub.passed ? 'text-emerald-500 font-mono' : 'text-rose-500 font-mono'
                                    }
                                  >
                                    %{sub.percentage}
                                  </strong>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* =====================================================================
                6. بنك الامتحانات العام (Quizzes)
               ===================================================================== */}
            {activeTab === 'quizzes' && (
              <StudyAllExamStudio
                onExamsSynced={refreshQuizzes}
                showToast={showToast}
              />
            )}

            {/* =====================================================================
                7. الإعلانات والتنبيهات
               ===================================================================== */}
            {activeTab === 'announcements' && <GroupsAndAnnouncementsPanel />}

            {activeTab === 'themes' && <ThemeStudio persistAsDefault={true} />}

            {activeTab === 'diagnostics' && <FeatureFlagsAndDiagnosticsPanel />}

            {/* =====================================================================
                8. إعدادات الهوية والأمان و Cloudflare Pages / D1
               ===================================================================== */}
            {activeTab === 'branding' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleSaveBranding}
                  className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                    <div>
                      <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                        إعدادات الهوية والأمان (SiteConfig)
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] mt-1">
                        عدّل اسم المدرس، كلمة مرور الإدارة، الصورة، أرقام الدفع، والألوان من مكان واحد.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetBranding}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>استعادة الافتراضي</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                        اسم المدرس
                      </label>
                      <input
                        type="text"
                        value={cfgTeacherName}
                        onChange={(e) => setCfgTeacherName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                        اللقب / التخصص
                      </label>
                      <input
                        type="text"
                        value={cfgTeacherTitle}
                        onChange={(e) => setCfgTeacherTitle(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                        تغيير كلمة المرور السرية لبوابة الإدارة (اختياري)
                      </label>
                      <input
                        type="password"
                        value={cfgPasscode}
                        onChange={(e) => setCfgPasscode(e.target.value)}
                        placeholder="اتركه فارغاً للإبقاء على الكلمة الحالية (6 أحرف+)"
                        className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono font-bold"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                        بادئة أكواد التفعيل (Prefix)
                      </label>
                      <input
                        type="text"
                        value={cfgCodePrefix}
                        onChange={(e) => setCfgCodePrefix(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono font-bold"
                        dir="ltr"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                        رابط الصورة الشخصية للبشمهندس
                      </label>
                      <input
                        type="text"
                        value={cfgAvatarUrl}
                        onChange={(e) => setCfgAvatarUrl(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                        رقم الواتساب الرسمي
                      </label>
                      <input
                        type="text"
                        value={cfgWhatsapp}
                        onChange={(e) => setCfgWhatsapp(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                        رقم فودافون كاش / إنستاباي
                      </label>
                      <input
                        type="text"
                        value={cfgVodafone}
                        onChange={(e) => {
                          setCfgVodafone(e.target.value);
                          setCfgInstapay(e.target.value);
                        }}
                        className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-xs font-extrabold shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                    }}
                  >
                    <Save className="w-4 h-4" />
                    <span>حفظ وتطبيق الإعدادات</span>
                  </button>
                </form>

                {/* بطاقة مفتاح التشفير الخاص بتوافق Study All (.imt / .crs) */}
                <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-5 h-5 text-[var(--color-primary)]" />
                    <div>
                      <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                        مفتاح التشفير المتوافق مع Study All Android (AES-256-CBC)
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        ضع هنا نفس قيمة <code className="font-mono">SECRET_KEY_STRING</code> الموجودة في ملف{' '}
                        <code className="font-mono">ExamCrypto.ts</code> بتطبيق Android لضمان توافق ملفات{' '}
                        <code className="font-mono">.imt</code> و <code className="font-mono">.crs</code> 100%.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={cfgStudyAllKey}
                      onChange={(e) => setCfgStudyAllKey(e.target.value)}
                      dir="ltr"
                      placeholder="SECRET_KEY_STRING..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSecretKeyString(cfgStudyAllKey);
                        showToast('تم حفظ مفتاح تشفير Study All بنجاح!', 'success');
                      }}
                      className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shrink-0"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    >
                      <Save className="w-4 h-4" />
                      <span>حفظ المفتاح</span>
                    </button>
                  </div>
                </div>

                {/* بطاقة جاهزية الاستضافة المجانية على Cloudflare */}
                <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Cloud className="w-6 h-6 text-amber-500" />
                      <div>
                        <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                          إدارة قاعدة البيانات واستضافة Cloudflare Pages & D1 المجانية
                        </h3>
                        <p className="text-xs text-[var(--text-muted)]">
                          المنصة مهيأة بالكامل للرفع المجاني على Cloudflare مع إمكانية تصدير البيانات وملف SQL.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleDownloadBackupJson}
                      className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-2"
                    >
                      <Download className="w-4 h-4 text-[var(--color-primary)]" />
                      <span>تصدير نسخة احتياطية كاملة (JSON)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowSqlSchemaModal(!showSqlSchemaModal)}
                      className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-2"
                    >
                      <Cloud className="w-4 h-4 text-amber-500" />
                      <span>عرض كود جداول Cloudflare D1 SQL</span>
                    </button>
                  </div>

                  {showSqlSchemaModal && (
                    <div className="mt-4 p-4 rounded-2xl bg-slate-950 border border-slate-800 text-left font-mono text-xs text-blue-300 overflow-x-auto" dir="ltr">
                      <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800">
                        <span className="text-slate-400">schema.sql (Cloudflare D1 Database)</span>
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(
                              storage.getCloudflareD1SchemaSql(),
                              'تم نسخ كود SQL لقاعدة بيانات Cloudflare D1'
                            )
                          }
                          className="px-2.5 py-1 rounded bg-blue-600 text-white text-[11px]"
                        >
                          نسخ SQL
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap">{storage.getCloudflareD1SchemaSql()}</pre>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* شريط تنقل سفلي للموبايل داخل لوحة المدرس */}
      <nav
        aria-label="تنقل لوحة المدرس"
        className="lg:hidden mobile-tablet-nav fixed bottom-0 inset-x-0 z-40 th-bottom-nav"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {[
            { id: 'overview' as TeacherTab, label: 'الرئيسية', icon: LayoutDashboard },
            { id: 'courses' as TeacherTab, label: 'الكورسات', icon: BookOpen },
            { id: 'payments' as TeacherTab, label: 'الطلبات', icon: CreditCard },
            { id: 'themes' as TeacherTab, label: 'الثيمات', icon: Palette },
            { id: 'diagnostics' as TeacherTab, label: 'المزيد', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="relative flex flex-col items-center justify-center gap-1 min-h-[48px] text-[10px] font-bold"
                style={{ color: active ? 'var(--th-primary)' : 'var(--th-text-muted)' }}
              >
                {active && (
                  <span
                    className="absolute top-0 w-7 h-0.5 rounded-full"
                    style={{ background: 'var(--th-gradient-brand)' }}
                  />
                )}
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
