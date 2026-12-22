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
  const updateTask = useAppStore((s) => s.updateTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);
  const startTimer = useAppStore((s) => s.startTimer);
  const sendAgentPrompt = useAppStore((s) => s.sendAgentPrompt);
  const addToast = useAppStore((s) => s.addToast);

  const [viewMode, setViewMode] = useState<'day' | 'week' | 'workweek'>('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [unscheduledSearch, setUnscheduledSearch] = useState('');

  const [clientFilter, setClientFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [labelFilter, setLabelFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  // Hover + slot popover menu + Add to planner modal + Task detail modal
  const [hoveredSlot, setHoveredSlot] = useState<{ day: WeekDay; slot: TimeOfDaySlot } | null>(null);
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);
  const [slotMenuAt, setSlotMenuAt] = useState<{ day: WeekDay; slot: TimeOfDaySlot } | null>(null);
  const [plannerModalAt, setPlannerModalAt] = useState<{
    day: WeekDay;
    slot: TimeOfDaySlot;
    isRoutine?: boolean;
  } | null>(null);
  const [modalTab, setModalTab] = useState<'new' | 'existing'>('new');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskProjectId, setNewTaskProjectId] = useState('');
  const [newTaskEndDate, setNewTaskEndDate] = useState('2026-12-22');
  const [existingSearch, setExistingSearch] = useState('');

  // Task detail modal state
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [newLabelText, setNewLabelText] = useState('');
  const [colabPrompt, setColabPrompt] = useState('');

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

  const openPlannerModal = (day: WeekDay, slot: TimeOfDaySlot, isRoutine = false) => {
    const dayObj = ALL_DAYS.find((d) => d.key === day);
    const dateNum = (dayObj?.dateNum ?? 22) + weekOffset * 7;
    const clampedDay = String(Math.max(1, Math.min(31, dateNum))).padStart(2, '0');
    setSlotMenuAt(null);
    setPlannerModalAt({ day, slot, isRoutine });
    setModalTab('new');
    setNewTaskTitle('');
    setNewTaskProjectId('');
    setNewTaskEndDate(`2026-12-${clampedDay}`);
    setExistingSearch('');
  };

  const handleCreatePlannerTask = () => {
    if (!plannerModalAt || !newTaskTitle.trim()) return;
    addTask({
      projectId: newTaskProjectId,
      title: newTaskTitle.trim(),
      status: 'To Do',
      assignee: 'You',
      dueDate: newTaskEndDate || (plannerModalAt.day === 'Tue' ? 'Today' : `${plannerModalAt.day} Dec`),
      labels: plannerModalAt.isRoutine ? ['Routine', 'Planned'] : ['Planned'],
      plannedDay: plannerModalAt.day,
      plannedSlot: plannerModalAt.slot,
    });
    addToast(
      `${plannerModalAt.isRoutine ? 'Routine' : 'Task'} added to ${plannerModalAt.day} (${plannerModalAt.slot})`,
      'success'
    );
    setNewTaskTitle('');
    setPlannerModalAt(null);
  };

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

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
                        const isMenuOpen = slotMenuAt?.day === dayObj.key && slotMenuAt?.slot === slot;

                        return (
                          <div
                            key={slot}
                            onMouseEnter={() => setHoveredSlot({ day: dayObj.key, slot })}
                            onMouseLeave={() => {
                              setHoveredSlot(null);
                            }}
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
                              position: 'relative',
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

                            {/* Hover Dashed Blue Line + Circular + Button + Popover Menu */}
                            {(isHovered || isMenuOpen) && (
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
                                  aria-label={`Add task or routine to ${dayObj.key} ${slot}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSlotMenuAt((prev) =>
                                      prev?.day === dayObj.key && prev?.slot === slot
                                        ? null
                                        : { day: dayObj.key, slot }
                                    );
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

                                {isMenuOpen && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    style={{
                                      position: 'absolute',
                                      top: 30,
                                      left: '50%',
                                      transform: 'translateX(-50%)',
                                      zIndex: 30,
                                      minWidth: 146,
                                      backgroundColor: 'var(--bg-surface)',
                                      border: '1px solid var(--hairline)',
                                      borderRadius: radius.lg,
                                      boxShadow: shadow.modal,
                                      padding: 4,
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: 2,
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => openPlannerModal(dayObj.key, slot, false)}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        padding: '7px 10px',
                                        borderRadius: radius.md,
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        fontSize: 13,
                                        fontWeight: 500,
                                        color: 'var(--type-95)',
                                        textAlign: 'left',
                                      }}
                                    >
                                      <Icon name="Plus" size={14} color="var(--type-60)" />
                                      Add task
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openPlannerModal(dayObj.key, slot, true)}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        padding: '7px 10px',
                                        borderRadius: radius.md,
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        fontSize: 13,
                                        fontWeight: 500,
                                        color: 'var(--type-95)',
                                        textAlign: 'left',
                                      }}
                                    >
                                      <Icon name="RefreshCw" size={14} color="var(--type-60)" />
                                      Add routine
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Tasks in this slot */}
                            {slotTasks.map((t) => {
                              const proj = projects.find((p) => p.id === t.projectId);
                              const client = clients.find((c) => c.id === proj?.clientId);
                              const isTaskHovered = hoveredTaskId === t.id;
                              const isDone = t.status === 'Done';
                              return (
                                <Card
                                  key={t.id}
                                  padding={10}
                                  cardRadius={radius.lg}
                                  subtle
                                  hoverable
                                  draggable
                                  onDragStart={() => setDragTaskId(t.id)}
                                  onMouseEnter={() => setHoveredTaskId(t.id)}
                                  onMouseLeave={() => setHoveredTaskId(null)}
                                  onClick={() => setSelectedTaskId(t.id)}
                                  style={{
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 6,
                                    opacity: isDone ? 0.65 : 1,
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                                      <Avatar name={client?.name ?? (proj?.name || 'P')} color={client?.avatarColor} size={16} />
                                      <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                                        {formatHours(t.trackedMinutes)}
                                      </span>
                                    </div>
                                    <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        opacity: isTaskHovered || isDone ? 1 : 0,
                                        transition: 'opacity 120ms ease',
                                      }}
                                    >
                                      <button
                                        type="button"
                                        title="Log time"
                                        aria-label={`Log time for ${t.title}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          startTimer(t.id);
                                          addToast(`Timer started for "${t.title}"`, 'neutral');
                                        }}
                                        style={{
                                          width: 22,
                                          height: 22,
                                          borderRadius: radius.pill,
                                          border: '1px solid var(--hairline)',
                                          backgroundColor: 'var(--bg-surface)',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          cursor: 'pointer',
                                        }}
                                      >
                                        <Icon name="Play" size={11} color="var(--type-70)" />
                                      </button>
                                      <button
                                        type="button"
                                        title={isDone ? 'Mark as To Do' : 'Mark as done'}
                                        aria-label={isDone ? `Mark ${t.title} To Do` : `Mark ${t.title} done`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          updateTaskStatus(t.id, isDone ? 'To Do' : 'Done');
                                        }}
                                        style={{
                                          width: 22,
                                          height: 22,
                                          borderRadius: radius.pill,
                                          border: isDone ? '1px solid #16a34a' : '1px solid var(--hairline)',
                                          backgroundColor: isDone ? '#16a34a' : 'var(--bg-surface)',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          cursor: 'pointer',
                                        }}
                                      >
                                        <Icon name="Check" size={11} color={isDone ? '#FFFFFF' : 'var(--type-70)'} />
                                      </button>
                                    </div>
                                  </div>
                                  <div
                                    style={{
                                      ...typography.bodySmall,
                                      fontWeight: 600,
                                      textDecoration: isDone ? 'line-through' : 'none',
                                    }}
                                  >
                                    {t.title}
                                  </div>
                                  {t.labels.includes('Routine') && (
                                    <div>
                                      <Badge tone="blue">Routine</Badge>
                                    </div>
                                  )}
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
                      onClick={() => openPlannerModal(dayObj.key, 'Morning', false)}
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

      {/* Add to Planner Modal */}
      {plannerModalAt && (
        <div
          onClick={() => setPlannerModalAt(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 60,
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 440,
              backgroundColor: 'var(--bg-surface)',
              borderRadius: radius.xl,
              border: '1px solid var(--hairline)',
              boxShadow: shadow.modal,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ ...typography.h2, margin: 0 }}>
                  {plannerModalAt.isRoutine ? 'Add routine to planner' : 'Add to planner'}
                </h2>
                <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
                  {plannerModalAt.day}, Dec {(ALL_DAYS.find((d) => d.key === plannerModalAt.day)?.dateNum ?? 22) + weekOffset * 7} · {plannerModalAt.slot}
                </p>
              </div>
              <IconButton icon="X" label="Close" onClick={() => setPlannerModalAt(null)} />
            </div>

            {/* Tabs: New task | Existing */}
            <div
              style={{
                display: 'inline-flex',
                backgroundColor: 'var(--surface-tint)',
                padding: 3,
                borderRadius: radius.lg,
                alignSelf: 'flex-start',
              }}
            >
              {(['new', 'existing'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setModalTab(tab)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: radius.md,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                    backgroundColor: modalTab === tab ? 'var(--bg-surface)' : 'transparent',
                    color: modalTab === tab ? 'var(--type-95)' : 'var(--type-60)',
                    boxShadow: modalTab === tab ? shadow.subtle : 'none',
                  }}
                >
                  {tab === 'new' ? 'New task' : 'Existing'}
                </button>
              ))}
            </div>

            {modalTab === 'new' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Input
                  autoFocus
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Enter a title..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreatePlannerTask();
                  }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ ...typography.caption, color: 'var(--type-60)' }}>Project</span>
                    <Select
                      value={newTaskProjectId}
                      options={[
                        { value: '', label: 'No project' },
                        ...projects.map((p) => ({ value: p.id, label: p.name })),
                      ]}
                      onChange={setNewTaskProjectId}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ ...typography.caption, color: 'var(--type-60)' }}>End date</span>
                    <Input
                      type="date"
                      value={newTaskEndDate}
                      onChange={(e) => setNewTaskEndDate(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                  <Button variant="secondary" onClick={() => setPlannerModalAt(null)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreatePlannerTask} disabled={!newTaskTitle.trim()}>
                    Save
                  </Button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Input
                  autoFocus
                  leadingIcon="Search"
                  value={existingSearch}
                  onChange={(e) => setExistingSearch(e.target.value)}
                  placeholder="Search existing tasks..."
                />
                <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {tasks
                    .filter(
                      (t) =>
                        !existingSearch.trim() ||
                        t.title.toLowerCase().includes(existingSearch.toLowerCase())
                    )
                    .map((t) => {
                      const proj = projects.find((p) => p.id === t.projectId);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setTaskPlannedDay(t.id, plannerModalAt.day, plannerModalAt.slot);
                            addToast(`Scheduled "${t.title}" for ${plannerModalAt.day} (${plannerModalAt.slot})`, 'success');
                            setPlannerModalAt(null);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 10,
                            padding: '9px 12px',
                            borderRadius: radius.lg,
                            border: '1px solid var(--hairline)',
                            backgroundColor: 'var(--surface-tint)',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ ...typography.bodySmall, fontWeight: 600, color: 'var(--type-95)' }}>
                              {t.title}
                            </div>
                            <div style={{ ...typography.caption, color: 'var(--type-60)' }}>
                              {proj?.name ?? 'No project'}
                            </div>
                          </div>
                          <Badge tone={t.status === 'Done' ? 'green' : 'neutral'}>{t.status}</Badge>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full Task Detail Modal */}
      {selectedTask && (
        <div
          onClick={() => setSelectedTaskId(null)}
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
              width: '94vw',
              maxWidth: 880,
              maxHeight: '88vh',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: radius.xl,
              border: '1px solid var(--hairline)',
              boxShadow: shadow.modal,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 20px',
                borderBottom: '1px solid var(--hairline)',
                gap: 12,
              }}
            >
              <input
                value={selectedTask.title}
                onChange={(e) => updateTask(selectedTask.id, { title: e.target.value })}
                style={{
                  ...typography.h2,
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: 'var(--type-95)',
                  flex: 1,
                }}
              />
              <IconButton icon="X" label="Close task modal" onClick={() => setSelectedTaskId(null)} />
            </div>

            {/* Two-column Body */}
            <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              {/* Left Pane */}
              <div
                style={{
                  flex: 1,
                  padding: 20,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                  borderRight: '1px solid var(--hairline)',
                }}
              >
                {/* Description with toolbar */}
                <div
                  style={{
                    border: '1px solid var(--hairline)',
                    borderRadius: radius.lg,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '6px 10px',
                      borderBottom: '1px solid var(--hairline)',
                      backgroundColor: 'var(--surface-tint)',
                      fontSize: 12,
                      color: 'var(--type-60)',
                      fontWeight: 600,
                    }}
                  >
                    <span>B</span>
                    <span style={{ fontStyle: 'italic' }}>I</span>
                    <span>Link</span>
                    <span>List</span>
                    <span>{'</>'}</span>
                  </div>
                  <textarea
                    rows={4}
                    value={selectedTask.description ?? ''}
                    onChange={(e) => updateTask(selectedTask.id, { description: e.target.value })}
                    placeholder="Add a description..."
                    style={{
                      width: '100%',
                      border: 'none',
                      outline: 'none',
                      padding: 12,
                      resize: 'vertical',
                      fontFamily: 'inherit',
                      fontSize: 13,
                      color: 'var(--type-95)',
                      backgroundColor: 'transparent',
                    }}
                  />
                </div>

                {/* Links */}
                <div>
                  <div style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700, marginBottom: 6 }}>
                    LINKS
                  </div>
                  <div style={{ ...typography.bodySmall, color: 'var(--type-50)' }}>No links attached yet.</div>
                </div>

                {/* Subtasks */}
                <div>
                  <div style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700, marginBottom: 6 }}>
                    SUBTASKS ({selectedTask.subtasks?.length ?? 0})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(selectedTask.subtasks ?? []).map((st) => (
                      <label
                        key={st.id}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}
                      >
                        <input
                          type="checkbox"
                          checked={st.done}
                          onChange={() => {
                            const updated = (selectedTask.subtasks ?? []).map((item) =>
                              item.id === st.id ? { ...item, done: !item.done } : item
                            );
                            updateTask(selectedTask.id, { subtasks: updated });
                          }}
                        />
                        <span style={{ textDecoration: st.done ? 'line-through' : 'none', color: st.done ? 'var(--type-50)' : 'var(--type-95)' }}>
                          {st.title}
                        </span>
                      </label>
                    ))}
                    <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                      <Input
                        value={newSubtaskTitle}
                        onChange={(e) => setNewSubtaskTitle(e.target.value)}
                        placeholder="Add subtask..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newSubtaskTitle.trim()) {
                            updateTask(selectedTask.id, {
                              subtasks: [
                                ...(selectedTask.subtasks ?? []),
                                { id: `st-${Date.now()}`, title: newSubtaskTitle.trim(), done: false },
                              ],
                            });
                            setNewSubtaskTitle('');
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Comments */}
                <div>
                  <div style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700, marginBottom: 6 }}>
                    COMMENTS ({selectedTask.comments?.length ?? 0})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(selectedTask.comments ?? []).map((c) => (
                      <div
                        key={c.id}
                        style={{
                          padding: '8px 10px',
                          borderRadius: radius.md,
                          backgroundColor: 'var(--surface-tint)',
                          fontSize: 13,
                        }}
                      >
                        <strong>{c.author}:</strong> {c.text}
                      </div>
                    ))}
                    <Input
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="Write a comment..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newCommentText.trim()) {
                          updateTask(selectedTask.id, {
                            comments: [
                              ...(selectedTask.comments ?? []),
                              {
                                id: `cm-${Date.now()}`,
                                author: 'You',
                                text: newCommentText.trim(),
                                createdAt: 'Just now',
                              },
                            ],
                          });
                          setNewCommentText('');
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Files / Time / Activity */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <div style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700, marginBottom: 4 }}>
                      FILES
                    </div>
                    <Button size="sm" variant="secondary" leadingIcon="Upload" onClick={() => addToast('File picker ready', 'neutral')}>
                      Upload files
                    </Button>
                  </div>
                  <div>
                    <div style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700, marginBottom: 4 }}>
                      TIME
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ ...typography.monoXs }}>{formatHours(selectedTask.trackedMinutes)}</span>
                      <Button
                        size="sm"
                        variant="secondary"
                        leadingIcon="Play"
                        onClick={() => {
                          startTimer(selectedTask.id);
                          addToast(`Timer started for "${selectedTask.title}"`, 'neutral');
                        }}
                      >
                        Log time
                      </Button>
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700, marginBottom: 4 }}>
                    ACTIVITY
                  </div>
                  <div style={{ ...typography.caption, color: 'var(--type-50)' }}>
                    Scheduled for {selectedTask.plannedDay ?? 'Unscheduled'} ({selectedTask.plannedSlot ?? 'All day'})
                  </div>
                </div>

                {/* Colab with Co-Worker */}
                <div
                  style={{
                    marginTop: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: 8,
                    borderRadius: radius.lg,
                    border: '1px solid var(--hairline)',
                    backgroundColor: 'var(--surface-tint)',
                  }}
                >
                  <Icon name="Bot" size={16} color="var(--blue-ribbon)" />
                  <input
                    value={colabPrompt}
                    onChange={(e) => setColabPrompt(e.target.value)}
                    placeholder="Colab with Co-Worker on this task..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && colabPrompt.trim()) {
                        sendAgentPrompt(`Task "${selectedTask.title}": ${colabPrompt.trim()}`);
                        setColabPrompt('');
                      }
                    }}
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontSize: 13,
                      color: 'var(--type-95)',
                    }}
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      sendAgentPrompt(
                        colabPrompt.trim()
                          ? `Task "${selectedTask.title}": ${colabPrompt.trim()}`
                          : `Help me plan and execute the task "${selectedTask.title}"`
                      );
                      setColabPrompt('');
                    }}
                  >
                    Ask
                  </Button>
                </div>
              </div>

              {/* Right Sidebar */}
              <div
                style={{
                  width: 260,
                  padding: 18,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  backgroundColor: 'var(--surface-tint)',
                }}
              >
                {/* To Do | Done toggle */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    backgroundColor: 'var(--bg-surface)',
                    borderRadius: radius.lg,
                    padding: 3,
                    border: '1px solid var(--hairline)',
                  }}
                >
                  {(['To Do', 'Done'] as const).map((st) => {
                    const active = selectedTask.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateTaskStatus(selectedTask.id, st)}
                        style={{
                          padding: '6px 8px',
                          borderRadius: radius.md,
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: 12,
                          fontWeight: 600,
                          backgroundColor: active ? 'var(--type-95)' : 'transparent',
                          color: active ? '#FFFFFF' : 'var(--type-60)',
                        }}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>

                {/* Labels */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700 }}>LABELS</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {selectedTask.labels.map((lbl) => (
                      <Badge key={lbl} tone={lbl === 'Routine' ? 'blue' : 'neutral'}>{lbl}</Badge>
                    ))}
                  </div>
                  <Input
                    value={newLabelText}
                    onChange={(e) => setNewLabelText(e.target.value)}
                    placeholder="+ Add label"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newLabelText.trim()) {
                        if (!selectedTask.labels.includes(newLabelText.trim())) {
                          updateTask(selectedTask.id, {
                            labels: [...selectedTask.labels, newLabelText.trim()],
                          });
                        }
                        setNewLabelText('');
                      }
                    }}
                  />
                </div>

                {/* Start / End Date / Estimated Time / Project */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700 }}>START DATE</span>
                  <Input
                    value={selectedTask.plannedDay ?? 'Not set'}
                    readOnly
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700 }}>END DATE</span>
                  <Input
                    value={selectedTask.dueDate}
                    onChange={(e) => updateTask(selectedTask.id, { dueDate: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700 }}>ESTIMATED TIME (MIN)</span>
                  <Input
                    type="number"
                    value={selectedTask.estimatedMinutes ?? 60}
                    onChange={(e) =>
                      updateTask(selectedTask.id, { estimatedMinutes: Number(e.target.value) || 0 })
                    }
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700 }}>PROJECT</span>
                  <Select
                    value={selectedTask.projectId}
                    options={[
                      { value: '', label: 'No project' },
                      ...projects.map((p) => ({ value: p.id, label: p.name })),
                    ]}
                    onChange={(val) => updateTask(selectedTask.id, { projectId: val })}
                  />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                  <span style={{ ...typography.caption, color: 'var(--type-60)', fontWeight: 700 }}>ACTIONS</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    leadingIcon="Send"
                    onClick={() => addToast('Sent for approval', 'success')}
                  >
                    Send for approval
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    leadingIcon="Timer"
                    onClick={() => {
                      startTimer(selectedTask.id);
                      addToast(`Timer started for "${selectedTask.title}"`, 'neutral');
                    }}
                  >
                    Timer
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    leadingIcon="RefreshCw"
                    onClick={() => {
                      if (!selectedTask.labels.includes('Routine')) {
                        updateTask(selectedTask.id, { labels: [...selectedTask.labels, 'Routine'] });
                      }
                      addToast('Task set to repeat', 'success');
                    }}
                  >
                    Repeat
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    leadingIcon="Archive"
                    onClick={() => {
                      deleteTask(selectedTask.id);
                      setSelectedTaskId(null);
                      addToast('Task archived', 'neutral');
                    }}
                  >
                    Archive
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
