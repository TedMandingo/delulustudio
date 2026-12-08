import rawTokens from '../../design/tokens.json';

export const tokens = rawTokens;

export type ColorRampKey = keyof typeof tokens.color.ramp;
export type BrandColorKey = keyof typeof tokens.color.brand;
export type SemanticThemeKey = keyof typeof tokens.color.semantic.light;
export type SpaceKey = keyof typeof tokens.space;
export type RadiusKey = keyof typeof tokens.radius;
export type SizeKey = keyof typeof tokens.size;
export type TypographyVariant = keyof typeof tokens.typography;

export const space = tokens.space;
export const radius = tokens.radius;
export const size = tokens.size;
export const shadow = tokens.shadow;
export const motion = tokens.motion;
export const brandColors = tokens.color.brand;
export const grayRamp = tokens.color.ramp;
