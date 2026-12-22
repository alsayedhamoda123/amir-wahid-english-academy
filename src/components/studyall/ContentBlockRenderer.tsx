/**
 * @file ContentBlockRenderer.tsx
 * عارض بلوكات Study All الكامل (جميع الأنواع الـ 10 الأساسية + المساعدة):
 * TEXT, IMAGE (مع تكبير وتحميل), VIDEO (YouTube المطوّر + MP4), AUDIO, PDF,
 * QUESTION, EXAM (امتحان .imt تفاعلي), FORM (نموذج واستبيان), HTML (معزول Sandbox), FILE (مرفق للتحميل)
 * آمن تماماً (بدون dangerouslySetInnerHTML) ويدعم Light/Dark Mode و dir="auto".
 */

import React, { useMemo, useState } from 'react';
import {
  ContentBlock,
  ExamBlock,
  FormBlock,
  ImtQuestion,
  QuizBlock,
  StudyAllExamEntity,
  makeUuid,
} from '../../types/studyall';
import { parseVideoUrl } from '../../lib/studyall/videoUtils';
import { formatFileSize } from '../../lib/studyall/assetStore';
import { studyAllStorage } from '../../services/studyAllStorage';
import { sanitizeSafeUrl } from '../../lib/security';
import { useResolvedMediaUrl } from './useResolvedMediaUrl';
import { StudyAllExamRunner } from './StudyAllExamRunner';
import { speakEnglish } from '../../lib/englishSpeech';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  ExternalLink,
  EyeOff,
  FileText,
  FormInput,
  Headphones,
  HelpCircle,
  Info,
  Paperclip,
  Quote,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  X,
  XCircle,
  ZoomIn,
} from 'lucide-react';

interface ContentBlockRendererProps {
  blocks: ContentBlock[];
  questionsMap: Record<string, ImtQuestion>;
  examsMap?: Record<string, StudyAllExamEntity>;
  courseId?: string;
  pageId?: string;
  studentId?: string | null;
  studentName?: string;
  isPreview?: boolean;
  showHidden?: boolean;
  compact?: boolean;
}

const isMostlyEnglishCell = (value: string): boolean => {
  const clean = value.replace(/[*`]/g, '').trim();
  if (!clean || clean.length < 2) return false;
  const latinCount = (clean.match(/[A-Za-z]/g) || []).length;
  const arabicCount = (clean.match(/[\u0600-\u06FF]/g) || []).length;
  return latinCount >= 2 && latinCount > arabicCount;
};

const SafeFormattedText: React.FC<{ text: string; dir?: 'rtl' | 'ltr' | 'auto' }> = ({
  text,
  dir = 'auto',
}) => {
  const renderInline = (line: string): React.ReactNode[] => {
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return tokens.map((tok, i) => {
      if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
        return (
          <strong key={i} className="font-extrabold text-[var(--text-primary)]">
            {tok.slice(2, -2)}
          </strong>
        );
      }
      if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
        const inner = tok.slice(1, -1);
        const speakable = isMostlyEnglishCell(inner);
        return (
          <span key={i} className="inline-flex items-center gap-1 mx-0.5 align-baseline">
            <code
              dir="ltr"
              className="px-1.5 py-0.5 rounded bg-[var(--th-primary-container)]/50 border border-[var(--border-subtle)] text-[var(--color-primary)] font-en font-semibold text-[0.92em]"
            >
              {inner}
            </code>
            {speakable && (
              <button
                type="button"
                onClick={() => speakEnglish(inner)}
                title={`استمع لنطق: ${inner}`}
                aria-label={`استمع لنطق ${inner}`}
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[var(--color-primary)] hover:bg-[var(--th-primary-container)] transition-colors shrink-0"
              >
                <Volume2 className="w-3 h-3" />
              </button>
            )}
          </span>
        );
      }
      return <React.Fragment key={i}>{tok}</React.Fragment>;
    });
  };

  const renderLinesWithTables = (lines: string[], keyPrefix: string) => {
    const nodes: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const trimmed = lines[i].trim();

      // Detect Markdown table (header | ... | followed by separator | --- |)
      if (
        trimmed.startsWith('|') &&
        trimmed.endsWith('|') &&
        i + 1 < lines.length &&
        /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
      ) {
        const parseRow = (rowLine: string) =>
          rowLine
            .trim()
            .slice(1, -1)
            .split('|')
            .map((cell) => cell.trim());

        const headers = parseRow(trimmed);
        i += 2; // skip header & separator
        const rows: string[][] = [];
        while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
          rows.push(parseRow(lines[i]));
          i += 1;
        }

        nodes.push(
          <div
            key={`${keyPrefix}-tbl-${i}`}
            className="overflow-x-auto my-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[320px]">
              <thead>
                <tr className="bg-[var(--th-primary-container)]/50 border-b border-[var(--border-subtle)]">
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      dir="auto"
                      className="px-3.5 py-2.5 text-right font-extrabold text-[var(--text-primary)] whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b last:border-b-0 border-[var(--border-subtle)]/70 hover:bg-[var(--bg-canvas)]/50 transition-colors"
                  >
                    {row.map((cell, cIdx) => {
                      const englishWord = cIdx === 0 && isMostlyEnglishCell(cell);
                      const cleanForSpeech = cell.replace(/[*`]/g, '').split('/')[0].trim();
                      return (
                        <td
                          key={cIdx}
                          dir={isMostlyEnglishCell(cell) ? 'ltr' : 'auto'}
                          className={`px-3.5 py-2.5 align-middle ${
                            isMostlyEnglishCell(cell)
                              ? 'text-left font-en font-semibold text-[var(--text-primary)]'
                              : 'text-right text-[var(--text-primary)]'
                          }`}
                        >
                          <div className={`inline-flex items-center gap-1.5 ${englishWord ? 'flex-nowrap' : ''}`}>
                            {englishWord && (
                              <button
                                type="button"
                                onClick={() => speakEnglish(cleanForSpeech)}
                                title={`استمع لنطق: ${cleanForSpeech}`}
                                aria-label={`استمع لنطق ${cleanForSpeech}`}
                                className="w-6 h-6 rounded-full bg-[var(--th-primary-container)] text-[var(--color-primary)] flex items-center justify-center shrink-0 hover:opacity-85 transition-opacity"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <span>{renderInline(cell)}</span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      if (!trimmed) {
        nodes.push(<div key={`${keyPrefix}-sp-${i}`} className="h-1" />);
      } else if (trimmed.startsWith('### ')) {
        nodes.push(
          <h4 key={`${keyPrefix}-h3-${i}`} dir="auto" className="text-base font-extrabold text-[var(--text-primary)] pt-1.5">
            {renderInline(trimmed.slice(4))}
          </h4>
        );
      } else if (trimmed.startsWith('## ')) {
        nodes.push(
          <h3 key={`${keyPrefix}-h2-${i}`} dir="auto" className="text-lg font-black text-[var(--text-primary)] pt-1.5">
            {renderInline(trimmed.slice(3))}
          </h3>
        );
      } else if (trimmed.startsWith('# ')) {
        nodes.push(
          <h2 key={`${keyPrefix}-h1-${i}`} dir="auto" className="text-xl font-black text-[var(--text-primary)] pt-1.5">
            {renderInline(trimmed.slice(2))}
          </h2>
        );
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        nodes.push(
          <div key={`${keyPrefix}-li-${i}`} className="flex items-start gap-2 pr-2">
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] shrink-0" />
            <p dir="auto" className="flex-1">
              {renderInline(trimmed.slice(2))}
            </p>
          </div>
        );
      } else {
        nodes.push(
          <p key={`${keyPrefix}-p-${i}`} dir="auto" className="whitespace-pre-wrap">
            {renderInline(lines[i])}
          </p>
        );
      }
      i += 1;
    }

    return nodes;
  };

  const segments = (text || '').split(/(```[\s\S]*?```)/g);

  return (
    <div dir={dir} className="space-y-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
      {segments.map((seg, sIdx) => {
        if (seg.startsWith('```') && seg.endsWith('```')) {
          const inner = seg.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, '');
          return (
            <div
              key={sIdx}
              dir="ltr"
              className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-en text-xs sm:text-sm overflow-x-auto leading-relaxed whitespace-pre-wrap relative"
            >
              <button
                type="button"
                onClick={() => speakEnglish(inner)}
                title="استمع للقراءة الصوتية"
                className="float-right ml-2 mb-1 px-2.5 py-1 rounded-lg bg-[var(--th-primary-container)] text-[var(--color-primary)] text-[11px] font-bold inline-flex items-center gap-1 hover:opacity-85"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen</span>
              </button>
              {inner}
            </div>
          );
        }

        return (
          <div key={sIdx} className="space-y-1.5">
            {renderLinesWithTables(seg.split('\n'), `s-${sIdx}`)}
          </div>
        );
      })}
    </div>
  );
};

// صورة مع دعم studyall://media/ والتكبير والتحميل
const MediaImageCard: React.FC<{
  url: string;
  caption?: string | null;
  fileName?: string | null;
  compact?: boolean;
}> = ({ url, caption, fileName, compact }) => {
  const resolved = useResolvedMediaUrl(url);
  const [zoomed, setZoomed] = useState(false);

  if (!url || !resolved) {
    return (
      <div className="p-6 rounded-2xl bg-[var(--bg-canvas)] border border-dashed border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
        {url ? 'جاري تحميل الصورة...' : 'لم يتم تحديد رابط أو صورة'}
      </div>
    );
  }

  return (
    <>
      <figure className="space-y-2">
        <div className="relative group inline-block w-full">
          <img
            src={resolved}
            alt={caption || 'صورة تعليمية'}
            referrerPolicy="no-referrer"
            onClick={() => !compact && setZoomed(true)}
            className={`rounded-2xl border border-[var(--border-subtle)] object-contain mx-auto bg-[var(--bg-surface)] ${
              compact ? 'max-h-56' : 'max-h-[480px] w-full cursor-zoom-in'
            }`}
          />
          {!compact && (
            <div className="absolute top-3 left-3 flex items-center gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => setZoomed(true)}
                className="p-2 rounded-xl bg-black/65 text-white hover:bg-black/80 backdrop-blur-sm"
                title="تكبير الصورة"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <a
                href={resolved}
                download={fileName || 'image.png'}
                className="p-2 rounded-xl bg-black/65 text-white hover:bg-black/80 backdrop-blur-sm"
                title="تحميل الصورة"
              >
                <Download className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
        {caption && (
          <figcaption className="text-center text-xs text-[var(--text-muted)] font-medium">
            {caption}
          </figcaption>
        )}
      </figure>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <div className="relative max-w-5xl max-h-[90vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 self-end">
              <a
                href={resolved}
                download={fileName || 'image.png'}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>تحميل</span>
              </a>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={resolved}
              alt={caption || 'صورة مكبرة'}
              className="max-h-[80vh] max-w-full rounded-2xl object-contain"
            />
            {caption && <p className="text-xs text-white/80 text-center">{caption}</p>}
          </div>
        </div>
      )}
    </>
  );
};

// فيديو مطوّر يدعم YouTube / Vimeo / MP4 / studyall://media/ مع بطاقة خطأ واضحة
const MediaVideoCard: React.FC<{ url: string; description?: string | null }> = ({
  url,
  description,
}) => {
  const parsed = useMemo(() => parseVideoUrl(url || ''), [url]);
  const resolvedDirect = useResolvedMediaUrl(parsed.provider === 'direct' ? parsed.embedUrl : '');

  if (parsed.provider === 'invalid') {
    return (
      <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-xs text-rose-500">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-extrabold block">تعذر تشغيل الفيديو</span>
          <span className="text-[var(--text-primary)] opacity-80">{parsed.error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2" onContextMenu={(e) => e.preventDefault()}>
      <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-[var(--border-subtle)] shadow-sm relative">
        {parsed.provider === 'youtube' || parsed.provider === 'vimeo' ? (
          <iframe
            src={parsed.embedUrl}
            title={description || 'فيديو شرح'}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : resolvedDirect ? (
          <video
            controls
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            disableRemotePlayback
            onContextMenu={(e) => e.preventDefault()}
            src={resolvedDirect}
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-white/70">
            جاري تجهيز الفيديو...
          </div>
        )}
      </div>
      {description && <p className="text-xs text-[var(--text-muted)] px-1">{description}</p>}
    </div>
  );
};

// صوت يدعم studyall://media/
const MediaAudioCard: React.FC<{ url: string; description?: string | null }> = ({
  url,
  description,
}) => {
  const resolved = useResolvedMediaUrl(url);
  return (
    <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-primary)]">
        <Headphones className="w-4 h-4" />
        <span>{description || 'مقطع صوتي للشرح'}</span>
      </div>
      {resolved ? (
        <audio controls src={resolved} className="w-full" />
      ) : (
        <p className="text-xs text-[var(--text-muted)]">
          {url ? 'جاري تحميل الملف الصوتي...' : 'لم يتم إرفاق ملف صوتي.'}
        </p>
      )}
    </div>
  );
};

// PDF يدعم studyall://media/
const MediaPdfCard: React.FC<{
  url: string;
  title?: string | null;
  fileName?: string | null;
}> = ({ url, title, fileName }) => {
  const resolved = useResolvedMediaUrl(url);
  return (
    <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <span className="text-sm font-extrabold text-[var(--text-primary)] block truncate">
            {title || fileName || 'ملف PDF مرفق'}
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">مذكرة / مستند دراسي PDF</span>
        </div>
      </div>
      {resolved && sanitizeSafeUrl(resolved, { allowDataMedia: true }) && (
        <div className="flex items-center gap-2">
          <a
            href={sanitizeSafeUrl(resolved, { allowDataMedia: true })}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>فتح</span>
          </a>
          <a
            href={sanitizeSafeUrl(resolved, { allowDataMedia: true })}
            download={fileName || title || 'document.pdf'}
            className="px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>تحميل</span>
          </a>
        </div>
      )}
    </div>
  );
};

// ملف مرفق عام قابل للتحميل (FILE)
const MediaFileCard: React.FC<{
  url: string;
  fileName: string;
  fileSize?: number;
  description?: string;
}> = ({ url, fileName, fileSize, description }) => {
  const resolved = useResolvedMediaUrl(url);
  return (
    <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-500 flex items-center justify-center shrink-0">
          <Paperclip className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <span dir="auto" className="text-sm font-extrabold text-[var(--text-primary)] block truncate">
            {fileName || 'ملف مرفق'}
          </span>
          <span className="text-[11px] text-[var(--text-muted)] block">
            {description || 'ملف مرفق للتحميل'}
            {fileSize ? ` · ${formatFileSize(fileSize)}` : ''}
          </span>
        </div>
      </div>
      {resolved && sanitizeSafeUrl(resolved, { allowDataMedia: true }) && (
        <a
          href={sanitizeSafeUrl(resolved, { allowDataMedia: true })}
          download={fileName || 'attachment'}
          className="px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>تحميل الملف</span>
        </a>
      )}
    </div>
  );
};

// بطاقة الامتحان المرتبط (EXAM) مع فتح StudyAllExamRunner مباشرة
const LinkedExamCard: React.FC<{
  block: ExamBlock;
  examsMap?: Record<string, StudyAllExamEntity>;
  questionsMap: Record<string, ImtQuestion>;
  isPreview?: boolean;
}> = ({ block, examsMap, questionsMap, isPreview }) => {
  const [running, setRunning] = useState(false);
  const exam =
    (examsMap && examsMap[block.examGlobalId]) ||
    (block.examGlobalId ? studyAllStorage.getExamById(block.examGlobalId) : undefined);

  if (!exam) {
    return (
      <div className="p-5 rounded-3xl bg-[var(--bg-surface)] border border-dashed border-purple-500/40 flex items-center gap-3 text-xs text-[var(--text-muted)]">
        <ClipboardCheck className="w-5 h-5 text-purple-500 shrink-0" />
        <span>
          {block.title
            ? `امتحان مرتبط: "${block.title}" (غير متاح محلياً — استورد ملف .imt المرتبط).`
            : 'بلوك امتحان — لم يتم اختيار امتحان مرتبط بعد.'}
        </span>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-3xl bg-[var(--bg-surface)] border-2 border-purple-500/35 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
            <span className="inline-flex items-center gap-1 text-purple-500">
              <ClipboardCheck className="w-4 h-4" />
              <span>{exam.mode === 'PRACTICE' ? 'تدريب تفاعلي (.imt)' : 'امتحان رسمي (.imt)'}</span>
            </span>
            <span className="text-[var(--text-muted)] font-mono flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {exam.durationMinutes} دقيقة
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)] truncate">
            {exam.title}
          </h3>
          {(block.description || exam.description) && (
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {block.description || exam.description}
            </p>
          )}
          <div className="text-[11px] font-mono text-[var(--text-muted)]">
            {exam.questionGlobalIds.length} سؤال · الدرجة الكلية {exam.totalScore}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setRunning(true)}
          className="px-6 py-3 rounded-2xl text-white text-xs font-extrabold shadow-md shrink-0 transition-transform active:scale-95"
          style={{
            background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
          }}
        >
          بدء الامتحان الآن
        </button>
      </div>

      {running && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg-canvas)]">
          <StudyAllExamRunner
            exam={exam}
            questions={Object.values(questionsMap)}
            isPreview={isPreview}
            onClose={() => setRunning(false)}
          />
        </div>
      )}
    </>
  );
};

// نموذج تفاعلي / استبيان (FORM)
const InteractiveFormCard: React.FC<{
  block: FormBlock;
  courseId?: string;
  pageId?: string;
  studentId?: string | null;
  studentName?: string;
  isPreview?: boolean;
}> = ({ block, courseId = '', pageId = '', studentId, studentName = 'طالب', isPreview }) => {
  const [values, setValues] = useState<Record<string, string | string[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (const f of block.fields) {
      if (f.required) {
        const val = values[f.id];
        if (!val || (Array.isArray(val) && val.length === 0) || (typeof val === 'string' && !val.trim())) {
          setErrorMsg(`يرجى إكمال الحقل الإلزامي: "${f.label}"`);
          return;
        }
      }
    }
    setErrorMsg('');
    if (!isPreview) {
      studyAllStorage.saveFormSubmission({
        id: makeUuid(),
        courseId,
        pageId,
        formBlockId: block.id,
        formTitle: block.title,
        studentId: studentId || 'guest',
        studentName,
        values,
        submittedAt: new Date().toISOString(),
      });
    }
    setSubmitted(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-[var(--bg-surface)] border-2 border-cyan-500/30 p-5 sm:p-6 space-y-4 shadow-sm"
    >
      <div className="space-y-1 border-b border-[var(--border-subtle)] pb-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-cyan-500">
          <FormInput className="w-4 h-4" />
          <span>نموذج تفاعلي / استبيان</span>
        </span>
        <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
          {block.title}
        </h3>
        {block.description && (
          <p className="text-xs text-[var(--text-muted)]">{block.description}</p>
        )}
      </div>

      {submitted ? (
        <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="text-sm font-extrabold text-emerald-500">
            تم إرسال إجاباتك بنجاح! شكراً لمشاركتك.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setValues({});
            }}
            className="px-4 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
          >
            إرسال رد آخر
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {block.fields.map((field) => (
              <div key={field.id} className="space-y-1.5">
                <label dir="auto" className="block text-xs font-extrabold text-[var(--text-primary)]">
                  {field.label}
                  {field.required && <span className="text-rose-500 mr-1">*</span>}
                </label>

                {field.fieldType === 'text' && (
                  <input
                    type="text"
                    dir="auto"
                    value={typeof values[field.id] === 'string' ? (values[field.id] as string) : ''}
                    onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                    placeholder={field.placeholder || 'اكتب إجابتك...'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                )}

                {field.fieldType === 'textarea' && (
                  <textarea
                    rows={3}
                    dir="auto"
                    value={typeof values[field.id] === 'string' ? (values[field.id] as string) : ''}
                    onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                    placeholder={field.placeholder || 'اكتب إجابتك بالتفصيل...'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  />
                )}

                {field.fieldType === 'select' && (
                  <select
                    value={typeof values[field.id] === 'string' ? (values[field.id] as string) : ''}
                    onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  >
                    <option value="">-- اختر --</option>
                    {(field.options || []).map((opt, idx) => (
                      <option key={idx} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                )}

                {field.fieldType === 'radio' && (
                  <div className="space-y-1.5">
                    {(field.options || []).map((opt, idx) => (
                      <label
                        key={idx}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={`form-${block.id}-${field.id}`}
                          checked={values[field.id] === opt}
                          onChange={() => setValues((p) => ({ ...p, [field.id]: opt }))}
                          className="accent-cyan-500"
                        />
                        <span dir="auto">{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {field.fieldType === 'checkbox' && (
                  <div className="space-y-1.5">
                    {(field.options || []).map((opt, idx) => {
                      const arr = Array.isArray(values[field.id]) ? (values[field.id] as string[]) : [];
                      const checked = arr.includes(opt);
                      return (
                        <label
                          key={idx}
                          className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...arr, opt]
                                : arr.filter((x) => x !== opt);
                              setValues((p) => ({ ...p, [field.id]: next }));
                            }}
                            className="accent-cyan-500"
                          />
                          <span dir="auto">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-500">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-2 shadow-sm"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{block.submitLabel || 'إرسال الإجابات'}</span>
          </button>
        </>
      )}
    </form>
  );
};

// سؤال تفاعلي فردي
const InteractiveQuestionCard: React.FC<{
  question: ImtQuestion;
  questionsMap: Record<string, ImtQuestion>;
  indexLabel?: string;
}> = ({ question, questionsMap, indexLabel }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const isCorrect = selectedIdx === question.correctOptionIndex;

  return (
    <div
      dir={question.isRtl ? 'rtl' : 'ltr'}
      className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--color-primary)]">
          <HelpCircle className="w-4 h-4" />
          <span>{indexLabel || 'سؤال تفاعلي'}</span>
        </div>
        {question.points ? (
          <span className="text-[11px] font-mono font-bold text-[var(--text-muted)]">
            {question.points} درجة
          </span>
        ) : null}
      </div>

      <ContentBlockRenderer blocks={question.blocks} questionsMap={questionsMap} compact />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {question.options.map((optBlocks, idx) => {
          const isPicked = selectedIdx === idx;
          const isRightChoice = idx === question.correctOptionIndex;

          let cardClass =
            'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--color-primary)]';
          if (checked) {
            if (isRightChoice) cardClass = 'border-emerald-500 bg-emerald-500/10';
            else if (isPicked && !isRightChoice) cardClass = 'border-rose-500 bg-rose-500/10';
            else cardClass = 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-70';
          } else if (isPicked) {
            cardClass = 'border-[var(--color-primary)] bg-[var(--color-primary)]/10';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => !checked && setSelectedIdx(idx)}
              className={`p-3.5 rounded-2xl border-2 text-right transition-all flex items-start gap-3 ${cardClass}`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 border ${
                  checked && isRightChoice
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : checked && isPicked && !isRightChoice
                    ? 'bg-rose-500 border-rose-500 text-white'
                    : isPicked
                    ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {checked && isRightChoice ? (
                  <Check className="w-3.5 h-3.5" />
                ) : checked && isPicked && !isRightChoice ? (
                  <XCircle className="w-3.5 h-3.5" />
                ) : (
                  String.fromCharCode(65 + idx)
                )}
              </span>
              <div className="flex-1 text-right">
                <ContentBlockRenderer blocks={optBlocks} questionsMap={questionsMap} compact />
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {!checked ? (
          <button
            type="button"
            disabled={selectedIdx === null}
            onClick={() => setChecked(true)}
            className="px-5 py-2 rounded-xl text-xs font-extrabold text-white disabled:opacity-40 transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            تحقق من الإجابة
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 w-full justify-between">
            <div
              className={`flex items-center gap-2 text-xs font-extrabold ${
                isCorrect ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>إجابة صحيحة! أحسنت.</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>إجابة غير صحيحة — راجع الإجابة المظللة بالأخضر.</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedIdx(null);
                setChecked(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        )}
      </div>

      {checked && question.explanation && question.explanation.length > 0 && (
        <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--color-primary)]/30 space-y-2">
          <span className="text-xs font-extrabold text-[var(--color-primary)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>الشرح والتفسير:</span>
          </span>
          <ContentBlockRenderer blocks={question.explanation} questionsMap={questionsMap} compact />
        </div>
      )}
    </div>
  );
};

// كويز مصغر داخل الصفحة
const InteractiveQuizCard: React.FC<{
  block: QuizBlock;
  questionsMap: Record<string, ImtQuestion>;
}> = ({ block, questionsMap }) => {
  const orderedQuestions = useMemo(() => {
    const list = (block.questionGlobalIds || [])
      .map((id) => questionsMap[id])
      .filter((q): q is ImtQuestion => Boolean(q));
    if (block.randomizeQuestions) {
      return [...list].sort(() => Math.random() - 0.5);
    }
    return list;
  }, [block.id, block.questionGlobalIds.join(','), block.randomizeQuestions]);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const scoreInfo = useMemo(() => {
    let correct = 0;
    orderedQuestions.forEach((q) => {
      if (answers[q.globalId] === q.correctOptionIndex) correct += 1;
    });
    const total = orderedQuestions.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, total, pct, passed: pct >= (block.passingScore || 50) };
  }, [answers, orderedQuestions, block.passingScore]);

  if (orderedQuestions.length === 0) {
    return (
      <div className="p-5 rounded-3xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
        كويز «{block.title}» — لم يتم إرفاق أسئلة لهذا الكويز بعد.
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-[var(--bg-surface)] border-2 border-[var(--color-secondary)]/30 p-5 sm:p-6 space-y-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-[11px] font-extrabold text-[var(--color-secondary)] flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            <span>كويز / اختبار مصغر داخل الدرس</span>
          </span>
          <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)] mt-0.5">
            {block.title}
          </h3>
        </div>
        <div className="text-xs text-[var(--text-muted)] font-mono">
          {orderedQuestions.length} سؤال · النجاح من {block.passingScore}%
        </div>
      </div>

      {submitted && block.showResultImmediately && (
        <div
          className={`p-5 rounded-2xl border-2 text-center space-y-2 ${
            scoreInfo.passed
              ? 'bg-emerald-500/10 border-emerald-500/40'
              : 'bg-rose-500/10 border-rose-500/40'
          }`}
        >
          <div className="text-2xl font-black font-mono text-[var(--text-primary)]">
            {scoreInfo.correct} / {scoreInfo.total} ({scoreInfo.pct}%)
          </div>
          <p className={`text-xs font-extrabold ${scoreInfo.passed ? 'text-emerald-500' : 'text-rose-500'}`}>
            {scoreInfo.passed
              ? 'ممتاز! اجتزت الكويز بنجاح.'
              : `لم تصل لنسبة النجاح (${block.passingScore}%). راجع الشرح وحاول مرة أخرى.`}
          </p>
        </div>
      )}

      {submitted && !block.showResultImmediately && (
        <div className="p-4 rounded-2xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 text-center text-xs font-bold text-[var(--color-primary)]">
          تم تسليم إجابات الكويز بنجاح! (إظهار النتيجة الفوري معطّل من قِبل المدرس)
        </div>
      )}

      <div className="space-y-4">
        {orderedQuestions.map((q, qIdx) => {
          const picked = answers[q.globalId];
          const isCorrect = picked === q.correctOptionIndex;

          return (
            <div
              key={q.globalId}
              className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3"
            >
              <div className="text-xs font-extrabold text-[var(--color-primary)]">
                السؤال {qIdx + 1} من {orderedQuestions.length}
              </div>
              <ContentBlockRenderer blocks={q.blocks} questionsMap={questionsMap} compact />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((optBlocks, oIdx) => {
                  const isSelected = picked === oIdx;
                  const isRight = oIdx === q.correctOptionIndex;
                  const reveal = submitted && block.showResultImmediately;

                  let styleClass =
                    'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--color-primary)]';
                  if (reveal) {
                    if (isRight) styleClass = 'border-emerald-500 bg-emerald-500/10';
                    else if (isSelected && !isRight) styleClass = 'border-rose-500 bg-rose-500/10';
                  } else if (isSelected) {
                    styleClass = 'border-[var(--color-primary)] bg-[var(--color-primary)]/10';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() =>
                        !submitted &&
                        setAnswers((prev) => ({ ...prev, [q.globalId]: oIdx }))
                      }
                      className={`p-3 rounded-xl border text-right flex items-start gap-2.5 transition-all ${styleClass}`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                          reveal && isRight
                            ? 'bg-emerald-500 text-white'
                            : reveal && isSelected && !isRight
                            ? 'bg-rose-500 text-white'
                            : isSelected
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <div className="flex-1 text-right">
                        <ContentBlockRenderer blocks={optBlocks} questionsMap={questionsMap} compact />
                      </div>
                    </button>
                  );
                })}
              </div>

              {submitted && block.showResultImmediately && q.explanation && q.explanation.length > 0 && (
                <div
                  className={`p-3 rounded-xl text-xs border ${
                    isCorrect
                      ? 'bg-emerald-500/5 border-emerald-500/30'
                      : 'bg-rose-500/5 border-rose-500/30'
                  }`}
                >
                  <span className="font-bold text-[var(--color-primary)] block mb-1">الشرح:</span>
                  <ContentBlockRenderer blocks={q.explanation} questionsMap={questionsMap} compact />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-2">
        {!submitted ? (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="px-6 py-2.5 rounded-xl text-white text-xs font-extrabold shadow-md transition-transform active:scale-95"
            style={{
              background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
            }}
          >
            تسليم الكويز وعرض النتيجة
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
            className="px-5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة حل الكويز</span>
          </button>
        )}
        <span className="text-[11px] text-[var(--text-muted)] font-mono">
          أجبت على {Object.keys(answers).length} من {orderedQuestions.length}
        </span>
      </div>
    </div>
  );
};

export const ContentBlockRenderer: React.FC<ContentBlockRendererProps> = ({
  blocks,
  questionsMap,
  examsMap,
  courseId,
  pageId,
  studentId,
  studentName,
  isPreview = false,
  showHidden = false,
  compact = false,
}) => {
  const visibleBlocks = useMemo(
    () => (blocks || []).filter((b) => showHidden || !b.isHidden),
    [blocks, showHidden]
  );

  if (visibleBlocks.length === 0) {
    if (compact) return null;
    return (
      <div className="py-12 text-center rounded-3xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
        لا يوجد محتوى ظاهر في هذه الصفحة حالياً.
      </div>
    );
  }

  return (
    <div className={compact ? 'space-y-2' : 'space-y-5'}>
      {visibleBlocks.map((block) => {
        const hiddenWrapperClass = block.isHidden
          ? 'opacity-50 ring-2 ring-dashed ring-amber-500/50 rounded-2xl p-2 relative'
          : '';

        return (
          <div key={block.id} className={hiddenWrapperClass}>
            {block.isHidden && showHidden && (
              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-500 mb-1">
                <EyeOff className="w-3 h-3" />
                <span>مخفي عن الطالب</span>
              </div>
            )}

            {block.type === 'text' && (
              <SafeFormattedText
                text={block.text}
                dir={
                  block.direction === 'RTL'
                    ? 'rtl'
                    : block.direction === 'LTR'
                    ? 'ltr'
                    : 'auto'
                }
              />
            )}

            {block.type === 'image' && (
              <MediaImageCard
                url={block.url}
                caption={block.caption}
                fileName={block.fileName}
                compact={compact}
              />
            )}

            {block.type === 'video' && (
              <MediaVideoCard url={block.url} description={block.description} />
            )}

            {block.type === 'audio' && (
              <MediaAudioCard url={block.url} description={block.description} />
            )}

            {block.type === 'pdf' && (
              <MediaPdfCard url={block.url} title={block.title} fileName={block.fileName} />
            )}

            {block.type === 'file' && (
              <MediaFileCard
                url={block.url}
                fileName={block.fileName}
                fileSize={block.fileSize}
                description={block.description}
              />
            )}

            {block.type === 'note' && (
              <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <SafeFormattedText text={block.text} />
                </div>
              </div>
            )}

            {block.type === 'warning' && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <SafeFormattedText text={block.text} />
                </div>
              </div>
            )}

            {block.type === 'quote' && (
              <blockquote className="p-5 rounded-2xl bg-[var(--bg-surface)] border-r-4 border-[var(--color-secondary)] space-y-2">
                <Quote className="w-5 h-5 text-[var(--color-secondary)] opacity-70" />
                <p dir="auto" className="text-sm font-bold text-[var(--text-primary)] leading-relaxed">
                  {block.text}
                </p>
                {block.author && (
                  <footer className="text-xs text-[var(--text-muted)] font-semibold">
                    — {block.author}
                  </footer>
                )}
              </blockquote>
            )}

            {block.type === 'quran' && (
              <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/30 text-center space-y-2">
                <p className="text-lg font-extrabold text-[var(--text-primary)] leading-loose">
                  ﴿ {block.text} ﴾
                </p>
              </div>
            )}

            {block.type === 'divider' && (
              <hr className="border-t border-[var(--border-subtle)] my-2" />
            )}

            {block.type === 'slide_break' && (
              <div className="flex items-center gap-3 py-2 text-[11px] font-bold text-[var(--text-muted)]">
                <div className="flex-1 h-px bg-[var(--border-subtle)] border-dashed" />
                <span>فاصل شرائح</span>
                <div className="flex-1 h-px bg-[var(--border-subtle)] border-dashed" />
              </div>
            )}

            {block.type === 'html_page' && (
              <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <div className="px-4 py-2 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-primary)]">
                  {block.title || 'نشاط تفاعلي HTML'}
                </div>
                <iframe
                  title={block.title || 'نشاط تفاعلي'}
                  sandbox="allow-scripts"
                  referrerPolicy="no-referrer"
                  srcDoc={block.htmlContent || ''}
                  className="w-full min-h-[260px] bg-white"
                />
              </div>
            )}

            {block.type === 'question' && (() => {
              const q = questionsMap[block.questionGlobalId];
              if (!q) {
                return (
                  <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                    سؤال تفاعلي غير مرتبط (يرجى اختيار سؤال من بنك الأسئلة).
                  </div>
                );
              }
              return <InteractiveQuestionCard question={q} questionsMap={questionsMap} />;
            })()}

            {block.type === 'quiz' && (
              <InteractiveQuizCard block={block} questionsMap={questionsMap} />
            )}

            {block.type === 'exam' && (
              <LinkedExamCard
                block={block}
                examsMap={examsMap}
                questionsMap={questionsMap}
                isPreview={isPreview}
              />
            )}

            {block.type === 'form' && (
              <InteractiveFormCard
                block={block}
                courseId={courseId}
                pageId={pageId}
                studentId={studentId}
                studentName={studentName}
                isPreview={isPreview}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
