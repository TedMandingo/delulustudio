import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { IconButton } from '../components/ui/IconButton';
import { Table, type TableColumn } from '../components/ui/Table';
import { ConfirmDialog, EmptyState } from '../components/ui/FeedbackStates';
import { Icon } from '../components/icons/Icon';
import { radius, shadow } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { Client } from '../types/monodesk';

const DETAIL_TABS = [
  'Overview',
  'Brand',
  'Research',
  'Projects',
  'Meetings',
  'Comms',
  'Portal',
  'Activity',
] as const;

type DetailTab = (typeof DETAIL_TABS)[number];

export const ClientsPage: React.FC = () => {
  const { id: clientId } = useParams<{ id?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const isArchivedView = location.pathname.endsWith('/archived');

  const clients = useAppStore((s) => s.clients);
  const projects = useAppStore((s) => s.projects);
  const meetings = useAppStore((s) => s.meetings);
  const researchReports = useAppStore((s) => s.researchReports);
  const clientUpdates = useAppStore((s) => s.clientUpdates);
  const clientPortals = useAppStore((s) => s.clientPortals);
  const userName = useAppStore((s) => s.userName);

  const addClient = useAppStore((s) => s.addClient);
  const updateClient = useAppStore((s) => s.updateClient);
  const archiveClient = useAppStore((s) => s.archiveClient);
  const addResearchReport = useAppStore((s) => s.addResearchReport);
  const createPortalForProject = useAppStore((s) => s.createPortalForProject);
  const updatePortal = useAppStore((s) => s.updatePortal);
  const addToast = useAppStore((s) => s.addToast);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'custom' | 'az' | 'za' | 'recent'>('custom');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [cardMenuId, setCardMenuId] = useState<string | null>(null);

  // New Client 2-step Modal
  const [newOpen, setNewOpen] = useState(false);
  const [newStep, setNewStep] = useState<'lookup' | 'manual'>('lookup');
  const [lookupInput, setLookupInput] = useState('');
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');

  // Edit Card & Rename Modals
  const [editCardClientId, setEditCardClientId] = useState<string | null>(null);
  const [renameClientId, setRenameClientId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [archiveConfirm, setArchiveConfirm] = useState<Client | null>(null);

  // Client Detail state
  const [detailTab, setDetailTab] = useState<DetailTab>('Overview');
  const [hideProjects, setHideProjects] = useState(false);
  const [addNewMenuOpen, setAddNewMenuOpen] = useState(false);
  const [newSocialUrl, setNewSocialUrl] = useState('');
  const [showContactFields, setShowContactFields] = useState(false);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [newBrandColor, setNewBrandColor] = useState('#1C64F5');
  const [addingColor, setAddingColor] = useState(false);
  const [newResearchOpen, setNewResearchOpen] = useState(false);
  const [researchBizName, setResearchBizName] = useState('');
  const [researchLinks, setResearchLinks] = useState<string[]>([]);
  const [researchLinkInput, setResearchLinkInput] = useState('');
  const [researchFocus, setResearchFocus] = useState(
    'What the business does, its services and customers, its industry and main competitors.'
  );
  const [meetingSort, setMeetingSort] = useState<{ key: 'title' | 'project' | 'status' | 'date'; asc: boolean }>({
    key: 'date',
    asc: true,
  });
  const [commsBannerDismissed, setCommsBannerDismissed] = useState(false);
  const [portalBannerDismissed, setPortalBannerDismissed] = useState(false);

  const activeClients = useMemo(() => {
    const base = clients.filter((c) => !c.archived);
    if (sortBy === 'az') return [...base].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'za') return [...base].sort((a, b) => b.name.localeCompare(a.name));
    if (sortBy === 'recent') return [...base].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    return base;
  }, [clients, sortBy]);

  const archivedClients = clients.filter((c) => c.archived);
  const selectedClient = clientId ? clients.find((c) => c.id === clientId) : undefined;
  const editCardClient = editCardClientId ? clients.find((c) => c.id === editCardClientId) : undefined;

  const handleCreateLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    const clean = lookupInput.trim();
    const isUrl = clean.includes('.');
    const clientName = isUrl ? clean.replace(/^https?:\/\//, '').split('.')[0] : clean;
    const formattedName = clientName[0].toUpperCase() + clientName.slice(1);
    const created = addClient({
      name: formattedName,
      website: isUrl ? clean.replace(/^https?:\/\//, '') : `${clean.toLowerCase().replace(/\s+/g, '')}.com`,
      industry: 'Creative',
      contactName: 'Primary Contact',
      contactEmail: `hello@${clean.toLowerCase().replace(/\s+/g, '').replace(/^https?:\/\//, '')}`,
      avatarColor: '#1C64F5',
      preferences: '',
    });
    setLookupInput('');
    setNewOpen(false);
    navigate(`/clients/${created.id}`);
  };

  const handleCreateManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = addClient({
      name: name.trim(),
      website: website.trim() || 'example.com',
      industry: 'Creative',
      contactName: 'Primary Contact',
      contactEmail: 'hello@example.com',
      avatarColor: '#1C64F5',
      preferences: '',
    });
    setName('');
    setWebsite('');
    setNewStep('lookup');
    setNewOpen(false);
    navigate(`/clients/${created.id}`);
  };

  // Archived Clients View (/clients/archived)
  if (isArchivedView) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <IconButton icon="ArrowLeft" label="Back to Clients" onClick={() => navigate('/clients')} />
            <h1 style={{ ...typography.h1, margin: 0 }}>Archived Clients</h1>
          </div>
          <Button size="sm" onClick={() => navigate('/clients')}>
            View Active Clients
          </Button>
        </header>

        {archivedClients.length === 0 ? (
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
            <h3 style={{ ...typography.h4, margin: '0 0 6px' }}>No archived clients</h3>
            <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 auto 20px', maxWidth: 420 }}>
              Archived clients will appear here. You can unarchive them at any time to restore them to your active clients list.
            </p>
            <Button onClick={() => navigate('/clients')}>View Active Clients</Button>
          </Card>
        ) : (
          <Card padding={12}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {archivedClients.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: radius.lg,
                    backgroundColor: 'var(--surface-tint)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={c.name} color={c.avatarColor} size={26} />
                    <div>
                      <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{c.name}</div>
                      <div style={{ ...typography.captionSmall }}>{c.website}</div>
                    </div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => archiveClient(c.id, false)}>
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

  // Client Detail View (/clients/:id) with 8 tabs
  if (selectedClient) {
    const clientProjects = projects.filter((p) => p.clientId === selectedClient.id && !p.archived);
    const clientMeetings = meetings.filter((m) => m.clientId === selectedClient.id && !m.archived);
    const clientResearch = researchReports.filter(
      (r) =>
        !r.archived &&
        (r.businessName.toLowerCase() === selectedClient.name.toLowerCase() ||
          r.url.includes(selectedClient.website))
    );
    const clientPortal = clientPortals.find((cp) => cp.clientId === selectedClient.id);
    const clientComms = clientUpdates.filter((u) => u.clientId === selectedClient.id);
    const personality = selectedClient.brandPersonality ?? [50, 50, 50, 50, 50];

    const initials = selectedClient.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'CL';

    const tabIcons: Record<DetailTab, Parameters<typeof Icon>[0]['name']> = {
      Overview: 'LayoutGrid',
      Brand: 'Sparkles',
      Research: 'FileText',
      Projects: 'FolderOpen',
      Meetings: 'MessageSquare',
      Comms: 'Send',
      Portal: 'Globe',
      Activity: 'Clock',
    };

    const hasContact = Boolean(selectedClient.contactName?.trim() || selectedClient.contactEmail?.trim() || showContactFields);

    return (
      <div
        onClick={() => setHeaderMenuOpen(false)}
        style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        {/* Top Bar */}
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: 12,
            backgroundColor: 'rgba(255, 255, 255, 0.72)',
            border: '1px solid #ECECEF',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              title="Back to Clients"
              onClick={() => navigate('/clients')}
              style={{
                width: 26,
                height: 26,
                borderRadius: radius.pill,
                border: 'none',
                backgroundColor: '#111827',
                color: '#FFFFFF',
                fontSize: 10,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {initials}
            </button>
            <h1 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#111827', letterSpacing: '0.01em' }}>
              {selectedClient.name}
            </h1>
          </div>

          <button
            type="button"
            aria-label="Client actions"
            onClick={(e) => {
              e.stopPropagation();
              setHeaderMenuOpen((v) => !v);
            }}
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              border: 'none',
              background: 'transparent',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="3.5" r="1.2" fill="#4B5563" />
              <circle cx="8" cy="8" r="1.2" fill="#4B5563" />
              <circle cx="8" cy="12.5" r="1.2" fill="#4B5563" />
            </svg>
          </button>

          {headerMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 44,
                right: 10,
                zIndex: 40,
                minWidth: 156,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 10,
                boxShadow: shadow.elevated,
                padding: 4,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setHeaderMenuOpen(false);
                  navigate('/clients');
                }}
                style={menuItemStyle}
              >
                Back to Clients
              </button>
              <button
                type="button"
                onClick={() => {
                  setHeaderMenuOpen(false);
                  setArchiveConfirm(selectedClient);
                }}
                style={{ ...menuItemStyle, color: '#DC2626' }}
              >
                Archive Client
              </button>
            </div>
          )}
        </header>

        {/* Underline 8 Tabs */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            borderBottom: '1px solid #E5E7EB',
            paddingLeft: 4,
            overflowX: 'auto',
          }}
        >
          {DETAIL_TABS.map((tab) => {
            const active = detailTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setDetailTab(tab)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 2px 10px',
                  border: 'none',
                  borderBottom: active ? '2px solid #2563EB' : '2px solid transparent',
                  background: 'transparent',
                  color: active ? '#2563EB' : '#4B5563',
                  fontSize: 12.5,
                  fontWeight: active ? 600 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon name={tabIcons[tab]} size={13} color={active ? '#2563EB' : '#6B7280'} />
                {tab}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Overview */}
        {detailTab === 'Overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 20, alignItems: 'start' }}>
            {/* Left column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Blueprint Grid Client Card */}
              <div
                onClick={() => setEditCardClientId(selectedClient.id)}
                style={{
                  borderRadius: 12,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: '1px solid #1F2937',
                  backgroundColor: '#0B0B0D',
                  boxShadow: shadow.subtle,
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    height: 126,
                    backgroundColor: '#1660D4',
                    backgroundImage:
                      'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.6">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                  <span
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      width: 24,
                      height: 24,
                      borderRadius: radius.pill,
                      backgroundColor: 'rgba(15, 23, 42, 0.35)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  </span>
                </div>

                <div style={{ position: 'relative', padding: '26px 12px 14px', backgroundColor: '#0B0B0D' }}>
                  <div
                    style={{
                      position: 'absolute',
                      top: -20,
                      left: 12,
                      width: 42,
                      height: 42,
                      borderRadius: radius.pill,
                      backgroundColor: '#F3F4F6',
                      color: '#111827',
                      fontSize: 13,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #0B0B0D',
                    }}
                  >
                    {initials}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF', lineHeight: '18px' }}>
                    {selectedClient.name}
                  </div>
                </div>
              </div>

              {/* + Add new solid black button */}
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setAddNewMenuOpen((o) => !o)}
                  style={{
                    width: '100%',
                    height: 36,
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: '#111827',
                    color: '#FFFFFF',
                    fontSize: 12.5,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    cursor: 'pointer',
                  }}
                >
                  <Icon name="Plus" size={13} color="#FFFFFF" />
                  Add new
                </button>
                {addNewMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 40,
                      left: 0,
                      right: 0,
                      zIndex: 40,
                      backgroundColor: '#FFFFFF',
                      borderRadius: 10,
                      boxShadow: shadow.elevated,
                      border: '1px solid #E5E7EB',
                      padding: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    {[
                      { label: 'Project', route: '/projects' },
                      { label: 'Proposal', route: '/proposals' },
                      { label: 'Invoice', route: '/invoices/new' },
                      { label: 'Research', route: '/research' },
                      { label: 'Meeting', route: '/meetings' },
                    ].map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => {
                          setAddNewMenuOpen(false);
                          navigate(act.route);
                        }}
                        style={menuItemStyle}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* PROJECTS collapsible section */}
              <div style={{ paddingTop: 4 }}>
                <button
                  type="button"
                  onClick={() => setHideProjects((v) => !v)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    border: 'none',
                    background: 'none',
                    padding: '4px 2px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.05em', color: '#6B7280' }}>
                    PROJECTS
                  </span>
                  <Icon name={hideProjects ? 'ChevronRight' : 'ChevronDown'} size={12} color="#9CA3AF" />
                </button>
                {!hideProjects && (
                  <div style={{ marginTop: 6 }}>
                    {clientProjects.length === 0 ? (
                      <span style={{ fontSize: 12, color: '#9CA3AF', paddingLeft: 2 }}>No projects yet</span>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {clientProjects.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => navigate(`/projects/${p.id}`)}
                            style={{
                              padding: '7px 10px',
                              borderRadius: 8,
                              border: '1px solid #ECECEF',
                              backgroundColor: '#FFFFFF',
                              color: '#111827',
                              textAlign: 'left',
                              fontSize: 12.5,
                              fontWeight: 500,
                              cursor: 'pointer',
                            }}
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right column (3 solid white cards) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Card 1: Client Information */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 12,
                  border: '1px solid #ECECEF',
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Client Information</div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Input
                    label="Client Name *"
                    value={selectedClient.name}
                    onChange={(e) => updateClient(selectedClient.id, { name: e.target.value })}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>
                      Website <span style={{ fontWeight: 400, color: '#6B7280' }}>(optional)</span>
                    </label>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        height: 38,
                        borderRadius: 8,
                        border: '1px solid #E5E7EB',
                        overflow: 'hidden',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <span
                        style={{
                          padding: '0 10px',
                          height: '100%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          backgroundColor: '#F9FAFB',
                          borderRight: '1px solid #E5E7EB',
                          fontSize: 12.5,
                          color: '#6B7280',
                        }}
                      >
                        https://
                      </span>
                      <input
                        value={selectedClient.website.replace(/^https?:\/\//i, '')}
                        onChange={(e) => updateClient(selectedClient.id, { website: e.target.value })}
                        placeholder="example.com"
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          padding: '0 10px',
                          fontSize: 13,
                          color: '#111827',
                          backgroundColor: 'transparent',
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Input
                    label="Industry (optional)"
                    value={selectedClient.industry}
                    onChange={(e) => updateClient(selectedClient.id, { industry: e.target.value })}
                    placeholder="Industry..."
                  />
                  <Input
                    label="Location (optional)"
                    value={selectedClient.location ?? ''}
                    onChange={(e) => updateClient(selectedClient.id, { location: e.target.value })}
                    placeholder="Location..."
                  />
                </div>

                <Textarea
                  label="Description (optional)"
                  value={selectedClient.description ?? selectedClient.preferences}
                  onChange={(e) => updateClient(selectedClient.id, { description: e.target.value, preferences: e.target.value })}
                  placeholder="Enter client description..."
                />
              </div>

              {/* Card 2: Contacts */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 12,
                  border: '1px solid #ECECEF',
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Contacts</div>
                    <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
                      Add the people you work with at this client.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowContactFields((v) => !v)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #E5E7EB',
                      backgroundColor: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#111827',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon name="Plus" size={12} color="#111827" />
                    Add contact
                  </button>
                </div>

                {hasContact && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <Input
                      label="Contact name"
                      value={selectedClient.contactName}
                      onChange={(e) => updateClient(selectedClient.id, { contactName: e.target.value })}
                      placeholder="Full name"
                    />
                    <Input
                      label="Email"
                      value={selectedClient.contactEmail}
                      onChange={(e) => updateClient(selectedClient.id, { contactEmail: e.target.value })}
                      placeholder="email@company.com"
                    />
                  </div>
                )}
              </div>

              {/* Card 3: Socials */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 12,
                  border: '1px solid #ECECEF',
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Socials</div>
                    <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
                      Paste the full link to each profile.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const val = newSocialUrl.trim() || 'https://instagram.com/yourclient';
                      updateClient(selectedClient.id, {
                        socials: [...(selectedClient.socials ?? []), val],
                      });
                      setNewSocialUrl('');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #E5E7EB',
                      backgroundColor: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#111827',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon name="Plus" size={12} color="#111827" />
                    Add link
                  </button>
                </div>

                {(selectedClient.socials ?? []).map((soc, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>Link</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div
                        style={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          height: 38,
                          padding: '0 12px',
                          borderRadius: 8,
                          border: '1px solid #E5E7EB',
                          backgroundColor: '#FFFFFF',
                        }}
                      >
                        <Icon name="ExternalLink" size={13} color="#9CA3AF" />
                        <input
                          value={soc}
                          onChange={(e) => {
                            const updated = (selectedClient.socials ?? []).map((item, i) =>
                              i === idx ? e.target.value : item
                            );
                            updateClient(selectedClient.id, { socials: updated });
                          }}
                          style={{
                            flex: 1,
                            border: 'none',
                            outline: 'none',
                            fontSize: 13,
                            color: '#111827',
                            backgroundColor: 'transparent',
                          }}
                        />
                      </div>
                      <IconButton
                        icon="X"
                        label="Remove link"
                        onClick={() =>
                          updateClient(selectedClient.id, {
                            socials: (selectedClient.socials ?? []).filter((_, i) => i !== idx),
                          })
                        }
                      />
                    </div>
                  </div>
                ))}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>Link</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        height: 38,
                        padding: '0 12px',
                        borderRadius: 8,
                        border: '1px solid #E5E7EB',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <Icon name="ExternalLink" size={13} color="#9CA3AF" />
                      <input
                        value={newSocialUrl}
                        onChange={(e) => setNewSocialUrl(e.target.value)}
                        placeholder="https://instagram.com/yourclient"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newSocialUrl.trim()) {
                            updateClient(selectedClient.id, {
                              socials: [...(selectedClient.socials ?? []), newSocialUrl.trim()],
                            });
                            setNewSocialUrl('');
                          }
                        }}
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          fontSize: 13,
                          color: '#111827',
                          backgroundColor: 'transparent',
                        }}
                      />
                    </div>
                    <IconButton
                      icon="X"
                      label="Clear link"
                      onClick={() => setNewSocialUrl('')}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Brand */}
        {detailTab === 'Brand' && (() => {
          const cardBox: React.CSSProperties = {
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            border: '1px solid #ECECEF',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          };
          const sectionTitle: React.CSSProperties = { fontSize: 15, fontWeight: 600, color: '#111827', margin: 0 };
          const sectionSub: React.CSSProperties = { fontSize: 12, color: '#6B7280', margin: '3px 0 0' };
          const fieldLabel: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: '#111827' };
          const dos = selectedClient.brandDos?.length ? selectedClient.brandDos : [''];
          const donts = selectedClient.brandDonts?.length ? selectedClient.brandDonts : [''];
          const colors = selectedClient.brandColors ?? [];
          const marks = selectedClient.brandMarks ?? {};
          const assets = selectedClient.brandAssets ?? [];

          const readImageFile = (file: File, onLoaded: (url: string) => void) => {
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') onLoaded(reader.result);
            };
            reader.readAsDataURL(file);
          };

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* 1. Brand Guidelines */}
              <div style={cardBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h2 style={sectionTitle}>Brand Guidelines</h2>
                    <p style={sectionSub}>
                      Have the client&apos;s Brand Guidelines? Upload the PDF and we&apos;ll fill in their logo, colours and fonts.
                    </p>
                  </div>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '8px 14px',
                      borderRadius: 9,
                      backgroundColor: '#111827',
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Import from Brand Guidelines (PDF)
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          addToast(`Imported "${file.name}" brand guidelines`, 'success');
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* 2. Brand marks */}
              <div style={cardBox}>
                <div>
                  <h2 style={sectionTitle}>Brand marks</h2>
                  <p style={sectionSub}>The mark, primary and secondary logos.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                  {(
                    [
                      { key: 'mark', title: 'Mark', desc: 'The symbol on its own, for small spaces.' },
                      { key: 'primary', title: 'Primary', desc: 'The main logo, used wherever it fits.' },
                      { key: 'secondary', title: 'Secondary', desc: 'An alternate lockup, such as stacked or horizontal.' },
                    ] as const
                  ).map((item) => {
                    const preview = marks[item.key];
                    return (
                      <div key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div>
                          <div style={fieldLabel}>{item.title}</div>
                          <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>{item.desc}</div>
                        </div>
                        <label
                          style={{
                            position: 'relative',
                            height: 110,
                            borderRadius: 10,
                            border: '1px solid #ECECEF',
                            backgroundColor: '#FAFAFB',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            overflow: 'hidden',
                            padding: 10,
                          }}
                        >
                          {preview ? (
                            <img src={preview} alt={item.title} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                          ) : (
                            <span style={{ fontSize: 11.5, color: '#6B7280' }}>Drop a file or click to add</span>
                          )}
                          <input
                            type="file"
                            accept="image/*,.svg"
                            style={{ display: 'none' }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                readImageFile(file, (url) =>
                                  updateClient(selectedClient.id, {
                                    brandMarks: { ...marks, [item.key]: url },
                                  })
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Assets */}
              <div style={cardBox}>
                <div>
                  <h2 style={sectionTitle}>Assets</h2>
                  <p style={sectionSub}>Illustrations, backgrounds, textures, photography and patterns.</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <label
                    style={{
                      width: 110,
                      height: 110,
                      borderRadius: 10,
                      border: '1px dashed #D1D5DB',
                      backgroundColor: '#FAFAFB',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      cursor: 'pointer',
                      fontSize: 11.5,
                      color: '#4B5563',
                      fontWeight: 500,
                    }}
                  >
                    <Icon name="Plus" size={14} color="#6B7280" />
                    <span>Add images</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const files = Array.from(e.target.files ?? []);
                        files.forEach((f) => {
                          readImageFile(f, (url) =>
                            updateClient(selectedClient.id, {
                              brandAssets: [...(selectedClient.brandAssets ?? []), url],
                            })
                          );
                        });
                      }}
                    />
                  </label>

                  {assets.map((src, idx) => (
                    <div
                      key={idx}
                      style={{
                        position: 'relative',
                        width: 110,
                        height: 110,
                        borderRadius: 10,
                        border: '1px solid #ECECEF',
                        overflow: 'hidden',
                        backgroundColor: '#F9FAFB',
                      }}
                    >
                      <img src={src} alt={`Asset ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button
                        type="button"
                        aria-label="Remove asset"
                        onClick={() =>
                          updateClient(selectedClient.id, {
                            brandAssets: assets.filter((_, i) => i !== idx),
                          })
                        }
                        style={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          width: 20,
                          height: 20,
                          borderRadius: radius.pill,
                          border: 'none',
                          backgroundColor: 'rgba(17, 24, 39, 0.7)',
                          color: '#FFFFFF',
                          fontSize: 11,
                          cursor: 'pointer',
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Brand essence */}
              <div style={cardBox}>
                <div>
                  <h2 style={sectionTitle}>Brand essence</h2>
                  <p style={sectionSub}>Tagline, mission and who the brand is for.</p>
                </div>
                <Input
                  label="Tagline"
                  value={selectedClient.brandTagline ?? ''}
                  onChange={(e) => updateClient(selectedClient.id, { brandTagline: e.target.value })}
                  placeholder="The line that sums up the brand"
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Input
                    label="Mission"
                    value={selectedClient.brandMission ?? ''}
                    onChange={(e) => updateClient(selectedClient.id, { brandMission: e.target.value })}
                    placeholder="What the brand sets out to do"
                  />
                  <Input
                    label="Target audience(s)"
                    value={selectedClient.brandAudience ?? ''}
                    onChange={(e) => updateClient(selectedClient.id, { brandAudience: e.target.value })}
                    placeholder="Who the brand is for"
                  />
                </div>
              </div>

              {/* 5. Colours */}
              <div style={cardBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <h2 style={sectionTitle}>Colours</h2>
                    <p style={sectionSub}>
                      The brand colour palette. Card colours are set separately in the client card editor.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddingColor((v) => !v)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #E5E7EB',
                      backgroundColor: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#111827',
                      cursor: 'pointer',
                    }}
                  >
                    Add colour
                  </button>
                </div>

                {addingColor && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="color"
                      value={newBrandColor}
                      onChange={(e) => setNewBrandColor(e.target.value)}
                      style={{ width: 36, height: 32, border: 'none', background: 'transparent', cursor: 'pointer' }}
                    />
                    <Input
                      value={newBrandColor}
                      onChange={(e) => setNewBrandColor(e.target.value)}
                      style={{ width: 130 }}
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        if (!colors.includes(newBrandColor)) {
                          updateClient(selectedClient.id, { brandColors: [...colors, newBrandColor] });
                        }
                        setAddingColor(false);
                      }}
                    >
                      Save
                    </Button>
                  </div>
                )}

                {colors.length === 0 ? (
                  <div style={{ fontSize: 12, color: '#9CA3AF' }}>No brand colours yet.</div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {colors.map((hex) => (
                      <div
                        key={hex}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: '1px solid #ECECEF',
                          backgroundColor: '#FAFAFB',
                        }}
                      >
                        <span style={{ width: 18, height: 18, borderRadius: 5, backgroundColor: hex, border: '1px solid rgba(0,0,0,0.08)' }} />
                        <span style={{ ...typography.monoXs, color: '#111827' }}>{hex.toUpperCase()}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateClient(selectedClient.id, {
                              brandColors: colors.filter((c) => c !== hex),
                            })
                          }
                          style={{ border: 'none', background: 'transparent', color: '#9CA3AF', cursor: 'pointer', fontSize: 13 }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 6. Typography */}
              <div style={cardBox}>
                <div>
                  <h2 style={sectionTitle}>Typography</h2>
                  <p style={sectionSub}>
                    A reference for the brand&apos;s type: the font name and a specimen image for headings and body copy. Fonts aren&apos;t installed here.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                  {(
                    [
                      {
                        label: 'Headings',
                        fontValue: selectedClient.brandHeadingsFont ?? '',
                        specimen: selectedClient.brandHeadingsSpecimen,
                        onFontChange: (val: string) => updateClient(selectedClient.id, { brandHeadingsFont: val }),
                        onSpecimenChange: (url: string) => updateClient(selectedClient.id, { brandHeadingsSpecimen: url }),
                      },
                      {
                        label: 'Body',
                        fontValue: selectedClient.brandBodyFont ?? '',
                        specimen: selectedClient.brandBodySpecimen,
                        onFontChange: (val: string) => updateClient(selectedClient.id, { brandBodyFont: val }),
                        onSpecimenChange: (url: string) => updateClient(selectedClient.id, { brandBodySpecimen: url }),
                      },
                    ] as const
                  ).map((col) => (
                    <div key={col.label} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <label
                        style={{
                          position: 'relative',
                          backgroundColor: '#F6F7F8',
                          borderRadius: 10,
                          border: '1px solid #ECECEF',
                          padding: 18,
                          minHeight: 128,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer',
                          overflow: 'hidden',
                        }}
                      >
                        {col.specimen ? (
                          <img src={col.specimen} alt={`${col.label} specimen`} style={{ maxWidth: '100%', maxHeight: 110, objectFit: 'contain' }} />
                        ) : (
                          <>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              <span
                                style={{
                                  fontSize: 40,
                                  lineHeight: '42px',
                                  fontWeight: 500,
                                  color: col.label === 'Headings' ? '#6B7280' : '#111827',
                                  fontFamily: col.fontValue || 'Helvetica, sans-serif',
                                }}
                              >
                                Aa
                              </span>
                              <span style={{ fontSize: 13, color: col.label === 'Headings' ? '#6B7280' : '#111827' }}>
                                {col.fontValue || 'Helvetica'}
                              </span>
                            </div>
                            <div style={{ textAlign: 'right', fontSize: 10.5, lineHeight: '14px', color: '#4B5563', fontFamily: col.fontValue || 'Helvetica, sans-serif' }}>
                              <div>ABCDEFGHIJKLM</div>
                              <div>NOPQRSTUVWXYZ</div>
                              <div>abcdefghijklm</div>
                              <div>nopqrstuvwxyz</div>
                              <div>0123456789</div>
                              <div style={{ marginTop: 8, fontSize: 10, color: '#9CA3AF' }}>Drop a specimen or click to add</div>
                            </div>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) readImageFile(file, col.onSpecimenChange);
                          }}
                        />
                      </label>

                      <Input
                        label={col.label}
                        value={col.fontValue}
                        onChange={(e) => col.onFontChange(e.target.value)}
                        placeholder="Helvetica"
                      />
                    </div>
                  ))}
                </div>

                <div style={{ fontSize: 11, color: '#6B7280' }}>
                  Specimens can be PNG, JPG, WebP, GIF, or AVIF. For a font file (PDF, AI, or SVG), edit a screenshot of the typeface instead.
                </div>

                <Textarea
                  label="Notes"
                  value={selectedClient.brandTypographyNotes ?? ''}
                  onChange={(e) => updateClient(selectedClient.id, { brandTypographyNotes: e.target.value })}
                  placeholder="Weights, sizes, licensing"
                />
              </div>

              {/* 7. Brand personality */}
              <div style={cardBox}>
                <div>
                  <h2 style={sectionTitle}>Brand personality</h2>
                  <p style={sectionSub}>Where the brand sits between opposing traits.</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    ['Serious', 'Playful'],
                    ['Classic', 'Modern'],
                    ['Understated', 'Bold'],
                    ['Friendly', 'Authoritative'],
                    ['Simple', 'Detailed'],
                  ].map(([left, right], idx) => (
                    <div key={left} style={{ display: 'grid', gridTemplateColumns: '96px 1fr 96px', gap: 12, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: '#4B5563' }}>{left}</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={personality[idx]}
                        onChange={(e) => {
                          const next = [...personality] as [number, number, number, number, number];
                          next[idx] = Number(e.target.value);
                          updateClient(selectedClient.id, { brandPersonality: next });
                        }}
                        style={{ accentColor: '#111827', cursor: 'pointer' }}
                      />
                      <span style={{ fontSize: 12, color: '#4B5563', textAlign: 'right' }}>{right}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 8. Tone of voice */}
              <div style={cardBox}>
                <div>
                  <h2 style={sectionTitle}>Tone of voice</h2>
                  <p style={sectionSub}>How the brand speaks: personality, vocabulary and style.</p>
                </div>
                <Textarea
                  value={selectedClient.brandTone ?? ''}
                  onChange={(e) => updateClient(selectedClient.id, { brandTone: e.target.value })}
                  placeholder="e.g. Plain and warm, never salesy"
                />
              </div>

              {/* 9. Do and don't */}
              <div style={cardBox}>
                <div>
                  <h2 style={sectionTitle}>Do and don&apos;t</h2>
                  <p style={sectionSub}>Usage rules for the brand.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {/* Do column */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span style={fieldLabel}>Do</span>
                    {dos.map((val, idx) => (
                      <Input
                        key={idx}
                        value={val}
                        onChange={(e) => {
                          const next = dos.map((item, i) => (i === idx ? e.target.value : item));
                          updateClient(selectedClient.id, { brandDos: next });
                        }}
                        placeholder="Something the brand always does"
                      />
                    ))}
                    <div>
                      <button
                        type="button"
                        onClick={() => updateClient(selectedClient.id, { brandDos: [...dos, ''] })}
                        style={{
                          padding: '5px 10px',
                          borderRadius: 7,
                          border: '1px solid #E5E7EB',
                          backgroundColor: '#FFFFFF',
                          fontSize: 12,
                          fontWeight: 600,
                          color: '#111827',
                          cursor: 'pointer',
                        }}
                      >
                        Add line
                      </button>
                    </div>
                  </div>

                  {/* Don't column */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span style={fieldLabel}>Don&apos;t</span>
                    {donts.map((val, idx) => (
                      <Input
                        key={idx}
                        value={val}
                        onChange={(e) => {
                          const next = donts.map((item, i) => (i === idx ? e.target.value : item));
                          updateClient(selectedClient.id, { brandDonts: next });
                        }}
                        placeholder="Something the brand never does"
                      />
                    ))}
                    <div>
                      <button
                        type="button"
                        onClick={() => updateClient(selectedClient.id, { brandDonts: [...donts, ''] })}
                        style={{
                          padding: '5px 10px',
                          borderRadius: 7,
                          border: '1px solid #E5E7EB',
                          backgroundColor: '#FFFFFF',
                          fontSize: 12,
                          fontWeight: 600,
                          color: '#111827',
                          cursor: 'pointer',
                        }}
                      >
                        Add line
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Tab 3: Research */}
        {detailTab === 'Research' && (() => {
          const openNewResearch = () => {
            setResearchBizName(selectedClient.name);
            setResearchLinks(
              selectedClient.website?.trim()
                ? [selectedClient.website.replace(/^https?:\/\//i, '')]
                : []
            );
            setResearchLinkInput('');
            setResearchFocus(
              'What the business does, its services and customers, its industry and main competitors.'
            );
            setNewResearchOpen(true);
          };

          const allLinks = [
            ...researchLinks,
            ...(researchLinkInput.trim() ? [researchLinkInput.trim()] : []),
          ];
          const canContinue = Boolean(researchBizName.trim() && allLinks.length > 0);

          return (
            <>
              {clientResearch.length === 0 ? (
                <div
                  style={{
                    borderRadius: 12,
                    border: '1px solid #ECECEF',
                    backgroundColor: 'rgba(255, 255, 255, 0.4)',
                    padding: '56px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>
                    No research on {selectedClient.name} yet
                  </div>
                  <div style={{ fontSize: 12.5, lineHeight: '18px', color: '#4B5563', maxWidth: 420 }}>
                    Run a research report on their business, industry and competitors.
                    <br />
                    It takes a few minutes and runs in the background.
                  </div>
                  <button
                    type="button"
                    onClick={openNewResearch}
                    style={{
                      marginTop: 10,
                      padding: '9px 18px',
                      borderRadius: 9,
                      border: 'none',
                      backgroundColor: '#111827',
                      color: '#FFFFFF',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Start research
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button size="sm" leadingIcon="Plus" onClick={openNewResearch}>
                      Start research
                    </Button>
                  </div>
                  <Card>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {clientResearch.map((r) => (
                        <div
                          key={r.id}
                          onClick={() => navigate(`/research/${r.id}`)}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '10px 12px',
                            borderRadius: radius.xs,
                            backgroundColor: 'var(--surface-tint)',
                            cursor: 'pointer',
                          }}
                        >
                          <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{r.businessName}</span>
                          <Badge tone="blue">{r.status}</Badge>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              )}

              {/* New Research Modal */}
              {newResearchOpen && (
                <div
                  onClick={() => setNewResearchOpen(false)}
                  style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(15, 23, 42, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 70,
                    padding: 16,
                  }}
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      width: '100%',
                      maxWidth: 660,
                      backgroundColor: '#FFFFFF',
                      borderRadius: 14,
                      border: '1px solid #ECECEF',
                      boxShadow: shadow.modal,
                      padding: '24px 28px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 18,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div>
                        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#111827', margin: 0 }}>
                          New research
                        </h2>
                        <p style={{ fontSize: 13, color: '#4B5563', margin: '6px 0 2px' }}>
                          Name the business and share a few links. We find the rest and run the research in the background.
                        </p>
                        <p style={{ fontSize: 12, color: '#6B7280', margin: 0 }}>
                          A lead, an existing client or a client&apos;s competitor.
                        </p>
                      </div>
                      <IconButton icon="X" label="Close" onClick={() => setNewResearchOpen(false)} />
                    </div>

                    {/* Business name * */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>
                        Business name <span style={{ color: '#EF4444' }}>*</span>
                      </label>
                      <Input
                        value={researchBizName}
                        onChange={(e) => setResearchBizName(e.target.value)}
                        placeholder="Business name"
                      />
                    </div>

                    {/* Business links * */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>
                        Business links <span style={{ color: '#EF4444' }}>*</span>
                      </label>
                      <div style={{ fontSize: 12, color: '#4B5563' }}>
                        Their website, socials, LinkedIn, recent press - anywhere we can start digging.
                      </div>

                      {researchLinks.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                          {researchLinks.map((lnk, idx) => (
                            <span
                              key={idx}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '4px 10px',
                                borderRadius: radius.pill,
                                backgroundColor: '#F3F4F6',
                                fontSize: 12,
                                color: '#111827',
                              }}
                            >
                              {lnk}
                              <button
                                type="button"
                                onClick={() => setResearchLinks((prev) => prev.filter((_, i) => i !== idx))}
                                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#6B7280', fontSize: 13 }}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ flex: 1 }}>
                          <Input
                            value={researchLinkInput}
                            onChange={(e) => setResearchLinkInput(e.target.value)}
                            placeholder="acmebakery.com"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && researchLinkInput.trim()) {
                                e.preventDefault();
                                setResearchLinks((prev) => [...prev, researchLinkInput.trim()]);
                                setResearchLinkInput('');
                              }
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!researchLinkInput.trim()) return;
                            setResearchLinks((prev) => [...prev, researchLinkInput.trim()]);
                            setResearchLinkInput('');
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '8px 12px',
                            border: 'none',
                            background: 'transparent',
                            fontSize: 13,
                            fontWeight: 600,
                            color: researchLinkInput.trim() ? '#111827' : '#9CA3AF',
                            cursor: researchLinkInput.trim() ? 'pointer' : 'default',
                          }}
                        >
                          <Icon name="Plus" size={14} color={researchLinkInput.trim() ? '#111827' : '#9CA3AF'} />
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Research focus (optional) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>
                        Research focus <span style={{ fontWeight: 400, color: '#6B7280' }}>(optional)</span>
                      </label>
                      <div style={{ fontSize: 12, color: '#4B5563' }}>
                        Anything specific you want the report to cover.
                      </div>
                      <Textarea
                        value={researchFocus}
                        onChange={(e) => setResearchFocus(e.target.value)}
                        rows={3}
                      />
                    </div>

                    {/* Footer Continue -> */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                      <button
                        type="button"
                        disabled={!canContinue}
                        onClick={() => {
                          if (!canContinue) return;
                          const rep = addResearchReport(researchBizName.trim(), allLinks[0]);
                          setNewResearchOpen(false);
                          navigate(`/research/${rep.id}`);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '9px 16px',
                          borderRadius: 9,
                          border: 'none',
                          backgroundColor: canContinue ? '#111827' : 'transparent',
                          color: canContinue ? '#FFFFFF' : '#9CA3AF',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: canContinue ? 'pointer' : 'not-allowed',
                        }}
                      >
                        <span>Continue</span>
                        <Icon name="ArrowRight" size={14} color={canContinue ? '#FFFFFF' : '#9CA3AF'} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          );
        })()}

        {/* Tab 4: Projects */}
        {detailTab === 'Projects' && (
          clientProjects.length === 0 ? (
            <EmptyState
              icon="FolderOpen"
              title={`No projects for ${selectedClient.name} yet`}
              description="Create a project to organize deliverables, tasks, and tracked time."
              actionLabel="New project"
              onAction={() => navigate('/projects')}
            />
          ) : (
            <Card padding={12}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {clientProjects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => navigate(`/projects/${p.id}`)}
                    style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', cursor: 'pointer' }}
                  >
                    <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{p.name}</span>
                    <Badge tone="blue">{p.status}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )
        )}

        {/* Tab 5: Meetings */}
        {detailTab === 'Meetings' && (() => {
          const sortedMeetings = [...clientMeetings].sort((a, b) => {
            const dir = meetingSort.asc ? 1 : -1;
            if (meetingSort.key === 'title') return a.title.localeCompare(b.title) * dir;
            if (meetingSort.key === 'status') {
              const sa = a.status ?? (a.agenda.length > 0 ? 'Ready' : 'Needs Agenda');
              const sb = b.status ?? (b.agenda.length > 0 ? 'Ready' : 'Needs Agenda');
              return sa.localeCompare(sb) * dir;
            }
            if (meetingSort.key === 'project') {
              const pa = projects.find((p) => p.id === a.projectId)?.name ?? '';
              const pb = projects.find((p) => p.id === b.projectId)?.name ?? '';
              return pa.localeCompare(pb) * dir;
            }
            return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`) * dir;
          });

          const toggleSort = (key: 'title' | 'project' | 'status' | 'date') => {
            setMeetingSort((prev) => ({ key, asc: prev.key === key ? !prev.asc : true }));
          };

          const colHeaderStyle: React.CSSProperties = {
            fontSize: 10.5,
            fontWeight: 600,
            letterSpacing: '0.05em',
            color: '#6B7280',
            textTransform: 'uppercase',
            cursor: 'pointer',
            userSelect: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            border: 'none',
            background: 'transparent',
            padding: 0,
          };

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => navigate('/meetings')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 9,
                    border: 'none',
                    backgroundColor: '#111827',
                    color: '#FFFFFF',
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Icon name="Plus" size={13} color="#FFFFFF" />
                  Plan a meeting
                </button>
              </div>

              {/* Table Header */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1.2fr 0.8fr 1fr',
                  gap: 12,
                  padding: '8px 12px',
                  alignItems: 'center',
                }}
              >
                <button type="button" style={colHeaderStyle} onClick={() => toggleSort('title')}>
                  MEETING <span style={{ fontSize: 10 }}>↕</span>
                </button>
                <button type="button" style={colHeaderStyle} onClick={() => toggleSort('project')}>
                  PROJECT <span style={{ fontSize: 10 }}>↕</span>
                </button>
                <button type="button" style={colHeaderStyle} onClick={() => toggleSort('status')}>
                  STATUS <span style={{ fontSize: 10 }}>↕</span>
                </button>
                <button type="button" style={colHeaderStyle} onClick={() => toggleSort('date')}>
                  MEETING DATE/TIME <span style={{ fontSize: 10 }}>↕</span>
                </button>
              </div>

              {sortedMeetings.length === 0 ? (
                <div style={{ padding: '24px 12px', fontSize: 13, color: '#6B7280' }}>
                  No meetings scheduled for this client.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {sortedMeetings.map((m) => {
                    const proj = projects.find((p) => p.id === m.projectId);
                    const statusLabel = m.status ?? (m.agenda.length > 0 ? 'Ready' : 'Needs Agenda');
                    const statusTone =
                      statusLabel === 'Ready' || statusLabel === 'Completed'
                        ? 'blue'
                        : statusLabel === 'Needs Agenda'
                          ? 'orange'
                          : 'neutral';
                    return (
                      <div
                        key={m.id}
                        onClick={() => navigate(`/meetings/${m.id}/agenda`)}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '2fr 1.2fr 0.8fr 1fr',
                          gap: 12,
                          padding: '12px 12px',
                          alignItems: 'center',
                          borderRadius: 10,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>
                          {m.title}
                        </div>
                        <div style={{ fontSize: 12.5, color: '#6B7280' }}>
                          {proj?.name ?? ''}
                        </div>
                        <div>
                          <Badge tone={statusTone}>{statusLabel}</Badge>
                        </div>
                        <div style={{ fontSize: 12.5, color: '#4B5563' }}>
                          {m.date}, {m.time}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* Tab 6: Comms */}
        {detailTab === 'Comms' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {!commsBannerDismissed && (
              <div
                style={{
                  position: 'relative',
                  borderRadius: 12,
                  border: '1px solid #ECECEF',
                  backgroundColor: 'rgba(255, 255, 255, 0.72)',
                  padding: '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 20,
                  overflow: 'hidden',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 520 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="AlertCircle" size={14} color="#4B5563" />
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>Client comms</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: '#4B5563', paddingLeft: 22 }}>
                    Message this client about each project. They read and reply in their portal.
                  </div>
                  <ul style={{ margin: '2px 0 0', paddingLeft: 38, fontSize: 12, lineHeight: '18px', color: '#4B5563' }}>
                    <li>Pick a project to open its conversation.</li>
                    <li>Only people you invite to the portal can see these messages.</li>
                  </ul>
                </div>

                {/* Right mini chat card illustration */}
                <div
                  style={{
                    position: 'relative',
                    width: 148,
                    height: 82,
                    borderRadius: 10,
                    border: '1px solid #E5E7EB',
                    backgroundColor: '#FFFFFF',
                    boxShadow: shadow.subtle,
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                    marginRight: 20,
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <div style={{ width: '58%', height: 8, borderRadius: 4, backgroundColor: '#E5E7EB' }} />
                    <div style={{ alignSelf: 'flex-end', width: '64%', height: 14, borderRadius: 6, backgroundColor: '#2563EB' }} />
                    <div style={{ width: '44%', height: 8, borderRadius: 4, backgroundColor: '#F3F4F6' }} />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid #F3F4F6',
                      paddingTop: 5,
                    }}
                  >
                    <span style={{ width: '65%', height: 6, borderRadius: 3, backgroundColor: '#F3F4F6' }} />
                    <span style={{ width: 8, height: 8, borderRadius: radius.pill, backgroundColor: '#2563EB' }} />
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Dismiss client comms info"
                  onClick={() => setCommsBannerDismissed(true)}
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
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
                  <Icon name="X" size={13} color="#6B7280" />
                </button>
              </div>
            )}

            {clientProjects.length === 0 && clientComms.length === 0 ? (
              <div
                style={{
                  padding: '56px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>
                  No conversations yet
                </div>
                <div style={{ fontSize: 12.5, lineHeight: '18px', color: '#4B5563', maxWidth: 380 }}>
                  Each project gets its own conversation. Add a project for {selectedClient.name} to start one.
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {clientProjects.map((proj) => (
                  <div
                    key={proj.id}
                    onClick={() => navigate(`/projects/${proj.id}`)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: 10,
                      border: '1px solid #ECECEF',
                      backgroundColor: '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{proj.name}</div>
                      <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
                        Open project conversation in portal
                      </div>
                    </div>
                    <Icon name="ChevronRight" size={14} color="#9CA3AF" />
                  </div>
                ))}
                {clientComms.map((u) => (
                  <div
                    key={u.id}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 10,
                      border: '1px solid #ECECEF',
                      backgroundColor: '#FFFFFF',
                    }}
                  >
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{u.subject}</div>
                    <div style={{ fontSize: 12.5, color: '#4B5563', marginTop: 4 }}>{u.body}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 7: Portal */}
        {detailTab === 'Portal' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {!portalBannerDismissed && (
              <div
                style={{
                  position: 'relative',
                  borderRadius: 12,
                  border: '1px solid #ECECEF',
                  backgroundColor: 'rgba(255, 255, 255, 0.72)',
                  padding: '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 20,
                  overflow: 'hidden',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 520 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="AlertCircle" size={14} color="#4B5563" />
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>Client portal</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: '#4B5563', paddingLeft: 22 }}>
                    A private page for this client that you share by link.
                  </div>
                  <ul style={{ margin: '2px 0 0', paddingLeft: 38, fontSize: 12, lineHeight: '18px', color: '#4B5563' }}>
                    <li>Switch on the projects they should see.</li>
                    <li>Invite people by email so they can reply and approve work.</li>
                  </ul>
                </div>

                {/* Right mini portal card illustration */}
                <div
                  style={{
                    position: 'relative',
                    width: 148,
                    height: 82,
                    borderRadius: 10,
                    border: '1px solid #E5E7EB',
                    backgroundColor: '#FFFFFF',
                    boxShadow: shadow.subtle,
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                    marginRight: 20,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 5, height: 5, borderRadius: radius.pill, backgroundColor: '#D1D5DB' }} />
                    <span style={{ width: 5, height: 5, borderRadius: radius.pill, backgroundColor: '#D1D5DB' }} />
                    <span style={{ width: 5, height: 5, borderRadius: radius.pill, backgroundColor: '#D1D5DB' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: '#E5E7EB' }} />
                      <span style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: '#2563EB' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: '#E5E7EB' }} />
                      <span style={{ width: '55%', height: 6, borderRadius: 3, backgroundColor: '#93C5FD' }} />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Dismiss client portal info"
                  onClick={() => setPortalBannerDismissed(true)}
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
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
                  <Icon name="X" size={13} color="#6B7280" />
                </button>
              </div>
            )}

            {/* Bottom Portal Status Bar */}
            <div
              style={{
                borderRadius: 12,
                border: '1px solid #ECECEF',
                backgroundColor: '#FFFFFF',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              {clientPortal && clientPortal.status === 'Live' ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ width: 7, height: 7, borderRadius: radius.pill, backgroundColor: '#16A34A' }} />
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>Portal is on</span>
                    <span style={{ fontSize: 12.5, color: '#6B7280' }}>
                      Active at /client-portal/{clientPortal.slug}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        updatePortal(clientPortal.id, { status: 'Not set up' });
                        addToast('Portal turned off', 'neutral');
                      }}
                    >
                      Turn off
                    </Button>
                    <button
                      type="button"
                      onClick={() => navigate(`/client-portal/${clientPortal.slug}`)}
                      style={{
                        padding: '8px 14px',
                        borderRadius: 9,
                        border: 'none',
                        backgroundColor: '#111827',
                        color: '#FFFFFF',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Open portal
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ width: 7, height: 7, borderRadius: radius.pill, backgroundColor: '#9CA3AF' }} />
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>Portal is off</span>
                    <span style={{ fontSize: 12.5, color: '#6B7280' }}>
                      Turn it on to give {selectedClient.name} one private link to the projects you choose.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (clientPortal) {
                        updatePortal(clientPortal.id, { status: 'Live' });
                        addToast('Client portal turned on', 'success');
                      } else if (clientProjects[0]) {
                        createPortalForProject(clientProjects[0].id);
                      } else {
                        navigate('/portal-home');
                      }
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 9,
                      border: 'none',
                      backgroundColor: '#111827',
                      color: '#FFFFFF',
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Turn on portal
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Tab 8: Activity */}
        {detailTab === 'Activity' && (() => {
          const items: { id: string; icon: Parameters<typeof Icon>[0]['name']; title: string; actor: string; date: string }[] = [
            ...clientProjects.map((p) => ({
              id: `proj-${p.id}`,
              icon: 'FolderOpen' as const,
              title: `Project "${p.name}" created`,
              actor: `by ${userName || 'You'}`,
              date: p.dueDate || selectedClient.addedAt,
            })),
            ...clientMeetings.map((m) => ({
              id: `mtg-${m.id}`,
              icon: 'MessageSquare' as const,
              title: `Meeting "${m.title}" planned`,
              actor: `by ${userName || 'You'}`,
              date: m.date,
            })),
            ...clientResearch.map((r) => ({
              id: `res-${r.id}`,
              icon: 'BookOpen' as const,
              title: `Research "${r.businessName}" started`,
              actor: `by ${userName || 'You'}`,
              date: r.createdAt || selectedClient.addedAt,
            })),
            {
              id: `created-${selectedClient.id}`,
              icon: 'User',
              title: 'Client created',
              actor: `by ${userName || 'You'}`,
              date: selectedClient.addedAt,
            },
          ];

          return (
            <div
              style={{
                borderRadius: 12,
                border: '1px solid #ECECEF',
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
              }}
            >
              {items.map((ev, idx) => (
                <div
                  key={ev.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '14px 18px',
                    borderBottom: idx < items.length - 1 ? '1px solid #F3F4F6' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: radius.pill,
                        backgroundColor: '#F3F4F6',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon name={ev.icon} size={13} color="#6B7280" />
                    </span>
                    <div style={{ fontSize: 13, color: '#111827' }}>
                      <span style={{ fontWeight: 600 }}>{ev.title}</span>{' '}
                      <span style={{ color: '#6B7280' }}>{ev.actor}</span>
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: '#9CA3AF', whiteSpace: 'nowrap' }}>
                    {ev.date}
                  </span>
                </div>
              ))}
            </div>
          );
        })()}

        <ConfirmDialog
          open={Boolean(archiveConfirm)}
          onClose={() => setArchiveConfirm(null)}
          onConfirm={() => {
            if (archiveConfirm) {
              archiveClient(archiveConfirm.id, true);
              navigate('/clients');
            }
          }}
          title={`Archive "${archiveConfirm?.name}"?`}
          description="Archived clients are moved out of the active directory and can be restored anytime."
          confirmLabel="Archive client"
        />
      </div>
    );
  }

  const columns: TableColumn<Client>[] = [
    {
      key: 'name',
      header: 'Client',
      flex: 3,
      minWidth: 180,
      sortable: true,
      sortValue: (c) => c.name,
      render: (c) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar name={c.name} color={c.avatarColor} size={26} />
          <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{c.name}</span>
        </div>
      ),
    },
    {
      key: 'website',
      header: 'Website',
      flex: 2,
      minWidth: 140,
      sortable: true,
      sortValue: (c) => c.website,
      render: (c) => <span style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>{c.website || '—'}</span>,
    },
    {
      key: 'projects',
      header: 'Projects',
      flex: 1,
      minWidth: 80,
      sortable: true,
      sortValue: (c) => projects.filter((p) => p.clientId === c.id).length,
      render: (c) => (
        <Badge tone="neutral">{projects.filter((p) => p.clientId === c.id).length}</Badge>
      ),
    },
    {
      key: 'addedAt',
      header: 'Added',
      flex: 1,
      minWidth: 100,
      sortable: true,
      sortValue: (c) => c.addedAt,
      render: (c) => <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{c.addedAt}</span>,
    },
  ];

  // Clients Index (/clients)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ ...typography.h1, margin: 0 }}>Clients</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Grid / List Toggle */}
          <div style={{ display: 'inline-flex', padding: 3, borderRadius: radius.xs, backgroundColor: 'var(--surface-white)', gap: 2 }}>
            <button
              type="button"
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

          <Button size="sm" variant="secondary" leadingIcon="HelpCircle" onClick={() => setHowItWorksOpen(true)}>
            How Clients work
          </Button>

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
                }}
              >
                <div style={{ padding: '4px 10px', fontSize: 11, fontWeight: 600, color: 'var(--type-40)' }}>
                  SORT BY
                </div>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('custom'); setMoreMenuOpen(false); }}>
                  Custom
                </button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('az'); setMoreMenuOpen(false); }}>
                  Sort A → Z
                </button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('za'); setMoreMenuOpen(false); }}>
                  Sort Z → A
                </button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('recent'); setMoreMenuOpen(false); }}>
                  Recently Created
                </button>
                <button type="button" style={menuItemStyle} onClick={() => { setMoreMenuOpen(false); navigate('/clients/archived'); }}>
                  Archived Clients
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {/* Add New Client dashed card */}
          <Card
            hoverable
            onClick={() => {
              setNewStep('lookup');
              setNewOpen(true);
            }}
            style={{
              cursor: 'pointer',
              border: '1.5px dashed var(--gray6)',
              backgroundColor: 'var(--surface-subtle)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 8,
              minHeight: 180,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="Plus" size={18} color="var(--blue-ribbon)" />
              <span style={{ ...typography.h4 }}>Add New Client</span>
            </div>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
              Another client, another adventure
            </p>
          </Card>

          {activeClients.map((c) => (
            <Card
              key={c.id}
              hoverable
              padding={0}
              onClick={() => navigate(`/clients/${c.id}`)}
              style={{ cursor: 'pointer', overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 180 }}
            >
              <div
                style={{
                  height: 82,
                  backgroundColor: c.avatarColor,
                  opacity: 0.88,
                }}
              />
              <div style={{ padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <Avatar name={c.name} color={c.avatarColor} size={30} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ ...typography.bodyMedium, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.name}
                    </div>
                    <div style={{ ...typography.captionSmall }}>{c.website}</div>
                  </div>
                </div>
                <div style={{ position: 'relative' }}>
                  <IconButton
                    icon="MoreHorizontal"
                    label="Client card actions"
                    size={28}
                    iconSize={15}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardMenuId(cardMenuId === c.id ? null : c.id);
                    }}
                  />
                  {cardMenuId === c.id && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'absolute',
                        bottom: 32,
                        right: 0,
                        zIndex: 50,
                        width: 165,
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
                          setEditCardClientId(c.id);
                          setCardMenuId(null);
                        }}
                      >
                        Edit Client Card
                      </button>
                      <button
                        type="button"
                        style={menuItemStyle}
                        onClick={() => {
                          setRenameClientId(c.id);
                          setRenameValue(c.name);
                          setCardMenuId(null);
                        }}
                      >
                        Rename Client
                      </button>
                      <button
                        type="button"
                        style={{ ...menuItemStyle, color: 'var(--red)' }}
                        onClick={() => {
                          archiveClient(c.id, true);
                          setCardMenuId(null);
                        }}
                      >
                        Archive Client
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Button
              size="sm"
              leadingIcon="Plus"
              onClick={() => {
                setNewStep('lookup');
                setNewOpen(true);
              }}
            >
              New Client
            </Button>
          </div>
          <Card padding={12}>
            <Table
              data={activeClients}
              columns={columns}
              keyExtractor={(c) => c.id}
              onRowClick={(c) => navigate(`/clients/${c.id}`)}
            />
          </Card>
        </div>
      )}

      {/* New Client 2-Step Modal */}
      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title={newStep === 'lookup' ? 'New Client' : 'Manually Add Client'}
        maxWidth={480}
      >
        {newStep === 'lookup' ? (
          <form onSubmit={handleCreateLookup} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input
              label="Client Website"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Search company name or enter URL ..."
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Button type="button" variant="ghost" onClick={() => setNewStep('manual')}>
                Manually Add
              </Button>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="button" variant="secondary" onClick={() => setNewOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!lookupInput.trim()}>
                  Add
                </Button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreateManual} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Input label="Client name *" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Website (optional)" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="example.com" />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button type="button" variant="secondary" onClick={() => setNewOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                Add Client
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Edit Client Card Modal */}
      <Modal
        open={Boolean(editCardClient)}
        onClose={() => setEditCardClientId(null)}
        title="Edit Client Card"
        maxWidth={500}
        footer={<Button onClick={() => setEditCardClientId(null)}>Done</Button>}
      >
        {editCardClient && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Card padding={0} style={{ overflow: 'hidden', border: '1px solid var(--hairline)' }}>
              <div style={{ height: 72, backgroundColor: editCardClient.avatarColor }} />
              <div style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar name={editCardClient.name} color={editCardClient.avatarColor} size={28} />
                <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{editCardClient.name}</span>
              </div>
            </Card>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 600 }}>
              <input
                type="color"
                value={editCardClient.avatarColor}
                onChange={(e) => updateClient(editCardClient.id, { avatarColor: e.target.value })}
                style={{ width: 32, height: 32 }}
              />
              Card background colour ({editCardClient.avatarColor})
            </label>
          </div>
        )}
      </Modal>

      {/* Rename Client Modal */}
      <Modal
        open={Boolean(renameClientId)}
        onClose={() => setRenameClientId(null)}
        title="Rename"
        maxWidth={400}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRenameClientId(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (renameClientId && renameValue.trim()) {
                  updateClient(renameClientId, { name: renameValue.trim() });
                  setRenameClientId(null);
                }
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Input label="Client name" value={renameValue} onChange={(e) => setRenameValue(e.target.value)} />
      </Modal>

      {/* How Clients Work Modal */}
      <Modal
        open={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
        title="How Clients work"
        maxWidth={460}
        footer={<Button onClick={() => setHowItWorksOpen(false)}>Close video</Button>}
      >
        <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: 0 }}>
          Add a client from just their website. Each client keeps their brand kit, research, projects, meetings, portal, and activity in one connected workspace.
        </p>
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
