import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { typography } from '../theme/typography';
import { radius } from '../theme/tokens';
import type { Invoice } from '../types/monodesk';

const TEMPLATES = Array.from({ length: 20 }, (_, i) => ({
  value: String(i + 1),
  label: `Template ${i + 1} — ${['Studio Minimal', 'Swiss Grid', 'Editorial', 'Bold Accent'][i % 4]}`,
}));

export const InvoicesPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isRecurring = location.pathname.endsWith('/recurring');

  const invoices = useAppStore((s) => s.invoices);
  const clients = useAppStore((s) => s.clients);
  const branding = useAppStore((s) => s.branding);
  const addInvoice = useAppStore((s) => s.addInvoice);
  const updateInvoiceStatus = useAppStore((s) => s.updateInvoiceStatus);

  const [selected, setSelected] = useState<Invoice | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [clientId, setClientId] = useState(clients[0]?.id ?? 'c1');
  const [templateId, setTemplateId] = useState('1');
  const [desc, setDesc] = useState('Design & Strategy Milestone');
  const [rate, setRate] = useState('3500');
  const [taxRate, setTaxRate] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<'Bank Transfer' | 'PayPal'>('Bank Transfer');

  const visible = invoices.filter((inv) => !inv.archived && (isRecurring ? inv.recurring : true));

  const calcTotal = (inv: Invoice) => {
    const sub = inv.items.reduce((s, i) => s + i.qty * i.rate, 0);
    return sub + (sub * inv.taxRate) / 100;
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addInvoice({
      clientId,
      number: `INV-2026-0${invoices.length + 95}`,
      templateId: Number(templateId),
      status: 'Draft',
      currency: 'USD',
      taxRate: Number(taxRate) || 0,
      items: [{ id: `ii_${Date.now()}`, description: desc, qty: 1, rate: Number(rate) || 1000 }],
      paymentMethod,
      dueDate: '2026-12-30',
      recurring: isRecurring,
    });
    setCreateOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ ...typography.caption, margin: '0 0 6px' }}>20 templates · Bank transfer &amp; PayPal</p>
          <h1 style={{ ...typography.h1, margin: 0 }}>{isRecurring ? 'Recurring Invoices' : 'Invoices'}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant={isRecurring ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => navigate(isRecurring ? '/invoices' : '/invoices/recurring')}
          >
            {isRecurring ? 'All invoices' : 'Recurring'}
          </Button>
          <Button size="sm" leadingIcon="Plus" onClick={() => navigate('/invoices/new')}>
            New invoice
          </Button>
        </div>
      </header>

      <Card padding={12}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {visible.map((inv) => {
            const client = clients.find((c) => c.id === inv.clientId);
            const total = calcTotal(inv);
            return (
              <div
                key={inv.id}
                onClick={() => navigate(`/invoices/${inv.id}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-subtle)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ ...typography.monoSmall }}>{inv.number}</span>
                  <span style={{ ...typography.bodyMedium }}>{client?.name}</span>
                  {inv.recurring && <Badge tone="purple">Recurring</Badge>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ ...typography.caption }}>{inv.paymentMethod}</span>
                  <Badge tone={inv.status === 'Paid' ? 'green' : inv.status === 'Sent' ? 'blue' : 'neutral'}>
                    {inv.status}
                  </Badge>
                  <span style={{ ...typography.mono }}>${total.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Invoice Preview Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.number}
        subtitle={selected ? `Template #${selected.templateId} · ${selected.paymentMethod}` : undefined}
        maxWidth={560}
        footer={
          selected && (
            <>
              {selected.status === 'Draft' && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    updateInvoiceStatus(selected.id, 'Sent');
                    setSelected({ ...selected, status: 'Sent' });
                  }}
                >
                  Mark Sent
                </Button>
              )}
              {selected.status !== 'Paid' && (
                <Button
                  onClick={() => {
                    updateInvoiceStatus(selected.id, 'Paid');
                    setSelected({ ...selected, status: 'Paid' });
                  }}
                >
                  Mark Paid
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                padding: 16,
                borderRadius: radius.lg,
                backgroundColor: 'var(--surface-tint)',
                borderLeft: `4px solid ${branding.brandColor}`,
              }}
            >
              <div style={{ ...typography.labelSmall }}>{branding.workspaceName}</div>
              <div style={{ ...typography.caption }}>
                Billed to: {clients.find((c) => c.id === selected.clientId)?.name} · Due {selected.dueDate}
              </div>
            </div>
            {selected.items.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--hairline)' }}>
                <span style={{ ...typography.bodyMedium }}>{item.description}</span>
                <span style={{ ...typography.mono }}>${(item.qty * item.rate).toLocaleString()}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8 }}>
              <span style={{ ...typography.h4 }}>Total ({selected.currency})</span>
              <span style={{ ...typography.h3 }}>${calcTotal(selected).toLocaleString()}</span>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Invoice">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Select
            label="Client"
            value={clientId}
            onChange={setClientId}
            options={clients.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            label="Invoice Template (20 available)"
            value={templateId}
            onChange={setTemplateId}
            options={TEMPLATES}
          />
          <Input label="Line item description" value={desc} onChange={(e) => setDesc(e.target.value)} required />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Input label="Amount (USD)" type="number" value={rate} onChange={(e) => setRate(e.target.value)} />
            <Input label="Tax %" type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
          </div>
          <Select
            label="Payment Method"
            value={paymentMethod}
            onChange={(v) => setPaymentMethod(v as 'Bank Transfer' | 'PayPal')}
            options={[
              { value: 'Bank Transfer', label: 'Bank Transfer' },
              { value: 'PayPal', label: 'PayPal' },
            ]}
          />
          <Button type="submit">Create invoice</Button>
        </form>
      </Modal>
    </div>
  );
};
