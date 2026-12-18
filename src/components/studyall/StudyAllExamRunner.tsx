/**
 * @file StudyAllExamRunner.tsx
 * مشغل الاختبارات المنفصلة للطلاب والمعاينة (مطابق لتجربة Study All)
 * يدعم:
 * - التحقق من كلمة مرور الاختبار (SHA-256 passwordHash)
 * - التحقق من تاريخ الإتاحة (availableFrom / availableUntil) وعدد المحاولات (maxAttempts)
 * - خلط الأسئلة وخلط الاختيارات
 * - عداد تنازلي وتسليم تلقائي
 * - عرض النتيجة والشرح (ContentBlockRenderer) عند تفعيل showResultImmediately
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ExamAttemptRecord,
  ImtQuestion,
  StudyAllExamEntity,
} from '../../types/studyall';
import { ExamCrypto } from '../../lib/studyall/ExamCrypto';
import { studyAllStorage } from '../../services/studyAllStorage';
import { ContentBlockRenderer } from './ContentBlockRenderer';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';

interface StudyAllExamRunnerProps {
  exam: StudyAllExamEntity;
  questions: ImtQuestion[];
  studentId?: string | null;
  studentName?: string;
  isPreview?: boolean;
  onClose?: () => void;
}

export const StudyAllExamRunner: React.FC<StudyAllExamRunnerProps> = ({
  exam,
  questions,
  studentId = null,
  studentName = 'طالب',
  isPreview = false,
  onClose,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [unlocked, setUnlocked] = useState(!exam.passwordHash || isPreview);

  const existingAttempts = useMemo(() => {
    if (isPreview || !studentId) return [];
    return studyAllStorage.getAttemptsForExam(exam.globalId, studentId);
  }, [exam.globalId, studentId, isPreview]);

  const now = Date.now();
  const notStartedYet =
    !isPreview && exam.availableFrom && new Date(exam.availableFrom).getTime() > now;
  const expired =
    !isPreview && exam.availableUntil && new Date(exam.availableUntil).getTime() < now;
  const reachedMaxAttempts =
    !isPreview && exam.maxAttempts > 0 && existingAttempts.length >= exam.maxAttempts;

  // إعداد الأسئلة مع دعم خلط الترتيب والاختيارات
  const preparedQuestions = useMemo(() => {
    const ordered = exam.questionGlobalIds
      .map((id) => questions.find((q) => q.globalId === id))
      .filter((q): q is ImtQuestion => Boolean(q));

    const list = exam.randomizeQuestions ? [...ordered].sort(() => Math.random() - 0.5) : ordered;

    return list.map((q) => {
      if (!exam.randomizeOptions) {
        return {
          ...q,
          displayOptions: q.options.map((blocks, idx) => ({ blocks, originalIndex: idx })),
        };
      }
      const shuffled = q.options
        .map((blocks, idx) => ({ blocks, originalIndex: idx }))
        .sort(() => Math.random() - 0.5);
      return { ...q, displayOptions: shuffled };
    });
  }, [exam.globalId, exam.randomizeQuestions, exam.randomizeOptions, questions]);

  const questionsMap = useMemo(() => {
    const map: Record<string, ImtQuestion> = {};
    questions.forEach((q) => {
      map[q.globalId] = q;
    });
    return map;
  }, [questions]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState((exam.durationMinutes || 15) * 60);
  const [submitted, setSubmitted] = useState(false);
  const [attemptResult, setAttemptResult] = useState<ExamAttemptRecord | null>(null);

  const handleSubmit = () => {
    if (submitted) return;
    let earnedPoints = 0;
    let maxPoints = 0;

    preparedQuestions.forEach((q) => {
      const pts = q.points || 1;
      maxPoints += pts;
      if (answers[q.globalId] === q.correctOptionIndex) {
        earnedPoints += pts;
      }
    });

    const pct = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;
    const scaledScore =
      exam.totalScore && maxPoints > 0
        ? Math.round((earnedPoints / maxPoints) * exam.totalScore * 10) / 10
        : earnedPoints;
    const passed = pct >= (exam.passingPercentage || 50);

    const record: ExamAttemptRecord = {
      id: `att-${Date.now()}`,
      examGlobalId: exam.globalId,
      examTitle: exam.title,
      studentId: studentId || 'preview',
      studentName: studentName || 'طالب',
      answers,
      score: scaledScore,
      totalScore: exam.totalScore || maxPoints,
      percentage: pct,
      passed,
      submittedAt: new Date().toISOString(),
      attemptNumber: existingAttempts.length + 1,
    };

    if (!isPreview && studentId) {
      studyAllStorage.saveAttempt(record);
    }
    setAttemptResult(record);
    setSubmitted(true);
  };

  useEffect(() => {
    if (!unlocked || submitted || notStartedYet || expired || reachedMaxAttempts) return;
    if (preparedQuestions.length === 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [unlocked, submitted, preparedQuestions.length, notStartedYet, expired, reachedMaxAttempts]);

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const hashed = await ExamCrypto.sha256Hex(passwordInput.trim());
    if (hashed === exam.passwordHash) {
      setUnlocked(true);
      setPasswordError('');
    } else {
      setPasswordError('كلمة مرور الاختبار غير صحيحة.');
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQ = preparedQuestions[currentIdx];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4 sm:p-8 text-right">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* رأس الاختبار */}
        <header className="bg-[var(--bg-surface)] rounded-3xl p-5 border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[var(--color-primary)]">
              <Award className="w-4 h-4" />
              <span>{exam.subject}</span>
              {isPreview && (
                <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 text-[10px]">
                  وضع المعاينة
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-black text-[var(--text-primary)] mt-0.5">
              {exam.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {unlocked && !submitted && !notStartedYet && !expired && !reachedMaxAttempts && (
              <div
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-mono text-sm font-black ${
                  secondsLeft < 60
                    ? 'bg-rose-500/10 text-rose-500 border-rose-500/30 animate-pulse'
                    : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                <Clock className="w-4 h-4 text-[var(--color-primary)]" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5"
              >
                {isPreview ? <X className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                <span>{isPreview ? 'إغلاق' : 'رجوع'}</span>
              </button>
            )}
          </div>
        </header>

        {/* شروط الدخول */}
        {notStartedYet ? (
          <div className="bg-[var(--bg-surface)] rounded-3xl p-10 text-center border border-[var(--border-subtle)] space-y-2">
            <Clock className="w-10 h-10 text-amber-500 mx-auto" />
            <h2 className="text-base font-black">لم يبدأ وقت الاختبار بعد</h2>
            <p className="text-xs text-[var(--text-muted)]">
              يُتاح الاختبار في: {new Date(exam.availableFrom!).toLocaleString('ar-EG')}
            </p>
          </div>
        ) : expired ? (
          <div className="bg-[var(--bg-surface)] rounded-3xl p-10 text-center border border-[var(--border-subtle)] space-y-2">
            <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h2 className="text-base font-black">انتهى موعد الاختبار</h2>
            <p className="text-xs text-[var(--text-muted)]">
              انتهت الإتاحة في: {new Date(exam.availableUntil!).toLocaleString('ar-EG')}
            </p>
          </div>
        ) : reachedMaxAttempts ? (
          <div className="bg-[var(--bg-surface)] rounded-3xl p-10 text-center border border-[var(--border-subtle)] space-y-2">
            <Lock className="w-10 h-10 text-amber-500 mx-auto" />
            <h2 className="text-base font-black">لقد استنفدت عدد المحاولات المسموح بها ({exam.maxAttempts})</h2>
          </div>
        ) : !unlocked ? (
          <form
            onSubmit={handleVerifyPassword}
            className="bg-[var(--bg-surface)] rounded-3xl p-8 border border-[var(--border-subtle)] max-w-md mx-auto text-center space-y-4"
          >
            <Lock className="w-10 h-10 text-[var(--color-primary)] mx-auto" />
            <h2 className="text-base font-black">هذا الاختبار محمي بكلمة مرور</h2>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="أدخل كلمة مرور الاختبار..."
              className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-center font-bold"
            />
            {passwordError && (
              <p className="text-xs font-bold text-rose-500">{passwordError}</p>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-xl text-white text-xs font-extrabold"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              دخول للاختبار
            </button>
          </form>
        ) : preparedQuestions.length === 0 ? (
          <div className="bg-[var(--bg-surface)] rounded-3xl p-10 text-center border border-dashed border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
            لا توجد أسئلة مضافة في هذا الاختبار حتى الآن.
          </div>
        ) : submitted && attemptResult ? (
          <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] space-y-6">
            {exam.showResultImmediately ? (
              <>
                <div className="text-center space-y-2">
                  {attemptResult.passed ? (
                    <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
                  ) : (
                    <XCircle className="w-14 h-14 text-rose-500 mx-auto" />
                  )}
                  <h2 className="text-xl font-black">
                    {attemptResult.passed ? 'مبروك! اجتزت الاختبار بنجاح' : 'لم تصل لنسبة النجاح المطلوبة'}
                  </h2>
                  <div className="flex items-center justify-center gap-6 py-3 font-mono">
                    <div>
                      <div className="text-2xl font-black">
                        {attemptResult.score} / {attemptResult.totalScore}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">الدرجة</div>
                    </div>
                    <div className="h-8 w-px bg-[var(--border-subtle)]" />
                    <div>
                      <div className="text-2xl font-black text-[var(--color-accent)]">
                        {attemptResult.percentage}%
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">النسبة</div>
                    </div>
                  </div>
                </div>

                {/* مراجعة الأسئلة والشرح */}
                <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
                  <h3 className="text-sm font-black">نموذج الإجابة والتفسير:</h3>
                  {preparedQuestions.map((q, idx) => {
                    const pickedOrigIdx = answers[q.globalId];
                    const isRight = pickedOrigIdx === q.correctOptionIndex;

                    return (
                      <div
                        key={q.globalId}
                        className={`p-4 rounded-2xl border space-y-3 ${
                          isRight
                            ? 'bg-emerald-500/5 border-emerald-500/30'
                            : 'bg-rose-500/5 border-rose-500/30'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-[var(--color-primary)]">
                          السؤال {idx + 1}
                        </div>
                        <ContentBlockRenderer blocks={q.blocks} questionsMap={questionsMap} compact />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((optBlocks, oIdx) => {
                            const isCorrectChoice = oIdx === q.correctOptionIndex;
                            const isPicked = oIdx === pickedOrigIdx;
                            return (
                              <div
                                key={oIdx}
                                className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                                  isCorrectChoice
                                    ? 'bg-emerald-500/15 border-emerald-500'
                                    : isPicked
                                    ? 'bg-rose-500/15 border-rose-500'
                                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                                }`}
                              >
                                <div className="flex-1">
                                  <ContentBlockRenderer
                                    blocks={optBlocks}
                                    questionsMap={questionsMap}
                                    compact
                                  />
                                </div>
                                {isCorrectChoice && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                              </div>
                            );
                          })}
                        </div>
                        {q.explanation && q.explanation.length > 0 && (
                          <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
                            <span className="font-bold text-[var(--color-primary)] block mb-1">الشرح:</span>
                            <ContentBlockRenderer
                              blocks={q.explanation}
                              questionsMap={questionsMap}
                              compact
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="text-center py-8 space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h2 className="text-lg font-black">تم تسليم إجاباتك بنجاح</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  سيتم إعلان النتيجة من قِبل المدرس.
                </p>
              </div>
            )}

            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setCurrentIdx(0);
                  setSecondsLeft((exam.durationMinutes || 15) * 60);
                  setSubmitted(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة الاختبار</span>
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  إنهاء والعودة
                </button>
              )}
            </div>
          </div>
        ) : (
          /* واجهة حل السؤال الحالي */
          <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] space-y-6 shadow-sm">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] border-b border-[var(--border-subtle)] pb-3">
              <span>
                السؤال {currentIdx + 1} من {preparedQuestions.length}
              </span>
              <span className="font-mono font-bold">{currentQ.points || 1} درجة</span>
            </div>

            <div dir={currentQ.isRtl ? 'rtl' : 'ltr'} className="space-y-5">
              <ContentBlockRenderer
                blocks={currentQ.blocks}
                questionsMap={questionsMap}
                compact
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.displayOptions.map((optItem, dispIdx) => {
                  const isSelected = answers[currentQ.globalId] === optItem.originalIndex;
                  return (
                    <button
                      key={dispIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQ.globalId]: optItem.originalIndex,
                        }))
                      }
                      className={`p-4 rounded-2xl border-2 text-right flex items-start gap-3 transition-all ${
                        isSelected
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--color-primary)]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                        }`}
                      >
                        {String.fromCharCode(65 + dispIdx)}
                      </span>
                      <div className="flex-1 text-right">
                        <ContentBlockRenderer
                          blocks={optItem.blocks}
                          questionsMap={questionsMap}
                          compact
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold disabled:opacity-40"
              >
                السابق
              </button>

              <div className="flex flex-wrap gap-1.5 justify-center">
                {preparedQuestions.map((q, i) => (
                  <button
                    key={q.globalId}
                    type="button"
                    onClick={() => setCurrentIdx(i)}
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-bold ${
                      i === currentIdx
                        ? 'bg-[var(--color-primary)] text-white'
                        : answers[q.globalId] !== undefined
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              {currentIdx < preparedQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  التالي
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold shadow-md"
                  style={{ backgroundColor: 'var(--color-accent)' }}
                >
                  تسليم الاختبار
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
