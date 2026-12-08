import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { LeadStage } from '../types/monodesk';

const STAGES: LeadStage[] = ['New', 'Qualified', 'Proposal Sent', 'Negotiating', 'Won'];

export const LeadsPage: React.FC = () => {
  const navigate = useNavigate();
  const enabled = useAppStore((s) => s.features.leads);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const leads = useAppStore((s) => s.leads).filter((l) => !l.archived);
  const addLead = useAppStore((s) => s.addLead);
  const moveLeadStage = useAppStore((s) => s.moveLeadStage);
  const convertLead = useAppStore((s) => s.convertLeadToClientAndProject);

  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [value, setValue] = useState('10000');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Leads Pipeline"
        description="Track inbound inquiries, qualify opportunities, and convert won deals into clients and projects in one click."
        onEnable={() => toggleFeature('leads')}
      />
    );
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addLead({
      name: name.trim(),
      company: company.trim() || name.trim(),
      email: email.trim() || 'lead@example.com',
      value: Number(value) || 5000,
      stage: 'New',
      source: 'Manual',
    });
    setName('');
    setCompany('');
    setEmail('');
    setNewOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>
            Total pipeline: ${leads.reduce((s, l) => s + l.value, 0).toLocaleString()}
          </p>
          <h1 style={{ ...typography.h1, margin: 0 }}>Leads</h1>
        </div>
        <Button size="sm" leadingIcon="Plus" onClick={() => setNewOpen(true)}>
          New lead
        </Button>
      </header>

      <div style={{ overflowX: 'auto', paddingBottom: 12 }}>
        <div style={{ display: 'flex', gap: 16, minWidth: 1120 }}>
          {STAGES.map((stage) => {
            const stageLeads = leads.filter((l) => l.stage === stage);
            return (
              <div
                key={stage}
                style={{
                  flex: 1,
                  minWidth: 215,
                  backgroundColor: 'var(--surface-subtle)',
                  borderRadius: radius.xl,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ ...typography.labelSmall }}>{stage}</span>
                  <Badge tone={stage === 'Won' ? 'green' : 'neutral'}>{stageLeads.length}</Badge>
                </div>

                {stageLeads.map((lead) => (
                  <Card key={lead.id} padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{lead.name}</span>
                      <span style={{ ...typography.monoSmall, color: 'var(--blue-ribbon)' }}>
                        ${lead.value.toLocaleString()}
                      </span>
                    </div>
                    <span style={{ ...typography.caption }}>{lead.company} · {lead.source}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                      {stage !== 'Won' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            const res = convertLead(lead.id);
                            if (res) navigate(`/projects/${res.projectId}`);
                          }}
                        >
                          Convert to Client &amp; Project
                        </Button>
                      )}
                      {stage === 'New' && (
                        <Button size="sm" variant="ghost" onClick={() => moveLeadStage(lead.id, 'Qualified')}>
                          Qualify →
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="New Lead">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Input label="Contact / Lead name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Company" value={company} onChange={(e) => setCompany(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Estimated value (USD)" type="number" value={value} onChange={(e) => setValue(e.target.value)} />
          <Button type="submit">Add lead</Button>
        </form>
      </Modal>
    </div>
  );
};
