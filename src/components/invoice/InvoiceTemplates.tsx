import React from 'react';
import { radius } from '../../theme/tokens';

export interface InvoiceTemplateDef {
  id: number;
  name: string;
}

export const INVOICE_TEMPLATES: InvoiceTemplateDef[] = [
  { id: 1, name: 'Minimal' },
  { id: 2, name: 'Classic' },
  { id: 3, name: 'Corporate' },
  { id: 4, name: 'Statement' },
  { id: 5, name: 'Centered' },
  { id: 6, name: 'Sidebar' },
  { id: 7, name: 'Gradient' },
  { id: 8, name: 'Two-tone' },
  { id: 9, name: 'Tabular' },
  { id: 10, name: 'Fintech' },
  { id: 11, name: 'Bold' },
  { id: 12, name: 'Dark' },
  { id: 13, name: 'Banded' },
  { id: 14, name: 'Geometric' },
  { id: 15, name: 'Technical' },
  { id: 16, name: 'Editorial' },
  { id: 17, name: 'Pastel' },
  { id: 18, name: 'Creative' },
  { id: 19, name: 'Studio' },
  { id: 20, name: 'Receipt' },
];

export const TemplateThumbnail: React.FC<{
  template: InvoiceTemplateDef;
  accentColor: string;
  selected: boolean;
  onClick: () => void;
  width?: number;
  height?: number;
}> = ({ template, accentColor, selected, onClick, width = 104, height = 136 }) => {
  const name = template.name;
  const isDark = name === 'Dark';
  const isPastel = name === 'Pastel';
  const bg = isDark ? '#15181C' : isPastel ? '#EEF2FF' : '#FFFFFF';
  const lineBg = isDark ? 'rgba(255,255,255,0.18)' : '#E5EAED';
  const textColor = isDark ? '#FFFFFF' : '#161616';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Select ${name} template`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        border: 'none',
        background: 'none',
        padding: 0,
        cursor: 'pointer',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width,
          height,
          borderRadius: radius.xs,
          border: selected ? `2px solid ${accentColor}` : '1px solid var(--hairline)',
          backgroundColor: bg,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: name === 'Sidebar' ? 'row' : 'column',
          padding: name === 'Sidebar' || name === 'Gradient' || name === 'Bold' || name === 'Two-tone' ? 0 : 8,
          boxShadow: selected ? '0 2px 8px rgba(28, 100, 245, 0.16)' : 'none',
        }}
      >
        {/* Sidebar accent strip */}
        {name === 'Sidebar' && (
          <div style={{ width: '32%', height: '100%', backgroundColor: accentColor, padding: 6 }}>
            <div style={{ width: '80%', height: 4, backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 2, marginBottom: 4 }} />
            <div style={{ width: '60%', height: 3, backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 2 }} />
          </div>
        )}

        {/* Top banners */}
        {(name === 'Gradient' || name === 'Bold' || name === 'Two-tone' || name === 'Corporate') && (
          <div
            style={{
              width: '100%',
              height: name === 'Bold' ? 32 : 24,
              background:
                name === 'Gradient'
                  ? `linear-gradient(135deg, ${accentColor} 0%, #4361FF 100%)`
                  : name === 'Two-tone'
                    ? '#161616'
                    : name === 'Corporate'
                      ? '#F1F4F8'
                      : accentColor,
              padding: '6px 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: name === 'Bold' || name === 'Gradient' ? 'center' : 'space-between',
            }}
          >
            <div
              style={{
                width: 28,
                height: 4,
                borderRadius: 2,
                backgroundColor: name === 'Corporate' ? '#161616' : '#FFFFFF',
                opacity: 0.9,
              }}
            />
          </div>
        )}

        {/* Geometric corner accents */}
        {name === 'Geometric' && (
          <>
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: 22,
                height: 22,
                background: `linear-gradient(225deg, ${accentColor}55 50%, transparent 50%)`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: 18,
                height: 18,
                background: `linear-gradient(45deg, ${accentColor}44 50%, transparent 50%)`,
              }}
            />
          </>
        )}

        {/* Body */}
        <div
          style={{
            flex: 1,
            padding: name === 'Sidebar' || name === 'Gradient' || name === 'Bold' || name === 'Two-tone' ? 8 : 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            {name === 'Statement' && (
              <div style={{ fontSize: 12, fontWeight: 700, color: accentColor, marginBottom: 4 }}>
                Invoice.
              </div>
            )}
            {name === 'Creative' && (
              <div style={{ fontSize: 7.5, fontWeight: 700, color: textColor, lineHeight: 1.2, marginBottom: 5 }}>
                Let&apos;s make something <span style={{ color: accentColor }}>great.</span>
              </div>
            )}
            {name === 'Fintech' && (
              <div style={{ textAlign: 'center', fontSize: 10, fontWeight: 700, color: textColor, margin: '6px 0' }}>
                $0
              </div>
            )}
            {name === 'Receipt' && (
              <div
                style={{
                  border: '1px solid #DBDFE2',
                  borderRadius: 4,
                  padding: 6,
                  marginTop: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ height: 3, width: '60%', backgroundColor: lineBg, borderRadius: 2, margin: '0 auto' }} />
                <div style={{ height: 3, width: '90%', backgroundColor: lineBg, borderRadius: 2 }} />
                <div style={{ height: 3, width: '75%', backgroundColor: lineBg, borderRadius: 2 }} />
              </div>
            )}
            {name !== 'Receipt' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                <div
                  style={{
                    height: 4,
                    width: name === 'Centered' ? '45%' : '38%',
                    backgroundColor: textColor,
                    opacity: 0.75,
                    borderRadius: 2,
                    margin: name === 'Centered' ? '0 auto' : undefined,
                  }}
                />
                <div style={{ height: 3, width: '85%', backgroundColor: lineBg, borderRadius: 2, marginTop: 6 }} />
                {name === 'Banded' && (
                  <div style={{ height: 6, width: '100%', backgroundColor: accentColor, borderRadius: 2, marginTop: 4 }} />
                )}
                <div style={{ height: 3, width: '92%', backgroundColor: lineBg, borderRadius: 2 }} />
                <div style={{ height: 3, width: '68%', backgroundColor: lineBg, borderRadius: 2 }} />
              </div>
            )}
          </div>

          {/* Bottom total line */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4 }}>
            <div style={{ height: 4, width: 22, backgroundColor: textColor, opacity: 0.85, borderRadius: 2 }} />
          </div>
        </div>
      </div>
      <span
        style={{
          fontSize: 11.5,
          fontWeight: selected ? 600 : 500,
          color: selected ? 'var(--type)' : 'var(--type-60)',
        }}
      >
        {name}
      </span>
    </button>
  );
};
