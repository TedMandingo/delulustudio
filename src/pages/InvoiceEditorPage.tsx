import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { IconButton } from '../components/ui/IconButton';
import { Icon } from '../components/icons/Icon';
import { radius, shadow } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { Invoice, InvoiceLineItem } from '../types/monodesk';

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  AUD: 'A$',
};

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'CAD', label: 'CAD (CA$)' },
  { value: 'AUD', label: 'AUD (A$)' },
];

const TEMPLATES = Array.from({ length: 20 }, (_, i) => ({
  value: String(i + 1),
  label: `Template ${i + 1} — ${['Studio Minimal', 'Swiss Grid', 'Editorial', 'Bold Accent'][i % 4]}`,
}));

function generateInvoiceNumber() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `INV-${new Date().getFullYear()}-${suffix}`;
}

function formatDisplayDate(iso?: string) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export const InvoiceEditorPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const invoices = useAppStore((s) => s.invoices);
  const clients = useAppStore((s) => s.clients).filter((c) => !c.archived);
  const projects = useAppStore((s) => s.projects).filter((p) => !p.archived);
  const branding = useAppStore((s) => s.branding);
  const defaultCurrency = useAppStore((s) => s.defaultCurrency);
  const userEmail = useAppStore((s) => s.userEmail);
  const addInvoice = useAppStore((s) => s.addInvoice);
  const updateInvoice = useAppStore((s) => s.updateInvoice);
  const archiveInvoice = useAppStore((s) => s.archiveInvoice);
  const setDefaultCurrency = useAppStore((s) => s.setDefaultCurrency);
  const addToast = useAppStore((s) => s.addToast);

  const existing = id ? invoices.find((inv) => inv.id === id) : undefined;

  const [draftId, setDraftId] = useState<string | null>(existing?.id ?? null);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [clientId, setClientId] = useState(existing?.clientId ?? '');
  const [projectId, setProjectId] = useState(existing?.projectId ?? '');
  const [status, setStatus] = useState<Invoice['status']>(existing?.status ?? 'Draft');
  const [recurring, setRecurring] = useState(existing?.recurring ?? false);
  const [templateId, setTemplateId] = useState(String(existing?.templateId ?? 1));

  // Billing details (From)
  const [fromEmail, setFromEmail] = useState(existing?.fromEmail ?? userEmail ?? '');
  const [fromPhone, setFromPhone] = useState(existing?.fromPhone ?? '');
  const [fromAddress, setFromAddress] = useState(existing?.fromAddress ?? '');

  // Bill to
  const [billToName, setBillToName] = useState(existing?.billToName ?? '');
  const [billToCompany, setBillToCompany] = useState(existing?.billToCompany ?? '');
  const [billToEmail, setBillToEmail] = useState(existing?.billToEmail ?? '');
  const [billToAddress, setBillToAddress] = useState(existing?.billToAddress ?? '');

  // Invoice details
  const [number, setNumber] = useState(existing?.number ?? generateInvoiceNumber);
  const [issuedDate, setIssuedDate] = useState(
    existing?.issuedDate ?? new Date().toISOString().slice(0, 10)
  );
  const [dueDate, setDueDate] = useState(
    existing?.dueDate ??
      new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [currency, setCurrency] = useState(existing?.currency ?? defaultCurrency ?? 'USD');
  const [taxRate, setTaxRate] = useState(String(existing?.taxRate ?? 0));
  const [paymentMethod, setPaymentMethod] = useState<'Bank Transfer' | 'PayPal'>(
    existing?.paymentMethod ?? 'Bank Transfer'
  );

  const [items, setItems] = useState<InvoiceLineItem[]>(
    existing?.items ?? [{ id: 'ii_1', description: 'Untitled item', qty: 1, rate: 0 }]
  );

  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [coworkerActive, setCoworkerActive] = useState(false);

  // Auto-populate Bill To when a client is linked
  const handleClientSelect = (nextClientId: string) => {
    setClientId(nextClientId);
    const client = clients.find((c) => c.id === nextClientId);
    if (client) {
      setBillToName(client.contactName);
      setBillToCompany(client.name);
      setBillToEmail(client.contactEmail);
    }
  };

  // Persist changes to store whenever editing an existing or newly saved invoice
  const persistInvoice = (nextStatus?: Invoice['status'], nextRecurring?: boolean): Invoice => {
    const payload: Omit<Invoice, 'id' | 'archived'> = {
      clientId: clientId || clients[0]?.id || 'c1',
      projectId: projectId || undefined,
      title: title || number,
      number,
      templateId: Number(templateId) || 1,
      status: nextStatus ?? status,
      currency,
      taxRate: Number(taxRate) || 0,
      items,
      paymentMethod,
      issuedDate,
      dueDate,
      recurring: nextRecurring ?? recurring,
      fromEmail,
      fromPhone,
      fromAddress,
      billToName,
      billToCompany,
      billToEmail,
      billToAddress,
    };

    if (draftId) {
      updateInvoice(draftId, payload);
      return { ...payload, id: draftId, archived: false };
    } else {
      const created = addInvoice(payload);
      setDraftId(created.id);
      return created;
    }
  };

  // Sync live edits if already saved in store
  useEffect(() => {
    if (!draftId) return;
    updateInvoice(draftId, {
      clientId: clientId || clients[0]?.id || 'c1',
      projectId: projectId || undefined,
      title: title || number,
      number,
      templateId: Number(templateId) || 1,
      status,
      currency,
      taxRate: Number(taxRate) || 0,
      items,
      paymentMethod,
      issuedDate,
      dueDate,
      recurring,
      fromEmail,
      fromPhone,
      fromAddress,
      billToName,
      billToCompany,
      billToEmail,
      billToAddress,
    });
  }, [
    draftId,
    clientId,
    projectId,
    title,
    number,
    templateId,
    status,
    currency,
    taxRate,
    items,
    paymentMethod,
    issuedDate,
    dueDate,
    recurring,
    fromEmail,
    fromPhone,
    fromAddress,
    billToName,
    billToCompany,
    billToEmail,
    billToAddress,
  ]);

  const symbol = CURRENCY_SYMBOLS[currency] ?? '$';
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.qty * item.rate, 0),
    [items]
  );
  const taxNum = Number(taxRate) || 0;
  const taxAmount = (subtotal * taxNum) / 100;
  const total = subtotal + taxAmount;

  const updateItem = (itemId: string, patch: Partial<InvoiceLineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `ii_${Date.now()}`, description: '', qty: 1, rate: 0 },
    ]);
  };

  const removeItem = (itemId: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== itemId));
  };

  const filteredProjects = clientId
    ? projects.filter((p) => p.clientId === clientId)
    : projects;

  return (
    <div
      style={{
        minHeight: '100vh',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--background)',
        backgroundImage:
          'radial-gradient(ellipse 46% 32% at 92% 0%, rgba(209, 255, 110, 0.28) 0%, rgba(28, 100, 245, 0.06) 45%, transparent 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Top-right Co-worker pill row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '8px 18px 0',
        }}
      >
        <button
          type="button"
          onClick={() => {
            setCoworkerActive((v) => !v);
            if (!coworkerActive) {
              addToast('Co-worker ready to auto-fill line items from tracked hours');
            }
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            height: 26,
            padding: '0 10px',
            borderRadius: radius.pill,
            border: 'none',
            backgroundColor: 'var(--surface-white)',
            color: 'var(--type)',
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: shadow.subtle,
          }}
        >
          <span>Co-worker</span>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: radius.pill,
              backgroundColor: coworkerActive ? 'var(--highlighter)' : 'var(--surface-tint)',
              border: '1px solid var(--hairline)',
            }}
          />
        </button>
      </div>

      {/* Main Editor Toolbar */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 18px 12px',
          flexWrap: 'wrap',
        }}
      >
        <Button
          variant="secondary"
          size="md"
          leadingIcon="ArrowLeft"
          onClick={() => navigate('/invoices')}
          style={{
            backgroundColor: 'var(--surface-white)',
            borderColor: 'transparent',
            height: 40,
          }}
        >
          Invoices
        </Button>

        <div style={{ flex: 1, minWidth: 200 }}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Invoice name"
            aria-label="Invoice name"
            style={{
              width: '100%',
              height: 40,
              padding: '0 14px',
              borderRadius: radius.sm,
              border: 'none',
              outline: 'none',
              backgroundColor: 'var(--surface-white)',
              color: 'var(--type)',
              fontSize: 14,
              fontWeight: 500,
            }}
          />
        </div>

        <Badge
          tone={status === 'Paid' ? 'green' : status === 'Sent' ? 'blue' : 'neutral'}
          style={{ height: 28, padding: '0 10px' }}
        >
          {status}
        </Badge>

        {/* Share Invoice Dropdown */}
        <div style={{ position: 'relative' }}>
          <Button
            size="md"
            leadingIcon="Send"
            onClick={() => setShareMenuOpen((o) => !o)}
          >
            Share Invoice
            <Icon name="ChevronDown" size={14} />
          </Button>
          {shareMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 46,
                right: 0,
                zIndex: 80,
                width: 210,
                backgroundColor: 'var(--surface-white)',
                borderRadius: radius.lg,
                boxShadow: shadow.elevated,
                border: '1px solid var(--hairline)',
                padding: 6,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setStatus('Sent');
                  persistInvoice('Sent');
                  setShareMenuOpen(false);
                  addToast(`Invoice ${number} marked Sent`, 'success');
                }}
                style={menuBtnStyle}
              >
                <Icon name="Send" size={14} />
                Send &amp; Mark Sent
              </button>
              <button
                type="button"
                onClick={() => {
                  const inv = persistInvoice();
                  navigator.clipboard?.writeText(`${window.location.origin}/invoices/${inv.id}`);
                  setShareMenuOpen(false);
                  addToast('Invoice link copied to clipboard', 'success');
                }}
                style={menuBtnStyle}
              >
                <Icon name="Copy" size={14} />
                Copy share link
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus('Paid');
                  persistInvoice('Paid');
                  setShareMenuOpen(false);
                  addToast(`Invoice ${number} marked Paid`, 'success');
                }}
                style={menuBtnStyle}
              >
                <Icon name="CheckCircle2" size={14} />
                Mark as Paid
              </button>
              <button
                type="button"
                onClick={() => {
                  setShareMenuOpen(false);
                  window.print();
                }}
                style={menuBtnStyle}
              >
                <Icon name="Download" size={14} />
                Print / Save PDF
              </button>
            </div>
          )}
        </div>

        <Button
          variant="secondary"
          size="md"
          leadingIcon="RefreshCw"
          onClick={() => {
            const next = !recurring;
            setRecurring(next);
            if (draftId) updateInvoice(draftId, { recurring: next });
            addToast(next ? 'Recurring schedule enabled' : 'Recurring schedule disabled');
          }}
          style={{
            backgroundColor: recurring ? 'var(--highlighter)' : 'var(--surface-white)',
            color: recurring ? '#161616' : 'var(--type)',
            borderColor: 'transparent',
          }}
        >
          Repeat
        </Button>

        {/* Overflow menu */}
        <div style={{ position: 'relative' }}>
          <IconButton
            icon="MoreHorizontal"
            label="More invoice actions"
            onClick={() => setMoreMenuOpen((o) => !o)}
          />
          {moreMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 42,
                right: 0,
                zIndex: 80,
                width: 180,
                backgroundColor: 'var(--surface-white)',
                borderRadius: radius.lg,
                boxShadow: shadow.elevated,
                border: '1px solid var(--hairline)',
                padding: 6,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  persistInvoice();
                  setMoreMenuOpen(false);
                  addToast('Draft saved', 'success');
                }}
                style={menuBtnStyle}
              >
                <Icon name="Check" size={14} />
                Save draft
              </button>
              {draftId && (
                <button
                  type="button"
                  onClick={() => {
                    archiveInvoice(draftId, true);
                    setMoreMenuOpen(false);
                    navigate('/invoices');
                  }}
                  style={{ ...menuBtnStyle, color: 'var(--red)' }}
                >
                  <Icon name="Archive" size={14} />
                  Archive invoice
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Two-Column Editor Body */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: 'minmax(270px, 300px) 1fr',
          gap: 24,
          padding: '0 18px 24px',
          overflow: 'hidden',
        }}
      >
        {/* Left Inspector Column */}
        <aside
          style={{
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            paddingRight: 4,
          }}
        >
          {/* Linked to */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Linked to</div>
            <Select
              value={clientId}
              onChange={handleClientSelect}
              placeholder="Link to a client"
              options={[
                { value: '', label: 'Link to a client' },
                ...clients.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
            <Select
              value={projectId}
              onChange={setProjectId}
              placeholder="Link to a project"
              options={[
                { value: '', label: 'Link to a project' },
                ...filteredProjects.map((p) => ({ value: p.id, label: p.name })),
              ]}
            />
          </Card>

          {/* Your business */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ ...typography.labelSmall }}>Your business</div>
            <div>
              <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>
                {branding.workspaceName || 'Personal'}
              </div>
              <div style={{ ...typography.captionSmall }}>Business branding</div>
            </div>
            <div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate('/settings/business')}
                style={{ backgroundColor: 'var(--surface-tint)', borderColor: 'transparent' }}
              >
                Manage branding
              </Button>
            </div>
          </Card>

          {/* Billing details */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Billing details</div>
            <Input
              type="email"
              value={fromEmail}
              onChange={(e) => setFromEmail(e.target.value)}
              placeholder="Email"
            />
            <Input
              type="tel"
              value={fromPhone}
              onChange={(e) => setFromPhone(e.target.value)}
              placeholder="Phone"
            />
            <Textarea
              value={fromAddress}
              onChange={(e) => setFromAddress(e.target.value)}
              placeholder={'Street address\nCity, State ZIP'}
              style={{ minHeight: 68 }}
            />
          </Card>

          {/* Bill to */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Bill to</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <Input
                value={billToName}
                onChange={(e) => setBillToName(e.target.value)}
                placeholder="Contact name"
              />
              <Input
                value={billToCompany}
                onChange={(e) => setBillToCompany(e.target.value)}
                placeholder="Company"
              />
            </div>
            <Input
              type="email"
              value={billToEmail}
              onChange={(e) => setBillToEmail(e.target.value)}
              placeholder="Email"
            />
            <Textarea
              value={billToAddress}
              onChange={(e) => setBillToAddress(e.target.value)}
              placeholder={'Street address\nCity, State ZIP'}
              style={{ minHeight: 68 }}
            />
          </Card>

          {/* Invoice details */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Invoice details</div>
            <Input
              label="Invoice number"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <Input
                label="Issued"
                type="date"
                value={issuedDate}
                onChange={(e) => setIssuedDate(e.target.value)}
              />
              <Input
                label="Due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <Select
              label="Currency"
              value={currency}
              onChange={setCurrency}
              options={CURRENCY_OPTIONS}
            />
            <button
              type="button"
              onClick={() => setDefaultCurrency(currency)}
              style={{
                border: 'none',
                background: 'none',
                padding: 0,
                textAlign: 'left',
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--type-60)',
                cursor: 'pointer',
              }}
            >
              Save as default currency
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, paddingTop: 4 }}>
              <Input
                label="Tax %"
                type="number"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
              <Select
                label="Payment"
                value={paymentMethod}
                onChange={(v) => setPaymentMethod(v as 'Bank Transfer' | 'PayPal')}
                options={[
                  { value: 'Bank Transfer', label: 'Bank Transfer' },
                  { value: 'PayPal', label: 'PayPal' },
                ]}
              />
            </div>
            <Select
              label="Template (20)"
              value={templateId}
              onChange={setTemplateId}
              options={TEMPLATES}
            />
          </Card>
        </aside>

        {/* Right Live Paper Canvas */}
        <section
          style={{
            overflowY: 'auto',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            padding: '4px 12px 48px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 680,
              minHeight: 740,
              backgroundColor: 'var(--surface-white)',
              borderRadius: radius.xs,
              boxShadow: shadow.elevated,
              padding: '44px 44px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              {/* Paper Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 16,
                  marginBottom: 40,
                }}
              >
                <div style={{ ...typography.h3, color: branding.brandColor || 'var(--type)' }}>
                  {branding.workspaceName || 'Personal'}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.18em',
                      color: 'var(--type-40)',
                      marginBottom: 6,
                    }}
                  >
                    INVOICE
                  </div>
                  <div style={{ ...typography.labelSmall, fontFamily: 'var(--font-mono)', marginBottom: 4 }}>
                    {number}
                  </div>
                  <div style={{ ...typography.captionSmall }}>{formatDisplayDate(issuedDate)}</div>
                  <div style={{ ...typography.captionSmall, marginTop: 2 }}>
                    Due {formatDisplayDate(dueDate)}
                  </div>
                </div>
              </div>

              {/* FROM / BILLED TO */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 24,
                  marginBottom: 36,
                }}
              >
                <div>
                  <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--type-40)', marginBottom: 8 }}>
                    FROM
                  </div>
                  <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>
                    {branding.workspaceName || 'Personal'}
                  </div>
                  {fromEmail && <div style={{ ...typography.caption, marginTop: 4 }}>{fromEmail}</div>}
                  {fromPhone && <div style={{ ...typography.caption, marginTop: 2 }}>{fromPhone}</div>}
                  {fromAddress && (
                    <div style={{ ...typography.caption, marginTop: 2, whiteSpace: 'pre-line' }}>
                      {fromAddress}
                    </div>
                  )}
                </div>

                <div>
                  <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--type-40)', marginBottom: 8 }}>
                    BILLED TO
                  </div>
                  {(billToName || billToCompany) && (
                    <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>
                      {billToCompany || billToName}
                    </div>
                  )}
                  {billToCompany && billToName && (
                    <div style={{ ...typography.caption, marginTop: 2 }}>{billToName}</div>
                  )}
                  {billToEmail && <div style={{ ...typography.caption, marginTop: 2 }}>{billToEmail}</div>}
                  {billToAddress && (
                    <div style={{ ...typography.caption, marginTop: 2, whiteSpace: 'pre-line' }}>
                      {billToAddress}
                    </div>
                  )}
                </div>
              </div>

              {/* Line Items Table */}
              <div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 64px 88px 92px 24px',
                    gap: 8,
                    paddingBottom: 8,
                    borderBottom: '1px solid var(--hairline)',
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    color: 'var(--type-40)',
                  }}
                >
                  <span>DESCRIPTION</span>
                  <span style={{ textAlign: 'right' }}>QTY</span>
                  <span style={{ textAlign: 'right' }}>RATE</span>
                  <span style={{ textAlign: 'right' }}>AMOUNT</span>
                  <span />
                </div>

                {items.map((item) => {
                  const amount = item.qty * item.rate;
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 64px 88px 92px 24px',
                        gap: 8,
                        alignItems: 'center',
                        padding: '10px 0',
                        borderBottom: '1px solid var(--hairline)',
                      }}
                    >
                      <input
                        value={item.description}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        placeholder="Item description"
                        style={paperInputStyle}
                      />
                      <input
                        type="number"
                        min={0}
                        value={item.qty}
                        onChange={(e) => updateItem(item.id, { qty: Number(e.target.value) || 0 })}
                        style={{ ...paperInputStyle, textAlign: 'right', fontFamily: 'var(--font-mono)' }}
                      />
                      <input
                        type="number"
                        min={0}
                        value={item.rate}
                        onChange={(e) => updateItem(item.id, { rate: Number(e.target.value) || 0 })}
                        style={{ ...paperInputStyle, textAlign: 'right', fontFamily: 'var(--font-mono)' }}
                      />
                      <div style={{ textAlign: 'right', ...typography.monoSmall, fontWeight: 600 }}>
                        {symbol}
                        {amount.toLocaleString()}
                      </div>
                      <button
                        type="button"
                        aria-label="Remove line item"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length <= 1}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: 'var(--type-40)',
                          cursor: items.length <= 1 ? 'default' : 'pointer',
                          opacity: items.length <= 1 ? 0.2 : 0.8,
                          padding: 0,
                          display: 'flex',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon name="X" size={13} />
                      </button>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={addItem}
                  style={{
                    marginTop: 10,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    border: 'none',
                    background: 'none',
                    padding: '4px 0',
                    color: 'var(--blue-ribbon)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Icon name="Plus" size={14} />
                  Add line item
                </button>
              </div>

              {/* Totals */}
              <div
                style={{
                  marginTop: 24,
                  marginLeft: 'auto',
                  maxWidth: 260,
                  borderTop: '2px solid var(--type)',
                  paddingTop: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {taxNum > 0 && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', ...typography.bodySmall, color: 'var(--type-60)' }}>
                      <span>Subtotal</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>
                        {symbol}{subtotal.toLocaleString()}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', ...typography.bodySmall, color: 'var(--type-60)' }}>
                      <span>Tax ({taxNum}%)</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>
                        {symbol}{taxAmount.toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ ...typography.h4 }}>Total</span>
                  <span style={{ ...typography.h2, fontFamily: 'var(--font-mono)' }}>
                    {symbol}{total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Paper Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 32,
                fontSize: 11,
                color: 'var(--type-40)',
              }}
            >
              <span>Payment: {paymentMethod}</span>
              <span>
                Made with <strong style={{ color: 'var(--type)' }}>MonoDesk</strong>
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const menuBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  width: '100%',
  padding: '8px 10px',
  border: 'none',
  borderRadius: 8,
  backgroundColor: 'transparent',
  color: 'var(--type)',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  textAlign: 'left',
};

const paperInputStyle: React.CSSProperties = {
  width: '100%',
  border: 'none',
  outline: 'none',
  backgroundColor: 'transparent',
  color: 'var(--type)',
  fontSize: 13,
  fontWeight: 500,
  padding: '2px 0',
};
