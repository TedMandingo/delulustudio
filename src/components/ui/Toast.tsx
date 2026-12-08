import React from 'react';
import { Icon } from '../icons/Icon';
import { radius, shadow } from '../../theme/tokens';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'neutral' | 'success' | 'error';
}

export interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxWidth: 360,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 14px',
            borderRadius: radius.lg,
            backgroundColor: 'var(--gray12)',
            color: '#FFFFFF',
            boxShadow: shadow.elevated,
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <Icon
            name={t.tone === 'error' ? 'AlertCircle' : 'CheckCircle2'}
            size={16}
            color={
              t.tone === 'error'
                ? 'var(--red)'
                : t.tone === 'success'
                  ? 'var(--highlighter)'
                  : '#FFFFFF'
            }
          />
          <span style={{ flex: 1 }}>{t.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(t.id)}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(255,255,255,0.6)',
              cursor: 'pointer',
              padding: 2,
              display: 'flex',
            }}
          >
            <Icon name="X" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
