import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ProposalRenderer } from '../components/proposal/ProposalRenderer';

export const ProposalClientPreviewPage: React.FC = () => {
  const { token } = useParams<{ slug?: string; token?: string }>();
  const navigate = useNavigate();

  const proposals = useAppStore((s) => s.proposals);
  const clients = useAppStore((s) => s.clients);
  const branding = useAppStore((s) => s.branding);
  const signProposal = useAppStore((s) => s.signProposal);

  const proposal = useMemo(
    () => proposals.find((p) => p.shareToken === token || p.id === token) ?? proposals[0],
    [proposals, token]
  );

  const [acceptOpen, setAcceptOpen] = useState(false);
  const [legalName, setLegalName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [agreed, setAgreed] = useState(false);

  if (!proposal) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <p>Proposal not found.</p>
        <Button onClick={() => navigate('/proposals')}>Back</Button>
      </div>
    );
  }

  const client = clients.find((c) => c.id === proposal.clientId);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#F3F4F6',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #ECECEF',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src="/assets/images/logo-blue-ribbon.png"
            alt={branding.workspaceName}
            style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'contain' }}
          />
          <span style={{ fontSize: 13.5, fontWeight: 700, color: '#111827' }}>
            {branding.logoText || branding.workspaceName}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', fontSize: 12, color: '#6B7280' }}>
          <span>Created {proposal.createdAt ?? '26 December 2026'}</span>
          <span>Valid until {proposal.validUntil ?? '25 January 2027'}</span>
          <span>Ref {proposal.number}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button size="sm" variant="secondary" onClick={() => window.print()}>
            Print
          </Button>
          {proposal.signedBy ? (
            <Button size="sm" variant="secondary" disabled>
              Accepted by {proposal.signedBy}
            </Button>
          ) : (
            <Button size="sm" onClick={() => setAcceptOpen(true)}>
              Accept Proposal
            </Button>
          )}
        </div>
      </header>

      {/* Document Body */}
      <main style={{ flex: 1, padding: '28px 16px 48px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <ProposalRenderer
          proposal={proposal}
          client={client}
          branding={branding}
          onAcceptClick={() => setAcceptOpen(true)}
        />

        <footer style={{ marginTop: 32, fontSize: 12, color: '#9CA3AF' }}>
          Powered by <strong>MonoDesk</strong>
        </footer>
      </main>

      {/* Sign & Accept Modal */}
      <Modal
        open={acceptOpen}
        onClose={() => setAcceptOpen(false)}
        title="Sign & accept"
        subtitle={`Accept "${proposal.title}" (${proposal.number})`}
        maxWidth={480}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Full legal name"
            value={legalName}
            onChange={(e) => setLegalName(e.target.value)}
            placeholder="e.g. Alex Taylor"
          />
          <Input
            label="Email (optional)"
            value={signerEmail}
            onChange={(e) => setSignerEmail(e.target.value)}
            placeholder="you@company.com"
          />

          {/* Live Cursive Signature Preview */}
          <div
            style={{
              padding: 16,
              borderRadius: 10,
              border: '1px solid #E5E7EB',
              backgroundColor: '#FAFAFB',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase' }}>
              Your signature
            </div>
            <div
              style={{
                fontSize: 28,
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontStyle: 'italic',
                color: '#111827',
                minHeight: 36,
              }}
            >
              {legalName.trim() || 'Alex Taylor'}
            </div>
            <div style={{ fontSize: 11, color: '#9CA3AF' }}>Signed electronically via MonoDesk</div>
          </div>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12, color: '#4B5563', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              style={{ marginTop: 2 }}
            />
            <span>
              I agree that typing my name above and accepting this proposal constitutes my electronic signature and a binding acceptance of the proposal.
            </span>
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
            <Button variant="secondary" onClick={() => setAcceptOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!legalName.trim() || !agreed}
              onClick={() => {
                signProposal(proposal.id, legalName.trim(), signerEmail.trim() || undefined);
                setAcceptOpen(false);
              }}
            >
              Sign &amp; Accept
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
