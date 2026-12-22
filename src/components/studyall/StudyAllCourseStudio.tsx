/**
 * @file StudyAllCourseStudio.tsx
 * واجهة إدارة وبناء الكورسات المتوافقة 100% مع Study All Android (.crs):
 * - شاشة قائمة الكورسات (منشور / مسودة، عدد الوحدات والدروس، تصدير/استيراد .crs، معاينة كطالب، نشر/إلغاء نشر، حذف)
 * - محرر الكورس (Course Outline Tree بالسحب والإفلات وأزرار أعلى/أسفل + Page Canvas لبلوكات ContentBlock)
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  ContentBlock,
  CourseLessonEntity,
  CourseLessonPageEntity,
  CourseSectionEntity,
  CourseWithSectionsAndLessons,
  ImtQuestion,
  LessonType,
  StudyAllExamEntity,
  makeUuid,
  parseContentBlocks,
  serializeContentBlocks,
} from '../../types/studyall';
import { siteConfig } from '../../config/site';
import { getEffectiveCoursePrice, studyAllStorage } from '../../services/studyAllStorage';
import { exportAndDownloadCourseCrs } from '../../lib/studyall/CourseExporter';
import { importCourseFromCrs } from '../../lib/studyall/CourseImporter';
import { courseAssetStore } from '../../lib/studyall/assetStore';
import { useResolvedMediaUrl } from './useResolvedMediaUrl';
import { ContentBlockEditor } from './ContentBlockEditor';
import { StudyAllCoursePlayer } from './StudyAllCoursePlayer';
import { AiCourseImportModal } from './AiCourseImportModal';
import { CourseCommerceSettings } from './CourseCommerceSettings';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Download,
  Edit3,
  Eye,
  FilePlus,
  FolderOpen,
  FolderPlus,
  Globe,
  GripVertical,
  Layers,
  Plus,
  Save,
  Search,
  Settings,
  Sparkles,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';

const CourseCoverThumb: React.FC<{ url?: string; alt: string; className?: string }> = ({
  url,
  alt,
  className = '',
}) => {
  const resolved = useResolvedMediaUrl(url);
  if (!resolved) {
    return (
      <div
        className={`flex items-center justify-center bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-muted)] ${className}`}
      >
        <BookOpen className="w-5 h-5 opacity-50" />
      </div>
    );
  }
  return <img src={resolved} alt={alt} referrerPolicy="no-referrer" className={className} />;
};

interface StudyAllCourseStudioProps {
  onCoursesSynced: () => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const StudyAllCourseStudio: React.FC<StudyAllCourseStudioProps> = ({
  onCoursesSynced,
  showToast,
}) => {
  const [bundles, setBundles] = useState<CourseWithSectionsAndLessons[]>(() =>
    studyAllStorage.getCourseBundles()
  );
  const [questions, setQuestions] = useState<ImtQuestion[]>(() =>
    studyAllStorage.getQuestions()
  );
  const [exams, setExams] = useState<StudyAllExamEntity[]>(() =>
    studyAllStorage.getExams()
  );

  // فلاتر البحث والتبويبات والمجلدات لقائمة الكورسات
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [showOutlineMobile, setShowOutlineMobile] = useState(true);

  // حالة فتح الكورس في المحرر أو المعاينة
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [studioMode, setStudioMode] = useState<'builder' | 'settings'>('builder');
  const [previewBundle, setPreviewBundle] = useState<CourseWithSectionsAndLessons | null>(null);

  // العنصر المختار في الشجرة الجانبية
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [expandedLessons, setExpandedLessons] = useState<Record<string, boolean>>({});

  // سحب وإفلات (Drag & Drop)
  const [dragState, setDragState] = useState<{
    kind: 'section' | 'lesson' | 'page';
    id: string;
    parentId?: string;
  } | null>(null);

  // نموذج إنشاء كورس جديد (المادة والمرحلة اختيارية وحرة)
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newGradeLabel, setNewGradeLabel] = useState('');
  const [newIsFree, setNewIsFree] = useState(false);
  const [newPrice, setNewPrice] = useState('250');
  const [newDesc, setNewDesc] = useState('');

  const gradeSuggestions = useMemo(() => {
    const fromConfig = siteConfig.grades.filter((g) => g.id !== 'all').map((g) => g.shortTitle);
    const extras = [
      'أولى إعدادي',
      'ثانية إعدادي',
      'ثالثة إعدادي',
      'أولى ثانوي',
      'ثانية ثانوي',
      'ثالثة ثانوي',
      'المرحلة الجامعية',
      'تأسيس ومبتدئين',
      'تدريب مهني / عام',
    ];
    return Array.from(new Set([...fromConfig, ...extras]));
  }, []);

  const subjectSuggestions = useMemo(
    () =>
      Array.from(
        new Set(
          [
            siteConfig.teacher.subject,
            'اللغة الإنجليزية',
            'القواعد (Grammar)',
            'المفردات (Vocabulary)',
            'الصوتيات (Phonics)',
            'القراءة والكتابة',
            'القصص والروايات',
            'الرياضيات',
            'الفيزياء',
            'الكيمياء',
            'الأحياء',
            'اللغة العربية',
            'اللغة الإنجليزية',
            'تطوير الذات',
          ].filter(Boolean)
        )
      ),
    []
  );

  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const activeBundle = useMemo(
    () => bundles.find((b) => b.course.id === activeCourseId) || null,
    [bundles, activeCourseId]
  );

  const reloadAll = () => {
    setBundles(studyAllStorage.getCourseBundles());
    setQuestions(studyAllStorage.getQuestions());
    setExams(studyAllStorage.getExams());
    onCoursesSynced();
  };

  const commitBundle = (updated: CourseWithSectionsAndLessons) => {
    studyAllStorage.saveCourseBundle(updated);
    setBundles(studyAllStorage.getCourseBundles());
    setLastSavedAt(Date.now());
    onCoursesSynced();
  };

  const availableFolders = useMemo(() => {
    const set = new Set<string>();
    bundles.forEach((b) => {
      if (b.course.folderName?.trim()) set.add(b.course.folderName.trim());
    });
    return Array.from(set);
  }, [bundles]);

  const filteredBundles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bundles.filter((b) => {
      const isPub = b.course.visibility === 'PUBLIC';
      if (statusFilter === 'published' && !isPub) return false;
      if (statusFilter === 'draft' && isPub) return false;
      if (folderFilter !== 'all' && (b.course.folderName || '') !== folderFilter) return false;
      if (q) {
        const hay = `${b.course.title} ${b.course.description} ${b.course.subject} ${b.course.gradeLabel} ${b.course.folderName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bundles, statusFilter, folderFilter, searchQuery]);

  const openCourseBuilder = (bundle: CourseWithSectionsAndLessons) => {
    setActiveCourseId(bundle.course.id);
    setStudioMode('builder');
    const firstSec = bundle.sections[0];
    const firstLes = firstSec?.lessons[0];
    const firstPage = firstLes?.pages[0];
    if (firstSec) {
      setSelectedSectionId(firstSec.section.id);
      setExpandedSections((p) => ({ ...p, [firstSec.section.id]: true }));
    }
    if (firstLes) {
      setSelectedLessonId(firstLes.lesson.id);
      setExpandedLessons((p) => ({ ...p, [firstLes.lesson.id]: true }));
    }
    if (firstPage) {
      setSelectedPageId(firstPage.id);
    } else {
      setSelectedPageId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- إنشاء كورس جديد بهيكلة Study All كاملة ---
  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast('يرجى كتابة عنوان الكورس', 'error');
      return;
    }

    const now = Date.now();
    const courseId = makeUuid();
    const sectionId = makeUuid();
    const lessonId = makeUuid();
    const pageId = makeUuid();
    const cleanGradeLabel = newGradeLabel.trim();
    const gradeObj = cleanGradeLabel
      ? siteConfig.grades.find((g) => g.shortTitle === cleanGradeLabel || g.title === cleanGradeLabel)
      : undefined;

    const initialBlocks: ContentBlock[] = [
      {
        id: makeUuid(),
        type: 'text',
        text: '## مرحباً بك في الدرس الأول\nابدأ بإضافة الشرح أو الصور أو الفيديو أو الأسئلة التفاعلية من الشريط بالأعلى.',
        direction: 'RTL',
        isHidden: false,
      },
    ];

    const newBundle: CourseWithSectionsAndLessons = {
      course: {
        id: courseId,
        title: newTitle.trim(),
        subtitle: newDesc.trim(),
        description: newDesc.trim(),
        subject: newSubject.trim(),
        grade: gradeObj ? gradeObj.id : cleanGradeLabel,
        gradeLabel: cleanGradeLabel,
        level: 'مبتدئ',
        coverUrl:
          'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=900&q=80',
        authorName: siteConfig.teacher.name,
        ownerId: 'teacher-main',
        visibility: 'DRAFT',
        isFree: newIsFree,
        price: newIsFree ? 0 : Math.max(0, Number(newPrice) || 0),
        enrolledCount: 0,
        createdAt: now,
        updatedAt: now,
      },
      sections: [
        {
          section: {
            id: sectionId,
            courseId,
            title: 'الوحدة الأولى',
            description: 'وصف الوحدة الأولى',
            orderIndex: 0,
          },
          lessons: [
            {
              lesson: {
                id: lessonId,
                sectionId,
                courseId,
                title: 'الدرس الأول',
                lessonType: 'STANDARD',
                durationMinutes: 15,
                isFreePreview: true,
                contentJson: serializeContentBlocks(initialBlocks),
                orderIndex: 0,
              },
              pages: [
                {
                  id: pageId,
                  lessonId,
                  title: 'الصفحة الأولى',
                  orderIndex: 0,
                  contentJson: serializeContentBlocks(initialBlocks),
                },
              ],
            },
          ],
        },
      ],
    };

    commitBundle(newBundle);
    setNewTitle('');
    setNewDesc('');
    setShowNewModal(false);
    showToast('تم إنشاء الكورس كمسودة — يمكنك الآن بناء الوحدات والدروس والصفحات!', 'success');
    openCourseBuilder(newBundle);
  };

  // --- استيراد كورس Study All (.crs) ---
  const handleImportCrs = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    try {
      const res = await importCourseFromCrs(file);
      if (res.questions.length > 0) {
        studyAllStorage.saveQuestionsBulk(res.questions);
      }
      studyAllStorage.saveCourseBundle(res.courseBundle);
      reloadAll();
      showToast(
        `تم استيراد كورس "${res.courseBundle.course.title}" (${res.assetCount} ملف وسائط، ${res.questions.length} سؤال)!`,
        'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'فشل استيراد ملف .crs', 'error');
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  // --- تصدير كورس بصيغة Study All (.crs) ---
  const handleExportCrs = async (bundle: CourseWithSectionsAndLessons) => {
    setIsExporting(true);
    try {
      const res = await exportAndDownloadCourseCrs(bundle, questions);
      showToast(
        `تم تصدير "${res.filename}" بنجاح (${res.assetCount} ملف وسائط، ${res.questionCount} سؤال مشفّر)!`,
        'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'حدث خطأ أثناء التصدير بصيغة .crs', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // --- نشر / إلغاء نشر الكورس ---
  const togglePublishCourse = (bundle: CourseWithSectionsAndLessons) => {
    const nextVis = bundle.course.visibility === 'PUBLIC' ? 'DRAFT' : 'PUBLIC';
    commitBundle({
      ...bundle,
      course: { ...bundle.course, visibility: nextVis },
    });
    showToast(
      nextVis === 'PUBLIC'
        ? 'تم نشر الكورس وأصبح ظاهراً للطلاب!'
        : 'تم تحويل الكورس إلى مسودة وإخفاؤه مؤقتاً.',
      'success'
    );
  };

  const handleDeleteCourse = (courseId: string) => {
    studyAllStorage.deleteCourseBundle(courseId);
    if (activeCourseId === courseId) setActiveCourseId(null);
    reloadAll();
    showToast('تم حذف الكورس نهائياً', 'info');
  };

  // --- عمليات الشجرة الهرمية (Sections / Lessons / Pages) ---
  const addSection = () => {
    if (!activeBundle) return;
    const newSec: CourseSectionEntity = {
      id: makeUuid(),
      courseId: activeBundle.course.id,
      title: `الوحدة ${activeBundle.sections.length + 1}`,
      description: '',
      orderIndex: activeBundle.sections.length,
    };
    const updated: CourseWithSectionsAndLessons = {
      ...activeBundle,
      sections: [...activeBundle.sections, { section: newSec, lessons: [] }],
    };
    commitBundle(updated);
    setSelectedSectionId(newSec.id);
    setExpandedSections((p) => ({ ...p, [newSec.id]: true }));
  };

  const renameSection = (sectionId: string, title: string) => {
    if (!activeBundle) return;
    commitBundle({
      ...activeBundle,
      sections: activeBundle.sections.map((s) =>
        s.section.id === sectionId ? { ...s, section: { ...s.section, title } } : s
      ),
    });
  };

  const deleteSection = (sectionId: string) => {
    if (!activeBundle) return;
    const nextSections = activeBundle.sections
      .filter((s) => s.section.id !== sectionId)
      .map((s, i) => ({ ...s, section: { ...s.section, orderIndex: i } }));
    commitBundle({ ...activeBundle, sections: nextSections });
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(null);
      setSelectedLessonId(null);
      setSelectedPageId(null);
    }
  };

  const reorderSection = (fromIdx: number, toIdx: number) => {
    if (!activeBundle || toIdx < 0 || toIdx >= activeBundle.sections.length || fromIdx === toIdx) return;
    const list = [...activeBundle.sections];
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    const reindexed = list.map((s, i) => ({ ...s, section: { ...s.section, orderIndex: i } }));
    commitBundle({ ...activeBundle, sections: reindexed });
  };

  const addLesson = (sectionId: string) => {
    if (!activeBundle) return;
    const secObj = activeBundle.sections.find((s) => s.section.id === sectionId);
    if (!secObj) return;
    const lessonId = makeUuid();
    const pageId = makeUuid();
    const emptyBlocks: ContentBlock[] = [];

    const newLesson: CourseLessonEntity = {
      id: lessonId,
      sectionId,
      courseId: activeBundle.course.id,
      title: `درس ${secObj.lessons.length + 1}`,
      lessonType: 'STANDARD',
      durationMinutes: 15,
      isFreePreview: false,
      contentJson: serializeContentBlocks(emptyBlocks),
      orderIndex: secObj.lessons.length,
    };
    const firstPage: CourseLessonPageEntity = {
      id: pageId,
      lessonId,
      title: 'الصفحة الأولى',
      orderIndex: 0,
      contentJson: serializeContentBlocks(emptyBlocks),
    };

    const updated: CourseWithSectionsAndLessons = {
      ...activeBundle,
      sections: activeBundle.sections.map((s) =>
        s.section.id === sectionId
          ? { ...s, lessons: [...s.lessons, { lesson: newLesson, pages: [firstPage] }] }
          : s
      ),
    };
    commitBundle(updated);
    setExpandedSections((p) => ({ ...p, [sectionId]: true }));
    setExpandedLessons((p) => ({ ...p, [lessonId]: true }));
    setSelectedSectionId(sectionId);
    setSelectedLessonId(lessonId);
    setSelectedPageId(pageId);
  };

  const updateLessonMeta = (
    sectionId: string,
    lessonId: string,
    patch: Partial<CourseLessonEntity>
  ) => {
    if (!activeBundle) return;
    commitBundle({
      ...activeBundle,
      sections: activeBundle.sections.map((s) =>
        s.section.id === sectionId
          ? {
              ...s,
              lessons: s.lessons.map((l) =>
                l.lesson.id === lessonId ? { ...l, lesson: { ...l.lesson, ...patch } } : l
              ),
            }
          : s
      ),
    });
  };

  const deleteLesson = (sectionId: string, lessonId: string) => {
    if (!activeBundle) return;
    commitBundle({
      ...activeBundle,
      sections: activeBundle.sections.map((s) =>
        s.section.id === sectionId
          ? {
              ...s,
              lessons: s.lessons
                .filter((l) => l.lesson.id !== lessonId)
                .map((l, i) => ({ ...l, lesson: { ...l.lesson, orderIndex: i } })),
            }
          : s
      ),
    });
    if (selectedLessonId === lessonId) {
      setSelectedLessonId(null);
      setSelectedPageId(null);
    }
  };

  const reorderLesson = (sectionId: string, fromIdx: number, toIdx: number) => {
    if (!activeBundle || fromIdx === toIdx) return;
    commitBundle({
      ...activeBundle,
      sections: activeBundle.sections.map((s) => {
        if (s.section.id !== sectionId) return s;
        if (toIdx < 0 || toIdx >= s.lessons.length) return s;
        const copy = [...s.lessons];
        const [moved] = copy.splice(fromIdx, 1);
        copy.splice(toIdx, 0, moved);
        return {
          ...s,
          lessons: copy.map((l, i) => ({ ...l, lesson: { ...l.lesson, orderIndex: i } })),
        };
      }),
    });
  };

  const addPage = (sectionId: string, lessonId: string) => {
    if (!activeBundle) return;
    const sec = activeBundle.sections.find((s) => s.section.id === sectionId);
    const les = sec?.lessons.find((l) => l.lesson.id === lessonId);
    if (!les) return;

    const newPage: CourseLessonPageEntity = {
      id: makeUuid(),
      lessonId,
      title: `صفحة ${les.pages.length + 1}`,
      orderIndex: les.pages.length,
      contentJson: serializeContentBlocks([]),
    };

    commitBundle({
      ...activeBundle,
      sections: activeBundle.sections.map((s) =>
        s.section.id === sectionId
          ? {
              ...s,
              lessons: s.lessons.map((l) =>
                l.lesson.id === lessonId ? { ...l, pages: [...l.pages, newPage] } : l
              ),
            }
          : s
      ),
    });
    setExpandedLessons((p) => ({ ...p, [lessonId]: true }));
    setSelectedSectionId(sectionId);
    setSelectedLessonId(lessonId);
    setSelectedPageId(newPage.id);
  };

  const updatePage = (
    sectionId: string,
    lessonId: string,
    pageId: string,
    patch: Partial<CourseLessonPageEntity>
  ) => {
    if (!activeBundle) return;
    commitBundle({
      ...activeBundle,
      sections: activeBundle.sections.map((s) =>
        s.section.id === sectionId
          ? {
              ...s,
              lessons: s.lessons.map((l) => {
                if (l.lesson.id !== lessonId) return l;
                const nextPages = l.pages.map((p) =>
                  p.id === pageId ? { ...p, ...patch } : p
                );
                // مزامنة contentJson في الدرس أيضاً
                const aggregated = nextPages.flatMap((p) => parseContentBlocks(p.contentJson));
                return {
                  ...l,
                  lesson: { ...l.lesson, contentJson: serializeContentBlocks(aggregated) },
                  pages: nextPages,
                };
              }),
            }
          : s
      ),
    });
  };

  const deletePage = (sectionId: string, lessonId: string, pageId: string) => {
    if (!activeBundle) return;
    commitBundle({
      ...activeBundle,
      sections: activeBundle.sections.map((s) =>
        s.section.id === sectionId
          ? {
              ...s,
              lessons: s.lessons.map((l) =>
                l.lesson.id === lessonId
                  ? {
                      ...l,
                      pages: l.pages
                        .filter((p) => p.id !== pageId)
                        .map((p, i) => ({ ...p, orderIndex: i })),
                    }
                  : l
              ),
            }
          : s
      ),
    });
    if (selectedPageId === pageId) setSelectedPageId(null);
  };

  const reorderPage = (sectionId: string, lessonId: string, fromIdx: number, toIdx: number) => {
    if (!activeBundle || fromIdx === toIdx) return;
    commitBundle({
      ...activeBundle,
      sections: activeBundle.sections.map((s) =>
        s.section.id === sectionId
          ? {
              ...s,
              lessons: s.lessons.map((l) => {
                if (l.lesson.id !== lessonId) return l;
                if (toIdx < 0 || toIdx >= l.pages.length) return l;
                const copy = [...l.pages];
                const [moved] = copy.splice(fromIdx, 1);
                copy.splice(toIdx, 0, moved);
                return {
                  ...l,
                  pages: copy.map((p, i) => ({ ...p, orderIndex: i })),
                };
              }),
            }
          : s
      ),
    });
  };

  // --- الحصول على الكيانات المختارة حالياً ---
  const selectedSectionObj = activeBundle?.sections.find(
    (s) => s.section.id === selectedSectionId
  );
  const selectedLessonObj = selectedSectionObj?.lessons.find(
    (l) => l.lesson.id === selectedLessonId
  );
  const selectedPageObj = selectedLessonObj?.pages.find((p) => p.id === selectedPageId);

  // --- شاشة المعاينة كطالب (تغطي الشاشة بالكامل) ---
  if (previewBundle) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg-canvas)]">
        <StudyAllCoursePlayer
          bundle={previewBundle}
          questions={questions}
          isPreview={true}
          canAccessAll={true}
          onClose={() => setPreviewBundle(null)}
        />
      </div>
    );
  }

  // --- وضع محرر الكورس (Course Studio / Builder) ---
  if (activeBundle) {
    const isPublished = activeBundle.course.visibility === 'PUBLIC';

    return (
      <div className="space-y-5">
        {/* شريط النشر والتوافق العلوي */}
        <div className="bg-[var(--bg-surface)] rounded-3xl p-4 sm:p-5 border-2 border-[var(--color-primary)]/35 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveCourseId(null)}
              className="p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--color-primary)] shrink-0"
              title="العودة لقائمة الكورسات"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                    isPublished
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  {isPublished ? 'منشور للطلاب' : 'مسودة (غير منشور)'}
                </span>
                <span className="text-[11px] font-bold text-[var(--text-muted)]">
                  Study All (.crs)
                </span>
                {lastSavedAt && (
                  <span className="text-[10px] font-bold text-emerald-500">
                    ✓ محفوظ تلقائياً
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)] truncate">
                {activeBundle.course.title}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                commitBundle(activeBundle);
                showToast('تم حفظ الكورس بنجاح', 'success');
              }}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-emerald-500 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 text-emerald-500" />
              <span>حفظ</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioMode(studioMode === 'builder' ? 'settings' : 'builder')}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--color-primary)] flex items-center gap-1.5"
            >
              {studioMode === 'builder' ? (
                <>
                  <Settings className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                  <span>إعدادات الكورس</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                  <span>العودة للمحرر</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setPreviewBundle(activeBundle)}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--color-primary)] flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-[var(--color-primary)]" />
              <span>معاينة كطالب</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleExportCrs(activeBundle)}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'جاري التصدير...' : 'تصدير .crs'}</span>
            </button>

            <button
              type="button"
              onClick={() => togglePublishCourse(activeBundle)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-sm text-white ${
                isPublished ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{isPublished ? 'إلغاء النشر' : 'نشر الكورس'}</span>
            </button>
          </div>
        </div>

        {studioMode === 'settings' ? (
          /* إعدادات الكورس والغلاف والتسعير */
          <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] space-y-5">
            <h3 className="text-base font-black text-[var(--text-primary)]">
              إعدادات الكورس والوصول والتسعير
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  عنوان الكورس
                </label>
                <input
                  type="text"
                  value={activeBundle.course.title}
                  onChange={(e) =>
                    commitBundle({
                      ...activeBundle,
                      course: { ...activeBundle.course, title: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  المادة / المجال (اختياري — حر)
                </label>
                <input
                  type="text"
                  list="studio-subject-options"
                  value={activeBundle.course.subject}
                  onChange={(e) =>
                    commitBundle({
                      ...activeBundle,
                      course: { ...activeBundle.course, subject: e.target.value },
                    })
                  }
                  placeholder="اكتب أي مادة أو اتركه فارغاً..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                />
                <datalist id="studio-subject-options">
                  {subjectSuggestions.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  المرحلة / الصف (اختياري — أو أخرى)
                </label>
                <input
                  type="text"
                  list="studio-grade-options"
                  value={activeBundle.course.gradeLabel || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    const match = siteConfig.grades.find(
                      (item) => item.shortTitle === val.trim() || item.title === val.trim()
                    );
                    commitBundle({
                      ...activeBundle,
                      course: {
                        ...activeBundle.course,
                        grade: match ? match.id : val.trim(),
                        gradeLabel: val,
                      },
                    });
                  }}
                  placeholder="اتركه فارغاً أو اكتب أي مرحلة..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                />
                <datalist id="studio-grade-options">
                  {gradeSuggestions.map((g) => (
                    <option key={g} value={g} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  اسم المدرس
                </label>
                <input
                  type="text"
                  value={activeBundle.course.authorName}
                  onChange={(e) =>
                    commitBundle({
                      ...activeBundle,
                      course: { ...activeBundle.course, authorName: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={!activeBundle.course.isFree}
                    onChange={() =>
                      commitBundle({
                        ...activeBundle,
                        course: { ...activeBundle.course, isFree: false },
                      })
                    }
                  />
                  <span>كورس مدفوع (بكود تفعيل)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-emerald-500">
                  <input
                    type="radio"
                    checked={activeBundle.course.isFree}
                    onChange={() =>
                      commitBundle({
                        ...activeBundle,
                        course: { ...activeBundle.course, isFree: true, price: 0 },
                      })
                    }
                  />
                  <span>كورس مجاني مفتوح للجميع</span>
                </label>
              </div>

              {!activeBundle.course.isFree && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                      السعر الحالي ({siteConfig.payments.currencySymbol})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={activeBundle.course.price}
                      onChange={(e) =>
                        commitBundle({
                          ...activeBundle,
                          course: {
                            ...activeBundle.course,
                            price: Math.max(0, Number(e.target.value) || 0),
                          },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                      السعر قبل الخصم (اختياري)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={activeBundle.course.originalPrice || ''}
                      onChange={(e) =>
                        commitBundle({
                          ...activeBundle,
                          course: {
                            ...activeBundle.course,
                            originalPrice: Number(e.target.value) || undefined,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-[var(--text-muted)]">
                صورة الغلاف (رابط أو رفع من جهازك)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={activeBundle.course.coverUrl}
                  onChange={(e) =>
                    commitBundle({
                      ...activeBundle,
                      course: { ...activeBundle.course, coverUrl: e.target.value },
                    })
                  }
                  dir="ltr"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                />
                <label className="px-4 py-2.5 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5">
                  <Upload className="w-4 h-4" />
                  <span>رفع صورة</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const courseGid = activeBundle.course.globalId || activeBundle.course.id;
                      const { mediaUrl } = await courseAssetStore.saveFileAsMedia(f, courseGid);
                      commitBundle({
                        ...activeBundle,
                        course: {
                          ...activeBundle.course,
                          coverUrl: mediaUrl,
                          coverImageUrl: mediaUrl,
                        },
                      });
                      showToast('تم حفظ صورة غلاف الكورس داخل حزمة .crs', 'success');
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  المجلد (لتنظيم الكورسات)
                </label>
                <input
                  type="text"
                  value={activeBundle.course.folderName || ''}
                  onChange={(e) =>
                    commitBundle({
                      ...activeBundle,
                      course: { ...activeBundle.course, folderName: e.target.value },
                    })
                  }
                  placeholder="مثال: أولى ثانوي ترم أول"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  لون الكورس المميز
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={activeBundle.course.colorHex || '#2563EB'}
                    onChange={(e) =>
                      commitBundle({
                        ...activeBundle,
                        course: { ...activeBundle.course, colorHex: e.target.value },
                      })
                    }
                    className="w-10 h-10 rounded-xl border border-[var(--border-subtle)] cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {activeBundle.course.colorHex || '#2563EB'}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  وصف مختصر (للبطاقة)
                </label>
                <input
                  type="text"
                  value={activeBundle.course.shortDescription || ''}
                  onChange={(e) =>
                    commitBundle({
                      ...activeBundle,
                      course: {
                        ...activeBundle.course,
                        shortDescription: e.target.value,
                        subtitle: e.target.value,
                      },
                    })
                  }
                  placeholder="سطر تعريفي سريع..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                وصف الكورس
              </label>
              <textarea
                rows={3}
                value={activeBundle.course.description}
                onChange={(e) =>
                  commitBundle({
                    ...activeBundle,
                    course: {
                      ...activeBundle.course,
                      description: e.target.value,
                      subtitle: e.target.value,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              />
            </div>

            <CourseCommerceSettings
              bundle={activeBundle}
              onUpdateCourse={(patch) =>
                commitBundle({
                  ...activeBundle,
                  course: { ...activeBundle.course, ...patch },
                })
              }
              showToast={showToast}
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => showToast('تم حفظ جميع إعدادات الكورس بنجاح', 'success')}
                className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-2"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                <Save className="w-4 h-4" />
                <span>تأكيد الحفظ</span>
              </button>
            </div>
          </div>
        ) : (
          /* واجهة Course Builder الرئيسية: شجرة المنهج + Page Canvas */
          <div className="space-y-3">
            <div className="xl:hidden flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowOutlineMobile((v) => !v)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-2"
              >
                <Layers className="w-4 h-4 text-[var(--color-primary)]" />
                <span>{showOutlineMobile ? 'إخفاء هيكل الكورس' : 'إظهار هيكل الكورس'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* الشريط الجانبي: Course Outline Tree */}
              <aside className={`${showOutlineMobile ? 'block' : 'hidden'} xl:block xl:col-span-4 bg-[var(--bg-surface)] rounded-3xl p-4 border border-[var(--border-subtle)] space-y-3 xl:sticky xl:top-20`}>
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                <h3 className="text-xs font-black text-[var(--text-primary)] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>هيكل الكورس (وحدات ← دروس ← صفحات)</span>
                </h3>
                <button
                  type="button"
                  onClick={addSection}
                  className="px-2.5 py-1.5 rounded-xl bg-[var(--color-primary)] text-white text-[11px] font-bold flex items-center gap-1"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>+ وحدة</span>
                </button>
              </div>

              {activeBundle.sections.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                  لا توجد وحدات بعد. اضغط "+ وحدة" للبدء.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[70vh] overflow-y-auto pr-0.5">
                  {activeBundle.sections.map((swl, sIdx) => {
                    const secExpanded = expandedSections[swl.section.id] ?? true;
                    return (
                      <div
                        key={swl.section.id}
                        draggable
                        onDragStart={() =>
                          setDragState({ kind: 'section', id: swl.section.id })
                        }
                        onDragOver={(e) => {
                          if (dragState?.kind === 'section') e.preventDefault();
                        }}
                        onDrop={() => {
                          if (dragState?.kind === 'section') {
                            const from = activeBundle.sections.findIndex(
                              (x) => x.section.id === dragState.id
                            );
                            reorderSection(from, sIdx);
                            setDragState(null);
                          }
                        }}
                        className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden"
                      >
                        {/* رأس الوحدة */}
                        <div className="p-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex items-center gap-1.5">
                          <GripVertical className="w-3.5 h-3.5 text-[var(--text-muted)] cursor-grab shrink-0" />
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSections((p) => ({
                                ...p,
                                [swl.section.id]: !secExpanded,
                              }))
                            }
                            className="p-0.5 text-[var(--text-muted)]"
                          >
                            {secExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronLeft className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <input
                            type="text"
                            value={swl.section.title}
                            onChange={(e) => renameSection(swl.section.id, e.target.value)}
                            className="flex-1 min-w-0 bg-transparent text-xs font-extrabold text-[var(--text-primary)] focus:outline-none focus:underline"
                          />
                          <button
                            type="button"
                            disabled={sIdx === 0}
                            onClick={() => reorderSection(sIdx, sIdx - 1)}
                            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30"
                            title="أعلى"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={sIdx === activeBundle.sections.length - 1}
                            onClick={() => reorderSection(sIdx, sIdx + 1)}
                            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30"
                            title="أسفل"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => addLesson(swl.section.id)}
                            className="p-1 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10 rounded"
                            title="إضافة درس"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSection(swl.section.id)}
                            className="p-1 text-rose-500 hover:bg-rose-500/10 rounded"
                            title="حذف الوحدة"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* الدروس داخل الوحدة */}
                        {secExpanded && (
                          <div className="p-2 space-y-1.5">
                            {swl.lessons.length === 0 ? (
                              <button
                                type="button"
                                onClick={() => addLesson(swl.section.id)}
                                className="w-full py-2 text-[11px] font-bold text-[var(--color-primary)] hover:underline"
                              >
                                + أضف أول درس في هذه الوحدة
                              </button>
                            ) : (
                              swl.lessons.map((lwp, lIdx) => {
                                const lesExpanded = expandedLessons[lwp.lesson.id] ?? true;
                                return (
                                  <div
                                    key={lwp.lesson.id}
                                    draggable
                                    onDragStart={(e) => {
                                      e.stopPropagation();
                                      setDragState({
                                        kind: 'lesson',
                                        id: lwp.lesson.id,
                                        parentId: swl.section.id,
                                      });
                                    }}
                                    onDragOver={(e) => {
                                      if (
                                        dragState?.kind === 'lesson' &&
                                        dragState.parentId === swl.section.id
                                      ) {
                                        e.preventDefault();
                                      }
                                    }}
                                    onDrop={(e) => {
                                      if (
                                        dragState?.kind === 'lesson' &&
                                        dragState.parentId === swl.section.id
                                      ) {
                                        e.stopPropagation();
                                        const from = swl.lessons.findIndex(
                                          (x) => x.lesson.id === dragState.id
                                        );
                                        reorderLesson(swl.section.id, from, lIdx);
                                        setDragState(null);
                                      }
                                    }}
                                    className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2 space-y-1"
                                  >
                                    <div className="flex items-center gap-1">
                                      <GripVertical className="w-3 h-3 text-[var(--text-muted)] cursor-grab shrink-0" />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setExpandedLessons((p) => ({
                                            ...p,
                                            [lwp.lesson.id]: !lesExpanded,
                                          }))
                                        }
                                        className="p-0.5 text-[var(--text-muted)]"
                                      >
                                        {lesExpanded ? (
                                          <ChevronDown className="w-3 h-3" />
                                        ) : (
                                          <ChevronLeft className="w-3 h-3" />
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedSectionId(swl.section.id);
                                          setSelectedLessonId(lwp.lesson.id);
                                          setSelectedPageId(lwp.pages[0]?.id || null);
                                        }}
                                        className={`flex-1 min-w-0 text-right text-[11px] font-bold truncate ${
                                          selectedLessonId === lwp.lesson.id
                                            ? 'text-[var(--color-primary)]'
                                            : 'text-[var(--text-primary)]'
                                        }`}
                                      >
                                        {lwp.lesson.title}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={lIdx === 0}
                                        onClick={() =>
                                          reorderLesson(swl.section.id, lIdx, lIdx - 1)
                                        }
                                        className="p-0.5 text-[var(--text-muted)] disabled:opacity-30"
                                      >
                                        <ArrowUp className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={lIdx === swl.lessons.length - 1}
                                        onClick={() =>
                                          reorderLesson(swl.section.id, lIdx, lIdx + 1)
                                        }
                                        className="p-0.5 text-[var(--text-muted)] disabled:opacity-30"
                                      >
                                        <ArrowDown className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => addPage(swl.section.id, lwp.lesson.id)}
                                        className="p-0.5 text-emerald-500 hover:bg-emerald-500/10 rounded"
                                        title="إضافة صفحة للدرس"
                                      >
                                        <FilePlus className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          deleteLesson(swl.section.id, lwp.lesson.id)
                                        }
                                        className="p-0.5 text-rose-500 hover:bg-rose-500/10 rounded"
                                        title="حذف الدرس"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>

                                    {/* الصفحات داخل الدرس */}
                                    {lesExpanded && (
                                      <div className="pr-4 space-y-1">
                                        {lwp.pages.map((page, pIdx) => {
                                          const isSelected = selectedPageId === page.id;
                                          return (
                                            <div
                                              key={page.id}
                                              draggable
                                              onDragStart={(e) => {
                                                e.stopPropagation();
                                                setDragState({
                                                  kind: 'page',
                                                  id: page.id,
                                                  parentId: lwp.lesson.id,
                                                });
                                              }}
                                              onDragOver={(e) => {
                                                if (
                                                  dragState?.kind === 'page' &&
                                                  dragState.parentId === lwp.lesson.id
                                                ) {
                                                  e.preventDefault();
                                                }
                                              }}
                                              onDrop={(e) => {
                                                if (
                                                  dragState?.kind === 'page' &&
                                                  dragState.parentId === lwp.lesson.id
                                                ) {
                                                  e.stopPropagation();
                                                  const from = lwp.pages.findIndex(
                                                    (x) => x.id === dragState.id
                                                  );
                                                  reorderPage(
                                                    swl.section.id,
                                                    lwp.lesson.id,
                                                    from,
                                                    pIdx
                                                  );
                                                  setDragState(null);
                                                }
                                              }}
                                              className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] transition-colors ${
                                                isSelected
                                                  ? 'bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-extrabold'
                                                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]'
                                              }`}
                                            >
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setSelectedSectionId(swl.section.id);
                                                  setSelectedLessonId(lwp.lesson.id);
                                                  setSelectedPageId(page.id);
                                                }}
                                                className="flex-1 text-right truncate"
                                              >
                                                {pIdx + 1}. {page.title}
                                              </button>
                                              <button
                                                type="button"
                                                disabled={pIdx === 0}
                                                onClick={() =>
                                                  reorderPage(
                                                    swl.section.id,
                                                    lwp.lesson.id,
                                                    pIdx,
                                                    pIdx - 1
                                                  )
                                                }
                                                className="p-0.5 disabled:opacity-30"
                                              >
                                                <ArrowUp className="w-2.5 h-2.5" />
                                              </button>
                                              <button
                                                type="button"
                                                disabled={pIdx === lwp.pages.length - 1}
                                                onClick={() =>
                                                  reorderPage(
                                                    swl.section.id,
                                                    lwp.lesson.id,
                                                    pIdx,
                                                    pIdx + 1
                                                  )
                                                }
                                                className="p-0.5 disabled:opacity-30"
                                              >
                                                <ArrowDown className="w-2.5 h-2.5" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  deletePage(
                                                    swl.section.id,
                                                    lwp.lesson.id,
                                                    page.id
                                                  )
                                                }
                                                className="p-0.5 text-rose-500"
                                              >
                                                <Trash2 className="w-2.5 h-2.5" />
                                              </button>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>

            {/* منطقة تحرير الصفحة (Page Canvas) */}
            <section className="xl:col-span-8 bg-[var(--bg-surface)] rounded-3xl p-5 sm:p-6 border border-[var(--border-subtle)] space-y-5">
              {!selectedLessonObj || !selectedPageObj ? (
                <div className="py-16 text-center space-y-2">
                  <Layers className="w-10 h-10 text-[var(--text-muted)] mx-auto opacity-50" />
                  <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                    اختر صفحة من الشجرة الجانبية للبدء في تحريرها
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    أو أنشئ وحدة جديدة ← درساً ← صفحة لترتيب الشرح والوسائط والأسئلة التفاعلية.
                  </p>
                </div>
              ) : (
                <>
                  {/* إعدادات الدرس السريعة */}
                  <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                        عنوان الدرس
                      </label>
                      <input
                        type="text"
                        value={selectedLessonObj.lesson.title}
                        onChange={(e) =>
                          updateLessonMeta(
                            selectedSectionObj!.section.id,
                            selectedLessonObj.lesson.id,
                            { title: e.target.value }
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                        نوع الدرس
                      </label>
                      <select
                        value={selectedLessonObj.lesson.lessonType}
                        onChange={(e) =>
                          updateLessonMeta(
                            selectedSectionObj!.section.id,
                            selectedLessonObj.lesson.id,
                            { lessonType: e.target.value as LessonType }
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                      >
                        <option value="STANDARD">درس تفاعلي</option>
                        <option value="VIDEO">فيديو</option>
                        <option value="QUIZ">اختبار</option>
                        <option value="PDF">ملف PDF</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                        المدة (د)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={selectedLessonObj.lesson.durationMinutes}
                        onChange={(e) =>
                          updateLessonMeta(
                            selectedSectionObj!.section.id,
                            selectedLessonObj.lesson.id,
                            { durationMinutes: Number(e.target.value) || 15 }
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                      />
                    </div>
                    <div className="sm:col-span-2 pb-1">
                      <label className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-500 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedLessonObj.lesson.isFreePreview}
                          onChange={(e) =>
                            updateLessonMeta(
                              selectedSectionObj!.section.id,
                              selectedLessonObj.lesson.id,
                              { isFreePreview: e.target.checked }
                            )
                          }
                          className="accent-emerald-600"
                        />
                        <span>معاينة مجانية</span>
                      </label>
                    </div>
                  </div>

                  {/* عنوان الصفحة الحالية */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                    <input
                      type="text"
                      value={selectedPageObj.title}
                      onChange={(e) =>
                        updatePage(
                          selectedSectionObj!.section.id,
                          selectedLessonObj.lesson.id,
                          selectedPageObj.id,
                          { title: e.target.value }
                        )
                      }
                      placeholder="عنوان الصفحة / الشريحة..."
                      className="flex-1 text-lg font-black text-[var(--text-primary)] bg-transparent focus:outline-none focus:underline"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        addPage(selectedSectionObj!.section.id, selectedLessonObj.lesson.id)
                      }
                      className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--color-primary)] hover:border-[var(--color-primary)] flex items-center gap-1.5 shrink-0"
                    >
                      <FilePlus className="w-3.5 h-3.5" />
                      <span>+ صفحة جديدة</span>
                    </button>
                  </div>

                  {/* محرر بلوكات ContentBlock */}
                  <ContentBlockEditor
                    blocks={parseContentBlocks(selectedPageObj.contentJson)}
                    onChange={(nextBlocks) =>
                      updatePage(
                        selectedSectionObj!.section.id,
                        selectedLessonObj.lesson.id,
                        selectedPageObj.id,
                        { contentJson: serializeContentBlocks(nextBlocks) }
                      )
                    }
                    allQuestions={questions}
                    allExams={exams}
                    courseGlobalId={activeBundle.course.globalId || activeBundle.course.id}
                    subject={activeBundle.course.subject}
                    onNotify={showToast}
                    onCreateOrUpdateQuestion={(q) => {
                      studyAllStorage.saveQuestion(q);
                      setQuestions(studyAllStorage.getQuestions());
                      showToast('تم حفظ السؤال في بنك الأسئلة', 'success');
                    }}
                  />
                </>
              )}
            </section>
          </div>
          </div>
        )}
      </div>
    );
  }

  // --- شاشة قائمة الكورسات ---
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-[var(--text-primary)]">
            إدارة ونشر الكورسات المتوافقة مع Study All ({bundles.length})
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            الهيكلة الهرمية: الكورس ← الوحدات ← الدروس ← الصفحات ← بلوكات ContentBlock مع التصدير/الاستيراد بصيغة .crs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept=".crs,.zip"
            className="hidden"
            onChange={handleImportCrs}
          />
          <button
            type="button"
            disabled={isImporting}
            onClick={() => importInputRef.current?.click()}
            className="px-4 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-2"
          >
            <Upload className="w-4 h-4 text-[var(--color-primary)]" />
            <span>{isImporting ? 'جاري الاستيراد...' : 'استيراد كورس .crs'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAiModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--color-primary)]/40 hover:border-[var(--color-primary)] text-xs font-extrabold text-[var(--color-primary)] flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>إنشاء بالذكاء الاصطناعي</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="px-5 py-2.5 rounded-2xl text-white text-xs font-extrabold flex items-center gap-2 shadow-md"
            style={{
              background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
            }}
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء كورس جديد</span>
          </button>
        </div>
      </div>

      {/* نموذج إنشاء كورس جديد */}
      {showNewModal && (
        <form
          onSubmit={handleCreateCourse}
          className="bg-[var(--bg-surface)] rounded-3xl p-6 border-2 border-[var(--color-primary)]/40 space-y-4 shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h3 className="text-base font-black text-[var(--text-primary)]">
              إنشاء كورس جديد (Study All CourseEntity)
            </h3>
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="text-xs font-bold text-[var(--text-muted)]"
            >
              إلغاء ✕
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="عنوان الكورس *"
              className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
            />
            <input
              type="text"
              list="studio-new-subject-options"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder="المادة / المجال (اختياري)"
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
            <datalist id="studio-new-subject-options">
              {subjectSuggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
            <input
              type="text"
              list="studio-new-grade-options"
              value={newGradeLabel}
              onChange={(e) => setNewGradeLabel(e.target.value)}
              placeholder="المرحلة / الصف (اختياري — اتركه فارغاً أو اكتب أخرى)"
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
            <datalist id="studio-new-grade-options">
              {gradeSuggestions.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
            <div className="flex items-center gap-3 px-2">
              <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                <input
                  type="radio"
                  checked={!newIsFree}
                  onChange={() => setNewIsFree(false)}
                />
                <span>مدفوع</span>
              </label>
              <label className="flex items-center gap-1.5 text-xs font-bold text-emerald-500 cursor-pointer">
                <input
                  type="radio"
                  checked={newIsFree}
                  onChange={() => setNewIsFree(true)}
                />
                <span>مجاني</span>
              </label>
            </div>
            {!newIsFree && (
              <input
                type="number"
                min="0"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="السعر"
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
              />
            )}
          </div>
          <textarea
            rows={2}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="وصف مختصر للكورس..."
            className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              إنشاء وفتح محرر الكورس
            </button>
          </div>
        </form>
      )}

      {/* شريط الفلاتر والبحث والمجلدات */}
      {bundles.length > 0 && (
        <div className="bg-[var(--bg-surface)] rounded-2xl p-3.5 border border-[var(--border-subtle)] flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[var(--bg-canvas)] p-1 rounded-xl border border-[var(--border-subtle)] shrink-0">
            {(
              [
                { id: 'all', label: `الكل (${bundles.length})` },
                {
                  id: 'published',
                  label: `منشور (${bundles.filter((b) => b.course.visibility === 'PUBLIC').length})`,
                },
                {
                  id: 'draft',
                  label: `مسودة (${bundles.filter((b) => b.course.visibility !== 'PUBLIC').length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الكورس أو المادة أو الصف..."
              className="w-full pr-9 pl-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
          </div>

          {availableFolders.length > 0 && (
            <select
              value={folderFilter}
              onChange={(e) => setFolderFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] shrink-0"
            >
              <option value="all">كل المجلدات</option>
              {availableFolders.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* قائمة الكورسات */}
      {bundles.length === 0 ? (
        <div className="bg-[var(--bg-surface)] rounded-3xl p-12 text-center border border-dashed border-[var(--border-subtle)]">
          <BookOpen className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-extrabold text-[var(--text-primary)]">
            لا يوجد كورسات حتى الآن
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1 mb-5">
            أنشئ أول كورس بنظام Study All أو استورد ملف كورس بصيغة .crs مباشرة.
          </p>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="px-6 py-3 rounded-2xl text-white text-xs font-extrabold inline-flex items-center gap-2"
            style={{
              background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
            }}
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء أول كورس</span>
          </button>
        </div>
      ) : filteredBundles.length === 0 ? (
        <div className="bg-[var(--bg-surface)] rounded-3xl p-10 text-center border border-dashed border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          لا توجد كورسات تطابق البحث أو الفلتر الحالي.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredBundles.map((bundle) => {
            const sectionsCount = bundle.sections.length;
            const lessonsCount = bundle.sections.reduce((acc, s) => acc + s.lessons.length, 0);
            const pagesCount = bundle.sections.reduce(
              (acc, s) => acc + s.lessons.reduce((ls, l) => ls + l.pages.length, 0),
              0
            );
            const isPub = bundle.course.visibility === 'PUBLIC';
            const priceInfo = getEffectiveCoursePrice(bundle.course);
            const accentColor = bundle.course.colorHex || 'var(--color-primary)';
            const metaParts = [bundle.course.subject, bundle.course.gradeLabel]
              .map((v) => (v || '').trim())
              .filter(Boolean);

            return (
              <article
                key={bundle.course.id}
                className="group bg-[var(--bg-surface)] rounded-3xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--color-primary)] transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col"
              >
                {/* غلاف الكورس العصري */}
                <div
                  onClick={() => openCourseBuilder(bundle)}
                  className="relative aspect-[16/9] bg-slate-950 overflow-hidden cursor-pointer"
                >
                  <CourseCoverThumb
                    url={bundle.course.coverImageUrl || bundle.course.coverUrl}
                    alt={bundle.course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-slate-950/10" />

                  {/* شريط لوني مميز أعلى الغلاف */}
                  <div
                    className="absolute top-0 inset-x-0 h-1"
                    style={{ backgroundColor: accentColor }}
                  />

                  {/* الحالة والمجلد أعلى الغلاف */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold backdrop-blur-md border ${
                        isPub
                          ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                          : 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                      }`}
                    >
                      {isPub ? 'منشور للطلاب' : 'مسودة'}
                    </span>

                    {bundle.course.folderName && (
                      <span className="px-2.5 py-1 rounded-xl bg-slate-950/55 backdrop-blur-md text-[10px] font-bold text-slate-200 border border-white/10 flex items-center gap-1 max-w-[55%] truncate">
                        <FolderOpen className="w-3 h-3 shrink-0" />
                        <span className="truncate">{bundle.course.folderName}</span>
                      </span>
                    )}
                  </div>

                  {/* السعر والخصم أسفل الغلاف */}
                  <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-2 text-white">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-200 min-w-0">
                      {metaParts.length > 0 ? (
                        <span className="truncate">{metaParts.join(' · ')}</span>
                      ) : (
                        <span className="text-slate-300">كورس عام</span>
                      )}
                    </div>

                    {bundle.course.isFree ? (
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-500/90 text-white text-xs font-black shrink-0">
                        مجاني
                      </span>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {priceInfo.isDiscountActive && (
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-slate-950 text-[10px] font-black flex items-center gap-0.5">
                            <Tag className="w-2.5 h-2.5" />-{priceInfo.discountPercent}%
                          </span>
                        )}
                        <span className="font-mono font-black text-base text-white">
                          {priceInfo.currentPrice}{' '}
                          <span className="text-[11px] font-bold text-slate-200">
                            {siteConfig.payments.currencySymbol}
                          </span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* محتوى البطاقة */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3
                      onClick={() => openCourseBuilder(bundle)}
                      className="text-base font-black text-[var(--text-primary)] leading-snug line-clamp-2 cursor-pointer group-hover:text-[var(--color-primary)] transition-colors"
                    >
                      {bundle.course.title}
                    </h3>
                    {(bundle.course.shortDescription || bundle.course.description) && (
                      <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                        {bundle.course.shortDescription || bundle.course.description}
                      </p>
                    )}

                    {/* شريط الإحصائيات المنظم */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] font-bold text-[var(--text-muted)]">
                      <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                        {sectionsCount} وحدات
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                        {lessonsCount} دروس
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                        {pagesCount} صفحات
                      </span>
                      {bundle.course.certificateEnabled && (
                        <span className="px-2 py-1 rounded-lg bg-amber-500/10 text-amber-500 flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          <span>شهادة</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* شريط الأزرار */}
                  <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openCourseBuilder(bundle)}
                        className="flex-1 px-4 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-transform active:scale-95"
                        style={{
                          background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                        }}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>إدارة وتحرير الكورس</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewBundle(bundle)}
                        className="p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--color-primary)] transition-colors"
                        title="معاينة كطالب"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => togglePublishCourse(bundle)}
                        className={`flex-1 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                          isPub
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 hover:bg-amber-500/20'
                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20'
                        }`}
                      >
                        {isPub ? 'إلغاء النشر' : 'نشر للطلاب'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportCrs(bundle)}
                        className="px-3 py-1.5 rounded-xl bg-purple-600/15 text-purple-500 hover:bg-purple-600/25 text-[11px] font-bold flex items-center gap-1"
                        title="تصدير بصيغة .crs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>.crs</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(bundle.course.id)}
                        className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10"
                        title="حذف الكورس"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showAiModal && (
        <AiCourseImportModal
          initialMode="course"
          onClose={() => setShowAiModal(false)}
          showToast={showToast}
          onImported={(summary) => {
            reloadAll();
            if (summary.courseId) {
              const found = studyAllStorage.getCourseBundleById(summary.courseId);
              if (found) openCourseBuilder(found);
            }
          }}
        />
      )}
    </div>
  );
};
