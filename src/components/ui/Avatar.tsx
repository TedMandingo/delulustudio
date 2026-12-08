import React from 'react';
import { radius } from '../../theme/tokens';

export interface AvatarProps {
  name: string;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  color = 'var(--blue-ribbon)',
  size = 24,
  style,
}) => {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <span
      title={name}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: radius.pill,
        backgroundColor: color,
        color: '#FFFFFF',
        fontSize: Math.max(9, Math.round(size * 0.42)),
        fontWeight: 600,
        letterSpacing: '-0.02em',
        flexShrink: 0,
        userSelect: 'none',
        ...style,
      }}
    >
      {initials || '?'}
    </span>
  );
};
