import React from 'react';

export interface NavSectionProps {
  title?: string;
  compact?: boolean;
  separator?: boolean;
  children: React.ReactNode;
}

export const NavSection: React.FC<NavSectionProps> = ({
  title,
  compact = false,
  separator = false,
  children,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: separator || title ? 12 : 0 }}>
    {separator && (
      <div style={{ height: 1, backgroundColor: 'var(--hairline)', margin: '4px 10px 8px' }} />
    )}
    {title && !compact && (
      <div
        style={{
          padding: '4px 12px 4px',
          fontSize: 11,
          lineHeight: '14px',
          fontWeight: 600,
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
          color: 'var(--type-40)',
          userSelect: 'none',
        }}
      >
        {title}
      </div>
    )}
    {children}
  </div>
);
