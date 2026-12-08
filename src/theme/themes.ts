import { tokens, type SemanticThemeKey } from './tokens';

export type SemanticTheme = Record<SemanticThemeKey, string>;

export const lightTheme: SemanticTheme = tokens.color.semantic.light;
export const darkTheme: SemanticTheme = tokens.color.semantic.dark;

export const cssVarTheme = {
  surfaceWhite: 'var(--surface-white)',
  surfaceSubtle: 'var(--surface-subtle)',
  surfaceTint: 'var(--surface-tint)',
  background: 'var(--background)',
  type: 'var(--type)',
  type60: 'var(--type-60)',
  type40: 'var(--type-40)',
  type20: 'var(--type-20)',
  cardBorder: 'var(--card-border)',
  taskCardBorder: 'var(--task-card-border)',
  cardBorderStrong: 'var(--card-border-strong)',
  cardCaption: 'var(--card-caption)',
  navHover: 'var(--nav-hover)',
  glassSurface: 'var(--glass-surface)',
  hairline: 'var(--hairline)',
  primaryBtnBg: 'var(--primary-btn-bg)',
  primaryBtnFg: 'var(--primary-btn-fg)',
  activeNavBg: 'var(--active-nav-bg)',
} as const;
