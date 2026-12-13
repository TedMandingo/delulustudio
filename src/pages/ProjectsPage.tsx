import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { IconButton } from '../components/ui/IconButton';
import { Table, type TableColumn } from '../components/ui/Table';
import { EmptyState, ConfirmDialog } from '../components/ui/FeedbackStates';
import { Icon } from '../components/icons/Icon';
import { radius, shadow, size } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { Project, ProjectStatus, Task, TaskStatus } from '../types/monodesk';

const KANBAN_COLS: { key: TaskStatus; label: string }[] = [
  { key: 'To Do', label: 'To Do' },
  { key: 'Doing', label: 'Doing' },
  { key: 'Done', label: 'Done' },
];

const CARD_SWATCHES = ['#1C64F5', '#FCA611', '#00DE48', '#D972FF', '#F14E13', '#161616'];

function normalizeTaskStatus(s: TaskStatus): 'To Do' | 'Doing' | 'Done' {
  if (s === 'Done') return 'Done';
  if (s === 'Doing' || s === 'In Progress' || s === 'Review') return 'Doing';
  return 'To Do';
}

function normalizeProjectStatus(s: ProjectStatus): 'Active' | 'Paused' | 'Done' {
  if (s === 'Done' || s === 'Completed') return 'Done';
  if (s === 'Paused' || s === 'On Hold') return 'Paused';
  return 'Active';
}

const formatHours = (mins: number) => {
  if (!mins) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}` : `${h}h`;
};

export const ProjectsPage: React.FC = () => {
  const { id: projectId } = useParams<{ id?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const isArchivedView = location.pathname.endsWith('/archived');

  const projects = useAppStore((s) => s.projects);
  const projectTemplates = useAppStore((s) => s.projectTemplates);
  const projectTypes = useAppStore((s) => s.projectTypes);
  const clients = useAppStore((s) => s.clients);
  const tasks = useAppStore((s) => s.tasks);
  const meetings = useAppStore((s) => s.meetings);
  const clientPortals = useAppStore((s) => s.clientPortals);

  const addProject = useAppStore((s) => s.addProject);
  const updateProject = useAppStore((s) => s.updateProject);
  const duplicateProject = useAppStore((s) => s.duplicateProject);
  const saveProjectAsTemplate = useAppStore((s) => s.saveProjectAsTemplate);
  const archiveProject = useAppStore((s) => s.archiveProject);
  const createPortalForProject = useAppStore((s) => s.createPortalForProject);

  const addTask = useAppStore((s) => s.addTask);
  const updateTask = useAppStore((s) => s.updateTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);
  const startTimer = useAppStore((s) => s.startTimer);
  const sendAgentPrompt = useAppStore((s) => s.sendAgentPrompt);
  const addToast = useAppStore((s) => s.addToast);

  // Index state
  const [indexView, setIndexView] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'custom' | 'az' | 'za' | 'recent'>('custom');
  const [statusFilter, setStatusFilter] = useState<'Active' | 'Paused' | 'Done' | 'All'>('All');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [cardMenuId, setCardMenuId] = useState<string | null>(null);

  // New Project 3-mode modal
  const [newProjOpen, setNewProjOpen] = useState(false);
  const [newProjMode, setNewProjMode] = useState<'menu' | 'blank' | 'ai' | 'templates'>('menu');
  const [projName, setProjName] = useState('');
  const [projClientId, setProjClientId] = useState(clients[0]?.id ?? '');
  const [projType, setProjType] = useState(projectTypes[0] ?? 'Web & App');
  const [projDue, setProjDue] = useState('2027-01-20');
  const [projBudget, setProjBudget] = useState('10000');

  // Project Detail state
  const [detailTab, setDetailTab] = useState<'Tasks' | 'Details' | 'Files' | 'Meetings' | 'Client Portal'>('Tasks');
  const [taskViewMode, setTaskViewMode] = useState<'kanban' | 'list'>('kanban');
  const [milestoneFilter, setMilestoneFilter] = useState<string>('');
  const [taskSearch, setTaskSearch] = useState('');
  const [detailMoreOpen, setDetailMoreOpen] = useState(false);
  const [importTasksOpen, setImportTasksOpen] = useState(false);

  // Inline add task
  const [quickTaskCol, setQuickTaskCol] = useState<string | null>(null);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  // Task Detail Modal
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newTaskComment, setNewTaskComment] = useState('');
  const [coworkerTaskInput, setCoworkerTaskInput] = useState('');

  // Confirmations
  const [archiveTarget, setArchiveTarget] = useState<Project | null>(null);

  const activeProjects = useMemo(() => {
    const base = projects.filter((p) => {
      if (p.archived) return false;
      if (statusFilter !== 'All' && normalizeProjectStatus(p.status) !== statusFilter) return false;
      return true;
    });
    if (sortBy === 'az') return [...base].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'za') return [...base].sort((a, b) => b.name.localeCompare(a.name));
    if (sortBy === 'recent') return [...base].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
    return base;
  }, [projects, statusFilter, sortBy]);

  const archivedProjects = projects.filter((p) => p.archived);
  const selectedProject = projectId ? projects.find((p) => p.id === projectId) : undefined;
  const selectedTask = selectedTaskId ? tasks.find((t) => t.id === selectedTaskId) : undefined;

  const handleCreateProject = (withAiTasks: boolean) => {
    if (!projName.trim()) return;
    const created = addProject({
      clientId: projClientId || clients[0]?.id || 'c1',
      name: projName.trim(),
      projectType: projType,
      status: 'Active',
      statusColor: '#1C64F5',
      dueDate: projDue,
      budget: Number(projBudget) || 10000,
      billingType: 'Fixed Price',
      milestones: ['Brief', 'Concept', 'Design', 'Revisions', 'Handoff'],
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    if (withAiTasks) {
      addTask({
        projectId: created.id,
        title: 'Gather brief & brand assets',
        milestone: 'Brief',
        status: 'To Do',
        assignee: 'You',
        dueDate: projDue,
        labels: [projType],
      });
      addTask({
        projectId: created.id,
        title: 'Explore 2–3 initial concepts',
        milestone: 'Concept',
        status: 'To Do',
        assignee: 'You',
        dueDate: projDue,
        labels: [projType],
      });
    }
    setProjName('');
    setNewProjMode('menu');
    setNewProjOpen(false);
    navigate(`/projects/${created.id}`);
  };

  // ARCHIVED PROJECTS VIEW (/projects/archived)
  if (isArchivedView) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <IconButton icon="ArrowLeft" label="Back to Projects" onClick={() => navigate('/projects')} />
            <h1 style={{ ...typography.h1, margin: 0 }}>Archived Projects</h1>
          </div>
          <Button size="sm" onClick={() => navigate('/projects')}>
            View Active Projects
          </Button>
        </header>

        {archivedProjects.length === 0 ? (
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
            <h3 style={{ ...typography.h4, margin: '0 0 6px' }}>No archived projects</h3>
            <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 auto 20px', maxWidth: 420 }}>
              Archived projects will appear here. You can unarchive them at any time to restore them to your active projects list.
            </p>
            <Button onClick={() => navigate('/projects')}>View Active Projects</Button>
          </Card>
        ) : (
          <Card padding={12}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {archivedProjects.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: radius.lg,
                    backgroundColor: 'var(--surface-tint)',
                  }}
                >
                  <div>
                    <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{p.name}</div>
                    <div style={{ ...typography.captionSmall }}>{p.projectType ?? 'Project'} · Due {p.dueDate}</div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => archiveProject(p.id, false)}>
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

  // PROJECT DETAIL VIEW (/projects/:id)
  if (selectedProject) {
    const client = clients.find((c) => c.id === selectedProject.clientId);
    const projectMilestones = selectedProject.milestones ?? ['Brief', 'Concept', 'Design', 'Revisions', 'Handoff'];
    const projectMeetings = meetings.filter((m) => m.clientId === selectedProject.clientId && !m.archived);
    const portal = clientPortals.find((cp) => cp.projectId === selectedProject.id);

    const projectTasks = tasks.filter((t) => {
      if (t.projectId !== selectedProject.id) return false;
      if (milestoneFilter && t.milestone !== milestoneFilter) return false;
      if (taskSearch.trim() && !t.title.toLowerCase().includes(taskSearch.toLowerCase())) return false;
      return true;
    });

    const handleQuickTask = (colKey: TaskStatus) => {
      if (!quickTaskTitle.trim()) return;
      addTask({
        projectId: selectedProject.id,
        title: quickTaskTitle.trim(),
        milestone: milestoneFilter || 'Design',
        status: colKey,
        assignee: 'You',
        dueDate: selectedProject.dueDate,
        labels: [selectedProject.projectType ?? 'Design'],
      });
      setQuickTaskTitle('');
      setQuickTaskCol(null);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Project Header */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 240 }}>
            <Button variant="ghost" size="sm" leadingIcon="ArrowLeft" onClick={() => navigate('/projects')}>
              Projects
            </Button>
            <button
              type="button"
              title={`Edit client ${client?.name ?? 'Unassigned'}`}
              onClick={() => client && navigate(`/clients/${client.id}`)}
              style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer' }}
            >
              <Avatar name={client?.name ?? selectedProject.name} color={client?.avatarColor ?? selectedProject.statusColor} size={30} />
            </button>
            <input
              value={selectedProject.name}
              onChange={(e) => updateProject(selectedProject.id, { name: e.target.value })}
              aria-label="Rename project"
              style={{
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                color: 'var(--type)',
                flex: 1,
                minWidth: 160,
                ...typography.h2,
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Badge tone={normalizeProjectStatus(selectedProject.status) === 'Done' ? 'green' : 'blue'}>
              {normalizeProjectStatus(selectedProject.status)}
            </Badge>
            <div style={{ position: 'relative' }}>
              <IconButton
                icon="MoreHorizontal"
                label="More options"
                onClick={() => setDetailMoreOpen((o) => !o)}
              />
              {detailMoreOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 40,
                    right: 0,
                    zIndex: 60,
                    width: 210,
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
                      setDetailMoreOpen(false);
                      navigate('/invoices/new');
                    }}
                  >
                    Invoice this project
                  </button>
                  <button
                    type="button"
                    style={menuItemStyle}
                    onClick={() => {
                      saveProjectAsTemplate(selectedProject.id);
                      setDetailMoreOpen(false);
                    }}
                  >
                    Save as template
                  </button>
                  <button
                    type="button"
                    style={menuItemStyle}
                    onClick={() => {
                      const dup = duplicateProject(selectedProject.id);
                      setDetailMoreOpen(false);
                      if (dup) navigate(`/projects/${dup.id}`);
                    }}
                  >
                    Duplicate Project
                  </button>
                  <button
                    type="button"
                    style={{ ...menuItemStyle, color: 'var(--red)' }}
                    onClick={() => {
                      setDetailMoreOpen(false);
                      setArchiveTarget(selectedProject);
                    }}
                  >
                    Archive Project
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* 5 Project Navigation Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(['Tasks', 'Details', 'Files', 'Meetings', 'Client Portal'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  if (tab === 'Client Portal') {
                    const cp = portal ?? createPortalForProject(selectedProject.id);
                    if (cp) navigate(`/client-portal/${cp.slug}`);
                    return;
                  }
                  setDetailTab(tab);
                }}
                style={{
                  height: 34,
                  padding: '0 14px',
                  borderRadius: radius.pill,
                  border: 'none',
                  backgroundColor: detailTab === tab ? 'var(--primary-btn-bg)' : 'var(--surface-white)',
                  color: detailTab === tab ? 'var(--primary-btn-fg)' : 'var(--type)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {detailTab === 'Tasks' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Select
                value={milestoneFilter}
                onChange={setMilestoneFilter}
                placeholder="All milestones"
                options={[
                  { value: '', label: 'All milestones' },
                  ...projectMilestones.map((m) => ({ value: m, label: m })),
                ]}
                style={{ width: 150 }}
              />
              <Input
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                placeholder="Search tasks…"
                leadingIcon="Search"
                containerStyle={{ width: 180 }}
              />
              <div style={{ display: 'inline-flex', padding: 3, borderRadius: radius.xs, backgroundColor: 'var(--surface-white)', gap: 2 }}>
                <button
                  type="button"
                  onClick={() => setTaskViewMode('kanban')}
                  style={{
                    height: 30,
                    padding: '0 10px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: taskViewMode === 'kanban' ? 'var(--surface-tint)' : 'transparent',
                    color: 'var(--type)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Kanban
                </button>
                <button
                  type="button"
                  onClick={() => setTaskViewMode('list')}
                  style={{
                    height: 30,
                    padding: '0 10px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: taskViewMode === 'list' ? 'var(--surface-tint)' : 'transparent',
                    color: 'var(--type)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  List
                </button>
              </div>
            </div>
          )}
        </div>

        {/* TAB 1: TASKS (Kanban / List) */}
        {detailTab === 'Tasks' && (
          taskViewMode === 'kanban' ? (
            <div style={{ maxWidth: size.kanbanBoardMaxWidth, overflowX: 'auto', paddingBottom: 16 }}>
              <div style={{ display: 'flex', gap: size.kanbanColumnGap, minWidth: 820 }}>
                {KANBAN_COLS.map((col) => {
                  const colTasks = projectTasks.filter((t) => normalizeTaskStatus(t.status) === col.key);
                  return (
                    <div
                      key={col.key}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (draggedTaskId) {
                          updateTaskStatus(draggedTaskId, col.key);
                          setDraggedTaskId(null);
                        }
                      }}
                      style={{
                        flex: 1,
                        minWidth: 260,
                        backgroundColor: 'var(--surface-subtle)',
                        borderRadius: radius.xl,
                        padding: 14,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 4px' }}>
                        <span style={{ ...typography.labelSmall }}>{col.label}</span>
                        <Badge tone="neutral">{colTasks.length}</Badge>
                      </div>

                      {colTasks.map((t) => (
                        <Card
                          key={t.id}
                          padding={14}
                          cardRadius={radius.lg}
                          hoverable
                          draggable
                          onDragStart={() => setDraggedTaskId(t.id)}
                          onClick={() => setSelectedTaskId(t.id)}
                          style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}
                        >
                          <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{t.title}</div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                              {t.milestone && <Badge tone="blue">{t.milestone}</Badge>}
                              <Badge tone="neutral">{t.dueDate}</Badge>
                            </div>
                            <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                              {formatHours(t.trackedMinutes)}
                            </span>
                          </div>
                        </Card>
                      ))}

                      {quickTaskCol === col.key ? (
                        <Card padding={10} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <Input
                            autoFocus
                            value={quickTaskTitle}
                            onChange={(e) => setQuickTaskTitle(e.target.value)}
                            placeholder="Task title…"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleQuickTask(col.key);
                              if (e.key === 'Escape') setQuickTaskCol(null);
                            }}
                          />
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Button size="sm" onClick={() => handleQuickTask(col.key)}>
                              Save
                            </Button>
                            <IconButton icon="X" label="Cancel" size={30} onClick={() => setQuickTaskCol(null)} />
                          </div>
                        </Card>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Button
                            size="sm"
                            variant="ghost"
                            leadingIcon="Plus"
                            onClick={() => {
                              setQuickTaskCol(col.key);
                              setQuickTaskTitle('');
                            }}
                            style={{ color: 'var(--type-60)' }}
                          >
                            Add Task
                          </Button>
                          {col.key === 'To Do' && (
                            <IconButton
                              icon="Upload"
                              label="Import tasks"
                              size={30}
                              onClick={() => setImportTasksOpen(true)}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <Card padding={12}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {projectTasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTaskId(t.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '10px 12px',
                      borderRadius: radius.lg,
                      backgroundColor: 'var(--surface-tint)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <Badge tone={normalizeTaskStatus(t.status) === 'Done' ? 'green' : 'blue'}>
                        {normalizeTaskStatus(t.status)}
                      </Badge>
                      <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{t.title}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {t.milestone && <Badge tone="neutral">{t.milestone}</Badge>}
                      <span style={{ ...typography.captionSmall }}>{t.dueDate}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        leadingIcon="Play"
                        onClick={(e) => {
                          e.stopPropagation();
                          startTimer(t.id);
                        }}
                      >
                        Timer
                      </Button>
                    </div>
                  </div>
                ))}
                <div style={{ paddingTop: 6 }}>
                  <Button
                    size="sm"
                    variant="secondary"
                    leadingIcon="Plus"
                    onClick={() =>
                      addTask({
                        projectId: selectedProject.id,
                        title: 'New deliverable task',
                        milestone: 'Design',
                        status: 'To Do',
                        assignee: 'You',
                        dueDate: selectedProject.dueDate,
                        labels: ['Design'],
                      })
                    }
                  >
                    Add Parent Task
                  </Button>
                </div>
              </div>
            </Card>
          )
        )}

        {/* TAB 2: DETAILS */}
        {detailTab === 'Details' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h3 style={{ ...typography.h4, margin: 0 }}>Overview</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                <Select
                  label="Client"
                  value={selectedProject.clientId}
                  onChange={(v) => updateProject(selectedProject.id, { clientId: v })}
                  options={clients.map((c) => ({ value: c.id, label: c.name }))}
                />
                <Select
                  label="Project Type"
                  value={selectedProject.projectType ?? 'Other'}
                  onChange={(v) => updateProject(selectedProject.id, { projectType: v })}
                  options={projectTypes.map((pt) => ({ value: pt, label: pt }))}
                />
                <Select
                  label="Status"
                  value={normalizeProjectStatus(selectedProject.status)}
                  onChange={(v) => updateProject(selectedProject.id, { status: v as ProjectStatus })}
                  options={[
                    { value: 'Active', label: 'Active' },
                    { value: 'Paused', label: 'Paused' },
                    { value: 'Done', label: 'Done' },
                  ]}
                />
                <Input
                  label="Due Date"
                  type="date"
                  value={selectedProject.dueDate}
                  onChange={(e) => updateProject(selectedProject.id, { dueDate: e.target.value })}
                />
              </div>
              <div>
                <div style={{ ...typography.labelSmall, marginBottom: 8 }}>Custom Card Color</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {CARD_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Color ${hex}`}
                      onClick={() => updateProject(selectedProject.id, { statusColor: hex })}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: radius.pill,
                        backgroundColor: hex,
                        border: selectedProject.statusColor === hex ? '2px solid var(--type)' : '2px solid transparent',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>
              <Textarea
                label="Project Overview"
                value={selectedProject.overview ?? ''}
                onChange={(e) => updateProject(selectedProject.id, { overview: e.target.value })}
              />
            </Card>

            <Card style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ ...typography.h4, margin: 0 }}>Billing</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, alignItems: 'end' }}>
                <Select
                  label="Billing Type"
                  value={selectedProject.billingType ?? 'Fixed Price'}
                  onChange={(v) =>
                    updateProject(selectedProject.id, {
                      billingType: v as Project['billingType'],
                    })
                  }
                  options={[
                    { value: 'Fixed Price', label: 'Fixed Price' },
                    { value: 'Hourly', label: 'Hourly' },
                    { value: 'Retainer', label: 'Retainer' },
                    { value: 'No Budget', label: 'No Budget' },
                  ]}
                />
                <Input
                  label="Budget (USD)"
                  type="number"
                  value={selectedProject.budget}
                  onChange={(e) => updateProject(selectedProject.id, { budget: Number(e.target.value) || 0 })}
                />
                <Button variant="secondary" onClick={() => navigate('/invoices/new')}>
                  Invoice this project
                </Button>
              </div>
            </Card>

            <Card style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ ...typography.labelSmall, color: 'var(--red)' }}>Danger Zone</div>
                <div style={{ ...typography.captionSmall }}>Archive this project out of active workspaces</div>
              </div>
              <Button variant="destructive" size="sm" onClick={() => setArchiveTarget(selectedProject)}>
                Archive Project
              </Button>
            </Card>
          </div>
        )}

        {/* TAB 3: FILES */}
        {detailTab === 'Files' && (
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ ...typography.h4, margin: 0 }}>Files</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Button size="sm" variant="secondary" onClick={() => addToast('New note created')}>New Note</Button>
                <Button size="sm" variant="secondary" onClick={() => addToast('New folder created')}>New Folder</Button>
                <Button size="sm" variant="secondary" onClick={() => addToast('Link attached')}>Add Link</Button>
                <Button size="sm" leadingIcon="Upload" onClick={() => addToast('Upload ready')}>Upload Files</Button>
              </div>
            </div>
            {selectedProject.files.length === 0 ? (
              <EmptyState
                icon="FileText"
                title="No files yet"
                description="Upload files, add a Dropbox or Drive link, or group them in a folder."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selectedProject.files.map((f) => (
                  <div
                    key={f.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: radius.xs,
                      backgroundColor: 'var(--surface-tint)',
                    }}
                  >
                    <span style={{ ...typography.bodyMedium }}>{f.name}</span>
                    <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                      {f.size} · {f.uploadedAt}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* TAB 4: MEETINGS */}
        {detailTab === 'Meetings' && (
          projectMeetings.length === 0 ? (
            <EmptyState
              icon="MessageSquareQuote"
              title="No meetings yet"
              description="Plan a meeting to draft an agenda and keep the recap with this project."
              actionLabel="Plan a meeting"
              onAction={() => navigate('/meetings')}
            />
          ) : (
            <Card padding={12}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <h3 style={{ ...typography.h4, margin: 0 }}>Project Meetings</h3>
                <Button size="sm" onClick={() => navigate('/meetings')}>Plan a meeting</Button>
              </div>
              {projectMeetings.map((m) => (
                <div
                  key={m.id}
                  onClick={() => navigate(`/meetings/${m.id}/agenda`)}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', cursor: 'pointer', marginBottom: 6 }}
                >
                  <span style={{ ...typography.bodyMedium }}>{m.title}</span>
                  <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{m.date} · {m.time}</span>
                </div>
              ))}
            </Card>
          )
        )}

        {/* Task Detail Modal */}
        <Modal
          open={Boolean(selectedTask)}
          onClose={() => setSelectedTaskId(null)}
          maxWidth={860}
        >
          {selectedTask && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <input
                  value={selectedTask.title}
                  onChange={(e) => updateTask(selectedTask.id, { title: e.target.value })}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    backgroundColor: 'transparent',
                    color: 'var(--type)',
                    ...typography.h2,
                  }}
                />
                <IconButton icon="X" label="Close task modal" onClick={() => setSelectedTaskId(null)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.45fr 1fr', gap: 20, alignItems: 'start' }}>
                {/* Left Pane */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <Textarea
                    label="Description"
                    value={selectedTask.description ?? ''}
                    onChange={(e) => updateTask(selectedTask.id, { description: e.target.value })}
                    placeholder="Add task details, links, or specs…"
                  />

                  {/* Subtasks */}
                  <div>
                    <div style={{ ...typography.labelSmall, marginBottom: 6 }}>Subtasks</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
                      {(selectedTask.subtasks ?? []).map((st) => (
                        <label
                          key={st.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '6px 10px',
                            borderRadius: radius.xs,
                            backgroundColor: 'var(--surface-tint)',
                            fontSize: 13,
                            textDecoration: st.done ? 'line-through' : 'none',
                            opacity: st.done ? 0.6 : 1,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={st.done}
                            onChange={() =>
                              updateTask(selectedTask.id, {
                                subtasks: (selectedTask.subtasks ?? []).map((item) =>
                                  item.id === st.id ? { ...item, done: !item.done } : item
                                ),
                              })
                            }
                          />
                          {st.title}
                        </label>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Input
                        value={newSubtaskTitle}
                        onChange={(e) => setNewSubtaskTitle(e.target.value)}
                        placeholder="Add subtask…"
                      />
                      <Button
                        size="md"
                        variant="secondary"
                        onClick={() => {
                          if (!newSubtaskTitle.trim()) return;
                          updateTask(selectedTask.id, {
                            subtasks: [
                              ...(selectedTask.subtasks ?? []),
                              { id: `st_${Date.now()}`, title: newSubtaskTitle.trim(), done: false },
                            ],
                          });
                          setNewSubtaskTitle('');
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>

                  {/* Comments */}
                  <div>
                    <div style={{ ...typography.labelSmall, marginBottom: 6 }}>Comments</div>
                    {(selectedTask.comments ?? []).map((c) => (
                      <div key={c.id} style={{ padding: 8, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', marginBottom: 6 }}>
                        <div style={{ fontSize: 11, fontWeight: 600 }}>{c.author} · {c.createdAt}</div>
                        <div style={{ fontSize: 13 }}>{c.text}</div>
                      </div>
                    ))}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Input
                        value={newTaskComment}
                        onChange={(e) => setNewTaskComment(e.target.value)}
                        placeholder="Write a comment…"
                      />
                      <Button
                        size="md"
                        variant="secondary"
                        onClick={() => {
                          if (!newTaskComment.trim()) return;
                          updateTask(selectedTask.id, {
                            comments: [
                              ...(selectedTask.comments ?? []),
                              { id: `tc_${Date.now()}`, author: 'You', text: newTaskComment.trim(), createdAt: 'Just now' },
                            ],
                          });
                          setNewTaskComment('');
                        }}
                      >
                        Post
                      </Button>
                    </div>
                  </div>

                  {/* Colab with Co-Worker */}
                  <div style={{ display: 'flex', gap: 8, paddingTop: 6 }}>
                    <Input
                      value={coworkerTaskInput}
                      onChange={(e) => setCoworkerTaskInput(e.target.value)}
                      placeholder="Colab with Co-Worker on this task"
                    />
                    <Button
                      size="md"
                      leadingIcon="Bot"
                      onClick={() => {
                        sendAgentPrompt(coworkerTaskInput.trim() || `Help me complete task: ${selectedTask.title}`);
                        setCoworkerTaskInput('');
                        setSelectedTaskId(null);
                        navigate('/agent');
                      }}
                    >
                      Ask
                    </Button>
                  </div>
                </div>

                {/* Right Pane */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <div style={{ ...typography.labelSmall, marginBottom: 6 }}>Status</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {KANBAN_COLS.map((c) => {
                        const active = normalizeTaskStatus(selectedTask.status) === c.key;
                        return (
                          <Button
                            key={c.key}
                            size="sm"
                            variant={active ? 'primary' : 'secondary'}
                            onClick={() => updateTaskStatus(selectedTask.id, c.key)}
                          >
                            {c.label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  <Select
                    label="Milestone"
                    value={selectedTask.milestone ?? 'Design'}
                    onChange={(v) => updateTask(selectedTask.id, { milestone: v })}
                    options={projectMilestones.map((m) => ({ value: m, label: m }))}
                  />

                  <Input
                    label="Due Date"
                    value={selectedTask.dueDate}
                    onChange={(e) => updateTask(selectedTask.id, { dueDate: e.target.value })}
                  />

                  <div style={{ padding: 10, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ ...typography.captionSmall }}>Time logged</span>
                    <span style={{ ...typography.monoSmall }}>{formatHours(selectedTask.trackedMinutes)}</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 8, borderTop: '1px solid var(--hairline)' }}>
                    <Button size="sm" variant="secondary" leadingIcon="Play" onClick={() => startTimer(selectedTask.id)}>
                      Timer
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        addToast('Sent task for client approval in Portal', 'success');
                      }}
                    >
                      Send for approval
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        deleteTask(selectedTask.id);
                        setSelectedTaskId(null);
                      }}
                    >
                      Archive task
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Import Tasks Modal */}
        <Modal
          open={importTasksOpen}
          onClose={() => setImportTasksOpen(false)}
          title={`Add your project files to ${selectedProject.name}`}
          maxWidth={480}
          footer={<Button onClick={() => setImportTasksOpen(false)}>Skip &amp; continue</Button>}
        >
          <div style={{ padding: 28, borderRadius: radius.lg, border: '1.5px dashed var(--gray6)', textAlign: 'center' }}>
            <div style={{ ...typography.bodyMedium }}>Drop briefs, CSV, Notion, Trello or Asana exports</div>
            <div style={{ ...typography.captionSmall, marginTop: 4 }}>
              PDF, Word, RTF, images, Markdown, CSV, ZIP
            </div>
          </div>
        </Modal>

        <ConfirmDialog
          open={Boolean(archiveTarget)}
          onClose={() => setArchiveTarget(null)}
          onConfirm={() => {
            if (archiveTarget) {
              archiveProject(archiveTarget.id, true);
              navigate('/projects');
            }
          }}
          title={`Archive "${archiveTarget?.name}"?`}
          description="Archived projects move to /projects/archived and can be restored anytime."
          confirmLabel="Archive project"
        />
      </div>
    );
  }

  const listColumns: TableColumn<Project>[] = [
    {
      key: 'name',
      header: 'Project',
      flex: 2.5,
      minWidth: 180,
      sortable: true,
      sortValue: (p) => p.name,
      render: (p) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: p.statusColor }} />
          <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{p.name}</span>
        </div>
      ),
    },
    {
      key: 'client',
      header: 'Client',
      flex: 2,
      minWidth: 140,
      sortable: true,
      sortValue: (p) => clients.find((c) => c.id === p.clientId)?.name ?? '',
      render: (p) => {
        const cl = clients.find((c) => c.id === p.clientId);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar name={cl?.name ?? 'U'} color={cl?.avatarColor} size={22} />
            <span style={{ ...typography.bodySmall }}>{cl?.name ?? 'Unassigned'}</span>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      flex: 1,
      minWidth: 100,
      sortable: true,
      sortValue: (p) => normalizeProjectStatus(p.status),
      render: (p) => {
        const st = normalizeProjectStatus(p.status);
        return <Badge tone={st === 'Done' ? 'green' : st === 'Paused' ? 'orange' : 'blue'}>{st}</Badge>;
      },
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      flex: 1,
      minWidth: 100,
      sortable: true,
      sortValue: (p) => p.updatedAt ?? p.dueDate,
      render: (p) => <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{p.updatedAt ?? p.dueDate}</span>,
    },
  ];

  // PROJECTS INDEX (/projects)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ ...typography.h1, margin: 0 }}>Projects</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', padding: 3, borderRadius: radius.xs, backgroundColor: 'var(--surface-white)', gap: 2 }}>
            <button
              type="button"
              onClick={() => setIndexView('grid')}
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: indexView === 'grid' ? 'var(--surface-tint)' : 'transparent',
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
              onClick={() => setIndexView('list')}
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: indexView === 'list' ? 'var(--surface-tint)' : 'transparent',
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
            How Projects work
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
                  width: 200,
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
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('custom'); setMoreMenuOpen(false); }}>Custom</button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('az'); setMoreMenuOpen(false); }}>Sort A → Z</button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('za'); setMoreMenuOpen(false); }}>Sort Z → A</button>
                <button type="button" style={menuItemStyle} onClick={() => { setSortBy('recent'); setMoreMenuOpen(false); }}>Recently Created</button>

                <div style={{ padding: '8px 10px 4px', fontSize: 11, fontWeight: 600, color: 'var(--type-40)', borderTop: '1px solid var(--hairline)', marginTop: 4 }}>
                  FILTER BY STATUS
                </div>
                {(['All', 'Active', 'Paused', 'Done'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    style={{ ...menuItemStyle, fontWeight: statusFilter === st ? 700 : 500 }}
                    onClick={() => {
                      setStatusFilter(st);
                      setMoreMenuOpen(false);
                    }}
                  >
                    {st}
                  </button>
                ))}
                <button
                  type="button"
                  style={{ ...menuItemStyle, borderTop: '1px solid var(--hairline)', marginTop: 4 }}
                  onClick={() => {
                    setMoreMenuOpen(false);
                    navigate('/projects/archived');
                  }}
                >
                  Archived Projects
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Filtered Empty State */}
      {activeProjects.length === 0 && statusFilter !== 'All' ? (
        <Card style={{ textAlign: 'center', padding: '56px 24px' }}>
          <h3 style={{ ...typography.h4, margin: '0 0 8px' }}>No {statusFilter.toLowerCase()} projects</h3>
          <Button size="sm" onClick={() => setStatusFilter('All')}>
            View all
          </Button>
        </Card>
      ) : indexView === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {/* Add New Project dashed card */}
          <Card
            hoverable
            onClick={() => {
              setNewProjMode('menu');
              setNewProjOpen(true);
            }}
            style={{
              cursor: 'pointer',
              border: '1.5px dashed var(--gray6)',
              backgroundColor: 'var(--surface-subtle)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
              minHeight: 168,
            }}
          >
            <Icon name="Plus" size={20} color="var(--blue-ribbon)" />
            <span style={{ ...typography.h4 }}>Add New Project</span>
          </Card>

          {activeProjects.map((proj) => {
            const client = clients.find((c) => c.id === proj.clientId);
            const projTasks = tasks.filter((t) => t.projectId === proj.id);
            const st = normalizeProjectStatus(proj.status);

            return (
              <Card
                key={proj.id}
                hoverable
                onClick={() => navigate(`/projects/${proj.id}`)}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                  minHeight: 168,
                  borderTop: `4px solid ${proj.statusColor}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={client?.name ?? proj.name} color={client?.avatarColor ?? proj.statusColor} size={26} />
                    <span style={{ ...typography.caption }}>{client?.name ?? 'Unassigned'}</span>
                  </div>

                  <div style={{ position: 'relative' }}>
                    <IconButton
                      icon="MoreHorizontal"
                      label="Project actions"
                      size={28}
                      iconSize={15}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCardMenuId(cardMenuId === proj.id ? null : proj.id);
                      }}
                    />
                    {cardMenuId === proj.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          position: 'absolute',
                          top: 32,
                          right: 0,
                          zIndex: 50,
                          width: 195,
                          padding: 8,
                          borderRadius: radius.lg,
                          backgroundColor: 'var(--surface-white)',
                          boxShadow: shadow.elevated,
                          border: '1px solid var(--hairline)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 2,
                        }}
                      >
                        <button
                          type="button"
                          style={menuItemStyle}
                          onClick={() => {
                            const next = window.prompt('Rename Project:', proj.name);
                            if (next) updateProject(proj.id, { name: next });
                            setCardMenuId(null);
                          }}
                        >
                          Rename Project
                        </button>
                        <button
                          type="button"
                          style={menuItemStyle}
                          onClick={() => {
                            saveProjectAsTemplate(proj.id);
                            setCardMenuId(null);
                          }}
                        >
                          Save as template
                        </button>
                        <button
                          type="button"
                          style={menuItemStyle}
                          onClick={() => {
                            duplicateProject(proj.id);
                            setCardMenuId(null);
                          }}
                        >
                          Duplicate Project
                        </button>
                        <div style={{ display: 'flex', gap: 4, padding: '6px 8px' }}>
                          {(['Active', 'Paused', 'Done'] as const).map((statusOpt) => (
                            <button
                              key={statusOpt}
                              type="button"
                              onClick={() => {
                                updateProject(proj.id, { status: statusOpt });
                                setCardMenuId(null);
                              }}
                              style={{
                                flex: 1,
                                padding: '4px 0',
                                borderRadius: 6,
                                border: 'none',
                                fontSize: 10,
                                fontWeight: 600,
                                backgroundColor: st === statusOpt ? 'var(--blue-ribbon)' : 'var(--surface-tint)',
                                color: st === statusOpt ? '#FFFFFF' : 'var(--type)',
                                cursor: 'pointer',
                              }}
                            >
                              {statusOpt}
                            </button>
                          ))}
                        </div>
                        <div style={{ display: 'flex', gap: 5, padding: '4px 8px' }}>
                          {CARD_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              aria-label={`Set color ${hex}`}
                              onClick={() => {
                                updateProject(proj.id, { statusColor: hex });
                                setCardMenuId(null);
                              }}
                              style={{
                                width: 16,
                                height: 16,
                                borderRadius: 999,
                                border: 'none',
                                backgroundColor: hex,
                                cursor: 'pointer',
                              }}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          style={{ ...menuItemStyle, color: 'var(--red)' }}
                          onClick={() => {
                            archiveProject(proj.id, true);
                            setCardMenuId(null);
                          }}
                        >
                          Archive Project
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div style={{ ...typography.h4 }}>{proj.name}</div>
                  <div style={{ ...typography.captionSmall, marginTop: 2 }}>{proj.projectType ?? 'Project'}</div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Badge tone={st === 'Done' ? 'green' : st === 'Paused' ? 'orange' : 'blue'}>{st}</Badge>
                  <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                    {projTasks.length} tasks
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Button
              size="sm"
              leadingIcon="Plus"
              onClick={() => {
                setNewProjMode('menu');
                setNewProjOpen(true);
              }}
            >
              New Project
            </Button>
          </div>
          <Card padding={12}>
            <Table
              data={activeProjects}
              columns={listColumns}
              keyExtractor={(p) => p.id}
              onRowClick={(p) => navigate(`/projects/${p.id}`)}
            />
          </Card>
        </div>
      )}

      {/* New Project 3-mode Modal */}
      <Modal
        open={newProjOpen}
        onClose={() => setNewProjOpen(false)}
        title="Add new project"
        subtitle={newProjMode === 'menu' ? 'How do you want to start?' : undefined}
        maxWidth={480}
      >
        {newProjMode === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Button variant="secondary" leadingIcon="Plus" onClick={() => setNewProjMode('blank')} style={{ justifyContent: 'flex-start' }}>
              Add a blank project
            </Button>
            <Button variant="secondary" leadingIcon="Sparkles" onClick={() => setNewProjMode('ai')} style={{ justifyContent: 'flex-start' }}>
              Set it up with AI
            </Button>
            <Button variant="secondary" leadingIcon="LayoutGrid" onClick={() => setNewProjMode('templates')} style={{ justifyContent: 'flex-start' }}>
              Browse templates
            </Button>
          </div>
        )}

        {(newProjMode === 'blank' || newProjMode === 'ai') && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCreateProject(newProjMode === 'ai');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <Select
              label="Client *"
              value={projClientId}
              onChange={setProjClientId}
              options={clients.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Input
              label="Project Name *"
              value={projName}
              onChange={(e) => setProjName(e.target.value)}
              placeholder="e.g. Brand Identity Refresh"
              required
            />
            <Select
              label="Project Type *"
              value={projType}
              onChange={setProjType}
              options={projectTypes.map((pt) => ({ value: pt, label: pt }))}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Input label="Due Date (optional)" type="date" value={projDue} onChange={(e) => setProjDue(e.target.value)} />
              <Input label="Budget (USD)" type="number" value={projBudget} onChange={(e) => setProjBudget(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 6 }}>
              <Button type="button" variant="ghost" onClick={() => setNewProjMode('menu')}>
                Back
              </Button>
              <Button type="submit" disabled={!projName.trim()}>
                {newProjMode === 'ai' ? 'Next' : 'Create project'}
              </Button>
            </div>
          </form>
        )}

        {newProjMode === 'templates' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {projectTemplates.length === 0 ? (
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
                No saved templates yet. Open a project menu and choose &ldquo;Save as template&rdquo;.
              </p>
            ) : (
              projectTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    const created = addProject({
                      clientId: clients[0]?.id || 'c1',
                      name: tpl.name,
                      projectType: tpl.projectType,
                      status: 'Active',
                      statusColor: '#1C64F5',
                      dueDate: '2027-01-20',
                      budget: 10000,
                      milestones: ['Brief', 'Concept', 'Design', 'Revisions', 'Handoff'],
                    });
                    tpl.tasks.forEach((tTitle) =>
                      addTask({
                        projectId: created.id,
                        title: tTitle,
                        milestone: 'Design',
                        status: 'To Do',
                        assignee: 'You',
                        dueDate: '2027-01-20',
                        labels: [tpl.projectType],
                      })
                    );
                    setNewProjOpen(false);
                    navigate(`/projects/${created.id}`);
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: radius.xs,
                    border: 'none',
                    backgroundColor: 'var(--surface-tint)',
                    color: 'var(--type)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{tpl.name}</div>
                  <div style={{ ...typography.captionSmall }}>{tpl.tasks.length} tasks</div>
                </button>
              ))
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button variant="ghost" onClick={() => setNewProjMode('menu')}>
                Back
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
        title="How Projects work"
        maxWidth={460}
        footer={<Button onClick={() => setHowItWorksOpen(false)}>Close</Button>}
      >
        <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: 0 }}>
          Organize deliverables on a Kanban board or list, track hours against tasks, manage project files and meetings, and share progress in one click via Client Portal.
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
