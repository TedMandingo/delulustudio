import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/icons/Icon';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { WeekDay } from '../types/monodesk';

const DAYS: WeekDay[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const formatMinutes = (mins: number) => {
  if (!mins) return '—';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
};

export const TimeTrackingPage: React.FC = () => {
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const timeEntries = useAppStore((s) => s.timeEntries);
  const upsertTimeEntry = useAppStore((s) => s.upsertTimeEntry);
  const startTimer = useAppStore((s) => s.startTimer);
  const runningTaskId = useAppStore((s) => s.runningTaskId);
  const stopTimer = useAppStore((s) => s.stopTimer);

  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('week');
  const [editingCell, setEditingCell] = useState<{ taskId: string; day: WeekDay } | null>(null);
  const [editValue, setEditValue] = useState('');

  const visibleDays: WeekDay[] = period === 'day' ? ['Tue'] : DAYS;

  const getMinutes = (taskId: string, day: WeekDay) =>
    timeEntries.find((e) => e.taskId === taskId && e.day === day)?.minutes ?? 0;

  const commitEdit = (taskId: string, projectId: string, day: WeekDay) => {
    const mins = Math.max(0, Math.round(Number(editValue) || 0));
    upsertTimeEntry(taskId, projectId, day, mins);
    setEditingCell(null);
  };

  const totalWeekMinutes = timeEntries.reduce((s, e) => s + e.minutes, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>
            Total logged: {formatMinutes(totalWeekMinutes)}
          </p>
          <h1 style={{ ...typography.h1, margin: 0 }}>Time Tracking</h1>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['day', 'week', 'month'] as const).map((p) => (
            <Button
              key={p}
              size="sm"
              variant={period === p ? 'primary' : 'secondary'}
              onClick={() => setPeriod(p)}
            >
              {p[0].toUpperCase() + p.slice(1)}
            </Button>
          ))}
        </div>
      </header>

      <Card padding={16} style={{ overflowX: 'auto' }}>
        <p style={{ ...typography.caption, margin: '0 0 12px' }}>
          Click any cell to edit logged minutes inline, or start the global timer on any task.
        </p>
        <div style={{ minWidth: period === 'day' ? 420 : 860 }}>
          {/* Grid Header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `280px repeat(${visibleDays.length}, 1fr) 90px`,
              gap: 8,
              padding: '8px 10px',
              borderBottom: '1px solid var(--hairline)',
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--type-60)',
            }}
          >
            <span>Task</span>
            {visibleDays.map((d) => (
              <span key={d} style={{ textAlign: 'center' }}>
                {d}
              </span>
            ))}
            <span style={{ textAlign: 'right' }}>Total</span>
          </div>

          {/* Grid Rows */}
          {tasks.map((task) => {
            const proj = projects.find((p) => p.id === task.projectId);
            const isRunning = runningTaskId === task.id;
            const rowTotal = visibleDays.reduce((s, d) => s + getMinutes(task.id, d), 0);

            return (
              <div
                key={task.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: `280px repeat(${visibleDays.length}, 1fr) 90px`,
                  gap: 8,
                  alignItems: 'center',
                  padding: '10px 10px',
                  borderBottom: '1px solid var(--hairline)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <button
                    type="button"
                    aria-label={isRunning ? 'Stop timer' : `Start timer for ${task.title}`}
                    onClick={() => (isRunning ? stopTimer() : startTimer(task.id))}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: radius.pill,
                      border: 'none',
                      backgroundColor: isRunning ? 'var(--red)' : 'var(--surface-tint)',
                      color: isRunning ? '#FFFFFF' : 'var(--type)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={isRunning ? 'Square' : 'Play'} size={11} />
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        ...typography.bodySmall,
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {task.title}
                    </div>
                    <div style={{ ...typography.captionSmall }}>{proj?.name}</div>
                  </div>
                </div>

                {visibleDays.map((day) => {
                  const mins = getMinutes(task.id, day);
                  const isEditing = editingCell?.taskId === task.id && editingCell?.day === day;
                  return (
                    <div key={day} style={{ display: 'flex', justifyContent: 'center' }}>
                      {isEditing ? (
                        <input
                          autoFocus
                          type="number"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => commitEdit(task.id, task.projectId, day)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(task.id, task.projectId, day);
                            if (e.key === 'Escape') setEditingCell(null);
                          }}
                          style={{
                            width: 64,
                            height: 30,
                            borderRadius: radius.xs,
                            border: '1.5px solid var(--blue-ribbon)',
                            backgroundColor: 'var(--surface-tint)',
                            color: 'var(--type)',
                            textAlign: 'center',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 12,
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCell({ taskId: task.id, day });
                            setEditValue(String(mins));
                          }}
                          style={{
                            minWidth: 60,
                            height: 30,
                            borderRadius: radius.xs,
                            border: 'none',
                            backgroundColor: mins > 0 ? 'var(--surface-tint)' : 'transparent',
                            color: mins > 0 ? 'var(--type)' : 'var(--type-40)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 12,
                            cursor: 'pointer',
                          }}
                        >
                          {formatMinutes(mins)}
                        </button>
                      )}
                    </div>
                  );
                })}

                <div style={{ textAlign: 'right', ...typography.monoSmall }}>
                  {formatMinutes(rowTotal)}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
