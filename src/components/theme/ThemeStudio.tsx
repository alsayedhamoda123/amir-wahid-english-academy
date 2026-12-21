/**
 * @file ThemeStudio.tsx
 * استوديو الثيمات التفاعلي الكامل (100 ثيم + ثيمات مخصصة)
 * مطابق لتصميم Theme Studio المرجعي: مكتبة الثيمات + معاينة مباشرة + فاحص المتغيرات والتباين + استيراد/تصدير JSON.
 */

import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import {
  ALL_THEME_STYLES,
  AVAILABLE_ARABIC_FONTS,
  THEME_STYLE_LABELS,
  ThemePack,
  ThemeStyle,
  ThemeOverrides,
  ensureFontLoaded,
  exportThemeJson,
  getContrastRatio,
  parseImportedThemeJson,
  resolveEffectiveTheme,
} from '../../lib/themeEngine';
import {
  Palette,
  Search,
  Sun,
  Moon,
  Upload,
  Download,
  RotateCcw,
  Check,
  Sparkles,
  Copy,
  SlidersHorizontal,
  Eye,
  LayoutGrid,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

interface ThemeStudioProps {
  persistAsDefault?: boolean;
  compact?: boolean;
}

export const ThemeStudio: React.FC<ThemeStudioProps> = ({
  persistAsDefault = true,
  compact = false,
}) => {
  const {
    allThemes,
    activeThemeId,
    themeOverrides,
    selectTheme,
    updateThemeOverrides,
    resetThemeOverrides,
    addCustomTheme,
    showToast,
  } = useApp();

  const [selectedId, setSelectedId] = useState<string>(activeThemeId);
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'dark' | 'light'>('all');
  const [styleFilter, setStyleFilter] = useState<'all' | ThemeStyle>('all');
  const [mobilePane, setMobilePane] = useState<'gallery' | 'preview'>('gallery');
  const [draftOverrides, setDraftOverrides] = useState<ThemeOverrides>(() => themeOverrides || {});
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedRawTheme = useMemo(
    () => allThemes.find((t) => t.id === selectedId) || allThemes[0],
    [allThemes, selectedId]
  );

  const previewTheme = useMemo(
    () => resolveEffectiveTheme(selectedRawTheme, draftOverrides),
    [selectedRawTheme, draftOverrides]
  );

  const filteredThemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allThemes.filter((t) => {
      if (modeFilter !== 'all' && t.mode !== modeFilter) return false;
      if (styleFilter !== 'all' && t.style !== styleFilter) return false;
      if (q) {
        const hay = `${t.name} ${t.id} ${t.typography.arabicFont} ${t.style} ${THEME_STYLE_LABELS[t.style]}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [allThemes, searchQuery, modeFilter, styleFilter]);

  const darkCount = useMemo(() => allThemes.filter((t) => t.mode === 'dark').length, [allThemes]);
  const lightCount = useMemo(() => allThemes.filter((t) => t.mode === 'light').length, [allThemes]);

  const textContrast = getContrastRatio(previewTheme.colors.textPrimary, previewTheme.colors.surface);
  const btnContrast = getContrastRatio(previewTheme.colors.onPrimary, previewTheme.colors.primary);

  const handleSelectCandidate = (t: ThemePack) => {
    setSelectedId(t.id);
    setDraftOverrides({});
    ensureFontLoaded(t.typography.googleFamily);
    // معاينة فورية خفيفة على المنصة عند الضغط على أي ثيم لتجربة فورية مبهرة
    selectTheme(t.id, false);
    if (window.innerWidth < 1024) {
      setMobilePane('preview');
    }
  };

  const handleApplyTheme = () => {
    selectTheme(selectedRawTheme.id, persistAsDefault);
    const hasOverrides = Object.values(draftOverrides).some((v) => v !== undefined && v !== '');
    updateThemeOverrides(hasOverrides ? draftOverrides : undefined, persistAsDefault);
    showToast(
      persistAsDefault
        ? `تم تطبيق ثيم "${selectedRawTheme.name}" كافتراضي للمنصة!`
        : `تم تفعيل ثيم "${selectedRawTheme.name}" بنجاح!`,
      'success'
    );
  };

  const handleResetOverrides = () => {
    setDraftOverrides({});
    resetThemeOverrides();
    showToast('تمت استعادة ألوان وحواف الثيم الأصلية.', 'info');
  };

  const handleExportJson = () => {
    const json = exportThemeJson(selectedRawTheme, draftOverrides);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theme-${selectedRawTheme.id}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`تم تصدير ملف theme-${selectedRawTheme.id}.json`, 'success');
  };

  const handleCopyToken = (val: string) => {
    navigator.clipboard?.writeText(val).then(() => {
      showToast(`تم نسخ ${val}`, 'info');
    });
  };

  const handleImportSubmit = (rawContent?: string) => {
    const text = rawContent ?? importText;
    const res = parseImportedThemeJson(text);
    if (!res.valid || !res.theme) {
      setImportErrors(res.errors);
      return;
    }
    setImportErrors([]);
    addCustomTheme(res.theme, true);
    setSelectedId(res.theme.id);
    setDraftOverrides({});
    setShowImportModal(false);
    setImportText('');
    showToast(`تم استيراد وتطبيق ثيم "${res.theme.name}" بنجاح!`, 'success');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setImportText(content);
      handleImportSubmit(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSwitchPreviewMode = (targetMode: 'light' | 'dark') => {
    const sameStyle = allThemes.find(
      (t) => t.mode === targetMode && t.style === selectedRawTheme.style
    );
    const fallback = sameStyle || allThemes.find((t) => t.mode === targetMode);
    if (fallback) {
      handleSelectCandidate(fallback);
    }
  };

  const tokenRows = [
    { label: 'اللون الأساسي (primary)', value: previewTheme.colors.primary },
    { label: 'اللون الثانوي (secondary)', value: previewTheme.colors.secondary },
    { label: 'الخلفية (background)', value: previewTheme.colors.background },
    { label: 'البطاقات (surface)', value: previewTheme.colors.surface },
    { label: 'النص الأساسي (text)', value: previewTheme.colors.textPrimary },
    { label: 'الحدود (outline)', value: previewTheme.colors.outline },
    { label: 'الخط العربي (font)', value: previewTheme.typography.arabicFont },
    { label: 'النمط (style)', value: `${THEME_STYLE_LABELS[previewTheme.style]} (${previewTheme.style})` },
  ];

  return (
    <div className="space-y-6 text-right">
      {/* Header matching Theme Studio reference */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[var(--th-primary)]">
            <Palette className="w-4 h-4" />
            <span>Ustaz Theme Studio · {allThemes.length} ثيم جاهز</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[var(--th-text)]">
            استوديو الثيمات
          </h2>
          <p className="text-xs sm:text-sm text-[var(--th-text-muted)]">
            اختر ثيماً من بين {allThemes.length} ثيم ({darkCount} داكن · {lightCount} فاتح) أو عدّل الألوان وشاهد النتيجة مباشرة على المنصة بالكامل.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setImportErrors([]);
              setShowImportModal(true);
            }}
            className="th-btn-outline text-xs sm:text-sm px-4"
          >
            <Upload className="w-4 h-4" />
            <span>استيراد ثيم</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="th-btn-outline text-xs sm:text-sm px-4"
          >
            <Download className="w-4 h-4" />
            <span>تصدير JSON</span>
          </button>

          <button
            type="button"
            onClick={handleApplyTheme}
            className="th-btn-primary text-xs sm:text-sm px-5"
          >
            <Check className="w-4 h-4" />
            <span>تطبيق الثيم</span>
          </button>
        </div>
      </div>

      {/* Mobile View Switcher Tabs */}
      <div className="grid grid-cols-2 gap-2 lg:hidden th-card p-1.5">
        <button
          type="button"
          onClick={() => setMobilePane('gallery')}
          className={`min-h-[44px] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
            mobilePane === 'gallery' ? 'th-chip-active' : 'text-[var(--th-text-muted)]'
          }`}
          style={{ borderRadius: 'var(--th-radius-sm)' }}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>مكتبة الثيمات ({filteredThemes.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`min-h-[44px] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
            mobilePane === 'preview' ? 'th-chip-active' : 'text-[var(--th-text-muted)]'
          }`}
          style={{ borderRadius: 'var(--th-radius-sm)' }}
        >
          <Eye className="w-4 h-4" />
          <span>المعاينة والتخصيص</span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Pane (RTL): Theme Gallery */}
        <div
          className={`${
            mobilePane === 'preview' ? 'hidden lg:block' : 'block'
          } lg:col-span-7 th-card p-4 sm:p-5 space-y-4`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-sm sm:text-base font-black text-[var(--th-text)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--th-primary)]" />
              <span>مكتبة الثيمات</span>
              <span className="text-xs font-mono font-bold text-[var(--th-text-muted)]">
                ({filteredThemes.length} / {allThemes.length})
              </span>
            </h3>

            {/* Mode filter */}
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'dark', label: 'داكن' },
                  { id: 'light', label: 'فاتح' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeFilter(m.id)}
                  className={`th-chip ${modeFilter === m.id ? 'th-chip-active' : ''}`}
                >
                  {m.id === 'dark' && <Moon className="w-3.5 h-3.5" />}
                  {m.id === 'light' && <Sun className="w-3.5 h-3.5" />}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--th-text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الثيم أو الخط العربي (مثال: Cairo, Glass, Indigo...)"
              className="th-input pr-10 text-xs sm:text-sm"
            />
          </div>

          {/* Style Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => setStyleFilter('all')}
              className={`th-chip ${styleFilter === 'all' ? 'th-chip-active' : ''}`}
            >
              كل الأنماط
            </button>
            {ALL_THEME_STYLES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStyleFilter(st)}
                className={`th-chip ${styleFilter === st ? 'th-chip-active' : ''}`}
              >
                {THEME_STYLE_LABELS[st]}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          {filteredThemes.length === 0 ? (
            <div className="text-center py-14 text-sm text-[var(--th-text-muted)]">
              لا توجد ثيمات مطابقة لبحثك. جرّب مسح الفلاتر.
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto pl-1 ${
                compact ? 'max-h-[460px]' : 'max-h-[680px]'
              }`}
            >
              {filteredThemes.map((t) => {
                const isSelected = t.id === selectedRawTheme.id;
                const isApplied = t.id === activeThemeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectCandidate(t)}
                    className="group text-right p-2.5 transition-all focus:outline-none relative"
                    style={{
                      backgroundColor: t.colors.surface,
                      color: t.colors.textPrimary,
                      borderRadius: `${Math.min(t.shapes.medium, 18)}px`,
                      border: isSelected
                        ? `2px solid ${t.colors.primary}`
                        : `1px solid ${t.colors.outline}`,
                      boxShadow: isSelected
                        ? `0 8px 22px -6px ${t.colors.primary}66`
                        : '0 2px 6px rgba(0,0,0,0.06)',
                    }}
                  >
                    {/* Gradient Strip */}
                    <div
                      className="h-12 w-full mb-2.5 relative overflow-hidden"
                      style={{
                        background: t.gradients.brand,
                        borderRadius: `${Math.min(t.shapes.small, 12)}px`,
                      }}
                    >
                      {isApplied && (
                        <span
                          className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow"
                          style={{
                            backgroundColor: t.colors.onPrimary,
                            color: t.colors.primary,
                          }}
                          title="الثيم النشط"
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                      <span
                        className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 text-[9px] font-bold rounded"
                        style={{
                          backgroundColor: 'rgba(0,0,0,0.38)',
                          color: '#fff',
                        }}
                      >
                        {THEME_STYLE_LABELS[t.style]}
                      </span>
                    </div>

                    <div className="font-extrabold text-xs truncate mb-1" dir="ltr" style={{ textAlign: 'right' }}>
                      {t.name}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] truncate" style={{ color: t.colors.textSecondary }}>
                        {t.mode === 'dark' ? 'داكن' : 'فاتح'} · {t.typography.arabicFont}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {[t.colors.primary, t.colors.secondary, t.colors.background].map((dot, i) => (
                          <span
                            key={i}
                            className="w-2.5 h-2.5 rounded-full border"
                            style={{ backgroundColor: dot, borderColor: 'rgba(128,128,128,0.35)' }}
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Left Pane (RTL): Live Preview + Customizer + Token Inspector */}
        <div
          className={`${
            mobilePane === 'gallery' ? 'hidden lg:block' : 'block'
          } lg:col-span-5 space-y-5 lg:sticky lg:top-20`}
        >
          {/* Live Interactive Preview Card */}
          <div className="th-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[var(--th-text)]">معاينة مباشرة</h3>
              <div className="flex items-center gap-1 p-1 rounded-xl border border-[var(--th-outline)] bg-[var(--th-surface-variant)]">
                <button
                  type="button"
                  onClick={() => handleSwitchPreviewMode('light')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors ${
                    previewTheme.mode === 'light'
                      ? 'bg-[var(--th-surface)] text-[var(--th-text)] shadow-sm'
                      : 'text-[var(--th-text-muted)]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>فاتح</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchPreviewMode('dark')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors ${
                    previewTheme.mode === 'dark'
                      ? 'bg-[var(--th-surface)] text-[var(--th-text)] shadow-sm'
                      : 'text-[var(--th-text-muted)]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>داكن</span>
                </button>
              </div>
            </div>

            {/* Simulated Academy Screen */}
            <div
              className="p-4 sm:p-5 space-y-4 relative overflow-hidden"
              style={{
                backgroundColor: previewTheme.colors.background,
                backgroundImage: previewTheme.effects.backgroundImage,
                color: previewTheme.colors.textPrimary,
                borderRadius: `${previewTheme.shapes.large}px`,
                border: previewTheme.effects.cardBorder,
                fontFamily: `'${previewTheme.typography.arabicFont}', 'Cairo', sans-serif`,
              }}
            >
              <div
                className="p-4 space-y-3"
                style={{
                  backgroundColor: previewTheme.colors.surface,
                  borderRadius: `${previewTheme.shapes.medium}px`,
                  border: previewTheme.effects.cardBorder,
                  boxShadow: previewTheme.effects.elevation,
                  backdropFilter: `blur(${previewTheme.effects.glassBlur})`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black truncate">{siteConfig.brand.name}</span>
                  <span
                    className="px-2 py-0.5 text-[10px] font-bold rounded-full shrink-0"
                    style={{
                      backgroundColor: previewTheme.colors.primaryContainer,
                      color: previewTheme.colors.textPrimary,
                    }}
                  >
                    {THEME_STYLE_LABELS[previewTheme.style]}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-black leading-snug">
                    {siteConfig.teacher.name}
                  </h4>
                  <p className="text-xs mt-1" style={{ color: previewTheme.colors.textSecondary }}>
                    {siteConfig.teacher.title} — كورسات مرتبة وامتحانات فورية.
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span style={{ color: previewTheme.colors.textSecondary }}>تقدم الكورس</span>
                    <span className="font-mono">72%</span>
                  </div>
                  <div
                    className="h-2 w-full rounded-full overflow-hidden"
                    style={{ backgroundColor: previewTheme.colors.surfaceVariant }}
                  >
                    <div
                      className="h-full rounded-full w-[72%]"
                      style={{ background: previewTheme.gradients.brand }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span
                    className="px-4 py-2 text-xs font-extrabold inline-flex items-center"
                    style={{
                      background: previewTheme.gradients.brand,
                      color: previewTheme.colors.onPrimary,
                      borderRadius: `${previewTheme.shapes.button}px`,
                      border: previewTheme.effects.buttonBorder,
                      boxShadow: previewTheme.effects.buttonShadow,
                    }}
                  >
                    ابدأ التعلم
                  </span>
                  <span
                    className="px-3.5 py-2 text-xs font-bold inline-flex items-center"
                    style={{
                      backgroundColor: previewTheme.colors.surfaceVariant,
                      color: previewTheme.colors.textPrimary,
                      borderRadius: `${previewTheme.shapes.button}px`,
                      border: `1px solid ${previewTheme.colors.outline}`,
                    }}
                  >
                    عن المدرس
                  </span>
                </div>
              </div>
            </div>

            {/* WCAG Contrast Health Readout */}
            <div className="grid grid-cols-2 gap-2.5 text-[11px]">
              <div className="th-surface-variant p-2.5 flex items-center justify-between gap-2">
                <span className="text-[var(--th-text-muted)]">تباين النص</span>
                <span
                  className="font-mono font-extrabold flex items-center gap-1"
                  style={{
                    color:
                      textContrast && textContrast >= 4.5
                        ? 'var(--th-success)'
                        : 'var(--th-warning)',
                  }}
                >
                  {textContrast && textContrast >= 4.5 ? (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  {textContrast ?? '—'}:1
                </span>
              </div>
              <div className="th-surface-variant p-2.5 flex items-center justify-between gap-2">
                <span className="text-[var(--th-text-muted)]">تباين الأزرار</span>
                <span
                  className="font-mono font-extrabold flex items-center gap-1"
                  style={{
                    color:
                      btnContrast && btnContrast >= 3.0
                        ? 'var(--th-success)'
                        : 'var(--th-warning)',
                  }}
                >
                  {btnContrast && btnContrast >= 3.0 ? (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  {btnContrast ?? '—'}:1
                </span>
              </div>
            </div>
          </div>

          {/* Live Overrides Customizer */}
          <div className="th-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[var(--th-text)] flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-[var(--th-primary)]" />
                <span>تعديل سريع للمتغيرات</span>
              </h3>
              <button
                type="button"
                onClick={handleResetOverrides}
                className="text-xs font-bold text-[var(--th-text-muted)] hover:text-[var(--th-primary)] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة الضبط</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {(
                [
                  { key: 'primary', label: 'الأساسي', value: previewTheme.colors.primary },
                  { key: 'secondary', label: 'الثانوي', value: previewTheme.colors.secondary },
                  { key: 'background', label: 'الخلفية', value: previewTheme.colors.background },
                  { key: 'surface', label: 'السطح', value: previewTheme.colors.surface },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="th-surface-variant p-2.5 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="font-bold text-[var(--th-text)]">{item.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[var(--th-text-muted)]" dir="ltr">
                      {item.value.startsWith('#') ? item.value.toUpperCase() : 'RGBA'}
                    </span>
                    <input
                      type="color"
                      value={item.value.startsWith('#') ? item.value : '#7C93FF'}
                      onChange={(e) => {
                        const next = { ...draftOverrides, [item.key]: e.target.value };
                        setDraftOverrides(next);
                        updateThemeOverrides(next, false);
                      }}
                      className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>
                </label>
              ))}
            </div>

            {/* Border Radius Slider */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--th-text)]">انحناء الحواف (radius)</span>
                <span className="font-mono font-bold text-[var(--th-primary)]">
                  {previewTheme.shapes.medium}px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={32}
                value={previewTheme.shapes.medium}
                onChange={(e) => {
                  const next = { ...draftOverrides, radiusMedium: Number(e.target.value) };
                  setDraftOverrides(next);
                  updateThemeOverrides(next, false);
                }}
                className="w-full accent-[var(--th-primary)]"
              />
            </div>

            {/* Arabic Font Switcher */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-[var(--th-text)] block">الخط العربي</label>
              <select
                value={previewTheme.typography.arabicFont}
                onChange={(e) => {
                  const font = e.target.value;
                  ensureFontLoaded(`${font}:wght@400;600;700;800`);
                  const next = { ...draftOverrides, arabicFont: font };
                  setDraftOverrides(next);
                  updateThemeOverrides(next, false);
                }}
                className="th-input text-xs font-bold"
              >
                {AVAILABLE_ARABIC_FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Token Inspector */}
          <div className="th-card p-5 space-y-3">
            <h3 className="text-sm font-black text-[var(--th-text)]">
              متغيرات الثيم — {previewTheme.name}
            </h3>
            <div className="divide-y divide-[var(--th-outline)] text-xs">
              {tokenRows.map((row) => (
                <div key={row.label} className="py-2 flex items-center justify-between gap-3">
                  <span className="text-[var(--th-text-muted)] font-semibold">{row.label}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyToken(row.value)}
                    className="inline-flex items-center gap-1.5 font-mono font-bold text-[var(--th-text)] hover:text-[var(--th-primary)] transition-colors"
                    dir="ltr"
                  >
                    {row.value.startsWith('#') && (
                      <span
                        className="w-3 h-3 rounded-sm border border-black/20 shrink-0"
                        style={{ backgroundColor: row.value }}
                      />
                    )}
                    <span className="truncate max-w-[140px]">{row.value}</span>
                    <Copy className="w-3 h-3 opacity-60 shrink-0" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Import Theme JSON Modal */}
      {showImportModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowImportModal(false)}
        >
          <div
            className="th-card-lg max-w-lg w-full p-6 space-y-4 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-black text-[var(--th-text)]">
              استيراد ملف ثيم (JSON)
            </h3>
            <p className="text-xs text-[var(--th-text-muted)] leading-relaxed">
              ارفع ملف <span className="font-mono" dir="ltr">theme.json</span> أو الصق الكود مباشرة. سيتم فحص جميع الألوان والخطوط تلقائياً لضمان سلامة العرض.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full th-btn-outline text-xs border-dashed"
            >
              <Upload className="w-4 h-4" />
              <span>اختيار ملف theme.json من الجهاز</span>
            </button>

            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={7}
              dir="ltr"
              placeholder='{"id": "my-theme", "name": "My Academy", "mode": "dark", "colors": {...}}'
              className="th-input font-mono text-xs resize-none"
            />

            {importErrors.length > 0 && (
              <div
                className="p-3 rounded-xl text-xs font-bold space-y-1 border"
                style={{
                  borderColor: 'var(--th-error)',
                  color: 'var(--th-error)',
                  backgroundColor: 'color-mix(in srgb, var(--th-error) 10%, transparent)',
                }}
              >
                {importErrors.map((err, i) => (
                  <div key={i}>• {err}</div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleImportSubmit()}
                className="flex-1 th-btn-primary text-xs"
              >
                <Check className="w-4 h-4" />
                <span>فحص واستيراد وتطبيق</span>
              </button>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="th-btn-outline text-xs"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
