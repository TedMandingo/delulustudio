import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Input, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { typography } from '../theme/typography';
import { radius } from '../theme/tokens';
import type { UpdateTemplateType } from '../types/monodesk';

const TEMPLATES: { value: UpdateTemplateType; label: string }[] = [
  { value: 'kickoff', label: 'Kickoff' },
  { value: 'status', label: 'Status Roundup' },
  { value: 'milestone', label: 'Milestone Win' },
  { value: 'nudge', label: 'Review Nudge' },
  { value: 'freeform', label: 'Freeform Message' },
];

export const ClientUpdatesPage: React.FC = () => {
  const projects = useAppStore((s) => s.projects).filter((p) => !p.archived);
  const clients = useAppStore((s) => s.clients);
  const tasks = useAppStore((s) => s.tasks);
  const updates = useAppStore((s) => s.clientUpdates);
  const addClientUpdate = useAppStore((s) => s.addClientUpdate);

  const [projectId, setProjectId] = useState(projects[0]?.id ?? 'p1');
  const [template, setTemplate] = useState<UpdateTemplateType>('status');
  const [subject, setSubject] = useState('Weekly Project Update');
  const [body, setBody] = useState('');

  const generateDraft = () => {
    const proj = projects.find((p) => p.id === projectId);
    const client = clients.find((c) => c.id === proj?.clientId);
    const projTasks = tasks.filter((t) => t.projectId === projectId);
    const done = projTasks.filter((t) => t.status === 'Done').map((t) => t.title);
    const inProgress = projTasks.filter((t) => t.status === 'In Progress').map((t) => t.title);

    const greeting = `Hi ${client?.contactName?.split(' ')[0] ?? 'there'},`;
    if (template === 'kickoff') {
      setSubject(`${proj?.name} — Kickoff & Next Steps`);
      setBody(`${greeting}\n\nExcited to kick off ${proj?.name}! Your Client Portal is live and we're starting on: ${inProgress.join(', ') || 'initial discovery'}.`);
    } else if (template === 'milestone') {
      setSubject(`${proj?.name} — Milestone Ready for Review`);
      setBody(`${greeting}\n\nGreat news — we just completed ${done[0] ?? 'our latest milestone'}. Please review and approve in your Client Portal.`);
    } else if (template === 'nudge') {
      setSubject(`Quick nudge: ${proj?.name} feedback`);
      setBody(`${greeting}\n\nJust checking in on the latest proofs for ${proj?.name} so we stay on track for ${proj?.dueDate}.`);
    } else {
      setSubject(`${proj?.name} — Status Roundup`);
      setBody(
        `${greeting}\n\nHere is where things stand on ${proj?.name}:\n• Completed: ${done.join(', ') || 'Initial setup'}\n• In progress: ${inProgress.join(', ') || 'Core deliverables'}\n• Target date: ${proj?.dueDate}`
      );
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const proj = projects.find((p) => p.id === projectId);
    if (!proj || !body.trim()) return;
    addClientUpdate({
      projectId: proj.id,
      clientId: proj.clientId,
      template,
      subject,
      body,
    });
    setBody('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header>
        <p style={{ ...typography.caption, margin: '0 0 6px' }}>One-click updates from real project data</p>
        <h1 style={{ ...typography.h1, margin: 0 }}>Client Updates</h1>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <Card>
          <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Select
              label="Project"
              value={projectId}
              onChange={setProjectId}
              options={projects.map((p) => ({ value: p.id, label: p.name }))}
            />
            <Select
              label="Template"
              value={template}
              onChange={(v) => setTemplate(v as UpdateTemplateType)}
              options={TEMPLATES}
            />
            <Button type="button" variant="secondary" leadingIcon="Sparkles" onClick={generateDraft}>
              Generate from project data
            </Button>
            <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
            <Textarea
              label="Message"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Click 'Generate from project data' or write a custom update…"
              style={{ minHeight: 140 }}
              required
            />
            <Button type="submit" leadingIcon="Send">
              Send update
            </Button>
          </form>
        </Card>

        <Card>
          <h3 style={{ ...typography.h4, margin: '0 0 12px' }}>Sent Updates</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {updates.map((u) => (
              <div key={u.id} style={{ padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Badge tone="blue">{u.template}</Badge>
                  <span style={{ ...typography.monoXs, color: 'var(--type-40)' }}>{u.sentAt}</span>
                </div>
                <div style={{ ...typography.bodyMedium, marginBottom: 4 }}>{u.subject}</div>
                <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0, whiteSpace: 'pre-line' }}>
                  {u.body}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
