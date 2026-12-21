/**
 * @file ThemeQuickDrawer.tsx
 * نافذة سريعة (Drawer / Bottom Sheet) لاختيار وتجربة أي ثيم من مكتبة 100 ثيم فوراً للطلاب والزوار
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ALL_THEME_STYLES,
  THEME_STYLE_LABELS,
  ThemeStyle,
  ensureFontLoaded,
} from '../../lib/themeEngine';
import { X, Search, Check, Sun, Moon, Palette } from 'lucide-react';

export const ThemeQuickDrawer: React.FC = () => {
  const {
    themeDrawerOpen,
    closeThemeDrawer,
    allThemes,
    activeThemeId,
    selectTheme,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'dark' | 'light'>('all');
  const [styleFilter, setStyleFilter] = useState<'all' | ThemeStyle>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allThemes.filter((t) => {
      if (modeFilter !== 'all' && t.mode !== modeFilter) return false;
      if (styleFilter !== 'all' && t.style !== styleFilter) return false;
      if (!q) return true;
      return `${t.name} ${t.typography.arabicFont} ${t.style}`.toLowerCase().includes(q);
    });
  }, [allThemes, query, modeFilter, styleFilter]);

  if (!themeDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={closeThemeDrawer}
    >
      <div
        className="th-card-lg w-full sm:max-w-3xl max-h-[88vh] flex flex-col overflow-hidden rounded-b-none sm:rounded-b-[var(--th-radius-lg)] text-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden w-12 h-1.5 rounded-full bg-[var(--th-outline)] mx-auto mt-3 shrink-0" />

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--th-outline)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-xl th-brand-bg flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-[var(--th-text)] truncate">
                مكتبة الثيمات ({allThemes.length} ثيم)
              </h2>
              <p className="text-[11px] text-[var(--th-text-muted)] truncate">
                اختر المظهر والخط المناسب لك فوراً
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeThemeDrawer}
            aria-label="إغلاق مكتبة الثيمات"
            className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--th-outline)] flex items-center justify-center text-[var(--th-text)] hover:border-[var(--th-primary)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-[var(--th-outline)] space-y-3 shrink-0">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--th-text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث باسم الثيم أو الخط..."
                className="th-input pr-10 text-xs sm:text-sm"
              />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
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

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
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
        </div>

        {/* Grid */}
        <div className="p-4 overflow-y-auto flex-1 pb-safe">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filtered.map((t) => {
              const isActive = t.id === activeThemeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    ensureFontLoaded(t.typography.googleFamily);
                    selectTheme(t.id, false);
                    showToast(`تم تفعيل ثيم "${t.name}"`, 'success');
                  }}
                  className="text-right p-2.5 transition-all relative focus:outline-none"
                  style={{
                    backgroundColor: t.colors.surface,
                    color: t.colors.textPrimary,
                    borderRadius: `${Math.min(t.shapes.medium, 16)}px`,
                    border: isActive
                      ? `2px solid ${t.colors.primary}`
                      : `1px solid ${t.colors.outline}`,
                  }}
                >
                  <div
                    className="h-10 w-full mb-2 relative"
                    style={{
                      background: t.gradients.brand,
                      borderRadius: `${Math.min(t.shapes.small, 10)}px`,
                    }}
                  >
                    {isActive && (
                      <span
                        className="absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center shadow"
                        style={{
                          backgroundColor: t.colors.onPrimary,
                          color: t.colors.primary,
                        }}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-extrabold truncate" dir="ltr" style={{ textAlign: 'right' }}>
                    {t.name}
                  </div>
                  <div className="text-[10px] truncate mt-0.5" style={{ color: t.colors.textSecondary }}>
                    {t.mode === 'dark' ? 'داكن' : 'فاتح'} · {THEME_STYLE_LABELS[t.style]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
