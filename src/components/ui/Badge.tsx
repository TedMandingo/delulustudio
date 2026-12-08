import React from 'react';
import { radius } from '../../theme/tokens';

export type BadgeTone = 'neutral' | 'blue' | 'green' | 'orange' | 'red' | 'purple' | 'lime';

export interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  style?: React.CSSProperties;
}

const toneStyles: Record<BadgeTone, { bg: string; fg: string; dotColor: string }> = {
  neutral: { bg: 'var(--surface-tint)', fg: 'var(--type-60)', dotColor: 'var(--grey)' },
  blue: { bg: 'rgba(28, 100, 245, 0.12)', fg: 'var(--blue)', dotColor: 'var(--blue)' },
  green: { bg: 'rgba(0, 222, 72, 0.14)', fg: '#026232', dotColor: 'var(--green)' },
  orange: { bg: 'rgba(252, 166, 17, 0.16)', fg: '#A36600', dotColor: 'var(--orange)' },
  red: { bg: 'rgba(255, 67, 6, 0.12)', fg: 'var(--red)', dotColor: 'var(--red)' },
  purple: { bg: 'rgba(217, 114, 255, 0.16)', fg: '#8B2BB3', dotColor: 'var(--purple)' },
  lime: { bg: 'var(--highlighter)', fg: '#161616', dotColor: '#161616' },
};

export const Badge: React.FC<BadgeProps> = ({ children, tone = 'neutral', dot = false, style }) => {
  const palette = toneStyles[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: 22,
        padding: '0 8px',
        borderRadius: radius.pill,
        backgroundColor: palette.bg,
        color: palette.fg,
        fontSize: 11,
        lineHeight: '11px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {dot && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: radius.pill,
            backgroundColor: palette.dotColor,
            flexShrink: 0,
          }}
        />
      )}
      {children}
    </span>
  );
};
