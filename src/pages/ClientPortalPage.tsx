import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';

export const ClientPortalPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const portals = useAppStore((s) => s.clientPortals);
  const clients = useAppStore((s) => s.clients);
  const projects = useAppStore((s) => s.projects);
  const branding = useAppStore((s) => s.branding);
  const updateMilestone = useAppStore((s) => s.updatePortalMilestone);
  const addFeedback = useAppStore((s) => s.addPortalFeedback);

  const portal = portals.find((p) => p.slug === slug) ?? portals[0];
  const client = clients.find((c) => c.id === portal?.clientId);
  const project = projects.find((p) => p.id === portal?.projectId);

  const [comment, setComment] = useState('');

  if (!portal) return null;

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addFeedback(portal.id, client?.contactName ?? 'Client', comment.trim());
    setComment('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 880, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Button variant="ghost" size="sm" leadingIcon="ArrowLeft" onClick={() => navigate('/portal-home')}>
          All portals
        </Button>
        <Badge tone="neutral">Public Client View</Badge>
      </div>

      {/* Branded calmer header */}
      <Card
        padding={28}
        style={{
          backgroundColor: branding.brandColor,
          color: '#FFFFFF',
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.85, marginBottom: 8 }}>
          {branding.logoText} × {client?.name}
        </div>
        <h1 style={{ ...typography.h1, color: '#FFFFFF', margin: '0 0 8px' }}>{project?.name}</h1>
        <p style={{ ...typography.bodyMedium, color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          {portal.welcomeNote}
        </p>
      </Card>

      {/* Milestones & Approvals */}
      <Card>
        <h2 style={{ ...typography.h3, margin: '0 0 14px' }}>Milestones &amp; Approvals</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {portal.milestones.map((m) => (
            <div
              key={m.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                padding: '12px 14px',
                borderRadius: radius.lg,
                backgroundColor: 'var(--surface-tint)',
              }}
            >
              <span style={{ ...typography.bodyMedium }}>{m.title}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Badge
                  tone={
                    m.status === 'Approved'
                      ? 'green'
                      : m.status === 'Changes Requested'
                        ? 'orange'
                        : 'neutral'
                  }
                >
                  {m.status}
                </Badge>
                {m.status !== 'Approved' && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => updateMilestone(portal.id, m.id, 'Changes Requested')}
                    >
                      Request changes
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => updateMilestone(portal.id, m.id, 'Approved')}
                    >
                      Approve
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Shared Files */}
      <Card>
        <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>Deliverables &amp; Files</h2>
        {project?.files.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {project.files.map((f) => (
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
                <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{f.size}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>No files shared yet.</p>
        )}
      </Card>

      {/* Feedback Thread */}
      <Card>
        <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>Feedback Thread</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
          {portal.feedback.map((fb) => (
            <div key={fb.id} style={{ padding: 12, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ ...typography.labelSmall }}>{fb.author}</span>
                <span style={{ ...typography.captionSmall }}>{fb.createdAt}</span>
              </div>
              <p style={{ ...typography.bodySmall, margin: 0 }}>{fb.text}</p>
            </div>
          ))}
        </div>
        <form onSubmit={handleComment} style={{ display: 'flex', gap: 8 }}>
          <Input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Leave feedback or approval notes…"
          />
          <Button type="submit">Post</Button>
        </form>
      </Card>
    </div>
  );
};
