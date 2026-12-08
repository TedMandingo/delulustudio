import React, { useId, useState } from 'react';
import { Icon, type IconName } from '../icons/Icon';
import { radius, motion } from '../../theme/tokens';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelRight?: React.ReactNode;
  leadingIcon?: IconName;
  rightAffordance?: React.ReactNode;
  error?: string;
  containerStyle?: React.CSSProperties;
}

export const Input: React.FC<InputProps> = ({
  label,
  labelRight,
  leadingIcon,
  rightAffordance,
  error,
  id,
  disabled,
  style,
  containerStyle,
  onFocus,
  onBlur,
  ...rest
}) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', ...containerStyle }}>
      {(label || labelRight) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          {label && (
            <label
              htmlFor={inputId}
              style={{
                fontSize: 12,
                lineHeight: '12px',
                fontWeight: 600,
                color: 'var(--type)',
              }}
            >
              {label}
            </label>
          )}
          {labelRight}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          height: 40,
          borderRadius: radius.xs,
          backgroundColor: 'var(--surface-tint)',
          padding: '0 12px',
          gap: 8,
          boxShadow: error
            ? 'inset 0 0 0 1.5px var(--red)'
            : focused
              ? 'inset 0 0 0 1.5px var(--blue-ribbon)'
              : 'inset 0 0 0 1.5px transparent',
          transition: `box-shadow ${motion.fast}`,
          opacity: disabled ? 0.4 : 1,
        }}
      >
        {leadingIcon && <Icon name={leadingIcon} size={16} color="var(--type-40)" />}
        <input
          id={inputId}
          disabled={disabled}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            border: 'none',
            outline: 'none',
            backgroundColor: 'transparent',
            color: 'var(--type)',
            fontSize: 14,
            fontWeight: 500,
            ...style,
          }}
          {...rest}
        />
        {rightAffordance}
      </div>
      {error && (
        <span style={{ fontSize: 11, color: 'var(--red)', fontWeight: 500 }}>{error}</span>
      )}
    </div>
  );
};

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  containerStyle?: React.CSSProperties;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  id,
  disabled,
  style,
  containerStyle,
  onFocus,
  onBlur,
  ...rest
}) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', ...containerStyle }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: 12,
            lineHeight: '12px',
            fontWeight: 600,
            color: 'var(--type)',
          }}
        >
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        disabled={disabled}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={{
          width: '100%',
          minHeight: 88,
          borderRadius: radius.xs,
          backgroundColor: 'var(--surface-tint)',
          padding: 12,
          border: 'none',
          outline: 'none',
          color: 'var(--type)',
          fontSize: 14,
          fontWeight: 500,
          lineHeight: '20px',
          resize: 'vertical',
          boxShadow: focused
            ? 'inset 0 0 0 1.5px var(--blue-ribbon)'
            : 'inset 0 0 0 1.5px transparent',
          transition: `box-shadow ${motion.fast}`,
          opacity: disabled ? 0.4 : 1,
          ...style,
        }}
        {...rest}
      />
    </div>
  );
};
