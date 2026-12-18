/**
 * @file ExamTaker.tsx
 * واجهة حل الامتحانات والاختبارات التفاعلية بوقت محدد وتصحيح فوري بأسلوب الوزارة
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { storage } from '../../services/storage';
import { studyAllStorage } from '../../services/studyAllStorage';
import { StudyAllExamRunner } from '../studyall/StudyAllExamRunner';
import { QuizSubmission } from '../../types';
import {
  Timer,
  CheckCircle2,
  XCircle,
  Award,
  ArrowLeft,
  Check
} from 'lucide-react';

export const ExamTaker: React.FC = () => {
  const {
    activeQuizId,
    activeCourseId,
    currentStudent,
    navigateToCoursePlayer,
    navigateTo,
  } = useApp();

  const studyAllExam = activeQuizId ? studyAllStorage.getExamById(activeQuizId) : undefined;

  if (studyAllExam) {
    return (
      <StudyAllExamRunner
        exam={studyAllExam}
        questions={studyAllStorage.getQuestions()}
        studentId={currentStudent?.id || null}
        studentName={currentStudent?.name || 'طالب'}
        isPreview={false}
        onClose={() => {
          if (activeCourseId) {
            navigateToCoursePlayer(activeCourseId);
          } else {
            navigateTo('student-dashboard');
          }
        }}
      />
    );
  }

  return <LegacyExamTaker />;
};

const LegacyExamTaker: React.FC = () => {
  const {
    activeQuizId,
    activeCourseId,
    quizzes,
    currentStudent,
    navigateToCoursePlayer,
    navigateTo,
    refreshStudents,
    showToast,
  } = useApp();

  const quiz = quizzes.find((q) => q.id === activeQuizId) || quizzes[0];

  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState((quiz?.durationMinutes || 15) * 60);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<QuizSubmission | null>(null);

  // تشغيل العداد التنازلي
  useEffect(() => {
    if (isSubmitted || timeLeftSeconds <= 0 || !quiz || quiz.questions.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSubmitted, timeLeftSeconds, quiz]);

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="py-20 text-center bg-[var(--bg-canvas)] min-h-[70vh] flex flex-col items-center justify-center px-4">
        <p className="text-sm text-[var(--text-muted)]">
          لا توجد أسئلة مضافة في هذا الاختبار حالياً.
        </p>
        <button
          onClick={() => navigateTo('courses')}
          className="mt-4 px-5 py-2.5 rounded-xl text-white text-xs font-bold"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          العودة للكورسات
        </button>
      </div>
    );
  }

  const currentQ = quiz.questions[currentQuestionIdx] || quiz.questions[0];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionIdx,
    }));
  };

  const handleSubmitExam = () => {
    if (isSubmitted) return;

    let earnedPoints = 0;
    let maxPoints = 0;

    quiz.questions.forEach((q) => {
      maxPoints += q.points;
      if (selectedAnswers[q.id] === q.correctOptionIndex) {
        earnedPoints += q.points;
      }
    });

    const percentage = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;
    const passThreshold = quiz.passingPercentage || 60;
    const passed = percentage >= passThreshold;

    const submission: QuizSubmission = {
      id: `sub-${Date.now()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      studentId: currentStudent?.id || 'student-demo',
      studentName: currentStudent?.name || 'طالب زائر',
      answers: selectedAnswers,
      score: earnedPoints,
      maxScore: maxPoints,
      percentage,
      passed,
      submittedAt: new Date().toISOString(),
    };

    if (currentStudent) {
      storage.recordQuizSubmission(submission);
      refreshStudents();
    }
    setSubmissionResult(submission);
    setIsSubmitted(true);

    if (passed) {
      showToast(`تهانينا! نجحت في الامتحان بنسبة ${percentage}%`, 'success');
    } else {
      showToast(`حصلت على ${percentage}%، راجع نموذج الإجابة بالأسفل`, 'info');
    }
  };

  return (
    <div className="py-8 bg-[var(--bg-canvas)] min-h-screen transition-colors text-right">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        {/* رأس الامتحان والعداد الزمني */}
        <div className="bg-[var(--bg-surface)] rounded-3xl p-5 border border-[var(--border-subtle)] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--color-primary)] font-bold mb-1">
              <Award className="w-4 h-4" />
              <span>نظام الامتحانات الإلكترونية والتصحيح الفوري</span>
            </div>
            <h1 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
              {quiz.title}
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono font-bold text-sm ${
                timeLeftSeconds < 120
                  ? 'bg-rose-500/10 text-rose-500 border-rose-500/30 animate-pulse'
                  : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-subtle)]'
              }`}
            >
              <Timer className="w-4 h-4 text-[var(--color-primary)]" />
              <span>{isSubmitted ? 'تم التسليم' : formatTime(timeLeftSeconds)}</span>
            </div>

            <button
              onClick={() => {
                if (activeCourseId) {
                  navigateToCoursePlayer(activeCourseId);
                } else {
                  navigateTo('student-dashboard');
                }
              }}
              className="text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1"
            >
              <span>العودة للدرس</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {isSubmitted && submissionResult ? (
          /* بطاقة النتيجة والتصحيح التلقائي */
          <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] shadow-lg space-y-6">
            <div className="text-center space-y-2">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                  submissionResult.passed
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-rose-500/10 text-rose-500'
                }`}
              >
                {submissionResult.passed ? (
                  <CheckCircle2 className="w-10 h-10" />
                ) : (
                  <XCircle className="w-10 h-10" />
                )}
              </div>

              <h2 className="text-xl font-black text-[var(--text-primary)]">
                {submissionResult.passed
                  ? 'مبروك! لقد اجتزت الاختبار بنجاح'
                  : 'انتهى الاختبار — راجع التفسير بالأسفل وحاول مرة أخرى'}
              </h2>

              <div className="flex items-center justify-center gap-6 py-4">
                <div className="text-center">
                  <span className="text-2xl font-black font-mono text-[var(--text-primary)]">
                    {submissionResult.score} / {submissionResult.maxScore}
                  </span>
                  <span className="block text-xs text-[var(--text-muted)]">الدرجة المستحقة</span>
                </div>
                <div className="h-8 w-px bg-[var(--border-subtle)]" />
                <div className="text-center">
                  <span
                    className="text-2xl font-black font-mono"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    %{submissionResult.percentage}
                  </span>
                  <span className="block text-xs text-[var(--text-muted)]">النسبة المئوية</span>
                </div>
              </div>
            </div>

            {/* مراجعة كافة الأسئلة */}
            <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
              <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                نموذج الإجابة والتفسير العلمي:
              </h3>

              {quiz.questions.map((q, idx) => {
                const studentAns = selectedAnswers[q.id];
                const isCorrect = studentAns === q.correctOptionIndex;

                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-2xl border text-xs space-y-3 ${
                      isCorrect
                        ? 'border-emerald-500/30 bg-emerald-500/5'
                        : 'border-rose-500/30 bg-rose-500/5'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-bold text-[var(--text-primary)]">
                        س {idx + 1}: {q.text}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-bold shrink-0 ${
                          isCorrect ? 'text-emerald-500' : 'text-rose-500'
                        }`}
                      >
                        {isCorrect ? `+${q.points} درجات` : '0 درجات'}
                      </span>
                    </div>

                    {q.codeBlock && (
                      <pre
                        className="p-3 rounded-xl bg-slate-950 text-sky-300 font-mono text-xs overflow-x-auto"
                        dir="ltr"
                      >
                        {q.codeBlock}
                      </pre>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isStudentChoice = studentAns === optIdx;
                        const isCorrectChoice = q.correctOptionIndex === optIdx;

                        return (
                          <div
                            key={optIdx}
                            className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                              isCorrectChoice
                                ? 'border-emerald-500 bg-emerald-500/15 text-[var(--text-primary)] font-bold'
                                : isStudentChoice
                                ? 'border-rose-500 bg-rose-500/15 text-rose-500 line-through'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                            }`}
                          >
                            <span>{opt}</span>
                            {isCorrectChoice && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                          </div>
                        );
                      })}
                    </div>

                    {q.explanation && (
                      <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                        <span className="font-bold text-[var(--color-primary)] block mb-0.5">
                          توضيح {siteConfig.teacher.name}:
                        </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 flex items-center justify-center gap-4">
              <button
                onClick={() => {
                  if (activeCourseId) {
                    navigateToCoursePlayer(activeCourseId);
                  } else {
                    navigateTo('student-dashboard');
                  }
                }}
                className="px-6 py-2.5 rounded-xl text-white text-xs font-bold"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                العودة للدرس ومتابعة التعلم
              </button>
            </div>
          </div>
        ) : (
          /* واجهة حل السؤال الحالي */
          <div className="bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)] shadow-sm space-y-6">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] border-b border-[var(--border-subtle)] pb-3">
              <span>
                السؤال {currentQuestionIdx + 1} من {quiz.questions.length}
              </span>
              <span className="font-mono">{currentQ.points} درجات</span>
            </div>

            <div className="space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] leading-relaxed">
                {currentQ.text}
              </h2>

              {currentQ.codeBlock && (
                <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 p-4">
                  <pre className="text-sky-300 font-mono text-xs leading-relaxed overflow-x-auto" dir="ltr">
                    {currentQ.codeBlock}
                  </pre>
                </div>
              )}

              <div className="space-y-2.5 pt-2">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswers[currentQ.id] === optIdx;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(optIdx)}
                      className={`w-full p-4 rounded-2xl border text-right text-xs sm:text-sm font-bold transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--text-primary)] shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{opt}</span>
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                            : 'border-[var(--border-subtle)]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <button
                disabled={currentQuestionIdx === 0}
                onClick={() => setCurrentQuestionIdx((p) => Math.max(0, p - 1))}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40"
              >
                السؤال السابق
              </button>

              <div className="flex items-center gap-1.5 overflow-x-auto max-w-[200px] sm:max-w-none">
                {quiz.questions.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentQuestionIdx(i)}
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-colors ${
                      i === currentQuestionIdx
                        ? 'text-white'
                        : selectedAnswers[quiz.questions[i].id] !== undefined
                        ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/40'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                    }`}
                    style={
                      i === currentQuestionIdx
                        ? { backgroundColor: 'var(--color-primary)' }
                        : undefined
                    }
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              {currentQuestionIdx < quiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIdx((p) => p + 1)}
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  السؤال التالي
                </button>
              ) : (
                <button
                  onClick={handleSubmitExam}
                  className="px-5 py-2 rounded-xl text-white text-xs font-bold shadow-md"
                  style={{ backgroundColor: 'var(--color-accent)' }}
                >
                  تسليم الامتحان والتصحيح
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
