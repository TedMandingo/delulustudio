import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { typography } from '../theme/typography';
import { radius } from '../theme/tokens';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const clients = useAppStore((s) => s.clients).filter((c) => !c.archived);
  const projects = useAppStore((s) => s.projects).filter((p) => !p.archived);
  const tasks = useAppStore((s) => s.tasks);
  const leads = useAppStore((s) => s.leads).filter((l) => !l.archived);
  const meetings = useAppStore((s) => s.meetings).filter((m) => !m.archived);

  const uniqueLabels = Array.from(new Set(tasks.flatMap((t) => t.labels)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <header>
        <p style={{ ...typography.caption, margin: '0 0 6px' }}>Workspace overview</p>
        <h1 style={{ ...typography.h1, margin: 0 }}>Dashboard</h1>
      </header>

      {/* Top KPI summary row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        <Card hoverable onClick={() => navigate('/clients')} style={{ cursor: 'pointer' }}>
          <span style={{ ...typography.caption }}>Clients</span>
          <div style={{ ...typography.h2, marginTop: 6 }}>{clients.length}</div>
        </Card>
        <Card hoverable onClick={() => navigate('/projects')} style={{ cursor: 'pointer' }}>
          <span style={{ ...typography.caption }}>Projects</span>
          <div style={{ ...typography.h2, marginTop: 6 }}>{projects.length}</div>
        </Card>
        <Card hoverable onClick={() => navigate('/projects')} style={{ cursor: 'pointer' }}>
          <span style={{ ...typography.caption }}>Tasks</span>
          <div style={{ ...typography.h2, marginTop: 6 }}>{tasks.length}</div>
        </Card>
        <Card hoverable onClick={() => navigate('/leads')} style={{ cursor: 'pointer' }}>
          <span style={{ ...typography.caption }}>Pipeline</span>
          <div style={{ ...typography.h2, marginTop: 6 }}>
            ${leads.reduce((s, l) => s + l.value, 0).toLocaleString()}
          </div>
        </Card>
      </div>

      {/* Grouped Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        {/* Leads */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <h3 style={{ ...typography.h4, margin: 0 }}>Leads</h3>
              <span style={{ ...typography.caption }}>New leads and stage changes</span>
            </div>
            <Badge tone="blue">{leads.length}</Badge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {leads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => navigate('/leads')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  border: 'none',
                  borderRadius: radius.xs,
                  backgroundColor: 'var(--surface-tint)',
                  color: 'var(--type)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ ...typography.bodyMedium }}>{lead.name}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Badge tone={lead.stage === 'Won' ? 'green' : 'neutral'}>{lead.stage}</Badge>
                  <span style={{ ...typography.monoSmall }}>${lead.value.toLocaleString()}</span>
                </span>
              </button>
            ))}
          </div>
        </Card>

        {/* Clients & Projects */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <h3 style={{ ...typography.h4, margin: 0 }}>Clients &amp; Projects</h3>
              <span style={{ ...typography.caption }}>Active client engagements</span>
            </div>
            <Badge tone="neutral">{clients.length}</Badge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {clients.map((client) => {
              const count = projects.filter((p) => p.clientId === client.id).length;
              return (
                <button
                  key={client.id}
                  type="button"
                  onClick={() => navigate('/clients')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    border: 'none',
                    borderRadius: radius.xs,
                    backgroundColor: 'var(--surface-tint)',
                    color: 'var(--type)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={client.name} color={client.avatarColor} size={22} />
                    <span style={{ ...typography.bodyMedium }}>{client.name}</span>
                  </span>
                  <span style={{ ...typography.monoSmall, color: 'var(--type-60)' }}>
                    {count} {count === 1 ? 'project' : 'projects'}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Tasks */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ ...typography.h4, margin: 0 }}>Tasks</h3>
            <Badge tone="neutral">{tasks.length}</Badge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {tasks.slice(0, 5).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(`/projects/${t.projectId}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  border: 'none',
                  borderRadius: radius.xs,
                  backgroundColor: 'var(--surface-tint)',
                  color: 'var(--type)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ ...typography.bodyMedium, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '65%' }}>
                  {t.title}
                </span>
                <Badge tone={t.status === 'Done' ? 'green' : t.status === 'Review' ? 'orange' : 'blue'}>
                  {t.status}
                </Badge>
              </button>
            ))}
          </div>
        </Card>

        {/* Labels & Schedule */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ ...typography.h4, margin: 0 }}>Labels &amp; Schedule</h3>
            <Badge tone="neutral">{uniqueLabels.length} labels</Badge>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
            {uniqueLabels.map((lbl) => (
              <Badge key={lbl} tone="neutral">
                {lbl}
              </Badge>
            ))}
          </div>
          <div style={{ ...typography.labelSmall, color: 'var(--type-60)', marginBottom: 8 }}>
            Upcoming Schedule
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {meetings.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => navigate(`/meetings/${m.id}/agenda`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  border: 'none',
                  borderRadius: radius.xs,
                  backgroundColor: 'var(--surface-tint)',
                  color: 'var(--type)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ ...typography.bodyMedium }}>{m.title}</span>
                <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                  {m.date} · {m.time}
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
