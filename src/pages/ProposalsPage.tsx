import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { FeatureGatePanel, EmptyState } from '../components/ui/FeedbackStates';
import { NewProposalModal, type ProposalStartSelection } from '../components/proposal/NewProposalModal';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { Proposal } from '../types/monodesk';

export const ProposalsPage: React.FC = () => {
  const enabled = useAppStore((s) => s.features.proposals);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const proposals = useAppStore((s) => s.proposals).filter((p) => !p.archived);
  const clients = useAppStore((s) => s.clients);
  const branding = useAppStore((s) => s.branding);
  const addProposal = useAppStore((s) => s.addProposal);
  const saveProposalAsTemplate = useAppStore((s) => s.saveProposalAsTemplate);
  const signProposal = useAppStore((s) => s.signProposal);

  const [selected, setSelected] = useState<Proposal | null>(null);
  const [signName, setSignName] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);

  const [selectedLook, setSelectedLook] = useState<string>('Default');
  const [sourceType, setSourceType] = useState<Proposal['sourceType']>('look');
  const [sourceUrl, setSourceUrl] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState(clients[0]?.id ?? 'c1');
  const [positioning, setPositioning] = useState('Tailored creative direction and execution.');
  const [serviceName, setServiceName] = useState('Core Design Package');
  const [servicePrice, setServicePrice] = useState('6500');
  const [terms, setTerms] = useState('50% deposit upon signature, 50% on delivery. Net 14.');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Proposals"
        description="Send branded proposals, track client opens, capture e-signatures, and spin up projects automatically."
        onEnable={() => toggleFeature('proposals')}
      />
    );
  }

  const handlePickerSelect = (sel: ProposalStartSelection) => {
    setPickerOpen(false);
    if (sel.mode === 'look') {
      setSelectedLook(sel.look ?? 'Default');
      setSourceType('look');
      setSourceUrl(undefined);
      setTitle('');
    } else if (sel.mode === 'template' && sel.template) {
      setSelectedLook(sel.template.look);
      setSourceType('look');
      setTitle(sel.template.title);
      setPositioning(sel.template.positioning);
      setTerms(sel.template.terms);
      if (sel.template.services[0]) {
        setServiceName(sel.template.services[0].name);
        setServicePrice(String(sel.template.services[0].price));
      }
    } else if (sel.mode === 'pdf') {
      setSelectedLook('Minimal');
      setSourceType('pdf');
      setSourceUrl(sel.sourceName);
      setTitle(sel.sourceName?.replace(/\.pdf$/i, '') ?? 'PDF Proposal');
    } else if (sel.mode === 'figma') {
      setSelectedLook('Modern');
      setSourceType('figma');
      setSourceUrl(sel.sourceUrl);
      setTitle('Figma Design Proposal');
    } else {
      setSelectedLook('Default');
      setSourceType('blank');
      setSourceUrl(undefined);
      setTitle('');
    }
    setBuilderOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addProposal({
      clientId,
      title: title.trim(),
      number: `PROP-2026-0${proposals.length + 16}`,
      status: 'Sent',
      currency: 'USD',
      positioning,
      services: [
        {
          id: `ps_${Date.now()}`,
          name: serviceName,
          description: 'Full deliverable scope',
          price: Number(servicePrice) || 5000,
        },
      ],
      terms,
      look: selectedLook,
      sourceType,
      sourceUrl,
    });
    setTitle('');
    setBuilderOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>Branded proposals &amp; e-signatures</p>
          <h1 style={{ ...typography.h1, margin: 0 }}>Proposals</h1>
        </div>
        <Button size="sm" leadingIcon="Plus" onClick={() => setPickerOpen(true)}>
          New proposal
        </Button>
      </header>

      {proposals.length === 0 ? (
        <EmptyState
          icon="FileSignature"
          title="No proposals yet"
          description="Build a branded proposal with your workspace colours and pricing."
          actionLabel="Create proposal"
          onAction={() => setPickerOpen(true)}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {proposals.map((prop) => {
            const client = clients.find((c) => c.id === prop.clientId);
            const total = prop.services.reduce((s, item) => s + item.price, 0);
            return (
              <Card
                key={prop.id}
                hoverable
                onClick={() => setSelected(prop)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{prop.number}</span>
                  <Badge
                    dot
                    tone={
                      prop.status === 'Signed'
                        ? 'green'
                        : prop.status === 'Opened'
                          ? 'lime'
                          : 'blue'
                    }
                  >
                    {prop.status}
                    {prop.status === 'Opened' ? ` (${prop.openedCount}×)` : ''}
                  </Badge>
                </div>
                <div style={{ ...typography.h4 }}>{prop.title}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>{client?.name}</span>
                  <span style={{ ...typography.mono }}>${total.toLocaleString()}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Branded Proposal Preview & E-Signature Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title}
        subtitle={selected ? `${selected.number} · Branded for ${branding.workspaceName}` : undefined}
        maxWidth={640}
      >
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                padding: 20,
                borderRadius: radius.lg,
                backgroundColor: branding.brandColor,
                color: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.85 }}>
                  {branding.logoText} · PROPOSAL {selected.look ? `· ${selected.look}` : ''}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => saveProposalAsTemplate(selected.id)}
                  style={{ backgroundColor: 'rgba(255,255,255,0.16)', color: '#FFFFFF', borderColor: 'transparent', height: 28 }}
                >
                  Save as Template
                </Button>
              </div>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{selected.title}</div>
              <p style={{ fontSize: 13, opacity: 0.9, margin: '8px 0 0' }}>{selected.positioning}</p>
            </div>

            <div>
              <div style={{ ...typography.labelSmall, marginBottom: 8 }}>Services &amp; Pricing</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selected.services.map((srv) => (
                  <div
                    key={srv.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: radius.xs,
                      backgroundColor: 'var(--surface-tint)',
                    }}
                  >
                    <div>
                      <div style={{ ...typography.bodyMedium }}>{srv.name}</div>
                      <div style={{ ...typography.captionSmall }}>{srv.description}</div>
                    </div>
                    <span style={{ ...typography.mono }}>${srv.price.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>
              <strong>Terms:</strong> {selected.terms}
            </div>

            {selected.status === 'Signed' ? (
              <Badge tone="green">
                Signed by {selected.signedBy} on {selected.signedAt}
              </Badge>
            ) : (
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  alignItems: 'flex-end',
                  paddingTop: 12,
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                <Input
                  label="Client E-Signature (type full name)"
                  value={signName}
                  onChange={(e) => setSignName(e.target.value)}
                  placeholder="Maya Lin"
                />
                <Button
                  onClick={() => {
                    if (!signName.trim()) return;
                    signProposal(selected.id, signName.trim());
                    setSignName('');
                    setSelected(null);
                  }}
                >
                  Sign &amp; Create Project
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* New Proposal Starting Point Picker */}
      <NewProposalModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handlePickerSelect}
      />

      {/* Proposal Builder Modal */}
      <Modal
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        title="Proposal Builder"
        subtitle={`Look: ${selectedLook}${sourceUrl ? ` · ${sourceUrl}` : ''}`}
        maxWidth={560}
      >
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Input label="Proposal title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Select
            label="Client"
            value={clientId}
            onChange={setClientId}
            options={clients.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Textarea label="Positioning" value={positioning} onChange={(e) => setPositioning(e.target.value)} />
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
            <Input label="Service" value={serviceName} onChange={(e) => setServiceName(e.target.value)} />
            <Input label="Price (USD)" type="number" value={servicePrice} onChange={(e) => setServicePrice(e.target.value)} />
          </div>
          <Textarea label="Terms" value={terms} onChange={(e) => setTerms(e.target.value)} />
          <Button type="submit">Send proposal</Button>
        </form>
      </Modal>
    </div>
  );
};
