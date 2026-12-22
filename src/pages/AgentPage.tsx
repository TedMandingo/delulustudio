import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Icon } from '../components/icons/Icon';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { brandColors, radius } from '../theme/tokens';
import { typography } from '../theme/typography';

const SHORTCUTS = {
  Create: [
    'New project from a brief',
    'Add a client',
    'Start an invoice',
    'Start a proposal',
    'Find fonts & brand refs',
  ],
  'Plan & review': [
    'Plan my day',
    "What's due this week",
    'Triage my tasks',
    'Log my time',
    'Export my time',
    'Draft a client update',
  ],
};

export const AgentPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const enabled = useAppStore((s) => s.features.coworker);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const messages = useAppStore((s) => s.agentMessages);
  const sendPrompt = useAppStore((s) => s.sendAgentPrompt);
  const projects = useAppStore((s) => s.projects).filter((p) => !p.archived);
  const clients = useAppStore((s) => s.clients).filter((c) => !c.archived);

  const [input, setInput] = useState('');
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [attachedContext, setAttachedContext] = useState<string[]>([]);

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Co-worker AI (Mocha)"
        description="An AI teammate that reads your real clients, projects, tasks, and time entries to plan your day and draft work."
        onEnable={() => toggleFeature('coworker')}
      />
    );
  }

  const isPalette = location.pathname.includes('colorpalette');
  const isWidget = location.pathname.includes('basewidget');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const ctx = attachedContext.length ? ` [Context: ${attachedContext.join(', ')}]` : '';
    sendPrompt(`${input.trim()}${ctx}`);
    setInput('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 880, margin: '0 auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>Working with Co-worker Mocha</p>
          <h1 style={{ ...typography.h1, margin: 0 }}>Co-worker · Mocha</h1>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Button size="sm" variant={!isPalette && !isWidget ? 'primary' : 'secondary'} onClick={() => navigate('/agent/new')}>
            Chat
          </Button>
          <Button size="sm" variant={isWidget ? 'primary' : 'secondary'} onClick={() => navigate('/agent/basewidget')}>
            Base Widget
          </Button>
          <Button size="sm" variant={isPalette ? 'primary' : 'secondary'} onClick={() => navigate('/agent/colorpalette')}>
            Color Palette
          </Button>
        </div>
      </header>

      {isPalette ? (
        <Card>
          <h3 style={{ ...typography.h4, margin: '0 0 12px' }}>Token Color Palette</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
            {Object.entries(brandColors)
              .filter(([, v]) => v.startsWith('#'))
              .map(([name, hex]) => (
                <div
                  key={name}
                  style={{
                    padding: 10,
                    borderRadius: radius.lg,
                    backgroundColor: 'var(--surface-tint)',
                  }}
                >
                  <div style={{ height: 36, borderRadius: radius.xs, backgroundColor: hex, marginBottom: 8 }} />
                  <div style={{ ...typography.labelSmall }}>{name}</div>
                  <div style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{hex}</div>
                </div>
              ))}
          </div>
        </Card>
      ) : isWidget ? (
        <Card>
          <h3 style={{ ...typography.h4, margin: '0 0 8px' }}>Base Widget Builder</h3>
          <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 0 16px' }}>
            Preview of an agent-generated summary card bound to live studio metrics.
          </p>
          <div style={{ padding: 16, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
            <Badge tone="lime">Live Widget</Badge>
            <div style={{ ...typography.h3, marginTop: 8 }}>Studio Pulse</div>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
              All cards are borderless and inherit workspace typography and semantic surface tokens.
            </p>
          </div>
        </Card>
      ) : (
        <>
          {/* Suggested prompts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ ...typography.labelSmall, color: 'var(--type-60)' }}>What can I help with?</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {[
                'Help me plan my day',
                'Help me reply to a client’s email',
                'Help me turn a rough idea into next steps',
                'Draft an invoice from logged hours',
              ].map((q) => (
                <Button key={q} size="sm" variant="secondary" leadingIcon="Sparkles" onClick={() => sendPrompt(q)}>
                  {q}
                </Button>
              ))}
            </div>
          </div>

          {/* Chat Thread */}
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    maxWidth: '85%',
                    padding: '12px 16px',
                    borderRadius: radius.lg,
                    backgroundColor: msg.role === 'user' ? 'var(--blue-ribbon)' : 'var(--surface-tint)',
                    color: msg.role === 'user' ? '#FFFFFF' : 'var(--type)',
                  }}
                >
                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      {msg.toolCalls.map((tc) => (
                        <span
                          key={tc.id}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '4px 8px',
                            borderRadius: radius.xs,
                            backgroundColor: 'var(--surface-white)',
                            color: 'var(--type)',
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        >
                          <Icon name="Bot" size={12} color="var(--blue-ribbon)" />
                          {tc.label} ({tc.resultCount})
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ ...typography.bodyMedium, whiteSpace: 'pre-line' }}>{msg.content}</div>
                </div>
                <span style={{ ...typography.monoXs, color: 'var(--type-40)' }}>{msg.createdAt}</span>
              </div>
            ))}

            {attachedContext.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {attachedContext.map((ctx) => (
                  <button
                    key={ctx}
                    type="button"
                    onClick={() => setAttachedContext((p) => p.filter((x) => x !== ctx))}
                    style={{
                      border: 'none',
                      borderRadius: radius.pill,
                      backgroundColor: 'var(--highlighter)',
                      color: '#161616',
                      padding: '4px 10px',
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {ctx} ×
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Plan my day… or Draft something…"
                />
                <Button type="submit" leadingIcon="Send">
                  Send
                </Button>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="button" size="sm" variant="ghost" leadingIcon="Plus" onClick={() => setContextOpen(true)}>
                  Add context
                </Button>
                <Button type="button" size="sm" variant="ghost" leadingIcon="Sparkles" onClick={() => setShortcutsOpen(true)}>
                  Shortcuts
                </Button>
              </div>
            </form>
          </Card>

          {/* Shortcuts Modal */}
          <Modal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} title="Co-worker Shortcuts" maxWidth={520}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {Object.entries(SHORTCUTS).map(([grp, list]) => (
                <div key={grp}>
                  <div style={{ ...typography.labelSmall, color: 'var(--type-60)', marginBottom: 8 }}>{grp}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {list.map((sc) => (
                      <Button
                        key={sc}
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          sendPrompt(sc);
                          setShortcutsOpen(false);
                        }}
                      >
                        {sc}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Modal>

          {/* Add Context Modal */}
          <Modal open={contextOpen} onClose={() => setContextOpen(false)} title="Add context" maxWidth={460}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[...projects.map((p) => `Project: ${p.name}`), ...clients.map((c) => `Client: ${c.name}`)].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setAttachedContext((p) => (p.includes(item) ? p : [...p, item]));
                    setContextOpen(false);
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: radius.xs,
                    border: 'none',
                    backgroundColor: 'var(--surface-tint)',
                    color: 'var(--type)',
                    textAlign: 'left',
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </Modal>
        </>
      )}
    </div>
  );
};
