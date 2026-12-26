import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAppStore } from '../../store/useAppStore';
import type { Proposal } from '../../types/monodesk';

interface ShareProposalModalProps {
  proposal: Proposal | null;
  onClose: () => void;
  onOpenPreview: (proposal: Proposal) => void;
}

export const ShareProposalModal: React.FC<ShareProposalModalProps> = ({
  proposal,
  onClose,
  onOpenPreview,
}) => {
  const clients = useAppStore((s) => s.clients);
  const addToast = useAppStore((s) => s.addToast);

  if (!proposal) return null;
  const client = clients.find((c) => c.id === proposal.clientId);
  const slug = (client?.name || proposal.title || 'proposal')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const token = proposal.shareToken || proposal.id;
  const sharePath = `/p/${slug}/${token}/proposal`;
  const fullUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${sharePath}` : sharePath;

  return (
    <Modal
      open={Boolean(proposal)}
      onClose={onClose}
      title="Share Proposal"
      subtitle={`${proposal.title} · ${proposal.number}`}
      maxWidth={500}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>Client review link</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
              <Input value={fullUrl} readOnly />
            </div>
            <Button
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(fullUrl);
                addToast('Client review link copied', 'success');
              }}
            >
              Copy link
            </Button>
          </div>
          <div>
            <Button
              size="sm"
              variant="secondary"
              leadingIcon="ExternalLink"
              onClick={() => {
                onClose();
                onOpenPreview(proposal);
              }}
            >
              Open Client Preview
            </Button>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid #ECECEF',
            paddingTop: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>Export as PDF</div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>
              Print-ready PDF with signature and date lines.
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            leadingIcon="Download"
            onClick={() => {
              onClose();
              onOpenPreview(proposal);
              setTimeout(() => window.print(), 300);
            }}
          >
            Download PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
};
