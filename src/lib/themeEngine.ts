/**
 * @file themeEngine.ts
 * محرك الثيمات المركزي (100 ثيم) المتوافق مع Ustaz Design System
 * - الثيم بيانات فقط (Theme Pack JSON)، لا شروط باسم الثيم داخل الشاشات.
 * - يحقن جميع المتغيرات الدلالية (--th-*) والمتغيرات المتوافقة (--color-*, --bg-*, --text-*) فورياً.
 * - يحمّل خط Google Fonts الخاص بالثيم النشط ديناميكياً دون إثقال أول تحميل.
 */

import themesData from '../data/themes-100.json';

export type ThemeMode = 'light' | 'dark';

export type ThemeStyle =
  | 'soft'
  | 'sharp'
  | 'brutalist'
  | 'glass'
  | 'editorial'
  | 'pill'
  | 'outline';

export interface ThemeTypography {
  arabicFont: string;
  googleFamily: string;
}

export interface ThemeColors {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  secondary: string;
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  textPrimary: string;
  textSecondary: string;
  outline: string;
  success: string;
  warning: string;
  error: string;
}

export interface ThemeGradients {
  brand: string;
}

export interface ThemeShapes {
  small: number;
  medium: number;
  large: number;
  button: number;
}

export interface ThemeEffects {
  elevation: string;
  cardBorder: string;
  buttonBorder: string;
  buttonShadow: string;
  glassBlur: string;
  backgroundImage: string;
  backgroundSize: string;
}

export interface ThemePack {
  id: string;
  name: string;
  mode: ThemeMode;
  supportsDark?: boolean;
  typography: ThemeTypography;
  colors: ThemeColors;
  gradients: ThemeGradients;
  shapes: ThemeShapes;
  effects: ThemeEffects;
  style: ThemeStyle;
}

export interface ThemeOverrides {
  primary?: string;
  secondary?: string;
  background?: string;
  surface?: string;
  radiusMedium?: number;
  arabicFont?: string;
}

export const THEME_STYLE_LABELS: Record<ThemeStyle, string> = {
  soft: 'ناعم',
  sharp: 'حاد',
  brutalist: 'بروتاليست جريء',
  glass: 'زجاجي',
  editorial: 'تحريري',
  pill: 'كبسولي',
  outline: 'محدد',
};

export const ALL_THEME_STYLES: ThemeStyle[] = [
  'soft',
  'sharp',
  'brutalist',
  'glass',
  'editorial',
  'pill',
  'outline',
];

const RAW_THEMES = (themesData as { schemaVersion: number; count: number; themes: ThemePack[] }).themes;

export const THEMES_100: ThemePack[] = RAW_THEMES;
export const DEFAULT_THEME_ID = 'emerald-academy';
export const DEFAULT_LIGHT_THEME_ID = 'emerald-academy';

const FONT_LINK_ID = 'active-theme-google-font';
const loadedFonts = new Set<string>(['Cairo']);

/**
 * فحص أمان قيمة اللون (Hex أو RGB/RGBA أو Gradient آمن فقط) لمنع حقن CSS عبر استيراد JSON
 */
const SAFE_COLOR_RE = /^(#[0-9a-fA-F]{3,8}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%]+\))$/;
const SAFE_GRADIENT_RE = /^(linear|radial|conic)-gradient\([#a-zA-Z0-9\s.,%()-]+\)$/;
const SAFE_FONT_RE = /^[a-zA-Z0-9\s+-]{2,48}$/;
const SAFE_GOOGLE_FAMILY_RE = /^[a-zA-Z0-9+:;@,._ -]{2,120}$/;
const SAFE_EFFECT_RE = /^[a-zA-Z0-9\s#.,%()-]+$/;

function sanitizeCssValue(val: string | undefined, pattern: RegExp, fallback: string): string {
  if (!val || typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (trimmed === 'none' || trimmed === 'auto') return trimmed;
  if (/[;{}<>\\]|url\s*\(|expression\s*\(/i.test(trimmed)) return fallback;
  return pattern.test(trimmed) ? trimmed : fallback;
}

export function validateThemePack(input: unknown): {
  valid: boolean;
  theme?: ThemePack;
  errors: string[];
} {
  const errors: string[] = [];
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['الملف لا يحتوي على كائن ثيم صالح (JSON).'] };
  }

  const raw = input as Record<string, any>;
  if (typeof raw.id !== 'string' || !/^[a-z0-9-_]{2,64}$/i.test(raw.id)) {
    errors.push('معرف الثيم (id) غير صالح أو مفقود.');
  }
  if (typeof raw.name !== 'string' || raw.name.trim().length < 2) {
    errors.push('اسم الثيم (name) مفقود.');
  }
  if (raw.mode !== 'light' && raw.mode !== 'dark') {
    errors.push('وضع الثيم (mode) يجب أن يكون light أو dark.');
  }

  const requiredColors: Array<keyof ThemeColors> = [
    'primary',
    'onPrimary',
    'secondary',
    'background',
    'surface',
    'textPrimary',
    'textSecondary',
    'outline',
  ];
  for (const key of requiredColors) {
    const val = raw.colors?.[key];
    if (typeof val !== 'string' || !SAFE_COLOR_RE.test(val.trim())) {
      errors.push(`قيمة اللون (${key}) غير صالحة.`);
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const fallback = getThemeById(DEFAULT_THEME_ID);
  const styleCandidate = raw.style as ThemeStyle;
  const validStyle: ThemeStyle = ALL_THEME_STYLES.includes(styleCandidate) ? styleCandidate : 'soft';

  const safeTheme: ThemePack = {
    id: String(raw.id).trim(),
    name: String(raw.name).trim().slice(0, 60),
    mode: raw.mode,
    supportsDark: Boolean(raw.supportsDark),
    typography: {
      arabicFont: sanitizeCssValue(raw.typography?.arabicFont, SAFE_FONT_RE, fallback.typography.arabicFont),
      googleFamily: sanitizeCssValue(
        raw.typography?.googleFamily,
        SAFE_GOOGLE_FAMILY_RE,
        fallback.typography.googleFamily
      ),
    },
    colors: {
      primary: sanitizeCssValue(raw.colors.primary, SAFE_COLOR_RE, fallback.colors.primary),
      onPrimary: sanitizeCssValue(raw.colors.onPrimary, SAFE_COLOR_RE, fallback.colors.onPrimary),
      primaryContainer: sanitizeCssValue(
        raw.colors.primaryContainer,
        SAFE_COLOR_RE,
        raw.colors.surfaceVariant || fallback.colors.primaryContainer
      ),
      secondary: sanitizeCssValue(raw.colors.secondary, SAFE_COLOR_RE, fallback.colors.secondary),
      background: sanitizeCssValue(raw.colors.background, SAFE_COLOR_RE, fallback.colors.background),
      onBackground: sanitizeCssValue(raw.colors.onBackground, SAFE_COLOR_RE, raw.colors.textPrimary),
      surface: sanitizeCssValue(raw.colors.surface, SAFE_COLOR_RE, fallback.colors.surface),
      onSurface: sanitizeCssValue(raw.colors.onSurface, SAFE_COLOR_RE, raw.colors.textPrimary),
      surfaceVariant: sanitizeCssValue(
        raw.colors.surfaceVariant,
        SAFE_COLOR_RE,
        raw.colors.surface
      ),
      textPrimary: sanitizeCssValue(raw.colors.textPrimary, SAFE_COLOR_RE, fallback.colors.textPrimary),
      textSecondary: sanitizeCssValue(raw.colors.textSecondary, SAFE_COLOR_RE, fallback.colors.textSecondary),
      outline: sanitizeCssValue(raw.colors.outline, SAFE_COLOR_RE, fallback.colors.outline),
      success: sanitizeCssValue(raw.colors.success, SAFE_COLOR_RE, fallback.colors.success),
      warning: sanitizeCssValue(raw.colors.warning, SAFE_COLOR_RE, fallback.colors.warning),
      error: sanitizeCssValue(raw.colors.error, SAFE_COLOR_RE, fallback.colors.error),
    },
    gradients: {
      brand: sanitizeCssValue(
        raw.gradients?.brand,
        SAFE_GRADIENT_RE,
        `linear-gradient(135deg, ${raw.colors.primary}, ${raw.colors.secondary})`
      ),
    },
    shapes: {
      small: clampRadius(raw.shapes?.small, 8, 24),
      medium: clampRadius(raw.shapes?.medium, 16, 40),
      large: clampRadius(raw.shapes?.large, 24, 52),
      button: clampRadius(raw.shapes?.button, 14, 999),
    },
    effects: {
      elevation: sanitizeCssValue(raw.effects?.elevation, SAFE_EFFECT_RE, fallback.effects.elevation),
      cardBorder: sanitizeCssValue(raw.effects?.cardBorder, SAFE_EFFECT_RE, `1px solid ${raw.colors.outline}`),
      buttonBorder: sanitizeCssValue(raw.effects?.buttonBorder, SAFE_EFFECT_RE, 'none'),
      buttonShadow: sanitizeCssValue(raw.effects?.buttonShadow, SAFE_EFFECT_RE, 'none'),
      glassBlur: sanitizeCssValue(raw.effects?.glassBlur, /^\d{1,2}px$/, '0px'),
      backgroundImage:
        raw.effects?.backgroundImage &&
        typeof raw.effects.backgroundImage === 'string' &&
        !/[;{}<>\\]|url\s*\(/i.test(raw.effects.backgroundImage)
          ? raw.effects.backgroundImage
          : 'none',
      backgroundSize: sanitizeCssValue(raw.effects?.backgroundSize, /^[a-zA-Z0-9\s%]+$/, 'auto'),
    },
    style: validStyle,
  };

  return { valid: true, theme: safeTheme, errors: [] };
}

function clampRadius(val: unknown, fallback: number, max: number): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.min(Math.round(num), max);
}

export function getThemeById(id: string, customThemes: ThemePack[] = []): ThemePack {
  const pool = [...customThemes, ...THEMES_100];
  return (
    pool.find((t) => t.id === id) ||
    THEMES_100.find((t) => t.id === DEFAULT_THEME_ID) ||
    THEMES_100[0]
  );
}

export function resolveEffectiveTheme(theme: ThemePack, overrides?: ThemeOverrides): ThemePack {
  if (!overrides) return theme;
  const primary = overrides.primary && SAFE_COLOR_RE.test(overrides.primary) ? overrides.primary : theme.colors.primary;
  const secondary = overrides.secondary && SAFE_COLOR_RE.test(overrides.secondary) ? overrides.secondary : theme.colors.secondary;
  const background = overrides.background && SAFE_COLOR_RE.test(overrides.background) ? overrides.background : theme.colors.background;
  const surface = overrides.surface && SAFE_COLOR_RE.test(overrides.surface) ? overrides.surface : theme.colors.surface;
  const medium =
    typeof overrides.radiusMedium === 'number' && Number.isFinite(overrides.radiusMedium)
      ? Math.max(0, Math.min(36, Math.round(overrides.radiusMedium)))
      : theme.shapes.medium;
  const small = Math.max(0, Math.round(medium * 0.55));
  const large = Math.max(medium, Math.round(medium * 1.4));

  const primaryChanged = primary !== theme.colors.primary || secondary !== theme.colors.secondary;

  return {
    ...theme,
    typography: overrides.arabicFont
      ? {
          arabicFont: overrides.arabicFont,
          googleFamily: `${overrides.arabicFont}:wght@400;600;700;800`,
        }
      : theme.typography,
    colors: {
      ...theme.colors,
      primary,
      secondary,
      background,
      surface,
      onPrimary: primaryChanged ? pickReadableTextOn(primary) : theme.colors.onPrimary,
    },
    gradients: {
      brand: primaryChanged ? `linear-gradient(135deg, ${primary}, ${secondary})` : theme.gradients.brand,
    },
    shapes: {
      ...theme.shapes,
      small,
      medium,
      large,
    },
  };
}

/**
 * تحميل خط Google Fonts بشكل ديناميكي وخفيف
 */
export function ensureFontLoaded(googleFamily: string): void {
  if (typeof document === 'undefined' || !googleFamily) return;
  const fontName = googleFamily.split(':')[0]?.trim();
  if (!fontName || !SAFE_GOOGLE_FAMILY_RE.test(googleFamily)) return;

  const slug = fontName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const linkId = `${FONT_LINK_ID}-${slug}`;
  if (loadedFonts.has(fontName) && document.getElementById(linkId)) return;

  loadedFonts.add(fontName);
  const href = `https://fonts.googleapis.com/css2?family=${googleFamily.replace(/\s+/g, '+')}&display=swap`;

  let link = document.getElementById(linkId) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  link.href = href;
}

/**
 * تطبيق الثيم النشط مباشرة على :root و <html> بدون أي وميض أو إعادة تحميل
 */
export function applyThemeToDocument(theme: ThemePack, overrides?: ThemeOverrides): ThemePack {
  const effective = resolveEffectiveTheme(theme, overrides);
  if (typeof document === 'undefined') return effective;

  const root = document.documentElement;
  if (effective.mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.setAttribute('data-theme-id', effective.id);
  root.setAttribute('data-theme-style', effective.style);
  root.setAttribute('data-theme-mode', effective.mode);

  ensureFontLoaded(effective.typography.googleFamily);

  const fontStack = `'${effective.typography.arabicFont}', 'Cairo', system-ui, -apple-system, sans-serif`;

  // Ustaz Design System Tokens (--th-*)
  root.style.setProperty('--th-font', fontStack);
  root.style.setProperty('--th-primary', effective.colors.primary);
  root.style.setProperty('--th-on-primary', effective.colors.onPrimary);
  root.style.setProperty('--th-primary-container', effective.colors.primaryContainer);
  root.style.setProperty('--th-secondary', effective.colors.secondary);
  root.style.setProperty('--th-bg', effective.colors.background);
  root.style.setProperty('--th-on-bg', effective.colors.onBackground);
  root.style.setProperty('--th-surface', effective.colors.surface);
  root.style.setProperty('--th-on-surface', effective.colors.onSurface);
  root.style.setProperty('--th-surface-variant', effective.colors.surfaceVariant);
  root.style.setProperty('--th-text', effective.colors.textPrimary);
  root.style.setProperty('--th-text-muted', effective.colors.textSecondary);
  root.style.setProperty('--th-outline', effective.colors.outline);
  root.style.setProperty('--th-success', effective.colors.success);
  root.style.setProperty('--th-warning', effective.colors.warning);
  root.style.setProperty('--th-error', effective.colors.error);
  root.style.setProperty('--th-gradient-brand', effective.gradients.brand);
  root.style.setProperty('--th-radius-sm', `${effective.shapes.small}px`);
  root.style.setProperty('--th-radius-md', `${effective.shapes.medium}px`);
  root.style.setProperty('--th-radius-lg', `${effective.shapes.large}px`);
  root.style.setProperty('--th-radius-btn', `${effective.shapes.button}px`);
  root.style.setProperty('--th-shadow', effective.effects.elevation);
  root.style.setProperty('--th-card-border', effective.effects.cardBorder);
  root.style.setProperty('--th-btn-border', effective.effects.buttonBorder);
  root.style.setProperty('--th-btn-shadow', effective.effects.buttonShadow);
  root.style.setProperty('--th-glass-blur', effective.effects.glassBlur);
  root.style.setProperty('--th-bg-image', effective.effects.backgroundImage || 'none');
  root.style.setProperty('--th-bg-size', effective.effects.backgroundSize || 'auto');

  // Legacy CSS Variables Sync (لضمان توافق جميع الشاشات واستوديوهات Study All فوراً)
  root.style.setProperty('--font-sans', fontStack);
  root.style.setProperty('--color-primary', effective.colors.primary);
  root.style.setProperty('--color-primary-hover', effective.colors.secondary);
  root.style.setProperty('--color-secondary', effective.colors.secondary);
  root.style.setProperty('--color-accent', effective.colors.success);
  root.style.setProperty('--bg-canvas', effective.colors.background);
  root.style.setProperty('--bg-surface', effective.mode === 'dark' && effective.style === 'glass' ? '#111827' : effective.colors.surface);
  root.style.setProperty('--bg-surface-hover', effective.colors.surfaceVariant);
  root.style.setProperty('--border-subtle', effective.colors.outline);
  root.style.setProperty('--text-primary', effective.colors.textPrimary);
  root.style.setProperty('--text-muted', effective.colors.textSecondary);

  // Sync theme-color meta tag for mobile browsers
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', effective.colors.background);
  }

  return effective;
}

export function exportThemeJson(theme: ThemePack, overrides?: ThemeOverrides): string {
  const effective = resolveEffectiveTheme(theme, overrides);
  return JSON.stringify(
    {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      theme: effective,
    },
    null,
    2
  );
}

export function parseImportedThemeJson(raw: string): {
  valid: boolean;
  theme?: ThemePack;
  errors: string[];
} {
  try {
    const parsed = JSON.parse(raw);
    const candidate = parsed?.theme ? parsed.theme : Array.isArray(parsed?.themes) ? parsed.themes[0] : parsed;
    return validateThemePack(candidate);
  } catch {
    return { valid: false, errors: ['تنسيق JSON غير صالح. تأكد من لصق أو رفع ملف ثيم صحيح.'] };
  }
}

/* ===== حساب التباين اللوني (WCAG AA / AAA) ===== */

function parseHexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean) || /^[0-9a-fA-F]{8}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  const rgbMatch = hex.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
  }
  return null;
}

export function getRelativeLuminance(color: string): number | null {
  const rgb = parseHexToRgb(color);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fg: string, bg: string): number | null {
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  if (l1 === null || l2 === null) return null;
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function pickReadableTextOn(bg: string): string {
  const lum = getRelativeLuminance(bg);
  if (lum === null) return '#FFFFFF';
  return lum > 0.42 ? '#0B1020' : '#FFFFFF';
}

export const AVAILABLE_ARABIC_FONTS: string[] = Array.from(
  new Set(THEMES_100.map((t) => t.typography.arabicFont))
);
