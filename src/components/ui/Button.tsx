import React, { useState } from 'react';
import { Icon, type IconName } from '../icons/Icon';
import { radius, motion } from '../../theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: IconName;
  trailingChevron?: boolean;
  fullWidth?: boolean;
}

const heightMap: Record<ButtonSize, number> = {
  sm: 32,
  md: 40,
  lg: 44,
};

const paddingMap: Record<ButtonSize, string> = {
  sm: '0 12px',
  md: '0 16px',
  lg: '0 20px',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  leadingIcon,
  trailingChevron = false,
  fullWidth = false,
  disabled = false,
  children,
  style,
  onMouseEnter,
  onMouseLeave,
  onMouseDown,
  onMouseUp,
  ...rest
}) => {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const getColors = (): React.CSSProperties => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: pressed
            ? 'var(--gray10)'
            : hovered
              ? 'var(--gray11)'
              : 'var(--primary-btn-bg)',
          color: 'var(--primary-btn-fg)',
          border: '1px solid transparent',
        };
      case 'secondary':
        return {
          backgroundColor: pressed
            ? 'var(--nav-hover)'
            : hovered
              ? 'var(--surface-tint)'
              : 'transparent',
          color: 'var(--type)',
          border: '1px solid var(--hairline)',
        };
      case 'ghost':
        return {
          backgroundColor: pressed
            ? 'var(--nav-hover)'
            : hovered
              ? 'var(--surface-tint)'
              : 'transparent',
          color: 'var(--type)',
          border: '1px solid transparent',
        };
      case 'destructive':
        return {
          backgroundColor: pressed
            ? '#D93805'
            : hovered
              ? '#E83D05'
              : 'var(--red)',
          color: '#FFFFFF',
          border: '1px solid transparent',
        };
    }
  };

  return (
    <button
      disabled={disabled}
      onMouseEnter={(e) => {
        if (!disabled) setHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        setPressed(false);
        onMouseLeave?.(e);
      }}
      onMouseDown={(e) => {
        if (!disabled) setPressed(true);
        onMouseDown?.(e);
      }}
      onMouseUp={(e) => {
        setPressed(false);
        onMouseUp?.(e);
      }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        height: heightMap[size],
        padding: paddingMap[size],
        borderRadius: radius.lg,
        fontSize: size === 'sm' ? 13 : 14,
        fontWeight: 500,
        lineHeight: 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        width: fullWidth ? '100%' : undefined,
        transition: `background-color ${motion.fast}, transform ${motion.fast}, opacity ${motion.fast}`,
        transform: pressed && !disabled ? 'scale(0.985)' : 'scale(1)',
        whiteSpace: 'nowrap',
        ...getColors(),
        ...style,
      }}
      {...rest}
    >
      {leadingIcon && <Icon name={leadingIcon} size={16} />}
      {children}
      {trailingChevron && (
        <Icon
          name="ArrowRight"
          size={16}
          style={{
            transition: `transform ${motion.fast}`,
            transform: hovered && !disabled ? 'translateX(2px)' : 'translateX(0)',
          }}
        />
      )}
    </button>
  );
};
