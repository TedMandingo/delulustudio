import React, { useState } from 'react';
import { Icon, type IconName } from '../icons/Icon';
import { radius, motion } from '../../theme/tokens';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  size?: number;
  iconSize?: number;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  size = 36,
  iconSize = 18,
  disabled = false,
  style,
  ...rest
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onMouseEnter={() => !disabled && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: radius.xs,
        border: 'none',
        backgroundColor: hovered ? 'var(--surface-tint)' : 'transparent',
        color: 'var(--type)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        transition: `background-color ${motion.fast}`,
        flexShrink: 0,
        ...style,
      }}
      {...rest}
    >
      <Icon name={icon} size={iconSize} />
    </button>
  );
};
