import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Avatar } from '../components/ui/Avatar';
import { IconButton } from '../components/ui/IconButton';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { Icon } from '../components/icons/Icon';
import { radius, shadow } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { TimeOfDaySlot, WeekDay } from '../types/monodesk';

const ALL_DAYS: { key: WeekDay; label: string; dateNum: number }[] = [
  { key: 'Mon', label: 'MON', dateNum: 21 },
  { key: 'Tue', label: 'TUE', dateNum: 22 },
  { key: 'Wed', label: 'WED', dateNum: 23 },
  { key: 'Thu', label: 'THU', dateNum: 24 },
  { key: 'Fri', label: 'FRI', dateNum: 25 },
  { key: 'Sat', label: 'SAT', dateNum: 26 },
  { key: 'Sun', label: 'SUN', dateNum: 27 },
];

const SLOTS: TimeOfDaySlot[] = ['All day', 'Morning', 'Afternoon', 'Evening'];

const formatHours = (mins: number) => {
  if (!mins) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}` : `${h}h`;
};

function inferSlot(scheduledTime?: string): TimeOfDaySlot {
  if (!scheduledTime) return 'All day';
  const hour = Number(scheduledTime.split(':')[0]);
  if (Number.isNaN(hour)) return 'All day';
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}

export const PlannerPage: React.FC = () => {
  const navigate = useNavigate();
  const enabled = useAppStore((s) => s.features.planner);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const clients = useAppStore((s) => s.clients);
  const setTaskPlannedDay = useAppStore((s) => s.setTaskPlannedDay);
  const addTask = useAppStore((s) => s.addTask);
  const sendAgentPrompt = useAppStore((s) => s.sendAgentPrompt);

  const [viewMode, setViewMode] = useState<'day' | 'week' | 'workweek'>('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [unscheduledSearch, setUnscheduledSearch] = useState('');

  const [clientFilter, setClientFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [labelFilter, setLabelFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  // Hover + inline quick-add per day & slot
  const [hoveredSlot, setHoveredSlot] = useState<{ day: WeekDay; slot: TimeOfDaySlot } | null>(null);
  const [addingAt, setAddingAt] = useState<{ day: WeekDay; slot: TimeOfDaySlot } | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Planner"
        description="Schedule tasks on a calendar alongside your other commitments."
        onEnable={() => toggleFeature('planner')}
      />
    );
  }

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

  const visibleDays =
    viewMode === 'day'
      ? ALL_DAYS.filter((d) => d.key === 'Tue')
      : viewMode === 'workweek'
        ? ALL_DAYS.slice(0, 5)
        : ALL_DAYS;

  const unscheduledTasks = tasks.filter(
    (t) =>
      t.status !== 'Done' &&
      (!unscheduledSearch.trim() || t.title.toLowerCase().includes(unscheduledSearch.toLowerCase()))
  );

  const activeChips = [
    clientFilter && { key: 'client', label: `Client: ${clients.find((c) => c.id === clientFilter)?.name}`, clear: () => setClientFilter('') },
    projectFilter && { key: 'project', label: `Project: ${projects.find((p) => p.id === projectFilter)?.name}`, clear: () => setProjectFilter('') },
    labelFilter && { key: 'label', label: `Label: ${labelFilter}`, clear: () => setLabelFilter('') },
    assigneeFilter && { key: 'assignee', label: `Assignee: ${assigneeFilter}`, clear: () => setAssigneeFilter('') },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const handleQuickAdd = (day: WeekDay, slot: TimeOfDaySlot) => {
    if (!newTaskTitle.trim()) return;
    addTask({
      projectId: projects[0]?.id ?? 'p1',
      title: newTaskTitle.trim(),
      status: 'To Do',
      assignee: 'You',
      dueDate: day === 'Tue' ? 'Today' : `${day} Dec`,
      labels: ['Planned'],
      plannedDay: day,
      plannedSlot: slot,
    });
    setNewTaskTitle('');
    setAddingAt(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h1 style={{ ...typography.h1, margin: 0 }}>Planner</h1>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Button size="sm" variant="secondary" onClick={() => setWeekOffset((w) => w - 1)}>
              ‹
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setWeekOffset(0)}>
              Today
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setWeekOffset((w) => w + 1)}>
              ›
            </Button>
          </div>
          <span style={{ ...typography.caption }}>
            {weekOffset === 0 ? 'Dec 21 – Dec 27' : weekOffset > 0 ? `+${weekOffset}w` : `${weekOffset}w`}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Button size="sm" variant={viewMode === 'day' ? 'primary' : 'secondary'} onClick={() => setViewMode('day')}>
            Day
          </Button>
          <Button size="sm" variant={viewMode === 'week' ? 'primary' : 'secondary'} onClick={() => setViewMode('week')}>
            Week
          </Button>
          <Button size="sm" variant={viewMode === 'workweek' ? 'primary' : 'secondary'} onClick={() => setViewMode('workweek')}>
            Hide Weekends
          </Button>
          <Button
            size="sm"
            variant="secondary"
            leadingIcon="Bot"
            onClick={() => {
              sendAgentPrompt('Plan my week across Mon–Fri based on due dates');
              navigate('/agent');
            }}
          >
            Co-worker
          </Button>
        </div>
      </header>

      {/* Calendar Integration Banner */}
      {!bannerDismissed && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            padding: '10px 14px',
            borderRadius: radius.lg,
            backgroundColor: 'var(--surface-white)',
          }}
        >
          <span style={{ ...typography.bodySmall }}>
            See calendar events from Google, Outlook and iCloud alongside your tasks
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" variant="secondary" onClick={() => navigate('/settings/calendar')}>
              Choose calendar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setBannerDismissed(true)}>
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {/* Filter bar */}
      <Card padding={12}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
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

      {/* Unscheduled Panel + Day Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(210px, 240px) 1fr', gap: 14, alignItems: 'start' }}>
        <Card padding={12} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ ...typography.labelSmall }}>Unscheduled</span>
            <Badge tone="neutral">{unscheduledTasks.length}</Badge>
          </div>
          <Input
            value={unscheduledSearch}
            onChange={(e) => setUnscheduledSearch(e.target.value)}
            placeholder="Search tasks..."
            leadingIcon="Search"
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 480, overflowY: 'auto' }}>
            {unscheduledTasks.map((t) => (
              <div
                key={t.id}
                draggable
                onDragStart={() => setDragTaskId(t.id)}
                style={{
                  padding: 10,
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-tint)',
                  cursor: 'grab',
                }}
              >
                <div style={{ ...typography.bodySmall, fontWeight: 600 }}>{t.title}</div>
                <div style={{ ...typography.captionSmall, marginTop: 3 }}>
                  {t.plannedDay ?? 'Unplanned'} · {t.dueDate}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div style={{ overflowX: 'auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${visibleDays.length}, minmax(180px, 1fr))`,
              gap: 10,
              minWidth: visibleDays.length * 180,
            }}
          >
            {visibleDays.map((dayObj) => {
              const isToday = dayObj.key === 'Tue' && weekOffset === 0;
              const dayTasks = filteredTasks.filter((t) => (t.plannedDay ?? 'Mon') === dayObj.key);

              return (
                <div
                  key={dayObj.key}
                  style={{
                    backgroundColor: 'var(--surface-white)',
                    borderRadius: radius.xl,
                    padding: '14px 12px',
                    minHeight: 540,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    {/* Column Header: TUE + Today pill + 22 */}
                    <div style={{ paddingBottom: 10, borderBottom: '1px solid var(--hairline)', marginBottom: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 22 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', color: 'var(--type-60)' }}>
                          {dayObj.label}
                        </span>
                        {isToday && (
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: radius.xs,
                              backgroundColor: '#161616',
                              color: '#FFFFFF',
                              fontSize: 11,
                              fontWeight: 600,
                            }}
                          >
                            Today
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 22, lineHeight: '28px', fontWeight: 600, marginTop: 2 }}>
                        {dayObj.dateNum + weekOffset * 7}
                      </div>
                    </div>

                    {/* 4 Time-of-Day Slots */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {SLOTS.map((slot) => {
                        const slotTasks = dayTasks.filter(
                          (t) => (t.plannedSlot ?? inferSlot(t.scheduledTime)) === slot
                        );
                        const isHovered = hoveredSlot?.day === dayObj.key && hoveredSlot?.slot === slot;
                        const isAdding = addingAt?.day === dayObj.key && addingAt?.slot === slot;

                        return (
                          <div
                            key={slot}
                            onMouseEnter={() => setHoveredSlot({ day: dayObj.key, slot })}
                            onMouseLeave={() => setHoveredSlot(null)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setHoveredSlot({ day: dayObj.key, slot });
                            }}
                            onDrop={() => {
                              if (dragTaskId) {
                                setTaskPlannedDay(dragTaskId, dayObj.key, slot);
                                setDragTaskId(null);
                              }
                            }}
                            style={{
                              minHeight: slot === 'All day' ? 42 : 76,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 8,
                            }}
                          >
                            <div
                              style={{
                                fontSize: 10,
                                fontWeight: 600,
                                letterSpacing: '0.05em',
                                color: 'var(--type-60)',
                                textTransform: 'uppercase',
                              }}
                            >
                              {slot}
                            </div>

                            {/* Hover Dashed Blue Line + Circular + Button */}
                            {isHovered && !isAdding && (
                              <div
                                style={{
                                  position: 'relative',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  height: 26,
                                }}
                              >
                                <div
                                  style={{
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    top: '50%',
                                    borderTop: '1.5px dashed var(--blue-ribbon)',
                                    opacity: 0.7,
                                  }}
                                />
                                <button
                                  type="button"
                                  aria-label={`Add task to ${dayObj.key} ${slot}`}
                                  onClick={() => {
                                    setAddingAt({ day: dayObj.key, slot });
                                    setNewTaskTitle('');
                                  }}
                                  style={{
                                    position: 'relative',
                                    zIndex: 2,
                                    width: 26,
                                    height: 26,
                                    borderRadius: radius.pill,
                                    border: '1px solid var(--hairline)',
                                    backgroundColor: '#FFFFFF',
                                    color: 'var(--blue-ribbon)',
                                    boxShadow: shadow.subtle,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Icon name="Plus" size={14} color="var(--blue-ribbon)" />
                                </button>
                              </div>
                            )}

                            {/* Inline Quick-Add Input inside the slot */}
                            {isAdding && (
                              <div
                                style={{
                                  padding: 8,
                                  borderRadius: radius.lg,
                                  backgroundColor: 'var(--surface-tint)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 6,
                                }}
                              >
                                <Input
                                  autoFocus
                                  value={newTaskTitle}
                                  onChange={(e) => setNewTaskTitle(e.target.value)}
                                  placeholder={`Add to ${slot.toLowerCase()}…`}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleQuickAdd(dayObj.key, slot);
                                    if (e.key === 'Escape') setAddingAt(null);
                                  }}
                                />
                                <div style={{ display: 'flex', gap: 6 }}>
                                  <Button size="sm" onClick={() => handleQuickAdd(dayObj.key, slot)}>
                                    Add
                                  </Button>
                                  <IconButton icon="X" label="Cancel" size={28} onClick={() => setAddingAt(null)} />
                                </div>
                              </div>
                            )}

                            {/* Tasks in this slot */}
                            {slotTasks.map((t) => {
                              const proj = projects.find((p) => p.id === t.projectId);
                              const client = clients.find((c) => c.id === proj?.clientId);
                              return (
                                <Card
                                  key={t.id}
                                  padding={10}
                                  cardRadius={radius.lg}
                                  subtle
                                  hoverable
                                  draggable
                                  onDragStart={() => setDragTaskId(t.id)}
                                  style={{ cursor: 'grab', display: 'flex', flexDirection: 'column', gap: 6 }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Avatar name={client?.name ?? 'S'} color={client?.avatarColor} size={16} />
                                    <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                                      {formatHours(t.trackedMinutes)}
                                    </span>
                                  </div>
                                  <div style={{ ...typography.bodySmall, fontWeight: 600 }}>{t.title}</div>
                                </Card>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom + Add Task button */}
                  <div style={{ paddingTop: 8, borderTop: '1px solid var(--hairline)', display: 'flex', justifyContent: 'center' }}>
                    <Button
                      size="sm"
                      variant="ghost"
                      leadingIcon="Plus"
                      onClick={() => {
                        setAddingAt({ day: dayObj.key, slot: 'Morning' });
                        setNewTaskTitle('');
                      }}
                    >
                      Add Task
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
