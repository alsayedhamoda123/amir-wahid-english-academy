/**
 * @file AddContentDialog.tsx
 * نافذة «إضافة محتوى» المنظمة لعرض كافة الأنواع الـ 10 الأساسية المتوافقة مع Study All
 * بالإضافة إلى البلوكات المساعدة (كويز، ملاحظة، تنبيه، اقتباس، آية، فواصل)
 */

import React from 'react';
import { ContentBlockType } from '../../types/studyall';
import {
  AlertTriangle,
  Award,
  BookOpen,
  ClipboardCheck,
  Code2,
  FileText,
  FormInput,
  Headphones,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Minus,
  Paperclip,
  Quote,
  SeparatorHorizontal,
  Type,
  Video,
  X,
} from 'lucide-react';

interface AddContentDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (type: ContentBlockType) => void;
}

interface ContentTypeOption {
  type: ContentBlockType;
  code: string;
  label: string;
  description: string;
  accent: string;
  icon: React.ReactNode;
}

const CORE_10_TYPES: ContentTypeOption[] = [
  {
    type: 'text',
    code: 'TEXT',
    label: 'نص شرح ومقال',
    description: 'فقرات وعناوين وقوائم وأكواد برمجية مع دعم RTL/LTR وdir="auto"',
    accent: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    icon: <Type className="w-5 h-5" />,
  },
  {
    type: 'image',
    code: 'IMAGE',
    label: 'صورة أو مخطط',
    description: 'رفع صورة من جهازك (تُحفظ داخل .crs) أو إضافة رابط مع تعليق وتكبير',
    accent: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    icon: <ImageIcon className="w-5 h-5" />,
  },
  {
    type: 'video',
    code: 'VIDEO',
    label: 'فيديو تعليمي',
    description: 'رابط YouTube (عادي، Shorts، Live) أو Vimeo أو رفع ملف MP4 مباشر',
    accent: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    icon: <Video className="w-5 h-5" />,
  },
  {
    type: 'audio',
    code: 'AUDIO',
    label: 'مقطع صوتي',
    description: 'تسجيل شرح صوتي MP3/WAV/M4A أو رابط خارجي مع مشغل مدمج',
    accent: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    icon: <Headphones className="w-5 h-5" />,
  },
  {
    type: 'pdf',
    code: 'PDF',
    label: 'مذكرة PDF',
    description: 'إرفاق ملخص أو شيت PDF مع أزرار عرض مباشر وتحميل للطالب',
    accent: 'text-red-500 bg-red-500/10 border-red-500/20',
    icon: <FileText className="w-5 h-5" />,
  },
  {
    type: 'question',
    code: 'QUESTION',
    label: 'سؤال تفاعلي',
    description: 'سؤال اختيار من متعدد مع تصحيح فوري وشرح الإجابة الصحيحة',
    accent: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
    icon: <HelpCircle className="w-5 h-5" />,
  },
  {
    type: 'exam',
    code: 'EXAM',
    label: 'امتحان كامل (.imt)',
    description: 'ربط امتحان مستقل كامل بمدته وإعداداته وتصديره المباشر بصيغة .imt',
    accent: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    icon: <ClipboardCheck className="w-5 h-5" />,
  },
  {
    type: 'form',
    code: 'FORM',
    label: 'نموذج تفاعلي / استبيان',
    description: 'جمع آراء الطلاب أو إجابات الواجب النصية والاختيارات داخل الدرس',
    accent: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
    icon: <FormInput className="w-5 h-5" />,
  },
  {
    type: 'html_page',
    code: 'HTML',
    label: 'كود HTML تفاعلي',
    description: 'تجربة أو محاكاة برمجية تُعرض داخل إطار معزول آمن (Sandbox)',
    accent: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
    icon: <Code2 className="w-5 h-5" />,
  },
  {
    type: 'file',
    code: 'FILE',
    label: 'ملف مرفق للتحميل',
    description: 'ملف أكواد أو ZIP أو Word أو PowerPoint يُحفظ داخل الكورس للتحميل',
    accent: 'text-teal-500 bg-teal-500/10 border-teal-500/20',
    icon: <Paperclip className="w-5 h-5" />,
  },
];

const EXTRA_BLOCKS: Array<{
  type: ContentBlockType;
  label: string;
  icon: React.ReactNode;
}> = [
  { type: 'quiz', label: 'كويز مصغر (مجموعة أسئلة)', icon: <Award className="w-4 h-4" /> },
  { type: 'note', label: 'ملاحظة مهمة', icon: <Info className="w-4 h-4" /> },
  { type: 'warning', label: 'تنبيه / تحذير', icon: <AlertTriangle className="w-4 h-4" /> },
  { type: 'quote', label: 'اقتباس / قاعدة', icon: <Quote className="w-4 h-4" /> },
  { type: 'quran', label: 'آية قرآنية', icon: <BookOpen className="w-4 h-4" /> },
  { type: 'divider', label: 'خط فاصل', icon: <Minus className="w-4 h-4" /> },
  { type: 'slide_break', label: 'فاصل شرائح', icon: <SeparatorHorizontal className="w-4 h-4" /> },
];

export const AddContentDialog: React.FC<AddContentDialogProps> = ({
  open,
  onClose,
  onSelect,
}) => {
  if (!open) return null;

  const handlePick = (type: ContentBlockType) => {
    onSelect(type);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h3 className="text-lg font-black text-[var(--text-primary)]">
              إضافة محتوى إلى الصفحة
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              اختر نوع البلوك — جميع الأنواع الـ 10 متوافقة بالكامل مع Study All
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* الأنواع الـ 10 الأساسية */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CORE_10_TYPES.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => handlePick(item.type)}
              className="group p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] transition-all text-right flex items-start gap-3.5"
            >
              <div
                className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${item.accent}`}
              >
                {item.icon}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-[var(--text-primary)] group-hover:text-[var(--color-primary)]">
                    {item.label}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[var(--text-muted)]">
                    {item.code}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* بلوكات مساعدة وتنسيقية */}
        <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
          <span className="text-xs font-extrabold text-[var(--text-muted)] block">
            عناصر تنسيق وتدريب إضافية:
          </span>
          <div className="flex flex-wrap gap-2">
            {EXTRA_BLOCKS.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => handlePick(item.type)}
                className="px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--color-primary)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 transition-colors"
              >
                <span className="text-[var(--color-primary)]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
