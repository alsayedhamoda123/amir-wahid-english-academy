/**
 * @file StudyAllExamStudio.tsx
 * لوحة إنشاء وإدارة الاختبارات المنفصلة المتوافقة 100% مع ImtFileEngine.ts (.imt) و SAEF:
 * - تبويبات فلترة (الكل / امتحان / تدريب) + بحث + مجلدات
 * - استيراد .imt (Base64 الرسمي أو ZIP) مع Upsert تلقائي بالـ globalId
 * - استيراد نصي SAEF سريع
 * - تصدير .imt مسطّح مشفّر بـ AES-256-CBC بمفتاح Study All المطابق بايت-لبايت
 * - مشاركة / نسخ ملخص الاختبار ومعرّفه
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  ExamMode,
  ImtQuestion,
  ReviewUnlockMode,
  StudyAllExamEntity,
  makeUuid,
} from '../../types/studyall';
import { siteConfig } from '../../config/site';
import { studyAllStorage } from '../../services/studyAllStorage';
import { ExamCrypto } from '../../lib/studyall/ExamCrypto';
import { exportAndDownloadExamImt } from '../../lib/studyall/ImtExporter';
import { importExamFromImt } from '../../lib/studyall/ImtImporter';
import { parseSaefText } from '../../lib/studyall/saefParser';
import { QuestionEditorModal } from './QuestionEditorModal';
import { ContentBlockRenderer } from './ContentBlockRenderer';
import { StudyAllExamRunner } from './StudyAllExamRunner';
import { AiCourseImportModal } from './AiCourseImportModal';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Download,
  Edit3,
  Eye,
  FileQuestion,
  FileText,
  Globe,
  Lock,
  Plus,
  Save,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface StudyAllExamStudioProps {
  onExamsSynced: () => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const StudyAllExamStudio: React.FC<StudyAllExamStudioProps> = ({
  onExamsSynced,
  showToast,
}) => {
  const [exams, setExams] = useState<StudyAllExamEntity[]>(() => studyAllStorage.getExams());
  const [questions, setQuestions] = useState<ImtQuestion[]>(() => studyAllStorage.getQuestions());

  const [modeFilter, setModeFilter] = useState<'all' | 'EXAM' | 'PRACTICE'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');

  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [previewExam, setPreviewExam] = useState<StudyAllExamEntity | null>(null);
  const [questionModal, setQuestionModal] = useState<{ editing: ImtQuestion | null } | null>(null);
  const [passwordDraft, setPasswordDraft] = useState('');

  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState(siteConfig.teacher.subject || 'اللغة الإنجليزية');
  const [newMode, setNewMode] = useState<ExamMode>('EXAM');
  const [newDuration, setNewDuration] = useState('30');
  const [newTotalScore, setNewTotalScore] = useState('100');

  const [showSaefModal, setShowSaefModal] = useState(false);
  const [saefText, setSaefText] = useState('');

  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const activeExam = useMemo(
    () => exams.find((e) => e.globalId === activeExamId) || null,
    [exams, activeExamId]
  );

  const questionsMap = useMemo(() => {
    const map: Record<string, ImtQuestion> = {};
    questions.forEach((q) => {
      map[q.globalId] = q;
    });
    return map;
  }, [questions]);

  const availableFolders = useMemo(() => {
    const set = new Set<string>();
    exams.forEach((e) => {
      if (e.folderName?.trim()) set.add(e.folderName.trim());
    });
    return Array.from(set);
  }, [exams]);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exams.filter((e) => {
      if (modeFilter === 'EXAM' && e.mode === 'PRACTICE') return false;
      if (modeFilter === 'PRACTICE' && e.mode !== 'PRACTICE') return false;
      if (folderFilter !== 'all' && (e.folderName || '') !== folderFilter) return false;
      if (q) {
        const hay = `${e.title} ${e.subject} ${e.description} ${e.folderName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [exams, modeFilter, folderFilter, searchQuery]);

  const reloadAll = () => {
    setExams(studyAllStorage.getExams());
    setQuestions(studyAllStorage.getQuestions());
    onExamsSynced();
  };

  const commitExam = (exam: StudyAllExamEntity) => {
    studyAllStorage.saveExam(exam);
    reloadAll();
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast('يرجى كتابة عنوان الاختبار', 'error');
      return;
    }
    const now = Date.now();
    const exam: StudyAllExamEntity = {
      id: `exam-${now}`,
      globalId: makeUuid(),
      title: newTitle.trim(),
      description: '',
      subject: newSubject.trim() || siteConfig.teacher.subject,
      grade: 'sec1',
      authorName: siteConfig.teacher.name,
      durationMinutes: Math.max(1, Number(newDuration) || 30),
      totalScore: Math.max(1, Number(newTotalScore) || 100),
      passingPercentage: 50,
      mode: newMode,
      isOfficial: newMode === 'EXAM',
      availableFrom: null,
      availableUntil: null,
      maxAttempts: newMode === 'PRACTICE' ? 0 : 3,
      reviewUnlockMode: 'IMMEDIATE',
      reviewUnlockValue: 0,
      showScoreImmediately: true,
      randomizeQuestions: false,
      randomizeOptions: false,
      showResultImmediately: true,
      passwordHash: null,
      isPublished: false,
      tags: [],
      questionGlobalIds: [],
      createdAt: now,
      updatedAt: now,
    };
    commitExam(exam);
    setNewTitle('');
    setShowNewForm(false);
    setActiveExamId(exam.globalId);
    showToast('تم إنشاء الاختبار — أضف الأسئلة أو صدّره بصيغة .imt!', 'success');
  };

  const handleImportImt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    try {
      const res = await importExamFromImt(file);
      const existed = Boolean(studyAllStorage.getExamById(res.exam.globalId));
      studyAllStorage.saveQuestionsBulk(res.questions);
      studyAllStorage.saveExam(res.exam);
      reloadAll();
      setActiveExamId(res.exam.globalId);
      showToast(
        `${existed ? 'تم تحديث الاختبار الموجود' : 'تم استيراد اختبار'} "${res.exam.title}" بنجاح (${res.questions.length} سؤال)!`,
        'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'فشل استيراد ملف .imt', 'error');
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  const handleImportSaef = () => {
    try {
      const res = parseSaefText(saefText, siteConfig.teacher.name);
      studyAllStorage.saveQuestionsBulk(res.questions);
      studyAllStorage.saveExam(res.exam);
      reloadAll();
      setShowSaefModal(false);
      setSaefText('');
      setActiveExamId(res.exam.globalId);
      showToast(
        `تم استيراد "${res.exam.title}" بصيغة SAEF (${res.questions.length} سؤال)!`,
        'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'تعذر قراءة نص SAEF', 'error');
    }
  };

  const handleExportImt = async (exam: StudyAllExamEntity) => {
    const examQuestions = exam.questionGlobalIds
      .map((id) => questionsMap[id])
      .filter((q): q is ImtQuestion => Boolean(q));
    setIsExporting(true);
    try {
      const res = await exportAndDownloadExamImt(exam, examQuestions);
      showToast(
        `تم تصدير "${res.filename}" بصيغة Study All الرسمية (${res.questionCount} سؤال، ${res.assetCount} صورة مضمّنة)!`,
        'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'حدث خطأ أثناء تصدير ملف .imt', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareExam = async (exam: StudyAllExamEntity) => {
    const shareText = `اختبار: ${exam.title}\nالمادة: ${exam.subject}\nالمدة: ${exam.durationMinutes} دقيقة\nعدد الأسئلة: ${exam.questionGlobalIds.length}\nالمعرّف: ${exam.globalId}`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast('تم نسخ بيانات ومعرّف الاختبار للمشاركة!', 'success');
        return;
      }
    } catch {
      // fallback below
    }
    showToast(`معرّف الاختبار: ${exam.globalId}`, 'info');
  };

  const handleApplyPassword = async () => {
    if (!activeExam) return;
    if (!passwordDraft.trim()) {
      commitExam({ ...activeExam, passwordHash: null });
      showToast('تمت إزالة كلمة مرور الاختبار', 'info');
      return;
    }
    const hash = await ExamCrypto.sha256Hex(passwordDraft.trim());
    commitExam({ ...activeExam, passwordHash: hash });
    setPasswordDraft('');
    showToast('تم حفظ وتشفير كلمة مرور الاختبار بـ SHA-256 بنجاح', 'success');
  };

  const reorderQuestionInExam = (fromIdx: number, toIdx: number) => {
    if (!activeExam || toIdx < 0 || toIdx >= activeExam.questionGlobalIds.length) return;
    const copy = [...activeExam.questionGlobalIds];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    commitExam({ ...activeExam, questionGlobalIds: copy });
  };

  if (previewExam) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg-canvas)]">
        <StudyAllExamRunner
          exam={previewExam}
          questions={questions}
          isPreview={true}
          onClose={() => setPreviewExam(null)}
        />
      </div>
    );
  }

  // محرر الاختبار المنفصل
  if (activeExam) {
    const examQuestions = activeExam.questionGlobalIds
      .map((id) => questionsMap[id])
      .filter((q): q is ImtQuestion => Boolean(q));

    return (
      <div className="space-y-6">
        <div className="bg-[var(--bg-surface)] rounded-3xl p-5 border-2 border-[var(--color-primary)]/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveExamId(null)}
              className="p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                    activeExam.isPublished
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  {activeExam.isPublished ? 'منشور للطلاب' : 'مسودة'}
                </span>
                <span className="text-[11px] text-[var(--text-muted)] font-mono">
                  {examQuestions.length} سؤال · .imt Compatible
                </span>
              </div>
              <h2 className="text-lg font-black text-[var(--text-primary)] truncate">
                {activeExam.title}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleShareExam(activeExam)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5 text-[var(--color-primary)]" />
              <span>مشاركة</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewExam(activeExam)}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-[var(--color-primary)]" />
              <span>معاينة</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleExportImt(activeExam)}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'جاري التصدير...' : 'تصدير .imt'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                commitExam({ ...activeExam, isPublished: !activeExam.isPublished });
                showToast(
                  !activeExam.isPublished
                    ? 'تم نشر الاختبار وإتاحته للطلاب!'
                    : 'تم تحويل الاختبار لمسودة.',
                  'success'
                );
              }}
              className={`px-4 py-2 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5 ${
                activeExam.isPublished ? 'bg-amber-600' : 'bg-emerald-600'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{activeExam.isPublished ? 'إلغاء النشر' : 'نشر الاختبار'}</span>
            </button>
          </div>
        </div>

        {/* إعدادات الاختبار */}
        <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] space-y-4">
          <h3 className="text-sm font-black text-[var(--text-primary)]">
            إعدادات الاختبار والوقت والمراجعة والأمان
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                عنوان الاختبار
              </label>
              <input
                type="text"
                value={activeExam.title}
                onChange={(e) => commitExam({ ...activeExam, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                المادة
              </label>
              <input
                type="text"
                value={activeExam.subject}
                onChange={(e) => commitExam({ ...activeExam, subject: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                المجلد
              </label>
              <input
                type="text"
                value={activeExam.folderName || ''}
                onChange={(e) => commitExam({ ...activeExam, folderName: e.target.value })}
                placeholder="مثال: مراجعات نهائية"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                وضع الاختبار (mode)
              </label>
              <select
                value={activeExam.mode}
                onChange={(e) =>
                  commitExam({ ...activeExam, mode: e.target.value as ExamMode })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              >
                <option value="EXAM">امتحان رسمي (EXAM)</option>
                <option value="PRACTICE">تدريب مفتوح (PRACTICE)</option>
                <option value="TIMED_QUIZ">كويز موقوت (TIMED_QUIZ)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                المدة (دقيقة)
              </label>
              <input
                type="number"
                min="1"
                value={activeExam.durationMinutes}
                onChange={(e) =>
                  commitExam({
                    ...activeExam,
                    durationMinutes: Math.max(1, Number(e.target.value) || 15),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                الدرجة الكلية
              </label>
              <input
                type="number"
                min="1"
                value={activeExam.totalScore}
                onChange={(e) =>
                  commitExam({
                    ...activeExam,
                    totalScore: Math.max(1, Number(e.target.value) || 100),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                عدد المحاولات (0 = مفتوح)
              </label>
              <input
                type="number"
                min="0"
                value={activeExam.maxAttempts}
                onChange={(e) =>
                  commitExam({
                    ...activeExam,
                    maxAttempts: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                فتح المراجعة (reviewUnlockMode)
              </label>
              <select
                value={activeExam.reviewUnlockMode || 'IMMEDIATE'}
                onChange={(e) =>
                  commitExam({
                    ...activeExam,
                    reviewUnlockMode: e.target.value as ReviewUnlockMode,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              >
                <option value="IMMEDIATE">فوري بعد التسليم</option>
                <option value="AFTER_DATE">بعد تاريخ محدد</option>
                <option value="AFTER_DAYS">بعد عدد أيام</option>
                <option value="MANUAL">يدوي</option>
                <option value="NEVER">لا يُعرض</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                نسبة النجاح (%)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={activeExam.passingPercentage}
                onChange={(e) =>
                  commitExam({
                    ...activeExam,
                    passingPercentage: Math.min(100, Math.max(1, Number(e.target.value) || 50)),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                متاح من (availableFrom)
              </label>
              <input
                type="datetime-local"
                value={activeExam.availableFrom || ''}
                onChange={(e) =>
                  commitExam({ ...activeExam, availableFrom: e.target.value || null })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                متاح حتى (availableUntil)
              </label>
              <input
                type="datetime-local"
                value={activeExam.availableUntil || ''}
                onChange={(e) =>
                  commitExam({ ...activeExam, availableUntil: e.target.value || null })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-bold text-[var(--text-primary)]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeExam.randomizeQuestions}
                onChange={(e) =>
                  commitExam({ ...activeExam, randomizeQuestions: e.target.checked })
                }
                className="accent-blue-600"
              />
              <span>خلط ترتيب الأسئلة</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeExam.randomizeOptions}
                onChange={(e) =>
                  commitExam({ ...activeExam, randomizeOptions: e.target.checked })
                }
                className="accent-blue-600"
              />
              <span>خلط ترتيب الخيارات</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeExam.showScoreImmediately ?? activeExam.showResultImmediately}
                onChange={(e) =>
                  commitExam({
                    ...activeExam,
                    showScoreImmediately: e.target.checked,
                    showResultImmediately: e.target.checked,
                  })
                }
                className="accent-emerald-600"
              />
              <span>إظهار النتيجة والمراجعة فوراً</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(activeExam.isOfficial)}
                onChange={(e) => commitExam({ ...activeExam, isOfficial: e.target.checked })}
                className="accent-purple-600"
              />
              <span>امتحان رسمي (isOfficial)</span>
            </label>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold shrink-0">
              <Lock className="w-4 h-4 text-[var(--color-primary)]" />
              <span>
                {activeExam.passwordHash ? 'محمي بكلمة مرور (SHA-256)' : 'بدون كلمة مرور'}
              </span>
            </div>
            <input
              type="password"
              value={passwordDraft}
              onChange={(e) => setPasswordDraft(e.target.value)}
              placeholder="اكتب كلمة مرور جديدة (أو اتركها فارغة للإزالة)..."
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={handleApplyPassword}
              className="px-4 py-2 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>تطبيق كلمة المرور</span>
            </button>
          </div>
        </div>

        {/* قائمة الأسئلة */}
        <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-black text-[var(--text-primary)]">
              أسئلة الاختبار ({examQuestions.length})
            </h3>
            <button
              type="button"
              onClick={() => setQuestionModal({ editing: null })}
              className="px-4 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              <Plus className="w-4 h-4" />
              <span>إضافة سؤال جديد</span>
            </button>
          </div>

          {examQuestions.length === 0 ? (
            <div className="py-10 text-center rounded-2xl bg-[var(--bg-canvas)] border border-dashed border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              لا توجد أسئلة في هذا الاختبار حتى الآن — اضغط «إضافة سؤال جديد».
            </div>
          ) : (
            <div className="space-y-3">
              {examQuestions.map((q, idx) => (
                <div
                  key={q.globalId}
                  className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                    <span className="text-xs font-extrabold text-[var(--color-primary)]">
                      السؤال {idx + 1} · {q.points || 1} درجة
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => reorderQuestionInExam(idx, idx - 1)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === examQuestions.length - 1}
                        onClick={() => reorderQuestionInExam(idx, idx + 1)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuestionModal({ editing: q })}
                        className="p-1.5 rounded-lg text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          commitExam({
                            ...activeExam,
                            questionGlobalIds: activeExam.questionGlobalIds.filter(
                              (id) => id !== q.globalId
                            ),
                          })
                        }
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <ContentBlockRenderer blocks={q.blocks} questionsMap={questionsMap} compact />
                </div>
              ))}
            </div>
          )}
        </div>

        {questionModal && (
          <QuestionEditorModal
            initialQuestion={questionModal.editing}
            subject={activeExam.subject}
            onClose={() => setQuestionModal(null)}
            onSave={(savedQ) => {
              studyAllStorage.saveQuestion(savedQ);
              const nextIds = activeExam.questionGlobalIds.includes(savedQ.globalId)
                ? activeExam.questionGlobalIds
                : [...activeExam.questionGlobalIds, savedQ.globalId];
              commitExam({ ...activeExam, questionGlobalIds: nextIds });
              setQuestionModal(null);
              showToast('تم حفظ السؤال في الاختبار وبنك الأسئلة', 'success');
            }}
          />
        )}
      </div>
    );
  }

  // قائمة الاختبارات المستقلة
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-[var(--text-primary)]">
            الامتحانات المستقلة والتوافق مع Study All (.imt) ({exams.length})
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            تصدير واستيراد متوافق بايت-لبايت مع Study All (Base64 AES-256-CBC) + دعم استيراد نصوص SAEF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importRef}
            type="file"
            accept=".imt,.zip,.txt"
            className="hidden"
            onChange={handleImportImt}
          />
          <button
            type="button"
            onClick={() => setShowSaefModal(true)}
            className="px-3.5 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4 text-[var(--color-secondary)]" />
            <span>استيراد SAEF</span>
          </button>
          <button
            type="button"
            disabled={isImporting}
            onClick={() => importRef.current?.click()}
            className="px-4 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-2"
          >
            <Upload className="w-4 h-4 text-[var(--color-primary)]" />
            <span>{isImporting ? 'جاري الاستيراد...' : 'استيراد .imt'}</span>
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
            onClick={() => setShowNewForm(!showNewForm)}
            className="px-5 py-2.5 rounded-2xl text-white text-xs font-extrabold flex items-center gap-2 shadow-md"
            style={{
              background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
            }}
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء اختبار</span>
          </button>
        </div>
      </div>

      {/* نموذج إنشاء اختبار جديد */}
      {showNewForm && (
        <form
          onSubmit={handleCreateExam}
          className="bg-[var(--bg-surface)] rounded-3xl p-6 border-2 border-[var(--color-primary)]/40 space-y-4"
        >
          <h3 className="text-sm font-black text-[var(--text-primary)]">
            إنشاء اختبار مستقل جديد
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="عنوان الاختبار *"
              className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder="المادة"
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
            <select
              value={newMode}
              onChange={(e) => setNewMode(e.target.value as ExamMode)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
            >
              <option value="EXAM">امتحان (EXAM)</option>
              <option value="PRACTICE">تدريب (PRACTICE)</option>
            </select>
            <input
              type="number"
              min="1"
              value={newDuration}
              onChange={(e) => setNewDuration(e.target.value)}
              placeholder="المدة (دقيقة)"
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
            />
            <input
              type="number"
              min="1"
              value={newTotalScore}
              onChange={(e) => setNewTotalScore(e.target.value)}
              placeholder="الدرجة الكلية"
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--text-muted)]"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              إنشاء وإضافة الأسئلة
            </button>
          </div>
        </form>
      )}

      {/* شريط التبويبات والبحث والمجلدات */}
      {exams.length > 0 && (
        <div className="bg-[var(--bg-surface)] rounded-2xl p-3.5 border border-[var(--border-subtle)] flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[var(--bg-canvas)] p-1 rounded-xl border border-[var(--border-subtle)] shrink-0">
            {(
              [
                { id: 'all', label: `الكل (${exams.length})` },
                { id: 'EXAM', label: `امتحان (${exams.filter((e) => e.mode !== 'PRACTICE').length})` },
                { id: 'PRACTICE', label: `تدريب (${exams.filter((e) => e.mode === 'PRACTICE').length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  modeFilter === tab.id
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
              placeholder="ابحث باسم الاختبار أو المادة أو المجلد..."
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

      {exams.length === 0 ? (
        <div className="bg-[var(--bg-surface)] rounded-3xl p-12 text-center border border-dashed border-[var(--border-subtle)]">
          <FileQuestion className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-extrabold text-[var(--text-primary)]">
            لا يوجد اختبارات منفصلة حتى الآن
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            أنشئ اختباراً جديداً أو استورد ملف .imt من تطبيق Study All أو نصاً بصيغة SAEF.
          </p>
        </div>
      ) : filteredExams.length === 0 ? (
        <div className="bg-[var(--bg-surface)] rounded-3xl p-10 text-center border border-dashed border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          لا توجد اختبارات تطابق البحث أو الفلتر الحالي.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredExams.map((exam) => (
            <div
              key={exam.globalId}
              className="bg-[var(--bg-surface)] rounded-3xl p-5 border border-[var(--border-subtle)] hover:border-[var(--color-primary)] transition-all space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        exam.isPublished
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-amber-500/15 text-amber-500'
                      }`}
                    >
                      {exam.isPublished ? 'منشور' : 'مسودة'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        exam.mode === 'PRACTICE'
                          ? 'bg-cyan-500/15 text-cyan-500'
                          : 'bg-purple-500/15 text-purple-500'
                      }`}
                    >
                      {exam.mode === 'PRACTICE' ? 'تدريب' : 'امتحان'}
                    </span>
                    <span className="text-[11px] font-bold text-[var(--color-primary)]">
                      {exam.subject}
                    </span>
                    {exam.passwordHash && <Lock className="w-3.5 h-3.5 text-amber-500" />}
                  </div>
                  <h3 className="text-base font-extrabold text-[var(--text-primary)] mt-1">
                    {exam.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 font-mono">
                    {exam.questionGlobalIds.length} سؤال · {exam.durationMinutes} د · {exam.totalScore} درجة
                    {exam.folderName ? ` · ${exam.folderName}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setActiveExamId(exam.globalId)}
                  className="flex-1 px-3 py-2 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  style={{
                    background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                  }}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewExam(exam)}
                  className="px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>معاينة</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShareExam(exam)}
                  className="p-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                  title="مشاركة"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleExportImt(exam)}
                  className="px-3 py-2 rounded-xl bg-purple-600/15 text-purple-500 text-xs font-bold flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.imt</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    studyAllStorage.deleteExam(exam.globalId);
                    reloadAll();
                    showToast('تم حذف الاختبار', 'info');
                  }}
                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* نافذة استيراد نص SAEF */}
      {showSaefModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSaefModal(false)}
        >
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 className="text-base font-black text-[var(--text-primary)]">
                  استيراد اختبار من نص (SAEF)
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  استخدم الوسوم: EXAM: / SUBJECT: / QUESTION: / OPTION: / ANSWER: / EXPLANATION: / END_QUESTION
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSaefModal(false)}
                className="p-2 rounded-xl bg-[var(--bg-canvas)] text-[var(--text-muted)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={10}
              value={saefText}
              onChange={(e) => setSaefText(e.target.value)}
              dir="auto"
              placeholder={`EXAM: اختبار قواعد اللغة الإنجليزية\nSUBJECT: اللغة الإنجليزية\nQUESTION: She ___ to school every morning.\nOPTION: go\nOPTION: goes\nOPTION: going\nOPTION: gone\nANSWER: 2\nEXPLANATION: مع الفاعل المفرد الغائب She في المضارع البسيط نضيف للفعل s/es.\nEND_QUESTION`}
              className="w-full p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)] leading-relaxed"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaefModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--text-muted)]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleImportSaef}
                disabled={!saefText.trim()}
                className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold disabled:opacity-40"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                تحليل واستيراد الاختبار
              </button>
            </div>
          </div>
        </div>
      )}
      {showAiModal && (
        <AiCourseImportModal
          initialMode="exam"
          onClose={() => setShowAiModal(false)}
          showToast={showToast}
          onImported={(summary) => {
            reloadAll();
            if (summary.examGlobalId) {
              setActiveExamId(summary.examGlobalId);
            }
          }}
        />
      )}
    </div>
  );
};
