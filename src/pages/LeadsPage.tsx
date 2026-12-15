import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { IconButton } from '../components/ui/IconButton';
import { Table, type TableColumn } from '../components/ui/Table';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { Icon } from '../components/icons/Icon';
import { radius, shadow } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { Lead } from '../types/monodesk';

const COLUMN_COLORS = [
  { name: 'Indigo', hex: '#4361FF' },
  { name: 'Blue', hex: '#1C64F5' },
  { name: 'Amber', hex: '#FCA611' },
  { name: 'Violet', hex: '#8B2BB3' },
  { name: 'Green', hex: '#00DE48' },
  { name: 'Red', hex: '#FF4306' },
  { name: 'Teal', hex: '#0EA5A4' },
  { name: 'Pink', hex: '#FF3CFE' },
  { name: 'Orange', hex: '#F14E13' },
  { name: 'Slate', hex: '#737373' },
];

export const LeadsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isArchivedView = location.pathname.endsWith('/archived');

  const enabled = useAppStore((s) => s.features.leads);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const leads = useAppStore((s) => s.leads);
  const leadColumns = useAppStore((s) => s.leadColumns);
  const proposals = useAppStore((s) => s.proposals);
  const researchReports = useAppStore((s) => s.researchReports);

  const addLead = useAppStore((s) => s.addLead);
  const updateLead = useAppStore((s) => s.updateLead);
  const moveLeadStage = useAppStore((s) => s.moveLeadStage);
  const archiveLead = useAppStore((s) => s.archiveLead);
  const addLeadColumn = useAppStore((s) => s.addLeadColumn);
  const renameLeadColumn = useAppStore((s) => s.renameLeadColumn);
  const addResearchReport = useAppStore((s) => s.addResearchReport);
  const convertLead = useAppStore((s) => s.convertLeadToClientAndProject);
  const sendAgentPrompt = useAppStore((s) => s.sendAgentPrompt);
  const addToast = useAppStore((s) => s.addToast);

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [addedWithin, setAddedWithin] = useState<string>('all');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  // Add custom column modal
  const [customColOpen, setCustomColOpen] = useState(false);
  const [colName, setColName] = useState('');
  const [colColor, setColColor] = useState('#0EA5A4');
  const [colAfter, setColAfter] = useState('Contacted');

  // Inline column quick-add
  const [quickAddStage, setQuickAddStage] = useState<string | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState('');

  // Inline column title edit
  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [editingColTitle, setEditingColTitle] = useState('');

  // Drag & drop
  const [dragLeadId, setDragLeadId] = useState<string | null>(null);

  // Lead Detail Modal
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [filesOpen, setFilesOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(true);
  const [sizingOpen, setSizingOpen] = useState(false);
  const [coworkerInput, setCoworkerInput] = useState('');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Leads Pipeline"
        description="Track possible work from first contact until you win or lose it."
        onEnable={() => toggleFeature('leads')}
      />
    );
  }

  const activeLeads = useMemo(() => {
    return leads.filter((l) => {
      if (l.archived) return false;
      if (statusFilter && l.stage !== statusFilter) return false;
      if (addedWithin === '7d' && l.addedAt) {
        const diff = (Date.now() - new Date(l.addedAt).getTime()) / 86400000;
        if (diff > 7) return false;
      }
      return true;
    });
  }, [leads, statusFilter, addedWithin]);

  const archivedLeads = leads.filter((l) => l.archived);
  const selectedLead = selectedLeadId ? leads.find((l) => l.id === selectedLeadId) : undefined;

  // Archived Leads View (/leads/archived)
  if (isArchivedView) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ ...typography.h1, margin: 0 }}>Archived Leads</h1>
            <p style={{ ...typography.caption, margin: '4px 0 0' }}>
              Leads you&apos;ve archived from the pipeline
            </p>
          </div>
          <Button size="sm" onClick={() => navigate('/leads')}>
            View Active Leads
          </Button>
        </header>

        {archivedLeads.length === 0 ? (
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
            <h3 style={{ ...typography.h4, margin: '0 0 6px' }}>No archived leads</h3>
            <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 auto 20px', maxWidth: 420 }}>
              Archived leads will appear here. You can unarchive them at any time to put them back on the board.
            </p>
            <Button onClick={() => navigate('/leads')}>View Active Leads</Button>
          </Card>
        ) : (
          <Card padding={12}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {archivedLeads.map((lead) => (
                <div
                  key={lead.id}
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
                    <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{lead.name}</div>
                    <div style={{ ...typography.captionSmall }}>{lead.stage} · ${lead.value.toLocaleString()}</div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => archiveLead(lead.id, false)}>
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

  const listColumns: TableColumn<Lead>[] = [
    {
      key: 'name',
      header: 'Lead',
      flex: 3,
      minWidth: 180,
      sortable: true,
      sortValue: (l) => l.name,
      render: (l) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: 7,
              background: 'linear-gradient(135deg, #1C64F5 0%, #8B2BB3 100%)',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {l.name[0]?.toUpperCase() ?? 'L'}
          </span>
          <div>
            <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{l.name}</div>
            {l.company && <div style={{ ...typography.captionSmall }}>{l.company}</div>}
          </div>
        </div>
      ),
    },
    {
      key: 'stage',
      header: 'Status',
      flex: 1.5,
      minWidth: 120,
      sortable: true,
      sortValue: (l) => l.stage,
      render: (l) => (
        <Badge tone={l.stage === 'Won' ? 'green' : l.stage === 'Lost' ? 'red' : 'blue'}>
          {l.stage}
        </Badge>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      flex: 1.2,
      minWidth: 90,
      sortable: true,
      sortValue: (l) => l.source || '',
      render: (l) => <span style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>{l.source || '—'}</span>,
    },
    {
      key: 'updatedAt',
      header: 'Last change',
      flex: 2,
      minWidth: 150,
      sortable: true,
      sortValue: (l) => l.updatedAt,
      render: (l) => <span style={{ ...typography.captionSmall }}>{l.updatedAt}</span>,
    },
    {
      key: 'value',
      header: 'Value',
      flex: 1,
      minWidth: 90,
      align: 'right',
      sortable: true,
      sortValue: (l) => l.value,
      render: (l) => (
        <span style={{ ...typography.monoSmall }}>
          {l.value > 0 ? `$${l.value.toLocaleString()}` : '—'}
        </span>
      ),
    },
  ];

  const handleQuickAddSubmit = (stage: string) => {
    if (!quickAddTitle.trim()) return;
    addLead({
      name: quickAddTitle.trim(),
      company: '',
      email: '',
      value: 0,
      stage,
      source: '',
    });
    setQuickAddTitle('');
    setQuickAddStage(null);
  };

  const handleCreateNewFromList = () => {
    const created = addLead({
      name: 'Untitled lead',
      company: '',
      email: '',
      value: 0,
      stage: 'New',
      source: '',
    });
    setSelectedLeadId(created.id);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ ...typography.h1, margin: 0 }}>Leads</h1>
          <p style={{ ...typography.caption, margin: '4px 0 0' }}>
            Potential new projects, from first enquiry to won.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Board / List toggle */}
          <div
            style={{
              display: 'inline-flex',
              padding: 3,
              borderRadius: radius.xs,
              backgroundColor: 'var(--surface-white)',
              gap: 2,
            }}
          >
            <button
              type="button"
              aria-label="Board view"
              onClick={() => setViewMode('board')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 30,
                padding: '0 10px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: viewMode === 'board' ? 'var(--surface-tint)' : 'transparent',
                color: 'var(--type)',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Icon name="Kanban" size={14} />
              Board
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode('list')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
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
              <Icon name="ListChecks" size={14} />
              List
            </button>
          </div>

          {/* Filter leads popover */}
          <div style={{ position: 'relative' }}>
            <Button
              size="sm"
              variant={statusFilter || addedWithin !== 'all' ? 'primary' : 'secondary'}
              leadingIcon="Filter"
              onClick={() => setFilterOpen((o) => !o)}
            >
              Filter leads
            </Button>
            {filterOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 38,
                  right: 0,
                  zIndex: 60,
                  width: 260,
                  padding: 14,
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-white)',
                  boxShadow: shadow.elevated,
                  border: '1px solid var(--hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <Select
                  label="Filter by status"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: '', label: 'All statuses' },
                    ...leadColumns.map((c) => ({ value: c.title, label: c.title })),
                  ]}
                />
                <Select
                  label="Added within"
                  value={addedWithin}
                  onChange={setAddedWithin}
                  options={[
                    { value: 'all', label: 'All time' },
                    { value: '7d', label: 'Last 7 days' },
                    { value: '30d', label: 'Last 30 days' },
                    { value: 'month', label: 'This month' },
                  ]}
                />
                {(statusFilter || addedWithin !== 'all') && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setStatusFilter('');
                      setAddedWithin('all');
                    }}
                  >
                    Clear filters
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* More lead actions */}
          <div style={{ position: 'relative' }}>
            <IconButton
              icon="MoreHorizontal"
              label="More lead actions"
              onClick={() => setMoreMenuOpen((o) => !o)}
            />
            {moreMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 40,
                  right: 0,
                  zIndex: 60,
                  width: 200,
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
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setCustomColOpen(true);
                  }}
                  style={menuItemStyle}
                >
                  <Icon name="Plus" size={14} />
                  Add custom column
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    navigate('/leads/archived');
                  }}
                  style={menuItemStyle}
                >
                  <Icon name="Archive" size={14} />
                  Archived leads
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Board View */}
      {viewMode === 'board' ? (
        <div style={{ overflowX: 'auto', paddingBottom: 16 }}>
          <div style={{ display: 'flex', gap: 16, minWidth: leadColumns.length * 246 }}>
            {leadColumns.map((col) => {
              const colLeads = activeLeads.filter((l) => l.stage === col.title);
              const isEditing = editingColId === col.id;

              return (
                <div
                  key={col.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragLeadId) {
                      moveLeadStage(dragLeadId, col.title);
                      setDragLeadId(null);
                    }
                  }}
                  style={{
                    flex: 1,
                    minWidth: 230,
                    backgroundColor: 'var(--surface-subtle)',
                    borderRadius: radius.xl,
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {/* Column Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: radius.pill,
                          backgroundColor: col.color,
                          flexShrink: 0,
                        }}
                      />
                      {isEditing ? (
                        <input
                          autoFocus
                          value={editingColTitle}
                          placeholder="List title"
                          onChange={(e) => setEditingColTitle(e.target.value)}
                          onBlur={() => {
                            renameLeadColumn(col.id, editingColTitle);
                            setEditingColId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              renameLeadColumn(col.id, editingColTitle);
                              setEditingColId(null);
                            } else if (e.key === 'Escape') {
                              setEditingColId(null);
                            }
                          }}
                          style={{
                            width: 120,
                            border: '1px solid var(--blue-ribbon)',
                            borderRadius: 6,
                            padding: '2px 6px',
                            fontSize: 12,
                            fontWeight: 600,
                            backgroundColor: 'var(--surface-white)',
                            color: 'var(--type)',
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          disabled={col.fixed}
                          onClick={() => {
                            if (col.fixed) return;
                            setEditingColId(col.id);
                            setEditingColTitle(col.title);
                          }}
                          style={{
                            border: 'none',
                            background: 'none',
                            padding: 0,
                            ...typography.labelSmall,
                            color: 'var(--type)',
                            cursor: col.fixed ? 'default' : 'text',
                          }}
                        >
                          {col.title}
                        </button>
                      )}
                    </div>
                    <Badge tone="neutral">{colLeads.length}</Badge>
                  </div>

                  {/* Cards or Dashed Placeholder */}
                  {colLeads.length === 0 ? (
                    <div
                      style={{
                        height: 84,
                        borderRadius: radius.lg,
                        border: '1.5px dashed var(--hairline)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 12,
                        color: 'var(--type-40)',
                      }}
                    >
                      Drop lead here
                    </div>
                  ) : (
                    colLeads.map((lead) => (
                      <Card
                        key={lead.id}
                        padding={12}
                        cardRadius={radius.lg}
                        hoverable
                        draggable
                        onDragStart={() => setDragLeadId(lead.id)}
                        onClick={() => setSelectedLeadId(lead.id)}
                        style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 8,
                              background: 'linear-gradient(135deg, #1C64F5 0%, #8B2BB3 100%)',
                              color: '#FFFFFF',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 12,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {lead.name[0]?.toUpperCase() ?? 'L'}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ ...typography.bodyMedium, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {lead.name}
                            </div>
                            {lead.company && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4, ...typography.captionSmall }}>
                                <Icon name="User" size={11} color="var(--type-40)" />
                                {lead.company}
                              </div>
                            )}
                          </div>
                        </div>

                        {!lead.researchId && (
                          <Button
                            size="sm"
                            variant="secondary"
                            leadingIcon="BookOpen"
                            onClick={(e) => {
                              e.stopPropagation();
                              const rep = addResearchReport(lead.name, lead.website || `${lead.name.toLowerCase().replace(/\s+/g, '')}.com`);
                              updateLead(lead.id, { researchId: rep.id });
                            }}
                            style={{ height: 28, fontSize: 12 }}
                          >
                            Run research
                          </Button>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ ...typography.captionSmall }}>{lead.updatedAt}</span>
                          {lead.value > 0 && (
                            <span style={{ ...typography.monoXs, color: 'var(--blue-ribbon)' }}>
                              ${lead.value.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </Card>
                    ))
                  )}

                  {/* Add Lead -> opens full Lead modal */}
                  <Button
                    size="sm"
                    variant="ghost"
                    leadingIcon="Plus"
                    onClick={() => {
                      const created = addLead({
                        name: 'Untitled lead',
                        company: '',
                        email: '',
                        value: 0,
                        stage: col.title,
                        source: '',
                      });
                      setSelectedLeadId(created.id);
                    }}
                    style={{ justifyContent: 'flex-start', color: 'var(--type-60)' }}
                  >
                    Add lead
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* List View */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Card padding={12}>
            <Table
              data={activeLeads}
              columns={listColumns}
              keyExtractor={(l) => l.id}
              onRowClick={(l) => setSelectedLeadId(l.id)}
            />
          </Card>
          <div>
            <Button size="sm" variant="secondary" leadingIcon="Plus" onClick={handleCreateNewFromList}>
              New lead
            </Button>
          </div>
        </div>
      )}

      {/* Add Custom Column Modal */}
      <Modal
        open={customColOpen}
        onClose={() => setCustomColOpen(false)}
        title="Add custom column"
        maxWidth={440}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCustomColOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!colName.trim()}
              onClick={() => {
                addLeadColumn(colName, colColor, colAfter);
                setColName('');
                setCustomColOpen(false);
              }}
            >
              Add column
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Name"
            value={colName}
            maxLength={40}
            onChange={(e) => setColName(e.target.value)}
            placeholder="Discovery call"
          />
          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 8 }}>Colour</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {COLUMN_COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  aria-label={c.name}
                  onClick={() => setColColor(c.hex)}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: radius.pill,
                    backgroundColor: c.hex,
                    border: colColor === c.hex ? '2px solid var(--type)' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
          </div>
          <Select
            label="Place after"
            value={colAfter}
            onChange={setColAfter}
            options={leadColumns
              .filter((c) => !c.fixed)
              .map((c) => ({ value: c.title, label: c.title }))}
          />
        </div>
      </Modal>

      {/* Lead Detail Modal */}
      <Modal
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLeadId(null)}
        maxWidth={920}
      >
        {selectedLead && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Header with gradient circle avatar + editable title */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 999,
                    background: 'linear-gradient(135deg, #FF3CFE 0%, #1C64F5 100%)',
                    flexShrink: 0,
                  }}
                />
                <input
                  value={selectedLead.name}
                  onChange={(e) => updateLead(selectedLead.id, { name: e.target.value })}
                  placeholder="Company or lead name"
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    backgroundColor: 'transparent',
                    color: 'var(--type)',
                    ...typography.h3,
                  }}
                />
              </div>
              <IconButton icon="X" label="Close lead modal" onClick={() => setSelectedLeadId(null)} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 250px', gap: 22, alignItems: 'start' }}>
              {/* Left Pane */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  paddingRight: 20,
                  borderRight: '1px solid var(--hairline)',
                }}
              >
                {/* INITIAL ENQUIRY */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, fontWeight: 600, letterSpacing: '0.05em', color: 'var(--type-60)', marginBottom: 8 }}>
                    <Icon name="MessageSquare" size={13} color="var(--type-60)" />
                    <span>INITIAL ENQUIRY</span>
                  </div>
                  <div style={{ borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderBottom: '1px solid var(--hairline)', fontSize: 12, color: 'var(--type-60)' }}>
                      <strong style={{ fontFamily: 'serif' }}>B</strong>
                      <em style={{ fontFamily: 'serif' }}>I</em>
                      <span>🔗</span>
                      <span>•≡</span>
                      <span>1.≡</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>&lt;&gt;</span>
                      <span style={{ marginLeft: 6 }}>↶</span>
                      <span>↷</span>
                    </div>
                    <textarea
                      value={selectedLead.notes ?? ''}
                      onChange={(e) => updateLead(selectedLead.id, { notes: e.target.value })}
                      placeholder="Add notes..."
                      style={{
                        width: '100%',
                        minHeight: 84,
                        padding: 12,
                        border: 'none',
                        outline: 'none',
                        backgroundColor: 'transparent',
                        color: 'var(--type)',
                        fontSize: 13.5,
                        resize: 'vertical',
                      }}
                    />
                  </div>
                </div>

                {/* DETAILS Accordion */}
                <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: 10 }}>
                  <button
                    type="button"
                    onClick={() => setDetailsOpen((o) => !o)}
                    style={{ ...accordionBtnStyle, justifyContent: 'space-between', width: '100%' }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, letterSpacing: '0.05em', color: 'var(--type-60)' }}>
                      <Icon name="User" size={13} color="var(--type-60)" />
                      DETAILS
                    </span>
                    <Icon name={detailsOpen ? 'ChevronDown' : 'ChevronRight'} size={15} color="var(--type-60)" />
                  </button>
                  {detailsOpen && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
                      <Input
                        label="NAME"
                        value={selectedLead.company}
                        onChange={(e) => updateLead(selectedLead.id, { company: e.target.value })}
                        placeholder="Jo Bloggs"
                      />
                      <Input
                        label="ROLE"
                        value={selectedLead.role ?? ''}
                        onChange={(e) => updateLead(selectedLead.id, { role: e.target.value })}
                        placeholder="Marketing lead"
                      />
                      <Input
                        label="EMAIL"
                        value={selectedLead.email}
                        onChange={(e) => updateLead(selectedLead.id, { email: e.target.value })}
                        placeholder="jo@acme.com"
                      />
                      <Input
                        label="PHONE"
                        value={selectedLead.phone ?? ''}
                        onChange={(e) => updateLead(selectedLead.id, { phone: e.target.value })}
                        placeholder="+61 400 000 000"
                      />
                      <Input
                        label="WEBSITE"
                        value={selectedLead.website ?? ''}
                        onChange={(e) => updateLead(selectedLead.id, { website: e.target.value })}
                        placeholder="acme.com"
                        containerStyle={{ gridColumn: '1 / -1' }}
                      />
                    </div>
                  )}
                </div>

                {/* FILES Accordion */}
                <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: 10 }}>
                  <button
                    type="button"
                    onClick={() => setFilesOpen((o) => !o)}
                    style={{ ...accordionBtnStyle, justifyContent: 'space-between', width: '100%' }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, letterSpacing: '0.05em', color: 'var(--type-60)' }}>
                      <Icon name="FileText" size={13} color="var(--type-60)" />
                      FILES
                    </span>
                    <Icon name={filesOpen ? 'ChevronDown' : 'ChevronRight'} size={15} color="var(--type-60)" />
                  </button>
                  {filesOpen && (
                    <button
                      type="button"
                      onClick={() => addToast('File upload ready')}
                      style={{
                        marginTop: 10,
                        width: '100%',
                        height: 48,
                        borderRadius: radius.lg,
                        border: '1.5px dashed var(--gray6)',
                        backgroundColor: 'transparent',
                        color: 'var(--type-60)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Icon name="Upload" size={15} />
                      Upload files
                    </button>
                  )}
                </div>

                {/* ACTIVITY Accordion */}
                <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: 10 }}>
                  <button
                    type="button"
                    onClick={() => setActivityOpen((o) => !o)}
                    style={{ ...accordionBtnStyle, justifyContent: 'space-between', width: '100%' }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, letterSpacing: '0.05em', color: 'var(--type-60)' }}>
                      <Icon name="Clock" size={13} color="var(--type-60)" />
                      ACTIVITY
                    </span>
                    <Icon name={activityOpen ? 'ChevronDown' : 'ChevronRight'} size={15} color="var(--type-60)" />
                  </button>
                  {activityOpen && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                      {(selectedLead.activityLog ?? []).map((ev) => (
                        <div key={ev.id} style={{ ...typography.captionSmall }}>
                          {ev.text} · {ev.date}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Suggested next steps */}
                <div style={{ paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--type-60)' }}>Suggested next steps</div>
                  <button
                    type="button"
                    onClick={() => addToast(`Drafted check-in to ${selectedLead.name}`)}
                    style={suggestedStepBtnStyle}
                  >
                    Draft a short check-in to {selectedLead.name} about the proposal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sendAgentPrompt(`List questions ${selectedLead.name} might ask about the proposal`);
                      setSelectedLeadId(null);
                      navigate('/agent');
                    }}
                    style={suggestedStepBtnStyle}
                  >
                    List questions they might ask about the proposal
                  </button>
                </div>

                {/* Co-Worker Bar */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 8px 6px 12px',
                    borderRadius: radius.lg,
                    backgroundColor: 'var(--surface-tint)',
                  }}
                >
                  <Icon name="Bot" size={16} color="var(--type-60)" />
                  <input
                    value={coworkerInput}
                    onChange={(e) => setCoworkerInput(e.target.value)}
                    placeholder="Or chat with the Co-Worker about this lead"
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      backgroundColor: 'transparent',
                      color: 'var(--type)',
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Ask the Co-Worker"
                    onClick={() => {
                      sendAgentPrompt(
                        coworkerInput.trim() || `Summarize next steps for lead ${selectedLead.name}`
                      );
                      setCoworkerInput('');
                      setSelectedLeadId(null);
                      navigate('/agent');
                    }}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 999,
                      border: 'none',
                      backgroundColor: 'rgba(28, 100, 245, 0.22)',
                      color: 'var(--blue-ribbon)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    ↑
                  </button>
                </div>
              </div>

              {/* Right Pane (Metadata & Actions) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={rightLabelStyle}>STATUS</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {leadColumns.map((col) => {
                      const active = selectedLead.stage === col.title;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => moveLeadStage(selectedLead.id, col.title)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '6px 10px',
                            borderRadius: radius.xs,
                            border: 'none',
                            backgroundColor: active ? `${col.color}1F` : 'transparent',
                            color: active ? col.color : 'var(--type)',
                            fontSize: 12.5,
                            fontWeight: active ? 600 : 500,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: col.color }} />
                            {col.title}
                          </span>
                          {active && <span style={{ fontSize: 11, opacity: 0.8 }}>just now</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Input
                  label="ESTIMATED VALUE"
                  type="number"
                  value={selectedLead.value || ''}
                  onChange={(e) => updateLead(selectedLead.id, { value: Number(e.target.value) || 0 })}
                  placeholder="Not set"
                />
                <Input
                  label="SOURCE"
                  value={selectedLead.source}
                  onChange={(e) => updateLead(selectedLead.id, { source: e.target.value })}
                  placeholder="Not set"
                />

                {/* Sizing */}
                <div>
                  <div style={rightLabelStyle}>SIZING</div>
                  <button
                    type="button"
                    onClick={() => setSizingOpen((o) => !o)}
                    style={rightSelectBtnStyle}
                  >
                    <span>
                      {selectedLead.sizing
                        ? `${selectedLead.sizing.hours}h · ${selectedLead.sizing.days}d · ${selectedLead.sizing.months}m`
                        : 'Not set'}
                    </span>
                    <Icon name="Plus" size={14} />
                  </button>
                  {sizingOpen && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 8 }}>
                      {(['hours', 'days', 'months'] as const).map((unit) => (
                        <Input
                          key={unit}
                          label={unit}
                          type="number"
                          min={0}
                          value={selectedLead.sizing?.[unit] ?? 0}
                          onChange={(e) =>
                            updateLead(selectedLead.id, {
                              sizing: {
                                hours: selectedLead.sizing?.hours ?? 0,
                                days: selectedLead.sizing?.days ?? 0,
                                months: selectedLead.sizing?.months ?? 0,
                                [unit]: Number(e.target.value) || 0,
                              },
                            })
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div style={rightLabelStyle}>PROPOSAL</div>
                  <Select
                    value={selectedLead.proposalId ?? ''}
                    onChange={(v) => updateLead(selectedLead.id, { proposalId: v || undefined })}
                    options={[
                      { value: '', label: 'Not set' },
                      ...proposals.map((p) => ({ value: p.id, label: `${p.title} (${p.status})` })),
                    ]}
                  />
                </div>

                <div>
                  <div style={rightLabelStyle}>RESEARCH</div>
                  <Select
                    value={selectedLead.researchId ?? ''}
                    onChange={(v) => updateLead(selectedLead.id, { researchId: v || undefined })}
                    options={[
                      { value: '', label: 'Not set' },
                      ...researchReports.map((r) => ({ value: r.id, label: r.businessName })),
                    ]}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4 }}>
                  <div style={rightLabelStyle}>ACTIONS</div>
                  <button type="button" style={actionRowBtnStyle} onClick={() => moveLeadStage(selectedLead.id, 'Won')}>
                    <Icon name="CheckCircle2" size={14} />
                    Mark as won
                  </button>
                  <button type="button" style={actionRowBtnStyle} onClick={() => moveLeadStage(selectedLead.id, 'Lost')}>
                    <Icon name="X" size={14} />
                    Mark as lost
                  </button>
                  <button type="button" style={actionRowBtnStyle} onClick={() => { setSelectedLeadId(null); navigate('/proposals'); }}>
                    <Icon name="FileSignature" size={14} />
                    Create proposal
                  </button>
                  <button
                    type="button"
                    style={actionRowBtnStyle}
                    onClick={() => {
                      const rep = addResearchReport(selectedLead.name, selectedLead.website || 'example.com');
                      updateLead(selectedLead.id, { researchId: rep.id });
                    }}
                  >
                    <Icon name="BookOpen" size={14} />
                    Run research
                  </button>
                  <button type="button" style={actionRowBtnStyle} onClick={() => { setSelectedLeadId(null); navigate('/planner'); }}>
                    <Icon name="Calendar" size={14} />
                    Add to planner
                  </button>
                  <button
                    type="button"
                    style={{
                      ...actionRowBtnStyle,
                      backgroundColor: 'transparent',
                      border: '1px solid var(--brand-orange)',
                      color: 'var(--brand-orange)',
                    }}
                    onClick={() => {
                      archiveLead(selectedLead.id, true);
                      setSelectedLeadId(null);
                    }}
                  >
                    <Icon name="Archive" size={14} color="var(--brand-orange)" />
                    Archive
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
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

const accordionBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  border: 'none',
  background: 'none',
  padding: 0,
  color: 'var(--type)',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
};

const suggestedStepBtnStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 10,
  border: 'none',
  backgroundColor: 'var(--surface-tint)',
  color: 'var(--type)',
  fontSize: 12.5,
  fontWeight: 600,
  textAlign: 'left',
  cursor: 'pointer',
};

const rightLabelStyle: React.CSSProperties = {
  fontSize: 10.5,
  fontWeight: 600,
  letterSpacing: '0.05em',
  color: 'var(--type-60)',
  marginBottom: 6,
};

const rightSelectBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 36,
  padding: '0 12px',
  borderRadius: 8,
  border: 'none',
  backgroundColor: 'var(--surface-tint)',
  color: 'var(--type)',
  fontSize: 13,
  fontWeight: 500,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
};

const actionRowBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 34,
  padding: '0 12px',
  borderRadius: 8,
  border: 'none',
  backgroundColor: 'var(--surface-tint)',
  color: 'var(--type)',
  fontSize: 12.5,
  fontWeight: 600,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  cursor: 'pointer',
  textAlign: 'left',
};
