import React from 'react';
import { radius } from '../../theme/tokens';

export interface NavBadgeProps {
  count: number;
  active?: boolean;
}

export const NavBadge: React.FC<NavBadgeProps> = ({ count, active }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 20,
      height: 18,
      padding: '0 6px',
      borderRadius: radius.pill,
      backgroundColor: active ? 'rgba(28, 100, 245, 0.14)' : 'var(--surface-tint)',
      color: active ? 'var(--blue-ribbon)' : 'var(--type-60)',
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      lineHeight: '11px',
      fontWeight: 500,
    }}
  >
    {count}
  </span>
);
