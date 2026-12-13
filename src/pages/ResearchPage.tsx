import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { IconButton } from '../components/ui/IconButton';
import { Table, type TableColumn } from '../components/ui/Table';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { Icon } from '../components/icons/Icon';
import { radius, shadow } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { ResearchReport, ResearchStatus } from '../types/monodesk';

const STATUS_OPTIONS: { status: ResearchStatus; tone: 'purple' | 'blue' | 'orange' | 'red' | 'neutral' }[] = [
  { status: 'Finding links', tone: 'purple' },
  { status: 'Confirm links', tone: 'orange' },
  { status: 'Researching', tone: 'blue' },
  { status: 'Ready', tone: 'blue' },
  { status: 'Needs attention', tone: 'red' },
];

export const ResearchPage: React.FC = () => {
  const { id: reportId } = useParams<{ id?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const isArchivedView = location.pathname.endsWith('/archived');

  const enabled = useAppStore((s) => s.features.research);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const reports = useAppStore((s) => s.researchReports);
  const addReport = useAppStore((s) => s.addResearchReport);
  const updateReport = useAppStore((s) => s.updateResearchReport);
  const archiveReport = useAppStore((s) => s.archiveResearchReport);
  const addLead = useAppStore((s) => s.addLead);
  const addClient = useAppStore((s) => s.addClient);
  const sendAgentPrompt = useAppStore((s) => s.sendAgentPrompt);
  const addToast = useAppStore((s) => s.addToast);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'az' | 'za'>('recent');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  // New Research Modal
  const [newOpen, setNewOpen] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [linkInput, setLinkInput] = useState('');
  const [links, setLinks] = useState<string[]>([]);
  const [focus, setFocus] = useState('');

  // Report Detail state
  const [inlineEdit, setInlineEdit] = useState(false);
  const [detailMoreOpen, setDetailMoreOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [cardMenuId, setCardMenuId] = useState<string | null>(null);

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Client Researcher"
        description="Research reports on a client or lead, written for you in the background."
        onEnable={() => toggleFeature('research')}
      />
    );
  }

  const activeReports = useMemo(() => {
    const base = reports.filter((r) => {
      if (r.archived) return false;
      if (statusFilter && (r.status ?? 'Ready') !== statusFilter) return false;
      return true;
    });
    if (sortBy === 'az') return [...base].sort((a, b) => a.businessName.localeCompare(b.businessName));
    if (sortBy === 'za') return [...base].sort((a, b) => b.businessName.localeCompare(a.businessName));
    return base;
  }, [reports, statusFilter, sortBy]);

  const archivedReports = reports.filter((r) => r.archived);
  const selectedReport = reportId ? reports.find((r) => r.id === reportId) : undefined;

  const handleAddLink = () => {
    if (!linkInput.trim()) return;
    setLinks((prev) => [...prev, linkInput.trim()]);
    setLinkInput('');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const allLinks = linkInput.trim() ? [...links, linkInput.trim()] : links;
    if (!businessName.trim() || allLinks.length === 0) return;
    const created = addReport(businessName.trim(), allLinks[0], allLinks, focus.trim() || undefined);
    setBusinessName('');
    setLinkInput('');
    setLinks([]);
    setFocus('');
    setNewOpen(false);
    navigate(`/research/${created.id}`);
  };

  // Archived View (/research/archived)
  if (isArchivedView) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <IconButton icon="ArrowLeft" label="Back to Research" onClick={() => navigate('/research')} />
            <h1 style={{ ...typography.h1, margin: 0 }}>Archived research</h1>
          </div>
          <Button size="sm" onClick={() => navigate('/research')}>
            View Active Research
          </Button>
        </header>

        {archivedReports.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: '64px 24px' }}>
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
              <Icon name="Archive" size={22} />
            </div>
            <h3 style={{ ...typography.h4, margin: '0 0 6px' }}>No archived research</h3>
            <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 auto 20px', maxWidth: 420 }}>
              Archived research shows up here. Unarchive a report at any time to put it back in the list.
            </p>
            <Button onClick={() => navigate('/research')}>View Active Research</Button>
          </Card>
        ) : (
          <Card padding={12}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {archivedReports.map((rep) => (
                <div
                  key={rep.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: radius.lg,
                    backgroundColor: 'var(--surface-tint)',
                  }}
                >
                  <div>
                    <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{rep.businessName}</div>
                    <div style={{ ...typography.captionSmall }}>{rep.url} · {rep.createdAt}</div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => archiveReport(rep.id, false)}>
                    Unarchive
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  // Report Detail View (/research/:id)
  if (selectedReport) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 96, maxWidth: 920, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <Button variant="ghost" size="sm" leadingIcon="ArrowLeft" onClick={() => navigate('/research')}>
            Research
          </Button>
          <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
            Generated {selectedReport.createdAt}
          </span>
        </div>

        {/* Title & Executive Summary */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: 'var(--blue-ribbon)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              {selectedReport.businessName[0]?.toUpperCase() ?? 'R'}
            </span>
            <div style={{ flex: 1 }}>
              <input
                value={selectedReport.businessName}
                onChange={(e) => updateReport(selectedReport.id, { businessName: e.target.value })}
                aria-label="Rename research"
                style={{
                  border: 'none',
                  outline: 'none',
                  backgroundColor: 'transparent',
                  color: 'var(--type)',
                  width: '100%',
                  ...typography.h2,
                }}
              />
              <div style={{ ...typography.caption, color: 'var(--blue-ribbon)' }}>{selectedReport.url}</div>
            </div>
            <Badge tone="blue">{selectedReport.status ?? 'Ready'}</Badge>
          </div>
          {inlineEdit ? (
            <Textarea
              label="Executive summary"
              value={selectedReport.brandSummary}
              onChange={(e) => updateReport(selectedReport.id, { brandSummary: e.target.value })}
            />
          ) : (
            <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: 0 }}>
              {selectedReport.brandSummary}
            </p>
          )}
        </Card>

        {/* 1. Snapshot */}
        <Card>
          <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>1. Snapshot</h2>
          <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 0 14px' }}>
            {selectedReport.marketSummary}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            {(selectedReport.kpis ?? [{ label: 'Status', value: 'Ready' }]).map((kpi) => (
              <div key={kpi.label} style={{ padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                <div style={{ ...typography.captionSmall }}>{kpi.label}</div>
                <div style={{ ...typography.h4, marginTop: 4 }}>{kpi.value}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* 2. What they offer */}
        <Card>
          <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>2. What they offer</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            {(selectedReport.offerings ?? []).map((off) => (
              <div key={off.name} style={{ padding: 14, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{off.name}</span>
                  <span style={{ ...typography.monoSmall, color: 'var(--blue-ribbon)' }}>{off.price}</span>
                </div>
                <div style={{ ...typography.captionSmall }}>Ideal for: {off.idealFor}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* 3. Who it's for */}
        <Card>
          <h2 style={{ ...typography.h3, margin: '0 0 10px' }}>3. Who it&apos;s for</h2>
          <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: 0 }}>
            Primary audience: Design-conscious DTC buyers and boutique retail partners seeking clear positioning and reliable fulfillment.
          </p>
        </Card>

        {/* 4. Brand & visual identity */}
        <Card>
          <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>4. Brand &amp; visual identity</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {(selectedReport.palette ?? []).map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(swatch.hex);
                  addToast(`Copied ${swatch.hex} (${swatch.name})`, 'success');
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: radius.lg,
                  border: '1px solid var(--hairline)',
                  backgroundColor: 'var(--surface-tint)',
                  color: 'var(--type)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: swatch.hex }} />
                <span>Copy {swatch.hex} · {swatch.name}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* 5. Market position & competitors */}
        <Card>
          <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>5. Market position &amp; competitors</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {selectedReport.competitors.map((comp) => (
              <Badge key={comp} tone="neutral">{comp}</Badge>
            ))}
          </div>
        </Card>

        {/* 6. Signals & opportunities (SWOT) */}
        {selectedReport.swot && (
          <Card>
            <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>6. Signals &amp; opportunities</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {(
                [
                  ['Strengths', selectedReport.swot.strengths],
                  ['Weaknesses', selectedReport.swot.weaknesses],
                  ['Opportunities', selectedReport.swot.opportunities],
                  ['Threats', selectedReport.swot.threats],
                ] as const
              ).map(([title, list]) => (
                <div key={title} style={{ padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                  <div style={{ ...typography.labelSmall, marginBottom: 6 }}>{title}</div>
                  <ul style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {list.map((item) => (
                      <li key={item} style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* 7. Sources */}
        <Card>
          <h2 style={{ ...typography.h3, margin: '0 0 10px' }}>7. Sources</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {(selectedReport.sources ?? [selectedReport.url]).map((src, idx) => (
              <span key={src} style={{ ...typography.monoXs, color: 'var(--blue-ribbon)' }}>
                [{idx + 1}] {src}
              </span>
            ))}
          </div>
        </Card>

        {/* Floating Bottom Toolbar */}
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 70,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: 8,
            borderRadius: radius.pill,
            backgroundColor: 'var(--surface-white)',
            boxShadow: shadow.modal,
            border: '1px solid var(--hairline)',
          }}
        >
          <Button size="sm" leadingIcon="Bot" onClick={() => setAiDrawerOpen(true)}>
            Edit with AI
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setInlineEdit((v) => !v)}>
            {inlineEdit ? 'Done editing' : 'Edit inline'}
          </Button>
          <Button size="sm" variant="secondary" leadingIcon="Download" onClick={() => window.print()}>
            Export
          </Button>
          <div style={{ position: 'relative' }}>
            <Button size="sm" variant="secondary" leadingIcon="MoreHorizontal" onClick={() => setDetailMoreOpen((o) => !o)}>
              More
            </Button>
            {detailMoreOpen && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 42,
                  right: 0,
                  width: 240,
                  padding: 8,
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-white)',
                  boxShadow: shadow.elevated,
                  border: '1px solid var(--hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <div style={{ padding: '4px 10px', fontSize: 11, fontWeight: 600, color: 'var(--type-40)' }}>
                  More next steps
                </div>
                <button
                  type="button"
                  style={menuItemStyle}
                  onClick={() => {
                    setDetailMoreOpen(false);
                    navigate('/meetings');
                  }}
                >
                  Set up a meeting with this business
                </button>
                <button
                  type="button"
                  style={menuItemStyle}
                  onClick={() => {
                    addLead({
                      name: selectedReport.businessName,
                      company: selectedReport.businessName,
                      email: `hello@${selectedReport.url}`,
                      website: selectedReport.url,
                      value: 10000,
                      stage: 'New',
                      source: 'Research',
                      researchId: selectedReport.id,
                    });
                    setDetailMoreOpen(false);
                    navigate('/leads');
                  }}
                >
                  Create lead from this research
                </button>
                <button
                  type="button"
                  style={menuItemStyle}
                  onClick={() => {
                    addClient({
                      name: selectedReport.businessName,
                      website: selectedReport.url,
                      industry: 'Creative',
                      contactName: 'Primary Contact',
                      contactEmail: `hello@${selectedReport.url}`,
                      avatarColor: '#1C64F5',
                      preferences: selectedReport.brandSummary,
                    });
                    setDetailMoreOpen(false);
                    navigate('/clients');
                  }}
                >
                  Create a client from this research
                </button>
                <button
                  type="button"
                  style={menuItemStyle}
                  onClick={() => {
                    setDetailMoreOpen(false);
                    addToast(`Re-running research for ${selectedReport.businessName}`, 'success');
                  }}
                >
                  Re-run research
                </button>
                <button
                  type="button"
                  style={{ ...menuItemStyle, color: 'var(--red)' }}
                  onClick={() => {
                    archiveReport(selectedReport.id, true);
                    setDetailMoreOpen(false);
                    navigate('/research');
                  }}
                >
                  Archive this research
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Co-worker Follow-up Modal */}
        <Modal
          open={aiDrawerOpen}
          onClose={() => setAiDrawerOpen(false)}
          title={`Co-worker · ${selectedReport.businessName}`}
          subtitle="I have this report open. Ask me about what is in it."
          maxWidth={500}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Badge tone="lime">Research: {selectedReport.businessName}</Badge>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                'Summarise this report in three lines',
                'What should I ask in the first meeting?',
              ].map((prompt) => (
                <Button
                  key={prompt}
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    sendAgentPrompt(`${prompt} (${selectedReport.businessName})`);
                    setAiDrawerOpen(false);
                    navigate('/agent');
                  }}
                  style={{ justifyContent: 'flex-start' }}
                >
                  {prompt}
                </Button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Message..."
              />
              <Button
                onClick={() => {
                  if (!aiInput.trim()) return;
                  sendAgentPrompt(`${aiInput.trim()} (${selectedReport.businessName})`);
                  setAiInput('');
                  setAiDrawerOpen(false);
                  navigate('/agent');
                }}
              >
                Send
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  const listColumns: TableColumn<ResearchReport>[] = [
    {
      key: 'businessName',
      header: 'Client',
      flex: 2.5,
      minWidth: 160,
      sortable: true,
      sortValue: (r) => r.businessName,
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: 7,
              backgroundColor: 'var(--blue-ribbon)',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            {r.businessName[0]?.toUpperCase() ?? 'R'}
          </span>
          <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{r.businessName}</span>
        </div>
      ),
    },
    {
      key: 'url',
      header: 'Website',
      flex: 2,
      minWidth: 130,
      sortable: true,
      sortValue: (r) => r.url,
      render: (r) => <span style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>{r.url}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      flex: 1.2,
      minWidth: 100,
      sortable: true,
      sortValue: (r) => r.status ?? 'Ready',
      render: (r) => <Badge tone="blue">{r.status ?? 'Ready'}</Badge>,
    },
    {
      key: 'usedInMeetings',
      header: 'Used in meetings',
      flex: 1.5,
      minWidth: 120,
      render: (r) => <span style={{ ...typography.captionSmall }}>{r.usedInMeetings ?? 'Not used yet'}</span>,
    },
    {
      key: 'createdAt',
      header: 'Created',
      flex: 1,
      minWidth: 100,
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{r.createdAt}</span>,
    },
  ];

  // Research List Page (/research)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ ...typography.h1, margin: 0 }}>Research</h1>
          <p style={{ ...typography.caption, margin: '4px 0 0' }}>
            Research a potential client, an existing client or a client&apos;s competitor.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Grid / List toggle */}
          <div style={{ display: 'inline-flex', padding: 3, borderRadius: radius.xs, backgroundColor: 'var(--surface-white)', gap: 2 }}>
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode('grid')}
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: viewMode === 'grid' ? 'var(--surface-tint)' : 'transparent',
                color: 'var(--type)',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Grid
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode('list')}
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: viewMode === 'list' ? 'var(--surface-tint)' : 'transparent',
                color: 'var(--type)',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              List
            </button>
          </div>

          {/* Filter by status */}
          <div style={{ position: 'relative' }}>
            <Button
              size="sm"
              variant={statusFilter ? 'primary' : 'secondary'}
              leadingIcon="Filter"
              onClick={() => setFilterOpen((o) => !o)}
            >
              Filter by status{statusFilter ? ' (1)' : ''}
            </Button>
            {filterOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 38,
                  right: 0,
                  zIndex: 60,
                  width: 210,
                  padding: 6,
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-white)',
                  boxShadow: shadow.elevated,
                  border: '1px solid var(--hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.status}
                    type="button"
                    onClick={() => {
                      setStatusFilter(opt.status);
                      setFilterOpen(false);
                    }}
                    style={menuItemStyle}
                  >
                    <Badge dot tone={opt.tone}>{opt.status}</Badge>
                  </button>
                ))}
                {statusFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('');
                      setFilterOpen(false);
                    }}
                    style={{ ...menuItemStyle, color: 'var(--blue-ribbon)' }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sort and more */}
          <div style={{ position: 'relative' }}>
            <IconButton
              icon="MoreHorizontal"
              label="Sort and more"
              onClick={() => setMoreMenuOpen((o) => !o)}
            />
            {moreMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 40,
                  right: 0,
                  zIndex: 60,
                  width: 190,
                  padding: 6,
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-white)',
                  boxShadow: shadow.elevated,
                  border: '1px solid var(--hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <div style={{ padding: '4px 10px', fontSize: 11, fontWeight: 600, color: 'var(--type-40)' }}>
                  Sort by
                </div>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('az'); setMoreMenuOpen(false); }}>
                  Sort A → Z
                </button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('za'); setMoreMenuOpen(false); }}>
                  Sort Z → A
                </button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('recent'); setMoreMenuOpen(false); }}>
                  Recently Created
                </button>
                <button type="button" style={menuItemStyle} onClick={() => { setMoreMenuOpen(false); navigate('/research/archived'); }}>
                  View Archived
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Filtered Empty State */}
      {activeReports.length === 0 && statusFilter ? (
        <Card style={{ textAlign: 'center', padding: '56px 24px' }}>
          <h3 style={{ ...typography.h4, margin: '0 0 8px' }}>No results found</h3>
          <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '0 0 16px' }}>
            No research reports match status &ldquo;{statusFilter}&rdquo;.
          </p>
          <Button size="sm" onClick={() => setStatusFilter('')}>
            View all
          </Button>
        </Card>
      ) : viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {/* New research card */}
          <Card
            hoverable
            onClick={() => setNewOpen(true)}
            style={{
              cursor: 'pointer',
              border: '1.5px dashed var(--gray6)',
              backgroundColor: 'var(--surface-subtle)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 8,
              minHeight: 168,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="Plus" size={18} color="var(--blue-ribbon)" />
              <span style={{ ...typography.h4 }}>New research</span>
            </div>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
              Add a business name and a few links. We do the digging.
            </p>
          </Card>

          {activeReports.map((rep) => (
            <Card
              key={rep.id}
              hoverable
              onClick={() => navigate(`/research/${rep.id}`)}
              style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14, minHeight: 168, position: 'relative' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Badge tone="blue">{rep.status ?? 'Ready'}</Badge>
                <div style={{ position: 'relative' }}>
                  <IconButton
                    icon="MoreHorizontal"
                    label="Report options"
                    size={28}
                    iconSize={15}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardMenuId(cardMenuId === rep.id ? null : rep.id);
                    }}
                  />
                  {cardMenuId === rep.id && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'absolute',
                        top: 32,
                        right: 0,
                        zIndex: 50,
                        width: 140,
                        padding: 6,
                        borderRadius: radius.lg,
                        backgroundColor: 'var(--surface-white)',
                        boxShadow: shadow.elevated,
                        border: '1px solid var(--hairline)',
                      }}
                    >
                      <button
                        type="button"
                        style={menuItemStyle}
                        onClick={() => {
                          const next = window.prompt('Rename research:', rep.businessName);
                          if (next) updateReport(rep.id, { businessName: next });
                          setCardMenuId(null);
                        }}
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        style={{ ...menuItemStyle, color: 'var(--red)' }}
                        onClick={() => {
                          archiveReport(rep.id, true);
                          setCardMenuId(null);
                        }}
                      >
                        Archive
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 9,
                    backgroundColor: 'var(--blue-ribbon)',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {rep.businessName[0]?.toUpperCase() ?? 'R'}
                </span>
                <div>
                  <div style={{ ...typography.h4 }}>{rep.businessName}</div>
                  <div style={{ ...typography.captionSmall }}>{rep.url}</div>
                </div>
              </div>

              <div style={{ ...typography.monoXs, color: 'var(--type-40)' }}>{rep.createdAt}</div>
            </Card>
          ))}
        </div>
      ) : (
        /* List View */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Button size="sm" leadingIcon="Plus" onClick={() => setNewOpen(true)}>
              New research
            </Button>
          </div>
          <Card padding={12}>
            <Table
              data={activeReports}
              columns={listColumns}
              keyExtractor={(r) => r.id}
              onRowClick={(r) => navigate(`/research/${r.id}`)}
            />
          </Card>
        </div>
      )}

      {/* New Research Modal */}
      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="New research"
        subtitle="Name the business and share a few links. We find the rest and run the research in the background. A lead, an existing client or a client's competitor."
        maxWidth={540}
      >
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Business name*"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="New client name"
            required
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ ...typography.labelSmall }}>Business links*</div>
            <div style={{ ...typography.captionSmall }}>
              Their website, socials, LinkedIn, recent press - anywhere we can start digging.
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Input
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                placeholder="acmebakery.com"
              />
              <Button type="button" variant="secondary" onClick={handleAddLink}>
                Add
              </Button>
            </div>
            {links.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {links.map((lk, idx) => (
                  <Badge key={idx} tone="neutral">
                    {lk}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <Textarea
            label="Research focus (optional)"
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            placeholder="For example: their new market, their positioning, or what is holding growth back"
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              disabled={!businessName.trim() || (links.length === 0 && !linkInput.trim())}
            >
              Continue
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

const menuItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  width: '100%',
  padding: '8px 10px',
  border: 'none',
  borderRadius: 8,
  backgroundColor: 'transparent',
  color: 'var(--type)',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  textAlign: 'left',
};
