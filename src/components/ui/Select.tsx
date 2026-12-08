import React, { useEffect, useId, useRef, useState } from 'react';
import { Icon } from '../icons/Icon';
import { radius, shadow, motion } from '../../theme/tokens';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

export const Select: React.FC<SelectProps> = ({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select…',
  disabled = false,
  style,
}) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (options[activeIndex]) {
        onChange(options[activeIndex].value);
        setOpen(false);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((prev) => Math.min(options.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((prev) => Math.max(0, prev - 1));
    }
  };

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 6, ...style }}
    >
      {label && (
        <label htmlFor={id} style={{ fontSize: 12, lineHeight: '12px', fontWeight: 600, color: 'var(--type)' }}>
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          height: 40,
          padding: '0 12px',
          borderRadius: radius.xs,
          border: 'none',
          backgroundColor: 'var(--surface-tint)',
          color: selected ? 'var(--type)' : 'var(--type-40)',
          fontSize: 14,
          fontWeight: 500,
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.4 : 1,
          boxShadow: open ? 'inset 0 0 0 1.5px var(--blue-ribbon)' : 'none',
          transition: `box-shadow ${motion.fast}`,
          textAlign: 'left',
          width: '100%',
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selected ? selected.label : placeholder}
        </span>
        <Icon name="ChevronDown" size={16} color="var(--type-60)" />
      </button>
      {open && (
        <div
          role="listbox"
          style={{
            position: 'absolute',
            top: label ? 64 : 44,
            left: 0,
            right: 0,
            zIndex: 60,
            backgroundColor: 'var(--surface-white)',
            borderRadius: radius.lg,
            boxShadow: shadow.elevated,
            border: '1px solid var(--hairline)',
            padding: 4,
            maxHeight: 240,
            overflowY: 'auto',
          }}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === activeIndex;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '8px 10px',
                  border: 'none',
                  borderRadius: radius.xs,
                  backgroundColor: isActive ? 'var(--surface-tint)' : 'transparent',
                  color: isSelected ? 'var(--blue-ribbon)' : 'var(--type)',
                  fontSize: 13,
                  fontWeight: isSelected ? 600 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <Icon name="Check" size={14} color="var(--blue-ribbon)" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
