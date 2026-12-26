import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Icon } from '../components/icons/Icon';
import { ProposalRenderer } from '../components/proposal/ProposalRenderer';
import { ShareProposalModal } from '../components/proposal/ShareProposalModal';
import {
  PROPOSAL_FONT_OPTIONS,
  PROPOSAL_LOOKS,
  createDesignFromLook,
} from '../data/proposalLooks';
import { radius, shadow } from '../theme/tokens';
import type { Proposal, ProposalBlock, ProposalPage } from '../types/monodesk';

const PAGE_LAYOUTS: Record<ProposalPage['type'], string[]> = {
  cover: ['Classic', 'Full-page picture', 'Picture beside', 'Centred'],
  overview: ['Brief and sidebar', 'Picture-led', 'Goals', 'Big dates'],
  pricing: ['Itemised', 'Summary', 'With optional extras'],
  why_us: ['Big statement', 'Picture beside', 'Picture-led', 'In numbers'],
  case_studies: ['Grid', 'Featured project', 'List with results'],
  terms: ['Full terms', 'Summary beside'],
  next_steps: ['Contact, headline, accept', 'Headline and accept', 'What happens next'],
  custom: ['Text page', 'Media showcase'],
};

const ADD_PAGE_OPTIONS: { label: string; group: string; type: ProposalPage['type']; layout: string }[] = [
  { group: 'Opening', label: 'Cover', type: 'cover', layout: 'Classic' },
  { group: 'How we work', label: 'Timing plan', type: 'overview', layout: 'Big dates' },
  { group: 'Proof', label: 'Case studies', type: 'case_studies', layout: 'Grid' },
  { group: 'The deal', label: 'Pricing & scope', type: 'pricing', layout: 'Itemised' },
  { group: 'Closing', label: 'Next steps', type: 'next_steps', layout: 'Contact, headline, accept' },
  { group: 'Anything else', label: 'Text page', type: 'custom', layout: 'Text page' },
];

export const ProposalEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const proposals = useAppStore((s) => s.proposals);
  const clients = useAppStore((s) => s.clients);
  const branding = useAppStore((s) => s.branding);
  const itemLibrary = useAppStore((s) => s.itemLibrary);
  const updateProposal = useAppStore((s) => s.updateProposal);
  const updateProposalStatus = useAppStore((s) => s.updateProposalStatus);
  const duplicateProposal = useAppStore((s) => s.duplicateProposal);
  const saveProposalAsTemplate = useAppStore((s) => s.saveProposalAsTemplate);
  const archiveProposal = useAppStore((s) => s.archiveProposal);
  const convertProposalToProject = useAppStore((s) => s.convertProposalToProject);
  const addInvoice = useAppStore((s) => s.addInvoice);
  const sendAgentPrompt = useAppStore((s) => s.sendAgentPrompt);
  const addToast = useAppStore((s) => s.addToast);

  const proposal = useMemo(
    () => proposals.find((p) => p.id === id) ?? proposals[0],
    [proposals, id]
  );

  const [pagesCollapsed, setPagesCollapsed] = useState(false);
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<'Content' | 'Design' | 'Pricing' | 'Details'>('Content');
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [addPageMenuOpen, setAddPageMenuOpen] = useState(false);
  const [pageMenuId, setPageMenuId] = useState<string | null>(null);
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);
  const [coworkerOpen, setCoworkerOpen] = useState(false);
  const [coworkerInput, setCoworkerInput] = useState('');
  const [showAllLooks, setShowAllLooks] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [newScopeInc, setNewScopeInc] = useState('');
  const [newScopeExc, setNewScopeExc] = useState('');

  // Undo / Redo history
  const [undoStack, setUndoStack] = useState<Proposal[]>([]);
  const [redoStack, setRedoStack] = useState<Proposal[]>([]);

  if (!proposal) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <p>Proposal not found.</p>
        <Button onClick={() => navigate('/proposals')}>Back to Proposals</Button>
      </div>
    );
  }

  const client = clients.find((c) => c.id === proposal.clientId);
  const pages = proposal.pages ?? [];
  const currentPage = pages.find((p) => p.id === activePageId) ?? pages[0];
  const design = proposal.design ?? createDesignFromLook(proposal.look, branding.brandColor, 'look');
  const totalValue = proposal.services.reduce((s, item) => s + item.price, 0);

  const commitUpdate = (patch: Partial<Proposal>) => {
    setUndoStack((prev) => [...prev.slice(-19), proposal]);
    setRedoStack([]);
    updateProposal(proposal.id, patch);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, proposal]);
    updateProposal(proposal.id, prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, proposal]);
    updateProposal(proposal.id, next);
  };

  const updateBlock = (pageId: string, blockId: string, patch: Partial<ProposalBlock>) => {
    commitUpdate({
      pages: pages.map((pg) =>
        pg.id !== pageId
          ? pg
          : {
              ...pg,
              blocks: pg.blocks.map((blk) => (blk.id === blockId ? { ...blk, ...patch } : blk)),
            }
      ),
    });
  };

  const deleteBlock = (pageId: string, blockId: string) => {
    commitUpdate({
      pages: pages.map((pg) =>
        pg.id !== pageId ? pg : { ...pg, blocks: pg.blocks.filter((b) => b.id !== blockId) }
      ),
    });
    if (selectedBlockId === blockId) setSelectedBlockId(null);
  };

  const openClientPreview = () => {
    const slug = (client?.name || proposal.title || 'proposal')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    navigate(`/p/${slug}/${proposal.shareToken || proposal.id}/proposal`);
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    const next = [...pages];
    [next[idx], next[target]] = [next[target], next[idx]];
    commitUpdate({ pages: next });
    setPageMenuId(null);
  };

  return (
    <div
      onClick={() => {
        setAddPageMenuOpen(false);
        setPageMenuId(null);
        setActionsMenuOpen(false);
      }}
      style={{
        height: 'calc(100vh - 64px)',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#F3F4F6',
        borderRadius: 14,
        border: '1px solid #ECECEF',
        overflow: 'hidden',
      }}
    >
      {/* Top Warning Banner when prices are $0 */}
      {totalValue === 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 16px',
            backgroundColor: '#FEF3C7',
            borderBottom: '1px solid #FDE68A',
            fontSize: 12.5,
            color: '#92400E',
          }}
        >
          <span>Prices aren&apos;t set yet. Add them in Pricing before you send.</span>
          <button
            type="button"
            onClick={() => setInspectorTab('Pricing')}
            style={{
              border: 'none',
              background: 'none',
              fontWeight: 700,
              color: '#92400E',
              textDecoration: 'underline',
              cursor: 'pointer',
            }}
          >
            Open Pricing
          </button>
        </div>
      )}

      {/* Top Floating Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #ECECEF',
          gap: 12,
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button size="sm" variant="ghost" leadingIcon="ArrowLeft" onClick={() => navigate('/proposals')}>
            Proposals
          </Button>
          <span style={{ color: '#D1D5DB' }}>|</span>
          <Button size="sm" variant="secondary" disabled={undoStack.length === 0} onClick={handleUndo}>
            Undo
          </Button>
          <Button size="sm" variant="secondary" disabled={redoStack.length === 0} onClick={handleRedo}>
            Redo
          </Button>
        </div>

        <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
          {proposal.title}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
          <Badge tone={proposal.status === 'Accepted' || proposal.status === 'Signed' ? 'green' : 'neutral'}>
            {proposal.status}
          </Badge>

          <Button
            size="sm"
            variant={coworkerOpen ? 'primary' : 'secondary'}
            leadingIcon="Bot"
            onClick={() => setCoworkerOpen((v) => !v)}
          >
            Co-worker
          </Button>

          <Button
            size="sm"
            variant="primary"
            onClick={(e) => {
              e.stopPropagation();
              setActionsMenuOpen((v) => !v);
            }}
          >
            Actions
            <Icon name="ChevronDown" size={13} color="#FFFFFF" />
          </Button>

          {actionsMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 38,
                right: 0,
                zIndex: 50,
                minWidth: 204,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 10,
                boxShadow: shadow.elevated,
                padding: 5,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <button type="button" style={menuBtnStyle} onClick={openClientPreview}>
                Client Preview
              </button>
              <button
                type="button"
                style={menuBtnStyle}
                onClick={() => {
                  setActionsMenuOpen(false);
                  setShareOpen(true);
                }}
              >
                Share Proposal
              </button>
              <div style={{ height: 1, backgroundColor: '#F3F4F6', margin: '3px 0' }} />
              {(['Sent', 'Accepted', 'Declined'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  style={menuBtnStyle}
                  onClick={() => {
                    updateProposalStatus(proposal.id, st);
                    setActionsMenuOpen(false);
                  }}
                >
                  Mark as {st}
                </button>
              ))}
              <div style={{ height: 1, backgroundColor: '#F3F4F6', margin: '3px 0' }} />
              <button
                type="button"
                style={menuBtnStyle}
                onClick={() => {
                  const proj = convertProposalToProject(proposal.id);
                  setActionsMenuOpen(false);
                  if (proj) navigate(`/projects/${proj.id}`);
                }}
              >
                Convert to Project
              </button>
              <button
                type="button"
                style={menuBtnStyle}
                onClick={() => {
                  const inv = addInvoice({
                    clientId: proposal.clientId,
                    title: proposal.title,
                    number: `INV-2026-${Math.floor(100 + Math.random() * 899)}`,
                    templateId: 1,
                    status: 'Draft',
                    currency: proposal.currency,
                    taxRate: proposal.taxRate ?? 0,
                    items: proposal.services.map((s) => ({
                      id: `ii_${s.id}`,
                      description: s.name,
                      details: s.description,
                      qty: 1,
                      rate: s.price,
                    })),
                    paymentMethod: 'Bank Transfer',
                    dueDate: proposal.validUntil ?? '2027-01-25',
                    recurring: false,
                  });
                  setActionsMenuOpen(false);
                  navigate(`/invoices/${inv.id}`);
                }}
              >
                Create Invoice
              </button>
              <div style={{ height: 1, backgroundColor: '#F3F4F6', margin: '3px 0' }} />
              <button
                type="button"
                style={menuBtnStyle}
                onClick={() => {
                  const copy = duplicateProposal(proposal.id);
                  setActionsMenuOpen(false);
                  if (copy) navigate(`/proposals/${copy.id}`);
                }}
              >
                Duplicate Proposal
              </button>
              <button
                type="button"
                style={menuBtnStyle}
                onClick={() => {
                  saveProposalAsTemplate(proposal.id);
                  setActionsMenuOpen(false);
                }}
              >
                Save as Template
              </button>
              <button
                type="button"
                style={{ ...menuBtnStyle, color: '#DC2626' }}
                onClick={() => {
                  archiveProposal(proposal.id, true);
                  setActionsMenuOpen(false);
                  navigate('/proposals');
                }}
              >
                Archive Proposal
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main 3-Pane Editor Body */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden', position: 'relative' }}>
        {/* Left PAGES Panel */}
        <aside
          style={{
            width: pagesCollapsed ? 44 : 228,
            backgroundColor: '#FFFFFF',
            borderRight: '1px solid #ECECEF',
            display: 'flex',
            flexDirection: 'column',
            transition: 'width 150ms ease',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: pagesCollapsed ? 'center' : 'space-between',
              padding: '12px 12px 8px',
            }}
          >
            {!pagesCollapsed && (
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', color: '#6B7280' }}>
                PAGES
              </span>
            )}
            <button
              type="button"
              title={pagesCollapsed ? 'Expand pages' : 'Collapse pages'}
              onClick={() => setPagesCollapsed((v) => !v)}
              style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}
            >
              <Icon name={pagesCollapsed ? 'PanelLeftOpen' : 'PanelLeftClose'} size={14} color="#6B7280" />
            </button>
          </div>

          {!pagesCollapsed && (
            <>
              <div style={{ flex: 1, overflowY: 'auto', padding: '4px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {pages.map((pg, idx) => {
                  const isActive = currentPage?.id === pg.id;
                  const isMenuOpen = pageMenuId === pg.id;
                  return (
                    <div
                      key={pg.id}
                      onClick={() => setActivePageId(pg.id)}
                      style={{
                        position: 'relative',
                        padding: '8px 10px',
                        borderRadius: 9,
                        backgroundColor: isActive ? '#F3F4F6' : 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        opacity: pg.hiddenFromClient ? 0.55 : 1,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: isActive ? 600 : 500, color: '#111827' }}>
                          {idx + 1} · {pg.title}
                        </div>
                        <div style={{ fontSize: 10.5, color: '#9CA3AF' }}>
                          {pg.layout}{pg.hiddenFromClient ? ' · Hidden' : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPageMenuId(isMenuOpen ? null : pg.id);
                        }}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 2 }}
                      >
                        <Icon name="MoreHorizontal" size={13} color="#9CA3AF" />
                      </button>

                      {isMenuOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            position: 'absolute',
                            top: 36,
                            right: 4,
                            zIndex: 40,
                            minWidth: 150,
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E5E7EB',
                            borderRadius: 9,
                            boxShadow: shadow.elevated,
                            padding: 4,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                          }}
                        >
                          <button type="button" style={menuBtnStyle} onClick={() => movePage(idx, -1)}>
                            Move up
                          </button>
                          <button type="button" style={menuBtnStyle} onClick={() => movePage(idx, 1)}>
                            Move down
                          </button>
                          <button
                            type="button"
                            style={menuBtnStyle}
                            onClick={() => {
                              commitUpdate({
                                pages: pages.map((p) =>
                                  p.id === pg.id ? { ...p, hiddenFromClient: !p.hiddenFromClient } : p
                                ),
                              });
                              setPageMenuId(null);
                            }}
                          >
                            {pg.hiddenFromClient ? 'Show to client' : 'Hide from client'}
                          </button>
                          <button
                            type="button"
                            style={menuBtnStyle}
                            onClick={() => {
                              const copy: ProposalPage = {
                                ...pg,
                                id: `pg_${Date.now()}`,
                                title: `${pg.title} (Copy)`,
                              };
                              commitUpdate({ pages: [...pages, copy] });
                              setPageMenuId(null);
                            }}
                          >
                            Duplicate page
                          </button>
                          {pages.length > 1 && (
                            <button
                              type="button"
                              style={{ ...menuBtnStyle, color: '#DC2626' }}
                              onClick={() => {
                                commitUpdate({ pages: pages.filter((p) => p.id !== pg.id) });
                                setPageMenuId(null);
                              }}
                            >
                              Delete page
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div style={{ padding: 10, borderTop: '1px solid #ECECEF', position: 'relative' }}>
                <Button
                  fullWidth
                  size="sm"
                  variant="secondary"
                  leadingIcon="Plus"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAddPageMenuOpen((v) => !v);
                  }}
                >
                  Add page
                </Button>

                {addPageMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      bottom: 48,
                      left: 10,
                      right: 10,
                      zIndex: 40,
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: 10,
                      boxShadow: shadow.elevated,
                      padding: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    {ADD_PAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        style={menuBtnStyle}
                        onClick={() => {
                          const newPage: ProposalPage = {
                            id: `pg_${Date.now()}`,
                            title: opt.label,
                            type: opt.type,
                            layout: opt.layout,
                            blocks: [
                              {
                                id: `blk_${Date.now()}`,
                                type: 'title',
                                label: opt.group,
                                heading: opt.label,
                              },
                              {
                                id: `blk_${Date.now()}_2`,
                                type: 'text',
                                text: 'Add your content here.',
                              },
                            ],
                          };
                          commitUpdate({ pages: [...pages, newPage] });
                          setActivePageId(newPage.id);
                          setAddPageMenuOpen(false);
                        }}
                      >
                        <span style={{ fontSize: 10, color: '#9CA3AF', marginRight: 6 }}>{opt.group} ·</span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </aside>

        {/* Center Live Preview Canvas */}
        <div
          onClick={() => setSelectedBlockId(null)}
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '28px 24px 64px',
            backgroundColor: '#EAECEF',
          }}
        >
          <ProposalRenderer
            proposal={proposal}
            client={client}
            branding={branding}
            editable
            selectedBlockId={selectedBlockId}
            onSelectBlock={(pageId, blockId) => {
              setActivePageId(pageId);
              setSelectedBlockId(blockId);
              setInspectorTab('Content');
              if (inspectorCollapsed) setInspectorCollapsed(false);
            }}
            onDeleteBlock={deleteBlock}
            onAcceptClick={openClientPreview}
          />
        </div>

        {/* Co-worker Mocha Drawer */}
        {coworkerOpen && (
          <div
            style={{
              width: 280,
              backgroundColor: '#FFFFFF',
              borderLeft: '1px solid #ECECEF',
              display: 'flex',
              flexDirection: 'column',
              padding: 14,
              gap: 12,
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>Co-worker · Mocha</span>
              <button
                type="button"
                onClick={() => setCoworkerOpen(false)}
                style={{ border: 'none', background: 'none', cursor: 'pointer' }}
              >
                <Icon name="X" size={14} color="#6B7280" />
              </button>
            </div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>
              Ask Mocha to refine copy, add sections, or adjust pricing for <strong>{proposal.title}</strong>.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                'Tighten the overview',
                'Add a team page',
                'Make this read like a website',
                'Turn my notes into a scope',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    sendAgentPrompt(`Proposal "${proposal.title}": ${prompt}`);
                    addToast(`Sent "${prompt}" to Co-worker`, 'neutral');
                  }}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: '1px solid #E5E7EB',
                    backgroundColor: '#FAFAFB',
                    fontSize: 12,
                    fontWeight: 500,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>
            <div style={{ marginTop: 'auto', display: 'flex', gap: 6 }}>
              <Input
                value={coworkerInput}
                onChange={(e) => setCoworkerInput(e.target.value)}
                placeholder="What should change?"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && coworkerInput.trim()) {
                    sendAgentPrompt(`Proposal "${proposal.title}": ${coworkerInput.trim()}`);
                    setCoworkerInput('');
                  }
                }}
              />
              <Button
                size="sm"
                onClick={() => {
                  if (!coworkerInput.trim()) return;
                  sendAgentPrompt(`Proposal "${proposal.title}": ${coworkerInput.trim()}`);
                  setCoworkerInput('');
                }}
              >
                Send
              </Button>
            </div>
          </div>
        )}

        {/* Right Inspector Panel */}
        <aside
          style={{
            width: inspectorCollapsed ? 44 : 336,
            backgroundColor: '#FFFFFF',
            borderLeft: '1px solid #ECECEF',
            display: 'flex',
            flexDirection: 'column',
            transition: 'width 150ms ease',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: inspectorCollapsed ? 'center' : 'space-between',
              padding: '10px 12px',
              borderBottom: '1px solid #ECECEF',
            }}
          >
            <button
              type="button"
              title={inspectorCollapsed ? 'Expand editing panel' : 'Collapse editing panel'}
              onClick={() => setInspectorCollapsed((v) => !v)}
              style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}
            >
              <Icon name={inspectorCollapsed ? 'PanelLeftClose' : 'PanelLeftOpen'} size={14} color="#6B7280" />
            </button>

            {!inspectorCollapsed && (
              <div style={{ display: 'flex', gap: 4 }}>
                {(['Content', 'Design', 'Pricing', 'Details'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setInspectorTab(tab)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 7,
                      border: 'none',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      backgroundColor: inspectorTab === tab ? '#111827' : 'transparent',
                      color: inspectorTab === tab ? '#FFFFFF' : '#6B7280',
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!inspectorCollapsed && (
            <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* TAB 1: CONTENT */}
              {inspectorTab === 'Content' && currentPage && (
                <>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#111827', marginBottom: 6 }}>
                      {pages.findIndex((p) => p.id === currentPage.id) + 1} · {currentPage.title}
                    </div>
                    <Select
                      label="Page layout"
                      value={currentPage.layout}
                      options={(PAGE_LAYOUTS[currentPage.type] ?? ['Classic']).map((l) => ({ value: l, label: l }))}
                      onChange={(val) =>
                        commitUpdate({
                          pages: pages.map((p) => (p.id === currentPage.id ? { ...p, layout: val } : p)),
                        })
                      }
                    />
                  </div>

                  {currentPage.blocks.map((blk) => (
                    <div
                      key={blk.id}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        border: selectedBlockId === blk.id ? '1.5px solid #2563EB' : '1px solid #ECECEF',
                        backgroundColor: '#FAFAFB',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#6B7280' }}>
                          {blk.type.replace('_', ' ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteBlock(currentPage.id, blk.id)}
                          style={{ border: 'none', background: 'none', color: '#EF4444', fontSize: 11, cursor: 'pointer' }}
                        >
                          Remove
                        </button>
                      </div>

                      {blk.label !== undefined && (
                        <Input
                          label="Small label above"
                          value={blk.label}
                          onChange={(e) => updateBlock(currentPage.id, blk.id, { label: e.target.value })}
                        />
                      )}

                      {(blk.type === 'title' || blk.type === 'callout' || blk.type === 'pricing' || blk.type === 'case_studies' || blk.type === 'accept_sign') && (
                        <Input
                          label="Heading"
                          value={blk.heading ?? ''}
                          onChange={(e) => updateBlock(currentPage.id, blk.id, { heading: e.target.value })}
                        />
                      )}

                      {blk.type === 'title' && (
                        <>
                          <Input
                            label="Subtitle"
                            value={blk.subtitle ?? ''}
                            onChange={(e) => updateBlock(currentPage.id, blk.id, { subtitle: e.target.value })}
                          />
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            <Select
                              label="Size"
                              value={blk.size ?? 'Regular'}
                              options={[
                                { value: 'Small', label: 'Small' },
                                { value: 'Regular', label: 'Regular' },
                                { value: 'Large', label: 'Large' },
                                { value: 'Extra large', label: 'Extra large' },
                              ]}
                              onChange={(val) => updateBlock(currentPage.id, blk.id, { size: val as ProposalBlock['size'] })}
                            />
                            <Select
                              label="Align"
                              value={blk.align ?? 'Left'}
                              options={[
                                { value: 'Left', label: 'Left' },
                                { value: 'Center', label: 'Center' },
                                { value: 'Right', label: 'Right' },
                              ]}
                              onChange={(val) => updateBlock(currentPage.id, blk.id, { align: val as ProposalBlock['align'] })}
                            />
                          </div>
                        </>
                      )}

                      {(blk.type === 'text' || blk.type === 'callout' || blk.type === 'pricing' || blk.type === 'contact_details' || blk.type === 'accept_sign') && (
                        <Textarea
                          label="Text (Markdown supported)"
                          rows={3}
                          value={blk.text ?? ''}
                          onChange={(e) => updateBlock(currentPage.id, blk.id, { text: e.target.value })}
                        />
                      )}

                      {blk.type === 'key_dates' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {(blk.items ?? []).map((it, i) => (
                            <div key={it.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                              <Input
                                value={it.title}
                                placeholder="What"
                                onChange={(e) => {
                                  const next = (blk.items ?? []).map((x, idx) =>
                                    idx === i ? { ...x, title: e.target.value } : x
                                  );
                                  updateBlock(currentPage.id, blk.id, { items: next });
                                }}
                              />
                              <Input
                                value={it.subtitle ?? ''}
                                placeholder="When"
                                onChange={(e) => {
                                  const next = (blk.items ?? []).map((x, idx) =>
                                    idx === i ? { ...x, subtitle: e.target.value } : x
                                  );
                                  updateBlock(currentPage.id, blk.id, { items: next });
                                }}
                              />
                            </div>
                          ))}
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              updateBlock(currentPage.id, blk.id, {
                                items: [...(blk.items ?? []), { id: `kd_${Date.now()}`, title: 'Milestone', subtitle: 'Week 2' }],
                              })
                            }
                          >
                            Add a date
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}

                  <Button
                    size="sm"
                    variant="secondary"
                    leadingIcon="Plus"
                    onClick={() =>
                      commitUpdate({
                        pages: pages.map((p) =>
                          p.id !== currentPage.id
                            ? p
                            : {
                                ...p,
                                blocks: [
                                  ...p.blocks,
                                  { id: `blk_${Date.now()}`, type: 'text', text: 'New section paragraph.' },
                                ],
                              }
                        ),
                      })
                    }
                  >
                    Add part
                  </Button>
                </>
              )}

              {/* TAB 2: DESIGN */}
              {inspectorTab === 'Design' && (
                <>
                  {/* Show as */}
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 6 }}>SHOW AS</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      {(['Document', 'Web page'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => commitUpdate({ design: { ...design, showAs: mode } })}
                          style={{
                            padding: '7px 10px',
                            borderRadius: 8,
                            border: '1px solid #E5E7EB',
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            backgroundColor: design.showAs === mode ? '#111827' : '#FFFFFF',
                            color: design.showAs === mode ? '#FFFFFF' : '#4B5563',
                          }}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Look */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#6B7280' }}>LOOK</span>
                      <button
                        type="button"
                        onClick={() => setShowAllLooks((v) => !v)}
                        style={{ border: 'none', background: 'none', fontSize: 11, fontWeight: 600, color: '#2563EB', cursor: 'pointer' }}
                      >
                        {showAllLooks ? 'Show fewer' : 'Show all 10 looks'}
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      {(showAllLooks ? PROPOSAL_LOOKS : PROPOSAL_LOOKS.slice(0, 4)).map((lk) => {
                        const active = proposal.look === lk.id;
                        return (
                          <button
                            key={lk.id}
                            type="button"
                            onClick={() =>
                              commitUpdate({
                                look: lk.id,
                                design: {
                                  ...createDesignFromLook(lk.id, branding.brandColor, design.colourSource),
                                  showAs: design.showAs,
                                },
                              })
                            }
                            style={{
                              padding: '8px 10px',
                              borderRadius: 9,
                              border: active ? '2px solid #2563EB' : '1px solid #E5E7EB',
                              backgroundColor: lk.coverBg,
                              color: lk.coverFg,
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            {lk.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Colours */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280' }}>COLOURS</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      {(
                        [
                          ['brand', 'My brand'],
                          ['look', `${proposal.look ?? 'Default'} look`],
                        ] as const
                      ).map(([src, lbl]) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() =>
                            commitUpdate({
                              design: createDesignFromLook(proposal.look, branding.brandColor, src),
                            })
                          }
                          style={{
                            padding: '6px 8px',
                            borderRadius: 8,
                            border: '1px solid #E5E7EB',
                            fontSize: 11.5,
                            fontWeight: 600,
                            cursor: 'pointer',
                            backgroundColor: design.colourSource === src ? '#111827' : '#FFFFFF',
                            color: design.colourSource === src ? '#FFFFFF' : '#4B5563',
                          }}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>

                    {(
                      [
                        ['Accent', 'accentColor'],
                        ['Page', 'pageColor'],
                        ['Text', 'textColor'],
                      ] as const
                    ).map(([label, key]) => (
                      <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span style={{ fontSize: 12, fontWeight: 500 }}>{label}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <input
                            type="color"
                            value={design[key]}
                            onChange={(e) => commitUpdate({ design: { ...design, [key]: e.target.value } })}
                            style={{ width: 26, height: 26, border: 'none', background: 'none', cursor: 'pointer' }}
                          />
                          <Input
                            value={design[key]}
                            onChange={(e) => commitUpdate({ design: { ...design, [key]: e.target.value } })}
                            style={{ width: 92 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Type */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280' }}>TYPE</div>
                    <Select
                      label="Heading font"
                      value={design.headingFont}
                      options={PROPOSAL_FONT_OPTIONS.map((f) => ({ value: f, label: f }))}
                      onChange={(val) => commitUpdate({ design: { ...design, headingFont: val } })}
                    />
                    <Select
                      label="Body font"
                      value={design.bodyFont}
                      options={PROPOSAL_FONT_OPTIONS.map((f) => ({ value: f, label: f }))}
                      onChange={(val) => commitUpdate({ design: { ...design, bodyFont: val } })}
                    />
                    <Select
                      label="Text size"
                      value={design.textSize}
                      options={['Small', 'Regular', 'Large', 'Extra large'].map((s) => ({ value: s, label: s }))}
                      onChange={(val) =>
                        commitUpdate({ design: { ...design, textSize: val as Proposal['design'] extends infer D ? D extends { textSize: infer T } ? T : never : never } })
                      }
                    />
                  </div>

                  {/* Layout */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <Select
                      label="Spacing"
                      value={design.spacing}
                      options={['Compact', 'Regular', 'Airy'].map((s) => ({ value: s, label: s }))}
                      onChange={(val) =>
                        commitUpdate({ design: { ...design, spacing: val as 'Compact' | 'Regular' | 'Airy' } })
                      }
                    />
                    <Select
                      label="Corners"
                      value={design.corners}
                      options={['Square', 'Soft', 'Round'].map((s) => ({ value: s, label: s }))}
                      onChange={(val) =>
                        commitUpdate({ design: { ...design, corners: val as 'Square' | 'Soft' | 'Round' } })
                      }
                    />
                  </div>
                </>
              )}

              {/* TAB 3: PRICING */}
              {inspectorTab === 'Pricing' && (
                <>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600 }}>
                    <span>Prices visible</span>
                    <input
                      type="checkbox"
                      checked={proposal.pricesVisible !== false}
                      onChange={(e) => commitUpdate({ pricesVisible: e.target.checked })}
                    />
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600 }}>
                    <span>Packages (2–3 options)</span>
                    <input
                      type="checkbox"
                      checked={Boolean(proposal.packagesEnabled)}
                      onChange={(e) => commitUpdate({ packagesEnabled: e.target.checked })}
                    />
                  </label>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#6B7280' }}>MILESTONES / LINE ITEMS</span>
                      <span style={{ fontSize: 12, fontWeight: 700 }}>${totalValue.toLocaleString()}</span>
                    </div>
                    {proposal.services.map((srv, idx) => (
                      <div key={srv.id} style={{ padding: 10, borderRadius: 9, border: '1px solid #ECECEF', display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <Input
                          value={srv.name}
                          onChange={(e) => {
                            const next = proposal.services.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item
                            );
                            commitUpdate({ services: next });
                          }}
                        />
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Input
                            type="number"
                            value={String(srv.price)}
                            onChange={(e) => {
                              const next = proposal.services.map((item, i) =>
                                i === idx ? { ...item, price: Number(e.target.value) || 0 } : item
                              );
                              commitUpdate({ services: next });
                            }}
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              commitUpdate({
                                services: proposal.services.filter((_, i) => i !== idx),
                              })
                            }
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          commitUpdate({
                            services: [
                              ...proposal.services,
                              { id: `ps_${Date.now()}`, name: 'New milestone', description: '', price: 2500 },
                            ],
                          })
                        }
                      >
                        Add milestone
                      </Button>
                      {itemLibrary[0] && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            commitUpdate({
                              services: [
                                ...proposal.services,
                                {
                                  id: `ps_${Date.now()}`,
                                  name: itemLibrary[0].name,
                                  description: itemLibrary[0].description,
                                  price: itemLibrary[0].rate,
                                },
                              ],
                            })
                          }
                        >
                          Add from library
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Scope */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#6B7280' }}>SCOPE INCLUDED</span>
                    {(proposal.scopeIncluded ?? []).map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 8px', backgroundColor: '#F9FAFB', borderRadius: 6 }}>
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() =>
                            commitUpdate({
                              scopeIncluded: (proposal.scopeIncluded ?? []).filter((_, idx) => idx !== i),
                            })
                          }
                          style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9CA3AF' }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <Input
                      value={newScopeInc}
                      onChange={(e) => setNewScopeInc(e.target.value)}
                      placeholder="+ Add included item"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newScopeInc.trim()) {
                          commitUpdate({
                            scopeIncluded: [...(proposal.scopeIncluded ?? []), newScopeInc.trim()],
                          });
                          setNewScopeInc('');
                        }
                      }}
                    />

                    <span style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', marginTop: 4 }}>NOT INCLUDED</span>
                    {(proposal.scopeNotIncluded ?? []).map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 8px', backgroundColor: '#F9FAFB', borderRadius: 6 }}>
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() =>
                            commitUpdate({
                              scopeNotIncluded: (proposal.scopeNotIncluded ?? []).filter((_, idx) => idx !== i),
                            })
                          }
                          style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9CA3AF' }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <Input
                      value={newScopeExc}
                      onChange={(e) => setNewScopeExc(e.target.value)}
                      placeholder="+ Add excluded item"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newScopeExc.trim()) {
                          commitUpdate({
                            scopeNotIncluded: [...(proposal.scopeNotIncluded ?? []), newScopeExc.trim()],
                          });
                          setNewScopeExc('');
                        }
                      }}
                    />
                  </div>

                  {/* Settings */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <Select
                      label="Currency"
                      value={proposal.currency}
                      options={[
                        { value: 'USD', label: '$ USD' },
                        { value: 'EUR', label: '€ EUR' },
                        { value: 'GBP', label: '£ GBP' },
                      ]}
                      onChange={(val) => commitUpdate({ currency: val })}
                    />
                    <Input
                      label="Tax rate (%)"
                      type="number"
                      value={String(proposal.taxRate ?? 0)}
                      onChange={(e) => commitUpdate({ taxRate: Number(e.target.value) || 0 })}
                    />
                  </div>
                </>
              )}

              {/* TAB 4: DETAILS */}
              {inspectorTab === 'Details' && (
                <>
                  <Input
                    label="Proposal title"
                    value={proposal.title}
                    onChange={(e) => commitUpdate({ title: e.target.value })}
                  />
                  <Input
                    label="Reference"
                    value={proposal.number}
                    onChange={(e) => commitUpdate({ number: e.target.value })}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <Input
                      label="Date created"
                      type="date"
                      value={proposal.createdAt ?? '2026-12-26'}
                      onChange={(e) => commitUpdate({ createdAt: e.target.value })}
                    />
                    <Input
                      label="Valid until"
                      type="date"
                      value={proposal.validUntil ?? '2027-01-25'}
                      onChange={(e) => commitUpdate({ validUntil: e.target.value })}
                    />
                  </div>
                  <Select
                    label="Client"
                    value={proposal.clientId}
                    options={clients.map((c) => ({ value: c.id, label: c.name }))}
                    onChange={(val) => commitUpdate({ clientId: val })}
                  />
                  <Input
                    label="Contact name"
                    value={proposal.contactName ?? client?.contactName ?? ''}
                    onChange={(e) => commitUpdate({ contactName: e.target.value })}
                  />
                  <Input
                    label="Contact email"
                    value={proposal.contactEmail ?? client?.contactEmail ?? ''}
                    onChange={(e) => commitUpdate({ contactEmail: e.target.value })}
                  />
                </>
              )}
            </div>
          )}
        </aside>
      </div>

      <ShareProposalModal
        proposal={shareOpen ? proposal : null}
        onClose={() => setShareOpen(false)}
        onOpenPreview={openClientPreview}
      />
    </div>
  );
};

const menuBtnStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: 7,
  border: 'none',
  background: 'transparent',
  textAlign: 'left',
  fontSize: 12.5,
  fontWeight: 500,
  color: '#111827',
  cursor: 'pointer',
};
