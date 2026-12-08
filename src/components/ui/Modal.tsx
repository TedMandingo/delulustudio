import React, { useEffect } from 'react';
import { IconButton } from './IconButton';
import { radius, shadow } from '../../theme/tokens';
import { typography } from '../../theme/typography';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidth?: number;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 520,
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'Dialog'}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        backgroundColor: 'rgba(15, 18, 22, 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--surface-white)',
          borderRadius: radius.xl,
          boxShadow: shadow.modal,
          overflow: 'hidden',
        }}
      >
        {(title || subtitle) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 12,
              padding: '20px 24px 12px',
            }}
          >
            <div>
              {title && <h3 style={{ ...typography.h3, margin: 0 }}>{title}</h3>}
              {subtitle && (
                <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
                  {subtitle}
                </p>
              )}
            </div>
            <IconButton icon="X" label="Close modal" onClick={onClose} />
          </div>
        )}
        <div style={{ padding: '12px 24px 20px', overflowY: 'auto', flex: 1 }}>{children}</div>
        {footer && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 8,
              padding: '12px 24px 20px',
              borderTop: '1px solid var(--hairline)',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
