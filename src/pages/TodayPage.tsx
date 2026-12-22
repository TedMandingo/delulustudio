import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/icons/Icon';
import { Avatar } from '../components/ui/Avatar';
import { typography } from '../theme/typography';
import { radius } from '../theme/tokens';

function CollapsibleSection({
  title,
  meta,
  defaultOpen = true,
  children,
}: {
  title: string;
  meta: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          border: 'none',
          background: 'none',
          padding: '4px 0',
          cursor: 'pointer',
          color: 'var(--type)',
          textAlign: 'left',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon
            name={open ? 'ChevronDown' : 'ChevronRight'}
            size={16}
            color="var(--type-60)"
          />
          <span style={{ ...typography.h4 }}>{title}</span>
        </span>
        <span style={{ ...typography.caption }}>{meta}</span>
      </button>
      {open && children}
    </section>
  );
}

export const TodayPage: React.FC = () => {
  const navigate = useNavigate();
  const todayEnabled = useAppStore((s) => s.features.today);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const userName = useAppStore((s) => s.userName);
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const clients = useAppStore((s) => s.clients);
  const activity = useAppStore((s) => s.activity);
  const meetings = useAppStore((s) => s.meetings);
  const startTimer = useAppStore((s) => s.startTimer);
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);

  if (!todayEnabled) {
    return (
      <Card style={{ textAlign: 'center', padding: '56px 24px', maxWidth: 480, margin: '48px auto' }}>
        <h2 style={{ ...typography.h2, margin: '0 0 8px' }}>Today</h2>
        <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 0 20px' }}>
          Today is off by default. Turn it on to see a daily brief of what needs your attention.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Button onClick={() => toggleFeature('today')}>Turn on</Button>
          <Button variant="ghost" onClick={() => navigate('/settings/features')}>
            Choosing which features show
          </Button>
        </div>
      </Card>
    );
  }

  const focusTask = tasks.find((t) => t.isTodayFocus) ?? tasks[0];
  const dueToday = tasks.filter((t) => t.dueDate === 'Today');
  const scheduled = tasks.filter((t) => t.scheduledTime);

  const getClientForProject = (projectId: string) => {
    const proj = projects.find((p) => p.id === projectId);
    return clients.find((c) => c.id === proj?.clientId);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>Tuesday, December 8</p>
          <h1 style={{ ...typography.h1, margin: 0 }}>Good afternoon, {userName}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" leadingIcon="Bot" onClick={() => navigate('/agent')}>
            Ask Co-worker
          </Button>
          <Button leadingIcon="Plus" onClick={() => navigate('/projects')}>
            New task
          </Button>
        </div>
      </header>

      {/* 1. The one thing worth pushing forward */}
      <CollapsibleSection title="The one thing worth pushing forward" meta="Primary focus">
        {focusTask ? (
          <Card
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
              backgroundColor: 'var(--surface-white)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: radius.pill,
                  backgroundColor: 'var(--highlighter)',
                  border: '2px solid #161616',
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Badge tone="lime">Focus</Badge>
                  <span style={{ ...typography.caption }}>
                    {getClientForProject(focusTask.projectId)?.name ?? 'Studio'}
                  </span>
                </div>
                <div style={{ ...typography.h4 }}>{focusTask.title}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Button
                size="sm"
                variant="secondary"
                leadingIcon="Play"
                onClick={() => startTimer(focusTask.id)}
              >
                Start timer
              </Button>
              <Button
                size="sm"
                onClick={() => updateTaskStatus(focusTask.id, 'Done')}
              >
                Mark done
              </Button>
            </div>
          </Card>
        ) : (
          <Card>
            <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: 0 }}>
              No focus task pinned for today.
            </p>
          </Card>
        )}
      </CollapsibleSection>

      {/* 2. What's due today */}
      <CollapsibleSection title="What's due today" meta={`${dueToday.length} items`}>
        <Card padding={8}>
          {dueToday.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--type-60)' }}>
              All caught up for today!
            </div>
          ) : (
            dueToday.map((task) => {
              const client = getClientForProject(task.projectId);
              return (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: radius.lg,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <Avatar name={client?.name ?? 'S'} color={client?.avatarColor} size={22} />
                    <span style={{ ...typography.bodyMedium, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.title}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <Badge tone={task.status === 'Done' ? 'green' : 'blue'}>{task.status}</Badge>
                    <Button size="sm" variant="ghost" leadingIcon="Play" onClick={() => startTimer(task.id)}>
                      Timer
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </Card>
      </CollapsibleSection>

      {/* 3. What happened while you were away */}
      <CollapsibleSection title="What happened while you were away" meta={`${activity.length} updates`}>
        <Card padding={8}>
          {activity.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => navigate(ev.route)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                padding: '10px 12px',
                border: 'none',
                borderRadius: radius.lg,
                backgroundColor: 'transparent',
                color: 'var(--type)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span style={{ ...typography.bodyMedium }}>{ev.text}</span>
              <span style={{ ...typography.monoXs, color: 'var(--type-40)' }}>{ev.timeAgo}</span>
            </button>
          ))}
        </Card>
      </CollapsibleSection>

      {/* 4. The shape of your day */}
      <CollapsibleSection
        title="The shape of your day"
        meta={`${scheduled.length + meetings.length} blocks`}
      >
        <Card padding={16}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {scheduled.map((t) => (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '8px 12px',
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-tint)',
                }}
              >
                <span style={{ ...typography.monoSmall, color: 'var(--blue-ribbon)', width: 52 }}>
                  {t.scheduledTime}
                </span>
                <span style={{ ...typography.bodyMedium, flex: 1 }}>{t.title}</span>
                <Badge tone="neutral">{Math.round(t.trackedMinutes / 60 * 10) / 10}h</Badge>
              </div>
            ))}
            {meetings.slice(0, 1).map((m) => (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '8px 12px',
                  borderRadius: radius.lg,
                  backgroundColor: 'rgba(28, 100, 245, 0.08)',
                }}
              >
                <span style={{ ...typography.monoSmall, color: 'var(--blue-ribbon)', width: 52 }}>
                  {m.time}
                </span>
                <span style={{ ...typography.bodyMedium, flex: 1 }}>Meeting: {m.title}</span>
                <Button size="sm" variant="ghost" onClick={() => navigate(`/meetings/${m.id}/agenda`)}>
                  Agenda
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </CollapsibleSection>
    </div>
  );
};
