import React from 'react';
import { Icon, type IconName } from '../icons/Icon';
import { Button } from './Button';
import { Card } from './Card';
import { Modal } from './Modal';
import { radius } from '../../theme/tokens';
import { typography } from '../../theme/typography';

export const Skeleton: React.FC<{
  width?: string | number;
  height?: number;
  borderRadius?: number;
  style?: React.CSSProperties;
}> = ({ width = '100%', height = 16, borderRadius = radius.xs, style }) => (
  <div
    className="skeleton-box"
    style={{
      width,
      height,
      borderRadius,
      ...style,
    }}
  />
);

export const RouteLoading: React.FC<{ label?: string }> = ({ label = 'Loading…' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '8px 0' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Skeleton width={220} height={32} borderRadius={radius.lg} />
      <Skeleton width={120} height={40} borderRadius={radius.lg} />
    </div>
    <p style={{ ...typography.caption, margin: 0 }}>{label}</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
      <Card>
        <Skeleton width="60%" height={20} style={{ marginBottom: 12 }} />
        <Skeleton width="90%" height={14} style={{ marginBottom: 8 }} />
        <Skeleton width="75%" height={14} />
      </Card>
      <Card>
        <Skeleton width="50%" height={20} style={{ marginBottom: 12 }} />
        <Skeleton width="85%" height={14} style={{ marginBottom: 8 }} />
        <Skeleton width="65%" height={14} />
      </Card>
      <Card>
        <Skeleton width="70%" height={20} style={{ marginBottom: 12 }} />
        <Skeleton width="95%" height={14} style={{ marginBottom: 8 }} />
        <Skeleton width="55%" height={14} />
      </Card>
    </div>
  </div>
);

export const RouteError: React.FC<{
  title?: string;
  message?: string;
  onRetry?: () => void;
}> = ({ title = 'Could not load view', message = 'Something went wrong while rendering this screen.', onRetry }) => (
  <Card style={{ textAlign: 'center', padding: '48px 24px', maxWidth: 480, margin: '40px auto' }}>
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: radius.pill,
        backgroundColor: 'rgba(255, 67, 6, 0.1)',
        color: 'var(--red)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
      }}
    >
      <Icon name="AlertCircle" size={22} />
    </div>
    <h3 style={{ ...typography.h3, margin: '0 0 8px' }}>{title}</h3>
    <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 0 20px' }}>{message}</p>
    {onRetry && (
      <Button leadingIcon="RefreshCw" onClick={onRetry}>
        Try again
      </Button>
    )}
  </Card>
);

export const EmptyState: React.FC<{
  icon?: IconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon = 'FolderOpen', title, description, actionLabel, onAction }) => (
  <Card style={{ textAlign: 'center', padding: '56px 24px' }}>
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: radius.lg,
        backgroundColor: 'var(--surface-tint)',
        color: 'var(--type-60)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
      }}
    >
      <Icon name={icon} size={22} />
    </div>
    <h3 style={{ ...typography.h4, margin: '0 0 6px' }}>{title}</h3>
    <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 auto 20px', maxWidth: 380 }}>
      {description}
    </p>
    {actionLabel && onAction && (
      <Button leadingIcon="Plus" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </Card>
);

export const FeatureGatePanel: React.FC<{
  featureName: string;
  description: string;
  planRequired?: 'Core' | 'Pro';
  onEnable?: () => void;
}> = ({ featureName, description, planRequired = 'Pro', onEnable }) => (
  <Card style={{ padding: '48px 32px', textAlign: 'center', maxWidth: 520, margin: '32px auto' }}>
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: radius.pill,
        backgroundColor: 'var(--highlighter)',
        color: '#161616',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
      }}
    >
      <Icon name="Sparkles" size={22} />
    </div>
    <h2 style={{ ...typography.h2, margin: '0 0 8px' }}>{featureName} is currently disabled</h2>
    <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 0 24px' }}>
      {description} Available on the {planRequired} plan or by enabling the feature flag in Settings.
    </p>
    <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
      {onEnable && (
        <Button leadingIcon="Sparkles" onClick={onEnable}>
          Enable {featureName}
        </Button>
      )}
    </div>
  </Card>
);

export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
}> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = true,
}) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    maxWidth={420}
    footer={
      <>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant={destructive ? 'destructive' : 'primary'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </>
    }
  >
    <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: 0 }}>{description}</p>
  </Modal>
);
