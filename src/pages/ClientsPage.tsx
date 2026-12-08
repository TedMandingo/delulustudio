import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Table, type TableColumn } from '../components/ui/Table';
import { EmptyState, ConfirmDialog } from '../components/ui/FeedbackStates';
import { typography } from '../theme/typography';
import { radius } from '../theme/tokens';
import type { Client } from '../types/monodesk';

export const ClientsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isArchived = location.pathname.endsWith('/archived');

  const clients = useAppStore((s) => s.clients);
  const projects = useAppStore((s) => s.projects);
  const proposals = useAppStore((s) => s.proposals);
  const invoices = useAppStore((s) => s.invoices);
  const addClient = useAppStore((s) => s.addClient);
  const archiveClient = useAppStore((s) => s.archiveClient);

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [preferences, setPreferences] = useState('');
  const [archiveConfirm, setArchiveConfirm] = useState<Client | null>(null);

  const visibleClients = clients.filter((c) => (isArchived ? c.archived : !c.archived));

  const columns: TableColumn<Client>[] = [
    {
      key: 'name',
      header: 'Client',
      flex: 3,
      minWidth: 180,
      sortable: true,
      sortValue: (c) => c.name,
      render: (c) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar name={c.name} color={c.avatarColor} size={26} />
          <div>
            <div style={{ ...typography.bodyMedium }}>{c.name}</div>
            <div style={{ ...typography.captionSmall }}>{c.contactName}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'website',
      header: 'Website',
      flex: 2,
      minWidth: 140,
      sortable: true,
      sortValue: (c) => c.website,
      render: (c) => <span style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>{c.website}</span>,
    },
    {
      key: 'projects',
      header: 'Projects',
      flex: 1,
      minWidth: 80,
      sortable: true,
      sortValue: (c) => projects.filter((p) => p.clientId === c.id).length,
      render: (c) => (
        <Badge tone="neutral">{projects.filter((p) => p.clientId === c.id).length}</Badge>
      ),
    },
    {
      key: 'addedAt',
      header: 'Added',
      flex: 1,
      minWidth: 100,
      sortable: true,
      sortValue: (c) => c.addedAt,
      render: (c) => <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{c.addedAt}</span>,
    },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addClient({
      name: name.trim(),
      website: website.trim() || 'example.com',
      industry: 'Creative',
      contactName: contactName.trim() || 'Primary Contact',
      contactEmail: contactEmail.trim() || 'hello@example.com',
      avatarColor: '#1C64F5',
      preferences: preferences.trim(),
    });
    setName('');
    setWebsite('');
    setContactName('');
    setContactEmail('');
    setPreferences('');
    setNewOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>
            {isArchived ? 'Archived directory' : `${visibleClients.length} active clients`}
          </p>
          <h1 style={{ ...typography.h1, margin: 0 }}>{isArchived ? 'Archived Clients' : 'Clients'}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(isArchived ? '/clients' : '/clients/archived')}
          >
            {isArchived ? 'Back to active' : 'Archived'}
          </Button>
          {!isArchived && (
            <Button size="sm" leadingIcon="Plus" onClick={() => setNewOpen(true)}>
              New client
            </Button>
          )}
        </div>
      </header>

      <Card padding={12}>
        <Table
          data={visibleClients}
          columns={columns}
          keyExtractor={(c) => c.id}
          onRowClick={(c) => setSelectedClient(c)}
          emptyState={
            <EmptyState
              icon="Contact"
              title={isArchived ? 'No archived clients' : 'No clients yet'}
              description="Add a client or convert a won lead to manage their projects, proposals, and invoices."
              actionLabel={isArchived ? undefined : 'Add client'}
              onAction={isArchived ? undefined : () => setNewOpen(true)}
            />
          }
        />
      </Card>

      {/* Client Detail Modal */}
      <Modal
        open={Boolean(selectedClient)}
        onClose={() => setSelectedClient(null)}
        title={selectedClient?.name}
        subtitle={selectedClient ? `${selectedClient.website} · ${selectedClient.contactEmail}` : undefined}
        maxWidth={600}
        footer={
          selectedClient && (
            <>
              {selectedClient.archived ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    archiveClient(selectedClient.id, false);
                    setSelectedClient(null);
                  }}
                >
                  Restore client
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  leadingIcon="Archive"
                  onClick={() => setArchiveConfirm(selectedClient)}
                >
                  Archive
                </Button>
              )}
              <Button onClick={() => setSelectedClient(null)}>Done</Button>
            </>
          )
        }
      >
        {selectedClient && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 12, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)' }}>
              <div style={{ ...typography.labelSmall, marginBottom: 4 }}>Preferences &amp; Notes</div>
              <div style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>
                {selectedClient.preferences || 'No preferences recorded.'}
              </div>
            </div>

            <div>
              <div style={{ ...typography.labelSmall, marginBottom: 6 }}>Projects</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {projects
                  .filter((p) => p.clientId === selectedClient.id)
                  .map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: radius.xs,
                        backgroundColor: 'var(--surface-tint)',
                      }}
                    >
                      <span style={{ ...typography.bodySmall }}>{p.name}</span>
                      <Badge tone="blue">{p.status}</Badge>
                    </div>
                  ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Card subtle padding={12}>
                <span style={{ ...typography.caption }}>Proposals</span>
                <div style={{ ...typography.h3, marginTop: 4 }}>
                  {proposals.filter((pr) => pr.clientId === selectedClient.id).length}
                </div>
              </Card>
              <Card subtle padding={12}>
                <span style={{ ...typography.caption }}>Invoices</span>
                <div style={{ ...typography.h3, marginTop: 4 }}>
                  {invoices.filter((inv) => inv.clientId === selectedClient.id).length}
                </div>
              </Card>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="New Client">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Input label="Client name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Website" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="studio.com" />
          <Input label="Contact name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
          <Input label="Contact email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          <Textarea label="Preferences" value={preferences} onChange={(e) => setPreferences(e.target.value)} />
          <Button type="submit">Add client</Button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(archiveConfirm)}
        onClose={() => setArchiveConfirm(null)}
        onConfirm={() => {
          if (archiveConfirm) {
            archiveClient(archiveConfirm.id, true);
            setSelectedClient(null);
          }
        }}
        title={`Archive "${archiveConfirm?.name}"?`}
        description="Archived clients are moved out of the active directory and can be restored anytime."
        confirmLabel="Archive client"
      />
    </div>
  );
};
