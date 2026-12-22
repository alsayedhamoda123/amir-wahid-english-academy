/**
 * @file ContentBlockEditor.tsx
 * محرر منطقة تحرير الصفحة (Page Canvas) لإضافة وتعديل وإعادة ترتيب وإخفاء كافة بلوكات Study All الـ 10:
 * - زر بارز «إضافة محتوى» يفتح نافذة AddContentDialog
 * - محرر بملء الشاشة للنصوص الطويلة
 * - رفع الوسائط (صور، فيديو، صوت، PDF، ملفات) وحفظها عبر studyall://media/<fileName> في courseAssetStore
 * - ربط الامتحانات المستقلة (EXAM) مع زر تصدير .imt مباشر
 * - منشئ نماذج واستبيانات تفاعلية (FORM)
 * - فحص فوري لصلاحية روابط YouTube
 */

import React, { useState } from 'react';
import {
  BLOCK_TYPE_LABELS,
  ContentBlock,
  ContentBlockType,
  ContentDirection,
  FormField,
  FormFieldType,
  ImtQuestion,
  StudyAllExamEntity,
  createEmptyBlock,
  makeUuid,
} from '../../types/studyall';
import { courseAssetStore, formatFileSize } from '../../lib/studyall/assetStore';
import { exportAndDownloadExamImt } from '../../lib/studyall/ImtExporter';
import { parseVideoUrl } from '../../lib/studyall/videoUtils';
import { useResolvedMediaUrl } from './useResolvedMediaUrl';
import { QuestionEditorModal } from './QuestionEditorModal';
import { AddContentDialog } from './AddContentDialog';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  EyeOff,
  Maximize2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface ContentBlockEditorProps {
  blocks: ContentBlock[];
  onChange: (nextBlocks: ContentBlock[]) => void;
  allQuestions: ImtQuestion[];
  allExams: StudyAllExamEntity[];
  courseGlobalId: string;
  onCreateOrUpdateQuestion: (q: ImtQuestion) => void;
  onNotify?: (message: string, type?: 'success' | 'error' | 'info') => void;
  subject?: string;
}

const ImagePreviewThumb: React.FC<{ url: string; alt: string }> = ({ url, alt }) => {
  const resolved = useResolvedMediaUrl(url);
  if (!resolved) return null;
  return (
    <img
      src={resolved}
      alt={alt}
      referrerPolicy="no-referrer"
      className="max-h-40 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] object-contain"
    />
  );
};

export const ContentBlockEditor: React.FC<ContentBlockEditorProps> = ({
  blocks,
  onChange,
  allQuestions,
  allExams,
  courseGlobalId,
  onCreateOrUpdateQuestion,
  onNotify,
  subject = 'اللغة الإنجليزية',
}) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [fullScreenTextBlockId, setFullScreenTextBlockId] = useState<string | null>(null);
  const [questionModalState, setQuestionModalState] = useState<{
    blockId: string;
    mode: 'single' | 'quiz';
    editingQuestion: ImtQuestion | null;
  } | null>(null);
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);

  const addBlock = (type: ContentBlockType) => {
    const newBlock = createEmptyBlock(type);
    onChange([...blocks, newBlock]);
  };

  const updateBlock = (id: string, patch: Partial<ContentBlock>) => {
    onChange(blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as ContentBlock) : b)));
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  const handleUploadAsset = async (
    blockId: string,
    e: React.ChangeEvent<HTMLInputElement>,
    cb: (mediaUrl: string, file: File) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBlockId(blockId);
    try {
      const { mediaUrl } = await courseAssetStore.saveFileAsMedia(file, courseGlobalId);
      cb(mediaUrl, file);
      onNotify?.(`تم حفظ الملف "${file.name}" داخل الكورس (studyall://media/)`, 'success');
    } catch {
      onNotify?.('تعذر حفظ الملف داخل مخزن الوسائط', 'error');
    } finally {
      setUploadingBlockId(null);
      e.target.value = '';
    }
  };

  const handleExportLinkedExam = async (examGlobalId: string) => {
    const exam = allExams.find((e) => e.globalId === examGlobalId);
    if (!exam) return;
    const qs = exam.questionGlobalIds
      .map((id) => allQuestions.find((q) => q.globalId === id))
      .filter((x): x is ImtQuestion => Boolean(x));
    try {
      const res = await exportAndDownloadExamImt(exam, qs);
      onNotify?.(`تم تصدير "${res.filename}" (${res.questionCount} سؤال) بنجاح`, 'success');
    } catch (err: any) {
      onNotify?.(err?.message || 'فشل تصدير الامتحان .imt', 'error');
    }
  };

  const getQuestionPreviewText = (q: ImtQuestion) => {
    const t = q.blocks?.find((b) => b.type === 'text');
    if (t && t.type === 'text' && t.text.trim()) {
      return t.text.trim().slice(0, 70);
    }
    return `سؤال (${q.globalId.slice(0, 8)})`;
  };

  const fullScreenBlock = blocks.find(
    (b) => b.id === fullScreenTextBlockId && b.type === 'text'
  );

  return (
    <div className="space-y-4">
      {/* زر إضافة محتوى البارز */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
        <div className="text-xs text-[var(--text-muted)]">
          <span className="font-extrabold text-[var(--text-primary)]">{blocks.length}</span> بلوك في هذه الصفحة — متوافقة 100% مع Study All
        </div>
        <button
          type="button"
          onClick={() => setShowAddDialog(true)}
          className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-2 shadow-md transition-transform active:scale-95"
          style={{
            background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
          }}
        >
          <Plus className="w-4 h-4" />
          <span>إضافة محتوى</span>
        </button>
      </div>

      {/* قائمة البلوكات */}
      {blocks.length === 0 ? (
        <div className="py-12 px-6 text-center rounded-3xl bg-[var(--bg-canvas)] border border-dashed border-[var(--border-subtle)] space-y-3">
          <Plus className="w-9 h-9 text-[var(--text-muted)] mx-auto opacity-50" />
          <p className="text-sm font-extrabold text-[var(--text-primary)]">
            هذه الصفحة فارغة حتى الآن
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            اضغط على زر «إضافة محتوى» لإدراج نص، صورة، فيديو YouTube، صوت، PDF، سؤال، امتحان .imt، نموذج، HTML، أو ملف للتحميل.
          </p>
          <button
            type="button"
            onClick={() => setShowAddDialog(true)}
            className="px-5 py-2 rounded-xl bg-[var(--color-primary)] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة أول محتوى</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, index) => (
            <div
              key={block.id}
              className={`rounded-2xl border p-4 space-y-3 transition-all ${
                block.isHidden
                  ? 'bg-amber-500/5 border-amber-500/40 opacity-85'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
              }`}
            >
              {/* رأس البلوك */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-[10px] font-extrabold font-mono">
                    {index + 1}
                  </span>
                  <span className="text-xs font-extrabold text-[var(--text-primary)]">
                    {BLOCK_TYPE_LABELS[block.type]}
                  </span>
                  {block.isHidden && (
                    <span className="text-[10px] font-bold text-amber-500 px-2 py-0.5 rounded bg-amber-500/10">
                      مخفي عن الطالب
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {block.type === 'text' && (
                    <button
                      type="button"
                      onClick={() => setFullScreenTextBlockId(block.id)}
                      className="p-1.5 rounded-lg text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10"
                      title="فتح محرر كامل الشاشة"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveBlock(index, -1)}
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] disabled:opacity-30"
                    title="تحريك للأعلى"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === blocks.length - 1}
                    onClick={() => moveBlock(index, 1)}
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] disabled:opacity-30"
                    title="تحريك للأسفل"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBlock(block.id, { isHidden: !block.isHidden })}
                    className={`p-1.5 rounded-lg transition-colors ${
                      block.isHidden
                        ? 'text-amber-500 bg-amber-500/15'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                    }`}
                    title={block.isHidden ? 'إظهار البلوك للطالب' : 'إخفاء البلوك عن الطالب'}
                  >
                    {block.isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(block.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                    title="حذف البلوك"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 1. TEXT */}
              {block.type === 'text' && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-[var(--text-muted)]">
                      يدعم **عريض**، # عنوان، - قائمة، `كود`، و ```كتلة كود```
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        value={block.direction}
                        onChange={(e) =>
                          updateBlock(block.id, { direction: e.target.value as ContentDirection })
                        }
                        className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[10px] font-bold text-[var(--text-primary)]"
                      >
                        <option value="AUTO">AUTO</option>
                        <option value="RTL">RTL (عربي)</option>
                        <option value="LTR">LTR (إنجليزي/كود)</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setFullScreenTextBlockId(block.id)}
                        className="px-2.5 py-1 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-[10px] font-bold flex items-center gap-1"
                      >
                        <Maximize2 className="w-3 h-3" />
                        <span>ملء الشاشة</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={4}
                    value={block.text}
                    onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                    dir={block.direction === 'LTR' ? 'ltr' : block.direction === 'RTL' ? 'rtl' : 'auto'}
                    placeholder="اكتب شرح الدرس هنا..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] leading-relaxed"
                  />
                </div>
              )}

              {/* 2. IMAGE */}
              {block.type === 'image' && (
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={block.url}
                      onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                      placeholder="رابط الصورة أو studyall://media/..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                      dir="ltr"
                    />
                    <label className="px-3.5 py-2 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingBlockId === block.id ? 'جاري الحفظ...' : 'رفع صورة'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadAsset(block.id, e, (mediaUrl, file) =>
                            updateBlock(block.id, { url: mediaUrl, fileName: file.name })
                          )
                        }
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={block.caption || ''}
                    onChange={(e) => updateBlock(block.id, { caption: e.target.value })}
                    placeholder="تعليق أسفل الصورة (caption) اختياري..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                  {block.url && (
                    <ImagePreviewThumb url={block.url} alt={block.caption || 'معاينة'} />
                  )}
                </div>
              )}

              {/* 3. VIDEO (مع تحقق فوري من روابط YouTube) */}
              {block.type === 'video' && (() => {
                const parsed = block.url ? parseVideoUrl(block.url) : null;
                return (
                  <div className="space-y-2.5">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={block.url}
                        onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                        placeholder="رابط YouTube (watch/youtu.be/shorts/live) أو Vimeo أو MP4..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                        dir="ltr"
                      />
                      <label className="px-3.5 py-2 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingBlockId === block.id ? 'جاري الرفع...' : 'رفع فيديو'}</span>
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadAsset(block.id, e, (mediaUrl) =>
                              updateBlock(block.id, { url: mediaUrl })
                            )
                          }
                        />
                      </label>
                    </div>
                    {parsed && parsed.provider === 'youtube' && (
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-500">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          تم التعرف على فيديو YouTube بنجاح ({parsed.videoId}
                          {parsed.startSeconds ? ` · يبدأ من ${parsed.startSeconds}ث` : ''})
                        </span>
                      </div>
                    )}
                    {parsed && parsed.provider === 'invalid' && (
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-500">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{parsed.error}</span>
                      </div>
                    )}
                    <input
                      type="text"
                      value={block.description || ''}
                      onChange={(e) => updateBlock(block.id, { description: e.target.value })}
                      placeholder="عنوان أو وصف الفيديو (اختياري)..."
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                    />
                  </div>
                );
              })()}

              {/* 4. AUDIO */}
              {block.type === 'audio' && (
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={block.url}
                      onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                      placeholder="رابط صوتي MP3/WAV/M4A أو studyall://media/..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                      dir="ltr"
                    />
                    <label className="px-3.5 py-2 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingBlockId === block.id ? 'جاري الحفظ...' : 'رفع صوت'}</span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadAsset(block.id, e, (mediaUrl, file) =>
                            updateBlock(block.id, { url: mediaUrl, fileName: file.name })
                          )
                        }
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={block.description || ''}
                    onChange={(e) => updateBlock(block.id, { description: e.target.value })}
                    placeholder="وصف المقطع الصوتي..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                </div>
              )}

              {/* 5. PDF */}
              {block.type === 'pdf' && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={block.title || ''}
                    onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                    placeholder="عنوان ملف PDF (مثال: ملخص الوحدة الأولى.pdf)"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={block.url}
                      onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                      placeholder="رابط PDF أو studyall://media/..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                      dir="ltr"
                    />
                    <label className="px-3.5 py-2 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingBlockId === block.id ? 'جاري الحفظ...' : 'رفع PDF'}</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadAsset(block.id, e, (mediaUrl, file) =>
                            updateBlock(block.id, {
                              url: mediaUrl,
                              fileName: file.name,
                              title: block.title || file.name,
                            })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* 6. QUESTION */}
              {block.type === 'question' && (() => {
                const linkedQ = allQuestions.find((q) => q.globalId === block.questionGlobalId);
                return (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={block.questionGlobalId}
                      onChange={(e) => updateBlock(block.id, { questionGlobalId: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                    >
                      <option value="">-- اختر سؤالاً من بنك الأسئلة --</option>
                      {allQuestions.map((q) => (
                        <option key={q.globalId} value={q.globalId}>
                          {getQuestionPreviewText(q)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setQuestionModalState({ blockId: block.id, mode: 'single', editingQuestion: null })
                      }
                      className="px-3.5 py-2 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center gap-1 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إنشاء سؤال</span>
                    </button>
                    {linkedQ && (
                      <button
                        type="button"
                        onClick={() =>
                          setQuestionModalState({ blockId: block.id, mode: 'single', editingQuestion: linkedQ })
                        }
                        className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] shrink-0"
                      >
                        تعديل
                      </button>
                    )}
                  </div>
                );
              })()}

              {/* 7. EXAM (ربط امتحان مستقل + تصدير .imt مباشر) */}
              {block.type === 'exam' && (() => {
                const linkedExam = allExams.find((e) => e.globalId === block.examGlobalId);
                return (
                  <div className="space-y-2.5">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={block.examGlobalId}
                        onChange={(e) => {
                          const picked = allExams.find((ex) => ex.globalId === e.target.value);
                          updateBlock(block.id, {
                            examGlobalId: e.target.value,
                            title: picked?.title || block.title,
                            description: picked?.description || block.description,
                          });
                        }}
                        className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                      >
                        <option value="">-- اختر امتحاناً مستقلاً لربطه بالدرس --</option>
                        {allExams.map((ex) => (
                          <option key={ex.globalId} value={ex.globalId}>
                            {ex.title} ({ex.questionGlobalIds.length} سؤال · {ex.durationMinutes} د)
                          </option>
                        ))}
                      </select>

                      {linkedExam && (
                        <button
                          type="button"
                          onClick={() => handleExportLinkedExam(linkedExam.globalId)}
                          className="px-3.5 py-2 rounded-xl bg-purple-600/15 text-purple-500 border border-purple-500/30 text-xs font-bold flex items-center justify-center gap-1.5 shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>تصدير .imt</span>
                        </button>
                      )}
                    </div>

                    {linkedExam ? (
                      <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <ClipboardCheck className="w-4 h-4 text-purple-500 shrink-0" />
                          <span className="font-bold text-[var(--text-primary)] truncate">
                            {linkedExam.title}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                          {linkedExam.questionGlobalIds.length} سؤال · {linkedExam.durationMinutes} د
                        </span>
                      </div>
                    ) : (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        يمكنك إنشاء امتحان مستقل من تبويب «الامتحانات» ثم ربطه هنا بضغطة زر.
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* 8. FORM (نموذج / استبيان تفاعلي) */}
              {block.type === 'form' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={block.title}
                      onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                      placeholder="عنوان النموذج..."
                      className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                    />
                    <input
                      type="text"
                      value={block.submitLabel || ''}
                      onChange={(e) => updateBlock(block.id, { submitLabel: e.target.value })}
                      placeholder="نص زر الإرسال (مثال: إرسال الإجابات)"
                      className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                    />
                  </div>
                  <input
                    type="text"
                    value={block.description || ''}
                    onChange={(e) => updateBlock(block.id, { description: e.target.value })}
                    placeholder="وصف مختصر للنموذج (اختياري)..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />

                  <div className="space-y-2">
                    {block.fields.map((field, fIdx) => (
                      <div
                        key={field.id}
                        className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2"
                      >
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={field.label}
                            onChange={(e) => {
                              const nextFields = block.fields.map((f) =>
                                f.id === field.id ? { ...f, label: e.target.value } : f
                              );
                              updateBlock(block.id, { fields: nextFields });
                            }}
                            placeholder={`نص الحقل ${fIdx + 1}`}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                          />
                          <select
                            value={field.fieldType}
                            onChange={(e) => {
                              const nextType = e.target.value as FormFieldType;
                              const nextFields = block.fields.map((f) =>
                                f.id === field.id
                                  ? {
                                      ...f,
                                      fieldType: nextType,
                                      options:
                                        nextType === 'select' ||
                                        nextType === 'radio' ||
                                        nextType === 'checkbox'
                                          ? f.options?.length
                                            ? f.options
                                            : ['خيار 1', 'خيار 2']
                                          : [],
                                    }
                                  : f
                              );
                              updateBlock(block.id, { fields: nextFields });
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                          >
                            <option value="text">نص قصير</option>
                            <option value="textarea">فقرة طويلة</option>
                            <option value="radio">اختيار واحد</option>
                            <option value="checkbox">اختيار متعدد</option>
                            <option value="select">قائمة منسدلة</option>
                          </select>
                          <label className="flex items-center gap-1 text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                            <input
                              type="checkbox"
                              checked={field.required}
                              onChange={(e) => {
                                const nextFields = block.fields.map((f) =>
                                  f.id === field.id ? { ...f, required: e.target.checked } : f
                                );
                                updateBlock(block.id, { fields: nextFields });
                              }}
                              className="accent-blue-600"
                            />
                            <span>إلزامي</span>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateBlock(block.id, {
                                fields: block.fields.filter((f) => f.id !== field.id),
                              })
                            }
                            className="p-1 text-rose-500 hover:bg-rose-500/10 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {(field.fieldType === 'select' ||
                          field.fieldType === 'radio' ||
                          field.fieldType === 'checkbox') && (
                          <input
                            type="text"
                            value={(field.options || []).join(' , ')}
                            onChange={(e) => {
                              const opts = e.target.value
                                .split(/,|،/)
                                .map((s) => s.trim())
                                .filter(Boolean);
                              const nextFields = block.fields.map((f) =>
                                f.id === field.id ? { ...f, options: opts } : f
                              );
                              updateBlock(block.id, { fields: nextFields });
                            }}
                            placeholder="اكتب الخيارات مفصولة بفاصلة: خيار 1, خيار 2, خيار 3"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-primary)]"
                          />
                        )}
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const newField: FormField = {
                          id: makeUuid(),
                          label: 'سؤال جديد',
                          fieldType: 'text',
                          required: false,
                          placeholder: '',
                          options: [],
                        };
                        updateBlock(block.id, { fields: [...block.fields, newField] });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-bold text-[var(--color-primary)] flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة حقل للنموذج</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 9. HTML (معزول) */}
              {block.type === 'html_page' && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={block.title}
                    onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                    placeholder="عنوان النشاط التفاعلي..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                  <textarea
                    rows={5}
                    value={block.htmlContent}
                    onChange={(e) => updateBlock(block.id, { htmlContent: e.target.value })}
                    dir="ltr"
                    placeholder="<!doctype html><html><body>...</body></html>"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 text-sky-200 border border-slate-800 text-xs font-mono"
                  />
                  <p className="text-[10px] text-[var(--text-muted)]">
                    يُعرض الكود للطالب داخل إطار معزول آمن (iframe sandbox="allow-scripts").
                  </p>
                </div>
              )}

              {/* 10. FILE (مرفق قابل للتحميل) */}
              {block.type === 'file' && (
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={block.fileName}
                      onChange={(e) => updateBlock(block.id, { fileName: e.target.value })}
                      placeholder="اسم الملف (مثال: lesson_code.py أو worksheet.zip)"
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                    />
                    <label className="px-3.5 py-2 rounded-xl bg-teal-500/10 text-teal-500 text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingBlockId === block.id ? 'جاري الرفع...' : 'رفع ملف'}</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadAsset(block.id, e, (mediaUrl, file) =>
                            updateBlock(block.id, {
                              url: mediaUrl,
                              fileName: block.fileName || file.name,
                              fileSize: file.size,
                              mimeType: file.type,
                            })
                          )
                        }
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={block.url}
                    onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                    placeholder="رابط الملف أو studyall://media/..."
                    dir="ltr"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                  />
                  <input
                    type="text"
                    value={block.description || ''}
                    onChange={(e) => updateBlock(block.id, { description: e.target.value })}
                    placeholder="وصف الملف المرفق (اختياري)..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                  {block.fileSize ? (
                    <span className="text-[11px] font-mono text-[var(--text-muted)] block">
                      الحجم: {formatFileSize(block.fileSize)}
                    </span>
                  ) : null}
                </div>
              )}

              {/* الكويز المصغر */}
              {block.type === 'quiz' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={block.title}
                      onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                      placeholder="عنوان الكويز..."
                      className="sm:col-span-2 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                    />
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={block.passingScore}
                      onChange={(e) =>
                        updateBlock(block.id, { passingScore: Number(e.target.value) || 50 })
                      }
                      placeholder="درجة النجاح %"
                      className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[var(--text-primary)]">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={block.randomizeQuestions}
                        onChange={(e) =>
                          updateBlock(block.id, { randomizeQuestions: e.target.checked })
                        }
                        className="accent-purple-600"
                      />
                      <span>خلط ترتيب الأسئلة</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={block.showResultImmediately}
                        onChange={(e) =>
                          updateBlock(block.id, { showResultImmediately: e.target.checked })
                        }
                        className="accent-emerald-600"
                      />
                      <span>إظهار النتيجة فوراً</span>
                    </label>
                  </div>

                  <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[var(--text-muted)]">
                        الأسئلة المضمنة ({block.questionGlobalIds.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuestionModalState({
                            blockId: block.id,
                            mode: 'quiz',
                            editingQuestion: null,
                          })
                        }
                        className="px-3 py-1 rounded-lg bg-[var(--color-secondary)] text-white text-[11px] font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>سؤال جديد</span>
                      </button>
                    </div>

                    {allQuestions.length > 0 && (
                      <div className="max-h-36 overflow-y-auto space-y-1 pt-1">
                        {allQuestions.map((q) => {
                          const checked = block.questionGlobalIds.includes(q.globalId);
                          return (
                            <label
                              key={q.globalId}
                              className="flex items-center gap-2 text-xs p-1.5 rounded-lg hover:bg-[var(--bg-canvas)] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...block.questionGlobalIds, q.globalId]
                                    : block.questionGlobalIds.filter((id) => id !== q.globalId);
                                  updateBlock(block.id, { questionGlobalIds: next });
                                }}
                                className="accent-purple-600"
                              />
                              <span className="truncate text-[var(--text-primary)]">
                                {getQuestionPreviewText(q)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {(block.type === 'note' || block.type === 'warning' || block.type === 'quran') && (
                <textarea
                  rows={2}
                  value={block.text}
                  onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                  placeholder={
                    block.type === 'note'
                      ? 'اكتب الملاحظة المهمة...'
                      : block.type === 'warning'
                      ? 'اكتب التنبيه أو التحذير...'
                      : 'اكتب الآية القرآنية...'
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                />
              )}

              {block.type === 'quote' && (
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={block.text}
                    onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                    placeholder="نص الاقتباس أو القاعدة..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                  <input
                    type="text"
                    value={block.author || ''}
                    onChange={(e) => updateBlock(block.id, { author: e.target.value })}
                    placeholder="القائل / المصدر (اختياري)"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                </div>
              )}

              {(block.type === 'divider' || block.type === 'slide_break') && (
                <div className="text-[11px] text-[var(--text-muted)] text-center py-1">
                  {block.type === 'divider'
                    ? '— خط أفقي فاصل بين العناصر —'
                    : '⋯ فاصل شرائح (Slide Break) ⋯'}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* نافذة إضافة محتوى (10 أنواع) */}
      <AddContentDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSelect={addBlock}
      />

      {/* محرر كامل الشاشة للنصوص الطويلة */}
      {fullScreenBlock && fullScreenBlock.type === 'text' && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col p-3 sm:p-6">
          <div
            dir="rtl"
            className="flex-1 flex flex-col rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl overflow-hidden max-w-5xl w-full mx-auto"
          >
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-[var(--text-primary)]">
                  محرر النص الموسّع (ملء الشاشة)
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  يدعم **عريض**، # عنوان، - قائمة، `كود`، و ```كتلة كود```
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={fullScreenBlock.direction}
                  onChange={(e) =>
                    updateBlock(fullScreenBlock.id, {
                      direction: e.target.value as ContentDirection,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                >
                  <option value="AUTO">AUTO</option>
                  <option value="RTL">RTL</option>
                  <option value="LTR">LTR</option>
                </select>
                <button
                  type="button"
                  onClick={() => setFullScreenTextBlockId(null)}
                  className="px-4 py-1.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-extrabold flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  <span>إغلاق وحفظ</span>
                </button>
              </div>
            </div>
            <textarea
              autoFocus
              value={fullScreenBlock.text}
              onChange={(e) => updateBlock(fullScreenBlock.id, { text: e.target.value })}
              dir={
                fullScreenBlock.direction === 'LTR'
                  ? 'ltr'
                  : fullScreenBlock.direction === 'RTL'
                  ? 'rtl'
                  : 'auto'
              }
              placeholder="اكتب شرحك المطول هنا براحة كاملة..."
              className="flex-1 w-full p-5 sm:p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm leading-loose resize-none focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* نافذة إنشاء / تعديل سؤال */}
      {questionModalState && (
        <QuestionEditorModal
          initialQuestion={questionModalState.editingQuestion}
          subject={subject}
          onClose={() => setQuestionModalState(null)}
          onSave={(savedQ) => {
            onCreateOrUpdateQuestion(savedQ);
            const target = blocks.find((b) => b.id === questionModalState.blockId);
            if (target) {
              if (questionModalState.mode === 'single' && target.type === 'question') {
                updateBlock(target.id, { questionGlobalId: savedQ.globalId });
              } else if (questionModalState.mode === 'quiz' && target.type === 'quiz') {
                if (!target.questionGlobalIds.includes(savedQ.globalId)) {
                  updateBlock(target.id, {
                    questionGlobalIds: [...target.questionGlobalIds, savedQ.globalId],
                  });
                }
              }
            }
            setQuestionModalState(null);
          }}
        />
      )}
    </div>
  );
};
