import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';
import { Table, type TableColumn } from '../components/ui/Table';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { Icon } from '../components/icons/Icon';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { ClientPortal } from '../types/monodesk';

export const PortalHomePage: React.FC = () => {
  const navigate = useNavigate();
  const enabled = useAppStore((s) => s.features.clientPortals);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const portals = useAppStore((s) => s.clientPortals);
  const clients = useAppStore((s) => s.clients);
  const projects = useAppStore((s) => s.projects).filter((p) => !p.archived);
  const createPortalForProject = useAppStore((s) => s.createPortalForProject);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [setupStep, setSetupStep] = useState<'menu' | 'existing' | 'templates'>('menu');
  const [chosenProjectId, setChosenProjectId] = useState('');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Client Portals"
        description="A shared space where clients see deliverables and send requests."
        onEnable={() => toggleFeature('clientPortals')}
      />
    );
  }

  const projectsWithoutPortal = projects.filter(
    (p) => !portals.some((cp) => cp.projectId === p.id)
  );

  const columns: TableColumn<ClientPortal>[] = [
    {
      key: 'portal',
      header: 'Portal',
      flex: 2.5,
      minWidth: 180,
      sortable: true,
      sortValue: (cp) => projects.find((p) => p.id === cp.projectId)?.name ?? cp.slug,
      render: (cp) => {
        const proj = projects.find((p) => p.id === cp.projectId);
        return <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{proj?.name ?? cp.slug}</span>;
      },
    },
    {
      key: 'client',
      header: 'Client',
      flex: 2,
      minWidth: 150,
      sortable: true,
      sortValue: (cp) => clients.find((c) => c.id === cp.clientId)?.name ?? '',
      render: (cp) => {
        const client = clients.find((c) => c.id === cp.clientId);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar name={client?.name ?? 'C'} color={client?.avatarColor} size={22} />
            <span style={{ ...typography.bodySmall }}>{client?.name ?? 'Unassigned'}</span>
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
      sortValue: (cp) => cp.status,
      render: (cp) => (
        <Badge tone={cp.status === 'Live' ? 'green' : 'neutral'}>{cp.status}</Badge>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      flex: 1,
      minWidth: 110,
      sortable: true,
      sortValue: (cp) => cp.updatedAt,
      render: (cp) => <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{cp.updatedAt}</span>,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ ...typography.h1, margin: 0 }}>Client Portals</h1>
          <p style={{ ...typography.caption, margin: '4px 0 0' }}>
            Clients with projects that have a client portal
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Grid / List Toggle */}
          <div style={{ display: 'inline-flex', padding: 3, borderRadius: radius.xs, backgroundColor: 'var(--surface-white)', gap: 2 }}>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: viewMode === 'grid' ? 'var(--surface-tint)' : 'transparent',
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
              onClick={() => setViewMode('list')}
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: viewMode === 'list' ? 'var(--surface-tint)' : 'transparent',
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
            How Client Portal works
          </Button>
          <Button
            size="sm"
            leadingIcon="Plus"
            onClick={() => {
              setSetupStep('menu');
              setSetupOpen(true);
            }}
          >
            Add Client Portal
          </Button>
        </div>
      </header>

      {viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 16 }}>
          {portals.map((portal) => {
            const client = clients.find((c) => c.id === portal.clientId);
            const project = projects.find((p) => p.id === portal.projectId);
            const milestones = portal.milestones ?? [];
            const deliverables = portal.deliverables ?? [];
            const approved = milestones.filter((m) => m.status === 'Approved').length;
            const pendingApprovals = deliverables.filter((d) => d.status === 'Pending').length;
            const status = portal.status ?? 'Live';

            return (
              <Card
                key={portal.id}
                hoverable
                onClick={() => navigate(`/client-portal/${portal.slug}`)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={client?.name ?? 'C'} color={client?.avatarColor} size={28} />
                    <div>
                      <div style={{ ...typography.h4 }}>{client?.name ?? 'Unassigned'}</div>
                      <div style={{ ...typography.captionSmall }}>{project?.name ?? portal.slug}</div>
                    </div>
                  </div>
                  <Badge tone={status === 'Live' ? 'green' : 'neutral'}>{status}</Badge>
                </div>

                <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
                  {portal.welcomeNote}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>
                    {approved}/{milestones.length} milestones · {pendingApprovals} pending
                  </span>
                  <span style={{ ...typography.captionSmall, color: 'var(--blue-ribbon)', fontWeight: 600 }}>
                    Open →
                  </span>
                </div>
              </Card>
            );
          })}

          {/* Dashed Add client portal card */}
          <Card
            hoverable
            onClick={() => {
              setSetupStep('menu');
              setSetupOpen(true);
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
              minHeight: 164,
            }}
          >
            <Icon name="Plus" size={20} color="var(--blue-ribbon)" />
            <span style={{ ...typography.h4 }}>Add client portal</span>
          </Card>
        </div>
      ) : (
        <Card padding={12}>
          <Table
            data={portals}
            columns={columns}
            keyExtractor={(cp) => cp.id}
            onRowClick={(cp) => navigate(`/client-portal/${cp.slug}`)}
          />
        </Card>
      )}

      {/* Set up Client Portal Modal */}
      <Modal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        title={
          setupStep === 'menu'
            ? 'Set up Client Portal'
            : setupStep === 'existing'
              ? 'Choose an existing project'
              : 'Browse portal templates'
        }
        subtitle={
          setupStep === 'menu'
            ? 'Client Portal shares progress on a project with your client. Create a project, use an existing one, or start from a saved template.'
            : undefined
        }
        maxWidth={480}
      >
        {setupStep === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Button
              variant="secondary"
              leadingIcon="Plus"
              onClick={() => {
                setSetupOpen(false);
                navigate('/projects');
              }}
              style={{ justifyContent: 'flex-start' }}
            >
              Create new project
            </Button>
            <Button
              variant="secondary"
              leadingIcon="FolderOpen"
              onClick={() => {
                setChosenProjectId(projectsWithoutPortal[0]?.id ?? '');
                setSetupStep('existing');
              }}
              style={{ justifyContent: 'flex-start' }}
            >
              Use an existing project
            </Button>
            <Button
              variant="secondary"
              leadingIcon="LayoutGrid"
              onClick={() => setSetupStep('templates')}
              style={{ justifyContent: 'flex-start' }}
            >
              Browse templates
            </Button>
          </div>
        )}

        {setupStep === 'existing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {projectsWithoutPortal.length === 0 ? (
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
                All active projects already have a Client Portal configured.
              </p>
            ) : (
              <Select
                label="Project"
                value={chosenProjectId}
                onChange={setChosenProjectId}
                options={projectsWithoutPortal.map((p) => {
                  const cl = clients.find((c) => c.id === p.clientId);
                  return { value: p.id, label: `${p.name} (${cl?.name ?? 'Unassigned'})` };
                })}
              />
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button variant="ghost" onClick={() => setSetupStep('menu')}>
                Back
              </Button>
              <Button
                disabled={!chosenProjectId}
                onClick={() => {
                  const cp = createPortalForProject(chosenProjectId);
                  setSetupOpen(false);
                  if (cp) navigate(`/client-portal/${cp.slug}`);
                }}
              >
                Use selected project
              </Button>
            </div>
          </div>
        )}

        {setupStep === 'templates' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
              No portal templates yet. Save a project as a template and check &ldquo;Include client portal setup&rdquo;.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button variant="ghost" onClick={() => setSetupStep('menu')}>
                Back
              </Button>
              <Button disabled>Create client portal</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* How Client Portal Works Modal */}
      <Modal
        open={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
        title="How Client Portal works"
        maxWidth={460}
        footer={<Button onClick={() => setHowItWorksOpen(false)}>Close video</Button>}
      >
        <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: 0 }}>
          Share work and get client sign-off in one link. Each portal connects directly to a project&apos;s milestones, scope, deliverables, client requests, and feedback messages.
        </p>
      </Modal>
    </div>
  );
};
