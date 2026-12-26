import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { Modal } from '../ui/Modal';
import { Input, Textarea } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Icon } from '../icons/Icon';
import { PROPOSAL_LOOKS } from '../../data/proposalLooks';
import { radius, shadow } from '../../theme/tokens';
import { typography } from '../../theme/typography';
import type { ProposalTemplate } from '../../types/monodesk';

export interface ProposalStartSelection {
  mode: 'look' | 'template' | 'pdf' | 'figma' | 'blank';
  look?: string;
  template?: ProposalTemplate;
  sourceName?: string;
  sourceUrl?: string;
  title?: string;
  clientId?: string;
  briefNotes?: string;
  contactName?: string;
  contactEmail?: string;
  validUntil?: string;
  reference?: string;
  startBlank?: boolean;
}

interface NewProposalModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (selection: ProposalStartSelection) => void;
}

const PREVIEW_SLIDES = ['Cover', 'Overview', 'Pricing', 'Next steps'];

export const NewProposalModal: React.FC<NewProposalModalProps> = ({
  open,
  onClose,
  onSelect,
}) => {
  const navigate = useNavigate();
  const branding = useAppStore((s) => s.branding);
  const clients = useAppStore((s) => s.clients).filter((c) => !c.archived);
  const projects = useAppStore((s) => s.projects).filter((p) => !p.archived);
  const researchReports = useAppStore((s) => s.researchReports);
  const proposalTemplates = useAppStore((s) => s.proposalTemplates);
  const lastUsedLook = useAppStore((s) => s.lastUsedLook);

  const [step, setStep] = useState<'picker' | 'brief'>('picker');
  const [colorMode, setColorMode] = useState<'brand' | 'look'>('look');
  const [hoveredLook, setHoveredLook] = useState<string | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [figmaPromptOpen, setFigmaPromptOpen] = useState(false);
  const [figmaUrl, setFigmaUrl] = useState('');
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const attachInputRef = useRef<HTMLInputElement>(null);

  // Step 2: Tell us about the job
  const [chosenLook, setChosenLook] = useState<string>(lastUsedLook || 'Default');
  const [briefNotes, setBriefNotes] = useState('');
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id ?? 'c1');
  const [proposalTitle, setProposalTitle] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date(Date.now() + 30 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [referenceNum, setReferenceNum] = useState('');
  const [morePickerOpen, setMorePickerOpen] = useState(false);
  const [moreTab, setMoreTab] = useState<'projects' | 'research'>('projects');
  const [moreSearch, setMoreSearch] = useState('');

  const brandAccent = branding.brandColor || '#FF4306';

  const resetAndClose = () => {
    setStep('picker');
    setFigmaPromptOpen(false);
    setMorePickerOpen(false);
    onClose();
  };

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onSelect({ mode: 'pdf', sourceName: file.name });
    e.target.value = '';
    setStep('picker');
  };

  const handleOpenBrief = (lookId: string) => {
    setChosenLook(lookId);
    setBriefNotes('');
    setProposalTitle('');
    setContactName('');
    setContactEmail('');
    setMorePickerOpen(false);
    setStep('brief');
  };

  return (
    <Modal open={open} onClose={resetAndClose} maxWidth={940}>
      {step === 'picker' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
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
              onClick={resetAndClose}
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
              {branding.brandColor
                ? 'Your workspace brand colours are ready. Switch between Your brand and Look’s own below.'
                : 'No brand set yet — proposals use each look’s own styling.'}
            </span>
            <button
              type="button"
              onClick={() => {
                resetAndClose();
                navigate('/settings');
              }}
              style={underlineBtnStyle}
            >
              {branding.brandColor ? 'Edit brand' : 'Add your brand'}
            </button>
          </div>

          {/* Your templates */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>Your templates</span>
              <span style={{ ...typography.captionSmall }}>
                Saved from your own proposals, with your content and prices
              </span>
            </div>
            {proposalTemplates.length === 0 ? (
              <p style={{ ...typography.caption, margin: 0, color: 'var(--type-60)' }}>
                None yet. Open any proposal&apos;s menu and choose Save as Template to reuse it here.
              </p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
                {proposalTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onSelect({ mode: 'template', template: tpl })}
                    style={{
                      textAlign: 'left',
                      padding: 12,
                      borderRadius: radius.lg,
                      border: '1px solid var(--hairline)',
                      backgroundColor: '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <span style={{ ...typography.bodySmall, fontWeight: 600 }}>{tpl.title}</span>
                    <span style={{ ...typography.captionSmall }}>
                      {tpl.look} · ${tpl.services.reduce((s, x) => s + x.price, 0).toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Looks (5x2 grid) */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 13.5, fontWeight: 600 }}>Looks</span>
                <span style={{ ...typography.captionSmall }}>
                  Shown in {colorMode === 'brand' ? 'your brand' : "each look's own palette"}. Switch any time in Design.
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => {
                    resetAndClose();
                    navigate('/settings');
                  }}
                  style={underlineBtnStyle}
                >
                  Edit brand
                </button>
                <div
                  style={{
                    display: 'inline-flex',
                    backgroundColor: 'var(--surface-tint)',
                    borderRadius: radius.lg,
                    padding: 2,
                  }}
                >
                  {(
                    [
                      ['brand', 'Your brand'],
                      ['look', "Look's own"],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setColorMode(mode)}
                      style={{
                        border: 'none',
                        borderRadius: radius.md,
                        padding: '5px 10px',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        backgroundColor: colorMode === mode ? '#FFFFFF' : 'transparent',
                        color: colorMode === mode ? '#111827' : 'var(--type-60)',
                        boxShadow: colorMode === mode ? shadow.subtle : 'none',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12 }}>
              {PROPOSAL_LOOKS.map((look) => {
                const bg = colorMode === 'brand'
                  ? look.id === 'Bold'
                    ? brandAccent
                    : look.id === 'Default' || look.id === 'Noir'
                      ? '#1D1D1F'
                      : look.coverBg
                  : look.coverBg;
                const fg = colorMode === 'brand' && look.id === 'Bold' ? '#FFFFFF' : look.coverFg;
                const accent = colorMode === 'brand' ? brandAccent : look.coverAccent;
                const isHovered = hoveredLook === look.id;
                const isLastUsed = lastUsedLook === look.id;

                return (
                  <button
                    key={look.id}
                    type="button"
                    onMouseEnter={() => {
                      setHoveredLook(look.id);
                      setSlideIdx(0);
                    }}
                    onMouseLeave={() => setHoveredLook(null)}
                    onClick={() => handleOpenBrief(look.id)}
                    style={{
                      border: 'none',
                      background: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        position: 'relative',
                        height: 196,
                        borderRadius: radius.lg,
                        backgroundColor: bg,
                        color: fg,
                        border: '1px solid var(--hairline)',
                        padding: 12,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        overflow: 'hidden',
                        boxShadow: isHovered ? shadow.elevated : shadow.subtle,
                        transition: 'transform 140ms ease, box-shadow 140ms ease',
                        transform: isHovered ? 'translateY(-2px)' : 'none',
                      }}
                    >
                      {/* Top badges */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        {isHovered ? (
                          <span
                            style={{
                              fontSize: 9,
                              fontWeight: 600,
                              padding: '2px 6px',
                              borderRadius: radius.pill,
                              backgroundColor: 'rgba(17,24,39,0.72)',
                              color: '#FFFFFF',
                            }}
                          >
                            {PREVIEW_SLIDES[slideIdx]}
                          </span>
                        ) : (
                          <span />
                        )}
                        {isLastUsed && (
                          <span
                            style={{
                              fontSize: 9,
                              fontWeight: 600,
                              padding: '2px 6px',
                              borderRadius: radius.pill,
                              backgroundColor: '#111827',
                              color: '#FFFFFF',
                            }}
                          >
                            Last used
                          </span>
                        )}
                      </div>

                      {/* Cover Preview Typography */}
                      {look.id === 'Studio' || look.id === 'Modern' ? (
                        <div
                          style={{
                            flex: 1,
                            marginTop: 6,
                            borderRadius: radius.md,
                            backgroundColor: '#232325',
                            color: '#FFFFFF',
                            padding: 10,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-end',
                          }}
                        >
                          <div style={{ fontSize: 10.5, fontWeight: 700, lineHeight: '13px' }}>
                            Website redesign
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: look.id === 'Classic' || look.id === 'Minimal' ? 'center' : 'flex-start',
                            textAlign: look.id === 'Classic' || look.id === 'Minimal' ? 'center' : 'left',
                            gap: 4,
                          }}
                        >
                          <div
                            style={{
                              width: 18,
                              height: 2,
                              backgroundColor: accent,
                              marginBottom: 2,
                            }}
                          />
                          <div
                            style={{
                              fontSize: look.id === 'Bold' ? 12.5 : 12,
                              fontWeight: 700,
                              lineHeight: '14px',
                              textTransform: look.id === 'Bold' ? 'uppercase' : 'none',
                              fontFamily: look.headingFont,
                            }}
                          >
                            Website redesign
                          </div>
                          <div style={{ fontSize: 8.5, opacity: 0.72 }}>HARBOUR &amp; CO</div>
                        </div>
                      )}

                      {/* Hover carousel dots + CTA */}
                      {isHovered ? (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                            paddingTop: 6,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
                            {PREVIEW_SLIDES.map((s, i) => (
                              <span
                                key={s}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSlideIdx(i);
                                }}
                                style={{
                                  width: 5,
                                  height: 5,
                                  borderRadius: radius.pill,
                                  backgroundColor: slideIdx === i ? accent : 'rgba(156,163,175,0.6)',
                                }}
                              />
                            ))}
                          </div>
                          <div
                            style={{
                              fontSize: 9.5,
                              fontWeight: 600,
                              textAlign: 'center',
                              padding: '4px 6px',
                              borderRadius: 6,
                              backgroundColor: '#111827',
                              color: '#FFFFFF',
                            }}
                          >
                            Use the {look.name} look
                          </div>
                        </div>
                      ) : (
                        <div style={{ fontSize: 8, opacity: 0.55 }}>26 Dec 2026</div>
                      )}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--type)' }}>{look.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start from (3 cards) */}
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 10 }}>Start from</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
              <input ref={pdfInputRef} type="file" accept=".pdf,application/pdf" style={{ display: 'none' }} onChange={handlePdfChange} />

              <button type="button" onClick={() => pdfInputRef.current?.click()} style={startCardStyle}>
                <div style={startIconWrapStyle}>
                  <Icon name="FileText" size={20} color="#EF4444" />
                </div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Upload a PDF</div>
                <div style={{ ...typography.captionSmall }}>
                  Your own design. We add the share link, pricing and e-sign.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFigmaPromptOpen((v) => !v)}
                style={startCardStyle}
              >
                <div style={startIconWrapStyle}>
                  <Icon name="Globe" size={20} color="#1C64F5" />
                </div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Link a Figma file</div>
                <div style={{ ...typography.captionSmall }}>
                  Figma hosts it, so your edits show up live.
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelect({ mode: 'blank', look: lastUsedLook || 'Default', startBlank: true });
                  setStep('picker');
                }}
                style={startCardStyle}
              >
                <div style={startIconWrapStyle}>
                  <Icon name="Plus" size={18} color="var(--type-60)" />
                </div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Blank proposal</div>
                <div style={{ ...typography.captionSmall }}>
                  The standard pages, ready to fill in.
                </div>
              </button>
            </div>

            {figmaPromptOpen && (
              <div
                style={{
                  marginTop: 12,
                  padding: 16,
                  borderRadius: radius.lg,
                  border: '1px solid var(--hairline)',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>
                  Paste a file or prototype URL...
                </div>
                <Input
                  value={figmaUrl}
                  onChange={(e) => setFigmaUrl(e.target.value)}
                  placeholder="https://www.figma.com/proto/..."
                />
                <div style={{ fontSize: 11.5, color: '#6B7280' }}>
                  Figma hosts the file. If you change it later, the live proposal updates. We handle the share link and e-sign.
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <Button size="sm" variant="secondary" onClick={() => setFigmaPromptOpen(false)}>
                    Back
                  </Button>
                  <Button
                    size="sm"
                    disabled={!figmaUrl.trim()}
                    onClick={() => {
                      onSelect({ mode: 'figma', sourceUrl: figmaUrl.trim(), look: lastUsedLook || 'Modern' });
                      setFigmaUrl('');
                      setFigmaPromptOpen(false);
                    }}
                  >
                    Create proposal
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Step 2: Tell us about the job */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <button
              type="button"
              onClick={() => setStep('picker')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                border: 'none',
                background: 'none',
                padding: 0,
                fontSize: 13,
                fontWeight: 600,
                color: '#111827',
                cursor: 'pointer',
              }}
            >
              <Icon name="ArrowLeft" size={14} />
              All starting points
            </button>
            <button
              type="button"
              aria-label="Close modal"
              onClick={resetAndClose}
              style={{ border: 'none', background: 'none', color: 'var(--type-60)', cursor: 'pointer', padding: 4 }}
            >
              <Icon name="X" size={18} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ ...typography.h3, margin: 0 }}>Tell us about the job</h2>
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
                Type, paste, attach or pick from MonoDesk, and the Co-worker drafts it in {chosenLook}. All optional.
              </p>
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 10px',
                borderRadius: 10,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>{chosenLook}</span>
              <button type="button" onClick={() => setStep('picker')} style={underlineBtnStyle}>
                Change
              </button>
            </div>
          </div>

          {/* Describe the job + Attach / Meeting / Voice note / More */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Textarea
              label="Describe the job"
              rows={4}
              value={briefNotes}
              onChange={(e) => setBriefNotes(e.target.value)}
              placeholder="Paste a client brief, scope notes, deliverables, timeline, or budget..."
            />
            <input
              ref={attachInputRef}
              type="file"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setBriefNotes((prev) => `${prev ? `${prev}\n` : ''}Attached brief: ${file.name}`);
                }
                e.target.value = '';
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Button size="sm" variant="secondary" leadingIcon="Upload" onClick={() => attachInputRef.current?.click()}>
                Attach
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leadingIcon="MessageSquare"
                onClick={() =>
                  setBriefNotes((prev) => `${prev ? `${prev}\n` : ''}Discovery meeting notes: align on brand direction, website redesign, and 6-week launch.`)
                }
              >
                Meeting
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leadingIcon="Sparkles"
                onClick={() =>
                  setBriefNotes((prev) => `${prev ? `${prev}\n` : ''}Voice note summary: client wants a modern conversion-focused redesign with clear milestone pricing.`)
                }
              >
                Voice note
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setMorePickerOpen((v) => !v)}
              >
                More
              </Button>
            </div>

            {morePickerOpen && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#FAFAFB',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {(['projects', 'research'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setMoreTab(t)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 7,
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600,
                        backgroundColor: moreTab === t ? '#111827' : '#FFFFFF',
                        color: moreTab === t ? '#FFFFFF' : '#4B5563',
                      }}
                    >
                      {t === 'projects' ? 'Projects' : 'Research'}
                    </button>
                  ))}
                  <div style={{ flex: 1 }}>
                    <Input
                      value={moreSearch}
                      onChange={(e) => setMoreSearch(e.target.value)}
                      placeholder={moreTab === 'projects' ? 'Search projects' : 'Search research'}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {moreTab === 'projects'
                    ? projects
                        .filter((p) => p.name.toLowerCase().includes(moreSearch.toLowerCase()))
                        .map((p) => (
                          <Button
                            key={p.id}
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setProposalTitle(p.name);
                              setSelectedClientId(p.clientId);
                              setBriefNotes((prev) => `${prev ? `${prev}\n` : ''}From project: ${p.name}`);
                              setMorePickerOpen(false);
                            }}
                          >
                            {p.name}
                          </Button>
                        ))
                    : researchReports
                        .filter((r) => r.businessName.toLowerCase().includes(moreSearch.toLowerCase()))
                        .map((r) => (
                          <Button
                            key={r.id}
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setProposalTitle(`${r.businessName} Proposal`);
                              setBriefNotes((prev) => `${prev ? `${prev}\n` : ''}${r.brandSummary}`);
                              setMorePickerOpen(false);
                            }}
                          >
                            {r.businessName}
                          </Button>
                        ))}
                </div>
              </div>
            )}
          </div>

          {/* Client / Lead + Proposal name */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Select
              label="Client / Lead"
              value={selectedClientId}
              onChange={setSelectedClientId}
              options={clients.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Input
              label="Proposal name"
              value={proposalTitle}
              onChange={(e) => setProposalTitle(e.target.value)}
              placeholder="Untitled proposal"
            />
          </div>

          {/* Details optional accordion */}
          <div style={{ borderTop: '1px solid #ECECEF', paddingTop: 10 }}>
            <button
              type="button"
              onClick={() => setDetailsOpen((v) => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                border: 'none',
                background: 'none',
                padding: 0,
                fontSize: 12.5,
                fontWeight: 600,
                color: '#4B5563',
                cursor: 'pointer',
              }}
            >
              <Icon name={detailsOpen ? 'ChevronDown' : 'ChevronRight'} size={14} />
              Details <span style={{ fontWeight: 400, color: '#9CA3AF' }}>optional</span>
            </button>

            {detailsOpen && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
                <Input
                  label="Contact name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Who signs it"
                />
                <Input
                  label="Contact email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@client.com"
                />
                <Input
                  label="Valid until"
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                />
                <Input
                  label="Reference"
                  value={referenceNum}
                  onChange={(e) => setReferenceNum(e.target.value)}
                  placeholder="Next number, set automatically"
                />
              </div>
            )}
          </div>

          {/* Footer CTAs */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              paddingTop: 10,
              borderTop: '1px solid #ECECEF',
            }}
          >
            <button
              type="button"
              onClick={() => {
                onSelect({
                  mode: 'look',
                  look: chosenLook,
                  clientId: selectedClientId,
                  title: proposalTitle.trim() || 'Untitled proposal',
                  briefNotes,
                  contactName,
                  contactEmail,
                  validUntil,
                  reference: referenceNum,
                  startBlank: true,
                });
                setStep('picker');
              }}
              style={{
                border: 'none',
                background: 'none',
                padding: 0,
                fontSize: 12.5,
                color: '#4B5563',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Start blank instead
            </button>

            <Button
              onClick={() => {
                onSelect({
                  mode: 'look',
                  look: chosenLook,
                  clientId: selectedClientId,
                  title: proposalTitle.trim() || 'Website Redesign & Brand System',
                  briefNotes,
                  contactName,
                  contactEmail,
                  validUntil,
                  reference: referenceNum,
                  startBlank: false,
                });
                setStep('picker');
              }}
            >
              Start in {chosenLook}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

const underlineBtnStyle: React.CSSProperties = {
  border: 'none',
  background: 'none',
  padding: 0,
  fontSize: 12.5,
  fontWeight: 600,
  color: 'var(--type)',
  textDecoration: 'underline',
  cursor: 'pointer',
};

const startCardStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '20px 16px',
  borderRadius: radius.xl,
  border: '1px solid var(--hairline)',
  backgroundColor: '#FFFFFF',
  cursor: 'pointer',
  textAlign: 'center',
};

const startIconWrapStyle: React.CSSProperties = {
  width: 44,
  height: 44,
  borderRadius: radius.lg,
  backgroundColor: 'var(--surface-tint)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
