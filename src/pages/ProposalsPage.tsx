import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { NewProposalModal, type ProposalStartSelection } from '../components/proposal/NewProposalModal';
import { ShareProposalModal } from '../components/proposal/ShareProposalModal';
import { Icon } from '../components/icons/Icon';
import { radius, shadow } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { Proposal, ProposalStatus } from '../types/monodesk';

function formatShortDate(raw?: string): string {
  if (!raw) return '26 Dec 2026';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const ProposalsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isArchivedView = location.pathname.endsWith('/archived');

  const enabled = useAppStore((s) => s.features.proposals);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const proposals = useAppStore((s) => s.proposals);
  const clients = useAppStore((s) => s.clients);
  const addProposal = useAppStore((s) => s.addProposal);
  const updateProposal = useAppStore((s) => s.updateProposal);
  const updateProposalStatus = useAppStore((s) => s.updateProposalStatus);
  const duplicateProposal = useAppStore((s) => s.duplicateProposal);
  const archiveProposal = useAppStore((s) => s.archiveProposal);
  const convertProposalToProject = useAppStore((s) => s.convertProposalToProject);
  const saveProposalAsTemplate = useAppStore((s) => s.saveProposalAsTemplate);
  const addInvoice = useAppStore((s) => s.addInvoice);
  const addToast = useAppStore((s) => s.addToast);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | ProposalStatus>('All');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'custom' | 'az' | 'za' | 'recent'>('custom');

  const [pickerOpen, setPickerOpen] = useState(false);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const [shareTarget, setShareTarget] = useState<Proposal | null>(null);
  const [renameTarget, setRenameTarget] = useState<Proposal | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const visible = useMemo(() => {
    const filtered = proposals.filter((p) => {
      if (isArchivedView ? !p.archived : p.archived) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      return true;
    });
    if (sortBy === 'az') return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'za') return [...filtered].sort((a, b) => b.title.localeCompare(a.title));
    if (sortBy === 'recent') {
      return [...filtered].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    }
    return filtered;
  }, [proposals, isArchivedView, statusFilter, sortBy]);

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Proposals"
        description="Send branded proposals, track client opens, capture e-signatures, and spin up projects automatically."
        onEnable={() => toggleFeature('proposals')}
      />
    );
  }

  const openClientPreview = (prop: Proposal) => {
    const client = clients.find((c) => c.id === prop.clientId);
    const slug = (client?.name || prop.title || 'proposal')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    navigate(`/p/${slug}/${prop.shareToken || prop.id}/proposal`);
  };

  const handlePickerSelect = (sel: ProposalStartSelection) => {
    setPickerOpen(false);
    const clientId = sel.clientId ?? clients[0]?.id ?? 'c1';
    const refNumber =
      sel.reference?.trim() ||
      `P-2026-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const created = addProposal({
      clientId,
      title:
        sel.title?.trim() ||
        (sel.mode === 'pdf'
          ? sel.sourceName?.replace(/\.pdf$/i, '') || 'PDF Proposal'
          : sel.mode === 'figma'
            ? 'Figma Design Proposal'
            : sel.mode === 'template' && sel.template
              ? sel.template.title
              : sel.startBlank
                ? 'Untitled proposal'
                : 'Website Redesign & Brand System'),
      number: refNumber,
      status: 'Pending',
      currency: 'USD',
      positioning:
        sel.briefNotes?.trim() ||
        sel.template?.positioning ||
        'Tailored creative direction, design system, and full web implementation.',
      services:
        sel.template?.services ??
        (sel.startBlank
          ? [{ id: `ps_${Date.now()}`, name: 'Design & Strategy Package', description: 'Add scope details', price: 0 }]
          : [
              { id: `ps_${Date.now()}_1`, name: 'Discovery & Brand Direction', description: 'Audit, positioning & visual moodboards', price: 6500 },
              { id: `ps_${Date.now()}_2`, name: 'Website Design & Build', description: 'Responsive layouts, CMS & launch QA', price: 15500 },
            ]),
      terms:
        sel.template?.terms ??
        '50% deposit upon signature, 50% on delivery. Net 14.',
      look: sel.look ?? sel.template?.look ?? 'Default',
      sourceType: sel.mode === 'template' ? 'look' : sel.mode,
      sourceUrl: sel.sourceUrl ?? sel.sourceName,
      contactName: sel.contactName,
      contactEmail: sel.contactEmail,
      validUntil: sel.validUntil,
      briefNotes: sel.briefNotes,
    });

    navigate(`/proposals/${created.id}`);
  };

  const statusTone = (status: ProposalStatus) => {
    if (status === 'Accepted' || status === 'Signed') return 'green';
    if (status === 'Sent' || status === 'Opened') return 'blue';
    if (status === 'Declined') return 'red';
    return 'neutral';
  };

  const renderActionsMenu = (prop: Proposal) => (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        right: 10,
        bottom: 38,
        zIndex: 40,
        minWidth: 196,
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
      <button type="button" style={menuBtnStyle} onClick={() => navigate(`/proposals/${prop.id}`)}>
        Edit Proposal
      </button>
      <button type="button" style={menuBtnStyle} onClick={() => openClientPreview(prop)}>
        Client Preview
      </button>
      <button
        type="button"
        style={menuBtnStyle}
        onClick={() => {
          setActionMenuId(null);
          setShareTarget(prop);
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
            updateProposalStatus(prop.id, st);
            setActionMenuId(null);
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
          const proj = convertProposalToProject(prop.id);
          setActionMenuId(null);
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
            clientId: prop.clientId,
            title: prop.title,
            number: `INV-2026-${Math.floor(100 + Math.random() * 899)}`,
            templateId: 1,
            status: 'Draft',
            currency: prop.currency,
            taxRate: prop.taxRate ?? 0,
            items: prop.services.map((s) => ({
              id: `ii_${s.id}`,
              description: s.name,
              details: s.description,
              qty: 1,
              rate: s.price,
            })),
            paymentMethod: 'Bank Transfer',
            dueDate: prop.validUntil ?? '2027-01-25',
            recurring: false,
          });
          setActionMenuId(null);
          navigate(`/invoices/${inv.id}`);
        }}
      >
        Create Invoice
      </button>
      <button
        type="button"
        style={menuBtnStyle}
        onClick={() => {
          addToast('Synced with Accounting Integration', 'neutral');
          setActionMenuId(null);
        }}
      >
        Accounting Integration
      </button>
      <div style={{ height: 1, backgroundColor: '#F3F4F6', margin: '3px 0' }} />
      <button
        type="button"
        style={menuBtnStyle}
        onClick={() => {
          duplicateProposal(prop.id);
          setActionMenuId(null);
        }}
      >
        Duplicate Proposal
      </button>
      <button
        type="button"
        style={menuBtnStyle}
        onClick={() => {
          saveProposalAsTemplate(prop.id);
          setActionMenuId(null);
        }}
      >
        Save as Template
      </button>
      <button
        type="button"
        style={menuBtnStyle}
        onClick={() => {
          setActionMenuId(null);
          setRenameTarget(prop);
          setRenameValue(prop.title);
        }}
      >
        Rename Proposal
      </button>
      <button
        type="button"
        style={{ ...menuBtnStyle, color: '#DC2626' }}
        onClick={() => {
          archiveProposal(prop.id, !prop.archived);
          setActionMenuId(null);
        }}
      >
        {prop.archived ? 'Restore Proposal' : 'Archive Proposal'}
      </button>
    </div>
  );

  return (
    <div
      onClick={() => {
        setFilterOpen(false);
        setSortOpen(false);
        setActionMenuId(null);
      }}
      style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
    >
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ ...typography.h1, margin: 0 }}>
            {isArchivedView ? 'Archived Proposals' : 'Proposals'}
          </h1>
          <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
            Proposals in progress, sent, and won.
          </p>
        </div>

        {/* Right Toolbar: Grid/List + Filter + Settings + Sort */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              border: '1px solid #ECECEF',
              borderRadius: 10,
              padding: 3,
              gap: 2,
              boxShadow: shadow.subtle,
            }}
          >
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode('grid')}
              style={{
                width: 28,
                height: 26,
                borderRadius: 7,
                border: 'none',
                backgroundColor: viewMode === 'grid' ? '#F3F4F6' : 'transparent',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Icon name="LayoutGrid" size={14} color={viewMode === 'grid' ? '#111827' : '#9CA3AF'} />
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode('list')}
              style={{
                width: 28,
                height: 26,
                borderRadius: 7,
                border: 'none',
                backgroundColor: viewMode === 'list' ? '#F3F4F6' : 'transparent',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 4.5H13M3 8H13M3 11.5H13"
                  stroke={viewMode === 'list' ? '#111827' : '#9CA3AF'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <button
            type="button"
            title="Filter by status"
            aria-label="Filter by status"
            onClick={(e) => {
              e.stopPropagation();
              setFilterOpen((v) => !v);
              setSortOpen(false);
            }}
            style={iconBtnStyle(filterOpen || statusFilter !== 'All')}
          >
            <Icon name="Filter" size={14} color={filterOpen || statusFilter !== 'All' ? '#111827' : '#4B5563'} />
          </button>

          <button
            type="button"
            title="Proposal settings"
            aria-label="Proposal settings"
            onClick={() => navigate('/settings')}
            style={iconBtnStyle(false)}
          >
            <Icon name="Settings" size={14} color="#4B5563" />
          </button>

          <button
            type="button"
            title="Sort and more"
            aria-label="Sort and more"
            onClick={(e) => {
              e.stopPropagation();
              setSortOpen((v) => !v);
              setFilterOpen(false);
            }}
            style={iconBtnStyle(sortOpen)}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="3.5" r="1.2" fill="#4B5563" />
              <circle cx="8" cy="8" r="1.2" fill="#4B5563" />
              <circle cx="8" cy="12.5" r="1.2" fill="#4B5563" />
            </svg>
          </button>

          {filterOpen && (
            <div onClick={(e) => e.stopPropagation()} style={dropdownStyle}>
              {(['All', 'Pending', 'Sent', 'Accepted', 'Declined'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setFilterOpen(false);
                  }}
                  style={{
                    ...menuBtnStyle,
                    fontWeight: statusFilter === st ? 700 : 500,
                    backgroundColor: statusFilter === st ? '#F3F4F6' : 'transparent',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          {sortOpen && (
            <div onClick={(e) => e.stopPropagation()} style={dropdownStyle}>
              {(
                [
                  ['custom', 'Custom'],
                  ['az', 'Sort A → Z'],
                  ['za', 'Sort Z → A'],
                  ['recent', 'Recently Created'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSortBy(key);
                    setSortOpen(false);
                  }}
                  style={{
                    ...menuBtnStyle,
                    fontWeight: sortBy === key ? 700 : 500,
                    backgroundColor: sortBy === key ? '#F3F4F6' : 'transparent',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {!isArchivedView && (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              style={{
                width: 196,
                height: 236,
                borderRadius: 14,
                border: '1.5px dashed #9CA3AF',
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: radius.pill,
                  border: '1.5px solid #374151',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="Plus" size={14} color="#374151" />
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginTop: 2 }}>
                Add New Proposal
              </div>
              <div style={{ fontSize: 11, lineHeight: '15px', color: '#6B7280' }}>
                Start from a brief, a voice note or a blank page.
              </div>
            </button>
          )}

          {visible.map((prop) => {
            const client = clients.find((c) => c.id === prop.clientId);
            const isMenuOpen = actionMenuId === prop.id;
            return (
              <div
                key={prop.id}
                onClick={() => navigate(`/proposals/${prop.id}`)}
                style={{
                  position: 'relative',
                  width: 196,
                  height: 236,
                  borderRadius: 14,
                  border: '1px solid #ECECEF',
                  backgroundColor: '#FFFFFF',
                  boxShadow: shadow.subtle,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Badge tone={statusTone(prop.status)}>{prop.status}</Badge>
                    {prop.look && (
                      <span style={{ fontSize: 10, color: '#9CA3AF', fontWeight: 500 }}>{prop.look}</span>
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827', lineHeight: '18px' }}>
                      {prop.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#6B7280', marginTop: 2 }}>
                      {client?.name ?? 'Client'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#9CA3AF' }}>
                    <Icon name="Eye" size={12} color="#9CA3AF" />
                    <span>
                      {prop.openedCount > 0 ? `Opened ${prop.openedCount}×` : 'Not opened yet'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, color: '#9CA3AF' }}>
                      {formatShortDate(prop.createdAt)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Proposal actions for ${prop.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActionMenuId(isMenuOpen ? null : prop.id);
                      }}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        border: 'none',
                        background: 'transparent',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Icon name="MoreHorizontal" size={14} color="#6B7280" />
                    </button>
                  </div>
                </div>

                {isMenuOpen && renderActionsMenu(prop)}
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 14,
            border: '1px solid #ECECEF',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button size="sm" leadingIcon="Plus" onClick={() => setPickerOpen(true)}>
              New Proposal
            </Button>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 0.8fr 0.8fr 40px',
              gap: 10,
              padding: '8px 10px',
              fontSize: 11,
              fontWeight: 600,
              color: '#6B7280',
              textTransform: 'uppercase',
            }}
          >
            <span>Proposal</span>
            <span>Date Sent</span>
            <span>Opened</span>
            <span>Status</span>
            <span>Value</span>
            <span />
          </div>
          {visible.map((prop) => {
            const client = clients.find((c) => c.id === prop.clientId);
            const total = prop.services.reduce((s, item) => s + item.price, 0);
            const isMenuOpen = actionMenuId === prop.id;
            return (
              <div
                key={prop.id}
                onClick={() => navigate(`/proposals/${prop.id}`)}
                style={{
                  position: 'relative',
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 0.8fr 0.8fr 40px',
                  gap: 10,
                  padding: '10px',
                  borderRadius: 10,
                  backgroundColor: '#F9FAFB',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{prop.title}</span>
                  <span style={{ fontSize: 12, color: '#6B7280' }}> — {client?.name ?? 'Client'}</span>
                </div>
                <span style={{ fontSize: 12, color: '#6B7280' }}>{formatShortDate(prop.createdAt)}</span>
                <span style={{ fontSize: 12, color: '#6B7280' }}>
                  {prop.openedCount > 0 ? `${prop.openedCount}×` : 'Not opened'}
                </span>
                <div>
                  <Badge tone={statusTone(prop.status)}>{prop.status}</Badge>
                </div>
                <span style={{ ...typography.monoSmall }}>${total.toLocaleString()}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActionMenuId(isMenuOpen ? null : prop.id);
                  }}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                >
                  <Icon name="MoreHorizontal" size={14} color="#6B7280" />
                </button>
                {isMenuOpen && renderActionsMenu(prop)}
              </div>
            );
          })}
        </div>
      )}

      {/* 2-Step New Proposal Modal */}
      <NewProposalModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handlePickerSelect}
      />

      {/* Share Proposal Modal */}
      <ShareProposalModal
        proposal={shareTarget}
        onClose={() => setShareTarget(null)}
        onOpenPreview={openClientPreview}
      />

      {/* Rename Proposal Modal */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename Proposal"
        maxWidth={400}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Input
            autoFocus
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && renameTarget && renameValue.trim()) {
                updateProposal(renameTarget.id, { title: renameValue.trim() });
                setRenameTarget(null);
              }
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button variant="secondary" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (renameTarget && renameValue.trim()) {
                  updateProposal(renameTarget.id, { title: renameValue.trim() });
                  setRenameTarget(null);
                }
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const iconBtnStyle = (active: boolean): React.CSSProperties => ({
  width: 32,
  height: 32,
  borderRadius: 9,
  border: active ? '1px solid #D1D5DB' : '1px solid transparent',
  backgroundColor: active ? '#FFFFFF' : 'transparent',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
});

const dropdownStyle: React.CSSProperties = {
  position: 'absolute',
  top: 38,
  right: 0,
  zIndex: 40,
  minWidth: 168,
  backgroundColor: '#FFFFFF',
  border: '1px solid #E5E7EB',
  borderRadius: 10,
  boxShadow: shadow.elevated,
  padding: 5,
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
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
