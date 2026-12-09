import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Icon } from '../icons/Icon';
import { radius, shadow } from '../../theme/tokens';
import { typography } from '../../theme/typography';
import type { ProposalTemplate } from '../../types/monodesk';

export interface ProposalStartSelection {
  mode: 'look' | 'template' | 'pdf' | 'figma' | 'blank';
  look?: string;
  template?: ProposalTemplate;
  sourceName?: string;
  sourceUrl?: string;
}

interface NewProposalModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (selection: ProposalStartSelection) => void;
}

const PROPOSAL_LOOKS = [
  { id: 'Default', name: 'Default', ownBg: '#272727', ownFg: '#FFFFFF', ownAccent: '#D1FF6E' },
  { id: 'Simple', name: 'Simple', ownBg: '#E6E4DD', ownFg: '#161616', ownAccent: '#161616' },
  { id: 'Bold', name: 'Bold', ownBg: '#FF4306', ownFg: '#FFFFFF', ownAccent: '#FFFFFF' },
  { id: 'Editorial', name: 'Editorial', ownBg: '#FFFFFF', ownFg: '#161616', ownAccent: '#FF4306' },
  { id: 'Minimal', name: 'Minimal', ownBg: '#FFFFFF', ownFg: '#161616', ownAccent: '#161616' },
  { id: 'Studio', name: 'Studio', ownBg: '#E6E4DD', ownFg: '#FFFFFF', ownAccent: '#272727' },
  { id: 'Classic', name: 'Classic', ownBg: '#FFFFFF', ownFg: '#161616', ownAccent: '#161616' },
  { id: 'Modern', name: 'Modern', ownBg: '#FFFFFF', ownFg: '#FFFFFF', ownAccent: '#FF4306' },
  { id: 'Ledger', name: 'Ledger', ownBg: '#F8F9FA', ownFg: '#161616', ownAccent: '#1C64F5' },
  { id: 'Noir', name: 'Noir', ownBg: '#0D1117', ownFg: '#FFFFFF', ownAccent: '#D1FF6E' },
] as const;

export const NewProposalModal: React.FC<NewProposalModalProps> = ({
  open,
  onClose,
  onSelect,
}) => {
  const navigate = useNavigate();
  const branding = useAppStore((s) => s.branding);
  const proposalTemplates = useAppStore((s) => s.proposalTemplates);

  const [colorMode, setColorMode] = useState<'brand' | 'look'>('brand');
  const [figmaPromptOpen, setFigmaPromptOpen] = useState(false);
  const [figmaUrl, setFigmaUrl] = useState('');
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const brandAccent = branding.brandColor || '#FF4306';

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onSelect({ mode: 'pdf', sourceName: file.name });
    e.target.value = '';
  };

  return (
    <Modal open={open} onClose={onClose} maxWidth={940}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h2 style={{ ...typography.h3, margin: 0 }}>New proposal</h2>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
              Pick a starting point. Everything stays editable.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              color: 'var(--type-60)',
              cursor: 'pointer',
              padding: 4,
              display: 'flex',
            }}
          >
            <Icon name="X" size={18} />
          </button>
        </div>

        {/* Brand setup banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            padding: '10px 14px',
            borderRadius: radius.lg,
            backgroundColor: 'var(--surface-tint)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, ...typography.bodySmall, color: 'var(--type-60)' }}>
            <Icon name="Sparkles" size={15} color="var(--type-60)" />
            Add your logo and colours to see these covers in your brand.
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/settings/business');
            }}
            style={underlineBtnStyle}
          >
            Set up your brand
          </button>
        </div>

        {/* Your templates */}
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
            <span style={{ ...typography.labelSmall }}>Your templates</span>
            <span style={{ ...typography.captionSmall }}>
              Saved from your own proposals, with your content and prices
            </span>
          </div>
          {proposalTemplates.length === 0 ? (
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
              None yet. Open any proposal&apos;s menu and choose Save as Template to reuse it here.
            </p>
          ) : (
            <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingTop: 4 }}>
              {proposalTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelect({ mode: 'template', template: tpl })}
                  style={{
                    padding: '10px 14px',
                    borderRadius: radius.lg,
                    border: '1px solid var(--hairline)',
                    backgroundColor: 'var(--surface-subtle)',
                    color: 'var(--type)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    minWidth: 180,
                  }}
                >
                  <div style={{ ...typography.bodySmall, fontWeight: 600 }}>{tpl.title}</div>
                  <div style={{ ...typography.captionSmall, marginTop: 2 }}>
                    {tpl.look} · {tpl.services.length} services
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Looks */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ ...typography.labelSmall }}>Looks</span>
              <span style={{ ...typography.captionSmall }}>
                Shown in your brand. Switch any time in Design.
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/settings/business');
                }}
                style={underlineBtnStyle}
              >
                Edit brand
              </button>
              <div
                style={{
                  display: 'inline-flex',
                  padding: 3,
                  borderRadius: radius.xs,
                  backgroundColor: 'var(--surface-tint)',
                  gap: 2,
                }}
              >
                <button
                  type="button"
                  onClick={() => setColorMode('brand')}
                  style={{
                    height: 26,
                    padding: '0 10px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: colorMode === 'brand' ? 'var(--surface-white)' : 'transparent',
                    color: 'var(--type)',
                    fontSize: 12,
                    fontWeight: colorMode === 'brand' ? 600 : 500,
                    boxShadow: colorMode === 'brand' ? shadow.subtle : 'none',
                    cursor: 'pointer',
                  }}
                >
                  Your brand
                </button>
                <button
                  type="button"
                  onClick={() => setColorMode('look')}
                  style={{
                    height: 26,
                    padding: '0 10px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: colorMode === 'look' ? 'var(--surface-white)' : 'transparent',
                    color: 'var(--type)',
                    fontSize: 12,
                    fontWeight: colorMode === 'look' ? 600 : 500,
                    boxShadow: colorMode === 'look' ? shadow.subtle : 'none',
                    cursor: 'pointer',
                  }}
                >
                  Look&apos;s own
                </button>
              </div>
            </div>
          </div>

          {/* 5x2 Cover Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
              gap: 14,
            }}
          >
            {PROPOSAL_LOOKS.map((look) => {
              const accent = colorMode === 'brand' ? brandAccent : look.ownAccent;
              const boldBg = colorMode === 'brand' ? brandAccent : look.ownBg;
              const isFramedDark = look.id === 'Studio' || look.id === 'Modern';
              const bg = look.id === 'Bold' ? boldBg : look.ownBg;

              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => onSelect({ mode: 'look', look: look.id })}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    border: 'none',
                    background: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '3 / 3.85',
                      borderRadius: radius.xs,
                      border: '1px solid var(--hairline)',
                      backgroundColor: bg,
                      color: look.ownFg,
                      padding: isFramedDark ? 10 : 14,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent:
                        look.id === 'Minimal' || look.id === 'Classic'
                          ? 'center'
                          : look.id === 'Editorial'
                            ? 'center'
                            : 'flex-end',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {isFramedDark ? (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: 6,
                          backgroundColor: '#272727',
                          color: '#FFFFFF',
                          padding: 12,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: look.id === 'Modern' ? 'center' : 'flex-end',
                          position: 'relative',
                        }}
                      >
                        {look.id === 'Modern' && (
                          <span
                            style={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              width: 18,
                              height: 6,
                              borderRadius: 99,
                              backgroundColor: accent,
                            }}
                          />
                        )}
                        <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>
                          Website redesign
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          textAlign:
                            look.id === 'Minimal' || look.id === 'Classic'
                              ? 'center'
                              : look.id === 'Ledger'
                                ? 'right'
                                : 'left',
                        }}
                      >
                        {look.id === 'Editorial' && (
                          <div style={{ fontSize: 7, fontWeight: 600, color: accent, marginBottom: 4 }}>
                            PREPARED FOR HARBOUR &amp; CO
                          </div>
                        )}
                        <div
                          style={{
                            fontSize:
                              look.id === 'Bold'
                                ? 15
                                : look.id === 'Default'
                                  ? 15
                                  : look.id === 'Simple' || look.id === 'Ledger'
                                    ? 10
                                    : 12,
                            fontWeight: 700,
                            lineHeight: 1.15,
                            textTransform: look.id === 'Bold' ? 'uppercase' : 'none',
                            letterSpacing: '-0.02em',
                          }}
                        >
                          Website redesign
                        </div>
                        <div style={{ fontSize: 7, opacity: 0.6, marginTop: 4 }}>HARBOUR &amp; CO</div>
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--type)' }}>
                    {look.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Start from */}
        <div>
          <div style={{ ...typography.labelSmall, marginBottom: 10 }}>Start from</div>
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            onChange={handlePdfChange}
            style={{ display: 'none' }}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            {/* Upload a PDF */}
            <button
              type="button"
              onClick={() => pdfInputRef.current?.click()}
              style={startCardStyle}
            >
              <div style={startPreviewStyle}>
                <div
                  style={{
                    width: 44,
                    height: 54,
                    borderRadius: 6,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--hairline)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: 6,
                    boxShadow: shadow.subtle,
                  }}
                >
                  <span
                    style={{
                      backgroundColor: '#FF4306',
                      color: '#FFFFFF',
                      fontSize: 8,
                      fontWeight: 700,
                      padding: '1px 4px',
                      borderRadius: 3,
                      width: 'fit-content',
                    }}
                  >
                    PDF
                  </span>
                </div>
              </div>
              <div>
                <div style={{ ...typography.bodySmall, fontWeight: 600 }}>Upload a PDF</div>
                <div style={{ ...typography.captionSmall, marginTop: 3, lineHeight: '15px' }}>
                  Your own design. We add the share link, pricing and e-sign.
                </div>
              </div>
            </button>

            {/* Link a Figma file */}
            <button
              type="button"
              onClick={() => setFigmaPromptOpen(true)}
              style={startCardStyle}
            >
              <div style={startPreviewStyle}>
                <div
                  style={{
                    width: 48,
                    height: 56,
                    borderRadius: 4,
                    backgroundColor: '#FFFFFF',
                    border: '1.5px solid #1C64F5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#1C64F5',
                  }}
                >
                  F
                </div>
              </div>
              <div>
                <div style={{ ...typography.bodySmall, fontWeight: 600 }}>Link a Figma file</div>
                <div style={{ ...typography.captionSmall, marginTop: 3, lineHeight: '15px' }}>
                  Figma hosts it, so your edits show up live.
                </div>
              </div>
            </button>

            {/* Blank proposal */}
            <button
              type="button"
              onClick={() => onSelect({ mode: 'blank' })}
              style={startCardStyle}
            >
              <div style={startPreviewStyle}>
                <div
                  style={{
                    width: 44,
                    height: 54,
                    borderRadius: 6,
                    border: '1.5px dashed var(--gray6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--type-60)',
                  }}
                >
                  <Icon name="Plus" size={16} />
                </div>
              </div>
              <div>
                <div style={{ ...typography.bodySmall, fontWeight: 600 }}>Blank proposal</div>
                <div style={{ ...typography.captionSmall, marginTop: 3, lineHeight: '15px' }}>
                  The standard pages, ready to fill in.
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Inline Figma URL prompt */}
        {figmaPromptOpen && (
          <div
            style={{
              padding: 14,
              borderRadius: radius.lg,
              backgroundColor: 'var(--surface-tint)',
              display: 'flex',
              alignItems: 'flex-end',
              gap: 10,
            }}
          >
            <Input
              label="Figma file URL"
              value={figmaUrl}
              onChange={(e) => setFigmaUrl(e.target.value)}
              placeholder="https://www.figma.com/file/..."
            />
            <Button
              size="md"
              onClick={() => {
                if (!figmaUrl.trim()) return;
                onSelect({ mode: 'figma', sourceUrl: figmaUrl.trim() });
                setFigmaUrl('');
                setFigmaPromptOpen(false);
              }}
            >
              Use Figma file
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};

const underlineBtnStyle: React.CSSProperties = {
  border: 'none',
  background: 'none',
  padding: 0,
  fontSize: 12,
  fontWeight: 600,
  color: 'var(--type)',
  textDecoration: 'underline',
  cursor: 'pointer',
};

const startCardStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  padding: 14,
  borderRadius: radius.lg,
  border: '1px solid var(--hairline)',
  backgroundColor: 'var(--surface-subtle)',
  color: 'var(--type)',
  cursor: 'pointer',
  textAlign: 'left',
};

const startPreviewStyle: React.CSSProperties = {
  height: 76,
  borderRadius: radius.xs,
  backgroundColor: 'var(--surface-tint)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
