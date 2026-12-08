import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { EmptyState, ConfirmDialog } from '../components/ui/FeedbackStates';
import { Icon } from '../components/icons/Icon';
import { radius, size } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { TaskStatus } from '../types/monodesk';

const STAGES: TaskStatus[] = ['Todo', 'In Progress', 'Review', 'Done'];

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
  const clients = useAppStore((s) => s.clients);
  const tasks = useAppStore((s) => s.tasks);
  const addProject = useAppStore((s) => s.addProject);
  const archiveProject = useAppStore((s) => s.archiveProject);
  const addTask = useAppStore((s) => s.addTask);
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);
  const startTimer = useAppStore((s) => s.startTimer);

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [newProjOpen, setNewProjOpen] = useState(false);
  const [projName, setProjName] = useState('');
  const [projClientId, setProjClientId] = useState(clients[0]?.id ?? '');
  const [projBudget, setProjBudget] = useState('10000');

  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProjectId, setTaskProjectId] = useState(projectId ?? projects[0]?.id ?? '');
  const [taskLabel, setTaskLabel] = useState('Design');

  const [detailTab, setDetailTab] = useState<'Projects' | 'Clients' | 'Files'>('Projects');
  const [archiveTarget, setArchiveTarget] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const activeProjects = projects.filter((p) => (isArchivedView ? p.archived : !p.archived));
  const selectedProject = projectId ? projects.find((p) => p.id === projectId) : undefined;
  const visibleTasks = selectedProject
    ? tasks.filter((t) => t.projectId === selectedProject.id)
    : tasks.filter((t) => activeProjects.some((p) => p.id === t.projectId));

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    const created = addProject({
      clientId: projClientId || clients[0]?.id || 'c1',
      name: projName.trim(),
      status: 'Active',
      statusColor: '#1C64F5',
      dueDate: '2027-01-20',
      budget: Number(projBudget) || 8000,
    });
    setProjName('');
    setNewProjOpen(false);
    navigate(`/projects/${created.id}`);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addTask({
      projectId: selectedProject?.id ?? taskProjectId,
      title: taskTitle.trim(),
      status: 'Todo',
      assignee: 'You',
      dueDate: 'Dec 15',
      labels: [taskLabel],
      plannedDay: 'Thu',
    });
    setTaskTitle('');
    setNewTaskOpen(false);
  };

  // Project Detail View
  if (selectedProject) {
    const client = clients.find((c) => c.id === selectedProject.clientId);
    const doneCount = visibleTasks.filter((t) => t.status === 'Done').length;
    const progress = visibleTasks.length ? Math.round((doneCount / visibleTasks.length) * 100) : 0;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button variant="ghost" size="sm" leadingIcon="ArrowLeft" onClick={() => navigate('/projects')}>
              Projects
            </Button>
            <Avatar name={client?.name ?? selectedProject.name} color={client?.avatarColor} size={28} />
            <div>
              <h1 style={{ ...typography.h2, margin: 0 }}>{selectedProject.name}</h1>
              <span style={{ ...typography.caption }}>
                {client?.name} · Due {selectedProject.dueDate} · {progress}% complete
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" size="sm" leadingIcon="Archive" onClick={() => setArchiveTarget(selectedProject.id)}>
              Archive
            </Button>
            <Button size="sm" leadingIcon="Plus" onClick={() => setNewTaskOpen(true)}>
              Add task
            </Button>
          </div>
        </div>

        {/* Tabs: Clients / Projects / Files */}
        <div style={{ display: 'flex', gap: 6 }}>
          {(['Projects', 'Clients', 'Files'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setDetailTab(tab)}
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

        {detailTab === 'Projects' && (
          <Card padding={12}>
            {visibleTasks.length === 0 ? (
              <EmptyState
                icon="ListChecks"
                title="No tasks yet"
                description="Break this project down into deliverables and start tracking time."
                actionLabel="Add first task"
                onAction={() => setNewTaskOpen(true)}
              />
            ) : (
              visibleTasks.map((t) => (
                <div
                  key={t.id}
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
                    <Badge tone={t.status === 'Done' ? 'green' : t.status === 'Review' ? 'orange' : 'blue'}>
                      {t.status}
                    </Badge>
                    <span style={{ ...typography.bodyMedium }}>{t.title}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ ...typography.monoSmall, color: 'var(--type-60)' }}>
                      {formatHours(t.trackedMinutes)}
                    </span>
                    <Button size="sm" variant="ghost" leadingIcon="Play" onClick={() => startTimer(t.id)}>
                      Timer
                    </Button>
                  </div>
                </div>
              ))
            )}
          </Card>
        )}

        {detailTab === 'Clients' && (
          <Card>
            <h3 style={{ ...typography.h4, margin: '0 0 8px' }}>{client?.name ?? 'Client'}</h3>
            <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 0 12px' }}>
              Contact: {client?.contactName} ({client?.contactEmail}) · {client?.website}
            </p>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
              Preferences: {client?.preferences}
            </p>
          </Card>
        )}

        {detailTab === 'Files' && (
          <Card>
            {selectedProject.files.length === 0 ? (
              <EmptyState
                icon="FileText"
                title="No files uploaded"
                description="Deliverables, briefs, and assets shared with this project will appear here."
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

        <ConfirmDialog
          open={Boolean(archiveTarget)}
          onClose={() => setArchiveTarget(null)}
          onConfirm={() => {
            if (archiveTarget) {
              archiveProject(archiveTarget, true);
              navigate('/projects');
            }
          }}
          title={`Archive "${selectedProject.name}"?`}
          description="Archived projects move to /projects/archived and can be restored anytime."
          confirmLabel="Archive project"
        />

        <Modal open={newTaskOpen} onClose={() => setNewTaskOpen(false)} title="New Task">
          <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input
              label="Task title"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Export press-ready PDF"
              required
            />
            <Input
              label="Label"
              value={taskLabel}
              onChange={(e) => setTaskLabel(e.target.value)}
            />
            <Button type="submit">Create task</Button>
          </form>
        </Modal>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>
            {isArchivedView ? 'Archived workspace projects' : `${activeProjects.length} active engagements`}
          </p>
          <h1 style={{ ...typography.h1, margin: 0 }}>
            {isArchivedView ? 'Archived Projects' : 'Projects'}
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(isArchivedView ? '/projects' : '/projects/archived')}
          >
            {isArchivedView ? 'Back to active' : 'Archived'}
          </Button>
          <Button
            variant={viewMode === 'board' ? 'primary' : 'secondary'}
            size="sm"
            leadingIcon="Kanban"
            onClick={() => setViewMode('board')}
          >
            Board
          </Button>
          <Button
            variant={viewMode === 'list' ? 'primary' : 'secondary'}
            size="sm"
            leadingIcon="ListChecks"
            onClick={() => setViewMode('list')}
          >
            List
          </Button>
          <Button size="sm" leadingIcon="Plus" onClick={() => setNewProjOpen(true)}>
            New project
          </Button>
        </div>
      </header>

      {activeProjects.length === 0 ? (
        <EmptyState
          icon="FolderOpen"
          title={isArchivedView ? 'No archived projects' : 'No projects yet'}
          description="Create a project or convert a signed proposal to start delivering work."
          actionLabel={isArchivedView ? undefined : 'New project'}
          onAction={isArchivedView ? undefined : () => setNewProjOpen(true)}
        />
      ) : viewMode === 'list' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {activeProjects.map((proj) => {
            const client = clients.find((c) => c.id === proj.clientId);
            const projTasks = tasks.filter((t) => t.projectId === proj.id);
            const done = projTasks.filter((t) => t.status === 'Done').length;
            const pct = projTasks.length ? Math.round((done / projTasks.length) * 100) : 0;
            return (
              <Card
                key={proj.id}
                hoverable
                onClick={() => navigate(`/projects/${proj.id}`)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={client?.name ?? proj.name} color={client?.avatarColor} size={24} />
                    <span style={{ ...typography.caption }}>{client?.name}</span>
                  </div>
                  <Badge dot tone={proj.status === 'Active' ? 'blue' : proj.status === 'In Review' ? 'orange' : 'purple'}>
                    {proj.status}
                  </Badge>
                </div>
                <div style={{ ...typography.h4 }}>{proj.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                  <span style={{ ...typography.monoSmall, color: 'var(--type-60)' }}>
                    {projTasks.length} tasks · {pct}%
                  </span>
                  {isArchivedView && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        archiveProject(proj.id, false);
                      }}
                    >
                      Restore
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Kanban Board */
        <div
          style={{
            maxWidth: size.kanbanBoardMaxWidth,
            padding: `0 0 ${size.kanbanBoardPadding}px`,
            overflowX: 'auto',
          }}
        >
          <div style={{ display: 'flex', gap: size.kanbanColumnGap, minWidth: 960 }}>
            {STAGES.map((stage) => {
              const colTasks = visibleTasks.filter((t) => t.status === stage);
              return (
                <div
                  key={stage}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedTaskId) {
                      updateTaskStatus(draggedTaskId, stage);
                      setDraggedTaskId(null);
                    }
                  }}
                  style={{
                    flex: 1,
                    minWidth: 240,
                    backgroundColor: 'var(--surface-subtle)',
                    borderRadius: radius.xl,
                    padding: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 4px' }}>
                    <span style={{ ...typography.labelSmall }}>{stage}</span>
                    <Badge tone="neutral">{colTasks.length}</Badge>
                  </div>
                  {colTasks.map((t) => {
                    const proj = projects.find((p) => p.id === t.projectId);
                    const client = clients.find((c) => c.id === proj?.clientId);
                    return (
                      <Card
                        key={t.id}
                        padding={14}
                        cardRadius={radius.lg}
                        hoverable
                        draggable
                        onDragStart={() => setDraggedTaskId(t.id)}
                        style={{ cursor: 'grab', display: 'flex', flexDirection: 'column', gap: 10 }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Avatar name={client?.name ?? 'S'} color={client?.avatarColor} size={18} />
                            <span style={{ ...typography.captionSmall }}>{proj?.name}</span>
                          </span>
                          <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                            {formatHours(t.trackedMinutes)}
                          </span>
                        </div>
                        <div style={{ ...typography.bodyMedium }}>{t.title}</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {t.labels.map((l) => (
                              <Badge key={l} tone="neutral">
                                {l}
                              </Badge>
                            ))}
                          </div>
                          <button
                            type="button"
                            aria-label={`Start timer for ${t.title}`}
                            onClick={() => startTimer(t.id)}
                            style={{
                              border: 'none',
                              background: 'var(--surface-tint)',
                              borderRadius: radius.pill,
                              width: 24,
                              height: 24,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: 'var(--type)',
                            }}
                          >
                            <Icon name="Play" size={11} />
                          </button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Modal open={newProjOpen} onClose={() => setNewProjOpen(false)} title="New Project">
        <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Project name"
            value={projName}
            onChange={(e) => setProjName(e.target.value)}
            placeholder="e.g. Brand Identity Refresh"
            required
          />
          <Select
            label="Client"
            value={projClientId}
            onChange={setProjClientId}
            options={clients.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Input
            label="Budget (USD)"
            type="number"
            value={projBudget}
            onChange={(e) => setProjBudget(e.target.value)}
          />
          <Button type="submit">Create project</Button>
        </form>
      </Modal>
    </div>
  );
};
