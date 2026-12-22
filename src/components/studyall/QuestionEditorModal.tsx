/**
 * @file QuestionEditorModal.tsx
 * محرر الأسئلة التفاعلية المتوافق مع ImtQuestion في Study All:
 * يدعم بناء رأس السؤال ببلوكات (نص / صورة)، والاختيارات ببلوكات (نص / صورة)، وتحديد الإجابة الصحيحة والشرح.
 */

import React, { useState } from 'react';
import {
  ContentBlock,
  ImtQuestion,
  makeUuid,
} from '../../types/studyall';
import { readFileAsDataUrl } from '../../lib/studyall/assetUtils';
import { Check, Image as ImageIcon, Plus, Save, Trash2, Upload, X } from 'lucide-react';

interface QuestionEditorModalProps {
  initialQuestion?: ImtQuestion | null;
  subject?: string;
  onSave: (question: ImtQuestion) => void;
  onClose: () => void;
}

export const QuestionEditorModal: React.FC<QuestionEditorModalProps> = ({
  initialQuestion,
  subject = 'اللغة الإنجليزية',
  onSave,
  onClose,
}) => {
  const [stemText, setStemText] = useState<string>(() => {
    const t = initialQuestion?.blocks?.find((b) => b.type === 'text');
    return t && t.type === 'text' ? t.text : '';
  });
  const [stemImageUrl, setStemImageUrl] = useState<string>(() => {
    const img = initialQuestion?.blocks?.find((b) => b.type === 'image');
    return img && img.type === 'image' ? img.url : '';
  });
  const [isRtl, setIsRtl] = useState<boolean>(initialQuestion?.isRtl ?? true);
  const [points, setPoints] = useState<string>(String(initialQuestion?.points ?? 1));
  const [correctIndex, setCorrectIndex] = useState<number>(initialQuestion?.correctOptionIndex ?? 0);

  const [options, setOptions] = useState<Array<{ text: string; imageUrl: string }>>(() => {
    if (initialQuestion?.options && initialQuestion.options.length > 0) {
      return initialQuestion.options.map((optBlocks) => {
        const t = optBlocks.find((b) => b.type === 'text');
        const img = optBlocks.find((b) => b.type === 'image');
        return {
          text: t && t.type === 'text' ? t.text : '',
          imageUrl: img && img.type === 'image' ? img.url : '',
        };
      });
    }
    return [
      { text: '', imageUrl: '' },
      { text: '', imageUrl: '' },
      { text: '', imageUrl: '' },
      { text: '', imageUrl: '' },
    ];
  });

  const [explanationText, setExplanationText] = useState<string>(() => {
    const t = initialQuestion?.explanation?.find((b) => b.type === 'text');
    return t && t.type === 'text' ? t.text : '';
  });

  const [error, setError] = useState('');

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onResult(dataUrl);
    } catch {
      setError('تعذر قراءة ملف الصورة');
    }
  };

  const handleAddOption = () => {
    setOptions((prev) => [...prev, { text: '', imageUrl: '' }]);
  };

  const handleRemoveOption = (idx: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== idx));
    if (correctIndex >= options.length - 1) {
      setCorrectIndex(Math.max(0, options.length - 2));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stemText.trim() && !stemImageUrl.trim()) {
      setError('يرجى كتابة نص السؤال أو إرفاق صورة على الأقل.');
      return;
    }

    const filledOptions = options.filter((o) => o.text.trim() || o.imageUrl.trim());
    if (filledOptions.length < 2) {
      setError('يرجى إدخال اختيارين على الأقل.');
      return;
    }

    const stemBlocks: ContentBlock[] = [];
    if (stemText.trim()) {
      stemBlocks.push({
        id: makeUuid(),
        type: 'text',
        text: stemText.trim(),
        direction: isRtl ? 'RTL' : 'LTR',
        isHidden: false,
      });
    }
    if (stemImageUrl.trim()) {
      stemBlocks.push({
        id: makeUuid(),
        type: 'image',
        url: stemImageUrl.trim(),
        caption: '',
        isHidden: false,
      });
    }

    const optionBlocks: ContentBlock[][] = options
      .map((o) => {
        const arr: ContentBlock[] = [];
        if (o.text.trim()) {
          arr.push({
            id: makeUuid(),
            type: 'text',
            text: o.text.trim(),
            direction: isRtl ? 'RTL' : 'LTR',
            isHidden: false,
          });
        }
        if (o.imageUrl.trim()) {
          arr.push({
            id: makeUuid(),
            type: 'image',
            url: o.imageUrl.trim(),
            caption: '',
            isHidden: false,
          });
        }
        return arr;
      })
      .filter((arr) => arr.length > 0);

    const safeCorrectIdx = Math.min(correctIndex, Math.max(0, optionBlocks.length - 1));

    const explanationBlocks: ContentBlock[] | null = explanationText.trim()
      ? [
          {
            id: makeUuid(),
            type: 'text',
            text: explanationText.trim(),
            direction: isRtl ? 'RTL' : 'LTR',
            isHidden: false,
          },
        ]
      : null;

    const saved: ImtQuestion = {
      globalId: initialQuestion?.globalId || makeUuid(),
      blocks: stemBlocks,
      options: optionBlocks,
      correctOptionIndex: safeCorrectIdx,
      explanation: explanationBlocks,
      isRtl,
      orderIndex: initialQuestion?.orderIndex ?? 0,
      points: Math.max(1, Number(points) || 1),
      subject: initialQuestion?.subject || subject,
    };

    onSave(saved);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl p-6 space-y-5 my-8 max-h-[90vh] overflow-y-auto text-right"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h3 className="text-base font-black text-[var(--text-primary)]">
            {initialQuestion ? 'تعديل السؤال التفاعلي' : 'إنشاء سؤال تفاعلي جديد (Study All ImtQuestion)'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-canvas)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold">
            {error}
          </div>
        )}

        {/* إعدادات اتجاه السؤال والدرجة */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
              اتجاه السؤال (RTL / LTR)
            </label>
            <select
              value={isRtl ? 'rtl' : 'ltr'}
              onChange={(e) => setIsRtl(e.target.value === 'rtl')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            >
              <option value="rtl">من اليمين لليسار (عربي RTL)</option>
              <option value="ltr">من اليسار لليمين (إنجليزي / كود LTR)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
              درجة السؤال
            </label>
            <input
              type="number"
              min="1"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
            />
          </div>
        </div>

        {/* رأس السؤال (نص + صورة) */}
        <div className="space-y-3 p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
          <label className="block text-xs font-extrabold text-[var(--text-primary)]">
            رأس السؤال (يدعم نص أو كود بـ ``` وصورة مرفقة)
          </label>
          <textarea
            rows={3}
            value={stemText}
            onChange={(e) => setStemText(e.target.value)}
            dir={isRtl ? 'rtl' : 'ltr'}
            placeholder="اكتب نص السؤال هنا..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
          />

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={stemImageUrl}
              onChange={(e) => setStemImageUrl(e.target.value)}
              placeholder="رابط صورة مرفقة بالسؤال (اختياري)..."
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              dir="ltr"
            />
            <label className="px-3 py-2 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
              <Upload className="w-3.5 h-3.5" />
              <span>رفع صورة</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUploadImage(e, setStemImageUrl)}
              />
            </label>
          </div>
          {stemImageUrl && (
            <div className="relative inline-block">
              <img
                src={stemImageUrl}
                alt="صورة السؤال"
                className="max-h-32 rounded-xl border border-[var(--border-subtle)]"
              />
              <button
                type="button"
                onClick={() => setStemImageUrl('')}
                className="absolute top-1 left-1 p-1 rounded-full bg-rose-600 text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* الاختيارات */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold text-[var(--text-primary)]">
              الاختيارات (حدد الاختيار الصحيح بالضغط على الدائرة)
            </label>
            <button
              type="button"
              onClick={handleAddOption}
              className="text-xs font-bold text-[var(--color-primary)] flex items-center gap-1 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة اختيار</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {options.map((opt, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl border transition-colors space-y-2 ${
                  correctIndex === idx
                    ? 'border-emerald-500 bg-emerald-500/5'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(idx)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center border-2 shrink-0 transition-colors ${
                      correctIndex === idx
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                    title="تحديد كإجابة صحيحة"
                  >
                    {correctIndex === idx ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <span className="text-[11px] font-bold">{String.fromCharCode(65 + idx)}</span>
                    )}
                  </button>

                  <input
                    type="text"
                    value={opt.text}
                    onChange={(e) => {
                      const val = e.target.value;
                      setOptions((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, text: val } : item))
                      );
                    }}
                    placeholder={`نص الاختيار ${idx + 1}...`}
                    className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />

                  <label
                    className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--color-primary)] cursor-pointer"
                    title="إرفاق صورة لهذا الاختيار"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadImage(e, (url) =>
                          setOptions((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, imageUrl: url } : item))
                          )
                        )
                      }
                    />
                  </label>

                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {opt.imageUrl && (
                  <div className="flex items-center gap-2 pr-9">
                    <img
                      src={opt.imageUrl}
                      alt={`صورة الاختيار ${idx + 1}`}
                      className="h-14 rounded-lg border border-[var(--border-subtle)]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setOptions((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, imageUrl: '' } : item))
                        )
                      }
                      className="text-[11px] font-bold text-rose-500"
                    >
                      إزالة الصورة
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* الشرح / التفسير */}
        <div>
          <label className="block text-xs font-extrabold text-[var(--text-primary)] mb-1.5">
            شرح وتفسير الإجابة الصحيحة (اختياري)
          </label>
          <textarea
            rows={2}
            value={explanationText}
            onChange={(e) => setExplanationText(e.target.value)}
            placeholder="يظهر للطالب بعد الحل لشرح خطوات الوصول للإجابة الصحيحة..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-[var(--text-muted)]"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-2 shadow-md"
            style={{
              background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
            }}
          >
            <Save className="w-4 h-4" />
            <span>حفظ السؤال</span>
          </button>
        </div>
      </form>
    </div>
  );
};
