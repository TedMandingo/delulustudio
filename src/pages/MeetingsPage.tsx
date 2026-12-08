import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { typography } from '../theme/typography';
import { radius } from '../theme/tokens';

export const MeetingsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const enabled = useAppStore((s) => s.features.meetings);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const meetings = useAppStore((s) => s.meetings).filter((m) => !m.archived);
  const clients = useAppStore((s) => s.clients);
  const addMeeting = useAppStore((s) => s.addMeeting);
  const updateMeeting = useAppStore((s) => s.updateMeeting);
  const addToast = useAppStore((s) => s.addToast);

  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState(clients[0]?.id ?? 'c1');
  const [date, setDate] = useState('2026-12-10');
  const [time, setTime] = useState('11:00');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Meetings"
        description="Draft structured agendas before calls, capture notes during, and publish crisp recaps after."
        onEnable={() => toggleFeature('meetings')}
      />
    );
  }

  const activeMeeting = id ? meetings.find((m) => m.id === id) : meetings[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addMeeting({
      title: title.trim(),
      clientId,
      date,
      time,
      agenda: ['Review current milestones', 'Confirm next deliverables'],
      notes: '',
      recap: '',
    });
    setTitle('');
    setNewOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>Agenda before · Notes during · Recap after</p>
          <h1 style={{ ...typography.h1, margin: 0 }}>Meetings</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" size="sm" onClick={() => navigate('/settings/discovery/meeting-host')}>
            Meeting host settings
          </Button>
          <Button size="sm" leadingIcon="Plus" onClick={() => setNewOpen(true)}>
            Schedule meeting
          </Button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 300px) 1fr', gap: 16 }}>
        <Card padding={10} style={{ display: 'flex', flexDirection: 'column', gap: 6, height: 'fit-content' }}>
          {meetings.map((m) => {
            const client = clients.find((c) => c.id === m.clientId);
            const isSel = m.id === activeMeeting?.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => navigate(`/meetings/${m.id}/agenda`)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                  padding: '10px 12px',
                  borderRadius: radius.lg,
                  border: 'none',
                  backgroundColor: isSel ? 'var(--active-nav-bg)' : 'transparent',
                  color: isSel ? 'var(--blue-ribbon)' : 'var(--type)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{m.title}</span>
                <span style={{ ...typography.captionSmall }}>
                  {client?.name} · {m.date} {m.time}
                </span>
              </button>
            );
          })}
        </Card>

        {activeMeeting && (
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <h2 style={{ ...typography.h3, margin: 0 }}>{activeMeeting.title}</h2>
              <span style={{ ...typography.caption }}>
                {clients.find((c) => c.id === activeMeeting.clientId)?.name} · {activeMeeting.date} at {activeMeeting.time}
              </span>
            </div>

            <div>
              <div style={{ ...typography.labelSmall, marginBottom: 8 }}>1. Agenda (Before)</div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {activeMeeting.agenda.map((item, idx) => (
                  <li key={idx} style={{ ...typography.bodyMedium }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <Textarea
              label="2. Notes (During)"
              value={activeMeeting.notes}
              onChange={(e) => updateMeeting(activeMeeting.id, { notes: e.target.value })}
              placeholder="Capture decisions and action items…"
            />

            <Textarea
              label="3. Recap (After)"
              value={activeMeeting.recap}
              onChange={(e) => updateMeeting(activeMeeting.id, { recap: e.target.value })}
              placeholder="Summarize next steps to share with the client…"
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button size="sm" onClick={() => addToast('Meeting notes & recap saved', 'success')}>
                Save meeting
              </Button>
            </div>
          </Card>
        )}
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Schedule Meeting">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Input label="Meeting title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Select
            label="Client"
            value={clientId}
            onChange={setClientId}
            options={clients.map((c) => ({ value: c.id, label: c.name }))}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Input label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <Button type="submit">Schedule</Button>
        </form>
      </Modal>
    </div>
  );
};
