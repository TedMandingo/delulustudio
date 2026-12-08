import type { CSSProperties } from 'react';
import { tokens, type TypographyVariant } from './tokens';

export type TypographyStyle = CSSProperties & {
  sm?: {
    fontSize: number;
    lineHeight: number;
  };
};

const familyMap: Record<string, string> = {
  heading: 'var(--font-heading)',
  body: 'var(--font-body)',
  mono: 'var(--font-mono)',
};

function buildVariant(key: TypographyVariant): TypographyStyle {
  const def = tokens.typography[key];
  const base: TypographyStyle = {
    fontFamily: familyMap[def.family] ?? familyMap.body,
    fontSize: def.fontSize,
    lineHeight: `${def.lineHeight}px`,
    letterSpacing: def.letterSpacing,
    fontWeight: def.fontWeight,
  };
  if ('sm' in def && def.sm) {
    base.sm = def.sm;
  }
  return base;
}

export const typography: Record<TypographyVariant, TypographyStyle> = {
  h1: buildVariant('h1'),
  h2: buildVariant('h2'),
  h3: buildVariant('h3'),
  h4: buildVariant('h4'),
  bodyLarge: buildVariant('bodyLarge'),
  bodyMedium: buildVariant('bodyMedium'),
  bodySmall: buildVariant('bodySmall'),
  label: buildVariant('label'),
  labelSmall: buildVariant('labelSmall'),
  caption: { ...buildVariant('caption'), color: 'var(--type-60)' },
  captionSmall: { ...buildVariant('captionSmall'), color: 'var(--type-60)' },
  mono: buildVariant('mono'),
  monoSmall: buildVariant('monoSmall'),
  monoXs: buildVariant('monoXs'),
};
