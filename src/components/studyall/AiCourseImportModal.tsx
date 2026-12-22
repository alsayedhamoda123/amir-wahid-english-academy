/**
 * @file AiCourseImportModal.tsx
 * نافذة إنشاء كورس كامل أو امتحان مستقل بالذكاء الاصطناعي عبر (برومبت مخصص ← نسخ ← لصق/رفع JSON ← إنشاء تلقائي).
 * تدعم الوضع الفاتح والداكن بالكامل و RTL عربي 100%.
 */

import React, { useMemo, useRef, useState } from 'react';
import { siteConfig } from '../../config/site';
import {
  AiBuilderMode,
  AiPromptConfig,
  CommittedAiImportSummary,
  ParsedAiImportResult,
  buildSampleTemplateJson,
  commitAiImportResult,
  generateAiPrompt,
  parseAndValidateAiJson,
} from '../../lib/studyall/aiCourseImport';
import type { CourseDripMode } from '../../types';
import type { ExamMode } from '../../types/studyall';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  FileQuestion,
  Sparkles,
  Tag,
  Ticket,
  Upload,
  X,
} from 'lucide-react';

interface AiCourseImportModalProps {
  initialMode: AiBuilderMode;
  onClose: () => void;
  onImported: (summary: CommittedAiImportSummary) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const AiCourseImportModal: React.FC<AiCourseImportModalProps> = ({
  initialMode,
  onClose,
  onImported,
  showToast,
}) => {
  const [step, setStep] = useState<'prompt' | 'import' | 'preview'>('prompt');
  const [mode, setMode] = useState<AiBuilderMode>(initialMode);

  // إعدادات البرومبت (العنوان يضعه الذكاء الاصطناعي داخل ملف JSON نفسه)
  const [subject, setSubject] = useState('');
  const [gradeLabel, setGradeLabel] = useState('');
  const [level, setLevel] = useState<'مبتدئ' | 'متوسط' | 'متقدم'>('مبتدئ');
  const [isFree, setIsFree] = useState(false);
  const [priceSuggestion, setPriceSuggestion] = useState(300);
  const [sectionsCount, setSectionsCount] = useState(3);
  const [lessonsPerSection, setLessonsPerSection] = useState(3);
  const [questionsCount, setQuestionsCount] = useState(initialMode === 'exam' ? 10 : 8);
  const [examMode, setExamMode] = useState<ExamMode>('EXAM');
  const [examDurationMinutes, setExamDurationMinutes] = useState(30);
  const [includeDiscount, setIncludeDiscount] = useState(true);
  const [includeCoupons, setIncludeCoupons] = useState(true);
  const [includeExam, setIncludeExam] = useState(true);
  const [includeForm, setIncludeForm] = useState(true);
  const [certificateEnabled, setCertificateEnabled] = useState(true);
  const [dripMode, setDripMode] = useState<CourseDripMode>('all');
  const [extraInstructions, setExtraInstructions] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // خطوة الاستيراد
  const [rawJson, setRawJson] = useState('');
  const [parsedResult, setParsedResult] = useState<ParsedAiImportResult | null>(null);
  const [isCommitting, setIsCommitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const subjectSuggestions = [
    siteConfig.teacher.subject,
    'اللغة الإنجليزية',
    'القواعد (Grammar)',
    'المفردات (Vocabulary)',
    'الصوتيات (Phonics)',
    'القراءة والكتابة',
    'الرياضيات',
    'الفيزياء',
    'الكيمياء',
    'الأحياء',
    'اللغة العربية',
    'اللغة الإنجليزية',
    'التاريخ والجغرافيا',
    'تطوير الذات والمهارات',
  ].filter(Boolean);

  const resolvedGradeId = useMemo(() => {
    const clean = gradeLabel.trim();
    if (!clean) return '';
    const match = siteConfig.grades.find((g) => g.shortTitle === clean || g.title === clean);
    return match ? match.id : clean;
  }, [gradeLabel]);

  const promptConfig: AiPromptConfig = useMemo(
    () => ({
      mode,
      topic: '',
      subject: subject.trim(),
      grade: resolvedGradeId,
      gradeLabel: gradeLabel.trim(),
      level,
      teacherName: siteConfig.teacher.name,
      isFree,
      priceSuggestion: Math.max(0, Number(priceSuggestion) || 0),
      sectionsCount: Math.max(1, Number(sectionsCount) || 1),
      lessonsPerSection: Math.max(1, Number(lessonsPerSection) || 1),
      questionsCount: Math.max(1, Number(questionsCount) || 1),
      examMode,
      examDurationMinutes: Math.max(5, Number(examDurationMinutes) || 15),
      includeDiscount,
      includeCoupons,
      includeExam,
      includeForm,
      certificateEnabled,
      dripMode,
      extraInstructions,
    }),
    [
      mode,
      subject,
      resolvedGradeId,
      gradeLabel,
      level,
      isFree,
      priceSuggestion,
      sectionsCount,
      lessonsPerSection,
      questionsCount,
      examMode,
      examDurationMinutes,
      includeDiscount,
      includeCoupons,
      includeExam,
      includeForm,
      certificateEnabled,
      dripMode,
      extraInstructions,
    ]
  );

  const generatedPrompt = useMemo(() => generateAiPrompt(promptConfig), [promptConfig]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedPrompt(true);
      showToast('تم نسخ البرومبت! الصقه في ChatGPT أو Gemini أو Claude لتحصل على كود JSON.', 'success');
      setTimeout(() => setCopiedPrompt(false), 2500);
    } catch {
      showToast('تعذر النسخ التلقائي، انسخ النص يدوياً من المربع.', 'info');
    }
  };

  const handleDownloadSample = () => {
    const sample = buildSampleTemplateJson(mode);
    const blob = new Blob([sample], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mode === 'exam' ? 'exam-template.json' : 'course-template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('تم تحميل قالب JSON نموذجي', 'info');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setRawJson(text);
      const res = parseAndValidateAiJson(text);
      setParsedResult(res);
      if (res.valid) {
        setStep('preview');
        showToast('تم فحص الملف بنجاح — راجع المعاينة ثم اضغط إنشاء تلقائي.', 'success');
      } else {
        showToast(res.errors[0] || 'الملف يحتوي على أخطاء في الصيغة', 'error');
      }
    } catch {
      showToast('تعذر قراءة الملف المختار', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleValidateJson = () => {
    const res = parseAndValidateAiJson(rawJson);
    setParsedResult(res);
    if (res.valid) {
      setStep('preview');
      showToast('تم التحقق من الكود بنجاح! جاهز للإنشاء التلقائي.', 'success');
    } else {
      showToast(res.errors[0] || 'يرجى تصحيح الأخطاء الموضحة بالأسفل', 'error');
    }
  };

  const handleCommit = () => {
    if (!parsedResult || !parsedResult.valid) return;
    setIsCommitting(true);
    try {
      const summary = commitAiImportResult(parsedResult);
      showToast(
        parsedResult.mode === 'course'
          ? `تم إنشاء كورس "${summary.courseTitle}" تلقائياً بالكامل!`
          : `تم إنشاء اختبار "${summary.examTitle}" تلقائياً بنجاح!`,
        'success'
      );
      onImported(summary);
      onClose();
    } catch (err: any) {
      showToast(err?.message || 'حدث خطأ أثناء حفظ البيانات', 'error');
    } finally {
      setIsCommitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-4xl bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-subtle)] shadow-2xl overflow-hidden text-right flex flex-col max-h-[92vh]">
        {/* رأس النافذة */}
        <div className="p-5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)] truncate">
                بناء كورس أو امتحان كامل بالذكاء الاصطناعي
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                جهّز البرومبت ← انسخه لأي ذكاء اصطناعي ← الصق أو ارفع ملف JSON ليُبنى الكورس تلقائياً
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* شريط الخطوات الثلاث */}
        <div className="grid grid-cols-3 gap-1.5 p-2 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] text-xs font-extrabold shrink-0">
          {(
            [
              { id: 'prompt', label: '1. تجهيز البرومبت' },
              { id: 'import', label: '2. لصق أو رفع JSON' },
              { id: 'preview', label: '3. المعاينة والإنشاء' },
            ] as const
          ).map((item) => {
            const isActive = step === item.id;
            const disabled = item.id === 'preview' && !parsedResult?.valid;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => setStep(item.id)}
                className={`py-2.5 px-2 rounded-xl transition-all disabled:opacity-40 ${
                  isActive
                    ? 'text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
                style={
                  isActive
                    ? {
                        background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                      }
                    : undefined
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* المحتوى القابل للتمرير */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {step === 'prompt' && (
            <div className="space-y-5">
              {/* نوع البناء */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('course')}
                  className={`p-3.5 rounded-2xl border-2 text-right transition-all flex items-center gap-3 ${
                    mode === 'course'
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  <BookOpen
                    className={`w-5 h-5 shrink-0 ${
                      mode === 'course' ? 'text-[var(--color-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <div>
                    <div className="text-xs sm:text-sm font-black text-[var(--text-primary)]">
                      كورس كامل بالإعدادات والأسئلة
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      السعر + الخصم + الكوبونات + الوحدات + الدروس + امتحان
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('exam')}
                  className={`p-3.5 rounded-2xl border-2 text-right transition-all flex items-center gap-3 ${
                    mode === 'exam'
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  <FileQuestion
                    className={`w-5 h-5 shrink-0 ${
                      mode === 'exam' ? 'text-[var(--color-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <div>
                    <div className="text-xs sm:text-sm font-black text-[var(--text-primary)]">
                      امتحان مستقل (.imt)
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      إعدادات الاختبار + أسئلة اختيار من متعدد + شرح الإجابات
                    </div>
                  </div>
                </button>
              </div>

              {/* البيانات الأساسية — مرنة بدون حقل عنوان إلزامي */}
              <div className="p-3.5 rounded-2xl bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20 text-xs text-[var(--text-primary)] leading-relaxed">
                الذكاء الاصطناعي هو من سيقترح <strong>العنوان والوصف وهيكل الكورس كاملاً</strong> داخل ملف الـ JSON. يمكنك اختيار المادة والمرحلة أو تركها فارغة أو كتابة أي تخصص آخر.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                    المادة / المجال (اختياري — حر)
                  </label>
                  <input
                    type="text"
                    list="ai-subject-options"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="اكتب أي مادة أو اتركه فارغاً..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                  <datalist id="ai-subject-options">
                    {subjectSuggestions.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                    المرحلة / الصف (اختياري — أو أخرى)
                  </label>
                  <input
                    type="text"
                    list="ai-grade-options"
                    value={gradeLabel}
                    onChange={(e) => setGradeLabel(e.target.value)}
                    placeholder="اتركه فارغاً ليكون عاماً أو اكتب المرحلة..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                  <datalist id="ai-grade-options">
                    {gradeSuggestions.map((g) => (
                      <option key={g} value={g} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                    المستوى
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as 'مبتدئ' | 'متوسط' | 'متقدم')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  >
                    <option value="مبتدئ">مبتدئ</option>
                    <option value="متوسط">متوسط</option>
                    <option value="متقدم">متقدم</option>
                  </select>
                </div>

                {mode === 'course' ? (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                        عدد الوحدات
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="12"
                        value={sectionsCount}
                        onChange={(e) => setSectionsCount(Number(e.target.value) || 1)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                        دروس لكل وحدة
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={lessonsPerSection}
                        onChange={(e) => setLessonsPerSection(Number(e.target.value) || 1)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                        عدد الأسئلة التفاعلية
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={questionsCount}
                        onChange={(e) => setQuestionsCount(Number(e.target.value) || 1)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                        وضع الاختبار
                      </label>
                      <select
                        value={examMode}
                        onChange={(e) => setExamMode(e.target.value as ExamMode)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                      >
                        <option value="EXAM">امتحان رسمي (EXAM)</option>
                        <option value="PRACTICE">تدريب (PRACTICE)</option>
                        <option value="TIMED_QUIZ">كويز موقوت (TIMED_QUIZ)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                        عدد الأسئلة
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={questionsCount}
                        onChange={(e) => setQuestionsCount(Number(e.target.value) || 1)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                        المدة (دقيقة)
                      </label>
                      <input
                        type="number"
                        min="5"
                        max="180"
                        value={examDurationMinutes}
                        onChange={(e) => setExamDurationMinutes(Number(e.target.value) || 15)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* خيارات إضافية للكورس */}
              {mode === 'course' && (
                <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={!isFree}
                        onChange={() => setIsFree(false)}
                      />
                      <span>كورس مدفوع</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-emerald-500 cursor-pointer">
                      <input
                        type="radio"
                        checked={isFree}
                        onChange={() => setIsFree(true)}
                      />
                      <span>كورس مجاني</span>
                    </label>
                    {!isFree && (
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--text-muted)]">السعر المقترح:</span>
                        <input
                          type="number"
                          min="0"
                          value={priceSuggestion}
                          onChange={(e) => setPriceSuggestion(Number(e.target.value) || 0)}
                          className="w-24 px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono font-bold text-xs text-[var(--text-primary)]"
                        />
                        <span className="text-[var(--text-muted)]">
                          {siteConfig.payments.currencySymbol}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--text-muted)]">فتح الدروس:</span>
                      <select
                        value={dripMode}
                        onChange={(e) => setDripMode(e.target.value as CourseDripMode)}
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                      >
                        <option value="all">كلها مرة واحدة</option>
                        <option value="sequential">متسلسل بعد الإتمام</option>
                        <option value="days_after_enroll">مجدول بالأيام</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs font-bold text-[var(--text-primary)]">
                    {!isFree && (
                      <>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={includeDiscount}
                            onChange={(e) => setIncludeDiscount(e.target.checked)}
                            className="accent-[var(--color-primary)]"
                          />
                          <span>تضمين خصم مؤقت</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={includeCoupons}
                            onChange={(e) => setIncludeCoupons(e.target.checked)}
                            className="accent-[var(--color-primary)]"
                          />
                          <span>توليد كوبونات خصم</span>
                        </label>
                      </>
                    )}
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeExam}
                        onChange={(e) => setIncludeExam(e.target.checked)}
                        className="accent-[var(--color-primary)]"
                      />
                      <span>إرفاق امتحان شامل (.imt)</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeForm}
                        onChange={(e) => setIncludeForm(e.target.checked)}
                        className="accent-[var(--color-primary)]"
                      />
                      <span>إضافة نموذج تفاعلي / واجب</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={certificateEnabled}
                        onChange={(e) => setCertificateEnabled(e.target.checked)}
                        className="accent-[var(--color-primary)]"
                      />
                      <span>شهادة إتمام</span>
                    </label>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                  ملاحظات أو تفاصيل إضافية للذكاء الاصطناعي (اختياري)
                </label>
                <input
                  type="text"
                  value={extraInstructions}
                  onChange={(e) => setExtraInstructions(e.target.value)}
                  placeholder="مثال: اشرح بأسلوب مبسط مع أمثلة عملية وتمارين متدرجة الصعوبة..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                />
              </div>

              {/* معاينة البرومبت الجاهز */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-[var(--text-primary)]">
                    البرومبت الجاهز للنسخ:
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadSample}
                      className="px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-primary)] hover:border-[var(--color-primary)] flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>قالب JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="px-4 py-1.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    >
                      {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedPrompt ? 'تم النسخ!' : 'نسخ البرومبت'}</span>
                    </button>
                  </div>
                </div>
                <textarea
                  readOnly
                  rows={8}
                  value={generatedPrompt}
                  dir="auto"
                  className="w-full p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] leading-relaxed font-mono text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 'import' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-black text-[var(--text-primary)]">
                    الصق كود JSON الناتج من الذكاء الاصطناعي أو ارفع ملف .json
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    يتم تنظيف علامات ```json تلقائياً واستخراج المحتوى والتحقق من صحته قبل الإنشاء.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,.txt"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5"
                  >
                    <Upload className="w-4 h-4 text-[var(--color-primary)]" />
                    <span>رفع ملف .json</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRawJson(buildSampleTemplateJson(mode));
                      showToast('تم تحميل مثال جاهز للتجربة', 'info');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1.5"
                  >
                    <FileJson className="w-4 h-4" />
                    <span>تجربة مثال</span>
                  </button>
                </div>
              </div>

              <textarea
                rows={13}
                value={rawJson}
                onChange={(e) => setRawJson(e.target.value)}
                dir="ltr"
                placeholder='{"type": "course", "course": {...}, "sections": [...], "questions": [...]}'
                className="w-full p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[var(--color-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none"
              />

              {parsedResult && parsedResult.errors.length > 0 && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500 space-y-1">
                  <div className="font-black flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>أخطاء تمنع الاستيراد:</span>
                  </div>
                  {parsedResult.errors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 'preview' && parsedResult && parsedResult.valid && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                <div>
                  <div className="text-sm font-black text-[var(--text-primary)]">
                    الملف جاهز للإنشاء التلقائي بالكامل!
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {parsedResult.mode === 'course'
                      ? `سيتم إنشاء كورس "${parsedResult.courseBundle?.course.title}" كمسودة يمكنك تعديلها ونشرها في أي وقت.`
                      : `سيتم إنشاء امتحان "${parsedResult.exams[0]?.title}" جاهزاً للتحرير والتصدير بصيغة .imt.`}
                  </div>
                </div>
              </div>

              {/* إحصائيات ما سيتم إنشاؤه */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {parsedResult.mode === 'course' && (
                  <>
                    <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center">
                      <div className="text-xl font-black font-mono text-[var(--color-primary)]">
                        {parsedResult.stats.sectionsCount}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] font-bold">وحدة</div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center">
                      <div className="text-xl font-black font-mono text-[var(--color-primary)]">
                        {parsedResult.stats.lessonsCount}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] font-bold">درس</div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center">
                      <div className="text-xl font-black font-mono text-[var(--color-secondary)]">
                        {parsedResult.stats.pagesCount}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] font-bold">صفحة ({parsedResult.stats.blocksCount} بلوك)</div>
                    </div>
                  </>
                )}
                <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center">
                  <div className="text-xl font-black font-mono text-emerald-500">
                    {parsedResult.stats.questionsCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] font-bold">سؤال تفاعلي</div>
                </div>
                {parsedResult.stats.examsCount > 0 && (
                  <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center">
                    <div className="text-xl font-black font-mono text-purple-500">
                      {parsedResult.stats.examsCount}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] font-bold">امتحان (.imt)</div>
                  </div>
                )}
                {parsedResult.stats.couponsCount > 0 && (
                  <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center">
                    <div className="text-xl font-black font-mono text-amber-500">
                      {parsedResult.stats.couponsCount}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] font-bold">كوبون خصم</div>
                  </div>
                )}
              </div>

              {/* تفاصيل الكورس أو الامتحان */}
              {parsedResult.mode === 'course' && parsedResult.courseBundle && (
                <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-black text-sm text-[var(--text-primary)]">
                      {parsedResult.courseBundle.course.title}
                    </span>
                    <span className="font-mono font-black text-[var(--color-accent)]">
                      {parsedResult.courseBundle.course.isFree
                        ? 'مجاني'
                        : `${parsedResult.courseBundle.course.price} ${siteConfig.payments.currencySymbol}`}
                    </span>
                  </div>
                  {parsedResult.courseBundle.course.discountPrice != null && (
                    <div className="flex items-center gap-2 text-amber-500 font-bold">
                      <Tag className="w-3.5 h-3.5" />
                      <span>
                        خصم مؤقت: {parsedResult.courseBundle.course.discountPrice}{' '}
                        {siteConfig.payments.currencySymbol} (
                        {parsedResult.courseBundle.course.discountLabel || 'عرض محدود'})
                      </span>
                    </div>
                  )}
                  {parsedResult.coupons.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Ticket className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                      {parsedResult.coupons.map((c) => (
                        <span
                          key={c.id}
                          className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono font-bold"
                        >
                          {c.code} ({c.type === 'percent' ? `${c.value}%` : `${c.value} ${siteConfig.payments.currencySymbol}`})
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1">
                    {parsedResult.courseBundle.sections.map((s) => (
                      <div key={s.section.id} className="text-[var(--text-muted)]">
                        <span className="font-bold text-[var(--text-primary)]">
                          • {s.section.title}
                        </span>{' '}
                        ({s.lessons.length} دروس)
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {parsedResult.warnings.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400 space-y-1">
                  <div className="font-extrabold">تنبيهات بسيطة (لن تمنع الإنشاء):</div>
                  {parsedResult.warnings.map((w, idx) => (
                    <div key={idx}>• {w}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* الشريط السفلي للإجراءات */}
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={
              step === 'prompt'
                ? onClose
                : step === 'import'
                ? () => setStep('prompt')
                : () => setStep('import')
            }
            className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
          >
            {step === 'prompt' ? 'إغلاق' : 'الخطوة السابقة'}
          </button>

          {step === 'prompt' && (
            <button
              type="button"
              onClick={() => setStep('import')}
              className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-2 shadow-sm"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              <span>لديّ كود JSON — التالي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          {step === 'import' && (
            <button
              type="button"
              onClick={handleValidateJson}
              className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-2 shadow-sm"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>فحص ومعاينة الكود</span>
            </button>
          )}

          {step === 'preview' && parsedResult?.valid && (
            <button
              type="button"
              disabled={isCommitting}
              onClick={handleCommit}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-2 shadow-md disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isCommitting
                  ? 'جاري الإنشاء...'
                  : parsedResult.mode === 'course'
                  ? 'إنشاء الكورس تلقائياً الآن'
                  : 'إنشاء الامتحان تلقائياً الآن'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
