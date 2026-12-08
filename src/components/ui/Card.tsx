import React, { useState } from 'react';
import { radius, shadow, motion } from '../../theme/tokens';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: number;
  cardRadius?: number;
  hoverable?: boolean;
  subtle?: boolean;
}

export const Card: React.FC<CardProps> = ({
  padding = 20,
  cardRadius = radius.xl,
  hoverable = false,
  subtle = false,
  children,
  style,
  onMouseEnter,
  onMouseLeave,
  ...rest
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={(e) => {
        if (hoverable) setHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        onMouseLeave?.(e);
      }}
      style={{
        backgroundColor: subtle ? 'var(--surface-subtle)' : 'var(--surface-white)',
        borderRadius: cardRadius,
        border: '1px solid var(--card-border)',
        padding,
        boxShadow: hoverable && hovered ? shadow.elevated : 'none',
        transform: hoverable && hovered ? 'translateY(-1px)' : 'none',
        transition: `box-shadow ${motion.fast}, transform ${motion.fast}, background-color ${motion.fast}`,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
};
