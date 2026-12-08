import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { typography } from '../theme/typography';

export const PortalHomePage: React.FC = () => {
  const navigate = useNavigate();
  const portals = useAppStore((s) => s.clientPortals);
  const clients = useAppStore((s) => s.clients);
  const projects = useAppStore((s) => s.projects);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header>
        <p style={{ ...typography.caption, margin: '0 0 6px' }}>Shareable client spaces</p>
        <h1 style={{ ...typography.h1, margin: 0 }}>Client Portals</h1>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        {portals.map((portal) => {
          const client = clients.find((c) => c.id === portal.clientId);
          const project = projects.find((p) => p.id === portal.projectId);
          const approved = portal.milestones.filter((m) => m.status === 'Approved').length;

          return (
            <Card key={portal.id} hoverable style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar name={client?.name ?? 'C'} color={client?.avatarColor} size={28} />
                  <div>
                    <div style={{ ...typography.h4 }}>{client?.name}</div>
                    <div style={{ ...typography.captionSmall }}>{project?.name}</div>
                  </div>
                </div>
                <Badge tone="blue">
                  {approved}/{portal.milestones.length} approved
                </Badge>
              </div>
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
                {portal.welcomeNote}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ ...typography.monoXs, color: 'var(--type-40)' }}>/client-portal/{portal.slug}</span>
                <Button
                  size="sm"
                  variant="secondary"
                  trailingChevron
                  onClick={() => navigate(`/client-portal/${portal.slug}`)}
                >
                  Open portal
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
