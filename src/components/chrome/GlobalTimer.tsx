import React, { useEffect, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { Icon } from '../icons/Icon';
import { radius, shadow } from '../../theme/tokens';

export const GlobalTimer: React.FC = () => {
  const runningTaskId = useAppStore((s) => s.runningTaskId);
  const timerStartedAt = useAppStore((s) => s.timerStartedAt);
  const showTimerInTab = useAppStore((s) => s.showTimerInTab);
  const tasks = useAppStore((s) => s.tasks);
  const stopTimer = useAppStore((s) => s.stopTimer);

  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!runningTaskId) {
      document.title = 'MonoDesk — Less Admin. More creative flow.';
      return;
    }
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(id);
      document.title = 'MonoDesk — Less Admin. More creative flow.';
    };
  }, [runningTaskId]);

  const task = tasks.find((t) => t.id === runningTaskId);
  const totalSec = runningTaskId && timerStartedAt ? Math.max(0, Math.floor((now - timerStartedAt) / 1000)) : 0;
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');

  useEffect(() => {
    if (runningTaskId && showTimerInTab) {
      document.title = `${mins}:${secs} · ${task?.title ?? 'Timer'} — MonoDesk`;
    } else {
      document.title = 'MonoDesk — Less Admin. More creative flow.';
    }
  }, [runningTaskId, showTimerInTab, mins, secs, task?.title]);

  if (!runningTaskId || !timerStartedAt) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 90,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '8px 10px 8px 14px',
        borderRadius: radius.pill,
        backgroundColor: 'var(--gray12)',
        color: '#FFFFFF',
        boxShadow: shadow.elevated,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: radius.pill,
          backgroundColor: 'var(--highlighter)',
        }}
      />
      <span
        style={{
          fontSize: 13,
          fontWeight: 500,
          maxWidth: 220,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {task?.title ?? 'Running timer'}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--highlighter)',
        }}
      >
        {mins}:{secs}
      </span>
      <button
        type="button"
        aria-label="Stop timer"
        onClick={stopTimer}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          height: 28,
          padding: '0 10px',
          borderRadius: radius.pill,
          border: 'none',
          backgroundColor: 'var(--red)',
          color: '#FFFFFF',
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <Icon name="Square" size={12} />
        Stop
      </button>
    </div>
  );
};
