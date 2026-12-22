import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { Icon } from '../components/icons/Icon';
import { typography } from '../theme/typography';
import { radius } from '../theme/tokens';

const LEARN_MODULES = [
  { label: 'Leads', route: '/leads', desc: 'Track every enquiry to a signed client' },
  { label: 'Research', route: '/research', desc: 'Background brand & competitor reports' },
  { label: 'Meetings', route: '/meetings', desc: 'Agendas before, notes during, recaps after' },
  { label: 'Proposals', route: '/proposals', desc: 'Branded proposals with open tracking & e-sign' },
  { label: 'Projects', route: '/projects', desc: 'Kanban, milestones, files & tasks' },
  { label: 'Planner', route: '/planner', desc: 'Weekly schedule alongside your calendar' },
  { label: 'Time Tracking', route: '/time', desc: 'Timer & inline weekly timesheet' },
  { label: 'Invoices', route: '/invoices', desc: '20 invoice templates & recurring billing' },
  { label: 'Co-worker', route: '/agent', desc: 'Mocha AI teammate connected to live data' },
  { label: 'Clients', route: '/clients', desc: 'Client directory, brand kits & portals' },
  { label: 'Client Portals', route: '/client-portal', desc: 'Share work and get client sign-off in one link' },
  { label: 'Client Updates', route: '/client-updates', desc: 'Draft polished updates in seconds' },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const userName = useAppStore((s) => s.userName);
  const preferredName = useAppStore((s) => s.preferredName);
  const clients = useAppStore((s) => s.clients).filter((c) => !c.archived);
  const projects = useAppStore((s) => s.projects).filter((p) => !p.archived);
  const tasks = useAppStore((s) => s.tasks);
  const proposals = useAppStore((s) => s.proposals).filter((p) => !p.archived);
  const portals = useAppStore((s) => s.clientPortals);

  const [hideLearn, setHideLearn] = useState(false);
  const [activeLearnIdx, setActiveLearnIdx] = useState(0);

  const displayName = preferredName || userName;
  const waitingCount = portals.reduce(
    (sum, cp) =>
      sum +
      (cp.deliverables ?? []).filter((d) => d.status === 'Pending').length +
      (cp.requests ?? []).filter((r) => r.status === 'Pending').length,
    0
  );
  const upcomingTasks = tasks.filter((t) => t.status !== 'Done').slice(0, 3);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Greeting */}
      <header style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Avatar name={displayName} color="#1C64F5" size={40} />
        <div>
          <h1 style={{ ...typography.h1, margin: 0 }}>Hello {displayName} 👋</h1>
          <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '4px 0 0' }}>
            You&apos;re off to a great start. Here&apos;s where things stand.
          </p>
        </div>
      </header>

      {/* Suggested next steps */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ ...typography.labelSmall, color: 'var(--type-60)' }}>Suggested next steps</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          {[
            { title: 'Invite your Team', cta: 'Invite Teammate', icon: 'Users' as const, route: '/settings/teams' },
            { title: 'Add another Project', cta: 'New Project', icon: 'FolderOpen' as const, route: '/projects' },
            { title: 'Set up the Client Portal', cta: 'Open Client Portal', icon: 'Globe' as const, route: '/client-portal' },
            { title: 'Plan your week', cta: 'Open Planner', icon: 'Calendar' as const, route: '/planner' },
          ].map((step) => (
            <Card key={step.title} hoverable padding={16} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name={step.icon} size={16} color="var(--blue-ribbon)" />
                <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{step.title}</span>
              </div>
              <div>
                <Button size="sm" variant="secondary" onClick={() => navigate(step.route)}>
                  {step.cta}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        {/* Waiting on you */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ ...typography.h4, margin: 0 }}>Waiting on you</h3>
              <Badge tone="neutral">{waitingCount}</Badge>
            </div>
            <Button size="sm" variant="ghost" onClick={() => navigate('/client-portal')}>
              View all ›
            </Button>
          </div>
          {waitingCount === 0 ? (
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
              Nothing waiting on you right now.
            </p>
          ) : (
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
              {waitingCount} client portal items need review or follow-up.
            </p>
          )}
        </Card>

        {/* Upcoming */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ ...typography.h4, margin: 0 }}>Upcoming</h3>
            <Button size="sm" variant="ghost" onClick={() => navigate('/planner')}>
              Planner ›
            </Button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {upcomingTasks.map((t) => (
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
                <span style={{ ...typography.bodySmall, fontWeight: 600 }}>{t.title}</span>
                <span style={{ ...typography.captionSmall }}>{t.dueDate}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Proposals */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ ...typography.h4, margin: 0 }}>Proposals</h3>
            <Button size="sm" variant="ghost" onClick={() => navigate('/proposals')}>
              All ›
            </Button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {proposals.slice(0, 3).map((pr) => {
              const client = clients.find((c) => c.id === pr.clientId);
              const total = pr.services.reduce((s, x) => s + x.price, 0);
              return (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => navigate('/proposals')}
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
                  <div>
                    <div style={{ ...typography.bodySmall, fontWeight: 600 }}>{pr.title}</div>
                    <div style={{ ...typography.captionSmall }}>{client?.name} · ${total.toLocaleString()}</div>
                  </div>
                  <Badge tone={pr.status === 'Signed' ? 'green' : pr.status === 'Opened' ? 'lime' : 'blue'}>
                    {pr.status}
                  </Badge>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Recent projects */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ ...typography.h4, margin: 0 }}>Recent projects</h3>
            <Button size="sm" variant="ghost" onClick={() => navigate('/projects')}>
              View All
            </Button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {projects.slice(0, 3).map((p) => {
              const client = clients.find((c) => c.id === p.clientId);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate(`/projects/${p.id}`)}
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
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={client?.name ?? p.name} color={client?.avatarColor ?? p.statusColor} size={22} />
                    <span style={{ ...typography.bodySmall, fontWeight: 600 }}>{p.name}</span>
                  </span>
                  <Badge tone="blue">{p.status}</Badge>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Learn MonoDesk */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: hideLearn ? 0 : 12 }}>
          <h3 style={{ ...typography.h4, margin: 0 }}>Learn MonoDesk</h3>
          <Button size="sm" variant="ghost" onClick={() => setHideLearn((v) => !v)}>
            {hideLearn ? 'Show' : 'Hide'}
          </Button>
        </div>
        {!hideLearn && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 14, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ ...typography.h4 }}>{LEARN_MODULES[activeLearnIdx].label}</div>
                <div style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>
                  {LEARN_MODULES[activeLearnIdx].desc}
                </div>
              </div>
              <Button size="sm" onClick={() => navigate(LEARN_MODULES[activeLearnIdx].route)}>
                Open {LEARN_MODULES[activeLearnIdx].label}
              </Button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {LEARN_MODULES.map((m, idx) => (
                <Button
                  key={m.label}
                  size="sm"
                  variant={activeLearnIdx === idx ? 'primary' : 'secondary'}
                  onClick={() => setActiveLearnIdx(idx)}
                >
                  {m.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
