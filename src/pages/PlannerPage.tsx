import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { Avatar } from '../components/ui/Avatar';
import { Icon } from '../components/icons/Icon';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { WeekDay } from '../types/monodesk';

const DAYS: WeekDay[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const formatHours = (mins: number) => {
  if (!mins) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}` : `${h}h`;
};

export const PlannerPage: React.FC = () => {
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const clients = useAppStore((s) => s.clients);
  const setTaskPlannedDay = useAppStore((s) => s.setTaskPlannedDay);

  const [clientFilter, setClientFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [labelFilter, setLabelFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  const allLabels = useMemo(() => Array.from(new Set(tasks.flatMap((t) => t.labels))), [tasks]);
  const allAssignees = useMemo(() => Array.from(new Set(tasks.map((t) => t.assignee))), [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const proj = projects.find((p) => p.id === t.projectId);
      if (clientFilter && proj?.clientId !== clientFilter) return false;
      if (projectFilter && t.projectId !== projectFilter) return false;
      if (labelFilter && !t.labels.includes(labelFilter)) return false;
      if (assigneeFilter && t.assignee !== assigneeFilter) return false;
      return true;
    });
  }, [tasks, projects, clientFilter, projectFilter, labelFilter, assigneeFilter]);

  const activeChips = [
    clientFilter && { key: 'client', label: `Client: ${clients.find((c) => c.id === clientFilter)?.name}`, clear: () => setClientFilter('') },
    projectFilter && { key: 'project', label: `Project: ${projects.find((p) => p.id === projectFilter)?.name}`, clear: () => setProjectFilter('') },
    labelFilter && { key: 'label', label: `Label: ${labelFilter}`, clear: () => setLabelFilter('') },
    assigneeFilter && { key: 'assignee', label: `Assignee: ${assigneeFilter}`, clear: () => setAssigneeFilter('') },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header>
        <p style={{ ...typography.caption, margin: '0 0 6px' }}>Weekly schedule</p>
        <h1 style={{ ...typography.h1, margin: 0 }}>Planner</h1>
      </header>

      {/* Filter bar */}
      <Card padding={14}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
          <Select
            value={clientFilter}
            onChange={setClientFilter}
            placeholder="All clients"
            options={[{ value: '', label: 'All clients' }, ...clients.map((c) => ({ value: c.id, label: c.name }))]}
          />
          <Select
            value={projectFilter}
            onChange={setProjectFilter}
            placeholder="All projects"
            options={[{ value: '', label: 'All projects' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]}
          />
          <Select
            value={labelFilter}
            onChange={setLabelFilter}
            placeholder="All labels"
            options={[{ value: '', label: 'All labels' }, ...allLabels.map((l) => ({ value: l, label: l }))]}
          />
          <Select
            value={assigneeFilter}
            onChange={setAssigneeFilter}
            placeholder="All assignees"
            options={[{ value: '', label: 'All assignees' }, ...allAssignees.map((a) => ({ value: a, label: a }))]}
          />
        </div>

        {activeChips.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  height: 26,
                  padding: '0 10px',
                  borderRadius: radius.pill,
                  border: 'none',
                  backgroundColor: 'var(--highlighter)',
                  color: '#161616',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {chip.label}
                <Icon name="X" size={12} />
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Mon-Sun columns */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(180px, 1fr))', gap: 12, minWidth: 1120 }}>
          {DAYS.map((day) => {
            const dayTasks = filteredTasks.filter((t) => (t.plannedDay ?? 'Mon') === day);
            return (
              <div
                key={day}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragTaskId) {
                    setTaskPlannedDay(dragTaskId, day);
                    setDragTaskId(null);
                  }
                }}
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  borderRadius: radius.xl,
                  padding: 12,
                  minHeight: 360,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
                  <span style={{ ...typography.labelSmall }}>{day}</span>
                  <span style={{ ...typography.monoXs, color: 'var(--type-40)' }}>{dayTasks.length}</span>
                </div>
                {dayTasks.map((t) => {
                  const proj = projects.find((p) => p.id === t.projectId);
                  const client = clients.find((c) => c.id === proj?.clientId);
                  return (
                    <Card
                      key={t.id}
                      padding={12}
                      cardRadius={radius.lg}
                      hoverable
                      draggable
                      onDragStart={() => setDragTaskId(t.id)}
                      style={{ cursor: 'grab', display: 'flex', flexDirection: 'column', gap: 8 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Avatar name={client?.name ?? 'S'} color={client?.avatarColor} size={18} />
                        <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                          {formatHours(t.trackedMinutes)}
                        </span>
                      </div>
                      <div style={{ ...typography.bodySmall, fontWeight: 600 }}>{t.title}</div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                        <Badge tone={t.dueDate === 'Today' ? 'orange' : 'neutral'}>{t.dueDate}</Badge>
                      </div>
                    </Card>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
