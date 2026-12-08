import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Icon } from '../components/icons/Icon';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { brandColors, radius } from '../theme/tokens';
import { typography } from '../theme/typography';

export const AgentPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const enabled = useAppStore((s) => s.features.coworker);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const messages = useAppStore((s) => s.agentMessages);
  const sendPrompt = useAppStore((s) => s.sendAgentPrompt);

  const [input, setInput] = useState('');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Co-worker AI"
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
    sendPrompt(input.trim());
    setInput('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 880, margin: '0 auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>Connected to live workspace data</p>
          <h1 style={{ ...typography.h1, margin: 0 }}>Co-worker</h1>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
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
          {/* Quick prompts */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              'Plan my day from today’s tasks',
              'Draft an invoice from logged hours',
              'Draft a client update for Kova Roasters',
            ].map((q) => (
              <Button key={q} size="sm" variant="secondary" leadingIcon="Sparkles" onClick={() => sendPrompt(q)}>
                {q}
              </Button>
            ))}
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

            <form onSubmit={handleSend} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Co-worker to plan your day, draft an invoice, or summarize a project…"
              />
              <Button type="submit" leadingIcon="Send">
                Send
              </Button>
            </form>
          </Card>
        </>
      )}
    </div>
  );
};
