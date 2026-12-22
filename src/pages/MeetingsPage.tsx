import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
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
import { typography } from '../theme/typography';
import { radius, shadow } from '../theme/tokens';
import type { Meeting } from '../types/monodesk';

export const MeetingsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const isArchivedView = location.pathname.endsWith('/archived');

  const enabled = useAppStore((s) => s.features.meetings);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const meetings = useAppStore((s) => s.meetings);
  const clients = useAppStore((s) => s.clients);
  const addMeeting = useAppStore((s) => s.addMeeting);
  const updateMeeting = useAppStore((s) => s.updateMeeting);
  const addToast = useAppStore((s) => s.addToast);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'recent' | 'az' | 'za'>('recent');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState(clients[0]?.id ?? 'c1');
  const [date, setDate] = useState('2026-12-10');
  const [time, setTime] = useState('11:00');
  const [duration, setDuration] = useState('30 mins');

  // Detail stage stepper
  const [stage, setStage] = useState<'1 Draft' | '2 Host' | '3 Recap'>('1 Draft');
  const [newSection, setNewSection] = useState('');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Meetings"
        description="Plan meeting agendas, capture answers and keep the recap."
        onEnable={() => toggleFeature('meetings')}
      />
    );
  }

  const activeMeetings = useMemo(() => {
    const base = meetings.filter((m) => !m.archived);
    if (sortBy === 'az') return [...base].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'za') return [...base].sort((a, b) => b.title.localeCompare(a.title));
    return base;
  }, [meetings, sortBy]);

  const archivedMeetings = meetings.filter((m) => m.archived);
  const activeMeeting = id ? meetings.find((m) => m.id === id) : undefined;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addMeeting({
      title: title.trim(),
      clientId,
      date,
      time: `${time} (${duration})`,
      agenda: ['Review current milestones', 'Confirm next deliverables'],
      notes: '',
      recap: '',
    });
    setTitle('');
    setNewOpen(false);
  };

  // Archived view
  if (isArchivedView) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <IconButton icon="ArrowLeft" label="Back to Meetings" onClick={() => navigate('/meetings')} />
            <h1 style={{ ...typography.h1, margin: 0 }}>Archived Meetings</h1>
          </div>
          <Button size="sm" onClick={() => navigate('/meetings')}>View Active Meetings</Button>
        </header>
        {archivedMeetings.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: '56px 24px' }}>
            <h3 style={{ ...typography.h4, margin: '0 0 6px' }}>No archived meetings</h3>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '0 0 16px' }}>
              Archived meetings will appear here.
            </p>
            <Button onClick={() => navigate('/meetings')}>View Active Meetings</Button>
          </Card>
        ) : (
          <Card padding={12}>
            {archivedMeetings.map((m) => (
              <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', marginBottom: 6 }}>
                <span style={{ ...typography.bodyMedium }}>{m.title}</span>
                <Button size="sm" variant="secondary" onClick={() => updateMeeting(m.id, { archived: false })}>
                  Unarchive
                </Button>
              </div>
            ))}
          </Card>
        )}
      </div>
    );
  }

  // Meeting Detail View (/meetings/:id/agenda)
  if (activeMeeting) {
    const client = clients.find((c) => c.id === activeMeeting.clientId);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 880, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <Button variant="ghost" size="sm" leadingIcon="ArrowLeft" onClick={() => navigate('/meetings')}>
            Back to meetings
          </Button>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['1 Draft', '2 Host', '3 Recap'] as const).map((st) => (
              <Button
                key={st}
                size="sm"
                variant={stage === st ? 'primary' : 'secondary'}
                onClick={() => setStage(st)}
              >
                {st}
              </Button>
            ))}
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              updateMeeting(activeMeeting.id, { archived: true });
              addToast('Meeting archived');
              navigate('/meetings');
            }}
          >
            Archive
          </Button>
        </div>

        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h1 style={{ ...typography.h2, margin: 0 }}>{activeMeeting.title}</h1>
            <span style={{ ...typography.caption }}>
              {client?.name} · {activeMeeting.date} at {activeMeeting.time}
            </span>
          </div>

          {stage === '1 Draft' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ ...typography.labelSmall }}>Agenda Sections</div>
              {activeMeeting.agenda.map((item, idx) => (
                <div key={idx} style={{ padding: '10px 12px', borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', ...typography.bodyMedium }}>
                  {idx + 1}. {item}
                </div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSection.trim()) return;
                  updateMeeting(activeMeeting.id, { agenda: [...activeMeeting.agenda, newSection.trim()] });
                  setNewSection('');
                }}
                style={{ display: 'flex', gap: 8 }}
              >
                <Input value={newSection} onChange={(e) => setNewSection(e.target.value)} placeholder="Add agenda section…" />
                <Button type="submit" variant="secondary">Add section</Button>
              </form>
            </div>
          )}

          {stage === '2 Host' && (
            <Textarea
              label="Notes captured during meeting"
              value={activeMeeting.notes}
              onChange={(e) => updateMeeting(activeMeeting.id, { notes: e.target.value })}
              placeholder="Capture decisions and action items…"
              style={{ minHeight: 160 }}
            />
          )}

          {stage === '3 Recap' && (
            <Textarea
              label="Meeting recap"
              value={activeMeeting.recap}
              onChange={(e) => updateMeeting(activeMeeting.id, { recap: e.target.value })}
              placeholder="Summarize next steps to share with the client…"
              style={{ minHeight: 160 }}
            />
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button size="sm" variant="secondary" leadingIcon="Download" onClick={() => window.print()}>
              Export
            </Button>
            <Button size="sm" onClick={() => addToast('Meeting saved', 'success')}>
              Save meeting
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const columns: TableColumn<Meeting>[] = [
    {
      key: 'title',
      header: 'Meeting',
      flex: 2.5,
      minWidth: 180,
      sortable: true,
      sortValue: (m) => m.title,
      render: (m) => <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{m.title}</span>,
    },
    {
      key: 'client',
      header: 'Client',
      flex: 1.5,
      minWidth: 130,
      sortable: true,
      sortValue: (m) => clients.find((c) => c.id === m.clientId)?.name ?? '',
      render: (m) => <span style={{ ...typography.bodySmall }}>{clients.find((c) => c.id === m.clientId)?.name}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      flex: 1,
      minWidth: 90,
      render: (m) => <Badge tone={m.recap ? 'green' : 'blue'}>{m.recap ? 'Recap ready' : 'Ready'}</Badge>,
    },
    {
      key: 'date',
      header: 'When',
      flex: 1.5,
      minWidth: 130,
      sortable: true,
      sortValue: (m) => m.date,
      render: (m) => <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{m.date} · {m.time}</span>,
    },
  ];

  // Meetings Index (/meetings)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ ...typography.h1, margin: 0 }}>Meetings</h1>
          <p style={{ ...typography.caption, margin: '4px 0 0' }}>
            Agenda before · Notes during · Recap after
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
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

          <Button variant="secondary" size="sm" onClick={() => navigate('/settings/discovery/meeting-host')}>
            Meeting host
          </Button>

          <div style={{ position: 'relative' }}>
            <IconButton icon="MoreHorizontal" label="Sort and more" onClick={() => setMoreMenuOpen((o) => !o)} />
            {moreMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 40,
                  right: 0,
                  zIndex: 60,
                  width: 180,
                  padding: 6,
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-white)',
                  boxShadow: shadow.elevated,
                  border: '1px solid var(--hairline)',
                }}
              >
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('az'); setMoreMenuOpen(false); }}>Sort A → Z</button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('za'); setMoreMenuOpen(false); }}>Sort Z → A</button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('recent'); setMoreMenuOpen(false); }}>Recently Created</button>
                <button type="button" style={menuItemStyle} onClick={() => { setMoreMenuOpen(false); navigate('/meetings/archived'); }}>View Archived</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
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
              alignItems: 'center',
              gap: 8,
              minHeight: 150,
            }}
          >
            <Icon name="Plus" size={20} color="var(--blue-ribbon)" />
            <span style={{ ...typography.h4 }}>Plan a meeting</span>
          </Card>

          {activeMeetings.map((m) => {
            const client = clients.find((c) => c.id === m.clientId);
            return (
              <Card
                key={m.id}
                hoverable
                onClick={() => navigate(`/meetings/${m.id}/agenda`)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12, minHeight: 150 }}
              >
                <Badge tone={m.recap ? 'green' : 'blue'}>{m.recap ? 'Recap ready' : 'Ready'}</Badge>
                <div>
                  <div style={{ ...typography.h4 }}>{m.title}</div>
                  <div style={{ ...typography.captionSmall, marginTop: 2 }}>{client?.name}</div>
                </div>
                <div style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{m.date} · {m.time}</div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card padding={12}>
          <Table
            data={activeMeetings}
            columns={columns}
            keyExtractor={(m) => m.id}
            onRowClick={(m) => navigate(`/meetings/${m.id}/agenda`)}
          />
        </Card>
      )}

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Plan a new meeting" maxWidth={480}>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Select
            label="Client*"
            value={clientId}
            onChange={setClientId}
            options={clients.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Input
            label="What is this meeting about?*"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Packaging press check"
            required
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Input label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 6 }}>Duration</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {['30 mins', '60 mins', '90 mins'].map((d) => (
                <Button key={d} type="button" size="sm" variant={duration === d ? 'primary' : 'secondary'} onClick={() => setDuration(d)}>
                  {d}
                </Button>
              ))}
            </div>
          </div>
          <Button type="submit">Draft the agenda</Button>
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
